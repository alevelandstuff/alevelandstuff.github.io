/* Pure Year 1, chapters 1–4: algebraic expressions, quadratics, equations & inequalities, graphs & transformations. */
(function(){
'use strict';
const {F,num,terms,poly,sg,lin,surdTex,gcd}=MX;
const T=String.raw;
// Polynomial helpers (coefficients highest power first)
const pmul=(a,b)=>{const o=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>{o[i+j]+=x*y;}));return o;};
const pstr=(cs,v='x')=>cs.map((c,i)=>'('+c+')*'+v+'^'+(cs.length-1-i)).join('+');
const br=(a,b,v='x')=>'('+terms([[a,v],[b,'']])+')';            // (ax + b)
const root=r=>'('+lin(-r)+')';                                    // (x - r)
const fr=(n,d=1)=>F(n,d).tex();
const xp=n=>n===1?'x':'x^{'+n+'}';
const ineqWord={'<':'<','>':'>','<=':'\\le','>=':'\\ge'};

/* ======================= 1. Algebraic expressions ======================= */
mathsChapter({id:'p1-algebra',unit:'pure1',year:1,num:1,title:'Algebraic expressions',blurb:'Index laws, expanding, factorising and surds',spec:'2.1, 2.2',
learn:[
 {t:'note',h:'Index laws',b:T`<p>An <b>index</b> (power) tells you how many times a base is multiplied by itself. Three laws do almost all the work. You must learn them: they are <b>not</b> in the formula booklet.</p>`},
 {t:'formula',name:'Multiplying: add the indices',tex:T`a^m \times a^n = a^{m+n}`,mem:true},
 {t:'formula',name:'Dividing: subtract the indices',tex:T`a^m \div a^n = a^{m-n}`,mem:true},
 {t:'formula',name:'Power of a power: multiply the indices',tex:T`(a^m)^n = a^{mn}`,mem:true},
 {t:'trap',b:T`$(3x^2)^3$ is $27x^6$, not $3x^6$. The power applies to the number in the bracket too.`},
 {t:'note',h:'Negative and fractional indices',b:T`<p>A negative index means “one over”. A fractional index means a root. Do roots first: the numbers stay small.</p><p>$$8^{\frac{2}{3}} = \left(\sqrt[3]{8}\right)^2 = 2^2 = 4 \qquad 16^{-\frac{1}{2}} = \frac{1}{\sqrt{16}} = \frac{1}{4}$$</p>`},
 {t:'formula',name:'Negative index',tex:T`a^{-n} = \frac{1}{a^n}`,mem:true},
 {t:'formula',name:'Fractional index',tex:T`a^{\frac{m}{n}} = \sqrt[n]{a^m} = \left(\sqrt[n]{a}\right)^m`,mem:true},
 {t:'tip',b:T`To solve something like $9^x = 27^{x-1}$, write both sides as powers of the same base ($3^{2x} = 3^{3x-3}$), then set the indices equal.`},
 {t:'explore',title:'Powers of x',params:[{id:'n',label:'index n',min:-2,max:3,step:0.5,value:2}],view:[-3,3,-3,5],
  plot:p=>({fns:[{f:x=>{const n=p.n;if(x<0&&!Number.isInteger(n))return NaN;if(x===0&&n<0)return NaN;return Math.pow(x,n);}}],pts:[[1,1,'(1, 1)']]}),
  readout:p=>T`$y = x^{${num(p.n,1)}}$`+(p.n<0?' · negative index: $y = \\frac{1}{x^{'+num(-p.n,1)+'}}$':'')+(!Number.isInteger(p.n)?' · fractional index: a root, so only $x \\ge 0$':''),
  note:'Every curve y = xⁿ goes through (1, 1). Negative powers flip to “one over”.'},
 {t:'note',h:'Expanding and factorising',b:T`<p>To expand three brackets, multiply two of them first, then multiply the result by the third. Collect like terms at each stage.</p><p>Factorising is the reverse. Always look for a <b>common factor</b> first, then a quadratic, then a <b>difference of two squares</b>: $a^2 - b^2 = (a - b)(a + b)$.</p>`},
 {t:'exam',b:T`“Factorise <b>fully</b>” means keep going until no bracket can be factorised further: $x^3 - 9x = x(x^2 - 9) = x(x - 3)(x + 3)$.`},
 {t:'note',h:'Surds',b:T`<p>A surd is an irrational root such as $\sqrt{2}$. Simplify by pulling out square factors: $\sqrt{48} = \sqrt{16}\sqrt{3} = 4\sqrt{3}$.</p><ul><li>$\sqrt{ab} = \sqrt{a}\sqrt{b}$ and $\sqrt{\frac{a}{b}} = \frac{\sqrt{a}}{\sqrt{b}}$</li><li>Only like surds add: $4\sqrt{3} + 2\sqrt{3} = 6\sqrt{3}$</li><li><b>Rationalising</b> removes a surd from a denominator. For $\frac{1}{a + \sqrt{b}}$ multiply top and bottom by $a - \sqrt{b}$: the bottom becomes $a^2 - b$.</li></ul>`}
],
types:[
 {id:'index-simplify',name:'Simplify with index laws',marks:3,gen(r){
  const c=r.pick([2,3]),p=r.int(2,4),d=r.int(2,5);let q;do q=r.int(-3,3);while(q===0);
  const top=c*c*d,divs=[];for(let k=2;k<top;k++)if(top%k===0)divs.push(k);
  const e=r.pick(divs),s=r.int(1,4),k=top/e;let pw=2*p+q-s;if(pw===0){return this.gen(r);}
  return {q:T`Simplify fully $\dfrac{(${c}x^{${p}})^2 \times ${d}x^{${q}}}{${e}x^{${s}}}$`,
   a:{type:'expr',expr:k+'*x^('+pw+')',show:(k===1?'':k)+xp(pw)},
   hint:T`Deal with the bracket first: square the number <i>and</i> double the index. Then multiply numbers and add indices; divide numbers and subtract indices.`,
   steps:[['Square the bracket',T`$(${c}x^{${p}})^2 = ${c*c}x^{${2*p}}$`],['Multiply the top',T`$${c*c}x^{${2*p}} \times ${d}x^{${q}} = ${top}x^{${2*p+q}}$ (multiply numbers, add indices)`],['Divide by the bottom',T`$${top} \div ${e} = ${k}$ and $x^{${2*p+q}} \div x^{${s}} = ${xp(pw)}$ (subtract indices)`],['Answer',T`$${k===1?'':k}${xp(pw)}$`]]};
 }},
 {id:'index-evaluate',name:'Negative and fractional indices',marks:2,quick:true,gen(r){
  const n=r.pick([2,3]),m=r.pick(n===2?[1,3]:[1,2,4]),neg=r.chance(.6),frac=r.chance(.3);
  let num_,den;
  if(frac){const a=r.pick([1,2,3]),b=r.pick([2,3,4,5].filter(x=>x!==a&&gcd(x,a)===1));num_=a;den=b;}else{num_=r.pick(n===2?[2,3,4,5,6,7]:[2,3,4,5]);den=1;}
  const baseTex=den===1?String(num_**n):T`\left(\frac{${num_**n}}{${den**n}}\right)`;
  const exp=(neg?'-':'')+T`\frac{${m}}{${n}}`;
  const rootTex=den===1?String(num_):T`\frac{${num_}}{${den}}`;
  const val=neg?F(den**m,num_**m):F(num_**m,den**m);
  return {q:T`Evaluate $${baseTex}^{${exp}}$, giving an exact answer.`,a:{type:'num',value:val.value,show:val.tex()},
   hint:T`The denominator of the index is the root; the numerator is the power. A minus sign means take the reciprocal.`,
   steps:[...(neg?[['Deal with the minus sign',T`A negative index means the reciprocal: $${baseTex}^{${exp}} = ${den===1?T`\frac{1}{${num_**n}^{\frac{${m}}{${n}}}}`:T`\left(\frac{${den**n}}{${num_**n}}\right)^{\frac{${m}}{${n}}}`}$`]]:[]),
    ['Take the root first',T`The ${n===2?'square':'cube'} root of $${neg&&den!==1?T`\frac{${den**n}}{${num_**n}}`:baseTex.replace(/\\left\(|\\right\)/g,'')}$ is $${neg&&den!==1?T`\frac{${den}}{${num_}}`:rootTex}$`],
    ['Then raise to the power '+m,T`$= ${val.tex()}$`]]};
 }},
 {id:'index-solve',name:'Solve using a common base',marks:3,gen(r){
  const g=r.pick([2,3]),pw=g===2?[1,2,3,4,5]:[1,2,3];let al,be;do{al=r.pick(pw);be=r.pick(pw);}while(al===be);
  let p,q,x;do{p=r.int(-3,3);q=r.int(-3,3);x=F(be*q-al*p,al-be);}while(p===q||x.d>2);
  const side=(e,c)=>T`${g**e}^{${c===0?'x':'x '+sg(c)}}`,ix=(m,c)=>m===1?lin(c):c===0?m+'x':m+'('+lin(c)+')';
  return {q:T`Solve $${side(al,p)} = ${side(be,q)}$`,a:{type:'num',value:x.value,show:x.tex(),pre:'$x =$'},
   hint:T`Write both sides as powers of ${g}, then the indices must be equal.`,
   steps:[['Use the same base',T`$${g**al} = ${g}^{${al}}$ and $${g**be} = ${g}^{${be}}$, so the equation is $${g}^{${ix(al,p)}} = ${g}^{${ix(be,q)}}$`],
    ['Equate the indices',T`$${ix(al,p)} = ${ix(be,q)}$, so $${terms([[al,'x'],[al*p,'']])} = ${terms([[be,'x'],[be*q,'']])}$`],
    ['Solve',T`$${terms([[al-be,'x']])} = ${be*q-al*p}$, so $x = ${x.tex()}$`]]};
 }},
 {id:'expand-triple',name:'Expand three brackets',marks:3,gen(r){
  const a=r.pick([1,1,2,3]),b=r.nz(-5,5),c=r.nz(-5,5),d=r.nz(-5,5);
  const A=[a,b],B=[1,c],C=[1,d],AB=pmul(A,B),ABC=pmul(AB,C);
  return {q:T`Expand and simplify $${br(a,b)}${br(1,c)}${br(1,d)}$`,a:{type:'expr',expr:pstr(ABC),show:poly(ABC)},
   hint:T`Multiply the first two brackets together, then multiply each term of that answer by the last bracket.`,
   steps:[['Multiply the first two brackets',T`$${br(a,b)}${br(1,c)} = ${poly(AB)}$`],['Multiply by the third bracket',T`$(${poly(AB)})${br(1,d)}$: multiply every term by $x$, then every term by $${d}$`],['Collect like terms',T`$${poly(ABC)}$`]]};
 }},
 {id:'factorise',name:'Factorise fully',marks:2,quick:true,gen(r){
  const kind=r.int(0,2);
  if(kind===0){const k=r.int(2,7),m=r.pick([1,1,2]);const ex=[m,0,-m*k*k,0];
   return {q:T`Factorise fully $${poly(ex)}$`,a:{type:'expr',expr:pstr(ex),factors:3,show:(m>1?m:'')+T`x(x - ${k})(x + ${k})`,typed:(m>1?m:'')+`x(x-${k})(x+${k})`},hint:T`Take out the common factor first, then look for a difference of two squares.`,
    steps:[['Common factor',T`$${poly(ex)} = ${m>1?m:''}x(x^2 - ${k*k})$`],['Difference of two squares',T`$x^2 - ${k*k} = (x - ${k})(x + ${k})$`],['Answer',T`$${m>1?m:''}x(x - ${k})(x + ${k})$`]]};}
  if(kind===1){const a=r.pick([2,3,5]),b=r.nz(-5,5),c=r.nz(-5,5);if(gcd(a,Math.abs(b))!==1)return this.gen(r);const ex=pmul([a,b],[1,c]);
   return {q:T`Factorise $${poly(ex)}$`,a:{type:'expr',expr:pstr(ex),factors:2,show:br(a,b)+br(1,c),typed:`(${a}x+(${b}))(x+(${c}))`},hint:T`Find two numbers that multiply to $${ex[0]}\times${ex[2]} = ${ex[0]*ex[2]}$ and add to $${ex[1]}$, then split the middle term.`,
    steps:[['Multiply a × c',T`$${ex[0]} \times ${ex[2]} = ${ex[0]*ex[2]}$. Two numbers that multiply to $${ex[0]*ex[2]}$ and add to $${ex[1]}$: $${a*c}$ and $${b}$`],['Split the middle term',T`$${ex[0]}x^2 ${sg(a*c,'x')} ${sg(b,'x')} ${sg(ex[2])}$`],['Factorise in pairs',T`$${a}x(${lin(c)}) ${sg(b)}(${lin(c)}) = ${br(a,b)}${br(1,c)}$`]]};}
  const p=r.nz(-6,6);let q;do q=r.nz(-6,6);while(q===p||q===-p);const ex=[1,-(p+q),p*q,0];
  return {q:T`Factorise fully $${poly(ex)}$`,a:{type:'expr',expr:pstr(ex),factors:3,show:'x'+root(p)+root(q),typed:`x(x-(${p}))(x-(${q}))`},hint:T`Every term contains $x$. Take it out, then factorise the quadratic that’s left.`,
   steps:[['Common factor of x',T`$x(${poly([1,-(p+q),p*q])})$`],['Factorise the quadratic',T`Two numbers multiplying to $${p*q}$ and adding to $${-(p+q)}$: $${-p}$ and $${-q}$`],['Answer',T`$x${root(p)}${root(q)}$`]]};
 }},
 {id:'surd-simplify',name:'Simplify and add surds',marks:2,quick:true,gen(r){
  const n=r.pick([2,3,5,6,7]),k=r.int(2,3),cs=r.distinct(k,1,5),signs=cs.map((_,i)=>i===0?1:r.sign());
  const total=cs.reduce((s,c,i)=>s+signs[i]*c,0);if(total===0)return this.gen(r);
  const expr=cs.map((c,i)=>(i?(signs[i]>0?' + ':' - '):'')+T`\sqrt{${c*c*n}}`).join('');
  return {q:T`Simplify $${expr}$, giving your answer in the form $k\sqrt{${n}}$`,a:{type:'num',value:total,pre:'$k =$',show:String(total)},
   hint:T`Write each surd as (a square number) × ${n} and take the square root of the square part.`,
   steps:[['Find square factors',cs.map(c=>T`$\sqrt{${c*c*n}} = \sqrt{${c*c}}\sqrt{${n}} = ${surdTex(c,n)}$`).join('<br>')],['Collect like surds',T`$${cs.map((c,i)=>(i?(signs[i]>0?' + ':' - '):'')+surdTex(c,n)).join('')} = ${surdTex(total,n)}$`],['Answer','$k = '+total+'$']]};
 }},
 {id:'rationalise',name:'Rationalise the denominator',marks:3,gen(r){
  const c=r.pick([2,3,5,6,7,10,11]);let b;do b=r.int(1,4);while(b*b===c);
  const d=b*b-c,a=Math.abs(d)*r.int(1,3),plus=r.chance(.5);
  const P=F(a*b,d),Q=F(plus?-a:a,d);
  return {q:T`Write $\dfrac{${a}}{${b} ${plus?'+':'-'} \sqrt{${c}}}$ in the form $p + q\sqrt{${c}}$, where $p$ and $q$ are integers.`,
   parts:[{label:'$p =$',a:{type:'num',value:P.value,show:P.tex()}},{label:'$q =$',a:{type:'num',value:Q.value,show:Q.tex()}}],
   hint:T`Multiply the top and bottom by $${b} ${plus?'-':'+'} \sqrt{${c}}$. The bottom becomes a difference of two squares.`,
   steps:[['Multiply by the conjugate',T`$\dfrac{${a}}{${b} ${plus?'+':'-'} \sqrt{${c}}} \times \dfrac{${b} ${plus?'-':'+'} \sqrt{${c}}}{${b} ${plus?'-':'+'} \sqrt{${c}}}$`],
    ['Simplify the denominator',T`$(${b})^2 - (\sqrt{${c}})^2 = ${b*b} - ${c} = ${d}$`],
    ['Simplify',T`$\dfrac{${a*b} ${plus?'-':'+'} ${a}\sqrt{${c}}}{${d}} = ${P.tex()} ${Q.value<0?'-':'+'} ${Math.abs(Q.value)===1?'':Math.abs(Q.value)}\sqrt{${c}}$`],['Read off p and q',T`$p = ${P.tex()},\ q = ${Q.tex()}$`]]};
 }},
 {id:'surd-expand',name:'Expand brackets with surds',marks:2,gen(r){
  const n=r.pick([2,3,5,7]),a=r.int(1,6),b=r.int(1,6),sq=r.chance(.35);
  if(sq){const P=a*a+b*b*n,Q=2*a*b;
   return {q:T`Expand and simplify $(${a} + ${surdTex(b,n)})^2$, giving your answer in the form $p + q\sqrt{${n}}$.`,parts:[{label:'$p =$',a:{type:'num',value:P}},{label:'$q =$',a:{type:'num',value:Q}}],
    hint:T`Write it as $(${a} + ${surdTex(b,n)})(${a} + ${surdTex(b,n)})$ and multiply out all four terms. Remember $\sqrt{${n}} \times \sqrt{${n}} = ${n}$.`,
    steps:[['Four terms',T`$${a*a} + ${a*b}\sqrt{${n}} + ${a*b}\sqrt{${n}} + ${b*b}\times${n}$`],['Collect',T`$${P} + ${Q}\sqrt{${n}}$`]]};}
  const P=a*b-n,Q=b-a;
  return {q:T`Expand and simplify $(${a} + \sqrt{${n}})(${b} - \sqrt{${n}})$, giving your answer in the form $p + q\sqrt{${n}}$.`,parts:[{label:'$p =$',a:{type:'num',value:P}},{label:'$q =$',a:{type:'num',value:Q}}],
   hint:T`Multiply out all four terms. $\sqrt{${n}} \times \sqrt{${n}} = ${n}$.`,
   steps:[['Four terms',T`$${a*b} - ${a}\sqrt{${n}} + ${b}\sqrt{${n}} - ${n}$`],['Collect',T`$${P} ${sg(Q)}\sqrt{${n}}$`.replace('+ 1\\sqrt','+ \\sqrt').replace('- 1\\sqrt','- \\sqrt')],['Read off',T`$p = ${P},\ q = ${Q}$`]]};
 }}
]});

