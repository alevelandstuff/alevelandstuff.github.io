/* Statistics Year 1, chapters 5–7: probability, statistical distributions, hypothesis testing. */
(function(){
'use strict';
const {F,num,sf,fixed,binomPmf,binomCdf}=MX;
const {tableH,p4,mcFixed,sum,fx}=window.MXS;
const T=String.raw;
const d2=v=>+v.toFixed(4);// tidy floating-point sums of probabilities
const show=v=>num(d2(v),4);

/* ======================= 5. Probability ======================= */
function vennSVG(labels,regions,label='Venn diagram'){
 // regions: [A only, both, B only, neither] as display strings
 return MX.diagram({w:340,h:200,label,polys:[{pts:[[8,8],[332,8],[332,192],[8,192]]}],circles:[[132,100,68,'fig-poly none'],[208,100,68,'fig-poly none']],
  text:[[80,36,labels[0]],[260,36,labels[1]],[100,105,regions[0]],[170,105,regions[1]],[240,105,regions[2]],[300,180,regions[3]]]});
}
const pick05=(r,lo,hi)=>r.int(Math.round(lo*20),Math.round(hi*20))/20;
mathsChapter({id:'s1-probability',unit:'stats',year:1,num:5,title:'Probability',blurb:'Venn diagrams, mutually exclusive and independent events, and tree diagrams',spec:'3.1, 3.2',
learn:[
 {t:'note',h:'Events and Venn diagrams',b:T`<p>An <b>event</b> is a set of outcomes. In a Venn diagram, the rectangle is everything that can happen (total probability 1), and each circle is an event.</p><ul><li>$A \cap B$ (“A and B”) is the overlap.</li><li>$A \cup B$ (“A or B or both”) is everything inside either circle.</li><li>$A'$ (“not A”) is everything outside circle $A$.</li></ul><p>Fill in a Venn diagram from the <b>middle outwards</b>: the overlap first, then the rest of each circle, then the outside.</p>`},
 {t:'formula',name:'Complement',book:'pNot'},
 {t:'formula',name:'Addition rule',book:'pUnion'},
 {t:'explore',title:'Venn diagram explorer',params:[{id:'a',label:'P(A only)',min:0,max:0.6,step:0.05,value:0.3},{id:'ab',label:'P(A ∩ B)',min:0,max:0.4,step:0.05,value:0.15},{id:'b',label:'P(B only)',min:0,max:0.6,step:0.05,value:0.2}],view:[0,10,0,6],
  plot:p=>{const out=Math.max(0,1-p.a-p.ab-p.b);return {view:[0,10,0,6],grid:false,axes:false,param:[{x:t=>3.9+2*Math.cos(t),y:t=>3+2.1*Math.sin(t),t:[0,2*Math.PI]},{x:t=>6.1+2*Math.cos(t),y:t=>3+2.1*Math.sin(t),t:[0,2*Math.PI],color:1}],
   segs:[[0.2,0.2,9.8,0.2],[9.8,0.2,9.8,5.8],[9.8,5.8,0.2,5.8],[0.2,5.8,0.2,0.2]],text:[[2.4,5.2,'A'],[7.6,5.2,'B'],[3,2.9,num(p.a,2)],[5,2.9,num(p.ab,2)],[7,2.9,num(p.b,2)],[9.1,0.6,num(out,2)]]};},
  readout:p=>{const A=p.a+p.ab,B=p.b+p.ab,tot=p.a+p.ab+p.b;if(tot>1+1e-9)return 'The probabilities add up to more than 1: reduce one of them.';
   return T`$\mathrm{P}(A) = ${num(A,2)}$, $\mathrm{P}(B) = ${num(B,2)}$<br>$\mathrm{P}(A \cup B) = ${num(tot,2)}$<br>$\mathrm{P}(A)\mathrm{P}(B) = ${num(A*B,4)}$ `+(Math.abs(A*B-p.ab)<1e-9?'= P(A ∩ B): <b>independent</b>':'≠ P(A ∩ B): <b>not independent</b>')+(p.ab===0?'<br><b>Mutually exclusive</b> (no overlap)':'');},
  note:'Try P(A only) = 0.3, P(A ∩ B) = 0.2, P(B only) = 0.2: the events are independent because 0.5 × 0.4 = 0.2.'},
 {t:'note',h:'Mutually exclusive and independent events',b:T`<p><b>Mutually exclusive</b> events cannot happen together: $\mathrm{P}(A \cap B) = 0$, so the circles don’t overlap and $\mathrm{P}(A \cup B) = \mathrm{P}(A) + \mathrm{P}(B)$.</p><p><b>Independent</b> events don’t affect each other. To <b>test</b> for independence, check whether $\mathrm{P}(A \cap B)$ equals $\mathrm{P}(A) \times \mathrm{P}(B)$.</p>`},
 {t:'formula',name:'Independent events',book:'indep'},
 {t:'note',h:'Tree diagrams',b:T`<p>Multiply <b>along</b> the branches to find the probability of a sequence of outcomes; add the results for different routes that give the outcome you want.</p><p>Without replacement, the probabilities on the second set of branches change, because there is one fewer item in the bag.</p>`},
 {t:'trap',b:'“Mutually exclusive” and “independent” are different. Mutually exclusive events with non-zero probabilities can never be independent: if one happens, the other cannot.'},
 {t:'tip',b:'“At least one” is usually quickest as 1 − P(none).'}
],
types:[
 {id:'venn-union',name:'Using the addition rule',marks:3,booklet:['pUnion','pNot'],gen(r){
  const a=pick05(r,0.2,0.6),b=pick05(r,0.15,0.5),c=pick05(r,0.05,Math.min(a,b)-0.05);
  if(a+b-c>0.95)return this.gen(r);
  const u=d2(a+b-c);
  return {q:T`For events $A$ and $B$, $\mathrm{P}(A) = ${a}$, $\mathrm{P}(B) = ${b}$ and $\mathrm{P}(A \cap B) = ${c}$. Find (a) $\mathrm{P}(A \cup B)$, (b) $\mathrm{P}(A' \cap B')$ and (c) $\mathrm{P}(A \cap B')$.`,
   parts:[{label:'(a)',a:{type:'num',value:u,dp:2}},{label:'(b)',a:{type:'num',value:d2(1-u),dp:2}},{label:'(c)',a:{type:'num',value:d2(a-c),dp:2}}],
   hint:'Use the addition rule from the booklet. Drawing a Venn diagram helps with the other parts.',
   steps:[['Addition rule',T`$\mathrm{P}(A \cup B) = ${a} + ${b} - ${c} = ${show(u)}$`],['Neither',T`$\mathrm{P}(A' \cap B') = 1 - ${show(u)} = ${show(1-u)}$`],['A but not B',T`$\mathrm{P}(A \cap B') = ${a} - ${c} = ${show(a-c)}$`]],
   };
 }},
 {id:'venn-read',name:'Finding unknowns in a Venn diagram',marks:3,gen(r){
  const aOnly=pick05(r,0.1,0.35),both=pick05(r,0.05,0.25),bOnly=pick05(r,0.1,0.35),out=d2(1-aOnly-both-bOnly);
  if(out<0.05)return this.gen(r);
  const kind=r.int(0,1);
  if(kind===0){const PA=d2(aOnly+both);
   return {q:T`The Venn diagram shows the probabilities for events $A$ and $B$. Given that $\mathrm{P}(A) = ${PA}$, find (a) $p$ and (b) $q$.`,fig:vennSVG(['A','B'],[String(aOnly),'p',String(bOnly),'q']),
    parts:[{label:'(a) $p =$',a:{type:'num',value:both,dp:2}},{label:'(b) $q =$',a:{type:'num',value:out,dp:2}}],hint:'P(A) is everything inside circle A. All four regions add up to 1.',
    steps:[['Find p',T`$${aOnly} + p = ${PA} \Rightarrow p = ${show(both)}$`],['Find q',T`$q = 1 - ${aOnly} - ${both} - ${bOnly} = ${show(out)}$`]]};}
  const PB=d2(bOnly+both);
  return {q:T`The Venn diagram shows the probabilities for events $A$ and $B$. Find (a) $\mathrm{P}(B)$, (b) $\mathrm{P}(A \cup B)$ and (c) $\mathrm{P}(B')$.`,fig:vennSVG(['A','B'],[String(aOnly),String(both),String(bOnly),String(out)]),
   parts:[{label:'(a)',a:{type:'num',value:PB,dp:2}},{label:'(b)',a:{type:'num',value:d2(aOnly+both+bOnly),dp:2}},{label:'(c)',a:{type:'num',value:d2(1-PB),dp:2}}],hint:'Add up the regions inside each circle.',
   steps:[['P(B)',T`$${both} + ${bOnly} = ${show(PB)}$`],['P(A ∪ B)',T`$${aOnly} + ${both} + ${bOnly} = ${show(aOnly+both+bOnly)}$`],['P(B′)',T`$1 - ${show(PB)} = ${show(1-PB)}$`]]};
 }},
 {id:'mutually-exclusive',name:'Mutually exclusive events',marks:2,booklet:['pNot'],gen(r){
  const a=pick05(r,0.1,0.5),b=pick05(r,0.1,0.45);
  if(a+b>0.95)return this.gen(r);
  return {q:T`Events $A$ and $B$ are mutually exclusive, with $\mathrm{P}(A) = ${a}$ and $\mathrm{P}(B) = ${b}$. Find (a) $\mathrm{P}(A \cup B)$ and (b) $\mathrm{P}(A' \cap B')$.`,
   parts:[{label:'(a)',a:{type:'num',value:d2(a+b),dp:2}},{label:'(b)',a:{type:'num',value:d2(1-a-b),dp:2}}],hint:'Mutually exclusive events can’t happen together, so there is no overlap.',
   steps:[['No overlap',T`$\mathrm{P}(A \cap B) = 0$, so $\mathrm{P}(A \cup B) = ${a} + ${b} = ${show(a+b)}$`],['Neither',T`$1 - ${show(a+b)} = ${show(1-a-b)}$`]]};
 }},
 {id:'independent',name:'Independent events',marks:3,booklet:['indep','pUnion'],gen(r){
  const a=pick05(r,0.2,0.8),b=pick05(r,0.2,0.8),ab=d2(a*b);
  return {q:T`Events $A$ and $B$ are independent, with $\mathrm{P}(A) = ${a}$ and $\mathrm{P}(B) = ${b}$. Find (a) $\mathrm{P}(A \cap B)$ and (b) $\mathrm{P}(A \cup B)$.`,
   parts:[{label:'(a)',a:{type:'num',value:ab,dp:4}},{label:'(b)',a:{type:'num',value:d2(a+b-ab),dp:4}}],hint:'For independent events, multiply. Then use the addition rule.',
   steps:[['Multiply',T`$\mathrm{P}(A \cap B) = ${a} \times ${b} = ${show(ab)}$`],['Addition rule',T`$\mathrm{P}(A \cup B) = ${a} + ${b} - ${show(ab)} = ${show(a+b-ab)}$`]]};
 }},
 {id:'independence-test',name:'Testing for independence',marks:2,quick:true,booklet:['indep'],gen(r){
  const a=pick05(r,0.2,0.8),b=pick05(r,0.2,0.8),indep=r.chance(.5),c=indep?d2(a*b):d2(a*b+r.pick([-0.05,0.05,0.1,-0.1]));
  if(c<=0||c>=Math.min(a,b))return this.gen(r);
  return {q:T`$\mathrm{P}(A) = ${a}$, $\mathrm{P}(B) = ${b}$ and $\mathrm{P}(A \cap B) = ${c}$. Are $A$ and $B$ independent?`,a:mcFixed(['Yes, they are independent','No, they are not independent'],indep?'Yes, they are independent':'No, they are not independent'),
   hint:'Compare P(A) × P(B) with P(A ∩ B).',steps:[['Multiply',T`$\mathrm{P}(A) \times \mathrm{P}(B) = ${a} \times ${b} = ${show(a*b)}$`],['Compare',indep?T`This equals $\mathrm{P}(A \cap B)$, so they are independent.`:T`This is not equal to $\mathrm{P}(A \cap B) = ${c}$, so they are not independent.`]]};
 }},
 {id:'venn-counts',name:'Venn diagrams with frequencies',marks:3,gen(r){
  const both=r.int(2,12),fOnly=r.int(3,15),sOnly=r.int(3,15),neither=r.int(1,10),N=both+fOnly+sOnly+neither,F1=fOnly+both,S1=sOnly+both;
  const [x,y]=r.pick([['French','Spanish'],['football','tennis'],['a cat','a dog']]),verb=x==='a cat'?'own':x==='football'?'play':'study';
  const one=new MX.Frac(fOnly+sOnly,N);
  return {q:`In a group of ${N} students, ${F1} ${verb} ${x}, ${S1} ${verb} ${y} and ${neither} ${verb} neither. (a) How many ${verb} both? (b) A student is chosen at random. Find the probability that they ${verb} exactly one of ${x} and ${y}.`,
   parts:[{label:'(a)',a:{type:'num',value:both}},{label:'(b)',a:{type:'num',value:one.value,show:one.tex(),typed:one.str()}}],hint:'Let x be the number in the overlap and write the other regions in terms of x. All regions add up to the total.',
   steps:[['Overlap',T`$(${F1} - x) + x + (${S1} - x) + ${neither} = ${N} \Rightarrow x = ${both}$`],['Exactly one',T`$${fOnly} + ${sOnly} = ${fOnly+sOnly}$ students, so the probability is $${one.tex()}$`]]};
 }},
 {id:'tree-without',name:'Tree diagrams without replacement',marks:3,gen(r){
  const red=r.int(3,8),blue=r.int(2,7),n=red+blue,kind=r.int(0,2);
  const P=(a,b)=>new MX.Frac(a,b);
  const rr=P(red*(red-1),n*(n-1)),bb=P(blue*(blue-1),n*(n-1)),rb=P(2*red*blue,n*(n-1));
  const [want,ans,work]=kind===0?['both the same colour',rr.add(bb),T`\frac{${red}}{${n}} \times \frac{${red-1}}{${n-1}} + \frac{${blue}}{${n}} \times \frac{${blue-1}}{${n-1}}`]:kind===1?['one of each colour',rb,T`\frac{${red}}{${n}} \times \frac{${blue}}{${n-1}} + \frac{${blue}}{${n}} \times \frac{${red}}{${n-1}}`]:['at least one red',P(1,1).sub(bb),T`1 - \frac{${blue}}{${n}} \times \frac{${blue-1}}{${n-1}}`];
  return {q:`A bag contains ${red} red counters and ${blue} blue counters. Two counters are taken at random, without replacement. Find the probability that they are ${want}.`,
   a:{type:'num',value:ans.value,show:ans.tex(),typed:ans.str()},hint:'Draw a tree diagram. After the first counter is taken, there is one fewer counter in the bag.',
   steps:[['Tree diagram','First counter: red $\\frac{'+red+'}{'+n+'}$, blue $\\frac{'+blue+'}{'+n+'}$. Second counter: out of '+(n-1)+'.'],['Combine routes',T`$${work} = ${ans.tex()}$`]]};
 }},
 {id:'repeated',name:'Repeated independent trials',marks:2,gen(r){
  const p=pick05(r,0.1,0.4),kind=r.int(0,1),ctx=r.pick(['a train is late','it rains','a machine breaks down']);
  if(kind===0){const v=d2(2*p*(1-p));
   return {q:`The probability that ${ctx} on any day is ${p}, independently of other days. Find the probability that ${ctx} on exactly one of two days.`,a:{type:'num',value:v,dp:4},hint:'There are two routes: yes then no, or no then yes.',
    steps:[['Routes',T`$${p} \times ${d2(1-p)} + ${d2(1-p)} \times ${p} = ${show(v)}$`]]};}
  const k=r.int(3,5),v=1-(1-p)**k;
  return {q:`The probability that ${ctx} on any day is ${p}, independently of other days. Find the probability that ${ctx} on at least one of ${k} days, to 4 decimal places.`,a:{type:'num',value:v,dp:4,show:p4(v)},hint:'Find the probability that it never happens first.',
   steps:[['None',T`$\mathrm{P}(\text{none}) = ${d2(1-p)}^${k} = ${p4((1-p)**k)}$`],['At least one',T`$1 - ${p4((1-p)**k)} = ${p4(v)}$`]]};
 }}
]});

/* ======================= 6. Statistical distributions ======================= */
const BINOM_CTX=[
 {one:'a seed of a certain type germinates',s:'seeds',p:[0.2,0.25,0.3,0.4],a:'germinate'},{one:'a basketball player scores a free throw',s:'free throws',p:[0.6,0.7,0.75,0.8],a:'are scored'},
 {one:'a customer at a café buys a coffee',s:'customers',p:[0.1,0.15,0.2,0.35],a:'buy a coffee'},{one:'an egg from a farm is cracked',s:'eggs',p:[0.05,0.1,0.15],a:'are cracked'}
];
const BINOM_CONDITIONS=[
 {q:'Which of these situations can be modelled by a binomial distribution?',a:'The number of sixes when a fair dice is rolled 20 times.',d:['The number of rolls of a dice until the first six.','The total score when a dice is rolled 20 times.','The number of red cards when 5 cards are dealt from a pack without replacement.']},
 {q:'Why can the number of red counters taken from a bag of 5 red and 5 blue, when 4 are taken without replacement, NOT be modelled by a binomial distribution?',a:'The probability of red changes after each counter is taken, so the trials are not independent with a fixed probability.',d:['There are more than two possible outcomes.','The number of trials is not fixed.','The counters are not all the same size.']},
 {q:'Which of these is NOT a condition for a binomial distribution?',a:'The probability of success must be 0.5.',d:['There is a fixed number of trials.','The trials are independent.','Each trial has two outcomes, success or failure.']},
 {q:'A student models the number of days it rains in a week as B(7, 0.3). Which assumption might not be reasonable?',a:'That whether it rains on one day is independent of whether it rains on the next.',d:['That there are 7 days in a week.','That each day either has rain or no rain.','That the number of rainy days is a whole number.']}
];
mathsChapter({id:'s1-distributions',unit:'stats',year:1,num:6,title:'Statistical distributions',blurb:'Discrete random variables, probability distributions and the binomial distribution',spec:'4.1',
learn:[
 {t:'note',h:'Discrete random variables',b:T`<p>A <b>random variable</b> $X$ takes values that depend on chance. Its <b>probability distribution</b> lists every value with its probability, as a table or a function, and the probabilities must add up to 1.</p><p>A <b>discrete uniform</b> distribution has all its probabilities equal, like the score on a fair dice.</p><p>The <b>cumulative distribution function</b> is $\mathrm{F}(x) = \mathrm{P}(X \le x)$.</p>`},
 {t:'note',h:'The binomial distribution',b:T`<p>$X \sim \mathrm{B}(n, p)$ counts the number of successes when there are:</p><ul><li>a fixed number of trials, $n$;</li><li>two outcomes for each trial (success or failure);</li><li>a fixed probability of success, $p$;</li><li>independent trials.</li></ul>`},
 {t:'formula',name:'Binomial distribution',book:'binomDist'},
 {t:'explore',title:'Shape of a binomial distribution',params:[{id:'n',label:'n',min:1,max:40,step:1,value:12},{id:'p',label:'p',min:0.05,max:0.95,step:0.05,value:0.3}],view:[-1,41,0,0.5],
  plot:p=>{const ys=Array.from({length:p.n+1},(_,x)=>binomPmf(p.n,p.p,x)),top=Math.max(...ys)*1.2;return {view:[-0.8,p.n+0.8,0,top],stepX:p.n>20?5:1,stepY:top>0.3?0.1:0.05,xLabel:'x',yLabel:'P(X = x)',rects:ys.map((y,x)=>[x-0.4,x+0.4,0,y])};},
  readout:p=>T`mean $= np = ${num(p.n*p.p,3)}$<br>variance $= np(1 - p) = ${num(p.n*p.p*(1-p.p),3)}$<br>$\mathrm{P}(X \le ${Math.floor(p.n*p.p)}) = ${p4(binomCdf(p.n,p.p,Math.floor(p.n*p.p)))}$`,
  note:'Small p gives a distribution bunched on the left; p = 0.5 is symmetrical.'},
 {t:'note',h:'Cumulative probabilities',b:T`<p>Calculators and the booklet’s tables give $\mathrm{P}(X \le x)$. Rewrite other inequalities in that form (for whole numbers):</p><ul><li>$\mathrm{P}(X < 5) = \mathrm{P}(X \le 4)$</li><li>$\mathrm{P}(X \ge 5) = 1 - \mathrm{P}(X \le 4)$</li><li>$\mathrm{P}(X > 5) = 1 - \mathrm{P}(X \le 5)$</li><li>$\mathrm{P}(3 \le X \le 7) = \mathrm{P}(X \le 7) - \mathrm{P}(X \le 2)$</li></ul>`},
 {t:'trap',b:'Be careful with strict and non-strict inequalities: P(X ≥ 5) needs P(X ≤ 4), not P(X ≤ 5).'},
 {t:'exam',b:'If a question asks you to “state the distribution”, give B(n, p) with the numbers filled in, and say what X counts.'}
],
types:[
 {id:'find-k-table',name:'Finding k in a probability table',marks:3,gen(r){
  const k=r.pick([0.05,0.1,0.15]),coefs=r.shuffle([1,2,3,0,0]).slice(0,4),fixedCount=coefs.filter(c=>c===0).length;
  const used=sum(coefs)*k;if(used>=0.9||fixedCount===0)return this.gen(r);
  let left=d2(1-used);const fixedVals=[];for(let i=0;i<fixedCount;i++){const v=i===fixedCount-1?left:pick05(r,0.05,Math.max(0.05,left-0.05*(fixedCount-i)));fixedVals.push(d2(v));left=d2(left-v);}
  if(fixedVals.some(v=>v<=0))return this.gen(r);
  let fi=0;const probs=coefs.map(c=>c===0?fixedVals[fi++]:d2(c*k)),cells=coefs.map((c,i)=>c===0?String(probs[i]):(c===1?'k':c+'k')),xs=[1,2,3,4];
  const m=r.int(1,3),pGreater=d2(sum(probs.filter((_,i)=>xs[i]>m)));
  return {q:T`The discrete random variable $X$ has the probability distribution shown. Find (a) the value of $k$ and (b) $\mathrm{P}(X > ${m})$.`+tableH([['$x$',...xs],['$\\mathrm{P}(X = x)$',...cells.map(c=>'$'+c+'$')]]),
   parts:[{label:'(a) $k =$',a:{type:'num',value:k,dp:3}},{label:'(b)',a:{type:'num',value:pGreater,dp:3}}],hint:'The probabilities must add up to 1.',
   steps:[['Sum to 1',T`$${cells.join(' + ')} = 1 \Rightarrow ${sum(coefs)}k = ${show(1-sum(fixedVals))} \Rightarrow k = ${k}$`],['Required probability',T`$\mathrm{P}(X > ${m}) = ${m===3?'':probs.filter((_,i)=>xs[i]>m).join(' + ')+' = '}${show(pGreater)}$`]]};
 }},
 {id:'find-k-function',name:'Finding k in a probability function',marks:2,gen(r){
  const kind=r.int(0,2),n=r.int(3,5),xs=Array.from({length:n},(_,i)=>i+1);
  const [fn,vals]=kind===0?[T`kx`,xs]:kind===1?[T`k(x + 1)`,xs.map(x=>x+1)]:[T`kx^2`,xs.map(x=>x*x)];
  const total=sum(vals),k=new MX.Frac(1,total),m=r.int(1,n-1),pm=new MX.Frac(sum(vals.slice(0,m)),total);
  return {q:T`The discrete random variable $X$ has probability function $\mathrm{P}(X = x) = ${fn}$ for $x = ${xs.join(', ')}$. Find (a) the value of $k$ and (b) $\mathrm{P}(X \le ${m})$.`,
   parts:[{label:'(a) $k =$',a:{type:'num',value:k.value,show:k.tex(),typed:k.str()}},{label:'(b)',a:{type:'num',value:pm.value,show:pm.tex(),typed:pm.str()}}],
   hint:'Write out each probability in terms of k and make them add up to 1.',
   steps:[['Sum to 1',T`$${vals.map(v=>v+'k').join(' + ')} = ${total}k = 1 \Rightarrow k = ${k.tex()}$`],['Add',T`$\mathrm{P}(X \le ${m}) = (${vals.slice(0,m).join(' + ')})k = ${pm.tex()}$`]]};
 }},
 {id:'uniform',name:'Discrete uniform distribution',marks:2,quick:true,gen(r){
  const n=r.pick([4,5,6,8,10,12]),a=r.int(2,n-1),kind=r.int(0,1);
  const fr=kind===0?new MX.Frac(n-a,n):new MX.Frac(a-1,n);
  return {q:T`A fair spinner has sides numbered 1 to ${n}. The random variable $X$ is the score when it is spun. Find $\mathrm{P}(X ${kind===0?'>':'<'} ${a})$.`,a:{type:'num',value:fr.value,show:fr.tex(),typed:fr.str()},
   hint:'Each score has the same probability. Count how many scores satisfy the inequality.',steps:[['Count',kind===0?(a+1===n?`Only a score of ${n}.`:`Scores ${a+1} to ${n}: ${n-a} of them.`):(a===2?'Only a score of 1.':`Scores 1 to ${a-1}: ${a-1} of them.`)],['Probability',T`$${fr.tex()}$`]]};
 }},
 {id:'binom-exact',name:'Binomial: P(X = x)',marks:2,booklet:['binomDist'],gen(r){
  const n=r.int(6,20),p=r.pick([0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.6,0.7]),x=r.int(Math.max(1,Math.round(n*p)-3),Math.min(n-1,Math.round(n*p)+3)),v=binomPmf(n,p,x);
  return {q:T`$X \sim \mathrm{B}(${n}, ${p})$. Find $\mathrm{P}(X = ${x})$, giving your answer to 4 decimal places.`,a:{type:'num',value:v,tol:0.00006,show:p4(v)},hint:'Use the binomial probability formula from the booklet.',
   steps:[['Formula',T`$\mathrm{P}(X = ${x}) = \binom{${n}}{${x}}(${p})^{${x}}(${d2(1-p)})^{${n-x}}$`],['Evaluate',T`$= ${MX.nCr(n,x)} \times ${+sf(p**x,4)} \times ${+sf((1-p)**(n-x),4)} = ${p4(v)}$`],fx('Distribution','Binomial PD',[['x',x],['N',n],['p',p]],T`Press <kbd>=</kbd> to read $\mathrm{P}(X = ${x}) = ${p4(v)}$. Use this to check your working.`)]};
 }},
 {id:'binom-cumulative',name:'Binomial: cumulative probabilities',marks:2,gen(r){
  const n=r.pick([10,12,15,20,25,30]),p=r.pick([0.1,0.2,0.25,0.3,0.35,0.4,0.45,0.5]),mu=n*p,x=Math.max(1,Math.round(mu)+r.int(-3,2)),kind=r.int(0,3);
  const [txt,v,work]=kind===0?[T`X \le ${x}`,binomCdf(n,p,x),T`\mathrm{P}(X \le ${x})`]:kind===1?[T`X < ${x}`,binomCdf(n,p,x-1),T`\mathrm{P}(X \le ${x-1})`]:kind===2?[T`X \ge ${x}`,1-binomCdf(n,p,x-1),T`1 - \mathrm{P}(X \le ${x-1})`]:[T`X > ${x}`,1-binomCdf(n,p,x),T`1 - \mathrm{P}(X \le ${x})`];
  return {q:T`$X \sim \mathrm{B}(${n}, ${p})$. Find $\mathrm{P}(${txt})$, giving your answer to 4 decimal places.`,a:{type:'num',value:v,tol:0.00011,show:p4(v)},hint:'Rewrite the probability in terms of P(X ≤ something), then use your calculator or the tables.',
   steps:[['Rewrite',T`$\mathrm{P}(${txt}) = ${work}$`],fx('Distribution','Binomial CD',[['x',kind===0?x:kind===1?x-1:kind===2?x-1:x],['N',n],['p',p]],T`Press <kbd>=</kbd> to read $\mathrm{P}(X \le ${kind===0?x:kind===1?x-1:kind===2?x-1:x})$.${kind>=2?' Then subtract it from 1.':''}`),['Evaluate',T`$= ${p4(v)}$`]]};
 }},
 {id:'binom-between',name:'Binomial: probability of a range',marks:2,gen(r){
  const n=r.pick([10,12,15,20,25,30]),p=r.pick([0.2,0.25,0.3,0.4,0.5]),mu=Math.round(n*p),a=Math.max(1,mu-r.int(1,3)),b=mu+r.int(1,3),incl=[r.chance(.5),r.chance(.5)];
  const lo=incl[0]?a:a+1,hi=incl[1]?b:b-1,v=binomCdf(n,p,hi)-binomCdf(n,p,lo-1);
  return {q:T`$X \sim \mathrm{B}(${n}, ${p})$. Find $\mathrm{P}(${a} ${incl[0]?'\\le':'<'} X ${incl[1]?'\\le':'<'} ${b})$, to 4 decimal places.`,a:{type:'num',value:v,tol:0.00015,show:p4(v)},hint:'Write it as the difference of two cumulative probabilities. Check which end values are included.',
   steps:[['Values included',`$X = ${lo}, …, ${hi}$`],fx('Distribution','Binomial CD',[['x',hi],['N',n],['p',p]],T`Press <kbd>=</kbd> to read $\mathrm{P}(X \le ${hi}) = ${p4(binomCdf(n,p,hi))}$. Repeat with <b>x</b> = ${lo-1} to get $\mathrm{P}(X \le ${lo-1})$, then subtract.`),['Difference',T`$\mathrm{P}(X \le ${hi}) - \mathrm{P}(X \le ${lo-1}) = ${p4(binomCdf(n,p,hi))} - ${p4(binomCdf(n,p,lo-1))} = ${p4(v)}$`]]};
 }},
 {id:'binom-model',name:'Binomial modelling in context',marks:5,booklet:['binomDist'],gen(r){
  const C=r.pick(BINOM_CTX),p=r.pick(C.p),n=r.pick([10,12,15,20,25]),x1=Math.max(1,Math.round(n*p)+r.int(-2,1)),x2=Math.max(1,Math.round(n*p)+r.int(-3,-1)),x3=Math.min(n-1,Math.round(n*p)+r.int(1,3));
  const v1=binomPmf(n,p,x1),v2=binomCdf(n,p,x2),v3=1-binomCdf(n,p,x3);
  return {q:T`The probability that ${C.one} is ${p}. A random sample of ${n} ${C.s} is taken. Find the probability that (a) exactly ${x1} ${C.a}, (b) at most ${x2} ${C.a} and (c) more than ${x3} ${C.a}. Give your answers to 4 decimal places.`,
   parts:[{label:'(a)',a:{type:'num',value:v1,tol:0.00006,show:p4(v1)}},{label:'(b)',a:{type:'num',value:v2,tol:0.00011,show:p4(v2)}},{label:'(c)',a:{type:'num',value:v3,tol:0.00011,show:p4(v3)}}],
   hint:'Define X as the number of '+C.s+' in the sample that '+C.a+', and state its distribution first.',
   steps:[['Distribution',T`$X \sim \mathrm{B}(${n}, ${p})$`],['Exactly',T`$\mathrm{P}(X = ${x1}) = ${p4(v1)}$`],['At most',T`$\mathrm{P}(X \le ${x2}) = ${p4(v2)}$`],['More than',T`$\mathrm{P}(X > ${x3}) = 1 - \mathrm{P}(X \le ${x3}) = ${p4(v3)}$`]]};
 }},
 {id:'binom-find-n',name:'Finding the number of trials',marks:3,gen(r){
  const p=r.pick([0.05,0.1,0.15,0.2,0.25,0.3]),t=r.pick([0.9,0.95,0.99]);
  let n=1;while(1-(1-p)**n<=t)n++;
  return {q:`The probability that a randomly chosen bulb is faulty is ${p}. Find the smallest number of bulbs that must be tested for the probability of finding at least one faulty bulb to be greater than ${t}.`,a:{type:'num',value:n},
   hint:'P(at least one) = 1 − P(none). Set up an inequality and solve it using logarithms, or by trial.',
   steps:[['Inequality',T`$1 - ${d2(1-p)}^n > ${t} \Rightarrow ${d2(1-p)}^n < ${d2(1-t)}$`],['Logs',T`$n > \dfrac{\ln ${d2(1-t)}}{\ln ${d2(1-p)}} = ${num(Math.log(1-t)/Math.log(1-p),3)}$`],['Smallest whole number',T`$n = ${n}$`]]};
 }},
 {id:'binom-conditions',name:'Conditions for a binomial model',marks:1,quick:true,gen(r){
  const Q=r.pick(BINOM_CONDITIONS);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Fixed n, two outcomes, fixed p, independent trials.',steps:[['Answer',Q.a]]};
 }}
]});

/* ======================= 7. Hypothesis testing ======================= */
function criticalLower(n,p,alpha){let c=-1;while(c+1<=n&&binomCdf(n,p,c+1)<=alpha+1e-12)c++;return c;}// largest c with P(X ≤ c) ≤ α (−1 if none)
function criticalUpper(n,p,alpha){let c=n+1;while(c-1>=0&&1-binomCdf(n,p,c-2)<=alpha+1e-12)c--;return c;}// smallest c with P(X ≥ c) ≤ α (n+1 if none)
const HYP_CTX=[
 {s:'A coin is suspected of being biased towards heads.',p0:0.5,dir:'>',x:'the number of heads'},
 {s:'A spinner is supposed to land on red one quarter of the time. Ben thinks it lands on red less often than this.',p0:0.25,dir:'<',x:'the number of times it lands on red'},
 {s:'A company claims that 30% of its customers use its app. A manager believes the true proportion is different.',p0:0.3,dir:'≠',x:'the number of customers who use the app'},
 {s:'A seed company claims that 40% of its seeds produce red flowers. A gardener thinks the proportion is higher.',p0:0.4,dir:'>',x:'the number of red flowers'},
 {s:'In the past, 20% of students failed a driving test first time. An instructor thinks this proportion has fallen.',p0:0.2,dir:'<',x:'the number who fail'},
 {s:'A dice is suspected of being biased, so that it doesn’t show a six with probability one sixth.',p0:'\\frac{1}{6}',dir:'≠',x:'the number of sixes'}
];
const H1TEX={'>':'>','<':'<','≠':'\\ne'};
const CONCEPTS=[
 {q:'What is the significance level of a hypothesis test?',a:'The probability of rejecting the null hypothesis when it is actually true.',d:['The probability that the null hypothesis is true.','The probability that the alternative hypothesis is true.','The value of the test statistic.']},
 {q:'What is the critical region of a hypothesis test?',a:'The set of values of the test statistic that would lead to rejecting the null hypothesis.',d:['The values that would lead to accepting the alternative hypothesis as certain.','The most likely values of the test statistic.','The range of values in the sample.']},
 {q:'What is the actual significance level of a test?',a:'The probability that the test statistic falls in the critical region when the null hypothesis is true.',d:['The significance level stated in the question.','The probability that the null hypothesis is false.','The size of the sample divided by the population.']},
 {q:'In a two-tailed test at the 5% level, how is the significance level split?',a:'2.5% in each tail.',d:['5% in each tail.','5% in the upper tail only.','10% in total.']}
];
mathsChapter({id:'s1-hypothesis',unit:'stats',year:1,num:7,title:'Hypothesis testing',blurb:'Hypotheses, critical regions and binomial tests',spec:'5.1, 5.2',
learn:[
 {t:'note',h:'The language of hypothesis tests',b:T`<ul><li>The <b>null hypothesis</b> $\mathrm{H}_0$ is the claim you assume is true, e.g. $\mathrm{H}_0: p = 0.3$.</li><li>The <b>alternative hypothesis</b> $\mathrm{H}_1$ is what you are looking for evidence of: $p > 0.3$ or $p < 0.3$ (<b>one-tailed</b>), or $p \ne 0.3$ (<b>two-tailed</b>).</li><li>The <b>test statistic</b> is calculated from the sample, e.g. the number of successes $X$, with $X \sim \mathrm{B}(n, p)$ under $\mathrm{H}_0$.</li><li>The <b>significance level</b> $\alpha$ is the probability of rejecting $\mathrm{H}_0$ when it is actually true.</li></ul>`},
 {t:'note',h:'Carrying out a test',b:T`<p><b>Method 1, probability:</b> find the probability of getting a value <b>at least as extreme</b> as the one observed, assuming $\mathrm{H}_0$. If it is less than $\alpha$ (or $\frac{\alpha}{2}$ for a two-tailed test), reject $\mathrm{H}_0$.</p><p><b>Method 2, critical region:</b> find the values that would make you reject $\mathrm{H}_0$. If the observed value is in the critical region, reject $\mathrm{H}_0$.</p><p>The <b>actual significance level</b> is the probability of landing in the critical region when $\mathrm{H}_0$ is true.</p>`},
 {t:'explore',title:'Critical regions for a binomial test',params:[{id:'n',label:'n',min:5,max:50,step:1,value:20},{id:'p',label:'p under H₀',min:0.05,max:0.95,step:0.05,value:0.3},{id:'alpha',label:'significance level (%)',min:1,max:10,step:1,value:5},{id:'tail',label:'tail (0 lower, 1 upper, 2 both)',min:0,max:2,step:1,value:1}],view:[-1,51,0,0.3],
  plot:p=>{const tail=Math.round(p.tail),a=p.alpha/100,ys=Array.from({length:p.n+1},(_,x)=>binomPmf(p.n,p.p,x)),top=Math.max(...ys)*1.25;
   const lo=tail===0?criticalLower(p.n,p.p,a):tail===2?criticalLower(p.n,p.p,a/2):-1,hi=tail===1?criticalUpper(p.n,p.p,a):tail===2?criticalUpper(p.n,p.p,a/2):p.n+1;
   const inCR=x=>x<=lo||x>=hi;
   return {view:[-0.8,p.n+0.8,0,top],stepX:p.n>20?5:1,stepY:top>0.3?0.1:0.05,xLabel:'x',yLabel:'P(X = x)',rects:ys.map((y,x)=>[x-0.4,x+0.4,0,y]).concat(ys.map((y,x)=>inCR(x)?[x-0.4,x+0.4,0,y]:null).filter(Boolean)).concat(ys.map((y,x)=>inCR(x)?[x-0.4,x+0.4,0,y]:null).filter(Boolean))};},
  readout:p=>{const tail=Math.round(p.tail),a=p.alpha/100;let txt='',act=0;
   if(tail===0){const c=criticalLower(p.n,p.p,a);txt=c<0?'no critical region':T`$X \le ${c}$`;act=c<0?0:binomCdf(p.n,p.p,c);}
   else if(tail===1){const c=criticalUpper(p.n,p.p,a);txt=c>p.n?'no critical region':T`$X \ge ${c}$`;act=c>p.n?0:1-binomCdf(p.n,p.p,c-1);}
   else{const c1=criticalLower(p.n,p.p,a/2),c2=criticalUpper(p.n,p.p,a/2);txt=(c1<0?'':T`$X \le ${c1}$`)+(c1>=0&&c2<=p.n?' or ':'')+(c2>p.n?'':T`$X \ge ${c2}$`)||'no critical region';act=(c1<0?0:binomCdf(p.n,p.p,c1))+(c2>p.n?0:1-binomCdf(p.n,p.p,c2-1));}
   return 'Critical region (darker bars): '+txt+T`<br>actual significance level $= ${p4(act)}$`;},
  note:'The darker bars are the critical region. The actual significance level is never more than the level you chose.'},
 {t:'note',h:'Writing the conclusion',b:T`<p>Always conclude in context and without certainty:</p><ul><li>“Reject $\mathrm{H}_0$. There is sufficient evidence, at the 5% level, that the coin is biased towards heads.”</li><li>“Do not reject $\mathrm{H}_0$. There is insufficient evidence, at the 5% level, that the coin is biased towards heads.”</li></ul>`},
 {t:'trap',b:'For “at least as extreme” in the upper tail, find P(X ≥ x), which is 1 − P(X ≤ x − 1). Don’t compare P(X = x) with the significance level.'},
 {t:'exam',b:'Define X and its distribution under H₀, state both hypotheses using p, show the probability or critical region, then conclude in context. Each of these earns marks.'}
],
types:[
 {id:'hypotheses',name:'Writing hypotheses',marks:2,quick:true,gen(r){
  const C=r.pick(HYP_CTX),p=C.p0,opts=['<','>','≠'];
  const make=(h0,dir)=>T`$\mathrm{H}_0: p ${h0} ${p}$, $\mathrm{H}_1: p ${H1TEX[dir]} ${p}$`;
  const others=opts.filter(o=>o!==C.dir).map(o=>make('=',o));
  return {q:C.s+' Which are the correct hypotheses?',a:{type:'mc',options:[make('=',C.dir),...others,T`$\mathrm{H}_0: p ${H1TEX[C.dir]} ${p}$, $\mathrm{H}_1: p = ${p}$`],correct:0},
   hint:'H₀ always uses “=”. H₁ describes what is suspected: higher, lower or just different.',steps:[['Hypotheses',make('=',C.dir)+(C.dir==='≠'?' (two-tailed, because the claim is just “different”).':' (one-tailed).')]]};
 }},
 {id:'test-one-tail',name:'One-tailed binomial test',marks:5,gen(r){
  const up=r.chance(.5),n=r.pick([10,12,15,20,25,30]),p=r.pick([0.2,0.25,0.3,0.35,0.4,0.5]),alpha=r.pick([0.05,0.1,0.01]),mu=n*p;
  const x=up?Math.min(n,Math.round(mu)+r.int(2,6)):Math.max(0,Math.round(mu)-r.int(2,6));
  const pv=up?1-binomCdf(n,p,x-1):binomCdf(n,p,x);
  if(Math.abs(pv-alpha)<0.003||(up?x<=mu:x>=mu))return this.gen(r);
  const reject=pv<alpha,lvl=num(alpha*100,0)+'%',ctx=up?'the proportion has increased':'the proportion has decreased';
  return {q:T`In the past, ${num(p*100,0)}% of a factory’s components needed adjusting. After a change in process, a manager tests whether ${ctx}. In a random sample of ${n} components, ${x} needed adjusting. Using $\mathrm{H}_0: p = ${p}$ and $\mathrm{H}_1: p ${up?'>':'<'} ${p}$ at the ${lvl} level: (a) find the probability of a result at least as extreme as this if $\mathrm{H}_0$ is true; (b) state the conclusion.`,
   parts:[{label:'(a)',a:{type:'num',value:pv,tol:0.00011,show:p4(pv)}},{label:'(b)',a:mcFixed([`Reject H₀: there is sufficient evidence that ${ctx}.`,`Do not reject H₀: there is insufficient evidence that ${ctx}.`],reject?`Reject H₀: there is sufficient evidence that ${ctx}.`:`Do not reject H₀: there is insufficient evidence that ${ctx}.`)}],
   hint:`Under H₀, X ~ B(${n}, ${p}). “At least as extreme” means P(X ${up?'≥':'≤'} ${x}). Compare it with the significance level.`,
   steps:[['Model',T`$X \sim \mathrm{B}(${n}, ${p})$ under $\mathrm{H}_0$`],['Probability',up?T`$\mathrm{P}(X \ge ${x}) = 1 - \mathrm{P}(X \le ${x-1}) = ${p4(pv)}$`:T`$\mathrm{P}(X \le ${x}) = ${p4(pv)}$`],['Compare',T`$${p4(pv)} ${reject?'<':'>'} ${alpha}$, so ${reject?'reject':'do not reject'} $\mathrm{H}_0$.`],['Conclusion',`There is ${reject?'sufficient':'insufficient'} evidence at the ${lvl} level that ${ctx}.`]]};
 }},
 {id:'critical-region',name:'Finding a critical region',marks:4,gen(r){
  const up=r.chance(.5),n=r.pick([10,12,15,20,25,30,40]),p=r.pick([0.1,0.2,0.25,0.3,0.35,0.4,0.45,0.5]),alpha=r.pick([0.05,0.1,0.01]);
  const c=up?criticalUpper(n,p,alpha):criticalLower(n,p,alpha);
  if(up?c>n:c<0)return this.gen(r);
  const act=up?1-binomCdf(n,p,c-1):binomCdf(n,p,c),lvl=num(alpha*100,0)+'%';
  const near=up?T`$\mathrm{P}(X \ge ${c}) = ${p4(act)}$ but $\mathrm{P}(X \ge ${c-1}) = ${p4(1-binomCdf(n,p,c-2))}$`:T`$\mathrm{P}(X \le ${c}) = ${p4(act)}$ but $\mathrm{P}(X \le ${c+1}) = ${p4(binomCdf(n,p,c+1))}$`;
  return {q:T`A test of $\mathrm{H}_0: p = ${p}$ against $\mathrm{H}_1: p ${up?'>':'<'} ${p}$ is carried out using a sample of size ${n}, at the ${lvl} level. (a) Find the critical value $c$, where the critical region is $X ${up?'\\ge':'\\le'} c$. (b) Find the actual significance level of the test.`,
   parts:[{label:'(a) $c =$',a:{type:'num',value:c}},{label:'(b)',a:{type:'num',value:act,tol:0.00011,show:p4(act)}}],
   hint:`Under H₀, X ~ B(${n}, ${p}). Look for the ${up?'smallest c with P(X ≥ c)':'largest c with P(X ≤ c)'} no bigger than ${alpha}.`,
   steps:[['Model',T`$X \sim \mathrm{B}(${n}, ${p})$ under $\mathrm{H}_0$`],['Search the tail',near],['Critical region',T`$X ${up?'\\ge':'\\le'} ${c}$`],['Actual significance level',T`$${p4(act)}$`]]};
 }},
 {id:'two-tailed',name:'Two-tailed critical regions',marks:5,gen(r){
  const n=r.pick([15,20,25,30,40,50]),p=r.pick([0.2,0.25,0.3,0.35,0.4,0.45,0.5]),alpha=r.pick([0.05,0.1]);
  const c1=criticalLower(n,p,alpha/2),c2=criticalUpper(n,p,alpha/2);
  if(c1<0||c2>n)return this.gen(r);
  const a1=binomCdf(n,p,c1),a2=1-binomCdf(n,p,c2-1),act=a1+a2,lvl=num(alpha*100,0)+'%';
  return {q:T`A test of $\mathrm{H}_0: p = ${p}$ against $\mathrm{H}_1: p \ne ${p}$ uses a sample of size ${n}, at the ${lvl} level. The probability in each tail should be as close as possible to, but not more than, ${num(alpha*50,1)}%. The critical region is $X \le a$ or $X \ge b$. Find (a) $a$, (b) $b$ and (c) the actual significance level.`,
   parts:[{label:'(a) $a =$',a:{type:'num',value:c1}},{label:'(b) $b =$',a:{type:'num',value:c2}},{label:'(c)',a:{type:'num',value:act,tol:0.0002,show:p4(act)}}],
   hint:`Under H₀, X ~ B(${n}, ${p}). Each tail gets half of ${alpha}.`,
   steps:[['Model',T`$X \sim \mathrm{B}(${n}, ${p})$; each tail $\le ${alpha/2}$`],['Lower tail',T`$\mathrm{P}(X \le ${c1}) = ${p4(a1)}$, $\mathrm{P}(X \le ${c1+1}) = ${p4(binomCdf(n,p,c1+1))}$, so $a = ${c1}$`],['Upper tail',T`$\mathrm{P}(X \ge ${c2}) = ${p4(a2)}$, $\mathrm{P}(X \ge ${c2-1}) = ${p4(1-binomCdf(n,p,c2-2))}$, so $b = ${c2}$`],['Actual significance level',T`$${p4(a1)} + ${p4(a2)} = ${p4(act)}$`]]};
 }},
 {id:'conclusion',name:'Writing a conclusion',marks:1,quick:true,gen(r){
  const alpha=r.pick([0.05,0.1,0.01]),pv=+(r.chance(.5)?alpha*r.real(0.1,0.8,2):alpha*r.real(1.3,4,2)).toFixed(4),reject=pv<alpha,lvl=num(alpha*100,0)+'%';
  const claim=r.pick(['the coin is biased towards heads','the new drug is more effective','the proportion of late trains has increased']);
  return {q:T`In a one-tailed test at the ${lvl} level, the probability of a result at least as extreme as the one observed, assuming $\mathrm{H}_0$, is ${pv}. The alternative hypothesis is that ${claim}. Which is the correct conclusion?`,
   a:{type:'mc',options:[reject?`There is sufficient evidence at the ${lvl} level that ${claim}.`:`There is insufficient evidence at the ${lvl} level that ${claim}.`,reject?`There is insufficient evidence at the ${lvl} level that ${claim}.`:`There is sufficient evidence at the ${lvl} level that ${claim}.`,`This proves that ${claim}.`,`This proves that H₀ is true.`],correct:0},
   hint:'Compare the probability with the significance level, and never claim proof.',steps:[['Compare',T`$${pv} ${reject?'<':'>'} ${alpha}$, so ${reject?'reject':'do not reject'} $\mathrm{H}_0$.`]]};
 }},
 {id:'concepts',name:'Key terms',marks:1,quick:true,gen(r){
  const Q=r.pick(CONCEPTS);
  return {q:Q.q,a:{type:'mc',options:[Q.a,...Q.d],correct:0},hint:'Think about what happens when H₀ is true.',steps:[['Answer',Q.a]]};
 }}
]});
})();
