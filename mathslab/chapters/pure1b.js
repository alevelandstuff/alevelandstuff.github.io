/* Pure Year 1, chapters 5–9: straight lines, circles, algebraic methods, binomial expansion, trigonometric ratios. */
(function(){
'use strict';
const {F,num,sf,terms,poly,sg,lin,surd,surdTex,gcd,nCr}=MX;
const T=String.raw;
const root=r=>'('+lin(-r)+')';
// a x + b y + c = 0 with integer coefficients, a > 0 (or b > 0 if a = 0), common factors removed
function lineABC(a,b,c){const g=gcd(gcd(a,b),c)||1;a/=g;b/=g;c/=g;if(a<0||(a===0&&b<0)){a=-a;b=-b;c=-c;}return [a,b,c];}
const lineTex=([a,b,c])=>terms([[a,'x'],[b,'y'],[c,'']])+' = 0';
const lineExpr=([a,b,c])=>`(${a})*x+(${b})*y+(${c})`;
const ptTex=(x,y)=>`(${num(x,3)}, ${num(y,3)})`;
const sqrtTex=n=>{const s=surd(n);return surdTex(s.k,s.n);};
const sqrtTyped=n=>{const s=surd(n);return s.n===1?String(s.k):(s.k===1?'':s.k)+'√'+s.n;};
const gradTex=(dy,dx)=>F(dy,dx).tex();
const bracket=t=>String(t).startsWith('-')?'('+t+')':String(t);
const gradCalc=(dy,dx)=>{const m=F(dy,dx);return m.d===dx?m.tex():T`\dfrac{${dy}}{${dx}} = ${m.tex()}`;};
// 'y - 5 = m(x + 3)' style point–gradient equation
const pointGrad=(x0,y0,m)=>lin(-y0,'y')+' = '+(m==='1'?'':m==='-1'?'-':m)+(x0===0?'x':'('+lin(-x0)+')');
// Triangle figure from three points (any units): labels for vertices and sides.
function triFig(P,labels,sides,angle){
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const W=320,H=210,pad=34,k=Math.min((W-2*pad)/(maxX-minX||1),(H-2*pad)/(maxY-minY||1));
 const Q=P.map(p=>[pad+(p[0]-minX)*k+((W-2*pad)-(maxX-minX)*k)/2,H-pad-(p[1]-minY)*k]);
 const cx=(Q[0][0]+Q[1][0]+Q[2][0])/3,cy=(Q[0][1]+Q[1][1]+Q[2][1])/3;
 const text=Q.map((q,i)=>{const dx=q[0]-cx,dy=q[1]-cy,d=Math.hypot(dx,dy)||1;return [q[0]+dx/d*15,q[1]+dy/d*15+4,labels[i],'middle','fig-label up'];});
 sides.forEach((s,i)=>{if(!s)return;const a=Q[i],b=Q[(i+1)%3],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=mx-cx,dy=my-cy,d=Math.hypot(dx,dy)||1;text.push([mx+dx/d*14,my+dy/d*14+4,s]);});
 if(angle){const [i,lab]=angle;const q=Q[i];text.push([q[0]+(cx-q[0])*0.28,q[1]+(cy-q[1])*0.28+4,lab]);}
 return MX.diagram({w:W,h:H,polys:[{pts:Q}],text,label:'Triangle'});
}

/* ======================= 5. Straight-line graphs ======================= */
mathsChapter({id:'p1-lines',unit:'pure1',year:1,num:5,title:'Straight-line graphs',blurb:'Gradients, equations of lines, parallel and perpendicular',spec:'3.1',
learn:[
 {t:'note',h:'Gradient and equations of a line',b:T`<p>The gradient between $(x_1, y_1)$ and $(x_2, y_2)$ is $m = \dfrac{y_2 - y_1}{x_2 - x_1}$ (“change in $y$ over change in $x$”).</p><p>Three forms of the equation, all worth knowing:</p><ul><li>$y = mx + c$: gradient $m$, $y$-intercept $c$</li><li>$y - y_1 = m(x - x_1)$: the quickest way to write down a line through a known point</li><li>$ax + by + c = 0$: the form exam questions ask for, usually with integers $a$, $b$, $c$</li></ul>`},
 {t:'formula',name:'Line with gradient m through (x₁, y₁)',tex:T`y - y_1 = m(x - x_1)`,mem:true},
 {t:'note',h:'Parallel and perpendicular lines',b:T`<p>Parallel lines have <b>equal gradients</b>. Perpendicular lines have gradients that multiply to $-1$: flip the fraction and change the sign. If $m = \frac{2}{3}$, the perpendicular gradient is $-\frac{3}{2}$.</p>`},
 {t:'formula',name:'Perpendicular gradients',tex:T`m_1 \times m_2 = -1`,mem:true},
 {t:'note',h:'Lengths, midpoints and areas',b:T`<p>Distance between two points comes from Pythagoras. The midpoint is the average of the coordinates: $\left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)$.</p><p>For the area of a triangle made with the axes, find where the line crosses each axis, then use $\frac{1}{2} \times \text{base} \times \text{height}$.</p>`},
 {t:'formula',name:'Distance between two points',tex:T`d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`,mem:true},
 {t:'explore',title:'Line through two points',params:[{id:'x1',label:'x₁',min:-5,max:5,value:-3},{id:'y1',label:'y₁',min:-5,max:5,value:-1},{id:'x2',label:'x₂',min:-5,max:5,value:3},{id:'y2',label:'y₂',min:-5,max:5,value:2}],view:[-7,7,-7,7],
  plot:p=>{const {x1,y1,x2,y2}=p;if(x1===x2)return {segs:[[x1,-7,x1,7]],pts:[[x1,y1,'A'],[x2,y2,'B']]};const m=(y2-y1)/(x2-x1),mx=(x1+x2)/2,my=(y1+y2)/2;const fns=[x=>y1+m*(x-x1)];if(m!==0)fns.push({f:x=>my-(x-mx)/m,color:1,dash:true});return {fns,pts:[[x1,y1,'A'],[x2,y2,'B'],[mx,my,'M']]};},
  readout:p=>{const {x1,y1,x2,y2}=p;if(x1===x2)return 'Vertical line: the gradient is undefined.';const m=F(y2-y1,x2-x1);return T`gradient $m = ${m.tex()}$<br>perpendicular gradient $= ${m.n===0?'\\text{undefined}':F(-m.d,m.n).tex()}$<br>$|AB| = \sqrt{${(x2-x1)**2+(y2-y1)**2}}$`;},
  note:'The dashed line is the perpendicular bisector of AB: it passes through the midpoint M at right angles.'},
 {t:'exam',b:T`“Give your answer in the form $ax + by + c = 0$ where $a$, $b$ and $c$ are integers” — clear fractions by multiplying through, then move everything to one side.`}
],
types:[
 {id:'line-two-points',name:'Line through two points',marks:3,gen(r){
  const x1=r.int(-6,6),y1=r.int(-6,6);let x2,y2;do{x2=r.int(-6,6);y2=r.int(-6,6);}while(x2===x1||y2===y1);
  const dy=y2-y1,dx=x2-x1,L=lineABC(dy,-dx,dx*y1-dy*x1);
  return {q:T`Find an equation of the line through $A${ptTex(x1,y1)}$ and $B${ptTex(x2,y2)}$. Give your answer in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.`,a:{type:'eq',expr:lineExpr(L),showEq:lineTex(L),ph:'e.g. 2x - 3y + 5 = 0'},
   hint:'Find the gradient first, then use the point–gradient form with either point.',
   steps:[['Gradient',T`$m = \dfrac{${y2} - ${bracket(String(y1))}}{${x2} - ${bracket(String(x1))}} = ${gradCalc(dy,dx)}$`],['Point–gradient form',T`$${pointGrad(x1,y1,gradTex(dy,dx))}$`],['Clear fractions and rearrange',T`$${lineTex(L)}$`]]};
 }},
 {id:'perpendicular-line',name:'Perpendicular line through a point',marks:4,gen(r){
  const p=r.nz(-4,4),q=r.pick([1,2,3]),c=r.int(-5,5),x0=r.int(-5,5),y0=r.int(-5,5);
  if(gcd(Math.abs(p),q)!==1)return this.gen(r);
  // given line y = (p/q)x + c; perpendicular gradient -q/p through (x0, y0): q x + p y - (q x0 + p y0) = 0
  const L=lineABC(q,p,-(q*x0+p*y0));
  const given=q===1?T`y = ${terms([[p,'x'],[c,'']])}`:lineTex(lineABC(p,-q,q*c));
  return {q:T`The line $l_1$ has equation $${given}$. The line $l_2$ is perpendicular to $l_1$ and passes through $${ptTex(x0,y0)}$. Find an equation of $l_2$ in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.`,a:{type:'eq',expr:lineExpr(L),showEq:lineTex(L)},
   hint:'Make y the subject of l₁ to read off its gradient. Then flip that gradient and change its sign.',
   steps:[['Gradient of l₁',T`Rearranging, $l_1$ has gradient $${gradTex(p,q)}$`],['Perpendicular gradient',T`$m_2 = -1 \div ${bracket(gradTex(p,q))} = ${gradTex(-q,p)}$`],['Line through the point',T`$${pointGrad(x0,y0,gradTex(-q,p))}$`],['Rearrange',T`$${lineTex(L)}$`]]};
 }},
 {id:'gradient-intercept',name:'Gradient and intercept from ax + by + c = 0',marks:2,quick:true,gen(r){
  const a=r.nz(-6,6),b=r.nz(-5,5),c=r.int(-9,9);if(Math.abs(b)===1&&r.chance(.5))return this.gen(r);
  const m=F(-a,b),k=F(-c,b);
  return {q:T`Find the gradient and the $y$-intercept of the line $${terms([[a,'x'],[b,'y'],[c,'']])} = 0$.`,parts:[{label:'gradient $=$',a:{type:'num',value:m.value,show:m.tex()}},{label:'$y$-intercept $=$',a:{type:'num',value:k.value,show:k.tex()}}],
   hint:'Make y the subject.',
   steps:[['Isolate the y term',T`$${terms([[b,'y']])} = ${terms([[-a,'x'],[-c,'']])}$`],['Divide by '+b,T`$y = ${terms([[m,'x'],[k,'']])}$`],['Read off',T`gradient $${m.tex()}$, $y$-intercept $${k.tex()}$`]]};
 }},
 {id:'intersection',name:'Where two lines meet',marks:3,quick:true,gen(r){
  const x=r.int(-5,5),y=r.int(-5,5);let m1,m2;do{m1=r.nz(-4,4);m2=r.nz(-4,4);}while(m1===m2);
  const c1=y-m1*x;
  const L2=[m2,-1,y-m2*x];// m2 x - y + c2 = 0
  return {q:T`Find the coordinates of the point where the lines $y = ${terms([[m1,'x'],[c1,'']])}$ and $${lineTex(lineABC(...L2))}$ intersect.`,a:{type:'point',values:[x,y]},
   hint:'Rearrange the second equation into y = … and set the two expressions for y equal.',
   steps:[['Second line as y = mx + c',T`$y = ${terms([[m2,'x'],[y-m2*x,'']])}$`],['Set equal',T`$${terms([[m1,'x'],[c1,'']])} = ${terms([[m2,'x'],[y-m2*x,'']])}$`],['Solve for x',T`$${terms([[m1-m2,'x']])} = ${(m1-m2)*x}$, so $x = ${x}$`],['Find y',T`$y = ${m1}(${x}) ${sg(c1)} = ${y}$`]]};
 }},
 {id:'distance',name:'Distance between points',marks:2,quick:true,gen(r){
  const x1=r.int(-6,6),y1=r.int(-6,6),x2=r.int(-6,6),y2=r.int(-6,6);if(x1===x2&&y1===y2)return this.gen(r);
  const d2=(x2-x1)**2+(y2-y1)**2;
  return {q:T`Find the exact distance between $${ptTex(x1,y1)}$ and $${ptTex(x2,y2)}$.`,a:{type:'num',value:Math.sqrt(d2),show:sqrtTex(d2),typed:sqrtTyped(d2),exact:true,ph:'e.g. 5 or 2√13'},
   hint:'Use Pythagoras on the change in x and the change in y.',
   steps:[['Changes',T`$\Delta x = ${x2-x1}$, $\Delta y = ${y2-y1}$`],['Pythagoras',T`$d = \sqrt{${(x2-x1)**2} + ${(y2-y1)**2}} = \sqrt{${d2}}$`],['Simplify',T`$d = ${sqrtTex(d2)}$`]]};
 }},
 {id:'parallel-perp',name:'Parallel, perpendicular or neither?',marks:1,quick:true,gen(r){
  const p=r.nz(-4,4),q=r.pick([1,2,3]),kind=r.int(0,2);
  const m1=F(p,q),m2=kind===0?m1:kind===1?F(-q,p):F(p+r.pick([1,-1]),q);
  const [k1,k2]=r.distinct(2,-5,5),l1=lineTex(lineABC(m1.n,-m1.d,m1.d*k1)),l2=lineTex(lineABC(m2.n,-m2.d,m2.d*k2));
  if(kind===2&&(m2.n*m1.n===-m1.d*m2.d))return this.gen(r);
  return {q:T`Are the lines $${l1}$ and $${l2}$ parallel, perpendicular or neither?`,a:{type:'mc',fixed:true,options:['Parallel','Perpendicular','Neither'],correct:kind},
   hint:'Make y the subject of both equations and compare the gradients.',
   steps:[['Gradients',T`$m_1 = ${m1.tex()}$ and $m_2 = ${m2.tex()}$`],['Compare',kind===0?'Equal gradients: parallel.':kind===1?T`$m_1 \times m_2 = -1$: perpendicular.`:'Not equal, and the product is not −1: neither.']]};
 }},
 {id:'axes-triangle',name:'Area of a triangle with the axes',marks:3,gen(r){
  const a=r.nz(1,6),b=r.nz(1,6);const xi=r.nz(-6,6)*b,yi=r.nz(-6,6)*a;// line through (xi,0) and (0,yi)
  const L=lineABC(yi,xi,-xi*yi);
  const area=Math.abs(xi*yi)/2;
  return {q:T`The line $${lineTex(L)}$ crosses the $x$-axis at $A$ and the $y$-axis at $B$. Find the area of triangle $OAB$, where $O$ is the origin.`,a:{type:'num',value:area},
   hint:'Put y = 0 to find A, and x = 0 to find B. The triangle has a right angle at O.',
   steps:[['Find A (y = 0)',T`$x = ${xi}$, so $A(${xi}, 0)$`],['Find B (x = 0)',T`$y = ${yi}$, so $B(0, ${yi})$`],['Area',T`$\frac{1}{2} \times ${Math.abs(xi)} \times ${Math.abs(yi)} = ${num(area,2)}$`]]};
 }},
 {id:'linear-model',name:'Modelling with a straight line',marks:3,gen(r){
  const fixedCost=r.int(2,9)*5,rate=r.int(3,12)*0.5,n1=r.int(2,6)*10,n2=n1+r.int(2,5)*10,n3=r.int(8,15)*10;
  const C=n=>fixedCost+rate*n;
  return {q:T`A printing company charges £$${num(C(n1),2)}$ for $${n1}$ posters and £$${num(C(n2),2)}$ for $${n2}$ posters. The cost £$C$ is modelled as a linear function of the number of posters, $n$.<br>(a) Find $C$ in terms of $n$. (b) Use the model to find the cost of $${n3}$ posters.`,
   parts:[{label:'(a)',q:'$C =$',a:{type:'expr',vars:['n'],expr:`${fixedCost}+${rate}*n`,show:T`${fixedCost} + ${num(rate,2)}n`,ph:'e.g. 30 + 2.5n'}},{label:'(b)',q:'Cost £',a:{type:'num',value:C(n3)}}],
   hint:'The gradient is the cost per poster: change in cost ÷ change in number.',
   steps:[['Gradient (cost per poster)',T`$\dfrac{${num(C(n2),2)} - ${num(C(n1),2)}}{${n2} - ${n1}} = ${num(rate,2)}$`],['Intercept (fixed cost)',T`$${num(C(n1),2)} - ${num(rate,2)} \times ${n1} = ${fixedCost}$, so $C = ${fixedCost} + ${num(rate,2)}n$`],['Predict',T`$C = ${fixedCost} + ${num(rate,2)} \times ${n3} = ${num(C(n3),2)}$, so £$${num(C(n3),2)}$`]]};
 }}
]});

/* ======================= 6. Circles ======================= */
const VEC={5:[[1,2],[2,1]],10:[[1,3],[3,1]],13:[[2,3],[3,2]],25:[[3,4],[4,3],[0,5],[5,0]],17:[[1,4],[4,1]],20:[[2,4],[4,2]]};
const signedVecs=R=>VEC[R].flatMap(([u,v])=>[[u,v],[-u,v],[u,-v],[-u,-v]]).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0]&&y[1]===x[1])===i);
const circleTex=(a,b,R)=>T`(x ${sg(-a)})^2 + (y ${sg(-b)})^2 = ${R}`.replace(/\(x \+ 0\)/,'x').replace(/\(y \+ 0\)/,'y');
const circleExpr=(a,b,R)=>`(x-(${a}))^2+(y-(${b}))^2-(${R})`;
mathsChapter({id:'p1-circles',unit:'pure1',year:1,num:6,title:'Circles',blurb:'Equations of circles, tangents, chords and intersections',spec:'3.2',
learn:[
 {t:'note',h:'The equation of a circle',b:T`<p>A circle with centre $(a, b)$ and radius $r$ is every point at distance $r$ from the centre, so by Pythagoras:</p>`},
 {t:'formula',name:'Circle, centre (a, b), radius r',tex:T`(x - a)^2 + (y - b)^2 = r^2`,mem:true},
 {t:'note',h:'Finding the centre and radius',b:T`<p>If the equation is expanded, e.g. $x^2 + y^2 - 6x + 4y - 12 = 0$, <b>complete the square</b> in $x$ and in $y$:</p><p>$$(x - 3)^2 - 9 + (y + 2)^2 - 4 - 12 = 0 \ \Rightarrow\ (x - 3)^2 + (y + 2)^2 = 25$$</p><p>Centre $(3, -2)$, radius $5$.</p>`},
 {t:'note',h:'Circle facts you’ll use',b:T`<ul><li>A <b>tangent</b> is perpendicular to the radius at the point of contact.</li><li>The <b>perpendicular bisector of a chord</b> passes through the centre.</li><li>The angle in a <b>semicircle</b> is a right angle, so if $AB$ is a diameter and $C$ is on the circle, angle $ACB = 90°$.</li><li>The <b>circumcircle</b> of a triangle passes through all three vertices; its centre is where the perpendicular bisectors of the sides meet.</li></ul>`},
 {t:'explore',title:'Circle and line',params:[{id:'a',label:'centre a',min:-3,max:3,value:1},{id:'b',label:'centre b',min:-3,max:3,value:0},{id:'r',label:'radius r',min:1,max:5,step:0.5,value:3},{id:'m',label:'line gradient',min:-3,max:3,step:0.5,value:0.5},{id:'c',label:'line intercept',min:-6,max:6,step:0.5,value:2}],view:[-7,7,-7,7],
  plot:p=>{const {a,b,r:R,m,c}=p;const A=1+m*m,B=2*m*(c-b)-2*a,C=a*a+(c-b)**2-R*R,D=B*B-4*A*C;const pts=[[a,b,'centre']];if(D>=0)[1,-1].forEach(s=>{const x=(-B+s*Math.sqrt(D))/(2*A);pts.push([x,m*x+c,'']);});return {param:[{x:t=>a+R*Math.cos(t),y:t=>b+R*Math.sin(t),t:[0,2*Math.PI]}],fns:[{f:x=>m*x+c,color:1}],pts};},
  readout:p=>{const {a,b,r:R,m,c}=p;const A=1+m*m,B=2*m*(c-b)-2*a,C=a*a+(c-b)**2-R*R,D=B*B-4*A*C;return T`$${circleTex(a,b,num(R*R,2))}$<br>Substituting the line gives a quadratic with discriminant $${num(D,2)}$: `+(D>1e-6?'2 intersections (a chord)':Math.abs(D)<=1e-6?'a tangent':'no intersections');}},
 {t:'tip',b:T`To test whether a line meets a circle, substitute the line into the circle and look at the discriminant of the resulting quadratic, exactly as for a parabola.`}
],
types:[
 {id:'circle-equation',name:'Write down the equation',marks:2,quick:true,gen(r){
  const a=r.int(-6,6),b=r.int(-6,6),R=r.pick([4,9,16,25,36,5,7,10,12]);
  return {q:T`Write down the equation of the circle with centre $${ptTex(a,b)}$ and radius $${sqrtTex(R)}$.`,a:{type:'eq',expr:circleExpr(a,b,R),showEq:circleTex(a,b,R),ph:'e.g. (x - 2)^2 + (y + 1)^2 = 9'},
   hint:'Put the centre and radius into the standard form of a circle’s equation. Careful with the signs inside the brackets.',
   steps:[['Substitute centre and radius',T`$(x - (${a}))^2 + (y - (${b}))^2 = (${sqrtTex(R)})^2$`],['Tidy',T`$${circleTex(a,b,R)}$`]]};
 }},
 {id:'centre-radius',name:'Centre and radius by completing the square',marks:4,gen(r){
  const a=r.nz(-6,6),b=r.nz(-6,6),R=r.pick([4,9,16,25,36,49,8,12,20,13]);
  const D=-2*a,E=-2*b,Fc=a*a+b*b-R;
  return {q:T`The circle $C$ has equation $${terms([[1,'x^2'],[1,'y^2'],[D,'x'],[E,'y'],[Fc,'']])} = 0$. Find (a) the coordinates of the centre and (b) the exact radius.`,
   parts:[{label:'(a) centre',a:{type:'point',values:[a,b]}},{label:'(b) radius',a:{type:'num',value:Math.sqrt(R),show:sqrtTex(R),typed:sqrtTyped(R),exact:true}}],
   hint:'Group the x terms and the y terms, then complete the square on each.',
   steps:[['Group',T`$(x^2 ${sg(D,'x')}) + (y^2 ${sg(E,'y')}) ${sg(Fc)} = 0$`.replace(/\(x\^2 \+ 0x\)/,'x^2').replace(/\(y\^2 \+ 0y\)/,'y^2')],['Complete the squares',T`$(x ${sg(-a)})^2 - ${a*a} + (y ${sg(-b)})^2 - ${b*b} ${sg(Fc)} = 0$`],['Rearrange',T`$${circleTex(a,b,R)}$`],['Read off',T`centre $${ptTex(a,b)}$, radius $\sqrt{${R}} = ${sqrtTex(R)}$`]]};
 }},
 {id:'diameter',name:'Circle from a diameter',marks:4,gen(r){
  const cx=r.int(-4,4),cy=r.int(-4,4),R=r.pick([5,10,13,25,17]),[u,v]=r.pick(signedVecs(R));
  const A=[cx-u,cy-v],B=[cx+u,cy+v];
  return {q:T`The points $A${ptTex(...A)}$ and $B${ptTex(...B)}$ are the ends of a diameter of a circle. Find the equation of the circle.`,a:{type:'eq',expr:circleExpr(cx,cy,R),showEq:circleTex(cx,cy,R)},
   hint:'The centre is the midpoint of AB. The radius is half of AB (or the distance from the centre to A).',
   steps:[['Centre = midpoint of AB',T`$\left(\frac{${A[0]} + ${bracket(B[0])}}{2}, \frac{${A[1]} + ${bracket(B[1])}}{2}\right) = ${ptTex(cx,cy)}$`],['Radius squared',T`$r^2 = (${A[0]} - ${bracket(cx)})^2 + (${A[1]} - ${bracket(cy)})^2 = ${R}$`],['Equation',T`$${circleTex(cx,cy,R)}$`]]};
 }},
 {id:'tangent',name:'Tangent to a circle at a point',marks:4,gen(r){
  const a=r.int(-4,4),b=r.int(-4,4),R=r.pick([5,10,13,25,17]),[u,v]=r.pick(signedVecs(R).filter(([u,v])=>u&&v));
  const P=[a+u,b+v],L=lineABC(u,v,-(u*P[0]+v*P[1]));
  return {q:T`The point $P${ptTex(...P)}$ lies on the circle $${circleTex(a,b,R)}$. Find an equation of the tangent to the circle at $P$, in the form $ax + by + c = 0$.`,a:{type:'eq',expr:lineExpr(L),showEq:lineTex(L)},
   hint:'The tangent is perpendicular to the radius from the centre to P.',
   steps:[['Gradient of the radius',T`Centre $${ptTex(a,b)}$ to $P$: $m = ${gradCalc(v,u)}$`],['Tangent gradient',T`Perpendicular: $${gradTex(-u,v)}$`],['Line through P',T`$${pointGrad(P[0],P[1],gradTex(-u,v))}$`],['Rearrange',T`$${lineTex(L)}$`]]};
 }},
 {id:'line-circle',name:'Where a line meets a circle',marks:5,gen(r){
  const a=r.int(-3,3),b=r.int(-3,3),R=r.pick([5,10,25,13]);const vs=signedVecs(R);
  const v1=r.pick(vs);let v2;do v2=r.pick(vs);while(v2===v1||v2[0]===v1[0]);
  const P1=[a+v1[0],b+v1[1]],P2=[a+v2[0],b+v2[1]];
  const dy=P2[1]-P1[1],dx=P2[0]-P1[0];if(dy%dx!==0)return this.gen(r);
  const m=dy/dx,c=P1[1]-m*P1[0];
  return {q:T`Find the coordinates of the points where the line $y = ${terms([[m,'x'],[c,'']])}$ meets the circle $${circleTex(a,b,R)}$.`,a:{type:'points',values:[P1,P2]},
   hint:'Substitute the line into the circle equation, expand, and solve the quadratic in x.',
   steps:[['Substitute',T`$(x ${sg(-a)})^2 + (${terms([[m,'x'],[c-b,'']])})^2 = ${R}$`.replace('(x + 0)','x')],['Expand and simplify',T`$${poly([1+m*m,-2*a+2*m*(c-b),a*a+(c-b)**2-R])} = 0$`+((1+m*m)>1?T`, so $${poly([1,(-2*a+2*m*(c-b))/(1+m*m),(a*a+(c-b)**2-R)/(1+m*m)])} = 0$`:'')],['Solve',T`$x = ${P1[0]}$ or $x = ${P2[0]}$`],['Find y',T`$${ptTex(...P1)}$ and $${ptTex(...P2)}$`]]};
 }},
 {id:'perp-bisector',name:'Perpendicular bisector of a chord',marks:4,gen(r){
  let A,B;do{A=[r.int(-6,6),r.int(-6,6)];B=[A[0]+2*r.nz(-3,3),A[1]+2*r.nz(-3,3)];}while(B[0]===A[0]);
  const M=[(A[0]+B[0])/2,(A[1]+B[1])/2],dx=B[0]-A[0],dy=B[1]-A[1];
  const L=lineABC(dx,dy,-(dx*M[0]+dy*M[1]));
  return {q:T`Find an equation of the perpendicular bisector of $A${ptTex(...A)}$ and $B${ptTex(...B)}$, in the form $ax + by + c = 0$.`,a:{type:'eq',expr:lineExpr(L),showEq:lineTex(L)},
   hint:'It goes through the midpoint of AB, at right angles to AB.',
   steps:[['Midpoint',T`$M = ${ptTex(...M)}$`],['Gradient of AB',T`$${gradTex(dy,dx)}$`],['Perpendicular gradient',T`$${gradTex(-dx,dy)}$`],['Line through M',T`$${pointGrad(M[0],M[1],gradTex(-dx,dy))}$`],['Rearrange',T`$${lineTex(L)}$`]]};
 }},
 {id:'tangent-k',name:'Tangent condition: find k',marks:5,gen(r){
  const [m,mult]=r.pick([[1,2],[2,5],[3,10]]),s=r.int(1,3);const Rr=mult*s*s,k=mult*s;
  return {q:T`The line $y = ${m===1?'':m}x + k$ is a tangent to the circle $x^2 + y^2 = ${Rr}$. Find the possible values of $k$.`,a:{type:'list',values:[k,-k],show:T`k = \pm ${k}`},
   hint:'Substitute the line into the circle. A tangent means the quadratic in x has a repeated root.',
   steps:[['Substitute',T`$x^2 + (${m===1?'':m}x + k)^2 = ${Rr}$`],['Expand',T`$${1+m*m}x^2 + ${2*m}kx + k^2 - ${Rr} = 0$`],['Discriminant = 0',T`$(${2*m}k)^2 - 4(${1+m*m})(k^2 - ${Rr}) = 0 \Rightarrow ${4*m*m-4*(1+m*m)}k^2 + ${4*(1+m*m)*Rr} = 0$`],['Solve',T`$k^2 = ${k*k}$, so $k = \pm ${k}$`]]};
 }}
]});

