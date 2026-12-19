/* Mechanics Year 1 (textbook chapters 8–11): modelling, constant acceleration, forces and motion, variable acceleration. */
(function(){
'use strict';
const {F,num,sf,fixed,terms,poly}=MX;
const T=String.raw;
const g=9.8,D=Math.PI/180;
const SUVAT=['suvat1','suvat2','suvat3','suvat4','suvat5'];
const G_NOTE=T` (Take $g = 9.8$ m s⁻².)`;
const d4=v=>+v.toFixed(6);
// Vector a i + b j in LaTeX.
function vec(a,b){const part=(c,u,first)=>{if(c===0)return '';const s=c<0?(first?'-':' - '):(first?'':' + '),m=Math.abs(c);return s+(m===1?'':num(m,3))+u;};const t=part(a,'\\mathbf{i}',true)+part(b,'\\mathbf{j}',a===0);return t||'\\mathbf{0}';}
// Answer for a quantity worked out with g = 9.8: accept 2 or 3 significant figures.
const gAns=(v,unit)=>({type:'num',value:v,sf:2,show:sf(v,3),unit});
const ans=(v,unit,extra={})=>({type:'num',value:v,show:Math.abs(v*1000-Math.round(v*1000))<1e-6?num(v,3):sf(v,3),unit,...extra});
const bk=v=>v<0?'('+v+')':String(v);
window.MXM={vec,gAns,ans,SUVAT,G_NOTE};

/* ======================= 8. Modelling in mechanics ======================= */
const TERMS=[
 ['Particle','The object’s size is negligible, so its mass is treated as acting at a single point.'],
 ['Light','The object’s mass is small compared with the other masses, so it is ignored.'],
 ['Inextensible','The string does not stretch, so connected objects have the same acceleration.'],
 ['Smooth','There is no friction between the surfaces.'],
 ['Rough','There is friction between the surfaces.'],
 ['Rigid','The object does not bend.'],
 ['Uniform','The mass is evenly spread, so the centre of mass is at the geometric centre.'],
 ['Rod','A long, thin, rigid object whose thickness is ignored.'],
 ['Bead','A particle with a hole through it, threaded on a wire or string.'],
 ['Lamina','A two-dimensional object whose thickness is negligible.']
];
const EFFECTS=[
 {q:'A football is modelled as a particle. Which of these effects does the model ignore?',a:'The rotation of the ball and its size.',d:['The weight of the ball.','The ball’s acceleration.','The initial speed of the ball.']},
 {q:'A string is modelled as inextensible. What does this allow you to assume?',a:'The particles connected by the string move with the same acceleration.',d:['The tension in the string is zero.','The string has no mass.','There is no friction on the string.']},
 {q:'A pulley is modelled as smooth. What does this allow you to assume?',a:'The tension is the same on both sides of the pulley.',d:['The pulley has no weight.','The string does not stretch.','The particles do not move.']},
 {q:'Air resistance is ignored for a falling stone. What effect does this have on the model?',a:'The stone falls with constant acceleration g.',d:['The stone falls at a constant speed.','The stone has no weight.','The stone’s acceleration increases as it falls.']},
 {q:'Why might a model that ignores air resistance give a time of flight that is too short for a falling feather?',a:'Air resistance has a large effect on a light object with a big surface area, so it falls more slowly than predicted.',d:['Feathers have no weight.','Gravity is weaker for light objects.','The feather is not a particle, so suvat cannot be used.']}
];
const QUANTITIES=[['speed','Scalar'],['velocity','Vector'],['distance','Scalar'],['displacement','Vector'],['mass','Scalar'],['weight','Vector'],['acceleration','Vector'],['time','Scalar'],['force','Vector'],['kinetic energy','Scalar']];
mathsChapter({id:'m1-modelling',unit:'mech',year:1,num:8,title:'Modelling in mechanics',blurb:'Modelling assumptions, SI units, vectors and weight',spec:'6.1, 7.1',
learn:[
 {t:'note',h:'Modelling assumptions',b:T`<p>A mathematical model simplifies a real situation. Learn what each word means and what it lets you ignore:</p><ul>`+TERMS.map(([w,m])=>`<li><b>${w}:</b> ${m}</li>`).join('')+T`</ul><p>Questions often ask how an assumption affects the model, or how to refine it (e.g. include air resistance).</p>`},
 {t:'note',h:'Units',b:T`<p>The SI base units are the kilogram (kg), metre (m) and second (s). Derived units include m s⁻¹ (velocity), m s⁻² (acceleration) and the newton, N (force: $1\text{ N} = 1\text{ kg m s}^{-2}$).</p><p>To convert km h⁻¹ to m s⁻¹, multiply by 1000 and divide by 3600.</p>`},
 {t:'note',h:'Vectors and scalars',b:T`<p>A <b>vector</b> has magnitude and direction (velocity, displacement, acceleration, force, weight). A <b>scalar</b> has magnitude only (speed, distance, mass, time).</p><p>A velocity $a\mathbf{i} + b\mathbf{j}$ has speed $\sqrt{a^2 + b^2}$, and its direction can be given as the angle it makes with $\mathbf{i}$: $\tan\theta = \frac{b}{a}$.</p>`},
 {t:'explore',title:'Velocity as a vector',params:[{id:'a',label:'i-component (m s⁻¹)',min:-8,max:8,step:1,value:5},{id:'b',label:'j-component (m s⁻¹)',min:-8,max:8,step:1,value:3}],view:[-9,9,-9,9],
  plot:p=>({view:[-9,9,-9,9],stepX:2,stepY:2,xLabel:'i',yLabel:'j',segs:[[0,0,p.a,p.b,'blue'],[0,0,p.a,0,'dash'],[p.a,0,p.a,p.b,'dash']],pts:[[p.a,p.b]]}),
  readout:p=>{const s=Math.hypot(p.a,p.b),ang=Math.atan2(p.b,p.a)/D;return T`speed $= \sqrt{${p.a}^2 + ${p.b}^2} = ${num(s,3)}$ m s⁻¹<br>angle with $\mathbf{i}$: $${num(ang,1)}°$`;},
  note:'The speed is the length of the arrow; the components are the dashed sides of the right-angled triangle.'},
 {t:'note',h:'Weight and gravity',b:T`<p>Near the Earth’s surface, objects in free fall accelerate at $g = 9.8$ m s⁻². The weight of a mass $m$ kg is $mg$ newtons, acting vertically downwards.</p><p>Because $g$ is given to 2 significant figures, give final answers that use it to 2 or 3 significant figures.</p>`},
 {t:'formula',name:'Weight',tex:T`W = mg`,mem:true},
 {t:'exam',b:'When asked to criticise a model, give a specific reason linked to the context (e.g. “the ball is not a particle, so it may spin”), not a vague one.'}
],
types:[
 {id:'assumption',name:'Modelling words',marks:1,quick:true,gen(r){
  const [w,m]=r.pick(TERMS),others=r.shuffle(TERMS.filter(t=>t[0]!==w)).slice(0,3).map(t=>t[1]);
  return {q:`In a mechanics model, what does it mean to describe an object as <b>${['Particle','Rod','Bead','Lamina'].includes(w)?'a ':''}${w.toLowerCase()}</b>?`,a:{type:'mc',options:[m,...others],correct:0},hint:'Each modelling word lets you ignore one particular effect.',steps:[['Meaning',m]]};
 }},
 {id:'effects',name:'Effects of modelling assumptions',marks:1,quick:true,gen(r){
  const Q=r.pick(EFFECTS);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Think about what the assumption lets you leave out of the calculation.',steps:[['Answer',Q.a]]};
 }},
 {id:'units',name:'Converting units',marks:2,gen(r){
  const kmh=r.pick([18,36,45,54,72,90,108,126]),g1=r.int(2,95)*10,mins=r.int(2,15);
  return {q:`Convert (a) ${kmh} km h⁻¹ into m s⁻¹, (b) ${g1} g into kg and (c) ${mins} minutes into seconds.`,
   parts:[{label:'(a)',a:ans(kmh/3.6,'m s⁻¹')},{label:'(b)',a:ans(g1/1000,'kg')},{label:'(c)',a:ans(mins*60,'s')}],
   hint:'1 km = 1000 m and 1 hour = 3600 s. 1 kg = 1000 g.',
   steps:[['Speed',T`$${kmh} \times \dfrac{1000}{3600} = ${num(kmh/3.6,3)}$ m s⁻¹`],['Mass',T`$${g1} \div 1000 = ${num(g1/1000,3)}$ kg`],['Time',T`$${mins} \times 60 = ${mins*60}$ s`]]};
 }},
 {id:'speed-direction',name:'Speed and direction of a velocity',marks:3,gen(r){
  const a=r.nz(-9,9),b=r.nz(-9,9),s=Math.hypot(a,b),ang=Math.atan2(b,a)/D,acute=Math.atan(Math.abs(b/a))/D;
  return {q:T`A particle moves with velocity $(${vec(a,b)})$ m s⁻¹. Find (a) its speed and (b) the acute angle its direction makes with the vector $\mathbf{i}$, to 1 decimal place.`,
   parts:[{label:'(a)',a:ans(s,'m s⁻¹')},{label:'(b)',a:{type:'num',value:acute,dp:1,show:num(acute,1)+'°'}}],
   hint:'Speed is the magnitude of the velocity. Draw the right-angled triangle formed by the components.',
   steps:[['Speed',T`$\sqrt{${bk(a)}^2 + ${bk(b)}^2} = \sqrt{${a*a+b*b}} = ${num(s,3)}$ m s⁻¹`],['Angle',T`$\tan\theta = \dfrac{${Math.abs(b)}}{${Math.abs(a)}} \Rightarrow \theta = ${num(acute,1)}°$`]]};
 }},
 {id:'position',name:'Position after moving with constant velocity',marks:2,gen(r){
  const x0=r.int(-5,5),y0=r.int(-5,5),a=r.nz(-4,4),b=r.nz(-4,4),t=r.int(2,8);
  return {q:T`A boat starts at the point with position vector $(${vec(x0,y0)})$ m and moves with constant velocity $(${vec(a,b)})$ m s⁻¹. Find its position vector after ${t} seconds.`,
   parts:[{label:'$\\mathbf{i}$-component',a:{type:'num',value:x0+a*t}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:y0+b*t}}],
   hint:'New position = starting position plus the displacement, which is the velocity multiplied by the time.',
   steps:[['Displacement',T`$${t}(${vec(a,b)}) = ${vec(a*t,b*t)}$`],['Position',T`$(${vec(x0,y0)}) + (${vec(a*t,b*t)}) = ${vec(x0+a*t,y0+b*t)}$`]]};
 }},
 {id:'vector-scalar',name:'Vectors and scalars',marks:1,quick:true,gen(r){
  const [qn,type]=r.pick(QUANTITIES);
  return {q:`Is ${qn} a vector or a scalar quantity?`,a:{type:'mc',options:['Scalar','Vector'],correct:type==='Scalar'?0:1,fixed:true},hint:'Does it have a direction as well as a size?',steps:[['Answer',`${qn[0].toUpperCase()+qn.slice(1)} is a ${type.toLowerCase()}.`]]};
 }},
 {id:'weight',name:'Weight and mass',marks:1,quick:true,gen(r){
  if(r.chance(.5)){const m=r.int(2,90)/2;return {q:`Find the weight of a mass of ${m} kg.`+G_NOTE,a:gAns(m*g,'N'),hint:'Weight is mass multiplied by g.',steps:[['Weight',T`$${m} \times 9.8 = ${num(m*g,3)}$ N`]]};}
  const W=r.int(5,200)*4.9;return {q:`An object has weight ${num(W,2)} N. Find its mass.`+G_NOTE,a:gAns(W/g,'kg'),hint:'Divide the weight by g.',steps:[['Mass',T`$${num(W,2)} \div 9.8 = ${num(W/g,3)}$ kg`]]};
 }}
]});

/* ======================= 9. Constant acceleration ======================= */
function vtFigure(pts,labelsX,labelsY){
 const tMax=pts[pts.length-1][0],vMax=Math.max(...pts.map(p=>p[1]));
 return MX.plotSVG({w:360,h:220,view:[0,tMax*1.08,-vMax*0.14,vMax*1.25],ticks:false,stepX:tMax/20,stepY:vMax/5,xLabel:'t (s)',yLabel:'v (m s⁻¹)',
  segs:pts.slice(1).map((p,i)=>[pts[i][0],pts[i][1],p[0],p[1],'blue']).concat(labelsY.map(([v])=>[0,v,pts.find(p=>p[1]===v)[0],v,'dash'])),
  text:labelsX.map(([t,l])=>[t,-vMax*0.1,l]).concat(labelsY.map(([v,l])=>[-tMax*0.01,v+vMax*0.03,l,'end'])),label:'Velocity–time graph'});
}
const VAR_NAME={s:'displacement',u:'initial velocity',v:'final velocity',a:'acceleration',t:'time'};
const VAR_UNIT={s:'m',u:'m s⁻¹',v:'m s⁻¹',a:'m s⁻²',t:'s'};
mathsChapter({id:'m1-kinematics',unit:'mech',year:1,num:9,title:'Constant acceleration',blurb:'Motion graphs, the suvat formulae and vertical motion under gravity',spec:'7.2, 7.3',
learn:[
 {t:'note',h:'Motion graphs',b:T`<ul><li>On a <b>displacement–time</b> graph, the gradient is the velocity.</li><li>On a <b>velocity–time</b> graph, the gradient is the acceleration and the <b>area</b> under the graph is the displacement.</li></ul><p>Velocity–time graphs for constant acceleration are made of straight lines, so the area splits into rectangles, triangles and trapezia.</p>`},
 {t:'explore',title:'Velocity–time graph',params:[{id:'u',label:'initial velocity u',min:0,max:20,step:1,value:4},{id:'a',label:'acceleration a',min:-3,max:3,step:0.5,value:1.5},{id:'t',label:'time t',min:1,max:12,step:1,value:6}],view:[0,13,0,40],
  plot:p=>{const v=p.u+p.a*p.t,top=Math.max(p.u,v,5)*1.25,bot=Math.min(0,v)*1.25;return {view:[0,13,bot,top],stepX:1,stepY:top>30?10:5,xLabel:'t',yLabel:'v',fns:[{f:x=>p.u+p.a*x,from:0,to:p.t}],shade:[{from:0,to:p.t,f:x=>p.u+p.a*x}]};},
  readout:p=>{const v=p.u+p.a*p.t,s=p.u*p.t+0.5*p.a*p.t*p.t;return T`$v = u + at = ${num(v,3)}$ m s⁻¹<br>$s = ut + \tfrac{1}{2}at^2 = ${num(s,3)}$ m (the shaded area)`;},
  note:'The shaded area is the displacement. With negative acceleration the line slopes down; area below the axis counts as negative displacement.'},
 {t:'note',h:'The suvat formulae',b:T`<p>For motion in a straight line with <b>constant</b> acceleration: $s$ displacement, $u$ initial velocity, $v$ final velocity, $a$ acceleration, $t$ time. Each formula leaves out one variable: list the three you know and the one you want, then pick the formula without the fifth.</p>`},
 {t:'formula',name:'suvat (1)',book:'suvat1'},{t:'formula',name:'suvat (2)',book:'suvat2'},{t:'formula',name:'suvat (3)',book:'suvat3'},{t:'formula',name:'suvat (4)',book:'suvat4'},{t:'formula',name:'suvat (5)',book:'suvat5'},
 {t:'note',h:'Vertical motion under gravity',b:T`<p>An object moving freely under gravity has acceleration $g = 9.8$ m s⁻² <b>downwards</b>. Choose a positive direction (usually up) and stick to it: then $a = -9.8$.</p><ul><li>At the highest point, $v = 0$.</li><li>When it returns to its starting height, $s = 0$.</li></ul>`},
 {t:'trap',b:'Watch the signs. If up is positive, a ball thrown downwards has negative u, and a point below the start has negative s.'},
 {t:'exam',b:'Write down s, u, v, a and t with the values you know before choosing a formula. It earns method marks and stops sign errors.'}
],
types:[
 {id:'vt-graph',name:'Velocity–time graphs',marks:4,gen(r){
  const V=r.int(4,16)*2,t1=r.int(2,8),t2=r.int(3,15),t3=r.int(2,8),T1=t1+t2,TT=T1+t3,dist=0.5*V*t1+V*t2+0.5*V*t3;
  return {q:`A car starts from rest and accelerates uniformly to ${V} m s⁻¹ in ${t1} s. It travels at this speed for ${t2} s, then decelerates uniformly to rest in ${t3} s. Find (a) the acceleration, (b) the deceleration and (c) the total distance travelled.`,fig:vtFigure([[0,0],[t1,V],[T1,V],[TT,0]],[[t1,String(t1)],[T1,String(T1)],[TT,String(TT)]],[[V,String(V)]]),
   parts:[{label:'(a)',a:ans(V/t1,'m s⁻²')},{label:'(b)',a:ans(V/t3,'m s⁻²')},{label:'(c)',a:ans(dist,'m')}],
   hint:'The gradient of each line is the acceleration. The total distance is the area under the whole graph.',
   steps:[['Acceleration',T`$\dfrac{${V}}{${t1}} = ${num(V/t1,3)}$ m s⁻²`],['Deceleration',T`$\dfrac{${V}}{${t3}} = ${num(V/t3,3)}$ m s⁻²`],['Area',T`$\tfrac{1}{2}(${t1})(${V}) + ${t2}(${V}) + \tfrac{1}{2}(${t3})(${V}) = ${num(dist,3)}$ m`]]};
 }},
 {id:'vt-unknown',name:'Finding an unknown time from the area',marks:3,gen(r){
  const V=r.int(5,15)*2,t1=r.int(2,6),t3=r.int(2,6),Tc=r.int(4,20),dist=0.5*V*t1+V*Tc+0.5*V*t3;
  return {q:`A train accelerates uniformly from rest to ${V} m s⁻¹ in ${t1} s, travels at constant speed for $T$ seconds, then decelerates uniformly to rest in ${t3} s. The total distance travelled is ${num(dist,2)} m. Find $T$.`,
   a:ans(Tc,'s'),hint:'Sketch the velocity–time graph and write its area in terms of T.',
   steps:[['Area',T`$\tfrac{1}{2}(${t1})(${V}) + ${V}T + \tfrac{1}{2}(${t3})(${V}) = ${num(dist,2)}$`],['Solve',T`$${num(0.5*V*(t1+t3),2)} + ${V}T = ${num(dist,2)} \Rightarrow T = ${Tc}$`]]};
 }},
 {id:'suvat',name:'Using the suvat formulae',marks:3,booklet:SUVAT,gen(r){
  const u=r.pick([0,2,3,4,5,6,8,10,12,15,20]),a=r.pick([-4,-3,-2,-1.5,-1,-0.5,0.5,1,1.5,2,2.5,3,4]),t=r.int(2,12),v=u+a*t,s=u*t+0.5*a*t*t;
  if(v<0)return this.gen(r);
  const vals={s,u,v,a,t};
  const sets=[[['u','a','t'],'s'],[['u','a','t'],'v'],[['u','v','t'],'a'],[['u','v','t'],'s'],[['u','v','a'],'s'],[['u','v','a'],'t'],[['u','v','s'],'a'],[['u','v','s'],'t'],[['s','t','v'],'u'],[['s','t','a'],'u'],[['v','a','t'],'s'],[['u','s','t'],'v']];
  const [given,want]=r.pick(sets);
  if(want==='t'&&a===0)return this.gen(r);
  if(['a','t'].includes(want)&&given.includes('s')&&s===0)return this.gen(r);
  if(want==='t'&&u===v)return this.gen(r);
  const missing=['s','u','v','a','t'].find(k=>!given.includes(k)&&k!==want);
  const formula={s:'suvat1',u:'suvat3',v:'suvat2',a:'suvat5',t:'suvat4'}[missing];
  const ftex=window.MATHS_BOOKLET.BOOKLET[formula].tex;
  return {q:`A particle moves in a straight line with constant acceleration. `+given.map(k=>`${VAR_NAME[k][0].toUpperCase()+VAR_NAME[k].slice(1)}: $${k} = ${num(vals[k],3)}$ ${VAR_UNIT[k]}`).join('; ')+`. Find the ${VAR_NAME[want]}, $${want}$.`,
   a:ans(vals[want],VAR_UNIT[want]),hint:`You know ${given.join(', ')} and want ${want}. Choose the booklet formula that does not involve ${missing}.`,
   steps:[['Choose a formula',T`The formula without $${missing}$: $${ftex}$`],['Substitute and solve',T`$${want} = ${num(vals[want],3)}$ ${VAR_UNIT[want]}`]]};
 }},
 {id:'braking',name:'Braking to rest',marks:3,booklet:SUVAT,gen(r){
  const u=r.pick([10,12,14,15,18,20,24,25,30]),a=r.pick([2,2.5,3,4,5,6]),t=u/a,s=u*u/(2*a);
  return {q:`A car travelling at ${u} m s⁻¹ brakes with constant deceleration ${a} m s⁻² until it stops. Find (a) the time it takes to stop and (b) the distance it travels while braking.`,
   parts:[{label:'(a)',a:ans(t,'s')},{label:'(b)',a:ans(s,'m')}],hint:'Use v = 0 for the car stopping, and a negative acceleration.',
   steps:[['Values',T`$u = ${u}$, $v = 0$, $a = -${a}$`],['Time',T`$0 = ${u} - ${a}t \Rightarrow t = ${num(t,3)}$ s`],['Distance',T`$0 = ${u}^2 - 2(${a})s \Rightarrow s = ${num(s,3)}$ m`]]};
 }},
 {id:'two-stage',name:'Two-stage journeys',marks:4,booklet:SUVAT,gen(r){
  const a1=r.pick([0.5,1,1.5,2,2.5]),t1=r.int(4,12),t2=r.int(5,20),V=a1*t1,s1=0.5*a1*t1*t1,s2=V*t2;
  return {q:`A cyclist starts from rest and accelerates at ${a1} m s⁻² for ${t1} s, then travels at constant speed for ${t2} s. Find (a) the cyclist’s top speed and (b) the total distance travelled.`,
   parts:[{label:'(a)',a:ans(V,'m s⁻¹')},{label:'(b)',a:ans(s1+s2,'m')}],hint:'Treat each stage separately: the final velocity of the first stage is the speed for the second.',
   steps:[['Stage 1 speed',T`$v = 0 + ${a1}(${t1}) = ${num(V,3)}$ m s⁻¹`],['Stage 1 distance',T`$s = \tfrac{1}{2}(${a1})(${t1})^2 = ${num(s1,3)}$ m`],['Stage 2',T`$${num(V,3)} \times ${t2} = ${num(s2,3)}$ m, total $${num(s1+s2,3)}$ m`]]};
 }},
 {id:'thrown-up',name:'Thrown vertically upwards',marks:4,booklet:SUVAT,gen(r){
  const u=r.pick([4.9,7,9.8,12.6,14,14.7,19.6,21,24.5]),H=u*u/(2*g),tUp=u/g;
  return {q:`A ball is thrown vertically upwards with speed ${u} m s⁻¹. Find (a) the greatest height reached above the point of projection and (b) the total time until it returns to the point of projection.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(H,'m')},{label:'(b)',a:gAns(2*tUp,'s')}],hint:'At the highest point the velocity is zero. Back at the start, the displacement is zero.',
   steps:[['Values (up positive)',T`$u = ${u}$, $a = -9.8$`],['Greatest height',T`$0 = ${u}^2 - 2(9.8)s \Rightarrow s = ${num(H,3)}$ m`],['Time back',T`$0 = ${u}t - 4.9t^2 \Rightarrow t = \dfrac{${u}}{4.9} = ${num(2*tUp,3)}$ s`]]};
 }},
 {id:'dropped',name:'Dropped from a height',marks:3,booklet:SUVAT,gen(r){
  const h=r.pick([4.9,10,19.6,20,25,30,44.1,40,50,78.4]),t=Math.sqrt(2*h/g),v=Math.sqrt(2*g*h);
  return {q:`A stone is dropped from rest from a height of ${h} m above the ground. Find (a) the time it takes to reach the ground and (b) its speed when it hits the ground.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(t,'s')},{label:'(b)',a:gAns(v,'m s⁻¹')}],hint:'Take down as positive here: u = 0, a = 9.8 and s is the height.',
   steps:[['Values (down positive)',T`$u = 0$, $a = 9.8$, $s = ${h}$`],['Time',T`$${h} = 4.9t^2 \Rightarrow t = ${num(t,3)}$ s`],['Speed',T`$v^2 = 2(9.8)(${h}) \Rightarrow v = ${num(v,3)}$ m s⁻¹`]]};
 }},
 {id:'from-height',name:'Projected upwards from a height',marks:4,booklet:SUVAT,gen(r){
  const u=r.int(4,20),h=r.int(5,60),t=(u+Math.sqrt(u*u+2*g*h))/g;
  return {q:`A ball is projected vertically upwards at ${u} m s⁻¹ from a point ${h} m above the ground. Find the time it takes to hit the ground.`+G_NOTE,a:gAns(t,'s'),
   hint:'Taking up as positive, the ground is below the start, so its displacement is negative. Solve the quadratic in t.',
   steps:[['Values (up positive)',T`$u = ${u}$, $a = -9.8$, $s = -${h}$`],['Quadratic',T`$-${h} = ${u}t - 4.9t^2 \Rightarrow 4.9t^2 - ${u}t - ${h} = 0$`],['Solve',T`$t = \dfrac{${u} + \sqrt{${u}^2 + 4(4.9)(${h})}}{9.8} = ${num(t,3)}$ s (the negative root is rejected)`]]};
 }},
 {id:'catch-up',name:'One vehicle catching another',marks:4,booklet:SUVAT,gen(r){
  const V=r.int(8,20),a=r.pick([1,1.5,2,2.5,3,4]),t=2*V/a,d=V*t;
  return {q:`A lorry passes a point $P$ at a constant speed of ${V} m s⁻¹. At that instant, a car starts from rest at $P$ and accelerates at ${a} m s⁻² in the same direction. Find (a) the time when the car catches the lorry and (b) the distance from $P$ at which this happens.`,
   parts:[{label:'(a)',a:ans(t,'s')},{label:'(b)',a:ans(d,'m')}],hint:'Write each vehicle’s displacement from P after t seconds, and set them equal.',
   steps:[['Displacements',T`Lorry: $${V}t$. Car: $\tfrac{1}{2}(${a})t^2$`],['Equal',T`$${V}t = ${num(a/2,3)}t^2 \Rightarrow t = ${num(t,3)}$ s ($t \ne 0$)`],['Distance',T`$${V} \times ${num(t,3)} = ${num(d,3)}$ m`]]};
 }}
]});

