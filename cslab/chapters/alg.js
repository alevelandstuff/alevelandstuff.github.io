/* CS Lab · Algorithms (AQA 4.3). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table,graphSVG,treeSVG,bst,order,randomGraph,bfs,dfs,dijkstra}=CSX,{code,int,txt,mc,olist}=LK;
const distinct=(r,n,lo,hi)=>{const s=new Set();while(s.size<n)s.add(r.int(lo,hi));return [...s];};

/* ======================= 10. Searching and sorting ======================= */
labChapter({id:'cs-searchsort',unit:'alg',year:1,num:10,title:'Searching and sorting',blurb:'Linear and binary search, bubble sort and merge sort, and their time complexities',spec:'4.3.3–4.3.4',
defs:[['Linear search','Checking each item in a list in turn until the target is found or the end is reached.'],['Binary search','Repeatedly comparing the target with the middle item of a sorted list and discarding the half that cannot contain it.'],['Bubble sort','Repeatedly passing through a list, comparing adjacent items and swapping them if they are in the wrong order.'],['Merge sort','Splitting a list into single items, then repeatedly merging pairs of sorted lists until one sorted list remains.']],
learn:[
 {t:'note',h:'Searching',b:'<p><b>Linear search</b> works on any list but takes up to n comparisons: O(n). <b>Binary search</b> needs a <b>sorted</b> list; each comparison halves the search space, so it takes about log₂ n comparisons: O(log n). A binary search tree search is also O(log n) when the tree is balanced.</p>'},
 {t:'code',h:'Binary search (indexed from 0)',code:"low ← 0\nhigh ← LEN(items) - 1\nfound ← False\nWHILE low ≤ high AND NOT found\n  mid ← (low + high) DIV 2\n  IF items[mid] = target THEN\n    found ← True\n  ELSE IF items[mid] < target THEN\n    low ← mid + 1\n  ELSE\n    high ← mid - 1\n  ENDIF\nENDWHILE"},
 {t:'worked',h:'Worked example: binary search',q:'Search [3, 8, 12, 19, 25, 31, 40] (indexed from 0) for 31.',steps:[['Pass 1','mid = (0 + 6) DIV 2 = 3 → 19 < 31, so low = 4'],['Pass 2','mid = (4 + 6) DIV 2 = 5 → 31: found'],['Comparisons','2']]},
 {t:'note',h:'Sorting',b:'<p><b>Bubble sort</b> compares neighbours and swaps them; after each pass the largest unsorted item has “bubbled” to its final place. It stops early if a pass makes no swaps. O(n²). <b>Merge sort</b> splits the list in half repeatedly, then merges sorted sublists: O(n log n), but it needs extra memory for the sublists.</p>'},
 {t:'worked',h:'Worked example: one bubble sort pass',q:'Do the first pass of bubble sort on [5, 1, 4, 2, 8].',steps:[['5, 1','swap → [1, 5, 4, 2, 8]'],['5, 4','swap → [1, 4, 5, 2, 8]'],['5, 2','swap → [1, 4, 2, 5, 8]'],['5, 8','no swap'],['After pass 1','[1, 4, 2, 5, 8] with 3 swaps']]},
 {t:'html',b:table(['Algorithm','Time complexity','Notes'],[['Linear search','O(n)','Works on unsorted data'],['Binary search','O(log n)','Data must be sorted'],['Bubble sort','O(n²)','Simple; sorts in place'],['Merge sort','O(n log n)','Faster for large lists; needs extra memory']])}
],
types:[
 bankType('searchsort'),
 {id:'binary',name:'Binary search',marks:2,gen(r){
  const n=r.int(7,15),arr=distinct(r,n,1,99).sort((a,b)=>a-b),present=r.chance(.8),target=present?r.pick(arr):(()=>{let t;do{t=r.int(1,99);}while(arr.includes(t));return t;})();
  let lo=0,hi=n-1,c=0;const log=[],seen=[];
  while(lo<=hi){const mid=Math.floor((lo+hi)/2);c++;seen.push(arr[mid]);if(arr[mid]===target){log.push('mid = '+mid+' → '+arr[mid]+': found');break;}if(arr[mid]<target){log.push('mid = '+mid+' → '+arr[mid]+' < '+target+', low = '+(mid+1));lo=mid+1;}else{log.push('mid = '+mid+' → '+arr[mid]+' > '+target+', high = '+(mid-1));hi=mid-1;}}
  if(!present)log.push('low > high: not found');
  const askSecond=seen.length>1&&r.chance(.35);
  return {q:'The binary search algorithm from the lesson (mid ← (low + high) DIV 2) searches this array, indexed from 0, for <b>'+target+'</b>. '+(askSecond?'Which value is the <b>second</b> one compared with '+target+'?':'How many items are compared with '+target+'?')+code('items ← ['+arr.join(', ')+']'),a:int(askSecond?seen[1]:c),hint:'Start with low = 0 and high = '+(n-1)+'.',steps:[['Trace',log.join('<br>')],['Answer',String(askSecond?seen[1]:c)]]};
 }},
 {id:'linear',name:'Linear search',marks:1,quick:true,gen(r){
  const n=r.int(6,10),arr=distinct(r,n,1,99),present=r.chance(.75),t=present?r.pick(arr):(()=>{let t;do{t=r.int(1,99);}while(arr.includes(t));return t;})();
  const c=present?arr.indexOf(t)+1:n;
  return {q:'A linear search checks this list from the start for <b>'+t+'</b>. How many items are compared before the search ends?'+code('['+arr.join(', ')+']'),a:int(c),hint:present?'Count up to and including the match.':'If it is not there, every item is checked.',steps:[['Answer',present?t+' is item '+c+', so '+c+' comparisons':'Not found: all '+n+' items are checked']]};
 }},
 {id:'bubble',name:'Bubble sort passes',marks:2,gen(r){
  const n=r.int(5,7),arr=distinct(r,n,1,60),a=arr.slice();let swaps=0;
  for(let i=0;i<n-1;i++)if(a[i]>a[i+1]){[a[i],a[i+1]]=[a[i+1],a[i]];swaps++;}
  if(r.chance(.5))return {q:'Show the list after the <b>first pass</b> of bubble sort (into ascending order). Type the items in order.'+code('['+arr.join(', ')+']'),a:olist(a),hint:'Compare each neighbouring pair from the left and swap if the left one is bigger.',steps:[['After pass 1','['+a.join(', ')+']'],['Check','The largest item, '+Math.max(...arr)+', is now at the end.']]};
  return {q:'How many swaps are made during the <b>first pass</b> of bubble sort (into ascending order) on this list?'+code('['+arr.join(', ')+']'),a:int(swaps),hint:'Work through the neighbouring pairs from the left, carrying the larger value along.',steps:[['After pass 1','['+a.join(', ')+']'],['Swaps',String(swaps)]]};
 }},
 {id:'merge',name:'Merge sort',marks:2,gen(r){
  const all=distinct(r,r.int(6,8),1,60),k=Math.floor(all.length/2),L=all.slice(0,k).sort((a,b)=>a-b),R=all.slice(k).sort((a,b)=>a-b),m=[...L,...R].sort((a,b)=>a-b);
  if(r.chance(.6))return {q:'In the final step of merge sort, these two sorted lists are merged. Give the merged list.'+code('['+L.join(', ')+']   ['+R.join(', ')+']'),a:olist(m),hint:'Repeatedly take the smaller of the two front items.',steps:[['Merge','Compare the front items each time and take the smaller'],['Result','['+m.join(', ')+']']]};
  const n=r.pick([4,8,16,32]);return {q:'Merge sort splits a list of '+n+' items in half repeatedly until every sublist has one item. How many levels of splitting are needed?',a:int(Math.log2(n)),hint:'Each level halves the sublist size.',steps:[['Halving',Array.from({length:Math.log2(n)+1},(_,i)=>n/2**i).join(' → ')],['Levels',String(Math.log2(n))]]};
 }},
 mcType('complexity','Which algorithm?',[
  ['What must be true before a binary search can be used?','The list must be sorted',['The list must be short','The list must contain integers','The list must have no duplicates'],''],
  ['What is the time complexity of binary search?','O(log n)',['O(n)','O(n²)','O(1)'],'Each comparison halves the search space.'],
  ['What is the time complexity of bubble sort?','O(n²)',['O(n log n)','O(log n)','O(n)'],'Up to n passes of up to n comparisons.'],
  ['What is the time complexity of merge sort?','O(n log n)',['O(n²)','O(n)','O(2ⁿ)'],'log n levels, each doing n work to merge.'],
  ['Which is a disadvantage of merge sort compared with bubble sort?','It needs extra memory for the sublists',['It is slower for large lists','It only works on sorted data','It cannot sort numbers'],''],
  ['A list of 1 000 000 items is sorted. About how many comparisons does a binary search need in the worst case?','20',['1 000 000','500 000','1000'],'2²⁰ ≈ 1 000 000.'],
  ['When does bubble sort stop early?','After a pass in which no swaps are made',['After exactly n passes','When the first item is the smallest','When half the list is sorted'],'']
 ]),
 defsType()
]});

