/*
 * Maths Lab engine (window.MX): seeded random numbers, exact fractions, LaTeX formatting helpers,
 * a small maths-expression parser (for typed answers and their live preview) and answer checking.
 * Question generators in chapters/*.js build on these helpers; app.js uses the parser and checker.
 */
(function(){
'use strict';

/* ---------------- Random numbers (seeded, so worked examples stay the same) ---------------- */
function rng(seed){
 let state=(seed>>>0)||1;
 const next=()=>{state=(state+0x6D2B79F5)|0;let t=Math.imul(state^(state>>>15),1|state);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 const r={
  next,
  int:(low,high)=>low+Math.floor(next()*(high-low+1)),
  nz:(low,high)=>{let v;do v=r.int(low,high);while(v===0);return v;},
  pick:list=>list[Math.floor(next()*list.length)],
  sign:()=>next()<.5?-1:1,
  chance:p=>next()<p,
  real:(low,high,dp=1)=>round(low+next()*(high-low),dp),
  shuffle:list=>{list=[...list];for(let i=list.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;},
  distinct:(count,low,high,exclude=[])=>{const out=[];let guard=0;while(out.length<count&&guard++<500){const v=r.int(low,high);if(!out.includes(v)&&!exclude.includes(v))out.push(v);}return out;}
 };
 return r;
}
const round=(x,dp=0)=>{const f=10**dp;return Math.round((x+Number.EPSILON*Math.sign(x))*f)/f;};

/* ---------------- Integers and exact fractions ---------------- */
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;};
const lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);
const factorial=n=>{let p=1;for(let i=2;i<=n;i++)p*=i;return p;};
const nCr=(n,r)=>{if(r<0||r>n)return 0;r=Math.min(r,n-r);let p=1;for(let i=1;i<=r;i++)p=p*(n-r+i)/i;return Math.round(p);};

class Frac{
 constructor(n,d=1){
  if(!Number.isInteger(n)||!Number.isInteger(d)){const k=1e6;n=Math.round(n*k*d);d=Math.round(k*d*d);} // decimals become fractions
  if(d===0)throw new Error('Division by zero in fraction');
  if(d<0){n=-n;d=-d;}
  const g=gcd(n,d);this.n=n/g;this.d=d/g;
 }
 static of(x){return x instanceof Frac?x:new Frac(x,1);}
 add(o){o=Frac.of(o);return new Frac(this.n*o.d+o.n*this.d,this.d*o.d);}
 sub(o){o=Frac.of(o);return new Frac(this.n*o.d-o.n*this.d,this.d*o.d);}
 mul(o){o=Frac.of(o);return new Frac(this.n*o.n,this.d*o.d);}
 div(o){o=Frac.of(o);return new Frac(this.n*o.d,this.d*o.n);}
 neg(){return new Frac(-this.n,this.d);}
 abs(){return new Frac(Math.abs(this.n),this.d);}
 pow(k){let r=new Frac(1);const b=k<0?new Frac(this.d,this.n):this;for(let i=0;i<Math.abs(k);i++)r=r.mul(b);return r;}
 eq(o){o=Frac.of(o);return this.n===o.n&&this.d===o.d;}
 get isInt(){return this.d===1;}
 get value(){return this.n/this.d;}
 get sign(){return Math.sign(this.n);}
 tex(){return this.d===1?String(this.n):(this.n<0?'-':'')+'\\frac{'+Math.abs(this.n)+'}{'+this.d+'}';}
 str(){return this.d===1?String(this.n):this.n+'/'+this.d;}
}
const F=(n,d=1)=>n instanceof Frac?n:new Frac(n,d);

/* ---------------- Number formatting ---------------- */
// Plain decimal string with at most `dp` decimal places, trailing zeros removed.
function num(x,dp=4){
 if(x instanceof Frac)return x.tex();
 if(!isFinite(x))return String(x);
 let s=round(x,dp).toFixed(dp);
 if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');
 if(s==='-0')s='0';
 return s;
}
// Significant figures, never in exponent form.
function sf(x,n=3){
 if(x===0)return '0';
 // Round first, then size the decimal places from the rounded value, so 9.9999 → 10.0 (not 10.00).
 const v=Number((x*(1+1e-13)).toPrecision(n));
 if(v===0)return '0';
 const mag=Math.floor(Math.log10(Math.abs(v))+1e-12);
 const dp=Math.max(0,n-1-mag);
 if(dp===0)return String(v);
 return v.toFixed(dp);
}
const fixed=(x,dp)=>round(x,dp).toFixed(dp);
// Coefficient of a term: '' for 1, '-' for -1.
function coef(c,hasVar=true){
 c=c instanceof Frac?c:(Number.isInteger(c)?c:F(c));
 const val=c instanceof Frac?c.value:c;
 if(hasVar&&val===1)return '';
 if(hasVar&&val===-1)return '-';
 if(c instanceof Frac)return c.isInt?String(c.n):c.tex();
 return String(c);
}
// Joins [coefficient, variablePart] pairs into a tidy LaTeX expression: [[3,'x^2'],[-1,'x'],[4,'']] → 3x^2 - x + 4
function terms(list,zero='0'){
 let out='';
 for(const [c,v] of list){
  const val=c instanceof Frac?c.value:c;
  if(!val&&val!==undefined)continue;
  if(typeof c==='string'){out+=(out?(c.startsWith('-')?' - '+c.slice(1):' + '+c):c)+v;continue;}
  const neg=val<0,mag=c instanceof Frac?c.abs():Math.abs(c);
  const body=coef(mag,v!=='')+v;
  out+=out?(neg?' - ':' + ')+body:(neg?'-':'')+body;
 }
 return out||zero;
}
// Polynomial from coefficients, highest power first: poly([1,-3,2]) → x^{2} - 3x + 2
function poly(cs,v='x'){
 const n=cs.length-1;
 return terms(cs.map((c,i)=>{const p=n-i;return [c,p===0?'':p===1?v:v+'^{'+p+'}'];}));
}
// Signed constant/term for building expressions by hand: sg(3) → '+ 3', sg(-3) → '- 3', sg(-1,'x') → '- x'
function sg(c,v=''){
 const val=c instanceof Frac?c.value:c;
 const mag=c instanceof Frac?c.abs():Math.abs(c);
 return (val<0?'- ':'+ ')+coef(mag,v!=='')+v;
}
// '(x - 3)' style bracket for x + c.
const lin=(c,v='x')=>c===0?v:v+' '+sg(c);
// Simplified surd: k√n → {k, n}
function surd(n){let k=1;for(let f=2;f*f<=n;f++)while(n%(f*f)===0){n/=f*f;k*=f;}return {k,n};}
function surdTex(k,n){if(n===1)return String(k);const s='\\sqrt{'+n+'}';return k===1?s:k===-1?'-'+s:k+s;}
// Degrees helper and pretty angle
const deg=r=>r*180/Math.PI,rad=d=>d*Math.PI/180;
// Exact value tables for special angles (degrees) as LaTeX
const EXACT={
 sin:{0:'0',30:'\\frac{1}{2}',45:'\\frac{\\sqrt{2}}{2}',60:'\\frac{\\sqrt{3}}{2}',90:'1'},
 cos:{0:'1',30:'\\frac{\\sqrt{3}}{2}',45:'\\frac{\\sqrt{2}}{2}',60:'\\frac{1}{2}',90:'0'},
 tan:{0:'0',30:'\\frac{\\sqrt{3}}{3}',45:'1',60:'\\sqrt{3}'}
};

/* ---------------- Expression parser (typed answers) ---------------- */
const FUNCS={
 sin:Math.sin,cos:Math.cos,tan:Math.tan,sec:x=>1/Math.cos(x),cosec:x=>1/Math.sin(x),csc:x=>1/Math.sin(x),cot:x=>1/Math.tan(x),
 ln:Math.log,log:Math.log10,exp:Math.exp,sqrt:Math.sqrt,abs:Math.abs,arcsin:Math.asin,arccos:Math.acos,arctan:Math.atan
};
const NAMES=['arcsin','arccos','arctan','cosec','theta','sqrt','sin','cos','tan','sec','csc','cot','exp','abs','log','ln','pi','e'];
const GREEK={theta:'\\theta',alpha:'\\alpha',lambda:'\\lambda',mu:'\\mu',sigma:'\\sigma'};

function normalise(text){
 return String(text)
  .replace(/[−–—]/g,'-').replace(/[×·∙]/g,'*').replace(/÷/g,'/').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/θ/g,'theta')
  .replace(/²/g,'^2').replace(/³/g,'^3').replace(/½/g,'(1/2)').replace(/¼/g,'(1/4)').replace(/¾/g,'(3/4)').replace(/\*\*/g,'^')
  .replace(/\bcosec\b/gi,'cosec').trim();
}
function tokenize(text,vars){
 const s=normalise(text),out=[];let i=0;
 while(i<s.length){
  const ch=s[i];
  if(/\s/.test(ch)){i++;continue;}
  if(/[0-9.]/.test(ch)){
   const m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);if(!m)throw new Error('I couldn’t read the number near “'+s.slice(i,i+4)+'”.');
   out.push({k:'num',v:parseFloat(m[1]),raw:m[1]});i+=m[1].length;continue;
  }
  if(/[a-zA-Z]/.test(ch)){
   let run=s.slice(i).match(/^[a-zA-Z]+/)[0];i+=run.length;
   while(run){
    const lower=run.toLowerCase();
    const name=NAMES.find(n=>lower.startsWith(n)&&!(n==='e'&&vars.includes('e')));
    // Multi-letter variable names allowed by the question (e.g. theta) take priority.
    const longVar=vars.find(v=>v.length>1&&lower.startsWith(v.toLowerCase()));
    if(longVar&&(!name||longVar.length>=name.length)){out.push({k:'var',v:longVar});run=run.slice(longVar.length);continue;}
    if(name){
     if(name==='pi'||name==='e')out.push({k:'const',v:name});
     else if(name==='theta')out.push({k:'var',v:'theta'});
     else out.push({k:'fn',v:name});
     run=run.slice(name.length);continue;
    }
    const letter=run[0];
    if(vars.includes(letter))out.push({k:'var',v:letter});
    else if(vars.includes(letter.toLowerCase()))out.push({k:'var',v:letter.toLowerCase()});
    else throw new Error('“'+letter+'” isn’t used in this answer.');
    run=run.slice(1);
   }
   continue;
  }
  if('+-*/^'.includes(ch)){out.push({k:'op',v:ch});i++;continue;}
  if('([{'.includes(ch)){out.push({k:'(',v:'('});i++;continue;}
  if(')]}'.includes(ch)){out.push({k:')',v:')'});i++;continue;}
  if(ch==='|'){out.push({k:'|'});i++;continue;}
  if(ch==='!'){out.push({k:'!'});i++;continue;}
  if(ch==='_'){out.push({k:'_'});i++;continue;}
  throw new Error('I can’t read “'+ch+'” here.');
 }
 return out;
}
function parse(text,vars=['x']){
 const toks=tokenize(text,vars);let p=0,absDepth=0;
 const peek=()=>toks[p],take=()=>toks[p++];
 const startsPrimary=t=>t&&(t.k==='num'||t.k==='var'||t.k==='const'||t.k==='fn'||t.k==='('||(t.k==='|'&&absDepth===0));
 function expr(){
  let left=term();
  while(peek()&&peek().k==='op'&&(peek().v==='+'||peek().v==='-')){const op=take().v;left={t:op,a:left,b:term()};}
  return left;
 }
 function term(){
  let left=unary();
  for(;;){
   const t=peek();
   if(t&&t.k==='op'&&(t.v==='*'||t.v==='/')){take();left={t:t.v,a:left,b:unary()};continue;}
   if(startsPrimary(t)){left={t:'*',a:left,b:power(),imp:true};continue;}
   return left;
  }
 }
 function unary(){
  const t=peek();
  if(t&&t.k==='op'&&t.v==='-'){take();return {t:'neg',a:unary()};}
  if(t&&t.k==='op'&&t.v==='+'){take();return unary();}
  return power();
 }
 function power(){
  let base=postfix();
  if(peek()&&peek().k==='op'&&peek().v==='^'){
   take();
   // e^3x is read as e^(3x), the way it is usually meant.
   if(base.t==='c'&&base.v==='e'&&peek()&&peek().k==='num'&&toks[p+1]&&toks[p+1].k==='var'){
    let ex=postfix();while(peek()&&peek().k==='var')ex={t:'*',a:ex,b:postfix(),imp:true};
    return {t:'^',a:base,b:ex};
   }
   return {t:'^',a:base,b:unary()};
  }
  return base;
 }
 // Argument of a function written without brackets: sin 2x, ln x^2 (stops at + - * / and at another function).
 function implicitArg(){
  let left=power();
  while(startsPrimary(peek())&&peek().k!=='fn'&&peek().k!=='|')left={t:'*',a:left,b:power(),imp:true};
  return left;
 }
 function postfix(){let n=primary();while(peek()&&peek().k==='!'){take();n={t:'!',a:n};}return n;}
 function primary(){
  const t=take();
  if(!t)throw new Error('The answer stops too early.');
  if(t.k==='num')return {t:'n',v:t.v,raw:t.raw};
  if(t.k==='var')return {t:'v',v:t.v};
  if(t.k==='const')return {t:'c',v:t.v};
  if(t.k==='('){const e=expr();if(!peek()||peek().k!==')')throw new Error('A bracket isn’t closed.');take();return {t:'()',a:e};}
  if(t.k==='|'){absDepth++;const e=expr();absDepth--;if(!peek()||peek().k!=='|')throw new Error('A | isn’t closed.');take();return {t:'abs',a:e};}
  if(t.k==='fn'){
   let fpow=null,base=null;
   if(t.v==='log'&&peek()&&peek().k==='_'){take();const b=take();if(!b||b.k!=='num')throw new Error('Write log bases like log_2(8).');base=b.v;}
   if(peek()&&peek().k==='op'&&peek().v==='^'){take();fpow=unary();}
   let arg;
   if(peek()&&peek().k==='('){take();arg=expr();if(!peek()||peek().k!==')')throw new Error('A bracket isn’t closed.');take();arg={t:'()',a:arg};}
   else{if(!startsPrimary(peek()))throw new Error(t.v+' needs something after it.');arg=implicitArg();}
   let node={t:'f',v:t.v,a:arg,base};
   if(fpow)node={t:'^',a:node,b:fpow,fnPow:true};
   return node;
  }
  if(t.k===')')throw new Error('There’s a ) without a matching (.');
  throw new Error('Something is missing before “'+(t.v||t.k)+'”.');
 }
 if(!toks.length)throw new Error('Type an answer first.');
 const tree=expr();
 if(p<toks.length)throw new Error('I couldn’t read the part starting “'+(toks[p].v??toks[p].k)+'”.');
 return tree;
}
function evaluate(node,env={}){
 switch(node.t){
  case 'n':return node.v;
  case 'v':if(!(node.v in env))return NaN;return env[node.v];
  case 'c':return node.v==='pi'?Math.PI:Math.E;
  case '()':return evaluate(node.a,env);
  case 'abs':return Math.abs(evaluate(node.a,env));
  case 'neg':return -evaluate(node.a,env);
  case '+':return evaluate(node.a,env)+evaluate(node.b,env);
  case '-':return evaluate(node.a,env)-evaluate(node.b,env);
  case '*':return evaluate(node.a,env)*evaluate(node.b,env);
  case '/':return evaluate(node.a,env)/evaluate(node.b,env);
  case '^':{const b=evaluate(node.a,env),e=evaluate(node.b,env);
   // Real odd roots of negatives, e.g. (-8)^(1/3)
   if(b<0&&!Number.isInteger(e)){const inv=1/e;if(Math.abs(inv-Math.round(inv))<1e-9&&Math.round(inv)%2)return -Math.pow(-b,e);}
   return Math.pow(b,e);}
  case '!':{const v=evaluate(node.a,env);return Number.isInteger(v)&&v>=0&&v<=170?factorial(v):NaN;}
  case 'f':{const a=evaluate(node.a,env);if(node.v==='log'&&node.base)return Math.log(a)/Math.log(node.base);return FUNCS[node.v](a);}
 }
 return NaN;
}
const PREC={'+':1,'-':1,'*':2,'/':2,neg:2,'^':4};
function toTex(node){
 const wrap=(n,minPrec)=>{const s=toTex(n);const pr=PREC[n.t]??9;return pr<minPrec?'\\left('+s+'\\right)':s;};
 switch(node.t){
  case 'n':return node.raw??String(node.v);
  case 'v':return GREEK[node.v]||node.v;
  case 'c':return node.v==='pi'?'\\pi':'\\mathrm{e}';
  case '()':return '\\left('+toTex(node.a)+'\\right)';
  case 'abs':return '\\left|'+toTex(node.a)+'\\right|';
  case 'neg':return '-'+wrap(node.a,2);
  case '+':return toTex(node.a)+' + '+toTex(node.b);
  case '-':return toTex(node.a)+' - '+wrap(node.b,2);
  case '*':{
   const a=wrap(node.a,2),b=wrap(node.b,2);
   const bStartsDigit=/^[0-9.]/.test(b)||/^-/.test(b);
   return node.imp&&!bStartsDigit?a+(/[a-zA-Z}]$/.test(a)&&/^[a-zA-Z]/.test(b)?' ':'')+b:a+' \\times '+b;}
  case '/':return '\\frac{'+toTex(strip(node.a))+'}{'+toTex(strip(node.b))+'}';
  case '^':{
   if(node.fnPow){const f=node.a;return fnName(f)+'^{'+toTex(strip(node.b))+'}'+fnArg(f);}
   const base=node.a.t==='n'||node.a.t==='v'||node.a.t==='c'||node.a.t==='()'||node.a.t==='abs'?toTex(node.a):'\\left('+toTex(node.a)+'\\right)';
   return base+'^{'+toTex(strip(node.b))+'}';}
  case '!':return wrap(node.a,9)+'!';
  case 'f':
   if(node.v==='sqrt')return '\\sqrt{'+toTex(strip(node.a))+'}';
   if(node.v==='abs')return '\\left|'+toTex(strip(node.a))+'\\right|';
   if(node.v==='exp')return '\\mathrm{e}^{'+toTex(strip(node.a))+'}';
   return fnName(node)+fnArg(node);
 }
 return '?';
}
const strip=n=>n.t==='()'?n.a:n;
function fnName(f){
 const map={sin:'\\sin',cos:'\\cos',tan:'\\tan',sec:'\\sec',cosec:'\\operatorname{cosec}',csc:'\\operatorname{cosec}',cot:'\\cot',ln:'\\ln',log:'\\log',arcsin:'\\arcsin',arccos:'\\arccos',arctan:'\\arctan'};
 return (map[f.v]||'\\operatorname{'+f.v+'}')+(f.base?'_{'+f.base+'}':'');
}
function fnArg(f){const inner=strip(f.a);const simple=inner.t==='v'||inner.t==='n'||inner.t==='c'||(inner.t==='*'&&inner.imp&&!/[+-]/.test(toTex(inner)));return simple?' '+toTex(inner):'\\left('+toTex(inner)+'\\right)';}

