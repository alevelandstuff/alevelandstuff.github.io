/* CS Lab · Theory of computation (AQA 4.4). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table}=CSX,{code,int,txt,mc,olist,ans}=LK;
const ulist=values=>({type:'list',values,show:values.join(',\\ '),ph:'e.g. 1, 3, 5'});

/* ======================= 13. Abstraction and finite state machines ======================= */
function randomFSM(r,mealy){
 const n=r.int(3,4),S=Array.from({length:n},(_,i)=>'S'+i),t={};
 for(const s of S)t[s]={0:[r.pick(S),r.pick(['0','1'])],1:[r.pick(S),r.pick(['0','1'])]};
 const acc=new Set(r.shuffle(S.slice()).slice(0,r.int(1,2)));
 const tab=table(['State','Input 0','Input 1'],S.map(s=>[s+(acc.has(s)&&!mealy?' (accepting)':''),t[s][0][0]+(mealy?' / '+t[s][0][1]:''),t[s][1][0]+(mealy?' / '+t[s][1][1]:'')]));
 const run=input=>{let s='S0',out='';const path=['S0'];for(const c of input){out+=t[s][c][1];s=t[s][c][0];path.push(s);}return {s,out,path};};
 return {S,t,acc,tab,run};
}
const bits=(r,lo,hi)=>Array.from({length:r.int(lo,hi)},()=>r.pick(['0','1'])).join('');
labChapter({id:'cs-fsm',unit:'toc',year:1,num:13,title:'Abstraction and finite state machines',blurb:'Kinds of abstraction, decomposition, and finite state machines with and without output',spec:'4.4.1–4.4.2',
defs:[['Abstraction','Removing unnecessary details from a problem to focus on what matters.'],['Representational abstraction','Removing unnecessary details to leave a simpler representation of a problem.'],['Abstraction by generalisation','Grouping by common characteristics to arrive at a hierarchical relationship of the “is a kind of” type.'],['Information hiding','Hiding all details of an object that do not contribute to its essential characteristics.'],['Procedural abstraction','Using a procedure to carry out a sequence of steps without needing to know how it is done.'],['Decomposition','Breaking a problem into smaller sub-problems, each of which can be solved separately.'],['Finite state machine','A model of computation with a fixed number of states, which moves between states according to its inputs.'],['Mealy machine','A finite state machine that produces an output on each transition.']],
learn:[
 {t:'note',h:'Abstraction',b:'<p><b>Representational abstraction</b>: remove detail, like the London Underground map. <b>Generalisation</b>: group things by what they share (“a car is a kind of vehicle”). <b>Information hiding</b>: hide details that don’t matter to the user, like an object’s internal data. <b>Procedural abstraction</b>: call a procedure without knowing how it works. <b>Functional abstraction</b> goes further and hides the method entirely, leaving just input and output. <b>Data abstraction</b>: use a data type, such as a stack, without knowing how it is stored.</p><p>Other techniques: <b>problem reduction</b> (turn a problem into one already solved), <b>decomposition</b> (split into sub-problems), <b>composition</b> (combine procedures or data into bigger ones), and <b>automation</b> (put models into action as algorithms).</p>'},
 {t:'note',h:'Finite state machines',b:'<p>An FSM has a set of states, a start state (arrow from nowhere), transitions labelled with inputs, and possibly <b>accepting</b> states (double circle). An input string is <b>accepted</b> if the machine ends in an accepting state. A transition table lists the next state for every state and input.</p><p>A <b>Mealy machine</b> has no accepting states; instead each transition is labelled <i>input / output</i> and produces output as it goes.</p>'},
 {t:'worked',h:'Worked example: running an FSM',q:table(['State','Input 0','Input 1'],[['S0 (start)','S0','S1'],['S1','S2','S0'],['S2 (accepting)','S1','S2']])+'Does the machine accept 1001?',steps:[['1','S0 → S1'],['0','S1 → S2'],['0','S2 → S1'],['1','S1 → S0'],['End','S0 is not accepting, so 1001 is rejected']]},
 {t:'tip',b:'Write the state above each input symbol as you go. It is very easy to lose your place in a long string.'}
],
types:[
 bankType('computation'),
 mcType('abstraction','Kinds of abstraction',[
  ['A route map of a railway shows stations in the right order but ignores real distances. What kind of abstraction is this?','Representational abstraction',['Procedural abstraction','Abstraction by generalisation','Data abstraction'],''],
  ['A program uses a Stack type through push and pop without knowing whether it is stored in an array or a linked list. What is this?','Data abstraction',['Representational abstraction','Problem reduction','Automation'],''],
  ['Cars, lorries and buses are all grouped as kinds of Vehicle. What is this?','Abstraction by generalisation',['Information hiding','Procedural abstraction','Decomposition'],''],
  ['A programmer calls sort(list) without knowing which sorting algorithm it uses. What is this?','Procedural abstraction',['Representational abstraction','Generalisation','Composition'],''],
  ['A large project is split into login, payments and reports modules, each developed separately. What is this?','Decomposition',['Composition','Abstraction by generalisation','Problem reduction'],''],
  ['A new problem is turned into a known one, such as a shortest-path problem, so an existing algorithm can be used. What is this?','Problem reduction',['Decomposition','Information hiding','Automation'],''],
  ['An object’s attributes are private and can only be reached through its methods. Which kind of abstraction is this?','Information hiding',['Problem reduction','Representational abstraction','Generalisation'],'']
 ]),
 {id:'fsm-state',name:'Running an FSM',marks:2,quick:true,gen(r){
  const m=randomFSM(r,false),inp=bits(r,4,6),res=m.run(inp);
  return {q:'The machine starts in S0. Which state does it end in after the input <b>'+inp+'</b>?'+m.tab,a:mc(res.s,m.S.filter(s=>s!==res.s)),hint:'Follow one transition per input symbol, starting at S0.',steps:[['Path',res.path.join(' → ')],['Final state',res.s]]};
 }},
 {id:'fsm-accept',name:'Accepted or rejected?',marks:2,gen(r){
  const m=randomFSM(r,false),inp=bits(r,4,7),res=m.run(inp),ok=m.acc.has(res.s);
  return {q:'The machine starts in S0. Is the input <b>'+inp+'</b> accepted?'+m.tab,a:mc(ok?'Accepted':'Rejected',[ok?'Rejected':'Accepted']),hint:'Find the final state, then check whether it is accepting.',steps:[['Path',res.path.join(' → ')],['Result',res.s+(ok?' is':' is not')+' an accepting state, so the input is '+(ok?'accepted':'rejected')]]};
 }},
 {id:'mealy',name:'Mealy machines',marks:2,gen(r){
  const m=randomFSM(r,true),inp=bits(r,4,6),res=m.run(inp);
  return {q:'This Mealy machine starts in S0. Each entry shows <i>next state / output</i>. What is the output for the input <b>'+inp+'</b>?'+m.tab,a:txt(res.out,{ph:'e.g. 0110'}),hint:'Write down the output of each transition as you follow it.',steps:[['Path',res.path.join(' → ')],['Output',res.out]]};
 }},
 defsType()
]});

