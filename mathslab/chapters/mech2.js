/* Mechanics Year 2 (textbook chapters 4–8): moments, forces and friction, projectiles, applications of forces, further kinematics. */
(function(){
'use strict';
const {F,num,sf,fixed,terms,poly}=MX;
const {vec,gAns,ans,SUVAT,G_NOTE}=window.MXM;
const T=String.raw;
const g=9.8,D=Math.PI/180;
const sq=v=>v<0?'('+v+')^2':v+'^2';
// Angles with exact trig ratios, as used in Edexcel questions ("tan α = 3/4").
const EXACT_ANGLES=[{t:'\\frac{3}{4}',s:0.6,c:0.8,ss:'\\frac{3}{5}',cs:'\\frac{4}{5}'},{t:'\\frac{4}{3}',s:0.8,c:0.6,ss:'\\frac{4}{5}',cs:'\\frac{3}{5}'},{t:'\\frac{5}{12}',s:5/13,c:12/13,ss:'\\frac{5}{13}',cs:'\\frac{12}{13}'},{t:'\\frac{7}{24}',s:7/25,c:24/25,ss:'\\frac{7}{25}',cs:'\\frac{24}{25}'}];
const angleOf=E=>Math.atan2(E.s,E.c)/D;

/* Figures */
function rodFig(L,ends,supports,loads,strings=[]){
 const X=x=>40+x/L*260;
 return MX.diagram({w:340,h:180,label:'Rod',polys:[{pts:[[X(0),84],[X(L),84],[X(L),94],[X(0),94]]},...supports.map(s=>({pts:[[X(s.x),94],[X(s.x)-9,112],[X(s.x)+9,112]]}))],
  lines:[...loads.map(l=>l.up?[X(l.x),84,X(l.x),38,'fig-seg',true]:[X(l.x),94,X(l.x),140,'fig-seg',true]),...strings.map(s=>[X(s.x),84,X(s.x),30,'fig-seg'])],
  text:[[X(0),78,ends[0]],[X(L),78,ends[1]],...supports.map(s=>[X(s.x),128,s.label]),...loads.map(l=>[X(l.x)+4,l.up?32:156,l.label,'start'])]});
}
function inclineFig(deg,label='θ',force=''){
 const a=deg*D,x0=30,y0=175,base=Math.min(270,150/Math.tan(a)),hgt=base*Math.tan(a),x1=x0+base,y1=y0-hgt;
 const dir=[Math.cos(a),-Math.sin(a)],nrm=[-Math.sin(a),-Math.cos(a)],at=(f,along,out)=>[x0+base*f+along*dir[0]+out*nrm[0],y0-hgt*f+along*dir[1]+out*nrm[1]];
 // Small angles leave little room inside the angle, so the label (and arc) move further out.
 const labelR=Math.max(50,18/Math.tan(a)),arcR=Math.max(36,labelR-16);
 const box=[at(.45,0,0),at(.45,30,0),at(.45,30,24),at(.45,0,24)].map(q=>q.map(v=>+v.toFixed(1)));
 const arrowStart=at(.45,30,12),arrowEnd=at(.45,72,12);
 return MX.diagram({w:340,h:190,label:'Inclined plane',polys:[{pts:[[x0,y0],[x1,y0],[x1,y1]]},{pts:box}],
  paths:[[`M${(x0+arcR).toFixed(1)} ${y0} A${arcR.toFixed(1)} ${arcR.toFixed(1)} 0 0 0 ${(x0+arcR*Math.cos(a)).toFixed(1)} ${(y0-arcR*Math.sin(a)).toFixed(1)}`]],
  lines:force?[[...arrowStart,...arrowEnd].map(v=>+v.toFixed(1)).concat(['fig-seg',true])]:[],
  text:[[(x0+labelR*Math.cos(a/2)).toFixed(1),(y0-labelR*Math.sin(a/2)+5).toFixed(1),label],...(force?[[(arrowEnd[0]+8).toFixed(1),(arrowEnd[1]-6).toFixed(1),force,'start']]:[])]});
}
function stringsFig(al,be,m){
 const cx=170,cy=120,L=95;
 return MX.diagram({w:340,h:200,label:'Particle hanging from two strings',
  lines:[[cx,cy,+(cx-L*Math.cos(al*D)).toFixed(1),+(cy-L*Math.sin(al*D)).toFixed(1)],[cx,cy,+(cx+L*Math.cos(be*D)).toFixed(1),+(cy-L*Math.sin(be*D)).toFixed(1)],[cx,cy,cx,cy+55,'fig-seg',true],[40,cy,300,cy,'fig-seg dash']],
  circles:[[cx,cy,6]],text:[[cx-48,cy-6,al+'°'],[cx+48,cy-6,be+'°'],[cx+6,cy+68,m+'g','start']]});
}
function ladderFig(E){
 const L=150,a=Math.atan2(E.s,E.c),fx=290-L*Math.cos(a),ty=180-L*Math.sin(a);
 return MX.diagram({w:340,h:200,label:'Ladder against a wall',polys:[{pts:[[20,180],[300,180],[300,186],[20,186]]},{pts:[[290,10],[300,10],[300,180],[290,180]]}],
  lines:[[+fx.toFixed(1),180,290,+ty.toFixed(1),'fig-curve c0']],paths:[[`M${(fx+32).toFixed(1)} 180 A32 32 0 0 0 ${(fx+32*Math.cos(a)).toFixed(1)} ${(180-32*Math.sin(a)).toFixed(1)}`]],
  text:[[(fx+44*Math.cos(a/2)).toFixed(1),(180-44*Math.sin(a/2)+5).toFixed(1),'α']]});
}
function hingeFig(ang,withLoad){
 const ax=40,ay=130,bx=280,top=ay-(bx-ax)*Math.tan(ang*D);
 return MX.diagram({w:340,h:200,label:'Rod hinged to a wall',polys:[{pts:[[30,10],[40,10],[40,190],[30,190]]}],
  lines:[[ax,ay,bx,ay,'fig-curve c0'],[bx,ay,ax,+Math.max(top,12).toFixed(1)],...(withLoad?[[bx,ay,bx,ay+40]]:[])],circles:[[ax,ay,4],...(withLoad?[[bx,ay+46,6]]:[])],
  text:[[ax+8,ay+18,'A','start'],[bx+10,ay+16,'B','start'],[bx-44,ay-8,ang+'°']]});
}
function trajectoryFig(u,deg,h=0,wall=null){
 const a=deg*D,ux=u*Math.cos(a),uy=u*Math.sin(a),tf=(uy+Math.sqrt(uy*uy+2*g*h))/g,R=ux*tf,H=h+uy*uy/(2*g);
 const pts={x:t=>ux*t,y:t=>h+uy*t-4.9*t*t,t:[0,tf]};
 return MX.plotSVG({w:360,h:220,view:[0,Math.max(R,wall?wall[0]:0)*1.1,0,Math.max(H,wall?wall[1]:0)*1.3+0.1],ticks:false,grid:false,xLabel:'x',yLabel:'y',param:[pts],segs:wall?[[wall[0],0,wall[0],wall[1],'red']]:[],label:'Projectile path'});
}

/* ======================= 4. Moments ======================= */
mathsChapter({id:'m2-moments',unit:'mech',year:2,num:4,title:'Moments',blurb:'Turning effects, equilibrium of rods, tilting and centres of mass',spec:'9.1',
learn:[
 {t:'note',h:'The moment of a force',b:T`<p>The <b>moment</b> of a force about a point is its turning effect: the size of the force multiplied by the <b>perpendicular</b> distance from the point to the line of action of the force. It is measured in newton metres (N m) and is either clockwise or anticlockwise.</p><p>If the force acts at an angle $\theta$ to a rod, at distance $d$ from the point, only the perpendicular component $F\sin\theta$ turns it.</p>`},
 {t:'formula',name:'Moment',tex:T`\text{moment} = F \times d_{\perp}`,mem:true},
 {t:'note',h:'Equilibrium of a rigid body',b:T`<p>A rigid body is in equilibrium when</p><ul><li>the resultant force is zero (resolve up = down, left = right), and</li><li>the resultant moment about <b>any</b> point is zero (clockwise = anticlockwise).</li></ul><p>Take moments about a point where an unknown force acts, to remove it from the equation. A <b>uniform</b> rod’s weight acts at its midpoint.</p>`},
 {t:'explore',title:'Plank on two supports',params:[{id:'c',label:'support C (m from A)',min:0,max:2.5,step:0.1,value:0.5},{id:'d',label:'support D (m from A)',min:3.5,max:6,step:0.1,value:5},{id:'m',label:'load mass (kg)',min:0,max:40,step:1,value:15},{id:'p',label:'load position (m from A)',min:0,max:6,step:0.1,value:5.6}],view:[-0.5,6.5,-3,3],
  plot:p=>{const M=20,L=6;const RD=(M*g*(L/2-p.c)+p.m*g*(p.p-p.c))/(p.d-p.c),RC=(M+p.m)*g-RD;return {view:[-0.5,6.5,-3,3],grid:false,axes:false,segs:[[0,0.15,6,0.15],[0,-0.15,6,-0.15],[0,0.15,0,-0.15],[6,0.15,6,-0.15],[p.c,-0.15,p.c-0.2,-0.7],[p.c,-0.15,p.c+0.2,-0.7],[p.c-0.2,-0.7,p.c+0.2,-0.7],[p.d,-0.15,p.d-0.2,-0.7],[p.d,-0.15,p.d+0.2,-0.7],[p.d-0.2,-0.7,p.d+0.2,-0.7],[p.p,-0.15,p.p,-1.8,'red'],[3,-0.15,3,-1.4,'blue']],text:[[0,0.5,'A'],[6,0.5,'B'],[p.c,-1.1,'C'],[p.d,-1.1,'D'],[p.p+0.12,-2.1,p.m+' kg','start'],[2.88,-1.7,'20 kg','end']]};},
  readout:p=>{const M=20,L=6;const RD=(M*g*(L/2-p.c)+p.m*g*(p.p-p.c))/(p.d-p.c),RC=(M+p.m)*g-RD;return T`A uniform 20 kg plank, 6 m long.<br>$R_C = ${num(RC,1)}$ N, $R_D = ${num(RD,1)}$ N`+(RC<0||RD<0?'<br><b>A negative reaction is impossible: the plank tilts.</b>':RC<1e-6||RD<1e-6?'<br><b>On the point of tilting.</b>':'');},
  note:'Move the load beyond D: R_C falls. When R_C reaches 0, the plank is about to tilt about D.'},
 {t:'note',h:'Tilting',b:T`<p>When a rod is <b>on the point of tilting</b> about a support, the reaction at the <b>other</b> support is zero. Take moments about the pivot it tilts about.</p>`},
 {t:'note',h:'Non-uniform rods',b:T`<p>For a <b>non-uniform</b> rod, the weight acts at an unknown point, the centre of mass. Call its distance from one end $x$, take moments, and solve for $x$.</p>`},
 {t:'trap',b:'Use the perpendicular distance from the pivot to the line of the force, not the distance along a slanted rod.'}
],
types:[
 {id:'moment',name:'The moment of a force',marks:2,quick:true,gen(r){
  const Fo=r.int(2,30)*5,d=r.int(2,40)/10,ang=r.pick([90,30,45,60,90]);const m=Fo*d*Math.sin(ang*D);
  return {q:`A force of ${Fo} N acts at the end of a rod, ${d} m from a pivot, at an angle of ${ang}° to the rod. Find the moment of the force about the pivot.`,a:ans(m,'N m'),
   hint:ang===90?'The force is perpendicular to the rod.':'Only the component of the force perpendicular to the rod has a turning effect.',
   steps:ang===90?[['Moment',T`$${Fo} \times ${d} = ${num(m,3)}$ N m`]]:[['Perpendicular component',T`$${Fo}\sin ${ang}° = ${sf(Fo*Math.sin(ang*D),4)}$ N`],['Moment',T`$${sf(Fo*Math.sin(ang*D),4)} \times ${d} = ${sf(m,3)}$ N m`]]};
 }},
 {id:'resultant-moment',name:'Resultant moment',marks:3,gen(r){
  const L=r.int(4,10),forces=[0,1,2].map(()=>({x:r.int(1,L),f:r.int(2,20),down:r.chance(.6)}));
  if(new Set(forces.map(f=>f.x)).size<3)return this.gen(r);
  const net=forces.reduce((s,f)=>s+(f.down?1:-1)*f.f*f.x,0);if(net===0)return this.gen(r);
  return {q:`A light rod $AB$ of length ${L} m is pivoted at $A$. Forces act perpendicular to the rod: `+forces.map(f=>`${f.f} N ${f.down?'downwards':'upwards'} at ${f.x} m from $A$`).join(', ')+`. With $A$ on the left, find the size and direction of the resultant moment about $A$.`,
   fig:rodFig(L,['A','B'],[{x:0,label:''}],forces.map(f=>({x:f.x,label:f.f+' N',up:!f.down}))),
   parts:[{label:'size',a:ans(Math.abs(net),'N m')},{label:'direction',a:{type:'mc',options:['Clockwise','Anticlockwise'],correct:net>0?0:1,fixed:true}}],
   hint:'With A on the left, a downward force to the right of A turns the rod clockwise, an upward force turns it anticlockwise.',
   steps:[['Each moment',forces.map(f=>T`$${f.f} \times ${f.x} = ${f.f*f.x}$ N m ${f.down?'clockwise':'anticlockwise'}`).join('<br>')],['Resultant',T`$${Math.abs(net)}$ N m ${net>0?'clockwise':'anticlockwise'}`]]};
 }},
 {id:'two-supports',name:'Rod resting on two supports',marks:5,gen(r){
  const L=r.int(4,8),M=r.int(5,30),m=r.int(2,30),c=r.int(0,Math.floor(L/2)-1)+r.pick([0,0.5]),d=L-r.int(0,Math.floor(L/2)-1)-r.pick([0,0.5]),p=r.int(1,L*2-1)/2;
  const RD=(M*g*(L/2-c)+m*g*(p-c))/(d-c),RC=(M+m)*g-RD;
  if(RC<=5||RD<=5||d-c<1||p<=c||c===0)return this.gen(r);
  return {q:`A uniform rod $AB$, of length ${L} m and mass ${M} kg, rests horizontally on two supports at $C$ and $D$, where $AC = ${c}$ m and $AD = ${d}$ m. A particle of mass ${m} kg is placed on the rod ${p} m from $A$. Find the reactions at $C$ and $D$.`+G_NOTE,
   fig:rodFig(L,['A','B'],[{x:c,label:'C'},{x:d,label:'D'}],[{x:L/2,label:M+'g'},{x:p,label:m+'g'}]),
   parts:[{label:'$R_C =$',a:gAns(RC,'N')},{label:'$R_D =$',a:gAns(RD,'N')}],hint:'Take moments about C to find the reaction at D, then resolve vertically.',
   steps:[['Moments about C',T`$R_D \times ${num(d-c,2)} = ${M}g \times ${num(L/2-c,2)} + ${m}g \times ${num(p-c,2)}$`],['Reaction at D',T`$R_D = ${sf(RD,4)}$ N`],['Resolve vertically',T`$R_C = ${M+m}g - R_D = ${sf(RC,4)}$ N`]]};
 }},
 {id:'tilting',name:'On the point of tilting',marks:4,gen(r){
  const L=r.int(4,10),M=r.int(10,40),d=L-r.int(1,Math.floor(L/2)-1),c=r.pick([0.5,1,1.5]);
  if(d<=L/2)return this.gen(r);
  const m=M*(d-L/2)/(L-d);
  return {q:`A uniform plank $AB$, of length ${L} m and mass ${M} kg, rests horizontally on supports at $C$ and $D$, where $AC = ${c}$ m and $AD = ${d}$ m. A child of mass $m$ kg stands at $B$, and the plank is on the point of tilting about $D$. Find $m$.`,
   fig:rodFig(L,['A','B'],[{x:c,label:'C'},{x:d,label:'D'}],[{x:L/2,label:M+'g'},{x:L,label:'mg'}]),a:ans(m,'kg'),
   hint:'About to tilt about D means the reaction at C is zero. Take moments about D.',
   steps:[['Reaction at C',T`$R_C = 0$`],['Moments about D',T`$${M}g \times ${num(d-L/2,2)} = mg \times ${L-d}$`],['Solve',T`$m = ${sf(m,3)}$ kg`]]};
 }},
 {id:'non-uniform',name:'Centre of mass of a non-uniform rod',marks:4,gen(r){
  const L=r.int(2,12),k=r.pick([2,3,4,1.5]),x=k*L/(1+k);
  return {q:`A non-uniform rod $AB$, of length ${L} m, is held horizontally by two vertical strings, one at $A$ and one at $B$. The tension in the string at $B$ is ${k} times the tension in the string at $A$. Find the distance of the rod’s centre of mass from $A$.`,
   fig:rodFig(L,['A','B'],[],[{x,label:'W'}],[{x:0},{x:L}]),a:ans(x,'m'),hint:'Let the tension at A be T and the weight be W. Resolve vertically, then take moments about A.',
   steps:[['Resolve',T`$T + ${k}T = W \Rightarrow W = ${1+k}T$`],['Moments about A',T`$${k}T \times ${L} = ${1+k}T \times x$`],['Solve',T`$x = \dfrac{${k} \times ${L}}{${1+k}} = ${ans(x).show}$ m`]]};
 }}
]});

/* ======================= 5. Forces and friction ======================= */
const FRICTION_FACTS=[
 {q:'A box rests on a rough horizontal floor with no other horizontal force acting on it. What is the friction force on the box?',a:'Zero',d:[T`$\mu R$`,T`$\mu mg$`,'It depends on the box’s weight.']},
 {q:T`When is the friction force equal to $\mu R$?`,a:'When the object is moving, or on the point of moving (limiting equilibrium).',d:['Always.','Only when the object is at rest.','Only on a horizontal surface.']},
 {q:'In which direction does friction act on a particle that is on the point of sliding down a slope?',a:'Up the slope.',d:['Down the slope.','Perpendicular to the slope.','Vertically upwards.']},
 {q:T`What does a coefficient of friction $\mu = 0$ mean?`,a:'The surface is smooth.',d:['The object cannot move.','The surface is very rough.','The normal reaction is zero.']},
 {q:'A particle is pulled along a rough horizontal surface by a force at an angle above the horizontal. Compared with a horizontal pull, what happens to the normal reaction?',a:'It is smaller, because the pull has an upward component.',d:['It is larger.','It stays equal to the weight.','It becomes zero.']},
 {q:'A particle is on the point of moving up a rough slope. In which direction does friction act?',a:'Down the slope.',d:['Up the slope.','Horizontally.','There is no friction.']}
];
mathsChapter({id:'m2-friction',unit:'mech',year:2,num:5,title:'Forces and friction',blurb:'Resolving forces, inclined planes and the coefficient of friction',spec:'8.5, 8.6',
learn:[
 {t:'note',h:'Resolving forces',b:T`<p>A force $F$ at angle $\theta$ to the horizontal has components $F\cos\theta$ horizontally and $F\sin\theta$ vertically.</p><p>On a slope inclined at $\theta$, resolve <b>parallel</b> and <b>perpendicular</b> to the slope. The weight $mg$ has components $mg\sin\theta$ down the slope and $mg\cos\theta$ into the slope.</p>`},
 {t:'note',h:'Friction',b:T`<p>Friction opposes motion (or the tendency to move). Its size can be anything up to a maximum:</p><p style="text-align:center">$F \le \mu R$</p><p>where $\mu$ is the coefficient of friction and $R$ is the normal reaction. When the object is moving, or on the point of moving (<b>limiting equilibrium</b>), $F = \mu R$.</p>`},
 {t:'formula',name:'Friction',tex:T`F \le \mu R`,mem:true},
 {t:'explore',title:'Will the block slide?',params:[{id:'th',label:'angle θ (°)',min:0,max:60,step:1,value:25},{id:'mu',label:'coefficient of friction μ',min:0,max:1,step:0.05,value:0.4}],view:[0,10,0,7],
  plot:p=>{const a=p.th*D,base=Math.min(8,5.5/Math.tan(Math.max(a,1e-3))),h=base*Math.tan(a),c=Math.cos(a),sn=Math.sin(a),bx=1+base*0.45,by=1+h*0.45,B=0.9;const corner=(u,v)=>[bx+u*c-v*sn,by+u*sn+v*c];const q=[corner(0,0),corner(B,0),corner(B,B),corner(0,B)];return {view:[0,10,0,7],w:400,h:280,grid:false,axes:false,segs:[[1,1,1+base,1],[1+base,1,1+base,1+h],[1,1,1+base,1+h],...q.map((pt,i)=>[...pt,...q[(i+1)%4],'blue'])],text:[[2.6,1.25,'θ']]};},
  readout:p=>{const a=p.th*D,down=g*Math.sin(a),fmax=p.mu*g*Math.cos(a);return T`per kg: weight component down slope $= ${num(down,3)}$ N, maximum friction $= ${num(fmax,3)}$ N<br>`+(down>fmax?T`<b>It slides</b>, with acceleration $${num(down-fmax,3)}$ m s⁻²`:'<b>It stays at rest</b>: friction can hold it.')+T`<br>Slipping starts when $\tan\theta = \mu$, i.e. $\theta = ${num(Math.atan(p.mu)/D,1)}°$`;},
  note:'The block is on the point of slipping when tan θ = μ, whatever its mass.'},
 {t:'tip',b:'Edexcel often gives angles as tan α = 3/4. Draw a 3–4–5 triangle to get sin α = 3/5 and cos α = 4/5 exactly.'},
 {t:'trap',b:'The normal reaction is not always mg. On a slope it is mg cos θ, and a pulling force at an angle changes it too.'}
],
types:[
 {id:'components',name:'Resolving a force',marks:2,quick:true,gen(r){
  const Fo=r.int(2,40)*5,ang=r.int(10,80);
  return {q:`A force of ${Fo} N acts at an angle of ${ang}° above the horizontal. Find its horizontal and vertical components.`,parts:[{label:'horizontal',a:ans(Fo*Math.cos(ang*D),'N')},{label:'vertical',a:ans(Fo*Math.sin(ang*D),'N')}],
   hint:'Draw the right-angled triangle with the force as the hypotenuse.',steps:[['Horizontal',T`$${Fo}\cos ${ang}° = ${sf(Fo*Math.cos(ang*D),3)}$ N`],['Vertical',T`$${Fo}\sin ${ang}° = ${sf(Fo*Math.sin(ang*D),3)}$ N`]]};
 }},
 {id:'smooth-incline',name:'Smooth inclined plane',marks:4,booklet:SUVAT,gen(r){
  const ang=r.int(10,50),d=r.int(2,20),a=g*Math.sin(ang*D),v=Math.sqrt(2*a*d);
  return {q:`A particle is released from rest on a smooth plane inclined at ${ang}° to the horizontal. Find (a) its acceleration and (b) its speed after it has travelled ${d} m down the plane.`+G_NOTE,fig:inclineFig(ang,ang+'°'),
   parts:[{label:'(a)',a:gAns(a,'m s⁻²')},{label:'(b)',a:gAns(v,'m s⁻¹')}],hint:'Resolve the weight parallel to the plane. There is no friction.',
   steps:[['Down the plane',T`$mg\sin ${ang}° = ma \Rightarrow a = 9.8\sin ${ang}° = ${num(a,3)}$ m s⁻²`],['suvat',T`$v^2 = 0 + 2(${num(a,4)})(${d}) \Rightarrow v = ${num(v,3)}$ m s⁻¹`]]};
 }},
 {id:'rough-incline',name:'Sliding down a rough plane',marks:5,gen(r){
  const E=r.pick(EXACT_ANGLES),mu=r.pick([0.1,0.2,0.25,0.3,0.4]),m=r.int(2,10);
  if(E.s/E.c<=mu)return this.gen(r);
  const a=g*(E.s-mu*E.c);
  return {q:T`A particle of mass ${m} kg is released from rest on a rough plane inclined at angle $\alpha$ to the horizontal, where $\tan\alpha = ${E.t}$. The coefficient of friction is ${mu}. Find the acceleration of the particle down the plane.`+G_NOTE,fig:inclineFig(angleOf(E),'α'),a:gAns(a,'m s⁻²'),
   hint:'Find sin α and cos α from a right-angled triangle. Resolve perpendicular to the plane for R, then parallel to it with friction acting up the plane.',
   steps:[['Trig ratios',T`$\sin\alpha = ${E.ss}$, $\cos\alpha = ${E.cs}$`],['Perpendicular',T`$R = ${m}g\cos\alpha = ${sf(m*g*E.c,4)}$ N`],['Friction',T`$F = ${mu}R = ${sf(mu*m*g*E.c,4)}$ N`],['Parallel',T`$${m}g\sin\alpha - F = ${m}a \Rightarrow a = ${sf(a,3)}$ m s⁻²`]]};
 }},
 {id:'limiting-horizontal',name:'Limiting friction with an angled pull',marks:5,gen(r){
  const m=r.int(2,20),ang=r.pick([15,20,25,30,35,40]),P=r.int(5,Math.floor(m*g*0.6))||5,R=m*g-P*Math.sin(ang*D),mu=P*Math.cos(ang*D)/R;
  if(R<=0||mu>1||mu<0.1)return this.gen(r);
  return {q:`A box of mass ${m} kg rests on rough horizontal ground. A force of ${P} N is applied at ${ang}° above the horizontal, and the box is on the point of moving. Find the coefficient of friction.`+G_NOTE,a:{type:'num',value:mu,sf:2,show:sf(mu,3)},
   hint:'The vertical part of the pull reduces the normal reaction. On the point of moving, friction is at its maximum.',
   steps:[['Vertical',T`$R + ${P}\sin ${ang}° = ${m}g \Rightarrow R = ${sf(R,4)}$ N`],['Horizontal',T`$F = ${P}\cos ${ang}° = ${sf(P*Math.cos(ang*D),4)}$ N`],['Limiting',T`$\mu = \dfrac{F}{R} = ${sf(mu,3)}$`]]};
 }},
 {id:'limiting-incline',name:'Limiting equilibrium on a slope',marks:5,gen(r){
  const kind=r.int(0,1),E=kind===0?r.pick([EXACT_ANGLES[0],EXACT_ANGLES[2],EXACT_ANGLES[3]]):r.pick(EXACT_ANGLES.slice(0,3)),m=r.int(2,10),mu=r.pick([0.2,0.25,0.3,0.4,0.5]);
  if(kind===0)return {q:T`A particle rests on a rough plane inclined at angle $\alpha$ to the horizontal, where $\tan\alpha = ${E.t}$. It is on the point of sliding down the plane. Find the coefficient of friction.`,a:ans(E.s/E.c),
   hint:'Resolve perpendicular and parallel to the plane. In limiting equilibrium, friction is μR, acting up the slope.',
   steps:[['Perpendicular',T`$R = mg\cos\alpha$`],['Parallel',T`$\mu R = mg\sin\alpha$`],['Divide',T`$\mu = \tan\alpha = ${E.t}$`]]};
  const P=m*g*(E.s+mu*E.c);
  return {q:T`A particle of mass ${m} kg is on a rough plane inclined at angle $\alpha$ to the horizontal, where $\tan\alpha = ${E.t}$, and $\mu = ${mu}$. A force $P$ N acting up the line of greatest slope makes the particle on the point of moving up the plane. Find $P$.`+G_NOTE,fig:inclineFig(angleOf(E),'α','P'),a:gAns(P,'N'),
   hint:'On the point of moving up, friction acts down the slope and equals μR.',
   steps:[['Perpendicular',T`$R = ${m}g \times ${E.cs} = ${sf(m*g*E.c,4)}$ N`],['Parallel',T`$P = ${m}g \times ${E.ss} + ${mu}R = ${sf(P,3)}$ N`]]};
 }},
 {id:'pulled-up',name:'Pulled up a rough slope',marks:5,gen(r){
  const ang=r.int(10,35),m=r.int(2,12),mu=r.pick([0.1,0.2,0.3]),P=Math.ceil(m*g*(Math.sin(ang*D)+mu*Math.cos(ang*D)))+r.int(3,30),a=(P-m*g*Math.sin(ang*D)-mu*m*g*Math.cos(ang*D))/m;
  return {q:`A crate of mass ${m} kg is pulled up a rough slope inclined at ${ang}° to the horizontal by a force of ${P} N parallel to the slope. The coefficient of friction is ${mu}. Find the acceleration of the crate.`+G_NOTE,fig:inclineFig(ang,ang+'°','P'),a:gAns(a,'m s⁻²'),
   hint:'The crate moves up the slope, so friction acts down the slope. Resolve perpendicular for R, then use Newton’s second law along the slope.',
   steps:[['Perpendicular',T`$R = ${m}g\cos ${ang}° = ${sf(m*g*Math.cos(ang*D),4)}$ N`],['Along the slope',T`$${P} - ${m}g\sin ${ang}° - ${mu}R = ${m}a$`],['Solve',T`$a = ${sf(a,3)}$ m s⁻²`]]};
 }},
 {id:'friction-facts',name:'How friction behaves',marks:1,quick:true,gen(r){
  const Q=r.pick(FRICTION_FACTS);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:T`Friction only grows as large as it needs to, up to $\mu R$, and it opposes the motion or tendency to move.`,steps:[['Answer',Q.a]]};
 }}
]});

/* ======================= 6. Projectiles ======================= */
mathsChapter({id:'m2-projectiles',unit:'mech',year:2,num:6,title:'Projectiles',blurb:'Horizontal and vertical motion, time of flight, range, greatest height and trajectories',spec:'7.5',
learn:[
 {t:'note',h:'Splitting the motion',b:T`<p>A projectile moves under gravity alone (ignoring air resistance). Treat the two directions separately:</p><ul><li><b>Horizontal:</b> no acceleration, so the horizontal velocity stays at $u\cos\alpha$ and distance $=$ speed $\times$ time.</li><li><b>Vertical:</b> acceleration $g$ downwards, starting velocity $u\sin\alpha$; use the suvat formulae.</li></ul><p>Time is the link between the two directions.</p>`},
 {t:'formula',name:'suvat (1)',book:'suvat1'},{t:'formula',name:'suvat (2)',book:'suvat2'},{t:'formula',name:'suvat (4)',book:'suvat4'},
 {t:'explore',title:'Launch a projectile',params:[{id:'u',label:'speed u (m s⁻¹)',min:5,max:30,step:1,value:20},{id:'a',label:'angle α (°)',min:5,max:85,step:1,value:40},{id:'h',label:'launch height (m)',min:0,max:30,step:1,value:0}],view:[0,100,0,50],
  plot:p=>{const ux=p.u*Math.cos(p.a*D),uy=p.u*Math.sin(p.a*D),tf=(uy+Math.sqrt(uy*uy+2*g*p.h))/g;return {view:[0,100,0,60],stepX:10,stepY:10,xLabel:'x (m)',yLabel:'y (m)',param:[{x:t=>ux*t,y:t=>p.h+uy*t-4.9*t*t,t:[0,tf]}],pts:[[ux*uy/g,p.h+uy*uy/(2*g)]]};},
  readout:p=>{const ux=p.u*Math.cos(p.a*D),uy=p.u*Math.sin(p.a*D),tf=(uy+Math.sqrt(uy*uy+2*g*p.h))/g;return T`time of flight $= ${num(tf,2)}$ s<br>range $= ${num(ux*tf,2)}$ m<br>greatest height $= ${num(p.h+uy*uy/(2*g),2)}$ m`;},
  note:'From ground level, 45° gives the greatest range. Complementary angles (like 30° and 60°) give the same range.'},
 {t:'note',h:'Key results',b:T`<ul><li>At the <b>greatest height</b>, the vertical velocity is zero.</li><li>It lands when the vertical displacement equals the landing height (0 for level ground).</li><li>The speed at any time is $\sqrt{v_x^2 + v_y^2}$, and the direction is $\tan^{-1}\left(\frac{v_y}{v_x}\right)$ to the horizontal.</li><li>Eliminating $t$ gives the trajectory: $y = x\tan\alpha - \dfrac{gx^2}{2u^2\cos^2\alpha}$ (derive it; it isn’t in the booklet).</li></ul>`},
 {t:'exam',b:'Set out two columns, horizontal (→) and vertical (↑), listing s, u, v, a and t for each. The time t is the same in both.'}
],
types:[
 {id:'components',name:'Components of the initial velocity',marks:2,quick:true,gen(r){
  const u=r.int(5,40),a=r.int(10,80);
  return {q:`A ball is projected at ${u} m s⁻¹ at ${a}° above the horizontal. Find the horizontal and vertical components of its initial velocity.`,parts:[{label:'horizontal',a:ans(u*Math.cos(a*D),'m s⁻¹')},{label:'vertical',a:ans(u*Math.sin(a*D),'m s⁻¹')}],
   hint:'Use cos for the side next to the angle and sin for the side opposite it.',steps:[['Horizontal',T`$${u}\cos ${a}° = ${sf(u*Math.cos(a*D),3)}$ m s⁻¹`],['Vertical',T`$${u}\sin ${a}° = ${sf(u*Math.sin(a*D),3)}$ m s⁻¹`]]};
 }},
 {id:'horizontal',name:'Projected horizontally',marks:4,booklet:SUVAT,gen(r){
  const u=r.int(3,25),h=r.pick([4.9,10,19.6,20,30,44.1,50,78.4]),t=Math.sqrt(2*h/g),x=u*t;
  return {q:`A stone is thrown horizontally at ${u} m s⁻¹ from the top of a cliff ${h} m above the sea. Find (a) the time taken to reach the sea and (b) the horizontal distance travelled.`+G_NOTE,fig:trajectoryFig(u,0,h),
   parts:[{label:'(a)',a:gAns(t,'s')},{label:'(b)',a:gAns(x,'m')}],hint:'The initial vertical velocity is zero. Find the time from the vertical motion first.',
   steps:[['Vertical (down positive)',T`$u = 0$, $a = 9.8$, $s = ${h}$: $${h} = 4.9t^2 \Rightarrow t = ${sf(t,3)}$ s`],['Horizontal',T`$x = ${u} \times ${sf(t,4)} = ${sf(x,3)}$ m`]]};
 }},
 {id:'time-range',name:'Time of flight and range',marks:5,booklet:SUVAT,gen(r){
  const u=r.int(8,35),a=r.int(15,75),uy=u*Math.sin(a*D),ux=u*Math.cos(a*D),t=2*uy/g,R=ux*t;
  return {q:`A ball is kicked from level ground with speed ${u} m s⁻¹ at ${a}° above the horizontal. Find (a) the time of flight and (b) the horizontal range.`+G_NOTE,fig:trajectoryFig(u,a),
   parts:[{label:'(a)',a:gAns(t,'s')},{label:'(b)',a:gAns(R,'m')}],hint:'It lands when the vertical displacement is zero again.',
   steps:[['Vertical',T`$0 = (${u}\sin ${a}°)t - 4.9t^2 \Rightarrow t = \dfrac{${u}\sin ${a}°}{4.9} = ${sf(t,3)}$ s`],['Horizontal',T`$R = ${u}\cos ${a}° \times ${sf(t,4)} = ${sf(R,3)}$ m`]]};
 }},
 {id:'max-height',name:'Greatest height',marks:3,booklet:SUVAT,gen(r){
  const u=r.int(8,35),a=r.int(20,80),uy=u*Math.sin(a*D),H=uy*uy/(2*g),tH=uy/g;
  return {q:`A particle is projected from level ground at ${u} m s⁻¹ at ${a}° to the horizontal. Find (a) the greatest height it reaches and (b) the time at which it reaches it.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(H,'m')},{label:'(b)',a:gAns(tH,'s')}],hint:'At the greatest height the vertical component of velocity is zero.',
   steps:[['Vertical velocity',T`$u_y = ${u}\sin ${a}° = ${sf(uy,4)}$ m s⁻¹`],['Greatest height',T`$0 = ${sf(uy,4)}^2 - 2(9.8)s \Rightarrow s = ${sf(H,3)}$ m`],['Time',T`$0 = ${sf(uy,4)} - 9.8t \Rightarrow t = ${sf(tH,3)}$ s`]]};
 }},
 {id:'velocity-at',name:'Speed and direction during flight',marks:5,booklet:SUVAT,gen(r){
  const u=r.int(10,30),a=r.int(20,70),t=r.int(1,4)/2+0.5,ux=u*Math.cos(a*D),vy=u*Math.sin(a*D)-g*t,s=Math.hypot(ux,vy),dir=Math.atan(Math.abs(vy)/ux)/D;
  if(Math.abs(vy)<0.3)return this.gen(r);
  return {q:`A ball is projected at ${u} m s⁻¹ at ${a}° above the horizontal. Find (a) its speed ${t} s after projection and (b) the angle its direction of motion makes with the horizontal at that time, stating whether it is moving upwards or downwards.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(s,'m s⁻¹')},{label:'(b) angle',a:{type:'num',value:dir,sf:2,show:sf(dir,3),unit:'°'}},{label:'moving',a:{type:'mc',options:['Upwards','Downwards'],correct:vy>0?0:1,fixed:true}}],
   hint:'The horizontal component doesn’t change. Find the vertical component at that time, then combine them.',
   steps:[['Horizontal',T`$v_x = ${u}\cos ${a}° = ${sf(ux,4)}$`],['Vertical',T`$v_y = ${u}\sin ${a}° - 9.8(${t}) = ${sf(vy,4)}$ (${vy>0?'upwards':'downwards'})`],['Speed',T`$\sqrt{${sf(ux,4)}^2 + ${sf(Math.abs(vy),4)}^2} = ${sf(s,3)}$ m s⁻¹`],['Direction',T`$\tan^{-1}\dfrac{${sf(Math.abs(vy),4)}}{${sf(ux,4)}} = ${sf(dir,3)}°$ ${vy>0?'above':'below'} the horizontal`]]};
 }},
 {id:'from-cliff',name:'Projected from a height',marks:6,booklet:SUVAT,gen(r){
  const u=r.int(8,25),a=r.int(15,60),h=r.int(10,60),uy=u*Math.sin(a*D),ux=u*Math.cos(a*D),t=(uy+Math.sqrt(uy*uy+2*g*h))/g,x=ux*t;
  return {q:`A stone is thrown from the top of a cliff, ${h} m above the sea, with speed ${u} m s⁻¹ at ${a}° above the horizontal. Find (a) the time taken to reach the sea and (b) the horizontal distance from the foot of the cliff to where it lands.`+G_NOTE,fig:trajectoryFig(u,a,h),
   parts:[{label:'(a)',a:gAns(t,'s')},{label:'(b)',a:gAns(x,'m')}],hint:'Taking up as positive, the sea is below the start, so the vertical displacement is negative. Solve a quadratic for t.',
   steps:[['Vertical (up positive)',T`$-${h} = (${u}\sin ${a}°)t - 4.9t^2$`],['Quadratic',T`$4.9t^2 - ${sf(uy,4)}t - ${h} = 0 \Rightarrow t = ${sf(t,3)}$ s (positive root)`],['Horizontal',T`$x = ${sf(ux,4)} \times ${sf(t,4)} = ${sf(x,3)}$ m`]]};
 }},
 {id:'clear-wall',name:'Does it clear the wall?',marks:5,booklet:SUVAT,gen(r){
  const u=r.int(12,25),a=r.int(25,60),ux=u*Math.cos(a*D),uy=u*Math.sin(a*D),R=2*ux*uy/g,d=+(R*r.real(0.25,0.8,2)).toFixed(1),tW=d/ux,y=uy*tW-4.9*tW*tW,H=+(y+r.pick([-1.2,-0.8,-0.5,0.5,0.8,1.2])).toFixed(1);
  if(H<=0.3)return this.gen(r);
  const clears=y>H;
  return {q:`A ball is projected from ground level at ${u} m s⁻¹ at ${a}° above the horizontal towards a wall ${d} m away. The wall is ${H} m high. Find (a) the height of the ball when it is directly above the wall’s position and (b) state whether the ball clears the wall.`+G_NOTE,fig:trajectoryFig(u,a,0,[d,H]),
   parts:[{label:'(a)',a:gAns(y,'m')},{label:'(b)',a:{type:'mc',options:['It clears the wall','It hits the wall'],correct:clears?0:1,fixed:true}}],
   hint:'Use the horizontal motion to find when the ball reaches the wall, then find its height at that time.',
   steps:[['Time to reach the wall',T`$t = \dfrac{${d}}{${u}\cos ${a}°} = ${sf(tW,4)}$ s`],['Height',T`$y = (${u}\sin ${a}°)(${sf(tW,4)}) - 4.9(${sf(tW,4)})^2 = ${sf(y,3)}$ m`],['Compare',`${sf(y,3)} m ${clears?'>':'<'} ${H} m, so it ${clears?'clears':'hits'} the wall.`]]};
 }},
 {id:'vector-launch',name:'Initial velocity in vector form',marks:5,booklet:SUVAT,gen(r){
  const a=r.int(3,15),b=r.pick([4.9,7,9.8,14,19.6]),tUp=b/g,H=b*b/(2*g),R=a*2*tUp;
  return {q:T`A particle is projected from a point $O$ on level ground with velocity $(${vec(a,b)})$ m s⁻¹, where $\mathbf{i}$ and $\mathbf{j}$ are horizontal and vertically upwards. Find (a) the greatest height and (b) the horizontal distance from $O$ to where it lands.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(H,'m')},{label:'(b)',a:gAns(R,'m')}],hint:'The i-component is the constant horizontal velocity; the j-component is the initial vertical velocity.',
   steps:[['Greatest height',T`$0 = ${b}^2 - 2(9.8)s \Rightarrow s = ${sf(H,3)}$ m`],['Time of flight',T`$0 = ${b}t - 4.9t^2 \Rightarrow t = ${sf(2*tUp,3)}$ s`],['Range',T`$${a} \times ${sf(2*tUp,4)} = ${sf(R,3)}$ m`]]};
 }}
]});

/* ======================= 7. Applications of forces ======================= */
mathsChapter({id:'m2-applications',unit:'mech',year:2,num:7,title:'Applications of forces',blurb:'Static particles, connected particles on slopes, ladders and hinged rods',spec:'8.5, 9.1',
learn:[
 {t:'note',h:'Particles in equilibrium',b:T`<p>For a particle in equilibrium, resolve in two perpendicular directions and set each resultant to zero. Choose directions that avoid as many unknowns as possible (e.g. perpendicular to an unknown force).</p>`},
 {t:'note',h:'Connected particles on a slope',b:T`<p>For a particle on a slope connected over a pulley to a hanging particle: resolve perpendicular to the slope for $R$, then write an equation of motion along the slope for one particle and vertically for the other. Friction opposes the direction of motion.</p>`},
 {t:'note',h:'Ladders and hinged rods',b:T`<p>A ladder resting against a <b>smooth</b> wall has a horizontal reaction from the wall and no friction there. At rough ground there is a normal reaction and friction.</p><ul><li>Resolve horizontally and vertically.</li><li>Take moments about the foot of the ladder, which removes two unknowns.</li><li>In limiting equilibrium, $F = \mu R$ at the ground.</li></ul><p>For a rod hinged to a wall, the hinge can exert a force in any direction: give it horizontal and vertical components, and take moments about the hinge.</p>`},
 {t:'explore',title:'Ladder against a smooth wall',params:[{id:'th',label:'angle with ground (°)',min:30,max:85,step:1,value:60},{id:'x',label:'person’s position up the ladder (fraction)',min:0,max:1,step:0.05,value:0.5},{id:'M',label:'person’s mass (kg)',min:0,max:100,step:5,value:0}],view:[0,10,0,10],
  plot:p=>{const a=p.th*D,L=8;return {view:[0,10,0,10],grid:false,axes:false,segs:[[1,1,9.5,1],[9.5,1,9.5,9.8],[9.5-L*Math.cos(a),1,9.5,1+L*Math.sin(a),'blue']],pts:p.M>0?[[9.5-L*Math.cos(a)*(1-p.x),1+L*Math.sin(a)*p.x]]:[],text:[[9.5-L*Math.cos(a)+1,1.4,'θ']]};},
  readout:p=>{const a=p.th*D,m=20,S=(m*0.5+p.M*p.x)*g/Math.tan(a),R=(m+p.M)*g,mu=S/R;return T`20 kg ladder.<br>friction needed $= ${num(S,1)}$ N, $R = ${num(R,1)}$ N<br>least $\mu$ to stop slipping $= ${num(mu,3)}$`;},
  note:'A steeper ladder needs less friction. A person climbing higher increases the friction needed.'},
 {t:'trap',b:'At a smooth wall the reaction is perpendicular to the wall. At a hinge, don’t assume the force is along the rod: use two components.'}
],
types:[
 {id:'two-strings',name:'Particle held by two strings',marks:5,gen(r){
  const m=r.int(2,15),al=r.int(20,70),be=r.int(20,70),s=Math.sin((al+be)*D),T1=m*g*Math.cos(be*D)/s,T2=m*g*Math.cos(al*D)/s;
  return {q:`A particle of mass ${m} kg hangs in equilibrium from two light strings. One string makes an angle of ${al}° with the horizontal and the other makes an angle of ${be}° with the horizontal, on the other side. Find the tension in each string.`+G_NOTE,
   parts:[{label:`string at ${al}°`,a:gAns(T1,'N')},{label:`string at ${be}°`,a:gAns(T2,'N')}],fig:stringsFig(al,be,m),hint:'Resolve horizontally (the horizontal components balance) and vertically (they support the weight), then solve simultaneously.',
   steps:[['Horizontal',T`$T_1\cos ${al}° = T_2\cos ${be}°$`],['Vertical',T`$T_1\sin ${al}° + T_2\sin ${be}° = ${m}g$`],['Solve',T`$T_1 = ${sf(T1,3)}$ N, $T_2 = ${sf(T2,3)}$ N`]]};
 }},
 {id:'horizontal-force',name:'Held on a smooth slope by a horizontal force',marks:4,gen(r){
  const m=r.int(2,15),ang=r.int(10,50),P=m*g*Math.tan(ang*D),R=m*g/Math.cos(ang*D);
  return {q:`A particle of mass ${m} kg is held at rest on a smooth plane inclined at ${ang}° to the horizontal by a horizontal force $P$ N. Find (a) $P$ and (b) the normal reaction.`+G_NOTE,fig:inclineFig(ang,ang+'°'),
   parts:[{label:'(a)',a:gAns(P,'N')},{label:'(b)',a:gAns(R,'N')}],hint:'Resolve parallel to the plane to avoid R, then perpendicular to the plane.',
   steps:[['Parallel to the plane',T`$P\cos ${ang}° = ${m}g\sin ${ang}° \Rightarrow P = ${sf(P,3)}$ N`],['Perpendicular',T`$R = ${m}g\cos ${ang}° + P\sin ${ang}° = ${sf(R,3)}$ N`]]};
 }},
 {id:'pulley-slope',name:'Connected particles on a rough slope',marks:6,gen(r){
  const E=r.pick(EXACT_ANGLES.slice(0,3)),mA=r.int(2,8),mB=r.int(2,10),mu=r.pick([0.1,0.2,0.25,0.3]);
  const a=(mB*g-mA*g*E.s-mu*mA*g*E.c)/(mA+mB),Tn=mB*(g-a);
  if(a<=0.2)return this.gen(r);
  return {q:T`Particle $A$, of mass ${mA} kg, is on a rough plane inclined at $\alpha$ to the horizontal, where $\tan\alpha = ${E.t}$. It is attached to a light inextensible string passing over a smooth pulley at the top of the plane to particle $B$, of mass ${mB} kg, which hangs freely. The coefficient of friction between $A$ and the plane is ${mu}. The system is released from rest and $B$ moves down. Find (a) the acceleration and (b) the tension in the string.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(a,'m s⁻²')},{label:'(b)',a:gAns(Tn,'N')}],hint:'A moves up the slope, so friction on A acts down the slope. Write an equation for each particle and add them.',
   steps:[['A: perpendicular',T`$R = ${mA}g\cos\alpha = ${sf(mA*g*E.c,4)}$ N, so $F = ${mu}R = ${sf(mu*mA*g*E.c,4)}$ N`],['A: along the slope',T`$T - ${mA}g\sin\alpha - F = ${mA}a$`],['B: vertical',T`$${mB}g - T = ${mB}a$`],['Add',T`$a = ${sf(a,3)}$ m s⁻², then $T = ${mB}(g - a) = ${sf(Tn,3)}$ N`]]};
 }},
 {id:'ladder',name:'Ladder in limiting equilibrium',marks:6,gen(r){
  const E=r.pick(EXACT_ANGLES),m=r.int(10,30),withPerson=r.chance(.5),M=withPerson?r.int(50,90):0,L=r.int(4,8),x=withPerson?r.int(1,L-1):0;
  const S=(m*L/2+M*x)*g*E.c/(L*E.s),R=(m+M)*g,mu=S/R;
  return {q:T`A uniform ladder, of mass ${m} kg and length ${L} m, rests with its foot on rough horizontal ground and its top against a smooth vertical wall. The ladder makes an angle $\alpha$ with the ground, where $\tan\alpha = ${E.t}$.`+(withPerson?` A person of mass ${M} kg stands on the ladder ${x} m from its foot.`:'')+` The ladder is on the point of slipping. Find the coefficient of friction between the ladder and the ground.`,
   fig:ladderFig(E),a:ans(mu),hint:'Resolve vertically for R at the ground, take moments about the foot to find the wall’s reaction, then resolve horizontally for the friction.',
   steps:[['Vertical',T`$R = ${m+M}g$`],['Moments about the foot',T`$S \times ${L}\sin\alpha = ${m}g \times ${num(L/2,2)}\cos\alpha${withPerson?T` + ${M}g \times ${x}\cos\alpha`:''}$`],['Horizontal',T`$F = S = ${sf(S,4)}$ N`],['Limiting',T`$\mu = \dfrac{F}{R} = ${sf(mu,3)}$`]]};
 }},
 {id:'hinged-rod',name:'Rod hinged to a wall',marks:6,gen(r){
  const L=r.int(2,6),m=r.int(2,12),M=r.int(0,8),ang=r.int(25,60),Tn=(m/2+M)*g/Math.sin(ang*D),H=Tn*Math.cos(ang*D);
  return {q:`A uniform rod $AB$, of length ${L} m and mass ${m} kg, is hinged at $A$ to a vertical wall. It is held horizontal by a light string attached at $B$ and to a point on the wall above $A$; the string makes an angle of ${ang}° with the rod.`+(M?` A particle of mass ${M} kg hangs from $B$.`:'')+` Find (a) the tension in the string and (b) the horizontal component of the force at the hinge.`+G_NOTE,
   fig:hingeFig(ang,M>0),parts:[{label:'(a)',a:gAns(Tn,'N')},{label:'(b)',a:gAns(H,'N')}],hint:'Take moments about the hinge to find the tension without knowing the hinge force. Then resolve horizontally.',
   steps:[['Moments about A',T`$T\sin ${ang}° \times ${L} = ${m}g \times ${num(L/2,2)}${M?T` + ${M}g \times ${L}`:''}$`],['Tension',T`$T = ${sf(Tn,3)}$ N`],['Horizontal',T`$H = T\cos ${ang}° = ${sf(H,3)}$ N`]]};
 }}
]});

