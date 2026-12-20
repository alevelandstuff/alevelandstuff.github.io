/* CS Lab · Programming (AQA 4.1, 4.13). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table}=CSX,{code,int,txt,mc,ic}=LK;
const TF=v=>mc(v?'True':'False',[v?'False':'True']);

/* ======================= 1. Data types and operators ======================= */
const WORDS=['computer','keyboard','python','monitor','network','program','variable','function','integer','boolean','pointer','record'];
labChapter({id:'cs-datatypes',unit:'prog',year:1,num:1,title:'Data types and operators',blurb:'Data types, arithmetic, DIV and MOD, Boolean expressions and string handling',spec:'4.1.1',
defs:[['Data type','Determines the kind of values a variable can hold and the operations that can be done on them.'],['Variable','A named location in memory whose value can change while the program runs.'],['Constant','A named value that cannot change while the program runs.'],['Integer division (DIV)','Gives the whole-number part of a division and discards the remainder.'],['Modulus (MOD)','Gives the remainder after integer division.'],['Concatenation','Joining two strings together end to end.'],['Casting','Converting a value from one data type to another.']],
learn:[
 {t:'note',h:'Data types',b:table(['Type','Holds','Example'],[['Integer','whole numbers','42, −7'],['Real / float','numbers with a fractional part','3.14'],['Boolean','True or False','True'],['Character','one symbol',"'G'"],['String','a sequence of characters',"'Hello'"],['Date/time','dates and times','2026-06-01'],['Pointer/reference','a memory address','—'],['Record','several related fields','a student'],['Array','many items of the same type','[3, 8, 1]']])+'<p>Data that looks numeric but is never calculated with, such as a phone number with a leading zero, is stored as a <b>string</b>.</p>'},
 {t:'tip',b:'A <b>user-defined type</b> is built from existing types, such as a record with name, age and form fields.'},
 {t:'note',h:'Operators',b:'<p>Arithmetic: <code class="ic">+ - * /</code>, plus <code class="ic">DIV</code> (whole-number quotient) and <code class="ic">MOD</code> (remainder). Exponentiation, rounding and truncation are also built in to most languages.</p><p>Relational operators <code class="ic">= ≠ &lt; &gt; ≤ ≥</code> give a Boolean. Boolean operators are <code class="ic">AND OR NOT XOR</code>.</p><p>Precedence: brackets first, then <code class="ic">* / DIV MOD</code> (left to right), then <code class="ic">+ -</code>.</p>'},
 {t:'worked',h:'Worked example: DIV and MOD',q:'Evaluate 47 DIV 6 and 47 MOD 6.',steps:[['How many whole 6s?','6 × 7 = 42, so 47 DIV 6 = 7'],['What is left over?','47 − 42 = 5, so 47 MOD 6 = 5']]},
 {t:'note',h:'String handling',b:'<p>In AQA pseudocode, strings are indexed from 0.</p>'},
 {t:'code',h:'String functions',code:"LEN('computer')               # 8\nPOSITION('computer', 'p')    # 3 (first match)\nSUBSTRING(2, 5, 'computer')  # 'mput' (positions 2 to 5)\n'data' + 'base'              # 'database'\nCHAR_TO_CODE('A')            # 65\nCODE_TO_CHAR(98)             # 'b'\nSTRING_TO_INT('12') + 3      # 15\n'12' + '3'                   # '123'"},
 {t:'trap',b:"SUBSTRING includes <b>both</b> end positions. SUBSTRING(2, 5, s) gives 4 characters, not 3."},
 {t:'tip',b:"ASCII codes: 'A' is 65 and 'a' is 97, so 'a' is 32 more than 'A'. Digits start at '0' = 48."}
],
types:[
 bankType('types'),
 mcType('choose','Choosing a data type',[
  ['Which data type should store the number of pupils in a class?','Integer',['Real','String','Boolean'],'A count is always a whole number.'],
  ['Which data type should store a temperature such as 18.5 °C?','Real',['Integer','Boolean','Character'],'It has a fractional part.'],
  ['Which data type should store whether a door is locked?','Boolean',['String','Integer','Character'],'There are only two possible values.'],
  ['Which data type should store a single grade letter such as B?','Character',['Boolean','Integer','Real'],'One symbol is a character.'],
  ['Which data type should store a phone number such as 07700 900123?','String',['Integer','Real','Boolean'],'It starts with 0 and contains a space, and nobody does arithmetic with it.'],
  ['Which data type should store a pupil’s full name?','String',['Character','Integer','Boolean'],'A name is a sequence of characters.'],
  ['Which data type should store the price of an item, such as 4.99?','Real',['Integer','Boolean','Character'],'Prices have a fractional part.'],
  ['Which data type should store a date of birth?','Date/time',['Boolean','Real','Character'],'Most languages have a date/time type so dates can be compared and subtracted.']
 ]),
 {id:'divmod',name:'DIV and MOD',marks:1,quick:true,gen(r){
  const b=r.int(3,12),a=r.int(b+1,99),isDiv=r.chance(.5),v=isDiv?Math.floor(a/b):a%b;
  return {q:'Evaluate:'+code(a+(isDiv?' DIV ':' MOD ')+b),a:int(v),hint:isDiv?'How many whole times does '+b+' go into '+a+'?':'What is left over after taking away as many '+b+'s as possible?',
   steps:[['Whole number of '+b+'s',b+' × '+Math.floor(a/b)+' = '+b*Math.floor(a/b)],[isDiv?'DIV':'MOD',isDiv?a+' DIV '+b+' = '+v:a+' − '+b*Math.floor(a/b)+' = '+v]]};
 }},
 {id:'expression',name:'Evaluating expressions',marks:1,quick:true,gen(r){
  const a=r.int(2,9),b=r.int(2,9),c=r.int(2,9),d=r.int(2,5);
  const forms=[[a+' + '+b+' * '+c,a+b*c,'* before +: '+b+' × '+c+' = '+b*c+', then add '+a],['('+a+' + '+b+') * '+c,(a+b)*c,'Brackets first: '+(a+b)+', then × '+c],[(a*b)+' DIV '+d+' + '+c,Math.floor(a*b/d)+c,a*b+' DIV '+d+' = '+Math.floor(a*b/d)+', then add '+c],
   [(a*c+b)+' MOD '+c+' * '+d,((a*c+b)%c)*d,'MOD and * have equal precedence, so work left to right: '+(a*c+b)+' MOD '+c+' = '+(a*c+b)%c+', then × '+d],[a+' * '+b+' - '+c+' * '+d,a*b-c*d,'Both multiplications first: '+a*b+' − '+c*d]];
  const [e,v,why]=r.pick(forms);
  return {q:'What value is assigned to <code class="ic">result</code>?'+code('result ← '+e),a:int(v),hint:'Brackets, then * / DIV MOD from left to right, then + −.',steps:[['Order',why],['Answer','result = '+v]]};
 }},
 {id:'strings',name:'String functions',marks:1,quick:true,gen(r){
  const w=r.pick(WORDS),kind=r.int(0,3);
  if(kind===0)return {q:'Strings are indexed from 0. Evaluate:'+code("LEN('"+w+"')"),a:int(w.length),hint:'Count every character.',steps:[['Count',"'"+w+"' has "+w.length+' characters']]};
  if(kind===1){const ch=r.pick([...new Set(w)]),p=w.indexOf(ch);return {q:'Strings are indexed from 0. Evaluate:'+code("POSITION('"+w+"', '"+ch+"')"),a:int(p),hint:'POSITION gives the index of the first match, counting from 0.',steps:[['Index each letter',w.split('').map((c,i)=>i+':'+c).join('  ')],['First '+ch,'index '+p]]};}
  if(kind===2){const s=r.int(0,w.length-3),e=r.int(s+1,w.length-1),sub=w.slice(s,e+1);return {q:'Strings are indexed from 0. Evaluate:'+code('SUBSTRING('+s+', '+e+", '"+w+"')"),a:txt(sub,{ph:'Type the string'}),hint:'Take the characters from position '+s+' to position '+e+', including both ends.',steps:[['Index each letter',w.split('').map((c,i)=>i+':'+c).join('  ')],['Positions '+s+' to '+e,"'"+sub+"'"]]};}
  const up=r.chance(.5),k=r.int(0,25),c=String.fromCharCode((up?65:97)+k);
  return {q:"Given that CHAR_TO_CODE('"+(up?'A':'a')+"') = "+(up?65:97)+', evaluate:'+code("CHAR_TO_CODE('"+c+"')"),a:int((up?65:97)+k),hint:'Letters have consecutive codes.',steps:[['Count on',c+' is '+k+' letters after '+(up?'A':'a')],['Code',(up?65:97)+' + '+k+' = '+((up?65:97)+k)]]};
 }},
 {id:'boolean',name:'Boolean expressions',marks:1,quick:true,gen(r){
  const a=r.int(1,10),b=r.int(1,10),p=r.int(2,9),q=r.int(2,9);
  const c1=a>p,c2=b===q,c3=a+b<12;
  const forms=[['(a > '+p+') AND NOT (b = '+q+')',c1&&!c2],['(a > '+p+') OR (b = '+q+')',c1||c2],['NOT ((a + b < 12) AND (a > '+p+'))',!(c3&&c1)],['(a + b < 12) XOR (a > '+p+')',c3!==c1]];
  const [e,v]=r.pick(forms);
  return {q:'a = '+a+' and b = '+b+'. What does this expression evaluate to?'+code(e),a:TF(v),hint:'Work out each bracket as True or False first.',steps:[['Parts','a > '+p+' is '+(c1?'True':'False')+'; b = '+q+' is '+(c2?'True':'False')+'; a + b < 12 is '+(c3?'True':'False')],['Result',v?'True':'False']]};
 }},
 {id:'casting',name:'Casting and concatenation',marks:1,quick:true,gen(r){
  const x=r.int(2,40),y=r.int(1,9);
  const forms=[["STRING_TO_INT('"+x+"') + "+y,x+y,true,'The string is converted to the integer '+x+', then added.'],["'"+x+"' + '"+y+"'",''+x+y,false,'Both are strings, so + concatenates them.'],["INT_TO_STRING("+x+") + '"+y+"'",''+x+y,false,'The integer becomes a string, so + concatenates.'],["LEN(INT_TO_STRING("+x*y*101+"))",String(x*y*101).length,true,'The number becomes the string \''+x*y*101+'\', which has '+String(x*y*101).length+' characters.']];
  const [e,v,isNum,why]=r.pick(forms);
  return {q:'Evaluate:'+code(e),a:isNum?int(v):txt(String(v),{ph:'Type the result'}),hint:'Is + adding numbers or joining strings here?',steps:[['Why',why],['Result',isNum?String(v):"'"+v+"'"]]};
 }},
 defsType()
]});