/* ======================= 2. Quadratics ======================= */
mathsChapter({id:'p1-quadratics',unit:'pure1',year:1,num:2,title:'Quadratics',blurb:'Solving, completing the square, the discriminant',spec:'2.3',
learn:[
 {t:'note',h:'Three ways to solve a quadratic',b:T`<p>Rearrange to $ax^2 + bx + c = 0$ first. Then:</p><ol><li><b>Factorise</b> if you can spot the factors: each bracket gives a root.</li><li><b>Complete the square</b>: write it as $a(x + p)^2 + q$ and rearrange.</li><li><b>Use the quadratic formula</b>: always works. Not in the booklet, so learn it.</li></ol>`},
 {t:'formula',name:'Quadratic formula',tex:T`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`,mem:true},
 {t:'note',h:'Completing the square',b:T`<p>Halve the coefficient of $x$ to get the number in the bracket, then subtract its square:</p><p>$$x^2 + 6x + 11 = (x + 3)^2 - 9 + 11 = (x + 3)^2 + 2$$</p><p>If $a \ne 1$, take $a$ out of the $x^2$ and $x$ terms first: $2x^2 + 12x + 5 = 2(x^2 + 6x) + 5 = 2(x + 3)^2 - 13$.</p><p>The completed square gives the <b>turning point</b>: $y = a(x + p)^2 + q$ has its vertex at $(-p, q)$.</p>`},
 {t:'note',h:'The discriminant',b:T`<p>The part under the square root, $b^2 - 4ac$, tells you how many real roots there are.</p><table><tr><th>$b^2 - 4ac$</th><th>Roots</th><th>Graph</th></tr><tr><td>$> 0$</td><td>two distinct real roots</td><td>crosses the $x$-axis twice</td></tr><tr><td>$= 0$</td><td>one repeated root</td><td>touches the $x$-axis</td></tr><tr><td>$< 0$</td><td>no real roots</td><td>never meets the $x$-axis</td></tr></table>`},
 {t:'formula',name:'Discriminant',tex:T`b^2 - 4ac`,mem:true},
 {t:'explore',title:'Shape a parabola',params:[{id:'a',label:'a',min:-3,max:3,step:0.5,value:1},{id:'b',label:'b',min:-6,max:6,step:1,value:-2},{id:'c',label:'c',min:-6,max:6,step:1,value:-3}],view:[-8,8,-10,10],
  plot:p=>{const {a,b,c}=p;const pts=[];if(a!==0){const D=b*b-4*a*c;if(D>=0){pts.push([(-b-Math.sqrt(D))/(2*a),0,'']);if(D>0)pts.push([(-b+Math.sqrt(D))/(2*a),0,'']);}pts.push([-b/(2*a),c-b*b/(4*a),'vertex']);}pts.push([0,c,'']);return {fns:[x=>a*x*x+b*x+c],pts};},
  readout:p=>{const {a,b,c}=p;const D=b*b-4*a*c;return T`$y = ${poly([a,b,c])}$<br>$b^2 - 4ac = ${num(D,2)}$ → `+(a===0?'not a quadratic!':D>0?'two real roots':D===0?'one repeated root':'no real roots');},
  note:'Watch the discriminant change sign exactly when the curve stops crossing the x-axis.'},
 {t:'note',h:'Hidden quadratics',b:T`<p>Some equations are quadratics in disguise. In $x^4 - 13x^2 + 36 = 0$ let $u = x^2$: $u^2 - 13u + 36 = 0$. In $x - 5\sqrt{x} + 6 = 0$ let $u = \sqrt{x}$. Solve for $u$, then go back to $x$.</p>`},
 {t:'trap',b:T`With $x^4 - 13x^2 + 36 = 0$ you get $x^2 = 4$ or $9$. That gives <b>four</b> answers, $\pm 2$ and $\pm 3$. Don’t forget the negatives.`}
],
types:[
 {id:'solve-factorise',name:'Solve by factorising',marks:3,quick:true,gen(r){
  const a=r.pick([1,1,1,2,3]),p=r.nz(-7,7);let q;do q=r.nz(-7,7);while(q===p);
  const cs=pmul([a,-a*p],[1,-q]),roots=[p,q];
  return {q:T`Solve $${poly(cs)} = 0$`,a:{type:'list',values:roots,show:T`x = ${p},\ x = ${q}`},
   hint:a>1?T`Every term is divisible by $${a}$. Divide through by $${a}$ first, then factorise.`:T`Look for two numbers that multiply to give $${cs[2]}$ and add to give $${cs[1]}$.`,
   steps:[...(a>1?[['Divide by '+a,T`$${poly([1,-(p+q),p*q])} = 0$`]]:[]),['Factorise',T`$${poly([1,-(p+q),p*q])} = ${root(p)}${root(q)}$`],['Set each bracket to zero',T`$x ${sg(-p)} = 0$ or $x ${sg(-q)} = 0$`],['Solutions',T`$x = ${p}$ or $x = ${q}$`]]};
 }},
 {id:'formula',name:'Quadratic formula (3 s.f.)',marks:3,gen(r){
  const a=r.pick([1,2,3]),b=r.nz(-9,9),c=r.nz(-9,9),D=b*b-4*a*c;
  if(D<=0||Number.isInteger(Math.sqrt(D)))return this.gen(r);
  const x1=(-b+Math.sqrt(D))/(2*a),x2=(-b-Math.sqrt(D))/(2*a);
  return {q:T`Solve $${poly([a,b,c])} = 0$, giving your answers to 3 significant figures.`,a:{type:'list',values:[x1,x2],show:T`x = ${MX.sf(x1,3)},\ x = ${MX.sf(x2,3)}`},
   hint:T`It doesn’t factorise. Use the quadratic formula with $a = ${a}$, $b = ${b}$, $c = ${c}$.`,
   steps:[['Identify a, b and c',T`$a = ${a},\ b = ${b},\ c = ${c}$`],['Find the discriminant',T`$b^2 - 4ac = ${b*b} - 4(${a})(${c}) = ${D}$`],['Substitute',T`$x = \dfrac{${-b} \pm \sqrt{${D}}}{${2*a}}$`],['Evaluate',T`$x = ${MX.sf(x1,3)}$ or $x = ${MX.sf(x2,3)}$ (3 s.f.)`]]};
 }},
 {id:'complete-square',name:'Complete the square',marks:3,gen(r){
  const a=r.pick([1,1,2,3]),p=r.nz(-5,5),q=r.nz(-9,9);
  const cs=[a,2*a*p,a*p*p+q];
  if(a===1)return {q:T`Write $${poly(cs)}$ in the form $(x + p)^2 + q$.`,parts:[{label:'$p =$',a:{type:'num',value:p}},{label:'$q =$',a:{type:'num',value:q}}],
   hint:T`Halve the coefficient of $x$ to get $p$, then subtract $p^2$.`,
   steps:[['Halve the x coefficient',T`$${cs[1]} \div 2 = ${p}$, so start with $(x ${sg(p)})^2$`],['Subtract the square',T`$(x ${sg(p)})^2 - ${p*p} ${sg(cs[2])}$`],['Simplify',T`$(x ${sg(p)})^2 ${sg(q)}$, so $p = ${p}$ and $q = ${q}$`]]};
  return {q:T`Write $${poly(cs)}$ in the form $a(x + p)^2 + q$.`,parts:[{label:'$a =$',a:{type:'num',value:a}},{label:'$p =$',a:{type:'num',value:p}},{label:'$q =$',a:{type:'num',value:q}}],
   hint:T`Take $${a}$ out of the first two terms, then complete the square inside the bracket.`,
   steps:[['Factor out a',T`$${a}(x^2 ${sg(2*p,'x')}) ${sg(cs[2])}$`],['Complete the square inside',T`$x^2 ${sg(2*p,'x')} = (x ${sg(p)})^2 - ${p*p}$`],['Multiply back out',T`$${a}(x ${sg(p)})^2 - ${a*p*p} ${sg(cs[2])} = ${a}(x ${sg(p)})^2 ${sg(q)}$`],['Read off',T`$a = ${a},\ p = ${p},\ q = ${q}$`]]};
 }},
 {id:'turning-point',name:'Turning point from completing the square',marks:2,quick:true,gen(r){
  const p=r.nz(-5,5),q=r.int(-9,9);const cs=[1,-2*p,p*p+q];
  return {q:T`Find the coordinates of the turning point of $y = ${poly(cs)}$.`,a:{type:'point',values:[p,q]},
   hint:T`Complete the square. If $y = (x - h)^2 + k$, the minimum point is $(h, k)$.`,
   steps:[['Complete the square',T`$y = (x ${sg(-p)})^2 ${sg(q)}$`.replace(' + 0$','$')],['Find the minimum',T`$(x ${sg(-p)})^2 \ge 0$, so the smallest $y$ is $${q}$, when $x = ${p}$`],['Turning point',T`$(${p}, ${q})$`]]};
 }},
 {id:'discriminant-k',name:'Discriminant: find k',marks:4,gen(r){
  let r1,r2;do{r1=r.int(-6,6);r2=r.int(-6,6);}while(r1>=r2||r1===0&&r2===0);
  const P=r1+r2,Qc=-r1*r2;           // k^2 - Pk - Qc = 0 has roots r1, r2
  const constTex=terms([[P,'k'],[Qc,'']]);
  const equal=r.chance(.5);
  const base={q:T`The equation $x^2 + 2kx + (${constTex}) = 0$, where $k$ is a constant, has ${equal?'equal roots':'no real roots'}. Find ${equal?'the possible values of $k$':'the set of possible values of $k$'}.`,
   hint:T`Write down the discriminant in terms of $k$ and set it ${equal?'equal to 0':'less than 0'}.`};
  const st=[['Discriminant',T`$b^2 - 4ac = (2k)^2 - 4(1)(${constTex}) = 4k^2 ${sg(-4*P,'k')} ${sg(-4*Qc)}$`],['Simplify',T`Divide by 4: $${poly([1,-P,-Qc],'k')}$`.replace(' + 0$','$'),],['Factorise',T`$(k ${sg(-r1)})(k ${sg(-r2)})$`]];
  if(equal)return {...base,a:{type:'list',values:[r1,r2],show:T`k = ${r1},\ k = ${r2}`},steps:[...st,['Equal roots means discriminant = 0',T`$k = ${r1}$ or $k = ${r2}$`]]};
  return {...base,a:{type:'ineq',var:'k',intervals:[[r1,r2,false,false]],ph:'e.g. -2 < k < 3'},steps:[...st,['No real roots means discriminant < 0',T`The quadratic in $k$ is negative between its roots: $${r1} < k < ${r2}$`]]};
 }},
 {id:'num-roots',name:'How many real roots?',marks:2,quick:true,gen(r){
  const a=r.nz(-3,4),b=r.int(-8,8),want=r.int(0,2);
  let c;
  if(want===1){if(b%2||((b/2)**2)%a!==0)return this.gen(r);c=b*b/(4*a);}
  else{const D=()=>b*b-4*a*c;let g=0;do{c=r.int(-9,9);g++;}while(g<60&&(want===2?D()<=0:D()>=0));if(g>=60)return this.gen(r);}
  const D=b*b-4*a*c,n=D>0?2:D===0?1:0;
  return {q:T`How many real roots does $${poly([a,b,c])} = 0$ have?`,a:{type:'mc',fixed:true,options:['None','One (a repeated root)','Two distinct roots'],correct:n},
   hint:T`Work out $b^2 - 4ac$ and look at its sign.`,
   steps:[['Discriminant',T`$b^2 - 4ac = (${b})^2 - 4(${a})(${c}) = ${D}$`],['Interpret',D>0?'Positive, so two distinct real roots.':D===0?'Zero, so one repeated root.':'Negative, so no real roots.']]};
 }},
 {id:'hidden-quadratic',name:'Hidden quadratics',marks:4,gen(r){
  if(r.chance(.5)){const [m,n]=r.distinct(2,1,5).sort((x,y)=>x-y);const cs=[1,0,-(m*m+n*n),0,m*m*n*n];
   return {q:T`Solve $x^4 - ${m*m+n*n}x^2 + ${m*m*n*n} = 0$`,a:{type:'list',values:[m,-m,n,-n],show:T`x = \pm ${m},\ x = \pm ${n}`},
    hint:T`Let $u = x^2$. Then $x^4 = u^2$ and you have an ordinary quadratic in $u$.`,
    steps:[['Substitute u = x²',T`$u^2 - ${m*m+n*n}u + ${m*m*n*n} = 0$`],['Factorise',T`$(u - ${m*m})(u - ${n*n}) = 0$, so $u = ${m*m}$ or $u = ${n*n}$`],['Back to x',T`$x^2 = ${m*m} \Rightarrow x = \pm ${m}$ and $x^2 = ${n*n} \Rightarrow x = \pm ${n}$`]]};}
  const [m,n]=r.distinct(2,1,6).sort((x,y)=>x-y);
  return {q:T`Solve $x - ${m+n}\sqrt{x} + ${m*n} = 0$`,a:{type:'list',values:[m*m,n*n],show:T`x = ${m*m},\ x = ${n*n}`},
   hint:T`Let $u = \sqrt{x}$, so $x = u^2$.`,
   steps:[['Substitute u = √x',T`$u^2 - ${m+n}u + ${m*n} = 0$`],['Factorise',T`$(u - ${m})(u - ${n}) = 0$, so $\sqrt{x} = ${m}$ or $\sqrt{x} = ${n}$`],['Square',T`$x = ${m*m}$ or $x = ${n*n}$`]]};
 }}
]});

