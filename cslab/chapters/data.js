/* CS Lab · Databases, Big Data and functional programming (AQA 4.10–4.12). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table}=CSX,{code,int,txt,mc,olist}=LK;

/* ======================= 30. Relational databases and SQL ======================= */
const NAMES=['Asha','Ben','Chloe','Dev','Ella','Finn','Grace','Hari','Isla','Jack','Kai','Lena'];
const FORMS=['12A','12B','13A','13B'];
function students(r){
 const names=r.shuffle(NAMES.slice()).slice(0,r.int(6,8));
 return names.map((n,i)=>({StudentID:101+i,Name:n,Form:r.pick(FORMS),Age:r.int(16,18),Score:r.int(30,99)}));
}
const showTable=rows=>table(['StudentID','Name','Form','Age','Score'],rows.map(s=>[s.StudentID,s.Name,s.Form,s.Age,s.Score]),{left:false,num:true});
labChapter({id:'cs-databases',unit:'data',year:2,num:30,title:'Relational databases and SQL',blurb:'Entities, keys, SQL queries, updates and joins, and concurrent access in client-server databases',spec:'4.10.1, 4.10.4–4.10.5',
defs:[['Entity','A thing about which data is stored, such as a student or a product.'],['Attribute','A property of an entity, stored as a field (column).'],['Primary key','An attribute (or set of attributes) that uniquely identifies each record in a table.'],['Foreign key','An attribute in one table that is the primary key of another table, used to link the two.'],['Composite key','A primary key made up of two or more attributes.'],['Record locking','Preventing other users from accessing a record while it is being updated, to stop updates being lost.'],['Serialisation','Making sure concurrent transactions do not overlap, so they have the same effect as if run one after another.'],['Timestamp ordering','Giving each transaction a timestamp and using it to decide the order in which transactions are applied.'],['Commitment ordering','Ordering transactions according to their dependencies on each other, to prevent deadlock and lost updates.']],
learn:[
 {t:'note',h:'Relational databases',b:'<p>Data is stored in <b>tables</b> (relations) of <b>records</b> (rows) and <b>fields</b> (columns). Each table has a <b>primary key</b>. Tables are linked by <b>foreign keys</b>. AQA writes a table as <code class="ic">Student(StudentID, Name, FormID)</code> with the primary key underlined.</p>'},
 {t:'code',h:'Retrieving data',code:"SELECT Name, Score\nFROM Student\nWHERE Form = '12A' AND Score >= 60\nORDER BY Score DESC"},
 {t:'code',h:'Changing data',code:"INSERT INTO Student (StudentID, Name, Form, Age, Score)\nVALUES (120, 'Mo', '12B', 17, 74)\n\nUPDATE Student\nSET Score = Score + 5\nWHERE Form = '13A'\n\nDELETE FROM Student\nWHERE Age > 18"},
 {t:'code',h:'Joining tables and defining a table',code:"SELECT Student.Name, Form.Tutor\nFROM Student\nINNER JOIN Form ON Student.FormID = Form.FormID\nWHERE Form.Room = 'B12'\n\nCREATE TABLE Form (\n  FormID VARCHAR(3) NOT NULL,\n  Tutor VARCHAR(30),\n  Room VARCHAR(4),\n  PRIMARY KEY (FormID)\n)"},
 {t:'trap',b:'Forgetting the WHERE clause in UPDATE or DELETE changes every record in the table.'},
 {t:'note',h:'Client-server databases',b:'<p>Many users can access one database server at once. If two users read the same record and both update it, one update can be <b>lost</b>. Solutions: <b>record locking</b> (risk: deadlock), <b>serialisation</b>, <b>timestamp ordering</b> and <b>commitment ordering</b>.</p>'}
],
types:[
 bankType('databases'),
 {id:'select-count',name:'How many records?',marks:2,quick:true,gen(r){
  const rows=students(r),f=r.pick(FORMS),s=r.int(40,85),k=r.int(0,2);
  const conds=[[`Score > ${s}`,x=>x.Score>s],[`Form = '${f}' AND Score >= ${s}`,x=>x.Form===f&&x.Score>=s],[`Form = '${f}' OR Age = 18`,x=>x.Form===f||x.Age===18]][k];
  const res=rows.filter(conds[1]);
  return {q:'How many records does this query return?'+code('SELECT Name\nFROM Student\nWHERE '+conds[0])+showTable(rows),a:int(res.length),hint:'Check every record against the WHERE condition.',steps:[['Matching records',res.map(x=>x.Name).join(', ')||'none'],['Count',String(res.length)]]};
 }},
 {id:'select-first',name:'Query results',marks:2,quick:true,gen(r){
  let rows,s,res;do{rows=students(r);s=r.int(35,70);res=rows.filter(x=>x.Score>=s);}while(res.length<2||new Set(res.map(x=>x.Score)).size<res.length);
  const desc=r.chance(.5);res.sort((a,b)=>desc?b.Score-a.Score:a.Score-b.Score);
  return {q:'What is the <b>first</b> name returned by this query?'+code('SELECT Name, Score\nFROM Student\nWHERE Score >= '+s+'\nORDER BY Score'+(desc?' DESC':''))+showTable(rows),a:txt(res[0].Name,{fuzzy:false}),hint:'Filter with WHERE first, then sort '+(desc?'from highest to lowest':'from lowest to highest')+'.',steps:[['After WHERE and ORDER BY',res.map(x=>x.Name+' ('+x.Score+')').join(', ')],['First',res[0].Name]]};
 }},
 {id:'update',name:'UPDATE and DELETE',marks:2,gen(r){
  const rows=students(r),f=r.pick(FORMS.filter(x=>rows.some(y=>y.Form===x))),del=r.chance(.5);
  if(del){const a=r.int(16,17),left=rows.filter(x=>!(x.Age>a)).length;return {q:'How many records are left in the table after this statement runs?'+code('DELETE FROM Student\nWHERE Age > '+a)+showTable(rows),a:int(left),hint:'Count the records that do NOT match the condition.',steps:[['Deleted',rows.filter(x=>x.Age>a).map(x=>x.Name).join(', ')||'none'],['Left',String(left)]]};}
  const add=r.int(2,10),who=r.pick(rows),nv=who.Form===f?who.Score+add:who.Score;
  return {q:'This statement runs. What is '+who.Name+'’s score afterwards?'+code('UPDATE Student\nSET Score = Score + '+add+"\nWHERE Form = '"+f+"'")+showTable(rows),a:int(nv),hint:'Only records in form '+f+' change.',steps:[[who.Name+'’s form',who.Form+(who.Form===f?' (matches)':' (does not match)')],['New score',String(nv)]]};
 }},
 mcType('sql','Choosing the right SQL',[
  ['Which query lists the names of students in form 12B?',"SELECT Name FROM Student WHERE Form = '12B'",["SELECT Student FROM Name WHERE Form = '12B'","SELECT Name WHERE Form = '12B' FROM Student","SELECT * FROM Student ORDER BY '12B'"],''],
  ['Which statement adds a new student?',"INSERT INTO Student (StudentID, Name) VALUES (130, 'Zoe')",["ADD Student VALUES (130, 'Zoe')","UPDATE Student SET Name = 'Zoe'","SELECT 130, 'Zoe' INTO Student"],''],
  ['Which statement removes student 105 only?','DELETE FROM Student WHERE StudentID = 105',['DELETE FROM Student','DROP Student 105','REMOVE StudentID = 105 FROM Student'],''],
  ['Which clause sorts results from highest to lowest score?','ORDER BY Score DESC',['SORT BY Score DOWN','ORDER BY Score ASC','GROUP BY Score'],''],
  ['Which query lists each student’s name with their tutor, from tables Student and Form linked by FormID?','SELECT Student.Name, Form.Tutor FROM Student INNER JOIN Form ON Student.FormID = Form.FormID',['SELECT Name, Tutor FROM Student, Form','SELECT Student.Name FROM Form WHERE Tutor','JOIN Student AND Form ON Name'],''],
  ['In CREATE TABLE, what does NOT NULL mean for a field?','A value must be entered for it',['It cannot be zero','It is the primary key','It is a foreign key'],'']
 ]),
 mcType('keys','Keys and concurrency',[
  ['In Order(OrderID, CustomerID, Date), CustomerID is the primary key of the Customer table. What is CustomerID in the Order table?','A foreign key',['The primary key','A composite key','An index only'],''],
  ['A table Enrolment(StudentID, CourseID, Grade) uses StudentID and CourseID together as its primary key. What is this?','A composite key',['A foreign key only','A secondary key','A candidate attribute'],''],
  ['Two users edit the same record at the same time and one change is overwritten. What is this called?','A lost update',['Deadlock','Serialisation','Normalisation'],''],
  ['What is a risk of record locking?','Deadlock: two users each wait for a record the other has locked',['Lost updates','Data redundancy','Slow queries on unlocked records'],''],
  ['How does timestamp ordering prevent problems?','Each transaction gets a timestamp, which decides the order transactions are applied',['It locks the whole database','It deletes old records','It sorts records by date'],'']
 ]),
 defsType()
]});