/* ======================= 2. Selection and iteration ======================= */
labChapter({id:'cs-control',unit:'prog',year:1,num:2,title:'Selection, iteration and trace tables',blurb:'IF statements, FOR, WHILE and REPEAT loops, nesting and tracing code by hand',spec:'4.1.1',
defs:[['Sequence','Instructions executed one after another in order.'],['Selection','Choosing which instructions to execute next, based on a condition.'],['Iteration','Repeating a set of instructions.'],['Definite iteration','Repeating a set of instructions a fixed number of times, known before the loop starts.'],['Indefinite iteration','Repeating a set of instructions until a condition is met, so the number of repetitions is not known in advance.'],['Nested structure','A selection or iteration structure placed inside another one.']],
learn:[
 {t:'note',h:'The three constructs',b:'<p>Every algorithm is built from <b>sequence</b>, <b>selection</b> (IF, ELSE IF, ELSE) and <b>iteration</b> (loops).</p>'},
 {t:'code',h:'Selection',code:"IF mark ≥ 70 THEN\n  grade ← 'A'\nELSE IF mark ≥ 50 THEN\n  grade ← 'B'\nELSE\n  grade ← 'U'\nENDIF"},
 {t:'note',h:'Loops',b:'<p><b>FOR</b> loops are definite: the number of repetitions is known. <b>WHILE</b> tests its condition at the start, so it may run zero times. <b>REPEAT … UNTIL</b> tests at the end, so it always runs at least once.</p>'},
 {t:'code',h:'Three loops',code:"FOR i ← 1 TO 5\n  OUTPUT i\nENDFOR\n\nWHILE x < 100\n  x ← x * 2\nENDWHILE\n\nREPEAT\n  guess ← USERINPUT\nUNTIL guess = secret"},
 {t:'note',h:'Trace tables',b:'<p>A trace table records each variable’s value as the code runs, one row per change. Trace slowly and write down every value: most marks are lost by skipping a step.</p>'},
 {t:'worked',h:'Worked example: tracing a loop',q:code("total ← 0\nFOR i ← 1 TO 4\n  total ← total + i * 2\nENDFOR\nOUTPUT total"),steps:[['i = 1','total = 0 + 2 = 2'],['i = 2','total = 2 + 4 = 6'],['i = 3','total = 6 + 6 = 12'],['i = 4','total = 12 + 8 = 20'],['Output','20']]},
 {t:'trap',b:'<code class="ic">FOR i ← 1 TO 5</code> runs 5 times, <b>including</b> i = 5. <code class="ic">FOR i ← 0 TO LEN(arr) - 1</code> visits every index of an array indexed from 0.'}
],
types:[
 bankType('control'),
 {id:'for',name:'Tracing a FOR loop',marks:2,quick:true,gen(r){
  const a=r.int(1,4),b=a+r.int(2,5),k=r.int(1,4),cond=r.chance(.4);let t=0;const rows=[];
  for(let i=a;i<=b;i++){if(!cond||i%2===0)t+=i*k;rows.push('i = '+i+': total = '+t);}
  return {q:'What is output by this code?'+code('total ← 0\nFOR i ← '+a+' TO '+b+'\n'+(cond?'  IF i MOD 2 = 0 THEN\n    total ← total + i * '+k+'\n  ENDIF':'  total ← total + i * '+k)+'\nENDFOR\nOUTPUT total'),a:int(t),hint:'Make a trace table with columns i and total.',steps:[['Trace',rows.join('<br>')],['Output',String(t)]]};
 }},
 {id:'while',name:'Tracing a WHILE loop',marks:2,quick:true,gen(r){
  const x0=r.int(1,6),m=r.int(2,3),lim=r.int(20,200),askX=r.chance(.5);let x=x0,c=0;const rows=[];
  while(x<lim){x*=m;c++;rows.push('x = '+x+', count = '+c);}
  return {q:'What is output by this code?'+code('x ← '+x0+'\ncount ← 0\nWHILE x < '+lim+'\n  x ← x * '+m+'\n  count ← count + 1\nENDWHILE\nOUTPUT '+(askX?'x':'count')),a:int(askX?x:c),hint:'Check the condition before each pass. Stop as soon as it is False.',steps:[['Trace',rows.join('<br>')||'The condition is False at the start.'],['Condition fails','x = '+x+' is not less than '+lim],['Output',String(askX?x:c)]]};
 }},
 {id:'repeat',name:'Tracing a REPEAT loop',marks:2,gen(r){
  const n0=r.int(20,300),d=r.pick([2,3,10]);let n=n0,s=0;const rows=[];
  do{n=Math.floor(n/d);s++;rows.push('n = '+n+', steps = '+s);}while(n!==0);
  return {q:'What is output by this code?'+code('n ← '+n0+'\nsteps ← 0\nREPEAT\n  n ← n DIV '+d+'\n  steps ← steps + 1\nUNTIL n = 0\nOUTPUT steps'),a:int(s),hint:'The body runs first, then the condition is checked.',steps:[['Trace',rows.join('<br>')],['Output',String(s)]]};
 }},
 {id:'selection',name:'Selection',marks:1,quick:true,gen(r){
  const t1=r.pick([70,75,80]),t2=r.pick([50,55,60]),t3=r.pick([30,35,40]),m=r.pick([t1,t2,t3,t1-1,t2-1,t3-1,r.int(0,100)]);
  const g=m>=t1?'A':m>=t2?'B':m>=t3?'C':'U';
  return {q:'What is output when <code class="ic">mark</code> is '+m+'?'+code("IF mark ≥ "+t1+" THEN\n  OUTPUT 'A'\nELSE IF mark ≥ "+t2+" THEN\n  OUTPUT 'B'\nELSE IF mark ≥ "+t3+" THEN\n  OUTPUT 'C'\nELSE\n  OUTPUT 'U'\nENDIF"),a:mc(g,['A','B','C','U'].filter(x=>x!==g)),hint:'Check each condition from the top. Only the first true branch runs.',
   steps:[['Check',m+' ≥ '+t1+'? '+(m>=t1?'yes':'no')+(m<t1?'; '+m+' ≥ '+t2+'? '+(m>=t2?'yes':'no'):'')+(m<t2?'; '+m+' ≥ '+t3+'? '+(m>=t3?'yes':'no'):'')],['Output',g]]};
 }},
 {id:'nested',name:'Nested loops',marks:2,gen(r){
  const a=r.int(2,6),b=r.int(2,6),tri=r.chance(.5);let c=0;for(let i=1;i<=a;i++)for(let j=tri?i:1;j<=b;j++)c++;
  return {q:'How many times is <code class="ic">OUTPUT \'*\'</code> executed?'+code('FOR i ← 1 TO '+a+'\n  FOR j ← '+(tri?'i':'1')+' TO '+b+'\n    OUTPUT \'*\'\n  ENDFOR\nENDFOR'),a:int(c),hint:tri?'Count the inner loop separately for each value of i.':'The inner loop runs completely for each pass of the outer loop.',
   steps:[['Inner loop',tri?Array.from({length:a},(_,k)=>'i = '+(k+1)+': '+Math.max(0,b-k)+' times').join('<br>'):b+' times for each i'],['Total',String(c)]]};
 }},
 {id:'array',name:'Tracing code with arrays',marks:2,gen(r){
  const n=r.int(5,7),arr=Array.from({length:n},()=>r.int(1,50)),kind=r.int(0,2);
  if(kind===0){const v=Math.max(...arr);return {q:'The array is indexed from 0. What is output?'+code('nums ← ['+arr.join(', ')+']\nbest ← nums[0]\nFOR i ← 1 TO LEN(nums) - 1\n  IF nums[i] > best THEN\n    best ← nums[i]\n  ENDIF\nENDFOR\nOUTPUT best'),a:int(v),hint:'best keeps the largest value seen so far.',steps:[['What it does','It finds the largest value.'],['Output',String(v)]]};}
  if(kind===1){const lim=r.int(10,40),c=arr.filter(x=>x>lim).length;return {q:'The array is indexed from 0. What is output?'+code('nums ← ['+arr.join(', ')+']\ncount ← 0\nFOR i ← 0 TO LEN(nums) - 1\n  IF nums[i] > '+lim+' THEN\n    count ← count + 1\n  ENDIF\nENDFOR\nOUTPUT count'),a:int(c),hint:'Count the values greater than '+lim+'.',steps:[['Values > '+lim,arr.filter(x=>x>lim).join(', ')||'none'],['Output',String(c)]]};}
  const v=Math.min(...arr),p=arr.indexOf(v);return {q:'The array is indexed from 0. What is output?'+code('nums ← ['+arr.join(', ')+']\npos ← 0\nFOR i ← 1 TO LEN(nums) - 1\n  IF nums[i] < nums[pos] THEN\n    pos ← i\n  ENDIF\nENDFOR\nOUTPUT pos'),a:int(p),hint:'pos is the index of the smallest value so far. The answer is an index, not a value.',steps:[['Smallest value',v+' at index '+p],['Output',String(p)]]};
 }},
 mcType('loops','Choosing a loop',[
  ['A program asks for a password until the correct one is entered. The user must be asked at least once. Which loop fits best?','REPEAT … UNTIL',['FOR','IF … ELSE','No loop is needed'],'REPEAT tests the condition at the end, so the body always runs at least once.'],
  ['A program outputs the 12 times table from 1 × 12 to 12 × 12. Which loop fits best?','FOR',['WHILE','REPEAT … UNTIL','IF … ELSE'],'The number of repetitions is known in advance: definite iteration.'],
  ['A program reads lines from a file until the end of the file. The file might be empty. Which loop fits best?','WHILE',['REPEAT … UNTIL','FOR','IF … ELSE'],'WHILE checks before the first pass, so it runs zero times for an empty file.'],
  ['Which kind of loop always executes its body at least once?','A loop with the condition at the end (REPEAT … UNTIL)',['A WHILE loop','A FOR loop with a negative range','Any loop'],'The condition is only checked after the first pass.'],
  ['What kind of iteration is a WHILE loop?','Indefinite iteration',['Definite iteration','Selection','Recursion'],'The number of repetitions depends on a condition.']
 ]),
 defsType()
]});

