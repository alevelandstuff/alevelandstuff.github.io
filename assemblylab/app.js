/*
 * Assembly Lab — lessons, challenges and a playground for the AQA assembly language.
 * Same layout as C# Lab (it shares /csharplab/csharplab.css). Programs run in the
 * simulator in simulator.js. Content is in lessons.js and challenges.js.
 */
(function(){
'use strict';

const Sim=window.AsmSimulator;
const UNITS=window.ASM_UNITS||[];
const LESSONS=window.ASM_LESSONS||[];
const CHALLENGES=window.ASM_CHALLENGES||[];
const STORAGE_KEY='assembly-lab-v1';
const LEVELS=['Beginner','Intermediate'];

const $=selector=>document.querySelector(selector);
const escapeHTML=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const binary=value=>Number(value||0).toString(2).padStart(8,'0');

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
 * Syntax highlighting
 * ========================================================================= */
function highlightLine(line,{active=false,error=false}={}){
 const commentStart=Sim.findCommentStart(line);
 let code=commentStart<0?line:line.slice(0,commentStart);
 const comment=commentStart<0?'':line.slice(commentStart);
 let html='';
 const labelMatch=/^(\s*)([A-Za-z_]\w*)(\s*:)/.exec(code);
 if(labelMatch){html+=escapeHTML(labelMatch[1])+'<span class="tk-label">'+escapeHTML(labelMatch[2])+'</span>'+escapeHTML(labelMatch[3]);code=code.slice(labelMatch[0].length);}
 let seenMnemonic=false,isBranch=false;
 html+=code.replace(/(\s+|,|[^\s,]+)/g,token=>{
  if(/^\s+$/.test(token)||token===',')return escapeHTML(token);
  if(!seenMnemonic){seenMnemonic=true;const upper=token.toUpperCase();isBranch=/^B(EQ|NE|GT|LT)?$/.test(upper);return Sim.INSTRUCTION_FORMS[upper]?'<span class="tk-op">'+escapeHTML(token)+'</span>':'<span class="tk-bad">'+escapeHTML(token)+'</span>';}
  if(/^R\d+$/i.test(token))return '<span class="tk-reg">'+escapeHTML(token)+'</span>';
  if(/^#\d+$/.test(token))return '<span class="tk-imm">'+escapeHTML(token)+'</span>';
  if(/^\d+$/.test(token))return '<span class="tk-addr">'+escapeHTML(token)+'</span>';
  if(isBranch)return '<span class="tk-label">'+escapeHTML(token)+'</span>';
  return escapeHTML(token);
 });
 if(comment)html+='<span class="tk-comment">'+escapeHTML(comment)+'</span>';
 return '<span class="code-line'+(active?' active':'')+(error?' error':'')+'">'+(html||' ')+'</span>';
}
function staticCode(source){return '<pre class="code-block asm-static"><code>'+source.replace(/\n$/,'').split('\n').map(line=>highlightLine(line)).join('')+'</code></pre>';}

/* =========================================================================
 * Code editor: a textarea over a highlighted copy of its text
 * ========================================================================= */
const Editor=(()=>{
 let errorLines=new Set(),activeLine=null,escapePressed=false;
 const input=()=>$('#code-input');
 function markup(code,fileName){
  return '<div class="editor"><pre class="editor-gutter" id="editor-gutter" aria-hidden="true"></pre><div class="editor-code"><pre class="editor-highlight" id="editor-highlight" aria-hidden="true"></pre><textarea id="code-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="'+escapeHTML(fileName)+' assembly editor. Tab indents; press Escape then Tab to leave the editor.">'+escapeHTML(code)+'</textarea></div></div>';
 }
 function refresh(){
  const area=input();if(!area)return;
  const lines=area.value.split('\n');
  $('#editor-highlight').innerHTML=lines.map((line,i)=>highlightLine(line,{active:activeLine===i+1,error:errorLines.has(i+1)})).join('');
  $('#editor-gutter').innerHTML=lines.map((_,i)=>'<span class="'+(errorLines.has(i+1)?'error':'')+(activeLine===i+1?' active':'')+'">'+(i+1)+'</span>').join('');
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
   transformLines(area,lines=>{const all=lines.filter(l=>l.trim()).every(l=>/^\s*\/\//.test(l));return lines.map(l=>!l.trim()?l:all?l.replace(/^(\s*)\/\/ ?/,'$1'):l.replace(/^(\s*)/,'$1// '));});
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
  if(event.key==='Enter'&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
   // Keep the indentation; after a label line, indent the instruction underneath it.
   const value=area.value,position=area.selectionStart,lineStart=value.lastIndexOf('\n',position-1)+1;
   const before=value.slice(lineStart,position),indent=/^\s*/.exec(before)[0];
   const afterLabel=/^\s*[A-Za-z_]\w*\s*:\s*$/.test(before);
   event.preventDefault();
   insert('\n'+(afterLabel?'    ':indent));
  }
 }
 function mount(onChange){
  errorLines=new Set();activeLine=null;
  const area=input();if(!area)return;
  refresh();
  area.addEventListener('scroll',syncScroll);
  area.addEventListener('keydown',onKeyDown);
  area.addEventListener('input',()=>{errorLines=new Set();activeLine=null;refresh();onChange?.(area.value);});
 }
 return {markup,mount,refresh,
  get value(){return input()?.value??'';},
  set value(text){const area=input();if(area){area.value=text;refresh();}},
  setErrors(lines){errorLines=new Set(lines);refresh();},
  setActive(line){activeLine=line;refresh();}};
})();

/* =========================================================================
 * Output console and machine state
 * ========================================================================= */
const Output={
 lines:[],
 clear(){this.lines=[];this.render();},
 add(text,kind=''){this.lines.push({text:String(text),kind});if(this.lines.length>500)this.lines.splice(0,this.lines.length-500);this.render();},
 render(){
  const el=$('#output');if(!el)return;
  el.innerHTML=this.lines.length?this.lines.map(l=>'<div class="'+l.kind+'">'+escapeHTML(l.text)+'</div>').join(''):'<div class="dim">Run traces your program on the first example. Step runs one instruction at a time. Submit checks every test, including hidden ones.</div>';
  el.scrollTop=el.scrollHeight;
 }
};

function describeInput(input){
 const parts=[];
 for(const [r,v] of Object.entries(input?.registers||{}))parts.push('R'+r+' = '+v);
 for(const [a,v] of Object.entries(input?.memory||{}))parts.push('['+a+'] = '+v);
 return parts.join(', ')||'nothing set';
}
function describeExpected(expected){
 const parts=[];
 for(const [r,v] of Object.entries(expected.registers||{}))parts.push('R'+r+' = '+v);
 for(const [a,v] of Object.entries(expected.memory||{}))parts.push('['+a+'] = '+v);
 return parts.join(', ');
}
function traceLine(record){return String(record.line).padStart(3)+' │ '+record.text.padEnd(22)+' '+record.effect;}

const Machine={
 render(machine,{input,expected}={}){
  const el=$('#machine');if(!el)return;
  const registers=machine?machine.registers:new Array(Sim.REGISTER_COUNT).fill(0).map((_,i)=>input?.registers?.[i]??0);
  const addresses=new Set();
  for(const a of Object.keys(input?.memory||{}))addresses.add(Number(a));
  for(const a of Object.keys(expected?.memory||{}))addresses.add(Number(a));
  if(machine)for(const a of Object.keys(machine.memory))addresses.add(Number(a));
  const changedRegisters=new Set(machine?.changed.registers||[]),changedMemory=new Set(machine?.changed.memory||[]);
  const status=!machine?'Not run yet':machine.status==='halted'?'Halted after '+machine.steps+' step'+(machine.steps===1?'':'s'):machine.status==='error'?'Stopped with an error':'Paused · next: line '+(machine.assembled.program[machine.programCounter]?.line??'–');
  const comparison=machine?.lastComparison?'Last CMP: '+machine.lastComparison.leftName+' ('+machine.lastComparison.left+') vs '+machine.lastComparison.rightName+' ('+machine.lastComparison.right+')':'';
  el.innerHTML='<div class="machine-head"><h3>Machine state</h3><span>'+escapeHTML(status)+'</span></div>'+(comparison?'<div class="machine-compare">'+escapeHTML(comparison)+'</div>':'')+
   '<div class="cells">'+registers.map((v,i)=>'<div class="cell'+(changedRegisters.has(i)?' changed':'')+(v?'':' zero')+'"><span>R'+i+'</span><b>'+v+'</b><small>'+binary(v)+'</small></div>').join('')+'</div>'+
   '<div class="machine-subhead">Memory</div><div class="cells">'+([...addresses].sort((a,b)=>a-b).map(a=>{const v=machine?machine.memory[a]:input?.memory?.[a];return '<div class="cell'+(changedMemory.has(a)?' changed':'')+'"><span>['+a+']</span><b>'+(v===undefined?'–':v)+'</b><small>'+(v===undefined?'empty':binary(v))+'</small></div>';}).join('')||'<p class="small">No memory used yet.</p>')+'</div>';
 }
};

/* =========================================================================
 * Workspace (editor + toolbar + output + machine) for lessons, challenges and the playground
 * ========================================================================= */
const PLAYGROUND_STARTER='// A place to try anything. Set starting values below, then Run or Step.\n// This example adds the numbers at addresses 100 and 101.\n\n    LDR R0, 100\n    LDR R1, 101\n    ADD R2, R0, R1\n    STR R2, 102\n    HALT\n';
const PLAYGROUND_INPUT='[100] = 12, [101] = 30';

/* Parses "R0 = 5, [100] = 7" into a simulator input. */
function parseStartingValues(text){
 const input={registers:{},memory:{}},problems=[];
 for(const part of text.split(/[,;\n]/).map(p=>p.trim()).filter(Boolean)){
  const register=/^R(\d+)\s*=\s*(\d+)$/i.exec(part),memory=/^\[?(\d+)\]?\s*=\s*(\d+)$/.exec(part);
  if(register&&Number(register[1])<=12&&Number(register[2])<=255)input.registers[register[1]]=Number(register[2]);
  else if(memory&&Number(memory[1])<=255&&Number(memory[2])<=255)input.memory[memory[1]]=Number(memory[2]);
  else problems.push(part);
 }
 return {input,problems};
}

const Workspace=(()=>{
 let task=null,kind=null,stepping=null;
 const codeKey=()=>kind==='playground'?'playground':kind+':'+task.id;
 const savedCode=()=>kind==='playground'?(progress.playground??PLAYGROUND_STARTER):(progress.code[codeKey()]??task.starter??Sim.STARTER);
 function sampleInput(){
  if(kind==='playground'){const {input}=parseStartingValues($('#starting-values')?.value||'');return input;}
  return (task.tests||[{}])[0];
 }
 const sampleExpected=()=>kind==='playground'?null:task.expect(sampleInput());
 function markup(forTask,forKind,fileName){
  task=forTask;kind=forKind;stepping=null;
  return '<section class="workspace" aria-label="Code editor and machine"><div class="terminal"><div class="terminal-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="file-name">'+escapeHTML(fileName)+'</span><span class="compiler-status ready"><i></i><span>AQA instruction set</span></span></div>'+
   Editor.markup(savedCode(),fileName)+
   '<div class="toolbar"><button type="button" class="tool-run" data-action="run" title="Run on the first example (Ctrl+Enter)">▶ Run</button><button type="button" data-action="step" title="Run one instruction at a time">Step</button>'+(kind==='playground'?'':'<button type="button" class="tool-submit" data-action="submit" title="Check every test, including hidden ones (Ctrl+Shift+Enter)">✓ Submit</button>')+'<span class="toolbar-gap"></span><button type="button" class="tool-quiet" data-action="reset">Reset code</button></div>'+
   (kind==='playground'?'<div class="stdin starting-values"><label for="starting-values">Starting values <span>eg <code>[100] = 5, R0 = 3</code></span></label><input id="starting-values" spellcheck="false" value="'+escapeHTML(progress.playgroundInput??PLAYGROUND_INPUT)+'"></div>':'')+
   '<div class="output" id="output" role="log" aria-live="polite" aria-label="Output"></div></div><div class="machine" id="machine"></div></section>';
 }
 function mount(){
  Editor.mount(code=>{
   if(kind==='playground')progress.playground=code;else progress.code[codeKey()]=code;
   persist();
   if(stepping){stepping=null;Output.add('Code changed: stepping stopped.','dim');}
  });
  $('#starting-values')?.addEventListener('input',event=>{progress.playgroundInput=event.target.value;persist();stepping=null;Machine.render(null,{input:sampleInput()});});
  Output.clear();
  Machine.render(null,{input:sampleInput(),expected:sampleExpected()});
 }
 function assembleOrReport(source){
  const assembled=Sim.assemble(source);
  Editor.setErrors(assembled.errors.map(e=>e.line));
  if(assembled.errors.length){
   Output.add('✘ Your code didn’t assemble. Fix '+(assembled.errors.length===1?'this':'these')+' first:','err');
   for(const e of assembled.errors.slice(0,6))Output.add('  Line '+e.line+': '+e.message,'err');
   return null;
  }
  return assembled;
 }
 function checkStartingValues(){
  if(kind!=='playground')return true;
  const {problems}=parseStartingValues($('#starting-values')?.value||'');
  if(problems.length){Output.add('Couldn’t read these starting values: '+problems.join(', ')+'. Write them like [100] = 5 or R0 = 3 (values 0–255).','err');return false;}
  return true;
 }

 function action(name){
  if(!task&&kind!=='playground')return;
  if(name==='reset'){
   if(!confirm('Replace your code with the starting code? Your current code will be lost.'))return;
   if(kind==='playground')progress.playground=null;else delete progress.code[codeKey()];
   persist();stepping=null;Editor.value=savedCode();Output.clear();Machine.render(null,{input:sampleInput(),expected:sampleExpected()});return;
  }
  const source=Editor.value;
  if(name==='run'){
   stepping=null;Output.clear();
   const input=sampleInput();
   Output.add('$ run   (start with '+describeInput(input)+')','cmd');
   if(!checkStartingValues())return;
   const assembled=assembleOrReport(source);if(!assembled){Machine.render(null,{input});return;}
   const machine=Sim.createMachine(assembled,input);
   const trace=Sim.runToEnd(machine,80);
   for(const record of trace)Output.add(traceLine(record),'trace');
   if(machine.steps>trace.length)Output.add('    … '+(machine.steps-trace.length)+' more steps','dim');
   for(const w of machine.warnings)Output.add('  ⚠ '+w,'warn');
   if(machine.status==='error')Output.add('✘ '+machine.error,'err');
   else{
    Output.add('Halted after '+machine.steps+' step'+(machine.steps===1?'':'s')+'.','ok');
    if(kind!=='playground'){
     const mismatches=Sim.checkExpected(machine,sampleExpected());
     Output.add(mismatches.length?'This example should finish with '+describeExpected(sampleExpected())+'. '+mismatches.map(m=>m.place+' is '+m.actual).join(', ')+'.':'✔ That matches this example. Press Submit to check every case.',mismatches.length?'warn':'ok');
    }
   }
   Editor.setActive(null);Machine.render(machine,{input,expected:sampleExpected()});
   return;
  }
  if(name==='step'){
   if(!stepping||stepping.status==='halted'||stepping.status==='error'){
    Output.clear();const input=sampleInput();
    Output.add('$ step   (start with '+describeInput(input)+')','cmd');
    if(!checkStartingValues())return;
    const assembled=assembleOrReport(source);if(!assembled){stepping=null;return;}
    stepping=Sim.createMachine(assembled,input);
    Output.add('Ready. The highlighted line runs next. Press Step again.','dim');
    Editor.setActive(assembled.program[0]?.line??null);Machine.render(stepping,{input,expected:sampleExpected()});
    return;
   }
   const machine=stepping,warningsBefore=machine.warnings.length;
   const record=Sim.step(machine);
   if(record)Output.add(traceLine(record),'trace');
   for(const w of machine.warnings.slice(warningsBefore))Output.add('  ⚠ '+w,'warn');
   if(machine.status==='error')Output.add('✘ '+machine.error,'err');
   if(machine.status==='halted'){
    if(kind==='playground')Output.add('Halted.','ok');
    else{const mismatches=Sim.checkExpected(machine,sampleExpected());Output.add('Halted.'+(mismatches.length?' This example should finish with '+describeExpected(sampleExpected())+'.':' ✔ Matches this example.'),mismatches.length?'warn':'ok');}
   }
   const done=machine.status==='halted'||machine.status==='error';
   Editor.setActive(done?null:machine.assembled.program[machine.programCounter]?.line??null);
   Machine.render(machine,{input:sampleInput(),expected:sampleExpected()});
   if(done)stepping=null;
   return;
  }
  if(name==='submit'&&kind!=='playground'){
   stepping=null;Output.clear();Editor.setActive(null);Output.add('$ submit   (every test, including hidden ones)','cmd');
   const assembled=assembleOrReport(source);if(!assembled)return;
   const outcome=Sim.runTests(task,source);
   outcome.results.forEach(r=>{
    const label=(r.hidden?'Hidden test: ':'Test: ')+describeInput(r.input);
    if(r.passed){Output.add('✔ '+label,'ok');return;}
    Output.add('✘ '+label,'err');
    if(r.error)Output.add('    '+r.error,'err');
    else{Output.add('    expected: '+describeExpected(r.expected),'detail');Output.add('    got:      '+r.mismatches.map(m=>m.place+' = '+m.actual).join(', '),'detail');}
   });
   for(const rule of outcome.rules)Output.add('✘ '+rule,'err');
   const passed=outcome.results.filter(r=>r.passed).length;
   Output.add(passed+' of '+outcome.results.length+' tests passed'+(outcome.rules.length?' · '+outcome.rules.length+' rule'+(outcome.rules.length===1?'':'s')+' not met':'')+'.',outcome.passed?'ok':'warn');
   const shown=outcome.results.find(r=>!r.passed)||outcome.results[0];
   const machine=Sim.createMachine(assembled,shown.input);Sim.runToEnd(machine);Machine.render(machine,{input:shown.input,expected:shown.expected});
   if(outcome.passed)Pages.completed(kind,task,assembled);
   else{progress.failedSubmits[codeKey()]=(progress.failedSubmits[codeKey()]||0)+1;persist();Pages.refreshHelp();}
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
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'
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
  $('#app').innerHTML='<div class="shell"><header class="topbar"><a class="brand" href="/" aria-label="All labs"><span class="brand-icon">'+icon('chip')+'</span><span>Assembly Lab</span></a><div class="top-right" id="top-right"></div></header><aside class="sidebar"><nav class="nav" aria-label="Main navigation">'+NAV.map(([id,ic,label,short])=>'<a href="#/'+id+'" data-nav="'+id+'">'+icon(ic)+'<span class="nav-long">'+label+'</span><span class="nav-short" aria-hidden="true">'+short+'</span></a>').join('')+'</nav>'+XP.cardSlot+'</aside><main class="main"><div class="content" id="content"></div></main></div>';
 }
 $('#top-right').innerHTML=XP.pillSlot+Account.markup()+'<a class="small-link" href="https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517/specification" target="_blank" rel="noopener">AQA specification ↗</a>';
 XP.renderCard();
 document.querySelectorAll('.nav [data-nav]').forEach(a=>{const on=a.dataset.nav===activePage;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const contentArea=$('#content');
 swapView(contentArea,()=>{contentArea.innerHTML=content+'<footer class="footer">Uses only the AQA A-level Paper 2 instruction set. Registers and memory hold 8-bit values (0–255) in this simulator.'+(!storageOK?' · Your latest progress couldn’t be saved. It will try again as you keep going.':'')+'</footer>';},{key:routeRank()+'|'+(lessonChoice?lessonChoice.id+':'+lessonChoice.mode:''),rank:routeRank()});
}

let lessonQuery='',lessonLevel='All';
let challengeFilters={difficulties:new Set(),tag:'all',status:'all',query:'',sort:'difficulty'};
let helpState={key:null,hints:0,solution:false};
let lessonChoice=null; // {id,mode:'view'|'redo'} - how a completed lesson was opened this visit


const Pages={
 lessons(){
  document.title='Lessons · Assembly Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length;
  const resume=LESSONS.find(l=>l.id===progress.lastLesson)||LESSONS.find(l=>!lessonDone(l.id))||LESSONS[0];
  shell('<div class="page-intro"><div class="eyebrow">ASSEMBLY LAB · LESSONS</div><h1>Learn assembly by writing it.</h1><p>Everything AQA expects for A-level Paper 2, from your first instruction to exam-style programs. Every lesson is a coding task: read the idea, write the program, then run, step through and submit it. Open any lesson, in any order.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+done+' / '+LESSONS.length+'</b><span>lessons complete</span>'+progressBar(done,LESSONS.length)+'</div><a class="btn" href="#/lesson/'+resume.id+'">'+(done?'Continue: ':'Start: ')+escapeHTML(resume.title)+' →</a></div>'+
   XP.explainer()+'<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="Search lessons, eg LDR, loops, AND" value="'+escapeHTML(lessonQuery)+'" aria-label="Search lessons"></label><div class="chips" role="group" aria-label="Level">'+['All',...LEVELS].map(level=>'<button type="button" class="chip'+(lessonLevel===level?' on':'')+'" data-lesson-level="'+level+'" aria-pressed="'+(lessonLevel===level)+'">'+level+'</button>').join('')+'</div></div>'+
   '<div id="lesson-catalogue">'+lessonCatalogue()+'</div>'+scopeCard()+referenceCard(false),'lessons');
 },
 lesson(id){
  const lesson=LESSONS.find(l=>l.id===id);if(!lesson){navigate('lessons');return;}
  progress.lastLesson=id;persist();
  document.title=lesson.title+' · Assembly Lab';
  if(lessonDone(id)&&lessonChoice?.id!==id){lessonChooser(lesson);return;}
  const index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit),previous=LESSONS[index-1],next=LESSONS[index+1],done=lessonDone(id)&&lessonChoice?.mode!=='redo';
  shell('<div class="task-page"><div class="crumbs"><a href="#/lessons">← All lessons</a><span>Unit '+unit.id+' · '+escapeHTML(unit.title)+' · '+unit.level+'</span></div><div class="title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escapeHTML(lesson.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('lesson',lesson)+'</div>'+'</div>'+
   '<div class="task-layout lesson-layout"><div class="brief">'+TaskColumn.jumpButton+'<details class="learn"'+(done?'':' open')+'><summary><span class="label">The idea</span></summary><div class="learn-body">'+learnBlocks(lesson.learn)+'</div></details>'+
   referenceCard(false)+
   '<div class="pager">'+(previous?'<a class="btn light" href="#/lesson/'+previous.id+'">← '+escapeHTML(previous.title)+'</a>':'<span></span>')+(next?'<a class="btn light" href="#/lesson/'+next.id+'">'+escapeHTML(next.title)+' →</a>':'')+'</div></div><div class="task-side">'+
   '<article class="task-card'+(done?' solved':'')+'" id="task-card"><div class="label">Your task</div><div class="task-text">'+lesson.task+'</div>'+examplesTable(lesson)+'<div id="success-slot">'+(done?successBanner('lesson',lesson,true):'')+'</div><div id="help-slot">'+helpBlock('lesson',lesson)+'</div></article>'+
   Workspace.markup(lesson,'lesson','lesson-'+String(index+1).padStart(2,'0')+'.asm')+'</div></div></div>','lessons');
  Workspace.mount();
 },
 challenges(){
  document.title='Challenges · Assembly Lab';
  const solved=CHALLENGES.filter(c=>challengeSolved(c.id)).length,maxPoints=CHALLENGES.reduce((s,c)=>s+c.difficulty,0);
  const tags=[...new Set(CHALLENGES.flatMap(c=>c.tags))].sort();
  shell('<div class="page-intro"><div class="eyebrow">ASSEMBLY LAB · CHALLENGES</div><h1>'+CHALLENGES.length+' challenges. Pick any.</h1><p>Each one is rated from 1 (warm-up) to 10 (seriously hard), and every one can be solved with just the AQA instruction set. Your score is the total difficulty of everything you’ve solved, and the fewer instructions you use, the better. Solving one earns '+LabXP.CHALLENGE_XP_PER_DIFFICULTY+' XP per difficulty point, and solving it again on a later day earns half that as mastery XP.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+pointsEarned()+' / '+maxPoints+'</b><span>points · '+solved+' of '+CHALLENGES.length+' solved</span>'+progressBar(solved,CHALLENGES.length)+'</div><button type="button" class="btn" data-random-challenge>Surprise me →</button></div>'+
   '<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="challenge-search" type="search" placeholder="Search challenges" value="'+escapeHTML(challengeFilters.query)+'" aria-label="Search challenges"></label>'+
   '<select id="challenge-tag" aria-label="Topic"><option value="all">All topics</option>'+tags.map(t=>'<option value="'+t+'"'+(challengeFilters.tag===t?' selected':'')+'>'+escapeHTML(t)+'</option>').join('')+'</select>'+
   '<select id="challenge-status" aria-label="Status">'+[['all','Solved and unsolved'],['unsolved','Unsolved only'],['solved','Solved only']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.status===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
   '<select id="challenge-sort" aria-label="Sort">'+[['difficulty','Easiest first'],['hardest','Hardest first'],['title','A to Z']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.sort===v?' selected':'')+'>'+l+'</option>').join('')+'</select></div>'+
   '<div class="difficulty-filter" role="group" aria-label="Difficulty"><span>Difficulty</span>'+Array.from({length:10},(_,i)=>i+1).map(d=>'<button type="button" class="difficulty-chip d'+d+(challengeFilters.difficulties.has(d)?' on':'')+'" data-difficulty="'+d+'" aria-pressed="'+challengeFilters.difficulties.has(d)+'">'+d+'</button>').join('')+(challengeFilters.difficulties.size?'<button type="button" class="chip" data-difficulty="clear">Clear</button>':'')+'</div>'+
   '<div id="challenge-grid" class="challenge-grid">'+challengeCards()+'</div>','challenges');
 },
 challenge(id){
  const challenge=CHALLENGES.find(c=>c.id===id);if(!challenge){navigate('challenges');return;}
  document.title=challenge.title+' · Assembly Lab';
  const solved=challengeSolved(id);
  shell('<div class="task-page"><div class="crumbs"><a href="#/challenges">← All challenges</a></div><div class="title-row"><div><div class="eyebrow">CHALLENGE · '+challenge.tags.map(escapeHTML).join(' · ').toUpperCase()+'</div><h1>'+escapeHTML(challenge.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('challenge',challenge)+difficultyMeter(challenge.difficulty)+'</div></div>'+
   '<div class="task-layout"><div class="brief"><article class="task-card'+(solved?' solved':'')+'" id="task-card"><div class="label">The challenge</div><div class="task-text">'+challenge.task+'</div>'+examplesTable(challenge)+'<div id="success-slot">'+(solved?successBanner('challenge',challenge,true):'')+'</div><div id="help-slot">'+helpBlock('challenge',challenge)+'</div></article>'+referenceCard(true)+
   '<div class="pager">'+neighbourChallenges(challenge)+'</div></div>'+
   Workspace.markup(challenge,'challenge',challenge.id+'.asm')+'</div></div>','challenges');
  Workspace.mount();
 },
 playground(){
  document.title='Playground · Assembly Lab';
  shell('<div class="task-page"><div class="page-intro"><div class="eyebrow">ASSEMBLY LAB · PLAYGROUND</div><h1>Playground</h1><p>Write any program, set the starting memory and registers, then run it or step through it. Your code is saved automatically.</p></div><div class="playground-layout">'+Workspace.markup(null,'playground','playground.asm')+'<aside class="cheat-sheet">'+referenceCard(true)+'</aside></div></div>','playground');
  Workspace.mount();
 },
 progress(){
  document.title='Progress · Assembly Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length,solved=CHALLENGES.filter(c=>challengeSolved(c.id));
  const hardest=solved.reduce((m,c)=>Math.max(m,c.difficulty),0);
  const units=UNITS.map(u=>{const ls=LESSONS.filter(l=>l.unit===u.id),d=ls.filter(l=>lessonDone(l.id)).length;return '<div class="progress-row"><span><b>Unit '+u.id+': '+escapeHTML(u.title)+'</b><small>'+u.level+'</small></span>'+progressBar(d,ls.length)+'<span class="progress-count">'+d+' / '+ls.length+'</span></div>';}).join('');
  const bars=Array.from({length:10},(_,i)=>{const d=i+1,all=CHALLENGES.filter(c=>c.difficulty===d).length,s=solved.filter(c=>c.difficulty===d).length;return '<div class="difficulty-bar"><div class="difficulty-bar-track"><i class="d'+d+'" style="height:'+(all?100*s/all:0)+'%"></i></div><b>'+d+'</b><small>'+s+'/'+all+'</small></div>';}).join('');
  shell('<div class="page-intro"><div class="eyebrow">ASSEMBLY LAB · PROGRESS</div><h1>See how far you’ve come.</h1><p>Saved to your account, on every device.</p></div>'+
   XP.progressPanel((kind,task)=>'#/'+kind+'/'+task.id)+'<div class="stat-grid"><div class="stat"><b>'+done+' / '+LESSONS.length+'</b><span>Lessons complete</span></div><div class="stat"><b>'+solved.length+' / '+CHALLENGES.length+'</b><span>Challenges solved</span></div><div class="stat"><b>'+pointsEarned()+'</b><span>Challenge points</span></div><div class="stat"><b>'+(hardest||'–')+'</b><span>Hardest difficulty solved</span></div></div>'+
   '<section class="panel"><h2>Lessons by unit</h2>'+units+'</section><section class="panel"><h2>Challenges solved by difficulty</h2><div class="difficulty-bars">'+bars+'</div></section>'+
   '<section class="panel subtle"><p>Reset clears lesson completion, solved challenges, XP, mastery and all saved code in Assembly Lab.</p><button type="button" class="btn light" data-reset-progress>Reset Assembly Lab progress</button></section>','progress');
 },
 completed(kind,task,assembled){
  if(kind==='lesson'){
   const first=!lessonDone(task.id);progress.lessons[task.id]={done:true};persist();
   Output.add(first?'🎉 All tests passed. Lesson complete!':'All tests passed.','ok');
  }else{
   const record=progress.challenges[task.id]||{},first=!record.solved,count=assembled.program.length;
   const best=Math.min(record.bestInstructions||Infinity,count);
   progress.challenges[task.id]={solved:true,bestInstructions:best};persist();
   Output.add(first?'🎉 Challenge solved! +'+task.difficulty+' point'+(task.difficulty===1?'':'s')+'. Your program uses '+count+' instructions.':count<(record.bestInstructions||Infinity)?'🎉 New best: '+count+' instructions.':'Solved again in '+count+' instructions (best '+best+').','ok');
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
function difficultyMeter(difficulty){return '<div class="difficulty-meter" aria-label="Difficulty '+difficulty+' out of 10"><span>Difficulty</span><b class="d'+difficulty+'">'+difficulty+'</b><span class="pips">'+Array.from({length:10},(_,i)=>'<i class="'+(i<difficulty?'on d'+difficulty:'')+'"></i>').join('')+'</span></div>';}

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
 return list.length?list.map(c=>{const record=progress.challenges[c.id];return '<a class="challenge-card'+(record?.solved?' solved':'')+'" href="#/challenge/'+c.id+'"><span class="difficulty-badge d'+c.difficulty+'" title="Difficulty '+c.difficulty+' of 10">'+c.difficulty+'</span><span class="challenge-copy"><strong>'+escapeHTML(c.title)+'</strong><span class="tags">'+c.tags.map(t=>'<span>'+escapeHTML(t)+'</span>').join('')+'</span>'+(record?.solved?'<small class="best">Best: '+record.bestInstructions+' instructions</small>'+XP.dots('challenge',c.id):'')+'</span>'+(record?.solved?'<span class="solved-mark" aria-label="Solved">✓</span>':'')+'</a>';}).join(''):'<p class="empty">No challenges match these filters.</p>';
}
function neighbourChallenges(challenge){
 const sorted=[...CHALLENGES].sort((a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
 const i=sorted.indexOf(challenge),previous=sorted[i-1],next=sorted[i+1];
 return (previous?'<a class="btn light" href="#/challenge/'+previous.id+'">← '+escapeHTML(previous.title)+' ('+previous.difficulty+')</a>':'<span></span>')+(next?'<a class="btn light" href="#/challenge/'+next.id+'">'+escapeHTML(next.title)+' ('+next.difficulty+') →</a>':'');
}

function referenceTable(keys){return '<table class="asm-ref"><tbody>'+Sim.INSTRUCTION_REFERENCE.filter(r=>!keys||keys.includes(r[0])).map(r=>'<tr><td><code>'+escapeHTML(r[1])+'</code></td><td>'+escapeHTML(r[2])+'</td></tr>').join('')+'</tbody></table>';}
function referenceCard(open){
 return '<details class="ref-card"'+(open?' open':'')+'><summary>AQA instruction set <span>As printed in your Paper 2 exam</span></summary>'+referenceTable()+'<div class="ref-notes"><p><b>Labels:</b> an identifier followed by a colon (<code>loop:</code>). To branch to it, put the identifier after the branch instruction (<code>B loop</code>).</p><p><b>&lt;operand2&gt;</b> is <code>#n</code> (the decimal value n) or <code>Rm</code> (the value in register m).</p><p>General-purpose registers: <code>R0</code> to <code>R12</code>.</p></div></details>';
}
function scopeCard(){return '<section class="panel"><h2>What AQA expects</h2><ul class="scope-list"><li>Know the instruction set. You’re given the table in the exam, but you need to be fluent with it.</li><li>Tell <b>immediate</b> addressing (<code>#5</code>, the value itself) from <b>direct</b> addressing (<code>100</code>, the value at that address).</li><li>Read and trace short programs, including loops and branches.</li><li>Write short programs from a description or from pseudocode, with registers already assigned to variables.</li></ul><p class="small">That’s all this lab covers. There’s no indirect addressing, stack or interrupts, because AQA doesn’t ask for them in assembly questions.</p></section>';}
function examplesTable(task){
 const rows=(task.tests||[]).slice(0,4).map(input=>'<tr><td>'+escapeHTML(describeInput(input))+'</td><td>'+escapeHTML(describeExpected(task.expect(input)))+'</td></tr>').join('');
 return '<table class="asm-examples"><thead><tr><th>Start with</th><th>Finish with</th></tr></thead><tbody>'+rows+'</tbody></table><p class="small"><code>[100] = 5</code> means address 100 holds 5.'+((task.randomCount??4)?' Submit also runs hidden tests with random values.':'')+'</p>';
}
function learnBlocks(blocks){
 return blocks.map(block=>{
  if(block.p)return '<p>'+block.p+'</p>';
  if(block.list)return '<ul>'+block.list.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
  if(block.tip)return '<div class="tip"><b>Tip</b> '+block.tip+'</div>';
  if(block.reference)return referenceTable(block.reference);
  if(block.pseudo)return '<pre class="asm-pseudo">'+escapeHTML(block.pseudo)+'</pre>';
  if(block.compare)return '<div class="asm-compare">'+block.compare.map(([code,meaning])=>'<div><code>'+escapeHTML(code)+'</code><span>'+escapeHTML(meaning)+'</span></div>').join('')+'</div>';
  if(block.example){
   const example=block.example,lines=example.code.split('\n');
   return '<figure class="asm-example"><figcaption>'+escapeHTML(example.title)+'</figcaption>'+(example.memory?'<p class="small">'+escapeHTML(example.memory)+'</p>':'')+(example.pseudo?'<div class="code-caption">Pseudocode</div><pre class="asm-pseudo">'+escapeHTML(example.pseudo)+'</pre><div class="code-caption">Assembly</div>':'')+(example.bits?'<pre class="asm-pseudo asm-bits">'+escapeHTML(example.bits)+'</pre>':'')+'<div class="asm-walk">'+lines.map((line,i)=>'<div class="asm-walk-row"><span class="asm-walk-code">'+highlightLine(line)+'</span><span class="asm-walk-note">'+(example.notes?.[i]||'')+'</span></div>').join('')+'</div></figure>';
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
  (solutionOpen?'<div class="solution"><div class="code-caption">Model solution</div>'+staticCode(task.solution)+'<p class="small">There’s nearly always more than one good answer. If yours passes every test, it’s right.</p></div>':'')+'</div>';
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
 const record=progress.challenges[task.id];
 const suggestion=CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id&&c.difficulty>=task.difficulty)||CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id);
 return '<div class="success"><b>✓ Solved'+(already?'':'!')+'</b><span>'+(record?.bestInstructions?'Best: '+record.bestInstructions+' instructions. ':'')+(suggestion?'Try next: '+escapeHTML(suggestion.title)+' ('+suggestion.difficulty+')':'You’ve solved every challenge!')+'</span>'+(suggestion?'<a class="btn" href="#/challenge/'+suggestion.id+'">Next challenge →</a>':'')+'</div>';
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
 if(data.resetProgress!==undefined&&confirm('Reset all Assembly Lab progress and saved code?')){progress=freshProgress();XP.ensure();persist();Pages.progress();}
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
 onReady:data=>{progress={...freshProgress(),...(data||{})};XP.ensure();$('#app').innerHTML='';render();}
});
})();
