/* Pure Year 2, chapters 7–12: trig and modelling, parametric equations, differentiation, numerical methods, integration, 3D vectors. */
(function(){
'use strict';
const {F,num,sf,fixed,terms,poly,sg,lin,surd,surdTex,gcd}=MX;
const T=String.raw;
const D=Math.PI/180;
const bracket=t=>String(t).startsWith('-')?'('+t+')':String(t);
const sqrtTex=n=>{const s=surd(n);return surdTex(s.k,s.n);};
const sqrtTyped=n=>{const s=surd(n);return s.n===1?String(s.k):(s.k===1?'':s.k)+'√'+s.n;};
const deg=v=>num(v,1)+'°';
const degList=vs=>vs.map(deg).join(',\\ ');
const co=c=>c===1?'':c===-1?'-':String(c);// coefficient in front of a function
const kx=k=>k===1?'x':k===-1?'-x':k+'x';
function trigSolve(f,k,lo,hi){
 let base,period;
 if(f==='sin'){if(Math.abs(k)>1+1e-12)return [];const a=Math.asin(Math.max(-1,Math.min(1,k)))/D;base=[a,180-a];period=360;}
 else if(f==='cos'){if(Math.abs(k)>1+1e-12)return [];const a=Math.acos(Math.max(-1,Math.min(1,k)))/D;base=[a,-a];period=360;}
 else{base=[Math.atan(k)/D];period=180;}
 const out=[];
 for(const b of base)for(let n=-12;n<=12;n++){const v=b+n*period;if(v>=lo-1e-7&&v<hi-1e-7&&!out.some(o=>Math.abs(o-v)<1e-6))out.push(Math.abs(v)<1e-9?0:v);}
 return out.sort((a,b)=>a-b);
}
const pval=(cs,x)=>cs.reduce((s,c)=>s*x+c,0);
const pdiff=cs=>{const n=cs.length-1;return cs.slice(0,-1).map((c,i)=>c*(n-i));};

/* ======================= 7. Trigonometry and modelling ======================= */
const ADD={
 15:{split:[45,30,'-'],sin:['\\frac{\\sqrt{6} - \\sqrt{2}}{4}','(√6-√2)/4'],cos:['\\frac{\\sqrt{6} + \\sqrt{2}}{4}','(√6+√2)/4'],tan:['2 - \\sqrt{3}','2-√3']},
 75:{split:[45,30,'+'],sin:['\\frac{\\sqrt{6} + \\sqrt{2}}{4}','(√6+√2)/4'],cos:['\\frac{\\sqrt{6} - \\sqrt{2}}{4}','(√6-√2)/4'],tan:['2 + \\sqrt{3}','2+√3']},
 105:{split:[60,45,'+'],sin:['\\frac{\\sqrt{6} + \\sqrt{2}}{4}','(√6+√2)/4'],cos:['\\frac{\\sqrt{2} - \\sqrt{6}}{4}','(√2-√6)/4'],tan:['-2 - \\sqrt{3}','-2-√3']},
 165:{split:[120,45,'+'],sin:['\\frac{\\sqrt{6} - \\sqrt{2}}{4}','(√6-√2)/4'],cos:['-\\frac{\\sqrt{6} + \\sqrt{2}}{4}','-(√6+√2)/4'],tan:['\\sqrt{3} - 2','√3-2']}
};
const EXV={sin:{30:'\\frac{1}{2}',45:'\\frac{\\sqrt{2}}{2}',60:'\\frac{\\sqrt{3}}{2}',120:'\\frac{\\sqrt{3}}{2}'},cos:{30:'\\frac{\\sqrt{3}}{2}',45:'\\frac{\\sqrt{2}}{2}',60:'\\frac{1}{2}',120:'-\\frac{1}{2}'},tan:{30:'\\frac{1}{\\sqrt{3}}',45:'1',60:'\\sqrt{3}',120:'-\\sqrt{3}'}};
const TRIPLES=[[3,4,5],[5,12,13],[8,15,17],[7,24,25]];
const RFORMS=[
 {name:T`R\sin(x + \alpha)`,expr:(a,b)=>T`${co(a)}\sin x + ${co(b)}\cos x`,expand:T`R\sin x\cos\alpha + R\cos x\sin\alpha`,maxAt:al=>90-al,f:'sin',sgn:1},
 {name:T`R\sin(x - \alpha)`,expr:(a,b)=>T`${co(a)}\sin x - ${co(b)}\cos x`,expand:T`R\sin x\cos\alpha - R\cos x\sin\alpha`,maxAt:al=>90+al,f:'sin',sgn:-1},
 {name:T`R\cos(x + \alpha)`,expr:(a,b)=>T`${co(a)}\cos x - ${co(b)}\sin x`,expand:T`R\cos x\cos\alpha - R\sin x\sin\alpha`,maxAt:al=>360-al,f:'cos',sgn:1},
 {name:T`R\cos(x - \alpha)`,expr:(a,b)=>T`${co(a)}\cos x + ${co(b)}\sin x`,expand:T`R\cos x\cos\alpha + R\sin x\sin\alpha`,maxAt:al=>al,f:'cos',sgn:-1}
];
mathsChapter({id:'p2-trig-modelling',unit:'pure2',year:2,num:7,title:'Trigonometry and modelling',blurb:'Addition and double-angle formulae, R cos(x − α), proofs and models',spec:'5.5–5.7',
learn:[
 {t:'formula',name:'Addition formulae',book:'sinAB'},
 {t:'formula',name:'',book:'cosAB'},
 {t:'formula',name:'',book:'tanAB'},
 {t:'note',h:'Double-angle formulae',b:T`<p>Put $B = A$ in the addition formulae. These are <b>not</b> in the booklet, so learn them, including all three versions of $\cos 2A$:</p>`},
 {t:'formula',name:'Double-angle formulae',tex:T`\sin 2A = 2\sin A\cos A \qquad \cos 2A = \cos^2 A - \sin^2 A = 2\cos^2 A - 1 = 1 - 2\sin^2 A \qquad \tan 2A = \frac{2\tan A}{1 - \tan^2 A}`,mem:true},
 {t:'note',h:'Writing a cos x + b sin x as one wave',b:T`<p>Any $a\cos x + b\sin x$ can be written as $R\cos(x - \alpha)$ (or $R\sin(x + \alpha)$, etc.):</p><ol><li>Expand the target: $R\cos(x - \alpha) = R\cos x\cos\alpha + R\sin x\sin\alpha$.</li><li>Match coefficients: $R\cos\alpha = a$ and $R\sin\alpha = b$.</li><li>Square and add: $R = \sqrt{a^2 + b^2}$. Divide: $\tan\alpha = \frac{b}{a}$.</li></ol><p>The maximum value is $R$, which makes finding maxima and solving equations easy.</p>`},
 {t:'explore',title:'a cos x + b sin x = R cos(x − α)',params:[{id:'a',label:'a',min:-4,max:4,step:0.5,value:3},{id:'b',label:'b',min:-4,max:4,step:0.5,value:4}],view:[0,360,-6,6],
  plot:p=>({fns:[{f:x=>p.a*Math.cos(x*D),color:1,dash:true},{f:x=>p.b*Math.sin(x*D),color:2,dash:true},{f:x=>p.a*Math.cos(x*D)+p.b*Math.sin(x*D),n:400}],stepX:60,stepY:2}),
  readout:p=>{const R=Math.hypot(p.a,p.b),al=Math.atan2(p.b,p.a)/D;return T`$R = \sqrt{${num(p.a*p.a+p.b*p.b,2)}} = ${num(R,3)}$, $\alpha = ${num(al,1)}°$<br>maximum $${num(R,3)}$ at $x = ${num((al+360)%360,1)}°$`;},
  note:'The sum of the two dashed waves is always a single wave of the same period: only its height and shift change.'},
 {t:'exam',b:T`In “show that” identity proofs, start from one side and work to the other. Don’t write the identity down and manipulate both sides.`}
],
types:[
 {id:'addition-exact',name:'Exact values with the addition formulae',marks:3,booklet:['sinAB','cosAB','tanAB'],gen(r){
  const ang=r.pick([15,75,105,165]),f=r.pick(['sin','cos','tan']),info=ADD[ang],[A,B,op]=info.split,[tex,typed]=info[f];
  const val=Math[f](ang*D),fn='\\'+f;
  const expand=f==='sin'?T`\sin ${A}°\cos ${B}° ${op} \cos ${A}°\sin ${B}°`:f==='cos'?T`\cos ${A}°\cos ${B}° ${op==='+'?'-':'+'} \sin ${A}°\sin ${B}°`:T`\dfrac{\tan ${A}° ${op} \tan ${B}°}{1 ${op==='+'?'-':'+'} \tan ${A}°\tan ${B}°}`;
  const bk=v=>String(v).startsWith('-')?T`\left(${v}\right)`:v,E=(g,x)=>bk(EXV[g][x]);
  const sub=f==='sin'?T`${EXV.sin[A]} \times ${E('cos',B)} ${op} ${E('cos',A)} \times ${E('sin',B)}`:f==='cos'?T`${EXV.cos[A]} \times ${E('cos',B)} ${op==='+'?'-':'+'} ${E('sin',A)} \times ${E('sin',B)}`:T`\dfrac{${EXV.tan[A]} ${op} ${E('tan',B)}}{1 ${op==='+'?'-':'+'} ${E('tan',A)} \times ${E('tan',B)}}`;
  return {q:T`Find the exact value of $${fn} ${ang}°$, in its simplest form.`,a:{type:'num',value:val,show:tex,typed,exact:true,ph:'e.g. (√6 + √2)/4'},
   hint:T`Write $${ang}°$ as a sum or difference of angles whose exact values you know, then use the booklet formula.`,
   steps:[['Split the angle',T`$${ang}° = ${A}° ${op} ${B}°$`],['Booklet formula',T`$${fn} ${ang}° = ${expand}$`],['Exact values',T`$= ${sub}$`],['Simplify',T`$= ${tex}$`]]};
 }},
 {id:'addition-given',name:'Addition formulae with given ratios',marks:4,booklet:['sinAB','cosAB'],gen(r){
  const [a1,b1,c1]=r.pick(TRIPLES);let t2;do t2=r.pick(TRIPLES);while(t2===TRIPLES.find(t=>t[2]===c1)&&r.chance(.6));const [a2,b2,c2]=t2;
  const sA=F(a1,c1),cA=F(b1,c1),Bobtuse=r.chance(.5),cB=F(Bobtuse?-b2:b2,c2),sB=F(a2,c2);
  const which=r.pick(['sin(A + B)','sin(A - B)','cos(A + B)','cos(A - B)']);
  const val=which==='sin(A + B)'?sA.mul(cB).add(cA.mul(sB)):which==='sin(A - B)'?sA.mul(cB).sub(cA.mul(sB)):which==='cos(A + B)'?cA.mul(cB).sub(sA.mul(sB)):cA.mul(cB).add(sA.mul(sB));
  const form=which.startsWith('sin')?(which.includes('+')?T`\sin A\cos B + \cos A\sin B`:T`\sin A\cos B - \cos A\sin B`):(which.includes('+')?T`\cos A\cos B - \sin A\sin B`:T`\cos A\cos B + \sin A\sin B`);
  return {q:T`Angle $A$ is acute with $\sin A = ${sA.tex()}$. Angle $B$ is ${Bobtuse?'obtuse':'acute'} with $\cos B = ${cB.tex()}$. Find the exact value of $${'\\'+which.slice(0,3)}${which.slice(3)}$.`,a:{type:'num',value:val.value,show:val.tex(),typed:val.str()},
   hint:'Find cos A and sin B first (right-angled triangles or the Pythagorean identity), taking care with signs.',
   steps:[['Missing ratios',T`$\cos A = ${cA.tex()}$ (acute), $\sin B = ${sB.tex()}$ (sin is positive for ${Bobtuse?'obtuse':'acute'} angles)`],['Booklet formula',T`$${form}$`],['Substitute',T`$= ${val.tex()}$`]]};
 }},
 {id:'double-exact',name:'Double-angle exact values',marks:3,gen(r){
  const [a,b,c]=r.pick(TRIPLES),obtuse=r.chance(.5),s=F(a,c),cs=F(obtuse?-b:b,c),want=r.pick(['sin','cos','tan']);
  const s2=F(2).mul(s).mul(cs),c2=F(1).sub(F(2).mul(s).mul(s)),t2=s2.div(c2),val={sin:s2,cos:c2,tan:t2}[want];
  return {q:T`Given that $\sin x = ${s.tex()}$ and $x$ is ${obtuse?'obtuse':'acute'}, find the exact value of $${'\\'+want} 2x$.`,a:{type:'num',value:val.value,show:val.tex(),typed:val.str()},
   hint:'Find cos x first (watch the sign), then use a double-angle formula.',
   steps:[['cos x',T`$\cos x = ${cs.tex()}$`],...(want!=='cos'?[['sin 2x',T`$\sin 2x = 2\sin x\cos x = ${s2.tex()}$`]]:[]),...(want!=='sin'?[['cos 2x',T`$\cos 2x = 1 - 2\sin^2 x = ${c2.tex()}$`]]:[]),...(want==='tan'?[['tan 2x',T`$\tan 2x = \dfrac{\sin 2x}{\cos 2x} = ${t2.tex()}$`]]:[])]};
 }},
 {id:'r-alpha',name:'R cos(x − α) form',marks:6,gen(r){
  const a=r.int(1,8),b=r.int(1,8),form=r.pick(RFORMS);if(a===b)return this.gen(r);
  const R2=a*a+b*b,al=Math.atan(b/a)/D,xmax=((form.maxAt(al)%360)+360)%360;
  return {q:T`(a) Express $${form.expr(a,b)}$ in the form $${form.name}$, where $R > 0$ and $0 < \alpha < 90°$. Give $R$ exactly and $\alpha$ to 2 decimal places. (b) Find the maximum value of the expression and the value of $x$, $0 \le x < 360°$, at which it occurs.`,
   parts:[{label:'(a) $R =$',a:{type:'num',value:Math.sqrt(R2),show:sqrtTex(R2),typed:sqrtTyped(R2)}},{label:'$\\alpha =$',a:{type:'num',value:al,dp:2,unit:'°'}},{label:'(b) max',a:{type:'num',value:Math.sqrt(R2),show:sqrtTex(R2),typed:sqrtTyped(R2)}},{label:'at $x =$',a:{type:'num',value:xmax,tol:0.02,unit:'°'}}],
   hint:'Expand the target form and match the coefficients of sin x and cos x.',
   steps:[['Expand',T`$${form.name} = ${form.expand}$`],['Match coefficients',T`$R\cos\alpha = ${a}$, $R\sin\alpha = ${b}$`],['Find R',T`$R = \sqrt{${a}^2 + ${b}^2} = ${sqrtTex(R2)}$`],['Find α',T`$\tan\alpha = \frac{${b}}{${a}} \Rightarrow \alpha = ${num(al,2)}°$`],['Maximum',T`Max $= ${sqrtTex(R2)}$ when the ${form.f} part equals 1: $x = ${num(xmax,2)}°$`]]};
 }},
 {id:'r-alpha-solve',name:'Solve using R cos(x − α)',marks:5,gen(r){
  const a=r.int(1,6),b=r.int(1,6),R=Math.hypot(a,b),c=r.int(1,Math.floor(R*10)-1)/10*r.pick([1,-1]);
  const al=Math.atan(b/a)/D,us=trigSolve('cos',c/R,-al,360-al),xs=us.map(u=>u+al).map(v=>((v%360)+360)%360).sort((p,q)=>p-q);
  return {q:T`Given $${co(a)}\cos x + ${co(b)}\sin x \equiv R\cos(x - \alpha)$ with $R = ${sqrtTex(a*a+b*b)}$ and $\alpha = ${num(al,2)}°$, solve $${co(a)}\cos x + ${co(b)}\sin x = ${c}$ for $0 \le x < 360°$, giving answers to 1 decimal place.`,a:{type:'list',values:xs,dp:1,tol:0.06,show:xs.map(v=>fixed(v,1)+'°').join(',\\ ')},
   hint:'Replace the left side by R cos(x − α), then solve for x − α in its shifted range.',
   steps:[['Rewrite',T`$${sqrtTex(a*a+b*b)}\cos(x - ${num(al,2)}°) = ${c}$`],['Isolate',T`$\cos(x - ${num(al,2)}°) = ${num(c/R,4)}$, with $-${num(al,2)}° \le x - \alpha < ${num(360-al,2)}°$`],['Solve for x − α',T`$x - \alpha = ${degList(us)}$`],['Add α',T`$x = ${xs.map(v=>fixed(v,1)+'°').join(',\\ ')}$`]]};
 }},
 {id:'double-solve',name:'Equations using double-angle formulae',marks:5,gen(r){
  const useSin=r.chance(.5),f=useSin?'sin':'cos',fn='\\'+f+' x';
  const pool=[F(-1),F(-1,2),F(1,2),F(1),F(2),F(-2),F(0),F(3,2)];
  let r1,r2;do{r1=r.pick(pool);r2=r.pick(pool);}while(r1.eq(r2)||(Math.abs(r1.value)>1&&Math.abs(r2.value)>1));
  let A=r1.d*r2.d,B=-(r1.d*r2.n+r2.d*r1.n),C=r1.n*r2.n;if(A%2){A*=2;B*=2;C*=2;}
  // sin: a cos2x + b sin x + c = 0 with cos 2x = 1 - 2sin²x → -2a s² + b s + (a + c) = 0 ; cos: cos 2x = 2cos²x - 1 → 2a c² + b c + (c0 - a)
  const a=useSin?-A/2:A/2,b=B,c0=useSin?C-a:C+a;
  const sols=[...trigSolve(f,r1.value,0,360),...trigSolve(f,r2.value,0,360)].sort((p,q)=>p-q);
  const fac=v=>v.n===0?fn:'('+(v.d===1?'':v.d)+fn+' '+sg(-v.n)+')';
  return {q:T`Solve $${terms([[a,'\\cos 2x'],[b,fn],[c0,'']])} = 0$ for $0 \le x < 360°$.`,a:{type:'list',values:sols,dp:1,show:degList(sols)},
   hint:T`Use the version of $\cos 2x$ written in terms of $${fn}$ only, to get a quadratic.`,
   steps:[['Replace cos 2x',useSin?T`$\cos 2x = 1 - 2\sin^2 x$`:T`$\cos 2x = 2\cos^2 x - 1$`],['Quadratic',T`$${terms([[A,'\\'+f+'^2 x'],[B,fn],[C,'']])} = 0$`],['Factorise',T`$${fac(r1)}${fac(r2)} = 0$`],['Solutions',[r1,r2].map(v=>Math.abs(v.value)>1?T`$${fn} = ${v.tex()}$: none`:T`$${fn} = ${v.tex()}$: $x = ${degList(trigSolve(f,v.value,0,360))}$`).join('; ')]]};
 }},
 {id:'model',name:'Trigonometric modelling',marks:4,gen(r){
  const p=r.int(4,9),q=r.int(1,Math.min(3,p-1)),phi=r.pick([0,15,30,45,60]),tMax=(90+phi)/30,tMin=(270+phi)/30;
  return {q:T`The depth of water, $d$ metres, at a harbour entrance $t$ hours after midnight is modelled by $d = ${p} + ${q===1?'':q}\sin(30t${phi?' - '+phi:''})°$, $0 \le t < 12$. Find (a) the maximum depth, (b) the time after midnight when it first occurs, in hours, and (c) the minimum depth.`,
   parts:[{label:'(a)',a:{type:'num',value:p+q,unit:'m'}},{label:'(b) $t =$',a:{type:'num',value:tMax,unit:'hours'}},{label:'(c)',a:{type:'num',value:p-q,unit:'m'}}],
   hint:'sin has a maximum of 1 and a minimum of −1. Set the bracket equal to 90° for the maximum.',
   steps:[['Maximum',T`$\sin(\ldots) = 1$: $d = ${p} + ${q} = ${p+q}$ m`],['When',T`$30t${phi?' - '+phi:''} = 90 \Rightarrow t = ${num(tMax,2)}$ hours`],['Minimum',T`$\sin(\ldots) = -1$: $d = ${p} - ${q} = ${p-q}$ m (at $t = ${num(tMin,2)}$)`]]};
 }}
]});

/* ======================= 8. Parametric equations ======================= */
mathsChapter({id:'p2-parametric',unit:'pure2',year:2,num:8,title:'Parametric equations',blurb:'Curves defined by a parameter, converting to Cartesian form, modelling',spec:'3.3, 3.4',
learn:[
 {t:'note',h:'What parametric equations are',b:T`<p>Instead of linking $y$ to $x$ directly, both are given in terms of a third variable, the <b>parameter</b> (often $t$ or $\theta$): $x = \mathrm{p}(t)$, $y = \mathrm{q}(t)$. Each value of $t$ gives one point on the curve.</p>`},
 {t:'note',h:'Converting to Cartesian form',b:T`<ul><li>If one equation is easy to rearrange for $t$, do so and substitute into the other: $x = 2t + 1 \Rightarrow t = \frac{x - 1}{2}$.</li><li>With trig parameters, use an identity: $x = 3\cos t$, $y = 3\sin t$ gives $x^2 + y^2 = 9\cos^2 t + 9\sin^2 t = 9$.</li></ul><p>The domain of the Cartesian equation comes from the range of $x$ in the parametric form.</p>`},
 {t:'explore',title:'Trace a parametric curve',params:[{id:'a',label:'a in x = a cos t',min:1,max:4,step:0.5,value:3},{id:'b',label:'b in y = b sin(nt)',min:1,max:4,step:0.5,value:2},{id:'n',label:'n',min:1,max:3,step:1,value:1},{id:'t',label:'t',min:0,max:6.28,step:0.02,value:1}],view:[-5,5,-4.5,4.5],
  plot:p=>({param:[{x:u=>p.a*Math.cos(u),y:u=>p.b*Math.sin(p.n*u),t:[0,2*Math.PI],n:300}],pts:[[p.a*Math.cos(p.t),p.b*Math.sin(p.n*p.t),'t = '+num(p.t,2)]],stepX:1,stepY:1}),
  readout:p=>T`$x = ${num(p.a,1)}\cos t$, $y = ${num(p.b,1)}\sin ${p.n===1?'':p.n}t$<br>at $t = ${num(p.t,2)}$: $(${num(p.a*Math.cos(p.t),2)}, ${num(p.b*Math.sin(p.n*p.t),2)})$`+(p.n===1?T`<br>Cartesian: $\frac{x^2}{${num(p.a*p.a,2)}} + \frac{y^2}{${num(p.b*p.b,2)}} = 1$ (an ellipse)`:''),
  note:'Slide t to watch the point travel round the curve. Try n = 2 for a figure-of-eight.'},
 {t:'tip',b:'To find where a parametric curve meets a line or an axis, substitute the parametric expressions into the line’s equation and solve for t first.'}
],
types:[
 {id:'point',name:'Point for a given t',marks:1,quick:true,gen(r){
  const a=r.nz(-3,3),b=r.int(-5,5),c=r.nz(-3,3),d=r.int(-5,5),t=r.int(-3,3);
  return {q:T`A curve has parametric equations $x = ${terms([[a,'t^2'],[b,'']])}$, $y = ${terms([[c,'t'],[d,'']])}$. Find the coordinates of the point where $t = ${t}$.`,a:{type:'point',values:[a*t*t+b,c*t+d]},
   hint:'Substitute t into both equations.',steps:[['Substitute',T`$x = ${a*t*t+b}$, $y = ${c*t+d}$`]]};
 }},
 {id:'find-t',name:'Find t at a point, then the other coordinate',marks:2,gen(r){
  const a=r.nz(-4,4),b=r.int(-5,5),c=r.nz(-3,3),d=r.int(-5,5),t=r.nz(-4,4),X=a*t+b,Y=c*t*t+d;
  return {q:T`The curve $C$ has parametric equations $x = ${terms([[a,'t'],[b,'']])}$, $y = ${terms([[c,'t^2'],[d,'']])}$. The point $P$ on $C$ has $x$-coordinate $${X}$. Find (a) the value of $t$ at $P$ and (b) the $y$-coordinate of $P$.`,
   parts:[{label:'(a) $t =$',a:{type:'num',value:t}},{label:'(b) $y =$',a:{type:'num',value:Y}}],
   hint:'Solve the x-equation for t, then substitute into y.',
   steps:[['Solve for t',T`$${terms([[a,'t'],[b,'']])} = ${X} \Rightarrow t = ${t}$`],['Find y',T`$y = ${c===1?'':c===-1?'-':c}(${t})^2 ${sg(d)} = ${Y}$`.replace(' + 0 =',' =')]]};
 }},
 {id:'cartesian-poly',name:'Cartesian equation (algebraic)',marks:3,gen(r){
  const a=r.pick([1,2,3,-2]),b=r.int(-4,4),c=r.nz(-3,3),d=r.int(-5,5);
  if(r.chance(.5)){
   // x = at + b, y = ct² + d  →  y = c((x - b)/a)² + d
   const k=F(c,a*a),inner=b===0?'x':'('+lin(-b)+')';
   return {q:T`A curve has parametric equations $x = ${terms([[a,'t'],[b,'']])}$, $y = ${terms([[c,'t^2'],[d,'']])}$. Find a Cartesian equation of the curve in the form $y = \mathrm{f}(x)$.`,a:{type:'expr',expr:`(${c})*((x-(${b}))/(${a}))^2+(${d})`,show:T`${k.eq(1)?'':k.eq(-1)?'-':k.tex()}${inner}^2 ${sg(d)}`.replace(' + 0',''),ph:'y = …'},
    hint:'Make t the subject of the x-equation and substitute.',
    steps:[['Make t the subject',T`$t = \dfrac{${lin(-b)}}{${a}}$`],['Substitute',T`$y = ${c}\left(\dfrac{${lin(-b)}}{${a}}\right)^2 ${sg(d)}$`.replace(' + 0$','$')],['Simplify',T`$y = ${k.eq(1)?'':k.eq(-1)?'-':k.tex()}${inner}^2 ${sg(d)}$`.replace(' + 0$','$')]]};
  }
  // x = t + b, y = c/t  →  y = c/(x - b)
  return {q:T`A curve has parametric equations $x = ${terms([[1,'t'],[b,'']])}$, $y = \dfrac{${c}}{t}$, $t \ne 0$. Find a Cartesian equation of the curve.`,a:{type:'expr',expr:`(${c})/(x-(${b}))`,show:T`\dfrac{${c}}{${lin(-b)}}`,ph:'y = …'},
   hint:'Make t the subject of the x-equation and substitute.',
   steps:[['Make t the subject',T`$t = ${lin(-b)}$`],['Substitute',T`$y = \dfrac{${c}}{${lin(-b)}}$`]]};
 }},
 {id:'cartesian-trig',name:'Cartesian equation (trig)',marks:4,gen(r){
  const kind=r.int(0,2);
  if(kind===0){const a=r.int(2,6),b=r.int(2,6),h=r.int(-4,4),k=r.int(-4,4),R=a;
   if(r.chance(.5))return {q:T`A curve has parametric equations $x = ${h===0?'':h+' + '}${R}\cos t$, $y = ${k===0?'':k+' + '}${R}\sin t$, $0 \le t < 2\pi$. Show that the curve is a circle by finding its Cartesian equation.`,
    a:{type:'eq',expr:`(x-(${h}))^2+(y-(${k}))^2-${R*R}`,showEq:T`(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${R*R}`.replace(/\(x \+ 0\)/,'x').replace(/\(y \+ 0\)/,'y')},
    hint:'Isolate cos t and sin t, then use the Pythagorean identity.',
    steps:[['Isolate',T`$\cos t = \dfrac{${lin(-h)}}{${R}}$, $\sin t = \dfrac{${lin(-k,'y')}}{${R}}$`],['Use the identity',T`$\left(\dfrac{${lin(-h)}}{${R}}\right)^2 + \left(\dfrac{${lin(-k,'y')}}{${R}}\right)^2 = 1$`],['Tidy',T`$(x ${sg(-h)})^2 + (y ${sg(-k)})^2 = ${R*R}$`.replace(/\(x \+ 0\)/,'x').replace(/\(y \+ 0\)/,'y')]]};
   return {q:T`A curve has parametric equations $x = ${a}\cos t$, $y = ${b}\sin t$. Find a Cartesian equation of the curve.`,a:{type:'eq',expr:`x^2/${a*a}+y^2/${b*b}-1`,showEq:T`\frac{x^2}{${a*a}} + \frac{y^2}{${b*b}} = 1`},
    hint:'Isolate cos t and sin t, then use the Pythagorean identity.',
    steps:[['Isolate',T`$\cos t = \frac{x}{${a}}$, $\sin t = \frac{y}{${b}}$`],['Identity',T`$\frac{x^2}{${a*a}} + \frac{y^2}{${b*b}} = 1$`]]};}
  if(kind===1){const a=r.int(1,4);
   return {q:T`A curve has parametric equations $x = ${co(a)}\sin t$, $y = \cos 2t$. Find a Cartesian equation of the curve in the form $y = \mathrm{f}(x)$.`,a:{type:'expr',expr:`1-2*(x/${a})^2`,show:T`1 - ${F(2,a*a).eq(1)?'':F(2,a*a).tex()}x^2`},
    hint:'Use the double-angle formula for cos 2t that involves sin t only.',
    steps:[['Double angle',T`$\cos 2t = 1 - 2\sin^2 t$`],['Substitute',T`$\sin t = \frac{x}{${a}}$, so $y = 1 - 2\left(\frac{x}{${a}}\right)^2 = 1 - ${F(2,a*a).eq(1)?'':F(2,a*a).tex()}x^2$`]]};}
  const a=r.int(1,4),b=r.int(1,4),sq=(v,n)=>n===1?v+'^2':T`\frac{${v}^2}{${n}}`;
  return {q:T`A curve has parametric equations $x = ${co(a)}\tan t$, $y = ${co(b)}\sec t$. Find a Cartesian equation of the curve.`,a:{type:'eq',expr:`y^2/${b*b}-x^2/${a*a}-1`,showEq:T`${sq('y',b*b)} - ${sq('x',a*a)} = 1`},
   hint:'Use the identity linking tan² and sec².',
   steps:[['Identity',T`$1 + \tan^2 t = \sec^2 t$`],['Substitute',T`$1 + ${sq('x',a*a)} = ${sq('y',b*b)}$`]]};
 }},
 {id:'meets-line',name:'Where a parametric curve meets a line',marks:5,gen(r){
  const a=r.int(1,3),t1=r.int(-3,4),t2=2-t1;if(t1===t2)return this.gen(r);
  const c=a*t1*t2;// curve x = at², y = 2at ; line y = x + c ⇒ at² - 2at + c = 0
  const P=t=>[a*t*t,2*a*t];
  return {q:T`The curve $C$ has parametric equations $x = ${co(a)}t^2$, $y = ${2*a}t$. Find the coordinates of the points where $C$ meets the line $y = x ${sg(c)}$.`.replace(' + 0$','$'),a:{type:'points',values:[P(t1),P(t2)]},
   hint:'Substitute both parametric expressions into the line and solve the quadratic in t.',
   steps:[['Substitute',T`$${2*a}t = ${co(a)}t^2 ${sg(c)}$`.replace(' + 0$','$')],['Quadratic in t',T`$${poly([a,-2*a,c],'t')} = 0 \Rightarrow t = ${t1}$ or $t = ${t2}$`],['Points',T`$(${P(t1)}), (${P(t2)})$`.replace(/\((-?\d+),(-?\d+)\)/g,'($1, $2)')]]};
 }},
 {id:'projectile',name:'Parametric modelling: a projectile',marks:4,gen(r){
  const vx=r.int(5,15),vy=r.int(8,25),g=4.9,tl=vy/g,H=vy*vy/(4*g),Rg=vx*tl;
  return {q:T`A ball is thrown from ground level. Its position $t$ seconds later is modelled by $x = ${vx}t$, $y = ${vy}t - 4.9t^2$, where $x$ and $y$ are horizontal and vertical distances in metres. Find (a) the maximum height of the ball and (b) the horizontal distance travelled when it lands.`,
   parts:[{label:'(a)',a:{type:'num',value:H,unit:'m'}},{label:'(b)',a:{type:'num',value:Rg,unit:'m'}}],
   hint:'Maximum height: complete the square on y, or find when the vertical expression stops increasing. Landing: y = 0 with t > 0.',
   steps:[['Maximum height',T`$y = ${vy}t - 4.9t^2$ is greatest at $t = \frac{${vy}}{9.8} = ${num(vy/9.8,3)}$: $y = ${sf(H,3)}$ m`],['Lands when y = 0',T`$t(${vy} - 4.9t) = 0 \Rightarrow t = ${num(tl,3)}$`],['Horizontal distance',T`$x = ${vx} \times ${num(tl,3)} = ${sf(Rg,3)}$ m`]]};
 }}
]});

/* ======================= 9. Differentiation ======================= */
// A few differentiable building blocks: [tex, expr, derivTex, derivExpr]
function stdTerm(r,kind){
 const a=r.nz(-5,5),k=r.pick([1,2,3,-2,4]);
 switch(kind){
  case 'sin':return [T`${co(a)}\sin ${kx(k)}`,`${a}*sin(${k}*x)`,T`${co(a*k)}\cos ${kx(k)}`,`${a*k}*cos(${k}*x)`];
  case 'cos':return [T`${co(a)}\cos ${kx(k)}`,`${a}*cos(${k}*x)`,T`${co(-a*k)}\sin ${kx(k)}`,`${-a*k}*sin(${k}*x)`];
  case 'exp':return [T`${co(a)}\mathrm{e}^{${kx(k)}}`,`${a}*e^(${k}*x)`,T`${co(a*k)}\mathrm{e}^{${kx(k)}}`,`${a*k}*e^(${k}*x)`];
  case 'ln':{const m=Math.abs(k);return [T`${co(a)}\ln ${kx(m)}`,`${a}*ln(${m}*x)`,(a<0?'-':'')+T`\frac{${Math.abs(a)}}{x}`,`${a}/x`];}
  case 'tan':return [T`${co(a)}\tan ${kx(k)}`,`${a}*tan(${k}*x)`,T`${co(a*k)}\sec^2 ${kx(k)}`,`${a*k}/cos(${k}*x)^2`];
  case 'pow':{const b=r.pick([2,3,5,10]);return [T`${b}^x`,`${b}^x`,T`${b}^x\ln ${b}`,`${b}^x*ln(${b})`];}
 }
}
function implicitCurve(r){
 const a=r.nz(-2,2),b=r.int(-3,3),c=r.nz(-2,2),d=r.int(-4,4),e=r.int(-4,4),x0=r.nz(-3,3),y0=r.nz(-3,3);
 const K=a*x0*x0+b*x0*y0+c*y0*y0+d*x0+e*y0;
 return {a,b,c,d,e,x0,y0,K,tex:terms([[a,'x^2'],[b,'xy'],[c,'y^2'],[d,'x'],[e,'y']])};
}
mathsChapter({id:'p2-differentiation',unit:'pure2',year:2,num:9,title:'Differentiation',blurb:'Trig, exponential and log derivatives; chain, product and quotient rules; parametric and implicit differentiation',spec:'7.1–7.6',
learn:[
 {t:'formula',name:'Standard derivatives to learn',tex:T`\frac{\mathrm{d}}{\mathrm{d}x}(\sin kx) = k\cos kx \quad \frac{\mathrm{d}}{\mathrm{d}x}(\cos kx) = -k\sin kx \quad \frac{\mathrm{d}}{\mathrm{d}x}(\mathrm{e}^{kx}) = k\mathrm{e}^{kx} \quad \frac{\mathrm{d}}{\mathrm{d}x}(\ln x) = \frac{1}{x} \quad \frac{\mathrm{d}}{\mathrm{d}x}(a^x) = a^x\ln a`,mem:true},
 {t:'formula',name:'In the booklet',book:'dTan'},
 {t:'formula',name:'',book:'dSec'},
 {t:'formula',name:'',book:'dCosec'},
 {t:'formula',name:'',book:'dCot'},
 {t:'formula',name:'Chain and product rules',tex:T`\frac{\mathrm{d}y}{\mathrm{d}x} = \frac{\mathrm{d}y}{\mathrm{d}u} \times \frac{\mathrm{d}u}{\mathrm{d}x} \qquad \frac{\mathrm{d}}{\mathrm{d}x}(uv) = u\frac{\mathrm{d}v}{\mathrm{d}x} + v\frac{\mathrm{d}u}{\mathrm{d}x}`,mem:true},
 {t:'formula',name:'Quotient rule',book:'quotient'},
 {t:'note',h:'Parametric and implicit differentiation',b:T`<p><b>Parametric:</b> $\dfrac{\mathrm{d}y}{\mathrm{d}x} = \dfrac{\mathrm{d}y/\mathrm{d}t}{\mathrm{d}x/\mathrm{d}t}$ (learn this).</p><p><b>Implicit:</b> differentiate every term with respect to $x$; any term in $y$ picks up a factor $\frac{\mathrm{d}y}{\mathrm{d}x}$ by the chain rule, e.g. $\frac{\mathrm{d}}{\mathrm{d}x}(y^2) = 2y\frac{\mathrm{d}y}{\mathrm{d}x}$ and $\frac{\mathrm{d}}{\mathrm{d}x}(xy) = x\frac{\mathrm{d}y}{\mathrm{d}x} + y$. Then collect the $\frac{\mathrm{d}y}{\mathrm{d}x}$ terms.</p>`},
 {t:'note',h:'Concavity and points of inflection',b:T`<p>A curve is <b>concave</b> where $\mathrm{f}''(x) \le 0$ and <b>convex</b> where $\mathrm{f}''(x) \ge 0$. A <b>point of inflection</b> is where it changes from one to the other, so $\mathrm{f}''(x)$ changes sign there.</p>`},
 {t:'explore',title:'Concave or convex?',params:[{id:'a',label:'x',min:-2.5,max:2.5,step:0.1,value:-1}],view:[-3,3,-4,4],
  plot:p=>{const f=x=>x**3/2-1.5*x,fd=x=>1.5*x*x-1.5;return {fns:[f,{f:x=>f(p.a)+fd(p.a)*(x-p.a),color:1,dash:true}],pts:[[p.a,f(p.a),''],[0,0,'inflection']],stepX:1,stepY:1};},
  readout:p=>T`$y = \tfrac{1}{2}x^3 - \tfrac{3}{2}x$, $\mathrm{f}''(x) = 3x$<br>at $x = ${num(p.a,1)}$: $\mathrm{f}''(x) = ${num(3*p.a,1)}$, so `+(p.a<-1e-9?'concave (tangent lies above the curve)':p.a>1e-9?'convex (tangent lies below the curve)':'point of inflection'),
  note:'Watch the tangent cross from above the curve to below as you pass the inflection point at the origin.'},
 {t:'exam',b:'Connected rates of change: write down the chain of derivatives you need, e.g. dA/dt = dA/dr × dr/dt, before substituting numbers.'}
],
types:[
 {id:'standard',name:'Standard derivatives',marks:2,quick:true,booklet:['dTan'],gen(r){
  const [k1,k2]=r.shuffle(['sin','cos','exp','ln','tan','pow']).slice(0,2),t1=stdTerm(r,k1),t2=stdTerm(r,k2);
  const join=(a,b)=>a+(b.startsWith('-')?' - '+b.slice(1):' + '+b);
  return {q:T`Differentiate $y = ${join(t1[0],t2[0])}$ with respect to $x$.`,a:{type:'expr',expr:`${t1[3]}+(${t2[3]})`,show:join(t1[2],t2[2]),domain:[0.2,0.7]},
   hint:'Differentiate each term separately using the standard results.',
   steps:[['First term',T`$${t1[0]} \to ${t1[2]}$`],['Second term',T`$${t2[0]} \to ${t2[2]}$`],['Answer',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${join(t1[2],t2[2])}$`]]};
 }},
 {id:'chain',name:'Chain rule',marks:3,gen(r){
  const kind=r.int(0,4),a=r.int(1,4),b=r.nz(-5,5),n=r.pick([3,4,5,-1,-2]),m=r.int(2,5);
  const L=terms([[a,'x'],[b,'']]),Le=`(${a}*x+(${b}))`;
  const opts=[
   [T`(${L})^{${n}}`,`${Le}^${n}`,T`${n*a}(${L})^{${n-1}}`,`${n*a}*${Le}^(${n-1})`,'Let u be the bracket: bring the power down and multiply by du/dx.'],
   [T`\mathrm{e}^{${co(a)}x^2}`,`e^(${a}*x^2)`,T`${2*a}x\mathrm{e}^{${co(a)}x^2}`,`${2*a}*x*e^(${a}*x^2)`,'Let u = the power: the derivative of e^u is e^u × du/dx.'],
   [T`\ln(${terms([[a,'x^2'],[Math.abs(b),'']])})`,`ln(${a}*x^2+${Math.abs(b)})`,T`\dfrac{${2*a}x}{${terms([[a,'x^2'],[Math.abs(b),'']])}}`,`${2*a}*x/(${a}*x^2+${Math.abs(b)})`,'The derivative of ln u is (du/dx) ÷ u.'],
   [T`\sin^{${m}} x`,`sin(x)^${m}`,T`${m}\sin^{${m-1}} x\cos x`.replace('^{1}',''),`${m}*sin(x)^${m-1}*cos(x)`,'Let u = sin x, so y = uⁿ.'],
   [T`\sqrt{${terms([[a,'x^2'],[Math.abs(b),'']])}}`,`sqrt(${a}*x^2+${Math.abs(b)})`,T`\dfrac{${co(a)}x}{\sqrt{${terms([[a,'x^2'],[Math.abs(b),'']])}}}`,`${a}*x/sqrt(${a}*x^2+${Math.abs(b)})`,'Write it as a power ½, then use the chain rule.']
  ];
  const [qt,qe,at,ae,hint]=opts[kind];
  return {q:T`Find $\dfrac{\mathrm{d}y}{\mathrm{d}x}$ when $y = ${qt}$.`,a:{type:'expr',expr:ae,show:at},hint,
   steps:[['Spot the inner function','The expression is a function of a function, so use the chain rule.'],['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${at}$`]]};
 }},
 {id:'product',name:'Product rule',marks:3,gen(r){
  const n=r.int(1,3),k=r.pick([2,3,-1,-2]),kind=r.int(0,3),xn=n===1?'x':'x^{'+n+'}',xn1=n===1?'':n===2?'x':'x^{'+(n-1)+'}';
  const opts=[
   [T`${xn}\mathrm{e}^{${kx(k)}}`,`x^${n}*e^(${k}*x)`,`${n}*x^${n-1}*e^(${k}*x)+${k}*x^${n}*e^(${k}*x)`,T`${n===1?'':n}${xn1}\mathrm{e}^{${kx(k)}} ${sg(k,xn+'\\mathrm{e}^{'+kx(k)+'}')}`],
   [T`${xn}\sin ${kx(Math.abs(k))}`,`x^${n}*sin(${Math.abs(k)}*x)`,`${n}*x^${n-1}*sin(${Math.abs(k)}*x)+${Math.abs(k)}*x^${n}*cos(${Math.abs(k)}*x)`,T`${n===1?'':n}${xn1}\sin ${kx(Math.abs(k))} + ${co(Math.abs(k))}${xn}\cos ${kx(Math.abs(k))}`],
   [T`${xn}\ln x`,`x^${n}*ln(x)`,`${n}*x^${n-1}*ln(x)+x^${n-1}`,T`${n===1?'':n}${xn1}\ln x + ${xn1||'1'}`],
   [T`${xn}\cos ${kx(Math.abs(k))}`,`x^${n}*cos(${Math.abs(k)}*x)`,`${n}*x^${n-1}*cos(${Math.abs(k)}*x)-${Math.abs(k)}*x^${n}*sin(${Math.abs(k)}*x)`,T`${n===1?'':n}${xn1}\cos ${kx(Math.abs(k))} - ${co(Math.abs(k))}${xn}\sin ${kx(Math.abs(k))}`]
  ];
  const [qt,qe,ae,at]=opts[kind];
  return {q:T`Differentiate $y = ${qt}$.`,a:{type:'expr',expr:ae,show:at},
   hint:T`Let $u = ${xn}$ and let $v$ be the other factor. Find both derivatives, then combine.`,
   steps:[['Choose u and v',T`$u = ${xn}$, $v = ${qt.replace(xn,'')}$`],['Product rule',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${at}$`]]};
 }},
 {id:'quotient',name:'Quotient rule',marks:3,booklet:['quotient'],gen(r){
  const kind=r.int(0,3);
  if(kind===0){const a=r.nz(-4,4),b=r.int(-5,5),c=r.nz(1,3),d=r.nz(-5,5),num_=a*d-b*c;if(num_===0)return this.gen(r);
   return {q:T`Show that the derivative of $y = \dfrac{${terms([[a,'x'],[b,'']])}}{${terms([[c,'x'],[d,'']])}}$ can be written as $\dfrac{k}{(${terms([[c,'x'],[d,'']])})^2}$, and find $k$.`,a:{type:'num',value:num_,pre:'$k =$'},
    hint:'Use the booklet quotient rule with f(x) the numerator and g(x) the denominator. Most terms cancel.',
    steps:[['Quotient rule',T`$\dfrac{${a}(${terms([[c,'x'],[d,'']])}) - ${bracket(c)}(${terms([[a,'x'],[b,'']])})}{(${terms([[c,'x'],[d,'']])})^2}$`],['Simplify the numerator',T`$${a*d} - ${bracket(b*c)} = ${num_}$`]]};}
  const opts=[
   [T`\dfrac{\mathrm{e}^{2x}}{x}`,`e^(2*x)*(2*x-1)/x^2`,T`\dfrac{\mathrm{e}^{2x}(2x - 1)}{x^2}`],
   [T`\dfrac{\sin x}{x}`,`(x*cos(x)-sin(x))/x^2`,T`\dfrac{x\cos x - \sin x}{x^2}`],
   [T`\dfrac{\ln x}{x}`,`(1-ln(x))/x^2`,T`\dfrac{1 - \ln x}{x^2}`],
   [T`\dfrac{x}{x^2 + 4}`,`(4-x^2)/(x^2+4)^2`,T`\dfrac{4 - x^2}{(x^2 + 4)^2}`]
  ];
  const [qt,ae,at]=opts[kind-1+(r.chance(.5)?0:1)];
  return {q:T`Differentiate $y = ${qt}$, simplifying your answer.`,a:{type:'expr',expr:ae,show:at},
   hint:'Use the booklet quotient rule. Differentiate the top and bottom separately first.',
   steps:[['Quotient rule',T`$\dfrac{\mathrm{f}'\mathrm{g} - \mathrm{f}\mathrm{g}'}{\mathrm{g}^2}$`],['Simplify',T`$${at}$`]]};
 }},
 {id:'parametric-gradient',name:'Gradient of a parametric curve',marks:3,gen(r){
  const p=r.int(-3,3),q=r.int(-5,5),t=r.nz(-3,3);if(2*t+p===0)return this.gen(r);
  const g=F(3*t*t+q,2*t+p);
  return {q:T`A curve has parametric equations $x = ${terms([[1,'t^2'],[p,'t']])}$, $y = ${terms([[1,'t^3'],[q,'t']])}$. Find the gradient of the curve at the point where $t = ${t}$.`,a:{type:'num',value:g.value,show:g.tex(),typed:g.str()},
   hint:'Differentiate x and y with respect to t, then divide.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}x}{\mathrm{d}t} = ${terms([[2,'t'],[p,'']])}$, $\dfrac{\mathrm{d}y}{\mathrm{d}t} = ${terms([[3,'t^2'],[q,'']])}$`],['Divide',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = \dfrac{${terms([[3,'t^2'],[q,'']])}}{${terms([[2,'t'],[p,'']])}}$`],['Substitute',T`At $t = ${t}$: $\dfrac{${3*t*t+q}}{${2*t+p}} = ${g.tex()}$`]]};
 }},
 {id:'implicit',name:'Implicit differentiation',marks:5,gen(r){
  const C=implicitCurve(r),{a,b,c,d,e,x0,y0}=C,top=-(2*a*x0+b*y0+d),bot=b*x0+2*c*y0+e;if(bot===0)return this.gen(r);
  const g=F(top,bot),dd=T`\frac{\mathrm{d}y}{\mathrm{d}x}`;
  const diffTerms=[a?`${2*a}x`:'',b?T`${co(b)}\left(x${dd} + y\right)`:'',c?`${2*c}y${dd}`:'',d?`${d}`:'',e?`${co(e)}${dd}`:''].filter(Boolean).join(' + ').replace(/\+ -/g,'- ');
  return {q:T`The curve $C$ has equation $${C.tex} = ${C.K}$. Find the gradient of $C$ at the point $(${x0}, ${y0})$.`,a:{type:'num',value:g.value,show:g.tex(),typed:g.str()},
   hint:'Differentiate term by term with respect to x. Terms in y get a dy/dx; the xy term needs the product rule.',
   steps:[['Differentiate',T`$${diffTerms} = 0$`],['Collect dy/dx',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x}(${terms([[b,'x'],[2*c,'y'],[e,'']])}) = ${terms([[-2*a,'x'],[-b,'y'],[-d,'']])}$`],['Substitute the point',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = \dfrac{${top}}{${bot}} = ${g.tex()}$`]]};
 }},
 {id:'stationary',name:'Stationary points of exp and log curves',marks:4,gen(r){
  const kind=r.int(0,3);
  if(kind===0){const a=r.int(-2,4),x=a-1;return {q:T`Find the exact coordinates of the stationary point of $y = (${lin(-a)})\mathrm{e}^x$.`,a:{type:'point',values:[x,-Math.exp(x)],typed:`(${x}, -e^${x})`,ph:'e.g. (2, -e^2)'},
   hint:'Product rule, then use the fact that eˣ is never zero.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = \mathrm{e}^x + (${lin(-a)})\mathrm{e}^x = (${lin(1-a)})\mathrm{e}^x$`],['Solve',T`$\mathrm{e}^x \ne 0$, so $x = ${x}$`],['Point',T`$\left(${x}, -\mathrm{e}^{${x}}\right)$`]]};}
  if(kind===1){const k=r.int(1,4);return {q:T`Find the exact coordinates of the stationary point of $y = x\mathrm{e}^{-${k===1?'':k}x}$.`,a:{type:'point',values:[1/k,1/(k*Math.E)],typed:`(1/${k}, 1/(${k}e))`},
   hint:'Product rule, then factorise out the exponential.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = \mathrm{e}^{-${k===1?'':k}x}(1 - ${k===1?'':k}x)$`],['Solve',T`$x = ${F(1,k).tex()}$`],['Point',T`$\left(${F(1,k).tex()}, \dfrac{1}{${k===1?'':k}\mathrm{e}}\right)$`]]};}
  if(kind===2)return {q:T`Find the exact coordinates of the stationary point of $y = \dfrac{\ln x}{x}$, $x > 0$.`,a:{type:'point',values:[Math.E,1/Math.E],typed:'(e, 1/e)'},
   hint:'Use the quotient rule, then solve ln x = 1.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = \dfrac{1 - \ln x}{x^2}$`],['Solve',T`$\ln x = 1 \Rightarrow x = \mathrm{e}$`],['Point',T`$\left(\mathrm{e}, \frac{1}{\mathrm{e}}\right)$`]]};
  const m=r.int(1,3),a=2*m*m;
  return {q:T`Find the exact coordinates of the stationary point of $y = x^2 - ${a}\ln x$, $x > 0$.`,a:{type:'point',values:[m,m*m-a*Math.log(m)],typed:`(${m}, ${m*m}-${a}ln(${m}))`},
   hint:'Differentiate, multiply through by x, and solve.',
   steps:[['Differentiate',T`$\dfrac{\mathrm{d}y}{\mathrm{d}x} = 2x - \dfrac{${a}}{x}$`],['Solve',T`$2x^2 = ${a} \Rightarrow x = ${m}$ (since $x > 0$)`],['Point',m===1?T`$(1, 1)$`:T`$(${m}, ${m*m} - ${a}\ln ${m})$`]]};
 }},
 {id:'concavity',name:'Concavity and points of inflection',marks:3,gen(r){
  const s=r.nz(-3,3),b=3*s,c=r.int(-6,6),d=r.int(-6,6),cs=[1,b,c,d],x=-s,y=pval(cs,x);
  if(r.chance(.5))return {q:T`Find the coordinates of the point of inflection on the curve $y = ${poly(cs)}$.`,a:{type:'point',values:[x,y]},
   hint:'Find where the second derivative is zero (and changes sign).',
   steps:[['Second derivative',T`$\dfrac{\mathrm{d}^2y}{\mathrm{d}x^2} = ${terms([[6,'x'],[2*b,'']])}$`],['Set to zero',T`$x = ${x}$ (and $\mathrm{f}''$ changes sign there, as it is linear)`],['Point',T`$(${x}, ${y})$`]]};
  const convex=r.chance(.5);
  return {q:T`Find the set of values of $x$ for which $\mathrm{f}(x) = ${poly(cs)}$ is ${convex?'convex':'concave'}.`,a:{type:'ineq',intervals:convex?[[x,Infinity,true,false]]:[[-Infinity,x,false,true]],loose:true,ph:convex?'e.g. x ≥ 2':'e.g. x ≤ 2'},
   hint:convex?'Convex means the second derivative is at least zero.':'Concave means the second derivative is at most zero.',
   steps:[['Second derivative',T`$\mathrm{f}''(x) = ${terms([[6,'x'],[2*b,'']])}$`],['Inequality',convex?T`$${terms([[6,'x'],[2*b,'']])} \ge 0 \Rightarrow x \ge ${x}$`:T`$${terms([[6,'x'],[2*b,'']])} \le 0 \Rightarrow x \le ${x}$`]]};
 }},
 {id:'rates',name:'Connected rates of change',marks:4,booklet:['sphere'],gen(r){
  const kind=r.int(0,2),R=r.int(2,12),k=r.pick([0.5,0.2,2,3,0.1,1.5]);
  if(kind===0){const ans=8*Math.PI*R*k;
   return {q:T`The radius of a spherical balloon is increasing at a constant rate of $${k}$ cm s⁻¹. Find the rate at which its surface area is increasing when the radius is $${R}$ cm.`,a:{type:'num',value:ans,show:T`${num(8*R*k,3)}\pi \approx ${sf(ans,3)}`,unit:'cm² s⁻¹'},
    hint:'Use the surface area formula from the booklet, differentiate with respect to r, then use the chain rule with dr/dt.',
    steps:[['Formula',T`$S = 4\pi r^2 \Rightarrow \dfrac{\mathrm{d}S}{\mathrm{d}r} = 8\pi r$`],['Chain rule',T`$\dfrac{\mathrm{d}S}{\mathrm{d}t} = \dfrac{\mathrm{d}S}{\mathrm{d}r} \times \dfrac{\mathrm{d}r}{\mathrm{d}t} = 8\pi(${R})(${k})$`],['Evaluate',T`$${num(8*R*k,3)}\pi \approx ${sf(ans,3)}$ cm² s⁻¹`]]};}
  if(kind===1){const V=r.int(5,60),ans=V/(3*R*R);
   return {q:T`Water is poured into a cube-shaped tank so that its volume increases at $${V}$ cm³ s⁻¹. The tank is a cube of side $x$ cm that is being filled at a constant rate, modelled so that $V = x^3$. Find the rate of increase of $x$ when $x = ${R}$.`,a:{type:'num',value:ans,unit:'cm s⁻¹'},
    hint:'Find dV/dx, then rearrange the chain rule to get dx/dt.',
    steps:[['Differentiate',T`$\dfrac{\mathrm{d}V}{\mathrm{d}x} = 3x^2$`],['Chain rule',T`$\dfrac{\mathrm{d}x}{\mathrm{d}t} = \dfrac{\mathrm{d}V}{\mathrm{d}t} \div \dfrac{\mathrm{d}V}{\mathrm{d}x} = \dfrac{${V}}{3(${R})^2}$`],['Evaluate',T`$${sf(ans,3)}$ cm s⁻¹`]]};}
  const ans=2*Math.PI*R*k;
  return {q:T`A circular ripple spreads so that its radius increases at $${k}$ cm s⁻¹. Find the rate of increase of the area enclosed by the ripple when the radius is $${R}$ cm.`,a:{type:'num',value:ans,show:T`${num(2*R*k,3)}\pi \approx ${sf(ans,3)}`,unit:'cm² s⁻¹'},
   hint:'Write the area of a circle in terms of r, differentiate, then use the chain rule.',
   steps:[['Area',T`$A = \pi r^2 \Rightarrow \dfrac{\mathrm{d}A}{\mathrm{d}r} = 2\pi r$`],['Chain rule',T`$\dfrac{\mathrm{d}A}{\mathrm{d}t} = 2\pi(${R})(${k}) = ${num(2*R*k,3)}\pi \approx ${sf(ans,3)}$ cm² s⁻¹`]]};
 }}
]});

/* ======================= 10. Numerical methods ======================= */
function bisect(f,lo,hi){for(let i=0;i<80;i++){const m=(lo+hi)/2;if(Math.sign(f(m))===Math.sign(f(lo)))lo=m;else hi=m;}return (lo+hi)/2;}
const FAILS=[
 {s:T`$\mathrm{f}(x) = \dfrac{1}{x - 2}$: $\mathrm{f}(1) < 0$ and $\mathrm{f}(3) > 0$, but there is no root between 1 and 3.`,a:'The function is not continuous: it has an asymptote at x = 2.',d:['There are two roots in the interval that cancel out.','The root is repeated, so the curve only touches the axis.','The interval is too wide for the calculator.']},
 {s:T`$\mathrm{f}(x) = (x - 2)^2$ has a root at $x = 2$, but $\mathrm{f}(1)$ and $\mathrm{f}(3)$ are both positive.`,a:'The root is repeated, so the curve touches the axis without crossing it.',d:['The function is not continuous at x = 2.','There are no roots at all.','The interval contains an asymptote.']},
 {s:T`$\mathrm{f}(x) = (x - 1.2)(x - 1.8)$: $\mathrm{f}(1)$ and $\mathrm{f}(2)$ are both positive, but there are roots between 1 and 2.`,a:'There are two roots in the interval, so the sign changes twice.',d:['The function is not continuous.','The roots are repeated.','The function has no roots.']},
 {s:T`Newton–Raphson is used on $\mathrm{f}(x) = x^3 - 3x + 1$ starting from $x_0 = 1$, but no value of $x_1$ can be found.`,a:T`It fails because $\mathrm{f}'(1) = 0$, so the formula divides by zero (the tangent is horizontal).`,d:['It fails because f(1) = 0.','It works and converges to x = 1.','It fails because the function is not a polynomial.']}
];
mathsChapter({id:'p2-numerical',unit:'pure2',year:2,num:10,title:'Numerical methods',blurb:'Locating roots, iteration and the Newton–Raphson method',spec:'9.1–9.3',
learn:[
 {t:'note',h:'Locating roots by a change of sign',b:T`<p>If $\mathrm{f}$ is <b>continuous</b> on $[a, b]$ and $\mathrm{f}(a)$ and $\mathrm{f}(b)$ have opposite signs, there is at least one root between $a$ and $b$.</p><p>It can fail if the function has an asymptote, if the root is repeated (the curve touches the axis), or if there are two roots close together.</p>`},
 {t:'note',h:'Iteration',b:T`<p>Rearrange $\mathrm{f}(x) = 0$ into $x = \mathrm{g}(x)$, then use $x_{n+1} = \mathrm{g}(x_n)$. Diagrams show a <b>staircase</b> or a <b>cobweb</b>. The iteration converges if $|\mathrm{g}'(x)| < 1$ near the root.</p>`},
 {t:'formula',name:'Newton–Raphson',book:'newton'},
 {t:'explore',title:'Newton–Raphson step by step',params:[{id:'x0',label:'starting value x₀',min:-2.5,max:3,step:0.1,value:2.5},{id:'n',label:'steps shown',min:1,max:4,step:1,value:1}],view:[-3,3.5,-6,10],
  plot:p=>{const f=x=>x**3-2*x-2,fd=x=>3*x*x-2;let x=p.x0;const segs=[],pts=[];for(let i=0;i<p.n;i++){const y=f(x),g=fd(x);if(Math.abs(g)<1e-9)break;const nx=x-y/g;segs.push([x,0,x,y,'dash'],[x,y,nx,0]);pts.push([x,y,'']);x=nx;}pts.push([x,0,'x'+Math.round(p.n)]);return {fns:[f],segs,pts,stepX:1,stepY:2};},
  readout:p=>{const f=x=>x**3-2*x-2,fd=x=>3*x*x-2;let x=p.x0;const out=[];for(let i=0;i<p.n;i++){const g=fd(x);if(Math.abs(g)<1e-9){out.push('f′ = 0: the method fails');break;}x=x-f(x)/g;out.push(T`$x_{${i+1}} = ${num(x,5)}$`);}return T`$\mathrm{f}(x) = x^3 - 2x - 2$<br>`+out.join('<br>');},
  note:'Each step follows the tangent down to the x-axis. Start near x = 0.8 to see what happens close to a stationary point.'},
 {t:'exam',b:'To show a root is correct to a given accuracy, test the upper and lower bounds (e.g. 1.7685 and 1.7695 for 1.769) and show a change of sign.'}
],
types:[
 {id:'locate',name:'Locate a root between integers',marks:2,quick:true,gen(r){
  let f,ft,root;
  if(r.chance(.6)){const p=r.int(1,6),q=r.int(-40,40);f=x=>x**3+p*x+q;ft=poly([1,0,p,q]);root=bisect(f,-10,10);}
  else{const k=r.int(2,8);f=x=>Math.log(x)+x-k;ft=T`\ln x + x - ${k}`;root=bisect(f,0.01,20);}
  const n=Math.floor(root);if(Math.abs(root-n)<1e-6||Math.abs(root-n-1)<1e-6)return this.gen(r);
  return {q:T`The equation $${ft} = 0$ has exactly one real root, $\alpha$. Find the integer $n$ such that $n < \alpha < n + 1$.`,a:{type:'num',value:n,pre:'$n =$'},
   hint:'Evaluate the function at consecutive integers and look for a change of sign.',
   steps:[['Evaluate',T`$\mathrm{f}(${n}) = ${num(f(n),3)}$ and $\mathrm{f}(${n+1}) = ${num(f(n+1),3)}$`],['Change of sign','The function is continuous and changes sign, so the root lies between them: n = '+n]]};
 }},
 {id:'iterate',name:'Iteration',marks:3,gen(r){
  const cube=r.chance(.5),a=r.int(2,6),b=r.int(1,9),x1=r.int(1,3),g=x=>cube?Math.cbrt(a*x+b):Math.sqrt(a*x+b);
  const xs=[x1];for(let i=0;i<3;i++)xs.push(g(xs[i]));
  const gt=cube?T`\sqrt[3]{${a}x_n + ${b}}`:T`\sqrt{${a}x_n + ${b}}`;
  return {q:T`Using the iteration $x_{n+1} = ${gt}$ with $x_1 = ${x1}$, find $x_2$, $x_3$ and $x_4$, giving each to 4 decimal places.`,
   parts:[2,3,4].map(i=>({label:'$x_'+i+' =$',a:{type:'num',value:xs[i-1],tol:0.00015,show:MX.fixed(xs[i-1],4)}})),
   hint:'Type the formula into your calculator using ANS, so you don’t lose accuracy between steps.',
   steps:[2,3,4].map(i=>['x'+'₂₃₄'[i-2],T`$x_{${i}} = ${cube?T`\sqrt[3]{${a}(${num(xs[i-2],4)}) + ${b}}`:T`\sqrt{${a}(${num(xs[i-2],4)}) + ${b}}`} = ${MX.fixed(xs[i-1],4)}$`])};
 }},
 {id:'newton',name:'Newton–Raphson',marks:4,booklet:['newton'],gen(r){
  const kind=r.int(0,1);let cs,x0;
  if(kind===0){cs=[1,r.int(-3,3),r.int(-6,2),r.int(-6,6)];x0=r.int(-2,3);}
  else{const a=r.pick([2,3,5,6,7,10,11,13]);cs=[1,0,-a];x0=Math.round(Math.sqrt(a))||1;}
  const d=pdiff(cs),fx=pval(cs,x0),gx=pval(d,x0);if(gx===0||fx===0)return this.gen(r);
  const x1=x0-fx/gx;
  return {q:T`Taking $x_0 = ${x0}$ as a first approximation to a root of $${poly(cs)} = 0$, apply the Newton–Raphson procedure once to find $x_1$, giving your answer to 3 decimal places.`,a:{type:'num',value:x1,dp:3,show:MX.fixed(x1,3)},
   hint:'Differentiate f(x), then substitute x₀ into the booklet formula.',
   steps:[['Derivative',T`$\mathrm{f}'(x) = ${poly(d)}$`],['Evaluate',T`$\mathrm{f}(${x0}) = ${fx}$, $\mathrm{f}'(${x0}) = ${gx}$`],['Newton–Raphson',T`$x_1 = ${x0} - \dfrac{${fx}}{${gx}} = ${MX.fixed(x1,3)}$`]]};
 }},
 {id:'rearrange',name:'Rearranging into x = g(x)',marks:2,quick:true,gen(r){
  const p=r.int(2,7),q=r.pick([1,2,3,4,5,6,7,8,9].filter(v=>v!==p));
  const right=[T`$x = \sqrt[3]{${q} - ${p}x}$`,T`$x = \dfrac{${q} - x^3}{${p}}$`,T`$x = \dfrac{${q}}{x^2 + ${p}}$`];
  const wrong=[T`$x = \sqrt[3]{${q} + ${p}x}$`,T`$x = \dfrac{x^3 - ${q}}{${p}}$`,T`$x = \dfrac{${q}}{x^2 - ${p}}$`,T`$x = \dfrac{${p} - x^3}{${q}}$`,T`$x = \sqrt[3]{${p}x - ${q}}$`];
  const ok=r.pick(right);
  return {q:T`Which of these is a correct rearrangement of $x^3 + ${p}x - ${q} = 0$ into the form $x = \mathrm{g}(x)$?`,a:{type:'mc',options:[ok,...r.shuffle(wrong).slice(0,3)],correct:0},
   hint:'Rearrange the equation yourself, or substitute each option back and see if it gives the original equation.',
   steps:[['Check','Rearranging '+T`$x^3 + ${p}x - ${q} = 0$`+' correctly gives '+ok+'.'],['Others','The other options have a sign error or move a term incorrectly.']]};
 }},
 {id:'failure',name:'When methods fail',marks:1,quick:true,gen(r){
  const P=r.pick(FAILS);
  return {q:P.s+' Why?',a:{type:'mc',options:[P.a,...P.d],correct:0},hint:'Sketch the graph near the interval.',steps:[['Reason',P.a]]};
 }}
]});

/* ======================= 11. Integration ======================= */
mathsChapter({id:'p2-integration',unit:'pure2',year:2,num:11,title:'Integration',blurb:'Standard integrals, substitution, by parts, partial fractions, the trapezium rule and differential equations',spec:'8.1–8.10',
learn:[
 {t:'formula',name:'Standard integrals to learn',tex:T`\int \mathrm{e}^{kx}\,\mathrm{d}x = \frac{1}{k}\mathrm{e}^{kx} \quad \int \frac{1}{x}\,\mathrm{d}x = \ln|x| \quad \int \cos kx\,\mathrm{d}x = \frac{1}{k}\sin kx \quad \int \sin kx\,\mathrm{d}x = -\frac{1}{k}\cos kx`,mem:true},
 {t:'formula',name:'In the booklet',book:'iSec2'},
 {t:'formula',name:'',book:'iTan'},
 {t:'formula',name:'Integration by parts',book:'parts'},
 {t:'note',h:'Choosing a method',b:T`<ul><li><b>f(ax + b)</b>: integrate as normal and divide by $a$.</li><li><b>Reverse chain rule</b>: spot $\int \mathrm{f}'(x)[\mathrm{f}(x)]^n\,\mathrm{d}x$ or $\int \frac{\mathrm{f}'(x)}{\mathrm{f}(x)}\,\mathrm{d}x = \ln|\mathrm{f}(x)|$.</li><li><b>Trig identities</b>: rewrite $\sin^2 x$, $\cos^2 x$ (double angle) or $\tan^2 x$ (use $\sec^2 x - 1$).</li><li><b>By parts</b>: products like $x\mathrm{e}^x$, $x\sin x$, $\ln x$. Let $u$ be the part that gets simpler when differentiated (but $u = \ln x$ when there is one).</li><li><b>Partial fractions</b>: split, then each part integrates to a log.</li><li><b>Substitution</b>: change everything, including $\mathrm{d}x$ and the limits.</li></ul>`},
 {t:'formula',name:'Trapezium rule',book:'trapezium'},
 {t:'note',h:'Differential equations',b:T`<p>Separate the variables: get all the $y$ terms with $\mathrm{d}y$ and all the $x$ terms with $\mathrm{d}x$, then integrate both sides. E.g. $\frac{\mathrm{d}y}{\mathrm{d}x} = ky \Rightarrow \int \frac{1}{y}\,\mathrm{d}y = \int k\,\mathrm{d}x \Rightarrow \ln|y| = kx + c \Rightarrow y = A\mathrm{e}^{kx}$.</p>`},
 {t:'explore',title:'Trapezium rule accuracy',params:[{id:'n',label:'number of strips n',min:1,max:8,step:1,value:2}],view:[-0.3,3.3,-0.3,2.2],
  plot:p=>{const f=x=>Math.sqrt(1+x),n=Math.round(p.n),h=3/n,segs=[];for(let i=0;i<n;i++){const a=i*h,b=a+h;segs.push([a,0,a,f(a)],[a,f(a),b,f(b)],[b,0,b,f(b)]);}return {fns:[{f,from:0,to:3}],segs,stepX:0.5,stepY:0.5};},
  readout:p=>{const f=x=>Math.sqrt(1+x),n=Math.round(p.n),h=3/n;let s=f(0)+f(3);for(let i=1;i<n;i++)s+=2*f(i*h);const est=h/2*s,exact=(2/3)*(8-1);return T`$\int_0^3 \sqrt{1 + x}\,\mathrm{d}x$: estimate $${num(est,4)}$, exact $\frac{14}{3} \approx ${num(exact,4)}$<br>error $${num(exact-est,4)}$ (an underestimate: the curve is concave)`;},
  note:'More strips give a better estimate. Because this curve bends downwards, the trapezia always sit underneath it.'}
],
types:[
 {id:'standard',name:'Standard integrals',marks:2,quick:true,booklet:['iSec2'],gen(r){
  const kind=r.int(0,4),a=r.nz(-6,6),k=r.pick([2,3,4,-2,5]);
  const opts=[
   [T`${co(a)}\mathrm{e}^{${kx(k)}}`,`(${a}/${k})*e^(${k}*x)`,T`${co(F(a,k))}\mathrm{e}^{${kx(k)}}`.replace(/^(-?)\\frac/,'$1\\frac')],
   [T`${co(a)}\cos ${kx(k)}`,`(${a}/${k})*sin(${k}*x)`,T`${F(a,k).eq(1)?'':F(a,k).eq(-1)?'-':F(a,k).tex()}\sin ${kx(k)}`],
   [T`${co(a)}\sin ${kx(k)}`,`(${-a}/${k})*cos(${k}*x)`,T`${F(-a,k).eq(1)?'':F(-a,k).eq(-1)?'-':F(-a,k).tex()}\cos ${kx(k)}`],
   [T`\dfrac{${a}}{x}`,`${a}*ln(x)`,T`${co(a)}\ln|x|`],
   [T`${co(a)}\sec^2 ${kx(k)}`,`(${a}/${k})*tan(${k}*x)`,T`${F(a,k).eq(1)?'':F(a,k).eq(-1)?'-':F(a,k).tex()}\tan ${kx(k)}`]
  ];
  const [qt,ae,at]=opts[kind];
  const show=kind===0?T`${F(a,k).eq(1)?'':F(a,k).eq(-1)?'-':F(a,k).tex()}\mathrm{e}^{${kx(k)}}`:at;
  return {q:T`Find $\displaystyle\int ${qt}\,\mathrm{d}x$.`,a:{type:'expr',plusC:true,expr:ae,show:show+' + c',domain:[0.1,0.7]},
   hint:'Use the standard result, and remember to divide by the coefficient of x.',
   steps:[['Integrate',T`$${show} + c$`]]};
 }},
 {id:'linear',name:'Integrating f(ax + b)',marks:3,gen(r){
  const a=r.int(2,5),b=r.int(1,6),kind=r.int(0,3),L=terms([[a,'x'],[b,'']]),Le=`(${a}*x+${b})`;
  const n=r.pick([2,3,4,-2,-3]);
  const opts=[
   [T`(${L})^{${n}}`,`${Le}^${n+1}/(${a*(n+1)})`,T`\frac{1}{${a*(n+1)}}(${L})^{${n+1}}`.replace('\\frac{1}{-','-\\frac{1}{')],
   [T`\dfrac{${a*2}}{${L}}`,`2*ln${Le}`,T`2\ln|${L}|`],
   [T`\mathrm{e}^{${L}}`,`e^${Le}/${a}`,T`\frac{1}{${a}}\mathrm{e}^{${L}}`],
   [T`\cos(${L})`,`sin${Le}/${a}`,T`\frac{1}{${a}}\sin(${L})`]
  ];
  const [qt,ae,at]=opts[kind];
  return {q:T`Find $\displaystyle\int ${qt}\,\mathrm{d}x$.`,a:{type:'expr',plusC:true,expr:ae,show:at+' + c'},
   hint:'Integrate as if the bracket were just x, then divide by the coefficient of x inside it.',
   steps:[['Integrate and divide by '+a,T`$${at} + c$`]]};
 }},
 {id:'reverse-chain',name:'Reverse chain rule',marks:3,gen(r){
  const kind=r.int(0,3),c=r.int(1,5),n=r.int(2,5),k=r.pick([2,4,6,3]);
  const opts=[
   [T`x(x^2 + ${c})^{${n}}`,`(x^2+${c})^${n+1}/${2*(n+1)}`,T`\frac{1}{${2*(n+1)}}(x^2 + ${c})^{${n+1}}`,'The x outside is (almost) the derivative of the bracket.'],
   [T`${k}x\mathrm{e}^{x^2}`,`${k/2}*e^(x^2)`,T`${co(k/2)}\mathrm{e}^{x^2}`,'The derivative of x² is 2x, which appears outside.'],
   [T`\dfrac{${2*k}x}{x^2 + ${c}}`,`${k}*ln(x^2+${c})`,T`${co(k)}\ln(x^2 + ${c})`,'The top is a multiple of the derivative of the bottom: think ln.'],
   [T`\cos x\sin^{${n}} x`,`sin(x)^${n+1}/${n+1}`,T`\frac{1}{${n+1}}\sin^{${n+1}} x`,'cos x is the derivative of sin x.']
  ];
  const [qt,ae,at,hint]=opts[kind];
  return {q:T`Find $\displaystyle\int ${qt}\,\mathrm{d}x$.`,a:{type:'expr',plusC:true,expr:ae,show:at+' + c',domain:[0.1,1.2]},hint,
   steps:[['Spot the pattern',hint],['Integrate',T`$${at} + c$`],['Check','Differentiate your answer: you should get back the integrand.']]};
 }},
 {id:'trig-identity',name:'Integrals needing trig identities',marks:4,gen(r){
  const opts=[
   [T`\sin^2 x`,'x/2-sin(2*x)/4',T`\frac{1}{2}x - \frac{1}{4}\sin 2x`,T`$\sin^2 x = \frac{1}{2}(1 - \cos 2x)$`],
   [T`\cos^2 x`,'x/2+sin(2*x)/4',T`\frac{1}{2}x + \frac{1}{4}\sin 2x`,T`$\cos^2 x = \frac{1}{2}(1 + \cos 2x)$`],
   [T`\tan^2 x`,'tan(x)-x',T`\tan x - x`,T`$\tan^2 x = \sec^2 x - 1$`],
   [T`\sin x\cos x`,'-cos(2*x)/4',T`-\frac{1}{4}\cos 2x`,T`$\sin x\cos x = \frac{1}{2}\sin 2x$`],
   [T`\cot^2 x`,'-1/tan(x)-x',T`-\cot x - x`,T`$\cot^2 x = \operatorname{cosec}^2 x - 1$`]
  ];
  const [qt,ae,at,id]=r.pick(opts);
  return {q:T`Find $\displaystyle\int ${qt}\,\mathrm{d}x$.`,a:{type:'expr',plusC:true,expr:ae,show:at+' + c',domain:[0.2,1.2]},
   hint:'Use an identity to rewrite the integrand as something you can integrate directly.',
   steps:[['Identity',id],['Integrate',T`$${at} + c$`]]};
 }},
 {id:'parts',name:'Integration by parts',marks:5,booklet:['parts'],gen(r){
  const k=r.pick([2,3,-1,4]),kind=r.int(0,4),K=F(1,k),K2=F(1,k*k);
  const opts=[
   [T`x\mathrm{e}^{${kx(k)}}`,`x*e^(${k}*x)/${k}-e^(${k}*x)/${k*k}`,T`${co(K.eq(1)?1:0)||K.eq(1)?'':K.tex()}x\mathrm{e}^{${kx(k)}} - ${K2.eq(1)?'':K2.tex()}\mathrm{e}^{${kx(k)}}`,'u = x, dv/dx = e^{kx}'],
   [T`x\cos ${kx(Math.abs(k))}`,`x*sin(${Math.abs(k)}*x)/${Math.abs(k)}+cos(${Math.abs(k)}*x)/${k*k}`,T`${F(1,Math.abs(k)).eq(1)?'':F(1,Math.abs(k)).tex()}x\sin ${kx(Math.abs(k))} + ${K2.eq(1)?'':K2.tex()}\cos ${kx(Math.abs(k))}`,'u = x, dv/dx = cos kx'],
   [T`x\sin ${kx(Math.abs(k))}`,`-x*cos(${Math.abs(k)}*x)/${Math.abs(k)}+sin(${Math.abs(k)}*x)/${k*k}`,T`-${F(1,Math.abs(k)).eq(1)?'':F(1,Math.abs(k)).tex()}x\cos ${kx(Math.abs(k))} + ${K2.eq(1)?'':K2.tex()}\sin ${kx(Math.abs(k))}`,'u = x, dv/dx = sin kx'],
   [T`\ln x`,'x*ln(x)-x',T`x\ln x - x`,'u = ln x, dv/dx = 1'],
   [T`x\ln x`,'x^2*ln(x)/2-x^2/4',T`\frac{1}{2}x^2\ln x - \frac{1}{4}x^2`,'u = ln x, dv/dx = x']
  ];
  let [qt,ae,at]=opts[kind];
  const dv=T`\frac{\mathrm{d}v}{\mathrm{d}x}`,ak=kx(Math.abs(k));
  const uv=[T`u = x,\ ${dv} = \mathrm{e}^{${kx(k)}}`,T`u = x,\ ${dv} = \cos ${ak}`,T`u = x,\ ${dv} = \sin ${ak}`,T`u = \ln x,\ ${dv} = 1`,T`u = \ln x,\ ${dv} = x`][kind];
  if(kind===0)at=T`${K.eq(1)?'':K.eq(-1)?'-':K.tex()}x\mathrm{e}^{${kx(k)}} - ${K2.eq(1)?'':K2.tex()}\mathrm{e}^{${kx(k)}}`;
  return {q:T`Use integration by parts to find $\displaystyle\int ${qt}\,\mathrm{d}x$.`,a:{type:'expr',plusC:true,expr:ae,show:at+' + c'},
   hint:'Choose u to be the factor that becomes simpler when differentiated (choose u = ln x if there is a ln).',
   steps:[['Choose',T`$${uv}$`],['Apply the booklet formula',T`$uv - \int v\frac{\mathrm{d}u}{\mathrm{d}x}\,\mathrm{d}x$`],['Result',T`$${at} + c$`]]};
 }},
 {id:'definite',name:'Exact definite integrals',marks:4,gen(r){
  if(r.chance(.5)){const k=r.int(1,6),a=r.int(0,3),c=r.int(1,4),b=a+r.int(1,5),num_=b+c,den=a+c,g=gcd(num_,den),fr=F(num_,den);
   const val=k*Math.log(num_/den),show=T`${co(k)}\ln ${fr.isInt?fr.n:T`\frac{${fr.n}}{${fr.d}}`}`;
   return {q:T`Find the exact value of $\displaystyle\int_{${a}}^{${b}} \dfrac{${k}}{x + ${c}}\,\mathrm{d}x$.`,a:{type:'num',value:val,show,typed:`${k}ln(${fr.str()})`,exact:true,ph:'e.g. 3ln2'},
    hint:'Integrate to a log, substitute the limits, then use log laws to combine.',
    steps:[['Integrate',T`$\left[${co(k)}\ln(x + ${c})\right]_{${a}}^{${b}}$`],['Substitute',T`$${co(k)}\ln ${num_} - ${co(k)}\ln ${den}$`],['Combine',T`$${show}$`]]};}
  const k=r.pick([1,2,3]),a=r.int(2,5),val=(a**k-1)/k,fr=F(a**k-1,k);
  return {q:T`Find the exact value of $\displaystyle\int_0^{\ln ${a}} \mathrm{e}^{${kx(k)}}\,\mathrm{d}x$.`,a:{type:'num',value:val,show:fr.tex(),typed:fr.str()},
   hint:T`Integrate, then use $\mathrm{e}^{k\ln a} = a^k$.`,
   steps:[['Integrate',T`$\left[${F(1,k).eq(1)?'':F(1,k).tex()}\mathrm{e}^{${kx(k)}}\right]_0^{\ln ${a}}$`],['Substitute',T`$${F(1,k).eq(1)?'':F(1,k).tex()}\left(\mathrm{e}^{${k===1?'':k}\ln ${a}} - 1\right) = ${F(1,k).eq(1)?'':F(1,k).tex()}(${a**k} - 1)$`],['Answer',T`$${fr.tex()}$`]]};
 }},
 {id:'partial-integral',name:'Integration with partial fractions',marks:6,gen(r){
  const [p,q]=r.distinct(2,1,5),A=r.nz(-4,4),B=r.nz(-4,4),a=r.int(0,2),b=a+r.int(1,3);
  const top=[A+B,A*q+B*p];
  const val=A*Math.log((b+p)/(a+p))+B*Math.log((b+q)/(a+q));
  const f1=F(b+p,a+p),f2=F(b+q,a+q),lnT=fr=>fr.isInt?String(fr.n):T`\frac{${fr.n}}{${fr.d}}`;
  const show=T`${co(A)}\ln ${lnT(f1)} ${B<0?'-':'+'} ${co(Math.abs(B))}\ln ${lnT(f2)}`;
  let one='';if(A===B){const g=f1.mul(f2);one=T`${co(A)}\ln ${lnT(g)}`;}
  if(A+B===0){let g=f1.div(f2),k=A;if(g.value<1){g=f2.div(f1);k=-A;}one=T`${co(k)}\ln ${lnT(g)}`;}
  return {q:T`(a) Express $\dfrac{${poly(top)}}{(x + ${p})(x + ${q})}$ in partial fractions. (b) Hence find the exact value of $\displaystyle\int_{${a}}^{${b}} \dfrac{${poly(top)}}{(x + ${p})(x + ${q})}\,\mathrm{d}x$.`,
   parts:[{label:'(a) $\\dfrac{A}{x + '+p+'} + \\dfrac{B}{x + '+q+'}$: $A =$',a:{type:'num',value:A}},{label:'$B =$',a:{type:'num',value:B}},{label:'(b)',a:{type:'num',value:val,show:one||show,typed:`${A}ln(${f1.str()})+(${B})ln(${f2.str()})`,exact:true,ph:'e.g. 2ln3 - ln2'}}],
   hint:'Each partial fraction integrates to a log. Use the log laws to tidy up.',
   steps:[['Partial fractions',T`$\dfrac{${A}}{x + ${p}} ${B<0?'-':'+'} \dfrac{${Math.abs(B)}}{x + ${q}}$`],['Integrate',T`$\left[${co(A)}\ln(x + ${p}) ${B<0?'-':'+'} ${co(Math.abs(B))}\ln(x + ${q})\right]_{${a}}^{${b}}$`],['Combine',T`$${show}${one?' = '+one:''}$`]]};
 }},
 {id:'trapezium',name:'The trapezium rule',marks:4,booklet:['trapezium'],gen(r){
  const fs=[[x=>Math.sqrt(1+x**3),T`\sqrt{1 + x^3}`],[x=>Math.log(1+x*x),T`\ln(1 + x^2)`],[x=>x*Math.exp(-x),T`x\mathrm{e}^{-x}`],[x=>1/(1+x*x),T`\dfrac{1}{1 + x^2}`],[x=>Math.sqrt(x)*Math.sin(x),T`\sqrt{x}\sin x`]];
  const [f,ft]=r.pick(fs),b=r.pick([1,2]),n=4,h=b/n,xs=Array.from({length:n+1},(_,i)=>i*h),ys=xs.map(x=>+f(x).toFixed(4));
  const est=h/2*(ys[0]+ys[n]+2*ys.slice(1,n).reduce((s,y)=>s+y,0));
  const table=`<div class="table-wrap q-table"><table class="data-table"><tr><th>$x$</th>${xs.map(x=>`<td>$${num(x,2)}$</td>`).join('')}</tr><tr><th>$y$</th>${ys.map(y=>`<td>$${y.toFixed(4)}$</td>`).join('')}</tr></table></div>`;
  return {q:T`The table shows values of $y = ${ft}$. Use the trapezium rule with all the values in the table to estimate $\displaystyle\int_0^{${b}} ${ft}\,\mathrm{d}x$, giving your answer to 3 significant figures.`+table,a:{type:'num',value:est,show:sf(est,3)},
   hint:'The strip width is the gap between x-values. Ends count once, middle values twice.',
   steps:[['Strip width',T`$h = ${num(h,2)}$`],['Booklet formula',T`$\tfrac{1}{2}(${num(h,2)})\{(${ys[0].toFixed(4)} + ${ys[n].toFixed(4)}) + 2(${ys.slice(1,n).map(y=>y.toFixed(4)).join(' + ')})\}$`],['Evaluate',T`$${num(est,5)} \approx ${sf(est,3)}$`]]};
 }},
 {id:'differential',name:'Separable differential equations',marks:5,gen(r){
  const kind=r.int(0,2),A=r.int(1,6),k=r.pick([2,3,-1,-2,F(1,2)]),K=F(k);
  if(kind===0)return {q:T`Solve the differential equation $\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${K.eq(1)?'':K.eq(-1)?'-':K.tex()}y$, given that $y = ${A}$ when $x = 0$. Give $y$ in terms of $x$.`,a:{type:'expr',expr:`${A}*e^((${K.str()})*x)`,show:T`${A}\mathrm{e}^{${K.eq(1)?'':K.eq(-1)?'-':K.tex()}x}`,ph:'y = …'},
   hint:'Separate the variables: divide by y and integrate both sides.',
   steps:[['Separate',T`$\int \frac{1}{y}\,\mathrm{d}y = \int ${K.tex()}\,\mathrm{d}x$`],['Integrate',T`$\ln|y| = ${K.eq(1)?'':K.eq(-1)?'-':K.tex()}x + c \Rightarrow y = B\mathrm{e}^{${K.eq(1)?'':K.eq(-1)?'-':K.tex()}x}$`],['Use the condition',T`$B = ${A}$, so $y = ${A}\mathrm{e}^{${K.eq(1)?'':K.eq(-1)?'-':K.tex()}x}$`]]};
  if(kind===1){const m=r.pick([2,4,6,-2]);const h=F(m,2);
   return {q:T`Solve $\dfrac{\mathrm{d}y}{\mathrm{d}x} = ${m}xy$, given that $y = ${A}$ when $x = 0$.`,a:{type:'expr',expr:`${A}*e^((${h.str()})*x^2)`,show:T`${A}\mathrm{e}^{${co(h.value)}x^2}`,ph:'y = …'},
    hint:'Separate the variables: y terms with dy, x terms with dx.',
    steps:[['Separate',T`$\int \frac{1}{y}\,\mathrm{d}y = \int ${m}x\,\mathrm{d}x$`],['Integrate',T`$\ln|y| = ${co(h.value)}x^2 + c$`],['Use the condition',T`$y = ${A}\mathrm{e}^{${co(h.value)}x^2}$`]]};}
  const m=r.int(1,4),y0=r.int(1,5);
  return {q:T`Solve $\dfrac{\mathrm{d}y}{\mathrm{d}x} = \dfrac{${m}}{y}$, $y > 0$, given that $y = ${y0}$ when $x = 0$.`,a:{type:'expr',expr:`sqrt(${2*m}*x+${y0*y0})`,show:T`\sqrt{${2*m}x + ${y0*y0}}`,ph:'y = …'},
   hint:'Multiply both sides by y, then integrate.',
   steps:[['Separate',T`$\int y\,\mathrm{d}y = \int ${m}\,\mathrm{d}x$`],['Integrate',T`$\frac{1}{2}y^2 = ${m===1?'':m}x + c$`],['Use the condition',T`$c = ${F(y0*y0,2).tex()}$, so $y^2 = ${2*m}x + ${y0*y0}$ and $y = \sqrt{${2*m}x + ${y0*y0}}$`]]};
 }}
]});

/* ======================= 12. Vectors in 3D ======================= */
const v3=(x,y,z)=>terms([[x,'\\mathbf{i}'],[y,'\\mathbf{j}'],[z,'\\mathbf{k}']]);
const v3e=(x,y,z)=>`(${x})*i+(${y})*j+(${z})*k`;
mathsChapter({id:'p2-vectors-3d',unit:'pure2',year:2,num:12,title:'Vectors in 3D',blurb:'Three-dimensional vectors, magnitudes, angles and geometry',spec:'10.1–10.5',
learn:[
 {t:'note',h:'Three dimensions',b:T`<p>Add a third unit vector $\mathbf{k}$ along the $z$-axis. Everything from 2D carries over: add components, multiply by scalars, and $\overrightarrow{AB} = \mathbf{b} - \mathbf{a}$.</p><p>$$\mathbf{a} = 2\mathbf{i} - \mathbf{j} + 3\mathbf{k} = \begin{pmatrix} 2 \\ -1 \\ 3 \end{pmatrix}$$</p>`},
 {t:'formula',name:'Magnitude in 3D',tex:T`|x\mathbf{i} + y\mathbf{j} + z\mathbf{k}| = \sqrt{x^2 + y^2 + z^2}`,mem:true},
 {t:'note',h:'Angles with the axes',b:T`<p>The angle $\theta_x$ between $\mathbf{a}$ and the positive $x$-axis satisfies $\cos\theta_x = \dfrac{x}{|\mathbf{a}|}$; similarly for $y$ and $z$.</p>`},
 {t:'note',h:'Geometry and mechanics',b:T`<p>Parallel vectors are scalar multiples. In a parallelogram $ABCD$, $\overrightarrow{AB} = \overrightarrow{DC}$. For a particle in equilibrium, the resultant force is $\mathbf{0}$.</p>`}
],
types:[
 {id:'magnitude',name:'Magnitude in 3D',marks:2,quick:true,gen(r){
  const x=r.nz(-6,6),y=r.int(-6,6),z=r.nz(-6,6),m=x*x+y*y+z*z;
  return {q:T`Find the exact magnitude of $${v3(x,y,z)}$.`,a:{type:'num',value:Math.sqrt(m),show:sqrtTex(m),typed:sqrtTyped(m),exact:true},
   hint:'Square each component, add, then square root.',steps:[['Magnitude',T`$\sqrt{${x*x} + ${y*y} + ${z*z}} = \sqrt{${m}}${sqrtTex(m)===T`\sqrt{${m}}`?'':' = '+sqrtTex(m)}$`]]};
 }},
 {id:'distance',name:'Distance between points',marks:3,gen(r){
  const A=[r.int(-5,5),r.int(-5,5),r.int(-5,5)],B=[r.int(-5,5),r.int(-5,5),r.int(-5,5)],d=A.map((a,i)=>B[i]-a),m=d.reduce((s,x)=>s+x*x,0);if(!m)return this.gen(r);
  return {q:T`Find the exact distance between $A(${A.join(', ')})$ and $B(${B.join(', ')})$.`,a:{type:'num',value:Math.sqrt(m),show:sqrtTex(m),typed:sqrtTyped(m),exact:true},
   hint:'Find the vector AB, then its magnitude.',
   steps:[['Vector AB',T`$\overrightarrow{AB} = ${v3(...d)||'\\mathbf{0}'}$`],['Distance',T`$\sqrt{${d.map(x=>x*x).join(' + ')}} = ${sqrtTex(m)}$`]]};
 }},
 {id:'axis-angle',name:'Angle with an axis',marks:3,gen(r){
  const v=[r.nz(-6,6),r.nz(-6,6),r.nz(-6,6)],ax=r.int(0,2),m=Math.hypot(...v),ang=Math.acos(v[ax]/m)/D;
  return {q:T`Find the angle between the vector $${v3(...v)}$ and the positive ${'xyz'[ax]}-axis, to 1 decimal place.`,a:{type:'num',value:ang,dp:1,unit:'°'},
   hint:'Divide the relevant component by the magnitude to get the cosine of the angle.',
   steps:[['Magnitude',T`$\sqrt{${v.map(x=>x*x).join(' + ')}} = \sqrt{${v.reduce((s,x)=>s+x*x,0)}}$`],['Cosine',T`$\cos\theta = \dfrac{${v[ax]}}{\sqrt{${v.reduce((s,x)=>s+x*x,0)}}}$`],['Angle',T`$\theta = ${num(ang,1)}°$`]]};
 }},
 {id:'parallel',name:'Parallel vectors in 3D',marks:3,gen(r){
  const a=[r.nz(-4,4),r.nz(-4,4),r.nz(-4,4)],k=r.pick([2,3,-2,-1,4]),b=a.map(x=>x*k),known=r.int(0,2);
  const shown=b.map((x,i)=>i===known?String(x):['p','q','r'][i]);const unknown=[0,1,2].filter(i=>i!==known);
  const bt=terms([[1,shown[0]+'\\mathbf{i}'],[1,shown[1]+'\\mathbf{j}'],[1,shown[2]+'\\mathbf{k}']]).replace(/\+ -/g,'- ');
  return {q:T`The vectors $${v3(...a)}$ and $${bt}$ are parallel. Find the values of the unknown constants.`,
   parts:unknown.map(i=>({label:'$'+['p','q','r'][i]+' =$',a:{type:'num',value:b[i]}})),
   hint:'Parallel vectors are scalar multiples. Use the known component to find the multiplier.',
   steps:[['Multiplier',T`$${b[known]} = ${k} \times ${bracket(a[known])}$, so the multiplier is $${k}$`],['Unknowns',unknown.map(i=>T`$${['p','q','r'][i]} = ${k} \times ${bracket(a[i])} = ${b[i]}$`).join(', ')]]};
 }},
 {id:'parallelogram',name:'Parallelogram vertex',marks:3,gen(r){
  const A=[r.int(-5,5),r.int(-5,5),r.int(-5,5)],B=[r.int(-5,5),r.int(-5,5),r.int(-5,5)],C=[r.int(-5,5),r.int(-5,5),r.int(-5,5)];
  const Dp=A.map((a,i)=>a+C[i]-B[i]);
  return {q:T`$ABCD$ is a parallelogram with $A(${A.join(', ')})$, $B(${B.join(', ')})$ and $C(${C.join(', ')})$. Find the position vector of $D$.`,a:{type:'expr',vars:['i','j','k'],expr:v3e(...Dp),show:v3(...Dp)||'\\mathbf{0}',ph:'e.g. 2i - j + 3k'},
   hint:'In a parallelogram ABCD, the vector AD equals the vector BC.',
   steps:[['Vector BC',T`$\overrightarrow{BC} = ${v3(...C.map((c,i)=>c-B[i]))||'\\mathbf{0}'}$`],['D = A + BC',T`$\overrightarrow{OD} = ${v3(...Dp)||'\\mathbf{0}'}$`]]};
 }},
 {id:'equilibrium',name:'Forces in equilibrium',marks:3,gen(r){
  const F1=[r.int(-6,6),r.int(-6,6),r.int(-6,6)],F2=[r.int(-6,6),r.int(-6,6),r.int(-6,6)],F3=F1.map((x,i)=>-(x+F2[i]));
  if(F3.every(x=>x===0))return this.gen(r);
  const m=F3.reduce((s,x)=>s+x*x,0);
  return {q:T`A particle is in equilibrium under three forces: $\mathbf{F}_1 = (${v3(...F1)||'\\mathbf{0}'})$ N, $\mathbf{F}_2 = (${v3(...F2)||'\\mathbf{0}'})$ N and $\mathbf{F}_3$. Find (a) $\mathbf{F}_3$ and (b) its magnitude.`,
   parts:[{label:'(a) $\\mathbf{F}_3 =$',a:{type:'expr',vars:['i','j','k'],expr:v3e(...F3),show:v3(...F3)}},{label:'(b)',a:{type:'num',value:Math.sqrt(m),show:sqrtTex(m),typed:sqrtTyped(m),unit:'N'}}],
   hint:'Equilibrium means the three forces add to the zero vector.',
   steps:[['Sum to zero',T`$\mathbf{F}_3 = -(\mathbf{F}_1 + \mathbf{F}_2) = ${v3(...F3)}$`],['Magnitude',T`$\sqrt{${F3.map(x=>x*x).join(' + ')}} = ${sqrtTex(m)}$ N`]]};
 }}
]});
})();