/* ======================= 11. Tree and graph traversal ======================= */
labChapter({id:'cs-traversal',unit:'alg',year:2,num:11,title:'Tree and graph traversal',blurb:'Pre-order, in-order and post-order traversal, breadth-first and depth-first search',spec:'4.3.1–4.3.2',
defs:[['Pre-order traversal','Visit the node, then traverse the left subtree, then the right subtree.'],['In-order traversal','Traverse the left subtree, visit the node, then traverse the right subtree.'],['Post-order traversal','Traverse the left subtree, then the right subtree, then visit the node.'],['Breadth-first search','A graph traversal that visits all of a vertex’s neighbours before moving further away, using a queue.'],['Depth-first search','A graph traversal that follows one path as far as possible before backtracking, using a stack (or recursion).']],
learn:[
 {t:'note',h:'Tree traversals',b:'<p>The name tells you when the node itself is visited: <b>pre</b>-order before its subtrees, <b>in</b>-order between them, <b>post</b>-order after them. A quick trick: draw a dot to the left (pre), under (in) or right (post) of each node, then trace round the tree anticlockwise from the root, listing nodes as you pass their dots.</p>'},
 {t:'html',b:treeSVG(bst([50,30,70,20,40,60,80]))+table(['Traversal','Order','Use'],[['Pre-order','50, 30, 20, 40, 70, 60, 80','Copying a tree; prefix expressions'],['In-order','20, 30, 40, 50, 60, 70, 80','Outputs a BST in sorted order'],['Post-order','20, 40, 30, 60, 80, 70, 50','Deleting a tree; Reverse Polish from an expression tree']])},
 {t:'note',h:'Graph traversals',b:'<p><b>Breadth-first</b> uses a <b>queue</b>: visit the start, then all its neighbours, then their neighbours. On an unweighted graph it finds the shortest path (fewest edges). <b>Depth-first</b> uses a <b>stack</b> or recursion: go as deep as possible, then backtrack. Uses: navigating a maze, finding whether a path exists.</p>'},
 {t:'code',h:'Breadth-first search',code:"queue.enqueue(start)\nmark start as discovered\nWHILE NOT queue.isEmpty()\n  v ← queue.dequeue()\n  OUTPUT v\n  FOR EACH neighbour n OF v\n    IF n is not discovered THEN\n      mark n as discovered\n      queue.enqueue(n)\n    ENDIF\n  ENDFOR\nENDWHILE"},
 {t:'exam',b:'Questions usually say which order to visit neighbours in, e.g. alphabetical. In this lab neighbours are always taken in alphabetical order.'}
],
types:[
 bankType('traversals'),
 {id:'tree',name:'Tree traversals',marks:2,gen(r){
  const vals=distinct(r,r.int(5,7),10,99),root=bst(vals),kind=r.pick(['pre','in','post']),out=order(root,kind);
  return {q:'Give the <b>'+kind+'-order</b> traversal of this binary tree. Type the values in order.',fig:treeSVG(root),a:olist(out),hint:{pre:'Node, left, right.',in:'Left, node, right.',post:'Left, right, node.'}[kind],steps:[['Rule',{pre:'Visit the node first, then the left subtree, then the right.',in:'Left subtree, then the node, then the right subtree.',post:'Left subtree, right subtree, then the node.'}[kind]],['Order',out.join(', ')]]};
 }},
 {id:'bfs',name:'Breadth-first search',marks:2,gen(r){
  const g=randomGraph(r,{extra:.5}),s=r.pick(g.keys),out=bfs(g,s);
  return {q:'Give the order in which a <b>breadth-first</b> traversal visits the vertices, starting at '+s+'. Visit neighbours in alphabetical order. Type the letters in order, e.g. ABCDEF.',fig:graphSVG(g.nodes,g.edges),a:txt(out.join(''),{ph:'e.g. ABCDEF'}),hint:'Use a queue: visit all of '+s+'’s neighbours before going further.',steps:[['Order',out.join(', ')]]};
 }},
 {id:'dfs',name:'Depth-first search',marks:2,gen(r){
  const g=randomGraph(r,{extra:.5}),s=r.pick(g.keys),out=dfs(g,s);
  return {q:'Give the order in which a <b>depth-first</b> traversal visits the vertices, starting at '+s+'. Visit neighbours in alphabetical order. Type the letters in order, e.g. ABCDEF.',fig:graphSVG(g.nodes,g.edges),a:txt(out.join(''),{ph:'e.g. ABCDEF'}),hint:'Go to the first unvisited neighbour each time; backtrack only when stuck.',steps:[['Order',out.join(', ')]]};
 }},
 mcType('uses','Traversal uses',[
  ['Which traversal of a binary search tree outputs the values in ascending order?','In-order',['Pre-order','Post-order','Breadth-first'],''],
  ['Which traversal of an expression tree gives Reverse Polish notation?','Post-order',['Pre-order','In-order','Breadth-first'],'The operator comes after both operands.'],
  ['Which traversal would you use to copy a tree?','Pre-order',['In-order','Post-order','None of them'],'Each node is created before its children.'],
  ['Which data structure does breadth-first search use?','A queue',['A stack','A hash table','A binary tree'],''],
  ['Which data structure does depth-first search use?','A stack (or recursion)',['A queue','A priority queue','A dictionary'],''],
  ['Which traversal finds the path with the fewest edges in an unweighted graph?','Breadth-first search',['Depth-first search','In-order traversal','Post-order traversal'],'It explores vertices in order of distance from the start.'],
  ['Which traversal is suited to solving a maze?','Depth-first search',['Breadth-first search','In-order traversal','Binary search'],'It follows one route to the end, then backtracks.']
 ]),
 defsType()
]});

