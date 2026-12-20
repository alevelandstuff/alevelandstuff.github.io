/* Physics Lab · Module 1 (practical skills) and Module 2 (foundations of physics). */
(function(){
'use strict';
const {sci,ans,mc,int}=LK,{defsType,bankType,T}=PH;
const D=Math.PI/180;
const n=(v,k=3)=>sci(v,k);

/* ======================= 1. Practical skills ======================= */
const SCENARIOS=[
 ['how the period of a pendulum depends on its length','the length of the string','the period','the mass of the bob and the amplitude'],
 ['how the resistance of a wire depends on its length','the length of the wire','the resistance','the temperature, material and diameter of the wire'],
 ['how the extension of a spring depends on the load','the load (weight) added','the extension','the spring used and the temperature'],
 ['how the terminal velocity of a ball bearing in oil depends on its diameter','the diameter of the ball bearing','the terminal velocity','the temperature of the oil and the density of the ball bearing'],
 ['how the current through a thermistor depends on its temperature','the temperature of the thermistor','the current','the potential difference across it'],
 ['how the intensity of light from a lamp depends on the distance from it','the distance from the lamp','the intensity','the power of the lamp and the background light']
];
const GRAPHS=[
 {x:'current I / A',y:'p.d. V / V',q:'the resistance of the component',unit:'Ω',k:[4,60]},
 {x:'extension x / m',y:'force F / N',q:'the spring constant',unit:'N m⁻¹',k:[20,400]},
 {x:'time t / s',y:'velocity v / m s⁻¹',q:'the acceleration',unit:'m s⁻²',k:[0.5,9]},
 {x:'mass m / kg',y:'weight W / N',q:'the gravitational field strength',unit:'N kg⁻¹',k:[9.81,9.81]}
];
labChapter({id:'p-practical',unit:'m1',year:1,num:1,title:'Practical skills',blurb:'Planning, measuring, graphs and evaluating experiments',spec:'1.1–1.2',
defs:[['Independent variable','The variable that is deliberately changed by the experimenter.'],['Dependent variable','The variable that is measured as the independent variable is changed.'],['Control variable','A variable that is kept constant so that it does not affect the results.'],['Systematic error','An error that shifts every reading by the same amount or proportion in one direction, such as a zero error.'],['Random error','Unpredictable scatter of readings about the true value; reduced by repeating and averaging.'],['Resolution','The smallest change in a quantity that an instrument can detect.']],
learn:[
 {t:'note',h:'Planning an experiment',b:T`<p>Change <b>one</b> independent variable, measure the dependent variable, and keep every other variable that could affect the result constant (control variables).</p><ul><li>Take at least 5–6 readings over as wide a range as possible.</li><li>Repeat readings to spot anomalies and estimate the uncertainty.</li><li>A risk assessment names each specific hazard and the precaution that reduces it.</li></ul>`},
 {t:'note',h:'Choosing instruments',b:T`<p>Choose an instrument whose <b>resolution</b> is small compared with the quantity measured: a metre rule (1 mm) for a 50 cm length, vernier callipers (0.1 mm) for a 2 cm diameter, a micrometer (0.01 mm) for a 0.4 mm wire.</p><p>Check for zero errors before you start, and read scales at eye level to avoid parallax.</p>`},
 {t:'note',h:'Analysing results',b:T`<p>The mean of repeat readings is your best value. A simple uncertainty in the mean is <b>half the range</b> of the repeats.</p><p>Plot the independent variable on the x-axis. Draw a line of best fit with points balanced either side. Use a large triangle (more than half the line) to find the gradient, and include its unit.</p>`},
 {t:'formula',name:'Gradient of a straight line',tex:T`\text{gradient} = \dfrac{\Delta y}{\Delta x}`},
 {t:'note',h:'Linearising: logarithmic graphs',b:T`<p>If $y = kx^n$, taking logs gives $\lg y = n\lg x + \lg k$. A graph of $\lg y$ against $\lg x$ is a straight line with gradient $n$ and y-intercept $\lg k$.</p><p>If $y = A\mathrm{e}^{-bx}$, then $\ln y = -bx + \ln A$: plot $\ln y$ against $x$ for a gradient of $-b$.</p>`},
 {t:'worked',h:'Worked example: finding a power law',q:T`Points on a graph of $\lg T$ against $\lg L$ are $(-1.00, -0.20)$ and $(0.00, 0.30)$. Find $n$ in $T = kL^n$.`,steps:[['Gradient',T`$n = \dfrac{0.30 - (-0.20)}{0.00 - (-1.00)} = 0.50$`],['Meaning',T`$T \propto L^{0.5}$, so $T \propto \sqrt{L}$.`]]},
 {t:'note',h:'Evaluating',b:T`<p>Percentage difference compares your value with an accepted one: $\dfrac{|\text{experimental} - \text{accepted}|}{\text{accepted}} \times 100\%$.</p><p><b>Accuracy</b> is closeness to the true value; <b>precision</b> is how close repeat readings are to each other. Systematic errors affect accuracy; random errors affect precision.</p>`},
 {t:'exam',b:'When asked to improve an experiment, give a specific change linked to a specific error (e.g. “use a fiducial marker at the centre of the swing to reduce the timing error”), not just “repeat it”.'}
],
types:[
 bankType('planning'),
 {id:'variables',name:'Identifying variables',marks:1,quick:true,gen(r){
  const [aim,iv,dv,cv]=r.pick(SCENARIOS),k=r.int(0,2),which=['independent','dependent','control'][k];
  const right=[iv,dv,cv][k],others=SCENARIOS.filter(s=>s[0]!==aim);
  const wrong=[iv,dv,cv].filter((_,i)=>i!==k);wrong.push(r.pick(others)[1+r.int(0,1)]);
  return {q:`A student investigates ${aim}. What is the <b>${which}</b> variable${k===2?' (or variables)':''}?`,a:mc(right,wrong),hint:'Independent: what you change. Dependent: what you measure. Control: what you keep the same.',steps:[['Independent',iv],['Dependent',dv],['Control',cv]]};
 }},
 {id:'gradient',name:'Gradient of a graph',marks:2,gen(r){
  const G=r.pick(GRAPHS),k=G.k[0]===G.k[1]?G.k[0]:r.real(G.k[0],G.k[1],1),x1=r.real(0.1,0.5,2),x2=+(x1+r.real(0.5,2,2)).toFixed(2);
  const y1=+(k*x1).toFixed(3),y2=+(k*x2).toFixed(3),grad=(y2-y1)/(x2-x1);
  return {q:`A line of best fit on a graph of ${G.y} (y-axis) against ${G.x} (x-axis) passes through the origin and through the points (${x1}, ${y1}) and (${x2}, ${y2}). Use the gradient to find ${G.q}.`,a:ans(grad,G.unit),hint:'Gradient = change in y ÷ change in x. Use two points far apart on the line.',
   steps:[['Change in y',T`$\Delta y = ${y2} - ${y1} = ${n(y2-y1,4)}$`],['Change in x',T`$\Delta x = ${x2} - ${x1} = ${n(x2-x1,3)}$`],['Gradient',T`$\dfrac{${n(y2-y1,4)}}{${n(x2-x1,3)}} = ${n(grad)}$ ${G.unit}`]]};
 }},
 {id:'mean-unc',name:'Mean and uncertainty of repeats',marks:2,gen(r){
  const base=r.real(1.2,3.5,2),vals=r.shuffle([+(base-r.real(0.01,0.08,2)).toFixed(2),+(base+r.real(-0.03,0.03,2)).toFixed(2),+(base+r.real(0.01,0.08,2)).toFixed(2)]);
  const mean=vals.reduce((a,b)=>a+b)/3,range=Math.max(...vals)-Math.min(...vals),unc=range/2;
  return {q:`Three repeat timings of ten oscillations are ${vals.join(' s, ')} s. Find (a) the mean time and (b) the uncertainty in the mean, using half the range.`,
   parts:[{label:'(a)',a:ans(mean,'s',{sf:3})},{label:'(b)',a:{type:'num',value:unc,tol:0.0051,show:n(unc,2),unit:'s'}}],hint:'Range = largest − smallest.',
   steps:[['Mean',T`$\dfrac{${vals.join(' + ')}}{3} = ${n(mean,4)}$ s`],['Range',T`$${Math.max(...vals)} - ${Math.min(...vals)} = ${n(range,3)}$ s`],['Uncertainty',T`$\tfrac{1}{2} \times ${n(range,3)} = ${n(unc,3)}$ s`]]};
 }},
 {id:'percent-diff',name:'Percentage difference',marks:2,quick:true,gen(r){
  const acc=r.pick([[9.81,'g','m s⁻²'],[340,'the speed of sound','m s⁻¹'],[1.60e-19,'the elementary charge','C'],[6.63e-34,'the Planck constant','J s']]),f=1+r.sign()*r.real(0.02,0.12,2);
  const exp=+(acc[0]*f).toPrecision(3),pd=Math.abs(exp-acc[0])/acc[0]*100;
  return {q:T`An experiment gives a value of $${n(exp)}$ ${acc[2]} for ${acc[1]}. The accepted value is $${n(acc[0])}$ ${acc[2]}. Calculate the percentage difference.`,a:ans(pd,'%'),hint:'Divide the difference by the accepted value.',
   steps:[['Difference',T`$|${n(exp)} - ${n(acc[0])}| = ${n(Math.abs(exp-acc[0]))}$`],['Percentage',T`$\dfrac{${n(Math.abs(exp-acc[0]))}}{${n(acc[0])}} \times 100\% = ${n(pd)}\%$`]]};
 }},
 {id:'loglog',name:'Power laws from a log graph',marks:2,gen(r){
  const nn=r.pick([0.5,1,1.5,2,3,-1,-2]),x1=r.real(-1,0,1),x2=+(x1+r.pick([1,1.5,2])).toFixed(1),c=r.real(-0.5,0.8,2);
  const y1=+(nn*x1+c).toFixed(2),y2=+(nn*x2+c).toFixed(2);
  return {q:T`A quantity $y$ is thought to obey $y = kx^n$. A graph of $\lg y$ against $\lg x$ is a straight line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$. Find $n$.`,a:ans(nn,'',{sf:2,show:n(nn,2)}),hint:T`Taking logs: $\lg y = n\lg x + \lg k$. Compare with $y = mx + c$.`,booklet:['logs'],
   steps:[['Rearrange',T`$\lg y = n\lg x + \lg k$, so the gradient is $n$.`],['Gradient',T`$n = \dfrac{${y2} - ${y1 < 0 ? '('+y1+')' : y1}}{${x2} - ${x1 < 0 ? '('+x1+')' : x1}} = ${n(nn,2)}$`]]};
 }},
 bankType('analysis',{id:'evaluation',name:'Errors and evaluation'}),
 defsType()
]});

/* ======================= 2. Quantities and units ======================= */
const UNITS=[['newton, N',T`\mathrm{kg\,m\,s^{-2}}`],['joule, J',T`\mathrm{kg\,m^2\,s^{-2}}`],['watt, W',T`\mathrm{kg\,m^2\,s^{-3}}`],['pascal, Pa',T`\mathrm{kg\,m^{-1}\,s^{-2}}`],['coulomb, C',T`\mathrm{A\,s}`],['volt, V',T`\mathrm{kg\,m^2\,s^{-3}\,A^{-1}}`],['ohm, Ω',T`\mathrm{kg\,m^2\,s^{-3}\,A^{-2}}`],['hertz, Hz',T`\mathrm{s^{-1}}`]];
const PREF=[['T',12],['G',9],['M',6],['k',3],['c',-2],['m',-3],['μ',-6],['n',-9],['p',-12]];
const ESTIMATES=[['the mass of an adult','70 kg',['7 kg','700 kg','7000 kg']],['the height of a door','2 m',['0.2 m','20 m','200 m']],['the speed of a sprinter','10 m s⁻¹',['1 m s⁻¹','100 m s⁻¹','0.1 m s⁻¹']],['the power of a kettle','2 kW',['20 W','200 kW','2 MW']],['the wavelength of visible light','500 nm',['500 mm','500 μm','500 pm']],['the diameter of an atom','10⁻¹⁰ m',['10⁻⁶ m','10⁻¹⁵ m','10⁻³ m']],['the mass of an apple','0.1 kg',['1 kg','0.001 kg','10 kg']],['the speed of sound in air','340 m s⁻¹',['34 m s⁻¹','3400 m s⁻¹','3 × 10⁸ m s⁻¹']]];
const HOMOG=[[T`$s = ut + \tfrac{1}{2}at^2$`,true],[T`$v^2 = u^2 + 2as$`,true],[T`$P = Fv$`,true],[T`$E = \tfrac{1}{2}mv^2$`,true],[T`$v = u + as$`,false],[T`$s = ut^2$`,false],[T`$P = Fs$`,false],[T`$F = mv$`,false],[T`$E = mgv$`,false]];
labChapter({id:'p-units',unit:'m2',year:1,num:2,title:'Quantities and units',blurb:'SI base units, derived units, prefixes, homogeneity and estimates',spec:'2.1',
defs:[['Physical quantity','A quantity that can be measured, consisting of a number and a unit.'],['SI base units','The kilogram, metre, second, ampere, kelvin and mole (and candela), from which all other SI units are derived.'],['Homogeneous equation','An equation in which every term has the same base units.']],
learn:[
 {t:'note',h:'SI base units',b:T`<p>Every physical quantity is a number and a unit. The SI base quantities you need are mass (kg), length (m), time (s), current (A), temperature (K) and amount of substance (mol).</p><p>Every other unit is <b>derived</b> from these. Work out base units from a defining equation: $F = ma$ gives $\mathrm{N} = \mathrm{kg\,m\,s^{-2}}$.</p>`},
 {t:'worked',h:'Worked example: base units of the joule',q:'Express the joule in SI base units.',steps:[['Equation','Work done = force × distance, so J = N m.'],['Substitute the newton',T`$\mathrm{N\,m} = (\mathrm{kg\,m\,s^{-2}})(\mathrm{m}) = \mathrm{kg\,m^2\,s^{-2}}$`]]},
 {t:'note',h:'Prefixes and conversions',b:T`<p>Prefixes multiply a unit by a power of ten: $\mathrm{p} = 10^{-12}$, $\mathrm{n} = 10^{-9}$, $\mu = 10^{-6}$, $\mathrm{m} = 10^{-3}$, $\mathrm{c} = 10^{-2}$, $\mathrm{k} = 10^{3}$, $\mathrm{M} = 10^{6}$, $\mathrm{G} = 10^{9}$, $\mathrm{T} = 10^{12}$.</p><p>For areas and volumes, square or cube the conversion: $1\ \mathrm{cm^2} = 10^{-4}\ \mathrm{m^2}$ and $1\ \mathrm{cm^3} = 10^{-6}\ \mathrm{m^3}$.</p>`},
 {t:'trap',b:T`Converting $\mathrm{mm^2}$ to $\mathrm{m^2}$ means multiplying by $(10^{-3})^2 = 10^{-6}$, not $10^{-3}$.`},
 {t:'note',h:'Homogeneity and estimates',b:T`<p>An equation is <b>homogeneous</b> if every term has the same base units. A homogeneous equation can still be wrong (a missing ½ has no units), but an inhomogeneous one is definitely wrong.</p><p>Estimate with sensible values: a person is about 70 kg, a car about 1000 kg, walking speed about 1.5 m s⁻¹.</p>`}
],
types:[
 bankType('units'),
 {id:'base-units',name:'Derived units in base units',marks:1,quick:true,gen(r){
  const [u,b]=r.pick(UNITS),wrong=r.shuffle(UNITS.filter(x=>x[0]!==u)).slice(0,3).map(x=>'$'+x[1]+'$');
  return {q:`Which of these is the ${u.split(',')[0]} (${u.split(', ')[1]}) in SI base units?`,a:mc('$'+b+'$',wrong),hint:'Start from a defining equation, e.g. F = ma, W = Fs, P = W/t, Q = It, V = W/Q.',steps:[['Base units','$'+b+'$']]};
 }},
 {id:'prefix',name:'Prefix conversions',marks:1,quick:true,gen(r){
  const [p,e]=r.pick(PREF),v=r.int(12,950)/(r.chance(.5)?10:1),unit=r.pick(['m','g','s','A','J','W','Hz']);
  const si=unit==='g'?v*10**e/1000:v*10**e,su=unit==='g'?'kg':unit;
  return {q:T`Convert $${v}$ ${p}${unit} into ${su}.`,a:ans(si,su,{sf:3}),hint:T`${p} means $\times 10^{${e}}$.`+(unit==='g'?' Then divide by 1000 for grams to kilograms.':''),
   steps:[['Prefix',T`${p} $= 10^{${e}}$`],['Convert',T`$${v} \times 10^{${e}}${unit==='g'?' \\div 1000':''} = ${sci(si)}$ ${su}`]]};
 }},
 {id:'area-volume',name:'Area and volume conversions',marks:1,gen(r){
  const kind=r.pick([['cm²','m²',-4],['mm²','m²',-6],['cm³','m³',-6],['mm³','m³',-9]]),v=r.int(2,900);
  const si=v*10**kind[2];
  return {q:T`A measurement is $${v}$ ${kind[0]}. Convert it to ${kind[1]}.`,a:ans(si,kind[1],{sf:3}),hint:'Square (or cube) the length conversion factor.',
   steps:[['Length factor',kind[0][0]==='c'?T`$1\ \mathrm{cm} = 10^{-2}\ \mathrm{m}$`:T`$1\ \mathrm{mm} = 10^{-3}\ \mathrm{m}$`],['Raise to the power',T`$1$ ${kind[0]} $= 10^{${kind[2]}}$ ${kind[1]}`],['Convert',T`$${v} \times 10^{${kind[2]}} = ${sci(si)}$ ${kind[1]}`]]};
 }},
 {id:'homogeneous',name:'Homogeneity of equations',marks:1,quick:true,gen(r){
  const good=r.chance(.5),pick=r.pick(HOMOG.filter(h=>h[1]===good)),others=r.shuffle(HOMOG.filter(h=>h[1]!==good)).slice(0,3);
  return {q:`Which equation is ${good?'':'<b>not</b> '}homogeneous?`,a:mc(pick[0],others.map(h=>h[0])),hint:'Check the base units of each term: they must all match.',steps:[['Answer',pick[0]],['Reason',good?'Every term has the same base units.':'Its terms have different base units, so it must be wrong.']]};
 }},
 {id:'estimate',name:'Estimating quantities',marks:1,quick:true,gen(r){
  const [what,a,w]=r.pick(ESTIMATES);return {q:`What is the best estimate of ${what}?`,a:mc(a,w),hint:'Compare with things you know well.',steps:[['Estimate',a]]};
 }},
 defsType()
]});

/* ======================= 3. Measurements and uncertainties ======================= */
labChapter({id:'p-uncertainty',unit:'m2',year:1,num:3,title:'Measurements and uncertainties',blurb:'Errors, absolute and percentage uncertainty, combining uncertainties',spec:'2.2',
defs:[['Absolute uncertainty','The range of values, ±, within which the true value is likely to lie.'],['Percentage uncertainty','The absolute uncertainty divided by the measured value, multiplied by 100%.'],['Accuracy','How close a measurement is to the true value.'],['Precision','How close repeated measurements are to each other.']],
learn:[
 {t:'note',h:'Errors',b:T`<p><b>Random errors</b> scatter readings either side of the true value (e.g. reaction time). Reduce their effect by repeating and averaging.</p><p><b>Systematic errors</b> shift every reading the same way (e.g. a zero error, a stretched tape). Repeating does not remove them: you must correct the instrument or method.</p>`},
 {t:'note',h:'Absolute and percentage uncertainty',b:T`<p>A reading of $25.0 \pm 0.5$ cm has absolute uncertainty $0.5$ cm and percentage uncertainty $\dfrac{0.5}{25.0} \times 100\% = 2\%$.</p><p>The uncertainty of a single reading is often taken as ± half the resolution (or ± one resolution for a length measured from two marks).</p>`},
 {t:'note',h:'Combining uncertainties',b:T`<ul><li><b>Adding or subtracting</b> quantities: <b>add the absolute</b> uncertainties.</li><li><b>Multiplying or dividing</b>: <b>add the percentage</b> uncertainties.</li><li><b>Raising to a power</b> $n$: multiply the percentage uncertainty by $|n|$.</li></ul>`},
 {t:'worked',h:'Worked example: density',q:T`Mass $= 200 \pm 2$ g and volume $= 80 \pm 4$ cm³. Find the percentage uncertainty in the density.`,steps:[['Percentage uncertainties',T`mass: $\dfrac{2}{200} = 1\%$; volume: $\dfrac{4}{80} = 5\%$`],['Divide, so add percentages',T`$1\% + 5\% = 6\%$`]]},
 {t:'trap',b:T`For $A = \pi r^2$, the percentage uncertainty is $2 \times$ that of $r$. The $\pi$ has no uncertainty.`},
 {t:'note',h:'Uncertainty from a graph',b:T`<p>Draw error bars, then the steepest and shallowest lines that pass through all of them. The uncertainty in the gradient is $|\text{best gradient} - \text{worst gradient}|$, often quoted as a percentage of the best gradient.</p>`}
],
types:[
 bankType('uncertainty'),
 {id:'percent',name:'Percentage uncertainty',marks:1,quick:true,gen(r){
  const v=r.real(2,90,1),u=r.pick([0.1,0.2,0.5,1]),p=u/v*100;
  return {q:T`A length is measured as $${v} \pm ${u}$ cm. What is its percentage uncertainty?`,a:ans(p,'%'),hint:'Divide the absolute uncertainty by the value.',steps:[['Percentage',T`$\dfrac{${u}}{${v}} \times 100\% = ${n(p)}\%$`]]};
 }},
 {id:'sum',name:'Uncertainty of a sum or difference',marks:2,gen(r){
  const a=r.real(20,60,1),b=r.real(5,18,1),ua=r.pick([0.1,0.2,0.5]),ub=r.pick([0.1,0.2,0.5]),diff=r.chance(.5);
  const v=diff?a-b:a+b;
  return {q:T`A length is found as ${diff?'the difference':'the sum'} of two measurements: $${a} \pm ${ua}$ cm and $${b} \pm ${ub}$ cm. Find (a) the length and (b) its absolute uncertainty.`,
   parts:[{label:'(a)',a:ans(v,'cm',{sf:3})},{label:'(b)',a:{type:'num',value:ua+ub,tol:0.001,show:n(ua+ub),unit:'cm'}}],hint:'For sums and differences, add the absolute uncertainties.',
   steps:[['Length',T`$${a} ${diff?'-':'+'} ${b} = ${n(v,4)}$ cm`],['Uncertainty',T`$${ua} + ${ub} = ${n(ua+ub)}$ cm (always add, even when subtracting)`]]};
 }},
 {id:'product',name:'Uncertainty of a product or quotient',marks:2,gen(r){
  const kind=r.pick([['resistance','V','V','I','A',false],['density','m','g','V','cm³',false],['speed','s','m','t','s',false],['force','m','kg','a','m s⁻²',true]]);
  const pa=r.pick([1,2,2.5,3,4,5]),pb=r.pick([0.5,1,1.5,2,3,4]);
  return {q:T`The ${kind[0]} is calculated from ${kind[1]} (${pa}% uncertainty) and ${kind[3]} (${pb}% uncertainty) using ${kind[5]?'$F = ma$':kind[0]==='resistance'?'$R = V/I$':kind[0]==='density'?'$\\rho = m/V$':'$v = s/t$'}. What is the percentage uncertainty in the ${kind[0]}?`,a:{type:'num',value:pa+pb,tol:0.01,show:n(pa+pb)+'\\%'},hint:'Multiplying or dividing: add the percentage uncertainties.',
   steps:[['Rule','Multiplying or dividing quantities: add the percentage uncertainties.'],['Add',T`$${pa}\% + ${pb}\% = ${n(pa+pb)}\%$`]]};
 }},
 {id:'power',name:'Uncertainty with powers',marks:2,gen(r){
  const d=r.real(0.2,0.9,2),u=0.01,pd=u/d*100,kind=r.pick([['cross-sectional area of a wire','A = \\tfrac{\\pi d^2}{4}',2],['volume of a sphere','V = \\tfrac{\\pi d^3}{6}',3]]);
  const p=kind[2]*pd;
  return {q:T`The diameter of a ${kind[0].includes('wire')?'wire':'ball'} is $${d} \pm ${u}$ mm. Find the percentage uncertainty in the ${kind[0]}, $${kind[1]}$.`,a:ans(p,'%'),hint:'Find the percentage uncertainty in d, then multiply by the power.',
   steps:[['Uncertainty in d',T`$\dfrac{${u}}{${d}} \times 100\% = ${n(pd)}\%$`],['Power',T`$${kind[2]} \times ${n(pd)}\% = ${n(p)}\%$ (π and the numbers have no uncertainty)`]]};
 }},
 {id:'error-type',name:'Random or systematic?',marks:1,quick:true,gen(r){
  const list=[['A micrometer reads 0.03 mm when fully closed.','Systematic error',T`It shifts every reading by the same amount (a zero error).`],['Reaction time varies when starting and stopping a stopwatch.','Random error','It scatters readings either side of the true value.'],['A metre rule is read from slightly above each time.','Systematic error','The same parallax shifts each reading the same way.'],['A ball bounces to slightly different heights in repeat drops.','Random error','The readings scatter unpredictably.'],['An ammeter needle points to 0.02 A with no current.','Systematic error','It is a zero error.'],['A draught makes a balance reading fluctuate.','Random error','The fluctuations are unpredictable.']];
  const [q,a,why]=r.pick(list);
  return {q:q+' What kind of error is this?',a:mc(a,[a==='Random error'?'Systematic error':'Random error','A percentage uncertainty','No error: it is a precise reading']),hint:'Does it shift every reading the same way, or scatter them?',steps:[['Answer',a],['Why',why]]};
 }},
 defsType()
]});

/* ======================= 4. Scalars and vectors ======================= */
labChapter({id:'p-vectors',unit:'m2',year:1,num:4,title:'Scalars and vectors',blurb:'Adding vectors, resolving and forces on slopes',spec:'2.3',
defs:[['Scalar','A quantity that has magnitude only.'],['Vector','A quantity that has both magnitude and direction.'],['Resultant','The single vector that has the same effect as two or more vectors acting together.']],
learn:[
 {t:'note',h:'Scalars and vectors',b:T`<p>Scalars: distance, speed, mass, time, energy, power, temperature, charge. Vectors: displacement, velocity, acceleration, force (including weight), momentum, field strength.</p>`},
 {t:'note',h:'Adding vectors',b:T`<p>Place vectors tip to tail; the resultant goes from the start of the first to the end of the last. For two perpendicular vectors use Pythagoras and trigonometry:</p>`},
 {t:'formula',name:'Perpendicular vectors',tex:T`R = \sqrt{X^2 + Y^2}, \qquad \tan\theta = \dfrac{Y}{X}`},
 {t:'note',h:'Resolving a vector',b:T`<p>A vector $F$ at angle $\theta$ to the horizontal has components $F\cos\theta$ (horizontal) and $F\sin\theta$ (vertical). The component is $\cos$ of the angle it makes with that direction.</p><p>On a slope at angle $\theta$, weight $W$ has a component $W\sin\theta$ down the slope and $W\cos\theta$ perpendicular to it.</p>`},
 {t:'explore',title:'Resolving a force',params:[{id:'F',label:'Force F (N)',min:1,max:10,step:1,value:8},{id:'a',label:'Angle θ (°)',min:0,max:90,step:5,value:30}],view:[-1,11,-1,11],
  plot:p=>({view:[-1,11,-1,11],stepX:2,stepY:2,xLabel:'x',yLabel:'y',segs:[[0,0,p.F*Math.cos(p.a*D),p.F*Math.sin(p.a*D),'red'],[0,0,p.F*Math.cos(p.a*D),0,'blue'],[p.F*Math.cos(p.a*D),0,p.F*Math.cos(p.a*D),p.F*Math.sin(p.a*D),'green']]}),
  readout:p=>T`horizontal: $F\cos\theta = ${n(p.F*Math.cos(p.a*D))}$ N<br>vertical: $F\sin\theta = ${n(p.F*Math.sin(p.a*D))}$ N`,note:'The red force is the same as the blue and green components acting together.'},
 {t:'worked',h:'Worked example: non-perpendicular forces',q:'Forces of 5.0 N and 8.0 N act at 60° to each other. Find the resultant.',steps:[['Angle in the triangle','Tip to tail, the angle between the sides is 180° − 60° = 120°.'],['Cosine rule',T`$R^2 = 5^2 + 8^2 - 2(5)(8)\cos 120° = 129$`],['Resultant',T`$R = 11.4$ N`]]}
],
types:[
 bankType('vectors'),
 {id:'perp',name:'Resultant of perpendicular vectors',marks:3,gen(r){
  const x=r.int(3,15),y=r.int(2,15),R=Math.hypot(x,y),th=Math.atan2(y,x)/D,kind=r.pick([['force','N','east','north'],['velocity','m s⁻¹','east','north'],['displacement','m','east','north']]);
  return {q:T`Two ${kind[0]}s of ${x} ${kind[1]} ${kind[2]} and ${y} ${kind[1]} ${kind[3]} combine. Find (a) the magnitude of the resultant and (b) its angle from ${kind[2]}, in degrees.`,
   parts:[{label:'(a)',a:ans(R,kind[1])},{label:'(b)',a:ans(th,'°')}],hint:'Use Pythagoras for the size and tan for the angle.',
   steps:[['Magnitude',T`$\sqrt{${x}^2 + ${y}^2} = ${n(R)}$ ${kind[1]}`],['Angle',T`$\tan\theta = \dfrac{${y}}{${x}} \Rightarrow \theta = ${n(th)}°$ from ${kind[2]}`]]};
 }},
 {id:'resolve',name:'Resolving into components',marks:2,quick:true,gen(r){
  const F=r.int(5,60),a=r.pick([15,20,25,30,35,40,50,55,60,70]),h=r.chance(.5);
  const v=h?F*Math.cos(a*D):F*Math.sin(a*D);
  return {q:T`A rope pulls with a force of ${F} N at ${a}° above the horizontal. Calculate the ${h?'horizontal':'vertical'} component of the force.`,a:ans(v,'N'),hint:'The component next to the angle uses cos.',
   steps:[['Component',T`$${F} ${h?'\\cos':'\\sin'} ${a}° = ${n(v)}$ N`]]};
 }},
 {id:'slope',name:'Weight on a slope',marks:2,gen(r){
  const m=r.real(0.5,12,1),a=r.pick([10,15,20,25,30,35,40]),W=m*9.81,along=W*Math.sin(a*D),perp=W*Math.cos(a*D);
  return {q:T`A box of mass ${m} kg rests on a slope at ${a}° to the horizontal. Find the component of its weight (a) down the slope and (b) perpendicular to the slope.`,
   parts:[{label:'(a)',a:ans(along,'N')},{label:'(b)',a:ans(perp,'N')}],hint:'Weight = mg. Down the slope: W sin θ. Into the slope: W cos θ.',booklet:['weight'],
   steps:[['Weight',T`$W = ${m} \times 9.81 = ${n(W)}$ N`],['Down the slope',T`$W\sin${a}° = ${n(along)}$ N`],['Perpendicular',T`$W\cos${a}° = ${n(perp)}$ N`]]};
 }},
 {id:'cosine',name:'Resultant at an angle (cosine rule)',marks:3,gen(r){
  const a=r.int(3,12),b=r.int(3,12),ang=r.pick([30,40,45,50,60,70,80,100,120]);
  const R=Math.sqrt(a*a+b*b+2*a*b*Math.cos(ang*D));
  return {q:T`Two forces of ${a} N and ${b} N act on a point at ${ang}° to each other. Calculate the magnitude of the resultant force.`,a:ans(R,'N'),hint:'Draw them tip to tail. The angle inside the triangle is 180° minus the angle between the forces.',
   steps:[['Triangle angle',T`$180° - ${ang}° = ${180-ang}°$`],['Cosine rule',T`$R^2 = ${a}^2 + ${b}^2 - 2(${a})(${b})\cos ${180-ang}° = ${n(R*R)}$`],['Resultant',T`$R = ${n(R)}$ N`]]};
 }},
 {id:'scalar-vector',name:'Scalar or vector?',marks:1,quick:true,gen(r){
  const V=['displacement','velocity','acceleration','force','weight','momentum','impulse','electric field strength'],S=['distance','speed','mass','time','energy','power','temperature','charge','pressure'];
  const vec=r.chance(.5),right=r.pick(vec?V:S),wrong=r.shuffle(vec?S:V).slice(0,3);
  return {q:`Which of these is a <b>${vec?'vector':'scalar'}</b>?`,a:mc(right,wrong),hint:'A vector needs a direction to describe it fully.',steps:[['Answer',right+(vec?' has magnitude and direction.':' has magnitude only.')]]};
 }},
 defsType()
]});
})();