/* ======================= 31. Data modelling and normalisation ======================= */
labChapter({id:'cs-normalisation',unit:'data',year:2,num:31,title:'Data modelling and normalisation',blurb:'Entity relationship diagrams, degrees of relationship, and normalising to third normal form',spec:'4.10.2–4.10.3',
defs:[['Entity relationship diagram','A diagram showing the entities in a database and the relationships between them.'],['First normal form (1NF)','A table with no repeating groups of attributes: every field holds a single (atomic) value.'],['Second normal form (2NF)','A table in 1NF with no partial key dependencies: every non-key attribute depends on the whole primary key.'],['Third normal form (3NF)','A table in 2NF with no non-key dependencies: every non-key attribute depends only on the key (no transitive dependencies).'],['Normalisation','Organising a database into tables to reduce data redundancy and avoid update, insertion and deletion anomalies.'],['Data redundancy','Storing the same data more than once.']],
learn:[
 {t:'note',h:'Entity relationships',b:'<p>Relationships are <b>one-to-one</b>, <b>one-to-many</b> or <b>many-to-many</b>. On an ERD, the “many” end has a crow’s foot. A many-to-many relationship cannot be built directly in a relational database: add a <b>link table</b> whose composite key combines the two primary keys (Student — Enrolment — Course).</p>'},
 {t:'note',h:'Normalisation',b:'<p>Normalising removes redundancy so data is stored once: updates only need to change one place, and data stays consistent.</p><ul><li><b>1NF</b>: no repeating groups (no lists of values in one field).</li><li><b>2NF</b>: no attribute depends on only <i>part</i> of a composite key.</li><li><b>3NF</b>: no attribute depends on another non-key attribute.</li></ul><p>Summary: every non-key attribute depends on “the key, the whole key, and nothing but the key”.</p>'},
 {t:'worked',h:'Worked example',q:'Order(OrderID, ProductID, ProductName, Quantity, CustomerID, CustomerName), with key (OrderID, ProductID).',steps:[['2NF problem','ProductName depends only on ProductID; CustomerID and CustomerName depend only on OrderID'],['Split','OrderLine(OrderID, ProductID, Quantity); Product(ProductID, ProductName); Order(OrderID, CustomerID, CustomerName)'],['3NF problem','CustomerName depends on CustomerID, a non-key attribute'],['Split again','Order(OrderID, CustomerID); Customer(CustomerID, CustomerName)']]}
],
types:[
 bankType('normalisation'),
 mcType('degree','Degree of relationship',[
  ['A customer can place many orders; each order is placed by one customer. What is the relationship between Customer and Order?','One-to-many',['One-to-one','Many-to-many','Many-to-one from Customer to Order'],''],
  ['A student takes many courses, and each course has many students. What is the relationship between Student and Course?','Many-to-many',['One-to-many','One-to-one','None'],''],
  ['Each country has one capital city, and each capital belongs to one country. What is the relationship?','One-to-one',['One-to-many','Many-to-many','Many-to-one'],''],
  ['How is a many-to-many relationship implemented in a relational database?','With a link table whose composite key is made of the two primary keys',['With a foreign key in both tables','By merging the two tables','It cannot be stored at all'],''],
  ['A doctor sees many patients, and each patient is registered with one doctor. Where does the foreign key go?','In the Patient table (DoctorID)',['In the Doctor table (PatientID)','In both tables','In neither table'],'The foreign key goes on the “many” side.']
 ]),
 mcType('nf','Which normal form is broken?',[
  ['Student(StudentID, Name, Subjects) where Subjects holds a list such as “Maths, Physics, CS”. Which normal form is broken?','1NF: there is a repeating group',['2NF','3NF','None'],''],
  ['Enrolment(StudentID, CourseID, StudentName, Grade) with key (StudentID, CourseID). Which normal form is broken?','2NF: StudentName depends on only part of the key',['1NF','3NF','None'],''],
  ['Employee(EmployeeID, Name, DeptID, DeptName). Which normal form is broken?','3NF: DeptName depends on DeptID, a non-key attribute',['1NF','2NF','None'],''],
  ['Book(ISBN, Title, PublisherID). PublisherID links to a Publisher table. Which normal form does Book break?','None: it is in 3NF',['1NF','2NF','3NF'],''],
  ['Why is a database normalised?','To remove redundancy, so data is stored once and stays consistent',['To make every query faster in all cases','To add more tables for security','To store data as text'],''],
  ['Which problem does normalisation prevent?','Update anomalies, where changing one fact means changing many records',['Power cuts','Viruses','Network latency'],'']
 ]),
 {id:'keyspot',name:'Spotting keys',marks:1,quick:true,gen(r){
  const sets=[['Loan(LoanID, BookID, MemberID, DateOut)','LoanID','BookID and MemberID'],['Booking(BookingID, CustomerID, RoomNo, Nights)','BookingID','CustomerID and RoomNo'],['Result(ResultID, StudentID, ExamID, Mark)','ResultID','StudentID and ExamID'],['Sale(SaleID, ProductID, StaffID, Quantity)','SaleID','ProductID and StaffID']];
  const [tbl,pk,fk]=r.pick(sets),askPK=r.chance(.5),fks=fk.split(' and ');
  return askPK?{q:'In <b>'+tbl+'</b>, which attribute is most likely to be the primary key?',a:mc(pk,[...fks,tbl.match(/, (\w+)\)$/)[1]]),hint:'Which attribute is unique to each record?',steps:[['Answer',pk]]}
   :{q:'In <b>'+tbl+'</b>, which attribute is most likely a foreign key linking to another table?',a:mc(fks[0],[pk,tbl.match(/, (\w+)\)$/)[1]]),hint:'Which attribute is the primary key of a different entity?',steps:[['Answer',fks[0]+' (the primary key of another table)']]};
 }},
 defsType()
]});

