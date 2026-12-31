/*
 * SQL Lab — lessons, challenges and a playground for AQA A-level SQL.
 * Same layout as the other programming labs (it shares /csharplab/csharplab.css).
 * engine.js runs and marks the SQL, databases.js has the practice data, and the content is in lessons.js and challenges.js.
 */
(function(){
'use strict';

const Engine=window.SqlEngine;
const DATABASES=window.SQL_DATABASES;
const {UNITS,LESSONS,REFERENCE,TYPES}=window.SQL_COURSE;
const CHALLENGES=window.SQL_CHALLENGES;
const STORAGE_KEY='sql-lab-v1';
const LEVELS=['Beginner','Intermediate'];
const MAX_DIFFICULTY=6;

const $=selector=>document.querySelector(selector);
const escapeHTML=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* =========================================================================
 * Progress (saved to the learner's account by auth.js)
 * ========================================================================= */
const freshProgress=()=>({lessons:{},challenges:{},code:{},failedSubmits:{},playground:null,playgroundDatabase:null,lastLesson:null});
let progress=freshProgress(),storageOK=true;
function persist(){Account.save(progress);}
function mergeProgress(cloud,local){
 const a={...freshProgress(),...cloud},b={...freshProgress(),...local};
 return {...b,...a,lessons:{...b.lessons,...a.lessons},challenges:{...b.challenges,...a.challenges},code:{...b.code,...a.code},...LabXP.merge(a,b)};
}
const lessonDone=id=>!!progress.lessons[id]?.done;
const challengeSolved=id=>!!progress.challenges[id]?.solved;
const pointsEarned=()=>CHALLENGES.filter(c=>challengeSolved(c.id)).reduce((sum,c)=>sum+c.difficulty,0);
/* XP, levels and mastery: shared with the other programming labs (/labxp.js). */
const XP=LabXP.create({lessons:LESSONS,challenges:CHALLENGES,getProgress:()=>progress,save:()=>persist(),isDone:(kind,id)=>kind==='lesson'?lessonDone(id):challengeSolved(id)});

/* =========================================================================
 * The database engine (SQLite). About 330 KB, loaded once per visit.
 * ========================================================================= */
const Loader={
 state:'loading',promise:null,
 start(){
  if(this.promise)return this.promise;
  this.state='loading';this.show();
  this.promise=(async()=>{
   const response=await fetch('/sqllab/runtime/sql-wasm.wasm.gz');
   if(!response.ok)throw new Error('HTTP '+response.status);
   const bytes=new Uint8Array(await response.arrayBuffer());
   // Some servers unzip .gz files on the way, so check for the gzip signature first.
   const wasmBinary=bytes[0]===0x1f&&bytes[1]===0x8b?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes.buffer;
   Engine.start(await window.initSqlJs({wasmBinary}));
   this.state='ready';this.show();fillExamples();
  })().catch(error=>{console.error(error);this.state='error';this.promise=null;this.show();});
  return this.promise;
 },
 show(){
  const el=$('#engine-status');if(!el)return;
  el.className='compiler-status '+this.state;
  el.innerHTML='<i></i><span>'+{loading:'Loading database…',ready:'Database ready',error:'Database didn’t load'}[this.state]+'</span>';
 }
};

/* =========================================================================
 * Syntax highlighting
 * ========================================================================= */
const KEYWORDS=new Set('SELECT FROM WHERE AND OR NOT ORDER BY ASC DESC INNER JOIN ON INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY FOREIGN KEY REFERENCES BETWEEN IN IS NULL AS DISTINCT LIKE'.split(' '));
const TYPE_WORDS=new Set('INT INTEGER REAL FLOAT DECIMAL VARCHAR CHAR TEXT DATE TIME DATETIME BOOLEAN TRUE FALSE'.split(' '));
const TOKENS=/(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\n]|'')*'?|"[^"\n]*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
function highlight(source){
 let html='',last=0;
 for(const match of source.matchAll(TOKENS)){
  html+=escapeHTML(source.slice(last,match.index));last=match.index+match[0].length;
  const upper=match[0].toUpperCase();
  const kind=match[1]?'comment':match[2]?'string':match[3]?'number':KEYWORDS.has(upper)?'keyword':TYPE_WORDS.has(upper)?'type':'';
  // Close and reopen the span at each line break, because every line is wrapped separately.
  html+=kind?match[0].split('\n').map(part=>'<span class="tk-'+kind+'">'+escapeHTML(part)+'</span>').join('\n'):escapeHTML(match[0]);
 }
 return html+escapeHTML(source.slice(last));
}
const highlightLines=(source,errorLines=new Set())=>highlight(source).split('\n').map((line,i)=>'<span class="code-line'+(errorLines.has(i+1)?' error':'')+'">'+(line||' ')+'</span>').join('');
function staticCode(source){return '<pre class="code-block sql-static"><code>'+highlightLines(source)+'</code></pre>';}

/* =========================================================================
 * Tables: relation notation, records and results
 * ========================================================================= */
const BOOLEAN_FIELDS=new Set(Object.values(DATABASES).flatMap(db=>db.tables.flatMap(t=>t.fields.filter(([,type])=>type==='BOOLEAN').map(([name])=>name.toLowerCase()))));
const DEFINITIONS=Object.fromEntries(Object.values(DATABASES).flatMap(db=>db.tables.map(t=>[t.name,t])));
/* Student(StudentID, Name): the way AQA writes a table, with the primary key underlined. */
function relation(table){
 return '<code class="relation">'+escapeHTML(table.name)+'('+table.fields.map(([name])=>table.key.includes(name)?'<u>'+escapeHTML(name)+'</u>':escapeHTML(name)).join(', ')+')</code>';
}
function showValue(value,column,type){
 if(value===null||value===undefined)return '<i class="null">NULL</i>';
 if(typeof value==='boolean')return value?'TRUE':'FALSE';
 if((/^BOOL/i.test(type||'')||BOOLEAN_FIELDS.has(column.toLowerCase()))&&(value===0||value===1))return value?'TRUE':'FALSE';
 return escapeHTML(typeof value==='number'?Math.round(value*1e6)/1e6:value);
}
/* columns: [{name, type, key, foreign}], changed: a function saying whether a row is new or altered. */
function dataTable(columns,rows,{changed,limit=200}={}){
 const isNumber=columns.map((c,i)=>rows.length>0&&rows.every(row=>typeof row[i]==='number'||row[i]===null)&&!BOOLEAN_FIELDS.has(c.name.toLowerCase()));
 return '<div class="data-scroll" tabindex="0" role="region" aria-label="Table"><table class="data-table"><thead><tr>'+columns.map((c,i)=>'<th'+(isNumber[i]?' class="num"':'')+'>'+(c.key?'<u title="Primary key">'+escapeHTML(c.name)+'</u>':escapeHTML(c.name))+(c.foreign?'<small title="Foreign key to '+escapeHTML(c.foreign)+'">→ '+escapeHTML(c.foreign)+'</small>':'')+'</th>').join('')+'</tr></thead><tbody>'+
  (rows.length?rows.slice(0,limit).map(row=>'<tr'+(changed?.(row)?' class="changed"':'')+'>'+row.map((value,i)=>'<td'+(isNumber[i]?' class="num"':'')+'>'+showValue(value,columns[i].name,columns[i].type)+'</td>').join('')+'</tr>').join(''):'<tr><td class="no-rows" colspan="'+columns.length+'">No records</td></tr>')+
  '</tbody></table></div>'+(rows.length>limit?'<p class="small">Showing the first '+limit+' of '+rows.length+' records.</p>':'');
}
const countRecords=n=>n+' record'+(n===1?'':'s');
const columnsOf=table=>table.columns.map(c=>({name:c.name,type:c.type,key:c.key,foreign:table.links[c.name.toLowerCase()]?.[0]}));

/* What a run did, as HTML: the result of each query, then any table that was changed. */
function outcomeHTML(outcome){
 let html=outcome.results.map((result,i)=>'<div class="result-head"><b>'+(outcome.results.length>1?'Result '+(i+1):'Result')+'</b><span>'+countRecords(result.rows.length)+'</span></div>'+dataTable(result.columns.map(name=>({name})),result.rows)).join('');
 for(const table of outcome.after){
  const old=outcome.before.find(t=>t.name===table.name),oldRows=new Set((old?.rows||[]).map(row=>JSON.stringify(row)));
  const isChanged=row=>!oldRows.has(JSON.stringify(row)),changed=table.rows.filter(isChanged).length;
  if(old&&!changed&&old.rows.length===table.rows.length)continue;
  const removed=(old?.rows.length||0)-table.rows.length;
  const note=!old?'new table':[changed?changed+(removed<0?' added':' changed'):'',removed>0?removed+' deleted':''].filter(Boolean).join(', ');
  html+='<div class="result-head"><b>'+escapeHTML(table.name)+'</b><span>'+note+' · now '+countRecords(table.rows.length)+'</span></div>'+dataTable(columnsOf(table),table.rows,{changed:old?isChanged:null});
 }
 return html;
}
/* The tables a task uses. */
function databaseCard(definition){
 const open=window.innerWidth>760; // closed on phones, so the editor isn't pushed far down the page
 if(!definition.tables.length)return '<section class="database-card"><header><h3>'+escapeHTML(definition.title)+'</h3><p>'+escapeHTML(definition.about)+'</p></header></section>';
 return '<section class="database-card"><header><h3>Database: '+escapeHTML(definition.title)+'</h3><p>'+escapeHTML(definition.about)+' Primary keys are <u>underlined</u>, and → marks a foreign key.</p></header>'+
  definition.tables.map(table=>'<details'+(open?' open':'')+'><summary>'+relation(table)+'<span>'+countRecords(table.rows.length)+'</span></summary>'+
   dataTable(table.fields.map(([name,type])=>({name,type,key:table.key.includes(name),foreign:table.links?.[name]?.[0]})),table.rows)+'</details>').join('')+'</section>';
}

/* Worked examples run on the real database, so their results are filled in once it has loaded. */
function fillExamples(){
 if(!Engine.isReady())return;
 document.querySelectorAll('[data-example]').forEach(slot=>{
  const lesson=LESSONS.find(l=>l.id===slot.dataset.example),example=lesson.learn.filter(b=>b.example)[Number(slot.dataset.index)].example;
  slot.innerHTML=outcomeHTML(Engine.run(DATABASES[lesson.db],example.code));
 });
}

/* =========================================================================
 * Code editor: a textarea over a highlighted copy of its text
 * ========================================================================= */
const Editor=(()=>{
 let errorLines=new Set(),escapePressed=false;
 const input=()=>$('#code-input');
 function markup(code,fileName){
  return '<div class="editor"><pre class="editor-gutter" id="editor-gutter" aria-hidden="true"></pre><div class="editor-code"><pre class="editor-highlight" id="editor-highlight" aria-hidden="true"></pre><textarea id="code-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="'+escapeHTML(fileName)+' SQL editor. Tab indents; press Escape then Tab to leave the editor.">'+escapeHTML(code)+'</textarea></div></div>';
 }
 function refresh(){
  const area=input();if(!area)return;
  const lines=area.value.split('\n');
  $('#editor-highlight').innerHTML=highlightLines(area.value,errorLines);
  $('#editor-gutter').innerHTML=lines.map((_,i)=>'<span class="'+(errorLines.has(i+1)?'error':'')+'">'+(i+1)+'</span>').join('');
  syncScroll();
 }
 function syncScroll(){
  const area=input();if(!area)return;
  const highlight=$('#editor-highlight'),gutter=$('#editor-gutter');
  highlight.scrollTop=area.scrollTop;highlight.scrollLeft=area.scrollLeft;gutter.scrollTop=area.scrollTop;
 }
 function insert(text){
  const area=input();area.focus();
  if(!document.execCommand?.('insertText',false,text)){area.setRangeText(text,area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'));}
 }
 function transformLines(area,transform){
  const value=area.value,start=value.lastIndexOf('\n',area.selectionStart-1)+1;
  let end=value.indexOf('\n',Math.max(area.selectionStart,area.selectionEnd-(area.selectionEnd>area.selectionStart&&value[area.selectionEnd-1]==='\n'?1:0)));
  if(end<0)end=value.length;
  const changed=transform(value.slice(start,end).split('\n')).join('\n');
  area.setSelectionRange(start,end);insert(changed);area.setSelectionRange(start,start+changed.length);
 }
 function onKeyDown(event){
  const area=event.target;
  if(event.key==='Escape'){escapePressed=true;return;}
  const wasEscape=escapePressed;escapePressed=false;
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();Workspace.action(event.shiftKey?'submit':'run');return;}
  if((event.ctrlKey||event.metaKey)&&event.key==='/'){
   event.preventDefault();
   transformLines(area,lines=>{const all=lines.filter(l=>l.trim()).every(l=>/^\s*--/.test(l));return lines.map(l=>!l.trim()?l:all?l.replace(/^(\s*)-- ?/,'$1'):l.replace(/^(\s*)/,'$1-- '));});
   return;
  }
  if(event.key==='Tab'&&!wasEscape){
   event.preventDefault();
   const multiLine=area.value.slice(area.selectionStart,area.selectionEnd).includes('\n');
   if(event.shiftKey)transformLines(area,lines=>lines.map(l=>l.replace(/^ {1,2}/,'')));
   else if(multiLine)transformLines(area,lines=>lines.map(l=>'  '+l));
   else insert('  ');
   return;
  }
  if(event.key==='Enter'&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
   // Keep the indentation, and add some after an opening bracket.
   const value=area.value,position=area.selectionStart,before=value.slice(value.lastIndexOf('\n',position-1)+1,position);
   event.preventDefault();
   insert('\n'+/^\s*/.exec(before)[0]+(/\(\s*$/.test(before)?'  ':''));
  }
 }
 function mount(onChange){
  errorLines=new Set();
  const area=input();if(!area)return;
  refresh();
  area.addEventListener('scroll',syncScroll);
  area.addEventListener('keydown',onKeyDown);
  area.addEventListener('input',()=>{errorLines=new Set();refresh();onChange?.(area.value);});
 }
 return {markup,mount,refresh,
  get value(){return input()?.value??'';},
  set value(text){const area=input();if(area){area.value=text;refresh();}},
  setErrors(lines){errorLines=new Set(lines);refresh();}};
})();

/* =========================================================================
 * Messages and results
 * ========================================================================= */
const Output={
 lines:[],
 clear(){this.lines=[];this.render();},
 add(text,kind=''){this.lines.push({text:String(text),kind});this.render();},
 render(){
  const el=$('#output');if(!el)return;
  el.innerHTML=this.lines.length?this.lines.map(l=>'<div class="'+l.kind+'">'+escapeHTML(l.text)+'</div>').join(''):'<div class="dim">'+(Workspace.kind==='playground'?'Run your SQL to see what it does.':'Run shows what your SQL does. Submit checks it, on these tables and on hidden ones with different data.')+' Every run starts with a fresh copy of the database.</div>';
  el.scrollTop=el.scrollHeight;
 }
};
const Results={
 show(outcome){
  const el=$('#results');if(!el)return;
  const html=outcome&&!outcome.error?outcomeHTML(outcome):'';
  el.innerHTML=html||'<p class="results-empty">'+(outcome?.error?'No results. Fix the error above first.':outcome?'Your SQL ran, but no records were returned or changed.':'Your results will appear here.')+'</p>';
 }
};

/* =========================================================================
 * Workspace (editor + toolbar + output + results) for lessons, challenges and the playground
 * ========================================================================= */
const PLAYGROUND_STARTER="-- Try anything here. End each statement with a semicolon.\n\nSELECT Forename, Surname, ClubName\nFROM Student, Membership, Club\nWHERE Student.StudentID = Membership.StudentID\n  AND Membership.ClubID = Club.ClubID\nORDER BY Surname;\n";
const playgroundDatabase=()=>DATABASES[progress.playgroundDatabase]||DATABASES.school;

const Workspace=(()=>{
 let task=null,kind=null;
 const codeKey=()=>kind==='playground'?'playground':kind+':'+task.id;
 const savedCode=()=>kind==='playground'?(progress.playground??PLAYGROUND_STARTER):(progress.code[codeKey()]??task.starter??'');
 const database=()=>kind==='playground'?playgroundDatabase():DATABASES[task.db];
 function markup(forTask,forKind,fileName){
  task=forTask;kind=forKind;
  return '<section class="workspace" aria-label="SQL editor and results"><div class="terminal"><div class="terminal-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="file-name">'+escapeHTML(fileName)+'</span><span class="compiler-status" id="engine-status" role="status"></span></div>'+
   Editor.markup(savedCode(),fileName)+
   '<div class="toolbar"><button type="button" class="tool-run" data-action="run" title="Run your SQL (Ctrl+Enter)">▶ Run</button>'+(kind==='playground'?'':'<button type="button" class="tool-submit" data-action="submit" title="Check your answer (Ctrl+Shift+Enter)">✓ Submit</button>')+'<span class="toolbar-gap"></span><button type="button" class="tool-quiet" data-action="reset">Reset code</button></div>'+
   '<div class="output" id="output" role="log" aria-live="polite" aria-label="Messages"></div></div><div class="results" id="results"></div></section>';
 }
 function mount(){
  Editor.mount(code=>{
   if(kind==='playground')progress.playground=code;else progress.code[codeKey()]=code;
   persist();
  });
  Output.clear();Results.show(null);Loader.show();Loader.start();fillExamples();
 }
 function reportRun(outcome){
  if(outcome.error){Output.add('✘ Line '+outcome.line+': '+outcome.error,'err');Editor.setErrors([outcome.line]);return;}
  for(const warning of outcome.warnings)Output.add('⚠ Line '+warning.line+': '+warning.message,'warn');
 }
 async function action(name){
  if(!task&&kind!=='playground')return;
  if(name==='reset'){
   if(!confirm('Replace your code with the starting code? Your current code will be lost.'))return;
   if(kind==='playground')progress.playground=null;else delete progress.code[codeKey()];
   persist();Editor.setErrors([]);Editor.value=savedCode();Output.clear();Results.show(null);return;
  }
  const taskBefore=task,kindBefore=kind;
  if(!Engine.isReady()){
   Output.clear();Output.add('Loading the database…','dim');
   await Loader.start();
   if(task!==taskBefore||kind!==kindBefore)return; // moved to another page while it loaded
   if(!Engine.isReady()){Output.clear();Output.add('✘ The database didn’t load. Check your connection, then try again.','err');return;}
  }
  const source=Editor.value;
  Editor.setErrors([]);Output.clear();
  if(name==='run'){
   const outcome=Engine.run(database(),source);
   reportRun(outcome);Results.show(outcome);
   if(!outcome.error){
    const parts=[];
    if(outcome.results.length)parts.push(countRecords(outcome.results[outcome.results.length-1].rows.length)+' returned');
    if(outcome.changes)parts.push(countRecords(outcome.changes)+' added, changed or deleted');
    Output.add('Ran without errors'+(parts.length?': '+parts.join(', '):'')+'.'+(kind==='playground'?'':' Press Submit to check it.'),'ok');
   }
   return;
  }
  if(name==='submit'&&kind!=='playground'){
   const outcome=Engine.check(database(),task,source);
   reportRun({...outcome.shown,error:outcome.error,line:outcome.line});Results.show(outcome.shown);
   for(const test of outcome.tests){
    Output.add((test.problem?'✘ ':'✔ ')+test.name,test.problem?'err':'ok');
    if(test.problem)Output.add('   '+test.problem,'detail');
   }
   for(const rule of outcome.rules)Output.add('✘ '+rule,'err');
   if(outcome.passed)Pages.completed(kind,task);
   else{
    if(outcome.tests.length>1&&!outcome.tests[0].problem&&outcome.tests[1].problem)Output.add('Your answer only works by luck on the data you can see. Check your conditions against the question.','warn');
    progress.failedSubmits[codeKey()]=(progress.failedSubmits[codeKey()]||0)+1;persist();Pages.refreshHelp();
   }
  }
 }
 return {markup,mount,action:TaskColumn.follow(action),get task(){return task;},get kind(){return kind;}};
})();

/* =========================================================================
 * Pages
 * ========================================================================= */
const ICONS={
 book:'<path d="M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v15h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3zM12 6v15"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 play:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
 chart:'<path d="M4 4v16h17M8 15v-4M13 15V7M18 15v-6"/>',
 database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[name]+'</svg>';
const NAV=[['lessons','book','Lessons','Lessons'],['challenges','target','Challenges','Challenges'],['playground','play','Playground','Playground'],['progress','chart','Progress','Progress']];

function currentRoute(){const [page,id]=location.hash.replace(/^#\/?/,'').split('/');return {page:page||'lessons',id:id?decodeURIComponent(id):null};}
function navigate(path){if(location.hash==='#/'+path)render();else location.hash='#/'+path;}
// Slide direction follows the lab's order: pages further along slide in from the right (motion.js).
function routeRank(){const {page,id}=currentRoute();const list=page==='lesson'?LESSONS:page==='challenge'?CHALLENGES:null;return ['lessons','lesson','challenges','challenge','playground','progress'].indexOf(page)*10000+(list?1+list.findIndex(item=>item.id===id):0);}
const swapView=(element,update,options)=>window.Motion?window.Motion.swap(element,update,options):update();

function shell(content,activePage){
 if(!$('.shell')){
  $('#app').innerHTML='<div class="shell"><header class="topbar"><a class="brand" href="/" aria-label="All labs"><span class="brand-icon">'+icon('database')+'</span><span>SQL Lab</span></a><div class="top-right" id="top-right"></div></header><aside class="sidebar"><nav class="nav" aria-label="Main navigation">'+NAV.map(([id,ic,label,short])=>'<a href="#/'+id+'" data-nav="'+id+'">'+icon(ic)+'<span class="nav-long">'+label+'</span><span class="nav-short" aria-hidden="true">'+short+'</span></a>').join('')+'</nav>'+XP.cardSlot+'</aside><main class="main"><div class="content" id="content"></div></main></div>';
 }
 $('#top-right').innerHTML=XP.pillSlot+Account.markup()+'<a class="small-link" href="https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517/specification" target="_blank" rel="noopener">AQA specification ↗</a>';
 XP.renderCard();
 document.querySelectorAll('.nav [data-nav]').forEach(a=>{const on=a.dataset.nav===activePage;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const contentArea=$('#content');
 swapView(contentArea,()=>{contentArea.innerHTML=content+'<footer class="footer">Covers the SQL in AQA A-level Computer Science (section 4.10.4). Queries run on SQLite in your browser.'+(!storageOK?' · Your latest progress couldn’t be saved. It will try again as you keep going.':'')+'</footer>';},{key:routeRank()+'|'+(lessonChoice?lessonChoice.id+':'+lessonChoice.mode:''),rank:routeRank()});
}

let lessonQuery='',lessonLevel='All';
let challengeFilters={difficulties:new Set(),tag:'all',status:'all',query:'',sort:'difficulty'};
let helpState={key:null,hints:0,solution:false};
let lessonChoice=null; // {id,mode:'view'|'redo'} - how a completed lesson was opened this visit


const Pages={
 lessons(){
  document.title='Lessons · SQL Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length;
  const resume=LESSONS.find(l=>l.id===progress.lastLesson)||LESSONS.find(l=>!lessonDone(l.id))||LESSONS[0];
  shell('<div class="page-intro"><div class="eyebrow">SQL LAB · LESSONS</div><h1>Learn SQL by writing it.</h1><p>Everything AQA asks for at A-level, and nothing it doesn’t. Each lesson has one idea, a worked example and a task to write yourself on a real database. New to SQL? Go in order.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+done+' / '+LESSONS.length+'</b><span>lessons complete</span>'+progressBar(done,LESSONS.length)+'</div><a class="btn" href="#/lesson/'+resume.id+'">'+(done?'Continue: ':'Start: ')+escapeHTML(resume.title)+' →</a></div>'+
   XP.explainer()+'<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="Search lessons, eg WHERE, foreign key" value="'+escapeHTML(lessonQuery)+'" aria-label="Search lessons"></label><div class="chips" role="group" aria-label="Level">'+['All',...LEVELS].map(level=>'<button type="button" class="chip'+(lessonLevel===level?' on':'')+'" data-lesson-level="'+level+'" aria-pressed="'+(lessonLevel===level)+'">'+level+'</button>').join('')+'</div></div>'+
   '<div id="lesson-catalogue">'+lessonCatalogue()+'</div>'+scopeCard()+referenceCard(false),'lessons');
 },
 lesson(id){
  const lesson=LESSONS.find(l=>l.id===id);if(!lesson){navigate('lessons');return;}
  progress.lastLesson=id;persist();
  document.title=lesson.title+' · SQL Lab';
  if(lessonDone(id)&&lessonChoice?.id!==id){lessonChooser(lesson);return;}
  const index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit),previous=LESSONS[index-1],next=LESSONS[index+1],done=lessonDone(id)&&lessonChoice?.mode!=='redo';
  shell('<div class="task-page"><div class="crumbs"><a href="#/lessons">← All lessons</a><span>Unit '+unit.id+' · '+escapeHTML(unit.title)+' · '+unit.level+'</span></div><div class="title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escapeHTML(lesson.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('lesson',lesson)+'</div>'+'</div>'+
   '<div class="task-layout lesson-layout"><div class="brief">'+TaskColumn.jumpButton+'<details class="learn"'+(done?'':' open')+'><summary><span class="label">The idea</span></summary><div class="learn-body">'+learnBlocks(lesson)+'</div></details>'+
   databaseCard(DATABASES[lesson.db])+referenceCard(false)+
   '<div class="pager">'+(previous?'<a class="btn light" href="#/lesson/'+previous.id+'">← '+escapeHTML(previous.title)+'</a>':'<span></span>')+(next?'<a class="btn light" href="#/lesson/'+next.id+'">'+escapeHTML(next.title)+' →</a>':'')+'</div></div><div class="task-side">'+
   '<article class="task-card'+(done?' solved':'')+'" id="task-card"><div class="label">Your task</div><div class="task-text">'+lesson.task+'</div>'+'<div id="success-slot">'+(done?successBanner('lesson',lesson,true):'')+'</div><div id="help-slot">'+helpBlock('lesson',lesson)+'</div></article>'+
   Workspace.markup(lesson,'lesson','lesson-'+String(index+1).padStart(2,'0')+'.sql')+'</div></div></div>','lessons');
  Workspace.mount();
 },
 challenges(){
  document.title='Challenges · SQL Lab';
  const solved=CHALLENGES.filter(c=>challengeSolved(c.id)).length,maxPoints=CHALLENGES.reduce((s,c)=>s+c.difficulty,0);
  const tags=[...new Set(CHALLENGES.flatMap(c=>c.tags))].sort();
  shell('<div class="page-intro"><div class="eyebrow">SQL LAB · CHALLENGES</div><h1>'+CHALLENGES.length+' challenges. Pick any.</h1><p>Each one is rated from 1 (warm-up) to '+MAX_DIFFICULTY+' (as hard as an exam question gets), and only uses what the lessons teach. They cover every kind of SQL statement AQA asks for. Solving one earns '+LabXP.CHALLENGE_XP_PER_DIFFICULTY+' XP per difficulty point, and solving it again on a later day earns half that as mastery XP.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+pointsEarned()+' / '+maxPoints+'</b><span>points · '+solved+' of '+CHALLENGES.length+' solved</span>'+progressBar(solved,CHALLENGES.length)+'</div><button type="button" class="btn" data-random-challenge>Surprise me →</button></div>'+
   '<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="challenge-search" type="search" placeholder="Search challenges" value="'+escapeHTML(challengeFilters.query)+'" aria-label="Search challenges"></label>'+
   '<select id="challenge-tag" aria-label="Topic"><option value="all">All topics</option>'+tags.map(t=>'<option value="'+t+'"'+(challengeFilters.tag===t?' selected':'')+'>'+escapeHTML(t)+'</option>').join('')+'</select>'+
   '<select id="challenge-status" aria-label="Status">'+[['all','Solved and unsolved'],['unsolved','Unsolved only'],['solved','Solved only']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.status===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
   '<select id="challenge-sort" aria-label="Sort">'+[['difficulty','Easiest first'],['hardest','Hardest first'],['title','A to Z']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.sort===v?' selected':'')+'>'+l+'</option>').join('')+'</select></div>'+
   '<div class="difficulty-filter" role="group" aria-label="Difficulty"><span>Difficulty</span>'+Array.from({length:MAX_DIFFICULTY},(_,i)=>i+1).map(d=>'<button type="button" class="difficulty-chip d'+d+(challengeFilters.difficulties.has(d)?' on':'')+'" data-difficulty="'+d+'" aria-pressed="'+challengeFilters.difficulties.has(d)+'">'+d+'</button>').join('')+(challengeFilters.difficulties.size?'<button type="button" class="chip" data-difficulty="clear">Clear</button>':'')+'</div>'+
   '<div id="challenge-grid" class="challenge-grid">'+challengeCards()+'</div>','challenges');
 },
 challenge(id){
  const challenge=CHALLENGES.find(c=>c.id===id);if(!challenge){navigate('challenges');return;}
  document.title=challenge.title+' · SQL Lab';
  const solved=challengeSolved(id);
  shell('<div class="task-page"><div class="crumbs"><a href="#/challenges">← All challenges</a></div><div class="title-row"><div><div class="eyebrow">CHALLENGE · '+challenge.tags.map(escapeHTML).join(' · ').toUpperCase()+'</div><h1>'+escapeHTML(challenge.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('challenge',challenge)+difficultyMeter(challenge.difficulty)+'</div></div>'+
   '<div class="task-layout"><div class="brief"><article class="task-card'+(solved?' solved':'')+'" id="task-card"><div class="label">The challenge</div><div class="task-text">'+challenge.task+'</div>'+'<div id="success-slot">'+(solved?successBanner('challenge',challenge,true):'')+'</div><div id="help-slot">'+helpBlock('challenge',challenge)+'</div></article>'+databaseCard(DATABASES[challenge.db])+referenceCard(false)+
   '<div class="pager">'+neighbourChallenges(challenge)+'</div></div>'+
   Workspace.markup(challenge,'challenge',challenge.id+'.sql')+'</div></div>','challenges');
  Workspace.mount();
 },
 playground(){
  document.title='Playground · SQL Lab';
  shell('<div class="task-page"><div class="page-intro"><div class="eyebrow">SQL LAB · PLAYGROUND</div><h1>Playground</h1><p>Pick a database and write any SQL you like. Your code is saved automatically, and every run starts with a fresh copy of the data.</p></div><div class="database-picker"><label for="playground-database">Database</label><select id="playground-database">'+Object.values(DATABASES).map(db=>'<option value="'+db.id+'"'+(db===playgroundDatabase()?' selected':'')+'>'+escapeHTML(db.title)+'</option>').join('')+'</select></div><div class="playground-layout">'+Workspace.markup(null,'playground','playground.sql')+'<aside class="playground-side"><div id="playground-tables">'+databaseCard(playgroundDatabase())+'</div>'+referenceCard(false)+'</aside></div></div>','playground');
  Workspace.mount();
 },
 progress(){
  document.title='Progress · SQL Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length,solved=CHALLENGES.filter(c=>challengeSolved(c.id));
  const hardest=solved.reduce((m,c)=>Math.max(m,c.difficulty),0);
  const units=UNITS.map(u=>{const ls=LESSONS.filter(l=>l.unit===u.id),d=ls.filter(l=>lessonDone(l.id)).length;return '<div class="progress-row"><span><b>Unit '+u.id+': '+escapeHTML(u.title)+'</b><small>'+u.level+'</small></span>'+progressBar(d,ls.length)+'<span class="progress-count">'+d+' / '+ls.length+'</span></div>';}).join('');
  const bars=Array.from({length:MAX_DIFFICULTY},(_,i)=>{const d=i+1,all=CHALLENGES.filter(c=>c.difficulty===d).length,s=solved.filter(c=>c.difficulty===d).length;return '<div class="difficulty-bar"><div class="difficulty-bar-track"><i class="d'+d+'" style="height:'+(all?100*s/all:0)+'%"></i></div><b>'+d+'</b><small>'+s+'/'+all+'</small></div>';}).join('');
  shell('<div class="page-intro"><div class="eyebrow">SQL LAB · PROGRESS</div><h1>See how far you’ve come.</h1><p>Saved to your account, on every device.</p></div>'+
   XP.progressPanel((kind,task)=>'#/'+kind+'/'+task.id)+'<div class="stat-grid"><div class="stat"><b>'+done+' / '+LESSONS.length+'</b><span>Lessons complete</span></div><div class="stat"><b>'+solved.length+' / '+CHALLENGES.length+'</b><span>Challenges solved</span></div><div class="stat"><b>'+pointsEarned()+'</b><span>Challenge points</span></div><div class="stat"><b>'+(hardest||'–')+'</b><span>Hardest difficulty solved</span></div></div>'+
   '<section class="panel"><h2>Lessons by unit</h2>'+units+'</section><section class="panel"><h2>Challenges solved by difficulty</h2><div class="difficulty-bars">'+bars+'</div></section>'+
   '<section class="panel subtle"><p>Reset clears lesson completion, solved challenges, XP, mastery and all saved code in SQL Lab.</p><button type="button" class="btn light" data-reset-progress>Reset SQL Lab progress</button></section>','progress');
 },
 completed(kind,task){
  if(kind==='lesson'){
   const first=!lessonDone(task.id);progress.lessons[task.id]={done:true};persist();
   Output.add(first?'🎉 Correct. Lesson complete!':'Correct.','ok');
  }else{
   const first=!challengeSolved(task.id);progress.challenges[task.id]={solved:true};persist();
   Output.add(first?'🎉 Challenge solved! +'+task.difficulty+' point'+(task.difficulty===1?'':'s')+'.':'Solved again.','ok');
  }
  const reward=XP.complete(kind,task,document.querySelector('[data-action="submit"]'));
  Output.add(reward.message,reward.type==='rested'?'dim':'ok');
  const slot=$('#success-slot');if(slot)slot.innerHTML=successBanner(kind,task,false);
  window.Confetti?.burst();
  $('#task-card')?.classList.add('solved');
  Pages.refreshHelp();
 },
 refreshHelp(){const slot=$('#help-slot');if(slot&&Workspace.task)slot.innerHTML=helpBlock(Workspace.kind,Workspace.task);}
};

function progressBar(done,total){return '<div class="track"><i style="width:'+(total?100*done/total:0)+'%"></i></div>';}
function difficultyMeter(difficulty){return '<div class="difficulty-meter" aria-label="Difficulty '+difficulty+' out of '+MAX_DIFFICULTY+'"><span>Difficulty</span><b class="d'+difficulty+'">'+difficulty+'</b><span class="pips">'+Array.from({length:MAX_DIFFICULTY},(_,i)=>'<i class="'+(i<difficulty?'on d'+difficulty:'')+'"></i>').join('')+'</span></div>';}

function lessonCatalogue(){
 const query=lessonQuery.trim().toLowerCase();
 const html=UNITS.filter(u=>lessonLevel==='All'||u.level===lessonLevel).map(unit=>{
  const all=LESSONS.filter(l=>l.unit===unit.id);
  const lessons=all.filter(l=>!query||(l.title+' '+l.introduces.join(' ')+' '+unit.title).toLowerCase().includes(query));
  if(!lessons.length)return '';
  const unitDone=all.filter(l=>lessonDone(l.id)).length;
  return '<section class="unit"><header><span class="level level-'+unit.level.toLowerCase()+'">'+unit.level+'</span><h2>Unit '+unit.id+': '+escapeHTML(unit.title)+'</h2><small>'+unitDone+' / '+all.length+' done</small><p>'+escapeHTML(unit.summary)+'</p></header><div class="lesson-list">'+lessons.map(lesson=>{
   const number=LESSONS.indexOf(lesson)+1,done=lessonDone(lesson.id);
   return '<a class="lesson-row'+(done?' done':'')+'" href="#/lesson/'+lesson.id+'"><span class="lesson-number">'+(done?'✓':number)+'</span><span class="lesson-copy"><strong>'+escapeHTML(lesson.title)+'</strong><span>'+lesson.introduces.map(t=>'<code>'+escapeHTML(t)+'</code>').join(' ')+'</span></span>'+XP.dots('lesson',lesson.id)+'<span class="go">›</span></a>';
  }).join('')+'</div></section>';
 }).join('');
 return html||'<p class="empty">No lessons match your search.</p>';
}

function filteredChallenges(){
 const f=challengeFilters,query=f.query.trim().toLowerCase();
 const list=CHALLENGES.filter(c=>(!f.difficulties.size||f.difficulties.has(c.difficulty))&&(f.tag==='all'||c.tags.includes(f.tag))&&(f.status==='all'||(f.status==='solved')===challengeSolved(c.id))&&(!query||(c.title+' '+c.tags.join(' ')).toLowerCase().includes(query)));
 return [...list].sort(f.sort==='title'?(a,b)=>a.title.localeCompare(b.title):f.sort==='hardest'?(a,b)=>b.difficulty-a.difficulty||a.title.localeCompare(b.title):(a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
}
function challengeCards(){
 const list=filteredChallenges();
 return list.length?list.map(c=>{const record=progress.challenges[c.id];return '<a class="challenge-card'+(record?.solved?' solved':'')+'" href="#/challenge/'+c.id+'"><span class="difficulty-badge d'+c.difficulty+'" title="Difficulty '+c.difficulty+' of '+MAX_DIFFICULTY+'">'+c.difficulty+'</span><span class="challenge-copy"><strong>'+escapeHTML(c.title)+'</strong><span class="tags">'+c.tags.map(t=>'<span>'+escapeHTML(t)+'</span>').join('')+'</span>'+(record?.solved?XP.dots('challenge',c.id):'')+'</span>'+(record?.solved?'<span class="solved-mark" aria-label="Solved">✓</span>':'')+'</a>';}).join(''):'<p class="empty">No challenges match these filters.</p>';
}
function neighbourChallenges(challenge){
 const sorted=[...CHALLENGES].sort((a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
 const i=sorted.indexOf(challenge),previous=sorted[i-1],next=sorted[i+1];
 return (previous?'<a class="btn light" href="#/challenge/'+previous.id+'">← '+escapeHTML(previous.title)+' ('+previous.difficulty+')</a>':'<span></span>')+(next?'<a class="btn light" href="#/challenge/'+next.id+'">'+escapeHTML(next.title)+' ('+next.difficulty+') →</a>':'');
}

function referenceTable(keys){return '<table class="sql-ref"><tbody>'+REFERENCE.filter(([key])=>!keys||keys.includes(key)).map(([,form,meaning])=>'<tr><td>'+staticCode(form)+'</td><td>'+escapeHTML(meaning)+'</td></tr>').join('')+'</tbody></table>';}
function typesTable(){return '<table class="sql-types"><thead><tr><th>Type</th><th>For</th><th>Example</th></tr></thead><tbody>'+TYPES.map(([type,use,example])=>'<tr><td><code>'+escapeHTML(type)+'</code></td><td>'+escapeHTML(use)+'</td><td><code>'+escapeHTML(example)+'</code></td></tr>').join('')+'</tbody></table>';}
function referenceCard(open){
 return '<details class="ref-card"'+(open?' open':'')+'><summary>SQL cheat sheet <span>Learn these for the exam</span></summary>'+referenceTable()+typesTable()+'</details>';
}
function scopeCard(){return '<section class="panel"><h2>What AQA expects</h2><ul class="scope-list"><li><b>Retrieve</b> data from one or more tables: SELECT, FROM, WHERE, ORDER BY and joins.</li><li><b>Insert</b>, <b>update</b> and <b>delete</b> data.</li><li><b>Define a table</b>, with data types, a primary key and any foreign keys.</li></ul><p class="small">That’s all this lab covers. There’s no GROUP BY, HAVING, COUNT, LIKE or nested queries, because the AQA specification doesn’t name them.</p></section>';}
function learnBlocks(lesson){
 let exampleIndex=0;
 return lesson.learn.map(block=>{
  if(block.p)return '<p>'+block.p+'</p>';
  if(block.list)return '<ul>'+block.list.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
  if(block.steps)return '<ol class="sql-steps">'+block.steps.map(([title,text])=>'<li><b>'+title+'</b> '+text+'</li>').join('')+'</ol>';
  if(block.tip)return '<div class="tip"><b>Tip</b> '+block.tip+'</div>';
  if(block.warn)return '<div class="tip warn"><b>Watch out</b> '+block.warn+'</div>';
  if(block.code)return staticCode(block.code);
  if(block.relation)return '<p class="relation-line">'+relation(DEFINITIONS[block.relation])+'</p>';
  if(block.types)return typesTable();
  if(block.reference)return referenceTable(block.reference);
  if(block.compare)return '<div class="sql-compare">'+block.compare.map(([code,meaning])=>'<div><code>'+escapeHTML(code)+'</code><span>'+escapeHTML(meaning)+'</span></div>').join('')+'</div>';
  if(block.example){
   const example=block.example,lines=highlight(example.code).split('\n');
   return '<figure class="sql-example"><figcaption>'+escapeHTML(example.title)+'</figcaption><p>'+escapeHTML(example.question)+'</p><div class="sql-walk">'+lines.map((line,i)=>'<div class="sql-walk-row"><span class="sql-walk-code">'+(line||' ')+'</span><span class="sql-walk-note">'+(example.notes[i]||'')+'</span></div>').join('')+'</div><div class="example-result" data-example="'+lesson.id+'" data-index="'+(exampleIndex++)+'"></div></figure>';
  }
  return '';
 }).join('');
}
function lessonChooser(lesson){
 const index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit);
 const hasCode=progress.code['lesson:'+lesson.id]!=null;
 shell('<div class="task-page"><div class="crumbs"><a href="#/lessons">← All lessons</a><span>'+escapeHTML(unit.title)+' · '+escapeHTML(unit.level)+'</span></div><div class="title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escapeHTML(lesson.title)+'</h1></div>'+XP.badge('lesson',lesson)+'</div>'+
  '<section class="lesson-choice"><h2>You’ve already completed this lesson</h2><p>What would you like to do?</p>'+XP.strip('lesson',lesson,'')+'<div class="lesson-choice-options">'+
  '<button type="button" class="lesson-choice-card" data-lesson-view><b>See my completed code</b><span>Open the lesson with the code you saved'+(hasCode?'':' (none was saved, so you’ll see the starting code)')+'.</span></button>'+
  '<button type="button" class="lesson-choice-card" data-lesson-redo><b>Reset and do it again</b><span>Clear your saved code and start from scratch. Pass it again for <strong>+'+XP.masteryXP('lesson',lesson)+' mastery XP</strong> (once a day). You keep your completion and XP.</span></button></div></section></div>','lessons');
}
function helpBlock(kind,task){
 const key=kind+':'+task.id,hints=task.hints||[],shown=helpState.key===key?helpState.hints:0;
 const solved=kind==='lesson'?lessonDone(task.id):challengeSolved(task.id);
 const struggling=(progress.failedSubmits[key]||0)>=2;
 const solutionOpen=helpState.key===key&&helpState.solution;
 return '<div class="help">'+hints.slice(0,shown).map((h,i)=>'<div class="hint"><b>Hint '+(i+1)+'</b> '+h+'</div>').join('')+'<div class="help-actions">'+(shown<hints.length?'<button type="button" class="btn light" data-hint>'+(shown?'Another hint':'Show a hint')+'</button>':'')+
  (task.solution&&!solutionOpen?'<button type="button" class="btn ghost" data-solution="'+(solved||struggling?'open':'ask')+'">Show '+(solved?'a model':'the')+' solution</button>':'')+'</div>'+
  (solutionOpen?'<div class="solution"><div class="code-caption">Model solution</div>'+staticCode(task.solution)+'<p class="small">There’s nearly always more than one good answer. If yours passes, it’s right.</p></div>':'')+'</div>';
}
/* The success banner, with where this lesson or challenge is on the mastery track. */
function successBanner(kind,task,already){
 return successBannerCore(kind,task,already)+XP.strip(kind,task,'<button type="button" class="btn light" '+(kind==='lesson'?'data-lesson-redo':'data-action="reset"')+'>Redo from scratch</button>');
}
function successBannerCore(kind,task,already){
 if(kind==='lesson'){
  const next=LESSONS[LESSONS.indexOf(task)+1];
  return '<div class="success"><b>✓ Lesson complete'+(already?'':'!')+'</b><span>'+(next?'Next: '+escapeHTML(next.title):'That’s everything AQA asks for. Time for some challenges.')+'</span>'+(next?'<a class="btn" href="#/lesson/'+next.id+'">Next lesson →</a>':'<a class="btn" href="#/challenges">Challenges →</a>')+'</div>';
 }
 const suggestion=CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id&&c.difficulty>=task.difficulty)||CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id);
 return '<div class="success"><b>✓ Solved'+(already?'':'!')+'</b><span>'+(suggestion?'Try next: '+escapeHTML(suggestion.title)+' ('+suggestion.difficulty+')':'You’ve solved every challenge!')+'</span>'+(suggestion?'<a class="btn" href="#/challenge/'+suggestion.id+'">Next challenge →</a>':'')+'</div>';
}

/* =========================================================================
 * Rendering and events
 * ========================================================================= */
let lastRoute='';
function render(){
 const {page,id}=currentRoute(),routeKey=page+'/'+(id||'');
 const routeChanged=routeKey!==lastRoute;
 if(routeChanged){lessonChoice=null;helpState={key:null,hints:0,solution:false};lastRoute=routeKey;}
 if(page==='lesson')Pages.lesson(id);
 else if(page==='challenge')Pages.challenge(id);
 else if(['lessons','challenges','playground','progress'].includes(page))Pages[page]();
 else Pages.lessons();
 // Back to the top once the new page is in place, so the old one slides away from where the reader was.
 if(routeChanged)window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',render);

document.addEventListener('click',event=>{
 const button=event.target.closest?.('button');if(!button||button.disabled)return;
 const data=button.dataset;
 if(data.action){Workspace.action(data.action);return;}
 if(data.lessonView!==undefined){lessonChoice={id:currentRoute().id,mode:'view'};Pages.lesson(lessonChoice.id);return;}
 if(data.lessonRedo!==undefined){const id=currentRoute().id;if(!confirm('Reset this lesson? Your saved code for it will be replaced with the starting code.'))return;delete progress.code['lesson:'+id];persist();lessonChoice={id,mode:'redo'};Pages.lesson(id);return;}
 if(data.lessonLevel){lessonLevel=data.lessonLevel;Pages.lessons();return;}
 if(data.difficulty){if(data.difficulty==='clear')challengeFilters.difficulties.clear();else{const d=Number(data.difficulty);challengeFilters.difficulties.has(d)?challengeFilters.difficulties.delete(d):challengeFilters.difficulties.add(d);}Pages.challenges();return;}
 if(data.randomChallenge!==undefined){const pool=filteredChallenges().filter(c=>!challengeSolved(c.id));const list=pool.length?pool:CHALLENGES;navigate('challenge/'+list[Math.floor(Math.random()*list.length)].id);return;}
 if(data.hint!==undefined){const key=Workspace.kind+':'+Workspace.task.id;if(helpState.key!==key)helpState={key,hints:0,solution:false};helpState.hints++;Pages.refreshHelp();return;}
 if(data.solution){
  if(data.solution==='ask'&&!confirm('See the solution now? You’ll learn more if you try a bit longer or use a hint first.'))return;
  const key=Workspace.kind+':'+Workspace.task.id;if(helpState.key!==key)helpState={key,hints:0,solution:false};helpState.solution=true;Pages.refreshHelp();return;
 }
 if(data.resetProgress!==undefined&&confirm('Reset all SQL Lab progress and saved code?')){progress=freshProgress();XP.ensure();persist();Pages.progress();}
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='lesson-search'){lessonQuery=el.value;$('#lesson-catalogue').innerHTML=lessonCatalogue();}
 if(el.id==='challenge-search'){challengeFilters.query=el.value;$('#challenge-grid').innerHTML=challengeCards();}
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.id==='playground-database'){progress.playgroundDatabase=el.value;persist();$('#playground-tables').innerHTML=databaseCard(playgroundDatabase());Output.clear();Results.show(null);return;}
 if(el.id==='challenge-tag'){challengeFilters.tag=el.value;$('#challenge-grid').innerHTML=challengeCards();}
 if(el.id==='challenge-status'){challengeFilters.status=el.value;$('#challenge-grid').innerHTML=challengeCards();}
 if(el.id==='challenge-sort'){challengeFilters.sort=el.value;$('#challenge-grid').innerHTML=challengeCards();}
});

window.SqlLabApp={LESSONS,CHALLENGES,Engine,DATABASES};
Account.start({key:STORAGE_KEY,home:false,merge:mergeProgress,
 onSync:ok=>{storageOK=ok;},
 onReady:data=>{progress={...freshProgress(),...(data||{})};XP.ensure();$('#app').innerHTML='';Loader.start();render();}
});
})();