/* ======================= 3. Equations and inequalities ======================= */
mathsChapter({id:'p1-equations',unit:'pure1',year:1,num:3,title:'Equations and inequalities',blurb:'Simultaneous equations, linear and quadratic inequalities',spec:'2.4, 2.5',
learn:[
 {t:'note',h:'Simultaneous equations',b:T`<p><b>Two linear equations</b>: use elimination (make a coefficient match, then add or subtract) or substitution.</p><p><b>One linear, one quadratic</b>: always use <b>substitution</b>. Rearrange the linear one to make $y$ (or $x$) the subject, substitute into the quadratic, solve, then find the other coordinate for <i>each</i> solution.</p><p>Solutions are the coordinates where the graphs <b>intersect</b>. If substituting gives a quadratic with discriminant 0, the line is a <b>tangent</b>; if it’s negative, they never meet.</p>`},
 {t:'explore',title:'Line meets parabola',params:[{id:'m',label:'gradient m',min:-4,max:4,step:0.5,value:1},{id:'c',label:'intercept c',min:-6,max:4,step:0.5,value:0}],view:[-5,5,-4,8],
  plot:p=>{const D=p.m*p.m+4*(p.c+2);const pts=[];if(D>=0){[1,-1].forEach(s=>{const x=(p.m+s*Math.sqrt(D))/2;pts.push([x,p.m*x+p.c,'']);});}return {fns:[x=>x*x-2,{f:x=>p.m*x+p.c,color:1}],pts};},
  readout:p=>{const D=p.m*p.m+4*(p.c+2);return T`$x^2 - 2 = ${num(p.m,1)}x ${sg(p.c)}$ gives $x^2 ${sg(-p.m,'x')} ${sg(-(p.c+2))} = 0$<br>discriminant $= ${num(D,2)}$ → `+(D>1e-9?'2 intersections':Math.abs(D)<1e-9?'tangent!':'no intersections');},
  note:'Find a tangent: make the discriminant exactly zero.'},
 {t:'note',h:'Linear inequalities',b:T`<p>Solve like an equation, but if you <b>multiply or divide by a negative number, flip the inequality sign</b>.</p>`},
 {t:'note',h:'Quadratic inequalities',b:T`<ol><li>Rearrange so one side is 0.</li><li>Find the <b>critical values</b> by solving the quadratic = 0.</li><li><b>Sketch</b> the parabola and read off where it is above ($> 0$) or below ($< 0$) the axis.</li></ol><p>For a positive $x^2$ coefficient: $< 0$ gives <i>one</i> region between the roots; $> 0$ gives <i>two</i> regions outside them.</p>`},
 {t:'exam',b:T`You may be asked to use set notation: $\{x : x < -2\} \cup \{x : x > 3\}$ means “$x < -2$ or $x > 3$”, and $\{x : -2 < x < 3\}$ is one interval. Here, type answers like <code>x &lt; -2 or x &gt; 3</code>.`},
 {t:'trap',b:T`Never divide both sides by an expression containing $x$ (it might be negative). Rearrange to “quadratic $> 0$” instead.`}
],
types:[
 {id:'sim-linear',name:'Linear simultaneous equations',marks:3,quick:true,gen(r){
  const x=r.int(-5,6),y=r.int(-5,6),a=r.nz(-4,5),b=r.nz(-4,4),c=r.nz(-4,5),d=r.nz(-4,4);
  if(a*d-b*c===0)return this.gen(r);
  const e1=a*x+b*y,e2=c*x+d*y;
  return {q:T`Solve the simultaneous equations<br>$$${terms([[a,'x'],[b,'y']])} = ${e1}$$ $$${terms([[c,'x'],[d,'y']])} = ${e2}$$`,a:{type:'point',values:[x,y],ph:'(x, y)',show:T`x = ${x},\ y = ${y}`},
   hint:T`Multiply the equations so the $y$ coefficients match, then add or subtract to eliminate $y$.`,
   steps:[['Match the y coefficients',T`Multiply the first equation by $${d}$ and the second by $${b}$:<br>$${terms([[a*d,'x'],[b*d,'y']])} = ${e1*d}$ and $${terms([[c*b,'x'],[d*b,'y']])} = ${e2*b}$`],['Subtract to eliminate y',T`$${a*d-b*c}x = ${e1*d-e2*b}$, so $x = ${x}$`],['Substitute back',T`$${a}(${x}) ${sg(b,'y')} = ${e1}$ gives $y = ${y}$`],['Answer',T`$x = ${x},\ y = ${y}$`]]};
 }},
 {id:'sim-quadratic',name:'Linear–quadratic simultaneous equations',marks:5,gen(r){
  const m=r.nz(-3,3),c=r.int(-4,4);let r1,r2;do{r1=r.int(-4,4);r2=r.int(-4,4);}while(r1===r2);
  const p=m-(r1+r2),q=c+r1*r2;
  const pts=[[r1,m*r1+c],[r2,m*r2+c]];
  return {q:T`Solve the simultaneous equations<br>$$y = ${terms([[m,'x'],[c,'']])}$$ $$y = ${poly([1,p,q])}$$`,a:{type:'points',values:pts,ph:'(x, y), (x, y)'},
   hint:T`Substitute the linear equation into the quadratic, rearrange to $\ldots = 0$ and solve. Then find $y$ for each $x$.`,
   steps:[['Substitute',T`$${terms([[m,'x'],[c,'']])} = ${poly([1,p,q])}$`],['Rearrange to = 0',T`$${poly([1,p-m,q-c])} = 0$`],['Factorise and solve',T`$${root(r1)}${root(r2)} = 0$, so $x = ${r1}$ or $x = ${r2}$`],['Find y for each x',T`$x = ${r1} \Rightarrow y = ${pts[0][1]}$; $x = ${r2} \Rightarrow y = ${pts[1][1]}$`],['Answer',T`$(${r1}, ${pts[0][1]})$ and $(${r2}, ${pts[1][1]})$`]]};
 }},
 {id:'linear-ineq',name:'Linear inequalities',marks:2,quick:true,gen(r){
  const a=r.nz(-6,6),c=r.nz(-6,6),b=r.int(-9,9);if(a===c)return this.gen(r);
  const x=r.int(-5,5),d=(a-c)*x+b,op=r.pick(['<','>','<=','>=']);
  // ax + b op cx + d  →  (a - c)x op d - b
  const k=a-c,flip=k<0;const fop=flip?{'<':'>','>':'<','<=':'>=','>=':'<='}[op]:op;
  const iv=fop==='<'?[-Infinity,x,false,false]:fop==='<='?[-Infinity,x,false,true]:fop==='>'?[x,Infinity,false,false]:[x,Infinity,true,false];
  return {q:T`Solve $${terms([[a,'x'],[b,'']])} ${ineqWord[op]} ${terms([[c,'x'],[d,'']])}$`,a:{type:'ineq',intervals:[iv]},
   hint:T`Collect the $x$ terms on one side.${flip?' Watch out when you divide by a negative number.':''}`,
   steps:[['Collect x terms',T`$${terms([[k,'x']])} ${ineqWord[op]} ${d-b}$`],['Divide by '+k,flip?T`Dividing by a negative flips the sign: $x ${ineqWord[fop]} ${x}$`:T`$x ${ineqWord[fop]} ${x}$`]]};
 }},
 {id:'quad-ineq',name:'Quadratic inequalities',marks:3,gen(r){
  let r1,r2;do{r1=r.int(-6,6);r2=r.int(-6,6);}while(r1>=r2);
  const op=r.pick(['<','>','<=','>=']),cs=[1,-(r1+r2),r1*r2];
  const inside=op==='<'||op==='<=',incl=op.includes('=');
  const iv=inside?[[r1,r2,incl,incl]]:[[-Infinity,r1,false,incl],[r2,Infinity,incl,false]];
  const ans=MX.intervalTex(iv);
  return {q:T`Find the set of values of $x$ for which $${poly(cs)} ${ineqWord[op]} 0$`,a:{type:'ineq',intervals:iv},
   fig:MX.plotSVG({view:[r1-3,r2+3,-((r2-r1)**2)/4-2,8],fns:[x=>x*x-(r1+r2)*x+r1*r2],pts:[[r1,0,String(r1)],[r2,0,String(r2)]],w:300,h:200,ticks:false}),
   hint:T`Find the critical values by factorising, then sketch: the curve is below the axis between the roots.`,
   steps:[['Critical values',T`$${root(r1)}${root(r2)} = 0$, so $x = ${r1}$ or $x = ${r2}$`],['Sketch',T`A ∪-shaped parabola crossing the $x$-axis at $${r1}$ and $${r2}$`],['Read off',inside?T`It is ${op==='<'?'below':'on or below'} the axis between the roots: $${ans}$`:T`It is ${op==='>'?'above':'on or above'} the axis outside the roots: $${ans}$`]]};
 }},
 {id:'tangent-k',name:'Line tangent to a curve',marks:4,gen(r){
  const m=r.nz(-4,4),b=2*r.int(-3,3)+(m%2===0?0:1),c=r.int(-6,6);
  // y = mx + k tangent to y = x^2 + bx + c  →  x^2 + (b - m)x + c - k = 0 with (b - m)^2 = 4(c - k)
  if((b-m)%2)return this.gen(r);
  const k=c-((b-m)**2)/4;
  return {q:T`The line $y = ${terms([[m,'x']])} + k$ is a tangent to the curve $y = ${poly([1,b,c])}$. Find the value of the constant $k$.`,a:{type:'num',value:k,pre:'$k =$'},
   hint:T`Set the equations equal and rearrange to a quadratic. A tangent touches once, so the discriminant is zero.`,
   steps:[['Equate',T`$${poly([1,b,c])} = ${terms([[m,'x']])} + k$`],['Rearrange',T`$x^2 ${sg(b-m,'x')} + (${c} - k) = 0$`.replace('+ 0x ','')],['Discriminant = 0 for a tangent',T`$(${b-m})^2 - 4(${c} - k) = 0$`],['Solve',T`$${(b-m)**2} = ${4*c} - 4k$, so $k = ${k}$`]]};
 }},
 {id:'combined-ineq',name:'Combined inequalities',marks:4,gen(r){
  let r1,r2;do{r1=r.int(-5,5);r2=r.int(-5,6);}while(r2-r1<3);
  const L=r.int(r1+1,r2-1),below=r.chance(.5);
  // Quadratic < 0 → (r1, r2); linear x > L (or x < L)
  const a=r.pick([2,3]),b=r.int(-5,5);
  const linGreater=r.chance(.5);
  const iv=linGreater?[[L,r2,false,false]]:[[r1,L,false,false]];
  const linTex=linGreater?T`${a}x ${sg(b)} > ${a*L+b}`:T`${a}x ${sg(b)} < ${a*L+b}`;
  return {q:T`Find the set of values of $x$ for which both $${linTex}$ and $${poly([1,-(r1+r2),r1*r2])} < 0$`,a:{type:'ineq',intervals:iv},
   hint:T`Solve each inequality separately, then find where both are true. A number line helps.`,
   steps:[['Linear inequality',T`$${a}x ${linGreater?'>':'<'} ${a*L}$, so $x ${linGreater?'>':'<'} ${L}$`],['Quadratic inequality',T`$${root(r1)}${root(r2)} < 0$, so $${r1} < x < ${r2}$`],['Both true',T`The overlap is $${MX.intervalTex(iv)}$`]]};
 }},
 {id:'set-notation',name:'Set notation',marks:1,quick:true,gen(r){
  let r1,r2;do{r1=r.int(-6,5);r2=r.int(-5,7);}while(r1>=r2);
  const outside=r.chance(.5);
  const right=outside?T`$\{x : x < ${r1}\} \cup \{x : x > ${r2}\}$`:T`$\{x : ${r1} < x < ${r2}\}$`;
  const wrong=outside?[T`$\{x : x < ${r1}\} \cap \{x : x > ${r2}\}$`,T`$\{x : ${r1} < x < ${r2}\}$`,T`$\{x : x > ${r1}\} \cup \{x : x < ${r2}\}$`]:[T`$\{x : x < ${r1}\} \cup \{x : x > ${r2}\}$`,T`$\{x : x > ${r1}\} \cup \{x : x < ${r2}\}$`,T`$\{x : x < ${r2}\} \cap \{x : x < ${r1}\}$`];
  return {q:T`Which set describes the solution of $${poly([1,-(r1+r2),r1*r2])} ${outside?'>':'<'} 0$?`,a:{type:'mc',options:[right,...wrong],correct:0},
   hint:'Find the critical values, decide whether you want between or outside them, then translate: “or” is ∪ (union), “and” is ∩ (intersection).',
   steps:[['Critical values',T`$x = ${r1}$ and $x = ${r2}$`],['Region',outside?T`Greater than 0: outside the roots, $x < ${r1}$ or $x > ${r2}$`:T`Less than 0: between the roots, $${r1} < x < ${r2}$`],['Set notation',right]]};
 }}
]});