/* ======================= 32. Big Data ======================= */
labChapter({id:'cs-bigdata',unit:'data',year:2,num:32,title:'Big Data',blurb:'Volume, velocity and variety, distributed processing, fact-based models and graph schemas',spec:'4.11',
defs:[['Big Data','Data that is too large, arrives too quickly or is too varied to be stored and processed with traditional databases on a single server.'],['Volume','Too much data to fit on a single server.'],['Velocity','Data arrives and must be processed very quickly, often in real time.'],['Variety','Data comes in many forms, structured and unstructured, such as text, images and video.'],['Fact-based model','A way of storing data as immutable, timestamped facts, each recording one piece of information.'],['Graph schema','A way of modelling data as nodes (entities), edges (relationships) and properties.']],
learn:[
 {t:'note',h:'The three Vs',b:'<p><b>Volume</b> (too big for one server), <b>velocity</b> (arriving very fast, e.g. sensor or social media streams), <b>variety</b> (unstructured data that does not fit neat tables). Relational databases struggle, so machine learning is often used to find patterns.</p>'},
 {t:'note',h:'Processing Big Data',b:'<p>The data is spread across many servers and processed in <b>parallel</b>. <b>Functional programming</b> suits this: functions have no side effects and data is immutable, so the same function can safely run on many machines at once, and higher-order functions such as map and reduce split work naturally.</p>'},
 {t:'note',h:'Modelling Big Data',b:'<p>A <b>fact-based model</b> stores each fact once with a timestamp; facts are never overwritten, so the history is kept and errors can be corrected by adding new facts. A <b>graph schema</b> uses nodes, edges and properties, for example people (nodes) who follow each other (edges).</p>'}
],
types:[
 bankType('bigdata'),
 mcType('vs','Volume, velocity or variety?',[
  ['A social network stores petabytes of posts, too much for any single server. Which V is this?','Volume',['Velocity','Variety','Veracity'],''],
  ['Sensors on a jet engine send thousands of readings per second that must be analysed immediately. Which V is this?','Velocity',['Volume','Variety','Value'],''],
  ['A company collects emails, photos, videos and voice recordings from customers. Which V is this?','Variety',['Volume','Velocity','Validity'],''],
  ['Why is unstructured data hard to store in a relational database?','It does not fit into rows and columns with fixed fields',['It is always encrypted','It is too small','It has no file format'],''],
  ['Why is machine learning often used with Big Data?','It can find patterns in data too large and varied for people to analyse',['It makes the data smaller','It stores data in tables','It is required by law'],'']
 ]),
 mcType('models','Processing and modelling',[
  ['Why is functional programming well suited to distributed processing?','Functions have no side effects and data is immutable, so code can run in parallel safely',['It uses global variables to share data','It needs only one processor','It is always faster on one machine'],''],
  ['In a fact-based model, what happens when a person changes address?','A new timestamped fact is added; the old fact is kept',['The old address is overwritten','The record is deleted','The table is re-normalised'],''],
  ['In a graph schema, what does an edge represent?','A relationship between two entities',['An entity','A property','A table'],''],
  ['In a graph schema, what does a node represent?','An entity, such as a person or a product',['A relationship','A timestamp','A query'],''],
  ['Why is Big Data spread across many servers?','No single server has enough storage or processing power',['To make it easier to normalise','So it can be printed','To avoid using a network'],'']
 ]),
 defsType()
]});