/* ======================= 12. Reverse Polish and shortest paths ======================= */
const PREC={'+':1,'-':1,'*':2};
function exprTree(r,depth){
 if(depth===0||(depth<2&&r.chance(.3)))return {v:r.int(1,9)};
 return {op:r.pick(['+','-','*']),l:exprTree(r,depth-1),r:exprTree(r,depth-1)};
}
const evalT=t=>t.op?({'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b})[t.op](evalT(t.l),evalT(t.r)):t.v;
const post=t=>t.op?[...post(t.l),...post(t.r),t.op]:[String(t.v)];
function infix(t){
 if(!t.op)return String(t.v);
 let L=infix(t.l),R=infix(t.r);
 if(t.l.op&&PREC[t.l.op]<PREC[t.op])L='('+L+')';
 if(t.r.op&&(PREC[t.r.op]<PREC[t.op]||(PREC[t.r.op]===PREC[t.op]&&t.op==='-')))R='('+R+')';
 return L+' '+t.op+' '+R;
}
function rpnTrace(tokens){const st=[],log=[];let max=0;for(const tk of tokens){if(/\d/.test(tk))st.push(+tk);else{const b=st.pop(),a=st.pop();st.push({'+':a+b,'-':a-b,'*':a*b}[tk]);}max=Math.max(max,st.length);log.push(tk+' → ['+st.join(', ')+']');}return {log,max,val:st[0]};}
const ops=t=>t.op?1+ops(t.l)+ops(t.r):0;
function goodTree(r,minOps){let t;do{t=exprTree(r,r.int(2,3));}while(ops(t)<minOps);return t;}
labChapter({id:'cs-rpn-paths',unit:'alg',year:2,num:12,title:'Reverse Polish and shortest paths',blurb:'Infix and Reverse Polish notation, evaluating with a stack, and Dijkstra’s shortest path algorithm',spec:'4.3.5–4.3.6',
defs:[['Infix notation','Writing an operator between its operands, as in 3 + 4.'],['Reverse Polish notation','Postfix notation, where each operator follows its operands, as in 3 4 +, so no brackets are needed.'],['Dijkstra’s algorithm','An algorithm that finds the shortest path from a start vertex to every other vertex in a weighted graph with non-negative weights.']],
learn:[
 {t:'note',h:'Reverse Polish notation (RPN)',b:'<p>In RPN the operator comes <b>after</b> its operands: <code class="ic">3 + 4</code> becomes <code class="ic">3 4 +</code> and <code class="ic">(3 + 4) * 2</code> becomes <code class="ic">3 4 + 2 *</code>. No brackets or precedence rules are needed, and it is easy to evaluate with a stack, which is why interpreters and some calculators use it.</p>'},
 {t:'note',h:'Evaluating RPN with a stack',b:'<p>Read left to right. Push each number. For an operator, pop two values (the first popped is the <b>right</b> operand), apply the operator, and push the result. At the end the stack holds the answer.</p>'},
 {t:'worked',h:'Worked example: evaluate 5 1 2 + 4 * + 3 -',q:'Evaluate using a stack.',steps:[['5, 1, 2','stack [5, 1, 2]'],['+','1 + 2 = 3 → [5, 3]'],['4, *','3 × 4 = 12 → [5, 12]'],['+','5 + 12 = 17 → [17]'],['3, −','17 − 3 = 14 → [14]']]},
 {t:'trap',b:'Order matters for − and /: for <code class="ic">8 3 -</code>, pop 3 then 8, and calculate 8 − 3, not 3 − 8.'},
 {t:'note',h:'Dijkstra’s algorithm',b:'<p>Give the start vertex distance 0 and every other vertex ∞. Repeatedly pick the unvisited vertex with the smallest distance, mark it visited, and update each unvisited neighbour if going through this vertex is shorter. A <b>priority queue</b> can hold the vertices ordered by distance. Uses: satnav routes, network routing.</p>'},
 {t:'worked',h:'Worked example: Dijkstra',q:graphSVG({A:[0,40],B:[50,5],C:[50,75],D:[100,40]},[['A','B',4],['A','C',1],['B','C',2],['B','D',1],['C','D',6]],{max:320})+'Find the shortest distance from A to D.',steps:[['Visit A (0)','B = 4, C = 1'],['Visit C (1)','B = min(4, 1 + 2) = 3, D = 1 + 6 = 7'],['Visit B (3)','D = min(7, 3 + 1) = 4'],['Visit D (4)','Shortest A to D = 4, route A → C → B → D']]}
],
types:[
 {id:'evaluate',name:'Evaluating RPN',marks:2,quick:true,gen(r){
  const t=goodTree(r,2),tk=post(t),tr=rpnTrace(tk);
  return {q:'Evaluate this Reverse Polish expression.'+code(tk.join(' ')),a:int(tr.val),hint:'Push numbers; for an operator pop two values and push the result.',steps:[['Stack after each token',tr.log.join('<br>')],['Answer',String(tr.val)]]};
 }},
 {id:'convert',name:'Infix to Reverse Polish',marks:2,quick:true,gen(r){
  const t=goodTree(r,2),right=post(t).join(' ');
  const flat=s=>s.replace(/[()]/g,'').split(' ');
  const naive=(()=>{const f=flat(infix(t)),nums=f.filter(x=>/\d/.test(x)),o=f.filter(x=>!/\d/.test(x));return [...nums,...o].join(' ');})();
  const leftToRight=(()=>{const f=flat(infix(t));let out=[f[0]];for(let i=1;i<f.length;i+=2)out.push(f[i+1],f[i]);return out.join(' ');})();
  const swapped=post({...t,l:t.r,r:t.l}).join(' ');
  const wrong=[...new Set([naive,leftToRight,swapped].filter(s=>s!==right))];
  let k=0;while(wrong.length<3&&k<20){const s=post(goodTree(r,2)).join(' ');if(s!==right&&!wrong.includes(s))wrong.push(s);k++;}
  return {q:'Which is the Reverse Polish form of this infix expression?'+code(infix(t)),a:mc(right,wrong.slice(0,3)),hint:'Work out which operation happens last: it goes at the very end.',steps:[['Answer',right],['Check','Evaluating '+right+' gives '+evalT(t)+', the same as the infix expression.']]};
 }},
 {id:'depth',name:'Stack contents',marks:2,gen(r){
  const t=goodTree(r,3),tk=post(t),tr=rpnTrace(tk);
  return {q:'This Reverse Polish expression is evaluated with a stack. What is the greatest number of items on the stack at any one time?'+code(tk.join(' ')),a:int(tr.max),hint:'Write the stack after every token.',steps:[['Stack after each token',tr.log.join('<br>')],['Most items',String(tr.max)]]};
 }},
 {id:'dijkstra',name:'Dijkstra’s algorithm',marks:3,gen(r){
  let g,d,end,path,tries=0;
  for(;;){g=randomGraph(r,{weighted:true,extra:.6,wmin:1,wmax:9});d=dijkstra(g,'A');end=g.keys[g.keys.length-1];path=d.path(end);
   // the shortest route must be unique so the path answer is unambiguous
   const count={A:1};for(const v of d.steps){if(v==='A')continue;count[v]=0;for(const [a,b,w] of g.edges){const u=a===v?b:b===v?a:null;if(u&&count[u]!=null&&d.dist[u]+w===d.dist[v])count[v]+=count[u];}}
   if(count[end]===1||++tries>40)break;}
  const askPath=r.chance(.4)&&tries<=40;
  return {q:'Use Dijkstra’s algorithm to find the '+(askPath?'shortest route':'length of the shortest path')+' from A to '+end+'.'+(askPath?' Type the vertices in order, e.g. ABE.':''),fig:graphSVG(g.nodes,g.edges),a:askPath?txt(path.join(''),{ph:'e.g. ACDF'}):int(d.dist[end]),hint:'Visit the unvisited vertex with the smallest distance each time, and update its neighbours.',
   steps:[['Order visited',d.steps.map(v=>v+' ('+d.dist[v]+')').join(', ')],['Shortest distances',g.keys.map(k=>k+' = '+d.dist[k]).join(', ')],['Route',path.join(' → ')+', length '+d.dist[end]]]};
 }},
 mcType('rpn-why','Why RPN? Why Dijkstra?',[
  ['Why do interpreters often convert expressions to Reverse Polish?','It needs no brackets or precedence rules and is easy to evaluate with a stack',['It is shorter to type','It makes the numbers smaller','It removes the need for a stack'],''],
  ['Which data structure is used to evaluate a Reverse Polish expression?','A stack',['A queue','A graph','A hash table'],''],
  ['Which data structure can make Dijkstra’s algorithm efficient by always giving the closest unvisited vertex?','A priority queue',['A stack','A linear queue','A binary file'],''],
  ['For which graphs does Dijkstra’s algorithm work?','Weighted graphs with no negative weights',['Only unweighted graphs','Graphs with negative weights','Only trees'],''],
  ['Which is a real use of Dijkstra’s algorithm?','Finding the fastest route in a satnav',['Sorting a list of names','Compressing an image','Encrypting a message'],''],
  ['What does Dijkstra’s algorithm find from a start vertex?','The shortest path to every other vertex',['A route visiting every vertex once','The minimum spanning tree','The longest path'],'']
 ]),
 defsType()
]});
})();
