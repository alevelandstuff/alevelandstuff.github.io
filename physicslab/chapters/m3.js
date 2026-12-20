/* Physics Lab · Module 3: forces and motion. */
(function(){
'use strict';
const {sci,ans,mc}=LK,{defsType,bankType,T}=PH;
const g=9.81,D=Math.PI/180;
const n=(v,k=3)=>sci(v,k);
const b=v=>v<0?'('+n(v)+')':n(v);

/* ======================= 5. Motion ======================= */
labChapter({id:'p-motion',unit:'m3',year:1,num:5,title:'Motion',blurb:'Motion graphs, the suvat equations, free fall, projectiles and stopping distances',spec:'3.1',
defs:[['Displacement','The distance travelled in a particular direction.'],['Velocity','The rate of change of displacement.'],['Acceleration','The rate of change of velocity.'],['Thinking distance','The distance travelled between seeing a hazard and applying the brakes.'],['Braking distance','The distance travelled from when the brakes are applied until the vehicle stops.']],
learn:[
 {t:'note',h:'Motion graphs',b:T`<ul><li>Gradient of a displacement–time graph = velocity.</li><li>Gradient of a velocity–time graph = acceleration.</li><li>Area under a velocity–time graph = displacement.</li></ul><p>For a curved graph, draw a tangent and find its gradient for the instantaneous value.</p>`},
 {t:'explore',title:'Velocity–time graph for constant acceleration',params:[{id:'u',label:'Initial velocity u (m s⁻¹)',min:0,max:10,step:1,value:2},{id:'a',label:'Acceleration a (m s⁻²)',min:-2,max:3,step:0.5,value:1.5}],view:[0,8,-10,30],
  plot:p=>({view:[0,8,-10,30],stepX:1,stepY:5,xLabel:'t / s',yLabel:'v / m s⁻¹',fns:[x=>p.u+p.a*x],shade:[{from:0,to:6,f:x=>p.u+p.a*x}]}),
  readout:p=>T`after 6 s: $v = ${n(p.u+p.a*6)}$ m s⁻¹<br>area (displacement) $= ${n(p.u*6+0.5*p.a*36)}$ m`,note:'The shaded area is the displacement in the first 6 s; area below the axis counts as negative.'},
 {t:'formula',name:'The suvat equations (constant acceleration only)',ref:'suvat'},
 {t:'worked',h:'Worked example: braking',q:'A car travelling at 24 m s⁻¹ brakes uniformly and stops in 48 m. Find its deceleration.',steps:[['List suvat','$u = 24$, $v = 0$, $s = 48$, $a = ?$'],['Choose the equation',T`$v^2 = u^2 + 2as$ (no $t$)`],['Solve',T`$0 = 24^2 + 2a(48) \Rightarrow a = -6.0$ m s⁻², a deceleration of $6.0$ m s⁻²`]]},
 {t:'note',h:'Free fall and projectiles',b:T`<p>Without air resistance, every object falls with acceleration $g = 9.81$ m s⁻² downwards.</p><p>For a projectile, treat horizontal and vertical motion separately. Horizontal velocity is constant; vertical motion has acceleration $g$ downwards. The <b>time</b> links the two.</p>`},
 {t:'note',h:'Stopping distance',b:T`<p>Stopping distance = thinking distance + braking distance. Thinking distance = speed × reaction time. Tiredness, alcohol and distractions increase the reaction time; wet roads, worn tyres and heavier loads increase braking distance.</p>`},
 {t:'trap',b:'Choose a positive direction and stick to it. A ball thrown upwards has a = −9.81 m s⁻² if up is positive, even at the top of its flight.'}
],
types:[
 bankType('motion'),
 {id:'v-uat',name:'Final velocity',marks:2,quick:true,booklet:['suvat'],gen(r){
  const u=r.int(0,20),a=r.real(0.5,4,1),t=r.int(2,12),v=u+a*t;
  return {q:T`A car moving at ${u} m s⁻¹ accelerates uniformly at ${a} m s⁻² for ${t} s. Calculate its final velocity.`,a:ans(v,'m s⁻¹'),hint:'You know u, a and t: use v = u + at.',
   steps:[['Equation','$v = u + at$'],['Substitute',T`$v = ${u} + ${a} \times ${t}$`],['Answer',T`$v = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'s-ut',name:'Displacement with constant acceleration',marks:2,booklet:['suvat'],gen(r){
  const u=r.int(0,15),a=r.real(0.5,5,1),t=r.int(2,10),s=u*t+0.5*a*t*t;
  return {q:T`A cyclist starts at ${u} m s⁻¹ and accelerates uniformly at ${a} m s⁻² for ${t} s. How far does the cyclist travel?`,a:ans(s,'m'),hint:'No final velocity given: use s = ut + ½at².',
   steps:[['Equation',T`$s = ut + \tfrac{1}{2}at^2$`],['Substitute',T`$s = ${u}(${t}) + \tfrac{1}{2}(${a})(${t})^2$`],['Answer',T`$s = ${n(s)}$ m`]]};
 }},
 {id:'braking',name:'Deceleration and stopping (v² = u² + 2as)',marks:3,booklet:['suvat'],gen(r){
  const u=r.int(8,32),s=r.int(15,90),a=u*u/(2*s);
  if(r.chance(.5))return {q:T`A car travelling at ${u} m s⁻¹ brakes uniformly and stops in ${s} m. Calculate the magnitude of its deceleration.`,a:ans(a,'m s⁻²'),hint:'v = 0. There is no time, so use v² = u² + 2as.',
   steps:[['Known','$u = '+u+'$, $v = 0$, $s = '+s+'$'],['Equation',T`$0 = ${u}^2 + 2a(${s})$`],['Solve',T`$a = -\dfrac{${u*u}}{${2*s}} = -${n(a)}$ m s⁻², so the deceleration is $${n(a)}$ m s⁻²`]]};
  const a2=r.real(3,8,1),s2=u*u/(2*a2);
  return {q:T`A car travelling at ${u} m s⁻¹ decelerates uniformly at ${a2} m s⁻². Calculate the braking distance.`,a:ans(s2,'m'),hint:'Use v² = u² + 2as with v = 0 and a negative.',
   steps:[['Equation',T`$0 = ${u}^2 + 2(-${a2})s$`],['Solve',T`$s = \dfrac{${u*u}}{${n(2*a2)}} = ${n(s2)}$ m`]]};
 }},
 {id:'free-fall',name:'Free fall',marks:2,quick:true,booklet:['suvat'],gen(r){
  if(r.chance(.5)){const t=r.real(0.5,4,1),s=0.5*g*t*t;return {q:T`A stone is dropped from rest and falls freely for ${t} s. How far does it fall? (g = 9.81 m s⁻²)`,a:ans(s,'m'),hint:'u = 0, a = g.',steps:[['Equation',T`$s = \tfrac{1}{2}gt^2$`],['Answer',T`$s = \tfrac{1}{2}(9.81)(${t})^2 = ${n(s)}$ m`]]};}
  const h=r.int(2,80),v=Math.sqrt(2*g*h);
  return {q:T`A ball is dropped from rest from a height of ${h} m. Ignoring air resistance, find its speed just before it hits the ground.`,a:ans(v,'m s⁻¹'),hint:'Use v² = u² + 2as with u = 0.',steps:[['Equation',T`$v^2 = 0 + 2(9.81)(${h})$`],['Answer',T`$v = \sqrt{${n(2*g*h)}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'projectile',name:'Horizontal projectiles',marks:4,booklet:['suvat'],gen(r){
  const u=r.int(4,25),h=r.real(1.5,40,1),t=Math.sqrt(2*h/g),x=u*t;
  return {q:T`A ball is thrown horizontally at ${u} m s⁻¹ from the top of a cliff ${h} m high. Ignore air resistance. Find (a) the time it takes to reach the ground and (b) how far from the foot of the cliff it lands.`,
   parts:[{label:'(a)',a:ans(t,'s')},{label:'(b)',a:ans(x,'m')}],hint:'Vertically, the initial velocity is zero. The horizontal velocity stays at u.',
   steps:[['Vertical motion',T`$s = \tfrac{1}{2}gt^2 \Rightarrow ${h} = 4.905t^2$`],['Time',T`$t = \sqrt{\dfrac{${h}}{4.905}} = ${n(t)}$ s`],['Horizontal distance',T`$x = ut = ${u} \times ${n(t)} = ${n(x)}$ m`]]};
 }},
 {id:'launch-angle',name:'Projectiles launched at an angle',marks:4,booklet:['suvat'],gen(r){
  const v=r.int(10,30),a=r.pick([20,30,35,40,45,50,60]),uy=v*Math.sin(a*D),ux=v*Math.cos(a*D),H=uy*uy/(2*g),T2=2*uy/g;
  return {q:T`A ball is kicked at ${v} m s⁻¹ at ${a}° above the horizontal from level ground. Ignore air resistance. Find (a) the maximum height and (b) the horizontal range.`,
   parts:[{label:'(a)',a:ans(H,'m')},{label:'(b)',a:ans(ux*T2,'m')}],hint:'Resolve the velocity. At the top, the vertical velocity is zero.',
   steps:[['Components',T`$u_x = ${v}\cos${a}° = ${n(ux)}$, $u_y = ${v}\sin${a}° = ${n(uy)}$ m s⁻¹`],['Max height',T`$0 = u_y^2 - 2gH \Rightarrow H = \dfrac{${n(uy)}^2}{2 \times 9.81} = ${n(H)}$ m`],['Flight time',T`$t = \dfrac{2u_y}{g} = ${n(T2)}$ s`],['Range',T`$${n(ux)} \times ${n(T2)} = ${n(ux*T2)}$ m`]]};
 }},
 {id:'stopping',name:'Stopping distance',marks:3,gen(r){
  const v=r.int(10,30),rt=r.real(0.4,1.2,1),a=r.real(4,8,1),th=v*rt,br=v*v/(2*a);
  return {q:T`A driver travelling at ${v} m s⁻¹ has a reaction time of ${rt} s. The car then decelerates at ${a} m s⁻². Calculate the total stopping distance.`,a:ans(th+br,'m'),hint:'Stopping = thinking (constant speed) + braking.',booklet:['suvat'],
   steps:[['Thinking distance',T`$${v} \times ${rt} = ${n(th)}$ m`],['Braking distance',T`$\dfrac{v^2}{2a} = \dfrac{${v}^2}{2 \times ${a}} = ${n(br)}$ m`],['Total',T`$${n(th)} + ${n(br)} = ${n(th+br)}$ m`]]};
 }},
 {id:'graphs',name:'Reading motion graphs',marks:2,quick:true,gen(r){
  const u=r.int(0,8),v=r.int(10,24),t=r.int(2,8),a=(v-u)/t,s=(u+v)/2*t,which=r.chance(.5);
  const fig=MX.plotSVG({w:320,h:220,view:[0,t+1,0,v+4],stepX:1,stepY:v>16?4:2,xLabel:'t / s',yLabel:'v / m s⁻¹',segs:[[0,u,t,v,'red'],[t,v,t+1,v,'red']]});
  return {q:`The velocity–time graph shows a trolley accelerating uniformly for ${t} s. Find the ${which?'acceleration':'displacement in the first '+t+' s'}.`,fig,a:which?ans(a,'m s⁻²'):ans(s,'m'),hint:which?'Acceleration is the gradient.':'Displacement is the area under the graph (a trapezium).',
   steps:which?[['Gradient',T`$a = \dfrac{${v} - ${u}}{${t}} = ${n(a)}$ m s⁻²`]]:[['Area',T`$s = \tfrac{1}{2}(${u} + ${v}) \times ${t} = ${n(s)}$ m`]]};
 }},
 defsType()
]});

/* ======================= 6. Forces in action ======================= */
labChapter({id:'p-forces',unit:'m3',year:1,num:6,title:'Forces in action',blurb:'Weight, drag, moments, couples, density, pressure and upthrust',spec:'3.2',
defs:[['Newton (N)','The force that gives a mass of 1 kg an acceleration of 1 m s⁻².'],['Centre of mass','The point through which the whole weight of an object appears to act.'],['Moment of a force','The force multiplied by the perpendicular distance from the pivot to the line of action of the force.'],['Couple','A pair of equal and opposite parallel forces that are not in line, producing rotation only.'],['Torque of a couple','One of the forces multiplied by the perpendicular distance between the two forces.'],['Principle of moments','For an object in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about that point.'],['Density','Mass per unit volume.'],['Pressure','Normal force per unit area.'],['Terminal velocity','The constant velocity reached when the drag (and upthrust) balance the weight, so the resultant force is zero.']],
learn:[
 {t:'note',h:'Force, mass and weight',b:T`<p>The resultant force on an object equals mass × acceleration. Weight is the gravitational force on a mass: $W = mg$, with $g = 9.81$ N kg⁻¹ near the Earth’s surface.</p>`},
 {t:'formula',name:'Newton’s second law (constant mass)',ref:'Fma'},
 {t:'formula',name:'Weight',ref:'weight'},
 {t:'note',h:'Drag and terminal velocity',b:T`<p>Drag increases with speed. A falling object accelerates at $g$ at first; as drag grows the resultant force falls, so the acceleration falls; at terminal velocity drag + upthrust = weight and the acceleration is zero.</p>`},
 {t:'note',h:'Moments, couples and equilibrium',b:T`<p>An object is in equilibrium when the resultant force is zero <b>and</b> the resultant moment is zero. Take moments about the point where an unknown force acts to remove it from the equation.</p><p>Three forces in equilibrium form a closed triangle when drawn tip to tail.</p>`},
 {t:'formula',name:'Moment of a force',ref:'moment'},
 {t:'worked',h:'Worked example: a balanced beam',q:'A uniform 2.0 m plank of weight 80 N is pivoted at its centre. A 300 N child sits 0.60 m left of the pivot. How far right of the pivot must a 200 N child sit?',steps:[['Moments about the pivot','The plank’s weight acts at the pivot, so it has no moment.'],['Principle of moments','$300 \\times 0.60 = 200 \\times d$'],['Solve','$d = 0.90$ m']]},
 {t:'note',h:'Density and pressure',b:T`<p>$\rho = \dfrac{m}{V}$ and $p = \dfrac{F}{A}$. The pressure at depth $h$ in a fluid is $p = h\rho g$ (plus atmospheric pressure at the surface).</p><p><b>Archimedes’ principle:</b> the upthrust on an object in a fluid equals the weight of fluid it displaces. Upthrust comes from the pressure being larger at the bottom of the object than at the top.</p>`},
 {t:'formula',name:'Pressure in a fluid',ref:'phrg'}
],
types:[
 bankType('forces'),
 {id:'Fma',name:'Resultant force and acceleration',marks:2,quick:true,booklet:['Fma'],gen(r){
  const m=r.int(2,1500),F=r.int(5,4000),drag=r.int(0,Math.floor(F*0.6)),res=F-drag,a=res/m;
  return {q:T`A driving force of ${F} N acts on a ${m} kg object. Resistive forces total ${drag} N. Calculate its acceleration.`,a:ans(a,'m s⁻²'),hint:'Find the resultant force first.',
   steps:[['Resultant force',T`$${F} - ${drag} = ${res}$ N`],['Acceleration',T`$a = \dfrac{F}{m} = \dfrac{${res}}{${m}} = ${n(a)}$ m s⁻²`]]};
 }},
 {id:'moments',name:'Principle of moments',marks:3,booklet:['moment'],gen(r){
  const F1=r.int(10,60)*10,d1=r.real(0.2,1.2,1),F2=r.int(Math.max(5,Math.ceil(F1*d1/30)),60)*10,d2=F1*d1/F2;
  return {q:T`A light beam is pivoted at its centre. A load of ${F1} N hangs ${d1} m to the left of the pivot. Where must a load of ${F2} N hang to balance it?`,a:ans(d2,'m'),hint:'Clockwise moments = anticlockwise moments.',
   steps:[['Principle of moments',T`$${F1} \times ${d1} = ${F2} \times d$`],['Solve',T`$d = \dfrac{${n(F1*d1)}}{${F2}} = ${n(d2)}$ m to the right of the pivot`]]};
 }},
 {id:'beam',name:'Supported beams',marks:3,booklet:['moment'],gen(r){
  const L=r.int(3,8),W=r.int(5,40)*10,P=r.int(10,60)*10,x=r.int(1,L-1)*1;
  const T1=(W*L/2+P*x)/L,R=W+P-T1;
  return {q:T`A uniform beam of length ${L} m and weight ${W} N is supported at each end. A load of ${P} N rests ${x} m from the left support. Find the force from (a) the right support and (b) the left support.`,
   parts:[{label:'(a)',a:ans(T1,'N')},{label:'(b)',a:ans(R,'N')}],hint:'Take moments about the left support to remove that unknown force.',
   steps:[['Moments about the left end',T`$R_\text{right} \times ${L} = ${W} \times ${n(L/2)} + ${P} \times ${x}$`],['Right support',T`$R_\text{right} = ${n(T1)}$ N`],['Vertical equilibrium',T`$R_\text{left} = ${W} + ${P} - ${n(T1)} = ${n(R)}$ N`]]};
 }},
 {id:'couple',name:'Torque of a couple',marks:2,quick:true,booklet:['torque'],gen(r){
  const F=r.int(2,40),d=r.real(0.1,0.6,2),tq=F*d;
  return {q:T`Two equal and opposite forces of ${F} N act on a steering wheel. Their lines of action are ${d} m apart. Calculate the torque of the couple.`,a:ans(tq,'N m'),hint:'Torque = one force × perpendicular distance between the forces.',steps:[['Torque',T`$${F} \times ${d} = ${n(tq)}$ N m`]]};
 }},
 {id:'density',name:'Density',marks:2,quick:true,booklet:['density'],gen(r){
  const shape=r.chance(.5);
  if(shape){const s=r.real(2,12,1),m=r.real(50,2500,0),V=s**3*1e-6,rho=m/1000/V;return {q:T`A cube of side ${s} cm has a mass of ${m} g. Calculate its density in kg m⁻³.`,a:ans(rho,'kg m⁻³'),hint:'Convert to kg and m³ first.',steps:[['Volume',T`$(${s} \times 10^{-2})^3 = ${n(V)}$ m³`],['Density',T`$\rho = \dfrac{${n(m/1000)}}{${n(V)}} = ${n(rho)}$ kg m⁻³`]]};}
  const rho=r.pick([1000,2700,7900,8900,11300,19300]),V=r.real(0.5,40,1)*1e-4,m=rho*V;
  return {q:T`A metal block has volume $${n(V)}$ m³ and density ${rho} kg m⁻³. Calculate its mass.`,a:ans(m,'kg'),hint:'m = ρV.',steps:[['Mass',T`$m = \rho V = ${rho} \times ${n(V)} = ${n(m)}$ kg`]]};
 }},
 {id:'pressure',name:'Pressure and pressure in fluids',marks:2,booklet:['pressure','phrg'],gen(r){
  if(r.chance(.5)){const F=r.int(100,900),A=r.real(0.002,0.05,3),p=F/A;return {q:T`A force of ${F} N acts normally on an area of ${A} m². Calculate the pressure.`,a:ans(p,'Pa'),hint:'p = F/A.',steps:[['Pressure',T`$p = \dfrac{${F}}{${A}} = ${n(p)}$ Pa`]]};}
  const h=r.real(0.5,40,1),rho=r.pick([[1000,'fresh water'],[1030,'sea water'],[13600,'mercury']]),p=h*rho[0]*g;
  return {q:T`Calculate the pressure due to ${rho[1]} (density ${rho[0]} kg m⁻³) at a depth of ${h} m.`,a:ans(p,'Pa'),hint:'p = hρg.',steps:[['Pressure',T`$p = h\rho g = ${h} \times ${rho[0]} \times 9.81 = ${n(p)}$ Pa`]]};
 }},
 {id:'upthrust',name:'Upthrust (Archimedes’ principle)',marks:3,booklet:['density','weight'],gen(r){
  const V=r.real(1,50,1)*1e-4,rhoF=r.pick([1000,1030,800]),U=V*rhoF*g,m=r.real(0.5,4,1),W=m*g;
  return {q:T`An object of mass ${m} kg and volume $${n(V)}$ m³ is held fully submerged in a liquid of density ${rhoF} kg m⁻³. Find (a) the upthrust on it and (b) the resultant force when released (take upwards as positive).`,
   parts:[{label:'(a)',a:ans(U,'N')},{label:'(b)',a:ans(U-W,'N')}],hint:'Upthrust = weight of liquid displaced = Vρg.',
   steps:[['Upthrust',T`$V\rho g = ${n(V)} \times ${rhoF} \times 9.81 = ${n(U)}$ N`],['Weight',T`$${m} \times 9.81 = ${n(W)}$ N`],['Resultant',T`$${n(U)} - ${n(W)} = ${n(U-W)}$ N (${U>W?'it rises':'it sinks'})`]]};
 }},
 {id:'terminal',name:'Drag and terminal velocity',marks:1,quick:true,gen(r){
  const list=[['At the moment a skydiver jumps, what is her acceleration?','9.81 m s⁻² downwards',['Zero','Less than 9.81 m s⁻²','More than 9.81 m s⁻²'],'At the start her speed is zero, so drag is zero and only weight acts.'],['Why does a falling object’s acceleration decrease?','Drag increases with speed, so the resultant force decreases',['Its weight decreases as it falls','Gravity weakens near the ground','Its mass increases'],'Resultant = weight − drag, and drag grows with speed.'],['A skydiver opens her parachute at terminal velocity. What happens next?','She decelerates until a new, lower terminal velocity is reached',['She stops instantly','She accelerates upwards forever','Her speed stays the same'],'Drag suddenly exceeds weight, so the resultant force is upwards until drag falls back to equal weight.'],['Which factor does not affect the drag on a car?','The car’s mass',['The car’s speed','The car’s shape','The density of the air'],'Drag depends on speed, shape (cross-sectional area) and the fluid, not mass.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about how drag changes with speed.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 7. Work, energy and power ======================= */
labChapter({id:'p-energy',unit:'m3',year:1,num:7,title:'Work, energy and power',blurb:'Work done, kinetic and potential energy, power and efficiency',spec:'3.3',
defs:[['Work done','The force multiplied by the distance moved in the direction of the force.'],['Joule (J)','The work done when a force of 1 N moves its point of application 1 m in the direction of the force.'],['Principle of conservation of energy','Energy cannot be created or destroyed; it can only be transferred from one form to another, so the total energy of a closed system is constant.'],['Power','The rate of doing work (or the rate of energy transfer).'],['Watt (W)','A rate of energy transfer of 1 joule per second.'],['Efficiency','The useful energy output divided by the total energy input, often as a percentage.']],
learn:[
 {t:'note',h:'Work done',b:T`<p>Work is done when a force moves its point of application. Only the component of the force along the motion does work.</p>`},
 {t:'formula',name:'Work done by a force',ref:'work',where:T`$\theta$ is the angle between the force and the direction of motion.`},
 {t:'formula',name:'Kinetic energy',ref:'ek'},{t:'formula',name:'Change in gravitational potential energy',ref:'ep'},
 {t:'worked',h:'Worked example: energy conservation',q:'A ball is dropped from 5.0 m. Ignoring air resistance, find its speed just before landing.',steps:[['Energy transfer',T`$mgh = \tfrac{1}{2}mv^2$, so the mass cancels.`],['Rearrange',T`$v = \sqrt{2gh} = \sqrt{2 \times 9.81 \times 5.0}$`],['Answer','$v = 9.9$ m s⁻¹']]},
 {t:'note',h:'Power and efficiency',b:T`<p>Power is the rate of doing work, $P = \dfrac{W}{t}$. For a vehicle moving at constant speed against a resistive force, $P = Fv$.</p>`},
 {t:'formula',name:'Power',ref:'power'},{t:'formula',name:'Power and velocity',ref:'Pfv'},{t:'formula',name:'Efficiency',ref:'eff'},
 {t:'trap',b:'With friction, mechanical energy is not conserved: the work done against friction is transferred to thermal energy. Total energy is still conserved.'}
],
types:[
 bankType('energy'),
 {id:'work',name:'Work done by a force',marks:2,quick:true,booklet:['work'],gen(r){
  const F=r.int(10,500),x=r.real(1,40,1),a=r.pick([0,0,20,25,30,40,45,60]),W=F*x*Math.cos(a*D);
  return {q:T`A force of ${F} N pulls a sledge ${x} m along level ground${a?T`. The force acts at ${a}° above the horizontal`:', in the direction of motion'}. Calculate the work done by the force.`,a:ans(W,'J'),hint:'Only the component along the motion does work.',
   steps:[['Equation',T`$W = Fx\cos\theta$`],['Answer',T`$W = ${F} \times ${x}${a?T` \times \cos ${a}°`:''} = ${n(W)}$ J`]]};
 }},
 {id:'ek',name:'Kinetic energy',marks:1,quick:true,booklet:['ek'],gen(r){
  const m=r.pick([0.06,0.15,0.4,2,60,75,900,1200]),v=r.int(2,35),E=0.5*m*v*v;
  if(r.chance(.6))return {q:T`Calculate the kinetic energy of a ${m} kg object moving at ${v} m s⁻¹.`,a:ans(E,'J'),hint:'Ek = ½mv².',steps:[['Kinetic energy',T`$\tfrac{1}{2}(${m})(${v})^2 = ${n(E)}$ J`]]};
  return {q:T`An object of mass ${m} kg has $${n(E)}$ J of kinetic energy. What is its speed?`,a:ans(v,'m s⁻¹'),hint:'Rearrange Ek = ½mv² for v.',steps:[['Rearrange',T`$v = \sqrt{\dfrac{2E_\mathrm{k}}{m}} = \sqrt{\dfrac{2 \times ${n(E)}}{${m}}}$`],['Answer',T`$v = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'conservation',name:'Conservation of energy',marks:3,booklet:['ek','ep'],gen(r){
  const h=r.real(0.5,25,1),u=r.chance(.5)?0:r.int(1,8),v=Math.sqrt(u*u+2*g*h);
  return {q:T`A roller-coaster car ${u?`moving at ${u} m s⁻¹ `:'starting from rest '}descends a vertical height of ${h} m. Ignoring friction, find its speed at the bottom.`,a:ans(v,'m s⁻¹'),hint:'Loss of Ep = gain of Ek. The mass cancels.',
   steps:[['Energy equation',T`$\tfrac{1}{2}mu^2 + mgh = \tfrac{1}{2}mv^2$`],['Cancel m',T`$v^2 = ${u}^2 + 2(9.81)(${h}) = ${n(v*v)}$`],['Answer',T`$v = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'friction',name:'Energy with resistive forces',marks:3,booklet:['ek','ep','work'],gen(r){
  const m=r.int(20,90),h=r.int(3,30),v=r.real(3,Math.sqrt(2*g*h)*0.9,1),Ep=m*g*h,Ek=0.5*m*v*v,L=r.int(Math.ceil(h*1.5),h*4),F=(Ep-Ek)/L;
  return {q:T`A ${m} kg skier starts from rest and descends a vertical height of ${h} m along a ${L} m slope, reaching ${v} m s⁻¹ at the bottom. Calculate the average resistive force.`,a:ans(F,'N'),hint:'Work done against resistance = loss of Ep − gain in Ek.',
   steps:[['Loss of Ep',T`$mgh = ${m} \times 9.81 \times ${h} = ${n(Ep)}$ J`],['Gain of Ek',T`$\tfrac{1}{2}(${m})(${v})^2 = ${n(Ek)}$ J`],['Work against resistance',T`$${n(Ep)} - ${n(Ek)} = ${n(Ep-Ek)}$ J`],['Force',T`$F = \dfrac{${n(Ep-Ek)}}{${L}} = ${n(F)}$ N`]]};
 }},
 {id:'power',name:'Power',marks:2,quick:true,booklet:['power','Pfv'],gen(r){
  if(r.chance(.5)){const m=r.int(40,90),h=r.int(3,20),t=r.real(3,20,1),P=m*g*h/t;return {q:T`A ${m} kg student runs up stairs of vertical height ${h} m in ${t} s. Calculate the useful power developed.`,a:ans(P,'W'),hint:'Power = work done ÷ time, and work done = mgh.',steps:[['Work done',T`$mgh = ${n(m*g*h)}$ J`],['Power',T`$P = \dfrac{${n(m*g*h)}}{${t}} = ${n(P)}$ W`]]};}
  const F=r.int(200,4000),v=r.int(5,35),P=F*v;
  return {q:T`A car moves at a constant ${v} m s⁻¹ against a total resistive force of ${F} N. What power must the engine provide?`,a:ans(P,'W'),hint:'At constant speed, driving force = resistive force. Use P = Fv.',steps:[['Driving force',T`$F = ${F}$ N (constant speed)`],['Power',T`$P = Fv = ${F} \times ${v} = ${n(P)}$ W`]]};
 }},
 {id:'efficiency',name:'Efficiency',marks:2,quick:true,booklet:['eff'],gen(r){
  const Pin=r.int(2,40)*50,eff=r.int(15,90),m=r.int(5,200),h=r.int(2,20),E=m*g*h,t=E/(Pin*eff/100);
  if(r.chance(.5))return {q:T`A motor takes in ${Pin} W and lifts a ${m} kg load ${h} m in ${n(t)} s. Calculate its efficiency.`,a:ans(eff,'%'),hint:'Useful output = mgh; total input = power × time.',steps:[['Useful output',T`$mgh = ${n(E)}$ J`],['Input',T`$${Pin} \times ${n(t)} = ${n(Pin*t)}$ J`],['Efficiency',T`$\dfrac{${n(E)}}{${n(Pin*t)}} \times 100\% = ${n(eff)}\%$`]]};
  return {q:T`A motor of efficiency ${eff}% has an input power of ${Pin} W. What is its useful output power?`,a:ans(Pin*eff/100,'W'),hint:'Useful output = efficiency × input.',steps:[['Output',T`$${eff/100} \times ${Pin} = ${n(Pin*eff/100)}$ W`]]};
 }},
 defsType()
]});

/* ======================= 8. Materials ======================= */
labChapter({id:'p-materials',unit:'m3',year:1,num:8,title:'Materials',blurb:'Hooke’s law, elastic potential energy, stress, strain and the Young modulus',spec:'3.4',
defs:[['Hooke’s law','The extension of a spring is directly proportional to the force applied, up to the limit of proportionality.'],['Force constant','The force per unit extension of a spring.'],['Elastic deformation','Deformation in which the object returns to its original shape when the force is removed.'],['Plastic deformation','Permanent deformation: the object does not return to its original shape when the force is removed.'],['Tensile stress','The force per unit cross-sectional area.'],['Tensile strain','The extension divided by the original length.'],['Young modulus','Tensile stress divided by tensile strain, within the limit of proportionality.'],['Ultimate tensile strength','The maximum tensile stress a material can withstand before breaking.']],
learn:[
 {t:'note',h:'Springs',b:T`<p>Up to the limit of proportionality, extension is proportional to force: $F = kx$. The area under a force–extension graph is the work done, which is stored as elastic potential energy.</p>`},
 {t:'formula',name:'Hooke’s law',ref:'hooke'},{t:'formula',name:'Elastic potential energy',ref:'elastic'},
 {t:'note',h:'Springs in series and parallel',b:T`<p>Two identical springs in <b>series</b> stretch twice as much: combined $k$ halves. In <b>parallel</b> they share the load: combined $k$ doubles. In general $\dfrac{1}{k} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$ in series and $k = k_1 + k_2$ in parallel.</p>`},
 {t:'note',h:'Stress, strain and the Young modulus',b:T`<p>Stress and strain describe a material rather than one sample. The Young modulus is the gradient of the linear part of a stress–strain graph.</p>`},
 {t:'formula',name:'Stress',ref:'stress'},{t:'formula',name:'Strain',ref:'strain'},{t:'formula',name:'Young modulus',ref:'young'},
 {t:'worked',h:'Worked example: Young modulus',q:'A 2.0 m wire of cross-sectional area 4.0 × 10⁻⁷ m² stretches 1.0 mm under a 40 N load. Find the Young modulus.',steps:[['Stress',T`$\dfrac{40}{4.0 \times 10^{-7}} = 1.0 \times 10^{8}$ Pa`],['Strain',T`$\dfrac{1.0 \times 10^{-3}}{2.0} = 5.0 \times 10^{-4}$`],['Young modulus',T`$\dfrac{1.0 \times 10^{8}}{5.0 \times 10^{-4}} = 2.0 \times 10^{11}$ Pa`]]},
 {t:'note',h:'Types of material',b:T`<p><b>Ductile</b> materials (copper) can be drawn into wires and show lots of plastic deformation. <b>Brittle</b> materials (glass, ceramics) break with little or no plastic deformation. <b>Polymeric</b> materials: rubber shows a hysteresis loop; polythene stretches plastically.</p>`},
 {t:'exam',b:'In the Young modulus practical, use a long thin wire and measure the diameter in several places with a micrometer. The diameter usually has the largest percentage uncertainty, and it is squared.'}
],
types:[
 bankType('materials'),
 {id:'hooke',name:'Hooke’s law',marks:2,quick:true,booklet:['hooke'],gen(r){
  const k=r.int(10,400),x=r.real(0.01,0.25,3),F=k*x,which=r.int(0,2);
  const qs=[[T`A spring of force constant ${k} N m⁻¹ is stretched by ${x} m. What force is applied?`,ans(F,'N'),T`$F = kx = ${k} \times ${x} = ${n(F)}$ N`],
   [T`A force of ${n(F)} N stretches a spring by ${x} m. Find the force constant.`,ans(k,'N m⁻¹'),T`$k = \dfrac{F}{x} = \dfrac{${n(F)}}{${x}} = ${n(k)}$ N m⁻¹`],
   [T`A spring has force constant ${k} N m⁻¹. What extension does a ${n(F)} N load cause?`,ans(x,'m'),T`$x = \dfrac{F}{k} = \dfrac{${n(F)}}{${k}} = ${n(x)}$ m`]];
  return {q:qs[which][0],a:qs[which][1],hint:'F = kx. Keep extension in metres.',steps:[['Hooke’s law',qs[which][2]]]};
 }},
 {id:'epe',name:'Elastic potential energy',marks:2,booklet:['elastic'],gen(r){
  const k=r.int(20,600),x=r.real(0.02,0.3,2),E=0.5*k*x*x;
  if(r.chance(.5))return {q:T`A spring of force constant ${k} N m⁻¹ is stretched by ${x} m. How much elastic potential energy does it store?`,a:ans(E,'J'),hint:'E = ½kx².',steps:[['Energy',T`$\tfrac{1}{2}(${k})(${x})^2 = ${n(E)}$ J`]]};
  const m=r.real(0.01,0.2,2),v=Math.sqrt(2*E/m);
  return {q:T`A toy launcher spring (k = ${k} N m⁻¹) is compressed by ${x} m and fires a ${m} kg ball. Assuming all the elastic energy becomes kinetic energy, find the launch speed.`,a:ans(v,'m s⁻¹'),hint:'½kx² = ½mv².',steps:[['Stored energy',T`$\tfrac{1}{2}kx^2 = ${n(E)}$ J`],['Speed',T`$v = \sqrt{\dfrac{2 \times ${n(E)}}{${m}}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'combine',name:'Springs in series and parallel',marks:2,quick:true,gen(r){
  const k1=r.int(10,80)*5,k2=r.int(10,80)*5,ser=r.chance(.5),k=ser?k1*k2/(k1+k2):k1+k2;
  return {q:T`Springs with force constants ${k1} N m⁻¹ and ${k2} N m⁻¹ are joined in ${ser?'series':'parallel'}. What is the combined force constant?`,a:ans(k,'N m⁻¹'),hint:ser?'In series: 1/k = 1/k₁ + 1/k₂.':'In parallel: k = k₁ + k₂.',
   steps:[['Rule',ser?T`$\dfrac{1}{k} = \dfrac{1}{${k1}} + \dfrac{1}{${k2}}$`:T`$k = ${k1} + ${k2}$`],['Answer',T`$k = ${n(k)}$ N m⁻¹`]]};
 }},
 {id:'stress-strain',name:'Stress and strain',marks:2,booklet:['stress','strain'],gen(r){
  const d=r.real(0.2,1.2,2),A=Math.PI*(d*1e-3)**2/4,F=r.int(10,200),L=r.real(0.5,3,1),x=r.real(0.2,4,1)*1e-3;
  return {q:T`A wire of diameter ${d} mm and length ${L} m extends by ${n(x*1000,2)} mm under a load of ${F} N. Calculate (a) the stress and (b) the strain.`,
   parts:[{label:'(a)',a:ans(F/A,'Pa')},{label:'(b)',a:ans(x/L,'')}],hint:'Area = πd²/4 with d in metres. Strain has no unit.',booklet:['areaCircle'],
   steps:[['Area',T`$A = \dfrac{\pi(${d} \times 10^{-3})^2}{4} = ${n(A)}$ m²`],['Stress',T`$\sigma = \dfrac{${F}}{${n(A)}} = ${n(F/A)}$ Pa`],['Strain',T`$\varepsilon = \dfrac{${n(x)}}{${L}} = ${n(x/L)}$`]]};
 }},
 {id:'young',name:'The Young modulus',marks:3,booklet:['stress','strain','young'],gen(r){
  const mat=r.pick([['steel',2.0e11],['copper',1.2e11],['brass',1.0e11],['aluminium',7.0e10]]),A=r.real(1,9,1)*1e-7,L=r.real(1,3,1),F=r.int(20,120),x=F*L/(A*mat[1]);
  return {q:T`A ${mat[0]} wire of length ${L} m and cross-sectional area $${n(A)}$ m² extends by $${n(x)}$ m when a load of ${F} N is applied. Calculate the Young modulus.`,a:ans(mat[1],'Pa'),hint:'E = stress ÷ strain = (F/A) ÷ (x/L).',
   steps:[['Stress',T`$\dfrac{${F}}{${n(A)}} = ${n(F/A)}$ Pa`],['Strain',T`$\dfrac{${n(x)}}{${L}} = ${n(x/L)}$`],['Young modulus',T`$E = \dfrac{${n(F/A)}}{${n(x/L)}} = ${n(mat[1])}$ Pa`]]};
 }},
 {id:'materials-type',name:'Ductile, brittle and polymeric',marks:1,quick:true,gen(r){
  const list=[['Which material is brittle?','Glass',['Copper','Rubber','Polythene'],'It fractures with almost no plastic deformation.'],['Which material is ductile?','Copper',['Glass','Cast iron','Ceramic'],'It can be drawn into wires: it shows lots of plastic deformation.'],['What does the area inside a rubber band’s loading–unloading loop represent?','Energy transferred to thermal energy per unit volume (hysteresis)',['The Young modulus','The elastic potential energy stored','The breaking stress'],'Rubber returns less energy when unloaded than was stored when loaded.'],['What is the limit of proportionality?','The point beyond which force is no longer proportional to extension',['The point where the wire breaks','The maximum stress of the material','The point where deformation becomes elastic'],'Beyond it the force–extension graph curves.'],['What does the gradient of the linear part of a stress–strain graph give?','The Young modulus',['The force constant','The ultimate tensile strength','The elastic potential energy'],'E = stress/strain.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about how much plastic deformation each material shows.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 9. Newton's laws and momentum ======================= */
labChapter({id:'p-momentum',unit:'m3',year:1,num:9,title:'Newton’s laws and momentum',blurb:'Newton’s three laws, momentum, impulse and collisions',spec:'3.5',
defs:[['Newton’s first law','An object remains at rest or moves at constant velocity unless acted on by a resultant force.'],['Newton’s second law','The resultant force on an object is directly proportional to its rate of change of momentum, and acts in the same direction.'],['Newton’s third law','When two objects interact, they exert equal and opposite forces on each other, of the same type.'],['Linear momentum','The product of an object’s mass and velocity.'],['Impulse','The product of a force and the time for which it acts, equal to the change in momentum.'],['Principle of conservation of momentum','For a closed system, the total momentum before an interaction equals the total momentum after it.'],['Perfectly elastic collision','A collision in which kinetic energy is conserved.']],
learn:[
 {t:'note',h:'Newton’s laws',b:T`<p><b>First:</b> no resultant force means no change in velocity. <b>Second:</b> $F = \dfrac{\Delta p}{\Delta t}$, which becomes $F = ma$ for constant mass. <b>Third:</b> forces come in pairs that are equal, opposite, of the same type and act on <b>different</b> objects.</p>`},
 {t:'formula',name:'Momentum',ref:'mom'},{t:'formula',name:'Newton’s second law',ref:'Fdp'},
 {t:'note',h:'Impulse',b:T`<p>Impulse $= F\Delta t = \Delta p$. It equals the area under a force–time graph. Crumple zones and airbags increase the collision time, so the force needed for the same change in momentum is smaller.</p>`},
 {t:'note',h:'Collisions and explosions',b:T`<p>Momentum is conserved in all collisions when no external force acts. Kinetic energy is conserved only in <b>perfectly elastic</b> collisions; in inelastic collisions some is transferred to heat and sound.</p>`},
 {t:'worked',h:'Worked example: objects sticking together',q:'A 2.0 kg trolley at 3.0 m s⁻¹ hits a stationary 1.0 kg trolley and they stick. Find their common velocity.',steps:[['Momentum before',T`$2.0 \times 3.0 + 0 = 6.0$ kg m s⁻¹`],['Momentum after',T`$(2.0 + 1.0)v$`],['Conservation',T`$3.0v = 6.0 \Rightarrow v = 2.0$ m s⁻¹`]]},
 {t:'trap',b:'Momentum is a vector. Give one direction a positive sign: an object bouncing back has a change of velocity of v − (−u) = v + u.'}
],
types:[
 bankType('momentum'),
 {id:'momentum',name:'Momentum',marks:1,quick:true,booklet:['mom'],gen(r){
  const m=r.pick([0.05,0.16,0.45,1.5,65,80,1100,1500]),v=r.int(2,40),p=m*v;
  return {q:T`Calculate the momentum of a ${m} kg object moving at ${v} m s⁻¹.`,a:ans(p,'kg m s⁻¹'),hint:'p = mv.',steps:[['Momentum',T`$p = ${m} \times ${v} = ${n(p)}$ kg m s⁻¹`]]};
 }},
 {id:'impulse',name:'Impulse and force',marks:3,booklet:['Fdp','mom'],gen(r){
  const m=r.pick([0.05,0.06,0.16,0.43,0.6]),u=r.int(5,30),v=r.int(3,25),t=r.pick([0.005,0.01,0.02,0.05,0.1]),dp=m*(u+v),F=dp/t;
  return {q:T`A ${m} kg ball travelling at ${u} m s⁻¹ hits a wall and rebounds at ${v} m s⁻¹ along the same line. Contact lasts ${t} s. Find (a) the change in momentum and (b) the average force on the ball.`,
   parts:[{label:'(a)',a:ans(dp,'kg m s⁻¹')},{label:'(b)',a:ans(F,'N')}],hint:'Take the rebound direction as positive: the velocity changes from −u to +v.',
   steps:[['Change in velocity',T`$${v} - (-${u}) = ${u+v}$ m s⁻¹`],['Change in momentum',T`$${m} \times ${u+v} = ${n(dp)}$ kg m s⁻¹`],['Force',T`$F = \dfrac{\Delta p}{\Delta t} = \dfrac{${n(dp)}}{${t}} = ${n(F)}$ N`]]};
 }},
 {id:'stick',name:'Collisions: objects that stick',marks:3,booklet:['mom'],gen(r){
  const m1=r.real(0.5,5,1),m2=r.real(0.5,5,1),u1=r.int(2,12),u2=r.chance(.5)?0:-r.int(1,8),v=(m1*u1+m2*u2)/(m1+m2);
  return {q:T`A ${m1} kg trolley moving at ${u1} m s⁻¹ collides with a ${m2} kg trolley ${u2?`moving at ${-u2} m s⁻¹ in the opposite direction`:'at rest'}. They stick together. Find their velocity after the collision (positive in the first trolley’s direction).`,a:ans(v,'m s⁻¹'),hint:'Total momentum before = total momentum after. Opposite directions have opposite signs.',
   steps:[['Before',T`$${m1}(${u1}) + ${m2}(${u2}) = ${n(m1*u1+m2*u2)}$ kg m s⁻¹`],['After',T`$(${m1} + ${m2})v$`],['Solve',T`$v = \dfrac{${n(m1*u1+m2*u2)}}{${n(m1+m2)}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'explosion',name:'Explosions and recoil',marks:2,quick:true,booklet:['mom'],gen(r){
  const M=r.real(1.5,6,1),m=r.pick([0.005,0.01,0.02,0.05]),v=r.int(150,900),V=m*v/M;
  return {q:T`A ${M} kg rifle fires a ${m} kg bullet at ${v} m s⁻¹. Find the recoil speed of the rifle.`,a:ans(V,'m s⁻¹'),hint:'Total momentum before = 0, so the two momenta are equal and opposite.',
   steps:[['Before','Total momentum = 0'],['After',T`$${m} \times ${v} = ${M}V$`],['Recoil',T`$V = ${n(V)}$ m s⁻¹ backwards`]]};
 }},
 {id:'elastic',name:'Elastic or inelastic?',marks:3,booklet:['ek','mom'],gen(r){
  const m1=r.int(1,4),m2=r.int(1,4),u1=r.int(3,8),v=m1*u1/(m1+m2),Eb=0.5*m1*u1*u1,Ea=0.5*(m1+m2)*v*v;
  return {q:T`A ${m1} kg ball at ${u1} m s⁻¹ hits a stationary ${m2} kg ball and they move off together at ${n(v)} m s⁻¹. Calculate the kinetic energy lost.`,a:ans(Eb-Ea,'J'),hint:'Find the total kinetic energy before and after.',
   steps:[['Before',T`$\tfrac{1}{2}(${m1})(${u1})^2 = ${n(Eb)}$ J`],['After',T`$\tfrac{1}{2}(${m1+m2})(${n(v)})^2 = ${n(Ea)}$ J`],['Lost',T`$${n(Eb-Ea)}$ J, so the collision is inelastic`]]};
 }},
 {id:'force-time',name:'Area under a force–time graph',marks:2,gen(r){
  const F=r.int(20,400),t=r.pick([0.02,0.05,0.1,0.2,0.4]),m=r.pick([0.2,0.5,1,2,5]),dp=0.5*F*t;
  const fig=MX.plotSVG({w:320,h:210,view:[0,t*1.25,0,F*1.25],stepX:t/4,stepY:F/4,xLabel:'t / s',yLabel:'F / N',segs:[[0,0,t/2,F,'red'],[t/2,F,t,0,'red']]});
  return {q:T`The graph shows the force on a ${m} kg object, initially at rest, during an impact. Find the speed of the object afterwards.`,fig,a:ans(dp/m,'m s⁻¹'),hint:'Impulse = area under the graph = change in momentum.',
   steps:[['Area (triangle)',T`$\tfrac{1}{2} \times ${t} \times ${F} = ${n(dp)}$ N s`],['Change in momentum',T`$\Delta p = ${n(dp)}$ kg m s⁻¹`],['Speed',T`$v = \dfrac{${n(dp)}}{${m}} = ${n(dp/m)}$ m s⁻¹`]]};
 }},
 {id:'third-law',name:'Newton’s third law pairs',marks:1,quick:true,gen(r){
  const list=[['A book rests on a table. What is the Newton’s third law partner of the book’s weight?','The gravitational pull of the book on the Earth',['The normal contact force from the table on the book','The friction on the book','The weight of the table'],'Third-law pairs are the same type of force (gravitational) and act on different objects.'],['A swimmer pushes water backwards. What is the third-law pair?','The water pushes the swimmer forwards',['The swimmer’s weight','Drag on the swimmer','The water’s upthrust'],'Equal and opposite forces of the same type on different objects.'],['Which statement about a Newton’s third law pair is false?','They act on the same object',['They are equal in size','They are opposite in direction','They are the same type of force'],'They always act on different objects, so they never cancel.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Third-law pairs: same type, equal, opposite, different objects.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});
})();
