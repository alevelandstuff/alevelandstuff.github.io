/* Physics Lab · Module 4: electrons, waves and photons. */
(function(){
'use strict';
const {sci,ans,mc}=LK,{defsType,bankType,T,C}=PH;
const D=Math.PI/180;
const n=(v,k=3)=>sci(v,k);
const e=C.e,h=C.h,c=C.c;

/* ======================= 10. Charge and current ======================= */
labChapter({id:'p-current',unit:'m4',year:1,num:10,title:'Charge and current',blurb:'Current, charge carriers, Kirchhoff’s first law and drift velocity',spec:'4.1',
defs:[['Electric current','The rate of flow of charge.'],['Coulomb (C)','The charge that passes a point when a current of 1 A flows for 1 s.'],['Kirchhoff’s first law','The sum of the currents entering a junction equals the sum of the currents leaving it (charge is conserved).'],['Elementary charge','The magnitude of the charge on an electron, 1.60 × 10⁻¹⁹ C; all charges are integer multiples of it.'],['Mean drift velocity','The average velocity of the charge carriers along a conductor.']],
learn:[
 {t:'note',h:'Current and charge',b:T`<p>Current is the rate of flow of charge. In metals the charge carriers are free electrons; in electrolytes they are ions. Conventional current flows from + to −, opposite to electron flow.</p><p>Charge is quantised: any charge is a whole number multiple of $e = 1.60 \times 10^{-19}$ C.</p>`},
 {t:'formula',name:'Charge and current',ref:'QIt'},
 {t:'note',h:'Kirchhoff’s first law',b:T`<p>At a junction, total current in = total current out. This is conservation of charge.</p>`},
 {t:'note',h:'Mean drift velocity',b:T`<p>$I = Anev$, where $n$ is the number density of charge carriers (per m³). Metals have huge $n$ (about $10^{28}$–$10^{29}$ m⁻³), so the drift velocity is tiny (mm s⁻¹). Semiconductors have much smaller $n$, so carriers drift faster for the same current; insulators have $n \approx 0$.</p>`},
 {t:'formula',name:'Current in a conductor',ref:'Anev'},
 {t:'worked',h:'Worked example: drift velocity',q:'A copper wire of cross-sectional area 1.0 × 10⁻⁶ m² carries 2.0 A. Copper has n = 8.5 × 10²⁸ m⁻³. Find the mean drift velocity.',steps:[['Rearrange',T`$v = \dfrac{I}{Ane}$`],['Substitute',T`$v = \dfrac{2.0}{(1.0 \times 10^{-6})(8.5 \times 10^{28})(1.60 \times 10^{-19})}$`],['Answer',T`$v = 1.5 \times 10^{-4}$ m s⁻¹`]]}
],
types:[
 bankType('current'),
 {id:'QIt',name:'Charge, current and time',marks:2,quick:true,booklet:['QIt'],gen(r){
  const I=r.real(0.1,12,1),t=r.int(5,600),Q=I*t,w=r.int(0,2);
  const qs=[[T`A current of ${I} A flows for ${t} s. How much charge passes?`,ans(Q,'C'),T`$Q = It = ${I} \times ${t} = ${n(Q)}$ C`],[T`A charge of ${n(Q)} C passes a point in ${t} s. What is the current?`,ans(I,'A'),T`$I = \dfrac{Q}{t} = ${n(I)}$ A`],[T`How long does it take ${n(Q)} C to pass a point when the current is ${I} A?`,ans(t,'s'),T`$t = \dfrac{Q}{I} = ${n(t)}$ s`]];
  return {q:qs[w][0],a:qs[w][1],hint:'Q = It.',steps:[['Answer',qs[w][2]]]};
 }},
 {id:'electrons',name:'Number of electrons',marks:2,booklet:['QIt'],gen(r){
  const I=r.real(0.2,5,1)*(r.chance(.5)?1:1e-3),t=r.int(2,120),N=I*t/e;
  return {q:T`A current of $${n(I)}$ A flows for ${t} s. How many electrons pass a point?`,a:ans(N,''),hint:'Find the charge, then divide by e = 1.60 × 10⁻¹⁹ C.',
   steps:[['Charge',T`$Q = It = ${n(I*t)}$ C`],['Number',T`$N = \dfrac{Q}{e} = \dfrac{${n(I*t)}}{1.60 \times 10^{-19}} = ${n(N)}$`]]};
 }},
 {id:'kirchhoff1',name:'Kirchhoff’s first law',marks:1,quick:true,gen(r){
  const a=r.real(0.2,3,1),b=r.real(0.2,3,1),c2=r.real(0.1,Math.min(a,b),1);
  return {q:T`Currents of ${a} A and ${b} A flow into a junction. One wire carries ${c2} A out. What current flows out through the only other wire?`,a:ans(a+b-c2,'A'),hint:'Current in = current out.',steps:[['Kirchhoff’s first law',T`$${a} + ${b} = ${c2} + I$`],['Answer',T`$I = ${n(a+b-c2)}$ A`]]};
 }},
 {id:'drift',name:'Mean drift velocity',marks:3,booklet:['Anev'],gen(r){
  const I=r.real(0.5,10,1),d=r.real(0.3,2,1),A=Math.PI*(d*1e-3)**2/4,nn=r.pick([8.5e28,5.9e28,1.8e29,6.0e28]),v=I/(A*nn*e);
  return {q:T`A wire of diameter ${d} mm carries a current of ${I} A. The number density of free electrons is $${n(nn,2)}$ m⁻³. Calculate the mean drift velocity.`,a:ans(v,'m s⁻¹'),hint:'Find A = πd²/4 in m², then v = I/(Ane).',booklet:['areaCircle'],
   steps:[['Area',T`$A = \dfrac{\pi(${d} \times 10^{-3})^2}{4} = ${n(A)}$ m²`],['Drift velocity',T`$v = \dfrac{${I}}{${n(A)} \times ${n(nn,2)} \times 1.60 \times 10^{-19}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'carriers',name:'Conductors, semiconductors and insulators',marks:1,quick:true,gen(r){
  const list=[['Which has the largest number density of charge carriers?','A metal such as copper',['A semiconductor such as silicon','An insulator such as glass','They are all the same'],'Metals have about 10²⁸ free electrons per m³.'],['The same current flows through a copper wire and a silicon sample of equal area. Where is the drift velocity larger?','In the silicon',['In the copper','They are equal','It depends only on the length'],'v = I/(Ane): smaller n means larger v.'],['What are the charge carriers in an electrolyte?','Positive and negative ions',['Free electrons only','Protons','Neutrons'],'Ions move through the liquid.'],['What is the direction of conventional current?','From positive to negative, opposite to electron flow',['From negative to positive, the same as electron flow','Always clockwise','From earth to live'],'Conventional current was defined before the electron was discovered.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about n in I = Anev.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 11. Energy, power and resistance ======================= */
labChapter({id:'p-resistance',unit:'m4',year:1,num:11,title:'Energy, power and resistance',blurb:'Potential difference, e.m.f., resistance, I–V characteristics, resistivity and power',spec:'4.2',
defs:[['Potential difference','The energy transferred from electrical energy to other forms per unit charge.'],['Electromotive force (e.m.f.)','The energy transferred from other forms to electrical energy per unit charge.'],['Volt (V)','The potential difference when 1 J of energy is transferred per coulomb of charge.'],['Resistance','The potential difference across a component divided by the current through it.'],['Ohm (Ω)','The resistance of a component with a p.d. of 1 V across it when a current of 1 A flows through it.'],['Ohm’s law','For a metallic conductor at constant temperature, the current is directly proportional to the potential difference.'],['Resistivity','The resistance of a sample multiplied by its cross-sectional area, divided by its length: ρ = RA/L.'],['Kilowatt-hour','The energy transferred by a 1 kW device in 1 hour, equal to 3.6 × 10⁶ J.']],
learn:[
 {t:'note',h:'p.d. and e.m.f.',b:T`<p>Both are energy per unit charge, measured in volts. <b>e.m.f.</b> is energy transferred <i>to</i> electrical energy (in a cell); <b>p.d.</b> is energy transferred <i>from</i> electrical energy (in a component).</p><p>An electron accelerated through p.d. $V$ gains kinetic energy $eV$.</p>`},
 {t:'formula',name:'Energy and charge',ref:'WVQ'},{t:'formula',name:'Electron gun',ref:'eVk'},
 {t:'note',h:'Resistance and I–V characteristics',b:T`<p>$R = \dfrac{V}{I}$. An ohmic conductor (resistor at constant temperature) has a straight-line I–V graph through the origin. A filament lamp’s resistance rises as it heats up. A diode conducts only above a threshold of about 0.6 V in the forward direction. A thermistor’s (NTC) resistance falls as temperature rises; an LDR’s resistance falls as light intensity rises.</p>`},
 {t:'formula',name:'Resistance',ref:'VIR'},
 {t:'formula',name:'Resistivity',ref:'resistivity'},
 {t:'worked',h:'Worked example: resistance of a wire',q:'Find the resistance of 2.0 m of wire with diameter 0.50 mm and resistivity 4.9 × 10⁻⁷ Ω m.',steps:[['Area',T`$A = \dfrac{\pi(0.50 \times 10^{-3})^2}{4} = 1.96 \times 10^{-7}$ m²`],['Resistance',T`$R = \dfrac{\rho L}{A} = \dfrac{4.9 \times 10^{-7} \times 2.0}{1.96 \times 10^{-7}} = 5.0\ \Omega$`]]},
 {t:'note',h:'Power and cost',b:T`<p>$P = VI = I^2R = \dfrac{V^2}{R}$ and energy $W = VIt$. Electricity bills use the kilowatt-hour: energy (kW h) = power (kW) × time (h).</p>`},
 {t:'formula',name:'Electrical power',ref:'PVI'},{t:'formula',name:'Electrical energy',ref:'WVIt'},
 {t:'trap',b:'Resistivity is a property of the material (and temperature); resistance depends on the sample’s length and area too.'}
],
types:[
 bankType('resistance'),
 {id:'VIR',name:'Resistance, p.d. and current',marks:1,quick:true,booklet:['VIR'],gen(r){
  const R=r.pick([4.7,10,22,47,68,100,150,220,330,470,1000]),I=r.real(0.01,2,2),V=I*R,w=r.int(0,2);
  const qs=[[T`A current of ${I} A flows through a ${R} Ω resistor. What is the p.d. across it?`,ans(V,'V'),T`$V = IR = ${n(V)}$ V`],[T`The p.d. across a ${R} Ω resistor is ${n(V)} V. What is the current?`,ans(I,'A'),T`$I = \dfrac{V}{R} = ${n(I)}$ A`],[T`A p.d. of ${n(V)} V drives ${I} A through a component. What is its resistance?`,ans(R,'Ω'),T`$R = \dfrac{V}{I} = ${n(R)}\ \Omega$`]];
  return {q:qs[w][0],a:qs[w][1],hint:'V = IR.',steps:[['Answer',qs[w][2]]]};
 }},
 {id:'WVQ',name:'Energy, p.d. and charge',marks:2,quick:true,booklet:['WVQ'],gen(r){
  const V=r.pick([1.5,3,4.5,6,9,12,230]),Q=r.int(2,500),W=V*Q;
  if(r.chance(.5))return {q:T`How much energy is transferred when ${Q} C of charge passes through a p.d. of ${V} V?`,a:ans(W,'J'),hint:'W = VQ.',steps:[['Energy',T`$W = VQ = ${V} \times ${Q} = ${n(W)}$ J`]]};
  const NeV=r.int(50,5000),Ek=NeV*e;
  return {q:T`An electron is accelerated from rest through a p.d. of ${NeV} V. Calculate its kinetic energy in joules.`,a:ans(Ek,'J'),hint:'Energy = eV.',booklet:['eVk'],steps:[['Energy',T`$E = eV = 1.60 \times 10^{-19} \times ${NeV} = ${n(Ek)}$ J`]]};
 }},
 {id:'electron-speed',name:'Speed of an accelerated electron',marks:3,booklet:['eVk'],gen(r){
  const V=r.int(20,3000),v=Math.sqrt(2*e*V/C.me);
  return {q:T`An electron is accelerated from rest through a potential difference of ${V} V. Calculate its final speed. (Electron mass $= 9.11 \times 10^{-31}$ kg.)`,a:ans(v,'m s⁻¹'),hint:'eV = ½mv².',
   steps:[['Energy',T`$eV = 1.60 \times 10^{-19} \times ${V} = ${n(e*V)}$ J`],['Speed',T`$v = \sqrt{\dfrac{2eV}{m}} = \sqrt{\dfrac{2 \times ${n(e*V)}}{9.11 \times 10^{-31}}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'resistivity',name:'Resistivity',marks:3,booklet:['resistivity','areaCircle'],gen(r){
  const mat=r.pick([['copper',1.7e-8],['constantan',4.9e-7],['nichrome',1.1e-6],['aluminium',2.8e-8]]),d=r.real(0.2,1,2),L=r.real(0.5,5,1),A=Math.PI*(d*1e-3)**2/4,R=mat[1]*L/A;
  if(r.chance(.5))return {q:T`Calculate the resistance of a ${mat[0]} wire of length ${L} m and diameter ${d} mm. (Resistivity of ${mat[0]} $= ${n(mat[1],2)}$ Ω m.)`,a:ans(R,'Ω'),hint:'Area = πd²/4 in m². Then R = ρL/A.',
   steps:[['Area',T`$A = ${n(A)}$ m²`],['Resistance',T`$R = \dfrac{${n(mat[1],2)} \times ${L}}{${n(A)}} = ${n(R)}\ \Omega$`]]};
  return {q:T`A wire of length ${L} m and diameter ${d} mm has a resistance of $${n(R)}$ Ω. Calculate the resistivity of its material.`,a:ans(mat[1],'Ω m'),hint:'ρ = RA/L.',
   steps:[['Area',T`$A = ${n(A)}$ m²`],['Resistivity',T`$\rho = \dfrac{RA}{L} = \dfrac{${n(R)} \times ${n(A)}}{${L}} = ${n(mat[1])}$ Ω m`]]};
 }},
 {id:'power',name:'Electrical power',marks:2,quick:true,booklet:['PVI'],gen(r){
  const R=r.pick([2,5,8,12,20,47,100]),I=r.real(0.2,5,1),V=I*R,w=r.int(0,2);
  const qs=[[T`A ${R} Ω resistor carries ${I} A. Find the power dissipated.`,ans(I*I*R,'W'),T`$P = I^2R = (${I})^2 \times ${R} = ${n(I*I*R)}$ W`],[T`A p.d. of ${n(V)} V is applied across a ${R} Ω resistor. Find the power dissipated.`,ans(V*V/R,'W'),T`$P = \dfrac{V^2}{R} = \dfrac{(${n(V)})^2}{${R}} = ${n(V*V/R)}$ W`],[T`A heater draws ${I} A from a ${n(V)} V supply. Find its power.`,ans(V*I,'W'),T`$P = VI = ${n(V)} \times ${I} = ${n(V*I)}$ W`]];
  return {q:qs[w][0],a:qs[w][1],hint:'Pick the power equation that uses the quantities you know.',steps:[['Power',qs[w][2]]]};
 }},
 {id:'kwh',name:'Energy and the kilowatt-hour',marks:2,gen(r){
  const P=r.pick([0.06,0.1,0.8,1.2,2,2.5,3]),hrs=r.pick([0.5,1.5,2,3,4,6,8]),cost=r.int(18,40),kWh=P*hrs;
  return {q:T`A ${P*1000} W appliance is used for ${hrs} hours. Electricity costs ${cost}p per kW h. Calculate (a) the energy in kW h and (b) the cost in pence.`,
   parts:[{label:'(a)',a:ans(kWh,'kW h')},{label:'(b)',a:ans(kWh*cost,'p')}],hint:'Energy (kW h) = power (kW) × time (h).',
   steps:[['Power in kW',T`$${P*1000}$ W $= ${P}$ kW`],['Energy',T`$${P} \times ${hrs} = ${n(kWh)}$ kW h`],['Cost',T`$${n(kWh)} \times ${cost} = ${n(kWh*cost)}$p`]]};
 }},
 {id:'iv',name:'I–V characteristics',marks:1,quick:true,gen(r){
  const list=[['Why does the resistance of a filament lamp increase as the current increases?','The filament gets hotter, so its ions vibrate more and collide more with electrons',['The filament gets longer','The number of electrons decreases','The p.d. across it decreases'],'Higher temperature means more frequent collisions, so a larger p.d. is needed per amp.'],['What happens to an NTC thermistor’s resistance as it gets hotter?','It decreases',['It increases','It stays the same','It becomes infinite'],'More charge carriers are released as temperature rises.'],['What happens to an LDR’s resistance as the light intensity increases?','It decreases',['It increases','It stays the same','It drops to zero instantly'],'Light releases more charge carriers.'],['Which component conducts only when the forward p.d. exceeds about 0.6 V?','A silicon diode',['A filament lamp','An ohmic resistor','An LDR'],'Below its threshold p.d. a diode has a very high resistance.'],['Which I–V graph is a straight line through the origin?','A resistor at constant temperature',['A filament lamp','A diode','An NTC thermistor being heated'],'Ohm’s law: I ∝ V when temperature is constant.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Think about how temperature or light changes the number of charge carriers or collisions.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 12. Electrical circuits ======================= */
labChapter({id:'p-circuits',unit:'m4',year:1,num:12,title:'Electrical circuits',blurb:'Series and parallel, Kirchhoff’s second law, internal resistance and potential dividers',spec:'4.3',
defs:[['Kirchhoff’s second law','In any closed loop of a circuit, the sum of the e.m.f.s equals the sum of the p.d.s (energy is conserved).'],['Internal resistance','The resistance of a source of e.m.f., which causes energy to be transferred to heat inside it.'],['Terminal p.d.','The p.d. across the terminals of a source; it equals the e.m.f. minus the lost volts.'],['Lost volts','The p.d. across the internal resistance of a source, Ir.'],['Potential divider','Two or more resistors in series that split the supply p.d. in the ratio of their resistances.']],
learn:[
 {t:'note',h:'Series and parallel',b:T`<p>In series the current is the same everywhere and the p.d.s add. In parallel each branch has the same p.d. and the currents add. The total resistance of resistors in parallel is always less than the smallest one.</p>`},
 {t:'formula',name:'Resistors in series',ref:'series'},{t:'formula',name:'Resistors in parallel',ref:'parallel'},
 {t:'worked',h:'Worked example: a combination',q:'A 6.0 Ω resistor is in series with a parallel pair of 4.0 Ω and 12 Ω. Find the total resistance.',steps:[['Parallel pair',T`$\dfrac{1}{R} = \dfrac{1}{4.0} + \dfrac{1}{12} = \dfrac{1}{3.0}$, so $R = 3.0\ \Omega$`],['Add the series resistor',T`$6.0 + 3.0 = 9.0\ \Omega$`]]},
 {t:'note',h:'Internal resistance',b:T`<p>Real sources have internal resistance $r$. When current $I$ flows, the terminal p.d. is $V = \varepsilon - Ir$. A graph of $V$ (y) against $I$ (x) is a straight line: intercept $= \varepsilon$, gradient $= -r$.</p>`},
 {t:'formula',name:'e.m.f. and internal resistance',ref:'emf'},
 {t:'note',h:'Potential dividers and sensors',b:T`<p>The supply p.d. splits in the ratio of the resistances. With a thermistor or LDR as one resistor, the output p.d. changes with temperature or light: the output rises across whichever resistor’s resistance increases.</p>`},
 {t:'formula',name:'Potential divider',ref:'divider'},
 {t:'exam',b:'For “explain what happens to the voltmeter reading” questions, follow the chain: resistance changes → total resistance changes → current changes → share of the p.d. changes.'}
],
types:[
 bankType('circuits'),
 {id:'series-parallel',name:'Combined resistance',marks:2,quick:true,booklet:['series','parallel'],gen(r){
  const R=[r.pick([2,3,4,5,6,8,10,12,15,20]),r.pick([4,6,10,12,15,20,30,60])],ser=r.chance(.5),tot=ser?R[0]+R[1]:R[0]*R[1]/(R[0]+R[1]);
  return {q:T`Resistors of ${R[0]} Ω and ${R[1]} Ω are connected in ${ser?'series':'parallel'}. Find the total resistance.`,a:ans(tot,'Ω'),hint:ser?'Series resistances add.':'Use 1/R = 1/R₁ + 1/R₂.',
   steps:[[ser?'Add':'Reciprocals',ser?T`$${R[0]} + ${R[1]} = ${tot}\ \Omega$`:T`$\dfrac{1}{R} = \dfrac{1}{${R[0]}} + \dfrac{1}{${R[1]}} \Rightarrow R = ${n(tot)}\ \Omega$`]]};
 }},
 {id:'network',name:'Series–parallel networks',marks:3,booklet:['series','parallel','VIR'],gen(r){
  const R1=r.pick([2,4,5,6,8,10]),R2=r.pick([6,10,12,15,20]),R3=r.pick([10,12,15,20,30,60]),V=r.pick([6,9,12,24]);
  const Rp=R2*R3/(R2+R3),Rt=R1+Rp,I=V/Rt;
  return {q:T`A ${R1} Ω resistor is in series with ${R2} Ω and ${R3} Ω resistors connected in parallel. A ${V} V supply of negligible internal resistance is connected. Find (a) the total resistance and (b) the current from the supply.`,
   parts:[{label:'(a)',a:ans(Rt,'Ω')},{label:'(b)',a:ans(I,'A')}],hint:'Combine the parallel pair first.',
   steps:[['Parallel pair',T`$\left(\dfrac{1}{${R2}} + \dfrac{1}{${R3}}\right)^{-1} = ${n(Rp)}\ \Omega$`],['Total',T`$${R1} + ${n(Rp)} = ${n(Rt)}\ \Omega$`],['Current',T`$I = \dfrac{${V}}{${n(Rt)}} = ${n(I)}$ A`]]};
 }},
 {id:'internal',name:'Internal resistance',marks:3,booklet:['emf'],gen(r){
  const E=r.pick([1.5,3,4.5,6,9,12]),rr=r.pick([0.2,0.5,0.8,1,1.5,2]),R=r.pick([2,3,4,5,8,10,12]),I=E/(R+rr),V=I*R;
  if(r.chance(.5))return {q:T`A cell of e.m.f. ${E} V and internal resistance ${rr} Ω is connected to a ${R} Ω resistor. Find (a) the current and (b) the terminal p.d.`,
   parts:[{label:'(a)',a:ans(I,'A')},{label:'(b)',a:ans(V,'V')}],hint:'ε = I(R + r).',
   steps:[['Current',T`$I = \dfrac{\varepsilon}{R + r} = \dfrac{${E}}{${R} + ${rr}} = ${n(I)}$ A`],['Terminal p.d.',T`$V = IR = ${n(V)}$ V (lost volts $= ${n(I*rr)}$ V)`]]};
  return {q:T`A battery of e.m.f. ${E} V has a terminal p.d. of ${n(V)} V when it supplies a current of ${n(I)} A. Find its internal resistance.`,a:ans(rr,'Ω'),hint:'Lost volts = ε − V = Ir.',
   steps:[['Lost volts',T`$${E} - ${n(V)} = ${n(E-V)}$ V`],['Internal resistance',T`$r = \dfrac{${n(E-V)}}{${n(I)}} = ${n(rr)}\ \Omega$`]]};
 }},
 {id:'divider',name:'Potential dividers',marks:2,quick:true,booklet:['divider'],gen(r){
  const R1=r.pick([100,220,470,1000,2200,4700]),R2=r.pick([100,330,680,1000,1500,3300]),Vin=r.pick([5,6,9,12]),Vout=R2/(R1+R2)*Vin;
  return {q:T`A ${Vin} V supply is connected across resistors $R_1 = ${R1}$ Ω and $R_2 = ${R2}$ Ω in series. Find the p.d. across $R_2$.`,a:ans(Vout,'V'),hint:'The p.d. divides in the ratio of the resistances.',
   steps:[['Equation',T`$V_\mathrm{out} = \dfrac{R_2}{R_1 + R_2} \times V_\mathrm{in}$`],['Answer',T`$\dfrac{${R2}}{${R1+R2}} \times ${Vin} = ${n(Vout)}$ V`]]};
 }},
 {id:'kirchhoff2',name:'Kirchhoff’s second law',marks:2,gen(r){
  const E=r.pick([6,9,12,24]),V1=r.real(0.5,E*0.4,1),V2=r.real(0.5,E*0.4,1);
  return {q:T`A ${E} V supply with negligible internal resistance is in series with three components. The p.d.s across two of them are ${V1} V and ${V2} V. What is the p.d. across the third?`,a:ans(E-V1-V2,'V'),hint:'Around a loop, the sum of e.m.f.s = the sum of p.d.s.',
   steps:[['Loop',T`$${E} = ${V1} + ${V2} + V$`],['Answer',T`$V = ${n(E-V1-V2)}$ V`]]};
 }},
 {id:'sensor',name:'Sensor circuits',marks:1,quick:true,gen(r){
  const list=[['A thermistor is R₁ and a fixed resistor is R₂ in a potential divider; V_out is across R₂. The temperature rises. What happens to V_out?','It increases',['It decreases','It stays the same','It becomes zero'],'The thermistor’s resistance falls, so the fixed resistor takes a larger share of the p.d.'],['An LDR is R₂ (with V_out across it) and a fixed resistor is R₁. It gets darker. What happens to V_out?','It increases',['It decreases','It stays the same','It becomes zero'],'The LDR’s resistance rises in the dark, so it takes a larger share of the p.d.'],['Why does the terminal p.d. of a battery fall when it supplies a larger current?','More energy per coulomb is transferred in the internal resistance (lost volts = Ir increases)',['The e.m.f. decreases','The external resistance increases','Charge is lost inside the battery'],'V = ε − Ir.'],['On a graph of terminal p.d. against current for a cell, what is the y-intercept?','The e.m.f.',['The internal resistance','The external resistance','The maximum current'],'When I = 0, V = ε. The gradient is −r.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Follow the chain: resistance → share of the p.d.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 13. Wave properties ======================= */
const EM=[['radio waves','> 10⁻¹ m'],['microwaves','10⁻³ – 10⁻¹ m'],['infrared','7 × 10⁻⁷ – 10⁻³ m'],['visible light','4 × 10⁻⁷ – 7 × 10⁻⁷ m'],['ultraviolet','10⁻⁸ – 4 × 10⁻⁷ m'],['X-rays','10⁻¹³ – 10⁻⁸ m'],['gamma rays','< 10⁻¹⁶ – 10⁻¹⁰ m']];
labChapter({id:'p-waves',unit:'m4',year:1,num:13,title:'Wave properties',blurb:'Wave terms, the wave equation, intensity, the EM spectrum, polarisation and refraction',spec:'4.4.1–4.4.2',
defs:[['Wavelength','The minimum distance between two points on a wave oscillating in phase.'],['Amplitude','The maximum displacement of a particle from its equilibrium position.'],['Frequency','The number of wavelengths passing a given point per unit time.'],['Period','The time taken for one complete oscillation.'],['Phase difference','The difference between the displacements of particles along a wave, or on two waves, expressed in degrees or radians.'],['Intensity','The radiant power passing through a surface per unit area.'],['Plane polarised wave','A wave in which the oscillations are in one plane only.'],['Refractive index','The speed of light in a vacuum divided by the speed of light in the material.'],['Critical angle','The angle of incidence for which the angle of refraction is 90°.']],
learn:[
 {t:'note',h:'Describing waves',b:T`<p>Progressive waves transfer energy without transferring matter. In <b>transverse</b> waves the oscillations are perpendicular to the energy transfer; in <b>longitudinal</b> waves they are parallel (compressions and rarefactions).</p>`},
 {t:'formula',name:'The wave equation',ref:'vfl'},{t:'formula',name:'Frequency and period',ref:'fT'},
 {t:'note',h:'Intensity',b:T`<p>$I = \dfrac{P}{A}$, and intensity ∝ amplitude². From a point source, $I = \dfrac{P}{4\pi r^2}$, so intensity ∝ $\dfrac{1}{r^2}$.</p>`},
 {t:'formula',name:'Intensity',ref:'intensity'},
 {t:'note',h:'The electromagnetic spectrum',b:T`<p>All EM waves travel at $c = 3.00 \times 10^8$ m s⁻¹ in a vacuum, are transverse and can be polarised. In order of increasing frequency: radio, microwave, infrared, visible (700–400 nm), ultraviolet, X-ray, gamma.</p><p>Only transverse waves can be polarised. Two polarising filters at 90° block all the light; Malus’s law is not required.</p>`},
 {t:'note',h:'Refraction and total internal reflection',b:T`<p>Light slows down in denser media: $n = \dfrac{c}{v}$. At a boundary $n_1\sin\theta_1 = n_2\sin\theta_2$. When light travels towards a lower refractive index at an angle of incidence greater than the critical angle, it is totally internally reflected.</p>`},
 {t:'formula',name:'Refractive index',ref:'refr'},{t:'formula',name:'Critical angle (into air)',ref:'crit'},
 {t:'worked',h:'Worked example: refraction',q:'Light enters glass (n = 1.50) from air at 40°. Find the angle of refraction.',steps:[['Snell’s law',T`$1.00\sin 40° = 1.50\sin\theta$`],['Solve',T`$\sin\theta = 0.429 \Rightarrow \theta = 25.4°$`]]}
],
types:[
 bankType('waves'),
 {id:'vfl',name:'The wave equation',marks:2,quick:true,booklet:['vfl','fT'],gen(r){
  const kind=r.pick([['sound wave',340,[50,8000]],['wave on a string',r.int(20,200),[20,500]],['water wave',r.real(0.3,3,1),[0.5,5]]]);
  const f=r.real(kind[2][0],kind[2][1],kind[2][1]>10?0:1),v=kind[1],l=v/f;
  if(r.chance(.5))return {q:T`A ${kind[0]} has a frequency of ${f} Hz and travels at ${v} m s⁻¹. Calculate its wavelength.`,a:ans(l,'m'),hint:'v = fλ.',steps:[['Wavelength',T`$\lambda = \dfrac{v}{f} = \dfrac{${v}}{${f}} = ${n(l)}$ m`]]};
  return {q:T`A ${kind[0]} has a wavelength of ${n(l)} m and a period of ${n(1/f)} s. Calculate its speed.`,a:ans(v,'m s⁻¹'),hint:'f = 1/T, then v = fλ.',steps:[['Frequency',T`$f = \dfrac{1}{T} = ${n(f)}$ Hz`],['Speed',T`$v = f\lambda = ${n(f)} \times ${n(l)} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'em',name:'Electromagnetic waves',marks:2,booklet:['vfl'],gen(r){
  const pick=r.pick([['visible light',r.int(400,700)*1e-9],['microwaves',r.real(1,10,1)*1e-2],['radio waves',r.int(2,300)],['X-rays',r.real(1,9,1)*1e-10],['infrared',r.real(1,9,1)*1e-6]]);
  const f=c/pick[1];
  return {q:T`Calculate the frequency of ${pick[0]} of wavelength $${n(pick[1])}$ m.`,a:ans(f,'Hz'),hint:'All EM waves travel at 3.00 × 10⁸ m s⁻¹ in a vacuum.',steps:[['Frequency',T`$f = \dfrac{c}{\lambda} = \dfrac{3.00 \times 10^{8}}{${n(pick[1])}} = ${n(f)}$ Hz`]]};
 }},
 {id:'intensity',name:'Intensity and the inverse square law',marks:2,booklet:['intensity','sphereA'],gen(r){
  if(r.chance(.5)){const P=r.pick([0.5,1,5,60,100,500]),d=r.real(0.5,10,1),I=P/(4*Math.PI*d*d);return {q:T`A ${P} W source radiates uniformly in all directions. Calculate the intensity ${d} m away.`,a:ans(I,'W m⁻²'),hint:'The power spreads over a sphere of area 4πr².',steps:[['Area',T`$4\pi(${d})^2 = ${n(4*Math.PI*d*d)}$ m²`],['Intensity',T`$I = \dfrac{${P}}{${n(4*Math.PI*d*d)}} = ${n(I)}$ W m⁻²`]]};}
  const k=r.pick([2,3,4,0.5]),amp=r.chance(.5);
  return {q:amp?T`The amplitude of a wave is multiplied by ${k}. By what factor does its intensity change?`:T`You move from 1.0 m to ${k} m from a point source. By what factor does the intensity change?`,a:ans(amp?k*k:1/(k*k),''),hint:amp?'I ∝ A².':'I ∝ 1/r².',
   steps:[['Rule',amp?T`$I \propto A^2$`:T`$I \propto \dfrac{1}{r^2}$`],['Factor',amp?T`$${k}^2 = ${n(k*k)}$`:T`$\dfrac{1}{${k}^2} = ${n(1/(k*k))}$`]]};
 }},
 {id:'phase',name:'Phase difference',marks:2,quick:true,gen(r){
  const l=r.pick([0.4,0.8,1.2,2,4]),frac=r.pick([0.25,0.5,0.75,1/8,3/8]),x=l*frac,deg=frac*360;
  return {q:T`Two points on a progressive wave of wavelength ${l} m are ${n(x)} m apart. What is their phase difference in degrees?`,a:ans(deg,'°'),hint:'Phase difference = (distance ÷ wavelength) × 360°.',steps:[['Fraction of a wavelength',T`$\dfrac{${n(x)}}{${l}} = ${n(frac)}$`],['Phase difference',T`$${n(frac)} \times 360° = ${n(deg)}°$`]]};
 }},
 {id:'snell',name:'Refraction',marks:3,booklet:['refr'],gen(r){
  const m=r.pick([['glass',1.50],['water',1.33],['Perspex',1.49],['diamond',2.42]]),i=r.int(15,75),rr=Math.asin(Math.sin(i*D)/m[1])/D;
  if(r.chance(.5))return {q:T`Light travels from air into ${m[0]} (refractive index ${m[1]}) with an angle of incidence of ${i}°. Find the angle of refraction.`,a:ans(rr,'°'),hint:'n₁ sin θ₁ = n₂ sin θ₂, with n = 1.00 for air.',
   steps:[['Snell’s law',T`$1.00 \times \sin ${i}° = ${m[1]}\sin\theta$`],['Solve',T`$\sin\theta = ${n(Math.sin(i*D)/m[1])} \Rightarrow \theta = ${n(rr)}°$`]]};
  const v=c/m[1];return {q:T`Find the speed of light in ${m[0]}, refractive index ${m[1]}.`,a:ans(v,'m s⁻¹'),hint:'n = c/v.',steps:[['Speed',T`$v = \dfrac{c}{n} = \dfrac{3.00 \times 10^{8}}{${m[1]}} = ${n(v)}$ m s⁻¹`]]};
 }},
 {id:'critical',name:'Critical angle and TIR',marks:2,booklet:['crit'],gen(r){
  const m=r.pick([['glass',1.50],['water',1.33],['diamond',2.42],['an optical fibre core',1.48],['Perspex',1.49]]),C2=Math.asin(1/m[1])/D;
  return {q:T`Calculate the critical angle for light travelling from ${m[0]} (refractive index ${m[1]}) into air.`,a:ans(C2,'°'),hint:'sin C = 1/n.',steps:[['Critical angle',T`$\sin C = \dfrac{1}{${m[1]}} \Rightarrow C = ${n(C2)}°$`],['Meaning','At angles of incidence greater than this, the light is totally internally reflected.']]};
 }},
 {id:'em-order',name:'The EM spectrum and polarisation',marks:1,quick:true,gen(r){
  if(r.chance(.5)){const k=r.int(0,EM.length-2),hi=r.chance(.5);const a=hi?EM[k+1][0]:EM[k][0],other=hi?EM[k][0]:EM[k+1][0];
   return {q:`Which has the ${hi?'higher':'lower'} frequency: ${EM[k][0]} or ${EM[k+1][0]}?`,a:mc(a,[other]),hint:'Order of increasing frequency: radio, micro, IR, visible, UV, X, gamma.',steps:[['Answer',a]]};}
  const list=[['Which type of wave cannot be polarised?','Sound waves',['Light','Microwaves','Radio waves'],'Only transverse waves can be polarised; sound is longitudinal.'],['Light passes through two polarising filters. One is rotated through 90°. What happens?','The transmitted intensity falls to zero',['It doubles','It is unchanged','It halves each time'],'The second filter blocks the plane the first one transmits.'],['What property do all EM waves share in a vacuum?','The same speed, 3.00 × 10⁸ m s⁻¹',['The same frequency','The same wavelength','The same energy per photon'],'They differ in frequency and wavelength.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Polarisation needs oscillations perpendicular to the direction of travel.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 14. Superposition ======================= */
labChapter({id:'p-superposition',unit:'m4',year:1,num:14,title:'Superposition and stationary waves',blurb:'Interference, path difference, Young’s double slit, diffraction gratings and stationary waves',spec:'4.4.3–4.4.4',
defs:[['Principle of superposition','When two waves meet, the resultant displacement at any point is the sum of the individual displacements.'],['Coherence','Waves with a constant phase difference (and the same frequency).'],['Path difference','The difference in the distances travelled by two waves from their sources to a point.'],['Stationary wave','A wave formed by the superposition of two progressive waves of the same frequency travelling in opposite directions; it stores energy rather than transferring it.'],['Node','A point on a stationary wave with zero amplitude.'],['Antinode','A point on a stationary wave with maximum amplitude.'],['Fundamental mode of vibration','The lowest-frequency stationary wave pattern that can form.']],
learn:[
 {t:'note',h:'Interference',b:T`<p>Coherent waves interfere. At a point where the path difference is a whole number of wavelengths ($n\lambda$) they arrive in phase: <b>constructive</b> interference (maximum). Where the path difference is $(n + \tfrac{1}{2})\lambda$ they arrive in antiphase: <b>destructive</b> interference (minimum).</p>`},
 {t:'note',h:'Young’s double slit',b:T`<p>Light through two narrow slits a distance $a$ apart forms bright fringes on a screen a distance $D$ away, spaced $x$ apart. Valid when $a \ll D$.</p>`},
 {t:'formula',name:'Young’s double slit',ref:'young2'},
 {t:'note',h:'Diffraction gratings',b:T`<p>Many slits give sharp, bright maxima at angles $\theta$ where $d\sin\theta = n\lambda$. The slit spacing $d = \dfrac{1}{N}$ for $N$ lines per metre. The highest order is the largest whole number $n \le \dfrac{d}{\lambda}$.</p>`},
 {t:'formula',name:'Diffraction grating',ref:'grating'},
 {t:'worked',h:'Worked example: grating',q:'Light of wavelength 600 nm falls on a grating with 300 lines per mm. Find the angle of the 2nd-order maximum.',steps:[['Slit spacing',T`$d = \dfrac{1}{300 \times 10^3} = 3.33 \times 10^{-6}$ m`],['Equation',T`$\sin\theta = \dfrac{2 \times 600 \times 10^{-9}}{3.33 \times 10^{-6}} = 0.360$`],['Angle','$\\theta = 21.1°$']]},
 {t:'note',h:'Stationary waves',b:T`<p>Adjacent nodes are $\dfrac{\lambda}{2}$ apart. A string fixed at both ends has nodes at both ends: the fundamental has $L = \dfrac{\lambda}{2}$, and harmonics $f, 2f, 3f, \ldots$</p><p>A tube <b>closed at one end</b> has a node at the closed end and an antinode at the open end: fundamental $L = \dfrac{\lambda}{4}$, only odd harmonics. A tube <b>open at both ends</b> has antinodes at both: $L = \dfrac{\lambda}{2}$, all harmonics.</p>`},
 {t:'trap',b:'All points between two adjacent nodes on a stationary wave are in phase; on a progressive wave the phase changes continuously along the wave.'}
],
types:[
 {id:'path',name:'Path difference',marks:2,quick:true,gen(r){
  const l=r.pick([0.02,0.03,0.05,0.4,0.6,2,3]),k=r.pick([1,2,3,0.5,1.5,2.5]),pd=k*l,cons=Number.isInteger(k);
  return {q:T`Two coherent sources emit waves of wavelength ${l} m in phase. At point P the path difference is ${n(pd)} m. What type of interference occurs at P?`,a:mc(cons?'Constructive (a maximum)':'Destructive (a minimum)',[cons?'Destructive (a minimum)':'Constructive (a maximum)','No interference occurs']),hint:'Compare the path difference with a whole number of wavelengths.',
   steps:[['Path difference in wavelengths',T`$\dfrac{${n(pd)}}{${l}} = ${n(k)}\lambda$`],['Conclusion',cons?'A whole number of wavelengths: the waves arrive in phase, so constructive interference.':'An odd number of half-wavelengths: the waves arrive in antiphase, so destructive interference.']]};
 }},
 {id:'young',name:'Young’s double slit',marks:3,booklet:['young2'],gen(r){
  const l=r.int(450,690)*1e-9,a=r.real(0.2,1,1)*1e-3,D2=r.real(1,4,1),x=l*D2/a,w=r.int(0,1);
  if(w===0)return {q:T`Light of wavelength ${n(l*1e9)} nm passes through two slits ${n(a*1000)} mm apart. The screen is ${D2} m away. Calculate the fringe separation.`,a:ans(x,'m'),hint:'x = λD/a.',steps:[['Rearrange',T`$x = \dfrac{\lambda D}{a}$`],['Substitute',T`$x = \dfrac{${n(l)} \times ${D2}}{${n(a)}} = ${n(x)}$ m`]]};
  const N=r.int(4,10);
  return {q:T`In a double-slit experiment the slits are ${n(a*1000)} mm apart and the screen is ${D2} m away. ${N+1} bright fringes span ${n(N*x*1000)} mm. Calculate the wavelength.`,a:ans(l,'m'),hint:`${N+1} bright fringes contain ${N} fringe spacings.`,steps:[['Fringe spacing',T`$x = \dfrac{${n(N*x*1000)}}{${N}} = ${n(x*1000)}$ mm`],['Wavelength',T`$\lambda = \dfrac{ax}{D} = \dfrac{${n(a)} \times ${n(x)}}{${D2}} = ${n(l)}$ m`]]};
 }},
 {id:'grating',name:'Diffraction gratings',marks:3,booklet:['grating'],gen(r){
  const N=r.pick([100,300,500,600]),l=r.int(400,700)*1e-9,d=1e-3/N,nmax=Math.floor(d/l),k=r.int(1,Math.min(3,nmax)),th=Math.asin(k*l/d)/D;
  if(r.chance(.7))return {q:T`Light of wavelength ${n(l*1e9)} nm is incident normally on a grating with ${N} lines per mm. Find the angle of the order ${k} maximum.`,a:ans(th,'°'),hint:'d = 1/(lines per metre). Then d sin θ = nλ.',
   steps:[['Slit spacing',T`$d = \dfrac{1}{${N} \times 10^{3}} = ${n(d)}$ m`],['Equation',T`$\sin\theta = \dfrac{${k} \times ${n(l)}}{${n(d)}} = ${n(k*l/d)}$`],['Angle',T`$\theta = ${n(th)}°$`]]};
  return {q:T`Light of wavelength ${n(l*1e9)} nm is incident normally on a grating with ${N} lines per mm. What is the highest order of maximum that can be seen?`,a:{type:'num',value:nmax,tol:0,show:String(nmax)},hint:'sin θ cannot exceed 1, so n ≤ d/λ.',
   steps:[['Slit spacing',T`$d = ${n(d)}$ m`],['Limit',T`$n \le \dfrac{d}{\lambda} = ${n(d/l)}$`],['Highest order',T`$n = ${nmax}$`]]};
 }},
 {id:'string',name:'Stationary waves on strings',marks:2,quick:true,booklet:['vfl'],gen(r){
  const L=r.real(0.3,1.5,2),v=r.int(40,300),k=r.int(1,4),f=k*v/(2*L);
  return {q:T`A string of length ${L} m is fixed at both ends. Waves travel along it at ${v} m s⁻¹. Find the frequency of the ${['','first harmonic (fundamental)','second harmonic','third harmonic','fourth harmonic'][k]}.`,a:ans(f,'Hz'),hint:'The fundamental has L = λ/2. The nth harmonic has n loops.',
   steps:[['Wavelength',T`$${k} \times \dfrac{\lambda}{2} = ${L} \Rightarrow \lambda = ${n(2*L/k)}$ m`],['Frequency',T`$f = \dfrac{v}{\lambda} = ${n(f)}$ Hz`]]};
 }},
 {id:'pipes',name:'Stationary waves in air columns',marks:2,booklet:['vfl'],gen(r){
  const L=r.real(0.2,1.2,2),closed=r.chance(.5),v=340,f=closed?v/(4*L):v/(2*L);
  return {q:T`A tube of length ${L} m is ${closed?'closed at one end':'open at both ends'}. Taking the speed of sound as 340 m s⁻¹, find the fundamental frequency.`,a:ans(f,'Hz'),hint:closed?'Closed end: node; open end: antinode. L = λ/4.':'Antinodes at both ends: L = λ/2.',
   steps:[['Wavelength',closed?T`$\lambda = 4L = ${n(4*L)}$ m`:T`$\lambda = 2L = ${n(2*L)}$ m`],['Frequency',T`$f = \dfrac{340}{${n(closed?4*L:2*L)}} = ${n(f)}$ Hz`]]};
 }},
 {id:'nodes',name:'Node spacing',marks:2,quick:true,booklet:['vfl'],gen(r){
  const f=r.int(200,3000),v=340,l=v/f;
  return {q:T`A stationary sound wave of frequency ${f} Hz forms in air (speed 340 m s⁻¹). Find the distance between adjacent nodes.`,a:ans(l/2,'m'),hint:'Adjacent nodes are half a wavelength apart.',steps:[['Wavelength',T`$\lambda = \dfrac{340}{${f}} = ${n(l)}$ m`],['Node spacing',T`$\dfrac{\lambda}{2} = ${n(l/2)}$ m`]]};
 }},
 {id:'compare',name:'Stationary vs progressive waves',marks:1,quick:true,gen(r){
  const list=[['How do points between two adjacent nodes on a stationary wave oscillate?','In phase, with different amplitudes',['With a phase difference that increases steadily','In antiphase, with equal amplitudes','They do not oscillate'],'On a stationary wave, points within one loop are in phase.'],['Which statement is true of a stationary wave?','It does not transfer energy',['All points have the same amplitude','Its nodes move along the wave','It is formed by one wave only'],'Energy is stored, not transferred.'],['What is needed for a stationary wave to form?','Two waves of the same frequency travelling in opposite directions',['Two waves of different frequencies','A single wave hitting a soft absorber','A wave travelling in a vacuum'],'Usually a wave and its reflection superpose.'],['What is the phase difference between particles in adjacent loops of a stationary wave?','180°',['0°','90°','360°'],'Adjacent loops oscillate in antiphase.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'Compare amplitude, phase and energy transfer.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 15. Quantum physics ======================= */
labChapter({id:'p-quantum',unit:'m4',year:1,num:15,title:'Quantum physics',blurb:'Photons, the electronvolt, the photoelectric effect and wave–particle duality',spec:'4.5',
defs:[['Photon','A quantum (packet) of electromagnetic energy.'],['Electronvolt (eV)','The energy transferred when an electron moves through a potential difference of 1 V, equal to 1.60 × 10⁻¹⁹ J.'],['Photoelectric effect','The emission of electrons from a metal surface when electromagnetic radiation above a threshold frequency is incident on it.'],['Work function','The minimum energy needed to free an electron from the surface of a metal.'],['Threshold frequency','The minimum frequency of electromagnetic radiation that will release electrons from the surface of a metal.'],['De Broglie wavelength','The wavelength associated with a moving particle, λ = h/p.']],
learn:[
 {t:'note',h:'Photons',b:T`<p>EM radiation is emitted and absorbed in photons. Each photon has energy $E = hf = \dfrac{hc}{\lambda}$. One photon interacts with one electron.</p>`},
 {t:'formula',name:'Photon energy',ref:'Ehf'},
 {t:'note',h:'The electronvolt',b:T`<p>$1\ \mathrm{eV} = 1.60 \times 10^{-19}$ J. Convert eV → J by multiplying by $1.60 \times 10^{-19}$.</p><p>LEDs can be used to find $h$: an LED just lights at a p.d. $V$ where $eV = \dfrac{hc}{\lambda}$.</p>`},
 {t:'note',h:'The photoelectric effect',b:T`<p>Electrons are emitted only if the photon energy exceeds the work function. Increasing the <b>intensity</b> increases the <b>number</b> of electrons per second, not their maximum kinetic energy. Emission is instantaneous. The wave model cannot explain these results; the photon model can.</p>`},
 {t:'formula',name:'Einstein’s photoelectric equation',ref:'photoel'},
 {t:'worked',h:'Worked example: maximum kinetic energy',q:'UV of wavelength 200 nm hits zinc (work function 4.3 eV). Find the maximum kinetic energy of the photoelectrons.',steps:[['Photon energy',T`$E = \dfrac{(6.63 \times 10^{-34})(3.00 \times 10^{8})}{200 \times 10^{-9}} = 9.95 \times 10^{-19}$ J`],['Work function in J',T`$4.3 \times 1.60 \times 10^{-19} = 6.88 \times 10^{-19}$ J`],['KE',T`$9.95 \times 10^{-19} - 6.88 \times 10^{-19} = 3.1 \times 10^{-19}$ J`]]},
 {t:'note',h:'Wave–particle duality',b:T`<p>Electron diffraction shows that particles have wave properties, with de Broglie wavelength $\lambda = \dfrac{h}{p} = \dfrac{h}{mv}$. Diffraction is noticeable when $\lambda$ is similar to the atomic spacing (about $10^{-10}$ m).</p>`},
 {t:'formula',name:'de Broglie equation',ref:'debroglie'}
],
types:[
 bankType('quantum'),
 {id:'photon',name:'Photon energy',marks:2,quick:true,booklet:['Ehf'],gen(r){
  const l=r.int(200,800)*1e-9,E=h*c/l,ev=r.chance(.4);
  return {q:T`Calculate the energy of a photon of wavelength ${n(l*1e9)} nm${ev?', in electronvolts':''}.`,a:ans(ev?E/e:E,ev?'eV':'J'),hint:'E = hc/λ.'+(ev?' Divide by 1.60 × 10⁻¹⁹ for eV.':''),
   steps:[['Energy',T`$E = \dfrac{6.63 \times 10^{-34} \times 3.00 \times 10^{8}}{${n(l)}} = ${n(E)}$ J`],...(ev?[['In eV',T`$\dfrac{${n(E)}}{1.60 \times 10^{-19}} = ${n(E/e)}$ eV`]]:[])]};
 }},
 {id:'ev',name:'Electronvolt conversions',marks:1,quick:true,gen(r){
  const v=r.real(1,20,1),toJ=r.chance(.5);
  return toJ?{q:T`Convert ${v} eV into joules.`,a:ans(v*e,'J'),hint:'Multiply by 1.60 × 10⁻¹⁹.',steps:[['Convert',T`$${v} \times 1.60 \times 10^{-19} = ${n(v*e)}$ J`]]}
   :{q:T`Convert $${n(v*e)}$ J into electronvolts.`,a:ans(v,'eV'),hint:'Divide by 1.60 × 10⁻¹⁹.',steps:[['Convert',T`$\dfrac{${n(v*e)}}{1.60 \times 10^{-19}} = ${n(v)}$ eV`]]};
 }},
 {id:'photoelectric',name:'Photoelectric equation',marks:3,booklet:['photoel','Ehf'],gen(r){
  const m=r.pick([['caesium',2.1],['potassium',2.3],['sodium',2.3],['calcium',2.9],['zinc',4.3],['magnesium',3.7]]),phi=m[1]*e,l=r.int(150,Math.floor(h*c/phi*1e9*0.9))*1e-9,E=h*c/l,K=E-phi;
  return {q:T`Light of wavelength ${n(l*1e9)} nm shines on ${m[0]}, which has a work function of ${m[1]} eV. Calculate the maximum kinetic energy of the emitted electrons in joules.`,a:ans(K,'J'),hint:'KE_max = hf − φ. Convert φ into joules first.',
   steps:[['Photon energy',T`$\dfrac{hc}{\lambda} = ${n(E)}$ J`],['Work function',T`$${m[1]} \times 1.60 \times 10^{-19} = ${n(phi)}$ J`],['KE max',T`$${n(E)} - ${n(phi)} = ${n(K)}$ J`]]};
 }},
 {id:'threshold',name:'Threshold frequency',marks:2,booklet:['photoel'],gen(r){
  const phi=r.real(1.8,5.5,1),f0=phi*e/h;
  return {q:T`A metal has a work function of ${phi} eV. Calculate its threshold frequency.`,a:ans(f0,'Hz'),hint:'At the threshold, hf₀ = φ.',steps:[['Work function',T`$${phi} \times 1.60 \times 10^{-19} = ${n(phi*e)}$ J`],['Threshold',T`$f_0 = \dfrac{\phi}{h} = ${n(f0)}$ Hz`]]};
 }},
 {id:'led',name:'Finding h with LEDs',marks:2,booklet:['Ehf','WVQ'],gen(r){
  const l=r.int(450,680)*1e-9,V=h*c/(e*l);
  return {q:T`An LED emits light of wavelength ${n(l*1e9)} nm. Estimate the minimum p.d. at which it starts to emit light.`,a:ans(V,'V'),hint:'eV = hc/λ.',steps:[['Energy balance',T`$eV = \dfrac{hc}{\lambda}$`],['Solve',T`$V = \dfrac{6.63 \times 10^{-34} \times 3.00 \times 10^{8}}{1.60 \times 10^{-19} \times ${n(l)}} = ${n(V)}$ V`]]};
 }},
 {id:'debroglie',name:'De Broglie wavelength',marks:2,booklet:['debroglie'],gen(r){
  const v=r.real(1,9,1)*10**r.int(5,6),l=h/(C.me*v);
  return {q:T`Calculate the de Broglie wavelength of an electron moving at $${n(v)}$ m s⁻¹. (Electron mass $= 9.11 \times 10^{-31}$ kg.)`,a:ans(l,'m'),hint:'λ = h/(mv).',steps:[['Momentum',T`$p = mv = ${n(C.me*v)}$ kg m s⁻¹`],['Wavelength',T`$\lambda = \dfrac{6.63 \times 10^{-34}}{${n(C.me*v)}} = ${n(l)}$ m`]]};
 }},
 {id:'evidence',name:'Photons or waves?',marks:1,quick:true,gen(r){
  const list=[['The intensity of light on a metal is doubled (frequency unchanged, above threshold). What happens?','Twice as many electrons are emitted per second; their maximum KE is unchanged',['The maximum KE doubles','No electrons are emitted','The work function halves'],'More photons per second, but each photon has the same energy.'],['Why can’t the wave model explain the threshold frequency?','In the wave model, any frequency should eventually release electrons if left long enough',['Waves cannot carry energy','Waves travel too slowly','Waves can only be reflected'],'Energy would build up over time with a wave; it does not.'],['What does electron diffraction show?','Particles can behave as waves',['Light is made of particles','Electrons have no mass','Electrons are positively charged'],'Diffraction is a wave property.'],['In the photoelectric effect, how many electrons can one photon free?','At most one',['Any number','Exactly two','None: only waves free electrons'],'The interaction is one-to-one.']];
  const [q,a,w,why]=r.pick(list);return {q,a:mc(a,w),hint:'One photon gives all its energy to one electron.',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});
})();
