/* Pure Year 1, chapters 10–14: trig identities and equations, vectors, differentiation, integration, exponentials and logarithms. */
(function(){
'use strict';
const {F,num,sf,terms,poly,sg,lin,surd,surdTex,gcd}=MX;
const T=String.raw;
const D=Math.PI/180;
const bracket=t=>String(t).startsWith('-')?'('+t+')':String(t);
const sqrtTex=n=>{const s=surd(n);return surdTex(s.k,s.n);};
const sqrtTyped=n=>{const s=surd(n);return s.n===1?String(s.k):(s.k===1?'':s.k)+'√'+s.n;};
const deg=v=>num(v,1)+'°';
const degList=vs=>vs.map(deg).join(',\\ ');

/* ======================= 10. Trigonometric identities and equations ======================= */
// All solutions of f(u) = k with lo ≤ u < hi (degrees).
function trigSolve(f,k,lo,hi){
 let base,period;
 if(f==='sin'){if(Math.abs(k)>1+1e-12)return [];const a=Math.asin(Math.max(-1,Math.min(1,k)))/D;base=[a,180-a];period=360;}
 else if(f==='cos'){if(Math.abs(k)>1+1e-12)return [];const a=Math.acos(Math.max(-1,Math.min(1,k)))/D;base=[a,-a];period=360;}
 else{base=[Math.atan(k)/D];period=180;}
 const out=[];
 for(const b of base)for(let n=-12;n<=12;n++){const v=b+n*period;if(v>=lo-1e-7&&v<hi-1e-7&&!out.some(o=>Math.abs(o-v)<1e-6))out.push(Math.abs(v)<1e-9?0:v);}
 return out.sort((a,b)=>a-b);
}
const SECOND={sin:'180° - \\alpha',cos:'360° - \\alpha',tan:'\\alpha + 180°'};
const PERIOD={sin:360,cos:360,tan:180};
const EXACT_VALUES={
 sin:{30:['\\frac{1}{2}','1/2'],45:['\\frac{\\sqrt{2}}{2}','√2/2'],60:['\\frac{\\sqrt{3}}{2}','√3/2']},
 cos:{30:['\\frac{\\sqrt{3}}{2}','√3/2'],45:['\\frac{\\sqrt{2}}{2}','√2/2'],60:['\\frac{1}{2}','1/2']},
 tan:{30:['\\frac{\\sqrt{3}}{3}','√3/3'],45:['1','1'],60:['\\sqrt{3}','√3']}
};
const POSITIVE={sin:[1,2],cos:[1,4],tan:[1,3]};
// '(2\sin x - 1)' style factor for root p/q of a quadratic in fn
function trigFactor(r,fn){r=F(r);if(r.n===0)return fn;return '('+(r.d===1?'':r.d)+fn+' '+sg(-r.n)+')';}
function trigFactorised(r1,r2,fn){const a=trigFactor(r1,fn),b=trigFactor(r2,fn);return a===fn?a+b:b===fn?b+a:a+b;}
mathsChapter({id:'p1-trig-identities',unit:'pure1',year:1,num:10,title:'Trigonometric identities and equations',blurb:'Exact values, the unit circle, identities and solving trig equations',spec:'5.3, 5.5, 5.7',
learn:[
 {t:'note',h:'Exact values',b:T`<p>Learn these: they come from the equilateral triangle and the isosceles right-angled triangle.</p><table class="data"><tr><th></th><th>$30°$</th><th>$45°$</th><th>$60°$</th></tr><tr><th>$\sin$</th><td>$\frac{1}{2}$</td><td>$\frac{\sqrt{2}}{2}$</td><td>$\frac{\sqrt{3}}{2}$</td></tr><tr><th>$\cos$</th><td>$\frac{\sqrt{3}}{2}$</td><td>$\frac{\sqrt{2}}{2}$</td><td>$\frac{1}{2}$</td></tr><tr><th>$\tan$</th><td>$\frac{\sqrt{3}}{3}$</td><td>$1$</td><td>$\sqrt{3}$</td></tr></table>`},
 {t:'note',h:'The unit circle and CAST',b:T`<p>For a point on the unit circle at angle $\theta$ from the positive $x$-axis, $\cos\theta$ is the $x$-coordinate and $\sin\theta$ is the $y$-coordinate. That tells you the signs in each quadrant: <b>A</b>ll positive (0°–90°), <b>S</b>in positive (90°–180°), <b>T</b>an positive (180°–270°), <b>C</b>os positive (270°–360°).</p><p>To find $\sin 210°$: the reference angle is $30°$, and in the third quadrant sin is negative, so $\sin 210° = -\frac{1}{2}$.</p>`},
 {t:'explore',title:'The unit circle',params:[{id:'t',label:'θ (degrees)',min:0,max:360,step:5,value:30}],view:[-1.84,1.84,-1.3,1.3],
  plot:p=>{const c=Math.cos(p.t*D),s=Math.sin(p.t*D);return {param:[{x:u=>Math.cos(u),y:u=>Math.sin(u),t:[0,2*Math.PI]}],segs:[[0,0,c,s],[c,0,c,s,'dash']],pts:[[c,s,'P'],[Math.cos((180-p.t)*D),Math.sin((180-p.t)*D),'same sin'],[Math.cos(-p.t*D),Math.sin(-p.t*D),'same cos']],stepX:0.5,stepY:0.5};},
  readout:p=>{const c=Math.cos(p.t*D),s=Math.sin(p.t*D);return T`$\sin ${p.t}° = ${num(s,3)}$, $\cos ${p.t}° = ${num(c,3)}$`+(Math.abs(c)>1e-9?T`, $\tan ${p.t}° = ${num(s/c,3)}$`:T`, $\tan ${p.t}°$ is undefined`)+T`<br>Same sine at $${(540-p.t)%360}°$; same cosine at $${(360-p.t)%360}°$`;},
  note:'Drag θ round the circle and watch the signs change in each quadrant.'},
 {t:'formula',name:'Tan identity',tex:T`\tan\theta \equiv \frac{\sin\theta}{\cos\theta}`,mem:true},
 {t:'formula',name:'Pythagorean identity',tex:T`\sin^2\theta + \cos^2\theta \equiv 1`,mem:true},
 {t:'note',h:'Solving trig equations',b:T`<ol><li>Rearrange to $\sin x = k$, $\cos x = k$ or $\tan x = k$.</li><li>Use your calculator for the principal value $\alpha$.</li><li>Find the second solution: $180° - \alpha$ for sin, $360° - \alpha$ for cos, $\alpha + 180°$ for tan.</li><li>Add or subtract $360°$ ($180°$ for tan) to find every solution in the range.</li></ol><p>For $\sin 2x = k$, let $u = 2x$ and <b>double the range</b> first. For $\sin(x + 30°) = k$, let $u = x + 30°$ and <b>shift the range</b>.</p>`},
 {t:'trap',b:T`Never divide both sides by $\sin x$ or $\cos x$: you lose the solutions where it equals zero. Factorise instead.`},
 {t:'exam',b:'Questions that say “hence” want you to use the identity from the part before. Give angles to 1 d.p. unless they are exact.'}
],
types:[
 {id:'exact-values',name:'Exact values',marks:2,quick:true,gen(r){
  const f=r.pick(['sin','cos','tan']),ref=r.pick([30,45,60]),quad=r.int(1,4);
  const angle=[0,ref,180-ref,180+ref,360-ref][quad],fn='\\'+f;
  const sign=POSITIVE[f].includes(quad)?1:-1;
  const [tex,typed]=EXACT_VALUES[f][ref];
  const value=sign*Math[f](ref*D);
  return {q:T`Find the exact value of $${fn} ${angle}°$.`,a:{type:'num',value,show:(sign<0?'-':'')+tex,typed:(sign<0?'-':'')+typed,exact:true,ph:'e.g. -√3/2'},
   hint:'Find the reference angle (the acute angle to the x-axis), then use CAST for the sign.',
   steps:[['Reference angle',T`$${angle}°$ is in quadrant ${quad}, so the reference angle is $${ref}°$`],['Sign (CAST)',`${f} is ${sign>0?'positive':'negative'} in quadrant ${quad}`],['Value',T`$${fn} ${angle}° = ${sign<0?'-':''}${tex}$`]]};
 }},
 {id:'given-ratio',name:'Use one ratio to find another',marks:3,gen(r){
  if(r.chance(.4)){
   const [a,b,c]=r.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]);
   const quad=r.pick([2,3,4]);
   const sinV=F(quad===2?a:-a,c),cosV=F(quad===4?b:-b,c),tanV=F(sinV.n*cosV.d,sinV.d*cosV.n);
   const range=quad===2?'90° < \\theta < 180°':quad===3?'180° < \\theta < 270°':'270° < \\theta < 360°';
   return {q:T`Given that $\sin\theta = ${sinV.tex()}$ and $${range}$, find the exact value of $\tan\theta$.`,a:{type:'num',value:tanV.value,show:tanV.tex(),typed:tanV.str(),exact:true},
    hint:'Find cos θ first using the Pythagorean identity, choosing its sign from the quadrant.',
    steps:[['Find cos²θ',T`$\cos^2\theta = 1 - \left(${sinV.tex()}\right)^2 = \frac{${b*b}}{${c*c}}$`],['Choose the sign',T`In quadrant ${quad}, cos is ${cosV.n>0?'positive':'negative'}: $\cos\theta = ${cosV.tex()}$`],['Divide',T`$\tan\theta = \dfrac{\sin\theta}{\cos\theta} = ${tanV.tex()}$`]]};
  }
  let c,a;do{c=r.int(3,9);a=r.int(1,c-1);}while(gcd(a,c)!==1||Number.isInteger(Math.sqrt(c*c-a*a)));
  const givenSin=r.chance(.5),s=surd(c*c-a*a),g=gcd(s.k,c),K=s.k/g,Dn=c/g;
  const obtuse=givenSin;// sin given with obtuse angle → cos negative; cos given with 270–360 → sin negative
  const tex=T`-\frac{${K===1?'':K}\sqrt{${s.n}}}{${Dn}}`,typed=`-${K===1?'':K}√${s.n}/${Dn}`,value=-Math.sqrt(c*c-a*a)/c;
  const given=givenSin?'\\sin':'\\cos',want=givenSin?'\\cos':'\\sin';
  return {q:T`Given that $${given}\theta = \frac{${a}}{${c}}$ and that $\theta$ is ${obtuse?'obtuse':T`reflex with $270° < \theta < 360°$`}, find the exact value of $${want}\theta$.`,a:{type:'num',value,show:tex,typed,exact:true,ph:'e.g. -√5/3'},
   hint:'Use the Pythagorean identity, then decide the sign from the quadrant θ is in.',
   steps:[['Pythagorean identity',T`$${want}^2\theta = 1 - \left(\frac{${a}}{${c}}\right)^2 = \frac{${c*c-a*a}}{${c*c}}$`],['Square root',T`$${want}\theta = \pm\frac{${sqrtTex(c*c-a*a)}}{${c}}$`],['Choose the sign',T`$\theta$ is in quadrant ${obtuse?2:4}, where $${want}$ is negative: $${want}\theta = ${tex}$`]]};
 }},
 {id:'solve-basic',name:'Solve sin x = k, cos x = k, tan x = k',marks:3,quick:true,gen(r){
  const f=r.pick(['sin','cos','tan']);let k;
  if(f==='tan')k=r.pick([-1,1])*r.pick([0.4,0.7,1.5,2,2.5,3,0.6,1.8]);else k=r.pick([-1,1])*r.pick([0.2,0.3,0.4,0.6,0.7,0.8,0.9,0.35,0.45,0.65]);
  const wide=r.chance(.3),[lo,hi]=wide?[-180,180]:[0,360];
  const sols=trigSolve(f,k,lo,hi),alpha=f==='sin'?Math.asin(k)/D:f==='cos'?Math.acos(k)/D:Math.atan(k)/D;
  const fn='\\'+f;
  return {q:T`Solve $${fn} x = ${k}$ for $${lo}° \le x < ${hi}°$, giving your answers to 1 decimal place.`,a:{type:'list',values:sols,dp:1,show:degList(sols),ph:'e.g. 23.6, 156.4'},
   hint:'Find the calculator value first, then the second solution, then add or subtract the period to land in range.',
   steps:[['Principal value',T`$\alpha = ${fn}^{-1}(${k}) = ${deg(alpha)}$`],['Second solution',T`$${SECOND[f]} = ${deg(f==='sin'?180-alpha:f==='cos'?360-alpha:alpha+180)}$`],['Adjust by '+PERIOD[f]+'°',T`Solutions in range: $x = ${degList(sols)}$`]]};
 }},
 {id:'solve-multiple',name:'Solve sin nx = k',marks:4,gen(r){
  const f=r.pick(['sin','cos','tan']),n=r.pick([2,2,3]);
  const k=f==='tan'?r.pick([-1,1])*r.pick([0.5,1.2,2,3]):r.pick([-1,1])*r.pick([0.3,0.4,0.6,0.7,0.8,0.25,0.55]);
  const hi=n===3?180:r.pick([180,360]);
  const us=trigSolve(f,k,0,n*hi),sols=us.map(u=>u/n),fn='\\'+f;
  return {q:T`Solve $${fn} ${n}x = ${k}$ for $0° \le x < ${hi}°$, giving your answers to 1 decimal place.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:T`Let $u = ${n}x$ and change the range for $u$ before you solve.`,
   steps:[['Substitute',T`Let $u = ${n}x$, so $0° \le u < ${n*hi}°$`],['Solve for u',T`$${fn} u = ${k}$ gives $u = ${degList(us)}$`],['Divide by '+n,T`$x = ${degList(sols)}$`]]};
 }},
 {id:'solve-shift',name:'Solve sin(x + α) = k',marks:4,gen(r){
  const f=r.pick(['sin','cos','tan']),al=r.pick([20,30,40,45,60,70])*r.pick([1,-1]);
  const k=f==='tan'?r.pick([-1,1])*r.pick([0.5,1.2,2,3]):r.pick([-1,1])*r.pick([0.3,0.4,0.6,0.7,0.8,0.25,0.55]);
  const us=trigSolve(f,k,al,360+al),sols=us.map(u=>u-al).map(v=>Math.abs(v)<1e-9?0:v),fn='\\'+f;
  return {q:T`Solve $${fn}(x ${al>0?'+':'-'} ${Math.abs(al)}°) = ${k}$ for $0° \le x < 360°$, giving your answers to 1 decimal place.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:T`Let $u = x ${al>0?'+':'-'} ${Math.abs(al)}°$ and shift the range by the same amount.`,
   steps:[['Substitute',T`Let $u = x ${al>0?'+':'-'} ${Math.abs(al)}°$, so $${al}° \le u < ${360+al}°$`],['Solve for u',T`$${fn} u = ${k}$ gives $u = ${degList(us)}$`],['Undo the shift',T`$x = u ${al>0?'-':'+'} ${Math.abs(al)}° = ${degList(sols)}$`]]};
 }},
 {id:'solve-quadratic',name:'Quadratic in sin x or cos x',marks:4,gen(r){
  const f=r.pick(['sin','cos']),fn='\\'+f+' x';
  const pool=[F(-1),F(-1,2),F(0),F(1,2),F(1),F(2),F(-2),F(3,2),F(3)];
  let r1,r2;do{r1=r.pick(pool);r2=r.pick(pool);}while(r1.eq(r2)||(Math.abs(r1.value)>1&&Math.abs(r2.value)>1));
  const A=r1.d*r2.d,B=-(r1.d*r2.n+r2.d*r1.n),C=r1.n*r2.n;
  const sq=fn.replace(' x','^2 x');
  const sols=[...trigSolve(f,r1.value,0,360),...trigSolve(f,r2.value,0,360)].sort((a,b)=>a-b);
  const why=[r1,r2].map(v=>Math.abs(v.value)>1?T`$${fn} = ${v.tex()}$ has no solutions (it is outside $-1$ to $1$)`:T`$${fn} = ${v.tex()}$ gives $x = ${degList(trigSolve(f,v.value,0,360))}$`).join('; ');
  return {q:T`Solve $${terms([[A,sq],[B,fn],[C,'']])} = 0$ for $0° \le x < 360°$.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:T`Treat it as a quadratic in $${fn}$: factorise it like $${terms([[A,'s^2'],[B,'s'],[C,'']])} = 0$.`,
   steps:[['Factorise',T`$${trigFactorised(r1,r2,fn)} = 0$`],['Solve each factor',why],['All solutions',T`$x = ${degList(sols)}$`]]};
 }},
 {id:'solve-identity',name:'Use an identity, then solve',marks:5,gen(r){
  const kind=r.int(0,2);
  if(kind===2){
   const p=r.nz(-5,5),q=r.nz(-5,5);if(Math.abs(p)===Math.abs(q)&&r.chance(.5))return this.gen(r);
   const k=q/p,sols=trigSolve('tan',k,0,360);
   return {q:T`Solve $${terms([[p,'\\sin x']])} = ${terms([[q,'\\cos x']])}$ for $0° \le x < 360°$, giving your answers to 1 decimal place.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
    hint:'Divide both sides by cos x to get a tan equation (cos x = 0 is not a solution here).',
    steps:[['Divide by cos x',T`$${p}\tan x = ${q}$, so $\tan x = ${F(q,p).tex()}$`],['Principal value',T`$x = ${deg(Math.atan(k)/D)}$`],['Add 180°',T`$x = ${degList(sols)}$`]]};
  }
  const f=kind===0?'sin':'cos',other=kind===0?'cos':'sin',fn='\\'+f+' x',on='\\'+other+'^2 x';
  const pool=[F(-1),F(-1,2),F(1,2),F(1),F(2),F(-2),F(3,2),F(0)];
  let r1,r2;do{r1=r.pick(pool);r2=r.pick(pool);}while(r1.eq(r2)||(Math.abs(r1.value)>1&&Math.abs(r2.value)>1));
  const A=r1.d*r2.d,B=-(r1.d*r2.n+r2.d*r1.n),C=r1.n*r2.n;
  const sols=[...trigSolve(f,r1.value,0,360),...trigSolve(f,r2.value,0,360)].sort((a,b)=>a-b);
  const rhs=terms([[B,fn],[A+C,'']]);
  const why=[r1,r2].map(v=>Math.abs(v.value)>1?T`$${fn} = ${v.tex()}$: no solutions`:T`$${fn} = ${v.tex()}$ gives $x = ${degList(trigSolve(f,v.value,0,360))}$`).join('; ');
  return {q:T`Solve $${A===1?'':A}${on} = ${rhs}$ for $0° \le x < 360°$.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:T`Use the Pythagorean identity to write everything in terms of $${fn}$, then solve the quadratic.`,
   steps:[['Replace '+other+'²x',T`$${A===1?'':A}(1 - ${'\\'+f}^2 x) = ${rhs}$`],['Rearrange to a quadratic',T`$${terms([[A,'\\'+f+'^2 x'],[B,fn],[C,'']])} = 0$`],['Factorise',T`$${trigFactorised(r1,r2,fn)} = 0$`],['Solve',why],['All solutions',T`$x = ${degList(sols)}$`]]};
 }}
]});

/* ======================= 11. Vectors ======================= */
const vecTex=(x,y)=>terms([[x,'\\mathbf{i}'],[y,'\\mathbf{j}']]);
const vecExpr=(x,y)=>`(${x})*i+(${y})*j`;
const colTex=(x,y)=>T`\begin{pmatrix} ${x} \\ ${y} \end{pmatrix}`;
const angleWithI=(x,y)=>Math.acos(x/Math.hypot(x,y))/D;
mathsChapter({id:'p1-vectors',unit:'pure1',year:1,num:11,title:'Vectors',blurb:'Magnitude, direction, position vectors and geometry in 2D',spec:'10.1–10.5',
learn:[
 {t:'note',h:'What a vector is',b:T`<p>A vector has a <b>size</b> (magnitude) and a <b>direction</b>. In 2D we write it using the unit vectors $\mathbf{i}$ (one unit right) and $\mathbf{j}$ (one unit up), or as a column vector:</p><p>$$3\mathbf{i} - 4\mathbf{j} = ${colTex(3,-4)}$$</p><p>Add and subtract vectors component by component. Multiplying by a scalar stretches the vector; a negative scalar reverses it.</p>`},
 {t:'formula',name:'Magnitude of a vector',tex:T`|x\mathbf{i} + y\mathbf{j}| = \sqrt{x^2 + y^2}`,mem:true},
 {t:'note',h:'Direction and unit vectors',b:T`<p>The angle with $\mathbf{i}$ comes from right-angled trig: sketch the vector and use $\tan^{-1}$ on the components, then adjust for the quadrant.</p><p>A <b>unit vector</b> has magnitude 1. To get one in the direction of $\mathbf{a}$, divide by $|\mathbf{a}|$: $\hat{\mathbf{a}} = \dfrac{\mathbf{a}}{|\mathbf{a}|}$.</p>`},
 {t:'note',h:'Position vectors and geometry',b:T`<p>The position vector of $A$ is $\overrightarrow{OA} = \mathbf{a}$. To go from $A$ to $B$: $\overrightarrow{AB} = \mathbf{b} - \mathbf{a}$.</p><p>Two vectors are <b>parallel</b> if one is a scalar multiple of the other. If $P$ divides $AB$ in the ratio $m : n$, then $\overrightarrow{AP} = \frac{m}{m + n}\overrightarrow{AB}$.</p>`},
 {t:'explore',title:'Adding vectors',params:[{id:'ax',label:'a: i-component',min:-4,max:4,value:3},{id:'ay',label:'a: j-component',min:-4,max:4,value:1},{id:'bx',label:'b: i-component',min:-4,max:4,value:-1},{id:'by',label:'b: j-component',min:-4,max:4,value:3}],view:[-8,8,-6,6],
  plot:p=>{const {ax,ay,bx,by}=p;return {segs:[[0,0,ax,ay],[ax,ay,ax+bx,ay+by],[0,0,ax+bx,ay+by,'dash']],pts:[[ax,ay,'a'],[ax+bx,ay+by,'a + b']],stepX:2,stepY:2};},
  readout:p=>{const {ax,ay,bx,by}=p,sx=ax+bx,sy=ay+by;return T`$\mathbf{a} + \mathbf{b} = ${vecTex(sx,sy)}$<br>$|\mathbf{a} + \mathbf{b}| = \sqrt{${sx*sx+sy*sy}} = ${num(Math.hypot(sx,sy),3)}$`+(sx||sy?T`<br>angle with $\mathbf{i}$: $${num(angleWithI(sx,sy),1)}°$`:'');},
  note:'Vectors add “nose to tail”: follow a, then follow b. The dashed vector is the resultant.'},
 {t:'exam',b:T`In mechanics-style questions, speed is the magnitude of the velocity vector. A ship with velocity $(3\mathbf{i} + 4\mathbf{j})$ km h⁻¹ has speed $5$ km h⁻¹.`}
],
types:[
 {id:'magnitude',name:'Magnitude of a vector',marks:2,quick:true,gen(r){
  const x=r.nz(-9,9),y=r.nz(-9,9),m2=x*x+y*y;
  return {q:T`Find the exact magnitude of $${vecTex(x,y)}$.`,a:{type:'num',value:Math.sqrt(m2),show:sqrtTex(m2),typed:sqrtTyped(m2),exact:true,ph:'e.g. 5 or 3√2'},
   hint:'The components are the two shorter sides of a right-angled triangle.',
   steps:[['Pythagoras',T`$\sqrt{${bracket(x)}^2 + ${bracket(y)}^2} = \sqrt{${m2}}$`],['Simplify',T`$${sqrtTex(m2)}$`]]};
 }},
 {id:'direction',name:'Angle with i',marks:3,gen(r){
  const x=r.nz(-8,8),y=r.nz(-8,8),ang=angleWithI(x,y),acute=Math.atan(Math.abs(y)/Math.abs(x))/D;
  return {q:T`Find the angle between the vector $${vecTex(x,y)}$ and the unit vector $\mathbf{i}$, to 1 decimal place.`,a:{type:'num',value:ang,dp:1,unit:'°'},
   hint:'Sketch the vector. Find the angle it makes with the horizontal using the components, then decide where it sits relative to the positive x-direction.',
   steps:[['Sketch',T`The vector points ${x>0?'right':'left'} and ${y>0?'up':'down'}`],['Angle with the horizontal',T`$\tan^{-1}\left(\frac{${Math.abs(y)}}{${Math.abs(x)}}\right) = ${num(acute,1)}°$`],['Angle with i',x>0?T`It points to the right, so the angle is $${num(ang,1)}°$`:T`It points to the left, so the angle is $180° - ${num(acute,1)}° = ${num(ang,1)}°$`]]};
 }},
 {id:'position-vectors',name:'AB from position vectors',marks:3,gen(r){
  const A=[r.int(-6,6),r.int(-6,6)];let B;do B=[r.int(-6,6),r.int(-6,6)];while(B[0]===A[0]||B[1]===A[1]);
  const dx=B[0]-A[0],dy=B[1]-A[1],m2=dx*dx+dy*dy;
  return {q:T`Points $A$ and $B$ have position vectors $${vecTex(...A)||'\\mathbf{0}'}$ and $${vecTex(...B)||'\\mathbf{0}'}$. Find (a) $\overrightarrow{AB}$ and (b) the exact distance $AB$.`,
   parts:[{label:'(a) $\\overrightarrow{AB} =$',a:{type:'expr',vars:['i','j'],expr:vecExpr(dx,dy),show:vecTex(dx,dy),ph:'e.g. 3i - 2j'}},{label:'(b) $AB =$',a:{type:'num',value:Math.sqrt(m2),show:sqrtTex(m2),typed:sqrtTyped(m2),exact:true}}],
   hint:'To get from A to B, go back to O then out to B.',
   steps:[['Vector AB',T`$\overrightarrow{AB} = \mathbf{b} - \mathbf{a} = ${vecTex(dx,dy)}$`],['Distance',T`$|\overrightarrow{AB}| = \sqrt{${dx*dx} + ${dy*dy}} = ${sqrtTex(m2)}$`]]};
 }},
 {id:'unit-vector',name:'Unit vector',marks:2,gen(r){
  const [a,b,c]=r.pick([[3,4,5],[5,12,13],[8,15,17],[6,8,10],[7,24,25]]),swap=r.chance(.5);
  const x=(swap?b:a)*r.pick([1,-1]),y=(swap?a:b)*r.pick([1,-1]);
  const ux=F(x,c),uy=F(y,c);
  return {q:T`Find a unit vector in the direction of $${vecTex(x,y)}$.`,a:{type:'expr',vars:['i','j'],expr:`(${ux.str()})*i+(${uy.str()})*j`,show:vecTex(ux,uy),ph:'e.g. 3/5 i + 4/5 j'},
   hint:'Find the magnitude, then divide the vector by it.',
   steps:[['Magnitude',T`$\sqrt{${x*x} + ${y*y}} = ${c}$`],['Divide by the magnitude',T`$\frac{1}{${c}}(${vecTex(x,y)}) = ${vecTex(ux,uy)}$`]]};
 }},
 {id:'parallel',name:'Parallel vectors: find a constant',marks:2,quick:true,gen(r){
  const x=r.nz(-5,5),y=r.nz(-5,5),k=r.pick([2,3,-2,4,F(1,2),-3]);const kv=F(k);
  if(!kv.mul(x).isInt||!kv.mul(y).isInt)return this.gen(r);
  const askI=r.chance(.5),X=kv.mul(x).value,Y=kv.mul(y).value;
  const other=askI?T`p\mathbf{i} ${sg(Y,'\\mathbf{j}')}`:T`${terms([[X,'\\mathbf{i}']])} + p\mathbf{j}`;
  return {q:T`The vectors $${vecTex(x,y)}$ and $${other}$ are parallel. Find the value of $p$.`,a:{type:'num',value:askI?X:Y,pre:'$p =$'},
   hint:'Parallel means one is a scalar multiple of the other. Use the component you know both of to find the multiplier.',
   steps:[['Find the multiplier',T`Comparing the ${askI?'j':'i'}-components: $${askI?Y:X} = ${kv.tex()} \times ${bracket(askI?y:x)}$, so the multiplier is $${kv.tex()}$`],['Find p',T`$p = ${kv.tex()} \times ${bracket(askI?x:y)} = ${askI?X:Y}$`]]};
 }},
 {id:'resultant',name:'Resultant of two forces',marks:4,gen(r){
  const a=r.int(-8,8),b=r.int(-8,8),c=r.int(-8,8),d=r.int(-8,8),Rx=a+c,Ry=b+d;if(!Rx||!Ry||!a&&!b||!c&&!d)return this.gen(r);
  const mag=Math.hypot(Rx,Ry),ang=angleWithI(Rx,Ry);
  return {q:T`Two forces $\mathbf{F}_1 = (${vecTex(a,b)})$ N and $\mathbf{F}_2 = (${vecTex(c,d)})$ N act on a particle. Find (a) the resultant force $\mathbf{R}$, (b) the magnitude of $\mathbf{R}$, (c) the angle between $\mathbf{R}$ and $\mathbf{i}$.`,
   parts:[{label:'(a) $\\mathbf{R} =$',a:{type:'expr',vars:['i','j'],expr:vecExpr(Rx,Ry),show:vecTex(Rx,Ry)}},{label:'(b) $|\\mathbf{R}| =$',a:{type:'num',value:mag,unit:'N'}},{label:'(c) angle $=$',a:{type:'num',value:ang,dp:1,unit:'°'}}],
   hint:'Add the forces component by component first.',
   steps:[['Add the components',T`$\mathbf{R} = ${vecTex(Rx,Ry)}$`],['Magnitude',T`$|\mathbf{R}| = \sqrt{${Rx*Rx} + ${Ry*Ry}} = ${sf(mag,3)}$ N`],['Direction',T`Angle with the horizontal: $\tan^{-1}\frac{${Math.abs(Ry)}}{${Math.abs(Rx)}} = ${num(Math.atan(Math.abs(Ry/Rx))/D,1)}°$; ${Rx>0?'R points right':'R points left, so subtract from 180°'}: $${num(ang,1)}°$`]]};
 }},
 {id:'ratio',name:'Dividing a line in a ratio',marks:3,gen(r){
  let m,n;do{m=r.int(1,4);n=r.int(1,4);}while(m===n||gcd(m,n)!==1);
  const t=m+n;
  if(r.chance(.5)){
   return {q:T`$\overrightarrow{OA} = \mathbf{a}$ and $\overrightarrow{OB} = \mathbf{b}$. The point $P$ lies on $AB$ with $AP : PB = ${m} : ${n}$. Find $\overrightarrow{OP}$ in terms of $\mathbf{a}$ and $\mathbf{b}$, simplified.`,a:{type:'expr',vars:['a','b'],expr:`(${n}/${t})*a+(${m}/${t})*b`,show:terms([[F(n,t),'\\mathbf{a}'],[F(m,t),'\\mathbf{b}']]),ph:'e.g. 2/5 a + 3/5 b'},
    hint:'Go from O to A, then a fraction of the way along AB.',
    steps:[['Vector AB',T`$\overrightarrow{AB} = \mathbf{b} - \mathbf{a}$`],['Fraction of the way',T`$\overrightarrow{AP} = \frac{${m}}{${t}}(\mathbf{b} - \mathbf{a})$`],['Route O → A → P',T`$\overrightarrow{OP} = \mathbf{a} + \frac{${m}}{${t}}(\mathbf{b} - \mathbf{a}) = ${terms([[F(n,t),'\\mathbf{a}'],[F(m,t),'\\mathbf{b}']])}$`]]};
  }
  return {q:T`$\overrightarrow{OA} = \mathbf{a}$ and $\overrightarrow{OB} = \mathbf{b}$. The point $P$ lies on $OB$ with $OP : PB = ${m} : ${n}$. Find $\overrightarrow{AP}$ in terms of $\mathbf{a}$ and $\mathbf{b}$.`,a:{type:'expr',vars:['a','b'],expr:`(${m}/${t})*b-a`,show:terms([[-1,'\\mathbf{a}'],[F(m,t),'\\mathbf{b}']])},
   hint:'Go from A back to O, then along OB.',
   steps:[['Vector OP',T`$\overrightarrow{OP} = \frac{${m}}{${t}}\mathbf{b}$`],['Route A → O → P',T`$\overrightarrow{AP} = -\mathbf{a} + \frac{${m}}{${t}}\mathbf{b}$`]]};
 }},
 {id:'velocity',name:'Speed and position from velocity',marks:4,gen(r){
  const x0=r.int(-10,10),y0=r.int(-10,10),p=r.nz(-9,9),q=r.nz(-9,9),t=r.int(2,5),s2=p*p+q*q;
  return {q:T`A ship starts at the point with position vector $(${vecTex(x0,y0)||'0'})$ km and moves with constant velocity $(${vecTex(p,q)})$ km h⁻¹. Find (a) the speed of the ship and (b) its position vector after $${t}$ hours.`,
   parts:[{label:'(a) speed',a:{type:'num',value:Math.sqrt(s2),unit:'km h⁻¹',show:sqrtTex(s2)+(Number.isInteger(Math.sqrt(s2))?'':' \\approx '+sf(Math.sqrt(s2),3))}},{label:'(b) position',a:{type:'expr',vars:['i','j'],expr:vecExpr(x0+p*t,y0+q*t),show:vecTex(x0+p*t,y0+q*t),ph:'e.g. 4i + 7j'}}],
   hint:'Speed is the magnitude of the velocity. For the position, work out how far it moves in that time and add it to where it started.',
   steps:[['Speed',T`$\sqrt{${p*p} + ${q*q}} = ${sqrtTex(s2)}$${Number.isInteger(Math.sqrt(s2))?'':T` $\approx ${sf(Math.sqrt(s2),3)}$`} km h⁻¹`],['Position',T`$\mathbf{r} = (${vecTex(x0,y0)||'0'}) + ${t}(${vecTex(p,q)}) = ${vecTex(x0+p*t,y0+q*t)}$`]]};
 }}
]});

/* ======================= 12. Differentiation ======================= */
const pexpr=cs=>{const n=cs.length-1;return cs.map((c,i)=>`(${c})*x^${n-i}`).join('+');};
const pval=(cs,x)=>cs.reduce((s,c)=>s*x+c,0);
const pdiff=cs=>{const n=cs.length-1;return cs.slice(0,-1).map((c,i)=>c*(n-i));};
const powTex=p=>{p=F(p);if(p.value===0)return '';if(p.value===1)return 'x';return 'x^{'+p.tex()+'}';};
const powExpr=list=>list.map(([c,p])=>`(${F(c).str()})*x^(${F(p).str()})`).join('+')||'0';
const powTerms=list=>terms(list.map(([c,p])=>[F(c),powTex(p)]));
// Question-style display of c·x^p using roots and fractions, e.g. 3/x², 4√x
function niceTerm(c,p){
 c=F(c);p=F(p);const m=c.abs(),mc=m.isInt&&m.n===1?'':m.tex();
 let body;
 if(p.eq(F(1,2)))body=mc+'\\sqrt{x}';
 else if(p.eq(F(-1,2)))body='\\frac{'+m.tex()+'}{\\sqrt{x}}';
 else if(p.eq(F(3,2)))body=mc+'x\\sqrt{x}';
 else if(p.value<0&&p.isInt)body='\\frac{'+m.tex()+'}{x'+(p.value===-1?'':'^{'+(-p.value)+'}')+'}';
 else body=(p.value===0?m.tex():mc+powTex(p));
 return [c.sign<0,body];
}
const niceSum=list=>list.map(([c,p],i)=>{const [neg,b]=niceTerm(c,p);return (i?(neg?' - ':' + '):(neg?'-':''))+b;}).join('');
// A cubic with stationary points at integer x = p < q
function cubicWithSP(r){
 let a,p,q;do{a=r.pick([1,-1,2,-2]);[p,q]=r.distinct(2,-3,3).sort((u,v)=>u-v);}while((a*(p+q))%2!==0);
 const cs=[a,-3*a*(p+q)/2,3*a*p*q,r.int(-6,6)];return {cs,a,p,q};
}
mathsChapter({id:'p1-differentiation',unit:'pure1',year:1,num:12,title:'Differentiation',blurb:'Gradients, tangents, normals, stationary points and optimisation',spec:'7.1–7.4',
learn:[
 {t:'note',h:'The gradient of a curve',b:T`<p>The gradient of a curve at a point is the gradient of the <b>tangent</b> there. The derivative $\frac{\mathrm{d}y}{\mathrm{d}x}$ (or $\mathrm{f}'(x)$) is a formula for that gradient at any $x$.</p><p>It comes from the gradient of a chord between $x$ and $x + h$ as $h$ shrinks to zero. This definition <b>is</b> in the booklet:</p>`},
 {t:'formula',name:'Differentiation from first principles',book:'firstPrinciples'},
 {t:'explore',title:'Chord to tangent',params:[{id:'a',label:'point x',min:-2.5,max:2.5,step:0.25,value:1},{id:'h',label:'h',min:0.05,max:2,step:0.05,value:1}],view:[-4,4,-5,5],
  plot:p=>{const f=x=>0.5*x**3-2*x,fd=x=>1.5*x*x-2,{a,h}=p;return {fns:[f,{f:x=>f(a)+fd(a)*(x-a),color:1,dash:true}],segs:[[a,f(a),a+h,f(a+h)]],pts:[[a,f(a),'P'],[a+h,f(a+h),'Q']]};},
  readout:p=>{const f=x=>0.5*x**3-2*x,{a,h}=p;return T`$y = \tfrac{1}{2}x^3 - 2x$<br>chord $PQ$ gradient $= \dfrac{\mathrm{f}(${num(a,2)} + ${num(h,2)}) - \mathrm{f}(${num(a,2)})}{${num(h,2)}} = ${num((f(a+h)-f(a))/h,3)}$<br>tangent gradient $\mathrm{f}'(${num(a,2)}) = ${num(1.5*a*a-2,3)}$`;},
  note:'Shrink h towards 0: the chord gradient homes in on the tangent gradient. That limit is the derivative.'},
 {t:'formula',name:'Differentiating powers of x',tex:T`y = ax^n \ \Rightarrow\ \frac{\mathrm{d}y}{\mathrm{d}x} = anx^{n-1}`,mem:true},
 {t:'note',h:'Rewrite before you differentiate',b:T`<p>Turn roots and fractions into powers of $x$ first:</p><p>$$\sqrt{x} = x^{\frac{1}{2}}, \qquad \frac{3}{x^2} = 3x^{-2}, \qquad \frac{x^2 + 4}{x} = x + 4x^{-1}$$</p>`},
 {t:'note',h:'Tangents, normals and stationary points',b:T`<ul><li><b>Tangent</b> at $x = a$: gradient $\mathrm{f}'(a)$, through $(a, \mathrm{f}(a))$.</li><li><b>Normal</b>: perpendicular to the tangent, gradient $-\frac{1}{\mathrm{f}'(a)}$.</li><li><b>Increasing</b> where $\mathrm{f}'(x) > 0$, <b>decreasing</b> where $\mathrm{f}'(x) < 0$.</li><li><b>Stationary points</b>: solve $\mathrm{f}'(x) = 0$. Then $\mathrm{f}''(x) < 0$ means a maximum and $\mathrm{f}''(x) > 0$ a minimum.</li></ul>`},
 {t:'tip',b:'Optimisation recipe: write the quantity in terms of one variable, differentiate, set equal to zero, solve, then check it is a maximum (or minimum) with the second derivative.'},
 {t:'exam',b:T`“Use calculus” means you must show the differentiation. Answers from a graphical calculator alone get no marks.`}
],
types:[
 {id:'diff-poly',name:'Differentiate a polynomial',marks:2,quick:true,gen(r){
  const n=r.pick([2,3,3,4]),cs=Array.from({length:n+1},(_,i)=>i===0?r.nz(-6,6):r.int(-9,9)),d=pdiff(cs);
  return {q:T`Find $\dfrac{\mathrm{d}y}{\mathrm{d}x}$ when $y = ${poly(cs)}$.`,a:{type:'expr',expr:pexpr(d),show:poly(d),ph:'e.g. 6x^2 - 4x + 1'},
   hint:'Multiply each term by its power, then reduce the power by one. Constants disappear.',
   steps:[['Term by term',cs.slice(0,-1).map((c,i)=>T`$${terms([[c,n-i===1?'x':'x^{'+(n-i)+'}']])} \to ${terms([[c*(n-i),n-i-1===0?'':n-i-1===1?'x':'x^{'+(n-i-1)+'}']])}$`).join(', ')],['Answer',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${poly(d)}$`]]};
 }},
 {id:'diff-rewrite',name:'Roots and fractions: rewrite, then differentiate',marks:4,gen(r){
  const kinds=r.shuffle(['pow','recip','root','rroot','xroot']).slice(0,r.int(2,3));
  const list=kinds.map(k=>{
   if(k==='pow'){const m=r.int(2,4);return [r.nz(-5,5),m];}
   if(k==='recip')return [r.nz(-6,6),-r.int(1,3)];
   return [2*r.nz(-4,4),k==='root'?F(1,2):k==='rroot'?F(-1,2):F(3,2)];
  }).sort((u,v)=>F(v[1]).value-F(u[1]).value);
  const d=list.map(([c,p])=>[F(c).mul(F(p)),F(p).sub(1)]);
  return {q:T`Given that $y = ${niceSum(list)}$, find $\dfrac{\mathrm{d}y}{\mathrm{d}x}$.`,a:{type:'expr',expr:powExpr(d),show:powTerms(d),ph:'e.g. 4x - 3x^(-2)'},
   hint:'Write every term as a power of x first.',
   steps:[['Rewrite as powers',T`$y = ${powTerms(list)}$`],['Differentiate each term',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${powTerms(d)}$`]]};
 }},
 {id:'gradient-at',name:'Gradient at a point',marks:2,quick:true,gen(r){
  const cs=[r.nz(-4,4),r.int(-6,6),r.int(-9,9),r.int(-9,9)],x0=r.int(-3,3),d=pdiff(cs),m=pval(d,x0);
  return {q:T`Find the gradient of the curve $y = ${poly(cs)}$ at the point where $x = ${x0}$.`,a:{type:'num',value:m},
   hint:'Differentiate, then substitute the x-value.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${poly(d)}$`],['Substitute',T`At $x = ${x0}$: $${m}$`]]};
 }},
 {id:'tangent',name:'Equation of a tangent',marks:4,gen(r){
  const cs=r.chance(.5)?[r.nz(-3,3),r.int(-5,5),r.int(-6,6)]:[r.nz(-2,2),r.int(-4,4),r.int(-5,5),r.int(-6,6)];
  const x0=r.int(-3,3),y0=pval(cs,x0),d=pdiff(cs),m=pval(d,x0),c=y0-m*x0;
  return {q:T`Find an equation of the tangent to the curve $y = ${poly(cs)}$ at the point where $x = ${x0}$. Give your answer in the form $y = mx + c$.`,a:{type:'eq',expr:`y-((${m})*x+(${c}))`,showEq:T`y = ${terms([[m,'x'],[c,'']])}`,ph:'y = mx + c'},
   hint:'You need a point and a gradient. The point is on the curve; the gradient comes from differentiating.',
   steps:[['Point',T`$y = ${y0}$ when $x = ${x0}$, so the point is $(${x0}, ${y0})$`],['Gradient',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${poly(d)} = ${m}$ at $x = ${x0}$`],['Line',T`$${lin(-y0,'y')} = ${m}(${lin(-x0)})$`.replace('= 1(','= (').replace('= -1(','= -(')],['Rearrange',T`$y = ${terms([[m,'x'],[c,'']])}$`]]};
 }},
 {id:'normal',name:'Equation of a normal',marks:5,gen(r){
  const cs=[r.nz(-3,3),r.int(-5,5),r.int(-6,6)],x0=r.int(-3,3),y0=pval(cs,x0),m=pval(pdiff(cs),x0);
  if(m===0)return this.gen(r);
  let A=1,B=m,C=-(x0+m*y0);const g=gcd(gcd(A,B),C);if(A<0){A=-A;B=-B;C=-C;}
  return {q:T`Find an equation of the normal to the curve $y = ${poly(cs)}$ at the point where $x = ${x0}$. Give your answer in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.`,a:{type:'eq',expr:`(${A})*x+(${B})*y+(${C})`,showEq:terms([[A,'x'],[B,'y'],[C,'']])+' = 0'},
   hint:'The normal is perpendicular to the tangent at that point.',
   steps:[['Point',T`$(${x0}, ${y0})$`],['Tangent gradient',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${poly(pdiff(cs))} = ${m}$`],['Normal gradient',T`$${F(-1,m).tex()}$`],['Line',T`$${lin(-y0,'y')} = ${F(-1,m).tex()}(${lin(-x0)})$`],['Rearrange',T`$${terms([[A,'x'],[B,'y'],[C,'']])} = 0$`]]};
 }},
 {id:'second-derivative',name:'Second derivative',marks:2,quick:true,gen(r){
  const cs=[r.nz(-3,3),r.int(-6,6),r.int(-9,9),r.int(-9,9)],d1=pdiff(cs),d2=pdiff(d1),x0=r.int(-3,3);
  return {q:T`Given $\mathrm{f}(x) = ${poly(cs)}$, find $\mathrm{f}''(${x0})$.`,a:{type:'num',value:pval(d2,x0)},
   hint:'Differentiate twice, then substitute.',
   steps:[['First derivative',T`$\mathrm{f}'(x) = ${poly(d1)}$`],['Second derivative',T`$\mathrm{f}''(x) = ${poly(d2)}$`],['Substitute',T`$\mathrm{f}''(${x0}) = ${pval(d2,x0)}$`]]};
 }},
 {id:'stationary',name:'Stationary points and their nature',marks:6,gen(r){
  const {cs,a,p,q}=cubicWithSP(r),d1=pdiff(cs),d2=pdiff(d1),P=[p,pval(cs,p)],Q=[q,pval(cs,q)],isMax=pval(d2,p)<0;
  return {q:T`The curve $C$ has equation $y = ${poly(cs)}$. (a) Find the coordinates of the stationary points of $C$. (b) Determine the nature of the stationary point with the smaller $x$-coordinate.`,
   parts:[{label:'(a)',a:{type:'points',values:[P,Q],ph:'e.g. (1, 2), (3, -2)'}},{label:'(b)',a:{type:'mc',fixed:true,options:['Maximum','Minimum'],correct:isMax?0:1}}],
   hint:'Stationary means the gradient is zero. For the nature, look at the sign of the second derivative.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${poly(d1)}$`],['Set equal to zero',T`$${poly(d1)} = 0 \Rightarrow ${a*3===1?'':a*3===-1?'-':a*3}(${lin(-p)})(${lin(-q)}) = 0$, so $x = ${p}$ or $x = ${q}$`],['Find y',T`$(${P[0]}, ${P[1]})$ and $(${Q[0]}, ${Q[1]})$`],['Second derivative',T`$\dfrac{\mathrm{d}^2y}{\mathrm{d}x^2} = ${poly(d2)}$; at $x = ${p}$ it equals $${pval(d2,p)}$`],['Nature',(isMax?'Negative, so a maximum':'Positive, so a minimum')+T` at $(${P[0]}, ${P[1]})$`]]};
 }},
 {id:'increasing',name:'Increasing and decreasing functions',marks:4,gen(r){
  const {cs,a,p,q}=cubicWithSP(r),d1=pdiff(cs),wantInc=r.chance(.5);
  const between=(a>0)!==wantInc;// a>0: decreasing between the roots of f'
  const intervals=between?[[p,q,false,false]]:[[-Infinity,p,false,false],[q,Infinity,false,false]];
  return {q:T`Find the set of values of $x$ for which $\mathrm{f}(x) = ${poly(cs)}$ is ${wantInc?'increasing':'decreasing'}.`,a:{type:'ineq',intervals,loose:true,ph:between?'e.g. -1 < x < 2':'e.g. x < -1 or x > 2'},
   hint:T`${wantInc?'Increasing':'Decreasing'} means $\mathrm{f}'(x) ${wantInc?'>':'<'} 0$. Solve that quadratic inequality.`,
   steps:[['Differentiate',T`$\mathrm{f}'(x) = ${poly(d1)} = ${a*3}(${lin(-p)})(${lin(-q)})$`],['Critical values',T`$\mathrm{f}'(x) = 0$ at $x = ${p}$ and $x = ${q}$`],['Sign of f′',T`The quadratic $\mathrm{f}'(x)$ has a ${a>0?'positive':'negative'} $x^2$ coefficient, so it is ${a>0?'negative':'positive'} between the roots`],['Answer',between?T`$${p} < x < ${q}$`:T`$x < ${p}$ or $x > ${q}$`]]};
 }},
 {id:'first-principles',name:'Differentiation from first principles',marks:5,booklet:['firstPrinciples'],gen(r){
  if(r.chance(.35)){
   const a=r.nz(-3,3);
   return {q:T`$\mathrm{f}(x) = ${a===1?'':a===-1?'-':a}x^3$. (a) Show that $\dfrac{\mathrm{f}(x + h) - \mathrm{f}(x)}{h}$ simplifies to an expression in $x$ and $h$, and give it. (b) Hence find $\mathrm{f}'(x)$ from first principles.`,
    parts:[{label:'(a)',a:{type:'expr',vars:['x','h'],expr:`${a}*(3*x^2+3*x*h+h^2)`,show:terms([[3*a,'x^2'],[3*a,'xh'],[a,'h^2']]),ph:'in terms of x and h'}},{label:'(b) $\\mathrm{f}\'(x) =$',a:{type:'expr',expr:`${3*a}*x^2`,show:terms([[3*a,'x^2']])}}],
    hint:'Expand (x + h)³ carefully, subtract f(x), then divide every term by h.',
    steps:[['Expand',T`$(x + h)^3 = x^3 + 3x^2h + 3xh^2 + h^3$`],['Subtract and divide',T`$\dfrac{${a===1?'':a===-1?'-':a}(3x^2h + 3xh^2 + h^3)}{h} = ${terms([[3*a,'x^2'],[3*a,'xh'],[a,'h^2']])}$`],['Let h → 0',T`$\mathrm{f}'(x) = \lim_{h \to 0}(${terms([[3*a,'x^2'],[3*a,'xh'],[a,'h^2']])}) = ${terms([[3*a,'x^2']])}$`]]};
  }
  const a=r.nz(-4,4),b=r.int(-6,6),c=r.int(-5,5);
  const gq=terms([[2*a,'x'],[a,'h'],[b,'']]);
  return {q:T`$\mathrm{f}(x) = ${poly([a,b,c])}$. (a) Simplify $\dfrac{\mathrm{f}(x + h) - \mathrm{f}(x)}{h}$. (b) Hence find $\mathrm{f}'(x)$ from first principles.`,
   parts:[{label:'(a)',a:{type:'expr',vars:['x','h'],expr:`${2*a}*x+${a}*h+(${b})`,show:gq,ph:'in terms of x and h'}},{label:'(b) $\\mathrm{f}\'(x) =$',a:{type:'expr',expr:`${2*a}*x+(${b})`,show:terms([[2*a,'x'],[b,'']])}}],
   hint:'Write out f(x + h) in full, subtract f(x) (most terms cancel), then divide by h.',
   steps:[['Find f(x + h)',T`$\mathrm{f}(x + h) = ${a===1?'':a===-1?'-':a}(x + h)^2 ${sg(b)}(x + h) ${sg(c)}$`.replace(' + 0(x + h)','').replace(' + 0$','$')],['Subtract f(x)',T`$\mathrm{f}(x + h) - \mathrm{f}(x) = ${terms([[2*a,'xh'],[a,'h^2'],[b,'h']])}$`],['Divide by h',T`$${gq}$`],['Let h → 0',T`$\mathrm{f}'(x) = ${terms([[2*a,'x'],[b,'']])}$`]]};
 }},
 {id:'optimisation',name:'Optimisation',marks:6,gen(r){
  if(r.chance(.5)){
   const L=6*r.int(2,6),x=L/6,V=2*L**3/27;
   return {q:T`A square sheet of card has sides of length $${L}$ cm. A square of side $x$ cm is cut from each corner and the sides are folded up to make an open box. (a) Show that the volume is $V = x(${L} - 2x)^2$, then use calculus to find the value of $x$ that maximises $V$. (b) Find the maximum volume.`,
    parts:[{label:'(a) $x =$',a:{type:'num',value:x,unit:'cm'}},{label:'(b) $V =$',a:{type:'num',value:V,unit:'cm³'}}],
    hint:'Expand V into a cubic in x before differentiating. Reject any value of x that gives a box with no volume.',
    steps:[['Volume',T`Base $(${L} - 2x)$ by $(${L} - 2x)$, height $x$: $V = x(${L} - 2x)^2 = 4x^3 - ${4*L}x^2 + ${L*L}x$`],['Differentiate',T`$\dfrac{\mathrm{d}V}{\mathrm{d}x} = 12x^2 - ${8*L}x + ${L*L}$`],['Solve dV/dx = 0',T`$(${L} - 2x)(${L} - 6x) = 0$, so $x = ${L/2}$ (no box) or $x = ${x}$`],['Check maximum',T`$\dfrac{\mathrm{d}^2V}{\mathrm{d}x^2} = 24x - ${8*L} = ${24*x-8*L} < 0$ at $x = ${x}$: maximum`],['Maximum volume',T`$V = ${x}(${L - 2*x})^2 = ${V}$ cm³`]]};
  }
  const P=4*r.int(8,30),x=P/4,A=P*P/8;
  return {q:T`A farmer has $${P}$ m of fencing to make a rectangular pen against a long straight wall. The wall forms one side, and the fence forms the other three sides. The two sides perpendicular to the wall each have length $x$ m. (a) Show the area is $A = ${P}x - 2x^2$ and use calculus to find the value of $x$ that maximises the area. (b) Find the maximum area.`,
   parts:[{label:'(a) $x =$',a:{type:'num',value:x,unit:'m'}},{label:'(b) $A =$',a:{type:'num',value:A,unit:'m²'}}],
   hint:'The side parallel to the wall uses whatever fencing is left after the two sides of length x.',
   steps:[['Area',T`The third side is $${P} - 2x$, so $A = x(${P} - 2x) = ${P}x - 2x^2$`],['Differentiate',T`$\dfrac{\mathrm{d}A}{\mathrm{d}x} = ${P} - 4x$`],['Solve dA/dx = 0',T`$x = ${x}$`],['Check maximum',T`$\dfrac{\mathrm{d}^2A}{\mathrm{d}x^2} = -4 < 0$: maximum`],['Maximum area',T`$A = ${x} \times ${P-2*x} = ${A}$ m²`]]};
 }}
]});

/* ======================= 13. Integration ======================= */
const pint=cs=>{const n=cs.length-1;return cs.map((c,i)=>[F(c,n-i+1),n-i+1]);};// ∫ of polynomial → [[coef, power]]
const antiAt=(cs,x)=>{const n=cs.length-1;let s=F(0);cs.forEach((c,i)=>{const p=n-i+1;s=s.add(F(c,p).mul(F(x).pow(p)));});return s;};
const intTex=cs=>powTerms(pint(cs));
mathsChapter({id:'p1-integration',unit:'pure1',year:1,num:13,title:'Integration',blurb:'Reversing differentiation, definite integrals and areas',spec:'8.1–8.3',
learn:[
 {t:'note',h:'Integration reverses differentiation',b:T`<p>If $\frac{\mathrm{d}y}{\mathrm{d}x} = 3x^2$ then $y = x^3 + c$. The <b>constant of integration</b> $c$ appears because constants vanish when you differentiate.</p>`},
 {t:'formula',name:'Integrating powers of x',tex:T`\int x^n\,\mathrm{d}x = \frac{x^{n+1}}{n + 1} + c, \quad n \ne -1`,mem:true},
 {t:'note',h:'Finding the constant',b:T`<p>If you know a point on the curve, substitute it in after integrating to find $c$.</p>`},
 {t:'note',h:'Definite integrals and areas',b:T`<p>$$\int_a^b \mathrm{f}(x)\,\mathrm{d}x = \Big[\mathrm{F}(x)\Big]_a^b = \mathrm{F}(b) - \mathrm{F}(a)$$</p><p>No $+ c$ needed. This gives the area between the curve and the $x$-axis, <b>but</b> areas below the axis come out negative. Find where the curve crosses the axis and integrate each part separately.</p>`},
 {t:'explore',title:'Area and the definite integral',params:[{id:'a',label:'lower limit a',min:-1,max:5,step:0.5,value:0},{id:'b',label:'upper limit b',min:-1,max:5,step:0.5,value:1}],view:[-1.5,5.5,-2,5],
  plot:p=>{const f=x=>x*x-4*x+3;const lo=Math.min(p.a,p.b),hi=Math.max(p.a,p.b);return {fns:[f],shade:lo<hi?[{from:lo,to:hi,f}]:[],stepX:1,stepY:1};},
  readout:p=>{const G=x=>x**3/3-2*x*x+3*x,f=x=>x*x-4*x+3;const I=G(p.b)-G(p.a);
   const pts=[p.a,...[1,3].filter(c=>c>Math.min(p.a,p.b)&&c<Math.max(p.a,p.b)),p.b].sort((u,v)=>u-v);let area=0;for(let i=0;i+1<pts.length;i++)area+=Math.abs(G(pts[i+1])-G(pts[i]));
   return T`$y = x^2 - 4x + 3$<br>$\displaystyle\int_{${num(p.a,1)}}^{${num(p.b,1)}} y\,\mathrm{d}x = ${num(I,3)}$<br>actual shaded area $= ${num(area,3)}$`;},
  note:'Set a = 0 and b = 3: the integral is 0, but the shaded area isn’t. The part between x = 1 and x = 3 is below the axis.'},
 {t:'trap',b:T`An indefinite integral always needs $+ c$. Forgetting it is the most common lost mark in this topic.`}
],
types:[
 {id:'integrate-poly',name:'Integrate a polynomial',marks:3,quick:true,gen(r){
  const n=r.pick([1,2,2,3]),cs=Array.from({length:n+1},(_,i)=>(i===0?r.nz(1,4)*r.pick([1,-1]):r.int(-6,6))*(n-i+1)),list=pint(cs);
  return {q:T`Find $\displaystyle\int (${poly(cs)})\,\mathrm{d}x$.`,a:{type:'expr',plusC:true,expr:powExpr(list),show:powTerms(list)+' + c',ph:'e.g. x^3 - 2x^2 + 5x + c'},
   hint:'Add one to each power, divide by the new power, and remember the constant.',
   steps:[['Term by term',T`$${powTerms(list)}$`],['Add the constant',T`$${powTerms(list)} + c$`]]};
 }},
 {id:'integrate-rewrite',name:'Roots and fractions: rewrite, then integrate',marks:4,gen(r){
  const kinds=r.shuffle(['pow','recip2','recip3','root','rroot']).slice(0,2);
  const list=kinds.map(k=>{
   if(k==='pow'){const m=r.int(2,3);return [r.nz(-3,3)*(m+1),m];}
   if(k==='recip2')return [r.nz(-6,6),-2];
   if(k==='recip3')return [2*r.nz(-4,4),-3];
   if(k==='root')return [3*r.nz(-3,3),F(1,2)];
   return [r.nz(-5,5),F(-1,2)];
  }).sort((u,v)=>F(v[1]).value-F(u[1]).value);
  const res=list.map(([c,p])=>{const np=F(p).add(1);return [F(c).div(np),np];});
  return {q:T`Find $\displaystyle\int \left(${niceSum(list)}\right)\mathrm{d}x$, giving each term in its simplest form.`,a:{type:'expr',plusC:true,expr:powExpr(res),show:powTerms(res)+' + c',ph:'e.g. 4x^(3/2) - 2x^(-1) + c'},
   hint:'Rewrite every term as a power of x, then integrate term by term.',
   steps:[['Rewrite as powers',T`$${powTerms(list)}$`],['Integrate',T`$${powTerms(res)} + c$`]]};
 }},
 {id:'find-curve',name:'Find the curve from dy/dx and a point',marks:4,gen(r){
  const cs=[r.nz(-2,2),r.int(-4,4),r.int(-6,6),r.int(-9,9)],d=pdiff(cs),x0=r.int(-2,3),y0=pval(cs,x0);
  const noC=cs.slice(0,3),partial=pval([...noC,0],x0);
  return {q:T`A curve has gradient $\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${poly(d)}$ and passes through the point $(${x0}, ${y0})$. Find the equation of the curve.`,a:{type:'expr',expr:pexpr(cs),show:poly(cs),ph:'y = …'},
   hint:'Integrate (with + c), then substitute the point to find c.',
   steps:[['Integrate',T`$y = ${poly([...noC,0]).replace(/ \+ 0$/,'')} + c$`],['Substitute the point',T`$${y0} = ${partial} + c$`],['Solve for c',T`$c = ${cs[3]}$`],['Equation',T`$y = ${poly(cs)}$`]]};
 }},
 {id:'definite',name:'Definite integral',marks:3,gen(r){
  const cs=[r.nz(-3,3),r.int(-6,6),r.int(-6,6)];const a=r.int(-2,2),b=a+r.int(1,3);
  const I=antiAt(cs,b).sub(antiAt(cs,a));
  return {q:T`Evaluate $\displaystyle\int_{${a}}^{${b}} (${poly(cs)})\,\mathrm{d}x$, giving your answer as an exact value.`,a:{type:'num',value:I.value,show:I.tex(),typed:I.str()},
   hint:'Integrate (no + c needed), then work out F(upper) − F(lower).',
   steps:[['Integrate',T`$\left[${intTex(cs)}\right]_{${a}}^{${b}}$`],['Substitute the limits',T`$\left(${antiAt(cs,b).tex()}\right) - \left(${antiAt(cs,a).tex()}\right)$`],['Answer',T`$${I.tex()}$`]]};
 }},
 {id:'area-under',name:'Area between a curve and the x-axis',marks:4,gen(r){
  const k=r.pick([1,1,2,3]),p=r.int(-2,2),q=p+r.int(2,5);
  const cs=[-k,k*(p+q),-k*p*q],area=F(k*(q-p)**3,6),f=x=>pval(cs,x),top=f((p+q)/2);
  const fig=MX.plotSVG({view:[p-1.5,q+1.5,-top*0.35,top*1.25],fns:[f],shade:[{from:p,to:q,f}],label:'Shaded region under the curve'});
  return {q:T`The diagram shows the curve $y = ${poly(cs)}$. Find the exact area of the shaded region bounded by the curve and the $x$-axis.`,fig,a:{type:'num',value:area.value,show:area.tex(),typed:area.str()},
   hint:'Find where the curve crosses the x-axis to get the limits, then integrate.',
   steps:[['Limits',T`$${poly(cs)} = 0 \Rightarrow x = ${p}$ or $x = ${q}$`],['Integrate',T`$\left[${intTex(cs)}\right]_{${p}}^{${q}}$`],['Evaluate',T`$\left(${antiAt(cs,q).tex()}\right) - \left(${antiAt(cs,p).tex()}\right) = ${area.tex()}$`]]};
 }},
 {id:'area-below',name:'Areas below the x-axis',marks:5,gen(r){
  if(r.chance(.5)){
   const p=r.int(-1,2),q=p+r.int(2,4),cs=[1,-(p+q),p*q],area=F((q-p)**3,6),f=x=>pval(cs,x),low=f((p+q)/2);
   const fig=MX.plotSVG({view:[p-1.5,q+1.5,low*1.3,-low*0.6],fns:[f],shade:[{from:p,to:q,f}],label:'Shaded region below the axis'});
   const I=antiAt(cs,q).sub(antiAt(cs,p));
   return {q:T`The shaded region $R$ is bounded by the curve $y = ${poly(cs)}$ and the $x$-axis. Find the exact area of $R$.`,fig,a:{type:'num',value:area.value,show:area.tex(),typed:area.str()},
    hint:'The region is below the axis, so the integral comes out negative. An area is always positive.',
    steps:[['Limits',T`$x = ${p}$ and $x = ${q}$`],['Integrate',T`$\displaystyle\int_{${p}}^{${q}} (${poly(cs)})\,\mathrm{d}x = ${I.tex()}$`],['Area',T`The region is below the axis, so the area is $${area.tex()}$`]]};
  }
  const k=r.int(1,3),b=k+r.int(1,2),cs=[1,-k,0],f=x=>pval(cs,x);
  const A1=antiAt(cs,k).sub(antiAt(cs,0)),A2=antiAt(cs,b).sub(antiAt(cs,k)),total=A2.sub(A1);
  const fig=MX.plotSVG({view:[-0.8,b+0.8,f(k/2)*1.6,f(b)*1.15],fns:[f],shade:[{from:0,to:b,f}],label:'Two shaded regions'});
  return {q:T`The curve $y = ${poly(cs)}$ is shown. Find the exact total area of the shaded regions between the curve, the $x$-axis and the lines $x = 0$ and $x = ${b}$.`,fig,a:{type:'num',value:total.value,show:total.tex(),typed:total.str()},
   hint:'The curve crosses the axis inside the interval. Integrate each part separately and add the sizes.',
   steps:[['Where it crosses',T`$x(x - ${k}) = 0$ at $x = 0$ and $x = ${k}$`],['Below the axis',T`$\displaystyle\int_0^{${k}} = ${A1.tex()}$, area $${A1.abs().tex()}$`],['Above the axis',T`$\displaystyle\int_{${k}}^{${b}} = ${A2.tex()}$`],['Total',T`$${A1.abs().tex()} + ${A2.tex()} = ${total.tex()}$`]]};
 }},
 {id:'area-between',name:'Area between a curve and a line',marks:6,gen(r){
  const s=r.int(-4,4),t=r.int(-4,4),p=r.int(-3,1),q=p+r.int(2,4);
  const curve=[1,s,t],m=s+p+q,c=t-p*q,area=F((q-p)**3,6);
  const f=x=>pval(curve,x),g=x=>m*x+c;
  const ys=[f(p),f(q),f((p+q)/2),g(p),g(q)],lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*0.25+1;
  const fig=MX.plotSVG({view:[p-1.5,q+1.5,lo-pad,hi+pad],fns:[f,{f:g,color:1}],shade:[{from:p,to:q,f:g,g:f}],label:'Region between curve and line'});
  const diff=[-1,p+q,-p*q];
  return {q:T`The line $y = ${terms([[m,'x'],[c,'']])}$ meets the curve $y = ${poly(curve)}$ at two points. Find the exact area of the finite region enclosed between the line and the curve.`,fig,a:{type:'num',value:area.value,show:area.tex(),typed:area.str()},
   hint:'Find where they meet. Then integrate (top − bottom) between those x-values.',
   steps:[['Intersections',T`$${poly(curve)} = ${terms([[m,'x'],[c,'']])} \Rightarrow ${poly([1,-(p+q),p*q])} = 0$, so $x = ${p}$ or $x = ${q}$`],['Top minus bottom',T`line $-$ curve $= ${poly(diff)}$`],['Integrate',T`$\left[${intTex(diff)}\right]_{${p}}^{${q}} = ${area.tex()}$`]]};
 }}
]});

/* ======================= 14. Exponentials and logarithms ======================= */
const LOGBASES=[[2,[1,2,3,4],[-4,6]],[3,[1,2,3],[-3,5]],[5,[1,2],[-3,4]]];
mathsChapter({id:'p1-exp-log',unit:'pure1',year:1,num:14,title:'Exponentials and logarithms',blurb:'eˣ, ln, the laws of logs, solving equations and modelling',spec:'6.1–6.7',
learn:[
 {t:'note',h:'Exponential functions',b:T`<p>$y = a^x$ (with $a > 0$) passes through $(0, 1)$ and has the $x$-axis as an asymptote. The special base $\mathrm{e} \approx 2.718$ is chosen so that the gradient of $y = \mathrm{e}^x$ equals its $y$-value everywhere.</p>`},
 {t:'formula',name:'Derivative of e^{kx}',tex:T`y = \mathrm{e}^{kx} \ \Rightarrow\ \frac{\mathrm{d}y}{\mathrm{d}x} = k\mathrm{e}^{kx}`,mem:true},
 {t:'explore',title:'y = A e^{kx}',params:[{id:'A',label:'A',min:0.5,max:3,step:0.5,value:1},{id:'k',label:'k',min:-2,max:2,step:0.25,value:1}],view:[-3,3,-1,8],
  plot:p=>({fns:[{f:x=>Math.exp(x),color:1,dash:true},{f:x=>p.A*Math.exp(p.k*x)},{f:x=>p.A+p.A*p.k*x,color:2,dash:true}],pts:[[0,p.A,'(0, '+num(p.A,1)+')']],stepX:1,stepY:1}),
  readout:p=>T`$y = ${num(p.A,1)}\mathrm{e}^{${num(p.k,2)}x}$<br>gradient at $x = 0$: $Ak = ${num(p.A*p.k,3)}$<br>${p.k>0?'growth':p.k<0?'decay':'constant'}`,
  note:'The dashed line through (0, A) is the tangent there. For k > 0 the curve grows; for k < 0 it decays towards the x-axis.'},
 {t:'note',h:'Logarithms',b:T`<p>$\log_a b = c$ means $a^c = b$: “what power of $a$ gives $b$?” So $\log_2 8 = 3$. The natural log $\ln x$ is $\log_{\mathrm{e}} x$, the inverse of $\mathrm{e}^x$: $\ln(\mathrm{e}^x) = x$ and $\mathrm{e}^{\ln x} = x$.</p>`},
 {t:'formula',name:'Laws of logarithms',tex:T`\log_a x + \log_a y = \log_a(xy) \qquad \log_a x - \log_a y = \log_a\!\left(\frac{x}{y}\right) \qquad k\log_a x = \log_a(x^k)`,mem:true},
 {t:'formula',name:'Change of base',book:'changeBase'},
 {t:'note',h:'Straight-line graphs from logs',b:T`<ul><li>$y = ax^n \Rightarrow \log y = n\log x + \log a$: plot $\log y$ against $\log x$; gradient $n$, intercept $\log a$.</li><li>$y = ab^x \Rightarrow \log y = x\log b + \log a$: plot $\log y$ against $x$; gradient $\log b$, intercept $\log a$.</li></ul>`},
 {t:'exam',b:'In modelling questions you may be asked to criticise the model: exponential growth carries on for ever, which real populations cannot do.'}
],
types:[
 {id:'log-evaluate',name:'Evaluate a logarithm',marks:1,quick:true,gen(r){
  const [c,ms,[klo,khi]]=r.pick(LOGBASES),m=r.pick(ms),base=c**m;let k;do k=r.int(klo,khi);while(k===m&&r.chance(.7));
  const ans=F(k,m),arg=k>=0?String(c**k):T`\frac{1}{${c**-k}}`;
  return {q:T`Find the value of $\log_{${base}} ${arg}$.`,a:{type:'num',value:ans.value,show:ans.tex(),typed:ans.str()},
   hint:T`Ask: what power of $${base}$ gives $${arg}$? Writing both as powers of $${c}$ helps.`,
   steps:[...(m===1?[['Write as a power of '+c,T`$${arg} = ${c}^{${k}}$`]]:[['Powers of '+c,T`$${base} = ${c}^{${m}}$ and $${arg} = ${c}^{${k}}$`],['Find the power',T`$(${c}^{${m}})^{x} = ${c}^{${k}} \Rightarrow ${m}x = ${k}$`]]),['Answer',T`$\log_{${base}} ${arg} = ${ans.tex()}$`]]};
 }},
 {id:'log-laws',name:'Combine logarithms',marks:3,quick:true,gen(r){
  const x=r.int(2,5),m=r.pick([2,3]),y=r.int(2,6),top=x**m*y;
  const divs=[];for(let d=2;d<top;d++)if(top%d===0&&d!==y&&d!==x&&d!==x**m)divs.push(d);if(!divs.length)return this.gen(r);
  const z=r.pick(divs),k=top/z;
  return {q:T`Write $${m}\log_a ${x} + \log_a ${y} - \log_a ${z}$ as a single logarithm $\log_a k$, where $k$ is an integer.`,a:{type:'num',value:k,pre:'$k =$'},
   hint:'Use the power law first, then combine adding as multiplying and subtracting as dividing.',
   steps:[['Power law',T`$${m}\log_a ${x} = \log_a ${x**m}$`],['Combine',T`$\log_a\left(\frac{${x**m} \times ${y}}{${z}}\right)$`],['Simplify',T`$\log_a ${k}$`]]};
 }},
 {id:'log-equation',name:'Solve a log equation',marks:4,gen(r){
  if(r.chance(.5)){
   const i=r.int(0,3),j=i+r.int(1,3),x=2**i,p=2**j-2**i,q=i+j;
   return {q:T`Solve $\log_2 x + \log_2(x + ${p}) = ${q}$.`,a:{type:'num',value:x,pre:'$x =$'},
    hint:'Combine the logs into one, then rewrite without logs. Check your solutions: you cannot take the log of a negative number.',
    steps:[['Combine',T`$\log_2\left(x(x + ${p})\right) = ${q}$`],['Remove the log',T`$x(x + ${p}) = 2^{${q}} = ${2**q}$`],['Quadratic',T`$${poly([1,p,-(2**q)])} = 0 \Rightarrow (x - ${x})(x + ${x+p}) = 0$`],['Reject the negative root',T`$x = -${x+p}$ would need $\log_2$ of a negative number, so $x = ${x}$`]]};
  }
  const c=r.pick([2,3,5]),n=1,x=r.int(3,12),b=r.int(1,x-1),a=c**n*(x-b)-x;
  return {q:T`Solve $\log_{${c}}(${lin(a)}) - \log_{${c}}(${lin(-b)}) = ${n}$.`,a:{type:'num',value:x,pre:'$x =$'},
   hint:'Combine into one log using the division law, then rewrite as a power.',
   steps:[['Combine',T`$\log_{${c}}\left(\dfrac{${lin(a)}}{${lin(-b)}}\right) = ${n}$`],['Remove the log',T`$${lin(a)} = ${c}(${lin(-b)})$`],['Solve',T`$${lin(a)} = ${c}x - ${c*b} \Rightarrow ${c-1===1?'':c-1}x = ${a+c*b}$, so $x = ${x}$`]]};
 }},
 {id:'exponential-equation',name:'Solve aˣ = b',marks:3,booklet:['changeBase'],gen(r){
  const kind=r.int(0,2),a=r.pick([2,3,5,7,4,6]);
  if(kind===0){let b;do b=r.int(10,300);while(Math.abs(Math.log(b)/Math.log(a)-Math.round(Math.log(b)/Math.log(a)))<1e-9);
   const x=Math.log(b)/Math.log(a);
   return {q:T`Solve $${a}^x = ${b}$, giving your answer to 3 significant figures.`,a:{type:'num',value:x,show:sf(x,3)},
    hint:'Take logs of both sides (any base) and bring the power down.',
    steps:[['Take logs',T`$x\ln ${a} = \ln ${b}$`],['Divide',T`$x = \dfrac{\ln ${b}}{\ln ${a}} = ${sf(x,3)}$`]]};}
  if(kind===1){const p=r.pick([2,3]),q=r.nz(-3,3),b=r.int(5,90),x=(Math.log(b)/Math.log(a)-q)/p;
   return {q:T`Solve $${a}^{${p}x ${sg(q)}} = ${b}$, giving your answer to 3 significant figures.`,a:{type:'num',value:x,show:sf(x,3)},
    hint:'Take logs of both sides and bring down the whole power.',
    steps:[['Take logs',T`$(${p}x ${sg(q)})\ln ${a} = \ln ${b}$`],['Rearrange',T`$${p}x ${sg(q)} = \dfrac{\ln ${b}}{\ln ${a}} = ${num(Math.log(b)/Math.log(a),4)}$`],['Solve',T`$x = ${sf(x,3)}$`]]};}
  let b;do b=r.pick([2,3,5,7]);while(b===a);const x=Math.log(b)/(Math.log(a)-Math.log(b));
  return {q:T`Solve $${a}^x = ${b}^{x + 1}$, giving your answer to 3 significant figures.`,a:{type:'num',value:x,show:sf(x,3)},
   hint:'Take logs of both sides, expand the bracket, then collect the x terms.',
   steps:[['Take logs',T`$x\ln ${a} = (x + 1)\ln ${b}$`],['Collect x terms',T`$x(\ln ${a} - \ln ${b}) = \ln ${b}$`],['Solve',T`$x = \dfrac{\ln ${b}}{\ln ${a} - \ln ${b}} = ${sf(x,3)}$`]]};
 }},
 {id:'ln-equation',name:'Equations with e and ln',marks:3,gen(r){
  const p=r.pick([1,2,3,4,5]),q=r.int(-4,4);
  if(r.chance(.5)){
   const b=r.pick([2,3,5,6,7,10]),x=(Math.log(b)-q)/p;
   const num_=q===0?T`\ln ${b}`:T`\ln ${b} ${sg(-q)}`,show=p===1?num_:T`\frac{${num_}}{${p}}`,typed=p===1?`ln(${b})-(${q})`:`(ln(${b})-(${q}))/${p}`;
   return {q:T`Solve $\mathrm{e}^{${terms([[p,'x'],[q,'']])}} = ${b}$, giving your answer in exact form.`,a:{type:'num',value:x,show,typed,exact:true,ph:'e.g. (ln5 - 2)/3'},
    hint:'Take ln of both sides: ln undoes e.',
    steps:[['Take ln',T`$${terms([[p,'x'],[q,'']])} = \ln ${b}$`],['Solve',T`$x = ${show}$`]]};
  }
  const c=r.int(1,3),x=(Math.exp(c)-q)/p,ec=c===1?'\\mathrm{e}':T`\mathrm{e}^{${c}}`;
  const num_=q===0?ec:T`${ec} ${sg(-q)}`,show=p===1?num_:T`\frac{${num_}}{${p}}`,typed=p===1?`e^${c}-(${q})`:`(e^${c}-(${q}))/${p}`;
  return {q:T`Solve $\ln(${terms([[p,'x'],[q,'']])}) = ${c}$, giving your answer in exact form.`,a:{type:'num',value:x,show,typed,exact:true,ph:'e.g. (e^2 + 1)/3'},
   hint:'Raise e to the power of both sides: e undoes ln.',
   steps:[['Undo ln',T`$${terms([[p,'x'],[q,'']])} = ${ec}$`],['Solve',T`$x = ${show}$`]]};
 }},
 {id:'hidden-quadratic',name:'Quadratics in eˣ',marks:4,gen(r){
  const u1=r.int(1,6);let u2;do u2=r.pick([2,3,4,5,6,-1,-2,-3]);while(u2===u1||u2===-u1);
  const sols=[u1,u2].filter(u=>u>0),xs=sols.map(Math.log);
  const showT=sols.map(u=>u===1?'0':T`\ln ${u}`).join(',\\ ');
  return {q:T`Solve $\mathrm{e}^{2x} ${sg(-(u1+u2),'\\mathrm{e}^x')} ${sg(u1*u2)} = 0$, giving your answers in exact form.`,a:{type:'list',values:xs,show:showT,typed:sols.map(u=>'ln'+u).join(', '),ph:'e.g. ln2, ln3'},
   hint:T`Let $u = \mathrm{e}^x$. Then $\mathrm{e}^{2x} = u^2$.`,
   steps:[['Substitute',T`$u^2 ${sg(-(u1+u2),'u')} ${sg(u1*u2)} = 0$`],['Factorise',T`$(${lin(-u1,'u')})(${lin(-u2,'u')}) = 0$, so $\mathrm{e}^x = ${u1}$ or $\mathrm{e}^x = ${u2}$`],['Take ln',(u2<0?T`$\mathrm{e}^x = ${u2}$ is impossible ($\mathrm{e}^x > 0$). `:'')+T`$x = ${showT}$`]]};
 }},
 {id:'modelling',name:'Exponential modelling',marks:5,gen(r){
  if(r.chance(.5)){
   const A=500*r.int(30,60),T0=r.int(2,5),kTrue=r.int(10,30)/100,V1=10*Math.round(A*Math.exp(-kTrue*T0)/10),k=Math.log(A/V1)/T0,T2=T0+r.int(2,5),V2=A*Math.exp(-k*T2);
   return {q:T`The value £$V$ of a car $t$ years after it is bought is modelled by $V = ${A}\mathrm{e}^{-kt}$. After $${T0}$ years the car is worth £$${V1}$. (a) Find $k$ to 3 significant figures. (b) Use the model to find the value of the car after $${T2}$ years.`,
    parts:[{label:'(a) $k =$',a:{type:'num',value:k}},{label:'(b) £',a:{type:'num',value:V2,tol:Math.max(0.01*V2,1),show:sf(V2,3)}}],
    hint:'Substitute the known values, isolate the exponential, then take ln of both sides.',
    steps:[['Substitute',T`$${V1} = ${A}\mathrm{e}^{-${T0}k}$`],['Isolate and take ln',T`$\mathrm{e}^{-${T0}k} = \frac{${V1}}{${A}} \Rightarrow -${T0}k = \ln\frac{${V1}}{${A}}$`],['Solve',T`$k = ${num(k,5)} \approx ${sf(k,3)}$`],['Predict',T`$V = ${A}\mathrm{e}^{-${num(k,5)} \times ${T2}} \approx ${sf(V2,3)}$, so about £$${sf(V2,3)}$`]]};
  }
  const N0=100*r.int(1,5),T0=r.int(2,6),mult=r.pick([2,3,1.5,2.5]),N1=N0*mult,k=Math.log(mult)/T0,target=N0*r.pick([10,20,8,5]),tT=Math.log(target/N0)/k;
  return {q:T`The number of bacteria $N$ in a culture $t$ hours after the start of an experiment is modelled by $N = ${N0}\mathrm{e}^{kt}$. After $${T0}$ hours there are $${N1}$ bacteria. (a) Find the exact value of $k$, or give it to 3 s.f. (b) Find the time when the number of bacteria first reaches $${target}$.`,
   parts:[{label:'(a) $k =$',a:{type:'num',value:k}},{label:'(b) $t =$',a:{type:'num',value:tT,tol:0.01*tT,unit:'hours',show:sf(tT,3)}}],
   hint:'Substitute, divide to isolate the exponential, then take ln.',
   steps:[['Find k',T`$${N1} = ${N0}\mathrm{e}^{${T0}k} \Rightarrow k = \frac{1}{${T0}}\ln ${num(mult,1)} = ${sf(k,3)}$`],['Set N equal to the target',T`$${target} = ${N0}\mathrm{e}^{kt} \Rightarrow t = \dfrac{\ln ${target/N0}}{k}$`],['Evaluate',T`$t = ${sf(tT,3)}$ hours`]]};
 }},
 {id:'log-graphs',name:'Using log graphs to find constants',marks:4,gen(r){
  if(r.chance(.5)){
   const n=r.pick([0.5,1.5,2,2.5,3,-0.5,-1.5]),c=r.int(10,95)/100,a=10**c;
   return {q:T`Two variables satisfy $y = ax^n$. A graph of $\log_{10} y$ against $\log_{10} x$ is a straight line with gradient $${n}$ that meets the vertical axis at $(0, ${c})$. Find the values of $a$ and $n$.`,
    parts:[{label:'$a =$',a:{type:'num',value:a,show:sf(a,3)}},{label:'$n =$',a:{type:'num',value:n}}],
    hint:'Take log₁₀ of both sides of y = axⁿ and compare it with Y = mX + c.',
    steps:[['Take logs',T`$\log y = n\log x + \log a$`],['Compare with the line',T`gradient $n = ${n}$, intercept $\log a = ${c}$`],['Find a',T`$a = 10^{${c}} = ${sf(a,3)}$`]]};
  }
  const m=r.int(5,40)/100,c=r.int(10,90)/100,a=10**c,b=10**m;
  return {q:T`Two variables satisfy $y = ab^x$. A graph of $\log_{10} y$ against $x$ is a straight line with gradient $${m}$ and vertical intercept $${c}$. Find the values of $a$ and $b$.`,
   parts:[{label:'$a =$',a:{type:'num',value:a,show:sf(a,3)}},{label:'$b =$',a:{type:'num',value:b,show:sf(b,3)}}],
   hint:'Take log₁₀ of both sides of y = abˣ and compare it with Y = mx + c.',
   steps:[['Take logs',T`$\log y = x\log b + \log a$`],['Compare with the line',T`$\log b = ${m}$ and $\log a = ${c}$`],['Find a and b',T`$a = 10^{${c}} = ${sf(a,3)}$, $b = 10^{${m}} = ${sf(b,3)}$`]]};
 }},
 {id:'exp-gradient',name:'Gradient of an exponential curve',marks:2,quick:true,gen(r){
  const A=r.int(1,6),k=r.nz(-3,3),x0=r.pick([0,1,2,-1]),g=A*k*Math.exp(k*x0),e=k*x0;
  const show=e===0?String(A*k):T`${A*k}\mathrm{e}^{${e}}`;
  return {q:T`Find the gradient of $y = ${A===1?'':A}\mathrm{e}^{${k===1?'':k===-1?'-':k}x}$ at the point where $x = ${x0}$. Give an exact answer or 3 significant figures.`,a:{type:'num',value:g,show},
   hint:'Differentiate the exponential, then substitute.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${A*k}\mathrm{e}^{${k===1?'':k===-1?'-':k}x}$`],['Substitute',T`At $x = ${x0}$: $${show}${e===0?'':T` \approx ${sf(g,3)}`}$`]]};
 }}
]});
})();
