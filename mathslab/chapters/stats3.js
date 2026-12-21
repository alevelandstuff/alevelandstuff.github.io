/* Statistics Year 2, chapters 1–3: regression and correlation testing, conditional probability, the normal distribution. */
(function(){
'use strict';
const {F,Frac,num,sf,fixed,normCdf,invPhi,binomCdf}=MX;
const {tableH,tableV,p4,mcFixed,pmcc,correlatedPoints,sum,fx,BIG}=window.MXS;
const BK=window.MATHS_BOOKLET;
const T=String.raw;
const d2=v=>+v.toFixed(4);

/* ======================= 1. Regression, correlation and hypothesis testing ======================= */
const PMCC_NS=Object.keys(BK.PMCC).map(Number);
const pmccRow=n=>tableV(['Sample size, $n$',...BK.PMCC_LEVELS.map(l=>num(l*100,1)+'%')],[[n,...BK.PMCC[n].map(v=>v.toFixed(4))]]);
const PMCC_CTX=[
 {s:'the daily mean temperature and the daily total sunshine at Heathrow',pos:'positive'},{s:'the age of a car and its value',pos:'negative'},{s:'the hours spent revising and the marks in a test',pos:'positive'},
 {s:'the altitude of a town and its mean temperature',pos:'negative'},{s:'the daily mean wind speed and the daily maximum gust at Leuchars',pos:'positive'},{s:'the price of a product and the number sold',pos:'negative'},
 {s:'the daily mean pressure and the daily total rainfall at Camborne',pos:'any'},{s:'shoe size and reaction time',pos:'any'}
];
const PMCC_MEANING=[
 {q:'A sample gives a product moment correlation coefficient of $r = -0.94$. What does this mean?',a:'There is strong negative linear correlation between the variables.',d:['There is weak negative correlation between the variables.','One variable causes the other to decrease.','94% of the points lie on the regression line.']},
 {q:'A sample gives $r = 0.03$. Which statement is correct?',a:'There is no linear correlation, but there could still be a non-linear relationship.',d:['There is definitely no relationship of any kind between the variables.','There is weak positive correlation that proves a link.','The data must contain an error.']},
 {q:'Why is the PMCC between $\\log y$ and $x$ close to 1 when $y = ab^x$?',a:'Taking logs turns the exponential relationship into a linear one.',d:['Logs always make the PMCC equal to 1.','Because b is always greater than 1.','Because log y is always positive.']},
 {q:'Which of these could the PMCC NOT be?',a:'1.2',d:['−0.87','0','0.999']}
];
mathsChapter({id:'s2-regression',unit:'stats',year:2,num:1,title:'Regression, correlation and hypothesis testing',blurb:'Exponential models with logs, the PMCC and testing for correlation',spec:'2.2, 5.1, 5.3',
learn:[
 {t:'note',h:'Exponential and power models',b:T`<p>If $y = ab^x$, taking logs gives</p><p style="text-align:center">$\log y = \log a + x\log b$</p><p>so the graph of $\log y$ against $x$ is a straight line with gradient $\log b$ and intercept $\log a$.</p><p>If $y = ax^n$, then $\log y = \log a + n\log x$: the graph of $\log y$ against $\log x$ is a straight line with gradient $n$ and intercept $\log a$.</p><p>To get back from the line, undo the logs: with base 10, $a = 10^{\text{intercept}}$.</p>`},
 {t:'formula',name:'Change of base (if a log isn’t base 10)',book:'changeBase'},
 {t:'note',h:'The product moment correlation coefficient',b:T`<p>The PMCC, $r$, measures the strength of <b>linear</b> correlation: $-1 \le r \le 1$. Values near $\pm 1$ mean the points lie close to a straight line; values near 0 mean little linear correlation. Find it with your calculator’s statistics mode.</p>`},
 {t:'note',h:'Testing for correlation',b:T`<p>To test whether there is correlation in the whole population, use $\rho$ for the population PMCC:</p><ul><li>$\mathrm{H}_0: \rho = 0$</li><li>$\mathrm{H}_1: \rho > 0$ or $\rho < 0$ (one-tailed), or $\rho \ne 0$ (two-tailed).</li></ul><p>Look up the <b>critical value</b> in the booklet’s table (p. 37) for your sample size. The column headings are one-tailed levels: for a two-tailed test at 10%, use the 5% column. Reject $\mathrm{H}_0$ if $r$ is further from 0 than the critical value (in the direction of $\mathrm{H}_1$).</p>`},
 {t:'explore',title:'Is this correlation significant?',params:[{id:'n',label:'sample size n (index)',min:0,max:PMCC_NS.length-1,step:1,value:6},{id:'r',label:'sample r',min:-1,max:1,step:0.01,value:0.62},{id:'lv',label:'one-tail level (0 = 10%, … 4 = 0.5%)',min:0,max:4,step:1,value:1}],view:[-1.1,1.1,-1,1],
  plot:p=>{const n=PMCC_NS[Math.round(p.n)],cv=BK.PMCC[n][Math.round(p.lv)];return {view:[-1.1,1.1,-1,1],stepX:0.5,stepY:5,xLabel:'r',yLabel:' ',segs:[[-1,0,-cv,0,'red'],[cv,0,1,0,'red'],[-cv,-0.25,-cv,0.25],[cv,-0.25,cv,0.25]],pts:[[p.r,0,'r = '+num(p.r,2)]]};},
  readout:p=>{const n=PMCC_NS[Math.round(p.n)],lv=BK.PMCC_LEVELS[Math.round(p.lv)],cv=BK.PMCC[n][Math.round(p.lv)];
   return T`$n = ${n}$, critical value $${cv.toFixed(4)}$ (one-tailed ${num(lv*100,1)}%)<br>`+(Math.abs(p.r)>cv?`|r| is beyond the critical value: <b>significant</b> correlation`:'|r| is not beyond the critical value: <b>not significant</b>');},
  note:'Bigger samples have smaller critical values: a weak correlation can still be significant if n is large.'},
 {t:'trap',b:'For a two-tailed test, halve the significance level before reading the table. And remember the hypotheses use ρ (the population), not r (the sample).'},
 {t:'exam',b:'Conclude in context: “There is evidence, at the 5% level, of positive correlation between temperature and sunshine.”'}
],
types:[
 {id:'log-exponential',name:'From a log-linear equation to y = abˣ',marks:3,gen(r){
  const c=r.real(0.2,2.5,2),m=r.real(-0.4,0.6,3);if(Math.abs(m)<0.05)return this.gen(r);
  const a=10**c,b=10**m;
  return {q:T`The relationship between two variables is modelled by $y = ab^x$. A graph of $\log_{10} y$ against $x$ gives the straight line $\log_{10} y = ${c} ${m<0?'-':'+'} ${Math.abs(m)}x$. Find the values of $a$ and $b$, to 3 significant figures.`,
   parts:[{label:'$a =$',a:{type:'num',value:a,show:sf(a,3)}},{label:'$b =$',a:{type:'num',value:b,show:sf(b,3)}}],hint:'Take logs of y = abˣ and compare with the line: the intercept is log a and the gradient is log b.',
   steps:[['Take logs',T`$\log_{10} y = \log_{10} a + x\log_{10} b$`],['Compare',T`$\log_{10} a = ${c}$ and $\log_{10} b = ${m}$`],['Undo the logs',T`$a = 10^{${c}} = ${sf(a,3)}$, $b = 10^{${m}} = ${sf(b,3)}$`]]};
 }},
 {id:'log-power',name:'From a log-log equation to y = axⁿ',marks:3,gen(r){
  const c=r.real(-0.5,2,2),n=r.real(-1.5,3,2);if(Math.abs(n)<0.2)return this.gen(r);
  const a=10**c;
  return {q:T`A graph of $\log_{10} y$ against $\log_{10} x$ is a straight line with equation $\log_{10} y = ${c} ${n<0?'-':'+'} ${Math.abs(n)}\log_{10} x$. The relationship is modelled by $y = ax^n$. Find $a$, to 3 significant figures, and $n$.`,
   parts:[{label:'$a =$',a:{type:'num',value:a,show:sf(a,3)}},{label:'$n =$',a:{type:'num',value:n}}],hint:'Take logs of y = axⁿ: the gradient is n and the intercept is log a.',
   steps:[['Take logs',T`$\log_{10} y = \log_{10} a + n\log_{10} x$`],['Compare',T`$n = ${n}$ and $\log_{10} a = ${c}$`],['Undo the log',T`$a = 10^{${c}} = ${sf(a,3)}$`]]};
 }},
 {id:'log-line',name:'Finding a and b from two points on a log graph',marks:4,gen(r){
  const c=r.real(0.3,2,1),k=r.pick([2,4,5,10]),m=r.real(-0.2,0.3,2);if(Math.abs(m)<0.04)return this.gen(r);
  const dval=d2(c+m*k),grad=(dval-c)/k,a=10**c,b=10**grad;
  return {q:T`The number of bacteria, $y$, after $x$ hours is modelled by $y = ab^x$. A graph of $\log_{10} y$ against $x$ is a straight line through $(0, ${c})$ and $(${k}, ${dval})$. Find $a$ and $b$, to 3 significant figures.`,
   parts:[{label:'$a =$',a:{type:'num',value:a,show:sf(a,3)}},{label:'$b =$',a:{type:'num',value:b,show:sf(b,3)}}],hint:'Find the gradient and intercept of the line, then use log y = log a + x log b.',
   steps:[['Gradient',T`$\dfrac{${dval} - ${c}}{${k}} = ${num(grad,4)}$`],['Match',T`$\log_{10} a = ${c}$, $\log_{10} b = ${num(grad,4)}$`],['Undo the logs',T`$a = 10^{${c}} = ${sf(a,3)}$, $b = 10^{${num(grad,4)}} = ${sf(b,3)}$`]]};
 }},
 {id:'pmcc-hypotheses',name:'Hypotheses for a correlation test',marks:1,quick:true,gen(r){
  const C=r.pick(PMCC_CTX),dir=C.pos==='positive'?'>':C.pos==='negative'?'<':'\\ne';
  const claim=C.pos==='positive'?'positive correlation':C.pos==='negative'?'negative correlation':'correlation';
  const make=d=>T`$\mathrm{H}_0: \rho = 0$, $\mathrm{H}_1: \rho ${d} 0$`;
  return {q:`A student wants to test whether there is ${claim} between ${C.s}. Which hypotheses should be used?`,a:{type:'mc',options:[make(dir),...['>','<','\\ne'].filter(d=>d!==dir).map(make),T`$\mathrm{H}_0: r = 0$, $\mathrm{H}_1: r ${dir} 0$`],correct:0},
   hint:'Use ρ for the population. A claim of positive or negative correlation is one-tailed; just “correlation” is two-tailed.',steps:[['Hypotheses',make(dir)+(dir==='\\ne'?' (two-tailed)':' (one-tailed)')]]};
 }},
 {id:'pmcc-test',name:'Testing for correlation using the table',marks:4,gen(r){
  const C=r.pick(PMCC_CTX),n=r.pick(PMCC_NS.filter(v=>v>=6&&v<=60)),levelIdx=r.int(0,3),two=C.pos==='any';
  const oneTail=BK.PMCC_LEVELS[levelIdx],stated=two?oneTail*2:oneTail,cv=BK.PMCC[n][levelIdx];
  const sign=C.pos==='negative'?-1:C.pos==='positive'?1:r.pick([1,-1]);
  let rv=+(sign*cv*r.real(0.6,1.5,3)).toFixed(3);if(Math.abs(Math.abs(rv)-cv)<0.02||Math.abs(rv)>=0.995)return this.gen(r);
  const sig=Math.abs(rv)>cv,claim=two?'correlation':C.pos+' correlation',lvl=num(stated*100,1)+'%';
  return {q:T`A random sample of ${n} pairs of values of ${C.s} gives a product moment correlation coefficient of $r = ${rv}$. Test, at the ${lvl} level, whether there is evidence of ${claim}. The row of the booklet’s critical value table (one-tailed levels) for $n = ${n}$ is shown.`+pmccRow(n),
   parts:[{label:'(a) critical value',a:{type:'num',value:cv,dp:4}},{label:'(b) conclusion',a:mcFixed([`Reject H₀: there is evidence of ${claim}.`,`Do not reject H₀: there is insufficient evidence of ${claim}.`],sig?`Reject H₀: there is evidence of ${claim}.`:`Do not reject H₀: there is insufficient evidence of ${claim}.`)}],
   hint:two?'This is a two-tailed test, so use the column for half the significance level.':'This is a one-tailed test, so use the column for the stated level.',
   steps:[['Hypotheses',T`$\mathrm{H}_0: \rho = 0$, $\mathrm{H}_1: \rho ${two?'\\ne':sign>0?'>':'<'} 0$`],['Critical value',two?`Two-tailed at ${lvl}: use the ${num(oneTail*100,1)}% column, giving ${cv.toFixed(4)}.`:`One-tailed at ${lvl}: critical value ${cv.toFixed(4)}.`],['Compare',T`$|r| = ${Math.abs(rv)} ${sig?'>':'<'} ${cv.toFixed(4)}$, so ${sig?'reject':'do not reject'} $\mathrm{H}_0$.`],['Conclusion',`There is ${sig?'':'in'}sufficient evidence at the ${lvl} level of ${claim} between ${C.s}.`]]};
 }},
 {id:'pmcc-calc',name:'Calculating the PMCC',marks:2,gen(r){
  const pts=correlatedPoints(r,r.int(6,8),r.pick([0.9,0.7,-0.8,-0.6]),1,20,5,40).map(([x,y])=>[Math.round(x),Math.round(y)]);
  if(new Set(pts.map(q=>q[0])).size<pts.length)return this.gen(r);
  const fit=pmcc(pts.map(q=>q[0]),pts.map(q=>q[1]));
  return {q:'Use your calculator to find the product moment correlation coefficient for these data, giving your answer to 3 decimal places.'+tableH([['$x$',...pts.map(q=>q[0])],['$y$',...pts.map(q=>q[1])]]),
   a:{type:'num',value:fit.r,tol:0.0011,show:fixed(fit.r,3)},hint:'Enter the data in your calculator’s two-variable statistics mode and read off r.',
   steps:[fx('Statistics','2-Variable',[],`Type the ${pts.length} $x$-values into the <b>x</b> column and the ${pts.length} $y$-values into the <b>y</b> column (check each row pairs up), then press <kbd>=</kbd> after each. Open the results screen and choose the linear regression result, $y = a + bx$, then read off <b>r</b>.`),['Result',T`$r = ${fixed(fit.r,3)}$`]]};
 }},
 {id:'pmcc-meaning',name:'Interpreting the PMCC',marks:1,quick:true,gen(r){
  const Q=r.pick(PMCC_MEANING);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'The PMCC measures linear correlation and is always between −1 and 1.',steps:[['Answer',Q.a]]};
 }}
]});

/* ======================= 2. Conditional probability ======================= */
const fr=(n,d)=>new Frac(n,d);
mathsChapter({id:'s2-conditional',unit:'stats',year:2,num:2,title:'Conditional probability',blurb:'Set notation, two-way tables, Venn diagrams, tree diagrams and Bayes’ theorem',spec:'3.1, 3.2',
learn:[
 {t:'note',h:'What “given” means',b:T`<p>$\mathrm{P}(A \mid B)$ is the probability of $A$ <b>given</b> that $B$ has happened. Knowing $B$ happened shrinks the set of possible outcomes to just $B$, so</p><p style="text-align:center">$\mathrm{P}(A \mid B) = \dfrac{\mathrm{P}(A \cap B)}{\mathrm{P}(B)}$</p><p>This is the booklet’s multiplication rule rearranged.</p>`},
 {t:'formula',name:'Multiplication rule',book:'pAnd'},
 {t:'formula',name:'Bayes’ theorem',book:'bayes'},
 {t:'formula',name:'Independence',book:'indep'},
 {t:'note',h:'Two-way tables and Venn diagrams',b:T`<p>From a two-way table, $\mathrm{P}(A \mid B)$ is the number in both $A$ and $B$ divided by the <b>total of $B$</b> (not the grand total).</p><p>From a Venn diagram, divide the region you want (inside $B$) by the whole of $B$.</p>`},
 {t:'explore',title:'Tree diagram and Bayes’ theorem',params:[{id:'pa',label:'P(A)',min:0.01,max:0.99,step:0.01,value:0.05},{id:'ba',label:'P(B | A)',min:0,max:1,step:0.01,value:0.9},{id:'bn',label:'P(B | A′)',min:0,max:1,step:0.01,value:0.1}],view:[0,10,0,10],
  plot:p=>({view:[0,10,0,10],grid:false,axes:false,segs:[[0.5,5,4,8],[0.5,5,4,2],[4.6,8,8,9.3],[4.6,8,8,6.7],[4.6,2,8,3.3],[4.6,2,8,0.7]],
   text:[[4.3,7.8,'A','start'],[4.3,1.8,"A′",'start'],[1.8,7.2,num(p.pa,2)],[1.8,2.6,num(1-p.pa,2)],[8.2,9.2,'B','start'],[8.2,6.6,"B′",'start'],[8.2,3.2,'B','start'],[8.2,0.6,"B′",'start'],[6,9.4,num(p.ba,2)],[6,6.6,num(1-p.ba,2)],[6,3.4,num(p.bn,2)],[6,0.6,num(1-p.bn,2)]]}),
  readout:p=>{const pb=p.pa*p.ba+(1-p.pa)*p.bn,post=pb>0?p.pa*p.ba/pb:0;return T`$\mathrm{P}(B) = ${num(pb,4)}$<br>$\mathrm{P}(A \mid B) = \dfrac{${num(p.pa*p.ba,4)}}{${num(pb,4)}} = ${num(post,4)}$`;},
  note:'Think of A as having a rare disease and B as testing positive. With P(A) = 0.05, even a good test gives P(A | B) of only about 0.32: most positives are false alarms.'},
 {t:'trap',b:'P(A | B) and P(B | A) are usually different. Read carefully which event you are told has happened: that one goes on the bottom.'},
 {t:'tip',b:'To test for independence you can check whether P(A | B) = P(A). If knowing B doesn’t change the probability of A, they are independent.'}
],
types:[
 {id:'two-way',name:'Conditional probability from a two-way table',marks:3,gen(r){
  const [rows,cols,rowName,colName]=r.pick([[['Year 12','Year 13'],['Maths','Biology','History'],'year','subject'],[['Walk','Bus','Car'],['Under 16','16 and over'],'travel','age'],[['Male','Female'],['Yes','No'],'gender','answer']]);
  const counts=rows.map(()=>cols.map(()=>r.int(4,30))),rowT=counts.map(row=>sum(row)),colT=cols.map((_,j)=>sum(counts.map(row=>row[j]))),N=sum(rowT);
  const i=r.int(0,rows.length-1),j=r.int(0,cols.length-1),p1=fr(counts[i][j],colT[j]),p2=fr(counts[i][j],rowT[i]);
  return {q:`The two-way table shows the results of a survey of ${N} people. One person is chosen at random. Find (a) P(${rows[i]} | ${cols[j]}) and (b) P(${cols[j]} | ${rows[i]}).`+tableV(['',...cols,'Total'],[...rows.map((nm,k)=>['<b>'+nm+'</b>',...counts[k],rowT[k]]),['<b>Total</b>',...colT,N]]),
   parts:[{label:'(a)',a:{type:'num',value:p1.value,show:p1.tex(),typed:p1.str()}},{label:'(b)',a:{type:'num',value:p2.value,show:p2.tex(),typed:p2.str()}}],
   hint:'The event after the bar has happened, so divide by its total, not the grand total.',
   steps:[['Given '+cols[j],T`$\dfrac{${counts[i][j]}}{${colT[j]}}${p1.d===colT[j]?'':' = '+p1.tex()}$`],['Given '+rows[i],T`$\dfrac{${counts[i][j]}}{${rowT[i]}}${p2.d===rowT[i]?'':' = '+p2.tex()}$`]]};
 }},
 {id:'venn-conditional',name:'Conditional probability from a Venn diagram',marks:3,booklet:['pAnd'],gen(r){
  const aOnly=r.int(2,7)*5,both=r.int(1,5)*5,bOnly=r.int(2,7)*5,out=100-aOnly-both-bOnly;if(out<5)return this.gen(r);
  const pa=fr(both,both+bOnly),pb=fr(bOnly,bOnly+out),h=v=>num(v/100,2);
  return {q:T`For events $A$ and $B$, $\mathrm{P}(A \cap B') = ${h(aOnly)}$, $\mathrm{P}(A \cap B) = ${h(both)}$ and $\mathrm{P}(A' \cap B) = ${h(bOnly)}$. Find (a) $\mathrm{P}(A \mid B)$ and (b) $\mathrm{P}(B \mid A')$, giving exact answers.`,
   parts:[{label:'(a)',a:{type:'num',value:pa.value,show:pa.tex(),typed:pa.str()}},{label:'(b)',a:{type:'num',value:pb.value,show:pb.tex(),typed:pb.str()}}],
   hint:'Draw the Venn diagram. For “given B”, divide the part you want by the whole of circle B.',
   steps:[['Venn diagram',T`$A$ only $${h(aOnly)}$, both $${h(both)}$, $B$ only $${h(bOnly)}$, neither $${h(out)}$`],['Given B',T`$\mathrm{P}(A \mid B) = \dfrac{${h(both)}}{${h(both)} + ${h(bOnly)}} = ${pa.tex()}$`],["Given A′",T`$\mathrm{P}(B \mid A') = \dfrac{${h(bOnly)}}{${h(bOnly)} + ${h(out)}} = ${pb.tex()}$`]]};
 }},
 {id:'tree-bayes',name:'Tree diagrams and Bayes’ theorem',marks:5,booklet:['bayes'],gen(r){
  const ctx=r.pick([
   {pa:[0.01,0.02,0.05,0.1],ba:[0.9,0.95,0.98],bn:[0.05,0.1,0.08],q:(pa,ba,bn)=>`The probability that a randomly chosen person has a certain disease is ${pa}. A test for the disease gives a positive result with probability ${ba} for someone who has the disease, and ${bn} for someone who does not. Find (a) the probability that a randomly chosen person tests positive and (b) the probability that a person who tests positive has the disease.`},
   {pa:[0.3,0.4,0.6],ba:[0.02,0.05,0.04],bn:[0.01,0.03,0.06],q:(pa,ba,bn)=>`A factory makes items on two machines. The probability that an item is made on machine A is ${pa}; otherwise it is made on machine B. The probability that an item is faulty is ${ba} if it is made on machine A and ${bn} if it is made on machine B. Find (a) the probability that a randomly chosen item is faulty and (b) the probability that a faulty item was made on machine A.`},
   {pa:[0.6,0.7,0.8],ba:[0.85,0.9,0.75],bn:[0.4,0.3,0.5],q:(pa,ba,bn)=>`The probability that a student revises for a test is ${pa}. The probability that a student passes is ${ba} if they revise and ${bn} if they don’t. Find (a) the probability that a randomly chosen student passes and (b) the probability that a student who passed revised.`}]);
  const pa=r.pick(ctx.pa),ba=r.pick(ctx.ba),bn=r.pick(ctx.bn),pb=pa*ba+(1-pa)*bn,post=pa*ba/pb;
  return {q:ctx.q(pa,ba,bn),
   parts:[{label:'(a)',a:{type:'num',value:pb,tol:0.00011,show:p4(pb)}},{label:'(b)',a:{type:'num',value:post,show:sf(post,3)}}],
   hint:'Draw a tree diagram: the first branches are for the first event, the second branches are conditional on it. Then use Bayes’ theorem from the booklet.',
   steps:[['Total probability',T`$${pa} \times ${ba} + ${d2(1-pa)} \times ${bn} = ${p4(pb)}$`],['Bayes’ theorem',T`$\dfrac{${pa} \times ${ba}}{${p4(pb)}} = ${sf(post,3)}$`]]};
 }},
 {id:'and-rule',name:'Using the multiplication rule',marks:3,booklet:['pAnd'],gen(r){
  const a=r.int(2,8)/10,ba=r.int(1,9)/10,bn=r.int(1,9)/10,ab=d2(a*ba),pb=d2(a*ba+(1-a)*bn);
  return {q:T`$\mathrm{P}(A) = ${a}$, $\mathrm{P}(B \mid A) = ${ba}$ and $\mathrm{P}(B \mid A') = ${bn}$. Find (a) $\mathrm{P}(A \cap B)$, (b) $\mathrm{P}(B)$ and (c) $\mathrm{P}(A \mid B)$, giving (c) to 3 significant figures.`,
   parts:[{label:'(a)',a:{type:'num',value:ab,dp:4}},{label:'(b)',a:{type:'num',value:pb,dp:4}},{label:'(c)',a:{type:'num',value:ab/pb,show:sf(ab/pb,3)}}],
   hint:'Use the multiplication rule from the booklet for (a). B can happen with A or with A′.',
   steps:[['A and B',T`$\mathrm{P}(A \cap B) = ${a} \times ${ba} = ${ab}$`],['P(B)',T`$${ab} + ${d2(1-a)} \times ${bn} = ${pb}$`],['Given B',T`$\dfrac{${ab}}{${pb}} = ${sf(ab/pb,3)}$`]]};
 }},
 {id:'independence-conditional',name:'Independence using conditional probability',marks:2,quick:true,booklet:['indep'],gen(r){
  const a=r.int(1,9)/10,b=r.int(2,8)/10,indep=r.chance(.5),cond=indep?a:d2(a+r.pick([-0.1,0.1,0.2]));if(cond<=0||cond>=1)return this.gen(r);
  return {q:T`$\mathrm{P}(A) = ${a}$, $\mathrm{P}(B) = ${b}$ and $\mathrm{P}(A \mid B) = ${cond}$. Are $A$ and $B$ independent?`,a:mcFixed(['Yes, they are independent','No, they are not independent'],indep?'Yes, they are independent':'No, they are not independent'),
   hint:'Compare P(A | B) with P(A).',steps:[['Compare',indep?T`$\mathrm{P}(A \mid B) = \mathrm{P}(A) = ${a}$, so knowing $B$ doesn’t change the probability of $A$: independent.`:T`$\mathrm{P}(A \mid B) = ${cond} \ne \mathrm{P}(A) = ${a}$, so they are not independent.`]]};
 }},
 {id:'set-notation',name:'Set notation with frequencies',marks:3,gen(r){
  const aOnly=r.int(3,20),both=r.int(2,15),bOnly=r.int(3,20),out=r.int(2,15),N=aOnly+both+bOnly+out;
  const [S,L]=r.pick([['F','French'],['C','cats'],['S','swimming']]),[S2,L2]=S==='F'?['G','German']:S==='C'?['D','dogs']:['R','running'];
  const kind=r.int(0,2);
  const [txt,frc,work]=kind===0?[T`\mathrm{P}(${S}' \mid ${S2})`,fr(bOnly,both+bOnly),T`\dfrac{${bOnly}}{${both} + ${bOnly}}`]:kind===1?[T`\mathrm{P}(${S} \mid ${S} \cup ${S2})`,fr(aOnly+both,aOnly+both+bOnly),T`\dfrac{${aOnly} + ${both}}{${aOnly} + ${both} + ${bOnly}}`]:[T`\mathrm{P}(${S2}' \mid ${S}')`,fr(out,bOnly+out),T`\dfrac{${out}}{${bOnly} + ${out}}`];
  return {q:T`In a group of ${N} students, $${S}$ is the event “studies ${L}” and $${S2}$ is the event “studies ${L2}”. The Venn diagram shows the numbers of students. Find $${txt}$.`.replace(/studies cats/g,'owns a cat').replace(/studies dogs/g,'owns a dog').replace(/studies swimming/g,'goes swimming').replace(/studies running/g,'goes running'),
   fig:MX.diagram({w:340,h:200,label:'Venn diagram',polys:[{pts:[[8,8],[332,8],[332,192],[8,192]]}],circles:[[132,100,68,'fig-poly none'],[208,100,68,'fig-poly none']],text:[[80,36,S],[260,36,S2],[100,105,String(aOnly)],[170,105,String(both)],[240,105,String(bOnly)],[300,180,String(out)]]}),
   a:{type:'num',value:frc.value,show:frc.tex(),typed:frc.str()},hint:'The event after the bar is what you know has happened: count only those students on the bottom.',
   steps:[['Restrict',`Count the students in the event after the bar.`],['Probability',T`$${work} = ${frc.tex()}$`]]};
 }}
]});

/* ======================= 3. The normal distribution ======================= */
const NP=BK.NORMAL_POINTS.filter(([p])=>p<0.5);
const zCalc=(p,above)=>{const st=fx('Distribution','Inverse Normal',[['Area',above?d2(1-p):p],['σ',1],['μ',0]],`Press <kbd>=</kbd>. The answer is the $z$-value${above?` (the calculator uses the area to the left, so use $1 - ${p}$)`:''}.`);st[0]='Or use the calculator (fx-991CW)';return st;};
const zText=(p,z,above)=>above?T`From the table, $\mathrm{P}(Z > ${z}) = ${p}$, so $z = ${z}$`:T`From the table, $\mathrm{P}(Z > ${z}) = ${p}$, so by symmetry $\mathrm{P}(Z < -${z}) = ${p}$ and $z = -${z}$`;
const NORMAL_FACTS=[
 {q:'For a normal distribution, where are the points of inflection of the curve?',a:'At μ − σ and μ + σ.',d:['At μ only.','At μ − 2σ and μ + 2σ.','There are no points of inflection.']},
 {q:'Approximately what percentage of a normal distribution lies within 2 standard deviations of the mean?',a:'95%',d:['68%','99.7%','50%']},
 {q:'Approximately what percentage of a normal distribution lies within 1 standard deviation of the mean?',a:'68%',d:['95%','99.7%','34%']},
 {q:'For $X \\sim \\mathrm{N}(\\mu, \\sigma^2)$, what is $\\mathrm{P}(X = \\mu)$?',a:'0, because X is continuous.',d:['0.5','1','It depends on σ.']},
 {q:'When is a normal distribution a good approximation to $\\mathrm{B}(n, p)$?',a:'When n is large and p is close to 0.5.',d:['When n is small.','When p is close to 0 or 1.','Whenever n is greater than 5.']}
];
mathsChapter({id:'s2-normal',unit:'stats',year:2,num:3,title:'The normal distribution',blurb:'Normal probabilities, inverse normal, finding μ and σ, approximating the binomial and testing a mean',spec:'4.2, 4.3, 5.3',
learn:[
 {t:'note',h:'The normal distribution',b:T`<p>$X \sim \mathrm{N}(\mu, \sigma^2)$ is a continuous distribution with a symmetrical bell-shaped curve. The mean, median and mode are all $\mu$, and the points of inflection are at $\mu \pm \sigma$.</p><p>About 68% of values lie within $\sigma$ of the mean, 95% within $2\sigma$, and 99.7% within $3\sigma$.</p><p>Use your calculator’s normal distribution functions to find probabilities and inverse values.</p>`},
 {t:'explore',title:'Normal probabilities',params:[{id:'mu',label:'μ',min:20,max:80,step:1,value:50},{id:'s',label:'σ',min:2,max:20,step:0.5,value:10},{id:'a',label:'a',min:0,max:100,step:1,value:40},{id:'b',label:'b',min:0,max:100,step:1,value:65}],view:[0,100,0,0.2],
  plot:p=>{const f=x=>Math.exp(-(((x-p.mu)/p.s)**2)/2)/(p.s*Math.sqrt(2*Math.PI)),top=f(p.mu)*1.2,lo=Math.min(p.a,p.b),hi=Math.max(p.a,p.b);return {view:[0,100,0,top],stepX:10,stepY:top>0.1?0.05:0.01,xLabel:'x',yLabel:' ',fns:[f],shade:[{from:lo,to:hi,f}]};},
  readout:p=>{const lo=Math.min(p.a,p.b),hi=Math.max(p.a,p.b);return T`$\mathrm{P}(${lo} < X < ${hi}) = ${p4(normCdf(hi,p.mu,p.s)-normCdf(lo,p.mu,p.s))}$<br>$z$-values: $${num((lo-p.mu)/p.s,3)}$ and $${num((hi-p.mu)/p.s,3)}$`;},
  note:'Increase σ and the curve spreads out and flattens: the total area is always 1.'},
 {t:'note',h:'The standard normal distribution',b:T`<p>$Z \sim \mathrm{N}(0, 1)$. Any normal variable can be <b>standardised</b>: subtract the mean and divide by the standard deviation.</p><p>The booklet’s <b>percentage points table</b> (p. 34) gives $z$ with $\mathrm{P}(Z > z) = p$, for $p = 0.5, 0.4, \ldots, 0.0005$. Use it (or your calculator’s inverse normal) to find an unknown $\mu$ or $\sigma$.</p>`},
 {t:'formula',name:'Standardising',tex:T`Z = \frac{X - \mu}{\sigma}`,mem:true},
 {t:'note',h:'Finding μ and σ',b:T`<p>If you know a probability, find the matching $z$-value, then form an equation: e.g. $\mathrm{P}(X > 50) = 0.1 \Rightarrow \dfrac{50 - \mu}{\sigma} = 1.2816$. With two unknowns, you need two equations: solve them simultaneously.</p>`},
 {t:'note',h:'Approximating a binomial distribution',b:T`<p>If $n$ is large and $p$ is close to 0.5, $X \sim \mathrm{B}(n, p)$ can be approximated by $Y \sim \mathrm{N}(np, np(1 - p))$.</p><p>Use a <b>continuity correction</b>, because a whole number $k$ covers the interval from $k - 0.5$ to $k + 0.5$: $\mathrm{P}(X \le 10) \approx \mathrm{P}(Y < 10.5)$, $\mathrm{P}(X < 10) \approx \mathrm{P}(Y < 9.5)$, $\mathrm{P}(X \ge 10) \approx \mathrm{P}(Y > 9.5)$.</p>`},
 {t:'formula',name:'Binomial mean and variance',book:'binomDist'},
 {t:'note',h:'Testing the mean of a normal distribution',b:T`<p>If $X \sim \mathrm{N}(\mu, \sigma^2)$, the mean $\bar{X}$ of a random sample of size $n$ has distribution $\mathrm{N}\!\left(\mu, \frac{\sigma^2}{n}\right)$. Test $\mathrm{H}_0: \mu = \mu_0$ by finding the probability of a sample mean at least as extreme as the one observed, or by comparing the standardised value with a critical value from the table.</p>`},
 {t:'formula',name:'Sample mean',book:'sampleMean'},
 {t:'trap',b:'In N(μ, σ²) the second number is the variance. If you are told N(50, 16), the standard deviation is 4, not 16.'}
],
types:[
 {id:'prob-one',name:'Normal probabilities: one tail',marks:2,gen(r){
  const mu=r.int(20,80),s=r.int(2,15),a=+(mu+s*r.real(-2.2,2.2,2)).toFixed(1),less=r.chance(.5),v=less?normCdf(a,mu,s):1-normCdf(a,mu,s);
  return {q:T`$X \sim \mathrm{N}(${mu}, ${s*s})$. Find $\mathrm{P}(X ${less?'<':'>'} ${a})$, giving your answer to 4 decimal places.`,a:{type:'num',value:v,tol:0.00011,show:p4(v)},
   hint:`The second parameter is the variance, so σ = ${s}. Use your calculator's normal cumulative function.`,
   steps:[['Standard deviation',T`$\sigma = \sqrt{${s*s}} = ${s}$`],fx('Distribution','Normal CD',less?[['Lower','−'+BIG],['Upper',a],['σ',s],['μ',mu]]:[['Lower',a],['Upper',BIG],['σ',s],['μ',mu]],less?`There is no lower limit, so use a hugely negative Lower value ($-10^{99}$). Press <kbd>=</kbd> to read the answer.`:`There is no upper limit, so use a hugely large Upper value ($10^{99}$). Press <kbd>=</kbd> to read the answer.`),['Answer',T`$\mathrm{P}(X ${less?'<':'>'} ${a}) = ${p4(v)}$ (the $z$-value is $${num((a-mu)/s,4)}$)`]]};
 }},
 {id:'prob-between',name:'Normal probabilities: between two values',marks:2,gen(r){
  const mu=r.int(20,80),s=r.int(2,15),a=+(mu+s*r.real(-2,0.5,2)).toFixed(1),b=+(a+s*r.real(0.5,2.5,2)).toFixed(1),v=normCdf(b,mu,s)-normCdf(a,mu,s);
  return {q:T`$X \sim \mathrm{N}(${mu}, ${s}^2)$. Find $\mathrm{P}(${a} < X < ${b})$, giving your answer to 4 decimal places.`,a:{type:'num',value:v,tol:0.00011,show:p4(v)},hint:'Use the normal cumulative function with both limits.',
   steps:[fx('Distribution','Normal CD',[['Lower',a],['Upper',b],['σ',s],['μ',mu]],'Press <kbd>=</kbd> to read the answer.'),['Answer',T`$\mathrm{P}(${a} < X < ${b}) = ${p4(v)}$`]]};
 }},
 {id:'inverse',name:'Inverse normal',marks:2,gen(r){
  const mu=r.int(20,80),s=r.int(2,15),pv=r.pick([0.05,0.1,0.15,0.2,0.25,0.3,0.6,0.7,0.75,0.8,0.85,0.9,0.95,0.025,0.975]),less=r.chance(.5);
  const a=less?mu+s*invPhi(pv):mu+s*invPhi(1-pv);
  return {q:T`$X \sim \mathrm{N}(${mu}, ${s}^2)$. Find the value of $a$ such that $\mathrm{P}(X ${less?'<':'>'} a) = ${pv}$, to 3 significant figures.`,a:{type:'num',value:a,show:sf(a,3)},
   hint:less?'Use your calculator’s inverse normal with the area to the left.':'Your calculator’s inverse normal usually needs the area to the LEFT, so use 1 minus the probability.',
   steps:[['Area to the left',T`$${less?pv:`1 - ${pv} = ${d2(1-pv)}`}$`],fx('Distribution','Inverse Normal',[['Area',less?pv:d2(1-pv)],['σ',s],['μ',mu]],'Press <kbd>=</kbd> to read the value. The calculator always uses the area to the <b>left</b>.'),['Answer',T`$a = ${sf(a,4)} \approx ${sf(a,3)}$`]]};
 }},
 {id:'find-sigma',name:'Finding σ using the percentage points table',marks:3,gen(r){
  const [p,z]=r.pick(NP.filter(([p])=>p>=0.005)),mu=r.int(30,80),s=r.int(3,15),above=r.chance(.5),a=+(above?mu+z*s:mu-z*s).toFixed(2);
  const sigma=Math.abs(a-mu)/z;
  return {q:T`The random variable $X \sim \mathrm{N}(${mu}, \sigma^2)$. Given that $\mathrm{P}(X ${above?'>':'<'} ${a}) = ${p}$, find $\sigma$ to 3 significant figures.`,a:{type:'num',value:sigma,show:sf(sigma,3)},
   hint:'Find the z-value for this tail probability from the percentage points table, then form an equation by standardising.',
   steps:[['z-value',zText(p,z,above)],zCalc(p,above),['Equation',T`Standardise using $z = \dfrac{x - \mu}{\sigma}$, with $x = ${a}$ and $\mu = ${mu}$:<br>$\dfrac{${a} - ${mu}}{\sigma} = ${above?'':'-'}${z}$`],['Solve',T`Rearrange for $\sigma$:<br>$\sigma = \dfrac{${above?a:mu} - ${above?mu:a}}{${z}} = \dfrac{${num(Math.abs(a-mu),2)}}{${z}} = ${sf(sigma,3)}$`]]};
 }},
 {id:'find-mu',name:'Finding μ',marks:3,gen(r){
  const [p,z]=r.pick(NP.filter(([p])=>p>=0.005)),s=r.int(2,12),mu=r.int(20,80),above=r.chance(.5),a=+(above?mu+z*s:mu-z*s).toFixed(1),muCalc=above?a-z*s:a+z*s;
  return {q:T`The random variable $X \sim \mathrm{N}(\mu, ${s*s})$. Given that $\mathrm{P}(X ${above?'>':'<'} ${a}) = ${p}$, find $\mu$ to 3 significant figures.`,a:{type:'num',value:muCalc,show:sf(muCalc,3)},
   hint:`The variance is ${s*s}, so σ = ${s}. Find the z-value for the tail probability, then form an equation.`,
   steps:[['z-value',zText(p,z,above)],zCalc(p,above),['Equation',T`Standardise using $z = \dfrac{x - \mu}{\sigma}$, with $x = ${a}$ and $\sigma = ${s}$:<br>$\dfrac{${a} - \mu}{${s}} = ${above?'':'-'}${z}$`],['Solve',T`$\mu = ${a} ${above?'-':'+'} ${z} \times ${s} = ${sf(muCalc,3)}$`]]};
 }},
 {id:'find-mu-sigma',name:'Finding μ and σ together',marks:5,gen(r){
  const [[p1,z1],[p2,z2]]=r.shuffle(NP.filter(([p])=>p>=0.01&&p<=0.3)).slice(0,2),mu=r.int(40,90),s=r.int(3,12);
  const hi=+(mu+z1*s).toFixed(1),lo=+(mu-z2*s).toFixed(1),sigma=(hi-lo)/(z1+z2),muC=hi-z1*sigma;
  return {q:T`The heights, $X$ cm, of a type of plant are modelled by $\mathrm{N}(\mu, \sigma^2)$. ${num(p1*100,1)}% of plants are taller than ${hi} cm and ${num(p2*100,1)}% are shorter than ${lo} cm. Find $\mu$ and $\sigma$, to 3 significant figures.`,
   parts:[{label:'$\\mu =$',a:{type:'num',value:muC,show:sf(muC,3)}},{label:'$\\sigma =$',a:{type:'num',value:sigma,show:sf(sigma,3)}}],
   hint:'Write one standardising equation for each piece of information, then solve them simultaneously.',
   steps:[['z-values',T`$\mathrm{P}(Z > ${z1}) = ${p1}$ and $\mathrm{P}(Z < -${z2}) = ${p2}$`],zCalc(p1,true),zCalc(p2,false),['Equations',T`Standardise each value using $z = \dfrac{x - \mu}{\sigma}$:<br>$\dfrac{${hi} - \mu}{\sigma} = ${z1} \Rightarrow ${hi} - \mu = ${z1}\sigma$<br>$\dfrac{${lo} - \mu}{\sigma} = -${z2} \Rightarrow ${lo} - \mu = -${z2}\sigma$`],['Subtract',T`$${num(hi-lo,2)} = ${num(z1+z2,4)}\sigma \Rightarrow \sigma = ${sf(sigma,3)}$`],['Find μ',T`$\mu = ${hi} - ${z1} \times ${sf(sigma,4)} = ${sf(muC,3)}$`]]};
 }},
 {id:'approx',name:'Normal approximation to the binomial',marks:5,booklet:['binomDist'],gen(r){
  const n=r.pick([50,60,80,100,120,150,200]),p=r.pick([0.35,0.4,0.45,0.5,0.55,0.6]),mu=n*p,v=n*p*(1-p),s=Math.sqrt(v);
  const k=Math.round(mu+s*r.real(-1.5,1.5,2)),kind=r.int(0,2);
  const [txt,lim,ytxt,val]=kind===0?[T`X \le ${k}`,k+0.5,T`Y < ${k+0.5}`,normCdf(k+0.5,mu,s)]:kind===1?[T`X < ${k}`,k-0.5,T`Y < ${k-0.5}`,normCdf(k-0.5,mu,s)]:[T`X \ge ${k}`,k-0.5,T`Y > ${k-0.5}`,1-normCdf(k-0.5,mu,s)];
  return {q:T`$X \sim \mathrm{B}(${n}, ${p})$. (a) Find the mean and (b) the variance of the normal distribution $Y$ that approximates $X$. (c) Use the approximation to estimate $\mathrm{P}(${txt})$, to 4 decimal places.`,
   parts:[{label:'(a) mean',a:{type:'num',value:d2(mu),show:num(mu,3)}},{label:'(b) variance',a:{type:'num',value:v,show:num(v,4)}},{label:'(c)',a:{type:'num',value:val,tol:0.0011,show:p4(val)}}],
   hint:'Use the binomial mean and variance from the booklet. Then apply a continuity correction: a whole number k stretches from k − 0.5 to k + 0.5.',
   steps:[['Parameters',T`mean $= ${n} \times ${p} = ${num(mu,3)}$, variance $= ${n} \times ${p} \times ${d2(1-p)} = ${num(v,4)}$`],['Continuity correction',T`$\mathrm{P}(${txt}) \approx \mathrm{P}(${ytxt})$`],fx('Distribution','Normal CD',kind===2?[['Lower',lim],['Upper',BIG],['σ','√'+num(v,4)],['μ',num(mu,3)]]:[['Lower','−'+BIG],['Upper',lim],['σ','√'+num(v,4)],['μ',num(mu,3)]],'The calculator asks for the standard deviation, not the variance, so type the square root of the variance from part (b). Press <kbd>=</kbd> to read the answer.'),['Answer',T`$Y \sim \mathrm{N}(${num(mu,3)}, ${num(v,4)})$: probability $= ${p4(val)}$`]]};
 }},
 {id:'continuity',name:'Continuity corrections',marks:1,quick:true,gen(r){
  const k=r.int(15,60),kind=r.int(0,3),ops=[['X \\le','Y <',0.5],['X <','Y <',-0.5],['X \\ge','Y >',-0.5],['X >','Y >',0.5]][kind];
  const opt=(o,d)=>T`$\mathrm{P}(${o} ${num(k+d,1)})$`;
  return {q:T`$X \sim \mathrm{B}(n, p)$ is approximated by $Y \sim \mathrm{N}(np, np(1 - p))$. Which probability approximates $\mathrm{P}(${ops[0]} ${k})$?`,a:{type:'mc',options:[opt(ops[1],ops[2]),opt(ops[1],-ops[2]),opt(ops[1],0),opt(ops[1]==='Y <'?'Y >':'Y <',ops[2])],correct:0},
   hint:'Think about which whole numbers are included. Each whole number k covers k − 0.5 to k + 0.5.',steps:[['Correction',`${kind===0||kind===3?`Include up to ${k}`:`Stop before ${k}`}: `+opt(ops[1],ops[2])]]};
 }},
 {id:'mean-test',name:'Hypothesis test for a normal mean',marks:6,booklet:['sampleMean'],gen(r){
  const mu0=r.pick([250,500,750,1000,1500]),s=r.int(4,15),n=r.pick([10,16,20,25,30,36,40,50]),up=r.chance(.5),alpha=r.pick([0.05,0.01,0.1]),se=s/Math.sqrt(n);
  const xbar=+(mu0+(up?1:-1)*se*r.real(0.8,3,2)).toFixed(2),pv=up?1-normCdf(xbar,mu0,se):normCdf(xbar,mu0,se);
  if(Math.abs(pv-alpha)<0.003)return this.gen(r);
  const reject=pv<alpha,lvl=num(alpha*100,0)+'%',claim=up?'the mean has increased':'the mean has decreased';
  return {q:T`The masses of bags of flour, in grams, are normally distributed with standard deviation ${s} g, and the mean is supposed to be ${mu0} g. A random sample of ${n} bags has mean ${xbar} g. Test, at the ${lvl} level, whether ${claim}. (a) Find $\mathrm{P}(\bar{X} ${up?'\\ge':'\\le'} ${xbar})$ assuming $\mathrm{H}_0: \mu = ${mu0}$, to 4 decimal places. (b) State the conclusion.`,
   parts:[{label:'(a)',a:{type:'num',value:pv,tol:0.00015,show:p4(pv)}},{label:'(b)',a:mcFixed([`Reject H₀: there is evidence that ${claim}.`,`Do not reject H₀: there is insufficient evidence that ${claim}.`],reject?`Reject H₀: there is evidence that ${claim}.`:`Do not reject H₀: there is insufficient evidence that ${claim}.`)}],
   hint:'Under H₀, the sample mean is normal with the same mean and variance σ²/n (see the booklet).',
   steps:[['Hypotheses',T`$\mathrm{H}_0: \mu = ${mu0}$, $\mathrm{H}_1: \mu ${up?'>':'<'} ${mu0}$`],['Sample mean',T`$\bar{X} \sim \mathrm{N}\left(${mu0}, \frac{${s}^2}{${n}}\right)$, standard deviation $\frac{${s}}{\sqrt{${n}}} = ${num(se,4)}$`],fx('Distribution','Normal CD',up?[['Lower',xbar],['Upper',BIG],['σ',`${s}÷√${n}`],['μ',mu0]]:[['Lower','−'+BIG],['Upper',xbar],['σ',`${s}÷√${n}`],['μ',mu0]],`Here $\\sigma$ is the standard deviation of the <b>sample mean</b>, $${s}\\div\\sqrt{${n}}$: type it as a fraction. Press <kbd>=</kbd> to read the answer.`),['Probability',T`$\mathrm{P}(\bar{X} ${up?'\\ge':'\\le'} ${xbar}) = ${p4(pv)}$`],['Conclusion',T`$${p4(pv)} ${reject?'<':'>'} ${alpha}$: ${reject?'reject':'do not reject'} $\mathrm{H}_0$. There is ${reject?'':'in'}sufficient evidence at the ${lvl} level that ${claim}.`]]};
 }},
 {id:'facts',name:'Properties of the normal distribution',marks:1,quick:true,gen(r){
  const Q=r.pick(NORMAL_FACTS);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Picture the bell curve: symmetrical about μ, with inflection points one standard deviation either side.',steps:[['Answer',Q.a]]};
 }}
]});
})();
