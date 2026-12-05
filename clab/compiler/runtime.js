/*
 * C Lab compiler, part 4 of 4: runtime.
 * Memory with safety checks (NULL, out of bounds, use after free, double free, uninitialised reads,
 * writes to string literals, dangling stack pointers, leaks), the C standard library, the test kit,
 * and CLab.compile / CLab.run.
 */
(function(root){
'use strict';
const CLab=root.CLab;
const internal=CLab._;
const {LAYOUT,SHADOW:S}=internal;
const MEMORY_SIZE=LAYOUT.MEMORY_SIZE,NULL_PAGE=LAYOUT.NULL_PAGE,FUNC_BASE=LAYOUT.FUNC_BASE;
const STACK_LIMIT=MEMORY_SIZE-LAYOUT.STACK_SIZE;
const MAXS=Number.MAX_SAFE_INTEGER,MAXSB=BigInt(MAXS);
const B=BigInt;
const OUTPUT_LIMIT=1000000;

/* ===================================================================
 * Errors
 * =================================================================== */
class CRuntimeError extends Error{
 constructor(message,tip,kind){super(message);this.tip=tip||null;this.kind=kind||'error';}
}
class ExitSignal{constructor(code){this.code=code;}}
const STACK_TIP='If a function calls itself (recursion), check that it has a base case that stops it, and that every call gets closer to the base case.';
const isStackOverflow=e=>e instanceof RangeError&&/call stack|too much recursion/i.test(e.message)||(e&&e.name==='InternalError'&&/recursion/i.test(e.message));
const stackOverflow=()=>new CRuntimeError('Stack overflow: functions called each other too deeply, so the program ran out of stack memory.',STACK_TIP,'stack');

/* ===================================================================
 * Whole-number helpers for long / unsigned long (a number when safe, otherwise a BigInt)
 * =================================================================== */
const nI=x=>{x=BigInt.asIntN(64,x);return (x>=-MAXSB&&x<=MAXSB)?Number(x):x;};
const nU=x=>{x=BigInt.asUintN(64,x);return x<=MAXSB?Number(x):x;};
const divZero=()=>new CRuntimeError('Division by zero.','Check that the number you divide by isn’t 0 before dividing, eg if (count != 0) { … }','div');
const modZero=()=>new CRuntimeError('Remainder (%) by zero.','x % 0 has no answer. Check the right-hand side isn’t 0 first.','div');
const N={
 div32(a,b){if(b===0)throw divZero();return a/b|0;},
 mod32(a,b){if(b===0)throw modZero();return a%b|0;},
 divu32(a,b){if(b===0)throw divZero();return a/b>>>0;},
 modu32(a,b){if(b===0)throw modZero();return a%b;},
 add64(a,b){if(typeof a==='number'&&typeof b==='number'){const r=a+b;if(r<=MAXS&&r>=-MAXS)return r;}return nI(B(a)+B(b));},
 addu64(a,b){if(typeof a==='number'&&typeof b==='number'){const r=a+b;if(r<=MAXS)return r;}return nU(B(a)+B(b));},
 sub64(a,b){if(typeof a==='number'&&typeof b==='number'){const r=a-b;if(r<=MAXS&&r>=-MAXS)return r;}return nI(B(a)-B(b));},
 subu64(a,b){if(typeof a==='number'&&typeof b==='number'){const r=a-b;if(r>=0)return r;}return nU(B(a)-B(b));},
 mul64(a,b){if(typeof a==='number'&&typeof b==='number'){const r=a*b;if(r<=MAXS&&r>=-MAXS)return r+0;}return nI(B(a)*B(b));},
 mulu64(a,b){if(typeof a==='number'&&typeof b==='number'){const r=a*b;if(r<=MAXS)return r+0;}return nU(B(a)*B(b));},
 div64(a,b){if(b==0)throw divZero();if(typeof a==='number'&&typeof b==='number')return Math.trunc(a/b)+0;return nI(B(a)/B(b));},
 divu64(a,b){if(b==0)throw divZero();if(typeof a==='number'&&typeof b==='number')return Math.floor(a/b);return nU(B(a)/B(b));},
 mod64(a,b){if(b==0)throw modZero();if(typeof a==='number'&&typeof b==='number')return a%b+0;return nI(B(a)%B(b));},
 modu64(a,b){if(b==0)throw modZero();if(typeof a==='number'&&typeof b==='number')return a%b;return nU(B(a)%B(b));},
 and64(a,b){if(typeof a==='number'&&typeof b==='number'&&(a|0)===a&&(b|0)===b)return a&b;return nI(B(a)&B(b));},
 andu64(a,b){if(typeof a==='number'&&typeof b==='number'&&a<=4294967295&&b<=4294967295)return (a&b)>>>0;return nU(B(a)&B(b));},
 or64(a,b){if(typeof a==='number'&&typeof b==='number'&&(a|0)===a&&(b|0)===b)return a|b;return nI(B(a)|B(b));},
 oru64(a,b){if(typeof a==='number'&&typeof b==='number'&&a<=4294967295&&b<=4294967295)return (a|b)>>>0;return nU(B(a)|B(b));},
 xor64(a,b){if(typeof a==='number'&&typeof b==='number'&&(a|0)===a&&(b|0)===b)return a^b;return nI(B(a)^B(b));},
 xoru64(a,b){if(typeof a==='number'&&typeof b==='number'&&a<=4294967295&&b<=4294967295)return (a^b)>>>0;return nU(B(a)^B(b));},
 shl64(a,s){s&=63;if(typeof a==='number'){const r=a*Math.pow(2,s);if(r<=MAXS&&r>=-MAXS)return r+0;}return nI(B(a)<<B(s));},
 shlu64(a,s){s&=63;if(typeof a==='number'){const r=a*Math.pow(2,s);if(r<=MAXS)return r;}return nU(B(a)<<B(s));},
 shr64(a,s){s&=63;if(typeof a==='number')return Math.floor(a/Math.pow(2,s))+0;return nI(B(a)>>B(s));},
 shru64(a,s){s&=63;if(typeof a==='number')return Math.floor(a/Math.pow(2,s));return nU(B(a)>>B(s));},
 neg64(a){if(typeof a==='number')return a===0?0:-a;return nI(-a);},
 negu64(a){if(a===0)return 0;return nU(-B(a));},
 not64(a){if(typeof a==='number'){const r=-a-1;if(r>=-MAXS)return r;}return nI(~B(a));},
 notu64(a){return nU(~B(a));},
 toi64(x){if(typeof x==='number'){if(x<=MAXS)return x;x=B(x);}return nI(x);},
 tou64(x){if(typeof x==='number'){if(x>=0&&x<=MAXS)return x;x=B(Math.trunc(x));}return nU(x);},
 i32(x){return typeof x==='number'?x|0:Number(BigInt.asIntN(32,x));},
 f2i64(x){if(x!==x)return 0;const t=Math.trunc(x);if(t<=MAXS&&t>=-MAXS)return t+0;if(!isFinite(t))return t>0?9223372036854775807n:-9223372036854775808n;return nI(B(t));},
 f2u64(x){if(x!==x)return 0;const t=Math.trunc(x);if(t>=0&&t<=MAXS)return t+0;if(!isFinite(t))return 0;return nU(B(t));},
 f2u32(x){const t=Math.trunc(x);return t>=0?t>>>0:(t|0)>>>0;},
 pdiff(a,b,size){return Math.trunc((a-b)/size)+0;}
};

/* ===================================================================
 * Text helpers
 * =================================================================== */
const encoder=new TextEncoder();
const decodeUtf8=bytes=>new TextDecoder('utf-8').decode(bytes instanceof Uint8Array?bytes:Uint8Array.from(bytes));
const tidy=s=>(s||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/^\n+|\n+$/g,'');
const quoteOutput=s=>'"'+(s||'').replace(/\r/g,'').replace(/\n+$/,'')+'"';
function quoteC(text){
 return '"'+text.replace(/[\\"\n\t\r\0]/g,c=>({'\\':'\\\\','"':'\\"','\n':'\\n','\t':'\\t','\r':'\\r','\0':'\\0'})[c])+'"';
}
function showChar(v){
 v=Number(v);
 const map={10:'\\n',9:'\\t',0:'\\0',13:'\\r',39:'\\\'',92:'\\\\'};
 if(map[v])return '\''+map[v]+'\'';
 if(v>=32&&v<127)return '\''+String.fromCharCode(v)+'\'';
 return String(v);
}
function showDouble(x){
 if(x!==x)return 'nan';
 if(!isFinite(x))return x>0?'inf':'-inf';
 if(Math.abs(x)>=1e21)return String(x);
 let s=x.toFixed(6);
 if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');
 return s==='-0'?'0':s;
}
const closeEnough=(a,b)=>a===b||(a!==a&&b!==b)||Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(a),Math.abs(b));

/* glibc's rand(): the TYPE_3 additive feedback generator, so sequences match gcc on Linux. */
function makeRandom(){
 let r=[],index=0;
 const seed=s=>{
  s=s>>>0;if(s===0)s=1;
  r=new Int32Array(34);r[0]=s|0;
  for(let i=1;i<31;i++){let v=Number((16807n*B(r[i-1]))%2147483647n);if(v<0)v+=2147483647;r[i]=v;}
  for(let i=31;i<34;i++)r[i]=r[i-31];
  const state=Array.from(r);
  for(let i=34;i<344;i++)state.push((state[i-31]+state[i-3])|0);
  r=state;index=344;
 };
 const next=()=>{const v=(r[index-31]+r[index-3])|0;r.push(v);index++;if(r.length>4096){r=r.slice(r.length-64);index=r.length;}return v>>>1;};
 seed(1);
 return {seed,next};
}

/* ===================================================================
 * printf-style formatting
 * =================================================================== */
const floatBits=new DataView(new ArrayBuffer(8));
function fixedDigits(x,p){
 if(x>=1e21){
  const whole=B(x).toString();
  return p>0?whole+'.'+'0'.repeat(p):whole;
 }
 let s=x.toFixed(Math.min(p,100));
 if(p>100)s+='0'.repeat(p-100);
 if(p<=75){
  const extra=25,long=x.toFixed(p+extra),tail=long.slice(long.length-extra);
  if(/^50*$/.test(tail)){
   let truncated=long.slice(0,long.length-extra);
   if(p===0)truncated=truncated.replace(/\.$/,'');
   const last=truncated.replace('.','').slice(-1);
   if(Number(last)%2===0)s=truncated;
  }
 }
 return s;
}
function expDigits(x,p,upper){
 let s=x.toExponential(Math.min(p,100));
 let [mantissa,exponent]=s.split('e');
 if(p>100)mantissa+='0'.repeat(p-100);
 const sign=exponent[0]==='-'?'-':'+';
 exponent=exponent.replace(/^[+-]/,'');
 if(exponent.length<2)exponent='0'+exponent;
 return mantissa+(upper?'E':'e')+sign+exponent;
}
function hexFloat(x,p,upper){
 if(x===0)return '0x0p+0';
 floatBits.setFloat64(0,x);
 const hi=floatBits.getUint32(0),lo=floatBits.getUint32(4);
 let exp=(hi>>>20)&2047;
 let mant=(B(hi&0xfffff)<<32n)|B(lo);
 let lead='1';
 if(exp===0){lead='0';exp=-1022;}else exp-=1023;
 let digits=mant.toString(16).padStart(13,'0');
 if(p>=0){
  if(p<13){
   const shift=B((13-p)*4);
   let rounded=(mant+(1n<<(shift-1n)))>>shift;
   if(rounded>=(1n<<B(p*4))&&p>=0){rounded=0n;lead=String(Number(lead)+1);}
   digits=p?rounded.toString(16).padStart(p,'0'):'';
  }else digits=digits+'0'.repeat(p-13);
 }else digits=digits.replace(/0+$/,'');
 const s='0x'+lead+(digits?'.'+digits:'')+'p'+(exp>=0?'+':'')+exp;
 return upper?s.toUpperCase():s;
}
function formatFloat(x,conv,prec,flags){
 const upper=conv===conv.toUpperCase();
 const neg=x<0||Object.is(x,-0);
 const ax=Math.abs(x);
 let body;
 if(x!==x||!isFinite(x)){body=x!==x?'nan':'inf';if(upper)body=body.toUpperCase();return {neg:x!==x?false:neg,body,special:true};}
 const c=conv.toLowerCase();
 if(c==='f'){body=fixedDigits(ax,prec<0?6:prec);if(flags.alt&&prec===0)body+='.';}
 else if(c==='e')body=expDigits(ax,prec<0?6:prec,upper);
 else if(c==='a')body=hexFloat(ax,prec,upper);
 else{
  const P=prec<0?6:prec===0?1:prec;
  let X=0;
  if(ax!==0){const e=expDigits(ax,P-1,false);X=Number(e.slice(e.indexOf('e')+1));}
  if(P>X&&X>=-4)body=fixedDigits(ax,P-1-X);
  else body=expDigits(ax,P-1,upper);
  if(!flags.alt){
   const ePos=body.search(/[eE]/);
   let mantissa=ePos<0?body:body.slice(0,ePos);const rest=ePos<0?'':body.slice(ePos);
   if(mantissa.includes('.'))mantissa=mantissa.replace(/0+$/,'').replace(/\.$/,'');
   body=mantissa+rest;
  }
 }
 return {neg,body};
}

/* ===================================================================
 * The machine: one run of a compiled program
 * =================================================================== */
let spareMemory=null;
function freshMemory(dataEnd){
 let m=spareMemory;spareMemory=null;
 if(m){
  m.mem.fill(0,0,m.highData);m.sh.fill(0,0,m.highData);
  m.mem.fill(0,m.lowStack);m.sh.fill(0,m.lowStack);
 }else{
  const buffer=new ArrayBuffer(MEMORY_SIZE);
  m={buffer,mem:new Uint8Array(buffer),dv:new DataView(buffer),sh:new Uint8Array(MEMORY_SIZE)};
 }
 m.highData=dataEnd;m.lowStack=MEMORY_SIZE;
 return m;
}

function createMachine(compiled,options){
 options=options||{};
 const memory=freshMemory(compiled.dataEnd);
 const {mem,dv,sh}=memory;
 mem.set(compiled.image);sh.set(compiled.shadow);
 const deadline=options.deadline||Date.now()+5000;
 const warnings=[];
 let prog=null,ftab=[];
 let libCall=null;
 const line=()=>prog?prog.line():0;
 const setLine=l=>{if(prog)prog.setLine(l);};

 /* ---------- output ---------- */
 class Sink{
  constructor(){this.buf=new Uint8Array(1024);this.len=0;}
  push(b){if(this.len===this.buf.length)this.grow(1);this.buf[this.len++]=b;}
  pushAll(bytes){if(this.len+bytes.length>this.buf.length)this.grow(bytes.length);this.buf.set(bytes,this.len);this.len+=bytes.length;}
  grow(n){const next=new Uint8Array(Math.max(this.buf.length*2,this.len+n));next.set(this.buf.subarray(0,this.len));this.buf=next;}
  text(){return decodeUtf8(this.buf.subarray(0,this.len));}
 }
 const display=new Sink(),stdoutOnly=new Sink();
 let capture=null;
 function writeOut(bytes,stream){
  if(stream===3){display.pushAll(bytes);}
  else if(capture){capture.pushAll(bytes);if(capture.len>OUTPUT_LIMIT)throw tooMuchOutput();return;}
  else{display.pushAll(bytes);stdoutOnly.pushAll(bytes);}
  if(display.len>OUTPUT_LIMIT)throw tooMuchOutput();
 }
 const tooMuchOutput=()=>new CRuntimeError('Your program printed too much output (over a million characters), so it was stopped.','Is a loop printing forever? Check that its condition eventually becomes false.','output');

 /* ---------- fault reporting ---------- */
 const heapStart=compiled.dataEnd,heapEnd=STACK_LIMIT-65536;
 let heapTop=heapStart;
 const blocks=new Map(),quarantine=[],freeList=[];
 let quarantineBytes=0;
 const staticBlocks=new Set();
 let sp=MEMORY_SIZE-64;
 const frameStack=[],vlaBlocks=[];

 function objects(){
  const list=[];
  for(const g of compiled.globals)list.push({kind:'global',name:g.name,base:g.addr,size:g.size,type:g.type});
  for(let i=0;i<frameStack.length;i+=2){
   const fp=frameStack[i],info=frameStack[i+1];
   for(const v of info.vars)list.push({kind:'local',name:v.name,base:fp+v.off,size:v.size,type:v.type,fn:info.name,compound:v.compound});
  }
  for(const v of vlaBlocks)list.push({kind:'local',name:v.name,base:v.base,size:v.size,type:null});
  for(const b of blocks.values())list.push({kind:'heap',name:'the block from malloc',base:b.addr,size:b.size,line:b.line,static:staticBlocks.has(b.addr),how:b.how});
  for(const b of quarantine)list.push({kind:'freed',name:'the freed block',base:b.addr,size:b.size,line:b.line,freeLine:b.freeLine});
  return list;
 }
 const lineText=l=>l<0?'line '+(-l)+' of the tests':'line '+l;
 function nameAt(name,t,off){
  if(!t)return name;
  if(t.k==='array'&&t.of){const es=t.of.size||1;const idx=Math.floor(off/es);return nameAt(name+'['+idx+']',idx>=0&&idx<t.len?t.of:null,off-idx*es);}
  if(t.k==='struct'){for(const m of t.members)if(off>=m.off&&off<m.off+m.type.size)return nameAt(name+'.'+m.name,m.type,off-m.off);}
  return name;
 }
 function describeObject(o){
  if(o.kind==='heap')return 'the '+o.size+'-byte block from '+(o.how||'malloc')+' on '+lineText(o.line);
  if(o.kind==='global')return 'the global variable '+o.name+(o.type?' ('+o.type.name+')':'');
  if(o.compound)return 'a compound literal';
  return o.name+(o.type?' ('+o.type.name+')':'')+(o.fn?' in '+o.fn:'');
 }
 function err(message,tip,kind){
  if(libCall){
   const fn=libCall;libCall=null;
   return new CRuntimeError(message.replace(/^/,'In '+fn+': '),tip,kind||'memory');
  }
  return new CRuntimeError(message,tip,kind||'memory');
 }
 const LIB_WRITE_TIP='The destination isn’t big enough for what’s being written into it. Make the array bigger (remember a string needs one extra char for its \\0), or use a function that limits the length, such as strncpy, snprintf or fgets.';
 const LIB_READ_TIP='This string has no \\0 at the end, so the function kept reading past the end of the array. Every string must end with \'\\0\' (a string literal "like this" adds one for you).';
 function fault(a,n,write,badOffset){
  const verb=write?'write to':'read';
  const inLib=libCall;
  if(typeof a!=='number'||a!==a)return err('Invalid pointer: it doesn’t hold an address.','Has the pointer been given a value? Point it at a variable (p = &x), an array, or memory from malloc.');
  if(a>=FUNC_BASE&&a<FUNC_BASE+1e6)return err('This pointer points to a function, not to data, so you can’t '+verb+' through it.');
  if(a>=0&&a<NULL_PAGE){
   if(inLib)return err('it was given a NULL pointer.','Check the pointer isn’t NULL before passing it. For example, fopen returns NULL when a file can’t be opened, malloc returns NULL when it can’t allocate the memory, and strchr returns NULL when the character isn’t found.','null');
   return err(a===0?'NULL pointer: tried to '+verb+' memory through a pointer that is NULL.':'NULL pointer: tried to '+verb+' a member or element of a NULL pointer.','A NULL pointer doesn’t point to anything. Check it isn’t NULL before using it, eg if (p != NULL) { … }. Linked lists end with a NULL next pointer, and malloc returns NULL if it fails.','null');
  }
  if(a<0||a+n>MEMORY_SIZE)return err('Invalid pointer: it holds an address (0x'+(a>>>0).toString(16)+') that isn’t part of your program’s memory.','Has the pointer been given a proper value? Pointers must point to a variable, an array element or memory from malloc.');
  const b=a+(badOffset||0);
  const state=sh[b];
  const list=objects();
  const containing=list.find(o=>b>=o.base&&b<o.base+Math.max(o.size,1));
  switch(state){
   case S.UNINIT:{
    if(containing){
     const what=nameAt(containing.name,containing.type,b-containing.base);
     if(containing.kind==='heap')return err((inLib?'it read':'Read')+' memory from '+(containing.how||'malloc')+' (on '+lineText(containing.line)+') before it was given a value.','malloc doesn’t clear the memory it gives you. Set every element before reading it, or use calloc, which fills the memory with zeros.'+(inLib?' '+LIB_READ_TIP:''),'uninit');
     if(inLib)return err('it read '+what+', which hasn’t been given a value.',(containing.type&&containing.type.name.startsWith('char'))?LIB_READ_TIP:'Give it a value before passing it in.','uninit');
     return err(what+' is used before it’s given a value.',containing.type&&containing.type.k==='array'?'Arrays in C aren’t filled with zeros automatically. Set every element first, or write = {0} when you declare it to start them all at 0.':'Give it a value when you declare it, eg = 0. C doesn’t set local variables to 0 for you, so until you assign one its value is garbage.','uninit');
    }
    return err('Read memory that hasn’t been given a value.',null,'uninit');
   }
   case S.RO:return err('Tried to change a string literal, which is read-only.','A pointer like char *s = "hello"; points to a string literal, which can’t be changed. To get a copy you can change, use an array: char s[] = "hello";','readonly');
   case S.FREED:{
    const f=list.find(o=>o.kind==='freed'&&b>=o.base&&b<o.base+Math.max(o.size,1)+16);
    return err('Use after free: tried to '+verb+' memory that has already been freed'+(f?' (it was allocated on '+lineText(f.line)+' and freed on '+lineText(f.freeLine)+')':'')+'.','Once memory is freed you mustn’t use it again. Free it only when you’ve finished with it, and set the pointer to NULL straight after free so mistakes are easier to spot.','freed');
   }
   case S.DEAD:case S.NONE:
    if(b>=STACK_LIMIT)return err('This pointer points to a local variable of a function that has already returned, so that variable no longer exists.','Don’t return the address of a local variable (or keep a pointer to one after its function ends). Use malloc for memory that must outlive the function, or have the caller pass in a pointer to where the result should go.','dangling');
    if(b>=heapStart&&b<heapEnd)return err('Invalid pointer: it points to heap memory that isn’t allocated'+(state===S.NONE&&list.length?' (perhaps memory that was freed a while ago)':'')+'.','Make sure the pointer came from malloc and hasn’t been freed.');
    return err('Invalid pointer: tried to '+verb+' memory that doesn’t belong to any variable.','Is the pointer pointing where you think? Check any pointer arithmetic.');
  }
  // Red zones: out of bounds.
  const before=list.filter(o=>o.base+o.size<=b&&o.kind!=='freed').sort((x,y)=>y.base-x.base)[0];
  const after=list.filter(o=>o.base>b&&o.kind!=='freed').sort((x,y)=>x.base-y.base)[0];
  let target=before,off;
  if(after&&(!before||after.base-b<b-(before.base+before.size))&&after.base-b<=16)target=after;
  if(!target)return err('Out of bounds: tried to '+verb+' memory outside any variable.');
  off=a-target.base;
  const t=target.type;
  if(target.kind==='heap'){
   const elems=n>1&&target.size%n===0?target.size/n:0;
   let detail='';
   if(elems&&off%n===0)detail=' That’s element ['+off/n+'] of a block holding '+elems+' element'+(elems===1?'':'s')+' of '+n+' bytes, so the valid indexes are 0 to '+(elems-1)+'.';
   return err((inLib?'it went':'Out of bounds: tried to '+(write?'write':'read'))+' past the '+(off<0?'start':'end')+' of '+describeObject(target)+'.'+detail,inLib?(write?LIB_WRITE_TIP:LIB_READ_TIP):'Check you allocated enough memory, eg malloc(count * sizeof(int)), and that every index stays between 0 and count − 1.','bounds');
  }
  if(t&&t.k==='array'&&t.of){
   const es=t.of.size||1,idx=Math.floor(off/es),len=t.len;
   const element=target.name+'['+idx+']';
   if(inLib)return err('it went past the '+(idx<0?'start':'end')+' of the array '+target.name+' ('+t.name+').',write?LIB_WRITE_TIP:LIB_READ_TIP,'bounds');
   let tip;
   if(idx===len)tip='An array of '+len+' has indexes 0 to '+(len-1)+'. Check for a loop that uses <= where it should use <.';
   else if(idx<0)tip='Indexes start at 0, so a negative index is before the start of the array.';
   else tip='Check the index is between 0 and '+(len-1)+' before using it.';
   return err('Array index out of bounds: '+element+' doesn’t exist, because '+target.name+' has '+len+' element'+(len===1?'':'s')+' (indexes 0 to '+(len-1)+').',tip,'bounds');
  }
  if(target.kind==='local'&&!t)return err((inLib?'it went':'Array index out of bounds: tried to '+verb)+' past the '+(off<0?'start':'end')+' of the array '+target.name+' ('+target.size+' bytes).',inLib?(write?LIB_WRITE_TIP:LIB_READ_TIP):'Check every index is between 0 and the array’s length − 1.','bounds');
  return err((inLib?'it went':'Out of bounds: tried to '+verb+' memory')+' past the '+(off<0?'start':'end')+' of '+describeObject(target)+'.',inLib?(write?LIB_WRITE_TIP:LIB_READ_TIP):'A pointer to a single variable can’t be used like an array: only p[0] (or *p) is valid.','bounds');
 }
 function checkRead(a,n){
  if(typeof a!=='number'||!(a>=0)||a+n>MEMORY_SIZE)throw fault(a,n,false,0);
  for(let i=0;i<n;i++){const s=sh[a+i];if(s!==1&&s!==2)throw fault(a,n,false,i);}
 }
 function checkWrite(a,n){
  if(typeof a!=='number'||!(a>=0)||a+n>MEMORY_SIZE)throw fault(a,n,true,0);
  for(let i=0;i<n;i++){const s=sh[a+i];if(s!==1&&s!==9)throw fault(a,n,true,i);}
  sh.fill(1,a,a+n);
 }
 /* Like checkRead, but uninitialised bytes are allowed (they are copied, not used). */
 function checkCopyFrom(a,n){
  if(typeof a!=='number'||!(a>=0)||a+n>MEMORY_SIZE)throw fault(a,n,false,0);
  for(let i=0;i<n;i++){const s=sh[a+i];if(s!==1&&s!==2&&s!==9)throw fault(a,n,false,i);}
 }
 function checkWritable(a,n){
  if(typeof a!=='number'||!(a>=0)||a+n>MEMORY_SIZE)throw fault(a,n,true,0);
  for(let i=0;i<n;i++){const s=sh[a+i];if(s!==1&&s!==9)throw fault(a,n,true,i);}
 }

 /* ---------- loads and stores ---------- */
 const M={
  ld_i8(a){if(sh[a]!==1)checkRead(a,1);return dv.getInt8(a);},
  ld_u8(a){if(sh[a]!==1)checkRead(a,1);return mem[a];},
  ld_bool(a){if(sh[a]!==1)checkRead(a,1);return mem[a];},
  ld_i16(a){if(sh[a]!==1||sh[a+1]!==1)checkRead(a,2);return dv.getInt16(a,true);},
  ld_u16(a){if(sh[a]!==1||sh[a+1]!==1)checkRead(a,2);return dv.getUint16(a,true);},
  ld_i32(a){if(sh[a]!==1||sh[a+3]!==1)checkRead(a,4);return dv.getInt32(a,true);},
  ld_u32(a){if(sh[a]!==1||sh[a+3]!==1)checkRead(a,4);return dv.getUint32(a,true);},
  ld_i64(a){if(sh[a]!==1||sh[a+7]!==1)checkRead(a,8);const lo=dv.getUint32(a,true),hi=dv.getInt32(a+4,true);return (hi>-2097152&&hi<2097152)?hi*4294967296+lo:nI((B(hi)<<32n)|B(lo));},
  ld_u64(a){if(sh[a]!==1||sh[a+7]!==1)checkRead(a,8);const lo=dv.getUint32(a,true),hi=dv.getUint32(a+4,true);return hi<2097152?hi*4294967296+lo:nU((B(hi)<<32n)|B(lo));},
  ld_ptr(a){if(sh[a]!==1||sh[a+7]!==1)checkRead(a,8);const lo=dv.getUint32(a,true),hi=dv.getUint32(a+4,true);return hi===0?lo:hi*4294967296+lo;},
  ld_f32(a){if(sh[a]!==1||sh[a+3]!==1)checkRead(a,4);return dv.getFloat32(a,true);},
  ld_f64(a){if(sh[a]!==1||sh[a+7]!==1)checkRead(a,8);return dv.getFloat64(a,true);},
  st_i8(a,v){if(sh[a]!==1)checkWrite(a,1);dv.setInt8(a,v);return v;},
  st_u8(a,v){if(sh[a]!==1)checkWrite(a,1);mem[a]=v;return v;},
  st_bool(a,v){if(sh[a]!==1)checkWrite(a,1);mem[a]=v;return v;},
  st_i16(a,v){if(sh[a]!==1||sh[a+1]!==1)checkWrite(a,2);dv.setInt16(a,v,true);return v;},
  st_u16(a,v){if(sh[a]!==1||sh[a+1]!==1)checkWrite(a,2);dv.setUint16(a,v,true);return v;},
  st_i32(a,v){if(sh[a]!==1||sh[a+3]!==1)checkWrite(a,4);dv.setInt32(a,v,true);return v;},
  st_u32(a,v){if(sh[a]!==1||sh[a+3]!==1)checkWrite(a,4);dv.setUint32(a,v,true);return v;},
  st_i64(a,v){if(sh[a]!==1||sh[a+7]!==1)checkWrite(a,8);if(typeof v==='number'){dv.setUint32(a,v>>>0,true);dv.setInt32(a+4,Math.floor(v/4294967296),true);}else dv.setBigInt64(a,v,true);return v;},
  st_u64(a,v){if(sh[a]!==1||sh[a+7]!==1)checkWrite(a,8);if(typeof v==='number'){dv.setUint32(a,v>>>0,true);dv.setUint32(a+4,Math.floor(v/4294967296)>>>0,true);}else dv.setBigUint64(a,BigInt.asUintN(64,v),true);return v;},
  st_ptr(a,v){if(sh[a]!==1||sh[a+7]!==1)checkWrite(a,8);dv.setUint32(a,v>>>0,true);dv.setUint32(a+4,Math.floor(v/4294967296)>>>0,true);return v;},
  st_f32(a,v){if(sh[a]!==1||sh[a+3]!==1)checkWrite(a,4);dv.setFloat32(a,v,true);return v;},
  st_f64(a,v){if(sh[a]!==1||sh[a+7]!==1)checkWrite(a,8);dv.setFloat64(a,v,true);return v;},

  /* ---------- the stack ---------- */
  enter(info){
   const fp=sp-info.size;
   if(fp<STACK_LIMIT)throw stackOverflow();
   sh.set(info.template,fp);sp=fp;frameStack.push(fp,info);
   if(fp<memory.lowStack)memory.lowStack=fp;
   return fp;
  },
  leave(fp,size){
   const top=fp+size;
   if(sp<top)sh.fill(S.DEAD,sp,top);
   sp=top;frameStack.length-=2;
   while(vlaBlocks.length&&vlaBlocks[vlaBlocks.length-1].base<top)vlaBlocks.pop();
  },
  alloca(size,name){
   size=Number(size);
   const base=Math.floor((sp-size-16)/16)*16;
   if(base<STACK_LIMIT)throw new CRuntimeError('The array '+name+' is too big for the stack ('+size+' bytes).','Large arrays should come from malloc instead, eg int *'+name+' = malloc(count * sizeof(int));','stack');
   sh.fill(S.UNINIT,base,base+size);sh.fill(S.STACK_RED,base+size,sp);
   sp=base;vlaBlocks.push({base,size,name});
   if(base<memory.lowStack)memory.lowStack=base;
   return base;
  },
  stackmark(){return sp;},
  stackrelease(mark){
   if(sp<mark)sh.fill(S.DEAD,sp,mark);
   sp=mark;
   while(vlaBlocks.length&&vlaBlocks[vlaBlocks.length-1].base<mark)vlaBlocks.pop();
  },
  vlalen(n,name){
   n=Number(n);
   if(!(n>0))throw new CRuntimeError('The array '+(name||'')+' would have '+n+' elements, but an array needs at least 1.','Check the variable used for the array’s size has a sensible value before declaring the array.','bounds');
   if(n>LAYOUT.STACK_SIZE)throw new CRuntimeError('The array '+(name||'')+' is far too big for the stack ('+n+' elements).','Large arrays should come from malloc instead.','stack');
   return n;
  },
  uninit(a,size){sh.fill(S.UNINIT,a,a+size);},
  zero(a,size){checkWritable(a,size);mem.fill(0,a,a+size);sh.fill(1,a,a+size);},
  copy(dst,src,size){
   if(size<=0||dst===src)return dst;
   checkCopyFrom(src,size);checkWritable(dst,size);
   mem.copyWithin(dst,src,src+size);sh.copyWithin(dst,src,src+size);
   for(let i=dst;i<dst+size;i++)if(sh[i]===S.RO)sh[i]=1;
   return dst;
  },
  wbytes(a,bytes,len){checkWritable(a,len);mem.set(bytes.subarray(0,len),a);sh.fill(1,a,a+len);},
  tick(){if(Date.now()>deadline)throw new CRuntimeError('Time limit: your program ran for more than '+Math.round((options.timeLimitMs||5000)/1000)+' seconds, so it was stopped.','Is there a loop that never ends? Check that the loop on this line changes the variable its condition tests. (If it’s waiting for input, scanf returns EOF when there’s no more.)','time');return 20000;},
  uv(name){throw new CRuntimeError(name+' is used before it’s given a value.','Give it a starting value when you declare it, eg = 0. C doesn’t set local variables to 0 for you, so until you assign one its value is garbage.','uninit');},
  noret(name,l){setLine(l);throw new CRuntimeError(name+' reached its closing } without returning a value.','Every path through a function that returns a value must end with a return statement. Check the paths through any if / else.','noreturn');},
  fcall(p,argc){
   const f=p>=FUNC_BASE?ftab[p-FUNC_BASE]:null;
   if(!f){
    if(p===0)throw new CRuntimeError('Called a function pointer that is NULL.','Give the function pointer a value (the name of a function) before calling through it.','null');
    throw new CRuntimeError('Called a function pointer that doesn’t point to a function.','Function pointers must be set to the name of a function, eg int (*op)(int, int) = add;','memory');
   }
   return f;
  },
  ...N
 };

 /* ---------- the heap ---------- */
 function takeFromFreeList(total){
  for(let i=0;i<freeList.length;i++){
   const f=freeList[i];
   if(f.total>=total){
    const addr=f.addr;
    if(f.total-total>=64){f.addr+=total;f.total-=total;return {addr,total};}
    freeList.splice(i,1);
    return {addr,total:f.total};
   }
  }
  return null;
 }
 function release(b){
  sh.fill(S.NONE,b.addr,b.addr+b.total);
  let i=0;while(i<freeList.length&&freeList[i].addr<b.addr)i++;
  freeList.splice(i,0,{addr:b.addr,total:b.total});
  if(i+1<freeList.length&&freeList[i].addr+freeList[i].total===freeList[i+1].addr){freeList[i].total+=freeList[i+1].total;freeList.splice(i+1,1);}
  if(i>0&&freeList[i-1].addr+freeList[i-1].total===freeList[i].addr){freeList[i-1].total+=freeList[i].total;freeList.splice(i,1);i--;}
  const last=freeList[freeList.length-1];
  if(last&&last.addr+last.total===heapTop){heapTop=last.addr;freeList.pop();}
 }
 function allocate(n,how){
  if(typeof n==='bigint'||n>heapEnd-heapStart){
   warnings.push(how+' was asked for '+n+' bytes on '+lineText(line())+', which is more than the memory C Lab has, so it returned NULL.');
   return 0;
  }
  const size=Number(n);
  const want=Math.ceil(Math.max(size,1)/16)*16+16;
  let place=takeFromFreeList(want);
  if(!place){
   while(heapTop+want>heapEnd&&quarantine.length){const q=quarantine.shift();quarantineBytes-=q.total;release(q);}
   place=takeFromFreeList(want);
   if(!place){
    if(heapTop+want>heapEnd){warnings.push(how+' ran out of memory on '+lineText(line())+', so it returned NULL. (Is memory being allocated in a loop and never freed?)');return 0;}
    place={addr:heapTop,total:want};heapTop+=want;
    if(heapTop>memory.highData)memory.highData=heapTop;
   }
  }
  const addr=place.addr;
  sh.fill(S.UNINIT,addr,addr+size);sh.fill(S.HEAP_RED,addr+size,addr+place.total);
  blocks.set(addr,{addr,size,total:place.total,line:line(),how});
  return addr;
 }
 function staticString(text){
  const bytes=encoder.encode(text);
  const a=allocate(bytes.length+1,'malloc');
  staticBlocks.add(a);blocks.delete(a);
  mem.set(bytes,a);mem[a+bytes.length]=0;sh.fill(S.RO,a,a+bytes.length+1);
  return a;
 }
 function blockFor(p,fnName){
  const b=blocks.get(p);
  if(b)return b;
  libCall=null;
  if(typeof p!=='number')throw new CRuntimeError(fnName+' was given something that isn’t a pointer.');
  const freed=quarantine.find(q=>q.addr===p);
  if(freed)throw new CRuntimeError('Double free: this memory was already freed on '+lineText(freed.freeLine)+' (it was allocated on '+lineText(freed.line)+').','Each block from malloc must be freed exactly once. After free(p);, set p = NULL; so it can’t be freed (or used) again by mistake.','freed');
  for(const x of blocks.values())if(p>x.addr&&p<x.addr+x.total)throw new CRuntimeError(fnName+' was given a pointer into the middle of a block from malloc (allocated on '+lineText(x.line)+').','Pass '+fnName+' the exact pointer that malloc returned. If you moved the pointer (eg with p++), keep a copy of the original to free.','memory');
  const o=objects().find(x=>p>=x.base&&p<x.base+Math.max(x.size,1));
  if(o&&o.kind!=='heap'&&o.kind!=='freed')throw new CRuntimeError(fnName+' can only be used on memory from malloc, calloc or realloc, but this points to '+describeObject(o)+'.','Variables and arrays you declare are freed automatically. Only call free on pointers you got from malloc.','memory');
  if(p>=NULL_PAGE&&p<compiled.dataEnd&&sh[p]===S.RO)throw new CRuntimeError(fnName+' was given a string literal, which wasn’t allocated with malloc.',null,'memory');
  throw new CRuntimeError(fnName+' was given a pointer that didn’t come from malloc.','Only free pointers returned by malloc, calloc, realloc or strdup.','memory');
 }
 function free(p){
  if(p===0)return;
  const b=blockFor(p,'free');
  blocks.delete(p);
  sh.fill(S.FREED,b.addr,b.addr+b.total);
  b.freeLine=line();
  quarantine.push(b);quarantineBytes+=b.total;
  while(quarantineBytes>4*1024*1024||quarantine.length>20000){const q=quarantine.shift();quarantineBytes-=q.total;release(q);}
 }

 /* ---------- library memory helpers ---------- */
 function rd(a){const s=sh[a];if(s!==1&&s!==2)checkRead(a,1);return mem[a];}
 function wr(a,v){const s=sh[a];if(s!==1)checkWrite(a,1);mem[a]=v;}
 function cstrLen(a){let i=0;while(rd(a+i)!==0)i++;return i;}
 function cbytes(a){const n=cstrLen(a);return mem.slice(a,a+n);}
 function cstring(a){return decodeUtf8(cbytes(a));}
 function writeBytes(a,bytes){for(let i=0;i<bytes.length;i++)wr(a+i,bytes[i]);}
 function writeCString(a,bytes){writeBytes(a,bytes);wr(a+bytes.length,0);}
 function readRange(a,n){checkCopyFrom(a,n);return mem.slice(a,a+n);}
 const num=x=>typeof x==='bigint'?Number(x):x;

 /* ---------- streams ---------- */
 const files=new Map();
 for(const [name,text] of Object.entries(options.files||{}))files.set(name,encoder.encode(text));
 const changedFiles=new Set();
 const stdinStream={id:1,name:'stdin',data:encoder.encode(options.stdin||''),pos:0,eof:false,readable:true};
 const streams=new Map([[1,stdinStream],[2,{id:2,name:'stdout',writable:true,out:true}],[3,{id:3,name:'stderr',writable:true,out:true,err:true}]]);
 let nextHandle=0x100,lastError='Success';
 function stream(f,fn,need){
  const s=streams.get(f);
  if(!s){
   if(f===0)throw new CRuntimeError(fn+' was given a NULL FILE pointer.','fopen returns NULL when it can’t open the file (for example, if it doesn’t exist). Check: if (file == NULL) { … } before using it.','null');
   throw new CRuntimeError(fn+' was given a FILE pointer that isn’t open'+(closedStreams.has(f)?' (it has already been closed with fclose)':'')+'.','Only use a FILE pointer between fopen and fclose.','memory');
  }
  if(need==='read'&&!s.readable)throw new CRuntimeError(fn+' tried to read from '+(s.out?s.name:'a file opened for writing')+'.','Open the file with mode "r" (or "r+") to read from it.','io');
  if(need==='write'&&!s.writable)throw new CRuntimeError(fn+' tried to write to '+(s.id===1?'stdin':'a file opened for reading')+'.','Open the file with mode "w" or "a" to write to it.','io');
  return s;
 }
 const closedStreams=new Set();
 function streamWrite(s,bytes){
  if(s.out){writeOut(bytes,s.id);return;}
  const end=s.append?s.len:s.pos;
  if(end+bytes.length>s.data.length){const next=new Uint8Array(Math.max(s.data.length*2,end+bytes.length+256));next.set(s.data.subarray(0,s.len));s.data=next;}
  s.data.set(bytes,end);
  s.pos=end+bytes.length;if(s.pos>s.len)s.len=s.pos;
  s.dirty=true;
 }
 const streamLen=s=>s.len!==undefined?s.len:s.data.length;
 function streamGet(s){if(s.pos>=streamLen(s)){s.eof=true;return -1;}return s.data[s.pos++];}
 function streamPeek(s,k){const p=s.pos+(k||0);return p<streamLen(s)?s.data[p]:-1;}
 function flushFile(s){if(s.dirty&&s.name){files.set(s.name,s.data.slice(0,s.len));changedFiles.add(s.name);s.dirty=false;}}

 /* A cursor that scanf reads from. */
 function sourceFromStream(s){return {peek:k=>streamPeek(s,k),take:()=>streamGet(s),hitEnd:()=>{s.eof=true;}};}
 function sourceFromBytes(bytes){let pos=0;return {peek:k=>{const p=pos+(k||0);return p<bytes.length?bytes[p]:-1;},take:()=>pos<bytes.length?bytes[pos++]:-1,hitEnd:()=>{}};}

 /* ---------- printf ---------- */
 function formatToBytes(fmtAddr,args,types,fn){
  const f=cbytes(fmtAddr);
  const out=[];
  let i=0,k=0;
  const nextArg=()=>{
   if(k>=args.length)throw new CRuntimeError(fn+' has more % placeholders than values.','Add a value after the format string for each placeholder.','format');
   const v=args[k],t=types[k];k++;return [v,t];
  };
  const pushStr=s=>{for(let j=0;j<s.length;j++)out.push(s.charCodeAt(j));};
  while(i<f.length){
   const c=f[i++];
   if(c!==37){out.push(c);continue;}
   const flags={left:false,plus:false,space:false,alt:false,zero:false};
   for(;;){const d=f[i];if(d===45)flags.left=true;else if(d===43)flags.plus=true;else if(d===32)flags.space=true;else if(d===35)flags.alt=true;else if(d===48)flags.zero=true;else break;i++;}
   let width=0;
   if(f[i]===42){i++;let w=N.i32(nextArg()[0]);if(w<0){flags.left=true;w=-w;}width=w;}
   else while(f[i]>=48&&f[i]<=57)width=width*10+f[i++]-48;
   let prec=-1;
   if(f[i]===46){i++;prec=0;if(f[i]===42){i++;const p=N.i32(nextArg()[0]);prec=p<0?-1:p;}else while(f[i]>=48&&f[i]<=57)prec=prec*10+f[i++]-48;}
   let len='';
   while(i<f.length&&'hlLqjzt'.includes(String.fromCharCode(f[i])))len+=String.fromCharCode(f[i++]);
   if(i>=f.length){pushStr('%');break;}
   const conv=String.fromCharCode(f[i++]);
   let sign='',prefix='',body='',bytes=null,numeric=false;
   switch(conv){
    case '%':out.push(37);continue;
    case 'd':case 'i':case 'u':case 'o':case 'x':case 'X':{
     let [v,t]=nextArg();
     if(t==='d')v=Math.trunc(v);
     const signed=conv==='d'||conv==='i';
     const wide=len==='l'||len==='ll'||len==='q'||len==='j'||len==='z'||len==='t'||len==='L';
     let x;
     if(wide)x=signed?N.toi64(v):N.tou64(v);
     else{
      const w=N.i32(typeof v==='number'?Math.trunc(v):v);
      if(len==='hh')x=signed?w<<24>>24:w&255;
      else if(len==='h')x=signed?w<<16>>16:w&65535;
      else x=signed?w:w>>>0;
     }
     const negative=x<0;
     const base=conv==='o'?8:conv==='x'||conv==='X'?16:10;
     body=(negative?-x:x).toString(base);
     if(conv==='X')body=body.toUpperCase();
     if(prec>=0){if(prec===0&&x==0)body='';body=body.padStart(prec,'0');}
     if(signed)sign=negative?'-':flags.plus?'+':flags.space?' ':'';
     if(flags.alt&&conv==='o'&&body[0]!=='0')body='0'+body;
     if(flags.alt&&(conv==='x'||conv==='X')&&x!=0)prefix=conv==='x'?'0x':'0X';
     numeric=prec<0;
     break;
    }
    case 'c':{const [v]=nextArg();bytes=[N.i32(v)&255];break;}
    case 's':{
     const [p,t]=nextArg();
     if(t!=='p'&&t!==undefined)throw new CRuntimeError(fn+': %s was given a number, not a string.','Use %d for whole numbers and %s for strings.','format');
     if(p===0)throw new CRuntimeError(fn+': %s was given a NULL pointer instead of a string.','Check the string pointer isn’t NULL before printing it.','null');
     libCall=fn;
     if(prec>=0){bytes=[];for(let j=0;j<prec;j++){const b=rd(p+j);if(b===0)break;bytes.push(b);}}
     else bytes=Array.from(cbytes(p));
     libCall=null;
     break;
    }
    case 'p':{const [p]=nextArg();body=p===0?'(nil)':'0x'+Number(p).toString(16);break;}
    case 'f':case 'F':case 'e':case 'E':case 'g':case 'G':case 'a':case 'A':{
     let [v]=nextArg();v=Number(v);
     const r=formatFloat(v,conv,prec,flags);
     sign=r.neg?'-':flags.plus?'+':flags.space?' ':'';
     body=r.body;numeric=!r.special;
     break;
    }
    case 'n':throw new CRuntimeError('%n isn’t supported in C Lab.',null,'format');
    default:pushStr('%'+len+conv);continue;
   }
   if(bytes){
    const padding=Math.max(0,width-bytes.length);
    if(!flags.left)for(let j=0;j<padding;j++)out.push(32);
    for(const b of bytes)out.push(b);
    if(flags.left)for(let j=0;j<padding;j++)out.push(32);
    continue;
   }
   const total=sign.length+prefix.length+body.length;
   const padding=Math.max(0,width-total);
   let text;
   if(flags.left)text=sign+prefix+body+' '.repeat(padding);
   else if(flags.zero&&numeric)text=sign+prefix+'0'.repeat(padding)+body;
   else text=' '.repeat(padding)+sign+prefix+body;
   pushStr(text);
  }
  return Uint8Array.from(out);
 }

 /* ---------- scanf ---------- */
 const isSpace=c=>c===32||(c>=9&&c<=13);
 function scan(src,fmtAddr,args,fn){
  const f=cbytes(fmtAddr);
  let assigned=0,conversions=0,k=0,i=0;
  const pointer=()=>{
   if(k>=args.length)throw new CRuntimeError(fn+' has more % placeholders than variables to store into.','Add the address of a variable (eg &number) for each placeholder.','format');
   const p=args[k++];
   if(p===0)throw new CRuntimeError(fn+' was given NULL instead of the address of a variable.','Pass the address of a variable, eg &number.','null');
   return p;
  };
  const inputFailure=()=>conversions===0?-1:assigned;
  while(i<f.length){
   const c=f[i];
   if(isSpace(c)){while(isSpace(src.peek()))src.take();i++;continue;}
   if(c!==37){
    if(src.peek()===-1)return inputFailure();
    if(src.peek()!==c)return assigned;
    src.take();i++;continue;
   }
   i++;
   if(f[i]===37){while(isSpace(src.peek()))src.take();if(src.peek()===-1)return inputFailure();if(src.peek()!==37)return assigned;src.take();i++;continue;}
   let suppress=false;if(f[i]===42){suppress=true;i++;}
   let width=0;while(f[i]>=48&&f[i]<=57)width=width*10+f[i++]-48;
   let len='';while(i<f.length&&'hlLqjzt'.includes(String.fromCharCode(f[i])))len+=String.fromCharCode(f[i++]);
   const conv=String.fromCharCode(f[i++]);
   let set=null,negate=false;
   if(conv==='['){
    set=new Set();
    if(f[i]===94){negate=true;i++;}
    if(f[i]===93){set.add(93);i++;}
    while(i<f.length&&f[i]!==93){
     if(f[i+1]===45&&f[i+2]!==93&&i+2<f.length){for(let ch=f[i];ch<=f[i+2];ch++)set.add(ch);i+=3;}
     else set.add(f[i++]);
    }
    i++;
   }
   if(conv!=='c'&&conv!=='['&&conv!=='n')while(isSpace(src.peek()))src.take();
   if(conv==='n'){if(!suppress)M.st_i32(pointer(),0);continue;}
   if(src.peek()===-1){src.hitEnd();return inputFailure();}
   const max=width||Infinity;
   if('diouxX'.includes(conv)){
    let text='',taken=0;
    const take=()=>{taken++;return String.fromCharCode(src.take());};
    if((src.peek()===43||src.peek()===45)&&taken<max)text+=take();
    let base=conv==='o'?8:conv==='x'||conv==='X'?16:conv==='i'?0:10;
    if((base===16||base===0)&&src.peek()===48&&taken+1<max&&(src.peek(1)===120||src.peek(1)===88)&&isHex(src.peek(2))){take();take();base=16;}
    else if(base===0)base=src.peek()===48?8:10;
    let digits='';
    while(taken<max&&digitValue(src.peek())<base)digits+=take();
    if(!digits){if(src.peek()===-1)src.hitEnd();return conversions===0&&src.peek()===-1?-1:assigned;}
    conversions++;
    if(!suppress){
     let value=B(parseInt('0',10));
     value=BigInt((base===16?'0x':base===8?'0o':'')+digits);
     if(text==='-')value=-value;
     const p=pointer();
     libCall=fn;
     if(len==='hh')M.st_u8(p,Number(BigInt.asUintN(8,value)));
     else if(len==='h')M.st_u16(p,Number(BigInt.asUintN(16,value)));
     else if(len==='')M.st_u32(p,Number(BigInt.asUintN(32,value)));
     else M.st_u64(p,nU(value));
     libCall=null;
     assigned++;
    }
    continue;
   }
   if('feEgGaAF'.includes(conv)){
    let text='',taken=0;
    const take=()=>{taken++;text+=String.fromCharCode(src.take());};
    if((src.peek()===43||src.peek()===45)&&taken<max)take();
    const word=lowerWord(src,8);
    let ok=false;
    if(word.startsWith('inf')||word.startsWith('nan')){const n=word.startsWith('infinity')?8:3;for(let j=0;j<n&&taken<max;j++)take();ok=true;}
    else{
     while(taken<max&&isDigit(src.peek())){take();ok=true;}
     if(taken<max&&src.peek()===46){take();while(taken<max&&isDigit(src.peek())){take();ok=true;}}
     if(ok&&taken<max&&(src.peek()===101||src.peek()===69)&&(isDigit(src.peek(1))||((src.peek(1)===43||src.peek(1)===45)&&isDigit(src.peek(2))))){take();if(src.peek()===43||src.peek()===45)take();while(taken<max&&isDigit(src.peek()))take();}
    }
    if(!ok)return conversions===0&&src.peek()===-1?-1:assigned;
    conversions++;
    if(!suppress){
     const t=text.toLowerCase();
     const value=t.includes('inf')?(t[0]==='-'?-Infinity:Infinity):t.includes('nan')?NaN:Number(text);
     const p=pointer();
     libCall=fn;
     if(len==='l'||len==='L')M.st_f64(p,value);else M.st_f32(p,value);
     libCall=null;
     assigned++;
    }
    continue;
   }
   if(conv==='s'||conv==='['||conv==='c'){
    const bytes=[];
    if(conv==='c'){const n=width||1;while(bytes.length<n&&src.peek()!==-1)bytes.push(src.take());}
    else if(conv==='s'){while(bytes.length<max&&src.peek()!==-1&&!isSpace(src.peek()))bytes.push(src.take());}
    else{while(bytes.length<max&&src.peek()!==-1&&(set.has(src.peek())!==negate))bytes.push(src.take());}
    if(!bytes.length)return assigned;
    conversions++;
    if(!suppress){
     const p=pointer();
     libCall=fn;
     try{
      if(conv==='c')writeBytes(p,bytes);else writeCString(p,bytes);
     }catch(e){
      if(e instanceof CRuntimeError&&e.kind==='bounds'&&conv!=='c')e.tip='The text typed in ('+bytes.length+' characters) is too long for the array. Give a maximum width, eg %'+'49s for an array of 50 chars, or read the line with fgets.';
      throw e;
     }
     libCall=null;
     assigned++;
    }
    continue;
   }
   if(conv==='p'){
    let digits='';
    if(src.peek()===48&&(src.peek(1)===120||src.peek(1)===88)){src.take();src.take();}
    while(isHex(src.peek()))digits+=String.fromCharCode(src.take());
    if(!digits)return assigned;
    conversions++;
    if(!suppress){M.st_ptr(pointer(),parseInt(digits,16));assigned++;}
    continue;
   }
   throw new CRuntimeError(fn+' doesn’t understand %'+conv+'.',null,'format');
  }
  return assigned;
 }
 const isDigit=c=>c>=48&&c<=57;
 const isHex=c=>isDigit(c)||(c>=65&&c<=70)||(c>=97&&c<=102);
 const digitValue=c=>isDigit(c)?c-48:(c>=97&&c<=122)?c-87:(c>=65&&c<=90)?c-55:99;
 function lowerWord(src,n){let s='';for(let j=0;j<n;j++){const c=src.peek(j);if(c<0)break;s+=String.fromCharCode(c).toLowerCase();}return s;}

 /* ---------- number parsing for atoi / strtol / strtod ---------- */
 function parseInteger(a,base,unsignedResult,bits){
  let p=a;
  while(isSpace(rd(p)))p++;
  let negative=false;
  if(rd(p)===43||rd(p)===45){negative=rd(p)===45;p++;}
  if((base===0||base===16)&&rd(p)===48&&(rd(p+1)===120||rd(p+1)===88)&&isHex(rd(p+2))){p+=2;base=16;}
  else if(base===0)base=rd(p)===48?8:10;
  let value=0n,any=false;const B_=B(base);
  while(digitValue(rd(p))<base){value=value*B_+B(digitValue(rd(p)));p++;any=true;}
  if(!any)return {value:0,end:a};
  if(negative)value=-value;
  const max=bits===64?(unsignedResult?18446744073709551615n:9223372036854775807n):0n;
  if(!unsignedResult){if(value>max)value=max;if(value<-max-1n)value=-max-1n;return {value:nI(value),end:p};}
  if(value>max||value<-max)value=max;
  return {value:nU(value),end:p};
 }
 function parseDouble(a){
  let text='';let p=a;
  while(isSpace(rd(p)))p++;
  const start=p;
  for(let j=0;j<400;j++){const c=rd(p+j);if(c===0)break;text+=String.fromCharCode(c);}
  const m=/^[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|inf(?:inity)?|nan)/i.exec(text);
  if(!m)return {value:0,end:a};
  const t=m[0].toLowerCase();
  const value=t.includes('inf')?(t[0]==='-'?-Infinity:Infinity):t.includes('nan')?NaN:Number(m[0]);
  return {value,end:start+m[0].length};
 }

 /* ---------- the library ---------- */
 const random=makeRandom();
 let tokenSaved=0;
 const started=(typeof performance!=='undefined'?performance:Date).now();
 const CTYPE_BITS={isupper:256,islower:512,isalpha:1024,isdigit:2048,isxdigit:4096,isspace:8192,isprint:16384,isgraph:32768,isblank:1,iscntrl:2,ispunct:4,isalnum:8};
 const ctypeTest={
  isupper:c=>c>=65&&c<=90,islower:c=>c>=97&&c<=122,isalpha:c=>(c>=65&&c<=90)||(c>=97&&c<=122),isdigit:c=>c>=48&&c<=57,
  isxdigit:c=>isHex(c),isspace:c=>isSpace(c),isprint:c=>c>=32&&c<127,isgraph:c=>c>32&&c<127,isblank:c=>c===32||c===9,
  iscntrl:c=>(c>=0&&c<32)||c===127,ispunct:c=>c>32&&c<127&&!((c>=48&&c<=57)||(c>=65&&c<=90)||(c>=97&&c<=122)),
  isalnum:c=>(c>=48&&c<=57)||(c>=65&&c<=90)||(c>=97&&c<=122)
 };
 const fr=Math.fround;
 const L={
  printf(fmt,args,types){const bytes=formatToBytes(fmt,args,types,'printf');writeOut(bytes,2);return bytes.length;},
  fprintf(f,fmt,args,types){const s=stream(f,'fprintf','write');const bytes=formatToBytes(fmt,args,types,'fprintf');streamWrite(s,bytes);return bytes.length;},
  sprintf(d,fmt,args,types){const bytes=formatToBytes(fmt,args,types,'sprintf');libCall='sprintf';writeCString(d,bytes);libCall=null;return bytes.length;},
  snprintf(d,size,fmt,args,types){
   const bytes=formatToBytes(fmt,args,types,'snprintf');size=num(size);
   if(size>0){libCall='snprintf';writeCString(d,bytes.subarray(0,Math.min(bytes.length,size-1)));libCall=null;}
   return bytes.length;
  },
  scanf(fmt,args){return scan(sourceFromStream(stdinStream),fmt,args,'scanf');},
  fscanf(f,fmt,args){return scan(sourceFromStream(stream(f,'fscanf','read')),fmt,args,'fscanf');},
  sscanf(s,fmt,args){libCall='sscanf';const bytes=cbytes(s);libCall=null;return scan(sourceFromBytes(bytes),fmt,args,'sscanf');},
  puts(s){libCall='puts';const b=cbytes(s);libCall=null;writeOut(b,2);writeOut([10],2);return 0;},
  putchar(c){writeOut([c&255],2);return c&255;},
  fputs(s,f){const st=stream(f,'fputs','write');libCall='fputs';const b=cbytes(s);libCall=null;streamWrite(st,b);return 0;},
  fputc(c,f){streamWrite(stream(f,'fputc','write'),[c&255]);return c&255;},
  putc(c,f){return L.fputc(c,f);},
  getchar(){return streamGet(stdinStream);},
  fgetc(f){return streamGet(stream(f,'fgetc','read'));},
  getc(f){return L.fgetc(f);},
  ungetc(c,f){const s=stream(f,'ungetc','read');if(c===-1)return -1;if(s.pos>0){s.pos--;s.data[s.pos]=c&255;}s.eof=false;return c&255;},
  fgets(d,size,f){
   const s=stream(f,'fgets','read');
   if(size<=0)return 0;
   const bytes=[];
   while(bytes.length<size-1){const c=streamGet(s);if(c<0)break;bytes.push(c);if(c===10)break;}
   if(!bytes.length)return 0;
   libCall='fgets';
   try{writeCString(d,bytes);}
   catch(e){if(e instanceof CRuntimeError&&e.kind==='bounds')e.tip='The size passed to fgets is bigger than the array. Use sizeof the array, eg fgets(line, sizeof line, stdin).';throw e;}
   libCall=null;
   return d;
  },
  fopen(path,mode){
   libCall='fopen';const name=cstring(path),m=cstring(mode);libCall=null;
   const kind=m.replace(/b/g,'');
   if(!['r','w','a','r+','w+','a+'].includes(kind))throw new CRuntimeError('fopen was given the mode "'+m+'", which isn’t valid.','Use "r" to read, "w" to write (replacing the file) or "a" to add to the end.','io');
   if(!name){lastError='No such file or directory';return 0;}
   if(kind[0]==='r'&&!files.has(name)){lastError='No such file or directory';return 0;}
   let data=kind[0]==='w'||!files.has(name)?new Uint8Array(0):files.get(name).slice();
   const s={id:nextHandle,name,data,len:data.length,pos:kind[0]==='a'?data.length:0,eof:false,readable:kind[0]==='r'||kind.includes('+'),writable:kind[0]!=='r'||kind.includes('+'),append:kind[0]==='a',openedOn:line()};
   if(kind[0]!=='r'){s.dirty=true;flushFile(s);}
   streams.set(nextHandle,s);nextHandle+=16;
   return s.id;
  },
  fclose(f){const s=stream(f,'fclose');if(s.out||s.id===1)return 0;flushFile(s);streams.delete(f);closedStreams.add(f);return 0;},
  feof(f){return stream(f,'feof').eof?1:0;},
  ferror(f){stream(f,'ferror');return 0;},
  fflush(f){if(f!==0){const s=stream(f,'fflush');if(!s.out&&s.id!==1)flushFile(s);}return 0;},
  fread(p,size,count,f){
   const s=stream(f,'fread','read');size=num(size);count=num(count);
   let n=0;
   libCall='fread';
   for(;n<count;n++){
    if(s.pos+size>streamLen(s)){s.eof=true;break;}
    for(let j=0;j<size;j++)wr(p+n*size+j,s.data[s.pos+j]);
    s.pos+=size;
   }
   libCall=null;
   return n;
  },
  fwrite(p,size,count,f){const s=stream(f,'fwrite','write');size=num(size);count=num(count);libCall='fwrite';const bytes=readRange(p,size*count);libCall=null;streamWrite(s,bytes);return count;},
  fseek(f,offset,whence){const s=stream(f,'fseek');if(s.out)return -1;offset=num(offset);const base=whence===0?0:whence===1?s.pos:streamLen(s);const p=base+offset;if(p<0)return -1;s.pos=p;s.eof=false;return 0;},
  ftell(f){const s=stream(f,'ftell');return s.out?-1:s.pos;},
  rewind(f){const s=stream(f,'rewind');s.pos=0;s.eof=false;},
  remove(path){libCall='remove';const name=cstring(path);libCall=null;if(!files.has(name)){lastError='No such file or directory';return -1;}files.delete(name);changedFiles.add(name);return 0;},
  rename(from,to){libCall='rename';const a=cstring(from),b=cstring(to);libCall=null;if(!files.has(a)){lastError='No such file or directory';return -1;}files.set(b,files.get(a));files.delete(a);changedFiles.add(a);changedFiles.add(b);return 0;},
  perror(msg){let text='';if(msg){libCall='perror';text=cstring(msg);libCall=null;}writeOut(encoder.encode((text?text+': ':'')+lastError+'\n'),3);},

  malloc(n){return allocate(n,'malloc');},
  calloc(count,size){
   const total=typeof count==='bigint'||typeof size==='bigint'?Infinity:count*size;
   const a=allocate(total>MAXS?B(1)<<64n:total,'calloc');
   if(a){mem.fill(0,a,a+total);sh.fill(1,a,a+total);}
   return a;
  },
  realloc(p,n){
   if(p===0)return allocate(n,'realloc');
   const old=blockFor(p,'realloc');
   if(n==0){free(p);return 0;}
   const a=allocate(n,'realloc');
   if(!a)return 0;
   const keep=Math.min(old.size,Number(n));
   mem.copyWithin(a,p,p+keep);sh.copyWithin(a,p,p+keep);
   blocks.get(a).line=old.line;
   free(p);
   return a;
  },
  free(p){free(p);},
  exit(code){throw new ExitSignal(code|0);},
  abort(){throw new CRuntimeError('abort() was called, so the program stopped.',null,'abort');},
  abs(n){return Math.abs(n)|0;},
  labs(n){return N.toi64(typeof n==='bigint'?(n<0n?-n:n):Math.abs(n));},
  llabs(n){return L.labs(n);},
  atoi(s){libCall='atoi';const r=parseInteger(s,10,false,64);libCall=null;return N.i32(r.value);},
  atol(s){libCall='atol';const r=parseInteger(s,10,false,64);libCall=null;return r.value;},
  atoll(s){return L.atol(s);},
  atof(s){libCall='atof';const r=parseDouble(s);libCall=null;return r.value;},
  strtol(s,end,base){libCall='strtol';const r=parseInteger(s,base,false,64);if(end)M.st_ptr(end,r.end);libCall=null;return r.value;},
  strtoll(s,end,base){return L.strtol(s,end,base);},
  strtoul(s,end,base){libCall='strtoul';const r=parseInteger(s,base,true,64);if(end)M.st_ptr(end,r.end);libCall=null;return r.value;},
  strtoull(s,end,base){return L.strtoul(s,end,base);},
  strtod(s,end){libCall='strtod';const r=parseDouble(s);if(end)M.st_ptr(end,r.end);libCall=null;return r.value;},
  strtof(s,end){return fr(L.strtod(s,end));},
  rand(){return random.next();},
  srand(seed){random.seed(seed);},
  qsort(base,count,size,cmp){
   count=num(count);size=num(size);
   if(count<=1)return;
   const compare=M.fcall(cmp,2);
   libCall='qsort';
   checkCopyFrom(base,count*size);checkWritable(base,count*size);
   libCall=null;
   const order=Array.from({length:count},(_,j)=>j);
   order.sort((x,y)=>{const r=compare(base+x*size,base+y*size);return typeof r==='number'?r:Number(r);});
   const saved=mem.slice(base,base+count*size),savedShadow=sh.slice(base,base+count*size);
   for(let j=0;j<count;j++){
    mem.set(saved.subarray(order[j]*size,(order[j]+1)*size),base+j*size);
    sh.set(savedShadow.subarray(order[j]*size,(order[j]+1)*size),base+j*size);
   }
  },
  bsearch(key,base,count,size,cmp){
   count=num(count);size=num(size);
   const compare=M.fcall(cmp,2);
   let lo=0,hi=count-1;
   while(lo<=hi){
    const mid=(lo+hi)>>1;
    const r=compare(key,base+mid*size);
    if(r===0)return base+mid*size;
    if(r<0)hi=mid-1;else lo=mid+1;
   }
   return 0;
  },
  getenv(){return 0;},
  system(){return -1;},

  strlen(s){libCall='strlen';const n=cstrLen(s);libCall=null;return n;},
  strcpy(d,s){libCall='strcpy';const b=cbytes(s);writeCString(d,b);libCall=null;return d;},
  strncpy(d,s,n){
   n=num(n);libCall='strncpy';
   let j=0;for(;j<n;j++){const c=rd(s+j);if(c===0)break;wr(d+j,c);}
   for(;j<n;j++)wr(d+j,0);
   libCall=null;return d;
  },
  strcat(d,s){libCall='strcat';const end=d+cstrLen(d);const b=cbytes(s);writeCString(end,b);libCall=null;return d;},
  strncat(d,s,n){n=num(n);libCall='strncat';const end=d+cstrLen(d);const b=[];for(let j=0;j<n;j++){const c=rd(s+j);if(c===0)break;b.push(c);}writeCString(end,b);libCall=null;return d;},
  strcmp(a,b){libCall='strcmp';for(let j=0;;j++){const x=rd(a+j),y=rd(b+j);if(x!==y||x===0){libCall=null;return x-y;}}},
  strncmp(a,b,n){n=num(n);libCall='strncmp';for(let j=0;j<n;j++){const x=rd(a+j),y=rd(b+j);if(x!==y||x===0){libCall=null;return x-y;}}libCall=null;return 0;},
  strcasecmp(a,b){libCall='strcasecmp';for(let j=0;;j++){const x=lower(rd(a+j)),y=lower(rd(b+j));if(x!==y||x===0){libCall=null;return x-y;}}},
  strncasecmp(a,b,n){n=num(n);libCall='strncasecmp';for(let j=0;j<n;j++){const x=lower(rd(a+j)),y=lower(rd(b+j));if(x!==y||x===0){libCall=null;return x-y;}}libCall=null;return 0;},
  strchr(s,c){c&=255;libCall='strchr';for(let j=0;;j++){const x=rd(s+j);if(x===c){libCall=null;return s+j;}if(x===0){libCall=null;return 0;}}},
  strrchr(s,c){c&=255;libCall='strrchr';let found=0;for(let j=0;;j++){const x=rd(s+j);if(x===c)found=s+j;if(x===0)break;}libCall=null;return found;},
  strstr(h,n){
   libCall='strstr';const hay=cbytes(h),needle=cbytes(n);libCall=null;
   outer:for(let j=0;j+needle.length<=hay.length;j++){for(let q=0;q<needle.length;q++)if(hay[j+q]!==needle[q])continue outer;return h+j;}
   return 0;
  },
  strdup(s){libCall='strdup';const b=cbytes(s);libCall=null;const a=allocate(b.length+1,'strdup');if(!a)return 0;mem.set(b,a);mem[a+b.length]=0;sh.fill(1,a,a+b.length+1);return a;},
  strndup(s,n){n=num(n);libCall='strndup';const b=[];for(let j=0;j<n;j++){const c=rd(s+j);if(c===0)break;b.push(c);}libCall=null;const a=allocate(b.length+1,'strndup');if(!a)return 0;mem.set(b,a);mem[a+b.length]=0;sh.fill(1,a,a+b.length+1);return a;},
  strtok(s,delims){
   libCall='strtok';
   const d=new Set(cbytes(delims));
   let p=s!==0?s:tokenSaved;
   if(p===0){libCall=null;return 0;}
   while(rd(p)!==0&&d.has(rd(p)))p++;
   if(rd(p)===0){tokenSaved=0;libCall=null;return 0;}
   const start=p;
   while(rd(p)!==0&&!d.has(rd(p)))p++;
   if(rd(p)!==0){wr(p,0);tokenSaved=p+1;}else tokenSaved=0;
   libCall=null;
   return start;
  },
  strspn(s,accept){libCall='strspn';const a=new Set(cbytes(accept));let j=0;while(rd(s+j)!==0&&a.has(rd(s+j)))j++;libCall=null;return j;},
  strcspn(s,reject){libCall='strcspn';const r=new Set(cbytes(reject));let j=0;while(rd(s+j)!==0&&!r.has(rd(s+j)))j++;libCall=null;return j;},
  strpbrk(s,accept){libCall='strpbrk';const a=new Set(cbytes(accept));for(let j=0;;j++){const c=rd(s+j);if(c===0){libCall=null;return 0;}if(a.has(c)){libCall=null;return s+j;}}},
  memcpy(d,s,n){n=num(n);libCall='memcpy';M.copy(d,s,n);libCall=null;return d;},
  memmove(d,s,n){n=num(n);libCall='memmove';M.copy(d,s,n);libCall=null;return d;},
  memset(s,c,n){n=num(n);libCall='memset';checkWritable(s,n);mem.fill(c&255,s,s+n);sh.fill(1,s,s+n);libCall=null;return s;},
  memcmp(a,b,n){n=num(n);libCall='memcmp';for(let j=0;j<n;j++){const x=rd(a+j),y=rd(b+j);if(x!==y){libCall=null;return x-y;}}libCall=null;return 0;},
  memchr(s,c,n){n=num(n);c&=255;libCall='memchr';for(let j=0;j<n;j++)if(rd(s+j)===c){libCall=null;return s+j;}libCall=null;return 0;},
  strerror(code){return staticString(code===0?'Success':code===2?'No such file or directory':'Unknown error '+code);},

  time(t){const now=Math.floor(Date.now()/1000);if(t)M.st_i64(t,now);return now;},
  clock(){return Math.round(((typeof performance!=='undefined'?performance:Date).now()-started)*1000);},
  difftime(a,b){return Number(a)-Number(b);},
  __assert_fail(condition,l){setLine(l);const text=cstring(condition);throw new CRuntimeError('Assertion failed: '+text,'assert stops the program when its condition is false. Something earlier didn’t do what this assert expected.','assert');},
  __builtin_isnan(x){return x!==x?1:0;},
  __builtin_isinf(x){return x===Infinity?1:x===-Infinity?-1:0;},
  __builtin_isfinite(x){return isFinite(x)?1:0;},

  sqrt:Math.sqrt,sqrtf:x=>fr(Math.sqrt(x)),cbrt:Math.cbrt,
  pow:(x,y)=>(x===1||y===0)?1:Math.pow(x,y),powf:(x,y)=>fr((x===1||y===0)?1:Math.pow(x,y)),
  fabs:Math.abs,fabsf:x=>fr(Math.abs(x)),floor:Math.floor,floorf:x=>fr(Math.floor(x)),ceil:Math.ceil,ceilf:x=>fr(Math.ceil(x)),
  round:x=>x<0?-Math.round(-x):Math.round(x),roundf:x=>fr(x<0?-Math.round(-x):Math.round(x)),
  lround:x=>N.f2i64(x<0?-Math.round(-x):Math.round(x)),trunc:Math.trunc,
  fmod:(x,y)=>x%y,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,atan2:Math.atan2,
  sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,exp:Math.exp,exp2:x=>Math.pow(2,x),log:Math.log,log10:Math.log10,log2:Math.log2,
  hypot:Math.hypot,fmax:(x,y)=>x!==x?y:y!==y?x:Math.max(x,y),fmin:(x,y)=>x!==x?y:y!==y?x:Math.min(x,y)
 };
 for(const [name,test] of Object.entries(ctypeTest))L[name]=c=>(c>=0&&c<256&&test(c))?CTYPE_BITS[name]:0;
 L.toupper=c=>c>=97&&c<=122?c-32:c;
 L.tolower=c=>c>=65&&c<=90?c+32:c;
 const lower=c=>c>=65&&c<=90?c+32:c;

 /* ---------- the test kit ---------- */
 const results=[];
 let hidden=false;
 const visibleOnly=!!options.visibleOnly;
 const skip=()=>hidden&&visibleOnly;
 function record(label,passed,expected,actual,error){results.push({label,passed,hidden,expected,actual,error});}
 function recoverable(e){
  if(e instanceof CRuntimeError)return !['time','output'].includes(e.kind);
  return isStackOverflow(e);
 }
 function crashText(e){
  const ex=describeError(e);
  return 'Crashed'+(ex.line?(ex.file==='tests'?' in the test code (line '+ex.line+')':' on line '+ex.line):'')+': '+ex.message+(ex.tip?' '+ex.tip:'');
 }
 function afterCrash(){libCall=null;capture=null;}
 const ELEMENT_SIZE={i8:1,u8:1,bool:1,i16:2,u16:2,i32:4,u32:4,f32:4,i64:8,u64:8,f64:8,ptr:8};
 const T={
  hidden(){hidden=true;},
  check(label,l,kind,actualFn,expectedFn){
   if(skip())return;
   let expected;
   const show=v=>{
    switch(kind){
     case 'bool':return v?'true':'false';
     case 'char':return showChar(v);
     case 'double':return showDouble(v);
     case 'str':return v===0?'NULL':quoteC(cstring(v));
     case 'ptr':return v===0?'NULL':'a pointer to address 0x'+Number(v).toString(16);
     default:return String(v);
    }
   };
   try{expected=expectedFn();}catch(e){if(!recoverable(e))throw e;afterCrash();record(label,false,null,null,crashText(e));return;}
   const expectedText=show(expected);
   try{
    const actual=actualFn();
    let same;
    if(kind==='str')same=actual!==0&&expected!==0?cstring(actual)===cstring(expected):actual===expected;
    else if(kind==='double')same=closeEnough(actual,expected);
    else if(kind==='bool')same=!!actual===!!expected;
    else same=actual==expected;
    record(label,same,expectedText,show(actual),null);
   }catch(e){if(!recoverable(e))throw e;afterCrash();record(label,false,expectedText,null,crashText(e));}
  },
  truth(label,l,fn,wanted){
   if(skip())return;
   try{const v=!!fn();record(label,v===wanted,wanted?'true':'false',v?'true':'false',null);}
   catch(e){if(!recoverable(e))throw e;afterCrash();record(label,false,wanted?'true':'false',null,crashText(e));}
  },
  array(label,l,elem,ptrFn,countFn,values,isDouble){
   if(skip())return;
   const expectedText='{'+values.join(', ')+'}';
   try{
    const p=ptrFn(),n=countFn();
    if(p===0){record(label,false,expectedText,'NULL',null);return;}
    const size=ELEMENT_SIZE[elem]||4,actual=[];
    for(let j=0;j<Math.min(n,200);j++)actual.push(M['ld_'+elem](p+j*size));
    let same=n===values.length;
    if(same)for(let j=0;j<n;j++){
     if(isDouble||elem==='f32'||elem==='f64'){if(!closeEnough(Number(actual[j]),Number(values[j])))same=false;}
     else if(B(actual[j])!==B(values[j]))same=false;
    }
    const shown=actual.map(v=>isDouble||elem==='f32'||elem==='f64'?showDouble(v):String(v));
    record(label,same,expectedText,'{'+shown.join(', ')+(n>200?', …':'')+'}',null);
   }catch(e){if(!recoverable(e))throw e;afterCrash();record(label,false,expectedText,null,crashText(e));}
  },
  prints(label,l,fn,expected){
   if(skip())return;
   const sink=new Sink();const outer=capture;capture=sink;
   try{fn();}
   catch(e){capture=outer;if(!recoverable(e))throw e;afterCrash();record(label,false,quoteOutput(expected),quoteOutput(sink.text()),crashText(e));return;}
   capture=outer;
   const text=sink.text();
   record(label,tidy(text)===tidy(expected),quoteOutput(expected),quoteOutput(text),null);
  },
  noLeaks(label){
   if(skip())return;
   const live=[...blocks.values()];
   if(!live.length){record(label,true,'all memory freed','all memory freed',null);return;}
   record(label,false,'all memory freed',leakText(live),null);
  }
 };
 function leakText(live){
  const bytes=live.reduce((s,b)=>s+b.size,0);
  const lines=[...new Set(live.map(b=>b.line))].sort((x,y)=>Math.abs(x)-Math.abs(y));
  return live.length+' block'+(live.length===1?'':'s')+' ('+bytes+' byte'+(bytes===1?'':'s')+') never freed, allocated on '+lines.slice(0,6).map(lineText).join(', ')+(lines.length>6?', …':'');
 }

 /* ---------- describing errors ---------- */
 function describeError(e){
  if(e instanceof ExitSignal)return {message:'exit('+e.code+') was called.',kind:'exit'};
  let message,tip=null,kind='error';
  if(e instanceof CRuntimeError){message=e.message;tip=e.tip;kind=e.kind;}
  else if(isStackOverflow(e)){message=stackOverflow().message;tip=STACK_TIP;kind='stack';}
  else{message='Internal C Lab error: '+(e&&e.message||e);kind='internal';}
  const l=line();
  const functions=[];
  const stack=String(e&&e.stack||'');
  for(const m of stack.matchAll(/\bF_(\w+)/g)){
   const name=m[1]==='__lab_tests'?'the tests':m[1];
   const last=functions[functions.length-1];
   if(last&&last.name===name)last.count++;else functions.push({name,count:1});
  }
  return {message,tip,kind,line:Math.abs(l)||null,file:l<0?'tests':'main',functions:functions.slice(0,12).map(f=>f.count>1?f.name+' (×'+f.count+(f.count>=8?'+':'')+')':f.name)};
 }

 const rt={
  lib:L,constants:compiled.constants,frames:compiled.frames,budget:20000,helpers:{...M,$T:T},
  nolib:name=>()=>{throw new CRuntimeError(name+' can’t be called through a function pointer in C Lab.');}
 };
 return {
  rt,
  attach(p){prog=p;ftab=p.ftab;},
  argv(){
   const name=staticString('main');
   const a=allocate(16,'malloc');staticBlocks.add(a);blocks.delete(a);
   sh.fill(1,a,a+16);
   M.st_ptr(a,name);M.st_ptr(a+8,0);
   return a;
  },
  describeError,
  finish(){
   for(const s of streams.values())if(!s.out&&s.id!==1)flushFile(s);
   const openFiles=[...streams.values()].filter(s=>!s.out&&s.id!==1);
   for(const s of openFiles)warnings.push('The file '+s.name+' (opened on '+lineText(s.openedOn)+') was never closed with fclose.');
   const changed={};
   for(const name of changedFiles)changed[name]=files.has(name)?decodeUtf8(files.get(name)):null;
   return {files:changed};
  },
  leaks(){const live=[...blocks.values()];return live.length?{blocks:live.length,bytes:live.reduce((s,b)=>s+b.size,0),lines:[...new Set(live.map(b=>b.line))],text:leakText(live)}:null;},
  get output(){return display.text();},
  get stdout(){return stdoutOnly.text();},
  results,warnings,
  dispose(){spareMemory=memory;}
 };
}

/* ===================================================================
 * Running programs
 * =================================================================== */
function factoryFor(program){
 if(!program.factory)program.factory=new Function('$rt',program.code);
 return program.factory;
}
function start(program,options){
 const machine=createMachine(program,options);
 const prog=factoryFor(program)(machine.rt);
 machine.attach(prog);
 return {machine,prog};
}
/* Runs main once. */
function runMain(program,options){
 const {machine,prog}=start(program,options);
 let exception=null,exitCode=0,leaks=null,files={};
 try{
  if(!prog.main)throw new CRuntimeError('There’s no main function to run.');
  const argv=machine.argv();
  const r=prog.main(1,argv);
  exitCode=typeof r==='number'?r|0:0;
  leaks=machine.leaks();
 }catch(e){
  if(e instanceof ExitSignal){exitCode=e.code;leaks=machine.leaks();}
  else exception=machine.describeError(e);
 }
 try{files=machine.finish().files;}catch(e){}
 const result={output:machine.output,stdout:machine.stdout,exception,exitCode,leaks,files,warnings:machine.warnings};
 machine.dispose();
 return result;
}
CLab.run=function(program,options){
 options=options||{};
 const timeLimitMs=options.timeLimitMs||5000;
 const deadline=Date.now()+timeLimitMs;
 if(typeof Error.stackTraceLimit==='number'&&Error.stackTraceLimit<40)Error.stackTraceLimit=40;
 if(options.mode==='tests'){
  const {machine,prog}=start(program,{...options,deadline,timeLimitMs});
  let exception=null;
  try{
   if(!prog.tests)throw new CRuntimeError('The tests are missing.');
   prog.tests();
  }catch(e){
   exception=machine.describeError(e);
   if(e instanceof ExitSignal)exception={message:'Your code called exit('+e.code+') while the tests were running, so they stopped.',tip:'Functions should return a value to show something went wrong, rather than ending the whole program.',kind:'exit'};
  }
  const result={output:machine.stdout,exception,tests:machine.results,warnings:machine.warnings};
  machine.dispose();
  return result;
 }
 if(options.mode==='programTests'){
  const tests=[];
  for(const test of options.tests||[]){
   const [label,stdin,expected,hidden,extra]=test;
   if(hidden&&options.visibleOnly)continue;
   const opts=extra||{};
   const remaining=deadline-Date.now();
   if(remaining<=0){tests.push({label,passed:false,hidden:!!hidden,expected:quoteOutput(expected),actual:null,error:'Not run: the time limit was reached.'});continue;}
   const r=runMain(program,{stdin,files:opts.files,deadline,timeLimitMs});
   let passed=!r.exception&&tidy(r.stdout)===tidy(expected);
   let error=null;
   if(r.exception)error='Crashed'+(r.exception.line?' on line '+r.exception.line:'')+': '+r.exception.message+(r.exception.tip?' '+r.exception.tip:'');
   if(passed&&opts.noLeaks&&r.leaks){passed=false;error='Memory leak: '+r.leaks.text+'.';}
   if(passed&&opts.exitCode!==undefined&&r.exitCode!==opts.exitCode){passed=false;error='main returned '+r.exitCode+', but it should return '+opts.exitCode+'.';}
   if(passed&&opts.expectFiles){
    for(const [name,text] of Object.entries(opts.expectFiles||{})){
     if(tidy(r.files[name])!==tidy(text)){passed=false;error='The file '+name+' should contain '+quoteOutput(text)+' but contains '+(r.files[name]==null?'nothing (it wasn’t written)':quoteOutput(r.files[name]))+'.';break;}
    }
   }
   tests.push({label,passed,hidden:!!hidden,expected:quoteOutput(expected),actual:quoteOutput(r.stdout),error,input:stdin});
  }
  return {output:'',exception:null,tests};
 }
 return runMain(program,{...options,deadline,timeLimitMs});
};

/* ===================================================================
 * Compiling
 * =================================================================== */
CLab.compile=function(source,options){
 options=options||{};
 const mode=options.mode||'program';
 const diagnostics=[];
 let errors=0;
 const STOP={};
 const place=at=>{
  if(!at)return {file:'main',line:0,column:0};
  const file=at.file==='tests'?'tests':'main';
  if(at.file&&at.file.startsWith('<'))return {file:'main',line:0,column:0};
  return {file,line:at.line||0,column:at.col||0};
 };
 const compiler={
  headers:new Set(),
  warn(message,at,tip){diagnostics.push({severity:'warning',...place(at),message,tip:tip||null});},
  error(message,at,tip){diagnostics.push({severity:'error',...place(at),message,tip:tip||null});errors++;if(errors>=25)throw STOP;}
 };
 let program=null;
 try{
  const files=[{name:'main',source:String(source||'')}];
  if(mode==='tests'){
   files.push({name:'prelude',source:'#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n'});
   files.push({name:'tests',source:String(options.tests||'')});
  }
  const tokens=internal.preprocess(compiler,files);
  const parser=new internal.Parser(compiler,tokens);
  const unit=parser.parseUnit();
  if(!errors){
   const names=new Set(unit.functions.map(f=>f.name));
   if(mode!=='tests'&&!names.has('main'))compiler.error('Your program needs a main function, where it starts running.',{line:1,col:1,file:'main'},'Add: int main(void) { … return 0; }');
   else if(mode==='tests'&&!names.has('__lab_tests'))compiler.error('The tests are missing.',{line:1,col:1,file:'tests'});
  }
  if(!errors)program=new internal.CodeGen(unit,{warn:compiler.warn}).generate();
 }catch(e){
  if(e===STOP){}
  else if(e instanceof internal.CError)compiler.error(e.message,e.at,e.tip);
  else diagnostics.push({severity:'error',file:'main',line:0,column:0,message:'Internal compiler error: '+(e&&e.message||e)+'. Please report this, with your code.',tip:null,internal:true,stack:e&&e.stack});
 }
 const seen=new Set();
 const unique=diagnostics.filter(d=>{const key=d.severity+d.file+d.line+d.column+d.message;if(seen.has(key))return false;seen.add(key);return true;});
 unique.sort((a,b)=>(a.file===b.file?0:a.file==='main'?-1:1)||a.line-b.line||a.column-b.column);
 const success=!unique.some(d=>d.severity==='error');
 if(program&&success)program.lineCount=String(source||'').split('\n').length;
 return {success,diagnostics:unique,program:success?program:null};
};
internal.CRuntimeError=CRuntimeError;
internal.formatFloat=formatFloat;
})(typeof globalThis!=='undefined'?globalThis:self);