/* ---------------- Inequalities ---------------- */
// Turns "x < -2 or x >= 3", "-1 < x <= 4" into a predicate on x.
function parseInequality(text,v='x'){
 let s=normalise(text).replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/=</g,'<=').replace(/=>/g,'>=');
 // |x| < c  →  -c < x < c ;  |x| > c  →  x < -c or x > c
 const abs=s.match(new RegExp('^\\|\\s*'+v+'\\s*\\|\\s*(<=|>=|<|>)\\s*(.+)$'));
 if(abs){const [,op,c]=abs;s=op[0]==='<'?'-('+c+') '+op+' '+v+' '+op+' '+c:v+' '+(op==='>'?'<':'<=')+' -('+c+') or '+v+' '+op+' '+c;}
 const pieces=s.split(/\bor\b|∪|;|,|\bOR\b/).map(x=>x.trim()).filter(Boolean);
 if(!pieces.length)throw new Error('Type an inequality, e.g. x < 3 or x > 5.');
 const preds=pieces.map(piece=>{
  const pp=piece.split(/\band\b/).map(x=>x.trim()).filter(Boolean);
  const conds=pp.flatMap(part=>{
   const bits=part.split(/(<=|>=|<|>)/).map(x=>x.trim());
   if(bits.length<3||bits.length%2===0)throw new Error('Write each part like x < 3 or -1 < x ≤ 4.');
   const out=[];
   for(let i=0;i+2<bits.length;i+=2){
    const L=bits[i],op=bits[i+1],R=bits[i+2];
    const Lv=L===v,Rv=R===v;
    if(Lv===Rv)throw new Error('Each comparison needs '+v+' on one side.');
    const value=evaluate(parse(Lv?R:L,[]),{});
    if(!isFinite(value))throw new Error('I couldn’t read a number in “'+part+'”.');
    const effOp=Lv?op:{'<':'>','>':'<','<=':'>=','>=':'<='}[op];
    out.push({op:effOp,value});
   }
   return out;
  });
  return {conds};
 });
 const fn=x=>preds.some(p=>p.conds.every(c=>c.op==='<'?x<c.value:c.op==='>'?x>c.value:c.op==='<='?x<=c.value+1e-9:x>=c.value-1e-9));
 fn.criticals=preds.flatMap(p=>p.conds.map(c=>c.value));
 return fn;
}
// Expected inequality built from pieces: [[lo, hi, loIncl, hiIncl]] with ±Infinity for open ends.
function intervalPredicate(intervals){
 const fn=x=>intervals.some(([lo,hi,li,hi2])=>(li?x>=lo-1e-9:x>lo)&&(hi2?x<=hi+1e-9:x<hi));
 fn.criticals=intervals.flatMap(([lo,hi])=>[lo,hi]).filter(isFinite);
 return fn;
}
function intervalTex(intervals,v='x'){
 return intervals.map(([lo,hi,li,hi2])=>{
  const L=isFinite(lo)?num(lo,4)+(li?' \\le ':' < '):'',R=isFinite(hi)?(hi2?' \\le ':' < ')+num(hi,4):'';
  if(!isFinite(lo))return v+R;
  if(!isFinite(hi))return v+(li?' \\ge ':' > ')+num(lo,4);
  return L+v+R;
 }).join('\\ \\text{ or }\\ ');
}