/* ======================= 3. Subroutines and recursion ======================= */
labChapter({id:'cs-subroutines',unit:'prog',year:1,num:3,title:'Subroutines, scope and recursion',blurb:'Functions and procedures, parameters, local and global variables, recursion and the call stack',spec:'4.1.1',
defs:[['Subroutine','A named block of code that performs a specific task and can be called from elsewhere in the program.'],['Function','A subroutine that returns a value.'],['Procedure','A subroutine that does not return a value.'],['Parameter','A variable in a subroutine’s definition that receives a value when the subroutine is called.'],['Local variable','A variable declared inside a subroutine that can only be accessed within that subroutine and exists only while it runs.'],['Global variable','A variable declared outside any subroutine that can be accessed anywhere in the program.'],['Recursive subroutine','A subroutine that calls itself.'],['Base case','The condition in a recursive subroutine that stops further recursive calls.'],['Stack frame','The data stored on the call stack for each subroutine call: the return address, parameters and local variables.']],
learn:[
 {t:'note',h:'Why use subroutines?',b:'<p>Subroutines make code easier to read, test and reuse, and let a team split up the work. A <b>function</b> returns a value; a <b>procedure</b> does not. Values passed in are <b>arguments</b>; the variables that receive them are <b>parameters</b>.</p>'},
 {t:'code',h:'A function',code:"SUBROUTINE area(width, height)\n  RETURN width * height\nENDSUBROUTINE\n\nOUTPUT area(3, 4)   # 12"},
 {t:'note',h:'Scope',b:'<p>A <b>local</b> variable exists only while its subroutine runs and can only be used inside it, so different subroutines can reuse the same names safely. A local variable with the same name as a global one hides the global inside that subroutine. Using local variables makes subroutines self-contained.</p>'},
 {t:'note',h:'Recursion',b:'<p>A recursive subroutine calls itself with a smaller version of the problem. It needs a <b>base case</b> that stops the recursion, and every call must move towards it. Each call pushes a <b>stack frame</b> (return address, parameters, local variables) onto the call stack. Without a base case the stack overflows.</p>'},
 {t:'worked',h:'Worked example: tracing recursion',q:code("SUBROUTINE f(n)\n  IF n = 0 THEN\n    RETURN 0\n  ELSE\n    RETURN n + f(n - 1)\n  ENDIF\nENDSUBROUTINE\nOUTPUT f(4)"),steps:[['Unwind','f(4) = 4 + f(3) = 4 + 3 + f(2) = 4 + 3 + 2 + f(1)'],['Base case','f(1) = 1 + f(0) = 1 + 0'],['Answer','4 + 3 + 2 + 1 + 0 = 10']]},
 {t:'exam',b:'When asked to trace recursion, write each call on its own line, then fill in the return values from the bottom up.'}
],
types:[
 bankType('subroutines'),
 {id:'call',name:'Calling a function',marks:1,quick:true,gen(r){
  const p=r.int(2,5),q=r.int(1,9),x=r.int(1,12),y=r.int(1,12);
  const forms=[[`RETURN a * ${p} + b`,x*p+y],[`RETURN (a + b) * ${p}`,(x+y)*p],[`IF a > b THEN\n    RETURN a - b\n  ELSE\n    RETURN b - a\n  ENDIF`,Math.abs(x-y)],[`RETURN a MOD ${p} + b DIV ${p}`,x%p+Math.floor(y/p)]];
  const [body,v]=r.pick(forms);
  return {q:'What is output?'+code('SUBROUTINE calc(a, b)\n  '+body+'\nENDSUBROUTINE\n\nOUTPUT calc('+x+', '+y+')'),a:int(v),hint:'Inside the function, a = '+x+' and b = '+y+'.',steps:[['Parameters','a = '+x+', b = '+y],['Return value',String(v)]]};
 }},
 {id:'recursion',name:'Tracing recursion',marks:2,gen(r){
  const kind=r.int(0,3);
  if(kind===0){const n=r.int(3,6);let v=1;for(let i=2;i<=n;i++)v*=i;return {q:'What is output?'+code('SUBROUTINE f(n)\n  IF n ≤ 1 THEN\n    RETURN 1\n  ELSE\n    RETURN n * f(n - 1)\n  ENDIF\nENDSUBROUTINE\nOUTPUT f('+n+')'),a:int(v),hint:'Write out each call until you reach the base case.',steps:[['Unwind',Array.from({length:n-1},(_,i)=>n-i).join(' × ')+' × f(1)'],['Answer',String(v)]]};}
  if(kind===1){const b=r.int(2,3),n=r.int(2,5);return {q:'What is output?'+code('SUBROUTINE p(b, n)\n  IF n = 0 THEN\n    RETURN 1\n  ELSE\n    RETURN b * p(b, n - 1)\n  ENDIF\nENDSUBROUTINE\nOUTPUT p('+b+', '+n+')'),a:int(b**n),hint:'Each call multiplies by b and reduces n by 1.',steps:[['Unwind',Array(n).fill(b).join(' × ')+' × 1'],['Answer',String(b**n)]]};}
  if(kind===2){const x=r.int(100,99999),d=String(x).length;return {q:'What is output?'+code('SUBROUTINE digits(x)\n  IF x < 10 THEN\n    RETURN 1\n  ELSE\n    RETURN 1 + digits(x DIV 10)\n  ENDIF\nENDSUBROUTINE\nOUTPUT digits('+x+')'),a:int(d),hint:'Each call removes the last digit.',steps:[['Calls',(()=>{let s=[],y=x;while(y>=10){s.push('digits('+y+')');y=Math.floor(y/10);}s.push('digits('+y+') = 1');return s.join(' → ');})()],['Answer',String(d)]]};}
  const n=r.int(3,6),k=r.int(1,3);let v=k;for(let i=1;i<=n;i++)v+=2*i;return {q:'What is output?'+code('SUBROUTINE g(n)\n  IF n = 0 THEN\n    RETURN '+k+'\n  ELSE\n    RETURN g(n - 1) + 2 * n\n  ENDIF\nENDSUBROUTINE\nOUTPUT g('+n+')'),a:int(v),hint:'Find g(0), then g(1), g(2) … building up.',steps:[['Build up','g(0) = '+k+(()=>{let s='',t=k;for(let i=1;i<=n;i++){t+=2*i;s+=', g('+i+') = '+t;}return s;})()],['Answer',String(v)]]};
 }},
 {id:'calls',name:'Counting recursive calls',marks:2,gen(r){
  if(r.chance(.5)){const n=r.int(3,7);return {q:'How many times is <code class="ic">f</code> called in total (including the first call) when <code class="ic">f('+n+')</code> runs?'+code('SUBROUTINE f(n)\n  IF n = 0 THEN\n    RETURN 0\n  ELSE\n    RETURN n + f(n - 1)\n  ENDIF\nENDSUBROUTINE'),a:int(n+1),hint:'List the calls: f('+n+'), f('+(n-1)+'), …',steps:[['Calls','f('+n+') down to f(0)'],['Total',String(n+1)]]};}
  const n=r.int(3,5),cnt=m=>m<=1?1:1+cnt(m-1)+cnt(m-2),c=cnt(n);
  return {q:'How many times is <code class="ic">fib</code> called in total (including the first call) when <code class="ic">fib('+n+')</code> runs?'+code('SUBROUTINE fib(n)\n  IF n ≤ 1 THEN\n    RETURN n\n  ELSE\n    RETURN fib(n - 1) + fib(n - 2)\n  ENDIF\nENDSUBROUTINE'),a:int(c),hint:'Draw the call tree: each call with n ≥ 2 makes two more calls.',
   steps:[['Calls for small n','calls(0) = calls(1) = 1; calls(n) = 1 + calls(n − 1) + calls(n − 2)'],['Build up',Array.from({length:n+1},(_,i)=>'calls('+i+') = '+cnt(i)).join(', ')],['Total',String(c)]]};
 }},
 {id:'scope',name:'Local and global scope',marks:2,gen(r){
  const g=r.int(1,9),l=r.int(10,20),local=r.chance(.5);
  return {q:'<code class="ic">x</code> is a global variable. Inside <code class="ic">change</code>, x is '+(local?'a <b>local</b> variable declared in the subroutine':'the <b>global</b> variable (no local x is declared)')+'. What is output?'+code('x ← '+g+'\n\nSUBROUTINE change()\n  x ← '+l+'\nENDSUBROUTINE\n\nchange()\nOUTPUT x'),a:int(local?g:l),hint:local?'The local x hides the global one and disappears when the subroutine ends.':'The subroutine changes the global variable itself.',
   steps:[['In the subroutine',local?'A new local x is set to '+l+'; the global x is untouched.':'The global x is set to '+l+'.'],['Output',String(local?g:l)]]};
 }},
 mcType('stack','Subroutines and the call stack',[
  ['Which of these is NOT stored in a stack frame?','The program’s source code',['The return address','Parameters','Local variables'],'A stack frame holds the return address, parameters and local variables for one call.'],
  ['What happens if a recursive subroutine has no base case?','It keeps calling itself until the call stack overflows',['It returns 0','The compiler adds a base case','It runs once and stops'],'Each call adds a stack frame; memory runs out.'],
  ['Why is the return address stored when a subroutine is called?','So execution can continue from the right place after the subroutine ends',['So the subroutine can call itself','To store the result','To find the parameters'],'It is popped from the stack when the subroutine returns.'],
  ['In OUTPUT area(3, 4), what are 3 and 4?','Arguments',['Parameters','Local variables','Return values'],'Values passed in are arguments; the variables that receive them are parameters.'],
  ['Which is an advantage of using local variables?','The subroutine is self-contained, so it can be reused without side effects',['They can be used anywhere in the program','They keep their value between calls','They make the program run faster'],'Changing a local variable cannot affect the rest of the program.'],
  ['What is the main difference between a function and a procedure?','A function returns a value',['A procedure takes parameters','A function cannot call other subroutines','A procedure must be recursive'],'Both can take parameters.']
 ]),
 defsType()
]});

