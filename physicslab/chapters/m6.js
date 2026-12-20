/* Physics Lab · Module 6: particles and medical physics. */
(function(){
'use strict';
const {sci,ans,mc}=LK,{defsType,bankType,T,C}=PH;
const D=Math.PI/180,PI=Math.PI;
const n=(v,k=3)=>sci(v,k);
const {e,e0,c}=C,k4=1/(4*PI*e0);

/* ======================= 23. Capacitors ======================= */
labChapter({id:'p-capacitors',unit:'m6',year:2,num:23,title:'Capacitors',blurb:'Capacitance, combinations, energy stored, and charging and discharging',spec:'6.1',
defs:[['Capacitance','The charge stored per unit potential difference.'],['Farad (F)','The capacitance of a capacitor that stores 1 C of charge per volt.'],['Time constant','The product CR: the time for the charge, current or p.d. of a discharging capacitor to fall to 1/e (about 37%) of its initial value.'],['Dielectric','An insulating material between the plates of a capacitor, which increases its capacitance.']],
learn:[
 {t:'note',h:'Capacitance',b:T`<p>A capacitor stores equal and opposite charges $\pm Q$ on two plates. $C = \dfrac{Q}{V}$. The energy stored is the area under a $V$–$Q$ graph.</p>`},
 {t:'formula',name:'Capacitance',ref:'CQV'},{t:'formula',name:'Energy stored',ref:'Ecap'},
 {t:'note',h:'Combinations',b:T`<p>Capacitors in <b>parallel</b> add: $C = C_1 + C_2$. In <b>series</b> reciprocals add (the opposite of resistors), and each capacitor stores the same charge.</p>`},
 {t:'formula',name:'In series',ref:'Cseries'},{t:'formula',name:'In parallel',ref:'Cpar'},
 {t:'note',h:'Discharging and charging',b:T`<p>Through a resistor $R$, the charge, current and p.d. of a discharging capacitor decay exponentially with time constant $\tau = CR$. In one time constant they fall to 37%; in about 5$\tau$ it is effectively empty. A graph of $\ln V$ against $t$ is a straight line of gradient $-\dfrac{1}{CR}$.</p>`},
 {t:'formula',name:'Discharge',ref:'discharge'},{t:'formula',name:'Charging (Q and V)',ref:'charge'},{t:'formula',name:'Time constant',ref:'tau'},
 {t:'explore',title:'Discharging a capacitor',params:[{id:'C',label:'Capacitance C (mF)',min:1,max:10,step:1,value:4},{id:'R',label:'Resistance R (kΩ)',min:1,max:10,step:1,value:2}],view:[0,60,0,13],
  plot:p=>({view:[0,60,0,13],stepX:10,stepY:2,xLabel:'t / s',yLabel:'V / V',fns:[t=>12*Math.exp(-t/(p.C*p.R))],segs:[[p.C*p.R,0,p.C*p.R,12*Math.exp(-1),'dash']]}),
  readout:p=>T`$\tau = CR = ${n(p.C*p.R)}$ s<br>after $\tau$: $V = 12\mathrm{e}^{-1} = 4.41$ V`,note:'mF × kΩ gives seconds. The dashed line marks one time constant.'},
 {t:'worked',h:'Worked example: discharge',q:'A 470 μF capacitor charged to 12 V discharges through 10 kΩ. Find the p.d. after 3.0 s.',steps:[['Time constant',T`$CR = 470 \times 10^{-6} \times 10 \times 10^{3} = 4.7$ s`],['Equation',T`$V = 12\mathrm{e}^{-3.0/4.7}$`],['Answer','$V = 6.3$ V']]},
 {t:'formula',name:'Parallel-plate capacitor',ref:'Cplates'}
],
types:[
 bankType('capacitors'),
 {id:'CQV',name:'Charge, capacitance and p.d.',marks:1,quick:true,booklet:['CQV'],gen(r){
  const Cc=r.pick([10,47,100,220,470,1000,2200])*1e-6,V=r.pick([1.5,3,5,6,9,12,15]),Q=Cc*V;
  return r.chance(.5)?{q:T`A ${n(Cc*1e6)} μF capacitor is charged to ${V} V. How much charge does it store?`,a:ans(Q,'C'),hint:'Q = CV, with C in farads.',steps:[['Charge',T`$Q = CV = ${n(Cc)} \times ${V} = ${n(Q)}$ C`]]}
   :{q:T`A capacitor stores $${n(Q)}$ C when the p.d. across it is ${V} V. Calculate its capacitance.`,a:ans(Cc,'F'),hint:'C = Q/V.',steps:[['Capacitance',T`$C = \dfrac{${n(Q)}}{${V}} = ${n(Cc)}$ F`]]};
 }},
 {id:'energy',name:'Energy stored',marks:2,quick:true,booklet:['Ecap'],gen(r){
  const Cc=r.pick([100,220,470,1000,2200,4700])*1e-6,V=r.pick([3,5,6,9,12,24,50]),W=0.5*Cc*V*V;
  return {q:T`Calculate the energy stored in a ${n(Cc*1e6)} μF capacitor charged to ${V} V.`,a:ans(W,'J'),hint:'W = ½CV².',steps:[['Energy',T`$W = \tfrac{1}{2} \times ${n(Cc)} \times ${V}^2 = ${n(W)}$ J`]]};
 }},
 {id:'combine',name:'Capacitors in series and parallel',marks:2,quick:true,booklet:['Cseries','Cpar'],gen(r){
  const a=r.pick([10,20,22,47,50,100]),b=r.pick([10,22,33,47,100,220]),ser=r.chance(.5),tot=ser?a*b/(a+b):a+b;
  return {q:T`Capacitors of ${a} μF and ${b} μF are connected in ${ser?'series':'parallel'}. Find the total capacitance in μF.`,a:ans(tot,'μF'),hint:ser?'In series: 1/C = 1/C₁ + 1/C₂.':'In parallel: capacitances add.',
   steps:[['Rule',ser?T`$\dfrac{1}{C} = \dfrac{1}{${a}} + \dfrac{1}{${b}}$`:T`$C = ${a} + ${b}$`],['Answer',T`$C = ${n(tot)}$ μF`]]};
 }},
 {id:'tau',name:'Time constant',marks:1,quick:true,booklet:['tau'],gen(r){
  const Cc=r.pick([10,47,100,220,470,1000])*1e-6,R=r.pick([1,2.2,4.7,10,22,47,100])*1e3,t=Cc*R;
  return {q:T`Calculate the time constant of a ${n(Cc*1e6)} μF capacitor discharging through a ${n(R/1000)} kΩ resistor.`,a:ans(t,'s'),hint:'τ = CR in farads and ohms.',steps:[['Time constant',T`$\tau = ${n(Cc)} \times ${n(R)} = ${n(t)}$ s`]]};
 }},
 {id:'discharge',name:'Exponential discharge',marks:3,booklet:['discharge','tau'],gen(r){
  const Cc=r.pick([100,220,470,1000])*1e-6,R=r.pick([4.7,10,22,47])*1e3,V0=r.pick([6,9,12,15]),tau=Cc*R,t=r.real(0.2,2,1)*tau,V=V0*Math.exp(-t/tau);
  if(r.chance(.5))return {q:T`A ${n(Cc*1e6)} μF capacitor charged to ${V0} V discharges through a ${n(R/1000)} kΩ resistor. Find the p.d. across it after ${n(t)} s.`,a:ans(V,'V'),hint:'V = V₀e^(−t/CR).',
   steps:[['Time constant',T`$CR = ${n(tau)}$ s`],['p.d.',T`$V = ${V0}\mathrm{e}^{-${n(t)}/${n(tau)}} = ${n(V)}$ V`]]};
  const frac=r.pick([0.5,0.25,0.1,0.2]),tt=-tau*Math.log(frac);
  return {q:T`A capacitor discharges through a resistor with time constant ${n(tau)} s. How long does it take for the p.d. to fall to ${frac*100}% of its starting value?`,a:ans(tt,'s'),hint:'Take natural logs: t = −CR ln(V/V₀).',
   steps:[['Equation',T`$${frac} = \mathrm{e}^{-t/${n(tau)}}$`],['Logs',T`$t = -${n(tau)}\ln ${frac} = ${n(tt)}$ s`]]};
 }},
 {id:'charging',name:'Charging a capacitor',marks:3,booklet:['charge'],gen(r){
  const tau=r.real(0.5,20,1),t=r.real(0.2,3,1)*tau,V0=r.pick([5,6,9,12]),V=V0*(1-Math.exp(-t/tau));
  return {q:T`A capacitor is charged from a ${V0} V supply through a resistor; the time constant is ${tau} s. Find the p.d. across the capacitor after ${n(t)} s.`,a:ans(V,'V'),hint:'V = V₀(1 − e^(−t/CR)).',
   steps:[['Equation',T`$V = ${V0}\left(1 - \mathrm{e}^{-${n(t)}/${tau}}\right)$`],['Answer',T`$V = ${n(V)}$ V`]]};
 }},
 {id:'plates',name:'Parallel-plate capacitors',marks:2,booklet:['Cplates'],gen(r){
  const A=r.real(0.01,0.2,2),d=r.real(0.5,5,1)*1e-3,Cc=e0*A/d;
  return {q:T`Two parallel plates of area ${A} m² are separated by ${n(d*1000)} mm of air. Calculate the capacitance. (ε₀ = $8.85 \times 10^{-12}$ F m⁻¹)`,a:ans(Cc,'F'),hint:'C = ε₀A/d.',steps:[['Capacitance',T`$C = \dfrac{8.85 \times 10^{-12} \times ${A}}{${n(d)}} = ${n(Cc)}$ F`]]};
 }},
 defsType()
]});

/* ======================= 24. Electric fields ======================= */
labChapter({id:'p-electric',unit:'m6',year:2,num:24,title:'Electric fields',blurb:'Coulomb’s law, field strength, uniform fields, charged particles and electric potential',spec:'6.2',
defs:[['Electric field strength','The force per unit positive charge at a point.'],['Coulomb’s law','The force between two point charges is directly proportional to the product of the charges and inversely proportional to the square of their separation.'],['Electric potential','The work done per unit charge to bring a small positive test charge from infinity to that point.'],['Equipotential','A line or surface on which every point has the same electric potential.']],
learn:[
 {t:'note',h:'Electric fields',b:T`<p>Field lines show the direction of the force on a positive charge: away from positive charges and towards negative ones. Around a point charge the field is radial; between parallel plates it is uniform.</p>`},
 {t:'formula',name:'Field strength',ref:'EFQ'},{t:'formula',name:'Coulomb’s law',ref:'coulomb'},{t:'formula',name:'Field of a point charge',ref:'Epoint'},{t:'formula',name:'Uniform field',ref:'Euniform'},
 {t:'note',h:'Charged particles in a uniform field',b:T`<p>A charged particle between parallel plates feels a constant force $F = EQ$, so its acceleration is constant. A particle entering at right angles to the field follows a parabola, like a projectile.</p>`},
 {t:'worked',h:'Worked example: Coulomb’s law',q:'Find the force between two charges of +2.0 μC and −3.0 μC that are 5.0 cm apart.',steps:[['Equation',T`$F = \dfrac{Qq}{4\pi\varepsilon_0 r^2}$`],['Substitute',T`$\dfrac{(2.0 \times 10^{-6})(3.0 \times 10^{-6})}{4\pi(8.85 \times 10^{-12})(0.050)^2}$`],['Answer','$F = 22$ N, attractive']]},
 {t:'note',h:'Electric potential',b:T`<p>$V = \dfrac{Q}{4\pi\varepsilon_0 r}$ (positive near a positive charge). The work done moving charge $q$ between points is $q\Delta V$. An isolated sphere has capacitance $C = 4\pi\varepsilon_0 R$.</p>`},
 {t:'formula',name:'Potential of a point charge',ref:'Vpoint'},{t:'formula',name:'Electric potential energy',ref:'Epe'},
 {t:'note',h:'Comparing fields',b:'Gravitational and electric fields both follow inverse square laws for point sources. Gravity only attracts; electric forces can attract or repel. Electric forces between particles are vastly stronger.'}
],
types:[
 bankType('electric'),
 {id:'coulomb',name:'Coulomb’s law',marks:2,booklet:['coulomb'],gen(r){
  const q1=r.int(1,9)*1e-6,q2=r.int(1,9)*1e-6,rr=r.real(0.02,0.5,2),F=k4*q1*q2/(rr*rr);
  return {q:T`Two point charges of ${n(q1*1e6)} μC and ${n(q2*1e6)} μC are ${n(rr*100)} cm apart. Calculate the force between them.`,a:ans(F,'N'),hint:'F = Qq/(4πε₀r²), with r in metres.',steps:[['Substitute',T`$F = \dfrac{${n(q1)} \times ${n(q2)}}{4\pi \times 8.85 \times 10^{-12} \times ${rr}^2}$`],['Answer',T`$F = ${n(F)}$ N`]]};
 }},
 {id:'field',name:'Field strength of a point charge',marks:2,booklet:['Epoint'],gen(r){
  const Q=r.int(1,50)*1e-9,rr=r.real(0.01,0.5,2),E=k4*Q/(rr*rr);
  return {q:T`Calculate the electric field strength ${n(rr*100)} cm from a point charge of ${n(Q*1e9)} nC.`,a:ans(E,'N C⁻¹'),hint:'E = Q/(4πε₀r²).',steps:[['Field',T`$E = \dfrac{${n(Q)}}{4\pi \times 8.85 \times 10^{-12} \times ${rr}^2} = ${n(E)}$ N C⁻¹`]]};
 }},
 {id:'uniform',name:'Uniform fields',marks:2,quick:true,booklet:['Euniform','EFQ'],gen(r){
  const V=r.pick([100,200,500,1000,2000,5000]),d=r.real(0.5,5,1)*1e-2,E=V/d;
  if(r.chance(.5))return {q:T`Parallel plates ${n(d*100)} cm apart have a p.d. of ${V} V between them. Calculate the electric field strength.`,a:ans(E,'V m⁻¹'),hint:'E = V/d with d in metres.',steps:[['Field',T`$E = \dfrac{${V}}{${n(d)}} = ${n(E)}$ V m⁻¹`]]};
  const F=E*e;return {q:T`An electron is between parallel plates ${n(d*100)} cm apart with ${V} V across them. Calculate the force on it.`,a:ans(F,'N'),hint:'E = V/d, then F = EQ.',steps:[['Field',T`$E = ${n(E)}$ V m⁻¹`],['Force',T`$F = EQ = ${n(E)} \times 1.60 \times 10^{-19} = ${n(F)}$ N`]]};
 }},
 {id:'potential',name:'Electric potential',marks:2,booklet:['Vpoint'],gen(r){
  const Q=r.int(1,20)*1e-9,r1=r.real(0.05,0.3,2),r2=+(r1+r.real(0.05,0.4,2)).toFixed(2),V1=k4*Q/r1,V2=k4*Q/r2;
  if(r.chance(.5))return {q:T`Calculate the electric potential ${n(r1*100)} cm from a ${n(Q*1e9)} nC point charge.`,a:ans(V1,'V'),hint:'V = Q/(4πε₀r).',steps:[['Potential',T`$V = \dfrac{${n(Q)}}{4\pi \times 8.85 \times 10^{-12} \times ${r1}} = ${n(V1)}$ V`]]};
  const q=r.int(1,9)*1e-9,W=q*(V1-V2);
  return {q:T`How much work is needed to move a ${n(q*1e9)} nC charge from ${n(r2*100)} cm to ${n(r1*100)} cm from a ${n(Q*1e9)} nC point charge?`,a:ans(W,'J'),hint:'Work = q × (change in potential).',steps:[['Potentials',T`$V_1 = ${n(V1)}$ V, $V_2 = ${n(V2)}$ V`],['Work',T`$W = ${n(q)} \times (${n(V1)} - ${n(V2)}) = ${n(W)}$ J`]]};
 }},
 {id:'deflection',name:'Electrons between plates',marks:4,booklet:['Euniform','suvat'],gen(r){
  const V=r.pick([200,400,600,1000]),d=r.real(1,4,1)*1e-2,L=r.real(3,8,1)*1e-2,a=e*V/(d*C.me),vMin=L*Math.sqrt(a/d),v=Math.ceil(vMin*r.real(1.2,2,1)/1e6)*1e6,t=L/v,y=0.5*a*t*t;
  return {q:T`An electron enters the uniform field between two plates horizontally at $${n(v)}$ m s⁻¹. The plates are ${n(L*100)} cm long, ${n(d*100)} cm apart, with ${V} V between them. Find (a) the electron’s acceleration and (b) its vertical deflection when it leaves the plates.`,
   parts:[{label:'(a)',a:ans(a,'m s⁻²')},{label:'(b)',a:ans(y,'m')}],hint:'a = eE/m with E = V/d. Time in the field = L/v (horizontal speed is constant).',
   steps:[['Acceleration',T`$a = \dfrac{eV}{dm} = \dfrac{1.60 \times 10^{-19} \times ${V}}{${n(d)} \times 9.11 \times 10^{-31}} = ${n(a)}$ m s⁻²`],['Time',T`$t = \dfrac{${n(L)}}{${n(v)}} = ${n(t)}$ s`],['Deflection',T`$y = \tfrac{1}{2}at^2 = ${n(y)}$ m`]]};
 }},
 {id:'sphere',name:'Capacitance of a sphere',marks:2,booklet:['Csphere','CQV'],gen(r){
  const R=r.real(0.05,0.5,2),Cc=4*PI*e0*R,V=r.int(1,50)*1e3;
  return {q:T`A metal sphere of radius ${R} m is charged to a potential of ${n(V)} V. Find (a) its capacitance and (b) the charge on it.`,parts:[{label:'(a)',a:ans(Cc,'F')},{label:'(b)',a:ans(Cc*V,'C')}],hint:'C = 4πε₀R, then Q = CV.',
   steps:[['Capacitance',T`$C = 4\pi \times 8.85 \times 10^{-12} \times ${R} = ${n(Cc)}$ F`],['Charge',T`$Q = CV = ${n(Cc*V)}$ C`]]};
 }},
 defsType()
]});

/* ======================= 25. Electromagnetism ======================= */
labChapter({id:'p-em',unit:'m6',year:2,num:25,title:'Electromagnetism',blurb:'Magnetic fields, forces on wires and charges, flux linkage, Faraday’s and Lenz’s laws and transformers',spec:'6.3',
defs:[['Magnetic flux density','The force per unit current per unit length on a current-carrying conductor placed at right angles to the magnetic field.'],['Tesla (T)','The magnetic flux density when a wire of length 1 m carrying 1 A at right angles to the field feels a force of 1 N.'],['Magnetic flux','The product of the magnetic flux density and the area normal to the field, φ = BA cos θ.'],['Magnetic flux linkage','The product of the number of turns and the magnetic flux through the coil, Nφ.'],['Faraday’s law','The magnitude of the induced e.m.f. is equal to the rate of change of magnetic flux linkage.'],['Lenz’s law','The direction of the induced e.m.f. or current is such that it opposes the change that produces it.']],
learn:[
 {t:'note',h:'Magnetic fields and forces',b:T`<p>Use Fleming’s left-hand rule for the force on a current-carrying wire: First finger = Field, seCond finger = Current, thuMb = Motion (force). The force is greatest when the wire is perpendicular to the field.</p>`},
 {t:'formula',name:'Force on a wire',ref:'BIL'},{t:'formula',name:'Force on a moving charge',ref:'BQv'},
 {t:'note',h:'Charged particles in magnetic fields',b:T`<p>The force $BQv$ is perpendicular to the velocity, so it provides a centripetal force: $BQv = \dfrac{mv^2}{r}$, giving $r = \dfrac{mv}{BQ}$. A velocity selector uses crossed fields: particles with $v = \dfrac{E}{B}$ pass straight through.</p>`},
 {t:'note',h:'Electromagnetic induction',b:T`<p>An e.m.f. is induced when the flux linkage through a circuit changes: moving a magnet, rotating a coil or changing a current nearby.</p>`},
 {t:'formula',name:'Magnetic flux',ref:'flux'},{t:'formula',name:'Faraday’s and Lenz’s laws',ref:'faraday'},
 {t:'worked',h:'Worked example: induced e.m.f.',q:'A 200-turn coil of area 4.0 × 10⁻³ m² is perpendicular to a 0.50 T field, which falls to zero in 0.10 s. Find the average induced e.m.f.',steps:[['Change in flux linkage',T`$N\Delta\phi = 200 \times 0.50 \times 4.0 \times 10^{-3} = 0.40$ Wb-turns`],['e.m.f.',T`$\varepsilon = \dfrac{0.40}{0.10} = 4.0$ V`]]},
 {t:'note',h:'Transformers',b:T`<p>An alternating current in the primary coil produces a changing flux in the iron core, which induces an e.m.f. in the secondary. Step-up transformers have more turns on the secondary. For an ideal transformer, power in = power out.</p>`},
 {t:'formula',name:'Ideal transformer',ref:'transformer'}
],
types:[
 bankType('magnetic'),
 {id:'BIL',name:'Force on a current-carrying wire',marks:2,quick:true,booklet:['BIL'],gen(r){
  const B=r.real(0.02,0.8,2),I=r.real(0.5,10,1),L=r.real(0.03,0.5,2),a=r.pick([90,90,30,45,60]),F=B*I*L*Math.sin(a*D);
  if(r.chance(.6))return {q:T`A wire of length ${L} m carries ${I} A at ${a}° to a magnetic field of flux density ${B} T. Calculate the force on the wire.`,a:ans(F,'N'),hint:'F = BIL sin θ.',steps:[['Force',T`$F = ${B} \times ${I} \times ${L}${a===90?'':T` \times \sin ${a}°`} = ${n(F)}$ N`]]};
  return {q:T`A ${L} m wire carrying ${I} A at right angles to a magnetic field feels a force of ${n(B*I*L)} N. Find the magnetic flux density.`,a:ans(B,'T'),hint:'B = F/(IL).',steps:[['Flux density',T`$B = \dfrac{${n(B*I*L)}}{${I} \times ${L}} = ${n(B)}$ T`]]};
 }},
 {id:'BQv',name:'Force on a moving charge',marks:2,quick:true,booklet:['BQv'],gen(r){
  const B=r.real(0.01,1.5,2),v=r.real(1,9,1)*10**r.int(5,7),F=B*e*v;
  return {q:T`An electron moves at $${n(v)}$ m s⁻¹ at right angles to a magnetic field of ${B} T. Calculate the force on it.`,a:ans(F,'N'),hint:'F = BQv.',steps:[['Force',T`$F = ${B} \times 1.60 \times 10^{-19} \times ${n(v)} = ${n(F)}$ N`]]};
 }},
 {id:'radius',name:'Circular paths in magnetic fields',marks:3,booklet:['BQv','centF'],gen(r){
  const p=r.pick([['an electron',C.me],['a proton',C.mp]]),B=r.real(0.001,0.5,3),v=r.real(1,9,1)*10**(p[1]<1e-30?r.int(6,7):r.int(5,6)),rr=p[1]*v/(B*e);
  return {q:T`${p[0][0].toUpperCase()+p[0].slice(1)} (mass $${n(p[1])}$ kg) moves at $${n(v)}$ m s⁻¹ perpendicular to a uniform magnetic field of ${B} T. Calculate the radius of its circular path.`,a:ans(rr,'m'),hint:'BQv = mv²/r, so r = mv/(BQ).',
   steps:[['Balance',T`$BQv = \dfrac{mv^2}{r}$`],['Radius',T`$r = \dfrac{mv}{BQ} = \dfrac{${n(p[1])} \times ${n(v)}}{${B} \times 1.60 \times 10^{-19}} = ${n(rr)}$ m`]]};
 }},
 {id:'selector',name:'Velocity selectors',marks:2,booklet:['BQv','EFQ'],gen(r){
  const E=r.int(2,50)*1000,B=r.real(0.01,0.5,2),v=E/B;
  return {q:T`In a velocity selector, an electric field of $${n(E)}$ V m⁻¹ is perpendicular to a magnetic field of ${B} T. What speed do particles need to pass through undeflected?`,a:ans(v,'m s⁻¹'),hint:'Forces balance: EQ = BQv.',steps:[['Balance',T`$EQ = BQv \Rightarrow v = \dfrac{E}{B}$`],['Speed',T`$v = \dfrac{${n(E)}}{${B}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'flux',name:'Flux and flux linkage',marks:2,booklet:['flux'],gen(r){
  const B=r.real(0.02,1.2,2),A=r.real(1,50,1)*1e-4,N=r.pick([1,50,100,200,500]),a=r.pick([0,30,45,60]),phi=B*A*Math.cos(a*D);
  return {q:T`A coil of ${N} turns and area $${n(A)}$ m² is in a uniform field of ${B} T. The normal to the coil is at ${a}° to the field. Calculate the flux linkage.`,a:ans(N*phi,'Wb'),hint:'Flux linkage = NBA cos θ.',steps:[['Flux',T`$\phi = BA\cos\theta = ${n(phi)}$ Wb`],['Linkage',T`$N\phi = ${N} \times ${n(phi)} = ${n(N*phi)}$ Wb-turns`]]};
 }},
 {id:'faraday',name:'Induced e.m.f.',marks:3,booklet:['faraday','flux'],gen(r){
  const N=r.pick([50,100,200,400]),A=r.real(1,40,1)*1e-4,B=r.real(0.05,0.8,2),t=r.pick([0.02,0.05,0.1,0.2,0.5]),emf=N*B*A/t;
  return {q:T`A ${N}-turn coil of area $${n(A)}$ m² is perpendicular to a magnetic field of ${B} T. The coil is pulled out of the field in ${t} s. Calculate the average induced e.m.f.`,a:ans(emf,'V'),hint:'e.m.f. = change in flux linkage ÷ time.',
   steps:[['Change in flux linkage',T`$N\Delta\phi = ${N} \times ${B} \times ${n(A)} = ${n(N*B*A)}$ Wb-turns`],['e.m.f.',T`$\varepsilon = \dfrac{${n(N*B*A)}}{${t}} = ${n(emf)}$ V`]]};
 }},
 {id:'transformer',name:'Transformers',marks:2,quick:true,booklet:['transformer'],gen(r){
  const Np=r.pick([100,200,500,1000,2000]),Ns=r.pick([50,100,400,1000,5000,10000]),Vp=r.pick([12,25,230,400]),Vs=Vp*Ns/Np;
  if(r.chance(.5))return {q:T`An ideal transformer has ${Np} turns on the primary and ${Ns} on the secondary. The primary voltage is ${Vp} V. Find the secondary voltage.`,a:ans(Vs,'V'),hint:'Vs/Vp = ns/np.',steps:[['Ratio',T`$V_s = ${Vp} \times \dfrac{${Ns}}{${Np}} = ${n(Vs)}$ V`]]};
  const Ip=r.real(0.1,5,1),Is=Ip*Np/Ns;
  return {q:T`An ideal transformer has ${Np} primary turns and ${Ns} secondary turns. The primary current is ${Ip} A. Find the secondary current.`,a:ans(Is,'A'),hint:'For an ideal transformer, Ip/Is = ns/np (power is conserved).',steps:[['Ratio',T`$I_s = ${Ip} \times \dfrac{${Np}}{${Ns}} = ${n(Is)}$ A`]]};
 }},
 defsType()
]});

/* ======================= 26. Particles and the nucleus ======================= */
const PARTICLES=[['proton','uud',1,'baryon'],['neutron','udd',0,'baryon'],['π⁺ (pion)','u d̄',1,'meson'],['π⁻ (pion)','ū d',-1,'meson'],['π⁰ (pion)','u ū or d d̄',0,'meson'],['K⁺ (kaon)','u s̄',1,'meson'],['antiproton','ū ū d̄',-1,'antibaryon']];
labChapter({id:'p-particles',unit:'m6',year:2,num:26,title:'Particles and the nucleus',blurb:'Rutherford scattering, nuclear size and density, the strong force, hadrons, leptons and quarks',spec:'6.4.1–6.4.2',
defs:[['Nucleon','A proton or a neutron.'],['Isotopes','Nuclei of the same element with the same number of protons but different numbers of neutrons.'],['Strong nuclear force','A short-range force between nucleons: repulsive below about 0.5 fm, attractive up to about 3 fm.'],['Antiparticle','A particle with the same mass as its particle but opposite charge (and other quantum numbers).'],['Hadron','A particle made of quarks that feels the strong nuclear force.'],['Lepton','A fundamental particle that does not feel the strong nuclear force, such as the electron or neutrino.'],['Baryon','A hadron made of three quarks.'],['Meson','A hadron made of a quark and an antiquark.']],
learn:[
 {t:'note',h:'Rutherford scattering',b:T`<p>Most alpha particles passed straight through gold foil; a few were deflected through large angles. Conclusion: the atom is mostly empty space with a tiny, dense, positively charged nucleus containing most of the mass.</p>`},
 {t:'note',h:'The nucleus',b:T`<p>Nuclear radius $R = r_0A^{1/3}$ with $r_0 \approx 1.2$ fm, so all nuclei have about the same density (about $10^{17}$ kg m⁻³). Nuclide notation: $^{A}_{Z}\mathrm{X}$, with nucleon number $A$ and proton number $Z$.</p><p>The strong force holds nucleons together against electrostatic repulsion between protons.</p>`},
 {t:'formula',name:'Nuclear radius',ref:'radius'},
 {t:'note',h:'Particles',b:T`<p><b>Hadrons</b> (feel the strong force) are made of quarks: baryons (3 quarks) and mesons (quark + antiquark). <b>Leptons</b> (electron, muon, neutrino) are fundamental. Quark charges: up $+\tfrac{2}{3}e$, down $-\tfrac{1}{3}e$, strange $-\tfrac{1}{3}e$; antiquarks have the opposite charges.</p>`},
 {t:'note',h:'Beta decay',b:T`<p>β⁻ decay: $n \to p + e^- + \bar{\nu}_e$, which is a down quark turning into an up quark ($d \to u + e^- + \bar{\nu}_e$), via the weak interaction. β⁺ decay: $p \to n + e^+ + \nu_e$ ($u \to d$). Charge, baryon number and lepton number are conserved.</p>`},
 {t:'worked',h:'Worked example: density of a nucleus',q:'Estimate the density of a carbon-12 nucleus. (r₀ = 1.2 fm, u = 1.66 × 10⁻²⁷ kg)',steps:[['Radius',T`$R = 1.2 \times 10^{-15} \times 12^{1/3} = 2.75 \times 10^{-15}$ m`],['Volume',T`$\tfrac{4}{3}\pi R^3 = 8.7 \times 10^{-44}$ m³`],['Density',T`$\dfrac{12 \times 1.66 \times 10^{-27}}{8.7 \times 10^{-44}} = 2.3 \times 10^{17}$ kg m⁻³`]]}
],
types:[
 bankType('nuclear'),
 {id:'nucleons',name:'Protons, neutrons and isotopes',marks:2,quick:true,gen(r){
  const el=r.pick([['C',6,[12,14]],['U',92,[235,238]],['Co',27,[59,60]],['Sr',38,[88,90]],['I',53,[127,131]],['K',19,[39,40]]]),A=r.pick(el[2]);
  return {q:T`How many neutrons are in a nucleus of $^{${A}}_{${el[1]}}\mathrm{${el[0]}}$?`,a:{type:'num',value:A-el[1],tol:0,show:String(A-el[1])},hint:'Neutrons = nucleon number − proton number.',steps:[['Neutrons',T`$${A} - ${el[1]} = ${A-el[1]}$`]]};
 }},
 {id:'radius',name:'Nuclear radius and density',marks:2,booklet:['radius','sphereV'],gen(r){
  const A=r.pick([4,12,16,27,56,108,197,238]),R=1.2e-15*Math.cbrt(A);
  if(r.chance(.5))return {q:T`Estimate the radius of a nucleus with nucleon number ${A}. ($r_0 = 1.2$ fm)`,a:ans(R,'m'),hint:'R = r₀A^(1/3), with 1 fm = 10⁻¹⁵ m.',steps:[['Radius',T`$R = 1.2 \times 10^{-15} \times ${A}^{1/3} = ${n(R)}$ m`]]};
  const A2=r.pick([8,27,64,125].filter(x=>x!==A)),ratio=Math.cbrt(A2/A);
  return {q:T`Nucleus X has nucleon number ${A} and nucleus Y has ${A2}. What is the ratio (radius of Y) ÷ (radius of X)?`,a:ans(ratio,''),hint:'R ∝ A^(1/3).',steps:[['Ratio',T`$\left(\dfrac{${A2}}{${A}}\right)^{1/3} = ${n(ratio)}$`]]};
 }},
 {id:'quark-charge',name:'Quark composition and charge',marks:1,quick:true,gen(r){
  const p=r.pick(PARTICLES),opts=['+1e','0','−1e','+2e'],right=p[2]===1?'+1e':p[2]===0?'0':'−1e';
  return {q:`The ${p[0]} has quark composition ${p[1]}. What is its charge?`,a:mc(right,opts.filter(o=>o!==right)),hint:'u = +⅔e, d = −⅓e, s = −⅓e; antiquarks have opposite charges.',steps:[['Charge',`Add the quark charges: ${right}. It is a ${p[3]}.`]]};
 }},
 {id:'classify',name:'Classifying particles',marks:1,quick:true,gen(r){
  const list=[['proton','Baryon'],['neutron','Baryon'],['pion','Meson'],['kaon','Meson'],['electron','Lepton'],['neutrino','Lepton'],['muon','Lepton'],['positron','Lepton']];
  const [p,cl]=r.pick(list),opts=['Baryon','Meson','Lepton','Photon'];
  return {q:`Which group does the <b>${p}</b> belong to?`,a:mc(cl,opts.filter(o=>o!==cl)),hint:'Baryons: 3 quarks. Mesons: quark + antiquark. Leptons: fundamental.',steps:[['Answer',cl]]};
 }},
 {id:'beta',name:'Beta decay and conservation',marks:1,quick:true,gen(r){
  const list=[['In β⁻ decay, what happens to a quark?','A down quark changes into an up quark',['An up quark changes into a down quark','A strange quark is created','A quark is destroyed'],'n (udd) → p (uud).'],['In β⁺ decay, what happens to a quark?','An up quark changes into a down quark',['A down quark changes into an up quark','A quark–antiquark pair annihilates','Nothing happens to the quarks'],'p (uud) → n (udd).'],['Which particle is emitted with the electron in β⁻ decay?','An electron antineutrino',['An electron neutrino','A positron','A proton'],'Lepton number must be conserved: e⁻ (+1) + ν̄ (−1) = 0.'],['Which force is responsible for beta decay?','The weak nuclear force',['The strong nuclear force','The electromagnetic force','Gravity'],'Changing quark flavour needs the weak interaction.'],['Which quantity is not conserved in particle interactions?','Kinetic energy',['Charge','Baryon number','Lepton number'],'Kinetic energy can be converted to mass and vice versa.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Check charge, baryon number and lepton number.',steps:[['Answer',a],['Why',why]]};
 }},
 {id:'rutherford',name:'Rutherford scattering',marks:1,quick:true,gen(r){
  const list=[['Most alpha particles passed straight through the gold foil. What does this show?','The atom is mostly empty space',['The nucleus is positive','Electrons are negative','Gold is a metal'],'Only a tiny fraction came close to a nucleus.'],['A very small number of alpha particles were deflected by more than 90°. What does this show?','The nucleus is very small, dense and positively charged',['The atom is empty space','Electrons orbit the nucleus','Alpha particles are negative'],'Large deflections need a strong repulsion from a concentrated charge.'],['Why must the foil be very thin?','So that each alpha particle is scattered by only one nucleus',['So it melts easily','To make it cheaper','So it is invisible'],'Multiple scattering would confuse the results.'],['Why is the experiment done in a vacuum?','So the alpha particles are not absorbed by air',['To stop the foil oxidising','To keep the foil cool','To increase the deflection'],'Alpha particles have a range of only a few cm in air.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about what most particles did and what a few did.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 27. Radioactivity and nuclear energy ======================= */
labChapter({id:'p-radioactivity',unit:'m6',year:2,num:27,title:'Radioactivity and nuclear energy',blurb:'Decay equations, activity, half-life, exponential decay, binding energy, fission and fusion',spec:'6.4.3–6.4.4',
defs:[['Radioactive decay','The spontaneous and random emission of radiation from an unstable nucleus.'],['Activity','The rate of decay of nuclei in a sample, measured in becquerels (Bq).'],['Decay constant','The probability that an individual nucleus will decay per unit time.'],['Half-life','The average time taken for half of the active nuclei in a sample to decay.'],['Mass defect','The difference between the mass of the separated nucleons and the mass of the nucleus.'],['Binding energy','The minimum energy needed to separate a nucleus into its individual protons and neutrons.'],['Nuclear fission','The splitting of a large nucleus into two smaller nuclei, releasing energy.'],['Nuclear fusion','The joining of two light nuclei to form a heavier nucleus, releasing energy.']],
learn:[
 {t:'note',h:'Radiation',b:T`<p><b>Alpha</b> ($^4_2\mathrm{He}$): strongly ionising, stopped by paper. <b>Beta-minus</b> (electron): moderately ionising, stopped by a few mm of aluminium. <b>Gamma</b> (EM photon): weakly ionising, reduced by several cm of lead. Decay is <b>spontaneous</b> (unaffected by external conditions) and <b>random</b> (cannot predict which nucleus decays next).</p><p>In α decay $A$ falls by 4 and $Z$ by 2. In β⁻ decay $A$ is unchanged and $Z$ rises by 1.</p>`},
 {t:'formula',name:'Activity',ref:'activity'},{t:'formula',name:'Exponential decay',ref:'decay'},{t:'formula',name:'Half-life',ref:'halflife'},
 {t:'worked',h:'Worked example: carbon dating',q:'A sample has 30% of the C-14 activity of living wood. The half-life of C-14 is 5700 years. Find its age.',steps:[['Decay constant',T`$\lambda = \dfrac{\ln 2}{5700} = 1.22 \times 10^{-4}$ y⁻¹`],['Equation',T`$0.30 = \mathrm{e}^{-\lambda t}$`],['Age',T`$t = \dfrac{-\ln 0.30}{1.22 \times 10^{-4}} = 9900$ years`]]},
 {t:'note',h:'Binding energy',b:T`<p>The mass of a nucleus is less than the mass of its separate nucleons. The mass defect is equivalent to the binding energy by $\Delta E = \Delta mc^2$. Binding energy per nucleon peaks at iron-56: fission of heavy nuclei and fusion of light nuclei both move towards iron and release energy.</p>`},
 {t:'formula',name:'Mass–energy',ref:'emc2'},
 {t:'note',h:'Fission reactors and fusion',b:T`<p>In a reactor, a slow neutron induces fission of U-235, releasing more neutrons (a chain reaction). The <b>moderator</b> slows neutrons; <b>control rods</b> absorb neutrons; the <b>coolant</b> removes heat. Fusion needs very high temperatures so that nuclei overcome their electrostatic repulsion.</p>`}
],
types:[
 {id:'equations',name:'Decay equations',marks:2,quick:true,gen(r){
  const list=[['U',92,238,'Th',90,'alpha'],['Ra',88,226,'Rn',86,'alpha'],['Po',84,210,'Pb',82,'alpha'],['Am',95,241,'Np',93,'alpha'],['C',6,14,'N',7,'beta'],['Sr',38,90,'Y',39,'beta'],['Co',27,60,'Ni',28,'beta'],['I',53,131,'Xe',54,'beta']];
  const NAMES={Th:'thorium',Rn:'radon',Pb:'lead',Np:'neptunium',N:'nitrogen',Y:'yttrium',Ni:'nickel',Xe:'xenon'};
  const [X,Z,A,Y,Z2,type]=r.pick(list),A2=type==='alpha'?A-4:A,askA=r.chance(.5);
  return {q:T`$^{${A}}_{${Z}}\mathrm{${X}}$ decays by ${type==='alpha'?'alpha':'beta-minus'} emission to form ${NAMES[Y]} (${Y}). What is the ${askA?'nucleon number':'proton number'} of the ${NAMES[Y]} nucleus?`,a:{type:'num',value:askA?A2:Z2,tol:0,show:String(askA?A2:Z2)},hint:type==='alpha'?'Alpha: A − 4, Z − 2.':'Beta-minus: A unchanged, Z + 1.',
   steps:[['Equation',type==='alpha'?T`$^{${A}}_{${Z}}\mathrm{${X}} \to {}^{${A2}}_{${Z2}}\mathrm{${Y}} + {}^{4}_{2}\alpha$`:T`$^{${A}}_{${Z}}\mathrm{${X}} \to {}^{${A}}_{${Z2}}\mathrm{${Y}} + {}^{0}_{-1}\beta + \bar{\nu}_e$`],['Answer',T`${askA?'Nucleon':'Proton'} number $= ${askA?A2:Z2}$`]]};
 }},
 {id:'activity',name:'Activity and decay constant',marks:2,booklet:['activity','halflife'],gen(r){
  const th=r.pick([[8.0,'days',86400],[5.27,'years',3.16e7],[30,'s',1],[15,'hours',3600],[1600,'years',3.16e7]]),ts=th[0]*th[2],lam=Math.log(2)/ts,N=r.real(1,9,1)*10**r.int(12,20),A=lam*N;
  if(r.chance(.5))return {q:T`An isotope has a half-life of ${th[0]} ${th[1]}. Calculate its decay constant in s⁻¹.`,a:ans(lam,'s⁻¹'),hint:'λ = ln 2 / t½, with t½ in seconds.',steps:[['Half-life in s',T`$${th[0]} \times ${n(th[2])} = ${n(ts)}$ s`],['Decay constant',T`$\lambda = \dfrac{\ln 2}{${n(ts)}} = ${n(lam)}$ s⁻¹`]]};
  return {q:T`A sample contains $${n(N)}$ nuclei of an isotope with half-life ${th[0]} ${th[1]}. Calculate its activity.`,a:ans(A,'Bq'),hint:'λ = ln 2/t½ (in s), then A = λN.',steps:[['Decay constant',T`$\lambda = ${n(lam)}$ s⁻¹`],['Activity',T`$A = \lambda N = ${n(A)}$ Bq`]]};
 }},
 {id:'halves',name:'Half-lives (whole numbers)',marks:2,quick:true,gen(r){
  const A0=r.pick([800,1200,1600,3200,6400]),k=r.int(1,5),th=r.pick([2,5,8,12,20]);
  return {q:T`A sample has an activity of ${A0} Bq. Its half-life is ${th} hours. What is the activity after ${k*th} hours?`,a:ans(A0/2**k,'Bq'),hint:'Count the half-lives.',steps:[['Number of half-lives',T`$\dfrac{${k*th}}{${th}} = ${k}$`],['Activity',T`$${A0} \times \left(\tfrac{1}{2}\right)^{${k}} = ${n(A0/2**k)}$ Bq`]]};
 }},
 {id:'exp-decay',name:'Exponential decay',marks:3,booklet:['decay','halflife'],gen(r){
  const th=r.real(2,30,1),t=r.real(1,60,1),A0=r.int(100,5000),lam=Math.log(2)/th,A=A0*Math.exp(-lam*t);
  if(r.chance(.5))return {q:T`An isotope has a half-life of ${th} days. A sample has an activity of ${A0} Bq. Find its activity after ${t} days.`,a:ans(A,'Bq'),hint:'A = A₀e^(−λt), with λ = ln 2/t½ in the same time unit.',
   steps:[['Decay constant',T`$\lambda = \dfrac{\ln 2}{${th}} = ${n(lam)}$ day⁻¹`],['Activity',T`$A = ${A0}\mathrm{e}^{-${n(lam)} \times ${t}} = ${n(A)}$ Bq`]]};
  const frac=r.pick([0.8,0.6,0.3,0.1,0.05]),tt=-Math.log(frac)/lam;
  return {q:T`An isotope has a half-life of ${th} days. How long until only ${frac*100}% of the original nuclei remain?`,a:ans(tt,'days'),hint:'Take ln of both sides: t = −ln(N/N₀)/λ.',
   steps:[['Decay constant',T`$\lambda = ${n(lam)}$ day⁻¹`],['Solve',T`$t = \dfrac{-\ln ${frac}}{${n(lam)}} = ${n(tt)}$ days`]]};
 }},
 {id:'mass-defect',name:'Mass defect and binding energy',marks:3,booklet:['emc2'],gen(r){
  const nuc=r.pick([['helium-4',2,2,4.001506],['lithium-7',3,4,7.014357],['carbon-12',6,6,11.996709],['oxygen-16',8,8,15.990526]]),mp=1.007276,mn=1.008665,dm=nuc[1]*mp+nuc[2]*mn-nuc[3],E=dm*1.661e-27*c*c;
  return {q:T`A ${nuc[0]} nucleus (${nuc[1]} protons, ${nuc[2]} neutrons) has a mass of ${nuc[3]} u. Proton mass = 1.007276 u; neutron mass = 1.008665 u. Calculate (a) the mass defect in u and (b) the binding energy in joules. (1 u = $1.661 \times 10^{-27}$ kg)`,
   parts:[{label:'(a)',a:ans(dm,'u',{sf:3})},{label:'(b)',a:ans(E,'J')}],hint:'Mass defect = total mass of nucleons − mass of nucleus. Then ΔE = Δmc² with Δm in kg.',
   steps:[['Nucleons',T`$${nuc[1]}(1.007276) + ${nuc[2]}(1.008665) = ${n(nuc[1]*mp+nuc[2]*mn,7)}$ u`],['Mass defect',T`$${n(nuc[1]*mp+nuc[2]*mn,7)} - ${nuc[3]} = ${n(dm,4)}$ u`],['Binding energy',T`$${n(dm*1.661e-27)} \times (3.00 \times 10^{8})^2 = ${n(E)}$ J`]]};
 }},
 {id:'reactor',name:'Fission, fusion and reactors',marks:1,quick:true,gen(r){
  const list=[['What is the job of the moderator in a fission reactor?','To slow down neutrons so they are more likely to cause fission',['To absorb neutrons','To remove heat from the core','To shield workers from radiation'],'Slow (thermal) neutrons are absorbed by U-235 more readily.'],['What do control rods do?','Absorb neutrons to control the rate of fission',['Slow down neutrons','Carry heat to the turbines','Start the fusion reaction'],'Lowering them reduces the number of neutrons.'],['Why does fusion need extremely high temperatures?','Nuclei need huge kinetic energies to overcome electrostatic repulsion',['To melt the fuel','To make neutrons','Because fusion absorbs energy'],'Positive nuclei repel; they must get within range of the strong force.'],['Which nucleus has the highest binding energy per nucleon?','Iron-56',['Hydrogen-1','Uranium-235','Helium-4'],'It is the most stable; fission and fusion both move towards it.'],['Why is energy released in fission?','The products have a higher binding energy per nucleon, so their total mass is less',['Neutrons are destroyed','Electrons are released','The nucleus gains mass'],'The mass difference is released as energy (ΔE = Δmc²).']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about neutrons and binding energy per nucleon.',steps:[['Answer',a],['Why',why]]};
 }},
 {id:'radiation',name:'Alpha, beta and gamma',marks:1,quick:true,gen(r){
  const list=[['Which radiation is stopped by a sheet of paper?','Alpha',['Beta-minus','Gamma','All three'],'Alpha particles are very strongly ionising, so they lose energy quickly.'],['Which radiation is most penetrating?','Gamma',['Alpha','Beta-minus','They are equal'],'Gamma rays are weakly ionising photons.'],['What does “random” mean for radioactive decay?','You cannot predict which nucleus will decay next, or when',['Decay rate depends on temperature','All nuclei decay at the same time','The decay rate is always increasing'],'Only probabilities can be given.'],['What does “spontaneous” mean for radioactive decay?','It is not affected by external factors such as temperature or pressure',['It happens only when heated','It needs a neutron to start it','It happens at regular intervals'],'Decay depends only on the nucleus.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'More ionising means less penetrating.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 28. Medical imaging ======================= */
labChapter({id:'p-medical',unit:'m6',year:2,num:28,title:'Medical imaging',blurb:'X-rays and attenuation, CAT scans, tracers and PET, gamma cameras and ultrasound',spec:'6.5',
defs:[['Attenuation','The decrease in intensity of radiation as it passes through a material.'],['Acoustic impedance','The product of the density of a material and the speed of sound in it, Z = ρc.'],['Piezoelectric effect','The production of a p.d. across a crystal when it is compressed, and vice versa; used to produce and detect ultrasound.'],['Medical tracer','A radioactive substance put into the body to show the function of an organ from the gamma rays it emits.']],
learn:[
 {t:'note',h:'X-rays',b:T`<p>X-rays are produced when fast electrons hit a metal target. They are attenuated by four mechanisms: <b>simple scatter</b> (1–20 keV), the <b>photoelectric effect</b> (below 100 keV, the main one in bone imaging), <b>Compton scattering</b> (0.5–5 MeV) and <b>pair production</b> (above 1.02 MeV). Contrast media (barium, iodine) have a high atomic number, so they absorb X-rays strongly.</p>`},
 {t:'formula',name:'Attenuation',ref:'atten'},
 {t:'note',h:'CAT scans, tracers and PET',b:T`<p>A CAT scanner rotates an X-ray tube around the patient to build a 3D image. Tracers such as technetium-99m (gamma, half-life 6 hours) are detected by a <b>gamma camera</b> (collimator, scintillator, photomultiplier tubes). In <b>PET</b> scans, fluorine-18 emits positrons that annihilate with electrons, producing two gamma photons travelling in opposite directions; the arrival-time difference locates the source.</p>`},
 {t:'note',h:'Ultrasound',b:T`<p>Ultrasound (above 20 kHz; 1–15 MHz in medicine) is produced and detected by piezoelectric transducers. It reflects at boundaries between materials with different acoustic impedances. A coupling gel removes air, because almost all ultrasound reflects at an air–skin boundary. A-scans give depths; B-scans build 2D images. Doppler ultrasound measures blood speed.</p>`},
 {t:'formula',name:'Acoustic impedance',ref:'Zrc'},{t:'formula',name:'Intensity reflection coefficient',ref:'reflect'},{t:'formula',name:'Doppler ultrasound',ref:'dopplerUS'},
 {t:'worked',h:'Worked example: reflection at a boundary',q:'Find the fraction of ultrasound reflected at a fat (Z = 1.38 × 10⁶) – muscle (Z = 1.70 × 10⁶ kg m⁻² s⁻¹) boundary.',steps:[['Equation',T`$\dfrac{I_r}{I_0} = \dfrac{(Z_2 - Z_1)^2}{(Z_2 + Z_1)^2}$`],['Substitute',T`$\dfrac{(0.32 \times 10^{6})^2}{(3.08 \times 10^{6})^2} = 0.011$`],['Meaning','About 1% is reflected, so most passes into the muscle.']]}
],
types:[
 bankType('medical'),
 {id:'attenuation',name:'X-ray attenuation',marks:3,booklet:['atten'],gen(r){
  const mu=r.real(0.1,3,1),x=r.real(0.5,10,1),I0=r.int(10,500),I=I0*Math.exp(-mu*x);
  if(r.chance(.5))return {q:T`An X-ray beam of intensity ${I0} W m⁻² passes through ${x} cm of material with attenuation coefficient ${mu} cm⁻¹. Find the transmitted intensity.`,a:ans(I,'W m⁻²'),hint:'I = I₀e^(−μx).',steps:[['Equation',T`$I = ${I0}\mathrm{e}^{-${mu} \times ${x}}$`],['Answer',T`$I = ${n(I)}$ W m⁻²`]]};
  const hvt=Math.log(2)/mu;
  return {q:T`A material has an attenuation coefficient of ${mu} cm⁻¹. What thickness halves the intensity of an X-ray beam?`,a:ans(hvt,'cm'),hint:'½ = e^(−μx), so x = ln 2/μ.',steps:[['Equation',T`$\tfrac{1}{2} = \mathrm{e}^{-${mu}x}$`],['Solve',T`$x = \dfrac{\ln 2}{${mu}} = ${n(hvt)}$ cm`]]};
 }},
 {id:'impedance',name:'Acoustic impedance',marks:2,quick:true,booklet:['Zrc'],gen(r){
  const m=r.pick([['soft tissue',1060,1540],['bone',1900,4000],['fat',925,1450],['muscle',1075,1590],['blood',1060,1570],['air',1.3,330]]),Z=m[1]*m[2];
  return {q:T`Calculate the acoustic impedance of ${m[0]} (density ${m[1]} kg m⁻³, speed of sound ${m[2]} m s⁻¹).`,a:ans(Z,'kg m⁻² s⁻¹'),hint:'Z = ρc.',steps:[['Impedance',T`$Z = ${m[1]} \times ${m[2]} = ${n(Z)}$ kg m⁻² s⁻¹`]]};
 }},
 {id:'reflection',name:'Reflection at boundaries',marks:2,booklet:['reflect'],gen(r){
  const Z=[['air',430],['soft tissue',1.63e6],['bone',7.8e6],['fat',1.34e6],['muscle',1.71e6],['gel',1.5e6]];
  const [a,b]=r.shuffle(Z).slice(0,2),f=(b[1]-a[1])**2/(b[1]+a[1])**2;
  return {q:T`Ultrasound meets a boundary between ${a[0]} (Z = $${n(a[1])}$) and ${b[0]} (Z = $${n(b[1])}$ kg m⁻² s⁻¹). What fraction of the intensity is reflected?`,a:{type:'num',value:f,tol:Math.max(0.0005,f*0.01),show:n(f)},hint:'I_r/I₀ = (Z₂ − Z₁)²/(Z₂ + Z₁)².',
   steps:[['Equation',T`$\dfrac{(${n(b[1])} - ${n(a[1])})^2}{(${n(b[1])} + ${n(a[1])})^2}$`],['Answer',T`$${n(f)}$`]]};
 }},
 {id:'ascan',name:'Ultrasound A-scans',marks:2,gen(r){
  const v=r.pick([1540,1500,1580]),t=r.real(20,200,0)*1e-6,d=v*t/2;
  return {q:T`An ultrasound pulse travels at ${v} m s⁻¹ in tissue. An echo returns $${n(t*1e6)}$ μs after the pulse is sent. How deep is the boundary?`,a:ans(d,'m'),hint:'The pulse travels there and back: depth = vt/2.',steps:[['Total distance',T`$${v} \times ${n(t)} = ${n(v*t)}$ m`],['Depth',T`$\dfrac{${n(v*t)}}{2} = ${n(d)}$ m`]]};
 }},
 {id:'doppler',name:'Doppler ultrasound',marks:3,booklet:['dopplerUS'],gen(r){
  const f=r.pick([2,3,5,8])*1e6,v=r.real(0.1,0.8,2),th=r.pick([30,45,60]),cS=1540,df=2*f*v*Math.cos(th*D)/cS;
  return {q:T`Ultrasound of frequency ${n(f/1e6)} MHz is directed at ${th}° to blood flowing at ${v} m s⁻¹. The speed of sound in blood is ${cS} m s⁻¹. Calculate the frequency shift.`,a:ans(df,'Hz'),hint:'Δf = 2fv cos θ / c.',
   steps:[['Equation',T`$\Delta f = \dfrac{2fv\cos\theta}{c}$`],['Answer',T`$\dfrac{2 \times ${n(f)} \times ${v} \times \cos ${th}°}{${cS}} = ${n(df)}$ Hz`]]};
 }},
 {id:'pet',name:'PET and annihilation',marks:2,booklet:['emc2','Ehf'],gen(r){
  const E=2*9.11e-31*c*c,each=E/2;
  return r.chance(.5)?{q:T`In a PET scan, a positron annihilates with an electron (both effectively at rest). Calculate the energy of each gamma photon produced. (Electron mass $= 9.11 \times 10^{-31}$ kg)`,a:ans(each,'J'),hint:'Total energy = 2mₑc², shared between two photons.',steps:[['Total energy',T`$2 \times 9.11 \times 10^{-31} \times (3.00 \times 10^{8})^2 = ${n(E)}$ J`],['Each photon',T`$${n(each)}$ J`]]}
   :{q:'Why are two gamma photons produced, travelling in opposite directions, when a positron annihilates with an electron?',a:mc('To conserve momentum: the total momentum before is about zero',['To conserve charge','Because the positron splits in two','Because gamma rays always travel in pairs']),hint:'What must the total momentum be afterwards?',steps:[['Answer','The particles are almost at rest, so the photons must have equal and opposite momenta.']]};
 }},
 {id:'xray-mech',name:'X-ray interactions and imaging',marks:1,quick:true,gen(r){
  const list=[['Which attenuation mechanism dominates for X-rays below about 100 keV in diagnostic imaging?','The photoelectric effect',['Pair production','Compton scattering','Simple scatter only'],'Bone (higher atomic number) absorbs more by the photoelectric effect, giving contrast.'],['Why is barium sulfate used as a contrast medium?','Barium has a high atomic number, so it absorbs X-rays strongly',['It is radioactive','It glows under X-rays','It reflects ultrasound'],'It shows the outline of the digestive tract.'],['What is the job of the collimator in a gamma camera?','Only lets through gamma photons travelling parallel to its tubes',['Converts gamma rays to light','Amplifies the electrical signal','Produces the gamma rays'],'This gives a sharp image.'],['Why is a coupling gel used in ultrasound scans?','To avoid an air gap, where almost all the ultrasound would be reflected',['To cool the transducer','To kill bacteria','To make the probe slide off'],'Air and skin have very different acoustic impedances.'],['Why is technetium-99m a good medical tracer?','It emits only gamma rays and has a half-life of about 6 hours',['It emits alpha particles','It has a half-life of thousands of years','It is not radioactive'],'Gamma leaves the body to be detected; the short half-life limits the dose.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about the atomic number and acoustic impedance.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});
})();