/* ---------------- Answer checking ---------------- */
// Accept a value given to 3 s.f. or better (or to the requested d.p.).
function closeEnough(given,want,spec={}){
 if(!isFinite(given)||!isFinite(want))return false;
 if(spec.tol!=null)return Math.abs(given-want)<=spec.tol+1e-12;
 if(spec.dp!=null)return Math.abs(given-want)<=0.5*10**(-spec.dp)+1e-9;
 if(want===0)return Math.abs(given)<5e-4;
 const mag=Math.floor(Math.log10(Math.abs(want)));
 const sfAllowed=spec.sf??3;
 return Math.abs(given-want)<=0.5*10**(mag-sfAllowed+1)*1.0001+1e-12;
}
function stripLabels(text){return String(text).replace(/^\s*[a-zA-Zθ]+\s*=\s*/,'');}
function splitTop(text){
 const out=[];let depth=0,cur='';
 for(const ch of String(text)){
  if('([{'.includes(ch))depth++;
  if(')]}'.includes(ch))depth--;
  if(depth===0&&(ch===','||ch===';')){out.push(cur);cur='';continue;}
  cur+=ch;
 }
 out.push(cur);
 return out.flatMap(x=>depth===0?x.split(/\band\b|\bor\b/):[x]).map(x=>x.trim()).filter(Boolean);
}
function readNumber(text){
 const tree=parse(stripLabels(text),[]);
 const v=evaluate(tree,{});
 if(!isFinite(v))throw new Error('That doesn’t work out to a number.');
 return v;
}
function matchList(given,want,spec){
 const left=[...want];
 for(const g of given){const i=left.findIndex(w=>closeEnough(g,w,spec));if(i<0)return false;left.splice(i,1);}
 return left.length===0;
}
function samplePoints(spec,count=7){
 const [lo,hi]=spec.domain||[0.35,2.65];const pts=[];
 for(let i=0;i<count;i++)pts.push(lo+(hi-lo)*(i+0.37)/count+0.013*i);
 return pts;
}
function exprEqual(givenTree,wantTree,spec){
 const vars=spec.vars||['x'];const xs=samplePoints(spec);let compared=0;
 for(let i=0;i<xs.length;i++){
  const env={};vars.forEach((v,j)=>{env[v]=j===0?xs[i]:xs[(i+2*j+1)%xs.length]*0.7+0.21*j;});
  const w=evaluate(wantTree,env),g=evaluate(givenTree,env);
  if(!isFinite(w))continue;
  if(!isFinite(g))return false;
  compared++;
  if(Math.abs(g-w)>1e-6*Math.max(1,Math.abs(w)))return false;
 }
 return compared>=3;
}
// Counts the non-constant factors of a product, e.g. x(x - 3)(x + 3) → 3. sum = true if the top level is a sum.
function hasVar(n){return n.t==='v'||['()','abs','neg','f','!'].includes(n.t)&&hasVar(n.a)||['+','-','*','/','^'].includes(n.t)&&(hasVar(n.a)||hasVar(n.b));}
function countFactors(n){
 if(n.t==='()'||n.t==='neg')return countFactors(n.a);
 if(n.t==='+'||n.t==='-')return {sum:true,count:hasVar(n)?1:0};
 if(n.t==='*'){const a=countFactors(n.a),b=countFactors(n.b);return {sum:false,count:a.count+b.count};}
 if(n.t==='/')return {sum:false,count:countFactors(n.a).count};
 if(n.t==='^'&&n.b.t==='n'&&Number.isInteger(n.b.v)&&n.b.v>0){const base=n.a.t==='()'?n.a.a:n.a;return {sum:false,count:hasVar(base)?n.b.v:0};}
 return {sum:false,count:hasVar(n)?1:0};
}
function check(spec,input){
 const raw=String(input??'').trim();
 if(spec.type==='mc')return {ok:Number(input)===spec.correct};
 if(!raw)return {ok:false,empty:true,msg:'Type an answer first.'};
 try{
  switch(spec.type){
   case 'num':{
    if(spec.exact&&/\d\.\d|\.\d/.test(raw))return {ok:false,msg:'Give an exact answer (a fraction, surd or π), not a decimal.'};
    const v=readNumber(raw);
    const wants=[spec.value,...(spec.alt||[])];
    return {ok:wants.some(w=>closeEnough(v,w,spec))};
   }
   case 'list':{
    const parts=splitTop(raw).map(stripLabels);
    const vals=parts.map(readNumber);
    if(spec.values.length===0)return {ok:false,msg:'There aren’t any solutions here: type “none”.'};
    if(vals.length!==spec.values.length)return {ok:false,msg:'Check how many answers there should be.'};
    return {ok:matchList(vals,spec.values,spec)};
   }
   case 'point':{
    const inner=raw.replace(/^[A-Za-z]?\s*=?\s*/,'').replace(/^\(|\)$/g,'');
    const vals=splitTop(inner).map(readNumber);
    if(vals.length!==spec.values.length)return {ok:false,msg:'Give '+spec.values.length+' coordinates, e.g. (2, -1).'};
    return {ok:vals.every((v,i)=>closeEnough(v,spec.values[i],spec))};
   }
   case 'points':{
    const groups=[...raw.matchAll(/\(([^()]*)\)/g)].map(m=>splitTop(m[1]).map(readNumber));
    if(!groups.length)return {ok:false,msg:'Write each point in brackets, e.g. (1, 2), (3, -4).'};
    if(groups.length!==spec.values.length)return {ok:false,msg:'Check how many points there should be.'};
    const left=[...spec.values];
    for(const g of groups){const i=left.findIndex(w=>w.length===g.length&&w.every((x,k)=>closeEnough(g[k],x,spec)));if(i<0)return {ok:false};left.splice(i,1);}
    return {ok:true};
   }
   case 'expr':{
    const vars=[...(spec.vars||['x']),...(spec.plusC?['c','C','k','A']:[])];
    const tree=parse(stripLabels(raw.replace(/^\s*(f'\(x\)|f\(x\)|dy\/dx|y|g\(x\)|f'|y')\s*=\s*/i,'')),vars);
    const want=parse(spec.expr,spec.vars||['x']);
    if(spec.plusC){
     const xs=samplePoints(spec),v0=spec.vars?.[0]||'x';
     const consts=['c','C','k','A'];
     const at=(x,cv)=>{const env={[v0]:x};consts.forEach(c=>env[c]=cv);return evaluate(tree,env);};
     const diffs=xs.map(x=>at(x,0)-evaluate(want,{[v0]:x})).filter(isFinite);
     if(diffs.length<3)return {ok:false};
     const constant=diffs.every(d=>Math.abs(d-diffs[0])<1e-6*Math.max(1,Math.abs(diffs[0])));
     if(!constant)return {ok:false};
     const hasC=Math.abs(at(xs[0],1)-at(xs[0],0))>1e-9;
     if(!hasC)return {ok:false,msg:'So close: an indefinite integral needs “+ c” on the end.'};
     return {ok:true};
    }
    if(spec.factors){
     const f=countFactors(tree);
     if(f.sum)return {ok:false,msg:'Write it as a product: brackets (and maybe a number or x) multiplied together.'};
     if(!exprEqual(tree,want,spec))return {ok:false};
     if(f.count<spec.factors)return {ok:false,msg:'Not fully factorised yet: one of your factors can be factorised further.'};
     return {ok:true};
    }
    if(spec.exact&&/\d\.\d|\.\d/.test(raw))return {ok:false,msg:'Give an exact answer, without decimals.'};
    return {ok:exprEqual(tree,want,spec)};
   }
   case 'eq':{
    // Equations such as lines and circles: lhs − rhs must be a non-zero multiple of the expected form.
    const vars=spec.vars||['x','y'];
    if(!raw.includes('='))return {ok:false,msg:'Write a full equation, with an = sign.'};
    const [L,R]=raw.split('=');
    const gl=parse(L,vars),gr=parse(R,vars),want=parse(spec.expr,vars);
    let ratio=null,compared=0;
    for(let i=0;i<9;i++){
     const env={};vars.forEach((v,j)=>env[v]=0.37+i*0.61+j*(1.13+i*0.29));
     const w=evaluate(want,env),g=evaluate(gl,env)-evaluate(gr,env);
     if(!isFinite(w)||!isFinite(g))continue;
     if(Math.abs(w)<1e-9){if(Math.abs(g)>1e-6)return {ok:false};continue;}
     const r=g/w;if(ratio===null)ratio=r;else if(Math.abs(r-ratio)>1e-6*Math.max(1,Math.abs(ratio)))return {ok:false};
     compared++;
    }
    return {ok:compared>=4&&ratio!==null&&Math.abs(ratio)>1e-9};
   }
   case 'ineq':{
    const fn=parseInequality(raw,spec.var||'x');
    const want=intervalPredicate(spec.intervals);
    const crit=[...new Set([...want.criticals,...fn.criticals])].sort((a,b)=>a-b);
    const tests=[-1e6,1e6];
    for(const c of crit)tests.push(...(spec.loose?[]:[c]),c-1e-4,c+1e-4,c-0.5,c+0.5); // loose: end points may be < or ≤
    for(let i=0;i+1<crit.length;i++)tests.push((crit[i]+crit[i+1])/2);
    return {ok:tests.every(x=>fn(x)===want(x))};
   }
   case 'text':{
    const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
    return {ok:spec.accept.some(a=>norm(a)===norm(raw))};
   }
  }
 }catch(err){return {ok:false,parseError:true,msg:err.message};}
 return {ok:false};
}
// LaTeX preview for whatever the learner has typed so far (null if it can't be read yet).
function preview(spec,input){
 const raw=String(input??'').trim();
 if(!raw||spec.type==='mc'||spec.type==='text')return null;
 try{
  if(spec.type==='ineq')return raw.replace(/<=|=</g,'\\le ').replace(/>=|=>/g,'\\ge ').replace(/≤/g,'\\le ').replace(/≥/g,'\\ge ').replace(/\bor\b/g,'\\text{ or }').replace(/\band\b/g,'\\text{ and }');
  if(spec.type==='eq'){const [L,R]=raw.split('=');const vars=spec.vars||['x','y'];return toTex(parse(L,vars))+(R!==undefined&&R.trim()?' = '+toTex(parse(R,vars)):' = \\ldots');}
  const vars=spec.type==='expr'?[...(spec.vars||['x']),...(spec.plusC?['c','C','k','A']:[])]:[];
  if(spec.type==='list'||spec.type==='point'||spec.type==='points'){
   if(spec.type==='points')return raw.replace(/\s+/g,' ');
   const inner=spec.type==='point'?raw.replace(/^\(|\)$/g,''):raw;
   const parts=splitTop(inner).map(stripLabels).map(p=>toTex(parse(p,[])));
   return spec.type==='point'?'\\left('+parts.join(',\\ ')+'\\right)':parts.join(',\\quad ');
  }
  const body=raw.replace(/^\s*(f'\(x\)|f\(x\)|dy\/dx|y|g\(x\)|f'|y')\s*=\s*/i,'');
  return toTex(parse(stripLabels(body),vars));
 }catch{return null;}
}

/* ---------------- Statistics helpers ---------------- */
function binomPmf(n,p,x){return x<0||x>n?0:nCr(n,x)*p**x*(1-p)**(n-x);}
function binomCdf(n,p,x){let s=0;for(let i=0;i<=Math.min(x,n);i++)s+=binomPmf(n,p,i);return Math.min(1,s);}
// Standard normal CDF (accurate to ~1e-7) and its inverse.
function erf(x){const t=1/(1+0.5*Math.abs(x));const y=1-t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));return x>=0?y:-y;}
const phi=z=>0.5*(1+erf(z/Math.SQRT2));
function invPhi(p){let lo=-10,hi=10;for(let i=0;i<100;i++){const m=(lo+hi)/2;if(phi(m)<p)lo=m;else hi=m;}return (lo+hi)/2;}
const normCdf=(x,mu,sigma)=>phi((x-mu)/sigma);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
function quartiles(sorted){
 // Edexcel convention for discrete lists: Q at position n/4: if not whole, round up; if whole, average with next.
 const n=sorted.length,at=k=>{const pos=n*k;if(Number.isInteger(pos))return (sorted[pos-1]+sorted[pos])/2;return sorted[Math.ceil(pos)-1];};
 return {q1:at(.25),q2:at(.5),q3:at(.75)};
}

/* ---------------- Small SVG figures for questions ---------------- */
function plotSVG(o){
 const W=o.w||340,H=o.h||250,[x0,x1,y0,y1]=o.view||[-5,5,-5,5],pad=o.pad??26;
 const X=x=>pad+(x-x0)/(x1-x0)*(W-2*pad),Y=y=>H-pad-(y-y0)/(y1-y0)*(H-2*pad);
 let s='<svg class="fig" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(o.label||'Graph')+'">';
 if(o.grid!==false){
  const sx=o.stepX||niceStep(x1-x0),sy=o.stepY||niceStep(y1-y0);
  for(let x=Math.ceil(x0/sx)*sx;x<=x1+1e-9;x+=sx)s+='<line x1="'+X(x)+'" y1="'+Y(y0)+'" x2="'+X(x)+'" y2="'+Y(y1)+'" class="fig-grid"/>';
  for(let y=Math.ceil(y0/sy)*sy;y<=y1+1e-9;y+=sy)s+='<line x1="'+X(x0)+'" y1="'+Y(y)+'" x2="'+X(x1)+'" y2="'+Y(y)+'" class="fig-grid"/>';
  if(o.ticks!==false){
   for(let x=Math.ceil(x0/sx)*sx;x<=x1+1e-9;x+=sx)if(Math.abs(x)>1e-9)s+='<text x="'+X(x)+'" y="'+(Y(Math.max(y0,Math.min(y1,0)))+13)+'" class="fig-tick" text-anchor="middle">'+num(x,2)+'</text>';
   for(let y=Math.ceil(y0/sy)*sy;y<=y1+1e-9;y+=sy)if(Math.abs(y)>1e-9)s+='<text x="'+(X(Math.max(x0,Math.min(x1,0)))-5)+'" y="'+(Y(y)+4)+'" class="fig-tick" text-anchor="end">'+num(y,2)+'</text>';
  }
 }
 if(o.axes!==false){
  const ax=Math.max(x0,Math.min(x1,0)),ay=Math.max(y0,Math.min(y1,0));
  s+='<line x1="'+X(x0)+'" y1="'+Y(ay)+'" x2="'+X(x1)+'" y2="'+Y(ay)+'" class="fig-axis"/><line x1="'+X(ax)+'" y1="'+Y(y0)+'" x2="'+X(ax)+'" y2="'+Y(y1)+'" class="fig-axis"/>';
  s+='<text x="'+(X(x1)-4)+'" y="'+(Y(ay)-6)+'" class="fig-label" text-anchor="end">'+(o.xLabel||'x')+'</text><text x="'+(X(ax)+6)+'" y="'+(Y(y1)+12)+'" class="fig-label">'+(o.yLabel||'y')+'</text>';
 }
 for(const r of o.rects||[])s+='<rect x="'+X(r[0])+'" y="'+Y(r[3])+'" width="'+(X(r[1])-X(r[0]))+'" height="'+(Y(r[2])-Y(r[3]))+'" class="fig-rect"/>';
 for(const sh of o.shade||[]){
  let d='M'+X(sh.from)+' '+Y(sh.base??0);const n=80;
  const clampY=y=>Y(Math.max(y0,Math.min(y1,y)));
  if(sh.g){d='';for(let i=0;i<=n;i++){const x=sh.from+(sh.to-sh.from)*i/n;d+=(i?' L':'M')+X(x)+' '+clampY(sh.f(x));}for(let i=n;i>=0;i--){const x=sh.from+(sh.to-sh.from)*i/n;d+=' L'+X(x)+' '+clampY(sh.g(x));}s+='<path d="'+d+' Z" class="fig-shade"/>';continue;}
  for(let i=0;i<=n;i++){const x=sh.from+(sh.to-sh.from)*i/n;d+=' L'+X(x)+' '+clampY(sh.f(x));}
  d+=' L'+X(sh.to)+' '+Y(sh.base??0)+' Z';s+='<path d="'+d+'" class="fig-shade"/>';
 }
 (o.fns||[]).forEach((fn,k)=>{
  const f=typeof fn==='function'?fn:fn.f,from=fn.from??x0,to=fn.to??x1,n=fn.n||220;let d='',pen=false;
  let prev=null;for(let i=0;i<=n;i++){const x=from+(to-from)*i/n,y=f(x);if(!isFinite(y)||y<y0-(y1-y0)||y>y1+(y1-y0)){pen=false;continue;}if(pen&&prev!==null&&Math.abs(y-prev)>(y1-y0))pen=false;d+=(pen?' L':' M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true;prev=y;}
  s+='<path d="'+d+'" class="fig-curve c'+(fn.color??k)+'"'+(fn.dash?' stroke-dasharray="5 4"':'')+'/>';
 });
 for(const p of o.param||[]){let d='';const n=p.n||200;for(let i=0;i<=n;i++){const t=p.t[0]+(p.t[1]-p.t[0])*i/n;d+=(i?' L':'M')+X(p.x(t)).toFixed(1)+' '+Y(p.y(t)).toFixed(1);}s+='<path d="'+d+'" class="fig-curve c'+(p.color??0)+'"/>';}
 for(const g of o.segs||[])s+='<line x1="'+X(g[0])+'" y1="'+Y(g[1])+'" x2="'+X(g[2])+'" y2="'+Y(g[3])+'" class="fig-seg'+(g[4]?' '+g[4]:'')+'"/>';
 for(const p of o.pts||[])s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="3.6" class="fig-pt"/>'+(p[2]?'<text x="'+(X(p[0])+(p[3]??6))+'" y="'+(Y(p[1])+(p[4]??-7))+'" class="fig-label">'+p[2]+'</text>':'');
 for(const t of o.text||[])s+='<text x="'+X(t[0])+'" y="'+Y(t[1])+'" class="fig-label" text-anchor="'+(t[3]||'middle')+'">'+t[2]+'</text>';
 return s+'</svg>';
}
function niceStep(range){const raw=range/8,p=10**Math.floor(Math.log10(raw)),m=raw/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p;}
// Generic diagram in pixel coordinates: lines, polygons, text and arrows.
function diagram(o){
 const W=o.w||340,H=o.h||220;
 let s='<svg class="fig" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(o.label||'Diagram')+'"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fig-arrowhead"/></marker></defs>';
 for(const p of o.polys||[])s+='<polygon points="'+p.pts.map(q=>q.join(',')).join(' ')+'" class="'+(p.cls||'fig-poly')+'"/>';
 for(const l of o.lines||[])s+='<line x1="'+l[0]+'" y1="'+l[1]+'" x2="'+l[2]+'" y2="'+l[3]+'" class="'+(l[4]||'fig-seg')+'"'+(l[5]?' marker-end="url(#arr)"':'')+'/>';
 for(const c of o.circles||[])s+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" class="'+(c[3]||'fig-poly')+'"/>';
 for(const pa of o.paths||[])s+='<path d="'+pa[0]+'" class="'+(pa[1]||'fig-seg')+'"/>';
 for(const t of o.text||[])s+='<text x="'+t[0]+'" y="'+t[1]+'" class="'+(t[4]||'fig-label')+'" text-anchor="'+(t[3]||'middle')+'">'+t[2]+'</text>';
 return s+'</svg>';
}

window.MX={rng,round,gcd,lcm,factorial,nCr,Frac,F,num,sf,fixed,coef,terms,poly,sg,lin,surd,surdTex,deg,rad,EXACT,
 parse,evaluate,toTex,parseInequality,intervalPredicate,intervalTex,check,preview,closeEnough,
 binomPmf,binomCdf,phi,invPhi,normCdf,mean,quartiles,plotSVG,diagram,niceStep};
})();