/* ======================= 4. Object-oriented programming ======================= */
labChapter({id:'cs-oop',unit:'prog',year:2,num:4,title:'Object-oriented programming',blurb:'Classes and objects, encapsulation, inheritance, aggregation, composition and polymorphism',spec:'4.1.2',
defs:[['Class','A blueprint that defines the attributes and methods that objects of that type will have.'],['Object','An instance of a class.'],['Instantiation','Creating an object from a class.'],['Encapsulation','Combining attributes and methods into one object and hiding the data, so it can only be changed through the object’s methods.'],['Inheritance','A relationship where a subclass takes on the attributes and methods of its parent class (an “is a” relationship).'],['Composition','An association where one object contains another and the contained object cannot exist without its container.'],['Aggregation','An association where one object contains another but the contained object can exist on its own.'],['Polymorphism','Objects of different classes responding differently to the same method call.'],['Overriding','Redefining an inherited method in a subclass so it behaves differently.']],
learn:[
 {t:'note',h:'Classes and objects',b:'<p>A class defines <b>attributes</b> (data) and <b>methods</b> (behaviour). Objects are created by <b>instantiation</b>, usually by calling a <b>constructor</b>. Private attributes are reached only through public methods such as getters and setters: this is <b>encapsulation</b>.</p>'},
 {t:'code',h:'A class',code:"CLASS Account\n  PRIVATE balance\n  PUBLIC PROCEDURE New(start)\n    balance ← start\n  ENDPROCEDURE\n  PUBLIC PROCEDURE Deposit(amount)\n    balance ← balance + amount\n  ENDPROCEDURE\n  PUBLIC FUNCTION GetBalance()\n    RETURN balance\n  ENDFUNCTION\nENDCLASS"},
 {t:'note',h:'Relationships',b:'<p><b>Inheritance</b>: “is a” (a Dog <i>is an</i> Animal). <b>Composition</b>: “has a”, and the part dies with the whole (a House has Rooms). <b>Aggregation</b>: “has a”, but the part can exist alone (a Team has Players). In class diagrams, composition is a filled diamond, aggregation a hollow diamond, inheritance a hollow arrowhead pointing to the parent.</p><p>Access modifiers: <b>+</b> public, <b>−</b> private, <b>#</b> protected (visible to the class and its subclasses).</p>'},
 {t:'note',h:'Polymorphism and overriding',b:'<p>A subclass can <b>override</b> an inherited method. Calling the same method on different objects then gives different behaviour: <b>polymorphism</b>. An <b>abstract</b> method has no implementation and must be overridden; a <b>virtual</b> method has one that may be overridden; a <b>static</b> method belongs to the class and can be called without an object.</p>'},
 {t:'tip',b:'Three design principles: <b>encapsulate what varies</b>, <b>favour composition over inheritance</b>, and <b>program to interfaces, not implementation</b>.'}
],
types:[
 bankType('oop'),
 mcType('relationship','Inheritance, aggregation or composition?',[
  ['A <b>Dog</b> class is based on an <b>Animal</b> class and adds a Bark method. What relationship is this?','Inheritance',['Composition','Aggregation','Encapsulation'],'A Dog “is an” Animal.'],
  ['A <b>House</b> object contains <b>Room</b> objects. When the house is destroyed, its rooms are too. What relationship is this?','Composition',['Aggregation','Inheritance','Polymorphism'],'The rooms cannot exist without the house.'],
  ['A <b>Team</b> object holds a list of <b>Player</b> objects. Players still exist if the team is disbanded. What relationship is this?','Aggregation',['Composition','Inheritance','Instantiation'],'The players can exist independently of the team.'],
  ['A <b>Car</b> object creates its own <b>Engine</b> object in its constructor; the engine is never shared and is destroyed with the car. What relationship is this?','Composition',['Aggregation','Inheritance','Overriding'],'The engine’s lifetime is tied to the car’s.'],
  ['A <b>SavingsAccount</b> is a kind of <b>Account</b> with an extra interest rate attribute. What relationship is this?','Inheritance',['Aggregation','Composition','Encapsulation'],'A savings account “is an” account.'],
  ['A <b>Library</b> object refers to <b>Book</b> objects that are also referenced by a <b>Catalogue</b>. What relationship is Library to Book?','Aggregation',['Composition','Inheritance','Polymorphism'],'The books exist independently of any one library object.'],
  ['In a class diagram, what does a filled (solid) diamond on a line show?','Composition',['Aggregation','Inheritance','A public method'],'A hollow diamond shows aggregation.']
 ]),
 mcType('access','Access modifiers and methods',[
  ['In a class diagram, what does a <b>−</b> before an attribute mean?','It is private',['It is public','It is protected','It is static'],'+ public, − private, # protected.'],
  ['In a class diagram, what does <b>#</b> before an attribute mean?','It is protected: visible to the class and its subclasses',['It is private','It is public','It is a constant'],'Protected members can be used in subclasses.'],
  ['Why are attributes usually made private?','So they can only be changed through the class’s methods',['So the program runs faster','So subclasses can change them directly','So they use less memory'],'This is encapsulation: the object controls its own data.'],
  ['What is a static method?','A method that belongs to the class and can be called without creating an object',['A method that cannot be overridden','A method with no parameters','A method that never changes any data'],''],
  ['What is an abstract method?','A method with no implementation in the base class, which subclasses must override',['A method that is private','A method that returns no value','A method that cannot be called'],''],
  ['What is a virtual method?','A method with an implementation in the base class that subclasses may override',['A method with no code','A method that only exists at run time','A private method'],''],
  ['What is the job of a constructor?','To set up a new object’s attributes when it is instantiated',['To delete an object','To compare two objects','To make attributes public'],'']
 ]),
 {id:'trace',name:'Tracing object-oriented code',marks:2,gen(r){
  const s1=r.int(10,90),s2=r.int(10,90),d=r.int(5,40),w=r.int(1,30),same=r.chance(.4);
  const b1=s1+d-(same?0:w),b2=s2+(same?-w:0);
  return {q:'Using the Account class below, what is output?'+code('CLASS Account\n  PRIVATE balance\n  PUBLIC PROCEDURE New(start)\n    balance ← start\n  ENDPROCEDURE\n  PUBLIC PROCEDURE Deposit(amount)\n    balance ← balance + amount\n  ENDPROCEDURE\n  PUBLIC PROCEDURE Withdraw(amount)\n    balance ← balance - amount\n  ENDPROCEDURE\n  PUBLIC FUNCTION GetBalance()\n    RETURN balance\n  ENDFUNCTION\nENDCLASS\n\na ← NEW Account('+s1+')\nb ← NEW Account('+s2+')\na.Deposit('+d+')\n'+(same?'b':'a')+'.Withdraw('+w+')\nOUTPUT a.GetBalance() + b.GetBalance()'),a:int(b1+b2),hint:'Each object has its own balance. Track a and b separately.',
   steps:[['a','starts at '+s1+', then +'+d+(same?'':', then −'+w)+' = '+b1],['b','starts at '+s2+(same?', then −'+w:'')+' = '+b2],['Output',b1+' + '+b2+' = '+(b1+b2)]]};
 }},
 {id:'poly',name:'Polymorphism and overriding',marks:1,quick:true,gen(r){
  const kinds=[['Dog','Woof'],['Cat','Meow'],['Cow','Moo'],['Duck','Quack']],pick=r.shuffle(kinds.slice()).slice(0,2),over=r.int(0,1),obj=r.pick([0,1]);
  const out=obj===over?pick[obj][1]:'...';
  return {q:'What is output?'+code("CLASS Animal\n  PUBLIC FUNCTION Speak()\n    RETURN '...'\n  ENDFUNCTION\nENDCLASS\n\nCLASS "+pick[0][0]+" INHERITS Animal\n"+(over===0?"  PUBLIC FUNCTION Speak()   # overrides\n    RETURN '"+pick[0][1]+"'\n  ENDFUNCTION\n":"")+"ENDCLASS\n\nCLASS "+pick[1][0]+" INHERITS Animal\n"+(over===1?"  PUBLIC FUNCTION Speak()   # overrides\n    RETURN '"+pick[1][1]+"'\n  ENDFUNCTION\n":"")+"ENDCLASS\n\npet ← NEW "+pick[obj][0]+"()\nOUTPUT pet.Speak()"),a:mc(out,[...new Set(['...',pick[0][1],pick[1][1],'Nothing: there is an error'])].filter(x=>x!==out)),hint:'Does this class override Speak? If not, the inherited version runs.',
   steps:[['Which Speak?',obj===over?pick[obj][0]+' overrides Speak, so its own version runs.':pick[obj][0]+' does not override Speak, so it inherits Animal’s version.'],['Output',out]]};
 }},
 mcType('principles','Design principles',[
  ['Which design principle suggests building classes from other objects rather than deep class hierarchies?','Favour composition over inheritance',['Encapsulate what varies','Program to interfaces, not implementation','Make every attribute public'],'Composition is more flexible: parts can be swapped at run time.'],
  ['A program’s tax rules change every year. Which principle suggests putting them in their own class?','Encapsulate what varies',['Favour composition over inheritance','Program to interfaces, not implementation','Use global variables'],'Isolating what changes protects the rest of the code.'],
  ['Code is written to call methods of a Shape interface rather than a specific Circle class. Which principle is this?','Program to interfaces, not implementation',['Encapsulate what varies','Favour composition over inheritance','Information hiding'],'Any class implementing the interface can then be used.'],
  ['Which is an advantage of object-oriented programming?','Classes can be reused and extended through inheritance',['Programs always run faster','No testing is needed','It removes the need for subroutines'],'Encapsulation and reuse make large programs easier to maintain.']
 ]),
 defsType()
]});

