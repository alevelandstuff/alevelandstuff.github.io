/* CS Lab · Data structures (AQA 4.2). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table,graphSVG,treeSVG,bst,randomGraph,adjacency}=CSX,{code,int,txt,mc,olist}=LK;

/* ======================= 6. Arrays, records and files ======================= */
labChapter({id:'cs-arrays',unit:'ds',year:1,num:6,title:'Arrays, records and files',blurb:'One- and two-dimensional arrays, records, static and dynamic structures, text and binary files',spec:'4.2.1',
defs:[['Array','A data structure that holds a fixed number of items of the same data type under one identifier, accessed by index.'],['Record','A data structure that groups related fields, which may be of different data types.'],['Static data structure','A data structure whose size is fixed when it is created.'],['Dynamic data structure','A data structure whose size can change while the program runs.'],['Text file','A file that stores data as a sequence of characters, readable by a human.'],['Binary file','A file that stores data in the same binary form used in memory, not as readable characters.']],
learn:[
 {t:'note',h:'Arrays',b:'<p>An array stores many values of the same type under one name. Each item is reached by its <b>index</b>. A 2D array is an array of arrays: <code class="ic">grid[row][column]</code>. Always check whether the question indexes from 0 or 1.</p>'},
 {t:'code',h:'A 2D array (indexed from 0)',code:"grid ← [[4, 9, 2],\n        [3, 5, 7],\n        [8, 1, 6]]\nOUTPUT grid[1][2]    # row 1, column 2 → 7"},
 {t:'note',h:'Records',b:'<p>A record groups fields of different types: a <code class="ic">Student</code> record might have <code class="ic">name</code> (string), <code class="ic">age</code> (integer) and <code class="ic">hasPaid</code> (Boolean). Fields are accessed with a dot: <code class="ic">s.age</code>.</p>'},
 {t:'note',h:'Static vs dynamic',b:'<p><b>Static</b> structures (arrays) have a fixed size: memory may be wasted, but access is fast and simple. <b>Dynamic</b> structures (linked lists, lists in Python) grow and shrink using the <b>heap</b>, so memory is only used when needed, but they need pointers and may overflow the heap.</p>'},
 {t:'note',h:'Files',b:'<p><b>Text files</b> store characters, so they can be opened in any text editor (CSV is a common format). <b>Binary files</b> store data as it is held in memory: smaller and faster to process, but not human-readable. Files keep data after the program ends.</p>'},
 {t:'code',h:'Reading a text file',code:"file ← OPEN('scores.txt')\nWHILE NOT END_OF_FILE(file)\n  line ← READ_LINE(file)\n  OUTPUT line\nENDWHILE\nCLOSE(file)"}
],
types:[
 bankType('structures'),
 {id:'index1d',name:'1D array indexing',marks:1,quick:true,gen(r){
  const n=r.int(5,8),arr=Array.from({length:n},()=>r.int(1,99)),base=r.pick([0,1]),i=r.int(base,n-1+base);
  return {q:'The array is indexed from <b>'+base+'</b>. What is output?'+code('data ← ['+arr.join(', ')+']\nOUTPUT data['+i+']'),a:int(arr[i-base]),hint:'Count positions starting from '+base+'.',steps:[['Positions',arr.map((v,k)=>(k+base)+': '+v).join('  ')],['Output',String(arr[i-base])]]};
 }},
 {id:'index2d',name:'2D arrays',marks:1,quick:true,gen(r){
  const R=3,Cn=r.int(3,4),g=Array.from({length:R},()=>Array.from({length:Cn},()=>r.int(1,30))),i=r.int(0,R-1),j=r.int(0,Cn-1),sum=r.chance(.4);
  const src='grid ← ['+g.map(row=>'['+row.join(', ')+']').join(',\n        ')+']';
  if(sum){const s=g[i].reduce((a,b)=>a+b,0);return {q:'The array is indexed from 0, as grid[row][column]. What is output?'+code(src+'\ntotal ← 0\nFOR c ← 0 TO '+(Cn-1)+'\n  total ← total + grid['+i+'][c]\nENDFOR\nOUTPUT total'),a:int(s),hint:'Add up every value in row '+i+'.',steps:[['Row '+i,g[i].join(' + ')],['Output',String(s)]]};}
  return {q:'The array is indexed from 0, as grid[row][column]. What is output?'+code(src+'\nOUTPUT grid['+i+']['+j+']'),a:int(g[i][j]),hint:'Find row '+i+' first (counting from 0), then column '+j+'.',steps:[['Row '+i,'['+g[i].join(', ')+']'],['Column '+j,String(g[i][j])]]};
 }},
 {id:'records',name:'Records',marks:1,quick:true,gen(r){
  const people=r.shuffle([['Amir',17,'True'],['Bea',16,'False'],['Cal',18,'True'],['Dee',17,'False'],['Eli',16,'True']]).slice(0,3);
  const k=r.int(0,2),field=r.pick(['name','age','hasPaid']),col={name:0,age:1,hasPaid:2}[field];
  const v=people[k][col];
  return {q:'An array of Student records is indexed from 0. Each record has fields name, age and hasPaid. What is output?'+code(people.map((p,i)=>'students['+i+'] ← Student("'+p[0]+'", '+p[1]+', '+p[2]+')').join('\n')+'\nOUTPUT students['+k+'].'+field),a:field==='age'?int(v):field==='hasPaid'?mc(v,[v==='True'?'False':'True']):txt(v),hint:'Find record '+k+', then the '+field+' field.',steps:[['Record '+k,people[k].join(', ')],['Field '+field,String(v)]]};
 }},
 mcType('static','Static or dynamic?',[
  ['Which is an advantage of a static data structure?','Its size is fixed, so memory addresses are simple and access is fast',['It can grow when more data arrives','It never wastes memory','It does not need an index'],''],
  ['Which is a disadvantage of a static data structure?','Memory may be wasted if it is not full',['It cannot be indexed','It is slower to access','It can overflow the heap'],''],
  ['Where is memory for a dynamic data structure allocated?','From the heap',['From the stack frame of main','From ROM','From the registers'],''],
  ['Which is a dynamic data structure?','A linked list',['A fixed-size array','A constant','A record with three fields'],''],
  ['Why might a binary file be chosen over a text file?','It is smaller and faster to read, because data is stored as it is in memory',['It can be read in any text editor','It is always encrypted','It can only store strings'],''],
  ['Which statement about text files is true?','They store data as characters, so people can read them',['They cannot be read by programs','They store data exactly as held in memory','They are always smaller than binary files'],'']
 ]),
 defsType()
]});

