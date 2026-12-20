/*
 * CS Lab: AQA A level Computer Science (7517), in the Maths Lab format (lab kit).
 * Chapter files in chapters/ call labChapter({...}); see mathslab/course.js for the chapter and question shapes.
 * Extra chapter field: defs:[[term, definition], …], used for the Definitions question type and the flashcards.
 * Pseudocode follows the style of AQA exam papers. Code is shown with LK.code; keep $ out of code.
 */
(function(){
'use strict';
const T=String.raw,{esc}=LK;

/* ---------- Number helpers ---------- */
const bin=(n,bits=8)=>(n>>>0).toString(2).padStart(bits,'0').slice(-bits);
const nib=s=>String(s).replace(/(.{4})(?=.)/g,'$1 ');                 // 01011010 → 0101 1010
const hex=(n,d=2)=>n.toString(16).toUpperCase().padStart(d,'0');
const twos=(n,bits=8)=>bin(n<0?(1<<bits)+n:n,bits);                     // denary → two's complement
const fromTwos=(s)=>{const v=parseInt(s,2);return s[0]==='1'?v-2**s.length:v;};

/* ---------- Display helpers ---------- */
// Text tables are left-aligned and full width; opts.num centres short values (truth tables, query results).
function table(head,rows,opts={}){
 return '<div class="table-wrap"'+(opts.style?' style="'+opts.style+'"':'')+'><table class="data-table '+(opts.num?'nm':'tx')+'">'+(head?'<tr>'+head.map((h,i)=>'<th'+(i===0&&opts.left!==false?' class="l"':'')+'>'+h+'</th>').join('')+'</tr>':'')+
  rows.map(r=>'<tr>'+r.map((c,i)=>'<td'+(i===0&&opts.left!==false?' class="l"':'')+'>'+c+'</td>').join('')+'</tr>').join('')+'</table></div>';
}
// Graph drawing. nodes: {A:[x,y],…} in a 0–120 × 0–80 box; edges: [[a,b,weight?],…].
function graphSVG(nodes,edges,opts={}){
 const W=opts.w||120,H=opts.h||80,S=3.4,R=opts.r||6.5;
 const P=k=>nodes[k].map(v=>v*S+R*S+2);
 let svg='<svg class="fig-svg" viewBox="0 0 '+(W*S+2*R*S+4)+' '+(H*S+2*R*S+4)+'" role="img" aria-label="'+esc(opts.label||'Graph')+'" style="max-width:'+(opts.max||440)+'px;width:100%;display:block;margin:10px auto">';
 svg+='<defs><marker id="arr" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fig-ink,#333)"/></marker></defs>';
 for(const [a,b,w] of edges){
  const [x1,y1]=P(a),[x2,y2]=P(b),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,rr=R*S;
  svg+='<line x1="'+(x1+ux*rr)+'" y1="'+(y1+uy*rr)+'" x2="'+(x2-ux*rr)+'" y2="'+(y2-uy*rr)+'" stroke="var(--fig-ink,#333)" stroke-width="2"'+(opts.directed?' marker-end="url(#arr)"':'')+'/>';
  if(w!=null){const mx=(x1+x2)/2,my=(y1+y2)/2;svg+='<rect x="'+(mx-13)+'" y="'+(my-11)+'" width="26" height="20" rx="5" fill="#fff" stroke="var(--brand-soft,#ddd)"/><text x="'+mx+'" y="'+(my+4)+'" text-anchor="middle" font-size="14" font-weight="700" fill="var(--brand,#333)">'+w+'</text>';}
 }
 for(const k in nodes){const [x,y]=P(k);svg+='<circle cx="'+x+'" cy="'+y+'" r="'+R*S+'" fill="var(--fig-fill,#eef)" stroke="var(--fig-ink,#333)" stroke-width="2"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="17" font-weight="800" fill="var(--fig-ink,#333)">'+k+'</text>';}
 return svg+'</svg>';
}
// Binary tree drawing. node: {v, l, r}.
function treeSVG(root,opts={}){
 const pos=[];let i=0;
 (function walk(n,d){if(!n)return;walk(n.l,d+1);pos.push([n,i++,d]);walk(n.r,d+1);})(root,0);
 const depth=Math.max(...pos.map(p=>p[2])),W=Math.max(1,i-1),gx=Math.min(60,420/Math.max(1,W)),gy=62,R=18,ox=R+6,oy=R+6;
 const at=new Map(pos.map(([n,x,d])=>[n,[ox+x*gx,oy+d*gy]]));
 let svg='<svg class="fig-svg" viewBox="0 0 '+(2*ox+W*gx)+' '+(2*oy+depth*gy)+'" role="img" aria-label="Binary tree" style="max-width:'+Math.min(460,2*ox+W*gx+40)+'px;width:100%;display:block;margin:10px auto">';
 for(const [n] of pos)for(const c of [n.l,n.r])if(c){const [x1,y1]=at.get(n),[x2,y2]=at.get(c);svg+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="var(--fig-ink,#333)" stroke-width="2"/>';}
 for(const [n] of pos){const [x,y]=at.get(n);svg+='<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="var(--fig-fill,#eef)" stroke="var(--fig-ink,#333)" stroke-width="2"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="15" font-weight="800" fill="var(--fig-ink,#333)">'+n.v+'</text>';}
 return svg+'</svg>';
}
// Binary search tree from an insertion order.
function bst(values){
 let root=null;
 for(const v of values){const node={v,l:null,r:null};if(!root){root=node;continue;}let c=root;for(;;){if(v<c.v){if(!c.l){c.l=node;break;}c=c.l;}else{if(!c.r){c.r=node;break;}c=c.r;}}}
 return root;
}
const order=(n,kind,out=[])=>{if(!n)return out;if(kind==='pre')out.push(n.v);order(n.l,kind,out);if(kind==='in')out.push(n.v);order(n.r,kind,out);if(kind==='post')out.push(n.v);return out;};

/* Random connected graphs on fixed layouts (edges drawn only from a crossing-free candidate list). */
const LAYOUTS=[
 {nodes:{A:[0,40],B:[35,5],C:[35,75],D:[70,5],E:[70,75],F:[105,40]},cand:['AB','AC','BC','BD','CE','BE','DE','DF','EF']},
 {nodes:{A:[0,40],B:[30,5],C:[30,75],D:[60,40],E:[90,5],F:[90,75],G:[120,40]},cand:['AB','AC','AD','BD','CD','BE','DE','DF','CF','EG','FG','DG']},
 {nodes:{A:[0,5],B:[55,5],C:[110,5],D:[0,75],E:[55,75],F:[110,75]},cand:['AB','BC','DE','EF','AD','BE','CF','AE','BF']}
];
function randomGraph(r,opts={}){
 const L=opts.layout!=null?LAYOUTS[opts.layout]:r.pick(LAYOUTS),keys=Object.keys(L.nodes);
 const parent=Object.fromEntries(keys.map(k=>[k,k])),find=k=>parent[k]===k?k:(parent[k]=find(parent[k]));
 const edges=[],rest=[];
 for(const e of r.shuffle(L.cand.slice())){const a=find(e[0]),b=find(e[1]);if(a!==b){parent[a]=b;edges.push(e);}else rest.push(e);}
 for(const e of rest)if(r.chance(opts.extra??0.5))edges.push(e);
 const list=edges.sort().map(e=>[e[0],e[1],opts.weighted?r.int(opts.wmin||1,opts.wmax||9):null]);
 return {nodes:L.nodes,edges:list,keys};
}
function adjacency(g,directed=false){
 const adj=Object.fromEntries(g.keys.map(k=>[k,[]]));
 for(const [a,b,w] of g.edges){adj[a].push([b,w??1]);if(!directed)adj[b].push([a,w??1]);}
 for(const k in adj)adj[k].sort((x,y)=>x[0]<y[0]?-1:1);
 return adj;
}
function bfs(g,start){const adj=adjacency(g),seen=new Set([start]),q=[start],out=[];while(q.length){const v=q.shift();out.push(v);for(const [u] of adj[v])if(!seen.has(u)){seen.add(u);q.push(u);}}return out;}
function dfs(g,start){const adj=adjacency(g),seen=new Set(),out=[];(function go(v){seen.add(v);out.push(v);for(const [u] of adj[v])if(!seen.has(u))go(u);})(start);return out;}
function dijkstra(g,start){
 const adj=adjacency(g),dist=Object.fromEntries(g.keys.map(k=>[k,Infinity])),prev={},done=new Set(),steps=[];dist[start]=0;
 while(done.size<g.keys.length){
  let v=null;for(const k of g.keys)if(!done.has(k)&&(v===null||dist[k]<dist[v]))v=k;
  done.add(v);steps.push(v);
  for(const [u,w] of adj[v])if(!done.has(u)&&dist[v]+w<dist[u]){dist[u]=dist[v]+w;prev[u]=v;}
 }
 const path=t=>{const p=[t];while(p[0]!==start)p.unshift(prev[p[0]]);return p;};
 return {dist,prev,path,steps};
}

/* ---------- Formulae (AQA gives no formula sheet: these are all to learn) ---------- */
const F={};
const add=(sec,list)=>list.forEach(([k,tex])=>F[k]={sec,tex});
add('Data representation',[
 ['range',T`\text{unsigned } n \text{ bits: } 0 \text{ to } 2^n - 1`],
 ['twosRange',T`\text{two's complement } n \text{ bits: } -2^{n-1} \text{ to } 2^{n-1} - 1`],
 ['values',T`n \text{ bits represent } 2^n \text{ different values}`],
 ['image',T`\text{image size (bits)} = \text{width} \times \text{height} \times \text{colour depth}`],
 ['colours',T`\text{number of colours} = 2^{\text{colour depth}}`],
 ['sound',T`\text{sound size (bits)} = \text{sample rate} \times \text{sample resolution} \times \text{seconds}`],
 ['nyquist',T`\text{sample rate} \geq 2 \times \text{highest frequency}`],
 ['relerr',T`\text{relative error} = \dfrac{\text{absolute error}}{\text{true value}}`]
]);
add('Units',[
 ['kibi',T`1\ \text{KiB} = 2^{10} = 1024 \text{ bytes} \qquad 1\ \text{kB} = 10^{3} = 1000 \text{ bytes}`],
 ['bigger',T`\text{KiB} \to \text{MiB} \to \text{GiB} \to \text{TiB: each} \times 2^{10} \qquad \text{kB} \to \text{MB} \to \text{GB} \to \text{TB: each} \times 10^{3}`]
]);
add('Communication',[
 ['bitrate',T`\text{bit rate} = \text{baud rate} \times \text{bits per signal}`],
 ['levels',T`\text{bits per signal} = \log_2(\text{number of signal levels})`],
 ['time',T`\text{transmission time} = \dfrac{\text{file size (bits)}}{\text{bit rate}}`],
 ['hosts',T`\text{hosts on a } /n \text{ subnet} = 2^{32-n} - 2`]
]);
add('Computer architecture',[
 ['address',T`\text{addressable locations} = 2^{\text{address bus width}}`],
 ['opcode',T`\text{instructions possible} = 2^{\text{opcode bits}}`]
]);

/* ---------- Shared question types for chapter files ---------- */
const allDefs=()=>window.LAB_CHAPTERS.flatMap(c=>(c.defs||[]).map(d=>[...d,c.id]));
function defsType(extra={}){
 return {id:'definitions',name:'Definitions',marks:1,quick:true,...extra,gen(r){
  const ch=window.LAB_CHAPTERS.find(c=>c.types?.some(t=>t.gen===this.gen))||{};
  const own=(ch.defs||[]),pool=allDefs();
  const [term,def]=r.pick(own);
  const others=r.shuffle([...own.filter(d=>d[0]!==term),...r.shuffle(pool.filter(d=>d[0]!==term)).slice(0,6)]);
  const seen=new Set([term]),wrong=[];for(const d of others){if(!seen.has(d[0])){seen.add(d[0]);wrong.push(d);}if(wrong.length===3)break;}
  if(r.chance(.5))return {q:'Which term matches this definition?<br><i>“'+def+'”</i>',a:LK.mc(term,wrong.map(d=>d[0])),hint:'Look for the key idea in the definition.',steps:[['Term',term],['Definition',def]]};
  return {q:'Which is the correct definition of <b>'+term+'</b>?',a:LK.mc(def,wrong.map(d=>d[1])),hint:'Check each part of the definition, not just the first few words.',steps:[['Definition',def]]};
 }};
}
function bankType(key,extra={}){
 return {id:'concepts',name:'Concept check',marks:1,quick:true,...extra,gen(r){return LK.bankQ(r,window.CBANK[key].mc,{hint:extra.hint});}};
}
// A multiple-choice type from a list of [question, correct, [wrong…], why].
function mcType(id,name,list,extra={}){
 return {id,name,marks:1,quick:true,...extra,gen(r){const [q,a,w,why]=r.pick(list);return {q,a:LK.mc(a,r.shuffle(w.slice()).slice(0,3)),hint:extra.hint||'Rule out the options you know are wrong first.',steps:[['Answer',a],...(why?[['Why',why]]:[])]};}};
}

window.CSX={T,bin,nib,hex,twos,fromTwos,table,graphSVG,treeSVG,bst,order,randomGraph,adjacency,bfs,dfs,dijkstra,F,defsType,bankType,mcType};

/* ---------- Quick reference page ---------- */
const PSEUDO=[
 ['Assignment',"total ← 0"],['Constant',"CONSTANT VAT ← 0.2"],['Arithmetic','+  -  *  /  DIV  MOD'],['Comparison','=  ≠  <  >  ≤  ≥'],['Boolean','AND  OR  NOT'],
 ['Input / output','name ← USERINPUT\nOUTPUT "Hello " + name'],
 ['Selection','IF x > 10 THEN\n  OUTPUT "big"\nELSE IF x > 5 THEN\n  OUTPUT "medium"\nELSE\n  OUTPUT "small"\nENDIF'],
 ['Count-controlled loop','FOR i ← 1 TO 5\n  OUTPUT i\nENDFOR'],
 ['Condition-controlled loops','WHILE x < 100\n  x ← x * 2\nENDWHILE\n\nREPEAT\n  x ← x - 1\nUNTIL x = 0'],
 ['Subroutines','SUBROUTINE area(width, height)\n  RETURN width * height\nENDSUBROUTINE'],
 ['Arrays','scores ← [12, 7, 30]\nOUTPUT scores[0]     # first item if indexed from 0\ngrid[2][1] ← 5'],
 ['String handling',"LEN('hello')                → 5\nPOSITION('hello', 'l')      → 2\nSUBSTRING(1, 3, 'hello')    → 'ell'\n'abc' + 'def'               → 'abcdef'"],
 ['Conversions',"STRING_TO_INT('42')  INT_TO_STRING(42)\nSTRING_TO_REAL('2.5')  REAL_TO_STRING(2.5)\nCHAR_TO_CODE('A') → 65   CODE_TO_CHAR(97) → 'a'"],
 ['Random numbers','RANDOM_INT(1, 6)   # 1 to 6 inclusive']
];
const ASM=[['LDR Rd, &lt;memory ref&gt;','Load the value in memory into register d'],['STR Rd, &lt;memory ref&gt;','Store the value in register d into memory'],['ADD Rd, Rn, &lt;operand2&gt;','Rd ← Rn + operand2'],['SUB Rd, Rn, &lt;operand2&gt;','Rd ← Rn − operand2'],
 ['MOV Rd, &lt;operand2&gt;','Copy operand2 into Rd'],['CMP Rn, &lt;operand2&gt;','Compare Rn with operand2'],['B &lt;label&gt;','Always branch to label'],['B&lt;cond&gt; &lt;label&gt;','Branch if the last comparison was EQ, NE, GT or LT'],
 ['AND / ORR / EOR Rd, Rn, &lt;operand2&gt;','Bitwise AND, OR, XOR'],['MVN Rd, &lt;operand2&gt;','Bitwise NOT of operand2 into Rd'],['LSL / LSR Rd, Rn, &lt;operand2&gt;','Logical shift left / right by operand2 places'],['HALT','Stop the program']];
const BOOL=[['Identity',T`A \cdot 1 = A \qquad A + 0 = A`],['Null',T`A \cdot 0 = 0 \qquad A + 1 = 1`],['Idempotent',T`A \cdot A = A \qquad A + A = A`],['Complement',T`A \cdot \overline{A} = 0 \qquad A + \overline{A} = 1`],
 ['Double negation',T`\overline{\overline{A}} = A`],['Commutative',T`A \cdot B = B \cdot A \qquad A + B = B + A`],['Distributive',T`A \cdot (B + C) = A \cdot B + A \cdot C \qquad A + B \cdot C = (A + B) \cdot (A + C)`],
 ['Absorption',T`A + A \cdot B = A \qquad A \cdot (A + B) = A`],['De Morgan',T`\overline{A \cdot B} = \overline{A} + \overline{B} \qquad \overline{A + B} = \overline{A} \cdot \overline{B}`]];
const BIGO=[['O(1)','Constant','Indexing an array, pushing onto a stack'],['O(log n)','Logarithmic','Binary search'],['O(n)','Linear','Linear search, traversing a list'],['O(n log n)','Linearithmic','Merge sort'],['O(n²)','Polynomial (quadratic)','Bubble sort, nested loops over the data'],['O(2ⁿ)','Exponential','Brute-force subsets; intractable'],['O(n!)','Factorial','Brute-force travelling salesman; intractable']];
const SECTIONS=['Data representation','Units','Communication','Computer architecture'];

window.LAB={
 name:'CS Lab',brandIcon:'⌘',titleTail:'AQA A level Computer Science',storageKey:'cs-lab-v2',
 specUrl:'https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517',specLabel:'AQA specification',
 units:[
  {id:'prog',name:'Programming',short:'Programming',paper:'Paper 1 · on screen'},
  {id:'ds',name:'Data structures',short:'Data structures',paper:'Paper 1 · on screen'},
  {id:'alg',name:'Algorithms',short:'Algorithms',paper:'Paper 1 · on screen'},
  {id:'toc',name:'Theory of computation',short:'Theory',paper:'Paper 1 · on screen'},
  {id:'rep',name:'Data representation',short:'Data representation',paper:'Paper 2 · written'},
  {id:'sys',name:'Computer systems & architecture',short:'Systems',paper:'Paper 2 · written'},
  {id:'net',name:'Networking & consequences',short:'Networking',paper:'Paper 2 · written'},
  {id:'data',name:'Databases, Big Data & functional programming',short:'Data & functional',paper:'Paper 2 · written'}
 ],
 chapterWord:'Chapter',
 yearLabel:ch=>ch.year===1?'YEAR 1':'YEAR 2',
 levelTitles:['Bit Flipper','Byte Builder','Loop Tracer','Subroutine Caller','Stack Pusher','Queue Keeper','Tree Climber','Graph Walker','Sort Master','Path Finder','State Machine','Regex Wrangler','Hex Wizard','Float Normaliser','Gate Keeper','Register Reader','Packet Router','Query Writer','Function Folder','CS Lab Legend'],
 hero:{eyebrow:'AQA A level Computer Science · 7517',hello:'Let’s learn some computer science.',art:'⌘'},
 numPlaceholder:'Type a number',
 mixedHeading:'Which paper?',
 mixed:[['p1','Paper 1 · Programming, data structures, algorithms & theory',['prog','ds','alg','toc']],['p2','Paper 2 · Representation, systems, networking & data',['rep','sys','net','data']],['y1','Year 1 topics only',null],['all','Everything',['prog','ds','alg','toc','rep','sys','net','data']]],
 blitzName:'CS Blitz',blitzTip:'Binary and hex: spaces don’t matter. For lists, type the items separated by commas.',
 testNote:'No calculator is allowed in Paper 2, so try these without one. Pseudocode is in the AQA exam style; see the <a href="#/ref">quick reference</a>.',
 footer:'Independent of AQA. Content follows the AQA A level Computer Science (7517) specification: always check against the <a href="https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517" target="_blank" rel="noopener">official copy</a>.',
 formulae:F,refHelp:'Formulae',refBadge:'Quick reference',
 ref:{nav:'Quick reference',icon:'book',render(){
  return '<div class="page-head"><div class="eyebrow">Quick reference</div><h1>Pseudocode, laws and formulae.</h1><p>AQA gives you no formula sheet, so everything here needs learning. Definitions are on the <a href="#/cards">flashcards</a>. <a href="https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517" target="_blank" rel="noopener">AQA specification</a></p></div>'+
   '<div class="booklet-sec"><h2>Pseudocode (AQA exam style)</h2><div class="booklet-sub"><p class="learn-note">Exam questions say whether arrays are indexed from 0 or 1: check every time. Questions in this lab always say.</p>'+table(['Construct','Example'],PSEUDO.map(([a,b])=>[a,LK.code(b)]))+'</div></div>'+
   '<div class="booklet-sec"><h2>Assembly language (AQA instruction set)</h2><div class="booklet-sub"><p class="learn-note">Registers are R0 to R12. &lt;operand2&gt; is either #n (an immediate value) or Rm (a register). &lt;memory ref&gt; is a direct address.</p>'+table(['Instruction','Meaning'],ASM.map(([a,b])=>['<code class="ic">'+a+'</code>',b]))+'</div></div>'+
   '<div class="booklet-sec"><h2>Boolean algebra</h2><div class="booklet-sub">'+table(['Law','Rule'],BOOL.map(([a,b])=>[a,'$'+b+'$']))+'</div></div>'+
   '<div class="booklet-sec"><h2>Time complexity</h2><div class="booklet-sub">'+table(['Big O','Name','Example'],BIGO)+'<p class="learn-note">Polynomial time or better is <b>tractable</b>; exponential and factorial are <b>intractable</b>.</p></div></div>'+
   SECTIONS.map(sec=>'<div class="booklet-sec"><h2>'+sec+'</h2><div class="booklet-sub">'+Object.values(F).filter(f=>f.sec===sec).map(f=>'<div class="bf">$$'+f.tex+'$$</div>').join('')+'</div></div>').join('');
 }},
 cards:{title:'Definitions you must learn.',lead:'Paper 2 asks for definitions word for word, and Paper 1 needs them for the theory questions.',get deck(){
  const unit=id=>(window.LAB.units.find(u=>u.id===id)||{}).short||'';
  return window.LAB_CHAPTERS.flatMap(c=>(c.defs||[]).map(([front,back])=>({front,back,topic:unit(c.unit)})));
 }},
 sort:{title:'This or that?',short:'Sort compression, memory, translators, structures and keys into the right group.',rounds:15,
  lead:'Each card belongs to one of two groups. Pick the right one.',items:[]}
};

/* Sorting game items */
const S=(list,opts,whyFor)=>list.forEach(([q,c,why])=>window.LAB.sort.items.push({q:'<div style="font-size:24px;font-weight:800">'+q+'</div>',opts,correct:c,why:why||whyFor(c)}));
S([['PNG',1],['JPEG',0],['MP3',0],['ZIP',1],['FLAC',1],['Run-length encoding',1],['Dictionary-based compression',1],['Removing sounds humans cannot hear',0],['Reducing colour depth',0],['GIF',1]],
 ['Lossy','Lossless'],c=>c?'The original data can be rebuilt exactly.':'Some data is permanently removed to make the file smaller.');
S([['RAM',0],['ROM',1],['Cache',0],['SSD',1],['Registers',0],['Hard disk',1],['Flash memory',1]],
 ['Volatile','Non-volatile'],c=>c?'It keeps its contents when the power is off.':'Its contents are lost when the power is off.');
S([['Translates the whole program at once',0],['Translates and runs one line at a time',1],['Produces an executable file',0],['Stops at the first error it meets',1],['Source code is not needed to run the result',0],['Handy while developing and debugging',1]],
 ['Compiler','Interpreter'],c=>c?'An interpreter translates and executes statements one at a time.':'A compiler translates all the source code into object code before it runs.');
S([['Last in, first out',0],['First in, first out',1],['Undo in a text editor',0],['Printer jobs waiting',1],['Subroutine return addresses',0],['Keyboard buffer',1],['Evaluating Reverse Polish',0],['Breadth-first search',1],['Depth-first search',0]],
 ['Stack','Queue'],c=>c?'Items leave in the order they arrived (FIFO).':'The last item added is the first removed (LIFO).');
S([['One shared key',0],['Public and private key pair',1],['Faster for large amounts of data',0],['Solves the key distribution problem',1],['Used for digital signatures',1],['Caesar cipher',0],['Vernam cipher',0]],
 ['Symmetric','Asymmetric'],c=>c?'Asymmetric encryption uses a public key and a matching private key.':'Symmetric encryption uses the same key to encrypt and decrypt.');
S([['Operating system',0],['Word processor',1],['Disk defragmenter',0],['Web browser',1],['Compiler',0],['Spreadsheet',1],['Antivirus utility',0],['Video game',1]],
 ['System software','Application software'],c=>c?'It does a task for the user.':'It runs, manages or maintains the computer itself.');
})();