/* ======================= 5. Problem solving and testing ======================= */
labChapter({id:'cs-development',unit:'prog',year:1,num:5,title:'Problem solving, validation and testing',blurb:'The stages of development, validation and verification, and choosing test data',spec:'4.13',
defs:[['Analysis','The stage where the problem and the requirements of the system are defined.'],['Design','The stage where the solution is planned: data structures, algorithms, modular structure and interface.'],['Implementation','The stage where the design is turned into working code.'],['Testing','Checking that the system works as intended, using normal, boundary and erroneous data.'],['Evaluation','Judging how well the final system meets its requirements.'],['Validation','Checking that input data is sensible and follows set rules before it is accepted.'],['Verification','Checking that data has been entered or copied accurately.'],['Normal data','Valid data that the program should accept and process.'],['Boundary data','Data at the very edge of the valid range.'],['Erroneous data','Invalid data that the program should reject.']],
learn:[
 {t:'note',h:'The stages',b:'<p><b>Analysis</b> (requirements, data, users) → <b>Design</b> (algorithms, data structures, interface) → <b>Implementation</b> (code) → <b>Testing</b> → <b>Evaluation</b> (against the requirements). In <b>agile</b> development these stages repeat in short cycles with frequent feedback.</p>'},
 {t:'note',h:'Validation and verification',b:table(['Check','What it does'],[['Presence','something has been entered'],['Range','a number is between limits'],['Type','the data is the right type, e.g. an integer'],['Length','the number of characters is right'],['Format','the data matches a pattern, e.g. a postcode'],['Lookup','the value is in a list of allowed values']])+'<p>Validation cannot check that data is <i>correct</i>, only that it is sensible. <b>Verification</b> (double entry, proofreading) checks it was entered accurately.</p>'},
 {t:'note',h:'Test data',b:'<p>For a rule “whole numbers from 1 to 100 inclusive”: <b>normal</b> e.g. 37; <b>boundary</b> 1 and 100 (and just outside, 0 and 101, which should be rejected); <b>erroneous</b> e.g. −20, 250 or “ten”.</p>'},
 {t:'exam',b:'A test plan gives the test data, its type (normal, boundary, erroneous), the expected result, and the reason for the test.'}
],
types:[
 bankType('development'),
 {id:'testdata',name:'Choosing test data',marks:1,quick:true,gen(r){
  const lo=r.pick([0,1,5,10,18]),hi=lo+r.pick([20,50,90,100]),kind=r.int(0,2);
  const v=kind===0?r.int(lo+2,hi-2):kind===1?r.pick([lo,hi]):r.pick([lo-r.int(10,50),hi+r.int(10,100),'"abc"',r.int(lo+1,hi-1)+0.5]);
  const ans=['Normal','Boundary','Erroneous'][kind];
  return {q:'An input must be a whole number from '+lo+' to '+hi+' inclusive. What type of test data is <b>'+v+'</b>?',a:mc(ans,['Normal','Boundary','Erroneous'].filter(x=>x!==ans)),hint:'Is it valid? Is it at the very edge of the range?',
   steps:[['Answer',ans],['Why',kind===0?'It is valid and well inside the range.':kind===1?'It is valid and at the edge of the range.':'It is invalid, so it should be rejected.']]};
 }},
 mcType('validation','Validation checks',[
  ['A form rejects an age of 150. Which check is this?','Range check',['Presence check','Format check','Length check'],'The value must be between limits.'],
  ['A form will not submit until a surname has been entered. Which check is this?','Presence check',['Range check','Type check','Lookup check'],''],
  ['A postcode must match a pattern such as AB12 3CD. Which check is this?','Format check',['Range check','Presence check','Type check'],''],
  ['A password must be at least 8 characters. Which check is this?','Length check',['Range check','Format check','Type check'],''],
  ['Typing “ten” into a quantity box gives an error. Which check is this?','Type check',['Length check','Presence check','Range check'],''],
  ['An email address is typed twice and the two are compared. What is this?','Verification (double entry)',['A range check','A format check','A presence check'],'Verification checks the data was entered accurately.'],
  ['A colour must be one of red, green or blue. Which check is this?','Lookup check',['Range check','Length check','Type check'],'']
 ]),
 mcType('stages','Stages of development',[
  ['Interviewing users to find out what the system must do happens in which stage?','Analysis',['Design','Testing','Evaluation'],''],
  ['Drawing a hierarchy chart and choosing data structures happens in which stage?','Design',['Analysis','Implementation','Evaluation'],''],
  ['Comparing the final system against the original requirements happens in which stage?','Evaluation',['Analysis','Design','Implementation'],''],
  ['Writing the code for each module happens in which stage?','Implementation',['Design','Testing','Analysis'],''],
  ['Which is a feature of agile development?','Working software is produced in short cycles, with regular feedback from users',['All requirements are fixed before any coding','Testing only happens at the very end','Users are only involved at the start'],''],
  ['Why is a prototype often built during analysis or design?','So users can give feedback before the full system is built',['To replace testing','Because it is the final product','To avoid writing documentation'],'']
 ]),
 defsType()
]});
})();