/* ======================= 10. Forces and motion ======================= */
function pulleyTable(mA,mB){
 return MX.diagram({w:340,h:200,label:'Particle on a table connected over a pulley',polys:[{pts:[[20,90],[250,90],[250,190],[20,190]]},{pts:[[110,60],[160,60],[160,90],[110,90]],cls:'fig-poly'},{pts:[[272,140],[302,140],[302,170],[272,170]]}],circles:[[262,80,11]],
  lines:[[160,75,258,70],[273,82,287,140]],text:[[135,80,'A'],[287,160,'B'],[135,50,mA+' kg'],[320,158,mB+' kg','start']]});
}
function pulleyHanging(m1,m2){
 return MX.diagram({w:300,h:220,label:'Two particles connected over a pulley',circles:[[150,40,18]],lines:[[132,40,132,150],[168,40,168,110],[150,22,150,6]],polys:[{pts:[[117,150],[147,150],[147,180],[117,180]]},{pts:[[153,110],[183,110],[183,140],[153,140]]}],text:[[132,170,'P'],[168,130,'Q'],[95,170,m1+' kg','end'],[205,130,m2+' kg','start']]});
}
const NEWTON=[
 {q:'Which statement is Newton’s first law?',a:'An object stays at rest or moves with constant velocity unless a resultant force acts on it.',d:['The resultant force equals mass times acceleration.','Every action has an equal and opposite reaction.','Heavier objects fall faster than lighter ones.']},
 {q:'A book rests on a table. By Newton’s third law, what is paired with the force of the book on the table?',a:'The force of the table on the book.',d:['The weight of the book.','The friction on the book.','The weight of the table.']},
 {q:'A car moves along a straight road at constant velocity. What is the resultant force on the car?',a:'Zero',d:['Equal to the driving force.','Equal to the car’s weight.','It depends on the car’s speed.']},
 {q:'Two particles are connected by a light inextensible string passing over a smooth pulley. Which statement is correct?',a:'The tension is the same throughout the string and both particles have the same magnitude of acceleration.',d:['The heavier particle has the larger acceleration.','The tension equals the weight of the heavier particle.','The tension is zero because the string is light.']}
];
mathsChapter({id:'m1-forces',unit:'mech',year:1,num:10,title:'Forces and motion',blurb:'Force diagrams, Newton’s laws, vectors and connected particles',spec:'8.1–8.4',
learn:[
 {t:'note',h:'Force diagrams',b:T`<p>Draw every force acting on the object: <b>weight</b> $mg$ (down), <b>normal reaction</b> $R$ (perpendicular to a surface), <b>tension</b> or <b>thrust</b> in a string or rod, <b>friction</b> and <b>resistance</b> (opposing motion), and any <b>driving force</b>.</p>`},
 {t:'note',h:'Newton’s laws',b:T`<ol><li>An object stays at rest or moves with constant velocity unless a resultant force acts.</li><li>The resultant force equals mass times acceleration.</li><li>For every action there is an equal and opposite reaction.</li></ol><p>Resolve in the direction of motion and use the second law; resolve perpendicular to the motion, where the forces balance.</p>`},
 {t:'formula',name:'Newton’s second law',tex:T`F = ma`,mem:true},
 {t:'note',h:'Forces as vectors',b:T`<p>Add force vectors component by component to find the resultant. The acceleration is the resultant divided by the mass, and points in the same direction as the resultant force.</p>`},
 {t:'note',h:'Connected particles',b:T`<p>Particles joined by a light inextensible string have the <b>same acceleration</b>, and the tension is the same throughout a light string over a smooth pulley.</p><p>Write an equation of motion for <b>each</b> particle (or for the whole system, which has no tension in it), then solve simultaneously.</p>`},
 {t:'explore',title:'Two masses over a pulley',params:[{id:'m1',label:'mass P (kg)',min:0.5,max:10,step:0.5,value:5},{id:'m2',label:'mass Q (kg)',min:0.5,max:10,step:0.5,value:3}],view:[0,10,0,10],
  plot:p=>{const big=Math.max(p.m1,p.m2),h1=2+3*p.m1/big,h2=2+3*p.m2/big;return {view:[0,10,0,10],grid:false,axes:false,param:[{x:t=>5+1*Math.cos(t),y:t=>8.5+1*Math.sin(t),t:[0,2*Math.PI]}],segs:[[4,8.5,4,8.5-h1],[6,8.5,6,8.5-h2],[3.4,8.5-h1,4.6,8.5-h1],[3.4,8.5-h1-1.2,4.6,8.5-h1-1.2],[3.4,8.5-h1,3.4,7.3-h1],[4.6,8.5-h1,4.6,7.3-h1],[5.4,8.5-h2,6.6,8.5-h2],[5.4,7.3-h2,6.6,7.3-h2],[5.4,8.5-h2,5.4,7.3-h2],[6.6,8.5-h2,6.6,7.3-h2]],text:[[4,7.7-h1-0.15,'P'],[6,7.7-h2-0.15,'Q']]};},
  readout:p=>{const a=Math.abs(p.m1-p.m2)*g/(p.m1+p.m2),Tn=2*p.m1*p.m2*g/(p.m1+p.m2);return T`acceleration $= ${num(a,3)}$ m s⁻² `+(p.m1===p.m2?'(balanced)':`(${p.m1>p.m2?'P':'Q'} moves down)`)+T`<br>tension $= ${num(Tn,3)}$ N<br>weights: $${num(p.m1*g,3)}$ N and $${num(p.m2*g,3)}$ N`;},
  note:'The tension is always between the two weights. Make the masses nearly equal and the acceleration becomes tiny.'},
 {t:'trap',b:'Don’t include the tension when you treat the whole system as one object: it is an internal force. And never assume the tension equals the hanging weight unless the system is in equilibrium.'}
],
types:[
 {id:'resultant',name:'Resultant force and acceleration',marks:3,gen(r){
  const f1=[r.int(-8,8),r.int(-8,8)],f2=[r.int(-8,8),r.int(-8,8)],m=r.pick([0.5,1,2,4,5]),R=[f1[0]+f2[0],f1[1]+f2[1]];
  if(R[0]===0&&R[1]===0)return this.gen(r);
  const acc=Math.hypot(...R)/m;
  return {q:T`Two forces, $(${vec(...f1)})$ N and $(${vec(...f2)})$ N, act on a particle of mass ${m} kg. Find (a) the resultant force and (b) the magnitude of the acceleration.`,
   parts:[{label:'(a) $\\mathbf{i}$-component',a:{type:'num',value:R[0]}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:R[1]}},{label:'(b)',a:ans(acc,'m s⁻²')}],
   hint:'Add the forces component by component. Then divide the size of the resultant by the mass.',
   steps:[['Resultant',T`$(${vec(...f1)}) + (${vec(...f2)}) = ${vec(...R)}$`],['Acceleration',T`$\mathbf{a} = \dfrac{1}{${m}}(${vec(...R)})$, magnitude $\dfrac{\sqrt{${bk(R[0])}^2 + ${bk(R[1])}^2}}{${m}} = ${num(acc,3)}$ m s⁻²`]]};
 }},
 {id:'newton2',name:'Newton’s second law in a line',marks:3,gen(r){
  const m=r.int(2,40)*5,Res=r.int(1,20)*10,a=r.pick([0.2,0.4,0.5,0.8,1,1.2,1.5,2]),P=m*a+Res,kind=r.int(0,1);
  if(kind===0)return {q:`A box of mass ${m} kg is pushed along a horizontal floor by a horizontal force of ${P} N. The resistance to motion is ${Res} N. Find the acceleration of the box.`,a:ans(a,'m s⁻²'),
   hint:'Find the resultant force in the direction of motion, then use Newton’s second law.',steps:[['Resultant force',T`$${P} - ${Res} = ${P-Res}$ N`],['Second law',T`$${P-Res} = ${m}a \Rightarrow a = ${num(a,3)}$ m s⁻²`]]};
  return {q:`A car of mass ${m} kg accelerates at ${a} m s⁻² along a horizontal road against a resistance of ${Res} N. Find the driving force.`,a:ans(P,'N'),
   hint:'Resultant force = driving force − resistance. Use Newton’s second law.',steps:[['Second law',T`$D - ${Res} = ${m}(${a})$`],['Solve',T`$D = ${num(m*a,3)} + ${Res} = ${num(P,3)}$ N`]]};
 }},
 {id:'lift',name:'Lifts',marks:4,gen(r){
  const M=r.int(3,10)*100,m=r.int(50,90),a=r.pick([0.5,0.8,1,1.2,1.5,2]),up=r.chance(.5),Tn=(M+m)*(g+(up?a:-a)),R=m*(g+(up?a:-a));
  return {q:`A lift of mass ${M} kg carries a person of mass ${m} kg. The lift is accelerating ${up?'upwards':'downwards'} at ${a} m s⁻². Find (a) the tension in the lift cable and (b) the reaction between the person and the floor of the lift.`+G_NOTE,
   parts:[{label:'(a)',a:gAns(Tn,'N')},{label:'(b)',a:gAns(R,'N')}],hint:'For (a) treat the lift and person together. For (b) consider the person on their own.',
   steps:[['Whole system',up?T`$T - ${M+m}g = ${M+m}(${a})$`:T`$${M+m}g - T = ${M+m}(${a})$`],['Tension',T`$T = ${num(Tn,4)}$ N`],['Person',up?T`$R - ${m}g = ${m}(${a}) \Rightarrow R = ${num(R,4)}$ N`:T`$${m}g - R = ${m}(${a}) \Rightarrow R = ${num(R,4)}$ N`]]};
 }},
 {id:'towing',name:'Car towing a trailer',marks:5,gen(r){
  const M=r.int(8,15)*100,m=r.int(2,7)*100,Rc=r.int(2,8)*50,Rt=r.int(1,5)*50,a=r.pick([0.5,0.8,1,1.2,1.5]),D=(M+m)*a+Rc+Rt,Tn=m*a+Rt;
  return {q:`A car of mass ${M} kg tows a trailer of mass ${m} kg along a straight horizontal road using a light rigid towbar. The resistances to motion are ${Rc} N on the car and ${Rt} N on the trailer. The car accelerates at ${a} m s⁻². Find (a) the driving force of the car and (b) the tension in the towbar.`,
   parts:[{label:'(a)',a:ans(D,'N')},{label:'(b)',a:ans(Tn,'N')}],hint:'Use the whole system for the driving force (the tension is internal), then the trailer alone for the tension.',
   steps:[['Whole system',T`$D - ${Rc} - ${Rt} = ${M+m}(${a}) \Rightarrow D = ${num(D,4)}$ N`],['Trailer',T`$T - ${Rt} = ${m}(${a}) \Rightarrow T = ${num(Tn,4)}$ N`]]};
 }},
 {id:'pulley-table',name:'Pulley at the edge of a table',marks:5,gen(r){
  const mA=r.int(1,8),mB=r.int(1,6),a=mB*g/(mA+mB),Tn=mA*a;
  return {q:`Particle $A$, of mass ${mA} kg, lies on a smooth horizontal table. It is connected by a light inextensible string, passing over a smooth pulley at the edge of the table, to particle $B$, of mass ${mB} kg, which hangs freely. The system is released from rest. Find (a) the acceleration of the particles and (b) the tension in the string.`+G_NOTE,fig:pulleyTable(mA,mB),
   parts:[{label:'(a)',a:gAns(a,'m s⁻²')},{label:'(b)',a:gAns(Tn,'N')}],hint:'Write an equation of motion for each particle in its own direction of motion, then add them to eliminate T.',
   steps:[['A (horizontal)',T`$T = ${mA}a$`],['B (vertical)',T`$${mB}g - T = ${mB}a$`],['Add',T`$${mB}g = ${mA+mB}a \Rightarrow a = ${num(a,3)}$ m s⁻²`],['Tension',T`$T = ${mA} \times ${num(a,4)} = ${num(Tn,3)}$ N`]]};
 }},
 {id:'pulley-hanging',name:'Two particles over a pulley',marks:6,booklet:SUVAT,gen(r){
  const m1=r.int(2,9),m2=r.int(1,m1-1>0?m1-1:1),a=(m1-m2)*g/(m1+m2),Tn=2*m1*m2*g/(m1+m2),d=r.pick([0.5,1,1.5,2]),t=Math.sqrt(2*d/a);
  if(m1===m2)return this.gen(r);
  return {q:`Particles $P$ (${m1} kg) and $Q$ (${m2} kg) are connected by a light inextensible string passing over a smooth fixed pulley, with both parts of the string vertical. The system is released from rest. Find (a) the acceleration, (b) the tension in the string and (c) the time taken for $P$ to fall ${d} m.`+G_NOTE,fig:pulleyHanging(m1,m2),
   parts:[{label:'(a)',a:gAns(a,'m s⁻²')},{label:'(b)',a:gAns(Tn,'N')},{label:'(c)',a:gAns(t,'s')}],hint:'P is heavier, so it moves down. Write an equation for each particle, then use suvat for the time.',
   steps:[['P (down positive)',T`$${m1}g - T = ${m1}a$`],['Q (up positive)',T`$T - ${m2}g = ${m2}a$`],['Add',T`$${m1-m2}g = ${m1+m2}a \Rightarrow a = ${num(a,3)}$ m s⁻²`],['Tension',T`$T = ${m2}(g + a) = ${num(Tn,3)}$ N`],['Time',T`$${d} = \tfrac{1}{2}(${num(a,4)})t^2 \Rightarrow t = ${num(t,3)}$ s`]]};
 }},
 {id:'equilibrium',name:'Forces in equilibrium',marks:2,quick:true,gen(r){
  const f1=[r.int(-9,9),r.int(-9,9)],f2=[r.int(-9,9),r.int(-9,9)],f3=[-f1[0]-f2[0],-f1[1]-f2[1]];
  return {q:T`A particle is in equilibrium under three forces: $(${vec(...f1)})$ N, $(${vec(...f2)})$ N and $\mathbf{F}$. Find $\mathbf{F}$.`,
   parts:[{label:'$\\mathbf{i}$-component',a:{type:'num',value:f3[0]}},{label:'$\\mathbf{j}$-component',a:{type:'num',value:f3[1]}}],hint:'In equilibrium the resultant force is zero.',
   steps:[['Sum to zero',T`$\mathbf{F} = -(${vec(f1[0]+f2[0],f1[1]+f2[1])}) = ${vec(...f3)}$ N`]]};
 }},
 {id:'newton-laws',name:'Newton’s laws',marks:1,quick:true,gen(r){
  const Q=r.pick(NEWTON);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Recall the three laws.',steps:[['Answer',Q.a]]};
 }}
]});