/* ======================= 7. Algebraic methods ======================= */
const PROOFS=[
 {s:T`For all positive integers $n$, $n^2 + n + 41$ is prime.`,opts:['40','1','5','11'],ans:0,why:T`When $n = 40$: $40^2 + 40 + 41 = 1681 = 41^2$, which is not prime.`},
 {s:T`For all positive integers $n$, $2^n + 1$ is prime.`,opts:['3','1','2','4'],ans:0,why:T`When $n = 3$: $2^3 + 1 = 9 = 3 \times 3$.`},
 {s:T`For all real $x$, $x^2 > x$.`,opts:[T`$\tfrac{1}{2}$`,'2','−3','5'],ans:0,why:T`When $x = \tfrac{1}{2}$: $x^2 = \tfrac{1}{4}$, which is less than $\tfrac{1}{2}$.`},
 {s:T`The sum of any two prime numbers is even.`,opts:['2 and 3','3 and 5','5 and 7','11 and 13'],ans:0,why:T`$2 + 3 = 5$, which is odd.`},
 {s:T`For all integers $n$, $n^3 - n$ is divisible by $4$.`,opts:['2','3','5','7'],ans:0,why:T`When $n = 2$: $8 - 2 = 6$, not divisible by 4.`},
 {s:T`If $a > b$ then $a^2 > b^2$.`,opts:[T`$a = 1,\ b = -3$`,T`$a = 3,\ b = 1$`,T`$a = 5,\ b = 2$`,T`$a = 4,\ b = 0$`],ans:0,why:T`$1 > -3$ but $1^2 = 1 < 9 = (-3)^2$.`},
 {s:T`For all positive integers $n$, $3^n + 2$ is prime.`,opts:['5','1','2','3'],ans:0,why:T`When $n = 5$: $3^5 + 2 = 245 = 5 \times 49$.`}
];
const METHODS=[
 {s:T`Prove that the sum of two consecutive integers is always odd.`,ans:0,why:T`Write them as $n$ and $n + 1$: the sum $2n + 1$ is odd. A general algebraic argument is <b>proof by deduction</b>.`},
 {s:T`Prove that $n^2 + 2$ is not divisible by 4 for $n \in \{1, 2, 3, 4\}$.`,ans:1,why:'There are only four cases, so try each one: <b>proof by exhaustion</b>.'},
 {s:T`Show that “every multiple of 3 is odd” is false.`,ans:2,why:T`One example, such as $6$, is enough: <b>disproof by counter-example</b>.`},
 {s:T`Prove that $(n + 3)^2 - (n - 3)^2$ is a multiple of 12 for all integers $n$.`,ans:0,why:T`Expand: $12n$. A general algebraic argument: <b>proof by deduction</b>.`},
 {s:T`Prove that every square number is either a multiple of 4 or one more than a multiple of 4.`,ans:1,why:T`Split into two cases, $n$ even ($n = 2k$) and $n$ odd ($n = 2k + 1$), and check each: <b>proof by exhaustion</b>.`}
];
mathsChapter({id:'p1-methods',unit:'pure1',year:1,num:7,title:'Algebraic methods',blurb:'Algebraic fractions, polynomial division, the factor theorem, proof',spec:'1.1, 1.2, 2.6',
learn:[
 {t:'note',h:'Algebraic fractions',b:T`<p>Factorise the top and bottom fully, then cancel <b>common factors</b> (whole brackets), never individual terms.</p><p>$$\frac{x^2 + 5x + 6}{x^2 - 4} = \frac{(x + 2)(x + 3)}{(x + 2)(x - 2)} = \frac{x + 3}{x - 2}$$</p>`},
 {t:'trap',b:T`You can’t cancel the $x^2$ in $\frac{x^2 + 3}{x^2 + 1}$. Only cancel things that multiply the whole top and the whole bottom.`},
 {t:'note',h:'Dividing polynomials',b:T`<p>Use long division, or match coefficients. Dividing $x^3 + 2x^2 - 5x - 6$ by $(x + 1)$ gives $x^2 + x - 6$, which factorises to $(x + 3)(x - 2)$.</p>`},
 {t:'note',h:'The factor theorem',b:T`<p>If $\mathrm{f}(a) = 0$ then $(x - a)$ is a factor of $\mathrm{f}(x)$, and the other way round. More generally, if $\mathrm{f}\!\left(\frac{b}{a}\right) = 0$ then $(ax - b)$ is a factor.</p><p>To factorise a cubic: try small values ($\pm 1, \pm 2, \ldots$, factors of the constant term) until $\mathrm{f}(a) = 0$, divide by $(x - a)$, then factorise the quadratic.</p>`},
 {t:'note',h:'Proof',b:T`<ul><li><b>Deduction</b>: start from known facts and argue logically, e.g. write an even number as $2n$ and an odd number as $2n + 1$.</li><li><b>Exhaustion</b>: split into a finite number of cases and prove each.</li><li><b>Counter-example</b>: one example where a statement fails is enough to disprove it.</li></ul>`},
 {t:'exam',b:'End a proof with a conclusion that answers the question, e.g. “so n³ − n is always even”. Use ≡ for identities and show every step of algebra.'}
],
types:[
 {id:'simplify-fraction',name:'Simplify an algebraic fraction',marks:3,gen(r){
  const [a,b,c]=r.distinct(3,-6,6);
  const top=[1,a+b,a*b],bot=[1,b+c,b*c];
  return {q:T`Simplify fully $\dfrac{${poly(top)}}{${poly(bot)}}$, giving your answer in the form $\dfrac{x + p}{x + q}$.`,parts:[{label:'$p =$',a:{type:'num',value:a}},{label:'$q =$',a:{type:'num',value:c}}],
   hint:'Factorise the numerator and denominator, then cancel the common bracket.',
   steps:[['Factorise',T`$\dfrac{(x ${sg(a)})(x ${sg(b)})}{(x ${sg(b)})(x ${sg(c)})}$`.replace(/\(x \+ 0\)/g,'x')],['Cancel the common factor',T`$\dfrac{x ${sg(a)}}{x ${sg(c)}}$`.replace(/x \+ 0/g,'x')],['Read off',T`$p = ${a},\ q = ${c}$`]]};
 }},
 {id:'divide',name:'Divide a polynomial',marks:3,gen(r){
  const a=r.nz(-4,4),p=r.nz(-5,5),q=r.nz(-6,6),k=r.pick([1,1,2]);
  const quo=[k,p,q],cubic=[k,p-a*k,q-a*p,-a*q];
  return {q:T`Divide $${poly(cubic)}$ by $(${lin(-a)})$, giving your answer in the form $${k===1?'':'a'}x^2 + bx + c$.`,parts:[...(k===1?[]:[{label:'$a =$',a:{type:'num',value:k}}]),{label:'$b =$',a:{type:'num',value:p}},{label:'$c =$',a:{type:'num',value:q}}],
   hint:T`The first term of the answer is $${k===1?'':k}x^2$. Multiply back and subtract, step by step (long division), or compare coefficients.`,
   steps:[['First term',T`$${k===1?'':k}x^3 \div x = ${k===1?'':k}x^2$; subtract $${k===1?'':k}x^2(${lin(-a)}) = ${poly([k,-a*k,0,0])}$ to leave $${poly([p,q-a*p,-a*q])}$`],['Second term',T`$${coefTex(p)}x^2 \div x = ${coefTex(p)}x$; subtract to leave $${poly([q,-a*q])}$`],['Third term',T`$${q}x \div x = ${q}$, remainder $0$`],['Answer',T`$${poly(quo)}$`]]};
 }},
 {id:'factor-theorem-k',name:'Factor theorem: find a constant',marks:3,gen(r){
  const a=r.nz(-3,3),p=r.nz(-5,5),k=r.nz(-12,12);const d=-(a**3+p*a*a+k*a);
  return {q:T`Given that $(${lin(-a)})$ is a factor of $\mathrm{f}(x) = ${terms([[1,'x^3'],[p,'x^2'],['k','x'],[d,'']])}$, find the value of the constant $k$.`,a:{type:'num',value:k,pre:'$k =$'},
   hint:T`By the factor theorem, $\mathrm{f}(${a}) = 0$.`,
   steps:[['Use the factor theorem',T`$\mathrm{f}(${a}) = 0$`],['Substitute',T`$(${a})^3 ${sg(p)}(${a})^2 ${sg(a,"k")} ${sg(d)} = 0$`],['Simplify',T`$${a**3+p*a*a+d} ${sg(a,'k')} = 0$`],['Solve',T`$k = ${k}$`]]};
 }},
 {id:'factor-cubic',name:'Factorise a cubic fully',marks:4,gen(r){
  const [a,b,c]=r.distinct(3,-5,5,[0]);const cs=[1,-(a+b+c),a*b+b*c+a*c,-a*b*c];
  return {q:T`$\mathrm{f}(x) = ${poly(cs)}$. Show that $(${lin(-a)})$ is a factor of $\mathrm{f}(x)$, then factorise $\mathrm{f}(x)$ fully.`,a:{type:'expr',expr:`(x-(${a}))*(x-(${b}))*(x-(${c}))`,factors:3,show:root(a)+root(b)+root(c),typed:`(x-(${a}))(x-(${b}))(x-(${c}))`},
   hint:T`Check $\mathrm{f}(${a}) = 0$. Then divide by $(${lin(-a)})$ to get a quadratic.`,
   steps:[['Factor theorem',T`$\mathrm{f}(${a}) = 0$, so $(${lin(-a)})$ is a factor`],['Divide',T`$\mathrm{f}(x) = (${lin(-a)})(${poly([1,-(b+c),b*c])})$`],['Factorise the quadratic',T`$${poly([1,-(b+c),b*c])} = ${root(b)}${root(c)}$`],['Answer',T`$${root(a)}${root(b)}${root(c)}$`]]};
 }},
 {id:'counter-example',name:'Disprove by counter-example',marks:2,quick:true,gen(r){
  const P=r.pick(PROOFS);
  return {q:T`Which value gives a counter-example to the statement: “${P.s}”?`,a:{type:'mc',options:P.opts,correct:P.ans},
   hint:'Test each option in the statement. One case where it fails is enough to disprove it.',steps:[['Test the values',P.why],['Conclusion','One counter-example disproves the statement.']]};
 }},
 {id:'proof-method',name:'Choose the proof method',marks:1,quick:true,gen(r){
  const P=r.pick(METHODS);
  return {q:'Which method is most suitable? '+P.s,a:{type:'mc',fixed:true,options:['Proof by deduction','Proof by exhaustion','Disproof by counter-example'],correct:P.ans},
   hint:'Is the statement true for infinitely many cases (deduction), a few cases (exhaustion), or false (counter-example)?',steps:[['Method',P.why]]};
 }}
]});
function coefTex(c){return c===1?'':c===-1?'-':String(c);}

