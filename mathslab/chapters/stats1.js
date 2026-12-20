/* Statistics Year 1, chapters 1–4: data collection, measures of location and spread, representations of data, correlation. */
(function(){
'use strict';
const {F,num,sf,fixed,mean,quartiles}=MX;
const T=String.raw;
const sum=a=>a.reduce((s,x)=>s+x,0);

/* Shared helpers for all the statistics chapter files. */
const cell=c=>'<td>'+c+'</td>';
// Horizontal table: each row is [heading, ...cells].
const tableH=rows=>'<div class="table-wrap q-table"><table class="data-table">'+rows.map(row=>'<tr><th>'+row[0]+'</th>'+row.slice(1).map(cell).join('')+'</tr>').join('')+'</table></div>';
// Vertical table: a heading row, then body rows.
const tableV=(head,rows)=>'<div class="table-wrap q-table"><table class="data-table"><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(cell).join('')+'</tr>').join('')+'</table></div>';
const p4=v=>fixed(v,4);
// Multiple choice with the options kept in a fixed order (e.g. a list of methods).
const mcFixed=(options,correctOption)=>({type:'mc',options,correct:options.indexOf(correctOption),fixed:true});
// Pearson product moment correlation coefficient of paired data.
function pmcc(xs,ys){const mx=mean(xs),my=mean(ys);let sxy=0,sxx=0,syy=0;xs.forEach((x,i)=>{sxy+=(x-mx)*(ys[i]-my);sxx+=(x-mx)**2;syy+=(ys[i]-my)**2;});return {r:sxy/Math.sqrt(sxx*syy),b:sxy/sxx,a:my-sxy/sxx*mx};}
// Points with roughly the target correlation, from a seeded generator.
function correlatedPoints(r,count,rho,xLo,xHi,yLo,yHi){
 const xs=[],ys=[];
 for(let i=0;i<count;i++){const u=r.real(0,1,4),noise=(r.real(0,1,4)+r.real(0,1,4)+r.real(0,1,4)-1.5)*2;const v=rho*(u-0.5)*3.4+Math.sqrt(Math.max(0,1-rho*rho))*noise;xs.push(xLo+u*(xHi-xLo));ys.push(v);}
 const vLo=Math.min(...ys),vHi=Math.max(...ys);
 return xs.map((x,i)=>[+x.toFixed(1),+(yLo+(ys[i]-vLo)/(vHi-vLo||1)*(yHi-yLo)).toFixed(1)]);
}
/* Calculator step for the Casio fx-991CW: names the app, the calculation type and every field to fill in.
 * app: menu app name; kind: calculation type; fields: [[label, value], ...]; after: what to read off / do next. */
const fx=(app,kind,fields,after)=>['Calculator (fx-991CW)',
 '<div class="calc-keys"><div>Press <kbd>MENU</kbd> and open <b>'+app+'</b>.</div>'+(kind?'<div>Choose <b>'+kind+'</b>.</div>':'')
 +(fields.length?'<div>Fill in the boxes: '+fields.map(f=>'<span class="calc-field">'+f[0]+' = <b>'+f[1]+'</b></span>').join(' ')+'</div>':'')
 +'<div>'+after+'</div></div>'];
const BIG='1×10<sup>99</sup>';
window.MXS={tableH,tableV,p4,mcFixed,pmcc,correlatedPoints,sum,fx,BIG};

/* ======================= 1. Data collection ======================= */
const METHODS=['Simple random sampling','Systematic sampling','Stratified sampling','Quota sampling','Opportunity sampling'];
const METHOD_DESCRIPTIONS=[
 ['Simple random sampling','Each member of the population is given a number, and a random number generator is used to choose the numbers of the people in the sample.'],
 ['Simple random sampling','The names of all 300 members of a club are written on identical slips of paper, put in a hat, and 30 slips are drawn out.'],
 ['Systematic sampling','A list of all 500 employees is put in alphabetical order. A random number from 1 to 10 is chosen to pick the first person, then every 10th person on the list is chosen.'],
 ['Systematic sampling','A quality inspector chooses a random starting point and then tests every 25th bottle that comes off the production line.'],
 ['Stratified sampling','A school splits its students by year group and takes a random sample from each year group, in proportion to the size of each year group.'],
 ['Stratified sampling','A company lists its staff at each of its three sites and takes a random sample from each site so that each site is represented in proportion to its size.'],
 ['Quota sampling','An interviewer in a shopping centre stops people until 20 men and 20 women have been interviewed.'],
 ['Quota sampling','A market researcher is told to interview 15 people under 30, 15 people aged 30 to 60 and 10 people over 60, choosing whoever is willing.'],
 ['Opportunity sampling','A student asks the first 30 people who walk into the canteen what they think of the food.'],
 ['Opportunity sampling','A researcher uses the data from the first 10 days in the large data set because they are easiest to find.']
];
const METHOD_FEATURES=[
 ['Simple random sampling','Every sample of the required size is equally likely to be chosen, but a complete sampling frame is needed, which can be hard to obtain for a large population.'],
 ['Systematic sampling','It is quick and simple to use with a large population once the list is in order, but it can be biased if the list has a repeating pattern.'],
 ['Stratified sampling','The sample reflects the structure of the population, but the population must be divided into clear groups, each with its own sampling frame.'],
 ['Quota sampling','It needs no sampling frame and can be done quickly, but it is not random, so the interviewer’s choices can introduce bias.'],
 ['Opportunity sampling','It is the easiest and cheapest method, but it is unlikely to give a sample that represents the population.']
];
const DATA_TYPES=['Qualitative','Quantitative and discrete','Quantitative and continuous'];
const VARIABLES=[
 ['the eye colour of a student','Qualitative'],['the make of a car','Qualitative'],['a person’s favourite sport','Qualitative'],['the daily mean wind direction (as a compass point) in the large data set','Qualitative'],
 ['the number of siblings a student has','Quantitative and discrete'],['the number of goals scored in a football match','Quantitative and discrete'],['UK shoe size','Quantitative and discrete'],['the number of cars passing a junction in an hour','Quantitative and discrete'],
 ['the height of a tree','Quantitative and continuous'],['the time taken to run 100 m','Quantitative and continuous'],['the daily mean temperature in the large data set','Quantitative and continuous'],['the mass of an apple','Quantitative and continuous']
];
const CENSUS_QS=[
 {q:'Which of these is an advantage of taking a census?',a:'It gives a completely accurate picture of the whole population.',d:['It is quick and cheap for a large population.','It never needs a list of the population.','It can be used even when testing destroys the item.']},
 {q:'Which of these is a disadvantage of taking a census?',a:'It is time-consuming and expensive for a large population.',d:['It is less accurate than a sample.','It only works for qualitative data.','It cannot include every member of the population.']},
 {q:'A factory wants to know how long its light bulbs last. Why must it use a sample rather than a census?',a:'Testing a bulb until it fails destroys it, so testing every bulb would leave none to sell.',d:['A census always gives biased results.','A sample is always more accurate than a census.','Light bulb lifetimes are qualitative data.']},
 {q:'What is a sampling frame?',a:'A list of all the sampling units in the population, such as a register or a database.',d:['The number of people in the sample.','The time period over which the data is collected.','A diagram showing how the sample was chosen.']},
 {q:'What is a sampling unit?',a:'A single member of the population that could be chosen for the sample.',d:['The total number of people in the population.','The list from which the sample is chosen.','The unit of measurement used for the data.']}
];
const LDS_QS=[
 {q:'In the large data set, a daily rainfall of less than 0.05 mm is recorded as “tr”. What does “tr” stand for?',a:'Trace',d:['Trivial','Total rainfall','Treated as missing']},
 {q:'Which months of the year does the large data set cover?',a:'May to October',d:['January to June','April to September','The whole year']},
 {q:'Which two years does the large data set cover?',a:'1987 and 2015',d:['1997 and 2017','2000 and 2015','1987 and 2007']},
 {q:'Which of these is one of the overseas weather stations in the large data set?',a:'@overseas',d:['Leeming','Hurn','Camborne']},
 {q:'Which of these is one of the UK weather stations in the large data set?',a:'@uk',d:['Manchester','Birmingham','Glasgow']},
 {q:'Why would you expect temperatures in Perth to fall from May to October, unlike the UK stations?',a:'Perth is in the southern hemisphere, so May to October is autumn and winter there.',d:['Perth is at a much higher altitude than the UK stations.','Perth’s data was recorded in a different unit.','Perth is closer to the North Pole.']},
 {q:'In which unit is daily mean cloud cover recorded in the large data set?',a:'Oktas (eighths of the sky covered)',d:['Percentage of the sky covered','Millimetres','Knots']},
 {q:'In which unit is daily mean wind speed recorded in the large data set?',a:'Knots',d:['Metres per second','Kilometres per hour','Oktas']},
 {q:'A value in the large data set that was not recorded is shown as “n/a”. What should you do with it when cleaning the data?',a:'Remove it before doing any calculations.',d:['Replace it with 0.','Replace it with the largest value in the column.','Count it as a trace.']}
];
mathsChapter({id:'s1-data',unit:'stats',year:1,num:1,title:'Data collection',blurb:'Populations, samples, sampling methods, types of data and the large data set',spec:'1.1',
learn:[
 {t:'note',h:'Populations and samples',b:T`<p>The <b>population</b> is the whole set of items you are interested in. A <b>census</b> measures every member of the population; a <b>sample</b> measures some of them.</p><ul><li><b>Census:</b> completely accurate, but slow and expensive for a large population, and impossible when testing destroys the item.</li><li><b>Sample:</b> quicker, cheaper and less data to process, but it may not represent the population, and different samples give different results.</li></ul><p>A <b>sampling unit</b> is one member of the population that could be chosen. A <b>sampling frame</b> is a list of all the sampling units, such as a school register.</p>`},
 {t:'note',h:'Random sampling methods',b:T`<ul><li><b>Simple random sampling:</b> number every member of the sampling frame, then choose numbers using a random number generator or random number table. Every sample of the required size is equally likely.</li><li><b>Systematic sampling:</b> choose every $k$th member of an ordered list, where $k$ is the population size divided by the sample size. The first member is chosen at random from the first $k$.</li><li><b>Stratified sampling:</b> split the population into groups (strata), then take a simple random sample from each group in proportion to the group’s size.</li></ul>`},
 {t:'note',h:'Non-random sampling methods',b:T`<ul><li><b>Quota sampling:</b> the interviewer chooses people to fill quotas for each group (e.g. 20 men and 20 women). No sampling frame is needed, but the interviewer’s choices can bias the sample.</li><li><b>Opportunity (convenience) sampling:</b> use whoever is available at the time. Easy and cheap, but unlikely to be representative.</li></ul>`},
 {t:'explore',title:'Build a stratified sample',params:[{id:'a',label:'Group A size',min:20,max:400,step:10,value:180},{id:'b',label:'Group B size',min:20,max:400,step:10,value:120},{id:'c',label:'Group C size',min:20,max:400,step:10,value:60},{id:'n',label:'Sample size',min:10,max:80,step:1,value:30}],view:[0,6.5,0,500],
  plot:p=>{const sizes=[p.a,p.b,p.c],N=sum(sizes),top=Math.max(...sizes)*1.3;
   return {view:[0,6.5,0,top],stepX:10,stepY:niceY(top),xLabel:' ',yLabel:'size',rects:sizes.map((s,i)=>[0.5+2*i,1.9+2*i,0,s]),
    text:sizes.map((s,i)=>[1.2+2*i,s+top*0.04,'sample '+Math.round(s/N*p.n)]).concat(['A','B','C'].map((l,i)=>[1.2+2*i,-top*0.0,l]))};},
  readout:p=>{const sizes=[p.a,p.b,p.c],N=sum(sizes),exact=sizes.map(s=>s/N*p.n),rounded=exact.map(Math.round),tot=sum(rounded);
   return T`Population $N = ${N}$<br>`+['A','B','C'].map((l,i)=>`${l}: $\\frac{${sizes[i]}}{${N}} \\times ${p.n} = ${num(exact[i],2)}$ → <b>${rounded[i]}</b>`).join('<br>')+`<br>Total sampled: <b>${tot}</b>`+(tot!==p.n?' <span style="color:var(--accent)">(rounding has changed the total: adjust one group)</span>':'');},
  note:'Each group is sampled in proportion to its size. Watch what happens to the total when the shares are not whole numbers.'},
 {t:'note',h:'Types of data',b:T`<ul><li><b>Qualitative</b> data is non-numerical (e.g. colour, wind direction as a compass point).</li><li><b>Quantitative</b> data is numerical. It is <b>discrete</b> if it can only take particular values (e.g. number of goals) and <b>continuous</b> if it can take any value in a range (e.g. height, temperature).</li></ul><p>Large data sets are often <b>grouped</b> into classes. For lengths measured to the nearest cm, the class 150–154 has <b>class boundaries</b> 149.5 and 154.5, so its <b>class width</b> is 5 and its <b>midpoint</b> is 152.</p>`},
 {t:'note',h:'The large data set',b:T`<p>Edexcel’s large data set is Met Office weather data from <b>five UK stations</b> (Camborne, Heathrow, Hurn, Leeming, Leuchars) and <b>three overseas stations</b> (Beijing, Jacksonville, Perth), for <b>May to October</b> in <b>1987</b> and <b>2015</b>.</p><ul><li>Rainfall of less than 0.05 mm is recorded as <b>tr</b> (trace).</li><li>Missing values are shown as <b>n/a</b>: remove them when cleaning the data.</li><li>Wind speed is in <b>knots</b> (also given on the Beaufort scale), cloud cover in <b>oktas</b> (eighths of the sky).</li><li>Perth is in the southern hemisphere, so May to October is its autumn and winter.</li></ul>`},
 {t:'trap',b:'In stratified sampling, check that your rounded group sizes add up to the sample size. In systematic sampling, the first item must be chosen at random.'},
 {t:'exam',b:'When asked for an advantage or disadvantage, write it in the context of the question (e.g. “the list of members may have a pattern…”), not just a general phrase.'}
],
types:[
 {id:'stratified',name:'Stratified sample sizes',marks:2,gen(r){
  const ctx=r.pick([
   {s:'A sixth form has students in two year groups',names:['Year 12','Year 13'],what:'students'},
   {s:'A gym has members in three age groups',names:['Under 25','25 to 50','Over 50'],what:'members'},
   {s:'A company employs staff at three sites',names:['London','Leeds','Cardiff'],what:'staff'},
   {s:'A school has students in four houses',names:['Ash','Beech','Cedar','Oak'],what:'students'}]);
  const unit=r.pick([4,5,6,8,10,12,20]),ks=ctx.names.map(()=>r.int(3,14)),sizes=ks.map(k=>k*unit),N=sum(sizes),n=sum(ks);
  return {q:`${ctx.s}: `+ctx.names.map((nm,i)=>`${nm} has ${sizes[i]}`).join(', ')+`. A stratified sample of ${n} ${ctx.what} is to be taken. Find the number to be sampled from each group.`,
   parts:ctx.names.map((nm,i)=>({label:nm+':',a:{type:'num',value:ks[i]}})),
   hint:'Work out what fraction of the whole population the sample is, then take that fraction of each group.',
   steps:[['Fraction sampled',T`$\dfrac{${n}}{${N}} = \dfrac{1}{${unit}}$ of the population is sampled.`],['Each group',ctx.names.map((nm,i)=>`${nm}: $${sizes[i]} \\div ${unit} = ${ks[i]}$`).join('<br>')],['Check',`$${ks.join(' + ')} = ${n}$ ✓`]]};
 }},
 {id:'systematic',name:'Systematic sampling',marks:2,gen(r){
  const k=r.pick([5,8,10,12,15,20,25]),n=r.pick([20,25,30,40]),N=n*k,start=r.int(1,k),m=r.int(3,8);
  const ctx=r.pick(['A headteacher has an alphabetical list of the '+N+' students in a school','A factory produces '+N+' items a day, numbered in the order they are made','A club has a numbered list of its '+N+' members']);
  return {q:`${ctx}. A systematic sample of ${n} is to be taken. (a) Find the sampling interval. (b) The first item chosen is number ${start}. Find the number of the ${['','','','third','fourth','fifth','sixth','seventh','eighth'][m]} item chosen.`,
   parts:[{label:'(a)',a:{type:'num',value:k}},{label:'(b)',a:{type:'num',value:start+(m-1)*k}}],
   hint:'The interval is the population size divided by the sample size. Each later item is one interval further on.',
   steps:[['Interval',T`$k = ${N} \div ${n} = ${k}$`],['Items chosen',`${start}, ${start+k}, ${start+2*k}, … so item ${m} is $${start} + ${m-1} \\times ${k} = ${start+(m-1)*k}$`]]};
 }},
 {id:'identify',name:'Identify the sampling method',marks:1,quick:true,gen(r){
  const [method,desc]=r.pick(METHOD_DESCRIPTIONS);
  return {q:desc+' Which sampling method is this?',a:mcFixed(METHODS,method),hint:'Is a sampling frame used? Is the choice random? Is the population split into groups?',
   steps:[['Method',`This is <b>${method.toLowerCase()}</b>.`]]};
 }},
 {id:'features',name:'Advantages and disadvantages',marks:1,quick:true,gen(r){
  const [method,feat]=r.pick(METHOD_FEATURES);
  return {q:'Which sampling method has these features? '+feat,a:mcFixed(METHODS,method),hint:'Think about whether each method needs a sampling frame and whether it is random.',steps:[['Method',`These are features of <b>${method.toLowerCase()}</b>.`]]};
 }},
 {id:'data-type',name:'Types of data',marks:1,quick:true,gen(r){
  const [v,type]=r.pick(VARIABLES);
  return {q:`What type of data is ${v}?`,a:mcFixed(DATA_TYPES,type),hint:'Is it a number? If so, can it take any value in a range, or only particular values?',steps:[['Type',`${v[0].toUpperCase()+v.slice(1)} is <b>${type.toLowerCase()}</b>.`]]};
 }},
 {id:'census',name:'Census, sample and sampling frames',marks:1,quick:true,gen(r){
  const Q=r.pick(CENSUS_QS);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'A census measures every member of the population; a sample measures some of them.',steps:[['Answer',Q.a]]};
 }},
 {id:'lds',name:'The large data set',marks:1,quick:true,gen(r){
  const Q=r.pick(LDS_QS);
  const a=Q.a==='@overseas'?r.pick(['Beijing','Jacksonville','Perth']):Q.a==='@uk'?r.pick(['Camborne','Heathrow','Hurn','Leeming','Leuchars']):Q.a;
  return {q:Q.q,a:{type:'mc',options:[a,...Q.d],correct:0},hint:'Revise the stations, dates and units of the large data set.',steps:[['Answer',a]]};
 }},
 {id:'class-boundaries',name:'Class boundaries, widths and midpoints',marks:3,gen(r){
  const [what,unit]=r.pick([['heights','cm'],['masses','kg'],['lengths','mm']]),w=r.pick([5,10]),lo=r.int(4,30)*5,hi=lo+w-1;
  return {q:`The ${what} of some objects are measured to the nearest ${unit} and grouped. One class is ${lo}–${hi}. Find (a) the lower class boundary, (b) the class width and (c) the midpoint of this class.`,
   parts:[{label:'(a)',a:{type:'num',value:lo-0.5}},{label:'(b)',a:{type:'num',value:w}},{label:'(c)',a:{type:'num',value:lo+(w-1)/2}}],
   hint:'Values are rounded to the nearest unit, so the class really starts half a unit below the lowest value shown.',
   steps:[['Boundaries',`The class covers values from $${lo-0.5}$ up to $${hi+0.5}$.`],['Width',T`$${hi+0.5} - ${lo-0.5} = ${w}$`],['Midpoint',T`$\dfrac{${lo-0.5} + ${hi+0.5}}{2} = ${lo+(w-1)/2}$`]]};
 }}
]});
function niceY(top){const raw=top/6,p=10**Math.floor(Math.log10(raw)),m=raw/p;return (m<=1?1:m<=2?2:m<=5?5:10)*p;}

/* ======================= 2. Measures of location and spread ======================= */
const FREQ_CONTEXTS=[['the number of goals scored in some football matches','Goals'],['the number of children in some families','Children'],['the number of texts some students received in an hour','Texts'],['the number of days of rain in some weeks','Days of rain']];
function groupedTable(r,boundaries,freqs,v,unit){
 return tableV([`${v} (${unit})`,'Frequency'],boundaries.slice(0,-1).map((b,i)=>[T`$${b} \le ${v} < ${boundaries[i+1]}$`,freqs[i]]));
}
function interpolate(boundaries,freqs,pos){
 let cf=0;
 for(let i=0;i<freqs.length;i++){if(cf+freqs[i]>=pos)return {value:boundaries[i]+(pos-cf)/freqs[i]*(boundaries[i+1]-boundaries[i]),i,cf};cf+=freqs[i];}
 return {value:boundaries[boundaries.length-1],i:freqs.length-1,cf};
}
const WHICH_AVG=[
 {q:'The salaries of 10 employees at a small firm include the director’s salary, which is far larger than the rest. Which average best represents a typical salary?',a:'The median, because it is not affected by the extreme value.',d:['The mean, because it uses every value.','The mode, because salaries are qualitative.','The range, because it shows the spread.']},
 {q:'A survey records the favourite colour of 50 students. Which average should be used?',a:'The mode, because the data is qualitative.',d:['The mean, because it uses every value.','The median, because it is not affected by outliers.','The interquartile range.']},
 {q:'The masses of 20 apples are roughly symmetrical with no outliers. Which average uses all of the data and is suitable here?',a:'The mean',d:['The mode','The median','The range']},
 {q:'Which measure of spread is not affected by extreme values?',a:'The interquartile range',d:['The range','The standard deviation','The variance']}
];
mathsChapter({id:'s1-location',unit:'stats',year:1,num:2,title:'Measures of location and spread',blurb:'Mean, median, quartiles, interpolation, variance, standard deviation and coding',spec:'2.3',
learn:[
 {t:'note',h:'Averages',b:T`<p>The <b>mean</b> uses every value; the <b>median</b> is the middle value and is not affected by extreme values; the <b>mode</b> is the most common value and is the only average for qualitative data.</p><p>For a frequency table, multiply each value by its frequency, add these up, and divide by the total frequency.</p>`},
 {t:'formula',name:'Mean of data',tex:T`\bar{x} = \frac{\sum x}{n} \quad \text{or} \quad \bar{x} = \frac{\sum fx}{\sum f}`,mem:true},
 {t:'note',h:'Median and quartiles of a list',b:T`<p>For $n$ values in order: to find $Q_1$, work out $\frac{n}{4}$. If it is <b>not</b> a whole number, round up and take that value. If it <b>is</b> a whole number, take the mean of that value and the next one. Use $\frac{n}{2}$ for the median and $\frac{3n}{4}$ for $Q_3$ in the same way.</p><p>Example: 10 values, $\frac{10}{4} = 2.5 \Rightarrow Q_1$ is the 3rd value; $\frac{10}{2} = 5 \Rightarrow$ the median is the mean of the 5th and 6th values.</p>`},
 {t:'note',h:'Grouped data: interpolation',b:T`<p>For grouped data, the median is the $\frac{n}{2}$th value. Find the class it lies in, then assume the values are spread evenly through the class:</p><p style="text-align:center">median $\approx$ lower class boundary $+$ $\dfrac{\text{(position} - \text{cumulative frequency before the class)}}{\text{frequency of the class}} \times$ class width</p><p>The same method gives quartiles ($\frac{n}{4}$, $\frac{3n}{4}$) and percentiles (e.g. $\frac{90n}{100}$ for the 90th).</p>`},
 {t:'formula',name:'Interquartile range',book:'iqr'},
 {t:'formula',name:'Sum of squared deviations',book:'sxx'},
 {t:'formula',name:'Standard deviation',book:'sd'},
 {t:'formula',name:'Standard deviation and variance',book:'sdVar'},
 {t:'explore',title:'How one value moves the mean and median',params:[{id:'v',label:'the movable value',min:0,max:100,step:1,value:30}],view:[0,100,0,2],
  plot:p=>{const data=[12,15,17,18,20,21,23,25,26,p.v].sort((a,b)=>a-b),m=mean(data),qs=quartiles(data);
   return {view:[0,100,0,2],stepX:10,stepY:5,xLabel:'value',yLabel:' ',pts:data.map(x=>[x,0.6]),segs:[[m,0.2,m,1.6,'red'],[qs.q2,0.2,qs.q2,1.6,'blue']],text:[[m,1.75,'mean'],[qs.q2,1.92,'median']]};},
  readout:p=>{const data=[12,15,17,18,20,21,23,25,26,p.v].sort((a,b)=>a-b),m=mean(data),qs=quartiles(data),sd=Math.sqrt(mean(data.map(x=>x*x))-m*m);
   return T`mean $= ${num(m,2)}$ · median $= ${num(qs.q2,2)}$<br>IQR $= ${num(qs.q3-qs.q1,2)}$ · s.d. $= ${num(sd,2)}$`;},
  note:'Drag the value out to 100: the mean and standard deviation shoot up, but the median and IQR barely move.'},
 {t:'note',h:'Coding',b:T`<p>If the data is coded using $y = \dfrac{x - a}{b}$, then</p><ul><li>the mean is coded the same way: $\bar{y} = \dfrac{\bar{x} - a}{b}$</li><li>the standard deviation is only affected by the scaling: $\sigma_y = \dfrac{\sigma_x}{b}$ (adding or subtracting doesn’t change the spread).</li></ul><p>Work out the statistics for $y$ first, then undo the coding.</p>`},
 {t:'trap',b:'The booklet’s standard deviation formula divides by n (not n − 1). Use that version in this course. And remember variance = (standard deviation)².'},
 {t:'tip',b:'Your calculator’s statistics mode gives the mean and standard deviation of a list or frequency table directly. Use it to check your working.'}
],
types:[
 {id:'mean-freq',name:'Mean from a frequency table',marks:2,gen(r){
  const [ctx,head]=r.pick(FREQ_CONTEXTS),xs=[0,1,2,3,4,5],fs=xs.map(()=>r.int(1,15)),n=sum(fs),sfx=sum(xs.map((x,i)=>x*fs[i]));
  return {q:`The table shows ${ctx}. Find the mean, giving your answer to 3 significant figures.`+tableH([[head,...xs],['Frequency',...fs]]),
   a:{type:'num',value:sfx/n,show:sf(sfx/n,3)},hint:'Multiply each value by its frequency and add, then divide by the total frequency.',
   steps:[['Total of values',T`$\sum fx = ${xs.map((x,i)=>x+' \\times '+fs[i]).join(' + ')} = ${sfx}$`],['Total frequency',T`$\sum f = ${n}$`],['Mean',T`$\bar{x} = \dfrac{${sfx}}{${n}} = ${sf(sfx/n,3)}$`]]};
 }},
 {id:'quartiles-list',name:'Median and quartiles of a list',marks:3,booklet:['iqr'],gen(r){
  const n=r.int(9,15),data=Array.from({length:n},()=>r.int(10,60)),sorted=[...data].sort((a,b)=>a-b),qs=quartiles(sorted);
  const why=k=>{const pos=n*k;return Number.isInteger(pos)?`$${pos}$ is whole, so take the mean of the ${pos}${ord(pos)} and ${pos+1}${ord(pos+1)} values`:`$${num(pos,2)}$ rounds up to ${Math.ceil(pos)}, so take the ${Math.ceil(pos)}${ord(Math.ceil(pos))} value`;};
  return {q:`The times, in minutes, that ${n} people took to complete a puzzle are: ${data.join(', ')}. Find (a) the lower quartile, (b) the median, (c) the upper quartile and (d) the interquartile range.`,
   parts:[{label:'(a) $Q_1 =$',a:{type:'num',value:qs.q1}},{label:'(b) $Q_2 =$',a:{type:'num',value:qs.q2}},{label:'(c) $Q_3 =$',a:{type:'num',value:qs.q3}},{label:'(d) IQR $=$',a:{type:'num',value:qs.q3-qs.q1}}],
   hint:'Put the values in order first. Then use n ÷ 4, n ÷ 2 and 3n ÷ 4 to find the positions.',
   steps:[['Order',sorted.join(', ')],['Lower quartile',T`$\frac{${n}}{4} = ${num(n/4,2)}$: `+why(.25)+T`: $Q_1 = ${num(qs.q1,2)}$`],['Median',T`$\frac{${n}}{2} = ${num(n/2,2)}$: `+why(.5)+T`: $Q_2 = ${num(qs.q2,2)}$`],['Upper quartile',T`$\frac{3 \times ${n}}{4} = ${num(3*n/4,2)}$: `+why(.75)+T`: $Q_3 = ${num(qs.q3,2)}$`],['IQR',T`$${num(qs.q3,2)} - ${num(qs.q1,2)} = ${num(qs.q3-qs.q1,2)}$`]]};
 }},
 {id:'interpolation',name:'Median, quartiles and percentiles by interpolation',marks:3,gen(r){
  const b=[0,10,20,30,40,60,80],fs=b.slice(0,-1).map((_,i)=>r.int(i===0||i===5?2:5,i===0||i===5?10:25)),n=sum(fs);
  const which=r.pick([['median',0.5],['lower quartile',0.25],['upper quartile',0.75],['90th percentile',0.9],['10th percentile',0.1]]);
  const pos=n*which[1],res=interpolate(b,fs,pos),alt=interpolate(b,fs,which[1]===0.5?(n+1)/2:pos).value;
  const L=b[res.i],w=b[res.i+1]-b[res.i];
  return {q:`The table shows the times, $t$ minutes, that ${n} customers waited at a call centre. Use interpolation to estimate the ${which[0]}.`+groupedTable(r,b,fs,'t','minutes'),
   a:{type:'num',value:res.value,alt:[alt],show:sf(res.value,3)},hint:`Find the position (${which[1]===0.5?'n ÷ 2':which[1]===0.25?'n ÷ 4':which[1]===0.75?'3n ÷ 4':'a percentage of n'}), find which class it is in using cumulative frequencies, then assume the values are evenly spread through that class.`,
   steps:[['Position',T`$${which[1]} \times ${n} = ${num(pos,2)}$`],['Class',T`Cumulative frequencies: ${fs.map((f,i)=>sum(fs.slice(0,i+1))).join(', ')}. The ${num(pos,2)}${Number.isInteger(pos)?ord(pos):'th'} value is in $${L} \le t < ${b[res.i+1]}$ (${res.cf} values come before it).`],['Interpolate',T`$${L} + \dfrac{${num(pos,2)} - ${res.cf}}{${fs[res.i]}} \times ${w} = ${sf(res.value,3)}$ minutes`]]};
 }},
 {id:'summary-stats',name:'Mean and standard deviation from summary statistics',marks:3,booklet:['sxx','sd'],gen(r){
  const n=r.int(10,40),m=r.int(20,80)+r.pick([0,0.5,0.25]),s=r.int(3,15);
  const sx=Math.round(n*m),sxx=Math.round(n*(s*s+m*m)),xbar=sx/n,Sxx=sxx-sx*sx/n,sd=Math.sqrt(Sxx/n);
  const what=r.pick([['the masses, $x$ grams, of','apples'],['the lengths, $x$ cm, of','leaves'],['the times, $x$ seconds, taken by','runners']]);
  return {q:T`A sample of ${what[0]} ${n} ${what[1]} gives $\sum x = ${sx}$ and $\sum x^2 = ${sxx}$. Find (a) the mean and (b) the standard deviation of $x$, giving your answers to 3 significant figures.`,
   parts:[{label:'(a)',a:{type:'num',value:xbar,show:sf(xbar,3)}},{label:'(b)',a:{type:'num',value:sd,show:sf(sd,3)}}],
   hint:'Divide the total by n for the mean. Then use the booklet: work out Sxx and divide by n before square rooting.',
   steps:[['Mean',T`$\bar{x} = \dfrac{${sx}}{${n}} = ${sf(xbar,4)}$`],['Sxx',T`$\mathrm{S}_{xx} = ${sxx} - \dfrac{${sx}^2}{${n}} = ${sf(Sxx,5)}$`],['Standard deviation',T`$\sqrt{\dfrac{${sf(Sxx,5)}}{${n}}} = ${sf(sd,3)}$`]]};
 }},
 {id:'grouped-sd',name:'Estimating the mean and standard deviation of grouped data',marks:4,booklet:['sd'],gen(r){
  const b=[0,10,20,30,40,50],fs=b.slice(0,-1).map(()=>r.int(3,20)),mids=b.slice(0,-1).map((x,i)=>(x+b[i+1])/2),n=sum(fs);
  const sfx=sum(mids.map((m,i)=>m*fs[i])),sfx2=sum(mids.map((m,i)=>m*m*fs[i])),xbar=sfx/n,sd=Math.sqrt(sfx2/n-xbar*xbar);
  return {q:T`The table shows the distances, $d$ km, that ${n} employees travel to work. (a) Estimate the mean distance. (b) Given that $\sum fd^2 = ${sfx2}$, where $d$ is the midpoint of each class, estimate the standard deviation. Give your answers to 3 significant figures.`+groupedTable(r,b,fs,'d','km'),
   parts:[{label:'(a)',a:{type:'num',value:xbar,show:sf(xbar,3)}},{label:'(b)',a:{type:'num',value:sd,show:sf(sd,3)}}],
   hint:'Use the midpoint of each class as its value. For the standard deviation, use the second form in the booklet with frequencies.',
   steps:[['Midpoints',mids.join(', ')],['Mean',T`$\sum fd = ${sfx}$, so $\bar{d} = \dfrac{${sfx}}{${n}} = ${sf(xbar,4)}$`],['Standard deviation',T`$\sqrt{\dfrac{${sfx2}}{${n}} - ${sf(xbar,4)}^2} = ${sf(sd,3)}$`]]};
 }},
 {id:'coding',name:'Coding',marks:4,booklet:['sd'],gen(r){
  const a=r.pick([20,50,100,150,1000]),bb=r.pick([1,2,5,10]),n=r.int(10,30),ym=r.int(-8,8)+r.pick([0,0.5]),ys=r.int(2,6);
  const sy=Math.round(n*ym),syy=Math.round(n*(ys*ys+ym*ym)),ybar=sy/n,sdy=Math.sqrt(syy/n-ybar*ybar),xbar=bb*ybar+a,sdx=bb*sdy;
  const yb=num(ybar,4),code=bb===1?T`y = x - ${a}`:T`y = \dfrac{x - ${a}}{${bb}}`;
  return {q:T`The masses, $x$ grams, of ${n} parcels are coded using $${code}$. The coded data gives $\sum y = ${sy}$ and $\sum y^2 = ${syy}$. Find (a) the mean and (b) the standard deviation of $x$, to 3 significant figures.`,
   parts:[{label:'(a)',a:{type:'num',value:xbar,show:sf(xbar,3)}},{label:'(b)',a:{type:'num',value:sdx,show:sf(sdx,3)}}],
   hint:'Find the mean and standard deviation of y first. Then undo the coding: subtracting a constant doesn’t change the spread, but dividing does.',
   steps:[['Coded mean',T`$\bar{y} = \dfrac{${sy}}{${n}} = ${yb}$`],['Coded s.d.',T`$\sigma_y = \sqrt{\dfrac{${syy}}{${n}} - ${ybar<0?'('+yb+')':yb}^2} = ${num(sdy,4)}$`],['Undo the coding',T`$\bar{x} = ${bb===1?'':bb+' \\times '}${ybar<0?'('+yb+')':yb} + ${a} = ${num(xbar,4)}$`+(bb===1?T`; the standard deviation is unchanged by subtracting: $\sigma_x = ${sf(sdx,3)}$`:T`, $\sigma_x = ${bb} \times ${num(sdy,4)} = ${sf(sdx,3)}$`)]]};
 }},
 {id:'combine',name:'Combining and updating means',marks:2,gen(r){
  const kind=r.int(0,2);
  if(kind===0){const n=r.int(8,25),m=r.int(20,60),v=r.int(5,95),nm=(n*m+v)/(n+1);
   return {q:`The mean of ${n} test scores is ${m}. Another student scores ${v}. Find the mean of all ${n+1} scores, to 3 significant figures.`,a:{type:'num',value:nm,show:sf(nm,3)},
    hint:'Work out the total of the original scores first.',steps:[['Original total',T`$${n} \times ${m} = ${n*m}$`],['New mean',T`$\dfrac{${n*m} + ${v}}{${n+1}} = ${sf(nm,3)}$`]]};}
  if(kind===1){const n1=r.int(10,30),n2=r.int(10,30),m1=r.int(40,80),m2=r.int(40,80),cm=(n1*m1+n2*m2)/(n1+n2);
   return {q:`Class A has ${n1} students with a mean mark of ${m1}. Class B has ${n2} students with a mean mark of ${m2}. Find the mean mark of all ${n1+n2} students, to 3 significant figures.`,a:{type:'num',value:cm,show:sf(cm,3)},
    hint:'Find the total marks for each class, add them, then divide by the total number of students.',steps:[['Totals',T`$${n1} \times ${m1} = ${n1*m1}$ and $${n2} \times ${m2} = ${n2*m2}$`],['Combined mean',T`$\dfrac{${n1*m1} + ${n2*m2}}{${n1+n2}} = ${sf(cm,3)}$`]]};}
  const n=r.int(10,20),m=r.int(30,50),v=r.int(60,95),nm=(n*m-v)/(n-1);
  return {q:`The mean mass of ${n} pumpkins is ${m} kg. The heaviest pumpkin, of mass ${v} kg, is removed. Find the mean mass of the remaining pumpkins, to 3 significant figures.`,a:{type:'num',value:nm,show:sf(nm,3)},
   hint:'Find the total mass, subtract the removed pumpkin, then divide by the new number.',steps:[['Total',T`$${n} \times ${m} = ${n*m}$`],['New mean',T`$\dfrac{${n*m} - ${v}}{${n-1}} = ${sf(nm,3)}$`]]};
 }},
 {id:'outliers',name:'Outliers using the IQR rule',marks:3,booklet:['iqr'],gen(r){
  const q1=r.int(20,40),q3=q1+r.int(5,20),iqr=q3-q1,lo=q1-1.5*iqr,hi=q3+1.5*iqr,test=r.chance(.5)?Math.round(hi+r.int(-6,6)):Math.round(lo+r.int(-6,6));
  const isOut=test>hi||test<lo;
  if(Math.abs(test-hi)<0.5||Math.abs(test-lo)<0.5)return this.gen(r);
  return {q:`For a set of data, $Q_1 = ${q1}$ and $Q_3 = ${q3}$. An outlier is defined as a value more than $1.5 \\times$ IQR above $Q_3$ or below $Q_1$. Find (a) the lower and (b) the upper limits for outliers. (c) Is ${test} an outlier?`,
   parts:[{label:'(a)',a:{type:'num',value:lo}},{label:'(b)',a:{type:'num',value:hi}},{label:'(c)',a:mcFixed(['Yes','No'],isOut?'Yes':'No')}],
   hint:'Find the IQR from the booklet, multiply by 1.5, then subtract from Q₁ and add to Q₃.',
   steps:[['IQR',T`$${q3} - ${q1} = ${iqr}$, so $1.5 \times ${iqr} = ${num(1.5*iqr,1)}$`],['Limits',T`$${q1} - ${num(1.5*iqr,1)} = ${num(lo,1)}$ and $${q3} + ${num(1.5*iqr,1)} = ${num(hi,1)}$`],['Decision',`${test} is ${isOut?'outside':'inside'} the limits, so it is ${isOut?'':'not '}an outlier.`]]};
 }},
 {id:'which-average',name:'Choosing a suitable measure',marks:1,quick:true,gen(r){
  const Q=r.pick(WHICH_AVG);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Think about extreme values and whether the data is numerical.',steps:[['Answer',Q.a]]};
 }}
]});
function ord(n){const t=n%100;if(t>=11&&t<=13)return 'th';return ['th','st','nd','rd'][n%10]||'th';}

/* ======================= 3. Representations of data ======================= */
function histogram(boundaries,heights,xLabel){
 const top=Math.max(...heights)+1;
 return MX.plotSVG({w:360,h:240,view:[boundaries[0],boundaries[boundaries.length-1],-top*0.12,top],stepX:5,stepY:1,ticks:false,xLabel:'',yLabel:'Frequency density',
  rects:heights.map((h,i)=>[boundaries[i],boundaries[i+1],0,h]),text:boundaries.map(b=>[b,-top*0.08,String(b)]).concat([[boundaries[boundaries.length-1],-top*0.0+top*0.04,xLabel,'end']]),label:'Histogram'});
}
function boxPlotSVG(five,view,label,outliers=[]){
 const [mn,q1,q2,q3,mx]=five;
 return MX.plotSVG({w:360,h:150,view:[view[0],view[1],-1,3.4],stepX:view[2],stepY:10,xLabel:label,yLabel:' ',segs:[[mn,1.5,q1,1.5],[q3,1.5,mx,1.5],[mn,1,mn,2],[mx,1,mx,2],[q1,0.7,q3,0.7],[q1,2.3,q3,2.3],[q1,0.7,q1,2.3],[q3,0.7,q3,2.3],[q2,0.7,q2,2.3],...outliers.flatMap(o=>[[o-0.6,1.2,o+0.6,1.8],[o-0.6,1.8,o+0.6,1.2]])],label:'Box plot'});
}
mathsChapter({id:'s1-representations',unit:'stats',year:1,num:3,title:'Representations of data',blurb:'Outliers, box plots, cumulative frequency, histograms and comparing data',spec:'2.1, 2.4',
learn:[
 {t:'note',h:'Outliers and box plots',b:T`<p>An <b>outlier</b> is an extreme value. A common rule (the question will tell you which to use) is that an outlier is more than $1.5 \times$ IQR above $Q_3$ or below $Q_1$.</p><p>A <b>box plot</b> shows the minimum, $Q_1$, median, $Q_3$ and maximum. Outliers are shown as crosses, and the whiskers then end at the most extreme values that are <b>not</b> outliers.</p>`},
 {t:'explore',title:'Box plot from five numbers',params:[{id:'mn',label:'minimum',min:0,max:40,step:1,value:8},{id:'q1',label:'Q₁',min:10,max:50,step:1,value:22},{id:'q2',label:'median',min:20,max:60,step:1,value:30},{id:'q3',label:'Q₃',min:30,max:70,step:1,value:38},{id:'mx',label:'maximum',min:40,max:100,step:1,value:70}],view:[0,100,-1,3.4],
  plot:p=>{const v=[p.mn,p.q1,p.q2,p.q3,p.mx].sort((a,b)=>a-b),[mn,q1,q2,q3,mx]=v;return {view:[0,100,-1,3.4],stepX:10,stepY:10,xLabel:'value',yLabel:' ',segs:[[mn,1.5,q1,1.5],[q3,1.5,mx,1.5],[mn,1,mn,2],[mx,1,mx,2],[q1,0.7,q3,0.7],[q1,2.3,q3,2.3],[q1,0.7,q1,2.3],[q3,0.7,q3,2.3],[q2,0.7,q2,2.3],[q1-1.5*(q3-q1),0.3,q1-1.5*(q3-q1),2.7,'dash'],[q3+1.5*(q3-q1),0.3,q3+1.5*(q3-q1),2.7,'dash']]};},
  readout:p=>{const [mn,q1,q2,q3,mx]=[p.mn,p.q1,p.q2,p.q3,p.mx].sort((a,b)=>a-b),iqr=q3-q1,hi=q3+1.5*iqr,lo=q1-1.5*iqr;return T`IQR $= ${iqr}$ · range $= ${mx-mn}$<br>outlier limits: $${num(lo,1)}$ and $${num(hi,1)}$ (dashed)`+(mx>hi||mn<lo?'<br><b>The '+(mx>hi?'maximum':'minimum')+' would be an outlier.</b>':'');},
  note:'The dashed lines show the 1.5 × IQR limits. Push the maximum past one to make it an outlier.'},
 {t:'note',h:'Cumulative frequency',b:T`<p>Plot cumulative frequency against the <b>upper class boundary</b> and join the points. Read the median at $\frac{n}{2}$ and the quartiles at $\frac{n}{4}$ and $\frac{3n}{4}$.</p>`},
 {t:'note',h:'Histograms',b:T`<p>In a histogram the <b>area</b> of each bar is proportional to the frequency, so bars can have different widths. The height is the <b>frequency density</b>:</p><p style="text-align:center">frequency density $= \dfrac{\text{frequency}}{\text{class width}}$</p><p>If the axes aren’t labelled, use one bar whose frequency you know to find how much frequency each unit of area represents.</p>`},
 {t:'note',h:'Comparing distributions',b:T`<p>Compare a <b>measure of location</b> (median or mean) <b>and</b> a <b>measure of spread</b> (IQR, range or standard deviation), and say what each means in context: “the median time for group A is higher, so on average group A took longer; group A’s IQR is smaller, so its times were more consistent.”</p><p>Use the median and IQR when there are outliers; use the mean and standard deviation when the data is roughly symmetrical.</p>`},
 {t:'trap',b:'A histogram’s height is frequency density, not frequency. Two bars of the same height can represent very different frequencies if their widths differ.'}
],
types:[
 {id:'freq-density',name:'Frequency density',marks:1,quick:true,gen(r){
  const b=[0,5,10,20,30,50],fs=b.slice(0,-1).map(()=>r.int(4,40)),k=r.int(0,4),w=b[k+1]-b[k];
  return {q:T`The table shows the heights, $h$ cm, of some seedlings. A histogram is to be drawn. Find the frequency density of the class $${b[k]} \le h < ${b[k+1]}$.`+groupedTable(r,b,fs,'h','cm'),
   a:{type:'num',value:fs[k]/w,show:num(fs[k]/w,3)},hint:'Divide the frequency by the class width.',steps:[['Class width',T`$${b[k+1]} - ${b[k]} = ${w}$`],['Frequency density',T`$${fs[k]} \div ${w} = ${num(fs[k]/w,3)}$`]]};
 }},
 {id:'histogram-read',name:'Reading a histogram',marks:3,gen(r){
  const b=[10,15,20,30,40,60],hs=b.slice(0,-1).map(()=>r.int(1,9)),k=r.pick([0.2,0.4,0.6,0.8,1,2]);
  const freqs=hs.map((h,i)=>Math.round(k*h*(b[i+1]-b[i])));
  const [i1,i2]=r.distinct(2,0,4),area=i=>hs[i]*(b[i+1]-b[i]);
  return {q:T`The histogram shows the times, in seconds, that some people took to solve a puzzle. ${freqs[i1]} people took between ${b[i1]} and ${b[i1+1]} seconds. Find the number of people who took between ${b[i2]} and ${b[i2+1]} seconds.`,fig:histogram(b,hs,'time (s)'),
   a:{type:'num',value:freqs[i2]},hint:'Area represents frequency. Count the area of the bar you know about to see how many people one unit of area represents.',
   steps:[['Known bar',T`Width $${b[i1+1]-b[i1]}$, height $${hs[i1]}$ squares: area $= ${area(i1)}$, which represents ${freqs[i1]} people.`],['Scale',T`Each unit of area represents $${freqs[i1]} \div ${area(i1)} = ${num(k,2)}$ people.`],['Required bar',T`Area $= ${b[i2+1]-b[i2]} \times ${hs[i2]} = ${area(i2)}$, so $${area(i2)} \times ${num(k,2)} = ${freqs[i2]}$ people.`]]};
 }},
 {id:'histogram-estimate',name:'Estimating from grouped data',marks:3,gen(r){
  const b=[0,10,20,30,40,60],fs=b.slice(0,-1).map(()=>r.int(5,30)),lo=r.int(1,9)+10*r.int(0,1),hi=r.int(1,9)+10*r.int(3,4);
  let est=0;const work=[];
  b.slice(0,-1).forEach((L,i)=>{const U=b[i+1],a=Math.max(L,lo),c=Math.min(U,hi);if(c>a){const part=fs[i]*(c-a)/(U-L);est+=part;work.push(c-a===U-L?String(fs[i]):T`\frac{${c-a}}{${U-L}} \times ${fs[i]}`);}});
  return {q:T`The table shows the distances, $d$ km, that some cyclists rode. Estimate the number of cyclists who rode between ${lo} km and ${hi} km.`+groupedTable(r,b,fs,'d','km'),
   a:{type:'num',value:est,show:sf(est,3)},hint:'Assume the values are spread evenly through each class: take the right fraction of each partly-covered class.',
   steps:[['Split the range',`From ${lo} to ${hi} km covers parts of some classes and all of others.`],['Add up',T`$${work.join(' + ')} = ${sf(est,3)}$`]]};
 }},
 {id:'box-plot',name:'Reading a box plot',marks:3,booklet:['iqr'],gen(r){
  const base=10*r.int(0,4),vals=r.distinct(5,0,12).sort((a,b)=>a-b).map(v=>base+5*v),[mn,q1,q2,q3,mx]=vals;
  return {q:'The box plot shows the scores of some students in a quiz. Find (a) the median, (b) the interquartile range and (c) the range.',fig:boxPlotSVG(vals,[base,base+60,5],'score'),
   parts:[{label:'(a)',a:{type:'num',value:q2}},{label:'(b)',a:{type:'num',value:q3-q1}},{label:'(c)',a:{type:'num',value:mx-mn}}],
   hint:'The line inside the box is the median; the ends of the box are the quartiles; the whiskers reach the minimum and maximum.',
   steps:[['Read the values',`Minimum ${mn}, $Q_1 = ${q1}$, median ${q2}, $Q_3 = ${q3}$, maximum ${mx}`],['IQR',T`$${q3} - ${q1} = ${q3-q1}$`],['Range',T`$${mx} - ${mn} = ${mx-mn}$`]]};
 }},
 {id:'outliers-plot',name:'Outliers on a box plot',marks:3,booklet:['iqr'],gen(r){
  const q1=r.int(20,30),q3=q1+2*r.int(3,8),iqr=q3-q1,hi=q3+1.5*iqr,count=r.int(1,2);
  const big=Array.from({length:3},(_,i)=>i<count?Math.ceil(hi)+r.int(1,8)+i*3:Math.floor(hi)-r.int(1,4)-i).sort((a,b)=>b-a);
  if(new Set(big).size<3)return this.gen(r);
  const whisker=big.find(v=>v<=hi);
  return {q:`For some data, $Q_1 = ${q1}$ and $Q_3 = ${q3}$. The three largest values are ${big.join(', ')}. An outlier is a value greater than $Q_3 + 1.5 \\times$ IQR. Find (a) the upper limit for outliers and (b) the number of outliers among these values. (c) On a box plot, where should the upper whisker end?`,
   parts:[{label:'(a)',a:{type:'num',value:hi}},{label:'(b)',a:{type:'num',value:count}},{label:'(c)',a:{type:'num',value:whisker}}],
   hint:'Work out the limit, then check each value against it. The whisker goes to the largest value that is not an outlier.',
   steps:[['Limit',T`IQR $= ${iqr}$, so the limit is $${q3} + 1.5 \times ${iqr} = ${num(hi,1)}$`],['Outliers',`${big.filter(v=>v>hi).join(' and ')} ${count===1?'is':'are'} above ${num(hi,1)}, so there ${count===1?'is 1 outlier':'are 2 outliers'}.`],['Whisker',`The largest value that is not an outlier is ${whisker}.`]]};
 }},
 {id:'compare',name:'Comparing distributions',marks:2,quick:true,gen(r){
  const [g1,g2,what,unit]=r.pick([['Team A','Team B','the times taken to complete a task','minutes'],['Year 12','Year 13','the marks in a test','marks'],['Leuchars','Camborne','the daily mean temperatures in the large data set','°C']]);
  const m1=r.int(20,40),m2=m1+r.nz(-8,8),i1=r.int(4,15),i2=i1+r.nz(-5,5);
  if(i2<=0)return this.gen(r);
  const higher=m1>m2?g1:g2,lower=higher===g1?g2:g1,cons=i1<i2?g1:g2,lessCons=cons===g1?g2:g1;
  const loc=(h,l)=>`${h} has a higher median, so on average ${h}’s values are higher`,spr=(c,l)=>`${c} has a smaller IQR, so ${c}’s values are more consistent`;
  return {q:`For ${what}: ${g1} has median ${m1} and IQR ${i1}; ${g2} has median ${m2} and IQR ${i2}. Which statement is correct?`,
   a:{type:'mc',options:[loc(higher,lower)+'; '+spr(cons)+'.',loc(lower,higher)+'; '+spr(cons)+'.',loc(higher,lower)+'; '+spr(lessCons)+'.',loc(lower,higher)+'; '+spr(lessCons)+'.'],correct:0},
   hint:'Compare the medians for location and the IQRs for spread. A smaller spread means more consistent.',
   steps:[['Location',`${higher}’s median is higher.`],['Spread',`${cons}’s IQR is smaller, so it is more consistent.`]]};
 }},
 {id:'cumulative',name:'Estimating from a cumulative frequency graph',marks:2,gen(r){
  const b=[0,10,20,30,40,50,60],fs=b.slice(1).map((_,i)=>r.int(i===0||i===5?2:6,i===0||i===5?8:24)),cfs=[0];fs.forEach(f=>cfs.push(cfs[cfs.length-1]+f));
  const n=cfs[cfs.length-1],kind=r.pick(['median','lower quartile','upper quartile']),pos=n*(kind==='median'?0.5:kind==='lower quartile'?0.25:0.75);
  const res=interpolate(b,fs,pos),f=x=>{for(let i=0;i<b.length-1;i++)if(x<=b[i+1])return cfs[i]+(x-b[i])/(b[i+1]-b[i])*fs[i];return n;};
  const top=Math.ceil(n/10)*10+10;
  const fig=MX.plotSVG({w:360,h:260,view:[0,60,0,top],stepX:10,stepY:top>100?20:10,xLabel:'time (min)',yLabel:'cumulative frequency',fns:[{f,from:0,to:60}],pts:b.map((x,i)=>[x,cfs[i]]),label:'Cumulative frequency graph'});
  return {q:`The cumulative frequency graph shows the times, in minutes, that ${n} people spent in a museum. Use the graph to estimate the ${kind}.`,fig,
   a:{type:'num',value:res.value,tol:2,show:sf(res.value,3)},hint:'Find the position on the cumulative frequency axis first (a quarter, half or three-quarters of the total), go across to the graph, then down.',
   steps:[['Position',T`$${kind==='median'?'\\frac{1}{2}':kind==='lower quartile'?'\\frac{1}{4}':'\\frac{3}{4}'} \times ${n} = ${num(pos,2)}$`],['Read across and down',`At a cumulative frequency of ${num(pos,2)}, the graph gives a time of about ${sf(res.value,3)} minutes.`]]};
 }}
]});

/* ======================= 4. Correlation ======================= */
const CORR_LABELS=['Strong positive correlation','Weak positive correlation','No correlation','Weak negative correlation','Strong negative correlation'];
const SCATTER_CTX=[['hours of revision','test score'],['temperature (°C)','ice creams sold'],['age of car (years)','value (£1000s)'],['daily mean temperature (°C)','daily mean humidity (%)'],['height (cm)','arm span (cm)']];
const EXPLAN=[
 ['the amount of fertiliser given to a plant','the height of the plant'],['the number of hours spent revising','the score in a test'],['the daily mean temperature','the number of ice creams sold'],['the age of a car','its value'],['the speed of a car','its stopping distance'],['the daily total sunshine','the daily mean temperature']
];
const CAUSATION=[
 {q:'Towns with more doctors have more deaths each year. Which statement is correct?',a:'The correlation is probably caused by a third factor: larger towns have more doctors and more deaths.',d:['Doctors cause deaths.','More deaths cause more doctors to move to a town.','The correlation must be a mistake in the data.']},
 {q:'Ice cream sales and the number of drownings are positively correlated. Which statement is correct?',a:'Both are likely to increase in hot weather; one does not cause the other.',d:['Eating ice cream causes drowning.','Drowning causes people to buy ice cream.','There can be no connection between them.']},
 {q:'Which statement about correlation is always true?',a:'Correlation does not necessarily mean that one variable causes the other.',d:['Strong correlation proves that one variable causes the other.','If there is no correlation, the variables are not related in any way.','Negative correlation means the data is unreliable.']},
 {q:'A scatter diagram shows two separate clusters of points, one for men and one for women. What should you do before describing the correlation?',a:'Consider each group separately, because the overall pattern may hide different relationships within the groups.',d:['Remove the smaller group as outliers.','Join the two clusters with a single regression line.','Assume there is no correlation.']}
];
mathsChapter({id:'s1-correlation',unit:'stats',year:1,num:4,title:'Correlation',blurb:'Scatter diagrams, correlation, regression lines, interpolation and extrapolation',spec:'2.2',
learn:[
 {t:'note',h:'Scatter diagrams and correlation',b:T`<p>Bivariate data is pairs of values $(x, y)$. The <b>explanatory</b> (independent) variable goes on the $x$-axis; the <b>response</b> (dependent) variable goes on the $y$-axis.</p><p><b>Correlation</b> describes how close the points are to a straight line: positive (both increase together), negative (one increases as the other decreases) or none. It can be strong or weak.</p><p>Correlation does <b>not</b> mean causation: a third factor may affect both variables.</p>`},
 {t:'explore',title:'Correlation strength',params:[{id:'rho',label:'target correlation',min:-1,max:1,step:0.05,value:0.7},{id:'seed',label:'new data',min:1,max:12,step:1,value:3}],view:[0,10,0,10],
  plot:p=>{const pts=correlatedPoints(MX.rng(p.seed*31+7),18,p.rho,0.5,9.5,0.5,9.5),fit=pmcc(pts.map(q=>q[0]),pts.map(q=>q[1]));return {view:[0,10,0,10],stepX:1,stepY:1,pts:pts.map(q=>[q[0],q[1]]),fns:[{f:x=>fit.a+fit.b*x,color:1}]};},
  readout:p=>{const pts=correlatedPoints(MX.rng(p.seed*31+7),18,p.rho,0.5,9.5,0.5,9.5),fit=pmcc(pts.map(q=>q[0]),pts.map(q=>q[1]));return T`$r = ${num(fit.r,3)}$<br>regression line: $y = ${num(fit.a,2)} ${fit.b<0?'-':'+'} ${num(Math.abs(fit.b),2)}x$`;},
  note:'Slide the target towards ±1 and the points squeeze onto the regression line.'},
 {t:'note',h:'Regression lines',b:T`<p>The <b>regression line of $y$ on $x$</b> has the form $y = a + bx$. You won’t be asked to calculate it at AS, but you must use and interpret it:</p><ul><li>$b$ is the change in $y$ for each increase of 1 in $x$ (in context, with units).</li><li>$a$ is the value of $y$ when $x = 0$, which may not make sense in context.</li></ul>`},
 {t:'note',h:'Interpolation and extrapolation',b:T`<p>Using the regression line for an $x$ value <b>inside</b> the range of the data is <b>interpolation</b> and is reliable. Using it <b>outside</b> the range is <b>extrapolation</b> and is unreliable, because the pattern may not continue.</p><p>You should only use the regression line of $y$ on $x$ to predict $y$ from $x$.</p>`},
 {t:'exam',b:'When interpreting b, always use the context: “for every extra hour of revision, the score increases by about 3.2 marks” — not just “y increases by 3.2”.'}
],
types:[
 {id:'describe',name:'Describing correlation',marks:1,quick:true,gen(r){
  const target=r.pick([0.95,0.55,0,-0.55,-0.95]);let pts,fit,label,tries=0;
  do{pts=correlatedPoints(r,14,target,1,19,2,18);fit=pmcc(pts.map(q=>q[0]),pts.map(q=>q[1]));const a=Math.abs(fit.r);
   label=a>0.85?(fit.r>0?CORR_LABELS[0]:CORR_LABELS[4]):(a>0.35&&a<0.65)?(fit.r>0?CORR_LABELS[1]:CORR_LABELS[3]):a<0.15?CORR_LABELS[2]:null;tries++;}while(!label&&tries<60);
  if(!label){const a=Math.abs(fit.r);label=a>=0.75?(fit.r>0?CORR_LABELS[0]:CORR_LABELS[4]):a>=0.3?(fit.r>0?CORR_LABELS[1]:CORR_LABELS[3]):CORR_LABELS[2];}
  const [xl,yl]=r.pick(SCATTER_CTX);
  return {q:`Describe the correlation shown in the scatter diagram of ${yl} against ${xl}.`,fig:MX.plotSVG({w:340,h:240,view:[0,20,0,20],stepX:5,stepY:5,ticks:false,xLabel:xl,yLabel:yl,pts,label:'Scatter diagram'}),
   a:mcFixed(CORR_LABELS,label),hint:'Do the points go up or down from left to right? How close are they to a straight line?',steps:[['Correlation',`The points show <b>${label.toLowerCase()}</b> (the PMCC is about ${num(fit.r,2)}).`]]};
 }},
 {id:'explanatory',name:'Explanatory and response variables',marks:1,quick:true,gen(r){
  const [ex,resp]=r.pick(EXPLAN),flip=r.chance(.5);
  return {q:`A researcher records ${flip?resp:ex} and ${flip?ex:resp}. Which is the explanatory variable?`,a:{type:'mc',options:[ex[0].toUpperCase()+ex.slice(1),resp[0].toUpperCase()+resp.slice(1),'Neither: the choice of axes makes no difference'],correct:0,fixed:false},
   hint:'The explanatory variable is the one that affects (or is set before) the other.',steps:[['Explanatory variable',`${ex[0].toUpperCase()+ex.slice(1)} affects ${resp}, so it is the explanatory variable and goes on the $x$-axis.`]]};
 }},
 {id:'predict',name:'Using a regression line',marks:3,gen(r){
  const ctx=r.pick([{x:'hours of revision, $h$',xv:'h',y:'test score, $s$',yv:'s',lo:2,hi:20,a:[20,40],b:[1.5,3.5],ux:'hours'},{x:'temperature, $t$ °C',xv:'t',y:'cold drinks sold, $c$',yv:'c',lo:12,hi:30,a:[5,30],b:[2,6],ux:'°C'},{x:'daily total sunshine, $s$ hours',xv:'s',y:'daily maximum temperature, $m$ °C',yv:'m',lo:1,hi:12,a:[12,16],b:[0.4,0.9],ux:'hours'}]);
  const a=r.real(ctx.a[0],ctx.a[1],1),b=r.real(ctx.b[0],ctx.b[1],2),x0=r.int(ctx.lo+1,ctx.hi-1),x1=r.chance(.5)?ctx.hi+r.int(5,15):r.int(ctx.lo+1,ctx.hi-1),out=x1>ctx.hi;
  return {q:T`Data on ${ctx.x}, and ${ctx.y}, was collected for values of $${ctx.xv}$ between ${ctx.lo} and ${ctx.hi}. The regression line of $${ctx.yv}$ on $${ctx.xv}$ is $${ctx.yv} = ${a} + ${b}${ctx.xv}$. (a) Estimate $${ctx.yv}$ when $${ctx.xv} = ${x0}$. (b) Comment on the reliability of using the line to estimate $${ctx.yv}$ when $${ctx.xv} = ${x1}$.`,
   parts:[{label:'(a)',a:{type:'num',value:a+b*x0,show:num(a+b*x0,3)}},{label:'(b)',a:{type:'mc',options:out?['Unreliable: it is extrapolation, outside the range of the data.','Reliable: it is interpolation, inside the range of the data.']:['Reliable: it is interpolation, inside the range of the data.','Unreliable: it is extrapolation, outside the range of the data.'],correct:0}}],
   hint:'Substitute into the equation. Then check whether the value is inside the range of the data.',
   steps:[['Substitute',T`$${ctx.yv} = ${a} + ${b} \times ${x0} = ${num(a+b*x0,3)}$`],['Reliability',`${x1} is ${out?'outside':'inside'} the range ${ctx.lo} to ${ctx.hi}, so this is ${out?'extrapolation and unreliable':'interpolation and reliable'}.`]]};
 }},
 {id:'interpret',name:'Interpreting the regression coefficients',marks:1,quick:true,gen(r){
  const ctx=r.pick([['the number of hours, $h$, a student revises','their test score, $s$','s','h',r.real(15,30,1),r.real(1.5,4,1),'hour of revision','marks'],['the age, $t$ years, of a car','its value, $v$ (£1000s)','v','t',r.real(12,20,1),-r.real(0.8,2,1),'year of age','thousand pounds'],['the temperature, $t$ °C','the number of ice creams sold, $n$','n','t',r.real(5,30,0),r.real(2,6,1),'degree Celsius','ice creams']]);
  const [xd,yd,yv,xv,a,b,unitX,unitY]=ctx,whichB=r.chance(.6),up=b>0;
  const correct=whichB?`For each extra ${unitX}, ${yv==='s'?'the score':yv==='v'?'the value':'the number sold'} ${up?'increases':'decreases'} by about ${num(Math.abs(b),2)} ${unitY}.`:`When $${xv} = 0$, the predicted value of $${yv}$ is ${num(a,2)}.`;
  const wrong=whichB?[`When $${xv} = 0$, the predicted value of $${yv}$ is ${num(b,2)}.`,`For each extra ${unitX}, ${yv==='s'?'the score':yv==='v'?'the value':'the number sold'} ${up?'decreases':'increases'} by about ${num(Math.abs(b),2)} ${unitY}.`,`$${yv}$ is always ${num(Math.abs(b),2)} times $${xv}$.`]:[`For each extra ${unitX}, $${yv}$ changes by ${num(a,2)}.`,`The largest possible value of $${yv}$ is ${num(a,2)}.`,`When $${yv} = 0$, $${xv} = ${num(a,2)}$.`];
  return {q:T`A regression line connecting ${xd} and ${yd} is $${yv} = ${num(a,2)} ${b<0?'-':'+'} ${num(Math.abs(b),2)}${xv}$. Interpret the value ${whichB?num(b,2):num(a,2)} in context.`,a:{type:'mc',options:[correct,...wrong],correct:0},
   hint:whichB?'The gradient tells you how y changes when x goes up by 1.':'The intercept is the value of y when x = 0.',steps:[['Meaning',correct]]};
 }},
 {id:'causation',name:'Correlation and causation',marks:1,quick:true,gen(r){
  const Q=r.pick(CAUSATION);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Could something else be affecting both variables?',steps:[['Answer',Q.a]]};
 }}
]});
})();
