/*
 * C Lab — lessons, challenges and a playground for learning C.
 * Code is compiled by C Lab's own C compiler (clab/compiler) in a Web Worker (c-worker.js), so nothing leaves the browser.
 * The compiled program runs on a simulated memory that catches mistakes real C lets slip by: reading past the end of an
 * array, using memory after free, forgetting to free, using a variable before giving it a value, and more.
 * Content lives in lessons.js (window.C_UNITS / C_LESSONS) and challenges.js (window.C_CHALLENGES).
 *
 * Task format
 *  - Function tasks: `tests` is C code (the body of a test function) using CHECK("label", actual, expected),
 *    CHECK_TRUE / CHECK_FALSE("label", condition), CHECK_INTS / CHECK_DOUBLES("label", pointer, count, "1, 2, 3"),
 *    CHECK_PRINTS("label", call, "expected output"), CHECK_NO_LEAKS("label") and HIDDEN() (tests after it are hidden).
 *  - Program tasks (mode:'program'): `tests` is a list of [label, input, expected output, hidden?, {noLeaks, files, expectFiles, exitCode}].
 */
(function(){
'use strict';

const UNITS=window.C_UNITS||[];
const LESSONS=window.C_LESSONS||[];
const CHALLENGES=window.C_CHALLENGES||[];
const STORAGE_KEY='c-lab-v1';
/* The compiled program stops itself after 5–8 seconds; this is a backstop in case it can't. */
const BACKSTOP_TIME_LIMIT_MS=15000;
const LEVELS=['Beginner','Intermediate','Advanced'];

const $=selector=>document.querySelector(selector);
const escapeHTML=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* =========================================================================
 * Progress (saved to the learner's account by auth.js)
 * ========================================================================= */
const freshProgress=()=>({lessons:{},challenges:{},code:{},failedSubmits:{},playground:null,playgroundInput:null,lastLesson:null});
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
 * Compiler client: one worker, one job at a time, with a backstop time limit
 * ========================================================================= */
const Compiler=(()=>{
 let worker=null,job=null,nextId=1,status={state:'idle',text:'Compiler not loaded'};
 function setStatus(state,text){status={state,text};const pill=$('#compiler-status');if(pill){pill.className='compiler-status '+state;pill.querySelector('span').textContent=text;}}
 function start(){
  if(worker)return;
  try{worker=new Worker('/clab/c-worker.js?v=1');}
  catch(error){setStatus('error','This browser can’t run the compiler');return;}
  worker.onmessage=onMessage;
  worker.onerror=()=>{setStatus('error','Compiler failed to load');finish({fatal:'The compiler stopped unexpectedly. Reload the page and try again.'});worker=null;};
  setStatus('loading','Loading compiler…');
  worker.postMessage({type:'load'});
 }
 function finish(outcome){
  if(!job)return;
  clearTimeout(job.timer);
  const current=job;job=null;
  current.resolve({compile:current.compile,...outcome});
 }
 function onMessage({data}){
  if(data.type==='status'){setStatus('loading',data.text);return;}
  if(data.type==='ready'){setStatus('ready','Compiler ready');return;}
  if(data.type==='fatal'){
   if(job&&(data.id===undefined||data.id===job.id))finish({fatal:data.message});
   else setStatus('error','Compiler error');
   return;
  }
  if(!job||data.id!==job.id)return;
  if(data.type==='compiled'){
   job.compile=data.result;setStatus('ready','Compiler ready');
   if(!data.result.success)finish({});
   return;
  }
  if(data.type==='done')finish({result:data.result});
 }
 function restart(reason){
  worker?.terminate();worker=null;
  finish(reason==='timeout'?{timedOut:true}:{stopped:true});
  start();
 }
 function run(request){
  start();
  if(job)return Promise.resolve({busy:true});
  if(!worker)return Promise.resolve({fatal:'This browser can’t run the compiler.'});
  return new Promise(resolve=>{
   job={id:nextId++,resolve,compile:null,timer:setTimeout(()=>restart('timeout'),BACKSTOP_TIME_LIMIT_MS)};
   worker.postMessage({type:'run',id:job.id,...request});
  });
 }
 return {start,run,stop:()=>{if(job)restart('stopped');},get busy(){return !!job;},get status(){return status;}};
})();

/* =========================================================================
 * Syntax highlighting
 * ========================================================================= */
const KEYWORDS=new Set('auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while _Static_assert static_assert _Alignof alignof _Noreturn'.split(' '));
const TYPE_KEYWORDS=new Set('void char short int long float double signed unsigned bool _Bool'.split(' '));
const TYPE_NAMES=new Set('size_t ssize_t ptrdiff_t FILE time_t clock_t va_list int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t intptr_t uintptr_t'.split(' '));
const CONSTANTS=new Set(['NULL','true','false','EOF','stdin','stdout','stderr']);
const TOKEN_PATTERN=/(\/\*[\s\S]*?(?:\*\/|$))|(\/\/[^\n]*)|(#[ \t]*include)([ \t]*)(<[^>\n]*>?)|(#[ \t]*[A-Za-z]+)|("(?:[^"\\\n]|\\.)*"?)|('(?:[^'\\\n]|\\.)*'?)|(\b0[xX][0-9a-fA-F]+[uUlL]*\b|\b0[bB][01]+[uUlL]*\b|(?:\b\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[fFlLuU]*)|([A-Za-z_][A-Za-z0-9_]*)|(\s+|.)/g;
function tokenize(source){
 const tokens=[];let match;TOKEN_PATTERN.lastIndex=0;
 while((match=TOKEN_PATTERN.exec(source))){
  const [text,blockComment,lineComment,include,includeGap,header,directive,string,char,number,word]=match;
  if(include){tokens.push({text:include,kind:'preprocessor'});if(includeGap)tokens.push({text:includeGap,kind:''});if(header)tokens.push({text:header,kind:'string'});continue;}
  let kind='';
  if(blockComment||lineComment)kind='comment';
  else if(directive)kind='preprocessor';
  else if(string||char)kind='string';
  else if(number)kind='number';
  else if(word){
   if(TYPE_KEYWORDS.has(word))kind='type-keyword';
   else if(KEYWORDS.has(word))kind='keyword';
   else if(TYPE_NAMES.has(word))kind='type';
   else if(CONSTANTS.has(word)||/^[A-Z][A-Z0-9_]+$/.test(word))kind='constant';
   else if(/^\s*\(/.test(source.slice(TOKEN_PATTERN.lastIndex,TOKEN_PATTERN.lastIndex+8)))kind='method';
  }
  tokens.push({text,kind});
  if(!text)TOKEN_PATTERN.lastIndex++;
 }
 return tokens;
}
/* Highlighted HTML split into one <span class="code-line"> per source line. */
function highlightLines(source){
 const lines=[''];
 for(const token of tokenize(source)){
  const parts=token.text.split('\n');
  parts.forEach((part,index)=>{
   if(index>0)lines.push('');
   if(part)lines[lines.length-1]+=token.kind?'<span class="tk-'+token.kind+'">'+escapeHTML(part)+'</span>':escapeHTML(part);
  });
 }
 return lines;
}
function staticCode(source){return '<pre class="code-block"><code>'+highlightLines(source.replace(/\n$/,'')).map(line=>line||' ').join('\n')+'</code></pre>';}

/* =========================================================================
 * Code editor: a textarea over a highlighted copy of its text
 * ========================================================================= */
const Editor=(()=>{
 let onChange=null,errorLines=new Set(),warningLines=new Set(),escapePressed=false;
 const input=()=>$('#code-input');
 const lineClass=number=>errorLines.has(number)?'error':warningLines.has(number)?'warning':'';
 function markup(code,fileName){
  return '<div class="editor"><pre class="editor-gutter" id="editor-gutter" aria-hidden="true"></pre><div class="editor-code"><pre class="editor-highlight" id="editor-highlight" aria-hidden="true"></pre><textarea id="code-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="'+escapeHTML(fileName)+' code editor. Tab indents; press Escape then Tab to leave the editor.">'+escapeHTML(code)+'</textarea></div></div>';
 }
 function refresh(){
  const area=input();if(!area)return;
  const lines=highlightLines(area.value);
  $('#editor-highlight').innerHTML=lines.map((line,i)=>'<span class="code-line '+lineClass(i+1)+'">'+(line||' ')+'</span>').join('');
  $('#editor-gutter').innerHTML=lines.map((_,i)=>'<span class="'+lineClass(i+1)+'">'+(i+1)+'</span>').join('');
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
 function selectedLineRange(area){
  const value=area.value,start=value.lastIndexOf('\n',area.selectionStart-1)+1;
  let end=value.indexOf('\n',Math.max(area.selectionEnd-(area.selectionEnd>area.selectionStart&&value[area.selectionEnd-1]==='\n'?1:0),area.selectionStart));
  if(end<0)end=value.length;
  return {start,end};
 }
 function transformLines(area,transform){
  const {start,end}=selectedLineRange(area);
  const original=area.value.slice(start,end),changed=transform(original.split('\n')).join('\n');
  area.setSelectionRange(start,end);insert(changed);area.setSelectionRange(start,start+changed.length);
 }
 function onKeyDown(event){
  const area=event.target;
  if(event.key==='Escape'){escapePressed=true;return;}
  const wasEscape=escapePressed;escapePressed=false;
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();Workspace.action(event.shiftKey?'submit':'run');return;}
  if((event.ctrlKey||event.metaKey)&&event.key==='/'){
   event.preventDefault();
   transformLines(area,lines=>{
    const allCommented=lines.filter(l=>l.trim()).every(l=>/^\s*\/\//.test(l));
    return lines.map(l=>!l.trim()?l:allCommented?l.replace(/^(\s*)\/\/ ?/,'$1'):l.replace(/^(\s*)/,'$1// '));
   });
   return;
  }
  if(event.key==='Tab'&&!wasEscape){
   event.preventDefault();
   const multiLine=area.value.slice(area.selectionStart,area.selectionEnd).includes('\n');
   if(event.shiftKey)transformLines(area,lines=>lines.map(l=>l.replace(/^ {1,4}/,'')));
   else if(multiLine)transformLines(area,lines=>lines.map(l=>'    '+l));
   else insert('    ');
   return;
  }
  if(event.key==='Enter'&&!event.shiftKey&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
   const value=area.value,position=area.selectionStart;
   const lineStart=value.lastIndexOf('\n',position-1)+1;
   const indent=/^\s*/.exec(value.slice(lineStart,position))[0];
   const before=value.slice(lineStart,position).trimEnd(),after=value[area.selectionEnd];
   event.preventDefault();
   if(before.endsWith('{')&&after==='}'){
    insert('\n'+indent+'    \n'+indent);
    const caret=position+1+indent.length+4;area.setSelectionRange(caret,caret);
   }else insert('\n'+indent+(before.endsWith('{')?'    ':''));
   return;
  }
  if(event.key==='}'&&area.selectionStart===area.selectionEnd){
   const value=area.value,position=area.selectionStart,lineStart=value.lastIndexOf('\n',position-1)+1;
   const sofar=value.slice(lineStart,position);
   if(/^\s{4,}$/.test(sofar)){event.preventDefault();area.setSelectionRange(position-4,position);insert('}');}
  }
 }
 function mount(changeHandler){
  onChange=changeHandler;errorLines=new Set();warningLines=new Set();
  const area=input();if(!area)return;
  refresh();
  area.addEventListener('scroll',syncScroll);
  area.addEventListener('keydown',onKeyDown);
  area.addEventListener('input',()=>{if(errorLines.size||warningLines.size){errorLines=new Set();warningLines=new Set();}refresh();onChange?.(area.value);});
 }
 return {markup,mount,refresh,
  get value(){return input()?.value??'';},
  set value(text){const area=input();if(area){area.value=text;errorLines=new Set();warningLines=new Set();refresh();}},
  setErrors(errors,warnings){errorLines=new Set(errors);warningLines=new Set(warnings||[]);refresh();}};
})();

/* =========================================================================
 * Output console
 * ========================================================================= */
const Output={
 lines:[],
 clear(){this.lines=[];this.render();},
 add(text,kind=''){this.lines.push({text:String(text),kind});this.render();},
 /* Adds a labelled value that may span several lines, keeping later lines lined up under the first. */
 labelled(label,value,kind){
  const lines=String(value).split('\n');
  this.add(label+lines[0],kind);
  for(const line of lines.slice(1))this.add(' '.repeat(label.length)+line,kind);
 },
 render(){
  const el=$('#output');if(!el)return;
  el.innerHTML=this.lines.length?this.lines.map(l=>'<div class="'+l.kind+'">'+escapeHTML(l.text)+'</div>').join(''):'<div class="dim">Your program’s output appears here. Ctrl + Enter runs your code; Ctrl + Shift + Enter submits it.</div>';
  el.scrollTop=el.scrollHeight;
 }
};

/* =========================================================================
 * Workspace (editor + toolbar + output) shared by lessons, challenges and the playground
 * ========================================================================= */
const wrapTests=body=>'void __lab_tests(void) {\n'+body+'\n}\n';
const Workspace=(()=>{
 let task=null,kind=null,running=false;
 const codeKey=()=>kind==='playground'?'playground':kind+':'+task.id;
 const savedCode=()=>kind==='playground'?(progress.playground??PLAYGROUND_STARTER):(progress.code[codeKey()]??task.starter);
 const isProgram=()=>kind==='playground'||task.mode==='program';
 function markup(forTask,forKind,fileName){
  task=forTask;kind=forKind;running=false;
  const programMode=isProgram();
  const sampleInput=kind==='playground'?(progress.playgroundInput??PLAYGROUND_INPUT):(task.sampleInput||'');
  return '<section class="workspace" aria-label="Code editor">'+
   '<div class="terminal"><div class="terminal-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="file-name">'+escapeHTML(fileName)+'</span><span class="compiler-status '+Compiler.status.state+'" id="compiler-status"><i></i><span>'+escapeHTML(Compiler.status.text)+'</span></span></div>'+
   Editor.markup(savedCode(),fileName)+
   '<div class="toolbar"><button type="button" class="tool-run" data-action="run" title="'+(programMode?'Compile and run your program (Ctrl+Enter)':'Run the example tests (Ctrl+Enter)')+'">▶ Run</button>'+(kind==='playground'?'':'<button type="button" class="tool-submit" data-action="submit" title="Run every test, including hidden ones (Ctrl+Shift+Enter)">✓ Submit</button>')+'<button type="button" class="tool-stop" data-action="stop" hidden>■ Stop</button><span class="toolbar-gap"></span><button type="button" class="tool-quiet" data-action="reset">Reset code</button></div>'+
   (programMode?'<details class="stdin"'+(sampleInput?' open':'')+'><summary>Program input <span>What you’d type. scanf, getchar and fgets read from here.</span></summary><textarea id="stdin" rows="3" spellcheck="false" aria-label="Program input">'+escapeHTML(sampleInput)+'</textarea></details>':'')+
   '<div class="output" id="output" role="log" aria-live="polite" aria-label="Output"></div></div></section>';
 }
 function mount(){
  Editor.mount(code=>{
   if(kind==='playground')progress.playground=code;else progress.code[codeKey()]=code;
   persist();
  });
  if(kind==='playground')$('#stdin')?.addEventListener('input',event=>{progress.playgroundInput=event.target.value;persist();});
  Output.clear();
  Compiler.start();
 }
 function setRunning(isRunning){
  running=isRunning;
  document.querySelectorAll('[data-action="run"],[data-action="submit"]').forEach(b=>b.disabled=isRunning);
  const stop=$('[data-action="stop"]');if(stop)stop.hidden=!isRunning;
 }

 function showDiagnostic(d,kind){
  const where=d.line?'Line '+d.line+(d.column?', column '+d.column:'')+': ':'';
  Output.add((kind==='warn'?'⚠ ':'')+where+d.message,kind);
  if(d.tip)Output.add('   ↳ '+d.tip,'tip');
 }
 function showCompileErrors(compile){
  const userErrors=compile.diagnostics.filter(d=>d.severity==='error'&&d.file==='main');
  const testErrors=compile.diagnostics.filter(d=>d.severity==='error'&&d.file!=='main');
  Editor.setErrors(userErrors.map(d=>d.line));
  Output.add('✘ Your code didn’t compile.','err');
  for(const d of userErrors.slice(0,6))showDiagnostic(d,'err');
  if(userErrors.length>6)Output.add('…and '+(userErrors.length-6)+' more. Fix the first error first: later ones are often caused by it.','dim');
  if(userErrors.some(d=>d.internal))Output.add('   ↳ That’s a problem in C Lab itself, not in your code. Try writing the line a different way.','tip');
  if(!userErrors.length&&testErrors.length){
   Output.add('The tests couldn’t use your code yet:','err');
   for(const message of [...new Set(testErrors.map(d=>d.message))].slice(0,6))Output.add('  • '+message,'err');
   Output.add('   ↳ The tests call the functions the task describes, so they need exactly those names, parameter types and return types.','tip');
  }
 }
 function showWarnings(compile){
  const warnings=(compile?.diagnostics||[]).filter(d=>d.severity==='warning'&&d.file==='main');
  Editor.setErrors([],warnings.map(d=>d.line));
  for(const d of warnings.slice(0,4))showDiagnostic(d,'warn');
 }
 function showRunProblems(outcome){
  if(outcome.timedOut){Output.add('⏱ Stopped after '+BACKSTOP_TIME_LIMIT_MS/1000+' seconds. Is there a loop that never ends?','err');return true;}
  if(outcome.stopped){Output.add('■ Stopped.','warn');return true;}
  if(outcome.fatal){Output.add('Something went wrong running your code: '+outcome.fatal,'err');return true;}
  if(outcome.busy){Output.add('Still running the last program…','warn');return true;}
  return false;
 }
 function showRuntimeError(exception,prefix){
  const where=exception.line?(exception.file==='tests'?' in the test code (line '+exception.line+')':' on line '+exception.line):'';
  Output.add('✘ '+prefix+where+': '+exception.message,'err');
  if(exception.tip)Output.add('   ↳ '+exception.tip,'tip');
  if(exception.functions?.length>1)Output.add('   in '+exception.functions.join(' ← '),'dim');
  if(exception.line&&exception.file!=='tests')Editor.setErrors([exception.line]);
 }
 function showOutputText(text,indent){
  const lines=text.replace(/\n$/,'').split('\n');
  for(const line of lines.slice(0,400))Output.add(indent+line,'out');
  if(lines.length>400)Output.add('… ('+(lines.length-400)+' more lines)','dim');
 }

 async function action(name){
  if(!task&&kind!=='playground')return;
  if(name==='stop'){Compiler.stop();return;}
  if(name==='reset'){
   if(!confirm('Replace your code with the starting code? Your current code will be lost.'))return;
   if(kind==='playground')progress.playground=null;else delete progress.code[codeKey()];
   persist();Editor.value=savedCode();Output.clear();return;
  }
  if(running||(name!=='run'&&name!=='submit'))return;
  if(name==='submit'&&kind==='playground')return;
  const code=Editor.value,programMode=isProgram();
  const mode=programMode?(name==='run'?'program':'programTests'):'tests';
  Output.clear();
  Output.add(mode==='program'?'$ gcc main.c -o main && ./main':name==='submit'?'$ submit   (every test, including hidden ones)':'$ run tests   (examples only)','cmd');
  if(Compiler.status.state!=='ready')Output.add('Loading the C compiler…','dim');
  setRunning(true);
  const started=performance.now();
  const outcome=await Compiler.run({
   code,mode,
   tests:mode==='tests'?wrapTests(task.tests):mode==='programTests'?task.tests:undefined,
   stdin:mode==='program'?($('#stdin')?.value??''):'',
   files:mode==='program'?task?.files:undefined,
   visibleOnly:name==='run'
  });
  setRunning(false);
  if(showRunProblems(outcome))return;
  if(!outcome.compile?.success){showCompileErrors(outcome.compile);return;}
  showWarnings(outcome.compile);
  const result=outcome.result||{};
  if(mode==='program'){showProgramResult(result,started);return;}
  showTestResults(result,name,mode);
 }

 function showProgramResult(result,started){
  if(result.output)showOutputText(result.output,'');
  for(const [fileName,text] of Object.entries(result.files||{})){
   if(text==null||task?.files?.[fileName]===text)continue;
   Output.add('📄 '+fileName+' now contains:','file');
   showOutputText(text||'(nothing)','   ');
  }
  if(result.exception)showRuntimeError(result.exception,'Runtime error');
  for(const warning of result.warnings||[])Output.add('⚠ '+warning,'warn');
  if(result.leaks){
   Output.add('⚠ Memory leak: '+result.leaks.text+'.','leak');
   Output.add('   ↳ Each malloc needs a matching free once you’ve finished with the memory.','tip');
  }
  const time=Math.round(performance.now()-started)+' ms';
  if(result.exception)Output.add('Program crashed · '+time,'dim');
  else Output.add('Program finished'+(result.exitCode?' with exit code '+result.exitCode:'')+' · '+time,result.exitCode?'warn':'dim');
 }

 function showTestResults(result,name,mode){
  const tests=result.tests||[];
  if(result.output){Output.add('Your printf output:','dim');showOutputText(result.output.split('\n').slice(0,40).join('\n'),'  ');}
  if(result.exception)showRuntimeError(result.exception,'The tests crashed');
  for(const test of tests){
   const label=(test.hidden?'Hidden test: ':'')+test.label;
   if(test.passed){Output.add('✔ '+label,'ok');continue;}
   Output.add('✘ '+label,'err');
   if(test.input!=null&&!test.hidden)Output.labelled('    input:    ',test.input.replace(/\n$/,'')||'(none)','detail');
   if(test.error)Output.labelled('    ',test.error,'err');
   if(test.expected!=null)Output.labelled('    expected: ',test.expected,'detail');
   if(test.actual!=null)Output.labelled('    got:      ',test.actual,'detail');
  }
  for(const warning of result.warnings||[])Output.add('⚠ '+warning,'warn');
  const passed=tests.filter(t=>t.passed).length,allPassed=tests.length>0&&passed===tests.length&&!result.exception;
  Output.add(passed+' of '+tests.length+' tests passed.',allPassed?'ok':'warn');
  if(name==='run'){
   Output.add(allPassed?'Examples pass. Press Submit to run the hidden tests too.':'Fix the failing example, then Run again.','dim');
   return;
  }
  if(allPassed)Pages.completed(kind,task);
  else if(kind!=='playground'){
   const key=codeKey();progress.failedSubmits[key]=(progress.failedSubmits[key]||0)+1;persist();
   Pages.refreshHelp();
  }
 }
 return {markup,mount,action:TaskColumn.follow(action),get task(){return task;},get kind(){return kind;}};
})();

const PLAYGROUND_STARTER='// A place to try anything. Press Run (or Ctrl + Enter).\n// Type input for scanf in "Program input" below.\n#include <stdio.h>\n\nint main(void) {\n    char name[50];\n    printf("What is your name? ");\n    if (scanf("%49s", name) != 1) {\n        return 1;\n    }\n    printf("\\nHello, %s!\\n", name);\n\n    for (int number = 1; number <= 5; number++) {\n        printf("%d squared is %d\\n", number, number * number);\n    }\n    return 0;\n}\n';
const PLAYGROUND_INPUT='Ada';

/* =========================================================================
 * Pages
 * ========================================================================= */
const ICONS={
 book:'<path d="M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v15h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3zM12 6v15"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 play:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
 chart:'<path d="M4 4v16h17M8 15v-4M13 15V7M18 15v-6"/>',
 c:'<path d="M17.5 7.2A7 7 0 1 0 17.5 16.8"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[name]+'</svg>';
const NAV=[['lessons','book','Lessons','Lessons'],['challenges','target','Challenges','Challenges'],['playground','play','Playground','Playground'],['progress','chart','Progress','Progress']];

function currentRoute(){
 const [page,id]=location.hash.replace(/^#\/?/,'').split('/');
 return {page:page||'lessons',id:id?decodeURIComponent(id):null};
}
function navigate(path){if(location.hash==='#/'+path)render();else location.hash='#/'+path;}
// Slide direction follows the lab's order: pages further along slide in from the right (motion.js).
function routeRank(){const {page,id}=currentRoute();const list=page==='lesson'?LESSONS:page==='challenge'?CHALLENGES:null;return ['lessons','lesson','challenges','challenge','playground','progress'].indexOf(page)*10000+(list?1+list.findIndex(item=>item.id===id):0);}
const swapView=(element,update,options)=>window.Motion?window.Motion.swap(element,update,options):update();

function shell(content,activePage){
 if(!$('.shell')){
  $('#app').innerHTML='<div class="shell"><header class="topbar"><a class="brand" href="/" aria-label="All labs"><span class="brand-icon">'+icon('c')+'</span><span>C Lab</span></a><div class="top-right" id="top-right"></div></header><aside class="sidebar"><nav class="nav" aria-label="Main navigation">'+NAV.map(([id,ic,label,short])=>'<a href="#/'+id+'" data-nav="'+id+'">'+icon(ic)+'<span class="nav-long">'+label+'</span><span class="nav-short" aria-hidden="true">'+short+'</span></a>').join('')+'</nav>'+XP.cardSlot+'</aside><main class="main"><div class="content" id="content"></div></main></div>';
 }
 $('#top-right').innerHTML=XP.pillSlot+Account.markup()+'<a class="small-link" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">C reference ↗</a>';
 XP.renderCard();
 document.querySelectorAll('.nav [data-nav]').forEach(a=>{const on=a.dataset.nav===activePage;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const contentArea=$('#content');
 swapView(contentArea,()=>{contentArea.innerHTML=content+'<footer class="footer">Your code compiles and runs in your browser with C Lab’s own C compiler (C17), which also checks for memory mistakes that real C lets slip by.'+(!storageOK?' · Your latest progress couldn’t be saved. It will try again as you keep going.':'')+'</footer>';},{key:routeRank()+'|'+(lessonChoice?lessonChoice.id+':'+lessonChoice.mode:''),rank:routeRank()});
}

let lessonQuery='',lessonLevel='All';
let challengeFilters={difficulties:new Set(),tag:'all',status:'all',query:'',sort:'difficulty'};

const Pages={
 lessons(){
  document.title='Lessons · C Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length;
  const resume=LESSONS.find(l=>l.id===progress.lastLesson)||LESSONS.find(l=>!lessonDone(l.id))||LESSONS[0];
  shell('<div class="page-intro"><div class="eyebrow">C LAB · LESSONS</div><h1>Learn C by writing it.</h1><p>From your first printf to pointers, malloc, linked lists and function pointers. Every lesson ends with code to write and tests to pass, and C Lab explains memory mistakes in plain English. Open any lesson, in any order.</p></div>'+
   (resume?'<div class="overview-card"><div class="overview-progress"><b>'+done+' / '+LESSONS.length+'</b><span>lessons complete</span>'+progressBar(done,LESSONS.length)+'</div><a class="btn" href="#/lesson/'+resume.id+'">'+(done?'Continue: ':'Start: ')+escapeHTML(resume.title)+' →</a></div>':'')+
   XP.explainer()+'<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="Search lessons, eg pointers, malloc, strings" value="'+escapeHTML(lessonQuery)+'" aria-label="Search lessons"></label><div class="chips" role="group" aria-label="Level">'+['All',...LEVELS].map(level=>'<button type="button" class="chip'+(lessonLevel===level?' on':'')+'" data-lesson-level="'+level+'" aria-pressed="'+(lessonLevel===level)+'">'+level+'</button>').join('')+'</div></div>'+
   '<div id="lesson-catalogue">'+lessonCatalogue()+'</div>','lessons');
 },
 lesson(id){
  const lesson=LESSONS.find(l=>l.id===id);if(!lesson){navigate('lessons');return;}
  progress.lastLesson=id;persist();
  document.title=lesson.title+' · C Lab';
  if(lessonDone(id)&&lessonChoice?.id!==id){lessonChooser(lesson);return;}
  const index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit),previous=LESSONS[index-1],next=LESSONS[index+1];
  const done=lessonDone(id)&&lessonChoice?.mode!=='redo';
  shell('<div class="task-page"><div class="crumbs"><a href="#/lessons">← All lessons</a><span>'+escapeHTML(unit.title)+' · '+escapeHTML(unit.level)+'</span></div><div class="title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escapeHTML(lesson.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('lesson',lesson)+'</div>'+'</div>'+
   '<div class="task-layout lesson-layout"><div class="brief">'+TaskColumn.jumpButton+'<details class="learn"'+(done?'':' open')+'><summary><span class="label">The idea</span></summary><div class="learn-body">'+learnBlocks(lesson.learn)+'</div></details>'+
   '<div class="pager">'+(previous?'<a class="btn light" href="#/lesson/'+previous.id+'">← '+escapeHTML(previous.title)+'</a>':'<span></span>')+(next?'<a class="btn light" href="#/lesson/'+next.id+'">'+escapeHTML(next.title)+' →</a>':'')+'</div></div><div class="task-side">'+
   '<article class="task-card'+(done?' solved':'')+'" id="task-card"><div class="label">Your task</div><div class="task-text">'+lesson.task+'</div><div id="success-slot">'+(done?successBanner('lesson',lesson,true):'')+'</div><div id="help-slot">'+helpBlock('lesson',lesson)+'</div></article>'+
   Workspace.markup(lesson,'lesson','main.c')+'</div></div></div>','lessons');
  Workspace.mount();
 },
 challenges(){
  document.title='Challenges · C Lab';
  const solved=CHALLENGES.filter(c=>challengeSolved(c.id)).length,maxPoints=CHALLENGES.reduce((s,c)=>s+c.difficulty,0);
  const tags=[...new Set(CHALLENGES.flatMap(c=>c.tags))].sort();
  shell('<div class="page-intro"><div class="eyebrow">C LAB · CHALLENGES</div><h1>'+CHALLENGES.length+' challenges. Pick any.</h1><p>Each one is rated from 1 (warm-up) to 10 (seriously hard). Your score is the total difficulty of everything you’ve solved. Run checks the examples; Submit adds hidden tests. Solving one earns '+LabXP.CHALLENGE_XP_PER_DIFFICULTY+' XP per difficulty point, and solving it again on a later day earns half that as mastery XP.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+pointsEarned()+' / '+maxPoints+'</b><span>points · '+solved+' of '+CHALLENGES.length+' solved</span>'+progressBar(solved,CHALLENGES.length)+'</div><button type="button" class="btn" data-random-challenge>Surprise me →</button></div>'+
   '<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="challenge-search" type="search" placeholder="Search challenges" value="'+escapeHTML(challengeFilters.query)+'" aria-label="Search challenges"></label>'+
   '<select id="challenge-tag" aria-label="Topic"><option value="all">All topics</option>'+tags.map(t=>'<option value="'+escapeHTML(t)+'"'+(challengeFilters.tag===t?' selected':'')+'>'+escapeHTML(t)+'</option>').join('')+'</select>'+
   '<select id="challenge-status" aria-label="Status">'+[['all','Solved and unsolved'],['unsolved','Unsolved only'],['solved','Solved only']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.status===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
   '<select id="challenge-sort" aria-label="Sort">'+[['difficulty','Easiest first'],['hardest','Hardest first'],['title','A to Z']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.sort===v?' selected':'')+'>'+l+'</option>').join('')+'</select></div>'+
   '<div class="difficulty-filter" role="group" aria-label="Difficulty"><span>Difficulty</span>'+Array.from({length:10},(_,i)=>i+1).map(d=>'<button type="button" class="difficulty-chip d'+d+(challengeFilters.difficulties.has(d)?' on':'')+'" data-difficulty="'+d+'" aria-pressed="'+challengeFilters.difficulties.has(d)+'">'+d+'</button>').join('')+(challengeFilters.difficulties.size?'<button type="button" class="chip" data-difficulty="clear">Clear</button>':'')+'</div>'+
   '<div id="challenge-grid" class="challenge-grid">'+challengeCards()+'</div>','challenges');
 },
 challenge(id){
  const challenge=CHALLENGES.find(c=>c.id===id);if(!challenge){navigate('challenges');return;}
  document.title=challenge.title+' · C Lab';
  const solved=challengeSolved(id);
  shell('<div class="task-page"><div class="crumbs"><a href="#/challenges">← All challenges</a></div><div class="title-row"><div><div class="eyebrow">CHALLENGE · '+challenge.tags.map(escapeHTML).join(' · ').toUpperCase()+'</div><h1>'+escapeHTML(challenge.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('challenge',challenge)+difficultyMeter(challenge.difficulty)+'</div></div>'+
   '<div class="task-layout"><div class="brief"><article class="task-card'+(solved?' solved':'')+'" id="task-card"><div class="label">The challenge</div><div class="task-text">'+challenge.task+'</div><div id="success-slot">'+(solved?successBanner('challenge',challenge,true):'')+'</div><div id="help-slot">'+helpBlock('challenge',challenge)+'</div></article>'+
   '<div class="pager">'+neighbourChallenges(challenge)+'</div></div>'+
   Workspace.markup(challenge,'challenge','main.c')+'</div></div>','challenges');
  Workspace.mount();
 },
 playground(){
  document.title='Playground · C Lab';
  shell('<div class="task-page"><div class="page-intro"><div class="eyebrow">C LAB · PLAYGROUND</div><h1>Playground</h1><p>Try out anything. Your code and input are saved automatically.</p></div><div class="playground-layout">'+Workspace.markup(null,'playground','main.c')+'<aside class="cheat-sheet">'+cheatSheet()+'</aside></div></div>','playground');
  Workspace.mount();
 },
 progress(){
  document.title='Progress · C Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length,solved=CHALLENGES.filter(c=>challengeSolved(c.id));
  const hardest=solved.reduce((m,c)=>Math.max(m,c.difficulty),0);
  const units=UNITS.map(u=>{const ls=LESSONS.filter(l=>l.unit===u.id),d=ls.filter(l=>lessonDone(l.id)).length;return '<div class="progress-row"><span><b>'+escapeHTML(u.title)+'</b><small>'+escapeHTML(u.level)+'</small></span>'+progressBar(d,ls.length)+'<span class="progress-count">'+d+' / '+ls.length+'</span></div>';}).join('');
  const bars=Array.from({length:10},(_,i)=>{const d=i+1,all=CHALLENGES.filter(c=>c.difficulty===d).length,s=solved.filter(c=>c.difficulty===d).length;return '<div class="difficulty-bar"><div class="difficulty-bar-track"><i class="d'+d+'" style="height:'+(all?100*s/all:0)+'%"></i></div><b>'+d+'</b><small>'+s+'/'+all+'</small></div>';}).join('');
  shell('<div class="page-intro"><div class="eyebrow">C LAB · PROGRESS</div><h1>See how far you’ve come.</h1><p>Saved to your account, on every device.</p></div>'+
   XP.progressPanel((kind,task)=>'#/'+kind+'/'+task.id)+'<div class="stat-grid"><div class="stat"><b>'+done+' / '+LESSONS.length+'</b><span>Lessons complete</span></div><div class="stat"><b>'+solved.length+' / '+CHALLENGES.length+'</b><span>Challenges solved</span></div><div class="stat"><b>'+pointsEarned()+'</b><span>Challenge points</span></div><div class="stat"><b>'+(hardest||'–')+'</b><span>Hardest difficulty solved</span></div></div>'+
   '<section class="panel"><h2>Lessons by unit</h2>'+units+'</section><section class="panel"><h2>Challenges solved by difficulty</h2><div class="difficulty-bars">'+bars+'</div></section>'+
   '<section class="panel subtle"><p>Reset clears lesson completion, solved challenges, XP, mastery and all saved code in C Lab.</p><button type="button" class="btn light" data-reset-progress>Reset C Lab progress</button></section>','progress');
 },
 completed(kind,task){
  if(kind==='lesson'){
   const first=!lessonDone(task.id);progress.lessons[task.id]={done:true};persist();
   Output.add(first?'🎉 All tests passed. Lesson complete!':'All tests passed.','ok');
  }else{
   const first=!challengeSolved(task.id);progress.challenges[task.id]={solved:true};persist();
   Output.add(first?'🎉 Challenge solved! +'+task.difficulty+' point'+(task.difficulty===1?'':'s')+'.':'All tests passed.','ok');
  }
  const reward=XP.complete(kind,task,document.querySelector('[data-action="submit"]'));
  Output.add(reward.message,reward.type==='rested'?'dim':'ok');
  const slot=$('#success-slot');if(slot)slot.innerHTML=successBanner(kind,task,false);
  window.Confetti?.burst();
  $('#task-card')?.classList.add('solved');
  Pages.refreshHelp();
 },
 refreshHelp(){
  const slot=$('#help-slot');if(slot&&Workspace.task)slot.innerHTML=helpBlock(Workspace.kind,Workspace.task);
 }
};

function progressBar(done,total){return '<div class="track"><i style="width:'+(total?100*done/total:0)+'%"></i></div>';}
function difficultyMeter(difficulty){return '<div class="difficulty-meter" aria-label="Difficulty '+difficulty+' out of 10"><span>Difficulty</span><b class="d'+difficulty+'">'+difficulty+'</b><span class="pips">'+Array.from({length:10},(_,i)=>'<i class="'+(i<difficulty?'on d'+difficulty:'')+'"></i>').join('')+'</span></div>';}

function lessonCatalogue(){
 const query=lessonQuery.trim().toLowerCase();
 const html=UNITS.filter(u=>lessonLevel==='All'||u.level===lessonLevel).map(unit=>{
  const lessons=LESSONS.filter(l=>l.unit===unit.id&&(!query||(l.title+' '+(l.topics||[]).join(' ')+' '+unit.title).toLowerCase().includes(query)));
  if(!lessons.length)return '';
  const unitDone=LESSONS.filter(l=>l.unit===unit.id&&lessonDone(l.id)).length,unitTotal=LESSONS.filter(l=>l.unit===unit.id).length;
  return '<section class="unit"><header><span class="level level-'+unit.level.toLowerCase()+'">'+unit.level+'</span><h2>'+escapeHTML(unit.title)+'</h2><small>'+unitDone+' / '+unitTotal+' done</small><p>'+escapeHTML(unit.summary)+'</p></header><div class="lesson-list">'+lessons.map(lesson=>{
   const number=LESSONS.indexOf(lesson)+1,done=lessonDone(lesson.id);
   return '<a class="lesson-row'+(done?' done':'')+'" href="#/lesson/'+lesson.id+'"><span class="lesson-number">'+(done?'✓':number)+'</span><span class="lesson-copy"><strong>'+escapeHTML(lesson.title)+'</strong><span>'+(lesson.topics||[]).map(t=>'<code>'+escapeHTML(t)+'</code>').join(' ')+'</span></span>'+XP.dots('lesson',lesson.id)+'<span class="go">›</span></a>';
  }).join('')+'</div></section>';
 }).join('');
 return html||'<p class="empty">No lessons match your search.</p>';
}

function filteredChallenges(){
 const f=challengeFilters,query=f.query.trim().toLowerCase();
 let list=CHALLENGES.filter(c=>(!f.difficulties.size||f.difficulties.has(c.difficulty))&&(f.tag==='all'||c.tags.includes(f.tag))&&(f.status==='all'||(f.status==='solved')===challengeSolved(c.id))&&(!query||(c.title+' '+c.tags.join(' ')).toLowerCase().includes(query)));
 list=[...list].sort(f.sort==='title'?(a,b)=>a.title.localeCompare(b.title):f.sort==='hardest'?(a,b)=>b.difficulty-a.difficulty||a.title.localeCompare(b.title):(a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
 return list;
}
function challengeCards(){
 const list=filteredChallenges();
 return list.length?list.map(c=>'<a class="challenge-card'+(challengeSolved(c.id)?' solved':'')+'" href="#/challenge/'+c.id+'"><span class="difficulty-badge d'+c.difficulty+'" title="Difficulty '+c.difficulty+' of 10">'+c.difficulty+'</span><span class="challenge-copy"><strong>'+escapeHTML(c.title)+'</strong><span class="tags">'+c.tags.map(t=>'<span>'+escapeHTML(t)+'</span>').join('')+'</span>'+(challengeSolved(c.id)?XP.dots('challenge',c.id):'')+'</span>'+(challengeSolved(c.id)?'<span class="solved-mark" aria-label="Solved">✓</span>':'')+'</a>').join(''):'<p class="empty">No challenges match these filters.</p>';
}
function neighbourChallenges(challenge){
 const sorted=[...CHALLENGES].sort((a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
 const i=sorted.indexOf(challenge),previous=sorted[i-1],next=sorted[i+1];
 return (previous?'<a class="btn light" href="#/challenge/'+previous.id+'">← '+escapeHTML(previous.title)+' ('+previous.difficulty+')</a>':'<span></span>')+(next?'<a class="btn light" href="#/challenge/'+next.id+'">'+escapeHTML(next.title)+' ('+next.difficulty+') →</a>':'');
}

/* A row of labelled boxes showing variables in memory, for the pointer lessons.
   {memory:[{name, value, addr, pointer:true, dim:true}], caption, note} */
function memoryDiagram(block){
 return '<figure class="memory">'+(block.caption?'<figcaption class="memory-caption">'+block.caption+'</figcaption>':'')+'<div class="memory-row">'+block.memory.map(cell=>'<div class="memory-cell'+(cell.pointer?' pointer':'')+(cell.dim?' dim':'')+'"><span class="name">'+escapeHTML(cell.name??'')+'</span><span class="box">'+escapeHTML(cell.value??'')+'</span><span class="addr">'+escapeHTML(cell.addr??'')+'</span></div>').join('')+'</div>'+(block.note?'<div class="memory-note">'+block.note+'</div>':'')+'</figure>';
}
function learnBlocks(blocks){
 return blocks.map(block=>{
  if(typeof block==='string')return '<p>'+block+'</p>';
  if(block.h)return '<h3>'+block.h+'</h3>';
  if(block.p)return '<p>'+block.p+'</p>';
  if(block.list)return '<ul>'+block.list.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
  if(block.tip)return '<div class="tip"><b>Tip</b> '+block.tip+'</div>';
  if(block.warn)return '<div class="tip warn"><b>Watch out</b> '+block.warn+'</div>';
  if(block.memory)return memoryDiagram(block);
  if(block.code)return (block.caption?'<div class="code-caption">'+block.caption+'</div>':'')+staticCode(block.code)+(block.output?'<div class="code-caption">Output</div><pre class="code-output">'+escapeHTML(block.output)+'</pre>':'');
  if(block.table)return '<table class="table"><thead><tr>'+block.table[0].map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+block.table.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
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
 const hintHtml=hints.slice(0,shown).map((h,i)=>'<div class="hint"><b>Hint '+(i+1)+'</b> '+h+'</div>').join('');
 const solutionOpen=helpState.key===key&&helpState.solution;
 return '<div class="help">'+hintHtml+'<div class="help-actions">'+(shown<hints.length?'<button type="button" class="btn light" data-hint>'+(shown?'Another hint':'Show a hint')+'</button>':'')+
  (task.solution?(solutionOpen?'':'<button type="button" class="btn ghost" data-solution="'+(solved||struggling?'open':'ask')+'">Show '+(solved?'a model':'the')+' solution</button>'):'')+'</div>'+
  (solutionOpen?'<div class="solution"><div class="code-caption">Model solution</div>'+staticCode(task.solution)+'<p class="small">There’s nearly always more than one good answer. If yours passes every test, it’s right.</p></div>':'')+'</div>';
}
let helpState={key:null,hints:0,solution:false};
let lessonChoice=null; // {id,mode:'view'|'redo'} - how a completed lesson was opened this visit


/* The success banner, with where this lesson or challenge is on the mastery track. */
function successBanner(kind,task,already){
 return successBannerCore(kind,task,already)+XP.strip(kind,task,'<button type="button" class="btn light" '+(kind==='lesson'?'data-lesson-redo':'data-action="reset"')+'>Redo from scratch</button>');
}
function successBannerCore(kind,task,already){
 if(kind==='lesson'){
  const next=LESSONS[LESSONS.indexOf(task)+1];
  return '<div class="success"><b>✓ Lesson complete'+(already?'':'!')+'</b><span>'+(next?'Next: '+escapeHTML(next.title):'That’s the whole course. Time for some challenges.')+'</span>'+(next?'<a class="btn" href="#/lesson/'+next.id+'">Next lesson →</a>':'<a class="btn" href="#/challenges">Challenges →</a>')+'</div>';
 }
 const suggestion=CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id&&c.difficulty>=task.difficulty)||CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id);
 return '<div class="success"><b>✓ Solved'+(already?'':'!')+'</b><span>'+(suggestion?'Try next: '+escapeHTML(suggestion.title)+' (difficulty '+suggestion.difficulty+')':'You’ve solved every challenge!')+'</span>'+(suggestion?'<a class="btn" href="#/challenge/'+suggestion.id+'">Next challenge →</a>':'')+'</div>';
}

function cheatSheet(){
 return '<h2>Quick reference</h2>'+[
  ['Output & input','printf("%d %.2f %s %c\\n", n, x, word, letter);\nscanf("%d", &n);         // & before a variable\nscanf("%49s", word);     // no & for an array\nfgets(line, sizeof line, stdin);'],
  ['Variables','int count = 3;\ndouble price = 2.5;\nchar letter = \'A\';\nchar name[20] = "Ada";\nbool ready = true;      // #include <stdbool.h>'],
  ['Decisions','if (x > 5) { … }\nelse if (x == 5) { … }\nelse { … }\n\nswitch (choice) {\n    case 1: … break;\n    default: …\n}'],
  ['Loops','for (int i = 0; i < 10; i++) { … }\nwhile (running) { … }\ndo { … } while (again);'],
  ['Functions','int square(int n) {\n    return n * n;\n}\nvoid swap(int *a, int *b);'],
  ['Pointers','int x = 5;\nint *p = &x;   // p holds x’s address\n*p = 7;        // changes x\narr[i] == *(arr + i)'],
  ['Memory','int *nums = malloc(n * sizeof *nums);\nif (nums == NULL) { … }\n…\nfree(nums);'],
  ['Strings','strlen(s)      strcpy(dest, src)\nstrcmp(a, b) == 0   // equal\nstrcat(dest, src)\nsnprintf(buf, sizeof buf, "%d", n);'],
  ['Structs','typedef struct {\n    char name[20];\n    int age;\n} Person;\nPerson p = {"Ada", 36};\nPerson *ptr = &p;  ptr->age++;']
 ].map(([title,code])=>'<div class="code-caption">'+title+'</div>'+staticCode(code)).join('');
}

/* =========================================================================
 * Rendering and events
 * ========================================================================= */
let lastRoute='';
function render(){
 const {page,id}=currentRoute();
 const routeKey=page+'/'+(id||'');
 const routeChanged=routeKey!==lastRoute;
 if(routeChanged){lessonChoice=null;helpState={key:null,hints:0,solution:false};lastRoute=routeKey;}
 if(Compiler.busy)Compiler.stop();
 if(page==='lesson')Pages.lesson(id);
 else if(page==='challenge')Pages.challenge(id);
 else if(Pages[page]&&!['completed','refreshHelp'].includes(page))Pages[page]();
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
 if(data.randomChallenge!==undefined){const pool=filteredChallenges().filter(c=>!challengeSolved(c.id));const pick=(pool.length?pool:CHALLENGES)[Math.floor(Math.random()*(pool.length||CHALLENGES.length))];navigate('challenge/'+pick.id);return;}
 if(data.hint!==undefined){const key=Workspace.kind+':'+Workspace.task.id;if(helpState.key!==key)helpState={key,hints:0,solution:false};helpState.hints++;Pages.refreshHelp();return;}
 if(data.solution){
  if(data.solution==='ask'&&!confirm('See the solution now? You’ll learn more if you try a bit longer or use a hint first.'))return;
  const key=Workspace.kind+':'+Workspace.task.id;if(helpState.key!==key)helpState={key,hints:0,solution:false};helpState.solution=true;Pages.refreshHelp();return;
 }
 if(data.resetProgress!==undefined){if(confirm('Reset all C Lab progress and saved code?')){progress=freshProgress();XP.ensure();persist();Pages.progress();}}
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='lesson-search'){lessonQuery=el.value;$('#lesson-catalogue').innerHTML=lessonCatalogue();}
 if(el.id==='challenge-search'){challengeFilters.query=el.value;$('#challenge-grid').innerHTML=challengeCards();}
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.id==='challenge-tag'){challengeFilters.tag=el.value;$('#challenge-grid').innerHTML=challengeCards();}
 if(el.id==='challenge-status'){challengeFilters.status=el.value;$('#challenge-grid').innerHTML=challengeCards();}
 if(el.id==='challenge-sort'){challengeFilters.sort=el.value;$('#challenge-grid').innerHTML=challengeCards();}
});

Account.start({key:STORAGE_KEY,home:false,merge:mergeProgress,
 onSync:ok=>{storageOK=ok;},
 onSignOut:()=>{Compiler.stop();},
 onReady:data=>{progress={...freshProgress(),...(data||{})};XP.ensure();$('#app').innerHTML='';render();}
});

/* Exposed for automated checks of the course content. */
window.CLabApp={Compiler,wrapTests,LESSONS,CHALLENGES};
})();