/* ======================= 33. Functional programming ======================= */
const listShow=a=>'['+a.join(', ')+']';
labChapter({id:'cs-functional',unit:'data',year:2,num:33,title:'Functional programming',blurb:'Functions as first-class objects, composition, partial application, map, filter, fold and list processing',spec:'4.12',
defs:[['Function','A rule that maps each value in its domain to a value in its codomain.'],['Domain','The set of values a function can take as input.'],['Codomain','The set from which a function’s outputs are chosen.'],['First-class object','An object that can be passed as an argument, returned from a function, and assigned to a variable.'],['Higher-order function','A function that takes a function as an argument, returns a function, or both.'],['Function composition','Combining two functions to make a new one: (g ∘ f)(x) = g(f(x)).'],['Partial function application','Fixing some of a function’s arguments to produce a new function that takes the rest.'],['Map','A higher-order function that applies a function to every element of a list, giving a new list.'],['Filter','A higher-order function that keeps only the elements of a list for which a condition is true.'],['Fold (reduce)','A higher-order function that combines the elements of a list into a single value using a function and a starting value.']],
learn:[
 {t:'note',h:'Functions',b:T`<p>A function $f: A \to B$ maps each element of its <b>domain</b> A to an element of its <b>codomain</b> B. Functions are <b>first-class objects</b>: they can be passed to and returned from other functions. Functional programs avoid changing state: no side effects, and values are immutable.</p>`},
 {t:'note',h:'Composition and partial application',b:T`<p>Composition: $(g \circ f)(x) = g(f(x))$, so apply $f$ <b>first</b>. A function of two arguments such as <code class="ic">add x y = x + y</code> has type $\text{integer} \to (\text{integer} \to \text{integer})$: applying it to one argument gives a new function. <code class="ic">add3 = add 3</code>, then <code class="ic">add3 4</code> = 7.</p>`},
 {t:'code',h:'Map, filter and fold',code:"double x = 2 * x\n\nmap double [1, 2, 3]       -- [2, 4, 6]\nfilter (> 2) [1, 5, 2, 8]  -- [5, 8]\nfoldl (+) 0 [1, 2, 3, 4]   -- 10\nfoldl (*) 1 [1, 2, 3, 4]   -- 24"},
 {t:'note',h:'Lists',b:'<p>A list is either empty or a <b>head</b> (the first element) followed by a <b>tail</b> (the list of the rest). <code class="ic">head [4, 7, 9]</code> = 4; <code class="ic">tail [4, 7, 9]</code> = [7, 9]; <code class="ic">null []</code> = True; <code class="ic">length [4, 7, 9]</code> = 3; <code class="ic">2 : [4, 7]</code> = [2, 4, 7] (prepend); <code class="ic">[4, 7] ++ [2]</code> = [4, 7, 2] (append).</p>'},
 {t:'worked',h:'Worked example: combining them',q:code('foldl (+) 0 (map double (filter even [3, 4, 7, 10]))'),steps:[['filter even','[4, 10]'],['map double','[8, 20]'],['foldl (+) 0','28']]}
],
types:[
 bankType('functional'),
 {id:'map',name:'Map',marks:1,quick:true,gen(r){
  const a=r.int(2,5),b=r.int(-3,6),xs=Array.from({length:r.int(3,5)},()=>r.int(-3,9)),ys=xs.map(x=>a*x+b);
  return {q:'Given <code class="ic">f x = '+a+' * x '+(b<0?'- '+(-b):'+ '+b)+'</code>, what is the result of the expression below? Type the list items in order.'+code('map f '+listShow(xs)),a:olist(ys),hint:'Apply f to every element, keeping the order.',steps:[['Apply f',xs.map((x,i)=>'f '+x+' = '+ys[i]).join(', ')],['Result',listShow(ys)]]};
 }},
 {id:'filter',name:'Filter',marks:1,quick:true,gen(r){
  let xs,p,ys;do{xs=Array.from({length:r.int(5,7)},()=>r.int(1,30));const t=r.int(5,20);p=r.pick([['(> '+t+')',x=>x>t],['even',x=>x%2===0],['odd',x=>x%2===1],['(< 12)',x=>x<12]]);ys=xs.filter(p[1]);}while(!ys.length||ys.length===xs.length);
  return {q:'What is the result of this expression? Type the list items in order.'+code('filter '+p[0]+' '+listShow(xs)),a:olist(ys),hint:'Keep only the elements for which the condition is True.',steps:[['Kept',ys.join(', ')],['Result',listShow(ys)]]};
 }},
 {id:'fold',name:'Fold (reduce)',marks:1,quick:true,gen(r){
  const mul=r.chance(.3),xs=Array.from({length:r.int(3,5)},()=>mul?r.int(1,5):r.int(1,20)),start=mul?1:r.pick([0,0,10]),v=xs.reduce((a,x)=>mul?a*x:a+x,start);
  return {q:'What is the result of this expression?'+code('foldl ('+(mul?'*':'+')+') '+start+' '+listShow(xs)),a:int(v),hint:'Start with '+start+' and combine it with each element from the left.',steps:[['Combine',(()=>{let acc=start,s=[];for(const x of xs){const n=mul?acc*x:acc+x;s.push(acc+(mul?' × ':' + ')+x+' = '+n);acc=n;}return s.join('<br>');})()],['Result',String(v)]]};
 }},
 {id:'compose',name:'Composition',marks:2,gen(r){
  const a=r.int(1,9),b=r.int(2,5),x=r.int(1,10),gf=r.chance(.5);
  const f=y=>y+a,g=y=>b*y,v=gf?g(f(x)):f(g(x));
  return {q:T`Given $f(x) = x + ${a}$ and $g(x) = ${b}x$, evaluate $(${gf?'g \circ f':'f \circ g'})(${x})$.`,a:int(v),hint:T`$(g \circ f)(x) = g(f(x))$: the function on the right is applied first.`,steps:gf?[['Apply f first',T`$f(${x}) = ${f(x)}$`],['Then g',T`$g(${f(x)}) = ${v}$`]]:[['Apply g first',T`$g(${x}) = ${g(x)}$`],['Then f',T`$f(${g(x)}) = ${v}$`]]};
 }},
 {id:'lists',name:'List operations',marks:1,quick:true,gen(r){
  const xs=Array.from({length:r.int(3,6)},()=>r.int(1,50)),k=r.int(0,4),y=r.int(1,9);
  const forms=[['head '+listShow(xs),int(xs[0]),'The head is the first element.'],['tail '+listShow(xs),olist(xs.slice(1)),'The tail is the list without its first element.'],['length '+listShow(xs),int(xs.length),'Count the elements.'],[y+' : '+listShow(xs),olist([y,...xs]),': adds an element to the front.'],['head (tail '+listShow(xs)+')',int(xs[1]),'The tail starts with the second element, so its head is that element.']];
  const [e,a,why]=forms[k];
  return {q:'What is the result of this expression?'+(a.type==='list'?' Type the list items in order.':'')+code(e),a,hint:why,steps:[['Why',why],['Result',a.type==='list'?listShow(a.values):String(a.value)]]};
 }},
 {id:'partial',name:'Partial application',marks:1,quick:true,gen(r){
  const a=r.int(2,9),b=r.int(2,9),mul=r.chance(.5);
  return {q:'What is the value of <code class="ic">h '+b+'</code>?'+code((mul?'mult x y = x * y':'add x y = x + y')+'\nh = '+(mul?'mult':'add')+' '+a),a:int(mul?a*b:a+b),hint:'h is '+(mul?'mult':'add')+' with its first argument fixed as '+a+'.',steps:[['Partial application','h y = '+(mul?a+' * y':a+' + y')],['Result',String(mul?a*b:a+b)]]};
 }},
 mcType('ideas','Functional ideas',[
  [T`What is the type of add x y = x + y, where x and y are integers?`,T`$\text{integer} \to (\text{integer} \to \text{integer})$`,[T`$(\text{integer}, \text{integer})$`,T`$\text{integer} \to \text{integer}$`,T`$\text{integer} \times \text{integer} \to \text{list}$`],'Applying it to one integer returns a function from integer to integer.'],
  ['What makes a function a higher-order function?','It takes a function as an argument or returns one',['It is very long','It is called many times','It uses recursion'],''],
  ['What does it mean that functions are first-class objects?','They can be passed as arguments, returned from functions and assigned to variables',['They run first','They cannot be changed','They are stored in classes'],''],
  ['Why does functional programming avoid side effects?','A function always gives the same output for the same input, making code easier to test and run in parallel',['It makes programs shorter','Side effects are illegal','It saves memory'],''],
  [T`In $(g \circ f)(x)$, which function is applied first?`,T`$f$`,[T`$g$`,'Both at the same time','It depends on x'],'']
 ]),
 defsType()
]});
})();