/* ======================= 7. Stacks and queues ======================= */
labChapter({id:'cs-stacks',unit:'ds',year:1,num:7,title:'Stacks and queues',blurb:'Stack and queue operations, linear, circular and priority queues, and pointers',spec:'4.2.2–4.2.3',
defs:[['Stack','A last in, first out (LIFO) data structure: items are added and removed at the top.'],['Queue','A first in, first out (FIFO) data structure: items are added at the rear and removed from the front.'],['Circular queue','A queue in which the rear pointer wraps round to the start of the array, so freed spaces are reused.'],['Priority queue','A queue where each item has a priority and higher-priority items are removed first.'],['Stack overflow','Trying to push an item onto a stack that is full.'],['Stack underflow','Trying to pop an item from an empty stack.']],
learn:[
 {t:'note',h:'Stacks',b:'<p>Operations: <b>push</b> (add to top), <b>pop</b> (remove and return the top), <b>peek</b> (return the top without removing it), <b>isEmpty</b>, <b>isFull</b>. A stack pointer holds the index of the top item. Uses: the call stack, undo, back buttons, evaluating Reverse Polish.</p>'},
 {t:'code',h:'Push and pop (array indexed from 0, top starts at −1)',code:"SUBROUTINE push(item)\n  IF top = MAX - 1 THEN\n    OUTPUT 'Stack overflow'\n  ELSE\n    top ← top + 1\n    stack[top] ← item\n  ENDIF\nENDSUBROUTINE\n\nSUBROUTINE pop()\n  IF top = -1 THEN\n    OUTPUT 'Stack underflow'\n  ELSE\n    item ← stack[top]\n    top ← top - 1\n    RETURN item\n  ENDIF\nENDSUBROUTINE"},
 {t:'note',h:'Queues',b:'<p>Operations: <b>enqueue</b> (add at rear), <b>dequeue</b> (remove from front), isEmpty, isFull. In a <b>linear</b> queue the front moves along the array and freed spaces are wasted. A <b>circular</b> queue wraps round: <code class="ic">rear ← (rear + 1) MOD size</code>. A <b>priority</b> queue removes the highest-priority item first. Uses: print queues, keyboard buffers, breadth-first search.</p>'},
 {t:'worked',h:'Worked example: circular queue',q:'A circular queue in an array of size 6 (indexed 0–5) has front = 4 and rear = 5. Three items are enqueued. Where is rear now?',steps:[['First','rear = (5 + 1) MOD 6 = 0'],['Second','rear = 1'],['Third','rear = 2']]},
 {t:'trap',b:'Pop removes the item; peek does not. After <code class="ic">pop()</code> the next item down is the new top.'}
],
types:[
 bankType('stacks'),
 {id:'stack-ops',name:'Stack operations',marks:2,quick:true,gen(r){
  const st=[],ops=[],log=[];let last=null;const n=r.int(5,8);
  for(let i=0;i<n;i++){if(st.length>0&&r.chance(.38)){last=st.pop();ops.push('x ← pop()');log.push('pop → '+last+'; stack: ['+st.join(', ')+']');}else{const v=r.int(1,50);st.push(v);ops.push('push('+v+')');log.push('push '+v+'; stack: ['+st.join(', ')+']');}}
  if(!st.length){const v=r.int(1,50);st.push(v);ops.push('push('+v+')');log.push('push '+v+'; stack: ['+st.join(', ')+']');}
  const ask=r.chance(.5)||last===null?'peek':'x';
  return {q:'A stack starts empty. These operations run in order. '+(ask==='peek'?'What does <code class="ic">peek()</code> return at the end?':'What is the value of <code class="ic">x</code> at the end?')+code(ops.join('\n')),a:int(ask==='peek'?st[st.length-1]:last),hint:'Write the stack after each step, with the top on the right.',
   steps:[['Trace (top on the right)',log.join('<br>')],['Answer',String(ask==='peek'?st[st.length-1]:last)]]};
 }},
 {id:'queue-ops',name:'Queue operations',marks:2,quick:true,gen(r){
  const q=[],ops=[],log=[];const n=r.int(5,8);let last=null;
  for(let i=0;i<n;i++){if(q.length>0&&r.chance(.38)){last=q.shift();ops.push('x ← dequeue()');log.push('dequeue → '+last+'; queue: ['+q.join(', ')+']');}else{const v=r.int(1,50);q.push(v);ops.push('enqueue('+v+')');log.push('enqueue '+v+'; queue: ['+q.join(', ')+']');}}
  if(!q.length){const v=r.int(1,50);q.push(v);ops.push('enqueue('+v+')');log.push('enqueue '+v+'; queue: ['+q.join(', ')+']');}
  const front=r.chance(.5)||last===null;
  return {q:'A queue starts empty. These operations run in order. '+(front?'Which item is at the <b>front</b> of the queue at the end?':'What is the value of <code class="ic">x</code> at the end?')+code(ops.join('\n')),a:int(front?q[0]:last),hint:'Items join at the rear (right) and leave from the front (left).',
   steps:[['Trace (front on the left)',log.join('<br>')],['Answer',String(front?q[0]:last)]]};
 }},
 {id:'circular',name:'Circular queue pointers',marks:2,gen(r){
  const size=r.int(5,8),front=r.int(0,size-1),len=r.int(1,size-3),rear=(front+len-1)%size,add=r.int(1,size-len),del=r.int(0,Math.min(len,3));
  const newRear=(rear+add)%size,newFront=(front+del)%size,count=len+add-del,ask=r.int(0,2);
  const val=[newRear,newFront,count][ask];
  return {q:'A circular queue is stored in an array of size '+size+' indexed from 0. Front = '+front+' and rear = '+rear+' (the rear pointer points at the last item). Then '+add+' item'+(add>1?'s are':' is')+' enqueued and '+del+' item'+(del!==1?'s are':' is')+' dequeued. What is '+['the new rear pointer','the new front pointer','the number of items in the queue'][ask]+'?',a:int(val),hint:'Pointers move on by 1 and wrap round: (pointer + 1) MOD '+size+'.',
   steps:[['Rear',' ('+rear+' + '+add+') MOD '+size+' = '+newRear],['Front','('+front+' + '+del+') MOD '+size+' = '+newFront],['Items',len+' + '+add+' − '+del+' = '+count],['Answer',String(val)]]};
 }},
 mcType('uses','Choosing stacks and queues',[
  ['Which data structure is used to store return addresses when subroutines are called?','A stack',['A queue','A hash table','A graph'],'The most recent call returns first (LIFO).'],
  ['Which data structure suits a print queue shared by many users?','A queue',['A stack','A binary tree','A dictionary'],'Jobs are printed in the order they arrive (FIFO).'],
  ['Which data structure suits the undo feature of a text editor?','A stack',['A queue','A circular queue','A graph'],'The most recent action is undone first.'],
  ['Which is an advantage of a circular queue over a linear queue in an array?','Spaces freed at the front are reused',['Items can be removed from the middle','It can hold unlimited items','It is a LIFO structure'],''],
  ['In a priority queue, which item is dequeued first?','The item with the highest priority',['The item that arrived first, always','The item that arrived last','A random item'],'Items of equal priority leave in arrival order.'],
  ['What is the result of calling pop() on an empty stack?','Stack underflow',['Stack overflow','It returns 0','It returns the bottom item'],''],
  ['What does peek() do?','Returns the top item without removing it',['Removes the top item','Removes the bottom item','Empties the stack'],'']
 ]),
 defsType()
]});