/* ======================= 4. Graphs and transformations ======================= */
const cubicF=x=>x*x*x-3*x;
mathsChapter({id:'p1-graphs',unit:'pure1',year:1,num:4,title:'Graphs and transformations',blurb:'Cubics, reciprocals, translations and stretches',spec:'2.7, 2.8, 2.9',
learn:[
 {t:'note',h:'Sketching cubics and quartics',b:T`<p>For $y = (x - a)(x - b)(x - c)$:</p><ul><li>it crosses the $x$-axis at $a$, $b$ and $c$;</li><li>it crosses the $y$-axis where $x = 0$;</li><li>a positive $x^3$ coefficient means bottom-left to top-right; negative means top-left to bottom-right.</li></ul><p>A <b>squared</b> factor such as $(x - 2)^2$ means the curve <b>touches</b> the axis at $x = 2$ instead of crossing. Quartics ($x^4$) behave the same way but both ends point the same way.</p>`},
 {t:'note',h:'Reciprocal graphs',b:T`<p>$y = \frac{k}{x}$ and $y = \frac{k}{x^2}$ have <b>asymptotes</b> $x = 0$ and $y = 0$: lines the curve approaches but never reaches. For $y = \frac{k}{x - a} + b$ the asymptotes move to $x = a$ and $y = b$.</p>`},
 {t:'note',h:'Transformations',b:T`<table><tr><th>Equation</th><th>Transformation</th><th>Point $(p, q)$ goes to</th></tr><tr><td>$y = \mathrm{f}(x) + a$</td><td>translate by $\binom{0}{a}$</td><td>$(p, q + a)$</td></tr><tr><td>$y = \mathrm{f}(x + a)$</td><td>translate by $\binom{-a}{0}$</td><td>$(p - a, q)$</td></tr><tr><td>$y = a\mathrm{f}(x)$</td><td>stretch, vertical, scale factor $a$</td><td>$(p, aq)$</td></tr><tr><td>$y = \mathrm{f}(ax)$</td><td>stretch, horizontal, scale factor $\frac{1}{a}$</td><td>$(\frac{p}{a}, q)$</td></tr><tr><td>$y = -\mathrm{f}(x)$</td><td>reflect in the $x$-axis</td><td>$(p, -q)$</td></tr><tr><td>$y = \mathrm{f}(-x)$</td><td>reflect in the $y$-axis</td><td>$(-p, q)$</td></tr></table>`},
 {t:'trap',b:T`Changes <b>inside</b> the bracket do the opposite of what you expect: $\mathrm{f}(x + 3)$ moves the graph 3 to the <b>left</b>, and $\mathrm{f}(2x)$ <b>squashes</b> it by a factor of $\frac{1}{2}$.`},
 {t:'explore',title:'Transform y = f(x)',params:[{id:'a',label:'a (vertical stretch)',min:-2,max:2,step:0.5,value:1},{id:'b',label:'b (horizontal: f(bx))',min:-2,max:2,step:0.5,value:1},{id:'h',label:'h (f(x + h))',min:-3,max:3,step:0.5,value:0},{id:'k',label:'k (+ k)',min:-4,max:4,step:0.5,value:0}],view:[-5,5,-6,6],
  plot:p=>({fns:[{f:cubicF,color:1,dash:true},{f:x=>p.a*cubicF(p.b*(x+p.h))+p.k,color:0}]}),
  readout:p=>T`Dashed: $y = \mathrm{f}(x) = x^3 - 3x$<br>Solid: $y = ${p.a===1?'':num(p.a,1)}\mathrm{f}(${p.b===1?'':num(p.b,1)}(x ${sg(p.h)})) ${sg(p.k)}$`.replace(/\(x \+ 0\)/,'x').replace(/ \+ 0\$/,'$'),
  note:'Try b = 2 and watch the graph squash towards the y-axis, or h = 2 and watch it move left.'}
],
types:[
 {id:'transform-point',name:'Transforming a point',marks:2,quick:true,gen(r){
  const p=r.int(-5,5),q=r.int(-5,5),k=r.pick([2,3,-1]),a=r.nz(-4,4),kind=r.int(0,5);
  const opts=[
   [T`y = \mathrm{f}(x) ${sg(a)}`,[p,q+a],T`Adding $${a}$ outside moves the graph vertically by $${a}$`],
   [T`y = \mathrm{f}(x ${sg(a)})`,[p-a,q],T`Inside the bracket: translate by $${-a}$ horizontally (opposite sign)`],
   [T`y = ${k}\mathrm{f}(x)`,[p,k*q],k===-1?'This is a reflection in the x-axis: y-coordinates change sign':T`Vertical stretch, scale factor $${k}$: multiply the $y$-coordinate by $${k}$`],
   [T`y = \mathrm{f}(${k===-1?'-':k}x)`,[k===-1?-p:p/k,q],k===-1?'Reflection in the y-axis: x-coordinates change sign':T`Horizontal stretch, scale factor $\frac{1}{${k}}$: divide the $x$-coordinate by $${k}$`],
   [T`y = -\mathrm{f}(x)`,[p,-q],'Reflection in the x-axis'],
   [T`y = \mathrm{f}(-x)`,[-p,q],'Reflection in the y-axis']];
  const [eq,pt,why]=opts[kind];
  return {q:T`The point $(${p}, ${q})$ lies on the curve $y = \mathrm{f}(x)$. Find the coordinates of the image of this point on the curve $${eq}$.`,a:{type:'point',values:pt},
   hint:'Inside the bracket affects x (and does the opposite of what it looks like); outside affects y.',
   steps:[['Identify the transformation',why],['Apply it to the point',T`$(${p}, ${q}) \to (${num(pt[0],3)}, ${num(pt[1],3)})$`]]};
 }},
 {id:'cubic-intercepts',name:'Where a cubic meets the axes',marks:3,gen(r){
  const [a,b,c]=r.distinct(3,-5,5).sort((x,y)=>x-y),k=r.pick([1,1,-1,2]);
  const yint=k*(-a)*(-b)*(-c);
  return {q:T`Sketch the curve $y = ${k===1?'':k===-1?'-':k}${root(a)}${root(b)}${root(c)}$. Find (a) where it crosses the $x$-axis and (b) where it crosses the $y$-axis.`,
   parts:[{label:'(a)',q:'$x$-intercepts: $x =$',a:{type:'list',values:[a,b,c]}},{label:'(b)',q:'$y$-intercept: $y =$',a:{type:'num',value:yint}}],
   fig:MX.plotSVG({view:[a-2,c+2,Math.min(-6,yint-4),Math.max(6,yint+4)],fns:[x=>k*(x-a)*(x-b)*(x-c)],pts:[[a,0,''],[b,0,''],[c,0,''],[0,yint,'']],w:300,h:210,ticks:false}),
   hint:'Each bracket equal to 0 gives an x-intercept. For the y-intercept, put x = 0.',
   steps:[['x-intercepts',T`$y = 0$ when $x = ${a},\ ${b}$ or $${c}$`],['y-intercept',T`$x = 0$: $y = ${k===1?'':k+' \\times '}(${-a})(${-b})(${-c}) = ${yint}$`],['Shape',k>0?'Positive x³ coefficient: from bottom-left to top-right.':'Negative x³ coefficient: from top-left to bottom-right.']]};
 }},
 {id:'asymptotes',name:'Asymptotes of a reciprocal graph',marks:2,quick:true,gen(r){
  const k=r.nz(-6,6),a=r.int(-5,5),b=r.int(-5,5);
  return {q:T`Write down the equations of the asymptotes of $y = \dfrac{${k}}{${lin(-a)}} ${sg(b)}$`.replace(' + 0$','$'),parts:[{label:'Vertical asymptote: $x =$',a:{type:'num',value:a}},{label:'Horizontal asymptote: $y =$',a:{type:'num',value:b}}],
   hint:'The vertical asymptote is where the denominator is zero. As x gets huge, the fraction tends to 0.',
   steps:[['Vertical asymptote',T`The denominator is zero when $x = ${a}$`],['Horizontal asymptote',T`As $x \to \pm\infty$, $\frac{${k}}{${lin(-a)}} \to 0$ so $y \to ${b}$`],['Answer',T`$x = ${a}$ and $y = ${b}$`]]};
 }},
 {id:'translate-equation',name:'Equation after a translation',marks:2,quick:true,gen(r){
  const a=r.nz(-4,4),b=r.nz(-5,5),f=r.pick([['x^2','x^2',x=>`(${x})^2`],['x^3','x^3',x=>`(${x})^3`],['\\frac{1}{x}','1/x',x=>`1/(${x})`]]);
  const inner=`x-(${a})`;
  return {q:T`The curve $y = ${f[0]}$ is translated by the vector $\begin{pmatrix} ${a} \\ ${b} \end{pmatrix}$. Find the equation of the new curve.`,a:{type:'expr',expr:f[2](inner)+'+('+b+')',show:f[0].replace(/x/g,'('+lin(-a)+')')+' '+sg(b)},
   hint:T`A translation of $\binom{a}{b}$ replaces $x$ with $(x - a)$ and adds $b$.`,
   steps:[['Horizontal part',T`Move ${a>0?'right':'left'} by $${Math.abs(a)}$: replace $x$ with $(${lin(-a)})$`],['Vertical part',T`Move ${b>0?'up':'down'} by $${Math.abs(b)}$: add $${b}$`],['Equation',T`$y = ${f[0].replace(/x/g,'('+lin(-a)+')')} ${sg(b)}$`]]};
 }},
 {id:'describe-transform',name:'Describe a transformation',marks:2,quick:true,gen(r){
  const k=r.pick([2,3,4]),kind=r.int(0,3);
  const all=[T`a stretch parallel to the $x$-axis, scale factor $\frac{1}{${k}}$`,T`a stretch parallel to the $x$-axis, scale factor $${k}$`,T`a stretch parallel to the $y$-axis, scale factor $${k}$`,T`a stretch parallel to the $y$-axis, scale factor $\frac{1}{${k}}$`,T`a translation by $\begin{pmatrix} -${k} \\ 0 \end{pmatrix}$`,T`a translation by $\begin{pmatrix} ${k} \\ 0 \end{pmatrix}$`,T`a translation by $\begin{pmatrix} 0 \\ ${k} \end{pmatrix}$`];
  const cases=[[T`y = \mathrm{f}(${k}x)`,0,[1,2,3]],[T`y = ${k}\mathrm{f}(x)`,2,[0,1,3]],[T`y = \mathrm{f}(x + ${k})`,4,[5,6,1]],[T`y = \mathrm{f}(\tfrac{x}{${k}})`,1,[0,2,3]]];
  const [eq,right,wrong]=cases[kind];
  return {q:T`Describe fully the single transformation that maps $y = \mathrm{f}(x)$ onto $${eq}$.`,a:{type:'mc',options:[all[right],...wrong.map(w=>all[w])],correct:0},
   hint:'Inside the bracket → horizontal, and the opposite of what you see. Outside → vertical, exactly as you see.',
   steps:[['Inside or outside?',kind===1?'The change is outside f, so it is vertical.':'The change is inside the bracket, so it is horizontal and works “backwards”.'],['Answer',all[right]]]};
 }},
 {id:'cubic-from-graph',name:'Find a cubic from its graph',marks:3,gen(r){
  const [a,b,c]=r.distinct(3,-4,4,[0]);
  const k=r.nz(-3,3),d=k*(-a)*(-b)*(-c);
  return {q:T`A cubic curve crosses the $x$-axis at $x = ${a}$, $x = ${b}$ and $x = ${c}$, and crosses the $y$-axis at $(0, ${d})$. Its equation is $y = k${root(a)}${root(b)}${root(c)}$. Find $k$.`,a:{type:'num',value:k,pre:'$k =$'},
   fig:MX.plotSVG({view:[Math.min(a,b,c)-2,Math.max(a,b,c)+2,Math.min(-6,d-4),Math.max(6,d+4)],fns:[x=>k*(x-a)*(x-b)*(x-c)],pts:[[a,0,''],[b,0,''],[c,0,''],[0,d,T`(0, ${d})`]],w:300,h:210,ticks:false}),
   hint:'Substitute the y-intercept point (x = 0) into the equation.',
   steps:[['Substitute (0, '+d+')',T`$${d} = k(${-a})(${-b})(${-c}) = ${(-a)*(-b)*(-c)}k$`],['Solve',T`$k = ${d} \div ${(-a)*(-b)*(-c)} = ${k}$`]]};
 }}
]});
})();