/* ======================= 14. Sets, regular expressions and BNF ======================= */
// [shown, pattern, strings to test]: matching and non-matching ones are sorted out at run time.
const REGEXES=[
 ['a(b|c)*d','^a(b|c)*d$',['ad','abd','acd','abcbd','accd','abbbd','a','abc','bd','abdd','ab','dcba','aabd']],
 ['ab+c','^ab+c$',['abc','abbc','abbbc','abbbbc','ac','abcc','bc','ab','aabc','abca']],
 ['a?bc*','^a?bc*$',['b','ab','bc','abc','abccc','bcc','a','ac','abb','aab','cb','abcb']],
 ['(ab)*c','^(ab)*c$',['c','abc','ababc','abababc','ab','abab','ac','bc','abcc','aabc','abac']],
 ['a(b|c)+','^a(b|c)+$',['ab','ac','abc','acb','abbc','a','b','abca','ba','abd','aa']],
 ['(a|b)c*a','^(a|b)c*a$',['aa','ba','aca','bcca','acca','ab','ca','acc','aac','bcb','abca']],
 ['ba*b?','^ba*b?$',['b','ba','bb','bab','baab','baaa','ab','a','bbb','baba','bba']],
 ['(a|bc)+','^(a|bc)+$',['a','bc','abc','bca','aabc','bcbc','b','c','ab','cb','acb','bcb']]
];
const GRAMMARS=[
 {rules:'<binary> ::= 0 | 1 | 0<binary> | 1<binary>',start:'<binary>',test:/^[01]+$/,pool:['0','1','101','0011','11110','2','10a1','',' 1 0','1.0','012']},
 {rules:'<signed> ::= <sign><integer>\n<sign> ::= + | -\n<integer> ::= <digit> | <digit><integer>\n<digit> ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9',start:'<signed>',test:/^[+-]\d+$/,pool:['+7','-42','+000','-9081','42','+-3','4-','+','- 5','+3.5']},
 {rules:'<code> ::= <letter><letter><digit>\n<letter> ::= A | B | C\n<digit> ::= 1 | 2 | 3',start:'<code>',test:/^[ABC]{2}[123]$/,pool:['AB1','CC3','BA2','AAA','A12','ABC1','DB2','AB4','ab1','A1B']},
 {rules:'<id> ::= <letter> | <id><letter> | <id><digit>\n<letter> ::= a | b | c | … | z\n<digit> ::= 0 | 1 | … | 9',start:'<id>',test:/^[a-z][a-z0-9]*$/,pool:['x','total2','a1b2','score','2total','_x','to tal','x-1','9','Ab']},
 {rules:'<decimal> ::= <integer>.<integer>\n<integer> ::= <digit> | <digit><integer>\n<digit> ::= 0 | 1 | … | 9',start:'<decimal>',test:/^\d+\.\d+$/,pool:['3.14','0.5','10.01','12','.5','5.','1.2.3','-1.5','1,5','a.1']}
];
labChapter({id:'cs-regex',unit:'toc',year:2,num:14,title:'Sets, regular expressions and BNF',blurb:'Set notation and operations, regular expressions, regular languages, BNF and syntax diagrams',spec:'4.4.2–4.4.3',
defs:[['Set','An unordered collection of values in which each value occurs at most once.'],['Cardinality','The number of elements in a set.'],['Subset','A is a subset of B if every element of A is also in B.'],['Proper subset','A is a proper subset of B if every element of A is in B and B has at least one element not in A.'],['Cartesian product','The set of all ordered pairs (a, b) where a is in A and b is in B.'],['Regular expression','A way of describing a set of strings (a regular language) using symbols and metacharacters.'],['Regular language','A language that can be described by a regular expression, or recognised by a finite state machine.'],['Backus-Naur Form (BNF)','A notation for describing the syntax of a language using production rules, which can be recursive.']],
learn:[
 {t:'note',h:'Sets',b:T`<p>$A = \{1, 2, 3\}$. Natural numbers $\mathbb{N} = \{0, 1, 2, 3, \ldots\}$; integers $\mathbb{Z}$; rationals $\mathbb{Q}$; reals $\mathbb{R}$. The empty set is $\{\}$ or $\varnothing$.</p><p>Set comprehension: $\{2x \mid x \in \mathbb{N} \wedge x < 4\} = \{0, 2, 4, 6\}$.</p>`},
 {t:'html',b:table(['Operation','Notation','Meaning'],[['Union',T`$A \cup B$`,'in A or B (or both)'],['Intersection',T`$A \cap B$`,'in both A and B'],['Difference',T`$A \setminus B$`,'in A but not in B'],['Subset',T`$A \subseteq B$`,'everything in A is in B'],['Proper subset',T`$A \subset B$`,'A ⊆ B and A ≠ B'],['Cartesian product',T`$A \times B$`,'all pairs (a, b): |A| × |B| of them'],['Membership',T`$x \in A$`,'x is an element of A']])+'<p>A set is <b>finite</b> if its elements can be counted; it is <b>countably infinite</b> if its elements can be matched one-to-one with ℕ (like ℤ), and ℝ is uncountable.</p>'},
 {t:'note',h:'Regular expressions',b:table(['Symbol','Meaning','Example'],[['*','zero or more of the previous item','ab* matches a, ab, abbb'],['+','one or more','ab+ matches ab, abbb (not a)'],['?','zero or one','ab?c matches ac, abc'],['|','or','a|b matches a or b'],['( )','group','(ab)* matches ab, abab, the empty string']])+'<p>Every regular expression has an equivalent finite state machine. Languages that need counting or nesting, such as matching brackets, are <b>not regular</b>.</p>'},
 {t:'note',h:'BNF and syntax diagrams',b:'<p>BNF rules have the form <code class="ic">&lt;thing&gt; ::= option | option</code>. Rules can be <b>recursive</b>, so BNF can describe languages that regular expressions cannot, such as nested brackets. Syntax diagrams show the same rules as a flowchart of boxes (non-terminals) and circles (terminals).</p>'},
 {t:'code',h:'A recursive BNF rule',code:"<integer> ::= <digit> | <digit><integer>\n<digit>   ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9"},
 {t:'worked',h:'Worked example: is 4073 an <integer>?',q:'Use the rules above.',steps:[['4073','<digit> 4 followed by <integer> 073'],['073','<digit> 0 followed by <integer> 73'],['73 → 3','… down to <integer> ::= <digit> for 3'],['Answer','Valid']]}
],
types:[
 {id:'setops',name:'Set operations',marks:1,quick:true,gen(r){
  const pool=r.shuffle(Array.from({length:12},(_,i)=>i+1)),A=pool.slice(0,r.int(3,5)).sort((a,b)=>a-b),B=[...r.shuffle(A.slice()).slice(0,r.int(1,2)),...pool.slice(6,6+r.int(2,4))].sort((a,b)=>a-b);
  const ops=[['A \\cup B',[...new Set([...A,...B])]],['A \\cap B',A.filter(x=>B.includes(x))],['A \\setminus B',A.filter(x=>!B.includes(x))],['B \\setminus A',B.filter(x=>!A.includes(x))]].filter(o=>o[1].length);
  const [op,res]=r.pick(ops),card=r.chance(.3);res.sort((a,b)=>a-b);
  const q=T`$A = \{${A.join(', ')}\}$ and $B = \{${B.join(', ')}\}$. `;
  return card?{q:q+T`What is $|${op}|$, the cardinality of $${op}$?`,a:int(res.length),hint:'Find the set, then count its elements.',steps:[['Set',T`$${op} = \{${res.join(', ')}\}$`],['Cardinality',String(res.length)]]}
   :{q:q+T`List the elements of $${op}$, separated by commas.`,a:ulist(res),hint:'∪ means in either, ∩ means in both, \\ means in the first but not the second.',steps:[['Answer',T`$${op} = \{${res.join(', ')}\}$`]]};
 }},
 {id:'comprehension',name:'Set comprehension and products',marks:1,quick:true,gen(r){
  if(r.chance(.5)){const a=r.int(2,5),b=r.int(2,6);return {q:T`$|A| = ${a}$ and $|B| = ${b}$. How many elements does the Cartesian product $A \times B$ have?`,a:int(a*b),hint:'Every element of A pairs with every element of B.',steps:[['Count',T`$${a} \times ${b} = ${a*b}$`]]};}
  const k=r.int(1,3),c=r.int(0,3),lim=r.int(3,6),strict=r.chance(.5),xs=Array.from({length:strict?lim:lim+1},(_,i)=>i),vals=xs.map(x=>k*x+c);
  const expr=(k===1?'x':k+'x')+(c?' + '+c:'');
  return {q:T`List the elements of $\{${expr} \mid x \in \mathbb{N} \wedge x ${strict?'<':'\leq'} ${lim}\}$, separated by commas.`,a:ulist(vals),hint:'ℕ starts at 0. Work out the expression for each allowed x.',steps:[['Allowed x',xs.join(', ')],['Values',vals.join(', ')]]};
 }},
 {id:'regex',name:'Matching regular expressions',marks:1,quick:true,gen(r){
  const [shown,src,pool]=r.pick(REGEXES),re=new RegExp(src),yes=r.shuffle(pool.filter(x=>re.test(x))),no=r.shuffle(pool.filter(x=>!re.test(x)));
  const want=r.chance(.5);
  return want?{q:'Which string matches the regular expression <code class="ic">'+shown+'</code>? (The whole string must match.)',a:mc(yes[0],no.slice(0,3)),hint:'* means zero or more, + one or more, ? zero or one, | or.',steps:[['Answer',yes[0]+' matches '+shown],['Others',no.slice(0,3).join(', ')+' do not']]}
   :{q:'Which string does <b>not</b> match the regular expression <code class="ic">'+shown+'</code>? (The whole string must match.)',a:mc(no[0],yes.slice(0,3)),hint:'Check each string against the pattern, symbol by symbol.',steps:[['Answer',no[0]+' does not match '+shown],['Others',yes.slice(0,3).join(', ')+' all match']]};
 }},
 {id:'bnf',name:'Valid BNF strings',marks:1,quick:true,gen(r){
  const g=r.pick(GRAMMARS),valid=g.pool.filter(s=>g.test.test(s)),invalid=g.pool.filter(s=>s&&!g.test.test(s)&&s.trim()===s);
  const right=r.pick(valid),wrong=r.shuffle(invalid.slice()).slice(0,3);
  return {q:'Which string is a valid '+LK.esc(g.start)+' using these rules?'+code(g.rules),a:mc(right,wrong),hint:'Try to build each string from the start symbol using the rules.',steps:[['Answer',right+' can be built from '+LK.esc(g.start)],['Others',wrong.join(', ')+' break the rules']]};
 }},
 mcType('regular','Regular languages',[
  ['Which of these cannot be described by a regular expression?','Strings of correctly nested brackets of any depth',['All strings of a’s and b’s','Strings that start with a','Strings ending in 01'],'Nesting needs unlimited counting; BNF can describe it with recursion.'],
  ['Why can BNF describe some languages that regular expressions cannot?','BNF rules can be recursive',['BNF uses more symbols','BNF is a programming language','Regular expressions cannot use letters'],''],
  ['Every regular expression has an equivalent…','finite state machine',['Turing machine with no states','binary tree','hash table'],''],
  ['Which set is countably infinite?','The integers ℤ',['The real numbers ℝ','{1, 2, 3}','The empty set'],'The integers can be listed 0, 1, −1, 2, −2, …'],
  [T`$A = \{1, 2\}$ and $B = \{1, 2, 3\}$. Which is true?`,T`$A \subset B$`,[T`$B \subset A$`,T`$A = B$`,T`$A \cap B = \{\}$`],'Every element of A is in B, and B has an extra element.']
 ]),
 defsType()
]});