/* ======================= 11. Variable acceleration ======================= */
const pval=(cs,x)=>cs.reduce((s,c)=>s*x+c,0);
const pdiff=cs=>{const n=cs.length-1;return cs.slice(0,-1).map((c,i)=>c*(n-i));};
const pint=cs=>{const n=cs.length;return cs.map((c,i)=>F(c,n-i)).concat([F(0)]);};
const tpoly=cs=>poly(cs,'t');
mathsChapter({id:'m1-variable',unit:'mech',year:1,num:11,title:'Variable acceleration',blurb:'Using calculus for kinematics: differentiation, integration and stationary points',spec:'7.4',
learn:[
 {t:'note',h:'Calculus links displacement, velocity and acceleration',b:T`<p>When acceleration is not constant, the suvat formulae don’t apply. Use calculus instead:</p><p style="text-align:center">displacement $\xrightarrow{\text{differentiate}}$ velocity $\xrightarrow{\text{differentiate}}$ acceleration</p><p style="text-align:center">acceleration $\xrightarrow{\text{integrate}}$ velocity $\xrightarrow{\text{integrate}}$ displacement</p><p>When you integrate, use the given information (e.g. “starts from rest at O”) to find the constant.</p>`},
 {t:'formula',name:'Velocity and displacement',tex:T`v = \frac{\mathrm{d}s}{\mathrm{d}t}, \quad s = \int v\,\mathrm{d}t`,mem:true},
 {t:'formula',name:'Acceleration and velocity',tex:T`a = \frac{\mathrm{d}v}{\mathrm{d}t} = \frac{\mathrm{d}^2 s}{\mathrm{d}t^2}, \quad v = \int a\,\mathrm{d}t`,mem:true},
 {t:'explore',title:'Displacement and velocity graphs',params:[{id:'b',label:'b in s = t³ − bt² + ct',min:0,max:9,step:0.5,value:6},{id:'c',label:'c',min:0,max:20,step:1,value:9}],view:[0,6,-20,30],
  plot:p=>({view:[0,6,-25,35],stepX:1,stepY:5,xLabel:'t',yLabel:' ',fns:[{f:t=>t**3-p.b*t*t+p.c*t,from:0,to:6},{f:t=>3*t*t-2*p.b*t+p.c,from:0,to:6,color:1,dash:true}]}),
  readout:p=>{const disc=4*p.b*p.b-12*p.c;const at=disc<0?'never at rest':disc===0?T`at rest at $t = ${num(p.b/3,3)}$`:T`at rest at $t = ${num((2*p.b-Math.sqrt(disc))/6,3)}$ and $t = ${num((2*p.b+Math.sqrt(disc))/6,3)}$`;return T`$s = t^3 - ${p.b}t^2 + ${p.c}t$ (solid), $v = 3t^2 - ${2*p.b}t + ${p.c}$ (dashed)<br>${at}`;},
  note:'Where the dashed velocity graph crosses zero, the displacement graph has a turning point: the particle changes direction.'},
 {t:'note',h:'Maximum and minimum values',b:T`<p>The particle is <b>at rest</b> when $v = 0$. The <b>maximum displacement</b> occurs when $v = 0$; the <b>maximum velocity</b> occurs when $a = 0$.</p><p>The <b>distance</b> travelled is not always the displacement: if the particle changes direction, split the time interval at each point where $v = 0$ and add the sizes of the pieces.</p>`},
 {t:'trap',b:'Don’t use suvat when the acceleration depends on t. Check: if a is given as a function of t (or s is not quadratic in t), you need calculus.'}
],
types:[
 {id:'differentiate',name:'Velocity and acceleration from displacement',marks:4,gen(r){
  const cs=[r.nz(-2,2),r.int(-6,6),r.int(-9,9),0],T1=r.int(1,4),vs=pdiff(cs),as=pdiff(vs);
  return {q:T`A particle moves in a straight line. Its displacement from $O$ at time $t$ seconds is $s = ${tpoly(cs)}$ m. Find (a) its velocity and (b) its acceleration when $t = ${T1}$.`,
   parts:[{label:'(a)',a:ans(pval(vs,T1),'m s⁻¹')},{label:'(b)',a:ans(pval(as,T1),'m s⁻²')}],hint:'Differentiate the displacement to get velocity, and again to get acceleration.',
   steps:[['Velocity',T`$v = \dfrac{\mathrm{d}s}{\mathrm{d}t} = ${tpoly(vs)}$, so at $t = ${T1}$: $v = ${pval(vs,T1)}$ m s⁻¹`],['Acceleration',T`$a = \dfrac{\mathrm{d}v}{\mathrm{d}t} = ${tpoly(as)}$, so at $t = ${T1}$: $a = ${pval(as,T1)}$ m s⁻²`]]};
 }},
 {id:'at-rest',name:'When is the particle at rest?',marks:3,gen(r){
  const [p,q]=r.distinct(2,1,8).sort((a,b)=>a-b),k=r.pick([1,2,3]),vs=[k,-k*(p+q),k*p*q];
  return {q:T`A particle moves in a straight line with velocity $v = ${tpoly(vs)}$ m s⁻¹ at time $t$ seconds, $t \ge 0$. Find the times when the particle is instantaneously at rest.`,
   a:{type:'list',values:[p,q],show:`${p}, ${q}`,unit:'s'},hint:'At rest means v = 0. Solve the quadratic.',
   steps:[['Set v = 0',T`$${tpoly(vs)} = 0$`],['Factorise',T`$${k===1?'':k}(t - ${p})(t - ${q}) = 0 \Rightarrow t = ${p}$ or $t = ${q}$`]]};
 }},
 {id:'integrate-v',name:'Displacement from velocity',marks:4,gen(r){
  const vs=[r.nz(-3,3)*3,r.int(-4,4)*2,r.int(-9,9)],T1=r.int(1,5),ss=pint(vs),sv=ss.reduce((acc,c)=>acc*T1+c.value,0);
  return {q:T`A particle starts at $O$ and moves in a straight line with velocity $v = ${tpoly(vs)}$ m s⁻¹ at time $t$ seconds. Find its displacement from $O$ when $t = ${T1}$.`,a:ans(sv,'m'),
   hint:'Integrate the velocity. The particle starts at O, so s = 0 when t = 0: use this to find the constant.',
   steps:[['Integrate',T`$s = ${MX.terms(ss.slice(0,-1).map((c,i)=>[c,i===2?'t':'t^'+(3-i)]))} + c$`],['Constant',T`$s = 0$ when $t = 0$, so $c = 0$`],['Substitute',T`$t = ${T1}$: $s = ${num(sv,3)}$ m`]]};
 }},
 {id:'integrate-a',name:'Velocity from acceleration',marks:4,gen(r){
  const p=r.nz(-4,4)*2,q=r.int(-6,6),u=r.int(0,10),T1=r.int(1,5),v=p/2*T1*T1+q*T1+u;
  return {q:T`A particle moves in a straight line with acceleration $a = ${terms([[p,'t'],[q,'']])}$ m s⁻² at time $t$ seconds. ${u===0?'The particle starts from rest.':`When $t = 0$, its velocity is ${u} m s⁻¹.`} Find its velocity when $t = ${T1}$.`,a:ans(v,'m s⁻¹'),
   hint:'Integrate the acceleration, then use the initial velocity to find the constant.',
   steps:[['Integrate',T`$v = ${terms([[p/2,'t^2'],[q,'t']])} + c$`],['Constant',T`$v = ${u}$ when $t = 0$, so $c = ${u}$`],['Substitute',T`$v = ${num(v,3)}$ m s⁻¹`]]};
 }},
 {id:'max-velocity',name:'Maximum velocity',marks:4,gen(r){
  const k=r.int(1,3),h=r.int(1,6),top=r.int(2,30),vs=[-k,2*k*h,top-k*h*h];
  return {q:T`A particle moves with velocity $v = ${tpoly(vs)}$ m s⁻¹ at time $t$ seconds. Find the maximum velocity of the particle.`,a:ans(top,'m s⁻¹'),
   hint:'The velocity is greatest when the acceleration is zero.',
   steps:[['Acceleration',T`$a = \dfrac{\mathrm{d}v}{\mathrm{d}t} = ${tpoly(pdiff(vs))}$`],['Set a = 0',T`$t = ${h}$`],['Maximum',T`$v = ${tpoly(vs).replace(/t/g,'('+h+')')} = ${top}$ m s⁻¹`]]};
 }},
 {id:'distance',name:'Total distance when the direction changes',marks:5,gen(r){
  const [p,q]=r.distinct(2,1,5).sort((a,b)=>a-b),Tend=q+r.int(1,2),vs=[1,-(p+q),p*q],ss=pint(vs);
  const S=t=>ss.reduce((acc,c)=>acc*t+c.value,0),pieces=[[0,p],[p,q],[q,Tend]],parts=pieces.map(([a,b])=>Math.abs(S(b)-S(a))),dist=parts.reduce((x,y)=>x+y,0);
  return {q:T`A particle moves in a straight line with velocity $v = ${tpoly(vs)}$ m s⁻¹ at time $t$ seconds. Find the total distance travelled in the first ${Tend} seconds.`,a:ans(dist,'m',{tol:0.01}),
   hint:'The particle changes direction when v = 0. Integrate over each interval separately and add the sizes.',
   steps:[['Direction changes',T`$v = (t - ${p})(t - ${q}) = 0 \Rightarrow t = ${p}, ${q}$`],['Displacement function',T`$s = ${MX.terms(ss.slice(0,-1).map((c,i)=>[c,i===2?'t':'t^'+(3-i)]))}$ (taking $s = 0$ at $t = 0$)`],['Each interval',pieces.map(([a,b],i)=>T`$t = ${a}$ to $${b}$: $${num(parts[i],3)}$ m`).join('<br>')],['Total',T`$${num(dist,3)}$ m`]]};
 }}
]});
})();