/* ======================= 8. Further kinematics ======================= */
const pval=(cs,x)=>cs.reduce((s,c)=>s*x+c,0);
const pdiff=cs=>{const n=cs.length-1;return cs.slice(0,-1).map((c,i)=>c*(n-i));};
const tp=cs=>poly(cs,'t');
// Vector from component expressions: brackets only round components with more than one term.
function vecT(a,b){
 const part=(c,u,first)=>{if(c==='0')return '';if(/\s[+-]\s/.test(c))return (first?'':' + ')+'('+c+')'+u;const neg=c.startsWith('-');let body=neg?c.slice(1):c;if(body==='1')body='';return (first?(neg?'-':''):(neg?' - ':' + '))+body+u;};
 const first=part(a,'\\mathbf{i}',true);return (first+part(b,'\\mathbf{j}',first===''))||'\\mathbf{0}';
}
mathsChapter({id:'m2-kinematics',unit:'mech',year:2,num:8,title:'Further kinematics',blurb:'Constant acceleration and calculus with vectors in two dimensions',spec:'7.3, 7.4',
learn:[
 {t:'note',h:'Constant acceleration with vectors',b:T`<p>The suvat formulae work with vectors too, when the acceleration is constant. The two you need (not in the booklet) are:</p>`},
 {t:'formula',name:'Vector suvat',tex:T`\mathbf{v} = \mathbf{u} + \mathbf{a}t, \qquad \mathbf{r} = \mathbf{r}_0 + \mathbf{u}t + \tfrac{1}{2}\mathbf{a}t^2`,mem:true},
 {t:'note',h:'Directions and speeds',b:T`<p>A particle is moving <b>parallel to $\mathbf{i}$</b> (e.g. due east) when the $\mathbf{j}$-component of its velocity is zero, and parallel to $\mathbf{j}$ when the $\mathbf{i}$-component is zero. Its speed is the magnitude of its velocity.</p>`},
 {t:'note',h:'Variable acceleration with vectors',b:T`<p>Differentiate or integrate each component separately:</p><p style="text-align:center">$\mathbf{r} \xrightarrow{\frac{\mathrm{d}}{\mathrm{d}t}} \mathbf{v} \xrightarrow{\frac{\mathrm{d}}{\mathrm{d}t}} \mathbf{a}$, and integrate to go back, adding a constant vector found from the given information.</p>`},
 {t:'explore',title:'Path of a particle',params:[{id:'ux',label:'u: i-component',min:-5,max:5,step:1,value:4},{id:'uy',label:'u: j-component',min:-5,max:5,step:1,value:3},{id:'ax',label:'a: i-component',min:-2,max:2,step:0.5,value:-0.5},{id:'ay',label:'a: j-component',min:-2,max:2,step:0.5,value:-1},{id:'t',label:'time t',min:0,max:8,step:0.25,value:3}],view:[-20,20,-20,20],
  plot:p=>({view:[-20,20,-20,20],stepX:5,stepY:5,xLabel:'i',yLabel:'j',param:[{x:t=>p.ux*t+0.5*p.ax*t*t,y:t=>p.uy*t+0.5*p.ay*t*t,t:[0,8]}],pts:[[p.ux*p.t+0.5*p.ax*p.t*p.t,p.uy*p.t+0.5*p.ay*p.t*p.t]]}),
  readout:p=>{const vx=p.ux+p.ax*p.t,vy=p.uy+p.ay*p.t;return T`$\mathbf{v} = ${vec(+vx.toFixed(2),+vy.toFixed(2))}$, speed $${num(Math.hypot(vx,vy),3)}$ m s⁻¹<br>$\mathbf{r} = ${vec(+(p.ux*p.t+0.5*p.ax*p.t*p.t).toFixed(2),+(p.uy*p.t+0.5*p.ay*p.t*p.t).toFixed(2))}$`;},
  note:'With a constant acceleration in a different direction from u, the path curves, just like a projectile.'},
 {t:'trap',b:'Speed is a scalar: find the magnitude of the velocity vector. Don’t just add the components.'}
],
types:[
 {id:'vector-v',name:'Velocity with constant acceleration',marks:4,gen(r){
  const u=[r.int(-6,6),r.int(-6,6)],a=[r.int(-3,3),r.int(-3,3)],t=r.int(2,6),v=[u[0]+a[0]*t,u[1]+a[1]*t];
  if((a[0]===0&&a[1]===0)||(u[0]===0&&u[1]===0))return this.gen(r);
  return {q:T`A particle has initial velocity $(${vec(...u)})$ m s⁻¹ and constant acceleration $(${vec(...a)})$ m s⁻². Find (a) its velocity after ${t} s and (b) its speed at that time.`,
   parts:[{label:'(a) $\\mathbf{i}$-component',a:{type:'num',value:v[0]}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:v[1]}},{label:'(b)',a:ans(Math.hypot(...v),'m s⁻¹')}],
   hint:'Use the vector form of the constant-acceleration formula for velocity, one component at a time.',
   steps:[['Velocity',T`$\mathbf{v} = (${vec(...u)}) + ${t}(${vec(...a)}) = ${vec(...v)}$`],['Speed',T`$\sqrt{${sq(v[0])} + ${sq(v[1])}} = ${sf(Math.hypot(...v),3)}$ m s⁻¹`]]};
 }},
 {id:'vector-r',name:'Position with constant acceleration',marks:4,gen(r){
  const r0=[r.int(-5,5),r.int(-5,5)],u=[r.int(-4,4),r.int(-4,4)],a=[r.int(-2,2)*2,r.int(-2,2)*2],t=r.int(2,5),pos=[r0[0]+u[0]*t+a[0]*t*t/2,r0[1]+u[1]*t+a[1]*t*t/2];
  if((a[0]===0&&a[1]===0)||(u[0]===0&&u[1]===0)||(r0[0]===0&&r0[1]===0))return this.gen(r);
  return {q:T`A particle starts at the point with position vector $(${vec(...r0)})$ m, with velocity $(${vec(...u)})$ m s⁻¹ and constant acceleration $(${vec(...a)})$ m s⁻². Find its position vector after ${t} s.`,
   parts:[{label:'$\\mathbf{i}$-component',a:{type:'num',value:pos[0]}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:pos[1]}}],hint:'Use the vector constant-acceleration formula for displacement, then add the starting position.',
   steps:[['Displacement',T`$${t}(${vec(...u)}) + \tfrac{1}{2}(${t})^2(${vec(...a)}) = ${vec(u[0]*t+a[0]*t*t/2,u[1]*t+a[1]*t*t/2)}$`],['Position',T`$${vec(...pos)}$`]]};
 }},
 {id:'vector-direction',name:'When is it moving parallel to i or j?',marks:3,gen(r){
  const t=r.int(1,8),a=[r.nz(-3,3),r.nz(-3,3)],par=r.chance(.5)?'i':'j',other=par==='i'?1:0,u=[0,0];
  u[other]=-a[other]*t;u[1-other]=r.int(-6,6);
  return {q:T`A particle has initial velocity $(${vec(...u)})$ m s⁻¹ and constant acceleration $(${vec(...a)})$ m s⁻². Find the time at which it is moving parallel to $\mathbf{${par}}$.`,a:ans(t,'s'),
   hint:`Moving parallel to ${par} means the ${par==='i'?'j':'i'}-component of the velocity is zero.`,
   steps:[['Velocity',T`$\mathbf{v} = ${vecT(terms([[u[0],''],[a[0],'t']]),terms([[u[1],''],[a[1],'t']]))}$`],['Set the component to zero',T`$${terms([[u[other],''],[a[other],'t']])} = 0 \Rightarrow t = ${t}$ s`]]};
 }},
 {id:'calc-differentiate',name:'Differentiating a position vector',marks:5,gen(r){
  const xi=[r.nz(-3,3),r.int(-5,5),0],yj=[r.nz(-2,2),0,r.int(-6,6),r.int(-5,5)],T1=r.int(1,4),vx=pdiff(xi),vy=pdiff(yj),ax=pdiff(vx),ay=pdiff(vy);
  const V=[pval(vx,T1),pval(vy,T1)],A=[pval(ax,T1),pval(ay,T1)];
  return {q:T`The position vector of a particle at time $t$ seconds is $\mathbf{r} = ${vecT(tp(xi),tp(yj))}$ m. Find (a) its velocity and (b) the magnitude of its acceleration when $t = ${T1}$.`,
   parts:[{label:'(a) $\\mathbf{i}$-component',a:{type:'num',value:V[0]}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:V[1]}},{label:'(b)',a:ans(Math.hypot(...A),'m s⁻²')}],
   hint:'Differentiate each component of r to get v, and again to get a.',
   steps:[['Velocity',T`$\mathbf{v} = ${vecT(tp(vx),tp(vy))}$, so at $t = ${T1}$: $${vec(...V)}$`],['Acceleration',T`$\mathbf{a} = ${vecT(tp(ax),tp(ay))}$, so at $t = ${T1}$: $${vec(...A)}$`],['Magnitude',T`$\sqrt{${sq(A[0])} + ${sq(A[1])}} = ${sf(Math.hypot(...A),3)}$ m s⁻²`]]};
 }},
 {id:'calc-integrate',name:'Integrating an acceleration vector',marks:5,gen(r){
  const p=r.nz(-3,3)*2,q=r.nz(-4,4),u=[r.int(-5,5),r.int(-5,5)],T1=r.int(1,4),V=[u[0]+p/2*T1*T1,u[1]+q*T1];
  return {q:T`A particle moves with acceleration $\mathbf{a} = ${vecT(p+'t',String(q))}$ m s⁻² at time $t$ seconds. When $t = 0$, its velocity is $(${vec(...u)})$ m s⁻¹. Find its velocity when $t = ${T1}$.`,
   parts:[{label:'$\\mathbf{i}$-component',a:{type:'num',value:V[0]}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:V[1]}}],hint:'Integrate each component, then add the initial velocity as the constant of integration.',
   steps:[['Integrate',T`$\mathbf{v} = ${vecT(terms([[p/2,'t^2']]),terms([[q,'t']]))} + \mathbf{c}$`],['Constant',T`$\mathbf{c} = ${vec(...u)}$`],['Substitute',T`$t = ${T1}$: $\mathbf{v} = ${vec(...V)}$`]]};
 }}
]});
})();