/* ======================= 15. Turing machines and the limits of computation ======================= */
const MACHINES=[
 {name:'invert',desc:'The head starts on the leftmost symbol.',rules:[['q0','0','1','R','q0'],['q0','1','0','R','q0'],['q0','□','□','R','halt']],run:t=>t.replace(/[01]/g,c=>c==='0'?'1':'0'),start:'left'},
 {name:'increment',desc:'The head starts on the rightmost symbol.',rules:[['q0','1','0','L','q0'],['q0','0','1','L','halt'],['q0','□','1','L','halt']],run:t=>(parseInt(t,2)+1).toString(2).padStart(t.length,'0'),start:'right'},
 {name:'unary',desc:'The tape holds two blocks of 1s separated by a 0. The head starts on the leftmost symbol.',rules:[['q0','1','1','R','q0'],['q0','0','1','R','q1'],['q1','1','1','R','q1'],['q1','□','□','L','q2'],['q2','1','□','L','halt']],unary:true,start:'left'}
];
labChapter({id:'cs-turing',unit:'toc',year:2,num:15,title:'Big O, Turing machines and the limits of computation',blurb:'Comparing algorithms, orders of complexity, tractability, Turing machines and the Halting problem',spec:'4.4.4–4.4.5',
defs:[['Big O notation','A way of describing how an algorithm’s time or space requirements grow as the size of the input grows.'],['Tractable problem','A problem that has a polynomial (or better) time solution.'],['Intractable problem','A problem that can be solved, but not in polynomial time.'],['Heuristic','An approach that gives a good enough solution in a reasonable time, though not necessarily the best one.'],['Computable problem','A problem that can be solved by an algorithm.'],['Halting problem','The problem of deciding, for any program and its input, whether the program will finish running: it is unsolvable.'],['Turing machine','A model of computation with a finite set of states, an infinite tape, a read/write head and a transition function.'],['Universal Turing machine','A Turing machine that can simulate any other Turing machine by reading a description of it from its tape.']],
learn:[
 {t:'note',h:'Comparing algorithms',b:'<p>Algorithms are compared by how their running time (or memory) grows with input size n. Big O keeps only the fastest-growing term and drops constants: <code class="ic">3n² + 5n + 2</code> is O(n²).</p>'+table(['Order','Name','Typical code'],[['O(1)','constant','one statement'],['O(log n)','logarithmic','halve the data each step'],['O(n)','linear','one loop over the data'],['O(n log n)','linearithmic','merge sort'],['O(n²)','polynomial','two nested loops'],['O(2ⁿ)','exponential','try every subset'],['O(n!)','factorial','try every ordering']])},
 {t:'worked',h:'Worked example: scaling',q:'An O(n²) algorithm takes 4 s for 1000 items. Estimate the time for 3000 items.',steps:[['Factor','n is multiplied by 3'],['O(n²)','time is multiplied by 3² = 9'],['Answer','4 × 9 = 36 s']]},
 {t:'note',h:'Limits of computation',b:'<p>Problems with polynomial-time solutions are <b>tractable</b>. <b>Intractable</b> problems (such as the travelling salesman problem solved exactly) take exponential time or worse, so <b>heuristics</b> are used to find good-enough answers. Some problems are <b>non-computable</b>: no algorithm can ever solve them. The <b>Halting problem</b> is the classic example, and it proves that some problems cannot be solved by computer.</p>'},
 {t:'note',h:'Turing machines',b:'<p>A Turing machine has a finite set of states, an infinite tape of cells, a read/write head and a <b>transition function</b>: δ(state, symbol read) = (new state, symbol to write, move L or R). It halts in a halting state. □ is a blank cell. Anything computable can be computed by a Turing machine, and a <b>universal</b> Turing machine can run any other, which is the idea behind the stored program computer.</p>'},
 {t:'html',b:'<p>A machine that inverts every bit:</p>'+table(['State','Read','Write','Move','Next state'],[['q0','0','1','R','q0'],['q0','1','0','R','q0'],['q0','□','□','R','halt']])}
],
types:[
 {id:'bigo-code',name:'Big O of code',marks:1,quick:true,gen(r){
  const forms=[['FOR i ← 1 TO n\n  total ← total + i\nENDFOR','O(n)'],['FOR i ← 1 TO n\n  FOR j ← 1 TO n\n    count ← count + 1\n  ENDFOR\nENDFOR','O(n²)'],['x ← n\nWHILE x > 1\n  x ← x DIV 2\nENDWHILE','O(log n)'],['OUTPUT items[0]','O(1)'],['FOR i ← 1 TO n\n  x ← n\n  WHILE x > 1\n    x ← x DIV 2\n  ENDWHILE\nENDFOR','O(n log n)'],['FOR i ← 1 TO n\n  OUTPUT i\nENDFOR\nFOR j ← 1 TO n\n  OUTPUT j\nENDFOR','O(n)'],['FOR i ← 1 TO 100\n  OUTPUT i\nENDFOR','O(1)']];
  const [src,o]=r.pick(forms);
  return {q:'What is the time complexity of this code, where n is the size of the input?'+code(src),a:mc(o,['O(1)','O(log n)','O(n)','O(n log n)','O(n²)'].filter(x=>x!==o).slice(0,4).sort(()=>0).slice(0,3)),hint:'How does the number of steps grow as n doubles?',steps:[['Answer',o],['Why',{'O(n)':'The work grows in proportion to n (loops one after another add, they do not multiply).','O(n²)':'For each of the n outer passes the inner loop runs n times.','O(log n)':'x halves each time, so about log₂ n passes.','O(1)':'The number of steps does not depend on n.','O(n log n)':'n outer passes, each doing about log₂ n halvings.'}[o]]]};
 }},
 {id:'scaling',name:'Scaling running times',marks:2,gen(r){
  const kind=r.pick(['n','n2','n3','2n']),t=r.pick([2,3,4,5,6,8]);
  if(kind==='2n'){const add=r.int(1,4);return {q:'An O(2ⁿ) algorithm takes '+t+' seconds when n = 20. Estimate how long it takes when n = '+(20+add)+'.',a:ans(t*2**add,'s'),hint:'Each extra item doubles the time.',steps:[['Factor',T`$2^{${add}} = ${2**add}$`],['Time',t+' × '+2**add+' = '+t*2**add+' s']]};}
  const k=r.int(2,5),p={n:1,n2:2,n3:3}[kind],f=k**p,lbl={n:'O(n)',n2:'O(n²)',n3:'O(n³)'}[kind];
  return {q:'An '+lbl+' algorithm takes '+t+' seconds to process 1000 items. Estimate the time for '+k*1000+' items.',a:ans(t*f,'s'),hint:'n is multiplied by '+k+'. How does '+lbl+' scale?',steps:[['Factor',k+(p>1?T`$^{${p}}$`:'')+' = '+f],['Time',t+' × '+f+' = '+t*f+' s']]};
 }},
 mcType('tractable','Tractable, intractable or non-computable?',[
  ['An algorithm for a problem runs in O(n³) time. Is the problem tractable?','Yes: polynomial time is tractable',['No: n³ is too big','No: only O(1) is tractable','It depends on the computer'],''],
  ['Solving the travelling salesman problem exactly by checking every route takes O(n!) time. What kind of problem is this?','Intractable',['Tractable','Non-computable','Constant time'],'It can be solved, but not in polynomial time.'],
  ['What is a heuristic approach used for?','Finding a good enough solution to an intractable problem in a reasonable time',['Proving a problem is non-computable','Making O(1) algorithms faster','Finding the exact answer more quickly in all cases'],''],
  ['What does the Halting problem show?','Some problems cannot be solved by any algorithm',['Every program eventually halts','Some programs run faster than others','Computers can detect all infinite loops'],''],
  ['Which order of growth is the slowest growing?','O(log n)',['O(n)','O(n²)','O(2ⁿ)'],''],
  ['Which order of growth is the fastest growing?','O(n!)',['O(2ⁿ)','O(n²)','O(n log n)'],''],
  ['Which is the best description of 3n² + 5n + 2 in Big O notation?','O(n²)',['O(3n²)','O(n)','O(n² + n)'],'Keep the dominant term and drop constants.']
 ]),
 {id:'turing',name:'Tracing a Turing machine',marks:2,gen(r){
  const m=r.pick(MACHINES);let tape,out;
  if(m.unary){const a=r.int(1,4),b=r.int(1,4);tape='1'.repeat(a)+'0'+'1'.repeat(b);out='1'.repeat(a+b);}
  else{tape=Array.from({length:r.int(3,6)},()=>r.pick(['0','1'])).join('');if(m.name==='increment'&&/^1+$/.test(tape))tape='0'+tape.slice(1);out=m.run(tape);}
  return {q:'This Turing machine starts in state q0. '+m.desc+' □ is a blank. The tape holds <b>'+tape+'</b> with blanks on either side. What is on the tape when the machine halts? (Ignore blanks.)'+table(['State','Read','Write','Move','Next state'],m.rules),a:txt(out,{ph:'e.g. 1011'}),hint:'Find the row for the current state and symbol, do it, then repeat.',steps:[['What it does',{invert:'It swaps every 0 and 1, moving right until it reads a blank.',increment:'It adds 1 to the binary number: 1s become 0s until a 0 (or blank) becomes 1.',unary:'It adds two unary numbers: the 0 becomes 1, then the last 1 is erased.'}[m.name]],['Tape',out]]};
 }},
 mcType('tm','Turing machines',[
  ['Which is NOT part of a Turing machine?','A finite tape',['A finite set of states','A read/write head','A transition function'],'The tape is infinite.'],
  ['What is a universal Turing machine?','A Turing machine that can simulate any other Turing machine from a description on its tape',['A Turing machine with infinitely many states','A machine that solves the Halting problem','A Turing machine with two tapes'],''],
  ['Why is the universal Turing machine important?','It is the idea behind the stored program computer: programs are data',['It made computers faster','It proved the Halting problem can be solved','It removed the need for memory'],''],
  ['What does a transition function δ(q0, 1) = (q1, 0, R) mean?','In state q0 reading 1: write 0, move right, go to state q1',['In state q1 reading 0: write 1, move left','Halt when reading 1','Move to q0 when reading 0'],''],
  ['Why are Turing machines useful in computer science?','They provide a formal model of what can be computed',['They are the fastest real computers','They are used in all modern CPUs','They can solve every problem'],'']
 ]),
 defsType()
]});
})();