/* ======================= 8. Graphs and trees ======================= */
const LET=['A','B','C','D','E','F','G'];
labChapter({id:'cs-graphs',unit:'ds',year:2,num:8,title:'Graphs and trees',blurb:'Graph terms, adjacency matrices and lists, trees and binary search trees',spec:'4.2.4–4.2.5',
defs:[['Graph','A data structure made of vertices (nodes) connected by edges (arcs).'],['Weighted graph','A graph where each edge has a value, such as a distance or cost.'],['Directed graph','A graph where edges have a direction and can only be followed one way.'],['Adjacency matrix','A table showing which pairs of vertices are connected by an edge.'],['Adjacency list','A list, for each vertex, of the vertices it is connected to.'],['Tree','A connected, undirected graph with no cycles.'],['Rooted tree','A tree in which one vertex is the root and every edge is directed away from it.'],['Binary tree','A rooted tree in which each node has at most two children.']],
learn:[
 {t:'note',h:'Graphs',b:'<p>A graph has <b>vertices</b> and <b>edges</b>. Edges may be <b>weighted</b> and/or <b>directed</b>. The <b>degree</b> of a vertex is the number of edges meeting it. Graphs model road maps, networks, social connections and state changes.</p>'},
 {t:'note',h:'Representing a graph',b:'<p>An <b>adjacency matrix</b> is a 2D array: entry [i][j] is 1 (or the weight) if there is an edge. An <b>adjacency list</b> stores only the neighbours of each vertex.</p>'+table(['','Adjacency matrix','Adjacency list'],[['Memory','Always n² entries: wasteful for sparse graphs','Only stores edges that exist: good for sparse graphs'],['Is A joined to B?','Instant: look up one cell','Must search A’s list'],['Best for','Dense graphs (many edges)','Sparse graphs (few edges)']])},
 {t:'note',h:'Trees',b:'<p>A <b>tree</b> is connected with no cycles; with n vertices it has n − 1 edges. A <b>rooted</b> tree has a root, parents, children and leaves. In a <b>binary search tree</b>, each node’s left subtree holds smaller values and its right subtree larger ones, so searching takes about log₂ n steps when the tree is balanced.</p>'},
 {t:'worked',h:'Worked example: building a BST',q:'Insert 50, 30, 70, 20, 40, 60 in that order.',steps:[['Root','50'],['30 < 50','left of 50'],['70 > 50','right of 50'],['20','left of 50, then left of 30'],['40','left of 50, then right of 30'],['60','right of 50, then left of 70']]},
 {t:'html',b:treeSVG(bst([50,30,70,20,40,60]))}
],
types:[
 bankType('trees'),
 {id:'matrix',name:'Adjacency matrices',marks:1,quick:true,gen(r){
  const g=randomGraph(r,{weighted:r.chance(.5),extra:.45}),w=g.edges[0][2]!=null,[a,b]=r.pick([r.pick(g.edges).slice(0,2),r.shuffle(g.keys.slice()).slice(0,2)]);
  const e=g.edges.find(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a)),v=e?(w?e[2]:1):0;
  return {q:'This graph is stored as an adjacency matrix'+(w?' holding the edge weights (0 means no edge)':' (1 for an edge, 0 for none)')+'. What is the entry in row '+a+', column '+b+'?',fig:graphSVG(g.nodes,g.edges),a:int(v),hint:'Is there an edge between '+a+' and '+b+'?',steps:[['Edge '+a+'–'+b+'?',e?'Yes'+(w?', weight '+e[2]:''):'No'],['Entry',String(v)]]};
 }},
 {id:'degree',name:'Degree and edges',marks:1,quick:true,gen(r){
  const g=randomGraph(r,{extra:.5}),adj=adjacency(g);
  if(r.chance(.5)){const v=r.pick(g.keys);return {q:'What is the degree of vertex '+v+'?',fig:graphSVG(g.nodes,g.edges),a:int(adj[v].length),hint:'Count the edges that meet '+v+'.',steps:[['Neighbours of '+v,adj[v].map(x=>x[0]).join(', ')],['Degree',String(adj[v].length)]]};}
  const n=g.keys.length,m=g.edges.length,M=g.keys.map(x=>g.keys.map(y=>adj[x].some(z=>z[0]===y)?1:0));
  return {q:'An undirected graph has this adjacency matrix. How many edges does it have?'+table(['',...g.keys],g.keys.map((k,i)=>['<b>'+k+'</b>',...M[i]]),{num:true}),a:int(m),hint:'Each edge appears twice in the matrix of an undirected graph.',steps:[['Count the 1s',String(2*m)],['Halve it',m+' edges']]};
 }},
 {id:'adjlist',name:'Adjacency lists',marks:1,quick:true,gen(r){
  const g=randomGraph(r,{extra:.5}),adj=adjacency(g),v=r.pick(g.keys),right=adj[v].map(x=>x[0]).join(', ');
  const wrongs=new Set();for(const k of r.shuffle(g.keys.slice()))if(k!==v){const s=adj[k].map(x=>x[0]).join(', ');if(s!==right)wrongs.add(s);}
  const extra=g.keys.filter(k=>k!==v&&!adj[v].some(x=>x[0]===k));if(extra.length)wrongs.add([...adj[v].map(x=>x[0]),extra[0]].sort().join(', '));
  if(adj[v].length>1)wrongs.add(adj[v].slice(1).map(x=>x[0]).join(', '));
  return {q:'In the adjacency list for this graph, which list is stored for vertex '+v+'?',fig:graphSVG(g.nodes,g.edges),a:mc(right,[...wrongs].filter(s=>s!==right).slice(0,3)),hint:'List every vertex joined directly to '+v+'.',steps:[['Neighbours of '+v,right]]};
 }},
 {id:'bst',name:'Binary search trees',marks:2,gen(r){
  const vals=[];while(vals.length<7){const v=r.int(10,99);if(!vals.includes(v))vals.push(v);}
  const root=bst(vals),nodes=[];(function w(n,p){if(!n)return;nodes.push([n,p]);w(n.l,n);w(n.r,n);})(root,null);
  const [node,parent]=r.pick(nodes.filter(x=>x[1]));
  if(r.chance(.5))return {q:'These values are inserted into an empty binary search tree in this order: '+vals.join(', ')+'. What is the parent of '+node.v+'?',a:int(parent.v),hint:'Insert each value in turn: smaller goes left, larger goes right.',steps:[['The tree',treeSVG(root)],['Parent of '+node.v,String(parent.v)]]};
  let c=root,cmp=[];const target=r.pick(vals);while(c){cmp.push(c.v);if(c.v===target)break;c=target<c.v?c.l:c.r;}
  return {q:'Search this binary search tree for '+target+'. How many nodes are compared with '+target+' (including the node that matches)?',fig:treeSVG(root),a:int(cmp.length),hint:'Start at the root and go left if smaller, right if larger.',steps:[['Path',cmp.join(' → ')],['Comparisons',String(cmp.length)]]};
 }},
 mcType('choose','Matrix or list? Tree or not?',[
  ['A graph has 1000 vertices but only 1500 edges. Which representation uses less memory?','An adjacency list',['An adjacency matrix','They always use the same memory','A binary tree'],'The graph is sparse; a matrix would need a million entries.'],
  ['When is an adjacency matrix a good choice?','When the graph is dense and you often check whether two vertices are joined',['When the graph is very sparse','When the graph has no edges','Only for trees'],'Looking up one cell is instant.'],
  ['A connected graph has 8 vertices and 7 edges. What must it be?','A tree',['A complete graph','A directed graph','A graph with a cycle'],'A connected graph with n − 1 edges has no cycles.'],
  ['Which describes a tree?','A connected, undirected graph with no cycles',['Any graph with a root','A graph where every vertex has two edges','A directed graph with cycles'],''],
  ['In a binary search tree, where are values smaller than a node stored?','In its left subtree',['In its right subtree','Above it','In a separate list'],''],
  ['Which is a typical use of a graph?','Modelling a road network to find routes',['Storing a stack of undo actions','Holding a single integer','Sorting a list in place'],'']
 ]),
 defsType()
]});

