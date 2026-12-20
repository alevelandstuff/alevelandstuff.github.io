/* Physics Lab · Module 5: Newtonian world and astrophysics. */
(function(){
'use strict';
const {sci,ans,mc}=LK,{defsType,bankType,T,C}=PH;
const D=Math.PI/180,PI=Math.PI;
const n=(v,k=3)=>sci(v,k);
const {G,k:kB,R:Rgas,NA}=C;

/* ======================= 16. Thermal physics ======================= */
labChapter({id:'p-thermal',unit:'m5',year:2,num:16,title:'Thermal physics',blurb:'Temperature, internal energy, specific heat capacity and specific latent heat',spec:'5.1.1–5.1.3',
defs:[['Thermal equilibrium','A state in which there is no net transfer of thermal energy between objects, because they are at the same temperature.'],['Absolute zero','The lowest possible temperature, 0 K, at which particles have minimum internal energy.'],['Internal energy','The sum of the randomly distributed kinetic and potential energies of the particles in a system.'],['Specific heat capacity','The energy required per unit mass to change the temperature by 1 K (or 1 °C).'],['Specific latent heat','The energy required to change the phase of unit mass of a substance at constant temperature.'],['Specific latent heat of fusion','The energy required to change unit mass of a substance from solid to liquid at constant temperature.'],['Specific latent heat of vaporisation','The energy required to change unit mass of a substance from liquid to gas at constant temperature.']],
learn:[
 {t:'note',h:'Temperature',b:T`<p>Thermal energy flows from hotter to colder objects until they reach thermal equilibrium. The absolute (kelvin) scale starts at absolute zero: $T/\mathrm{K} = \theta/°\mathrm{C} + 273$. A temperature <i>change</i> is the same in K and °C.</p>`},
 {t:'note',h:'Internal energy and phase changes',b:T`<p>Internal energy = random kinetic energy + potential energy of the particles. Heating a substance without changing phase raises the kinetic energy (temperature). During a phase change the temperature stays constant: the energy increases the <b>potential</b> energy as bonds are broken.</p><p>Kinetic model: solids vibrate about fixed positions; liquids move past each other; gases move randomly at high speed with negligible forces between them (except in collisions).</p>`},
 {t:'formula',name:'Specific heat capacity',ref:'shc'},{t:'formula',name:'Specific latent heat',ref:'slh'},
 {t:'worked',h:'Worked example: ice to water',q:'How much energy turns 0.20 kg of ice at 0 °C into water at 30 °C? (L = 3.34 × 10⁵ J kg⁻¹, c = 4200 J kg⁻¹ K⁻¹)',steps:[['Melting',T`$mL = 0.20 \times 3.34 \times 10^{5} = 6.68 \times 10^{4}$ J`],['Warming',T`$mc\Delta\theta = 0.20 \times 4200 \times 30 = 2.52 \times 10^{4}$ J`],['Total',T`$9.2 \times 10^{4}$ J`]]},
 {t:'exam',b:'In an electrical method for c, the energy supplied is VIt. Insulate the block to reduce losses; heat losses make the calculated c too large.'}
],
types:[
 bankType('thermal'),
 {id:'kelvin',name:'Celsius and kelvin',marks:1,quick:true,gen(r){
  const t=r.int(-200,400),toK=r.chance(.5);
  return toK?{q:T`Convert ${t} °C to kelvin.`,a:{type:'num',value:t+273,tol:0.5,show:String(t+273)+'\\ \\mathrm{K}'},hint:'Add 273.',steps:[['Convert',T`$${t} + 273 = ${t+273}$ K`]]}
   :{q:T`Convert ${t+273} K to degrees Celsius.`,a:{type:'num',value:t,tol:0.5,show:String(t)+'\\ °\\mathrm{C}'},hint:'Subtract 273.',steps:[['Convert',T`$${t+273} - 273 = ${t}$ °C`]]};
 }},
 {id:'shc',name:'Specific heat capacity',marks:2,quick:true,booklet:['shc'],gen(r){
  const mat=r.pick([['water',4200],['aluminium',900],['copper',390],['iron',450],['oil',2000]]),m=r.real(0.1,3,1),dT=r.int(5,80),E=m*mat[1]*dT,w=r.int(0,1);
  if(w===0)return {q:T`How much energy raises the temperature of ${m} kg of ${mat[0]} (c = ${mat[1]} J kg⁻¹ K⁻¹) by ${dT} K?`,a:ans(E,'J'),hint:'E = mcΔθ.',steps:[['Energy',T`$E = ${m} \times ${mat[1]} \times ${dT} = ${n(E)}$ J`]]};
  return {q:T`${n(E)} J raises the temperature of a ${m} kg block by ${dT} K. Calculate the specific heat capacity of its material.`,a:ans(mat[1],'J kg⁻¹ K⁻¹'),hint:'c = E/(mΔθ).',steps:[['Rearrange',T`$c = \dfrac{E}{m\Delta\theta} = \dfrac{${n(E)}}{${m} \times ${dT}} = ${n(mat[1])}$ J kg⁻¹ K⁻¹`]]};
 }},
 {id:'electrical',name:'Electrical heating experiments',marks:3,booklet:['shc','WVIt'],gen(r){
  const V=r.pick([6,9,12]),I=r.real(1.5,4,1),t=r.int(3,15)*60,m=r.pick([0.5,1]),c=r.pick([390,450,900]),dT=V*I*t/(m*c);
  return {q:T`A heater connected to ${V} V draws ${I} A for ${t/60} minutes, warming a ${m} kg metal block by ${n(dT)} K. Assuming no heat losses, calculate the specific heat capacity of the metal.`,a:ans(c,'J kg⁻¹ K⁻¹'),hint:'Energy supplied = VIt.',
   steps:[['Energy supplied',T`$VIt = ${V} \times ${I} \times ${t} = ${n(V*I*t)}$ J`],['SHC',T`$c = \dfrac{${n(V*I*t)}}{${m} \times ${n(dT)}} = ${n(c)}$ J kg⁻¹ K⁻¹`],['Note','Heat losses would make this value larger than the true value.']]};
 }},
 {id:'slh',name:'Specific latent heat',marks:2,quick:true,booklet:['slh'],gen(r){
  const fus=r.chance(.5),L=fus?3.34e5:2.26e6,m=r.real(0.05,2,2),E=m*L;
  return {q:T`How much energy is needed to ${fus?'melt':'boil away'} ${m} kg of ${fus?'ice at 0 °C':'water at 100 °C'}? (Specific latent heat of ${fus?'fusion':'vaporisation'} = $${n(L)}$ J kg⁻¹)`,a:ans(E,'J'),hint:'E = mL. The temperature does not change.',steps:[['Energy',T`$E = mL = ${m} \times ${n(L)} = ${n(E)}$ J`]]};
 }},
 {id:'mixing',name:'Mixtures and combined heating',marks:3,booklet:['shc','slh'],gen(r){
  const m=r.real(0.05,0.5,2),dT=r.int(10,60),E=m*3.34e5+m*4200*dT;
  return {q:T`Calculate the energy needed to turn ${m} kg of ice at 0 °C into water at ${dT} °C. (Specific latent heat of fusion = $3.34 \times 10^{5}$ J kg⁻¹; c of water = 4200 J kg⁻¹ K⁻¹.)`,a:ans(E,'J'),hint:'Melt first (mL), then warm (mcΔθ).',
   steps:[['Melt',T`$${m} \times 3.34 \times 10^{5} = ${n(m*3.34e5)}$ J`],['Warm',T`$${m} \times 4200 \times ${dT} = ${n(m*4200*dT)}$ J`],['Total',T`$${n(E)}$ J`]]};
 }},
 {id:'phase',name:'Phase changes and internal energy',marks:1,quick:true,gen(r){
  const list=[['While a solid melts at constant temperature, what happens to its particles?','Their potential energy increases; their mean kinetic energy stays the same',['Their kinetic energy increases','Their potential energy decreases','Both energies stay the same'],'Energy breaks bonds (raises potential energy) without raising temperature.'],['What is internal energy?','The sum of the random kinetic and potential energies of the particles',['The kinetic energy of the whole object','The temperature of the object','The energy stored in chemical bonds only'],'It is a property of the particles, not of the object’s overall motion.'],['Two objects are in thermal equilibrium. What must be true?','They are at the same temperature',['They have the same internal energy','They have the same mass','They are both at 0 °C'],'No net thermal energy flows between objects at the same temperature.'],['Why does a temperature–time graph have flat sections when ice is heated to steam?','The temperature is constant during phase changes',['The heater turns off','Water cannot absorb energy','The specific heat capacity becomes zero'],'Energy goes into potential energy during melting and boiling.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Temperature measures the mean random kinetic energy.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 17. Ideal gases ======================= */
labChapter({id:'p-gases',unit:'m5',year:2,num:17,title:'Ideal gases',blurb:'The mole, the gas laws, pV = nRT, kinetic theory and molecular speeds',spec:'5.1.4',
defs:[['Avogadro constant','The number of particles in one mole of a substance, 6.02 × 10²³ mol⁻¹.'],['Mole','The amount of substance containing 6.02 × 10²³ particles.'],['Boyle’s law','For a fixed mass of gas at constant temperature, pressure is inversely proportional to volume.'],['Ideal gas','A gas that obeys pV = nRT at all pressures and temperatures, as described by the assumptions of kinetic theory.'],['Root mean square speed','The square root of the mean of the squares of the speeds of the particles.'],['Boltzmann constant','The molar gas constant divided by the Avogadro constant, k = R/N_A.']],
learn:[
 {t:'note',h:'Kinetic theory assumptions',b:T`<ul><li>A large number of molecules move rapidly and randomly.</li><li>The volume of the molecules is negligible compared with the volume of the gas.</li><li>Collisions are perfectly elastic and take negligible time.</li><li>There are no forces between molecules except during collisions.</li></ul><p>Pressure comes from molecules changing momentum when they hit the container walls.</p>`},
 {t:'formula',name:'Ideal gas equation',ref:'gas',where:T`$n$ = number of moles, $N$ = number of molecules, $T$ in kelvin.`},
 {t:'note',h:'The gas laws',b:T`<p>For a fixed mass of gas: Boyle’s law $pV = $ constant (constant $T$); $\dfrac{p}{T} = $ constant (constant $V$). Combined: $\dfrac{p_1V_1}{T_1} = \dfrac{p_2V_2}{T_2}$.</p>`},
 {t:'formula',name:'Pressure from kinetic theory',ref:'kinetic'},{t:'formula',name:'Mean kinetic energy of a molecule',ref:'meanKE'},
 {t:'worked',h:'Worked example: r.m.s. speed',q:'Find the r.m.s. speed of nitrogen molecules (mass 4.65 × 10⁻²⁶ kg) at 300 K.',steps:[['Equation',T`$\tfrac{1}{2}m\overline{c^2} = \tfrac{3}{2}kT \Rightarrow c_\mathrm{rms} = \sqrt{\dfrac{3kT}{m}}$`],['Substitute',T`$\sqrt{\dfrac{3 \times 1.38 \times 10^{-23} \times 300}{4.65 \times 10^{-26}}} = 517$ m s⁻¹`]]},
 {t:'trap',b:'Always use kelvin in gas calculations. Doubling the temperature in °C does not double the pressure.'}
],
types:[
 {id:'moles',name:'Moles and molecules',marks:1,quick:true,gen(r){
  const mol=r.real(0.2,8,1),N=mol*NA,to=r.chance(.5);
  return to?{q:T`How many molecules are in ${mol} mol of gas?`,a:ans(N,''),hint:'N = n × N_A.',steps:[['Molecules',T`$${mol} \times 6.02 \times 10^{23} = ${n(N)}$`]]}
   :{q:T`A sample contains $${n(N)}$ molecules. How many moles is this?`,a:ans(mol,'mol'),hint:'n = N ÷ N_A.',steps:[['Moles',T`$\dfrac{${n(N)}}{6.02 \times 10^{23}} = ${n(mol)}$ mol`]]};
 }},
 {id:'pvnrt',name:'pV = nRT',marks:2,booklet:['gas'],gen(r){
  const mol=r.real(0.1,5,1),Tc=r.int(-20,150),TK=Tc+273,V=r.real(1,50,1)*1e-3,p=mol*Rgas*TK/V,w=r.int(0,1);
  if(w===0)return {q:T`${mol} mol of an ideal gas at ${Tc} °C occupies $${n(V)}$ m³. Calculate its pressure.`,a:ans(p,'Pa'),hint:'Convert to kelvin, then p = nRT/V.',steps:[['Temperature',T`$T = ${TK}$ K`],['Pressure',T`$p = \dfrac{${mol} \times 8.31 \times ${TK}}{${n(V)}} = ${n(p)}$ Pa`]]};
  return {q:T`A gas at pressure $${n(p)}$ Pa and ${Tc} °C occupies $${n(V)}$ m³. How many moles of gas are there?`,a:ans(mol,'mol'),hint:'n = pV/(RT), with T in kelvin.',steps:[['Temperature',T`$T = ${TK}$ K`],['Moles',T`$n = \dfrac{${n(p)} \times ${n(V)}}{8.31 \times ${TK}} = ${n(mol)}$ mol`]]};
 }},
 {id:'gas-laws',name:'Gas laws (changing conditions)',marks:2,quick:true,gen(r){
  const kind=r.int(0,1);
  if(kind===0){const p1=r.int(80,200)*1000,V1=r.real(1,10,1),V2=r.real(0.5,12,1),p2=p1*V1/V2;return {q:T`A gas at $${n(p1)}$ Pa occupies ${V1} litres. It is compressed at constant temperature to ${V2} litres. Find the new pressure.`,a:ans(p2,'Pa'),hint:'Boyle’s law: p₁V₁ = p₂V₂.',steps:[['Boyle’s law',T`$${n(p1)} \times ${V1} = p_2 \times ${V2}$`],['Pressure',T`$p_2 = ${n(p2)}$ Pa`]]};}
  const p1=r.int(90,250)*1000,T1=r.int(0,40),T2=r.int(50,200),p2=p1*(T2+273)/(T1+273);
  return {q:T`A sealed rigid container of gas at $${n(p1)}$ Pa is heated from ${T1} °C to ${T2} °C. Find the new pressure.`,a:ans(p2,'Pa'),hint:'At constant volume, p/T is constant, with T in kelvin.',steps:[['Kelvin',T`$T_1 = ${T1+273}$ K, $T_2 = ${T2+273}$ K`],['Pressure',T`$p_2 = ${n(p1)} \times \dfrac{${T2+273}}{${T1+273}} = ${n(p2)}$ Pa`]]};
 }},
 {id:'meanke',name:'Mean kinetic energy of molecules',marks:2,quick:true,booklet:['Ekt'],gen(r){
  const Tc=r.int(-50,500),E=1.5*kB*(Tc+273);
  return {q:T`Calculate the mean kinetic energy of a molecule of an ideal gas at ${Tc} °C.`,a:ans(E,'J'),hint:'E = (3/2)kT with T in kelvin.',steps:[['Temperature',T`$T = ${Tc+273}$ K`],['Energy',T`$E = \tfrac{3}{2} \times 1.38 \times 10^{-23} \times ${Tc+273} = ${n(E)}$ J`]]};
 }},
 {id:'rms',name:'r.m.s. speed of molecules',marks:3,booklet:['meanKE'],gen(r){
  const gas=r.pick([['helium',6.64e-27],['oxygen',5.31e-26],['nitrogen',4.65e-26],['hydrogen',3.35e-27]]),T2=r.int(200,800),v=Math.sqrt(3*kB*T2/gas[1]);
  return {q:T`Calculate the r.m.s. speed of ${gas[0]} molecules (mass $${n(gas[1])}$ kg) at ${T2} K.`,a:ans(v,'m s⁻¹'),hint:'½mc² = (3/2)kT.',steps:[['Rearrange',T`$c_\mathrm{rms} = \sqrt{\dfrac{3kT}{m}}$`],['Answer',T`$\sqrt{\dfrac{3 \times 1.38 \times 10^{-23} \times ${T2}}{${n(gas[1])}}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'rms-calc',name:'r.m.s. from a set of speeds',marks:2,gen(r){
  const vs=[0,1,2,3].map(()=>r.int(2,9)*100),msq=vs.reduce((s,v)=>s+v*v,0)/4,rms=Math.sqrt(msq);
  return {q:T`Four molecules have speeds of ${vs.join(', ')} m s⁻¹. Calculate their r.m.s. speed.`,a:ans(rms,'m s⁻¹'),hint:'Square, take the mean, then square root.',steps:[['Mean square',T`$\dfrac{${vs.map(v=>v+'^2').join(' + ')}}{4} = ${n(msq)}$`],['r.m.s.',T`$\sqrt{${n(msq)}} = ${n(rms)}$ m s⁻¹`]]};
 }},
 {id:'kinetic-theory',name:'Kinetic theory',marks:1,quick:true,gen(r){
  const list=[['Which is an assumption of the kinetic model of an ideal gas?','Collisions between molecules are perfectly elastic',['Molecules attract each other strongly','Molecules occupy most of the container','Molecules all move at the same speed'],'Kinetic energy is conserved in collisions.'],['How does a gas exert pressure on its container?','Molecules change momentum when they collide with the walls, so the walls exert forces on them (and they on the walls)',['Molecules stick to the walls','Gravity pulls molecules onto the walls','The molecules repel the walls at a distance'],'Force = rate of change of momentum.'],['The kelvin temperature of a gas doubles. What happens to the mean kinetic energy of its molecules?','It doubles',['It halves','It quadruples','It stays the same'],'Mean KE ∝ T.'],['The kelvin temperature of a gas doubles. What happens to the r.m.s. speed?','It increases by a factor of √2',['It doubles','It quadruples','It stays the same'],'c_rms ∝ √T.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Mean KE ∝ T (kelvin).',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 18. Circular motion ======================= */
labChapter({id:'p-circular',unit:'m5',year:2,num:18,title:'Circular motion',blurb:'Radians, angular velocity, centripetal acceleration and force',spec:'5.2',
defs:[['Radian','The angle subtended at the centre of a circle by an arc equal in length to the radius.'],['Angular velocity','The rate of change of angle.'],['Centripetal force','The resultant force on an object moving in a circle, directed towards the centre.'],['Centripetal acceleration','The acceleration of an object moving in a circle, directed towards the centre.']],
learn:[
 {t:'note',h:'Radians and angular velocity',b:T`<p>$2\pi$ rad = 360°. Angular velocity $\omega$ is the angle turned per second.</p>`},
 {t:'formula',name:'Angular velocity',ref:'omega'},{t:'formula',name:'Linear and angular speed',ref:'vwr'},
 {t:'note',h:'Centripetal acceleration and force',b:T`<p>An object moving in a circle at constant speed is accelerating because its direction keeps changing. The acceleration (and resultant force) point towards the centre. The force does no work, so the speed stays constant.</p>`},
 {t:'formula',name:'Centripetal acceleration',ref:'centA'},{t:'formula',name:'Centripetal force',ref:'centF'},
 {t:'worked',h:'Worked example: a car on a bend',q:'A 1200 kg car rounds a bend of radius 50 m at 15 m s⁻¹. Find the friction force needed.',steps:[['Equation',T`$F = \dfrac{mv^2}{r}$`],['Answer',T`$F = \dfrac{1200 \times 15^2}{50} = 5400$ N towards the centre`]]},
 {t:'note',h:'Vertical circles and banking',b:T`<p>At the top of a vertical loop, weight and the contact force both point down: $mg + N = \dfrac{mv^2}{r}$. The minimum speed at the top is when $N = 0$: $v = \sqrt{gr}$. At the bottom: $N - mg = \dfrac{mv^2}{r}$.</p>`},
 {t:'trap',b:'Centripetal force is not an extra force: it is the resultant of the real forces (tension, friction, gravity, normal contact).'}
],
types:[
 bankType('circular'),
 {id:'radians',name:'Degrees and radians',marks:1,quick:true,gen(r){
  const d=r.pick([30,45,60,90,120,135,180,270,360,15,75]),toR=r.chance(.5),rad=d*D;
  return toR?{q:T`Convert ${d}° to radians.`,a:ans(rad,'rad'),hint:'Multiply by π/180.',steps:[['Convert',T`$${d} \times \dfrac{\pi}{180} = ${n(rad)}$ rad`]]}
   :{q:T`Convert $${n(rad)}$ rad to degrees.`,a:ans(d,'°'),hint:'Multiply by 180/π.',steps:[['Convert',T`$${n(rad)} \times \dfrac{180}{\pi} = ${d}°$`]]};
 }},
 {id:'omega',name:'Angular velocity',marks:2,quick:true,booklet:['omega','vwr'],gen(r){
  const T2=r.pick([0.2,0.5,2,4,10,60,3600]),w=2*PI/T2,rr=r.real(0.1,5,1);
  if(r.chance(.5))return {q:T`An object completes one revolution every ${T2} s. Calculate its angular velocity.`,a:ans(w,'rad s⁻¹'),hint:'ω = 2π/T.',steps:[['Angular velocity',T`$\omega = \dfrac{2\pi}{${T2}} = ${n(w)}$ rad s⁻¹`]]};
  return {q:T`A point ${rr} m from the centre of a wheel moves round once every ${T2} s. Calculate its linear speed.`,a:ans(w*rr,'m s⁻¹'),hint:'v = ωr.',steps:[['ω',T`$\dfrac{2\pi}{${T2}} = ${n(w)}$ rad s⁻¹`],['Speed',T`$v = \omega r = ${n(w*rr)}$ m s⁻¹`]]};
 }},
 {id:'cent-acc',name:'Centripetal acceleration',marks:2,quick:true,booklet:['centA'],gen(r){
  const v=r.int(2,40),rr=r.int(2,200),a=v*v/rr;
  return {q:T`An object moves at ${v} m s⁻¹ in a circle of radius ${rr} m. Calculate its centripetal acceleration.`,a:ans(a,'m s⁻²'),hint:'a = v²/r.',steps:[['Acceleration',T`$a = \dfrac{${v}^2}{${rr}} = ${n(a)}$ m s⁻²`]]};
 }},
 {id:'cent-force',name:'Centripetal force',marks:2,booklet:['centF','omega'],gen(r){
  const m=r.pick([0.2,0.5,1.5,70,900,1300]),rr=r.real(0.3,80,1),v=r.int(2,30),F=m*v*v/rr;
  if(r.chance(.5))return {q:T`A ${m} kg object moves in a horizontal circle of radius ${rr} m at ${v} m s⁻¹. Calculate the centripetal force.`,a:ans(F,'N'),hint:'F = mv²/r.',steps:[['Force',T`$F = \dfrac{${m} \times ${v}^2}{${rr}} = ${n(F)}$ N`]]};
  const f=r.real(0.5,5,1),w=2*PI*f,rr2=r.real(0.2,1.5,1),F2=m*w*w*rr2;
  return {q:T`A ${m} kg mass is whirled in a horizontal circle of radius ${rr2} m at ${f} revolutions per second. Calculate the tension needed (ignore gravity).`,a:ans(F2,'N'),hint:'ω = 2πf, then F = mω²r.',steps:[['ω',T`$2\pi \times ${f} = ${n(w)}$ rad s⁻¹`],['Force',T`$F = m\omega^2 r = ${m} \times ${n(w)}^2 \times ${rr2} = ${n(F2)}$ N`]]};
 }},
 {id:'loop',name:'Vertical circles',marks:3,booklet:['centF'],gen(r){
  const rr=r.real(0.5,15,1),top=r.chance(.5);
  if(top){const v=Math.sqrt(9.81*rr);return {q:T`A rollercoaster car goes round a vertical loop of radius ${rr} m. What is the minimum speed at the top for the car to stay in contact with the track?`,a:ans(v,'m s⁻¹'),hint:'At the minimum speed, the contact force is zero, so weight alone provides the centripetal force.',steps:[['Condition',T`$mg = \dfrac{mv^2}{r}$`],['Speed',T`$v = \sqrt{gr} = \sqrt{9.81 \times ${rr}} = ${n(v)}$ m s⁻¹`]]};}
  const m=r.int(40,90),v=r.int(4,15),N=m*9.81+m*v*v/rr;
  return {q:T`A ${m} kg rider passes through the bottom of a circular dip of radius ${rr} m at ${v} m s⁻¹. Find the normal contact force on the rider.`,a:ans(N,'N'),hint:'At the bottom: N − mg = mv²/r.',steps:[['Equation',T`$N - mg = \dfrac{mv^2}{r}$`],['Solve',T`$N = ${m}(9.81) + \dfrac{${m}(${v})^2}{${rr}} = ${n(N)}$ N`]]};
 }},
 {id:'concepts2',name:'Why circular motion is acceleration',marks:1,quick:true,gen(r){
  const list=[['An object moves in a circle at constant speed. Which statement is true?','Its velocity changes, so it is accelerating',['It has zero acceleration','Its velocity is constant','The resultant force on it is zero'],'Velocity is a vector; its direction changes.'],['Why does the centripetal force do no work?','It is always perpendicular to the velocity',['It is too small','It acts for no time','It is balanced by centrifugal force'],'No component of force along the motion means no work done.'],['What provides the centripetal force for a planet orbiting the Sun?','Gravitational attraction',['Friction','Air resistance','Upthrust'],'Gravity acts towards the Sun.'],['A string whirling a ball in a circle breaks. Which way does the ball go?','Along the tangent to the circle at that point',['Directly away from the centre','Directly towards the centre','It continues in a circle'],'With no resultant force it moves in a straight line (first law).']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Velocity is a vector.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 19. Oscillations ======================= */
labChapter({id:'p-oscillations',unit:'m5',year:2,num:19,title:'Oscillations',blurb:'Simple harmonic motion, its equations and graphs, energy, damping and resonance',spec:'5.3',
defs:[['Simple harmonic motion','Oscillation in which the acceleration is directly proportional to the displacement from the equilibrium position and is always directed towards it.'],['Isochronous oscillator','An oscillator whose period does not depend on its amplitude.'],['Free oscillation','Oscillation at the natural frequency of a system, with no external driving force.'],['Forced oscillation','Oscillation caused by a periodic external driving force.'],['Damping','The loss of energy from an oscillating system, which reduces the amplitude.'],['Resonance','The large increase in amplitude when the driving frequency equals the natural frequency of the oscillator.']],
learn:[
 {t:'note',h:'Simple harmonic motion',b:T`<p>An object moves with SHM when $a = -\omega^2x$: acceleration is proportional to displacement and opposite in direction. The period does not depend on the amplitude.</p>`},
 {t:'formula',name:'Defining equation of SHM',ref:'shm'},{t:'formula',name:'Displacement',ref:'shmx'},{t:'formula',name:'Velocity',ref:'shmv'},{t:'formula',name:'Maximum speed and acceleration',ref:'shmMax'},
 {t:'explore',title:'Displacement, velocity and acceleration in SHM',params:[{id:'A',label:'Amplitude A (cm)',min:1,max:5,step:0.5,value:4},{id:'f',label:'Frequency f (Hz)',min:0.5,max:2,step:0.25,value:1}],view:[0,2,-6,6],
  plot:p=>({view:[0,2,-6,6],stepX:0.25,stepY:1,xLabel:'t / s',yLabel:'x / cm',fns:[{f:t=>p.A*Math.cos(2*PI*p.f*t),color:0},{f:t=>-p.A*Math.sin(2*PI*p.f*t),color:1,dash:true}]}),
  readout:p=>T`$\omega = 2\pi f = ${n(2*PI*p.f)}$ rad s⁻¹<br>$v_\mathrm{max} = \omega A = ${n(2*PI*p.f*p.A/100)}$ m s⁻¹`,note:'Red: displacement (x = A cos ωt). Blue dashed: velocity, shifted by a quarter of a period (shape only).'},
 {t:'note',h:'Energy in SHM',b:T`<p>Total energy is constant (without damping). Kinetic energy is maximum at the equilibrium position; potential energy is maximum at the extremes. Both vary at twice the oscillation frequency.</p>`},
 {t:'note',h:'Damping and resonance',b:T`<p><b>Light damping</b>: amplitude decays slowly. <b>Critical damping</b>: returns to equilibrium in the shortest time without oscillating (car suspension). <b>Heavy damping</b>: returns slowly without oscillating.</p><p>When the driving frequency equals the natural frequency, resonance occurs. More damping lowers and broadens the resonance peak.</p>`},
 {t:'worked',h:'Worked example: speed at a displacement',q:'A mass oscillates with amplitude 5.0 cm at 2.0 Hz. Find its speed when the displacement is 3.0 cm.',steps:[['ω',T`$\omega = 2\pi \times 2.0 = 12.6$ rad s⁻¹`],['Equation',T`$v = \omega\sqrt{A^2 - x^2} = 12.6\sqrt{0.050^2 - 0.030^2}$`],['Answer','$v = 0.50$ m s⁻¹']]}
],
types:[
 bankType('oscillations'),
 {id:'omega-f',name:'Period, frequency and ω',marks:1,quick:true,booklet:['omega'],gen(r){
  const f=r.pick([0.25,0.5,0.8,1.25,2,2.5,4,5,10]),w=2*PI*f;
  return r.chance(.5)?{q:T`An oscillator has a frequency of ${f} Hz. What is its angular frequency ω?`,a:ans(w,'rad s⁻¹'),hint:'ω = 2πf.',steps:[['ω',T`$2\pi \times ${f} = ${n(w)}$ rad s⁻¹`]]}
   :{q:T`An oscillator has angular frequency $${n(w)}$ rad s⁻¹. What is its period?`,a:ans(1/f,'s'),hint:'T = 2π/ω.',steps:[['Period',T`$T = \dfrac{2\pi}{${n(w)}} = ${n(1/f)}$ s`]]};
 }},
 {id:'max',name:'Maximum speed and acceleration',marks:2,booklet:['shmMax','omega'],gen(r){
  const A=r.real(1,10,1),f=r.pick([0.5,1,1.5,2,3,5]),w=2*PI*f,sp=r.chance(.5);
  return {q:T`A mass oscillates with SHM of amplitude ${A} cm and frequency ${f} Hz. Calculate its maximum ${sp?'speed':'acceleration'}.`,a:ans(sp?w*A/100:w*w*A/100,sp?'m s⁻¹':'m s⁻²'),hint:sp?'v_max = ωA (A in metres).':'a_max = ω²A (A in metres).',
   steps:[['ω',T`$2\pi \times ${f} = ${n(w)}$ rad s⁻¹`],[sp?'Max speed':'Max acceleration',sp?T`$${n(w)} \times ${n(A/100)} = ${n(w*A/100)}$ m s⁻¹`:T`$${n(w)}^2 \times ${n(A/100)} = ${n(w*w*A/100)}$ m s⁻²`]]};
 }},
 {id:'speed-x',name:'Speed at a given displacement',marks:3,booklet:['shmv'],gen(r){
  const A=r.int(3,12),x=r.int(1,A-1),f=r.pick([0.5,1,2,2.5]),w=2*PI*f,v=w*Math.sqrt(A*A-x*x)/100;
  return {q:T`An object moves with SHM of amplitude ${A} cm and frequency ${f} Hz. Find its speed when its displacement is ${x} cm.`,a:ans(v,'m s⁻¹'),hint:'v = ω√(A² − x²), in metres.',
   steps:[['ω',T`$${n(w)}$ rad s⁻¹`],['Speed',T`$v = ${n(w)}\sqrt{${n(A/100)}^2 - ${n(x/100)}^2} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'displacement',name:'Displacement at a time',marks:3,booklet:['shmx'],gen(r){
  const A=r.real(2,10,1),T2=r.pick([0.8,1.2,2,2.5,4]),t=r.real(0.1,T2,2),w=2*PI/T2,x=A*Math.cos(w*t);
  return {q:T`An oscillator is released from its maximum displacement of ${A} cm at t = 0. Its period is ${T2} s. Find its displacement at t = ${t} s.`,a:{type:'num',value:x,tol:0.06,show:n(x,2),unit:'cm'},hint:'Released from maximum: x = A cos ωt, with ωt in radians.',
   steps:[['ω',T`$\omega = \dfrac{2\pi}{${T2}} = ${n(w)}$ rad s⁻¹`],['Displacement',T`$x = ${A}\cos(${n(w)} \times ${t}) = ${n(x,2)}$ cm (calculator in radians)`]]};
 }},
 {id:'shm-energy',name:'Energy in SHM',marks:2,booklet:['shmMax','ek'],gen(r){
  const m=r.real(0.1,2,1),A=r.real(2,10,1)/100,f=r.pick([0.5,1,2,3]),w=2*PI*f,E=0.5*m*(w*A)**2;
  return {q:T`A ${m} kg mass oscillates with SHM of amplitude ${n(A*100)} cm and frequency ${f} Hz. Calculate the total energy of the oscillation.`,a:ans(E,'J'),hint:'Total energy = maximum kinetic energy = ½m(ωA)².',
   steps:[['Max speed',T`$v_\mathrm{max} = \omega A = ${n(w*A)}$ m s⁻¹`],['Energy',T`$\tfrac{1}{2}(${m})(${n(w*A)})^2 = ${n(E)}$ J`]]};
 }},
 {id:'phase-shm',name:'SHM graphs and phase',marks:1,quick:true,gen(r){
  const list=[['Where is the speed of a simple harmonic oscillator greatest?','At the equilibrium position',['At maximum displacement','Halfway to maximum displacement','It is constant'],'Kinetic energy is greatest where potential energy is zero.'],['Where is the acceleration of a simple harmonic oscillator greatest?','At maximum displacement',['At the equilibrium position','Everywhere equally','Where the speed is greatest'],'a = −ω²x, so |a| is largest when |x| is largest.'],['What is the phase difference between displacement and acceleration in SHM?','π radians (180°)',['0','π/2 radians','2π radians'],'a = −ω²x: they are always opposite.'],['What is the phase difference between displacement and velocity in SHM?','π/2 radians (90°)',['0','π radians','2π radians'],'Velocity is the gradient of the displacement–time graph.'],['How often does the kinetic energy reach a maximum in one period?','Twice',['Once','Four times','Never'],'It is maximum each time the object passes through equilibrium.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Sketch x, v and a against time.',steps:[['Answer',a],['Why',why]]};
 }},
 {id:'damping',name:'Damping and resonance',marks:1,quick:true,gen(r){
  const list=[['Which type of damping returns a system to equilibrium in the shortest time without oscillating?','Critical damping',['Light damping','Heavy damping','No damping'],'Used in car suspension.'],['What happens to a resonance peak when damping increases?','It becomes lower and broader',['It becomes higher and sharper','It disappears completely','It moves to a much higher frequency'],'Damping removes energy, so the maximum amplitude is smaller.'],['When does resonance occur?','When the driving frequency equals the natural frequency',['When the driving frequency is twice the natural frequency','When damping is maximum','When the amplitude is zero'],'Energy is transferred most efficiently at the natural frequency.'],['Which is a useful application of resonance?','Tuning a radio to a station',['Bridges swaying in wind','Engine vibrations in a car','A wine glass shattering'],'The circuit resonates at the chosen frequency.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Damping removes energy from the oscillator.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 20. Gravitational fields ======================= */
labChapter({id:'p-gravity',unit:'m5',year:2,num:20,title:'Gravitational fields',blurb:'Field strength, Newton’s law of gravitation, orbits, Kepler’s laws and potential',spec:'5.4',
defs:[['Gravitational field strength','The gravitational force per unit mass at a point.'],['Newton’s law of gravitation','The force between two point masses is directly proportional to the product of their masses and inversely proportional to the square of their separation.'],['Kepler’s third law','The square of the orbital period of a planet is directly proportional to the cube of its mean distance from the Sun.'],['Geostationary orbit','An orbit above the equator with a period of 24 hours, moving in the same direction as the Earth rotates, so the satellite stays above the same point.'],['Gravitational potential','The work done per unit mass to bring a small test mass from infinity to that point.'],['Escape velocity','The minimum speed an object needs at the surface of a planet to escape its gravitational field.']],
learn:[
 {t:'note',h:'Gravitational fields',b:T`<p>A gravitational field is a region where a mass feels a force. Field lines point towards the mass. Near the Earth’s surface the field is roughly uniform; around a planet it is radial.</p>`},
 {t:'formula',name:'Field strength',ref:'gFm'},{t:'formula',name:'Newton’s law of gravitation',ref:'newtonG'},{t:'formula',name:'Field of a point mass',ref:'gfield'},
 {t:'note',h:'Orbits',b:T`<p>For a circular orbit, gravity provides the centripetal force: $\dfrac{GMm}{r^2} = \dfrac{mv^2}{r}$, so $v = \sqrt{\dfrac{GM}{r}}$. Combining with $v = \dfrac{2\pi r}{T}$ gives Kepler’s third law.</p>`},
 {t:'formula',name:'Kepler’s third law',ref:'kepler'},
 {t:'worked',h:'Worked example: geostationary radius',q:'Find the radius of a geostationary orbit. (M = 5.97 × 10²⁴ kg, T = 8.64 × 10⁴ s)',steps:[['Rearrange',T`$r^3 = \dfrac{GMT^2}{4\pi^2}$`],['Substitute',T`$r^3 = \dfrac{6.67 \times 10^{-11} \times 5.97 \times 10^{24} \times (8.64 \times 10^{4})^2}{4\pi^2} = 7.53 \times 10^{22}$`],['Answer',T`$r = 4.22 \times 10^{7}$ m`]]},
 {t:'note',h:'Potential and energy',b:T`<p>Gravitational potential is negative and zero at infinity. The force is the negative gradient of potential. The energy needed to escape from the surface gives the escape velocity $v = \sqrt{\dfrac{2GM}{R}}$.</p>`},
 {t:'formula',name:'Gravitational potential',ref:'Vg'},{t:'formula',name:'Gravitational potential energy',ref:'Egrav'}
],
types:[
 bankType('gravity'),
 {id:'force',name:'Newton’s law of gravitation',marks:2,booklet:['newtonG'],gen(r){
  const pair=r.pick([['the Earth (5.97 × 10²⁴ kg)','the Moon (7.35 × 10²² kg)',5.97e24,7.35e22,3.84e8],['the Sun (1.99 × 10³⁰ kg)','the Earth (5.97 × 10²⁴ kg)',1.99e30,5.97e24,1.50e11],['the Earth (5.97 × 10²⁴ kg)','a 500 kg satellite',5.97e24,500,r.real(6.6,42,1)*1e6]]);
  const F=G*pair[2]*pair[3]/pair[4]**2;
  return {q:T`Calculate the gravitational force between ${pair[0]} and ${pair[1]} when their centres are $${n(pair[4])}$ m apart.`,a:ans(F,'N'),hint:'F = GMm/r². (The minus sign only shows it is attractive.)',
   steps:[['Equation',T`$F = \dfrac{GMm}{r^2}$`],['Answer',T`$F = \dfrac{6.67 \times 10^{-11} \times ${n(pair[2])} \times ${n(pair[3])}}{(${n(pair[4])})^2} = ${n(F)}$ N`]]};
 }},
 {id:'g-field',name:'Gravitational field strength',marks:2,booklet:['gfield'],gen(r){
  const p=r.pick([['Earth',5.97e24,6.37e6],['Mars',6.42e23,3.39e6],['the Moon',7.35e22,1.74e6],['Jupiter',1.90e27,6.99e7]]),hgt=r.chance(.5)?0:r.int(2,40)*1e5,g=G*p[1]/(p[2]+hgt)**2;
  return {q:T`${p[0]} has mass $${n(p[1])}$ kg and radius $${n(p[2])}$ m. Calculate the gravitational field strength ${hgt?`at a height of $${n(hgt)}$ m above its surface`:'at its surface'}.`,a:ans(g,'N kg⁻¹'),hint:'g = GM/r², where r is measured from the centre.',
   steps:[['Distance from centre',T`$r = ${n(p[2]+hgt)}$ m`],['Field strength',T`$g = \dfrac{6.67 \times 10^{-11} \times ${n(p[1])}}{(${n(p[2]+hgt)})^2} = ${n(g)}$ N kg⁻¹`]]};
 }},
 {id:'inverse-square',name:'Inverse square ratios',marks:1,quick:true,gen(r){
  const k=r.pick([2,3,4,0.5]),g0=9.81;
  return {q:T`At the Earth’s surface g = 9.81 N kg⁻¹. What is g at a distance of ${k} Earth radii from the Earth’s centre?`,a:ans(g0/(k*k),'N kg⁻¹'),hint:'g ∝ 1/r².',steps:[['Ratio',T`$g = \dfrac{9.81}{${k}^2} = ${n(g0/(k*k))}$ N kg⁻¹`]]};
 }},
 {id:'orbit-speed',name:'Orbital speed and period',marks:3,booklet:['kepler'],gen(r){
  const M=5.97e24,rr=r.real(6.7,45,1)*1e6,v=Math.sqrt(G*M/rr),T2=2*PI*rr/v;
  if(r.chance(.5))return {q:T`A satellite orbits the Earth (mass $5.97 \times 10^{24}$ kg) in a circular orbit of radius $${n(rr)}$ m. Calculate its orbital speed.`,a:ans(v,'m s⁻¹'),hint:'GMm/r² = mv²/r.',steps:[['Balance',T`$\dfrac{GMm}{r^2} = \dfrac{mv^2}{r} \Rightarrow v = \sqrt{\dfrac{GM}{r}}$`],['Speed',T`$v = ${n(v)}$ m s⁻¹`]]};
  return {q:T`A satellite orbits the Earth (mass $5.97 \times 10^{24}$ kg) at radius $${n(rr)}$ m. Calculate its orbital period.`,a:ans(T2,'s'),hint:'Use T² = (4π²/GM) r³.',steps:[['Kepler’s third law',T`$T^2 = \dfrac{4\pi^2}{GM}r^3 = ${n(T2*T2)}$`],['Period',T`$T = ${n(T2)}$ s`]]};
 }},
 {id:'kepler-ratio',name:'Kepler’s third law ratios',marks:2,gen(r){
  const a=r.real(0.4,30,1),T2=Math.pow(a,1.5);
  return {q:T`A planet orbits the Sun at a mean distance of ${a} AU. Using Kepler’s third law (Earth: 1 AU, 1 year), find its orbital period in years.`,a:ans(T2,'years'),hint:'T² ∝ r³, so T = r^{3/2} in years and AU.',steps:[['Ratio',T`$\left(\dfrac{T}{1}\right)^2 = \left(\dfrac{${a}}{1}\right)^3$`],['Period',T`$T = ${a}^{1.5} = ${n(T2)}$ years`]]};
 }},
 {id:'potential',name:'Gravitational potential and energy',marks:3,booklet:['Vg','Egrav'],gen(r){
  const M=5.97e24,R=6.37e6,h1=r.int(2,30)*1e5,m=r.int(100,2000),V1=-G*M/R,V2=-G*M/(R+h1),dE=m*(V2-V1);
  if(r.chance(.5))return {q:T`Calculate the gravitational potential at the Earth’s surface. (M = $5.97 \times 10^{24}$ kg, R = $6.37 \times 10^{6}$ m)`,a:ans(V1,'J kg⁻¹'),hint:'V = −GM/r.',steps:[['Potential',T`$V = -\dfrac{6.67 \times 10^{-11} \times 5.97 \times 10^{24}}{6.37 \times 10^{6}} = ${n(V1)}$ J kg⁻¹`]]};
  return {q:T`How much energy is needed to lift a ${m} kg satellite from the Earth’s surface to a height of $${n(h1)}$ m? (M = $5.97 \times 10^{24}$ kg, R = $6.37 \times 10^{6}$ m)`,a:ans(dE,'J'),hint:'Energy = m × (change in potential), with V = −GM/r.',
   steps:[['Potential at the surface',T`$${n(V1)}$ J kg⁻¹`],['Potential at height',T`$-\dfrac{GM}{${n(R+h1)}} = ${n(V2)}$ J kg⁻¹`],['Energy',T`$${m} \times (${n(V2)} - (${n(V1)})) = ${n(dE)}$ J`]]};
 }},
 {id:'escape',name:'Escape velocity',marks:2,booklet:['Vg'],gen(r){
  const p=r.pick([['Earth',5.97e24,6.37e6],['Mars',6.42e23,3.39e6],['the Moon',7.35e22,1.74e6]]),v=Math.sqrt(2*G*p[1]/p[2]);
  return {q:T`Calculate the escape velocity from the surface of ${p[0]} (mass $${n(p[1])}$ kg, radius $${n(p[2])}$ m).`,a:ans(v,'m s⁻¹'),hint:'Kinetic energy must equal the energy needed to reach infinity: ½mv² = GMm/R.',steps:[['Energy',T`$\tfrac{1}{2}mv^2 = \dfrac{GMm}{R}$`],['Speed',T`$v = \sqrt{\dfrac{2GM}{R}} = ${n(v)}$ m s⁻¹`]]};
 }},
 defsType()
]});

/* ======================= 21. Stars ======================= */
labChapter({id:'p-stars',unit:'m5',year:2,num:21,title:'Stars',blurb:'Life cycles of stars, the HR diagram, energy levels, spectra, Wien’s and Stefan’s laws',spec:'5.5.1–5.5.2',
defs:[['Luminosity','The total power output of radiation emitted by a star.'],['Chandrasekhar limit','The maximum mass of a white dwarf, about 1.4 solar masses; above it, electron degeneracy pressure cannot prevent collapse.'],['Electron degeneracy pressure','The pressure, from the Pauli exclusion principle, that stops electrons being squeezed into the same quantum states; it supports a white dwarf.'],['Black body','An idealised object that absorbs all the electromagnetic radiation that falls on it and emits radiation over a continuous range of wavelengths.'],['Wien’s displacement law','The peak wavelength emitted by a black body is inversely proportional to its absolute temperature.'],['Stefan’s law','The power radiated by a black body is proportional to its surface area and to the fourth power of its absolute temperature.']],
learn:[
 {t:'note',h:'Life cycle of a star',b:T`<p>A nebula collapses under gravity to form a protostar; fusion of hydrogen into helium begins and the star joins the main sequence, where radiation pressure balances gravity.</p><ul><li><b>Low mass</b> (0.5–10 $M_\odot$): red giant → planetary nebula → white dwarf (held up by electron degeneracy pressure, below the Chandrasekhar limit of 1.44 $M_\odot$).</li><li><b>High mass</b> (> 10 $M_\odot$): red supergiant → supernova → neutron star or black hole.</li></ul>`},
 {t:'note',h:'Energy levels and spectra',b:T`<p>Electrons in atoms occupy discrete energy levels (negative values; 0 = ionised). A transition between levels emits or absorbs a photon of energy $\Delta E = hf$. Emission spectra are bright lines; absorption spectra are dark lines on a continuous spectrum. A diffraction grating measures the wavelengths.</p>`},
 {t:'formula',name:'Wien’s displacement law',ref:'wien',where:T`In questions: $\lambda_\mathrm{max}T = 2.9 \times 10^{-3}$ m K.`},
 {t:'formula',name:'Stefan’s law',ref:'stefan'},
 {t:'worked',h:'Worked example: radius of a star',q:'A star has luminosity 3.8 × 10²⁶ W and surface temperature 5800 K. Find its radius.',steps:[['Rearrange',T`$r = \sqrt{\dfrac{L}{4\pi\sigma T^4}}$`],['Substitute',T`$r = \sqrt{\dfrac{3.8 \times 10^{26}}{4\pi \times 5.67 \times 10^{-8} \times 5800^4}}$`],['Answer',T`$r = 6.9 \times 10^{8}$ m`]]},
 {t:'note',h:'The HR diagram',b:T`<p>Luminosity (up) against surface temperature (decreasing to the right). Main-sequence stars form a diagonal band; red giants and supergiants are top right; white dwarfs are bottom left.</p>`}
],
types:[
 bankType('astro'),
 {id:'levels',name:'Energy levels and photons',marks:2,booklet:['Ehf'],gen(r){
  const lv=[-13.6,-3.40,-1.51,-0.85],i=r.int(1,3),j=r.int(0,i-1),dE=(lv[i]-lv[j])*C.e,l=C.h*C.c/dE;
  return {q:T`An electron in a hydrogen atom drops from the ${lv[i]} eV level to the ${lv[j]} eV level. Calculate the wavelength of the photon emitted.`,a:ans(l,'m'),hint:'Photon energy = difference between the levels. Then λ = hc/E.',
   steps:[['Energy difference',T`$${lv[i]} - (${lv[j]}) = ${n(lv[i]-lv[j])}$ eV $= ${n(dE)}$ J`],['Wavelength',T`$\lambda = \dfrac{hc}{E} = \dfrac{6.63 \times 10^{-34} \times 3.00 \times 10^{8}}{${n(dE)}} = ${n(l)}$ m`]]};
 }},
 {id:'wien',name:'Wien’s displacement law',marks:2,booklet:['wien'],gen(r){
  const Tt=r.int(25,300)*100,l=2.9e-3/Tt;
  return r.chance(.5)?{q:T`A star has a surface temperature of ${Tt} K. Find the peak wavelength of its spectrum. ($\lambda_\mathrm{max}T = 2.9 \times 10^{-3}$ m K)`,a:ans(l,'m'),hint:'λ_max = 2.9 × 10⁻³ / T.',steps:[['Peak wavelength',T`$\lambda_\mathrm{max} = \dfrac{2.9 \times 10^{-3}}{${Tt}} = ${n(l)}$ m`]]}
   :{q:T`A star’s spectrum peaks at $${n(l)}$ m. Estimate its surface temperature. ($\lambda_\mathrm{max}T = 2.9 \times 10^{-3}$ m K)`,a:ans(Tt,'K'),hint:'T = 2.9 × 10⁻³ / λ_max.',steps:[['Temperature',T`$T = \dfrac{2.9 \times 10^{-3}}{${n(l)}} = ${n(Tt)}$ K`]]};
 }},
 {id:'stefan',name:'Stefan’s law',marks:3,booklet:['stefan'],gen(r){
  const Tt=r.int(30,250)*100,rr=r.real(0.1,50,1)*7e8,L=4*PI*rr*rr*C.sigma*Tt**4;
  if(r.chance(.5))return {q:T`A star has radius $${n(rr)}$ m and surface temperature ${Tt} K. Calculate its luminosity. (σ = $5.67 \times 10^{-8}$ W m⁻² K⁻⁴)`,a:ans(L,'W'),hint:'L = 4πr²σT⁴.',steps:[['Luminosity',T`$L = 4\pi(${n(rr)})^2 \times 5.67 \times 10^{-8} \times ${Tt}^4 = ${n(L)}$ W`]]};
  return {q:T`A star has luminosity $${n(L)}$ W and surface temperature ${Tt} K. Calculate its radius. (σ = $5.67 \times 10^{-8}$ W m⁻² K⁻⁴)`,a:ans(rr,'m'),hint:'r = √(L / 4πσT⁴).',steps:[['Rearrange',T`$r = \sqrt{\dfrac{L}{4\pi\sigma T^4}}$`],['Radius',T`$r = ${n(rr)}$ m`]]};
 }},
 {id:'lifecycle',name:'Life cycles of stars',marks:1,quick:true,gen(r){
  const list=[['What is the final stage of a star like the Sun?','A white dwarf',['A neutron star','A black hole','A red supergiant'],'Low-mass stars shed a planetary nebula, leaving a white dwarf.'],['What holds up a white dwarf against gravity?','Electron degeneracy pressure',['Radiation pressure from fusion','Neutron degeneracy pressure','Gas pressure from hydrogen fusion'],'No fusion occurs in a white dwarf.'],['What balances gravity in a main-sequence star?','Radiation (and gas) pressure from fusion in the core',['Electron degeneracy pressure','Magnetic forces','Centripetal force'],'Hydrogen fusion releases energy that pushes outwards.'],['What may remain after a supernova?','A neutron star or a black hole',['A white dwarf','A protostar','A planetary nebula'],'The core of a high-mass star collapses.'],['What is the Chandrasekhar limit?','About 1.4 solar masses, the maximum mass of a white dwarf',['The minimum mass for fusion','The mass of the Sun','The maximum mass of a neutron star, 10 solar masses'],'Above it, electron degeneracy pressure cannot stop collapse.'],['Where are white dwarfs on an HR diagram?','Bottom left: hot but dim',['Top right: cool but luminous','Top left: hot and luminous','Bottom right: cool and dim'],'They are hot but very small.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Mass decides the fate of a star.',steps:[['Answer',a],['Why',why]]};
 }},
 {id:'spectra',name:'Spectra and gratings',marks:3,booklet:['grating'],gen(r){
  const N=r.pick([300,500,600]),l=r.pick([410,434,486,656])*1e-9,d=1e-3/N,th=Math.asin(l/d)/D;
  return {q:T`Light from a hydrogen lamp passes through a grating with ${N} lines per mm. One first-order line is seen at ${n(th)}°. Calculate the wavelength of this line.`,a:ans(l,'m'),hint:'d sin θ = nλ with n = 1.',
   steps:[['Slit spacing',T`$d = \dfrac{1}{${N} \times 10^{3}} = ${n(d)}$ m`],['Wavelength',T`$\lambda = d\sin\theta = ${n(d)} \times \sin ${n(th)}° = ${n(l)}$ m`]]};
 }},
 defsType()
]});

/* ======================= 22. Cosmology ======================= */
labChapter({id:'p-cosmology',unit:'m5',year:2,num:22,title:'Cosmology',blurb:'Astronomical distances, parallax, the Doppler effect, Hubble’s law and the Big Bang',spec:'5.5.3',
defs:[['Astronomical unit (AU)','The mean distance from the Earth to the Sun.'],['Light-year (ly)','The distance travelled by light in a vacuum in one year.'],['Parsec (pc)','The distance at which a radius of 1 AU subtends an angle of 1 arcsecond.'],['Hubble’s law','The recessional velocity of a galaxy is almost directly proportional to its distance from us.'],['Cosmological principle','On a large scale the universe is homogeneous and isotropic, and the laws of physics are universal.'],['Cosmic microwave background radiation','Microwave radiation coming almost uniformly from all directions, the remnant of radiation from the early universe.']],
learn:[
 {t:'note',h:'Distances',b:T`<p>1 AU $= 1.50 \times 10^{11}$ m; 1 ly $= 9.46 \times 10^{15}$ m; 1 pc $= 3.10 \times 10^{16}$ m. Stellar parallax: a star whose parallax angle is $p$ arcseconds is $d = \dfrac{1}{p}$ parsecs away.</p>`},
 {t:'formula',name:'Parallax',ref:'parallax'},
 {t:'note',h:'Doppler effect and redshift',b:T`<p>Light from a receding source is shifted to longer wavelengths (redshift). For $v \ll c$:</p>`},
 {t:'formula',name:'Doppler equation',ref:'doppler'},
 {t:'note',h:'Hubble’s law and the Big Bang',b:T`<p>Galaxies recede with $v \approx H_0d$. The universe is expanding. Running it backwards, it began in a hot, dense state about $\dfrac{1}{H_0}$ ago (≈ 14 billion years). Evidence: Hubble’s law (redshift), the CMB (2.7 K black-body radiation) and the abundance of hydrogen and helium.</p>`},
 {t:'formula',name:'Hubble’s law',ref:'hubble'},{t:'formula',name:'Age of the universe',ref:'age'},
 {t:'worked',h:'Worked example: age of the universe',q:'Take H₀ = 70 km s⁻¹ Mpc⁻¹. Estimate the age of the universe in years.',steps:[['Convert H₀ to s⁻¹',T`$\dfrac{70 \times 10^{3}}{3.10 \times 10^{22}} = 2.26 \times 10^{-18}$ s⁻¹`],['Age',T`$t \approx \dfrac{1}{H_0} = 4.43 \times 10^{17}$ s`],['In years',T`$\dfrac{4.43 \times 10^{17}}{3.16 \times 10^{7}} = 1.4 \times 10^{10}$ years`]]},
 {t:'note',h:'Dark matter and dark energy',b:'Galaxy rotation curves show more mass than we can see (dark matter). The expansion of the universe is accelerating, attributed to dark energy. Together they make up about 95% of the universe.'}
],
types:[
 {id:'units',name:'Astronomical distances',marks:1,quick:true,gen(r){
  const k=r.int(0,2),v=r.real(1.5,40,1);
  const opts=[['light-years',9.46e15],['parsecs',3.10e16],['astronomical units',1.50e11]][k];
  return {q:T`Convert ${v} ${opts[0]} into metres.`,a:ans(v*opts[1],'m'),hint:'Use the conversion on the data sheet.',steps:[['Convert',T`$${v} \times ${n(opts[1])} = ${n(v*opts[1])}$ m`]]};
 }},
 {id:'parallax',name:'Stellar parallax',marks:2,booklet:['parallax'],gen(r){
  const p=r.pick([0.05,0.1,0.2,0.25,0.4,0.5,0.75]),d=1/p;
  return {q:T`A star has a parallax angle of ${p} arcseconds. Find its distance in (a) parsecs and (b) metres.`,parts:[{label:'(a)',a:ans(d,'pc')},{label:'(b)',a:ans(d*3.10e16,'m')}],hint:'d (pc) = 1/p (arcseconds).',
   steps:[['Parsecs',T`$d = \dfrac{1}{${p}} = ${n(d)}$ pc`],['Metres',T`$${n(d)} \times 3.10 \times 10^{16} = ${n(d*3.10e16)}$ m`]]};
 }},
 {id:'doppler',name:'Doppler shift',marks:2,booklet:['doppler'],gen(r){
  const l0=r.pick([486.1,656.3,434.0]),v=r.int(5,300)*1000,dl=l0*v/3e8;
  return r.chance(.5)?{q:T`A spectral line with laboratory wavelength ${l0} nm is observed at ${n(l0+dl,5)} nm in light from a galaxy. Calculate the galaxy’s recessional speed.`,a:ans(v,'m s⁻¹'),hint:'Δλ/λ ≈ v/c.',steps:[['Shift',T`$\Delta\lambda = ${n(dl,4)}$ nm`],['Speed',T`$v = c\dfrac{\Delta\lambda}{\lambda} = 3.00 \times 10^{8} \times \dfrac{${n(dl,4)}}{${l0}} = ${n(v)}$ m s⁻¹`]]}
   :{q:T`A galaxy recedes at $${n(v)}$ m s⁻¹. A line emitted at ${l0} nm is observed at what wavelength?`,a:ans(l0+dl,'nm',{sf:5}),hint:'Δλ = λv/c, and the line is redshifted (longer).',steps:[['Shift',T`$\Delta\lambda = ${l0} \times \dfrac{${n(v)}}{3.00 \times 10^{8}} = ${n(dl,4)}$ nm`],['Observed',T`$${l0} + ${n(dl,4)} = ${n(l0+dl,5)}$ nm`]]};
 }},
 {id:'hubble',name:'Hubble’s law',marks:2,booklet:['hubble'],gen(r){
  const H=r.pick([65,68,70,72]),d=r.int(10,800),v=H*d;
  return r.chance(.5)?{q:T`Taking $H_0 = ${H}$ km s⁻¹ Mpc⁻¹, find the recessional velocity of a galaxy ${d} Mpc away.`,a:ans(v,'km s⁻¹'),hint:'v = H₀d.',steps:[['Velocity',T`$v = ${H} \times ${d} = ${n(v)}$ km s⁻¹`]]}
   :{q:T`A galaxy recedes at ${n(v)} km s⁻¹. Taking $H_0 = ${H}$ km s⁻¹ Mpc⁻¹, how far away is it?`,a:ans(d,'Mpc'),hint:'d = v/H₀.',steps:[['Distance',T`$d = \dfrac{${n(v)}}{${H}} = ${n(d)}$ Mpc`]]};
 }},
 {id:'age',name:'Age of the universe',marks:3,booklet:['age'],gen(r){
  const H=r.pick([60,65,67,70,72,75]),Hs=H*1e3/(1e6*3.10e16),t=1/Hs;
  return {q:T`Taking $H_0 = ${H}$ km s⁻¹ Mpc⁻¹, estimate the age of the universe in years. (1 pc = $3.10 \times 10^{16}$ m; 1 year = $3.16 \times 10^{7}$ s)`,a:ans(t/3.16e7,'years'),hint:'Convert H₀ into s⁻¹ first: km → m and Mpc → m.',
   steps:[['H₀ in s⁻¹',T`$\dfrac{${H} \times 10^{3}}{3.10 \times 10^{22}} = ${n(Hs)}$ s⁻¹`],['Age',T`$t \approx \dfrac{1}{H_0} = ${n(t)}$ s`],['Years',T`$\dfrac{${n(t)}}{3.16 \times 10^{7}} = ${n(t/3.16e7)}$ years`]]};
 }},
 {id:'evidence',name:'Evidence for the Big Bang',marks:1,quick:true,gen(r){
  const list=[['Which observation supports an expanding universe?','Light from distant galaxies is redshifted, more so for more distant galaxies',['All stars are the same colour','The Sun is at the centre of the universe','Galaxies are evenly blueshifted'],'Hubble’s law.'],['What is the CMB?','Microwave radiation from all directions, the cooled remnant of radiation from the early universe',['Radiation from the Sun','Radio waves from nearby stars','Gamma rays from supernovae'],'Its 2.7 K black-body spectrum fits the Big Bang model.'],['What does the cosmological principle state?','The universe is homogeneous and isotropic on a large scale, and the laws of physics are universal',['The Earth is at the centre of the universe','The universe is static','Every galaxy is the same size'],'This lets us apply local physics to the whole universe.'],['What evidence suggests dark matter exists?','Galaxies rotate faster at their edges than the visible mass can explain',['The Moon’s orbit','The CMB is perfectly uniform','The Sun’s spectrum has absorption lines'],'Flat rotation curves imply extra unseen mass.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Redshift, CMB and light-element abundance are the key evidence.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});
})();