/* ======================= 8. Binomial expansion ======================= */
const binomTerm=(a,b,n,k)=>nCr(n,k)*a**(n-k)*b**k;
mathsChapter({id:'p1-binomial',unit:'pure1',year:1,num:8,title:'Binomial expansion',blurb:'Pascal’s triangle, nCr and expanding (a + bx)ⁿ',spec:'4.1',
learn:[
 {t:'note',h:'Pascal’s triangle and nCr',b:T`<p>The coefficients in $(a + b)^n$ are row $n$ of Pascal’s triangle. Each number is the sum of the two above it:</p><table><tr><td></td><td></td><td></td><td>1</td><td></td><td></td><td></td></tr><tr><td></td><td></td><td>1</td><td></td><td>1</td><td></td><td></td></tr><tr><td></td><td>1</td><td></td><td>2</td><td></td><td>1</td><td></td></tr><tr><td>1</td><td></td><td>3</td><td></td><td>3</td><td></td><td>1</td></tr></table><p>For bigger $n$ use $^n\mathrm{C}_r$ (the nCr button on your calculator).</p>`},
 {t:'formula',name:'Choosing r from n',book:'nCr'},
 {t:'formula',name:'Binomial expansion (positive integer n)',book:'binomN'},
 {t:'note',h:'Expanding (a + bx)ⁿ',b:T`<p>Write each term as $\binom{n}{r} a^{n-r} (bx)^r$. Put brackets round $(bx)$ so the number gets raised to the power too.</p><p>$$(2 - 3x)^4 = 2^4 + \binom{4}{1}2^3(-3x) + \binom{4}{2}2^2(-3x)^2 + \ldots = 16 - 96x + 216x^2 - \ldots$$</p>`},
 {t:'trap',b:T`$(3x)^2 = 9x^2$, not $3x^2$. And keep the negative sign inside the bracket: $(-3x)^3 = -27x^3$.`},
 {t:'note',h:'Approximations',b:T`<p>When $x$ is small, the higher powers are tiny, so the first few terms give a good estimate. To estimate $1.02^{8}$, expand $(1 + 2x)^8$ and use $x = 0.01$.</p>`}
],
types:[
 {id:'ncr',name:'Evaluate nCr',marks:1,quick:true,booklet:['nCr'],gen(r){
  const n=r.int(5,12),k=r.int(2,n-2);
  return {q:T`Find the value of $\dbinom{${n}}{${k}}$.`,a:{type:'num',value:nCr(n,k)},hint:'Use the nCr button, or the factorial formula from the booklet.',
   steps:[['Use the formula',T`$\dbinom{${n}}{${k}} = \dfrac{${n}!}{${k}!\,${n-k}!}$`],['Evaluate',T`$= ${nCr(n,k)}$`]]};
 }},
 {id:'first-terms',name:'First three terms of (a + bx)ⁿ',marks:4,booklet:['binomN'],gen(r){
  const a=r.pick([1,2,3]),b=r.nz(-3,3),n=r.int(4,8);if(a===1&&Math.abs(b)===1&&n<6)return this.gen(r);
  const t=[0,1,2].map(k=>binomTerm(a,b,n,k));
  return {q:T`Find the first three terms, in ascending powers of $x$, of the binomial expansion of $(${a} ${sg(b,'x')})^{${n}}$, giving each term in its simplest form.`,a:{type:'expr',expr:`${t[0]}+(${t[1]})*x+(${t[2]})*x^2`,show:terms([[t[0],''],[t[1],'x'],[t[2],'x^2']]),ph:'e.g. 64 - 192x + 240x^2'},
   hint:T`Use the booklet expansion with $a = ${a}$ and $b = ${b}x$. Keep the $${b}x$ in brackets.`,
   steps:[['Term 1',T`$${a}^{${n}} = ${t[0]}$`],['Term 2',T`$\dbinom{${n}}{1}${a}^{${n-1}}(${b}x) = ${t[1]}x$`],['Term 3',T`$\dbinom{${n}}{2}${a}^{${n-2}}(${b}x)^2 = ${nCr(n,2)} \times ${a**(n-2)} \times ${b*b}x^2 = ${t[2]}x^2$`],['Answer',T`$${terms([[t[0],''],[t[1],'x'],[t[2],'x^2']])}$`]]};
 }},
 {id:'coefficient',name:'Find a coefficient',marks:2,quick:true,booklet:['binomN'],gen(r){
  const a=r.pick([1,2,3]),b=r.nz(-3,3),n=r.int(5,9),k=r.int(2,Math.min(4,n-1));
  const c=binomTerm(a,b,n,k);
  return {q:T`Find the coefficient of $x^{${k}}$ in the expansion of $(${a} ${sg(b,'x')})^{${n}}$.`,a:{type:'num',value:c},
   hint:T`The $x^{${k}}$ term is $\binom{${n}}{${k}}a^{${n-k}}(bx)^{${k}}$.`,
   steps:[['The term',T`$\dbinom{${n}}{${k}}(${a})^{${n-k}}(${b}x)^{${k}}$`],['Evaluate',T`$${nCr(n,k)} \times ${a**(n-k)} \times ${b**k} = ${c}$`]]};
 }},
 {id:'find-unknown',name:'Find an unknown constant',marks:4,booklet:['binomN'],gen(r){
  const n=r.int(5,10),k=r.int(2,5),useX2=r.chance(.6);
  if(useX2){const C=nCr(n,2)*k*k;
   return {q:T`In the expansion of $(1 + kx)^{${n}}$, where $k > 0$, the coefficient of $x^2$ is $${C}$. Find $k$.`,a:{type:'num',value:k,pre:'$k =$'},hint:'Write the x² term using the booklet expansion, set its coefficient equal to the given value.',
    steps:[['x² term',T`$\dbinom{${n}}{2}(kx)^2 = ${nCr(n,2)}k^2x^2$`],['Equate',T`$${nCr(n,2)}k^2 = ${C}$, so $k^2 = ${k*k}$`],['Solve (k > 0)',T`$k = ${k}$`]]};}
  const C=nCr(n,1)*k;
  return {q:T`In the expansion of $(1 + kx)^{${n}}$ the coefficient of $x$ is $${C}$. Find $k$, and hence the coefficient of $x^2$.`,parts:[{label:'$k =$',a:{type:'num',value:k}},{label:'coefficient of $x^2$ $=$',a:{type:'num',value:nCr(n,2)*k*k}}],hint:'The x term is n(kx).',
   steps:[['x term',T`$${n}k = ${C}$, so $k = ${k}$`],['x² term',T`$\dbinom{${n}}{2}k^2 = ${nCr(n,2)} \times ${k*k} = ${nCr(n,2)*k*k}$`]]};
 }},
 {id:'approximate',name:'Estimate with an expansion',marks:4,booklet:['binomN'],gen(r){
  const p=r.pick([2,-2,3,-3,5,-5]),n=r.int(6,10),x=0.01;
  const t=[1,n*p,nCr(n,2)*p*p],est=t[0]+t[1]*x+t[2]*x*x;
  return {q:T`(a) Find the first three terms, in ascending powers of $x$, of $(1 ${sg(p,'x')})^{${n}}$.<br>(b) Use your expansion with a suitable value of $x$ to estimate $${num(1+p*x,2)}^{${n}}$.`,
   parts:[{label:'(a)',a:{type:'expr',expr:`1+(${t[1]})*x+(${t[2]})*x^2`,show:terms([[1,''],[t[1],'x'],[t[2],'x^2']])}},{label:'(b)',a:{type:'num',value:est,dp:4,show:num(est,4)}}],
   hint:T`For (b), solve $1 ${sg(p,'x')} = ${num(1+p*x,2)}$ to find $x$.`,
   steps:[['Expand',T`$1 + ${n}(${p}x) + \dbinom{${n}}{2}(${p}x)^2 = ${terms([[1,''],[t[1],'x'],[t[2],'x^2']])}$`],['Choose x',T`$1 ${sg(p,'x')} = ${num(1+p*x,2)} \Rightarrow x = 0.01$`],['Substitute',T`$1 ${t[1]<0?'-':'+'} ${num(Math.abs(t[1]*x),4)} + ${num(t[2]*x*x,4)} = ${num(est,4)}$`]]};
 }},
 {id:'product',name:'Coefficient in a product',marks:3,booklet:['binomN'],gen(r){
  const a=r.nz(-4,4),b=r.nz(-3,3),n=r.int(4,7);if(a===b)return this.gen(r);
  const c1=n*b,c2=nCr(n,2)*b*b,ans=c2+a*c1;
  return {q:T`Find the coefficient of $x^2$ in the expansion of $(1 ${sg(a,'x')})(1 ${sg(b,'x')})^{${n}}$.`,a:{type:'num',value:ans},
   hint:T`Expand $(1 ${sg(b,'x')})^{${n}}$ up to $x^2$, then find the two ways of making $x^2$ when you multiply by $(1 ${sg(a,'x')})$.`,
   steps:[['Expand to x²',T`$(1 ${sg(b,'x')})^{${n}} = 1 ${sg(c1,'x')} ${sg(c2,'x^2')} + \ldots$`],['Ways to get x²',T`$1 \times ${c2}x^2$ and $${a}x \times ${bracket(c1)}x$`],['Add',T`$${c2} ${sg(a*c1)} = ${ans}$`]]};
 }}
]});

