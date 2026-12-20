/*
 * Physics Lab: OCR A level Physics A (H556), in the Maths Lab format (lab kit).
 * Chapter files in chapters/ call labChapter({...}); see mathslab/course.js for the chapter and question shapes.
 * Extra chapter field: defs:[[term, definition], …], used for the Definitions question type and the flashcards.
 */
(function(){
'use strict';
const T=String.raw,{sci}=LK;

/* Physical constants (values to 3 s.f., as used in OCR papers). */
const C={g:9.81,e:1.60e-19,c:3.00e8,h:6.63e-34,me:9.11e-31,mp:1.673e-27,mn:1.675e-27,u:1.661e-27,NA:6.02e23,k:1.38e-23,R:8.31,G:6.67e-11,e0:8.85e-12,sigma:5.67e-8,
 eV:1.60e-19,AU:1.50e11,ly:9.46e15,pc:3.10e16,year:3.16e7,day:8.64e4,Me:5.97e24,Re:6.37e6,Ms:1.99e30};
const DATA=[
 ['acceleration of free fall','g','9.81','m s⁻²'],['elementary charge','e',T`1.60 \times 10^{-19}`,'C'],['speed of light in a vacuum','c',T`3.00 \times 10^{8}`,'m s⁻¹'],
 ['Planck constant','h',T`6.63 \times 10^{-34}`,'J s'],['Avogadro constant','N_\\mathrm{A}',T`6.02 \times 10^{23}`,'mol⁻¹'],['molar gas constant','R','8.31','J mol⁻¹ K⁻¹'],
 ['Boltzmann constant','k',T`1.38 \times 10^{-23}`,'J K⁻¹'],['gravitational constant','G',T`6.67 \times 10^{-11}`,'N m² kg⁻²'],['permittivity of free space','\\varepsilon_0',T`8.85 \times 10^{-12}`,'F m⁻¹'],
 ['electron rest mass','m_\\mathrm{e}',T`9.11 \times 10^{-31}`,'kg'],['proton rest mass','m_\\mathrm{p}',T`1.673 \times 10^{-27}`,'kg'],['neutron rest mass','m_\\mathrm{n}',T`1.675 \times 10^{-27}`,'kg'],
 ['Stefan constant','\\sigma',T`5.67 \times 10^{-8}`,'W m⁻² K⁻⁴'],['atomic mass unit','u',T`1.661 \times 10^{-27}`,'kg'],['electronvolt','1\\ \\mathrm{eV}',T`1.60 \times 10^{-19}`,'J'],
 ['astronomical unit','1\\ \\mathrm{AU}',T`1.50 \times 10^{11}`,'m'],['light-year','1\\ \\mathrm{ly}',T`9.46 \times 10^{15}`,'m'],['parsec','1\\ \\mathrm{pc}',T`3.10 \times 10^{16}`,'m'],
 ['year','1\\ \\mathrm{year}',T`3.16 \times 10^{7}`,'s']
];
const PREFIXES=[['tera','T','10^{12}'],['giga','G','10^{9}'],['mega','M','10^{6}'],['kilo','k','10^{3}'],['centi','c','10^{-2}'],['milli','m','10^{-3}'],['micro','μ','10^{-6}'],['nano','n','10^{-9}'],['pico','p','10^{-12}'],['femto','f','10^{-15}']];

/* Equations, grouped as in the OCR data sheet. Questions show the ones they need ("booklet" keys). */
const F={};
const add=(sec,list)=>list.forEach(([k,tex])=>F[k]={sec,tex});
add('Mathematics',[['arc',T`\text{arc length} = r\theta`],['circ',T`\text{circumference} = 2\pi r`],['areaCircle',T`\text{area of circle} = \pi r^2`],['sphereA',T`\text{surface area of sphere} = 4\pi r^2`],['sphereV',T`\text{volume of sphere} = \tfrac{4}{3}\pi r^3`],['cylV',T`\text{volume of cylinder} = \pi r^2 h`],['small',T`\sin\theta \approx \tan\theta \approx \theta,\ \cos\theta \approx 1 \ (\text{small } \theta \text{ in rad})`],['logs',T`\lg(AB) = \lg A + \lg B,\quad \lg\left(\tfrac{A}{B}\right) = \lg A - \lg B`]]);
add('Linear motion',[['suvat',T`v = u + at \qquad s = \tfrac{1}{2}(u + v)t \qquad s = ut + \tfrac{1}{2}at^2 \qquad v^2 = u^2 + 2as`]]);
add('Forces in action',[['Fma',T`F = ma`],['weight',T`W = mg`],['moment',T`\text{moment} = Fx`],['torque',T`\text{torque} = Fd`],['density',T`\rho = \dfrac{m}{V}`],['pressure',T`p = \dfrac{F}{A}`],['phrg',T`p = h\rho g`]]);
add('Work, energy and power',[['work',T`W = Fx\cos\theta`],['ek',T`E_\mathrm{k} = \tfrac{1}{2}mv^2`],['ep',T`E_\mathrm{p} = mgh`],['eff',T`\text{efficiency} = \dfrac{\text{useful energy output}}{\text{total energy input}} \times 100\%`],['power',T`P = \dfrac{W}{t}`],['Pfv',T`P = Fv`]]);
add('Springs and materials',[['hooke',T`F = kx`],['elastic',T`E = \tfrac{1}{2}Fx \qquad E = \tfrac{1}{2}kx^2`],['stress',T`\sigma = \dfrac{F}{A}`],['strain',T`\varepsilon = \dfrac{x}{L}`],['young',T`E = \dfrac{\sigma}{\varepsilon}`]]);
add('Newton’s laws and momentum',[['mom',T`p = mv`],['Fdp',T`F = \dfrac{\Delta p}{\Delta t}`]]);
add('Charge and current',[['QIt',T`\Delta Q = I\Delta t`],['Anev',T`I = Anev`]]);
add('Energy, power and resistance',[['WVQ',T`W = VQ \qquad W = \varepsilon Q`],['eVk',T`eV = \tfrac{1}{2}mv^2`],['VIR',T`V = IR`],['resistivity',T`R = \dfrac{\rho L}{A}`],['PVI',T`P = VI \qquad P = I^2R \qquad P = \dfrac{V^2}{R}`],['WVIt',T`W = VIt`]]);
add('Electrical circuits',[['series',T`R = R_1 + R_2 + \ldots`],['parallel',T`\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \ldots`],['emf',T`\varepsilon = I(R + r) \qquad \varepsilon = V + Ir`],['divider',T`V_\mathrm{out} = \dfrac{R_2}{R_1 + R_2} \times V_\mathrm{in} \qquad \dfrac{V_1}{V_2} = \dfrac{R_1}{R_2}`]]);
add('Waves',[['vfl',T`v = f\lambda`],['fT',T`f = \dfrac{1}{T}`],['intensity',T`I = \dfrac{P}{A}`],['young2',T`\lambda = \dfrac{ax}{D}`],['grating',T`d\sin\theta = n\lambda`],['refr',T`n = \dfrac{c}{v} \qquad n\sin\theta = \text{constant}`],['crit',T`\sin C = \dfrac{1}{n}`]]);
add('Quantum physics',[['Ehf',T`E = hf \qquad E = \dfrac{hc}{\lambda}`],['photoel',T`hf = \phi + KE_\mathrm{max}`],['debroglie',T`\lambda = \dfrac{h}{p}`]]);
add('Thermal physics',[['shc',T`E = mc\Delta\theta`],['slh',T`E = mL`]]);
add('Ideal gases',[['gas',T`pV = nRT \qquad pV = NkT`],['kinetic',T`pV = \tfrac{1}{3}Nm\overline{c^2}`],['meanKE',T`\tfrac{1}{2}m\overline{c^2} = \tfrac{3}{2}kT`],['Ekt',T`E = \tfrac{3}{2}kT`]]);
add('Circular motion',[['omega',T`\omega = \dfrac{2\pi}{T} = 2\pi f`],['vwr',T`v = \omega r`],['centA',T`a = \dfrac{v^2}{r} = \omega^2 r`],['centF',T`F = \dfrac{mv^2}{r} = m\omega^2 r`]]);
add('Oscillations',[['shm',T`a = -\omega^2 x`],['shmx',T`x = A\cos\omega t \quad \text{or} \quad x = A\sin\omega t`],['shmv',T`v = \pm\omega\sqrt{A^2 - x^2}`],['shmMax',T`v_\mathrm{max} = \omega A \qquad a_\mathrm{max} = \omega^2 A`]]);
add('Gravitational fields',[['gFm',T`g = \dfrac{F}{m}`],['newtonG',T`F = -\dfrac{GMm}{r^2}`],['gfield',T`g = -\dfrac{GM}{r^2}`],['kepler',T`T^2 = \left(\dfrac{4\pi^2}{GM}\right)r^3`],['Vg',T`V_g = -\dfrac{GM}{r}`],['Egrav',T`E = -\dfrac{GMm}{r}`]]);
add('Astrophysics and cosmology',[['wien',T`\lambda_\mathrm{max} \propto \dfrac{1}{T}`],['stefan',T`L = 4\pi r^2\sigma T^4`],['doppler',T`\dfrac{\Delta\lambda}{\lambda} \approx \dfrac{\Delta f}{f} \approx \dfrac{v}{c}`],['hubble',T`v \approx H_0 d`],['age',T`t \approx H_0^{-1}`],['parallax',T`p = \dfrac{1}{d}\ (p \text{ in arcseconds},\ d \text{ in parsecs})`]]);
add('Capacitors',[['CQV',T`C = \dfrac{Q}{V}`],['Cseries',T`\dfrac{1}{C} = \dfrac{1}{C_1} + \dfrac{1}{C_2} + \ldots`],['Cpar',T`C = C_1 + C_2 + \ldots`],['Ecap',T`W = \tfrac{1}{2}QV = \tfrac{1}{2}\dfrac{Q^2}{C} = \tfrac{1}{2}CV^2`],['discharge',T`x = x_0\mathrm{e}^{-t/CR}`],['charge',T`x = x_0\left(1 - \mathrm{e}^{-t/CR}\right)`],['tau',T`\tau = CR`],['Cplates',T`C = \dfrac{\varepsilon_0 A}{d}`]]);
add('Electric fields',[['EFQ',T`E = \dfrac{F}{Q}`],['coulomb',T`F = \dfrac{Qq}{4\pi\varepsilon_0 r^2}`],['Epoint',T`E = \dfrac{Q}{4\pi\varepsilon_0 r^2}`],['Euniform',T`E = \dfrac{V}{d}`],['Vpoint',T`V = \dfrac{Q}{4\pi\varepsilon_0 r}`],['Csphere',T`C = 4\pi\varepsilon_0 R`],['Epe',T`\text{electric potential energy} = Vq = \dfrac{Qq}{4\pi\varepsilon_0 r}`]]);
add('Electromagnetism',[['BIL',T`F = BIL\sin\theta`],['BQv',T`F = BQv`],['flux',T`\phi = BA\cos\theta`],['faraday',T`\varepsilon = -\dfrac{\Delta(N\phi)}{\Delta t}`],['transformer',T`\dfrac{n_s}{n_p} = \dfrac{V_s}{V_p} = \dfrac{I_p}{I_s}`]]);
add('Nuclear and particle physics',[['radius',T`R = r_0A^{1/3}`],['emc2',T`\Delta E = \Delta mc^2`],['activity',T`A = \lambda N`],['decay',T`A = A_0\mathrm{e}^{-\lambda t} \qquad N = N_0\mathrm{e}^{-\lambda t}`],['halflife',T`\lambda t_{1/2} = \ln 2`]]);
add('Medical imaging',[['atten',T`I = I_0\mathrm{e}^{-\mu x}`],['Zrc',T`Z = \rho c`],['reflect',T`\dfrac{I_r}{I_0} = \dfrac{(Z_2 - Z_1)^2}{(Z_2 + Z_1)^2}`],['dopplerUS',T`\dfrac{\Delta f}{f} = \dfrac{2v\cos\theta}{c}`]]);
const SECTIONS=[['Mathematics',['Mathematics']],['Module 3: Forces and motion',['Linear motion','Forces in action','Work, energy and power','Springs and materials','Newton’s laws and momentum']],
 ['Module 4: Electrons, waves and photons',['Charge and current','Energy, power and resistance','Electrical circuits','Waves','Quantum physics']],
 ['Module 5: Newtonian world and astrophysics',['Thermal physics','Ideal gases','Circular motion','Oscillations','Gravitational fields','Astrophysics and cosmology']],
 ['Module 6: Particles and medical physics',['Capacitors','Electric fields','Electromagnetism','Nuclear and particle physics','Medical imaging']]];

/* Shared question types for chapter files. */
const allDefs=()=>window.LAB_CHAPTERS.flatMap(c=>(c.defs||[]).map(d=>[...d,c.id]));
function defsType(extra={}){
 return {id:'definitions',name:'Definitions',marks:1,quick:true,...extra,gen(r){
  const ch=window.LAB_CHAPTERS.find(c=>c.types?.some(t=>t.gen===this.gen))||{};
  const own=(ch.defs||[]),pool=allDefs();
  const [term,def]=r.pick(own);
  const others=r.shuffle([...own.filter(d=>d[0]!==term),...r.shuffle(pool.filter(d=>d[0]!==term)).slice(0,6)]);
  const seen=new Set([term]),wrong=[];for(const d of others){if(!seen.has(d[0])){seen.add(d[0]);wrong.push(d);}if(wrong.length===3)break;}
  if(r.chance(.5))return {q:'Which term matches this definition?<br><i>“'+def+'”</i>',a:LK.mc(term,wrong.map(d=>d[0])),hint:'Look for the key quantity in the definition.',steps:[['Term',term],['Definition',def]]};
  return {q:'Which is the correct definition of <b>'+term.toLowerCase()+'</b>?',a:LK.mc(def,wrong.map(d=>d[1])),hint:'Definitions are marked on precise wording: check each quantity named.',steps:[['Definition',def]]};
 }};
}
function bankType(key,extra={}){
 return {id:'concepts',name:'Concept check',marks:1,quick:true,...extra,gen(r){return LK.bankQ(r,window.PBANK[key].mc,{hint:extra.hint});}};
}
// Units as plain text after a number: $12.5$ m s⁻¹
const n3=v=>sci(v,3);
window.PH={C,F,defsType,bankType,n3,T};

window.LAB={
 name:'Physics Lab',brandIcon:'⚛',titleTail:'OCR A level Physics',storageKey:'physics-lab-v2',
 specUrl:'https://www.ocr.org.uk/qualifications/as-and-a-level/physics-a-h156-h556-from-2015/',specLabel:'OCR specification',
 units:[
  {id:'m1',name:'Module 1: Practical skills',short:'Practical',paper:'Assessed in all papers'},
  {id:'m2',name:'Module 2: Foundations',short:'Foundations',paper:'All papers'},
  {id:'m3',name:'Module 3: Forces & motion',short:'Forces & motion',paper:'Paper 1 · Modelling physics'},
  {id:'m4',name:'Module 4: Electrons, waves & photons',short:'Electrons & waves',paper:'Paper 2 · Exploring physics'},
  {id:'m5',name:'Module 5: Newtonian world & astrophysics',short:'Newtonian world',paper:'Paper 1 · Modelling physics'},
  {id:'m6',name:'Module 6: Particles & medical physics',short:'Particles & medical',paper:'Paper 2 · Exploring physics'}
 ],
 chapterWord:'Chapter',
 yearLabel:ch=>ch.year===1?'AS · YEAR 1':'A LEVEL · YEAR 2',
 levelTitles:['Unit Converter','Vector Rookie','SUVAT Solver','Force Balancer','Energy Accountant','Spring Stretcher','Momentum Keeper','Circuit Builder','Wave Rider','Photon Catcher','Heat Handler','Gas Lawyer','Orbit Planner','Oscillator','Field Mapper','Star Gazer','Capacitor Charger','Flux Linker','Nucleus Splitter','Physics Lab Legend'],
 hero:{eyebrow:'OCR A level Physics A · H556',hello:'Let’s learn some physics.',art:'⚛'},
 keys:['×10^','^','√','(',')','/','π','-'],keyInsert:{'√':'√(','×10^':'×10^'},
 numPlaceholder:'e.g. 4.2 or 3.2e-5',
 mixedHeading:'Which paper?',
 mixed:[['p1','Paper 1 · Modelling physics (Modules 1, 2, 3, 5)',['m1','m2','m3','m5']],['p2','Paper 2 · Exploring physics (Modules 1, 2, 4, 6)',['m1','m2','m4','m6']],['as','AS content (Modules 1–4)',null],['all','Paper 3 · Unified physics (everything)',['m1','m2','m3','m4','m5','m6']]],
 blitzName:'Physics Blitz',blitzTip:'Type standard form like 3.2e-5 or 3.2×10^-5. The unit is given, so type just the number.',
 testNote:'Have your calculator ready. The equations you need are shown with each question; the <a href="#/ref">data sheet</a> has the constants.',
 footer:'Independent of OCR. Equations and data follow OCR’s <i>Data, Formulae and Relationships</i> booklet: always check against the <a href="https://www.ocr.org.uk/qualifications/as-and-a-level/physics-a-h156-h556-from-2015/assessment/" target="_blank" rel="noopener">official copy</a>.',
 formulae:F,refHelp:'Equations',refBadge:'Equation sheet',
 ref:{nav:'Data & equations',icon:'book',render(){
  const eqs=SECTIONS.map(([sec,subs])=>'<div class="booklet-sec"><h2>'+sec+'</h2>'+subs.map(sub=>'<div class="booklet-sub"><h3><span>'+sub+'</span></h3>'+Object.values(F).filter(f=>f.sec===sub).map(f=>'<div class="bf">$$'+f.tex+'$$</div>').join('')+'</div>').join('')+'</div>').join('');
  return '<div class="page-head"><div class="eyebrow">Data & equations</div><h1>What the exam gives you.</h1><p>Constants, prefixes and equations, organised like OCR’s <i>Data, Formulae and Relationships</i> booklet for Physics A. Definitions are never given, so learn those with the <a href="#/cards">flashcards</a>. <a href="https://www.ocr.org.uk/qualifications/as-and-a-level/physics-a-h156-h556-from-2015/assessment/" target="_blank" rel="noopener">Find the official booklet on OCR’s site ↗</a></p></div>'+
   '<div class="booklet-sec"><h2>Data</h2><div class="booklet-sub"><div class="table-wrap"><table class="data-table"><tr><th class="l">Quantity</th><th>Symbol</th><th>Value</th><th>Unit</th></tr>'+DATA.map(d=>'<tr><td class="l">'+d[0]+'</td><td>$'+d[1]+'$</td><td>$'+d[2]+'$</td><td>'+d[3]+'</td></tr>').join('')+'</table></div></div>'+
   '<div class="booklet-sub"><h3><span>Prefixes</span></h3><div class="table-wrap"><table class="data-table"><tr><th class="l">Prefix</th><th>Symbol</th><th>Multiplier</th></tr>'+PREFIXES.map(p=>'<tr><td class="l">'+p[0]+'</td><td>'+p[1]+'</td><td>$'+p[2]+'$</td></tr>').join('')+'</table></div></div></div>'+eqs;
 }},
 cards:{title:'Definitions you must learn.',lead:'Definitions are never printed in the exam, and they are marked on precise wording.',get deck(){
  const unit=id=>(window.LAB.units.find(u=>u.id===id)||{}).short||'';
  return window.LAB_CHAPTERS.flatMap(c=>(c.defs||[]).map(([front,back])=>({front,back,topic:unit(c.unit)})));
 }},
 sort:{title:'This or that?',short:'Sort quantities, units, waves and particles into the right group.',rounds:15,
  lead:'Each card belongs to one of two groups. Pick the right one.',items:[]}
};

/* Sorting game items */
const S=(list,opts,whyFor)=>list.forEach(([q,c,why])=>window.LAB.sort.items.push({q:'<div style="font-size:26px;font-weight:800">'+q+'</div>',opts,correct:c,why:why||whyFor(c)}));
S([['Speed',0],['Velocity',1],['Mass',0],['Weight',1],['Kinetic energy',0],['Momentum',1],['Displacement',1],['Distance',0],['Force',1],['Power',0],['Acceleration',1],['Temperature',0],['Electric field strength',1],['Charge',0],['Impulse',1],['Pressure',0],['Work done',0],['Gravitational field strength',1]],
 ['Scalar','Vector'],c=>c?'It has both magnitude and direction.':'It has magnitude only.');
S([['kilogram (kg)',0],['metre (m)',0],['second (s)',0],['ampere (A)',0],['kelvin (K)',0],['mole (mol)',0],['newton (N)',1,'1 N = 1 kg m s⁻².'],['joule (J)',1,'1 J = 1 kg m² s⁻².'],['coulomb (C)',1,'1 C = 1 A s.'],['volt (V)',1,'1 V = 1 J C⁻¹ = 1 kg m² s⁻³ A⁻¹.'],['ohm (Ω)',1,'1 Ω = 1 V A⁻¹.'],['watt (W)',1,'1 W = 1 J s⁻¹.'],['pascal (Pa)',1,'1 Pa = 1 N m⁻².'],['hertz (Hz)',1,'1 Hz = 1 s⁻¹.']],
 ['SI base unit','Derived unit'],c=>c?'It is built from base units.':'It is one of the six SI base units used at A level (kg, m, s, A, K, mol).');
S([['Light',0],['Sound in air',1],['Microwaves',0],['Ultrasound',1],['Seismic P-waves',1],['Seismic S-waves',0],['Waves on a stretched string',0],['Radio waves',0],['X-rays',0]],
 ['Transverse','Longitudinal'],c=>c?'The oscillations are parallel to the direction of energy transfer.':'The oscillations are perpendicular to the direction of energy transfer.');
S([['Proton',0],['Neutron',0],['Electron',1],['Neutrino',1],['Pion',0],['Kaon',0],['Muon',1],['Positron',1]],
 ['Hadron','Lepton'],c=>c?'Leptons are fundamental and do not feel the strong nuclear force.':'Hadrons are made of quarks and feel the strong nuclear force.');
S([['Alpha particle',0,'Alpha particles are very strongly ionising and stopped by paper.'],['Gamma ray',1,'Gamma rays are weakly ionising and very penetrating.']],['Strongly ionising','Weakly ionising']);
})();