/* ======================= 9. Hash tables, dictionaries and vectors ======================= */
labChapter({id:'cs-hashing',unit:'ds',year:2,num:9,title:'Hash tables, dictionaries and vectors',blurb:'Hashing, collisions and rehashing, dictionaries, and vector arithmetic',spec:'4.2.6–4.2.8',
defs:[['Hash table','A data structure that stores key–value pairs at positions calculated from the key by a hashing algorithm.'],['Hashing algorithm','A function that converts a key into an index (address) in a hash table.'],['Collision','When two different keys hash to the same index.'],['Rehashing','Finding another position for a key when a collision occurs, for example by checking the next free slot.'],['Dictionary','A collection of key–value pairs in which each key is unique and is used to look up its value.'],['Vector','A quantity with several components, which can be represented as a list of numbers.'],['Dot product','The sum of the products of the corresponding components of two vectors.'],['Convex combination','A combination αu + βv of two vectors where α and β are non-negative and α + β = 1.']],
learn:[
 {t:'note',h:'Hash tables',b:'<p>A hashing algorithm turns a key into an index, so items can be found in about one step (O(1)) instead of searching. A common method is <code class="ic">key MOD table size</code>; strings can be hashed by adding character codes first. A good hash function spreads keys evenly and is quick to calculate.</p><p>A <b>collision</b> happens when two keys give the same index. With <b>linear probing</b> (open addressing), the item goes in the next free slot, wrapping round at the end. Alternatively, each slot can hold a list (<b>chaining</b>). When the table gets too full, it is enlarged and every item is rehashed.</p>'},
 {t:'worked',h:'Worked example: linear probing',q:'Table size 7. Insert 15 then 22 using key MOD 7.',steps:[['15','15 MOD 7 = 1 → slot 1'],['22','22 MOD 7 = 1, but slot 1 is taken'],['Probe','Try slot 2: free, so 22 goes in slot 2']]},
 {t:'note',h:'Dictionaries',b:'<p>A dictionary maps unique keys to values: <code class="ic">ages[\'Sam\'] ← 17</code>. They are usually implemented with hash tables, and are used for things like counting word frequencies.</p>'},
 {t:'note',h:'Vectors',b:T`<p>A vector such as $\mathbf{u} = [3, 4]$ can be stored as a list, a 1D array, or a function from index to value. Operations:</p><ul><li>Addition: $[a, b] + [c, d] = [a + c, b + d]$ (translation)</li><li>Scalar multiplication: $k[a, b] = [ka, kb]$ (scaling)</li><li>Dot product: $[a, b] \cdot [c, d] = ac + bd$ (used to find the angle between vectors; 0 means they are perpendicular)</li><li>Convex combination: $\alpha\mathbf{u} + \beta\mathbf{v}$ with $\alpha, \beta \geq 0$ and $\alpha + \beta = 1$: a point on the line segment between $\mathbf{u}$ and $\mathbf{v}$.</li></ul>`}
],
types:[
 {id:'hash',name:'Hashing with MOD',marks:1,quick:true,gen(r){
  const size=r.pick([7,10,11,13]),k=r.int(20,999);
  return {q:'A hash table has '+size+' slots, indexed from 0. The hashing algorithm is <code class="ic">key MOD '+size+'</code>. Which slot does key '+k+' hash to?',a:int(k%size),hint:'Find the remainder when '+k+' is divided by '+size+'.',steps:[['Divide',k+' = '+size+' × '+Math.floor(k/size)+' + '+k%size],['Slot',String(k%size)]]};
 }},
 {id:'probe',name:'Collisions and linear probing',marks:2,gen(r){
  const size=r.pick([7,10,11]),keys=[];const table=Array(size).fill(null),log=[];
  const n=r.int(4,6);while(keys.length<n){const k=r.int(10,99);if(!keys.includes(k))keys.push(k);}
  // make sure at least one collision
  keys[n-1]=keys[r.int(0,n-2)]%size+size*r.int(2,8);if(keys.slice(0,n-1).includes(keys[n-1]))keys[n-1]+=size;
  let where=0;
  for(const k of keys){let i=k%size;const start=i;while(table[i]!==null)i=(i+1)%size;table[i]=k;log.push(k+' MOD '+size+' = '+start+(i!==start?' (taken) → slot '+i:' → slot '+i));if(k===keys[n-1])where=i;}
  return {q:'Keys are inserted into an empty hash table of '+size+' slots (indexed from 0) using <code class="ic">key MOD '+size+'</code>. Collisions are handled by linear probing (next free slot, wrapping round). The keys are inserted in this order: '+keys.join(', ')+'. In which slot does '+keys[n-1]+' end up?',a:int(where),hint:'Insert them one at a time, keeping track of which slots are full.',steps:[['Insertions',log.join('<br>')],['Answer',String(where)]]};
 }},
 {id:'stringhash',name:'Hashing strings',marks:2,gen(r){
  const w=r.pick(['CAT','DOG','BAT','SUN','MAP','KEY','HAT','BOX']),size=r.pick([7,10,11,13]),codes=[...w].map(c=>c.charCodeAt(0)),s=codes.reduce((a,b)=>a+b,0);
  return {q:'A hash function adds the ASCII codes of the characters in a key, then takes the result MOD '+size+". Given CHAR_TO_CODE('A') = 65, which slot does '"+w+"' hash to?",a:int(s%size),hint:'Find each code (A = 65, B = 66, …), add them, then take the remainder.',steps:[['Codes',[...w].map((c,i)=>c+' = '+codes[i]).join(', ')],['Sum',codes.join(' + ')+' = '+s],['MOD '+size,s+' MOD '+size+' = '+s%size]]};
 }},
 {id:'vector',name:'Vector arithmetic',marks:1,quick:true,gen(r){
  const u=[r.int(-5,9),r.int(-5,9),r.int(-5,9)].slice(0,r.int(2,3)),v=u.map(()=>r.int(-5,9)),k=r.int(2,5),kind=r.int(0,2);
  const show=a=>'['+a.join(', ')+']';
  if(kind===0){const s=u.map((x,i)=>x+v[i]);return {q:'u = '+show(u)+' and v = '+show(v)+'. Calculate u + v. Type the components in order.',a:olist(s),hint:'Add matching components.',steps:[['Add',u.map((x,i)=>x+' + '+v[i]).join(', ')],['Result',show(s)]]};}
  if(kind===1){const s=u.map(x=>k*x);return {q:'u = '+show(u)+'. Calculate '+k+'u. Type the components in order.',a:olist(s),hint:'Multiply every component by '+k+'.',steps:[['Multiply',u.map(x=>k+' × '+x).join(', ')],['Result',show(s)]]};}
  const d=u.reduce((a,x,i)=>a+x*v[i],0);return {q:'u = '+show(u)+' and v = '+show(v)+'. Calculate the dot product u · v.',a:int(d),hint:'Multiply matching components, then add.',steps:[['Products',u.map((x,i)=>x+' × '+v[i]).join(' + ')],['Sum',String(d)]]};
 }},
 mcType('vec-uses','Dictionaries and vectors',[
  ['α = 0.3 and β = 0.7. Is αu + βv a convex combination of u and v?','Yes: both are non-negative and they add to 1',['No: α must be larger than β','No: they must both be 0.5','Only if u and v are perpendicular'],''],
  ['α = 0.6 and β = 0.6. Is αu + βv a convex combination of u and v?','No: α + β must equal 1',['Yes: both are positive','Yes: α equals β','Only in 3D'],''],
  ['The dot product of two non-zero vectors is 0. What does this tell you?','They are perpendicular',['They are parallel','They are equal','One of them is the zero vector'],''],
  ['What does multiplying a vector by a scalar do geometrically?','Scales it, changing its length',['Rotates it by 90°','Translates it','Reflects it in the x-axis'],''],
  ['Why is a dictionary a good choice for counting how often each word appears in a text?','Each word can be a unique key, with its count as the value, found quickly',['It keeps the words in the order they were added','It can hold duplicate keys','It uses less memory than an integer'],''],
  ['Which property makes a good hashing algorithm?','It spreads keys evenly across the table and is quick to calculate',['It always gives the same index for every key','It is very slow so it is secure','It needs the whole table to be searched'],'']
 ]),
 defsType()
]});
})();