/* ======================= 9. Trigonometric ratios ======================= */
const D=Math.PI/180;
mathsChapter({id:'p1-trig-ratios',unit:'pure1',year:1,num:9,title:'Trigonometric ratios',blurb:'Sine and cosine rules, triangle areas, trig graphs',spec:'5.1, 5.2, 5.4',
learn:[
 {t:'note',h:'The cosine rule',b:T`<p>Use it when you know <b>two sides and the angle between them</b> (to find the third side) or <b>all three sides</b> (to find an angle). None of these triangle formulae are in the booklet.</p>`},
 {t:'formula',name:'Cosine rule',tex:T`a^2 = b^2 + c^2 - 2bc\cos A \qquad \cos A = \frac{b^2 + c^2 - a^2}{2bc}`,mem:true},
 {t:'note',h:'The sine rule',b:T`<p>Use it when you know a side and its <b>opposite angle</b>, plus one more side or angle.</p>`},
 {t:'formula',name:'Sine rule',tex:T`\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}`,mem:true},
 {t:'trap',b:T`<b>The ambiguous case.</b> When you use the sine rule to find an angle, $\sin x = k$ has two solutions between $0°$ and $180°$: $x$ and $180° - x$. If both fit in the triangle, there are two possible triangles.`},
 {t:'formula',name:'Area of a triangle',tex:T`\text{Area} = \tfrac{1}{2}ab\sin C`,mem:true},
 {t:'note',h:'Graphs of sin, cos and tan',b:T`<ul><li>$y = \sin x$ and $y = \cos x$ repeat every $360°$ and stay between $-1$ and $1$.</li><li>$y = \tan x$ repeats every $180°$, with asymptotes at $x = 90°, 270°, \ldots$</li><li>Transformations work as usual: $y = \sin(x + 30°)$ is $y = \sin x$ moved $30°$ to the <b>left</b>; $y = \cos 2x$ has period $180°$.</li></ul>`},
 {t:'explore',title:'Transform a trig graph (degrees)',params:[{id:'A',label:'A (amplitude)',min:-3,max:3,step:0.5,value:1},{id:'B',label:'B (x multiplier)',min:0.5,max:3,step:0.5,value:1},{id:'C',label:'C (shift, degrees)',min:-180,max:180,step:15,value:0},{id:'f',label:'function: 0 sin, 1 cos, 2 tan',min:0,max:2,step:1,value:0}],view:[-360,360,-3.5,3.5],
  plot:p=>{const g=[Math.sin,Math.cos,Math.tan][Math.round(p.f)];return {fns:[{f:x=>g(x*D),color:1,dash:true},{f:x=>p.A*g((p.B*x+p.C)*D),n:600}],stepX:90,stepY:1};},
  readout:p=>T`$y = ${p.A===1?'':p.A===-1?'-':num(p.A,1)}${['\sin','\cos','\tan'][Math.round(p.f)]}(${p.B===1?'':num(p.B,1)}x${p.C?' '+sg(p.C)+'°':''})$`+T`<br>period $= ${num((Math.round(p.f)===2?180:360)/p.B,1)}°$`},
 {t:'exam',b:'Check your calculator is in DEGREES for these questions. Give angles to 1 decimal place and lengths to 3 significant figures unless told otherwise.'}
],
types:[
 {id:'cosine-side',name:'Cosine rule: find a side',marks:3,gen(r){
  const b=r.int(4,15),c=r.int(4,15),A=r.int(25,140),a=Math.sqrt(b*b+c*c-2*b*c*Math.cos(A*D));
  const P=[[0,0],[c,0],[b*Math.cos(A*D),b*Math.sin(A*D)]];
  return {q:T`In triangle $ABC$, $AB = ${c}$ cm, $AC = ${b}$ cm and angle $BAC = ${A}°$. Find the length of $BC$.`,a:{type:'num',value:a,unit:'cm'},fig:triFig(P,['A','B','C'],[c+' cm','',b+' cm'],[0,A+'°']),
   hint:'You have two sides and the angle between them: cosine rule.',
   steps:[['Cosine rule',T`$a^2 = ${b}^2 + ${c}^2 - 2(${b})(${c})\cos ${A}°$`],['Evaluate',T`$a^2 = ${num(a*a,3)}$`],['Square root',T`$BC = ${sf(a,3)}$ cm (3 s.f.)`]]};
 }},
 {id:'cosine-angle',name:'Cosine rule: find an angle',marks:3,gen(r){
  const a=r.int(4,14),b=r.int(4,14),c=r.int(4,14);if(a+b<=c+1||a+c<=b+1||b+c<=a+1)return this.gen(r);
  const A=Math.acos((b*b+c*c-a*a)/(2*b*c))/D,B=Math.acos((a*a+c*c-b*b)/(2*a*c))/D;
  const P=[[0,0],[c,0],[b*Math.cos(A*D),b*Math.sin(A*D)]];
  return {q:T`Triangle $ABC$ has $BC = ${a}$ cm, $AC = ${b}$ cm and $AB = ${c}$ cm. Find the size of angle $BAC$, to 1 decimal place.`,a:{type:'num',value:A,dp:1,unit:'°'},fig:triFig(P,['A','B','C'],[c+' cm',a+' cm',b+' cm'],null),
   hint:'Three sides known: rearrange the cosine rule for cos A.',
   steps:[['Rearranged cosine rule',T`$\cos A = \dfrac{${b}^2 + ${c}^2 - ${a}^2}{2(${b})(${c})} = \dfrac{${b*b+c*c-a*a}}{${2*b*c}}$`],['Inverse cos',T`$A = ${num(A,1)}°$ (1 d.p.)`]]};
 }},
 {id:'sine-side',name:'Sine rule: find a side',marks:3,gen(r){
  const A=r.int(30,80),B=r.int(30,80),a=r.int(5,15),C=180-A-B,b=a*Math.sin(B*D)/Math.sin(A*D);
  return {q:T`In triangle $ABC$, $BC = ${a}$ cm, angle $BAC = ${A}°$ and angle $ABC = ${B}°$. Find the length of $AC$.`,a:{type:'num',value:b,unit:'cm'},
   hint:'BC is opposite angle A and AC is opposite angle B: use the sine rule.',
   steps:[['Pair sides with opposite angles',T`$\dfrac{AC}{\sin ${B}°} = \dfrac{${a}}{\sin ${A}°}$`],['Rearrange',T`$AC = \dfrac{${a}\sin ${B}°}{\sin ${A}°}$`],['Evaluate',T`$AC = ${sf(b,3)}$ cm (3 s.f.)`]]};
 }},
 {id:'ambiguous',name:'Sine rule: the ambiguous case',marks:4,gen(r){
  const A=r.int(25,50),b=r.int(8,14),a=+(b*Math.sin(A*D)+r.real(0.6,(b-b*Math.sin(A*D))*0.8,1)).toFixed(1);
  if(a>=b||a<=b*Math.sin(A*D))return this.gen(r);
  const B1=Math.asin(b*Math.sin(A*D)/a)/D,B2=180-B1;
  return {q:T`In triangle $ABC$, $AC = ${b}$ cm, $BC = ${a}$ cm and angle $BAC = ${A}°$. Find the two possible sizes of angle $ABC$, to 1 decimal place.`,a:{type:'list',values:[B1,B2],dp:1,show:T`${num(B1,1)}°,\ ${num(B2,1)}°`},
   hint:'Use the sine rule to find sin B. Then remember that an angle and 180° minus that angle have the same sine.',
   steps:[['Sine rule',T`$\dfrac{\sin B}{${b}} = \dfrac{\sin ${A}°}{${a}}$, so $\sin B = ${num(b*Math.sin(A*D)/a,4)}$`],['First angle',T`$B = ${num(B1,1)}°$`],['Second angle',T`$B = 180° - ${num(B1,1)}° = ${num(B2,1)}°$`],['Check both fit',T`$${A}° + ${num(B2,1)}° < 180°$, so both triangles are possible`]]};
 }},
 {id:'area',name:'Area of a triangle',marks:2,quick:true,gen(r){
  const a=r.int(3,15),b=r.int(3,15),C=r.int(20,150),area=0.5*a*b*Math.sin(C*D);
  if(C>=80&&C<=100)return this.gen(r);
  if(r.chance(.35)){return {q:T`Triangle $PQR$ has $PQ = ${a}$ cm, $PR = ${b}$ cm and area $${sf(area,4)}$ cm². Given that angle $QPR$ is ${C>90?'obtuse':'acute'}, find angle $QPR$ to the nearest degree.`,a:{type:'num',value:C,tol:0.6,unit:'°'},
   hint:'Use the area formula for two sides and the angle between them, then solve for the sine of the angle.',steps:[['Area formula',T`$${sf(area,4)} = \frac{1}{2}(${a})(${b})\sin P$`],['Solve',T`$\sin P = ${num(2*area/(a*b),4)}$`],['Pick the right angle',T`$P = ${C}°$ (it is ${C>90?'obtuse, so use 180° minus the calculator value':'acute'})`]]};}
  return {q:T`Find the area of triangle $ABC$ where $CA = ${a}$ cm, $CB = ${b}$ cm and angle $ACB = ${C}°$.`,a:{type:'num',value:area,unit:'cm²'},
   hint:'Two sides and the angle between them.',steps:[['Area formula',T`$\frac{1}{2}(${a})(${b})\sin ${C}°$`],['Evaluate',T`$${sf(area,3)}$ cm² (3 s.f.)`]]};
 }},
 {id:'trig-graph',name:'Turning points of trig graphs',marks:2,quick:true,gen(r){
  const f=r.pick(['sin','cos']),al=r.pick([30,45,60,90,120,150]),plus=r.chance(.5),wantMax=r.chance(.5);
  const shift=plus?al:-al,fn='\\'+f;// y = f(x + shift)
  const base=f==='sin'?(wantMax?90:270):(wantMax?0:180);
  const x=((base-shift)%360+360)%360;
  return {q:T`For $0° \le x < 360°$, find the coordinates of the ${wantMax?'maximum':'minimum'} point of $y = ${fn}(x ${plus?'+':'-'} ${al}°)$.`,a:{type:'point',values:[x,wantMax?1:-1],ph:'(x, y)'},
   hint:T`$${fn}$ has its ${wantMax?'maximum':'minimum'} at $${base}°$. Set the bracket equal to that.`,
   steps:[['Where the basic graph peaks',T`$y = ${fn}\theta$ has its ${wantMax?'maximum, 1,':'minimum, −1,'} at $\theta = ${base}°$ (and every 360° after)`],['Solve',T`$x ${plus?'+':'-'} ${al}° = ${base}°$ (± 360°) gives $x = ${x}°$ in range`],['Point',T`$(${x}°, ${wantMax?1:-1})$`]]};
 }}
]});
})();
