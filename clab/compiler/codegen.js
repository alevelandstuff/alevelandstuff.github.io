/*
 * C Lab compiler, part 3 of 4: code generator.
 * Typed syntax tree → JavaScript source, plus an image of the program's static memory
 * (string literals and global variables) and the layout of every function's stack frame.
 *
 * Value representation in the generated code:
 *   char/short/int (signed or unsigned), bool  → JS number, kept wrapped to the type's range
 *   long/long long (signed or unsigned)        → JS number when it is a safe integer, otherwise BigInt
 *   float/double                                → JS number (floats are rounded with Math.fround)
 *   pointers                                    → JS number (a byte address; function pointers are FUNC_BASE + index)
 *   structs and unions                          → the JS number address of the bytes
 * Scalars whose address is never taken live in JS variables; everything else lives in the memory image.
 */
(function(root){
'use strict';
const CLab=root.CLab;
const internal=CLab._;
const {T,unqual,isStruct,isPointer,isInteger,repr,sizeOf,alignOf,isVLA,typeName}=internal.types;

const LAYOUT={
 MEMORY_SIZE:32*1024*1024,
 NULL_PAGE:4096,
 STACK_SIZE:8*1024*1024,
 FUNC_BASE:0x40000000
};
/* Shadow-memory states: what each byte of memory is allowed to be used for. */
const S={NONE:0,RW:1,RO:2,FREED:3,DEAD:4,HEAP_RED:5,STACK_RED:6,GLOBAL_RED:7,UNINIT:9};
internal.LAYOUT=LAYOUT;internal.SHADOW=S;

const BITS={i8:[8,true],u8:[8,false],i16:[16,true],u16:[16,false],i32:[32,true],u32:[32,false],i64:[64,true],u64:[64,false],bool:[1,false],ptr:[64,false]};
const RANGE={};
for(const [r,[bits,signed]] of Object.entries(BITS)){
 RANGE[r]=bits===1?[0n,1n]:signed?[-(2n**BigInt(bits-1)),2n**BigInt(bits-1)-1n]:[0n,2n**BigInt(bits)-1n];
}
const is64=r=>r==='i64'||r==='u64';
const isIntRepr=r=>!!BITS[r]&&r!=='ptr';
const align=(n,a)=>Math.ceil(n/a)*a;
const lineOf=tok=>tok?(tok.file==='tests'?-tok.line:tok.line):0;

/* A compact description of a type, so runtime errors can name the element or member at a byte offset. */
function describeType(t,depth){
 t=unqual(t);depth=depth||0;
 if(t.k==='array'&&!t.vla)return {k:'array',len:t.len,size:t.size,of:depth<6?describeType(t.of,depth+1):null,name:typeName(t)};
 if((t.k==='struct'||t.k==='union')&&depth<6)return {k:'struct',size:t.size,name:typeName(t),members:t.members.filter(m=>m.name).map(m=>({name:m.name,off:m.offset,type:describeType(m.type,depth+1)}))};
 return {k:'scalar',size:t.size,name:typeName(t)};
}

function jsNumber(v){
 if(typeof v==='bigint')return v<0n?'('+v+'n)':v+'n';
 if(Object.is(v,-0))return '(-0)';
 if(v!==v)return 'NaN';
 if(v===Infinity)return 'Infinity';
 if(v===-Infinity)return '(-Infinity)';
 return v<0?'('+v+')':String(v);
}
const jsString=s=>JSON.stringify(s);

class CodeGen{
 constructor(unit,options){
  this.unit=unit;this.options=options||{};
  this.funcIndex=new Map();this.funcTable=[];
  this.constants=[];this.constantKeys=new Map();
  this.frames=[];
  this.usedHelpers=new Set();
 }
 /* ---------- static data ---------- */
 layoutData(){
  let addr=LAYOUT.NULL_PAGE;
  const strings=new Map();
  for(const s of this.unit.strings){
   const key=s.bytes.join(',');
   if(strings.has(key)){s.addr=strings.get(key);continue;}
   s.addr=addr;strings.set(key,addr);addr+=s.bytes.length;
  }
  addr=align(addr+16,16);
  const globals=[];
  for(const g of this.unit.globals){
   const a=Math.max(alignOf(g.type),16);
   addr=align(addr,a);
   g.addr=addr;
   const size=sizeOf(g.type);
   globals.push({name:g.storage==='static'&&g.func?g.func.name+'’s '+g.name:g.name,addr,size,type:describeType(g.type)});
   addr+=Math.max(size,1)+16;
  }
  const dataEnd=align(addr+16,4096);
  if(dataEnd>LAYOUT.MEMORY_SIZE-LAYOUT.STACK_SIZE-1024*1024)throw new internal.CError('The global variables are too big to fit in C Lab’s 32 MB of memory.',this.unit.globals[0]&&this.unit.globals[0].tok);
  const image=new Uint8Array(dataEnd),shadow=new Uint8Array(dataEnd);
  const seen=new Set();
  for(const s of this.unit.strings){
   if(seen.has(s.addr))continue;seen.add(s.addr);
   image.set(s.bytes,s.addr);shadow.fill(S.RO,s.addr,s.addr+s.bytes.length);
  }
  const view=new DataView(image.buffer);
  for(const g of this.unit.globals){
   const size=sizeOf(g.type);
   shadow.fill(S.RW,g.addr,g.addr+size);
   shadow.fill(S.GLOBAL_RED,g.addr+size,g.addr+Math.max(size,1)+16);
   for(const item of g.init||[]){
    if(item.bytes){image.set(item.bytes.slice(0,item.len),g.addr+item.off);continue;}
    if(isStruct(item.type)){
     const v=item.value;
     if(v&&v.k==='addr'&&v.sym)image.copyWithin(g.addr+item.off,v.sym.addr+v.off,v.sym.addr+v.off+sizeOf(item.type));
     continue;
    }
    if(item.value)this.writeConstant(view,g.addr+item.off,repr(item.type),item.value);
   }
  }
  this.data={image,shadow,dataEnd,globals};
 }
 writeConstant(view,a,r,v){
  let n;
  if(v.k==='addr'){
   if(v.fn)n=BigInt(LAYOUT.FUNC_BASE+this.functionIndex(v.fn));
   else if(v.sym)n=BigInt(v.sym.addr+v.off);
   else n=BigInt(v.str.addr+v.off);
  }else if(v.k==='int')n=BigInt(v.v);
  if(r==='f32'||r==='f64'){
   const x=v.k==='float'?v.v:Number(n);
   if(r==='f32')view.setFloat32(a,x,true);else view.setFloat64(a,x,true);
   return;
  }
  if(v.k==='float')n=BigInt(Math.trunc(v.v));
  switch(r){
   case 'i8':case 'u8':view.setUint8(a,Number(BigInt.asUintN(8,n)));break;
   case 'bool':view.setUint8(a,n!==0n?1:0);break;
   case 'i16':case 'u16':view.setUint16(a,Number(BigInt.asUintN(16,n)),true);break;
   case 'i32':case 'u32':view.setUint32(a,Number(BigInt.asUintN(32,n)),true);break;
   default:view.setBigUint64(a,BigInt.asUintN(64,n),true);
  }
 }
 functionIndex(sym){
  if(!this.funcIndex.has(sym)){this.funcIndex.set(sym,this.funcTable.length);this.funcTable.push(sym);}
  return this.funcIndex.get(sym);
 }
 constant(bytes){
  const key=bytes.join(',');
  if(!this.constantKeys.has(key)){this.constantKeys.set(key,this.constants.length);this.constants.push(bytes);}
  return '$K['+this.constantKeys.get(key)+']';
 }

 /* ---------- whole program ---------- */
 generate(){
  this.layoutData();
  const parts=[];
  for(const fn of this.unit.functions)parts.push(this.genFunction(fn));
  const table=this.funcTable.map(sym=>sym.lib?'$L['+jsString(sym.name)+']||$nolib('+jsString(sym.name)+')':this.fnName(sym));
  const defined=new Set(this.unit.functions.map(f=>f.name));
  const lines=[];
  lines.push('"use strict";');
  lines.push('const $L=$rt.lib,$K=$rt.constants,$FT=$rt.frames,$nolib=$rt.nolib;');
  lines.push('const {'+RUNTIME_NAMES.join(',')+'}=$rt.helpers;');
  lines.push('let $ln=0,$b=$rt.budget;');
  lines.push('const $c=(v,l)=>($ln=l,v);');
  lines.push(...parts);
  lines.push('const $ftab=['+table.join(',')+'];');
  lines.push('return {main:'+(defined.has('main')?'F_main':'null')+',tests:'+(defined.has('__lab_tests')?'F___lab_tests':'null')+',ftab:$ftab,line:()=>$ln,setLine:l=>{$ln=l;}};');
  return {
   code:lines.join('\n'),
   image:this.data.image,shadow:this.data.shadow,dataEnd:this.data.dataEnd,globals:this.data.globals,
   constants:this.constants.map(b=>Uint8Array.from(b)),
   frames:this.frames,
   functions:this.unit.functions.map(f=>({name:f.name,file:f.tok.file,start:f.tok.line,end:f.endLine})),
   functionNames:this.funcTable.map(s=>s.name)
  };
 }
 fnName(sym){return 'F_'+sym.name;}

 /* ---------- functions ---------- */
 genFunction(fn){
  this.fn=fn;this.temps=0;this.registers=[];this.vlaVars=[];this.boundVla=new Set();
  this.frame={size:16,vars:[],template:[]};
  const isMemory=sym=>sym.addrTaken||!internal.types.isScalar(sym.type)||sym.vla||sym.compound;
  const params=[],prologue=[];
  const retStruct=isStruct(fn.type.ret);
  if(retStruct)params.push('$ret');
  for(const p of fn.params){
   if(isMemory(p)){
    p.js='a_'+p.name+'_'+p.id;
    this.placeInFrame(p);
    params.push(p.js);
    if(isStruct(p.type))prologue.push('copy($fp+'+p.offset+','+p.js+','+sizeOf(p.type)+');');
    else prologue.push('st_'+repr(p.type)+'($fp+'+p.offset+','+p.js+');');
   }else{
    p.js='v_'+p.name+'_'+p.id;p.register=true;
    params.push(p.js);
   }
   this.bindParameterVla(p.type,prologue);
  }
  for(const l of fn.locals){
   if(l.vla){l.js='a_'+l.name+'_'+l.id;this.registers.push(l.js);continue;}
   if(isMemory(l))this.placeInFrame(l);
   else{l.js='v_'+l.name+'_'+l.id;l.register=true;this.registers.push(l.js);}
  }
  let body=this.genStatements(fn.body.list,'  ');
  const ret=unqual(fn.type.ret);
  if(ret.k!=='void'&&this.canFallThrough(fn.body)){
   if(fn.name==='main')body+='  return 0;\n';
   else{
    body+='  noret('+jsString(fn.name)+','+lineOf({line:fn.endLine,file:fn.tok.file})+');\n';
    if(fn.tok.file==='main')this.options.warn(fn.name+' can reach its closing } without returning a value.',{line:fn.endLine,col:1,file:fn.tok.file},'Make sure every path through '+fn.name+' ends with a return statement.');
   }
  }
  const declarations=this.registers.concat(this.vlaVars);
  for(let i=1;i<=this.temps;i++)declarations.push('$t'+i);
  let out='function '+this.fnName(fn.sym)+'('+params.join(',')+'){\n';
  if(declarations.length)out+=' let '+declarations.join(',')+';\n';
  const usesFrame=this.frame.vars.length>0||this.frame.size>16||/\$fp|alloca\(/.test(body)||prologue.length&&/\$fp/.test(prologue.join(''));
  if(usesFrame){
   const size=align(this.frame.size+16,16);
   const template=new Uint8Array(size).fill(S.STACK_RED);
   for(const [off,len] of this.frame.template)template.fill(S.UNINIT,off,off+len);
   const index=this.frames.length;
   this.frames.push({name:fn.name,size,template,vars:this.frame.vars});
   out+=' const $fp=enter($FT['+index+']);\n try{\n'+(prologue.length?'  '+prologue.join('\n  ')+'\n':'')+body+' }finally{leave($fp,'+size+');}\n';
  }else{
   out+=(prologue.length?'  '+prologue.join('\n  ')+'\n':'')+body;
  }
  out+='}';
  this.fn=null;
  return out;
 }
 placeInFrame(sym){
  const size=Math.max(sizeOf(sym.type),1);
  const a=Math.max(alignOf(sym.type),8);
  const off=align(this.frame.size,a);
  sym.offset=off;
  this.frame.template.push([off,size]);
  this.frame.vars.push({name:sym.name,off,size,type:describeType(sym.type),compound:!!sym.compound});
  this.frame.size=off+size+(unqual(sym.type).k==='array'||isStruct(sym.type)?16:8);
 }
 frameTemp(size){
  const off=align(this.frame.size,16);
  this.frame.template.push([off,size]);
  this.frame.vars.push({name:'(temporary)',off,size,type:{k:'scalar',size,name:'temporary'}});
  this.frame.size=off+size+8;
  return '($fp+'+off+')';
 }
 temp(){return '$t'+(++this.temps);}
 bindParameterVla(type,prologue){
  let t=unqual(type);
  while(t&&(t.k==='ptr'||t.k==='array')){
   if(t.k==='array'&&t.vla&&!this.boundVla.has(t.vla.id)){
    const v='$n'+t.vla.id;this.vlaVars.push(v);this.boundVla.add(t.vla.id);
    prologue.push(v+'=vlalen('+this.gen(t.vla.expr)+');');
   }
   t=unqual(t.k==='ptr'?t.to:t.of);
  }
 }
 sizeExpr(type){
  const t=unqual(type);
  if(t.k==='array'&&t.vla){
   const count=this.boundVla.has(t.vla.id)?'$n'+t.vla.id:'vlalen('+this.gen(t.vla.expr)+')';
   return '('+count+'*'+this.sizeExpr(t.of)+')';
  }
  if(t.k==='array'&&isVLA(t))return '('+t.len+'*'+this.sizeExpr(t.of)+')';
  return String(t.k==='void'?1:t.size);
 }

 /* ---------- statements ---------- */
 genStatements(list,ind){
  let out='';
  for(const s of list)out+=this.genStatement(s,ind);
  return out;
 }
 setLine(tok){return '$ln='+lineOf(tok)+';';}
 genStatement(s,ind){
  switch(s.s){
   case 'empty':return '';
   case 'block':{
    const hasVla=s.list.some(x=>(x.s==='decl'&&x.sym.vla)||(x.s==='multi'&&x.list.some(y=>y.sym.vla)));
    const inner=this.genStatements(s.list,ind+' ');
    if(hasVla){const t=this.temp();return ind+'{'+t+'=stackmark();try{\n'+inner+ind+'}finally{stackrelease('+t+');}}\n';}
    return ind+'{\n'+inner+ind+'}\n';
   }
   case 'decl':return this.genDeclaration(s,ind);
   case 'multi':return s.list.map(d=>this.genDeclaration(d,ind)).join('');
   case 'expr':return ind+this.setLine(s.tok)+this.gen(s.e,true)+';\n';
   case 'if':{
    let out=ind+this.setLine(s.tok)+'if('+this.cond(s.c)+'){\n'+this.genStatement(s.then,ind+' ')+ind+'}';
    if(s.otherwise)out+='else{\n'+this.genStatement(s.otherwise,ind+' ')+ind+'}';
    return out+'\n';
   }
   case 'while':
    return ind+'while(($ln='+lineOf(s.tok)+','+this.cond(s.c)+')){\n'+ind+' if(--$b<0)$b=tick();\n'+this.genStatement(s.body,ind+' ')+ind+'}\n';
   case 'do':
    return ind+'do{\n'+ind+' if(--$b<0)$b=tick();\n'+this.genStatement(s.body,ind+' ')+ind+'}while(($ln='+lineOf(s.tok)+','+this.cond(s.c)+'));\n';
   case 'for':{
    let init='';
    if(s.init){
     if(s.init.s==='expr')init=ind+this.setLine(s.tok)+this.gen(s.init.e,true)+';\n';
     else init=this.genStatement(s.init,ind+' ');
    }
    const c=s.c?'($ln='+lineOf(s.tok)+','+this.cond(s.c)+')':'';
    const step=s.step?'$ln='+lineOf(s.tok)+','+this.gen(s.step,true):'';
    return ind+'{\n'+init+ind+'for(;'+c+';'+step+'){\n'+ind+' if(--$b<0)$b=tick();\n'+this.genStatement(s.body,ind+' ')+ind+'}}\n';
   }
   case 'switch':{
    const v=is64(repr(s.v.type))?'Number('+this.gen(s.v)+')':this.gen(s.v);
    const list=s.body.s==='block'?s.body.list:[s.body];
    return ind+this.setLine(s.tok)+'switch('+v+'){\n'+this.genStatements(list,ind+' ')+ind+'}\n';
   }
   case 'case':
    return ind+(s.isDefault?'default:':'case '+jsNumber(s.value)+':')+'\n'+this.genStatement(s.stmt,ind+' ');
   case 'break':return ind+'break;\n';
   case 'continue':return ind+'continue;\n';
   case 'return':{
    if(s.effect)return ind+this.setLine(s.tok)+this.gen(s.effect,true)+';return;\n';
    if(!s.e)return ind+'return;\n';
    if(isStruct(this.fn.type.ret))return ind+this.setLine(s.tok)+'return copy($ret,'+this.gen(s.e)+','+sizeOf(this.fn.type.ret)+');\n';
    return ind+this.setLine(s.tok)+'return '+this.gen(s.e)+';\n';
   }
  }
  throw new Error('Unknown statement '+s.s);
 }
 genDeclaration(d,ind){
  const sym=d.sym;
  if(sym.vla){
   const counts=[];let t=unqual(sym.type);
   while(t.k==='array'){
    if(t.vla&&!this.boundVla.has(t.vla.id)){
     const v='$n'+t.vla.id;this.vlaVars.push(v);this.boundVla.add(t.vla.id);
     counts.push(v+'=vlalen('+this.gen(t.vla.expr)+','+jsString(sym.name)+');');
    }
    t=unqual(t.of);
   }
   return ind+this.setLine(d.tok)+counts.join('')+sym.js+'=alloca('+this.sizeExpr(sym.type)+','+jsString(sym.name)+');\n';
  }
  if(sym.register){
   if(!d.items)return ind+sym.js+'=undefined;\n';
   return ind+this.setLine(d.tok)+sym.js+'='+this.gen(d.items[0].expr)+';\n';
  }
  const a='($fp+'+sym.offset+')';
  const size=sizeOf(sym.type);
  if(!d.items)return ind+'uninit('+a+','+size+');\n';
  return ind+this.setLine(d.tok)+this.initCode(a,sym.type,d.items).join(';')+';\n';
 }
 /* Statements (as JS expressions) that initialise the object at address a. */
 initCode(a,type,items){
  const out=[];
  const single=items.length===1&&items[0].off===0&&items[0].expr&&!items[0].zero&&(internal.types.isScalar(type)||isStruct(items[0].type));
  if(!single)out.push('zero('+a+','+sizeOf(type)+')');
  for(const item of items){
   const at=item.off?'('+a+'+'+item.off+')':a;
   if(item.bytes){out.push('wbytes('+at+','+this.constant(item.bytes)+','+Math.min(item.bytes.length,item.len)+')');continue;}
   if(item.zero&&!single)continue;
   if(isStruct(item.type))out.push('copy('+at+','+this.gen(item.expr)+','+sizeOf(item.type)+')');
   else out.push('st_'+repr(item.type)+'('+at+','+this.gen(item.expr)+')');
  }
  return out;
 }
 canFallThrough(s){
  if(!s)return true;
  switch(s.s){
   case 'return':return false;
   case 'expr':return !(s.e.op==='call'&&s.e.direct&&s.e.direct.lib&&['exit','abort'].includes(s.e.direct.name));
   case 'block':return s.list.every(x=>this.canFallThrough(x));
   case 'if':return !s.otherwise||this.canFallThrough(s.then)||this.canFallThrough(s.otherwise);
   case 'while':return !(s.c.op==='num'&&Number(s.c.value))||this.hasBreak(s.body);
   case 'for':return !(!s.c||(s.c.op==='num'&&Number(s.c.value)))||this.hasBreak(s.body);
   case 'do':return (this.canFallThrough(s.body)&&!(s.c.op==='num'&&Number(s.c.value)))||this.hasBreak(s.body);
   case 'switch':{
    if(!s.hasDefault||this.hasBreak(s.body))return true;
    const list=s.body.s==='block'?s.body.list:[s.body];
    const last=list[list.length-1];
    return !last||this.canFallThrough(last);
   }
   case 'case':return this.canFallThrough(s.stmt);
  }
  return true;
 }
 hasBreak(s){
  if(!s)return false;
  switch(s.s){
   case 'break':return true;
   case 'block':return s.list.some(x=>this.hasBreak(x));
   case 'if':return this.hasBreak(s.then)||this.hasBreak(s.otherwise);
   case 'case':return this.hasBreak(s.stmt);
  }
  return false;
 }

 /* ---------- expressions ---------- */
 cond(e){
  switch(e.op){
   case 'num':return Number(e.value)?'true':'false';
   case 'cmp':return this.compare(e);
   case 'logic':return '('+this.cond(e.l)+(e.o==='&&'?'&&':'||')+this.cond(e.r)+')';
   case 'not':return '!'+this.cond(e.e);
  }
  return '('+this.gen(e)+'!==0)';
 }
 compare(e){
  const r=repr(e.ctype);
  const loose=is64(r);
  const op={'==':loose?'==':'===','!=':loose?'!=':'!=='}[e.o]||e.o;
  return '('+this.gen(e.l)+op+this.gen(e.r)+')';
 }
 readRegister(sym){return sym.noInit?'('+sym.js+'??uv('+jsString(sym.name)+'))':sym.js;}
 gen(e,unused){
  switch(e.op){
   case 'num':return jsNumber(e.value);
   case 'fnum':return jsNumber(e.value);
   case 'str':return String(e.addr);
   case 'var':
    if(e.sym.register)return this.readRegister(e.sym);
    return this.load(e.type,this.addr(e));
   case 'deref':case 'member':
    if(unqual(e.type).k==='func')return this.gen(e.e);
    return this.load(e.type,this.addr(e));
   case 'decay':return this.addr(e.e);
   case 'fnaddr':return String(LAYOUT.FUNC_BASE+this.functionIndex(e.sym));
   case 'addr':return this.addr(e.e);
   case 'cast':{
    if(unqual(e.type).k==='void')return unused?this.gen(e.e,true):'(void '+this.gen(e.e,true)+')';
    return this.convert(this.gen(e.e),e.e.type,e.type);
   }
   case 'comma':return '('+this.gen(e.l,true)+','+this.gen(e.r,unused)+')';
   case 'bin':{
    const r=repr(e.type);
    let right=this.gen(e.r);
    if(e.o==='<<'||e.o==='>>')right=this.convert(right,e.r.type,T.int);
    return this.binop(r,e.o,this.gen(e.l),right);
   }
   case 'cmp':return '('+this.compare(e)+'?1:0)';
   case 'logic':case 'not':return '('+this.cond(e)+'?1:0)';
   case 'unary':return this.unop(repr(e.type),e.o,this.gen(e.e));
   case 'cond':return '('+this.cond(e.c)+'?'+this.gen(e.a,unused)+':'+this.gen(e.b,unused)+')';
   case 'ptradd':{
    const size=this.sizeExpr(e.scaleType);
    let index=this.gen(e.i);
    if(is64(repr(e.i.type)))index='Number('+index+')';
    const scaled=size==='1'?index:index+'*'+size;
    return '('+this.gen(e.p)+(e.sign<0?'-':'+')+scaled+')';
   }
   case 'ptrdiff':return 'pdiff('+this.gen(e.l)+','+this.gen(e.r)+','+this.sizeExpr(e.scaleType)+')';
   case 'assign':return this.genAssign(e);
   case 'cassign':return this.genCompoundAssign(e);
   case 'incdec':return this.genIncDec(e,unused);
   case 'call':return this.genCall(e);
   case 'vlasize':return this.sizeExpr(e.t);
   case 'compound':{
    const a='($fp+'+e.sym.offset+')';
    const init=this.initCode(a,e.type,e.items);
    const value=internal.types.isScalar(e.type)?this.load(e.type,a):a;
    return '('+init.join(',')+(init.length?',':'')+value+')';
   }
   case 'intrinsic':return this.genIntrinsic(e);
  }
  throw new Error('Unknown expression '+e.op);
 }
 /* The address of an lvalue (or of a struct value). */
 addr(e){
  switch(e.op){
   case 'var':{
    const s=e.sym;
    if(s.vla)return s.js;
    if(s.storage==='global'||s.storage==='static'||s.storage==='extern')return String(s.addr);
    if(s.register)throw new Error('Address of register variable '+s.name);
    return '($fp+'+s.offset+')';
   }
   case 'deref':return this.gen(e.e);
   case 'member':{const base=this.addr(e.e);return e.m.offset?'('+base+'+'+e.m.offset+')':base;}
   case 'str':return String(e.addr);
   case 'compound':return this.gen(e);
  }
  return this.gen(e);
 }
 load(type,a){
  const t=unqual(type);
  if(t.k==='array'||isStruct(t))return a;
  return 'ld_'+repr(t)+'('+a+')';
 }
 store(type,a,v){
  if(isStruct(type))return 'copy('+a+','+v+','+sizeOf(type)+')';
  return 'st_'+repr(type)+'('+a+','+v+')';
 }
 genAssign(e){
  const l=e.l,v=this.gen(e.r);
  if(l.op==='var'&&l.sym.register)return '('+l.sym.js+'='+v+')';
  return this.store(e.l.type,this.addr(l),v);
 }
 genCompoundAssign(e){
  const l=e.l,lt=unqual(l.type);
  let right=this.gen(e.r);
  const update=old=>{
   if(e.ptr){
    const size=this.sizeExpr(e.scaleType);
    if(is64(repr(e.r.type)))right='Number('+right+')';
    return '('+old+(e.o==='-'?'-':'+')+(size==='1'?right:right+'*'+size)+')';
   }
   if(e.o==='<<'||e.o==='>>')right=this.convert(right,e.r.type,T.int);
   return this.convert(this.binop(repr(e.opType),e.o,this.convert(old,lt,e.opType),right),e.opType,lt);
  };
  if(l.op==='var'&&l.sym.register)return '('+l.sym.js+'='+update(this.readRegister(l.sym))+')';
  const t=this.temp();
  return '('+t+'='+this.addr(l)+',st_'+repr(lt)+'('+t+','+update('ld_'+repr(lt)+'('+t+')')+'))';
 }
 genIncDec(e,unused){
  const t=unqual(e.type),r=repr(t);
  const plus=e.o==='++';
  const next=old=>{
   if(r==='ptr'){const size=this.sizeExpr(e.scaleType);return '('+old+(plus?'+':'-')+size+')';}
   if(r==='f64')return '('+old+(plus?'+1':'-1')+')';
   if(r==='f32')return 'Math.fround('+old+(plus?'+1':'-1')+')';
   if(r==='bool')return plus?'1':'('+old+'?0:1)';
   if(is64(r))return (plus?'add':'sub')+(r==='u64'?'u64':'64')+'('+old+',1)';
   return this.convert('('+old+(plus?'+1':'-1')+')',T.int,t);
  };
  const l=e.e;
  if(l.op==='var'&&l.sym.register){
   const name=l.sym.js,read=this.readRegister(l.sym);
   if(e.prefix||unused)return '('+name+'='+next(read)+')';
   const tmp=this.temp();
   return '('+tmp+'='+read+','+name+'='+next(tmp)+','+tmp+')';
  }
  const a=this.temp();
  if(e.prefix||unused)return '('+a+'='+this.addr(l)+',st_'+r+'('+a+','+next('ld_'+r+'('+a+')')+'))';
  const v=this.temp();
  return '('+a+'='+this.addr(l)+','+v+'=ld_'+r+'('+a+'),st_'+r+'('+a+','+next(v)+'),'+v+')';
 }
 genCall(e){
  const sym=e.direct;
  const ftype=e.ftype;
  const fixed=ftype.params.length;
  const args=e.args.map(a=>this.gen(a));
  const retStruct=isStruct(ftype.ret);
  const line=lineOf(e.tok);
  if(sym&&sym.lib){
   if(ftype.variadic){
    const extra=e.args.slice(fixed);
    const types=extra.map(a=>VARARG_CODE[repr(a.type)]||'p').join('');
    return '$L.'+sym.name+'('+args.slice(0,fixed).concat('['+args.slice(fixed).join(',')+']',jsString(types)).join(',')+')';
   }
   const call='$L.'+sym.name+'('+args.join(',')+')';
   return sym.name==='qsort'||sym.name==='bsearch'?'$c('+call+','+line+')':call;
  }
  if(retStruct)args.unshift(this.frameTemp(sizeOf(ftype.ret)));
  if(sym&&!sym.implicit)return '$c('+this.fnName(sym)+'('+args.join(',')+'),'+line+')';
  return '$c(fcall('+this.gen(e.f)+','+args.length+')('+args.join(',')+'),'+line+')';
 }

 /* ---------- arithmetic ---------- */
 binop(r,o,a,b){
  switch(r){
   case 'i32':
    switch(o){
     case '+':return '('+a+'+'+b+'|0)';case '-':return '('+a+'-'+b+'|0)';
     case '*':return 'Math.imul('+a+','+b+')';
     case '/':return 'div32('+a+','+b+')';case '%':return 'mod32('+a+','+b+')';
     case '&':case '|':case '^':case '<<':case '>>':return '('+a+o+b+')';
    }
    break;
   case 'u32':
    switch(o){
     case '+':return '('+a+'+'+b+'>>>0)';case '-':return '('+a+'-'+b+'>>>0)';
     case '*':return '(Math.imul('+a+','+b+')>>>0)';
     case '/':return 'divu32('+a+','+b+')';case '%':return 'modu32('+a+','+b+')';
     case '&':case '|':case '^':return '(('+a+o+b+')>>>0)';
     case '<<':return '('+a+'<<'+b+'>>>0)';case '>>':return '('+a+'>>>'+b+')';
    }
    break;
   case 'i64':case 'u64':{
    const name={'+':'add','-':'sub','*':'mul','/':'div','%':'mod','&':'and','|':'or','^':'xor','<<':'shl','>>':'shr'}[o];
    return name+(r==='u64'?'u64':'64')+'('+a+','+b+')';
   }
   case 'f64':return '('+a+o+b+')';
   case 'f32':return 'Math.fround('+a+o+b+')';
  }
  throw new Error('No operator '+o+' for '+r);
 }
 unop(r,o,a){
  if(o==='+')return a;
  if(o==='-'){
   if(r==='i32')return '(-'+a+'|0)';
   if(r==='u32')return '(-'+a+'>>>0)';
   if(r==='i64')return 'neg64('+a+')';
   if(r==='u64')return 'negu64('+a+')';
   return '(-'+a+')';
  }
  if(r==='i32')return '(~'+a+')';
  if(r==='u32')return '(~'+a+'>>>0)';
  return (r==='u64'?'notu64(':'not64(')+a+')';
 }
 convert(js,fromType,toType){
  const fr=repr(fromType),tr=repr(toType);
  if(fr===tr||tr==='void'||tr==='struct'||fr==='struct')return js;
  if(tr==='bool')return '('+js+'!=0?1:0)';
  const fromFloat=fr==='f32'||fr==='f64',toFloat=tr==='f32'||tr==='f64';
  if(toFloat){
   let v=fromFloat?js:is64(fr)||fr==='ptr'?'Number('+js+')':js;
   return tr==='f32'?'Math.fround('+v+')':v;
  }
  if(fromFloat){
   if(tr==='i64')return 'f2i64('+js+')';
   if(tr==='u64'||tr==='ptr')return 'f2u64('+js+')';
   if(tr==='u32')return 'f2u32('+js+')';
   return this.wrap('('+js+'|0)','i32',tr);
  }
  if(tr==='ptr')return is64(fr)?'Number('+js+')':js;
  // integer (or pointer) to integer
  const [lo,hi]=RANGE[fr],[tlo,thi]=RANGE[tr];
  if(lo>=tlo&&hi<=thi)return js;
  if(tr==='i64')return 'toi64('+js+')';
  if(tr==='u64')return 'tou64('+js+')';
  const small=is64(fr)||fr==='ptr'?'i32('+js+')':js;
  return this.wrap(small,is64(fr)||fr==='ptr'?'i32':fr,tr);
 }
 /* Wraps a JS number that is already a valid int32/uint32-ish value to a ≤32-bit type. */
 wrap(js,fr,tr){
  switch(tr){
   case 'i8':return '('+js+'<<24>>24)';
   case 'u8':return '('+js+'&255)';
   case 'i16':return '('+js+'<<16>>16)';
   case 'u16':return '('+js+'&65535)';
   case 'i32':return fr==='i32'?js:'('+js+'|0)';
   case 'u32':return '('+js+'>>>0)';
  }
  throw new Error('Cannot wrap to '+tr);
 }

 /* ---------- test kit ---------- */
 genIntrinsic(e){
  const label=jsString(e.label||'');
  const at=label+','+lineOf(e.tok);
  switch(e.name){
   case 'HIDDEN':return '$T.hidden()';
   case 'CHECK_NO_LEAKS':return '$T.noLeaks('+at+')';
   case 'CHECK_TRUE':case 'CHECK_FALSE':return '$T.truth('+at+',()=>'+this.cond(e.e)+','+(e.name==='CHECK_TRUE')+')';
   case 'CHECK':return '$T.check('+at+','+jsString(e.kind)+',()=>'+this.gen(e.actual)+',()=>'+this.gen(e.expected)+')';
   case 'CHECK_INTS':case 'CHECK_DOUBLES':
    return '$T.array('+at+','+jsString(e.elem)+',()=>'+this.gen(e.ptr)+',()=>Number('+this.gen(e.count)+'),'+jsString(e.values)+','+(e.name==='CHECK_DOUBLES')+')';
   case 'CHECK_PRINTS':return '$T.prints('+at+',()=>{'+this.gen(e.e,true)+';},'+jsString(e.expected)+')';
  }
  throw new Error('Unknown intrinsic '+e.name);
 }
}
const VARARG_CODE={i32:'i',u32:'u',i64:'l',u64:'L',f64:'d',f32:'d',ptr:'p',i8:'i',u8:'i',i16:'i',u16:'i',bool:'i',struct:'p'};
/* Names the generated code takes from the runtime. */
const RUNTIME_NAMES=['ld_i8','ld_u8','ld_i16','ld_u16','ld_i32','ld_u32','ld_i64','ld_u64','ld_f32','ld_f64','ld_ptr','ld_bool',
 'st_i8','st_u8','st_i16','st_u16','st_i32','st_u32','st_i64','st_u64','st_f32','st_f64','st_ptr','st_bool',
 'enter','leave','alloca','stackmark','stackrelease','vlalen','uninit','zero','copy','wbytes','tick','uv','noret','fcall','pdiff',
 'div32','mod32','divu32','modu32','add64','addu64','sub64','subu64','mul64','mulu64','div64','divu64','mod64','modu64',
 'and64','andu64','or64','oru64','xor64','xoru64','shl64','shlu64','shr64','shru64','neg64','negu64','not64','notu64',
 'toi64','tou64','i32','f2i64','f2u64','f2u32','$T'];
internal.RUNTIME_NAMES=RUNTIME_NAMES;
internal.CodeGen=CodeGen;
internal.lineOf=lineOf;
})(typeof globalThis!=='undefined'?globalThis:self);
