/*
 * C Lab compiler, part 2 of 4: types, parser and type checker.
 * C tokens → a typed syntax tree. Errors and warnings are written for people learning C,
 * with a tip where a common mistake is likely.
 */
(function(root){
'use strict';
const CLab=root.CLab=root.CLab||{};
const internal=CLab._;
const {CError,normalise}=internal;

/* ===================================================================
 * Types
 * =================================================================== */
const intType=(name,size,signed,rank)=>({k:'int',name,size,align:size,signed,rank,complete:true});
const T={
 bool:{...intType('bool',1,false,0),isBool:true},
 char:intType('char',1,true,1),schar:intType('signed char',1,true,1),uchar:intType('unsigned char',1,false,1),
 short:intType('short',2,true,2),ushort:intType('unsigned short',2,false,2),
 int:intType('int',4,true,3),uint:intType('unsigned int',4,false,3),
 long:intType('long',8,true,4),ulong:intType('unsigned long',8,false,4),
 llong:intType('long long',8,true,5),ullong:intType('unsigned long long',8,false,5),
 float:{k:'float',name:'float',size:4,align:4,complete:true},
 double:{k:'float',name:'double',size:8,align:8,complete:true},
 ldouble:{k:'float',name:'long double',size:8,align:8,complete:true},
 void:{k:'void',name:'void',size:1,align:1,complete:false}
};
const CTYPE={'int':T.int,'unsigned int':T.uint,'long':T.long,'unsigned long':T.ulong,'long long':T.llong,'unsigned long long':T.ullong,'float':T.float,'double':T.double,'long double':T.ldouble};
const unqual=t=>t&&t.const?Object.getPrototypeOf(t):t;
const qualify=t=>{if(!t||t.const)return t;const q=Object.create(t);Object.defineProperty(q,'const',{value:true,enumerable:true});return q;};
const ptrTo=t=>({k:'ptr',to:t,size:8,align:8,complete:true});
const arrayOf=(t,len)=>({k:'array',of:t,len,size:len==null?0:len*unqual(t).size,align:unqual(t).align,complete:len!=null});
const isInteger=t=>unqual(t).k==='int';
const isFloat=t=>unqual(t).k==='float';
const isArith=t=>{const k=unqual(t).k;return k==='int'||k==='float';};
const isPointer=t=>unqual(t).k==='ptr';
const isScalar=t=>isArith(t)||isPointer(t);
const isStruct=t=>{const k=unqual(t).k;return k==='struct'||k==='union';};
const isAggregate=t=>isStruct(t)||unqual(t).k==='array';
const isCharType=t=>{t=unqual(t);return t.k==='int'&&t.size===1&&!t.isBool;};
const isVLA=t=>{t=unqual(t);return t.k==='array'&&(!!t.vla||isVLA(t.of));};
function repr(t){
 t=unqual(t);
 switch(t.k){
  case 'int':
   if(t.isBool)return 'bool';
   if(t.size===8)return t.signed?'i64':'u64';
   if(t.size===4)return t.signed?'i32':'u32';
   if(t.size===2)return t.signed?'i16':'u16';
   return t.signed?'i8':'u8';
  case 'float':return t.size===4?'f32':'f64';
  case 'ptr':return 'ptr';
  case 'struct':case 'union':return 'struct';
  default:return t.k;
 }
}
function sizeOf(t){return unqual(t).size;}
function alignOf(t){return unqual(t).align||1;}
function sameType(a,b){
 a=unqual(a);b=unqual(b);
 if(a===b)return true;
 if(!a||!b||a.k!==b.k)return false;
 switch(a.k){
  case 'int':return a.size===b.size&&a.signed===b.signed&&!!a.isBool===!!b.isBool;
  case 'float':return a.size===b.size&&a.name===b.name;
  case 'void':return true;
  case 'ptr':return sameType(a.to,b.to);
  case 'array':return sameType(a.of,b.of)&&(a.len==null||b.len==null||a.len===b.len);
  case 'func':return sameType(a.ret,b.ret)&&a.params.length===b.params.length&&a.params.every((p,i)=>sameType(p.type,b.params[i].type))&&a.variadic===b.variadic;
  default:return false;
 }
}
function typeName(t,inner){
 inner=inner||'';
 const base=unqual(t);
 const q=t.const?'const ':'';
 switch(base.k){
  case 'ptr':{
   const star='*'+(t.const?' const':'')+(inner?(t.const?' ':'')+inner:'');
   const to=unqual(base.to).k;
   return typeName(base.to,to==='array'||to==='func'?'('+star+')':star);
  }
  case 'array':return typeName(base.of,inner+'['+(base.len!=null?base.len:base.vla?'n':'')+']');
  case 'func':return typeName(base.ret,inner+'('+(base.params.map(p=>typeName(p.type)).join(', ')||'void')+(base.variadic?', ...':'')+')');
  case 'struct':case 'union':{
   const name=base.typedefName||(base.k+' '+(base.tag||'(unnamed)'));
   return q+name+(inner?' '+inner:'');
  }
  default:return q+base.name+(inner&&!inner.startsWith('[')&&!inner.startsWith('(')?' ':'')+inner;
 }
}
const promote=t=>{t=unqual(t);return t.k==='int'&&(t.rank<3||t.isEnum)?T.int:t;};
const unsignedOf=t=>t.rank===3?T.uint:t.rank===4?T.ulong:T.ullong;
function usual(a,b){
 a=unqual(a);b=unqual(b);
 if(a.k==='float'||b.k==='float'){
  if(a.name==='long double'||b.name==='long double')return T.ldouble;
  if(a.name==='double'||b.name==='double')return T.double;
  return T.float;
 }
 a=promote(a);b=promote(b);
 if(a.signed===b.signed)return a.rank>=b.rank?a:b;
 const s=a.signed?a:b,u=a.signed?b:a;
 if(u.rank>=s.rank)return u;
 if(s.size>u.size)return s;
 return unsignedOf(s);
}
function wrapInt(big,t){
 t=unqual(t);
 if(t.k==='ptr')return BigInt.asUintN(64,big);
 if(t.isBool)return big!==0n?1n:0n;
 return t.signed?BigInt.asIntN(t.size*8,big):BigInt.asUintN(t.size*8,big);
}
internal.types={T,unqual,qualify,ptrTo,arrayOf,isInteger,isFloat,isArith,isPointer,isScalar,isStruct,isAggregate,isCharType,isVLA,repr,sizeOf,alignOf,sameType,typeName,promote,usual,wrapInt};

/* Which header declares each library name, for "did you forget #include" tips. */
const LIBRARY_HEADER={};
for(const [header,text] of Object.entries(internal.HEADERS)){
 for(const m of text.matchAll(/^#define (\w+)/gm))if(!m[1].startsWith('__'))LIBRARY_HEADER[m[1]]=LIBRARY_HEADER[m[1]]||header;
 for(const m of text.matchAll(/(?:^|[\s*])(\w+)\s*\(/gm))if(!m[1].startsWith('__')&&!['define','sizeof'].includes(m[1]))LIBRARY_HEADER[m[1]]=LIBRARY_HEADER[m[1]]||header;
 for(const m of text.matchAll(/typedef [^;]*?(\w+);/g))LIBRARY_HEADER[m[1]]=LIBRARY_HEADER[m[1]]||header;
}
LIBRARY_HEADER.bool=null;
const NAME_TIPS={
 gets:'gets was removed from C because it can overflow the array. Use fgets(buffer, sizeof buffer, stdin) instead.',
 getch:'getch comes from <conio.h>, which is Windows-only. Use getchar() from <stdio.h>.',
 clrscr:'clrscr comes from the Windows-only <conio.h>, so it isn’t available.',
 itoa:'itoa isn’t standard C. Use sprintf(buffer, "%d", number) to turn a number into a string.',
 strrev:'strrev isn’t standard C. Write a loop that swaps characters from both ends.',
 strupr:'strupr isn’t standard C. Loop over the string and use toupper from <ctype.h>.',
 strlwr:'strlwr isn’t standard C. Loop over the string and use tolower from <ctype.h>.',
 sleep:'sleep isn’t part of standard C, so it isn’t available here.',
 getline:'getline is POSIX, not standard C. Use fgets to read a line.',
 cout:'cout is C++. In C, print with printf from <stdio.h>.',
 cin:'cin is C++. In C, read input with scanf or fgets from <stdio.h>.',
 endl:'endl is C++. In C, end a line by printing "\\n".',
 string:'C has no string type. A string is an array of chars, eg char name[50], or a pointer, eg char *name.',
 String:'C has no String type. A string is an array of chars, eg char name[50], or a pointer, eg char *name.',
 boolean:'The boolean type in C is called bool (from <stdbool.h>).',
 Boolean:'The boolean type in C is called bool (from <stdbool.h>).',
 nullptr:'In C, write NULL (from <stdio.h> or <stdlib.h>) for a null pointer.',
 null:'C writes this as NULL, in capitals (from <stdio.h> or <stdlib.h>).',
 TRUE:'C writes true and false in lower case.',FALSE:'C writes true and false in lower case.',
 True:'C writes true and false in lower case.',False:'C writes true and false in lower case.',
 print:'Print with printf, eg printf("%d\\n", x);',
 println:'Print a line with printf("...\\n") or puts("...").',
 len:'C has no len(). For a string use strlen(s) from <string.h>. For an array, keep track of its length in a variable.',
 length:'C has no length(). For a string use strlen(s) from <string.h>.',
 input:'Read input with scanf, eg scanf("%d", &number);',
 new:'C has no new. Allocate memory with malloc from <stdlib.h>.',
 delete:'C has no delete. Release memory with free from <stdlib.h>.',
 this:'C has no classes, so there’s no this. Pass a pointer to the struct instead.'
};
const INTRINSICS={CHECK:3,CHECK_TRUE:2,CHECK_FALSE:2,CHECK_INTS:4,CHECK_DOUBLES:4,CHECK_PRINTS:3,CHECK_NO_LEAKS:1,HIDDEN:0};

function editDistance(a,b){
 if(Math.abs(a.length-b.length)>2)return 9;
 const d=Array.from({length:a.length+1},(_,i)=>[i]);
 for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?d[i-2][j-2]+1:9);
 return d[a.length][b.length];
}
function closest(name,candidates){
 let best=null,bestScore=9;
 for(const c of candidates){
  if(c===name)continue;
  const score=c.toLowerCase()===name.toLowerCase()?0:editDistance(name,c);
  if(score<bestScore&&(score<=1||(score===2&&name.length>4))){best=c;bestScore=score;}
 }
 return best;
}

const TYPE_WORDS=new Set(['void','char','short','int','long','float','double','signed','unsigned','_Bool','bool','struct','union','enum','const','volatile','restrict','__restrict','__restrict__','_Atomic','_Complex']);
const STORAGE_WORDS=new Set(['typedef','extern','static','auto','register','inline','__inline','__inline__','_Noreturn','_Thread_local','constexpr']);
const ASSIGN_OPS=new Set(['=','+=','-=','*=','/=','%=','&=','|=','^=','<<=','>>=']);
const BINARY_LEVELS=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];

class Scope{constructor(parent,kind){this.parent=parent;this.kind=kind;this.names=new Map();this.tags=new Map();}}

/* ===================================================================
 * Parser
 * =================================================================== */
class Parser{
 constructor(compiler,tokens){
  this.c=compiler;this.toks=tokens;this.p=0;
  const last=tokens[tokens.length-1];
  this.eof={k:'eof',v:'',line:last?last.line:1,col:last?last.col+last.v.length:1,file:last?last.file:'main'};
  this.scope=this.fileScope=new Scope(null,'file');
  this.fn=null;this.functions=[];this.globals=[];this.strings=[];
  this.nextId=1;this.loops=0;this.breakable=0;this.switches=[];this.blockDepth=0;
  this.undeclaredCalls=[];this.reportedNames=new Set();
  this.indent=new Map();
  for(const t of tokens)if(t.file==='main'&&!this.indent.has(t.line))this.indent.set(t.line,t.col);
  this.misaligned=[];
 }
 /* ---------- tokens ---------- */
 peek(o){return this.toks[this.p+(o||0)]||this.eof;}
 next(){return this.toks[this.p++]||this.eof;}
 is(v,o){const t=this.peek(o);return (t.k==='p'||t.k==='kw')&&t.v===v;}
 accept(v){return this.is(v)?this.next():null;}
 describe(t){
  if(t.k==='eof')return 'the end of the file';
  if(t.k==='str')return 'a string';
  if(t.k==='int'||t.k==='float')return 'the number '+t.v;
  return '‘'+t.v+'’';
 }
 endOf(t){return {line:t.line,col:t.col+String(t.v).length,file:t.file};}
 expect(v,context){
  if(this.is(v))return this.next();
  const prev=this.toks[this.p-1],cur=this.peek();
  if(v===';'){
   if(prev&&(cur.k==='eof'||cur.line>prev.line||cur.file!==prev.file))throw new CError('Missing semicolon ; at the end of this line.',this.endOf(prev),'Every statement in C ends with a semicolon.');
   throw new CError('Expected ; before '+this.describe(cur)+'.',cur,context||'Every statement in C ends with a semicolon. Check for a missing operator or semicolon here.');
  }
  if(v===')'&&prev&&(cur.k==='eof'||cur.line>prev.line))throw new CError('Missing closing bracket ) on this line.',this.endOf(prev),'Every ( needs a matching ).');
  if(v==='}'&&cur.k==='eof')throw new CError('Missing } at the end of the file.',cur,'Every { needs a matching }. Check the end of each function, loop and if.');
  throw new CError('Expected '+v+(context?' '+context:'')+', but found '+this.describe(cur)+'.',cur);
 }
 /* ---------- diagnostics ---------- */
 error(message,at,tip){this.c.error(message,at,tip);}
 warn(message,at,tip){this.c.warn(message,at,tip);}
 /* ---------- scopes ---------- */
 pushScope(kind){this.scope=new Scope(this.scope,kind);}
 popScope(){this.scope=this.scope.parent;}
 lookup(name){for(let s=this.scope;s;s=s.parent){const x=s.names.get(name);if(x)return x;}return null;}
 lookupTag(name){for(let s=this.scope;s;s=s.parent){const x=s.tags.get(name);if(x)return x;}return null;}
 visibleNames(){const names=new Set();for(let s=this.scope;s;s=s.parent)for(const [n,sym] of s.names)if(!sym.lib&&!sym.implicit&&!sym.dummy)names.add(n);return names;}
 isTypedefName(t){if(t.k!=='id')return false;const s=this.lookup(t.v);return !!s&&s.kind==='typedef';}
 isTypeNameStart(o){const t=this.peek(o);return (t.k==='kw'&&TYPE_WORDS.has(t.v))||this.isTypedefName(t)||(t.k==='kw'&&t.v==='typeof');}
 isDeclarationStart(){
  const t=this.peek();
  if(t.k==='kw')return TYPE_WORDS.has(t.v)||STORAGE_WORDS.has(t.v)||t.v==='_Static_assert'||t.v==='static_assert'||t.v==='typeof';
  return this.isTypedefName(t)&&!this.is(':',1);
 }

 /* ---------- translation unit ---------- */
 parseUnit(){
  while(this.peek().k!=='eof')this.externalDeclaration();
  this.finish();
  return {functions:this.functions,globals:this.globals,strings:this.strings,fileScope:this.fileScope};
 }
 finish(){
  for(const call of this.undeclaredCalls){
   const sym=this.fileScope.names.get(call.name);
   const header=LIBRARY_HEADER[call.name];
   if(sym&&sym.kind==='func'&&!sym.implicit&&!sym.lib){
    this.error('The function '+call.name+' is used before it’s declared.',call.tok,'C reads your file from top to bottom. Move '+call.name+' above the function that calls it, or put a prototype near the top of the file: '+typeName(sym.type.ret)+' '+call.name+'('+(sym.type.params.map(p=>typeName(p.type,p.name||'')).join(', ')||'void')+');');
   }else if(NAME_TIPS[call.name])this.error(call.name+' isn’t declared.',call.tok,NAME_TIPS[call.name]);
   else if(header)this.error(call.name+' isn’t declared. It’s in <'+header+'>.',call.tok,'Add #include <'+header+'> at the top of your file.');
   else{
    const suggestion=closest(call.name,[...this.fileScope.names.keys()].filter(n=>{const s=this.fileScope.names.get(n);return s.kind==='func'&&!s.implicit;}));
    this.error('There’s no function called '+call.name+'.',call.tok,suggestion?'Did you mean '+suggestion+'?':'Check the spelling and capital letters. C is case-sensitive.');
   }
  }
  for(const sym of this.fileScope.names.values()){
   if(sym.kind==='func'&&!sym.defined&&!sym.lib&&!sym.implicit&&sym.used)this.error('The function '+sym.name+' is declared but never written.',sym.tok,'Its prototype says it exists, but there’s no body { … } for it anywhere in the file. Write the function, or check its name matches the prototype exactly.');
   if(sym.kind==='var'&&sym.storage==='extern'&&sym.used&&!sym.defined)this.error('The variable '+sym.name+' is declared extern but never defined.',sym.tok,'Remove extern so the variable is actually created.');
  }
 }
 externalDeclaration(){
  const t=this.peek();
  if(this.is(';')){this.next();return;}
  if(t.k==='kw'&&(t.v==='_Static_assert'||t.v==='static_assert')){this.staticAssert();return;}
  const spec=this.declSpecs();
  if(!spec){
   if(t.k==='id'&&this.is('(',1))throw new CError('The function '+t.v+' needs a return type.',t,t.v==='main'?'Write int main(void) { … }':'Put the type it returns before its name, eg int '+t.v+'(…), or void if it returns nothing.');
   if(t.k==='id'&&this.peek(1).k==='id')this.unknownType(t);
   if(t.k==='id'||t.k==='kw'||t.k==='p')throw new CError('Code can’t go outside a function.',t,'Statements like this have to be inside a function, such as main. Only declarations (variables, functions, structs, #include and #define) can go at the top level.');
   throw new CError('Expected a declaration, but found '+this.describe(t)+'.',t);
  }
  if(this.accept(';')){this.checkEmptyDeclaration(spec,t);return;}
  let first=true;
  for(;;){
   const d=this.declarator('named');
   const type=d.apply(spec.type);
   if(spec.storage==='typedef')this.defineTypedef(d,type);
   else if(unqual(type).k==='func'){
    const sym=this.declareFunction(d,type,spec);
    if(first&&this.is('{')){this.functionDefinition(sym,type,d);return;}
    if(first&&this.peek().k==='kw'&&TYPE_WORDS.has(this.peek().v))throw new CError('Old-style parameter declarations aren’t supported.',this.peek(),'Put the parameter types inside the brackets, eg int add(int a, int b)');
   }else this.declareGlobal(d,type,spec);
   first=false;
   if(!this.accept(','))break;
  }
  this.expect(';');
 }
 unknownType(t){
  const tip=NAME_TIPS[t.v]||(LIBRARY_HEADER[t.v]?'This type is defined in <'+LIBRARY_HEADER[t.v]+'>. Add #include <'+LIBRARY_HEADER[t.v]+'> at the top of your file.':null);
  const suggestion=tip?null:closest(t.v,['int','char','double','float','long','short','void','bool','unsigned',...[...this.visibleNames()].filter(n=>this.lookup(n).kind==='typedef')]);
  throw new CError('Unknown type name '+t.v+'.',t,tip||(suggestion?'Did you mean '+suggestion+'?':'Check the spelling, or define the type first (eg with struct or typedef).'));
 }
 checkEmptyDeclaration(spec,at){
  const t=unqual(spec.type);
  if(!spec.declaresTag&&!(t.isEnum)&&spec.storage!=='typedef')this.warn('This declaration doesn’t declare anything.',at);
 }
 staticAssert(){
  const t=this.next();this.expect('(');
  const e=this.conditional();
  let message='static assertion failed';
  if(this.accept(','))message=this.next().bytes?new TextDecoder().decode(new Uint8Array(this.toks[this.p-1].bytes)):message;
  this.expect(')');this.expect(';');
  if(e.op!=='num')this.error('_Static_assert needs a constant condition.',t);
  else if(!Number(e.value))this.error(message,t);
 }

 /* ---------- declaration specifiers ---------- */
 declSpecs(){
  let storage=null,isConst=false,base=null,declaresTag=false,any=false;
  const counts={};const start=this.peek();
  for(;;){
   const t=this.peek();
   if(t.k==='kw'){
    if(STORAGE_WORDS.has(t.v)){
     if(t.v==='_Thread_local')throw new CError('_Thread_local isn’t supported in C Lab.',t);
     this.next();any=true;
     if(t.v==='inline'||t.v==='__inline'||t.v==='__inline__'||t.v==='_Noreturn')continue;
     const s=t.v==='auto'||t.v==='register'?'auto':t.v==='constexpr'?'const':t.v;
     if(s==='const'){isConst=true;continue;}
     if(storage&&storage!==s)throw new CError('A declaration can only have one storage class (here '+storage+' and '+s+').',t);
     storage=s;continue;
    }
    if(t.v==='const'){this.next();isConst=true;any=true;continue;}
    if(['volatile','restrict','__restrict','__restrict__','_Atomic'].includes(t.v)){this.next();any=true;continue;}
    if(['void','char','short','int','long','float','double','signed','unsigned','_Bool','bool','_Complex'].includes(t.v)){
     if(base)throw new CError('Two types in one declaration ('+typeName(base)+' and '+t.v+').',t,'Is a semicolon missing on the line before?');
     if(t.v==='_Complex')throw new CError('Complex numbers aren’t supported in C Lab.',t);
     counts[t.v]=(counts[t.v]||0)+1;this.next();any=true;continue;
    }
    if(t.v==='struct'||t.v==='union'){
     if(base||Object.keys(counts).length)throw new CError('Two types in one declaration.',t,'Is a semicolon missing after a struct definition’s closing } ?');
     const r=this.structSpec();base=r.type;declaresTag=r.declaresTag;any=true;continue;
    }
    if(t.v==='enum'){
     if(base||Object.keys(counts).length)throw new CError('Two types in one declaration.',t);
     const r=this.enumSpec();base=r.type;declaresTag=r.declaresTag;any=true;continue;
    }
    if(t.v==='typeof')throw new CError('typeof isn’t supported in C Lab.',t);
   }else if(t.k==='id'&&!base&&!Object.keys(counts).length){
    const sym=this.lookup(t.v);
    if(sym&&sym.kind==='typedef'){base=sym.type;this.next();any=true;continue;}
   }
   break;
  }
  if(!any)return null;
  let type=base||this.basicType(counts,start);
  if(!type){
   const t=this.peek();
   if(t.k==='id'&&(this.peek(1).k==='id'||this.is('*',1))&&!this.lookup(t.v))this.unknownType(t);
   throw new CError('Expected a type'+(storage?' after '+storage:'')+'.',t);
  }
  if(isConst)type=qualify(type);
  return {type,storage,declaresTag,start};
 }
 basicType(c,at){
  const has=k=>c[k]||0;
  const keys=Object.keys(c);
  if(!keys.length)return null;
  if(has('signed')&&has('unsigned'))throw new CError('A type can’t be both signed and unsigned.',at);
  const u=has('unsigned');
  const bad=()=>{throw new CError('That combination of type words ('+keys.join(' ')+') isn’t a C type.',at);};
  if(has('void')){if(keys.length>1)bad();return T.void;}
  if(has('_Bool')||has('bool')){if(keys.length>1)bad();return T.bool;}
  if(has('float')){if(keys.length>1)bad();return T.float;}
  if(has('double')){if(keys.some(k=>k!=='double'&&k!=='long')||has('long')>1)bad();return has('long')?T.ldouble:T.double;}
  if(has('char')){if(has('short')||has('long')||has('int'))bad();return u?T.uchar:has('signed')?T.schar:T.char;}
  if(has('short')){if(has('long'))bad();return u?T.ushort:T.short;}
  if(has('long')>=3)throw new CError('long long long is too long! The biggest is long long.',at);
  if(has('long')===2)return u?T.ullong:T.llong;
  if(has('long'))return u?T.ulong:T.long;
  return u?T.uint:T.int;
 }
 structSpec(){
  const kw=this.next(),kind=kw.v;
  let tag=null,tagTok=null;
  if(this.peek().k==='id'){tagTok=this.next();tag=tagTok.v;}
  if(this.is('{')){
   let type=null;
   if(tag){
    const existing=this.scope.tags.get(tag);
    if(existing){
     if(existing.k!==kind)throw new CError(tag+' was already declared as a '+existing.k+'.',tagTok);
     if(existing.complete)throw new CError(kind+' '+tag+' is defined twice.',tagTok,'Each struct only needs defining once.');
     type=existing;
    }
   }
   if(!type){type={k:kind,tag,members:[],size:0,align:1,complete:false,id:this.nextId++};if(tag)this.scope.tags.set(tag,type);}
   const open=this.next();
   const members=[];
   while(!this.is('}')){
    if(this.peek().k==='eof')throw new CError('The { of this '+kind+' is never closed.',open,'Add a } and then a ; after the last member.');
    const spec=this.declSpecs();
    if(!spec){
     const t=this.peek();
     if(t.k==='id'&&!this.lookup(t.v)&&this.peek(1).k==='id')this.unknownType(t);
     throw new CError('Expected a member declaration, eg int age;',t);
    }
    if(spec.storage)throw new CError('Struct members can’t be '+spec.storage+'.',spec.start);
    if(this.accept(';')){
     const it=unqual(spec.type);
     if((it.k==='struct'||it.k==='union')&&!it.tag)members.push({name:null,anonymous:true,type:spec.type,tok:spec.start});
     else this.warn('This line in the '+kind+' doesn’t declare a member.',spec.start);
     continue;
    }
    for(;;){
     const d=this.declarator('named');
     const mtype=d.apply(spec.type);
     if(this.is(':'))throw new CError('Bit-fields aren’t supported in C Lab.',this.peek(),'Use a normal int member, and the bitwise operators & | << >> to work with individual bits.');
     const mt=unqual(mtype);
     if(mt.k==='func')throw new CError('A struct can’t contain a function.',d.tok,'Store a function pointer instead, eg int (*'+d.name+')(int);');
     if(mt.k==='array'&&mt.vla)throw new CError('Struct members need a fixed size.',d.tok,'Use a constant size, or a pointer to memory from malloc.');
     if(!mt.complete&&!(mt.k==='array'&&mt.len==null)){
      if(mt===type)throw new CError('A '+kind+' can’t contain itself.',d.tok,'Use a pointer instead: '+typeName(type)+' *'+d.name+';');
      throw new CError('The member '+d.name+' has type '+typeName(mtype)+', which isn’t complete yet.',d.tok,mt.k==='struct'?'Define that struct before this one, or store a pointer to it instead.':null);
     }
     members.push({name:d.name,type:mtype,tok:d.tok});
     if(!this.accept(','))break;
    }
    this.expect(';',null);
   }
   this.next();
   this.layout(type,members,kw);
   return {type,declaresTag:true};
  }
  if(!tag)throw new CError(kind+' needs a name or a { list of members }.',kw);
  let type=this.lookupTag(tag);
  if(type&&type.k!==kind)throw new CError(tag+' is a '+type.k+', not a '+kind+'.',tagTok);
  if(!type||(this.is(';')&&!this.scope.tags.has(tag)&&this.scope!==this.fileScope)){
   type={k:kind,tag,members:[],size:0,align:1,complete:false,id:this.nextId++};
   this.scope.tags.set(tag,type);
  }
  return {type,declaresTag:this.is(';')};
 }
 layout(type,members,at){
  let offset=0,align=1,size=0;
  const seen=new Set();
  members.forEach((m,i)=>{
   const mt=unqual(m.type);
   const flexible=mt.k==='array'&&mt.len==null;
   if(flexible&&(type.k!=='struct'||i!==members.length-1))throw new CError('Only the last member of a struct can be an array without a size.',m.tok);
   const a=alignOf(m.type),s=flexible?0:sizeOf(m.type);
   if(type.k==='struct'){offset=Math.ceil(offset/a)*a;m.offset=offset;offset+=s;}
   else{m.offset=0;size=Math.max(size,s);}
   align=Math.max(align,a);
   const names=m.anonymous?flattenMembers(unqual(m.type)).map(x=>x.name):[m.name];
   for(const n of names){if(seen.has(n))throw new CError('The member '+n+' appears twice in this '+type.k+'.',m.tok);seen.add(n);}
  });
  type.members=members;
  type.align=align;
  type.size=Math.ceil((type.k==='struct'?offset:size)/align)*align;
  type.complete=true;
 }
 enumSpec(){
  const kw=this.next();
  let tag=null,tagTok=null;
  if(this.peek().k==='id'){tagTok=this.next();tag=tagTok.v;}
  if(this.is('{')){
   const type=Object.assign(Object.create(T.int),{name:tag?'enum '+tag:'enum',isEnum:true});
   if(tag){
    if(this.scope.tags.has(tag))throw new CError('enum '+tag+' is defined twice.',tagTok);
    this.scope.tags.set(tag,type);
   }
   this.next();
   let value=0n;
   while(!this.is('}')){
    const nameTok=this.next();
    if(nameTok.k!=='id')throw new CError('Expected a name in the enum list, but found '+this.describe(nameTok)+'.',nameTok);
    if(this.accept('=')){
     const e=this.conditional();
     if(e.op!=='num'||!isInteger(e.type))throw new CError('An enum value must be a constant whole number.',nameTok);
     value=BigInt(e.value);
    }
    if(value>2147483647n||value<-2147483648n)throw new CError('This enum value doesn’t fit in an int.',nameTok);
    if(this.scope.names.has(nameTok.v))throw new CError(nameTok.v+' is already declared.',nameTok);
    this.scope.names.set(nameTok.v,{kind:'enumconst',name:nameTok.v,value:Number(value),type:T.int,tok:nameTok});
    value++;
    if(!this.accept(','))break;
   }
   this.expect('}','to close the enum');
   return {type,declaresTag:true};
  }
  if(!tag)throw new CError('enum needs a name or a { list of values }.',kw);
  const type=this.lookupTag(tag);
  if(!type)throw new CError('There’s no enum called '+tag+'.',tagTok);
  return {type,declaresTag:false};
 }

 /* ---------- declarators ---------- */
 declarator(mode){
  const pointers=[];
  while(this.accept('*')){
   let c=false;
   while(this.peek().k==='kw'&&['const','volatile','restrict','__restrict','__restrict__','_Atomic'].includes(this.peek().v))if(this.next().v==='const')c=true;
   pointers.push(c);
  }
  let inner=null,name=null,tok=null;
  if(this.is('(')&&this.nestedDeclaratorFollows()){
   this.next();inner=this.declarator(mode);this.expect(')');
  }else if(this.peek().k==='id'&&mode!=='abstract'){tok=this.next();name=tok.v;}
  else if(mode==='named'){
   const t=this.peek();
   if(t.k==='kw')throw new CError(t.v+' is a keyword, so it can’t be used as a name.',t,'Choose a different name.');
   if(t.k==='int')throw new CError('A name can’t start with a digit.',t);
   throw new CError('Expected a name here, but found '+this.describe(t)+'.',t);
  }
  const suffixes=[];
  for(;;){
   if(this.is('[')){suffixes.push(this.arraySuffix());continue;}
   if(this.is('(')){suffixes.push(this.functionSuffix(tok));continue;}
   break;
  }
  const at=tok||(inner&&inner.tok)||this.peek();
  return {
   name:inner?inner.name:name,tok:inner?inner.tok:tok,
   apply:base=>{
    let t=base;
    for(const c of pointers){t=ptrTo(t);if(c)t=qualify(t);}
    for(let i=suffixes.length-1;i>=0;i--)t=suffixes[i](t,at);
    return inner?inner.apply(t):t;
   }
  };
 }
 nestedDeclaratorFollows(){
  const t=this.peek(1);
  if(t.k==='p'&&(t.v==='*'||t.v==='('||t.v==='['))return t.v!=='('||!this.isTypeNameStart(2);
  if(t.k==='id')return !this.isTypedefName(t);
  return false;
 }
 arraySuffix(){
  const open=this.next();
  while(this.peek().k==='kw'&&['static','const','volatile','restrict'].includes(this.peek().v))this.next();
  if(this.accept(']'))return (t,at)=>this.makeArray(t,null,null,at);
  const e=this.assignment();
  this.expect(']','to close the array size');
  if(!isInteger(e.type))throw new CError('An array size must be a whole number, not '+typeName(e.type)+'.',open);
  if(e.op==='num'){
   const len=Number(e.value);
   if(len<0)throw new CError('An array can’t have a negative size.',open);
   return (t,at)=>this.makeArray(t,len,null,at);
  }
  return (t,at)=>this.makeArray(t,null,e,at);
 }
 makeArray(t,len,vlaExpr,at){
  const et=unqual(t);
  if(et.k==='void')throw new CError('You can’t have an array of void.',at);
  if(et.k==='func')throw new CError('You can’t have an array of functions.',at,'Use an array of function pointers instead.');
  if(!et.complete&&!isVLA(et))throw new CError(et.k==='array'?'Only the first size of a multi-dimensional array can be left out.':'The array’s element type '+typeName(t)+' isn’t complete.',at,et.k==='array'?'Give the other sizes, eg int grid[][3]':null);
  const a=arrayOf(t,len);
  if(vlaExpr){a.vla={expr:vlaExpr,id:this.nextId++};a.complete=true;a.size=undefined;}
  else if(!isVLA(t)&&len!=null&&len*et.size>16*1024*1024)throw new CError('This array is too big ('+Math.round(len*et.size/1048576)+' MB). C Lab gives programs 32 MB of memory.',at);
  if(isVLA(t))a.size=undefined;
  return a;
 }
 functionSuffix(nameTok){
  this.next();
  if(this.accept(')'))return (t,at)=>this.makeFunction(t,[],false,at,true);
  if(this.is('void')&&this.is(')',1)){this.next();this.next();return (t,at)=>this.makeFunction(t,[],false,at);}
  const params=[];let variadic=false;
  this.pushScope('prototype');
  try{
   for(;;){
    if(this.accept('...')){variadic=true;break;}
    const spec=this.declSpecs();
    if(!spec){
     const t=this.peek();
     if(t.k==='id'&&(this.is(',',1)||this.is(')',1)))throw new CError('The parameter '+t.v+' needs a type.',t,'Write the type before each parameter, eg int '+t.v);
     if(t.k==='id'&&this.peek(1).k==='id')this.unknownType(t);
     throw new CError('Expected a parameter type, but found '+this.describe(t)+'.',t);
    }
    const d=this.declarator('either');
    let pt=d.apply(spec.type);
    const u=unqual(pt);
    let declaredAsArray=false;
    if(u.k==='array'){pt=ptrTo(u.of);if(isVLA(u.of))pt.vlaInner=true;declaredAsArray=true;}
    else if(u.k==='func')pt=ptrTo(pt);
    if(unqual(pt).k==='void')throw new CError(d.name?'A parameter can’t have type void.':'void must be the only thing in the brackets, meaning “no parameters”.',d.tok||spec.start);
    if(spec.storage&&spec.storage!=='auto')throw new CError('Parameters can’t be '+spec.storage+'.',spec.start);
    const sym={kind:'var',name:d.name,type:pt,storage:'param',id:this.nextId++,tok:d.tok||spec.start,addrTaken:false,declaredAsArray};
    if(d.name){
     if(this.scope.names.has(d.name))throw new CError('Two parameters are called '+d.name+'.',d.tok);
     this.scope.names.set(d.name,sym);
    }
    params.push({name:d.name,type:pt,tok:d.tok||spec.start,sym});
    if(!this.accept(','))break;
   }
  }finally{this.popScope();}
  this.expect(')','to close the parameter list');
  return (t,at)=>this.makeFunction(t,params,variadic,at);
 }
 makeFunction(ret,params,variadic,at,emptyBrackets){
  const r=unqual(ret);
  if(r.k==='array')throw new CError('A function can’t return an array.',at,'Return a pointer, or pass the array in as a parameter and fill it.');
  if(r.k==='func')throw new CError('A function can’t return a function.',at);
  return {k:'func',ret,params,variadic,emptyBrackets:!!emptyBrackets,size:1,align:1,complete:false};
 }
 typeName(){
  const spec=this.declSpecs();
  if(!spec)throw new CError('Expected a type.',this.peek());
  if(spec.storage)throw new CError(spec.storage+' isn’t allowed here.',spec.start);
  return this.declarator('abstract').apply(spec.type);
 }

 /* ---------- declarations ---------- */
 defineTypedef(d,type){
  const existing=this.scope.names.get(d.name);
  if(existing){
   if(existing.kind==='typedef'&&sameType(existing.type,type))return;
   throw new CError(d.name+' is already declared'+(existing.tok&&existing.tok.file==='main'?' on line '+existing.tok.line:'')+'.',d.tok);
  }
  const u=unqual(type);
  if((u.k==='struct'||u.k==='union')&&!u.tag&&!u.typedefName)u.typedefName=d.name;
  this.scope.names.set(d.name,{kind:'typedef',name:d.name,type,tok:d.tok});
 }
 declareFunction(d,type,spec){
  const name=d.name;
  if(name==='main'&&!sameType(unqual(type).ret,T.int)){
   if(unqual(unqual(type).ret).k==='void')this.warn('main should return int, not void.',d.tok,'Write int main(void) and end it with return 0;');
   else throw new CError('main must return int.',d.tok,'Write int main(void) { … }');
  }
  let sym=this.fileScope.names.get(name);
  if(sym&&sym.kind!=='func'){
   if(sym.implicit===undefined)throw new CError(name+' is already declared as a '+(sym.kind==='typedef'?'type':'variable')+(sym.tok&&sym.tok.file==='main'?' on line '+sym.tok.line:'')+'.',d.tok,'Give the function a different name.');
  }
  if(sym&&sym.kind==='func'&&!sym.implicit){
   if(!sameType(sym.type,type)){
    if(sym.lib)throw new CError(name+' is already the name of a standard library function in <'+sym.header+'>.',d.tok,'Choose a different name for your function, eg my_'+name+'.');
    throw new CError('This doesn’t match the earlier declaration of '+name+(sym.tok&&sym.tok.file==='main'?' on line '+sym.tok.line:'')+'.',d.tok,'The return type and parameter types must be the same each time. Earlier it was: '+typeName(sym.type,name)+(unqual(sym.type).emptyBrackets?'. In modern C, empty brackets () mean the function takes no parameters.':''));
   }
   if(!sym.defined)sym.type=type;
  }else{
   const lib=!!(d.tok&&d.tok.file&&d.tok.file.startsWith('<'));
   sym={kind:'func',name,type,id:this.nextId++,tok:d.tok,defined:false,lib,header:lib?d.tok.file.slice(1,-1):null,isStatic:spec.storage==='static'};
   this.fileScope.names.set(name,sym);
  }
  if(this.scope!==this.fileScope)this.scope.names.set(name,sym);
  return sym;
 }
 functionDefinition(sym,type,d){
  if(this.scope!==this.fileScope)throw new CError('Functions can’t be defined inside other functions.',d.tok,'Move this function outside, above the one it’s in. Is a } missing before it?');
  if(sym.defined)throw new CError('The function '+sym.name+' is written twice'+(sym.defTok?' (first on line '+sym.defTok.line+')':'')+'.',d.tok,'Each function can only be defined once. Rename one of them.');
  if(sym.lib){sym.lib=false;sym.overridesLibrary=true;}
  sym.defined=true;sym.type=type;sym.defTok=d.tok;
  const ft=unqual(type);
  if(isStruct(ft.ret)&&!unqual(ft.ret).complete)throw new CError('The return type '+typeName(ft.ret)+' isn’t defined yet.',d.tok);
  const fn={sym,name:sym.name,type:ft,params:[],locals:[],tok:d.tok,endLine:0};
  this.fn=fn;
  this.pushScope('function');
  for(const p of ft.params){
   if(!p.name)throw new CError('Each parameter needs a name when you write the function’s body.',p.tok);
   const ps=p.sym;ps.func=fn;
   if(isStruct(ps.type)&&!unqual(ps.type).complete)throw new CError('The parameter '+p.name+' has a type that isn’t defined yet.',p.tok);
   fn.params.push(ps);
   this.scope.names.set(p.name,ps);
  }
  fn.body=this.compound(false);
  fn.endLine=this.toks[this.p-1].line;
  this.popScope();
  this.fn=null;
  this.functions.push(fn);
 }
 declareGlobal(d,type,spec){
  const name=d.name;
  const u=unqual(type);
  if(isVLA(u))throw new CError('Global arrays need a constant size.',d.tok,'Use a number, or a #define constant, eg #define SIZE 10 then int scores[SIZE];');
  let sym=this.fileScope.names.get(name);
  if(sym){
   if(sym.kind!=='var')throw new CError(name+' is already declared as a '+(sym.kind==='func'?'function':sym.kind==='typedef'?'type':'constant')+'.',d.tok);
   if(!sameType(sym.type,type))throw new CError(name+' was declared earlier with a different type ('+typeName(sym.type)+').',d.tok);
   if(unqual(type).k==='array'&&unqual(type).len!=null)sym.type=type;
  }else{
   sym={kind:'var',name,type,storage:spec.storage==='extern'?'extern':'global',id:this.nextId++,tok:d.tok,addrTaken:false,isStatic:spec.storage==='static',defined:spec.storage!=='extern'};
   this.fileScope.names.set(name,sym);
  }
  if(spec.storage!=='extern'&&!sym.defined){sym.defined=true;sym.storage='global';}
  if(this.accept('=')){
   if(sym.init)throw new CError(name+' is given a starting value twice.',d.tok);
   const init=this.initializer();
   const result=this.flattenInitializer(sym.type,init,name);
   if(result.type)sym.type=result.type;
   sym.init=result.items;
   for(const item of result.items){
    if(item.expr){
     item.value=this.constValue(item.expr);
     if(!item.value)this.error('A global variable’s starting value must be a constant.',item.expr.tok||d.tok,'Constants are things like 5, 2.5, \'a\', "text" or &otherGlobal. To start it with a calculated value, set it at the beginning of main instead.');
    }
   }
   sym.defined=true;sym.storage='global';
  }
  const t=unqual(sym.type);
  if(sym.storage!=='extern'){
   if(t.k==='array'&&t.len==null)throw new CError('The array '+name+' needs a size.',d.tok,'Give it a size, eg int '+name+'[10]; or a list of starting values.');
   if(!t.complete)throw new CError('The type of '+name+' ('+typeName(sym.type)+') isn’t complete, so C doesn’t know how big it is.',d.tok);
   if(!this.globals.includes(sym))this.globals.push(sym);
  }
 }
 /* One declaration statement inside a function. */
 localDeclaration(){
  const spec=this.declSpecs();
  const start=spec.start;
  if(this.accept(';')){this.checkEmptyDeclaration(spec,start);return {s:'empty',tok:start};}
  const list=[];
  for(;;){
   const d=this.declarator('named');
   const type=d.apply(spec.type);
   const u=unqual(type);
   if(spec.storage==='typedef')this.defineTypedef(d,type);
   else if(u.k==='func')this.declareFunction(d,type,spec);
   else if(spec.storage==='extern'){
    const g=this.fileScope.names.get(d.name);
    if(g&&g.kind==='var'){this.scope.names.set(d.name,g);}
    else{
     const sym={kind:'var',name:d.name,type,storage:'extern',id:this.nextId++,tok:d.tok,addrTaken:false,defined:false};
     this.fileScope.names.set(d.name,sym);this.scope.names.set(d.name,sym);
    }
   }else list.push(this.localVariable(d,type,spec));
   if(!this.accept(','))break;
  }
  this.expect(';');
  if(list.length===1)return list[0];
  return {s:'multi',list,tok:start};
 }
 localVariable(d,type,spec){
  const name=d.name;
  const existing=this.scope.names.get(name);
  if(existing){
   if(existing.kind==='var'&&existing.storage==='param')throw new CError(name+' is already a parameter of this function.',d.tok,'Use a different name for the new variable, or just use the parameter.');
   throw new CError(name+' is already declared'+(existing.tok&&existing.tok.file==='main'&&existing.tok.line?' on line '+existing.tok.line:'')+'.',d.tok,'To change its value, leave out the type: '+name+' = …;');
  }
  const isStatic=spec.storage==='static';
  const sym={kind:'var',name,type,storage:isStatic?'static':'local',id:this.nextId++,tok:d.tok,func:this.fn,addrTaken:false};
  const u=unqual(type);
  if(isVLA(u)){
   if(isStatic)throw new CError('A static array needs a constant size.',d.tok);
   sym.vla=true;
  }
  this.scope.names.set(name,sym);
  let items=null;
  if(this.accept('=')){
   if(sym.vla)throw new CError('A variable-length array can’t be given starting values.',d.tok,'Fill it with a loop after declaring it, or use a constant size.');
   const init=this.initializer();
   const result=this.flattenInitializer(type,init,name);
   if(result.type)sym.type=result.type;
   items=result.items;
  }
  const t=unqual(sym.type);
  if(t.k==='array'&&t.len==null&&!t.vla)throw new CError('The array '+name+' needs a size.',d.tok,'Give it a size, eg int '+name+'[10]; or a list of starting values, eg int '+name+'[] = {1, 2, 3};');
  if(t.k==='void')throw new CError('A variable can’t have type void.',d.tok,'void means “no value”. Choose a type such as int.');
  if(!t.complete&&!t.vla)throw new CError('The type of '+name+' ('+typeName(sym.type)+') isn’t complete, so C doesn’t know how big it is.',d.tok,isStruct(t)?'Define the '+t.k+' (with its members) before using it.':null);
  if(isStatic){
   sym.storage='static';sym.init=items;sym.defined=true;
   for(const item of items||[])if(item.expr){item.value=this.constValue(item.expr);if(!item.value)this.error('A static variable’s starting value must be a constant.',item.expr.tok||d.tok);}
   this.globals.push(sym);
   return {s:'empty',tok:d.tok};
  }
  this.fn.locals.push(sym);
  if(!items&&!sym.vla&&isScalar(t))sym.noInit=true;
  return {s:'decl',sym,items,tok:d.tok};
 }

 /* ---------- initializers ---------- */
 initializer(){
  if(this.is('{')){
   const open=this.next();const items=[];
   while(!this.is('}')){
    let designators=null;
    while(this.is('.')||this.is('[')){
     designators=designators||[];
     if(this.accept('.')){
      const n=this.next();
      if(n.k!=='id')throw new CError('Expected a member name after the dot.',n);
      designators.push({member:n.v,tok:n});
     }else{
      const o=this.next();const e=this.conditional();this.expect(']');
      if(e.op!=='num')throw new CError('The index in [ ] = must be a constant.',o);
      designators.push({index:Number(e.value),tok:o});
     }
    }
    if(designators)this.expect('=');
    const value=this.initializer();
    items.push({designators,value});
    if(!this.accept(','))break;
   }
   this.expect('}','to close the list of starting values');
   return {list:items,tok:open};
  }
  const tok=this.peek();
  return {expr:this.assignment(),tok};
 }
 /* Turns an initializer into a flat list of {off, type, expr} or {off, bytes} items. */
 flattenInitializer(type,init,name){
  const items=[];
  let finalType=null;
  const t=unqual(type);
  if(t.k==='array'&&t.len==null){
   let count;
   if(init.list)count=this.initArray(t,init.list,0,0,items,true,name).count;
   else if(init.expr&&isCharType(t.of)&&init.expr.op==='str'){count=init.expr.bytes.length;items.push({off:0,bytes:init.expr.bytes,len:count});}
   else throw new CError('An array must be given its starting values in { }, eg {1, 2, 3}.',init.tok);
   finalType=arrayOf(t.of,count);
   if(type.const)finalType=qualify(finalType);
  }else this.initObject(type,init,0,items,name);
  return {items,type:finalType};
 }
 initObject(type,init,off,items,name){
  const t=unqual(type);
  if(init.list){
   if(t.k==='array'){this.initArray(t,init.list,0,off,items,true,name);return;}
   if(isStruct(t)){this.initStruct(t,init.list,0,off,items,true,name);return;}
   if(!init.list.length){items.push({off,type,expr:this.num(0,T.int,init.tok),zero:true});return;}
   if(init.list.length>1)this.warn('Too many values in { } for '+name+', which holds just one value.',init.tok);
   this.initObject(type,init.list[0].value,off,items,name);
   return;
  }
  const e=init.expr;
  if(t.k==='array'){
   if(isCharType(t.of)&&e.op==='str'){
    if(e.bytes.length-1>t.len)this.warn('The string is too long for '+name+' (it has '+(e.bytes.length-1)+' characters but the array holds '+t.len+').',e.tok,'Make the array bigger. Remember to leave room for the \\0 that ends every string.');
    items.push({off,bytes:e.bytes.slice(0,t.len),len:t.len});return;
   }
   throw new CError('An array must be given its starting values in { }, eg {1, 2, 3}.',e.tok,unqual(e.type).k==='array'?'Arrays can’t be copied with =. Copy the elements with a loop, or use memcpy.':null);
  }
  if(isStruct(t)){
   const et=unqual(e.type);
   if(et===t){items.push({off,type,expr:e});return;}
   throw new CError('A '+t.k+' must be given its starting values in { }, eg {1, 2}.',e.tok);
  }
  items.push({off,type,expr:this.assignConv(e,type,'initialise '+name,e.tok)});
 }
 initArray(t,list,pos,off,items,braced,name){
  const elem=t.of,esize=sizeOf(elem);
  let index=0,count=0;
  while(pos<list.length){
   const item=list[pos];
   if(item.designators){
    if(!braced)break;
    const d=item.designators[0];
    if(d.index===undefined)throw new CError('Use [index] = to set an element of an array.',d.tok);
    if(t.len!=null&&d.index>=t.len)throw new CError('Index '+d.index+' is past the end of the array (which has '+t.len+' elements).',d.tok);
    if(d.index<0)throw new CError('An array index can’t be negative.',d.tok);
    index=d.index;
    if(item.designators.length>1){
     this.initDesignated(elem,item.designators.slice(1),item.value,off+index*esize,items,name);
     pos++;index++;count=Math.max(count,index);continue;
    }
   }else if(t.len!=null&&index>=t.len){
    if(braced){this.warn('There are more values than '+name+' has room for ('+t.len+'). The extra ones are ignored.',list[pos].value.tok);break;}
    break;
   }
   const value=item.value;
   const eu=unqual(elem);
   if(isAggregate(eu)&&value.expr&&!(eu.k==='array'&&isCharType(eu.of)&&value.expr.op==='str')&&!(isStruct(eu)&&unqual(value.expr.type)===eu)){
    pos=eu.k==='array'?this.initArray(eu,list,pos,off+index*esize,items,false,name).pos:this.initStruct(eu,list,pos,off+index*esize,items,false,name);
   }else{this.initObject(elem,value,off+index*esize,items,name);pos++;}
   index++;count=Math.max(count,index);
  }
  return {pos,count};
 }
 initStruct(t,list,pos,off,items,braced,name){
  const members=t.members.filter(m=>m.name||m.anonymous);
  let mi=0;
  while(pos<list.length){
   const item=list[pos];
   if(item.designators){
    if(!braced)break;
    const d=item.designators[0];
    if(d.member===undefined)throw new CError('Use .member = to set a member of a struct.',d.tok);
    const found=findMember(t,d.member);
    if(!found)throw new CError(typeName(t)+' has no member called '+d.member+'.',d.tok,memberTip(t,d.member));
    if(item.designators.length>1||found.path){
     this.initDesignated(found.type,item.designators.slice(1),item.value,off+found.offset,items,name);
     mi=members.findIndex(m=>m.name===d.member)+1;pos++;continue;
    }
    mi=members.findIndex(m=>m.name===d.member);
   }else if(mi>=members.length||(t.k==='union'&&mi>0)){
    if(braced){this.warn('There are more values than '+typeName(t)+' has members.',list[pos].value.tok);break;}
    break;
   }
   const m=members[mi];
   const value=item.value;
   const mu=unqual(m.type);
   if(isAggregate(mu)&&value.expr&&!(mu.k==='array'&&isCharType(mu.of)&&value.expr.op==='str')&&!(isStruct(mu)&&unqual(value.expr.type)===mu)){
    pos=mu.k==='array'?this.initArray(mu,list,pos,off+m.offset,items,false,name).pos:this.initStruct(mu,list,pos,off+m.offset,items,false,name);
   }else{this.initObject(m.type,value,off+m.offset,items,name);pos++;}
   mi++;
   if(t.k==='union')break;
  }
  return pos;
 }
 initDesignated(type,designators,value,off,items,name){
  if(!designators.length){this.initObject(type,value,off,items,name);return;}
  const t=unqual(type),d=designators[0];
  if(d.member!==undefined){
   if(!isStruct(t))throw new CError('.'+d.member+' only works on a struct.',d.tok);
   const m=findMember(t,d.member);
   if(!m)throw new CError(typeName(t)+' has no member called '+d.member+'.',d.tok,memberTip(t,d.member));
   this.initDesignated(m.type,designators.slice(1),value,off+m.offset,items,name);
  }else{
   if(t.k!=='array')throw new CError('[index] only works on an array.',d.tok);
   this.initDesignated(t.of,designators.slice(1),value,off+d.index*sizeOf(t.of),items,name);
  }
 }

 /* ---------- statements ---------- */
 statement(){
  const t=this.peek();
  if(t.k==='p'&&t.v==='{')return this.compound(true);
  if(t.k==='kw'){
   switch(t.v){
    case 'if':return this.ifStatement();
    case 'while':return this.whileStatement();
    case 'do':return this.doStatement();
    case 'for':return this.forStatement();
    case 'switch':return this.switchStatement();
    case 'case':case 'default':return this.caseLabel();
    case 'return':return this.returnStatement();
    case 'break':
     this.next();
     if(!this.breakable)throw new CError('break can only be used inside a loop or a switch.',t);
     this.expect(';');return {s:'break',tok:t};
    case 'continue':
     this.next();
     if(!this.loops)throw new CError('continue can only be used inside a loop.',t);
     this.expect(';');return {s:'continue',tok:t};
    case 'goto':throw new CError('goto isn’t supported in C Lab.',t,'Use a loop with break or continue, or a function with return, instead.');
    case 'else':throw new CError('This else doesn’t have a matching if.',t,'Check there isn’t a semicolon straight after the if (…), and that the if’s { } are matched.');
    case '_Static_assert':case 'static_assert':this.staticAssert();return {s:'empty',tok:t};
   }
  }
  if(t.k==='id'&&this.is(':',1)&&!this.isTypedefName(t)){
   this.next();this.next();
   if(this.is('}'))return {s:'empty',tok:t};
   return this.statement();
  }
  if(this.isDeclarationStart())return this.localDeclaration();
  if(t.k==='p'&&t.v===';'){this.next();return {s:'empty',tok:t};}
  if(t.k==='id'&&!this.lookup(t.v)&&(this.peek(1).k==='id'||(this.is('*',1)&&this.peek(2).k==='id'&&(this.is('=',3)||this.is(';',3)))))this.unknownType(t);
  const e=this.expression();
  this.expect(';');
  this.checkUselessStatement(e,t);
  return {s:'expr',e,tok:t};
 }
 checkUselessStatement(e,t){
  if(e.op==='cmp'&&e.o==='=='&&e.l.op==='var')this.warn('This compares with == but doesn’t use the result.',e.tok,'To change the variable, use a single =, eg '+e.l.sym.name+' = …;');
  else if(['bin','num','fnum','var','cmp'].includes(e.op)&&!this.c.inHeader)this.warn('This statement does nothing with its value.',t,e.op==='var'?'Did you mean to call a function (with brackets) or change the variable?':null);
 }
 compound(newScope){
  const open=this.expect('{');
  this.blockDepth++;
  if(newScope)this.pushScope('block');
  const list=[];
  while(!this.is('}')){
   if(this.peek().k==='eof'){
    const suspect=this.misaligned.filter(m=>m.open.line>open.line).pop();
    if(suspect)throw new CError('A } is missing. The { on line '+suspect.open.line+' looks like the one that isn’t closed.',suspect.open,'The } on line '+suspect.close.line+' lines up with line '+open.line+', not line '+suspect.open.line+'. Add a } to close the block that starts on line '+suspect.open.line+'.');
    throw new CError('The { on line '+open.line+' is never closed with a }.',open,'Every { needs a matching }. Check the end of each function, loop and if.');
   }
   list.push(this.statement());
  }
  const close=this.next();
  if(open.file==='main'&&close.file==='main'&&this.indent.get(close.line)===close.col&&this.indent.get(open.line)!==close.col)this.misaligned.push({open,close});
  if(newScope)this.popScope();
  this.blockDepth--;
  return {s:'block',list,tok:open};
 }
 condition(word){
  this.expect('(','after '+word);
  const e=this.decay(this.expression());
  this.expect(')','to close the '+word+' condition');
  this.checkScalar(e,'The '+word+' condition');
  if(e.op==='assign'&&!e.paren)this.warn('This condition uses = (which assigns) rather than == (which compares).',e.tok,'Did you mean == ? If you really mean to assign, put extra brackets round it.');
  return e;
 }
 emptyBodyCheck(word,closeLine){
  const t=this.peek();
  if(t.k==='p'&&t.v===';'&&t.line===closeLine)this.warn('The semicolon straight after '+word+' (…) ends the '+word+', so the code below isn’t part of it.',t,'Remove that semicolon.');
 }
 ifStatement(){
  const tok=this.next();
  const c=this.condition('if');
  this.emptyBodyCheck('if',this.toks[this.p-1].line);
  const then=this.statement();
  let otherwise=null;
  if(this.accept('else'))otherwise=this.statement();
  return {s:'if',c,then,otherwise,tok};
 }
 loopBody(){this.loops++;this.breakable++;try{return this.statement();}finally{this.loops--;this.breakable--;}}
 whileStatement(){
  const tok=this.next();
  const c=this.condition('while');
  this.emptyBodyCheck('while',this.toks[this.p-1].line);
  return {s:'while',c,body:this.loopBody(),tok};
 }
 doStatement(){
  const tok=this.next();
  const body=this.loopBody();
  if(!this.is('while'))throw new CError('A do loop needs while (condition); after its body.',this.peek(),'Write do { … } while (condition);');
  this.next();
  const c=this.condition('while');
  this.expect(';',null);
  return {s:'do',c,body,tok};
 }
 forStatement(){
  const tok=this.next();
  this.expect('(','after for');
  this.checkForParts(tok);
  this.pushScope('block');
  let init=null,c=null,step=null;
  if(this.isDeclarationStart())init=this.localDeclaration();
  else if(!this.accept(';')){
   const e=this.expression();
   if(this.is(',')||this.is(')'))throw new CError('A for loop has three parts separated by semicolons: for (start; condition; step)',this.peek(),'Use ; not , between the parts, eg for (int i = 0; i < 10; i++)');
   this.expect(';','after the first part of the for loop');
   init={s:'expr',e,tok};
  }
  if(!this.is(';')){
   c=this.decay(this.expression());
   this.checkScalar(c,'The for loop condition');
   if(c.op==='assign'&&!c.paren)this.warn('This condition uses = (which assigns) rather than == (which compares).',c.tok,'Did you mean == ?');
  }
  if(this.is(')')&&!this.is(';'))throw new CError('A for loop has three parts separated by semicolons: for (start; condition; step)',this.peek(),'Even if you leave a part empty, both semicolons must be there.');
  this.expect(';','after the condition of the for loop');
  if(!this.is(')'))step=this.expression();
  this.expect(')','to close the for loop’s brackets');
  this.emptyBodyCheck('for',this.toks[this.p-1].line);
  const body=this.loopBody();
  this.popScope();
  return {s:'for',init,c,step,body,tok};
 }
 checkForParts(tok){
  let depth=0,semicolons=0,commas=0;
  for(let i=this.p;i<this.toks.length;i++){
   const t=this.toks[i];
   if(t.k!=='p')continue;
   if(t.v==='('||t.v==='['||t.v==='{')depth++;
   else if(t.v===')'||t.v===']'||t.v==='}'){if(!depth)break;depth--;}
   else if(!depth&&t.v===';')semicolons++;
   else if(!depth&&t.v===',')commas++;
  }
  if(semicolons<2)throw new CError('A for loop has three parts separated by semicolons: for (start; condition; step)',tok,commas?'Use ; not , between the parts, eg for (int i = 0; i < 10; i++)':'Even if you leave a part empty, both semicolons must be there, eg for (;;)');
 }
 switchStatement(){
  const tok=this.next();
  this.expect('(','after switch');
  let v=this.decay(this.expression());
  this.expect(')');
  if(!isInteger(v.type)){
   const tip=isPointer(v.type)?'You can’t switch on a string in C. Use if / else if with strcmp(a, b) == 0 instead.':'switch only works with whole numbers and chars. Use if / else if for other types.';
   throw new CError('switch needs a whole number or a char, but this is '+typeName(v.type)+'.',v.tok||tok,tip);
  }
  v=this.conv(v,promote(v.type));
  const sw={s:'switch',v,cases:new Map(),hasDefault:false,tok,depth:this.blockDepth+1};
  this.switches.push(sw);this.breakable++;
  try{sw.body=this.statement();}finally{this.switches.pop();this.breakable--;}
  return sw;
 }
 caseLabel(){
  const tok=this.next();
  const sw=this.switches[this.switches.length-1];
  if(!sw)throw new CError(tok.v+' can only be used inside a switch.',tok);
  if(this.blockDepth!==sw.depth)throw new CError('In C Lab, '+tok.v+' labels must be directly inside the switch’s { }.',tok,'Move this '+tok.v+' so it isn’t inside another block, loop or if.');
  if(tok.v==='default'){
   if(sw.hasDefault)throw new CError('This switch has two default labels.',tok);
   sw.hasDefault=true;
   this.expect(':','after default');
   return {s:'case',isDefault:true,tok,stmt:this.is('}')?{s:'empty',tok}:this.statement()};
  }
  let e=this.conditional();
  if(e.op!=='num'||!isInteger(e.type)){
   const tip=e.op==='str'||(e.op==='decay'&&e.e.op==='str')?'case labels must be single values like 3 or \'a\'. Strings can’t be used in a switch.':'case labels must be constants, like 3 or \'a\'. For conditions such as x > 5, use if / else if.';
   throw new CError('case needs a constant value.',tok,tip);
  }
  const value=Number(this.conv(e,sw.v.type).value);
  if(sw.cases.has(value))throw new CError('case '+e.value+' appears twice in this switch.',tok);
  sw.cases.set(value,tok);
  if(this.is(';'))throw new CError('Use a colon after a case value: case '+e.value+':',this.peek());
  this.expect(':','after the case value');
  return {s:'case',value,tok,stmt:this.is('}')?{s:'empty',tok}:this.statement()};
 }
 returnStatement(){
  const tok=this.next();
  const ret=this.fn.type.ret;
  if(this.accept(';')){
   if(unqual(ret).k!=='void')this.error(this.fn.name+' must return a value here, because it returns '+typeName(ret)+'.',tok,'Write return followed by a value, eg return 0;');
   return {s:'return',e:null,tok};
  }
  const e=this.expression();
  this.expect(';');
  if(unqual(ret).k==='void'){
   if(unqual(e.type).k==='void')return {s:'return',e:null,effect:e,tok};
   this.error(this.fn.name+' is void, so it can’t return a value.',tok,'Change void to the type you want to return (eg int), or remove the value after return.');
   return {s:'return',e:null,tok};
  }
  const local=this.localAddress(e);
  if(local)this.warn(this.fn.name+' returns the address of '+(local.compound?'a compound literal':'its local variable '+local.name)+', which disappears when the function returns.',e.tok||tok,'Use malloc for memory that must outlive the function, or have the caller pass in an array to fill.');
  return {s:'return',e:this.assignConv(e,ret,'return from '+this.fn.name,e.tok||tok),tok};
 }
 /* The local variable whose address e is, if any (eg &count, or an array name). */
 localAddress(e){
  let x=e;
  while(x.op==='cast')x=x.e;
  const isArray=(x.op==='var'||x.op==='member')&&unqual(x.type).k==='array';
  if(x.op==='decay'||x.op==='addr'||isArray){
   let target=isArray?x:x.e;
   while(target&&target.op==='member')target=target.e;
   if(target&&target.op==='var'&&target.sym&&target.sym.storage==='local'&&target.sym.func===this.fn)return target.sym;
  }
  return null;
 }

 /* ---------- expressions ---------- */
 expression(){
  let e=this.assignment();
  while(this.is(',')){
   const tok=this.next();
   const r=this.assignment();
   e={op:'comma',type:r.type,l:e,r:this.decay(r),tok};
  }
  return e;
 }
 assignment(){
  const left=this.conditional();
  const t=this.peek();
  if(t.k==='p'&&ASSIGN_OPS.has(t.v)){this.next();const right=this.assignment();return this.assign(t.v,left,right,t);}
  return left;
 }
 conditional(){
  const c=this.binaryLevel(0);
  if(this.is('?')){
   const tok=this.next();
   const a=this.expression();
   this.expect(':','in the ? : operator');
   const b=this.conditional();
   return this.makeConditional(c,a,b,tok);
  }
  return c;
 }
 binaryLevel(level){
  if(level===BINARY_LEVELS.length)return this.castExpression();
  let left=this.binaryLevel(level+1);
  for(;;){
   const t=this.peek();
   if(t.k!=='p'||!BINARY_LEVELS[level].includes(t.v))return left;
   this.next();
   const right=this.binaryLevel(level+1);
   left=this.binary(t.v,left,right,t);
  }
 }
 castExpression(){
  if(this.is('(')&&this.isTypeNameStart(1)){
   const open=this.next();
   const type=this.typeName();
   this.expect(')','to close the cast');
   if(this.is('{'))return this.postfixFrom(this.compoundLiteral(type,open));
   return this.cast(type,this.castExpression(),open);
  }
  return this.unaryExpression();
 }
 unaryExpression(){
  const t=this.peek();
  if(t.k==='p'){
   switch(t.v){
    case '++':case '--':this.next();return this.incdec(t.v,this.unaryExpression(),true,t);
    case '&':this.next();return this.addressOf(this.castExpression(),t);
    case '*':this.next();return this.deref(this.castExpression(),t);
    case '+':case '-':case '~':case '!':this.next();return this.unary(t.v,this.castExpression(),t);
   }
  }
  if(t.k==='kw'&&t.v==='sizeof'){
   this.next();
   if(this.is('(')&&this.isTypeNameStart(1)){
    this.next();const type=this.typeName();this.expect(')');
    if(this.is('{'))return this.sizeofExpr(this.postfixFrom(this.compoundLiteral(type,t)),t);
    return this.sizeofType(type,t);
   }
   return this.sizeofExpr(this.unaryExpression(),t);
  }
  if(t.k==='kw'&&(t.v==='_Alignof'||t.v==='alignof')){
   this.next();this.expect('(');const type=this.typeName();this.expect(')');
   return this.num(alignOf(type),T.ulong,t);
  }
  return this.postfixFrom(this.primary());
 }
 postfixFrom(e){
  for(;;){
   const t=this.peek();
   if(t.k!=='p')return e;
   if(t.v==='['){this.next();const i=this.expression();this.expect(']','to close the [ ]');e=this.subscript(e,i,t);continue;}
   if(t.v==='('){
    this.next();const args=[];
    if(!this.is(')'))do args.push(this.assignment());while(this.accept(','));
    this.expect(')','to close the function call');
    e=this.call(e,args,t);continue;
   }
   if(t.v==='.'||t.v==='->'){
    this.next();const name=this.next();
    if(name.k!=='id')throw new CError('Expected a member name after '+t.v+'.',name);
    e=this.member(e,name,t.v==='->',t);continue;
   }
   if(t.v==='++'||t.v==='--'){this.next();e=this.incdec(t.v,e,false,t);continue;}
   return e;
  }
 }
 primary(){
  const t=this.next();
  switch(t.k){
   case 'int':return this.num(t.value,CTYPE[t.ctype],t);
   case 'float':return {op:'fnum',type:CTYPE[t.ctype],value:t.value,tok:t};
   case 'str':{
    let bytes=t.bytes.slice();
    while(this.peek().k==='str')bytes=bytes.concat(this.next().bytes);
    return this.stringLiteral(bytes,t);
   }
   case 'id':return this.identifier(t);
   case 'kw':
    if(t.v==='true'||t.v==='false')return this.num(t.v==='true'?1:0,T.bool,t);
    if(t.v==='nullptr')return this.num(0,ptrTo(T.void),t);
    break;
   case 'p':
    if(t.v==='('){
     const e=this.expression();
     this.expect(')','to close the brackets');
     e.paren=true;
     return e;
    }
  }
  if(t.k==='kw'&&TYPE_WORDS.has(t.v))throw new CError('A type name ('+t.v+') can’t go here.',t,'Did you mean to declare a variable? Declarations go at the start of a statement, eg int x = 5;');
  if(t.k==='p'&&(t.v===')'||t.v===';'||t.v===','||t.v===']'||t.v==='}'))throw new CError('Expected a value before '+this.describe(t)+'.',t,'Something is missing here, such as a number or a variable.');
  if(t.k==='eof')throw new CError('The file ends in the middle of an expression.',t);
  throw new CError('Expected a value, but found '+this.describe(t)+'.',t);
 }
 stringLiteral(bytes,tok){
  const all=bytes.concat([0]);
  const node={op:'str',type:arrayOf(T.char,all.length),bytes:all,tok,lv:true};
  this.strings.push(node);
  return node;
 }
 identifier(t){
  if(t.v==='__func__'&&this.fn)return this.stringLiteral([...new TextEncoder().encode(this.fn.name)],t);
  const sym=this.lookup(t.v);
  if(!sym){
   if(t.file==='tests'&&INTRINSICS[t.v]!==undefined)return {op:'intrinsicName',name:t.v,type:T.void,tok:t};
   if(this.is('(')){
    this.undeclaredCalls.push({name:t.v,tok:t});
    let f=this.fileScope.names.get(t.v);
    if(!f){f={kind:'func',name:t.v,type:{k:'func',ret:T.int,params:[],variadic:true,size:1,align:1},implicit:true,id:this.nextId++,tok:t};this.fileScope.names.set(t.v,f);}
    return {op:'func',type:f.type,sym:f,tok:t};
   }
   this.undeclaredVariable(t);
   const dummy={kind:'var',name:t.v,type:T.int,storage:'local',id:this.nextId++,tok:t,dummy:true,func:this.fn};
   this.scope.names.set(t.v,dummy);
   if(this.fn)this.fn.locals.push(dummy);
   return {op:'var',type:T.int,sym:dummy,tok:t,lv:true};
  }
  switch(sym.kind){
   case 'var':sym.used=true;return {op:'var',type:sym.type,sym,tok:t,lv:true};
   case 'func':sym.used=true;return {op:'func',type:sym.type,sym,tok:t};
   case 'enumconst':return this.num(sym.value,T.int,t);
   case 'typedef':throw new CError(t.v+' is a type, not a variable.',t,'Declare a variable of this type first, eg '+t.v+' value;');
  }
  throw new CError('Unexpected name '+t.v+'.',t);
 }
 undeclaredVariable(t){
  const name=t.v;
  const header=LIBRARY_HEADER[name];
  let tip=NAME_TIPS[name]||null;
  if(!tip&&header)tip='This name comes from <'+header+'>. Add #include <'+header+'> at the top of your file.';
  if(!tip){
   const suggestion=closest(name,this.visibleNames());
   if(suggestion)tip='Did you mean '+suggestion+'?';
   else if(this.functionDefinedLater(name))tip=null;
   else tip='Declare it first with a type, eg int '+name+' = 0; and check the spelling and capital letters (C is case-sensitive). Variables only exist inside the { } where they’re declared.';
  }
  this.error(name+' isn’t declared.',t,tip);
 }
 functionDefinedLater(){return false;}
 num(value,type,tok){return {op:'num',type,value:typeof value==='bigint'?normalise(value):value,tok};}

 /* ---------- type checking helpers ---------- */
 decay(e){
  const t=unqual(e.type);
  if(t.k==='array'){
   const node={op:'decay',type:ptrTo(t.of),e,tok:e.tok};
   if(t.vla||isVLA(t.of))node.type.vlaInner=isVLA(t.of);
   return node;
  }
  if(t.k==='func'){
   if(e.op==='deref')return e.e;
   if(e.sym)e.sym.addrTaken=true;
   return {op:'fnaddr',type:ptrTo(e.type),sym:e.sym,tok:e.tok};
  }
  return e;
 }
 conv(e,to){
  const from=unqual(e.type),t=unqual(to);
  if(repr(from)===repr(t)&&(from.k!=='int'||t.k!=='int'||sameType(from,t)||(from.isEnum||t.isEnum)))return from===t?e:{...e,type:t};
  if(e.op==='num'||e.op==='fnum')return this.foldCast(e,t);
  return {op:'cast',type:t,e,tok:e.tok,implicit:true};
 }
 foldCast(e,t){
  const r=repr(t);
  if(r==='void')return {op:'cast',type:t,e,tok:e.tok};
  if(t.k==='int'||t.k==='ptr'){
   let big;
   if(e.op==='fnum'){
    if(t.isBool)return this.num(e.value!==0?1:0,t,e.tok);
    if(!isFinite(e.value))big=0n;else big=BigInt(Math.trunc(e.value));
   }else big=BigInt(e.value);
   return this.num(wrapInt(big,t),t,e.tok);
  }
  if(t.k==='float'){
   const v=e.op==='fnum'?e.value:Number(e.value);
   return {op:'fnum',type:t,value:t.size===4?Math.fround(v):v,tok:e.tok};
  }
  return {op:'cast',type:t,e,tok:e.tok};
 }
 isNullConstant(e){
  if(e.op==='num'&&Number(e.value)===0&&(isInteger(e.type)||(isPointer(e.type)&&unqual(unqual(e.type).to).k==='void')))return true;
  return false;
 }
 checkScalar(e,what){
  const t=unqual(e.type);
  if(isScalar(t))return;
  if(t.k==='void')this.error(what+' has no value (it’s void).',e.tok);
  else if(isStruct(t))this.error(what+' is a whole '+t.k+', which can’t be true or false.',e.tok,'Compare one of its members instead, eg p.x > 0');
  else this.error(what+' must be a number or a pointer.',e.tok);
 }
 assignConv(e,target,what,tok){
  const t=unqual(target);
  e=this.decay(e);
  const s=unqual(e.type);
  tok=tok||e.tok;
  if(s.k==='void'){this.error('Can’t '+what+': the value is void (nothing).',tok,e.op==='call'&&e.direct?e.direct.name+' doesn’t return anything, because its return type is void.':null);return this.num(0,t.k==='ptr'?t:T.int,tok);}
  if(isArith(t)&&isArith(s)){
   if(t.k==='int'&&s.k==='float'&&e.op==='fnum'&&!t.isBool&&e.value!==Math.trunc(e.value))this.warn(e.value+' will be cut down to '+Math.trunc(e.value)+', because it’s stored in an '+typeName(t)+'.',tok,'Whole-number types drop the decimal part. Use double to keep it.');
   if(t.k==='float'&&e.op==='bin'&&e.o==='/'&&isInteger(e.type)&&e.l.op==='num'&&e.r.op==='num'){}
   return this.conv(e,t);
  }
  if(t.k==='ptr'){
   if(s.k==='ptr'){
    if(!this.compatiblePointers(t,s))this.error('Can’t '+what+': it needs '+typeName(t)+', but this is '+typeName(s)+'.',tok,this.pointerTip(t,s,e));
    return this.conv(e,t);
   }
   if(isInteger(s)&&this.isNullConstant(e))return this.conv(e,t);
   if(isInteger(s)){
    let tip='Did you mean to use & to get its address?';
    if(isCharType(unqual(t.to))&&e.op==='num'&&e.tok&&e.tok.isChar)tip='\''+String.fromCharCode(Number(e.value))+'\' is a single character. For a string, use double quotes: "'+String.fromCharCode(Number(e.value))+'"';
    else if(e.op==='call'&&e.direct&&e.direct.implicit)tip=null;
    this.error('Can’t '+what+': it needs a pointer ('+typeName(t)+'), but this is '+typeName(s)+'.',tok,tip);
    return this.num(0,t,tok);
   }
   this.error('Can’t '+what+': it needs a pointer ('+typeName(t)+'), but this is '+typeName(s)+'.',tok);
   return this.num(0,t,tok);
  }
  if(t.isBool&&s.k==='ptr')return {op:'cast',type:t,e,tok};
  if(isInteger(t)&&s.k==='ptr'){
   let tip=null;
   if(isCharType(t)&&e.op==='decay'&&e.e.op==='str')tip='A string in double quotes is a char * (the address of some text). For a single character, use single quotes: \'a\'';
   else if(isCharType(unqual(s.to)))tip='This is a string (char *). To store text, use a char array and strcpy, or a char * variable.';
   else if(e.op==='call'&&e.direct&&e.direct.name==='malloc')tip='malloc returns a pointer, so store it in a pointer variable, eg int *numbers = malloc(…);';
   else tip='Did you mean to use * to get the value the pointer points to?';
   this.error('Can’t '+what+': it needs '+typeName(t)+', but this is a pointer ('+typeName(s)+').',tok,tip);
   return this.num(0,t,tok);
  }
  if(isStruct(t)){
   if(s===t)return e;
   this.error('Can’t '+what+': it needs '+typeName(t)+', but this is '+typeName(s)+'.',tok);
   return e;
  }
  if(isStruct(s)){this.error('Can’t '+what+': it needs '+typeName(t)+', but this is a whole '+typeName(s)+'.',tok,'Use one of its members, eg value.member');return this.num(0,t,tok);}
  this.error('Can’t '+what+': '+typeName(s)+' doesn’t convert to '+typeName(t)+'.',tok);
  return e;
 }
 compatiblePointers(t,s){
  const a=unqual(unqual(t).to),b=unqual(unqual(s).to);
  if(a.k==='void'||b.k==='void')return a.k!=='func'&&b.k!=='func'||a.k===b.k||true;
  if(a.k==='int'&&b.k==='int'&&a.size===1&&b.size===1)return true;
  return sameType(a,b);
 }
 pointerTip(t,s,e){
  const a=unqual(unqual(t).to),b=unqual(unqual(s).to);
  if(a.k==='ptr'&&b.k==='array')return 'A 2D array isn’t a pointer to pointers. Declare the parameter like the array, eg int grid[]['+b.len+'].';
  if(a.k==='int'&&b.k==='array'&&e.op==='addr')return 'An array’s name is already the address of its first element, so leave out the &.';
  if(isCharType(a)&&b.k==='ptr')return 'This is a pointer to a pointer. Did you mean to use * or leave out an &?';
  if(a.k==='ptr'&&b.k!=='ptr')return 'It needs a pointer to a pointer. Did you mean to use & ?';
  return null;
 }
 binary(op,l,r,tok){
  l=this.decay(l);r=this.decay(r);
  const lt=unqual(l.type),rt=unqual(r.type);
  if(op==='&&'||op==='||'){
   this.checkScalar(l,'The left side of '+op);this.checkScalar(r,'The right side of '+op);
   return this.fold({op:'logic',o:op,type:T.int,l,r,tok});
  }
  if(lt.k==='void'||rt.k==='void'){this.error('A void value (nothing) can’t be used with '+op+'.',tok,(l.op==='call'&&lt.k==='void'||r.op==='call'&&rt.k==='void')?'A function whose return type is void doesn’t give back a value.':null);return this.num(0,T.int,tok);}
  switch(op){
   case '+':
    if(lt.k==='ptr'&&isInteger(rt))return this.ptrAdd(l,r,1,tok);
    if(isInteger(lt)&&rt.k==='ptr')return this.ptrAdd(r,l,1,tok);
    if(lt.k==='ptr'&&rt.k==='ptr'){
     const strings=isCharType(unqual(lt.to))&&isCharType(unqual(rt.to));
     this.error('Two pointers can’t be added together.',tok,strings?'You can’t join strings with + in C. Use strcat from <string.h> (or snprintf) to join them into a char array.':null);
     return this.num(0,T.int,tok);
    }
    break;
   case '-':
    if(lt.k==='ptr'&&isInteger(rt))return this.ptrAdd(l,r,-1,tok);
    if(lt.k==='ptr'&&rt.k==='ptr'){
     if(!sameType(unqual(lt.to),unqual(rt.to)))this.error('Can only subtract pointers to the same type.',tok);
     const to=unqual(lt.to);
     return {op:'ptrdiff',type:T.long,l,r,scaleType:to.k==='void'?T.char:to,tok};
    }
    break;
   case '==':case '!=':case '<':case '>':case '<=':case '>=':
    if(lt.k==='ptr'||rt.k==='ptr'){
     if(lt.k==='ptr'&&rt.k==='ptr'){
      const strings=[l,r].some(x=>x.op==='decay'&&x.e.op==='str');
      if(strings&&(op==='=='||op==='!='))this.warn('Comparing strings with '+op+' checks whether they’re stored at the same address, not whether the text matches.',tok,'Use strcmp from <string.h>: strcmp(a, b) == 0 is true when the text is the same.');
      else if(!this.compatiblePointers(lt,rt))this.warn('Comparing pointers of different types ('+typeName(lt)+' and '+typeName(rt)+').',tok);
      return this.fold({op:'cmp',o:op,type:T.int,l,r,ctype:T.ulong,tok});
     }
     if(lt.k==='ptr'&&this.isNullConstant(r))return {op:'cmp',o:op,type:T.int,l,r:this.conv(r,lt),ctype:T.ulong,tok};
     if(rt.k==='ptr'&&this.isNullConstant(l))return {op:'cmp',o:op,type:T.int,l:this.conv(l,rt),r,ctype:T.ulong,tok};
     const p=lt.k==='ptr'?l:r,other=lt.k==='ptr'?r:l;
     let tip='Did you mean to use * to get the value the pointer points to?';
     if(p.op==='decay'&&p.e.op==='str'&&isCharType(other.type))tip='Use single quotes for a single character: \'a\'. Double quotes make a string.';
     else if(isCharType(unqual(unqual(p.type).to))&&other.op==='num'&&other.tok&&other.tok.isChar)tip='This compares a whole string with one character. To check one character, index the string, eg s[0] == \'a\'.';
     else if(isStruct(other.type))tip=null;
     this.error('Can’t compare a pointer ('+typeName(p.type)+') with '+typeName(other.type)+'.',tok,tip);
     return this.num(0,T.int,tok);
    }
    if(!isArith(lt)||!isArith(rt)){this.error('Can’t compare '+typeName(lt)+' and '+typeName(rt)+' with '+op+'.',tok,isStruct(lt)||isStruct(rt)?'Structs can’t be compared with '+op+'. Compare their members one at a time.':null);return this.num(0,T.int,tok);}
    {
     const ct=usual(lt,rt);
     if((op==='=='||op==='!=')&&(isFloat(lt)||isFloat(rt))&&(l.op==='fnum'||r.op==='fnum')&&((l.op==='fnum'?l.value:r.value)%1!==0))this.warn('Comparing decimals with '+op+' is unreliable, because doubles are stored approximately.',tok,'Check whether the difference is tiny instead, eg fabs(a - b) < 0.0001');
     return this.fold({op:'cmp',o:op,type:T.int,l:this.conv(l,ct),r:this.conv(r,ct),ctype:ct,tok});
    }
  }
  if(lt.k==='ptr'||rt.k==='ptr'||isStruct(lt)||isStruct(rt)||lt.k==='func'||rt.k==='func'){
   const bad=lt.k==='ptr'||isStruct(lt)?lt:rt;
   this.error('Can’t use '+op+' with '+typeName(bad)+'.',tok,isStruct(bad)?'Use one of its members, eg value.member':op==='*'&&lt.k==='ptr'?null:'Did you mean to use * to get the value the pointer points to?');
   return this.num(0,T.int,tok);
  }
  if(['%','&','|','^','<<','>>'].includes(op)&&(!isInteger(lt)||!isInteger(rt))){
   const tips={'%':'% only works with whole numbers. For decimals, use fmod(a, b) from <math.h>.','^':'^ is bitwise XOR in C, not “to the power of”. Use pow(x, y) from <math.h>.'};
   this.error(op+' needs whole numbers, but this is '+typeName(isInteger(lt)?rt:lt)+'.',tok,tips[op]||'Bitwise operators only work on integer types.');
   return this.num(0,T.int,tok);
  }
  if(op==='^'&&l.op==='num'&&r.op==='num'&&Number(l.value)>1)this.warn('^ means bitwise XOR in C, so '+l.value+' ^ '+r.value+' is '+(Number(l.value)^Number(r.value))+', not a power.',tok,'For powers, use pow(x, y) from <math.h>, or multiply.');
  if(op==='<<'||op==='>>'){
   const pl=promote(lt);
   return this.fold({op:'bin',o:op,type:pl,l:this.conv(l,pl),r:this.conv(r,promote(rt)),tok});
  }
  const t=usual(lt,rt);
  if((op==='/'||op==='%')&&isInteger(t)&&r.op==='num'&&Number(r.value)===0)this.warn('Dividing by zero. This will crash the program.',tok);
  if(op==='/'&&isInteger(t)&&l.op==='num'&&r.op==='num'&&Number(r.value)!==0&&BigInt(l.value)%BigInt(r.value)!==0n)this.warn(l.value+' / '+r.value+' uses whole-number division, so it gives '+(BigInt(l.value)/BigInt(r.value))+', not '+(Number(l.value)/Number(r.value))+'.',tok,'Write '+l.value+'.0 / '+r.value+' to get a decimal answer.');
  return this.fold({op:'bin',o:op,type:t,l:this.conv(l,t),r:this.conv(r,t),tok});
 }
 ptrAdd(p,i,sign,tok){
  const pt=unqual(p.type),to=unqual(pt.to);
  if(to.k==='func'){this.error('You can’t do arithmetic on a function pointer.',tok);return p;}
  if(!to.complete&&to.k!=='void'&&!isVLA(to)){this.error('You can’t do arithmetic on a pointer to '+typeName(to)+', because its size isn’t known.',tok);return p;}
  const it=promote(i.type);
  return {op:'ptradd',type:pt,p,i:this.conv(i,it),sign,scaleType:to.k==='void'?T.char:pt.to,tok};
 }
 unary(o,e,tok){
  e=this.decay(e);
  const t=unqual(e.type);
  if(o==='!'){this.checkScalar(e,'The value after !');return this.fold({op:'not',type:T.int,e,tok});}
  if(o==='~'){
   if(!isInteger(t)){this.error('~ needs a whole number, but this is '+typeName(t)+'.',tok);return e;}
   const pt=promote(t);
   return this.fold({op:'unary',o,type:pt,e:this.conv(e,pt),tok});
  }
  if(!isArith(t)){this.error('The '+o+' sign needs a number, but this is '+typeName(t)+'.',tok);return e;}
  const pt=isInteger(t)?promote(t):t;
  return this.fold({op:'unary',o,type:pt,e:this.conv(e,pt),tok});
 }
 makeConditional(c,a,b,tok){
  c=this.decay(c);this.checkScalar(c,'The condition before ?');
  a=this.decay(a);b=this.decay(b);
  const at=unqual(a.type),bt=unqual(b.type);
  let t;
  if(isArith(at)&&isArith(bt)){t=usual(at,bt);a=this.conv(a,t);b=this.conv(b,t);}
  else if(at.k==='void'&&bt.k==='void')t=T.void;
  else if(isStruct(at)&&at===bt)t=at;
  else if(at.k==='ptr'&&bt.k==='ptr')t=unqual(at.to).k==='void'?bt:at;
  else if(at.k==='ptr'&&this.isNullConstant(b)){t=at;b=this.conv(b,at);}
  else if(bt.k==='ptr'&&this.isNullConstant(a)){t=bt;a=this.conv(a,bt);}
  else{this.error('The two results of ? : have different types ('+typeName(at)+' and '+typeName(bt)+').',tok);t=at;}
  if(c.op==='num'&&(a.op==='num'||a.op==='fnum')&&(b.op==='num'||b.op==='fnum'))return Number(c.value)?a:b;
  return {op:'cond',type:t,c,a,b,tok};
 }
 describeLvalue(e){
  if(e.op==='var')return e.sym.name;
  if(e.op==='member')return 'the member '+e.m.name;
  if(e.op==='deref'&&e.subscript)return 'the array element';
  return 'this';
 }
 checkModifiable(e,tok,verb){
  if(!e.lv){
   let tip='Only a variable, an array element, a struct member or *pointer can be changed.';
   if(e.op==='cmp'||e.op==='bin')tip='Is this meant to be a comparison? Use == to compare.';
   if(e.op==='call')tip='A function call gives back a value, which can’t be changed.';
   this.error('The left side of '+verb+' can’t be changed: it isn’t a variable.',tok,tip);
   return false;
  }
  const t=unqual(e.type);
  if(e.op==='decay'||t.k==='array'){
   const strings=t.k==='array'&&isCharType(t.of);
   this.error('You can’t assign to a whole array with '+verb+'.',tok,strings?'To copy a string into a char array, use strcpy(destination, source) from <string.h>.':'Copy the elements one at a time with a loop, or use memcpy.');
   return false;
  }
  if(e.op==='str'){this.error('A string literal can’t be changed.',tok);return false;}
  if(e.type.const){
   this.error((e.op==='var'?e.sym.name+' is':'This is')+' const, so it can’t be changed.',tok,e.op==='var'?'Remove const from its declaration if it needs to change.':'It was declared const (read-only).');
   return false;
  }
  if(t.k==='func'){this.error('A function can’t be assigned to.',tok);return false;}
  return true;
 }
 assign(op,l,r,tok){
  if(!this.checkModifiable(l,tok,op))return {op:'bad',type:unqual(l.type),tok};
  const lt=unqual(l.type);
  if(op==='='){
   if(isStruct(lt)&&!lt.complete)this.error('This '+lt.k+' isn’t defined yet.',tok);
   return {op:'assign',type:lt,l,r:this.assignConv(r,l.type,'assign to '+this.describeLvalue(l),tok),tok};
  }
  const bop=op.slice(0,-1);
  r=this.decay(r);
  const rt=unqual(r.type);
  if(lt.k==='ptr'){
   if((bop==='+'||bop==='-')&&isInteger(rt))return {op:'cassign',type:lt,o:bop,l,r:this.conv(r,promote(rt)),ptr:true,scaleType:unqual(lt.to).k==='void'?T.char:lt.to,tok};
   this.error('Can’t use '+op+' on a pointer.',tok);return l;
  }
  if(!isArith(lt)||!isArith(rt)){this.error('Can’t use '+op+' with '+typeName(isArith(lt)?rt:lt)+'.',tok);return l;}
  if(['%','&','|','^','<<','>>'].includes(bop)&&(!isInteger(lt)||!isInteger(rt))){this.error(op+' needs whole numbers.',tok,bop==='%'?'For decimals, use fmod(a, b) from <math.h>.':null);return l;}
  let opType;
  if(bop==='<<'||bop==='>>'){opType=promote(lt);r=this.conv(r,promote(rt));}
  else{opType=usual(lt,rt);r=this.conv(r,opType);}
  return {op:'cassign',type:lt,o:bop,l,r,opType,tok};
 }
 incdec(o,e,prefix,tok){
  if(!this.checkModifiable(e,tok,o))return {op:'bad',type:unqual(e.type),tok};
  const t=unqual(e.type);
  if(!isScalar(t)){this.error(o+' needs a number or a pointer.',tok);return e;}
  let scaleType=null;
  if(t.k==='ptr'){const to=unqual(t.to);if(!to.complete&&to.k!=='void'&&!isVLA(to))this.error('Can’t use '+o+' on a pointer to an incomplete type.',tok);scaleType=to.k==='void'?T.char:t.to;}
  return {op:'incdec',type:t,o,prefix,e,scaleType,tok};
 }
 addressOf(e,tok){
  if(e.op==='func'){e.sym.addrTaken=true;return {op:'fnaddr',type:ptrTo(e.type),sym:e.sym,tok};}
  if(e.op==='deref'&&unqual(e.type).k==='func')return e.e;
  if(!e.lv){
   this.error('& needs a variable, but this is a value.',tok,e.op==='num'||e.op==='fnum'?'You can only take the address of something stored in memory, like a variable.':null);
   return this.num(0,ptrTo(e.type),tok);
  }
  if(e.op==='var')e.sym.addrTaken=true;
  return {op:'addr',type:ptrTo(e.type),e,tok};
 }
 deref(e,tok){
  e=this.decay(e);
  const t=unqual(e.type);
  if(t.k!=='ptr'){
   if(t.k!=='void')this.error('* needs a pointer, but this is '+typeName(t)+'.',tok,isArith(t)?'Only pointers can be followed with *. Is something missing before the *, such as a number to multiply?':null);
   return {op:'num',type:T.int,value:0,tok};
  }
  const to=unqual(t.to);
  if(to.k==='void'){this.error('Can’t use * on a void * pointer, because C doesn’t know what type of value it points to.',tok,'Convert it to the right pointer type first, eg *(int *)pointer');return this.num(0,T.int,tok);}
  if(to.k==='func')return {op:'deref',type:t.to,e,tok};
  if(isStruct(to)&&!to.complete){this.error(typeName(to)+' is only declared, not defined, so you can’t look inside it.',tok);return this.num(0,T.int,tok);}
  return {op:'deref',type:t.to,e,tok,lv:true};
 }
 subscript(a,i,tok){
  let base=this.decay(a),index=this.decay(i);
  if(unqual(base.type).k!=='ptr'&&unqual(index.type).k==='ptr'){const x=base;base=index;index=x;}
  const bt=unqual(base.type);
  if(bt.k!=='ptr'){
   this.error('Only arrays and pointers can be indexed with [ ], but '+(a.op==='var'?a.sym.name+' is ':'this is ')+typeName(bt)+'.',tok,isArith(bt)&&a.op==='var'?'Was '+a.sym.name+' meant to be declared as an array, eg int '+a.sym.name+'[10];?':null);
   return this.num(0,T.int,tok);
  }
  if(!isInteger(index.type)){
   this.error('An array index must be a whole number, but this is '+typeName(index.type)+'.',index.tok||tok,isFloat(index.type)?'Convert it to an int first, eg arr[(int)x]':isCharType(unqual(unqual(index.type).to||{}))?'Strings can’t be used as array indexes in C.':null);
   return this.num(0,T.int,tok);
  }
  const at=unqual(a.type);
  if(at.k==='array'&&at.len!=null&&index.op==='num'){
   const k=Number(index.value);
   if(k<0||k>=at.len)this.warn('Index '+k+' is outside the array'+(a.op==='var'?' '+a.sym.name:'')+', which has '+at.len+' element'+(at.len===1?'':'s')+' (indexes 0 to '+(at.len-1)+').',index.tok||tok,'Arrays in C start at index 0, so the last element is at index length − 1.');
  }
  const d=this.deref(this.ptrAdd(base,index,1,tok),tok);
  d.subscript=true;
  return d;
 }
 member(e,nameTok,arrow,tok){
  if(arrow){
   e=this.decay(e);
   const t=unqual(e.type);
   if(t.k!=='ptr'||!isStruct(unqual(t.to))){
    if(isStruct(t))throw new CError((e.op==='var'?e.sym.name+' is':'This is')+' a '+t.k+', not a pointer, so use a dot instead of ->',tok,'Write '+(e.op==='var'?e.sym.name:'value')+'.'+nameTok.v);
    throw new CError('-> needs a pointer to a struct, but this is '+typeName(t)+'.',tok);
   }
   e=this.deref(e,tok);
  }else{
   const t=unqual(e.type);
   if(t.k==='ptr'&&isStruct(unqual(t.to)))throw new CError((e.op==='var'?e.sym.name+' is':'This is')+' a pointer to a '+unqual(t.to).k+', so use -> instead of a dot.',tok,'Write '+(e.op==='var'?e.sym.name:'pointer')+'->'+nameTok.v+' (which means (*'+(e.op==='var'?e.sym.name:'pointer')+').'+nameTok.v+').');
   if(!isStruct(t))throw new CError('Only structs and unions have members, but '+(e.op==='var'?e.sym.name+' is ':'this is ')+typeName(t)+'.',tok);
  }
  const st=unqual(e.type);
  if(!st.complete)throw new CError(typeName(st)+' isn’t defined yet, so it has no members.',tok);
  const m=findMember(st,nameTok.v);
  if(!m)throw new CError(typeName(st)+' has no member called '+nameTok.v+'.',nameTok,memberTip(st,nameTok.v));
  const type=e.type.const&&!m.type.const?qualify(m.type):m.type;
  return {op:'member',type,e,m,tok:nameTok,lv:!!e.lv};
 }
 call(f,args,tok){
  if(f.op==='intrinsicName')return this.intrinsic(f.name,args,tok);
  const fe=this.decay(f);
  const ft=unqual(fe.type);
  if(ft.k!=='ptr'||unqual(ft.to).k!=='func'){
   const name=f.op==='var'?f.sym.name:null;
   const shadow=name&&this.fileScope.names.get(name);
   this.error((name?name+' is ':'This is ')+typeName(f.type)+', not a function, so it can’t be called with ( ).',tok,shadow&&shadow.kind==='func'?'A variable called '+name+' is hiding the function with the same name. Rename the variable.':name?'Is there a missing operator before the ( ?':null);
   return this.num(0,T.int,tok);
  }
  const ftype=unqual(ft.to);
  const sym=fe.op==='fnaddr'?fe.sym:null;
  const fname=sym?sym.name:'this function';
  if(sym&&sym.implicit){args.forEach(a=>this.decay(a));return {op:'call',type:T.int,f:fe,args:[],ftype,tok,direct:sym};}
  const params=ftype.params,n=params.length;
  if(args.length<n||(args.length>n&&!ftype.variadic)){
   const proto=typeName(ftype.ret)+' '+fname+'('+(params.map(p=>typeName(p.type,p.name||'')).join(', ')||'void')+(ftype.variadic?', ...':'')+')';
   this.error(fname+' takes '+(ftype.variadic?'at least ':'')+n+' argument'+(n===1?'':'s')+', but '+(args.length?args.length:'none')+' '+(args.length===1?'was':'were')+' given.',tok,'It’s declared as '+proto);
  }
  const converted=args.map((a,i)=>i<n?this.assignConv(a,params[i].type,'pass argument '+(i+1)+' to '+fname,a.tok):this.defaultPromote(a));
  if(sym&&sym.lib)this.checkLibraryCall(sym.name,converted,args,tok);
  if(sym)sym.used=true;
  if(isStruct(ftype.ret)&&!unqual(ftype.ret).complete)this.error('The return type of '+fname+' isn’t defined yet.',tok);
  return {op:'call',type:ftype.ret,f:fe,args:converted,ftype,tok,direct:sym};
 }
 defaultPromote(e){
  e=this.decay(e);
  const t=unqual(e.type);
  if(t.k==='float'&&t.size===4)return this.conv(e,T.double);
  if(t.k==='int'&&(t.rank<3||t.isEnum))return this.conv(e,T.int);
  if(t.k==='void')this.error('A void value (nothing) can’t be passed to a function.',e.tok);
  return e;
 }
 sizeofType(type,tok){
  const t=unqual(type);
  if(t.k==='func'){this.error('sizeof can’t be used on a function.',tok);return this.num(1,T.ulong,tok);}
  if(isVLA(t))return {op:'vlasize',type:T.ulong,t,tok};
  if(t.k==='void')return this.num(1,T.ulong,tok);
  if(!t.complete){this.error('sizeof needs a complete type, but '+typeName(t)+' isn’t complete.',tok);return this.num(1,T.ulong,tok);}
  return this.num(t.size,T.ulong,tok);
 }
 sizeofExpr(e,tok){
  if(e.op==='var'&&e.sym.declaredAsArray)this.warn('sizeof '+e.sym.name+' gives the size of a pointer (8 bytes), not the whole array, because array parameters are really pointers.',tok,'Pass the array’s length to the function as another parameter.');
  if(e.op==='var'&&e.sym.vla)return {op:'vlasize',type:T.ulong,t:unqual(e.type),tok};
  return this.sizeofType(e.type,tok);
 }
 cast(type,e,tok){
  const t=unqual(type);
  e=this.decay(e);
  const s=unqual(e.type);
  if(t.k==='void')return {op:'cast',type:T.void,e,tok};
  if(isStruct(t)||t.k==='array'||t.k==='func'){this.error('Can’t convert to '+typeName(t)+'.',tok);return e;}
  if(isStruct(s)){this.error('Can’t convert a whole '+typeName(s)+' to '+typeName(t)+'.',tok);return this.num(0,t,tok);}
  if(s.k==='void'){this.error('A void value (nothing) can’t be converted.',tok);return this.num(0,t,tok);}
  if((t.k==='ptr'&&s.k==='float')||(s.k==='ptr'&&t.k==='float')){this.error('Can’t convert between a pointer and a decimal number.',tok);return this.num(0,t,tok);}
  const r=this.conv(e,t);
  if(r===e||r.op===e.op&&r.lv)return {op:'cast',type:t,e,tok};
  if(r.op==='cast'&&r.implicit&&r.e===e)return {...r,implicit:false};
  return r;
 }
 compoundLiteral(type,open){
  if(!this.fn)throw new CError('Compound literals can only be used inside a function in C Lab.',open);
  const init=this.initializer();
  if(!init.list)throw new CError('Expected { after the type in brackets.',open);
  const result=this.flattenInitializer(type,init,'the compound literal');
  const t=result.type||type;
  const sym={kind:'var',name:'(compound literal)',type:t,storage:'local',id:this.nextId++,tok:open,func:this.fn,addrTaken:true,compound:true};
  this.fn.locals.push(sym);
  return {op:'compound',type:t,sym,items:result.items,tok:open,lv:true};
 }
 fold(e){
  const isConst=x=>x.op==='num'||x.op==='fnum';
  switch(e.op){
   case 'bin':{
    if(!isConst(e.l)||!isConst(e.r))return e;
    if(e.type.k==='float'){
     const a=Number(e.l.value),b=Number(e.r.value);
     let v;switch(e.o){case '+':v=a+b;break;case '-':v=a-b;break;case '*':v=a*b;break;case '/':v=a/b;break;default:return e;}
     return {op:'fnum',type:e.type,value:e.type.size===4?Math.fround(v):v,tok:e.tok};
    }
    const a=BigInt(e.l.value),b=BigInt(e.r.value);
    let v;
    switch(e.o){
     case '+':v=a+b;break;case '-':v=a-b;break;case '*':v=a*b;break;
     case '/':if(b===0n)return e;v=a/b;break;
     case '%':if(b===0n)return e;v=a%b;break;
     case '&':v=a&b;break;case '|':v=a|b;break;case '^':v=a^b;break;
     case '<<':v=a<<(b&63n);break;
     case '>>':v=(e.type.signed?BigInt.asIntN(e.type.size*8,a):BigInt.asUintN(e.type.size*8,a))>>(b&63n);break;
     default:return e;
    }
    return this.num(wrapInt(v,e.type),e.type,e.tok);
   }
   case 'cmp':{
    if(!isConst(e.l)||!isConst(e.r))return e;
    const fl=e.l.op==='fnum'||e.r.op==='fnum';
    const a=fl?Number(e.l.value):BigInt(e.l.value),b=fl?Number(e.r.value):BigInt(e.r.value);
    let v;switch(e.o){case '==':v=a==b;break;case '!=':v=a!=b;break;case '<':v=a<b;break;case '>':v=a>b;break;case '<=':v=a<=b;break;case '>=':v=a>=b;break;}
    return this.num(v?1:0,T.int,e.tok);
   }
   case 'logic':{
    if(!isConst(e.l))return e;
    const a=Number(e.l.value)!==0;
    if(e.o==='&&'&&!a)return this.num(0,T.int,e.tok);
    if(e.o==='||'&&a)return this.num(1,T.int,e.tok);
    if(!isConst(e.r))return e;
    return this.num(Number(e.r.value)!==0?1:0,T.int,e.tok);
   }
   case 'not':return isConst(e.e)?this.num(Number(e.e.value)===0?1:0,T.int,e.tok):e;
   case 'unary':{
    if(!isConst(e.e))return e;
    if(e.o==='+')return e.e;
    if(e.type.k==='float')return e.o==='-'?{op:'fnum',type:e.type,value:-e.e.value,tok:e.tok}:e;
    const a=BigInt(e.e.value);
    return this.num(wrapInt(e.o==='-'?-a:~a,e.type),e.type,e.tok);
   }
  }
  return e;
 }
 /* Value of a constant expression for a static initializer: {k:'int'|'float'|'addr'} or null. */
 constValue(e){
  switch(e.op){
   case 'num':return {k:'int',v:BigInt(e.value)};
   case 'fnum':return {k:'float',v:e.value};
   case 'fnaddr':return {k:'addr',fn:e.sym,off:0};
   case 'decay':case 'addr':return this.constAddress(e.e);
   case 'cast':{
    const v=this.constValue(e.e);
    if(!v)return null;
    if(v.k==='addr')return (isPointer(e.type)||(isInteger(e.type)&&sizeOf(e.type)===8))?v:null;
    return v;
   }
   case 'ptradd':{
    const base=this.constValue(e.p),i=this.constValue(e.i);
    if(!base||base.k!=='addr'||!i||i.k!=='int'||isVLA(e.scaleType))return null;
    return {...base,off:base.off+e.sign*Number(i.v)*sizeOf(e.scaleType)};
   }
   case 'cond':{const c=this.constValue(e.c);if(!c||c.k!=='int')return null;return this.constValue(c.v?e.a:e.b);}
  }
  return null;
 }
 constAddress(e){
  switch(e.op){
   case 'var':return (e.sym.storage==='global'||e.sym.storage==='static'||e.sym.storage==='extern')?{k:'addr',sym:e.sym,off:0}:null;
   case 'str':return {k:'addr',str:e,off:0};
   case 'member':{const b=this.constAddress(e.e);return b?{...b,off:b.off+e.m.offset}:null;}
   case 'deref':{
    const v=this.constValue(e.e);
    if(v&&v.k==='int')return {k:'int',v:v.v};
    return v&&v.k==='addr'?v:null;
   }
  }
  return null;
 }

 /* ---------- library call checks ---------- */
 checkLibraryCall(name,args,raw,tok){
  const formatIndex={printf:0,fprintf:1,sprintf:1,snprintf:2,scanf:0,fscanf:1,sscanf:1}[name];
  if(formatIndex!==undefined&&args.length>formatIndex)this.checkFormat(name,args[formatIndex],args.slice(formatIndex+1),tok);
  if(name==='free'&&args[0]){
   const a=args[0];
   if(a.op==='decay'&&a.e.op==='var'&&a.e.sym.storage!=='param')this.warn('free only works on memory from malloc, calloc or realloc, but '+a.e.sym.name+' is an array.',tok,'Arrays declared in your code are freed automatically. Only free pointers you got from malloc.');
   else if(a.op==='addr'&&a.e.op==='var')this.warn('free only works on memory from malloc, calloc or realloc, not on the address of a variable.',tok);
  }
  if((name==='strcpy'||name==='strcat')&&args[0]&&args[0].op==='cast'&&args[0].e.op==='decay'&&args[0].e.e.op==='str')this.error('The first argument of '+name+' is a string literal, which can’t be changed.',tok,'Copy into a char array instead, eg char text[50];');
  if((name==='strcpy'||name==='strcat')&&args[0]&&args[0].op==='decay'&&args[0].e.op==='str')this.error('The first argument of '+name+' is a string literal, which can’t be changed.',tok,'Copy into a char array instead, eg char text[50];');
  if(name==='malloc'&&args[0]&&args[0].op==='num'&&Number(args[0].value)>0&&Number(args[0].value)<4&&raw[0].op==='num')this.warn('malloc('+args[0].value+') only allocates '+args[0].value+' byte'+(Number(args[0].value)===1?'':'s')+'.',tok,'Multiply by the size of each item, eg malloc(count * sizeof(int))');
 }
 checkFormat(name,formatArg,args,tok){
  let f=formatArg;
  while(f.op==='cast')f=f.e;
  if(f.op!=='decay'||f.e.op!=='str')return;
  const text=f.e.bytes.slice(0,-1).map(b=>String.fromCharCode(b)).join('');
  const isScanf=name.endsWith('scanf');
  let argIndex=0,i=0;
  const describe=(e)=>typeName(this.argType(e));
  const take=()=>args[argIndex++];
  while(i<text.length){
   if(text[i]!=='%'){i++;continue;}
   const start=i;i++;
   if(text[i]==='%'){i++;continue;}
   let suppress=false;
   if(isScanf&&text[i]==='*'){suppress=true;i++;}
   if(!isScanf)while('-+ #0'.includes(text[i])&&i<text.length)i++;
   if(text[i]==='*'&&!isScanf){i++;const w=take();if(w&&!isInteger(w.type))this.error('The * in '+text.slice(start,i)+' needs an int width.',tok);}
   else while(/[0-9]/.test(text[i]||''))i++;
   if(text[i]==='.'&&!isScanf){i++;if(text[i]==='*'){i++;take();}else while(/[0-9]/.test(text[i]||''))i++;}
   let length='';
   while('hlLzjt'.includes(text[i])&&i<text.length)length+=text[i++];
   const conv=text[i++];
   if(!conv){this.warn('The format string ends with a lone %.',tok,'To print a % sign, write %%.');break;}
   let set='';
   if(conv==='['&&isScanf){const close=text.indexOf(']',i+(text[i]===']'?1:0)+(text[i]==='^'&&text[i+1]===']'?1:0));set=text.slice(i,close<0?text.length:close);i=close<0?text.length:close+1;}
   const spec=text.slice(start,i);
   if(!'diouxXcsfFeEgGaApn['.includes(conv)){this.warn(spec+' isn’t a format that '+name+' understands.',tok,'Common formats: %d (int), %ld (long), %f (double), %c (char), %s (string), %%. ');continue;}
   if(conv==='n')throw new CError('%n isn’t supported in C Lab.',tok);
   if(suppress)continue;
   const arg=take();
   if(!arg){this.error(name+' has more % placeholders than values: there’s nothing to go with '+spec+'.',tok,'Add a value after the format string for each placeholder, separated by commas.');return;}
   if(isScanf)this.checkScanfArg(spec,conv,length,arg,tok,name);
   else this.checkPrintfArg(spec,conv,length,arg,tok,name);
  }
  if(argIndex<args.length)this.warn(name+' has '+(args.length-argIndex)+' more value'+(args.length-argIndex===1?'':'s')+' than % placeholders, so '+(args.length-argIndex===1?'it isn’t':'they aren’t')+' '+(isScanf?'used':'printed')+'.',tok,'Add a placeholder such as %d for each value.');
 }
 argType(e){let x=e;while(x.op==='cast'&&x.implicit)x=x.e;return unqual(x.type);}
 checkPrintfArg(spec,conv,length,arg,tok,name){
  const t=this.argType(arg);
  const what=t.k==='ptr'&&isCharType(unqual(t.to))?'a string (char *)':typeName(t);
  const fail=(tip)=>this.error(spec+' doesn’t match the value given, which is '+what+'.',arg.tok||tok,tip);
  if('di'.includes(conv)||'ouxX'.includes(conv)){
   if(t.k==='float')return fail(spec+' is for whole numbers. For a '+t.name+', use %f (or %.2f for 2 decimal places).');
   if(t.k==='ptr')return fail(isCharType(unqual(t.to))?'Use %s to print a string.':'Use %p to print an address, or * to print the value it points to.');
   if(t.k!=='int')return fail(null);
   const big=t.size===8;
   if(big&&!['l','ll','z','j','t'].includes(length))return fail('This value is a '+t.name+', so use %'+(t.name.includes('long long')?'ll':'l')+conv+'.'+(t.name==='unsigned long'&&this.sizeofResult(arg)?' (sizeof and strlen give a size_t, which is printed with %zu.)':''));
   if(!big&&['l','ll','z','j','t'].includes(length))return fail('This value is an '+t.name+', so use %'+conv+' without the '+length+'.');
   return;
  }
  if(conv==='c'){
   if(t.k==='ptr')return fail(isCharType(unqual(t.to))?'%c prints one character. Use %s to print a string.':null);
   if(t.k!=='int')return fail('%c needs a character (char or int).');
   return;
  }
  if(conv==='s'){
   if(t.k==='int'&&(isCharType(arg.op==='cast'?arg.e.type:t)||t.size<=4))return fail(isCharType(this.argType(arg.op==='cast'&&arg.implicit?arg.e:arg))||this.isCharValue(arg)?'%s prints a whole string. Use %c to print one character.':'%s needs a string (char *). Use %d for a whole number.');
   if(t.k!=='ptr')return fail(t.k==='float'?'%s needs a string. Use %f for a decimal.':null);
   const to=unqual(t.to);
   if(!isCharType(to)&&to.k!=='void')return fail(to.k==='array'&&isCharType(unqual(to.of))?'Leave out the &: an array’s name is already its address.':null);
   return;
  }
  if('fFeEgGaA'.includes(conv)){
   if(t.k==='int')return fail(spec+' is for decimals (double). For a whole number use %d, or convert it with (double)value.');
   if(t.k!=='float')return fail(null);
   return;
  }
  if(conv==='p'){if(t.k!=='ptr')this.warn('%p is for printing pointers (addresses).',tok);}
 }
 isCharValue(arg){let x=arg;while(x.op==='cast')x=x.e;return isCharType(x.type)||(x.op==='num'&&x.tok&&x.tok.isChar);}
 sizeofResult(arg){let x=arg;while(x.op==='cast')x=x.e;return x.op==='num'||x.op==='call';}
 checkScanfArg(spec,conv,length,arg,tok,name){
  const t=this.argType(arg);
  if(t.k!=='ptr'){
   let x=arg;while(x.op==='cast'&&x.implicit)x=x.e;
   const varName=x.op==='var'?x.sym.name:null;
   this.error(name+' needs the address of where to store the value, but this is '+typeName(t)+'.',arg.tok||tok,varName?'Put & in front of the variable: &'+varName:'Use & to pass the address of a variable.');
   return;
  }
  const to=unqual(t.to);
  const fail=(tip)=>this.error(spec+' doesn’t match where the value is stored ('+typeName(t)+').',arg.tok||tok,tip);
  if('dioux'.includes(conv)){
   if(to.k==='float')return fail(spec+' reads a whole number, but this points to a '+to.name+'. Use %'+(to.size===8?'lf':'f')+' to read a decimal.');
   if(to.k!=='int')return fail(null);
   const want=length===''?4:length==='h'?2:length==='hh'?1:8;
   if(to.size!==want){
    const fix=to.size===8?'%l'+conv:to.size===4?'%'+conv:to.size===2?'%h'+conv:'%hh'+conv;
    return fail('This points to a '+to.name+', so use '+fix+'.'+(to.size===1?' (Or use %c to read a single character.)':''));
   }
   return;
  }
  if('fFeEgGaA'.includes(conv)){
   if(to.k==='int')return fail(spec+' reads a decimal, but this points to an '+to.name+'. Use %d to read a whole number.');
   if(to.k!=='float')return fail(null);
   if(to.size===8&&length!=='l'&&length!=='L')return fail('To read into a double, use %lf. (%f is for float.)');
   if(to.size===4&&(length==='l'||length==='L'))return fail('To read into a float, use %f. (%lf is for double.)');
   return;
  }
  if(conv==='c'){
   if(!isCharType(to))return fail('%c stores a single char. Declare the variable as a char.');
   return;
  }
  if(conv==='s'||conv==='['){
   if(to.k==='array'&&isCharType(unqual(to.of))){this.warn('Leave out the & with '+spec+': an array’s name is already its address.',arg.tok||tok);return;}
   if(!isCharType(to))return fail(spec+' reads text into a char array.');
   let x=arg;while(x.op==='cast')x=x.e;
   if(x.op==='addr'&&x.e.op==='var')return fail(spec+' reads a whole word into a char array, not a single char. Declare an array such as char word[50]; (or use %c for one character).');
  }
 }
 /* ---------- test-kit intrinsics ---------- */
 intrinsic(name,args,tok){
  const n=INTRINSICS[name];
  if(args.length!==n)throw new CError(name+' takes '+n+' arguments.',tok);
  const label=()=>{
   let a=args[0];
   if(a.op!=='str')throw new CError(name+' needs a string label first.',tok);
   return new TextDecoder().decode(new Uint8Array(a.bytes.slice(0,-1)));
  };
  switch(name){
   case 'HIDDEN':return {op:'intrinsic',name,type:T.void,tok};
   case 'CHECK_NO_LEAKS':return {op:'intrinsic',name,label:label(),type:T.void,tok};
   case 'CHECK_TRUE':case 'CHECK_FALSE':{
    const e=this.decay(args[1]);this.checkScalar(e,name);
    return {op:'intrinsic',name,label:label(),e,type:T.void,tok};
   }
   case 'CHECK':{
    const actual=this.decay(args[1]);
    const t=unqual(actual.type);
    let kind;
    if(t.k==='int')kind=t.isBool?'bool':isCharType(t)?'char':repr(t);
    else if(t.k==='float')kind='double';
    else if(t.k==='ptr')kind=isCharType(unqual(t.to))?'str':'ptr';
    else throw new CError('CHECK can’t compare '+typeName(t)+' values.',tok);
    const expected=kind==='str'?this.decay(args[2]):this.assignConv(args[2],t,'compare with',tok);
    return {op:'intrinsic',name,label:label(),actual,expected,kind,type:T.void,tok};
   }
   case 'CHECK_INTS':case 'CHECK_DOUBLES':{
    const ptr=this.decay(args[1]);
    if(!isPointer(ptr.type))throw new CError(name+' needs an array or pointer.',tok);
    const count=this.decay(args[2]);
    const spec=args[3];
    if(spec.op!=='str')throw new CError(name+' needs the expected values as a string.',tok);
    const text=new TextDecoder().decode(new Uint8Array(spec.bytes.slice(0,-1)));
    const values=text.trim()?text.split(',').map(s=>s.trim()):[];
    return {op:'intrinsic',name,label:label(),ptr,count,values,elem:repr(unqual(ptr.type).to),type:T.void,tok};
   }
   case 'CHECK_PRINTS':{
    const spec=args[2];
    if(spec.op!=='str')throw new CError('CHECK_PRINTS needs the expected output as a string.',tok);
    return {op:'intrinsic',name,label:label(),e:args[1],expected:new TextDecoder().decode(new Uint8Array(spec.bytes.slice(0,-1))),type:T.void,tok};
   }
  }
 }
}
function findMember(t,name){
 for(const m of t.members){
  if(m.name===name)return m;
  if(m.anonymous){
   const inner=findMember(unqual(m.type),name);
   if(inner)return {...inner,offset:m.offset+inner.offset,path:true};
  }
 }
 return null;
}
function flattenMembers(t){return t.members.flatMap(m=>m.anonymous?flattenMembers(unqual(m.type)):[m]);}
function memberTip(t,name){
 const names=flattenMembers(t).map(m=>m.name);
 const suggestion=closest(name,names);
 if(suggestion)return 'Did you mean '+suggestion+'?';
 return names.length?'Its members are: '+names.join(', ')+'.':'It has no members.';
}
internal.findMember=findMember;
internal.Parser=Parser;
internal.LIBRARY_HEADER=LIBRARY_HEADER;
})(typeof globalThis!=='undefined'?globalThis:self);
