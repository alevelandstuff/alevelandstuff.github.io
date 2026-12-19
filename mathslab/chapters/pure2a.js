/* Pure Year 2, chapters 1–6: algebraic methods, functions and graphs, sequences and series, binomial expansion, radians, trigonometric functions. */
(function(){
'use strict';
const {F,num,sf,terms,poly,sg,lin,surd,surdTex,gcd,nCr}=MX;
const T=String.raw;
const D=Math.PI/180;
const bracket=t=>String(t).startsWith('-')?'('+t+')':String(t);
const sqrtTex=n=>{const s=surd(n);return surdTex(s.k,s.n);};
const sqrtTyped=n=>{const s=surd(n);return s.n===1?String(s.k):(s.k===1?'':s.k)+'√'+s.n;};
const deg=v=>num(v,1)+'°';
const degList=vs=>vs.map(deg).join(',\\ ');
const root=r=>'('+lin(-r)+')';
const ordTex=n=>'$'+n+'$'+((n%100>=11&&n%100<=13)?'th':(['th','st','nd','rd'][n%10]||'th'));
const fracTex=(top,bottom)=>T`\dfrac{${top}}{${bottom}}`;
function trigSolve(f,k,lo,hi){
 let base,period;
 if(f==='sin'){if(Math.abs(k)>1+1e-12)return [];const a=Math.asin(Math.max(-1,Math.min(1,k)))/D;base=[a,180-a];period=360;}
 else if(f==='cos'){if(Math.abs(k)>1+1e-12)return [];const a=Math.acos(Math.max(-1,Math.min(1,k)))/D;base=[a,-a];period=360;}
 else{base=[Math.atan(k)/D];period=180;}
 const out=[];
 for(const b of base)for(let n=-12;n<=12;n++){const v=b+n*period;if(v>=lo-1e-7&&v<hi-1e-7&&!out.some(o=>Math.abs(o-v)<1e-6))out.push(Math.abs(v)<1e-9?0:v);}
 return out.sort((a,b)=>a-b);
}
// Angle in radians as a multiple of π: tex and typed forms. fr = Frac(degrees, 180)
function piTex(fr){fr=F(fr);if(fr.n===0)return '0';const sgn=fr.n<0?'-':'',n=Math.abs(fr.n),top=(n===1?'':n)+'\\pi';return fr.d===1?sgn+top:sgn+'\\frac{'+top+'}{'+fr.d+'}';}
function piTyped(fr){fr=F(fr);if(fr.n===0)return '0';const n=Math.abs(fr.n);return (fr.n<0?'-':'')+(n===1?'':n)+'π'+(fr.d===1?'':'/'+fr.d);}
const degToPi=d=>F(Math.round(d*1e6),180e6);

/* ======================= 1. Algebraic methods ======================= */
const CONTRA=[
 {s:T`Prove that $\sqrt{2}$ is irrational.`,a:T`Assume $\sqrt{2}$ is rational, so $\sqrt{2} = \frac{a}{b}$ for integers $a, b$ with no common factors.`,d:[T`Assume $\sqrt{2}$ is irrational.`,T`Assume $\sqrt{2} = 1.414$.`,T`Assume $\sqrt{2} = \frac{a}{b}$ where $a$ and $b$ are both even.`]},
 {s:'Prove that there are infinitely many prime numbers.',a:'Assume there are finitely many primes, and list them all.',d:['Assume there are infinitely many primes.','Assume every number is prime.','Assume there is a largest even number.']},
 {s:T`Prove that if $n^2$ is even, then $n$ is even.`,a:T`Assume $n^2$ is even and $n$ is odd, so $n = 2k + 1$.`,d:[T`Assume $n^2$ is odd and $n$ is even.`,T`Assume $n$ is even, so $n = 2k$.`,T`Assume $n^2$ is even and $n$ is even.`]},
 {s:'Prove that there is no greatest odd number.',a:T`Assume there is a greatest odd number $N$; then consider $N + 2$.`,d:[T`Assume every odd number is greater than $N$.`,T`Assume $N$ is the smallest odd number.`,'Assume there is no greatest odd number.']},
 {s:T`Prove that there are no integers $a$ and $b$ such that $6a + 9b = 1$.`,a:T`Assume there are integers $a$ and $b$ with $6a + 9b = 1$.`,d:[T`Assume $a = 1$ and $b = 0$.`,T`Assume there are no integers $a$ and $b$ with $6a + 9b = 1$.`,T`Assume $6a + 9b = 3$.`]},
 {s:T`Prove that if $a + b \ge 10$ then $a \ge 5$ or $b \ge 5$ (for real $a$, $b$).`,a:T`Assume $a + b \ge 10$ and both $a < 5$ and $b < 5$.`,d:[T`Assume $a + b < 10$ and $a < 5$.`,T`Assume $a \ge 5$ and $b \ge 5$.`,T`Assume $a + b \ge 10$ and $a \ge 5$.`]}
];
const den2=(p,q)=>root(p)+root(q);
mathsChapter({id:'p2-algebra',unit:'pure2',year:2,num:1,title:'Algebraic methods',blurb:'Proof by contradiction and partial fractions',spec:'1.1, 2.10',
learn:[
 {t:'note',h:'Proof by contradiction',b:T`<p>Assume the statement is <b>false</b>, then show this leads to something impossible. So the statement must be true.</p><p>Classic example: assume $\sqrt{2} = \frac{a}{b}$ in lowest terms. Then $a^2 = 2b^2$, so $a$ is even; write $a = 2k$, giving $b^2 = 2k^2$, so $b$ is even too. Both even contradicts “lowest terms”.</p>`},
 {t:'note',h:'Partial fractions',b:T`<p>Split a single fraction into simpler ones:</p><p>$$\frac{5x + 1}{(x - 1)(x + 2)} \equiv \frac{A}{x - 1} + \frac{B}{x + 2}$$</p><p>Multiply through by the denominator: $5x + 1 \equiv A(x + 2) + B(x - 1)$. Substitute $x = 1$ to get $A = 2$, and $x = -2$ to get $B = 3$.</p><ul><li>Three distinct linear factors: one fraction for each.</li><li>A repeated factor $(x - a)^2$: use $\frac{B}{x - a} + \frac{C}{(x - a)^2}$.</li></ul>`},
 {t:'note',h:'Improper fractions',b:T`<p>If the degree of the numerator is at least the degree of the denominator, divide first (or include a polynomial part):</p><p>$$\frac{2x^2 + \ldots}{(x - 1)(x + 2)} \equiv A + \frac{B}{x - 1} + \frac{C}{x + 2}$$</p>`},
 {t:'tip',b:'Substituting the root of each bracket kills the other terms. If no substitution isolates a constant (repeated factors), compare coefficients of x² instead.'}
],
types:[
 {id:'partial-two',name:'Partial fractions: two linear factors',marks:3,gen(r){
  const [p,q]=r.distinct(2,-5,5),A=r.nz(-5,5),B=r.nz(-5,5);
  const top=[A+B,-(A*q+B*p)];
  return {q:T`Express $${fracTex(poly(top),den2(p,q))}$ in partial fractions, in the form $\dfrac{A}{${lin(-p)}} + \dfrac{B}{${lin(-q)}}$.`,parts:[{label:'$A =$',a:{type:'num',value:A}},{label:'$B =$',a:{type:'num',value:B}}],
   hint:'Multiply both sides by the denominator, then substitute the value of x that makes each bracket zero.',
   steps:[['Multiply through',T`$${poly(top)} \equiv A(${lin(-q)}) + B(${lin(-p)})$`],[`Let x = ${p}`,T`$${A*(p-q)} = ${p-q}A \Rightarrow A = ${A}$`],[`Let x = ${q}`,T`$${B*(q-p)} = ${q-p}B \Rightarrow B = ${B}$`],['Answer',T`$${A<0?'-':''}\dfrac{${Math.abs(A)}}{${lin(-p)}} ${B<0?'-':'+'} \dfrac{${Math.abs(B)}}{${lin(-q)}}$`]]};
 }},
 {id:'partial-three',name:'Partial fractions: three linear factors',marks:4,gen(r){
  const [p,q,s]=r.distinct(3,-3,3),A=r.nz(-4,4),B=r.nz(-4,4),C=r.nz(-4,4);
  const mul=(u,v)=>[1,-(u+v),u*v];
  const top=[0,1,2].map(i=>A*mul(q,s)[i]+B*mul(p,s)[i]+C*mul(p,q)[i]);
  if(top[0]===0&&top[1]===0)return this.gen(r);
  const at=(x,u,v)=>(x-u)*(x-v);
  return {q:T`Given that $${fracTex(poly(top),root(p)+root(q)+root(s))} \equiv \dfrac{A}{${lin(-p)}} + \dfrac{B}{${lin(-q)}} + \dfrac{C}{${lin(-s)}}$, find $A$, $B$ and $C$.`,
   parts:[{label:'$A =$',a:{type:'num',value:A}},{label:'$B =$',a:{type:'num',value:B}},{label:'$C =$',a:{type:'num',value:C}}],
   hint:'Multiply through by all three brackets, then substitute the root of each bracket in turn.',
   steps:[['Multiply through',T`$${poly(top)} \equiv A${root(q)+root(s)} + B${root(p)+root(s)} + C${root(p)+root(q)}$`],[`x = ${p}`,T`$${A*at(p,q,s)} = ${at(p,q,s)}A \Rightarrow A = ${A}$`],[`x = ${q}`,T`$${B*at(q,p,s)} = ${at(q,p,s)}B \Rightarrow B = ${B}$`],[`x = ${s}`,T`$${C*at(s,p,q)} = ${at(s,p,q)}C \Rightarrow C = ${C}$`]]};
 }},
 {id:'partial-repeated',name:'Partial fractions: repeated factor',marks:5,gen(r){
  const [p,q]=r.distinct(2,-4,4),A=r.nz(-4,4),B=r.nz(-4,4),C=r.nz(-5,5);
  // A/(x-p) + B/(x-q) + C/(x-q)^2 ; numerator A(x-q)^2 + B(x-p)(x-q) + C(x-p)
  const top=[A+B,-2*A*q-B*(p+q)+C,A*q*q+B*p*q-C*p];
  if(top[0]===0)return this.gen(r);
  return {q:T`Given that $${fracTex(poly(top),root(p)+root(q)+'^2')} \equiv \dfrac{A}{${lin(-p)}} + \dfrac{B}{${lin(-q)}} + \dfrac{C}{${root(q)}^2}$, find $A$, $B$ and $C$.`,
   parts:[{label:'$A =$',a:{type:'num',value:A}},{label:'$B =$',a:{type:'num',value:B}},{label:'$C =$',a:{type:'num',value:C}}],
   hint:'Substitute the two roots to find two constants. For the third, compare the coefficients of x².',
   steps:[['Multiply through',T`$${poly(top)} \equiv A${root(q)}^2 + B${root(p)+root(q)} + C${root(p)}$`],[`x = ${p}`,T`$${A*(p-q)**2} = ${(p-q)**2}A \Rightarrow A = ${A}$`],[`x = ${q}`,T`$${C*(q-p)} = ${q-p}C \Rightarrow C = ${C}$`],['Compare x² coefficients',T`$${top[0]} = A + B \Rightarrow B = ${B}$`]]};
 }},
 {id:'improper',name:'Improper fractions',marks:4,gen(r){
  const [p,q]=r.distinct(2,-4,4),A=r.nz(1,3),B=r.nz(-5,5),C=r.nz(-5,5);
  const top=[A,-A*(p+q)+B+C,A*p*q-B*q-C*p];
  return {q:T`Given that $${fracTex(poly(top),den2(p,q))} \equiv A + \dfrac{B}{${lin(-p)}} + \dfrac{C}{${lin(-q)}}$, find the constants $A$, $B$ and $C$.`,
   parts:[{label:'$A =$',a:{type:'num',value:A}},{label:'$B =$',a:{type:'num',value:B}},{label:'$C =$',a:{type:'num',value:C}}],
   hint:'A comes from comparing the x² terms (or from dividing). Then substitute the roots to find B and C.',
   steps:[['Multiply through',T`$${poly(top)} \equiv A${den2(p,q)} + B(${lin(-q)}) + C(${lin(-p)})$`],['Compare x² terms',T`$A = ${A}$`],[`x = ${p}`,T`$${B*(p-q)} = ${p-q}B \Rightarrow B = ${B}$`],[`x = ${q}`,T`$${C*(q-p)} = ${q-p}C \Rightarrow C = ${C}$`]]};
 }},
 {id:'contradiction',name:'Proof by contradiction: the opening assumption',marks:1,quick:true,gen(r){
  const P=r.pick(CONTRA);
  return {q:'Which is the correct opening assumption for a proof by contradiction? '+P.s,a:{type:'mc',options:[P.a,...P.d],correct:0},
   hint:'Assume the opposite of what you want to prove (for “if A then B”, assume A is true and B is false).',
   steps:[['Negate the statement',P.a],['Then','Work logically until you reach something impossible: the assumption must be false.']]};
 }}
]});

/* ======================= 2. Functions and graphs ======================= */
const fname=(a,b)=>terms([[a,'x'],[b,'']]);
mathsChapter({id:'p2-functions',unit:'pure2',year:2,num:2,title:'Functions and graphs',blurb:'Modulus, composite and inverse functions, transformations',spec:'2.7–2.9',
learn:[
 {t:'note',h:'The modulus function',b:T`<p>$|x|$ is the size of $x$, ignoring its sign. The graph of $y = |\mathrm{f}(x)|$ reflects the parts of $y = \mathrm{f}(x)$ below the $x$-axis upwards. The graph of $y = \mathrm{f}(|x|)$ copies the right-hand half ($x \ge 0$) into the left.</p><p>To solve $|2x - 1| = x + 4$, solve $2x - 1 = x + 4$ and $2x - 1 = -(x + 4)$, then <b>check</b> each answer in the original equation.</p>`},
 {t:'note',h:'Domain, range and mappings',b:T`<p>The <b>domain</b> is the set of inputs; the <b>range</b> is the set of outputs. A <b>function</b> gives exactly one output for each input. A <b>one-to-one</b> function also has each output coming from just one input; only these have inverses.</p>`},
 {t:'note',h:'Composite and inverse functions',b:T`<p>$\mathrm{fg}(x) = \mathrm{f}(\mathrm{g}(x))$: do $\mathrm{g}$ first. The inverse $\mathrm{f}^{-1}$ undoes $\mathrm{f}$: write $y = \mathrm{f}(x)$, rearrange for $x$, then swap the letters. The graph of $y = \mathrm{f}^{-1}(x)$ is the reflection of $y = \mathrm{f}(x)$ in $y = x$, and the domain and range swap over.</p>`},
 {t:'explore',title:'y = |f(x)| and y = f(|x|)',params:[{id:'m',label:'mode: 0 f(x), 1 |f(x)|, 2 f(|x|)',min:0,max:2,step:1,value:1},{id:'a',label:'shift a in f(x) = (x − a)² − 3',min:-2,max:3,step:0.5,value:1}],view:[-5,5,-4,6],
  plot:p=>{const f=x=>(x-p.a)**2-3,m=Math.round(p.m);return {fns:[{f,color:1,dash:true},{f:m===0?f:m===1?x=>Math.abs(f(x)):x=>f(Math.abs(x))}],stepX:1,stepY:1};},
  readout:p=>['Solid: $y = \\mathrm{f}(x)$','Solid: $y = |\\mathrm{f}(x)|$: negative parts flipped up','Solid: $y = \\mathrm{f}(|x|)$: right half mirrored to the left'][Math.round(p.m)]+T`<br>Dashed: $y = (x ${sg(-p.a)})^2 - 3$`.replace('(x + 0)','x'),
  note:'Compare the solid curve with the dashed original.'},
 {t:'trap',b:T`$\mathrm{fg}(x)$ and $\mathrm{gf}(x)$ are usually different. Read it right to left: the function next to $x$ acts first.`}
],
types:[
 {id:'composite-value',name:'Evaluate a composite function',marks:2,quick:true,gen(r){
  const a=r.nz(-4,4),b=r.int(-6,6),c=r.int(-5,5),k=r.int(-3,3),fFirst=r.chance(.5);
  const f=x=>a*x+b,g=x=>x*x+c,val=fFirst?g(f(k)):f(g(k));
  return {q:T`$\mathrm{f}(x) = ${fname(a,b)}$ and $\mathrm{g}(x) = ${terms([[1,'x^2'],[c,'']])}$. Find $${fFirst?'\\mathrm{gf}':'\\mathrm{fg}'}(${k})$.`,a:{type:'num',value:val},
   hint:'Work from the inside out: the function nearest the bracket acts first.',
   steps:fFirst?[['Inner',T`$\mathrm{f}(${k}) = ${f(k)}$`],['Outer',T`$\mathrm{g}(${f(k)}) = ${val}$`]]:[['Inner',T`$\mathrm{g}(${k}) = ${g(k)}$`],['Outer',T`$\mathrm{f}(${g(k)}) = ${val}$`]]};
 }},
 {id:'composite-expr',name:'Find a composite function',marks:2,gen(r){
  const a=r.nz(-4,4),b=r.int(-6,6),c=r.nz(-5,5),fFirst=r.chance(.5);
  const ans=fFirst?{expr:`(${a}*x+(${b}))^2+(${c})`,show:T`(${fname(a,b)})^2 ${sg(c)}`}:{expr:`${a}*(x^2+(${c}))+(${b})`,show:terms([[a,'x^2'],[a*c+b,'']])};
  return {q:T`$\mathrm{f}(x) = ${fname(a,b)}$ and $\mathrm{g}(x) = ${terms([[1,'x^2'],[c,'']])}$. Find an expression for $${fFirst?'\\mathrm{gf}':'\\mathrm{fg}'}(x)$.`,a:{type:'expr',...ans},
   hint:'Replace x in the outer function with the whole inner function.',
   steps:fFirst?[['Substitute f into g',T`$\mathrm{gf}(x) = \mathrm{g}(${fname(a,b)}) = (${fname(a,b)})^2 ${sg(c)}$`]]:[['Substitute g into f',T`$\mathrm{fg}(x) = ${a}(x^2 ${sg(c)}) ${sg(b)} = ${terms([[a,'x^2'],[a*c+b,'']])}$`]]};
 }},
 {id:'inverse',name:'Find an inverse function',marks:3,gen(r){
  const a=r.nz(-4,4),b=r.nz(-6,6),c=r.nz(-4,4);if(a*c+b===0)return this.gen(r);
  // f(x) = (ax + b)/(x - c)  →  f⁻¹(x) = (cx + b)/(x - a)
  return {q:T`$\mathrm{f}(x) = \dfrac{${fname(a,b)}}{${lin(-c)}}$, $x \ne ${c}$. Find $\mathrm{f}^{-1}(x)$.`,a:{type:'expr',expr:`(${c}*x+(${b}))/(x-(${a}))`,show:T`\dfrac{${fname(c,b)}}{${lin(-a)}}`,ph:'e.g. (2x + 1)/(x - 3)'},
   hint:'Write y = f(x), multiply out, collect the x terms on one side and factorise. Then swap x and y.',
   steps:[['Write y = f(x)',T`$y(${lin(-c)}) = ${fname(a,b)}$`],['Collect x terms',T`$xy ${sg(-a,'x')} = ${b} ${sg(c,'y')}$ so $x(y ${sg(-a)}) = ${terms([[c,'y'],[b,'']])}$`],['Make x the subject',T`$x = \dfrac{${terms([[c,'y'],[b,'']])}}{${lin(-a,'y')}}$`],['Swap letters',T`$\mathrm{f}^{-1}(x) = \dfrac{${fname(c,b)}}{${lin(-a)}}$`]]};
 }},
 {id:'range',name:'Range of a function',marks:1,quick:true,gen(r){
  const k=r.int(-5,5),p=r.int(-4,4),kind=r.int(0,2);
  const opts={0:[T`$\mathrm{f}(x) \ge ${k}$`,T`$\mathrm{f}(x) > ${k}$`,T`$\mathrm{f}(x) \ge ${p}$`,T`$\mathrm{f}(x) \le ${k}$`],
   1:[T`$\mathrm{f}(x) > ${k}$`,T`$\mathrm{f}(x) \ge ${k}$`,T`$\mathrm{f}(x) > 0$`,T`$\mathrm{f}(x) \in \mathbb{R}$`],
   2:[T`$\mathrm{f}(x) \le ${k}$`,T`$\mathrm{f}(x) < ${k}$`,T`$\mathrm{f}(x) \ge ${k}$`,T`$\mathrm{f}(x) \le 0$`]}[kind];
  if(kind===0&&p===k)return this.gen(r);
  const fx=kind===0?T`(x ${sg(-p)})^2 ${sg(k)}`.replace('(x + 0)','x').replace(' + 0',''):kind===1?T`\mathrm{e}^x ${sg(k)}`.replace(' + 0',''):T`${k} - 2x^2`;
  if(k===0&&kind!==0)return this.gen(r);
  return {q:T`Find the range of $\mathrm{f}(x) = ${fx}$, $x \in \mathbb{R}$.`,a:{type:'mc',options:opts,correct:0},
   hint:kind===0?'A square is never negative. What is its smallest value?':kind===1?'eˣ is always positive but never reaches 0.':'x² is never negative, so −2x² is never positive.',
   steps:[['Key fact',kind===0?T`$(x ${sg(-p)})^2 \ge 0$ with equality at $x = ${p}$`.replace('(x + 0)','x'):kind===1?T`$\mathrm{e}^x > 0$ for all $x$ (it never equals 0)`:T`$-2x^2 \le 0$, with equality at $x = 0$`],['Range',opts[0]]]};
 }},
 {id:'modulus-equation',name:'Solve a modulus equation',marks:4,gen(r){
  const a=r.int(1,3),b=r.int(-6,6),c=r.pick([-2,-1,1,2,0]),d=r.int(-4,8);if(Math.abs(c)===a)return this.gen(r);
  const both=r.chance(.3)&&c!==0;
  const x1=F(d-b,a-c),x2=F(-(b+d),a+c);
  const ok=x=>both||F(c).mul(x).add(d).value>=-1e-12;
  const sols=[x1,x2].filter((x,i,arr)=>ok(x)&&arr.findIndex(y=>y.eq(x))===i);
  if(!sols.length)return this.gen(r);
  const rhs=both?T`|${fname(c,d)}|`:fname(c,d)||'0';
  const rejected=[x1,x2].filter(x=>!ok(x));
  return {q:T`Solve $|${fname(a,b)}| = ${rhs}$.`,a:{type:'list',values:sols.map(x=>x.value),show:sols.map(x=>x.tex()).join(',\\ '),typed:sols.map(x=>x.str()).join(', '),ph:'e.g. 2, -1/3'},
   hint:'Solve the “positive” and “negative” versions separately, then check each answer in the original equation.',
   steps:[['Positive case',T`$${fname(a,b)} = ${both?fname(c,d):rhs} \Rightarrow x = ${x1.tex()}$`],['Negative case',T`$${fname(a,b)} = -(${both?fname(c,d):rhs}) \Rightarrow x = ${x2.tex()}$`],['Check',rejected.length?T`$x = ${rejected.map(x=>x.tex()).join(', ')}$ makes the right-hand side negative, so reject it. Solution: $x = ${sols.map(x=>x.tex()).join(',\\ ')}$`:T`Both work: $x = ${sols.map(x=>x.tex()).join(',\\ ')}$`]]};
 }},
 {id:'modulus-inequality',name:'Solve a modulus inequality',marks:3,gen(r){
  const a=r.int(1,3),b=r.int(-6,6),c=r.int(1,7),less=r.chance(.5);
  const lo=F(-c-b,a),hi=F(c-b,a);
  const intervals=less?[[lo.value,hi.value,false,false]]:[[-Infinity,lo.value,false,false],[hi.value,Infinity,false,false]];
  return {q:T`Find the set of values of $x$ for which $|${fname(a,b)}| ${less?'<':'>'} ${c}$.`,a:{type:'ineq',intervals,show:less?T`${lo.tex()} < x < ${hi.tex()}`:T`x < ${lo.tex()} \text{ or } x > ${hi.tex()}`,typed:less?`${lo.str()} < x < ${hi.str()}`:`x < ${lo.str()} or x > ${hi.str()}`},
   hint:less?'|A| < c means A is trapped between −c and c.':'|A| > c means A is less than −c or greater than c.',
   steps:[['Remove the modulus',less?T`$-${c} < ${fname(a,b)} < ${c}$`:T`$${fname(a,b)} < -${c}$ or $${fname(a,b)} > ${c}$`],['Solve',less?T`$${lo.tex()} < x < ${hi.tex()}$`:T`$x < ${lo.tex()}$ or $x > ${hi.tex()}$`]]};
 }},
 {id:'transform-point',name:'Transforming a point (including modulus)',marks:2,quick:true,gen(r){
  const p=r.nz(-5,5),q=r.nz(-6,6),k=r.pick([2,3]),s=r.nz(-3,3),t=r.nz(-4,4);
  const opts=[
   [T`y = |\mathrm{f}(x)|`,[p,Math.abs(q)],'Points below the x-axis reflect upwards; the x-coordinate is unchanged.'],
   [T`y = ${k}\mathrm{f}(x) ${sg(t)}`,[p,k*q+t],'Stretch the y-coordinate, then shift it.'],
   [T`y = \mathrm{f}(x ${sg(s)}) ${sg(t)}`,[p-s,q+t],'Inside the bracket moves x the opposite way; outside moves y as written.'],
   [T`y = -\mathrm{f}(${k}x)`,[p/k,-q],'Divide x by the multiplier inside; the minus reflects in the x-axis.'],
   [T`y = |\mathrm{f}(x ${sg(s)})|`,[p-s,Math.abs(q)],'Shift x first, then reflect any negative y-value.'],
   [T`y = ${k}|\mathrm{f}(x)|`,[p,k*Math.abs(q)],'Take the modulus, then stretch.']
  ];
  const [eq,pt,why]=r.pick(opts);
  return {q:T`The point $P(${p}, ${q})$ lies on the curve $y = \mathrm{f}(x)$. Find the coordinates of the point that $P$ is mapped to on $${eq}$.`,a:{type:'point',values:pt},
   hint:'Changes inside the bracket affect x (opposite to how they look); changes outside affect y.',
   steps:[['Rule',why],['Image',T`$(${num(pt[0],3)}, ${num(pt[1],3)})$`]]};
 }}
]});

/* ======================= 3. Sequences and series ======================= */
mathsChapter({id:'p2-sequences',unit:'pure2',year:2,num:3,title:'Sequences and series',blurb:'Arithmetic and geometric series, sigma notation, recurrence relations',spec:'4.2–4.7',
learn:[
 {t:'note',h:'Arithmetic sequences',b:T`<p>Each term is the previous one plus a fixed <b>common difference</b> $d$: $5, 8, 11, 14, \ldots$ The $n$th term is not in the booklet, but the sum is:</p>`},
 {t:'formula',name:'nth term of an arithmetic sequence',tex:T`u_n = a + (n - 1)d`,mem:true},
 {t:'formula',name:'Arithmetic series',book:'arith'},
 {t:'note',h:'Geometric sequences',b:T`<p>Each term is the previous one multiplied by a fixed <b>common ratio</b> $r$: $3, 6, 12, 24, \ldots$ If $|r| < 1$ the terms shrink and the series converges to a <b>sum to infinity</b>.</p>`},
 {t:'formula',name:'nth term of a geometric sequence',tex:T`u_n = ar^{n-1}`,mem:true},
 {t:'formula',name:'Geometric series',book:'geoSum'},
 {t:'formula',name:'Sum to infinity',book:'geoInf'},
 {t:'note',h:'Sigma notation and recurrence relations',b:T`<p>$\displaystyle\sum_{r=1}^{n} \mathrm{f}(r)$ means add up $\mathrm{f}(1) + \mathrm{f}(2) + \ldots + \mathrm{f}(n)$. Write out the first few terms to spot whether it is arithmetic or geometric.</p><p>A recurrence relation $u_{n+1} = \mathrm{f}(u_n)$ defines each term from the one before. A sequence is <b>increasing</b>, <b>decreasing</b> or <b>periodic</b> (repeats after a fixed number of terms).</p>`},
 {t:'explore',title:'Geometric series: partial sums',params:[{id:'a',label:'first term a',min:1,max:5,step:1,value:4},{id:'r',label:'ratio r',min:-0.9,max:1.2,step:0.1,value:0.5}],view:[0,16,-4,22],
  plot:p=>{const pts=[];let s=0;for(let n=1;n<=15;n++){s+=p.a*p.r**(n-1);pts.push([n,s,'']);}const fns=Math.abs(p.r)<1?[{f:()=>p.a/(1-p.r),color:1,dash:true}]:[];return {pts,fns,stepX:2,stepY:4,xLabel:'n',yLabel:'Sₙ'};},
  readout:p=>Math.abs(p.r)<1-1e-9?T`$|r| < 1$: $S_n$ approaches $S_\infty = \frac{${num(p.a,1)}}{1 - ${bracket(num(p.r,1))}} = ${num(p.a/(1-p.r),3)}$`:T`$|r| \ge 1$: no sum to infinity`,
  note:'Push r past 1 and the sums run away. Make r negative and they zig-zag towards the limit.'}
],
types:[
 {id:'arith-nth',name:'Arithmetic: nth term',marks:2,quick:true,gen(r){
  const a=r.int(-10,20),d=r.nz(-6,8),n=r.int(10,40);
  return {q:T`An arithmetic sequence has first term $${a}$ and common difference $${d}$. Find the ${ordTex(n)} term.`,a:{type:'num',value:a+(n-1)*d},
   hint:'Start at a and add the common difference (n − 1) times.',steps:[['nth term',T`$u_{${n}} = ${a} + ${n-1} \times ${bracket(d)} = ${a+(n-1)*d}$`]]};
 }},
 {id:'arith-find',name:'Arithmetic: find a and d',marks:3,gen(r){
  const a=r.int(-10,20),d=r.nz(-5,7),p=r.int(2,6),q=p+r.int(3,12);
  return {q:T`The ${ordTex(p)} term of an arithmetic sequence is $${a+(p-1)*d}$ and the ${ordTex(q)} term is $${a+(q-1)*d}$. Find the first term $a$ and the common difference $d$.`,parts:[{label:'$a =$',a:{type:'num',value:a}},{label:'$d =$',a:{type:'num',value:d}}],
   hint:'Write two equations using the nth term and solve them simultaneously.',
   steps:[['Two equations',T`$a + ${p-1}d = ${a+(p-1)*d}$ and $a + ${q-1}d = ${a+(q-1)*d}$`],['Subtract',T`$${q-p}d = ${(q-p)*d} \Rightarrow d = ${d}$`],['Find a',T`$a = ${a}$`]]};
 }},
 {id:'arith-sum',name:'Arithmetic series: sum',marks:2,booklet:['arith'],gen(r){
  const a=r.int(-5,30),d=r.nz(-4,6),n=r.int(10,40),S=n*(2*a+(n-1)*d)/2;
  if(r.chance(.4)){const l=a+(n-1)*d;
   return {q:T`Find the sum of the arithmetic series $${a} + ${bracket(a+d)} + ${bracket(a+2*d)} + \ldots + ${bracket(l)}$.`,a:{type:'num',value:S},
    hint:'Find how many terms there are first, then use the booklet formula.',
    steps:[['Number of terms',T`$${a} + (n - 1)(${d}) = ${l} \Rightarrow n = ${n}$`],['Sum',T`$S_{${n}} = \tfrac{1}{2}(${n})(${a} + ${bracket(l)}) = ${S}$`]]};}
  return {q:T`An arithmetic series has first term $${a}$ and common difference $${d}$. Find the sum of the first $${n}$ terms.`,a:{type:'num',value:S},
   hint:'Use the booklet formula with a, d and n.',steps:[['Substitute',T`$S_{${n}} = \tfrac{1}{2}(${n})[2(${a}) + ${n-1}(${d})] = ${S}$`]]};
 }},
 {id:'geo-nth',name:'Geometric: nth term',marks:2,quick:true,gen(r){
  const a=r.pick([2,3,4,5,6,10,-2,-3]),ratio=r.pick([2,3,-2,F(1,2),-1,F(3,2)]),n=r.int(4,8),rr=F(ratio),v=F(a).mul(rr.pow(n-1));
  return {q:T`A geometric sequence has first term $${a}$ and common ratio $${rr.tex()}$. Find the ${ordTex(n)} term.`,a:{type:'num',value:v.value,show:v.tex(),typed:v.str()},
   hint:'Multiply the first term by the ratio (n − 1) times.',steps:[['nth term',T`$u_{${n}} = ${a} \times \left(${rr.tex()}\right)^{${n-1}} = ${v.tex()}$`]]};
 }},
 {id:'geo-sum',name:'Geometric series: sum of n terms',marks:2,booklet:['geoSum'],gen(r){
  const a=r.int(2,20),rr=r.pick([2,3,1.5,0.5,0.8,1.2,-2,0.9]),n=r.int(5,15),S=a*(1-rr**n)/(1-rr);
  return {q:T`A geometric series has first term $${a}$ and common ratio $${rr}$. Find the sum of the first $${n}$ terms${Number.isInteger(S)?'':', to 3 significant figures'}.`,a:{type:'num',value:S,show:Number.isInteger(S)?String(S):sf(S,3)},
   hint:'Use the booklet formula. Brackets around a negative ratio matter.',
   steps:[['Substitute',T`$S_{${n}} = \dfrac{${a}(1 - ${bracket(rr)}^{${n}})}{1 - ${bracket(rr)}}$`],['Evaluate',T`$S_{${n}} = ${Number.isInteger(S)?S:sf(S,3)}$`]]};
 }},
 {id:'geo-infinity',name:'Sum to infinity',marks:2,booklet:['geoInf'],gen(r){
  const a=r.int(2,40),rr=r.pick([F(1,2),F(1,3),F(2,3),F(-1,2),F(3,4),F(1,4),F(-1,3),F(2,5)]),S=F(a).div(F(1).sub(rr));
  if(r.chance(.35)){const u2=F(a).mul(rr);
   return {q:T`A geometric series has first term $${a}$ and second term $${u2.tex()}$. Find its sum to infinity.`,a:{type:'num',value:S.value,show:S.tex(),typed:S.str()},
    hint:'Divide the second term by the first to get r. Check |r| < 1.',
    steps:[['Ratio',T`$r = ${u2.tex()} \div ${a} = ${rr.tex()}$, and $|r| < 1$`],['Sum to infinity',T`$S_\infty = \dfrac{${a}}{1 - ${bracket(rr.tex())}} = ${S.tex()}$`]]};}
  return {q:T`A geometric series has first term $${a}$ and common ratio $${rr.tex()}$. Find its sum to infinity.`,a:{type:'num',value:S.value,show:S.tex(),typed:S.str()},
   hint:'The series converges because |r| < 1. Use the booklet formula.',
   steps:[['Sum to infinity',T`$S_\infty = \dfrac{${a}}{1 - ${bracket(rr.tex())}} = ${S.tex()}$`]]};
 }},
 {id:'sigma',name:'Sigma notation',marks:3,booklet:['arith','geoSum'],gen(r){
  const n=r.int(8,30);
  if(r.chance(.55)){const a=r.nz(-5,6),b=r.int(-8,8),first=a+b,last=a*n+b,S=n*(first+last)/2;
   return {q:T`Evaluate $\displaystyle\sum_{r=1}^{${n}} (${terms([[a,'r'],[b,'']])})$.`,a:{type:'num',value:S},
    hint:'Write out the first few terms: it is an arithmetic series.',
    steps:[['First and last terms',T`$r = 1$: $${first}$; $r = ${n}$: $${last}$`],['Arithmetic series',T`$S = \tfrac{1}{2}(${n})(${first} + ${bracket(last)}) = ${S}$`]]};}
  const c=r.int(1,5),k=r.pick([2,3]),m=r.int(4,9),S=c*k*(k**m-1)/(k-1);
  return {q:T`Evaluate $\displaystyle\sum_{r=1}^{${m}} ${c===1?'':c+' \\times '}${k}^r$.`,a:{type:'num',value:S},
   hint:'Write out the first few terms: it is a geometric series.',
   steps:[['First term and ratio',T`$a = ${c*k}$, $r = ${k}$, $n = ${m}$`],['Geometric series',T`$S = \dfrac{${c*k}(1 - ${k}^{${m}})}{1 - ${k}} = ${S}$`]]};
 }},
 {id:'recurrence',name:'Recurrence relations',marks:3,gen(r){
  if(r.chance(.5)){
   const p=r.pick([2,3,-1,-2,F(1,2)]),q=r.int(-5,5),u1=r.int(-4,6),pp=F(p);let u=[F(u1)];for(let i=0;i<3;i++)u.push(u[i].mul(pp).add(q));
   return {q:T`A sequence is defined by $u_1 = ${u1}$, $u_{n+1} = ${pp.eq(1)?'':pp.eq(-1)?'-':pp.tex()}u_n ${sg(q)}$. Find $u_4$.`.replace(' + 0$','$'),a:{type:'num',value:u[3].value,show:u[3].tex(),typed:u[3].str()},
    hint:'Apply the rule three times, one step at a time.',
    steps:[['u₂',T`$u_2 = ${u[1].tex()}$`],['u₃',T`$u_3 = ${u[2].tex()}$`],['u₄',T`$u_4 = ${u[3].tex()}$`]]};
  }
  const a=r.pick([2,3,4,5,6]),k=a*r.pick([2,3,4,6]),N=2*r.int(5,15),u2=k/a;
  return {q:T`A sequence is defined by $u_1 = ${a}$, $u_{n+1} = \dfrac{${k}}{u_n}$. Find $\displaystyle\sum_{r=1}^{${N}} u_r$.`,a:{type:'num',value:N/2*(a+u2)},
   hint:'Work out the first few terms and look for a pattern.',
   steps:[['First terms',T`$${a}, ${u2}, ${a}, ${u2}, \ldots$ — periodic with order 2`],['Pairs',T`$${N}$ terms make $${N/2}$ pairs, each summing to $${a+u2}$`],['Sum',T`$${N/2} \times ${a+u2} = ${N/2*(a+u2)}$`]]};
 }},
 {id:'exceed',name:'When does the sum first exceed…?',marks:4,booklet:['geoSum'],gen(r){
  const a=r.pick([2,3,5,10]),rr=r.pick([1.5,2,3,1.2,1.1]),X=r.pick([1000,5000,10000,50000,2000]);
  const n=Math.floor(Math.log(1+X*(rr-1)/a)/Math.log(rr))+1;
  const Sn=k=>a*(rr**k-1)/(rr-1);
  return {q:T`A geometric series has first term $${a}$ and common ratio $${rr}$. Find the least value of $n$ for which the sum of the first $n$ terms exceeds $${X}$.`,a:{type:'num',value:n,pre:'$n =$'},
   hint:'Set up the booklet sum as an inequality, rearrange so the power is alone, then take logs.',
   steps:[['Inequality',T`$\dfrac{${a}(${rr}^n - 1)}{${rr} - 1} > ${X}$`],['Isolate the power',T`$${rr}^n > ${num(1+X*(rr-1)/a,4)}$`],['Take logs',T`$n > \dfrac{\ln ${num(1+X*(rr-1)/a,4)}}{\ln ${rr}} = ${num(Math.log(1+X*(rr-1)/a)/Math.log(rr),3)}$`],['Least integer',T`$n = ${n}$ (check: $S_{${n-1}} = ${sf(Sn(n-1),4)}$, $S_{${n}} = ${sf(Sn(n),4)}$)`]]};
 }},
 {id:'model',name:'Modelling with series',marks:4,booklet:['geoSum','arith'],gen(r){
  if(r.chance(.5)){
   const S0=1000*r.int(18,35),pct=r.pick([2,3,4,5]),N=r.int(8,20),rr=1+pct/100,total=S0*(rr**N-1)/(rr-1);
   return {q:T`Sam’s salary is £$${S0}$ in the first year and increases by $${pct}\%$ each year. Find the total Sam earns over the first $${N}$ years, to the nearest pound.`,a:{type:'num',value:total,tol:1.01,show:num(total,0)},
    hint:'Each year’s salary is the previous one multiplied by the same number: a geometric series.',
    steps:[['Geometric series',T`$a = ${S0}$, $r = ${rr}$, $n = ${N}$`],['Sum',T`$S_{${N}} = \dfrac{${S0}(1 - ${rr}^{${N}})}{1 - ${rr}} = ${num(total,2)}$`],['Answer',T`£$${num(total,0)}$`]]};
  }
  const first=r.int(5,20),inc=r.int(2,6),days=r.int(10,30),total=days*(2*first+(days-1)*inc)/2;
  return {q:T`Alex runs $${first}$ minutes on day 1 and increases the time by $${inc}$ minutes each day. Find the total time Alex runs over $${days}$ days, in minutes.`,a:{type:'num',value:total},
   hint:'The times form an arithmetic series.',
   steps:[['Arithmetic series',T`$a = ${first}$, $d = ${inc}$, $n = ${days}$`],['Sum',T`$S = \tfrac{1}{2}(${days})[2(${first}) + ${days-1}(${inc})] = ${total}$ minutes`]]};
 }}
]});

/* ======================= 4. Binomial expansion (any n) ======================= */
const genC=(n,k)=>{n=F(n);let p=F(1);for(let i=0;i<k;i++)p=p.mul(n.sub(i));let f=1;for(let i=2;i<=k;i++)f*=i;return p.div(f);};
// First terms of (1 + kx)^n as Fracs
const expand1=(n,k,count=3)=>Array.from({length:count},(_,i)=>genC(n,i).mul(F(k).pow(i)));
const seriesTex=cs=>terms(cs.map((c,i)=>[c,i===0?'':i===1?'x':'x^{'+i+'}']));
const seriesExpr=cs=>cs.map((c,i)=>`(${c.str()})*x^${i}`).join('+');
const NS=[F(-1),F(-2),F(-3),F(1,2),F(-1,2),F(1,3),F(3,2),F(-1,3)];
mathsChapter({id:'p2-binomial',unit:'pure2',year:2,num:4,title:'Binomial expansion',blurb:'Expanding (1 + x)ⁿ for any rational n, validity and approximations',spec:'4.1',
learn:[
 {t:'note',h:'Any power, not just whole numbers',b:T`<p>For negative or fractional $n$ the expansion never stops: it is an infinite series. It only converges (is <b>valid</b>) when $|x| < 1$.</p>`},
 {t:'formula',name:'Binomial series (any rational n)',book:'binomR'},
 {t:'note',h:'Expanding (a + bx)ⁿ',b:T`<p>Take out a factor of $a^n$ first so the bracket starts with 1:</p><p>$$(4 + x)^{\frac{1}{2}} = 4^{\frac{1}{2}}\left(1 + \frac{x}{4}\right)^{\frac{1}{2}} = 2\left(1 + \frac{x}{4}\right)^{\frac{1}{2}}$$</p><p>This is valid when $\left|\frac{bx}{a}\right| < 1$, i.e. $|x| < \left|\frac{a}{b}\right|$.</p>`},
 {t:'trap',b:T`Keep the whole term in brackets when you substitute: in $(1 - 3x)^{-2}$ the “$x$” in the booklet formula is $-3x$, so the $x^2$ term uses $(-3x)^2 = 9x^2$.`},
 {t:'tip',b:'For a fraction like (5 + x)/((1 + x)(2 − x)), split it into partial fractions first, then expand each part and add.'}
],
types:[
 {id:'expand-1',name:'Expand (1 + kx)ⁿ',marks:4,booklet:['binomR'],gen(r){
  const n=r.pick(NS),k=r.pick([2,-2,3,-3,4,-4,F(1,2),F(-1,2)]),cs=expand1(n,k,3);
  return {q:T`Find the first three terms, in ascending powers of $x$, of the binomial expansion of $(1 ${F(k).sign<0?'-':'+'} ${F(k).abs().eq(1)?'':F(k).abs().tex()}x)^{${n.tex()}}$.`,a:{type:'expr',expr:seriesExpr(cs),show:seriesTex(cs),ph:'e.g. 1 - 6x + 27x^2'},
   hint:T`Use the booklet series with $n = ${n.tex()}$, replacing $x$ by $${F(k).tex()}x$ (in brackets).`,
   steps:[['Substitute into the series',T`$1 + (${n.tex()})(${F(k).tex()}x) + \dfrac{(${n.tex()})(${n.sub(1).tex()})}{2}(${F(k).tex()}x)^2$`],['Simplify',T`$${seriesTex(cs)} + \ldots$`]]};
 }},
 {id:'validity',name:'Range of validity',marks:1,quick:true,booklet:['binomR'],gen(r){
  const a=r.pick([1,2,3,4,9]),b=r.nz(-5,5),n=r.pick(NS);if(Math.abs(b)===a&&a!==1)return this.gen(r);
  const lim=F(a,Math.abs(b));
  return {q:T`State the range of values of $x$ for which the expansion of $(${a} ${sg(b,'x')})^{${n.tex()}}$ is valid.`,a:{type:'ineq',intervals:[[-lim.value,lim.value,false,false]],show:T`|x| < ${lim.tex()}`,typed:`|x| < ${lim.str()}`,ph:'e.g. |x| < 2/3'},
   hint:'Write it as a power of (1 + something). That something must have size less than 1.',
   steps:[...(a===1?[]:[['Factor out',T`$(${a} ${sg(b,'x')})^{${n.tex()}} = ${a}^{${n.tex()}}\left(1 ${sg(F(b,a),'x')}\right)^{${n.tex()}}$`]]),['Condition',T`$\left|${terms([[F(b,a).abs(),'x']])}\right| < 1 \Rightarrow |x| < ${lim.tex()}$`]]};
 }},
 {id:'expand-a',name:'Expand (a + bx)ⁿ',marks:5,booklet:['binomR'],gen(r){
  const [n,c]=r.pick([[F(1,2),2],[F(1,2),3],[F(-1,2),2],[F(-1),2],[F(-1),3],[F(-2),2],[F(1,3),2],[F(-1),4],[F(-2),3],[F(3,2),2]]);
  const a=n.d===1?c:c**n.d,an=F(c).pow(n.n),b=r.nz(-3,3),k=F(b,a);
  const cs=expand1(n,k,3).map(t=>t.mul(an));
  return {q:T`Find the first three terms, in ascending powers of $x$, of the binomial expansion of $(${a} ${sg(b,'x')})^{${n.tex()}}$, giving each coefficient as a simplified fraction.`,a:{type:'expr',expr:seriesExpr(cs),show:seriesTex(cs)},
   hint:T`Take out $${a}^{${n.tex()}}$ so that the bracket starts with 1.`,
   steps:[['Factor out',T`$${a}^{${n.tex()}}\left(1 ${sg(k,'x')}\right)^{${n.tex()}} = ${an.tex()}\left(1 ${sg(k,'x')}\right)^{${n.tex()}}$`],['Expand the bracket',T`$${an.tex()}\left(${seriesTex(expand1(n,k,3))} + \ldots\right)$`],['Multiply out',T`$${seriesTex(cs)} + \ldots$`]]};
 }},
 {id:'coefficient',name:'A single coefficient',marks:2,quick:true,booklet:['binomR'],gen(r){
  const n=r.pick(NS),k=r.pick([2,-2,3,-3,F(1,2)]),p=r.pick([2,3]),c=genC(n,p).mul(F(k).pow(p));
  return {q:T`Find the coefficient of $x^{${p}}$ in the expansion of $(1 ${sg(F(k),'x')})^{${n.tex()}}$.`,a:{type:'num',value:c.value,show:c.tex(),typed:c.str()},
   hint:T`Use the $x^{${p}}$ term of the booklet series.`,
   steps:[['The term',T`$\dfrac{${Array.from({length:p},(_,i)=>'('+n.sub(i).tex()+')').join('')}}{${p===2?'1 \\times 2':'1 \\times 2 \\times 3'}}(${F(k).tex()}x)^{${p}}$`],['Coefficient',T`$${c.tex()}$`]]};
 }},
 {id:'approximate',name:'Approximate a root',marks:4,booklet:['binomR'],gen(r){
  const [n,show]=r.pick([[F(1,2),'\\sqrt'],[F(-1,2),'1/\\sqrt'],[F(1,3),'\\sqrt[3]']]),k=r.pick([-2,-4,2,4]),x=0.01;
  const cs=expand1(n,k,3),est=cs.reduce((s,c,i)=>s+c.value*x**i,0),target=1+k*x;
  const expr=show==='1/\\sqrt'?T`\dfrac{1}{\sqrt{${target}}}`:show==='\\sqrt[3]'?T`\sqrt[3]{${target}}`:T`\sqrt{${target}}`;
  return {q:T`(a) Find the first three terms, in ascending powers of $x$, of $(1 ${sg(k,'x')})^{${n.tex()}}$. (b) By substituting $x = 0.01$, find an approximation for $${expr}$, giving your answer to 5 decimal places.`,
   parts:[{label:'(a)',a:{type:'expr',expr:seriesExpr(cs),show:seriesTex(cs)}},{label:'(b)',a:{type:'num',value:est,dp:5,show:MX.fixed(est,5)}}],
   hint:'For (b), check that x = 0.01 makes the bracket equal to the number under the root.',
   steps:[['Expand',T`$${seriesTex(cs)}$`],['Substitute',T`$1 ${sg(k,'x')} = ${target}$ when $x = 0.01$`],['Evaluate',T`$${num(est,7)} = ${MX.fixed(est,5)}$ to 5 d.p. (a calculator gives $${num(target**n.value,7)}$)`]]};
 }},
 {id:'partial-expand',name:'Partial fractions, then expand',marks:6,booklet:['binomR'],gen(r){
  const A=r.nz(-4,4),B=r.nz(-4,4),p=r.pick([1,-1,2,-2]),q=r.pick([1,-1,2,-2,3,-3]);if(p===q)return this.gen(r);
  // A/(1 + px) + B/(1 + qx)
  const top=[A*q+B*p,A+B];
  const cs=[0,1,2].map(i=>F(A).mul(F(-p).pow(i)).add(F(B).mul(F(-q).pow(i))));
  return {q:T`$\mathrm{f}(x) = \dfrac{${poly(top)}}{(1 ${sg(p,'x')})(1 ${sg(q,'x')})}$. (a) Express $\mathrm{f}(x)$ as $\dfrac{A}{1 ${sg(p,'x')}} + \dfrac{B}{1 ${sg(q,'x')}}$. (b) Hence find the expansion of $\mathrm{f}(x)$ up to the term in $x^2$.`,
   parts:[{label:'(a) $A =$',a:{type:'num',value:A}},{label:'$B =$',a:{type:'num',value:B}},{label:'(b)',a:{type:'expr',expr:seriesExpr(cs),show:seriesTex(cs)}}],
   hint:'Find A and B by substitution. Then write each part as a negative power: A(1 + px)⁻¹.',
   steps:[['Partial fractions',T`$${poly(top)} \equiv A(1 ${sg(q,'x')}) + B(1 ${sg(p,'x')})$ gives $A = ${A}$, $B = ${B}$`],['Expand each part',T`$${A}(1 ${sg(p,'x')})^{-1} = ${seriesTex([0,1,2].map(i=>F(A).mul(F(-p).pow(i))))} + \ldots$ and $${B}(1 ${sg(q,'x')})^{-1} = ${seriesTex([0,1,2].map(i=>F(B).mul(F(-q).pow(i))))} + \ldots$`],['Add',T`$${seriesTex(cs)} + \ldots$`]]};
 }}
]});

/* ======================= 5. Radians ======================= */
mathsChapter({id:'p2-radians',unit:'pure2',year:2,num:5,title:'Radians',blurb:'Radian measure, arcs and sectors, small angles, solving in radians',spec:'5.1, 5.4',
learn:[
 {t:'note',h:'What a radian is',b:T`<p>One radian is the angle at the centre of a circle when the arc length equals the radius. A full turn is $2\pi$ radians, so $\pi \text{ rad} = 180°$.</p><table class="data"><tr><th>degrees</th><td>$30°$</td><td>$45°$</td><td>$60°$</td><td>$90°$</td><td>$180°$</td><td>$360°$</td></tr><tr><th>radians</th><td>$\frac{\pi}{6}$</td><td>$\frac{\pi}{4}$</td><td>$\frac{\pi}{3}$</td><td>$\frac{\pi}{2}$</td><td>$\pi$</td><td>$2\pi$</td></tr></table>`},
 {t:'formula',name:'Arc length and sector area (θ in radians)',tex:T`s = r\theta \qquad A = \tfrac{1}{2}r^2\theta`,mem:true},
 {t:'note',h:'Segments',b:T`<p>A segment is a sector minus the triangle: area $= \frac{1}{2}r^2\theta - \frac{1}{2}r^2\sin\theta = \frac{1}{2}r^2(\theta - \sin\theta)$.</p>`},
 {t:'formula',name:'Small angle approximations',book:'smallAngle'},
 {t:'explore',title:'Small angle approximations',params:[{id:'t',label:'θ (radians)',min:0.05,max:1.2,step:0.05,value:0.2}],view:[0,1.3,0,1.6],
  plot:p=>({fns:[{f:Math.sin},{f:x=>x,color:1,dash:true},{f:Math.cos,color:2},{f:x=>1-x*x/2,color:3,dash:true}],segs:[[p.t,0,p.t,1.6,'dash']],stepX:0.2,stepY:0.2,xLabel:'θ'}),
  readout:p=>T`$\sin ${num(p.t,2)} = ${num(Math.sin(p.t),4)}$ vs $\theta = ${num(p.t,2)}$ (error $${num(Math.abs(Math.sin(p.t)-p.t)/Math.sin(p.t)*100,2)}\%$)<br>$\cos ${num(p.t,2)} = ${num(Math.cos(p.t),4)}$ vs $1 - \frac{\theta^2}{2} = ${num(1-p.t*p.t/2,4)}$`,
  note:'The approximations are excellent for small θ and drift apart as θ grows.'},
 {t:'exam',b:'If a question gives angles in radians or mentions π, keep your calculator in RADIANS. Small angle approximations only work in radians.'}
],
types:[
 {id:'convert',name:'Degrees ↔ radians',marks:1,quick:true,gen(r){
  if(r.chance(.6)){const d=15*r.int(1,24),fr=F(d,180);
   return {q:T`Convert $${d}°$ to radians, giving your answer in terms of $\pi$.`,a:{type:'num',value:d*D,show:piTex(fr),typed:piTyped(fr),exact:true,ph:'e.g. 5π/6'},
    hint:'Multiply by π/180.',steps:[['Multiply by π/180',T`$${d} \times \frac{\pi}{180} = ${piTex(fr)}$`]]};}
  const fr=r.pick([F(5,6),F(7,4),F(2,3),F(5,3),F(3,2),F(7,6),F(11,6),F(5,12),F(3,4)]);
  return {q:T`Convert $${piTex(fr)}$ radians to degrees.`,a:{type:'num',value:fr.value*180,unit:'°'},
   hint:'Replace π by 180°.',steps:[['Replace π with 180°',T`$${piTex(fr).replace('\\pi','(180°)')} = ${num(fr.value*180,2)}°$`]]};
 }},
 {id:'arc-sector',name:'Arc length and sector area',marks:3,gen(r){
  const R=r.int(3,15);
  if(r.chance(.5)){const fr=r.pick([F(1,3),F(2,3),F(3,4),F(5,6),F(1,6),F(1,4),F(3,5)]),arc=F(R).mul(fr),area=F(R*R,2).mul(fr);
   return {q:T`A sector of a circle has radius $${R}$ cm and angle $${piTex(fr)}$ radians. Find, in terms of $\pi$, (a) the arc length and (b) the area of the sector.`,
    parts:[{label:'(a)',a:{type:'num',value:arc.value*Math.PI,show:piTex(arc),typed:piTyped(arc),unit:'cm'}},{label:'(b)',a:{type:'num',value:area.value*Math.PI,show:piTex(area),typed:piTyped(area),unit:'cm²'}}],
    hint:'Use the radian formulae for arc length and sector area.',
    steps:[['Arc',T`$s = r\theta = ${R} \times ${piTex(fr)} = ${piTex(arc)}$ cm`],['Area',T`$A = \tfrac{1}{2}(${R})^2 \times ${piTex(fr)} = ${piTex(area)}$ cm²`]]};}
  const th=r.int(3,25)/10,arc=R*th,area=R*R*th/2;
  return {q:T`A sector has radius $${R}$ cm and angle $${th}$ radians. Find (a) the perimeter of the sector and (b) its area.`,
   parts:[{label:'(a)',a:{type:'num',value:2*R+arc,unit:'cm'}},{label:'(b)',a:{type:'num',value:area,unit:'cm²'}}],
   hint:'The perimeter is the arc plus two radii.',
   steps:[['Arc',T`$s = ${R} \times ${th} = ${num(arc,3)}$`],['Perimeter',T`$${num(arc,3)} + 2(${R}) = ${num(2*R+arc,3)}$ cm`],['Area',T`$\tfrac{1}{2}(${R})^2(${th}) = ${num(area,3)}$ cm²`]]};
 }},
 {id:'find-angle',name:'Find the angle or radius',marks:3,gen(r){
  const R=r.int(4,12),th=r.int(4,25)/10,A=R*R*th/2;
  if(r.chance(.5))return {q:T`A sector of a circle of radius $${R}$ cm has area $${num(A,3)}$ cm². Find (a) the angle of the sector in radians and (b) its arc length.`,
   parts:[{label:'(a) $\\theta =$',a:{type:'num',value:th}},{label:'(b)',a:{type:'num',value:R*th,unit:'cm'}}],
   hint:'Rearrange the sector area formula for θ.',
   steps:[['Rearrange',T`$\theta = \dfrac{2A}{r^2} = \dfrac{2 \times ${num(A,3)}}{${R*R}} = ${th}$`],['Arc',T`$s = ${R} \times ${th} = ${num(R*th,3)}$ cm`]]};
  return {q:T`A sector has angle $${th}$ radians and area $${num(A,3)}$ cm². Find the radius.`,a:{type:'num',value:R,unit:'cm'},
   hint:'Rearrange the sector area formula for r.',
   steps:[['Rearrange',T`$r^2 = \dfrac{2A}{\theta} = \dfrac{2 \times ${num(A,3)}}{${th}} = ${R*R}$`],['Square root',T`$r = ${R}$ cm`]]};
 }},
 {id:'segment',name:'Area of a segment',marks:3,gen(r){
  const R=r.int(4,15),th=r.int(5,28)/10,area=R*R*(th-Math.sin(th))/2;
  return {q:T`A chord $AB$ subtends an angle of $${th}$ radians at the centre $O$ of a circle of radius $${R}$ cm. Find the area of the minor segment cut off by $AB$.`,a:{type:'num',value:area,unit:'cm²'},
   hint:'Segment = sector − triangle. The triangle has two sides r with angle θ between them.',
   steps:[['Sector',T`$\tfrac{1}{2}(${R})^2(${th}) = ${num(R*R*th/2,4)}$`],['Triangle',T`$\tfrac{1}{2}(${R})^2\sin ${th} = ${num(R*R*Math.sin(th)/2,4)}$`],['Subtract',T`$${sf(area,3)}$ cm²`]]};
 }},
 {id:'small-angle',name:'Small angle approximations',marks:3,booklet:['smallAngle'],gen(r){
  if(r.chance(.4)){
   const b=r.int(2,6),d=r.int(1,4),v=F(b*b,2*d);
   return {q:T`Use small angle approximations to find the limit of $\dfrac{1 - \cos ${b}\theta}{\theta\sin ${d===1?'':d}\theta}$ as $\theta \to 0$.`,a:{type:'num',value:v.value,show:v.tex(),typed:v.str()},
    hint:'Replace each trig function by its approximation, then simplify.',
    steps:[['Numerator',T`$1 - \left(1 - \frac{(${b}\theta)^2}{2}\right) = ${F(b*b,2).tex()}\theta^2$`],['Denominator',T`$\theta \times ${d===1?'':d}\theta = ${d===1?'':d}\theta^2$`],['Divide',T`$${v.tex()}$`]]};
  }
  const a=r.nz(-4,4),b=r.int(1,3),c=r.nz(-5,5),d=r.int(1,3),e=r.int(-3,3);
  const c0=F(a),c1=F(c*d+e),c2=F(-a*b*b,2);
  const term=(k,f,m)=>`${k===1?'':k===-1?'-':k}\\${f} ${m===1?'':m}\\theta`;
  const q=[term(a,'cos',b),term(c,'sin',d),e?term(e,'tan',1):''].filter(Boolean).join(' + ').replace(/\+ -/g,'- ');
  return {q:T`For small $\theta$ (in radians), find an approximation for $${q}$ in the form $p + q\theta + r\theta^2$.`,a:{type:'expr',vars:['theta'],expr:`(${c0.str()})+(${c1.str()})*theta+(${c2.str()})*theta^2`,show:terms([[c0,''],[c1,'\\theta'],[c2,'\\theta^2']]),ph:'e.g. 3 + 2θ - 6θ^2 (type θ as theta)'},
   hint:'Replace each trig function with its small angle approximation, remembering to replace θ by the whole multiple of θ.',
   steps:[['Approximate',T`$${a}\left(1 - \frac{(${b}\theta)^2}{2}\right) + ${c}(${d}\theta)${e?T` + ${e}\theta`:''}$`.replace(/\+ -/g,'- ')],['Collect terms',T`$${terms([[c0,''],[c1,'\\theta'],[c2,'\\theta^2']])}$`]]};
 }},
 {id:'solve-radians',name:'Solve trig equations in radians',marks:4,gen(r){
  const f=r.pick(['sin','cos','tan']),n=r.pick([1,2,2,3]);
  const vals={sin:[[F(1,2),'\\frac{1}{2}'],[F(-1,2),'-\\frac{1}{2}'],[Math.SQRT1_2,'\\frac{\\sqrt{2}}{2}'],[Math.sqrt(3)/2,'\\frac{\\sqrt{3}}{2}'],[-Math.sqrt(3)/2,'-\\frac{\\sqrt{3}}{2}']],tan:[[1,'1'],[-1,'-1'],[Math.sqrt(3),'\\sqrt{3}'],[1/Math.sqrt(3),'\\frac{1}{\\sqrt{3}}'],[-Math.sqrt(3),'-\\sqrt{3}']]};vals.cos=vals.sin;
  const [kv,ktex]=r.pick(vals[f]),k=kv instanceof MX.Frac?kv.value:kv;
  const hiPi=n===1?2:1,us=trigSolve(f,k,0,n*hiPi*180),xs=us.map(u=>u/n),frs=xs.map(degToPi);
  const fn='\\'+f,showT=frs.map(piTex).join(',\\ ');
  return {q:T`Solve $${fn} ${n===1?'':n}x = ${ktex}$ for $0 \le x < ${hiPi===2?'2\\pi':'\\pi'}$, giving exact answers in terms of $\pi$.`,a:{type:'list',values:xs.map(d=>d*D),show:showT,typed:frs.map(piTyped).join(', '),ph:'e.g. π/6, 5π/6'},
   hint:n===1?'Find the principal value, then use the symmetry of the graph to find the others in range.':T`Let $u = ${n}x$ and multiply the range by ${n} first.`,
   steps:[...(n===1?[]:[['Substitute',T`$u = ${n}x$, so $0 \le u < ${n*hiPi}\pi$`]]),['Solve for '+(n===1?'x':'u'),T`$${n===1?'x':'u'} = ${us.map(u=>piTex(degToPi(u))).join(',\\ ')}$`],...(n===1?[]:[['Divide by '+n,T`$x = ${showT}$`]])]};
 }}
]});

/* ======================= 6. Trigonometric functions ======================= */
const RECIP={
 sec:{30:['\\frac{2\\sqrt{3}}{3}','2√3/3'],45:['\\sqrt{2}','√2'],60:['2','2'],of:'cos'},
 cosec:{30:['2','2'],45:['\\sqrt{2}','√2'],60:['\\frac{2\\sqrt{3}}{3}','2√3/3'],of:'sin'},
 cot:{30:['\\sqrt{3}','√3'],45:['1','1'],60:['\\frac{\\sqrt{3}}{3}','√3/3'],of:'tan'}
};
const POS={sin:[1,2],cos:[1,4],tan:[1,3]};
const fnTex=f=>f==='cosec'?'\\operatorname{cosec}':'\\'+f;
const ARC={
 arcsin:[[ '\\frac{1}{2}',F(1,6)],['-\\frac{1}{2}',F(-1,6)],['\\frac{\\sqrt{3}}{2}',F(1,3)],['-\\frac{\\sqrt{2}}{2}',F(-1,4)],['1',F(1,2)],['-1',F(-1,2)]],
 arccos:[['\\frac{1}{2}',F(1,3)],['-\\frac{1}{2}',F(2,3)],['\\frac{\\sqrt{3}}{2}',F(1,6)],['-\\frac{\\sqrt{2}}{2}',F(3,4)],['0',F(1,2)],['-1',F(1)]],
 arctan:[['1',F(1,4)],['-1',F(-1,4)],['\\sqrt{3}',F(1,3)],['-\\frac{1}{\\sqrt{3}}',F(-1,6)]]
};
mathsChapter({id:'p2-trig-functions',unit:'pure2',year:2,num:6,title:'Trigonometric functions',blurb:'sec, cosec, cot, their identities, and the inverse trig functions',spec:'5.3, 5.5',
learn:[
 {t:'formula',name:'Reciprocal functions',tex:T`\sec x = \frac{1}{\cos x} \qquad \operatorname{cosec} x = \frac{1}{\sin x} \qquad \cot x = \frac{1}{\tan x} = \frac{\cos x}{\sin x}`,mem:true},
 {t:'note',h:'Graphs',b:T`<p>$y = \sec x$ has asymptotes where $\cos x = 0$ and never lies between $-1$ and $1$. Same for $\operatorname{cosec} x$ where $\sin x = 0$. $y = \cot x$ has asymptotes where $\tan x = 0$ ($x = 0, 180°, \ldots$).</p>`},
 {t:'explore',title:'Reciprocal graphs (degrees)',params:[{id:'f',label:'0 sec, 1 cosec, 2 cot',min:0,max:2,step:1,value:0}],view:[-360,360,-4,4],
  plot:p=>{const k=Math.round(p.f),base=[x=>Math.cos(x*D),x=>Math.sin(x*D),x=>Math.tan(x*D)][k];return {fns:[{f:base,color:1,dash:true},{f:x=>1/base(x),n:800}],stepX:90,stepY:1};},
  readout:p=>['Solid $y = \\sec x$, dashed $y = \\cos x$','Solid $y = \\operatorname{cosec} x$, dashed $y = \\sin x$','Solid $y = \\cot x$, dashed $y = \\tan x$'][Math.round(p.f)],
  note:'Where the dashed curve crosses zero, the reciprocal has an asymptote. Where the dashed curve is ±1, they touch.'},
 {t:'formula',name:'Pythagorean identities',tex:T`1 + \tan^2 x \equiv \sec^2 x \qquad 1 + \cot^2 x \equiv \operatorname{cosec}^2 x`,mem:true},
 {t:'note',h:'Inverse trig functions',b:T`<p>To have an inverse, each function is restricted to a one-to-one section:</p><ul><li>$\arcsin x$: domain $-1 \le x \le 1$, range $-\frac{\pi}{2} \le y \le \frac{\pi}{2}$</li><li>$\arccos x$: domain $-1 \le x \le 1$, range $0 \le y \le \pi$</li><li>$\arctan x$: domain all real $x$, range $-\frac{\pi}{2} < y < \frac{\pi}{2}$</li></ul>`},
 {t:'tip',b:'To solve equations mixing tan² and sec (or cot² and cosec), use the identities to get a quadratic in one function.'}
],
types:[
 {id:'exact-recip',name:'Exact values of sec, cosec, cot',marks:2,quick:true,gen(r){
  const f=r.pick(['sec','cosec','cot']),ref=r.pick([30,45,60]),quad=r.int(1,4),angle=[0,ref,180-ref,180+ref,360-ref][quad];
  const sign=POS[RECIP[f].of].includes(quad)?1:-1,[tex,typed]=RECIP[f][ref],radians=r.chance(.5);
  const angTex=radians?piTex(F(angle,180)):angle+'°';
  const base=RECIP[f].of,value=sign/Math[base](ref*D);
  return {q:T`Find the exact value of $${fnTex(f)} ${angTex}$.`,a:{type:'num',value,show:(sign<0?'-':'')+tex,typed:(sign<0?'-':'')+typed,exact:true},
   hint:T`Write it as one over $${'\\'+base}$, find that exact value, then flip.`,
   steps:[['Reciprocal',T`$${fnTex(f)} ${angTex} = \dfrac{1}{${'\\'+base} ${angTex}}$`],['Reference angle and sign',T`Reference angle $${ref}°$; ${base} is ${sign>0?'positive':'negative'} in quadrant ${quad}`],['Value',T`$${(sign<0?'-':'')+tex}$`]]};
 }},
 {id:'solve-recip',name:'Solve sec x = k (and friends)',marks:3,gen(r){
  const f=r.pick(['sec','cosec','cot']),k=f==='cot'?r.pick([-1,1])*r.pick([0.5,2,3,1.5,0.8]):r.pick([-1,1])*r.pick([1.5,2.5,3,1.2,4,1.25]);
  const base=RECIP[f].of,sols=trigSolve(base,1/k,0,360);
  return {q:T`Solve $${fnTex(f)} x = ${k}$ for $0° \le x < 360°$, giving your answers to 1 decimal place.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:'Flip both sides to get an equation in sin, cos or tan.',
   steps:[['Reciprocal',T`$${'\\'+base} x = \dfrac{1}{${k}} = ${num(1/k,4)}$`],['Solve',T`$x = ${degList(sols)}$`]]};
 }},
 {id:'identity-quadratic',name:'Solve using 1 + tan² x ≡ sec² x',marks:5,gen(r){
  const useSec=r.chance(.5),f=useSec?'sec':'cosec',sq=useSec?'\\tan^2 x':'\\cot^2 x',base=useSec?'cos':'sin',fn=fnTex(f)+' x';
  const pool=[F(2),F(-2),F(1),F(-1),F(3,2),F(1,2),F(-1,2),F(3),F(-3)];
  let r1,r2;do{r1=r.pick(pool);r2=r.pick(pool);}while(r1.eq(r2)||(Math.abs(r1.value)<1&&Math.abs(r2.value)<1));
  const A=r1.d*r2.d,B=-(r1.d*r2.n+r2.d*r1.n),C=r1.n*r2.n;
  const sols=[r1,r2].flatMap(v=>Math.abs(v.value)<1?[]:trigSolve(base,1/v.value,0,360)).sort((a,b)=>a-b);
  const fac=v=>'('+(v.d===1?'':v.d)+fn+' '+sg(-v.n)+')';
  return {q:T`Solve $${terms([[A,sq],[B,fn],[A+C,'']])} = 0$ for $0° \le x < 360°$, giving your answers to 1 decimal place where necessary.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:T`Replace $${sq.replace(' x','')}$ using a Pythagorean identity to get a quadratic in $${fn}$.`,
   steps:[['Use the identity',T`$${A===1?'':A}(${fn.replace(' x','^2 x')} - 1) ${sg(B,fn)} ${sg(A+C)} = 0$`],['Quadratic',T`$${terms([[A,fn.replace(' x','^2 x')],[B,fn],[C,'']])} = 0 \Rightarrow ${fac(r1)}${fac(r2)} = 0$`],['Solve each',[r1,r2].map(v=>Math.abs(v.value)<1?T`$${fn} = ${v.tex()}$ is impossible`:T`$${fn} = ${v.tex()} \Rightarrow ${'\\'+base} x = ${F(v.d,v.n).tex()}$`).join('; ')],['Solutions',T`$x = ${degList(sols)}$`]]};
 }},
 {id:'given-tan',name:'Given tan θ, find sec θ',marks:3,gen(r){
  const p=r.nz(1,7),q=r.int(1,7),quad=r.int(1,4);if(gcd(p,q)!==1)return this.gen(r);
  const tanV=F(quad===1||quad===3?p:-p,q),cosNeg=quad===2||quad===3,s2=p*p+q*q,sec=(cosNeg?-1:1)*Math.sqrt(s2)/q;
  const sr=surd(s2),g=gcd(sr.k,q),K=sr.k/g,Dn=q/g;
  const tex=(cosNeg?'-':'')+(sr.n===1?F(sr.k,q).tex():Dn===1?surdTex(K,sr.n):T`\frac{${surdTex(K,sr.n)}}{${Dn}}`);
  const typed=(cosNeg?'-':'')+(sr.n===1?F(sr.k,q).str():(K===1?'':K)+'√'+sr.n+(Dn===1?'':'/'+Dn));
  const range=['','0° < \\theta < 90°','90° < \\theta < 180°','180° < \\theta < 270°','270° < \\theta < 360°'][quad];
  return {q:T`Given that $\tan\theta = ${tanV.tex()}$ and $${range}$, find the exact value of $\sec\theta$.`,a:{type:'num',value:sec,show:tex,typed,exact:true},
   hint:'Use the identity linking tan² and sec², then pick the sign from the quadrant (sec has the same sign as cos).',
   steps:[['Identity',T`$\sec^2\theta = 1 + \left(${tanV.tex()}\right)^2 = \frac{${s2}}{${q*q}}$`],['Square root',T`$\sec\theta = \pm\frac{${sqrtTex(s2)}}{${q}}$`],['Sign',T`cos is ${cosNeg?'negative':'positive'} in quadrant ${quad}, so $\sec\theta = ${tex}$`]]};
 }},
 {id:'inverse-values',name:'Exact values of arcsin, arccos, arctan',marks:1,quick:true,gen(r){
  const f=r.pick(['arcsin','arccos','arctan']),[arg,fr]=r.pick(ARC[f]);
  return {q:T`Find the exact value of $${'\\'+f}\left(${arg}\right)$ in radians.`,a:{type:'num',value:fr.value*Math.PI,show:piTex(fr),typed:piTyped(fr),ph:'e.g. π/3'},
   hint:T`Find the angle in the range of $${'\\'+f}$ whose ${f.slice(3)} is the given value.`,
   steps:[['Range',f==='arccos'?T`$0 \le y \le \pi$`:f==='arcsin'?T`$-\frac{\pi}{2} \le y \le \frac{\pi}{2}$`:T`$-\frac{\pi}{2} < y < \frac{\pi}{2}$`],['Angle',T`$${'\\'+f.slice(3)}\left(${piTex(fr)}\right) = ${arg}$, so the answer is $${piTex(fr)}$`]]};
 }},
 {id:'inverse-range',name:'Domain and range of inverse trig functions',marks:1,quick:true,gen(r){
  const f=r.pick(['arcsin','arccos','arctan']),askRange=f==='arctan'||r.chance(.6);
  const R={arcsin:T`$-\frac{\pi}{2} \le y \le \frac{\pi}{2}$`,arccos:T`$0 \le y \le \pi$`,arctan:T`$-\frac{\pi}{2} < y < \frac{\pi}{2}$`};
  const opts=askRange?[R[f],...Object.entries(R).filter(([k])=>k!==f).map(([,v])=>v),T`$0 \le y \le 2\pi$`]:[T`$-1 \le x \le 1$`,T`$0 \le x \le \pi$`,T`$x \in \mathbb{R}$`,T`$-\frac{\pi}{2} \le x \le \frac{\pi}{2}$`];
  return {q:T`What is the ${askRange?'range':'domain'} of $y = ${'\\'+f} x$?`,a:{type:'mc',options:opts,correct:0},
   hint:askRange?'Each inverse takes the “principal” section of the original graph that passes through the most useful angles.':'The input to arcsin or arccos is a sine or cosine value.',
   steps:[['Answer',opts[0]]]};
 }}
]});
})();
