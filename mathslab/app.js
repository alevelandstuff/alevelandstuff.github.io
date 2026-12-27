/*
 * Maths Lab — Edexcel A level Mathematics (9MA0): lessons, practice for every question type, chapter tests,
 * mixed exam practice, Blitz (a 60-second game), flashcards for formulae that are NOT in the booklet,
 * the "Booklet or brain?" sorting game and the formula booklet itself.
 *
 * Content: course.js (units), chapters/*.js (lessons + question generators), booklet.js (official formulae).
 * Maths helpers, the answer parser and the checker live in engine.js (window.MX).
 * Progress is saved to the learner's account by /auth.js.
 */
(function(){
'use strict';

const UNITS=window.MATHS_UNITS,CHAPTERS=window.MATHS_CHAPTERS,BK=window.MATHS_BOOKLET,MX=window.MX;
const UNIT_ORDER=Object.fromEntries(UNITS.map((u,i)=>[u.id,i]));
CHAPTERS.sort((a,b)=>UNIT_ORDER[a.unit]-UNIT_ORDER[b.unit]||a.num-b.num);
const CH=Object.fromEntries(CHAPTERS.map(c=>[c.id,c]));
const STORAGE_KEY='maths-lab-v1';
const TEST_LENGTH=8,PASS_MARK=75,BLITZ_SECONDS=60;
const SPEC_URL='https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/mathematics-2017.html';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hashString=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const randomSeed=()=>Math.floor(Math.random()*2**31);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pct=(a,b)=>b?Math.round(100*a/b):0;

/* =========================================================================
 * Progress
 * ========================================================================= */
const fresh=()=>({v:1,xp:0,answered:0,correct:0,streak:{count:0,best:0,last:null},daily:{date:null,count:0},goal:10,
 lessons:{},types:{},tests:{},blitzBest:0,sortBest:0,cards:{},masteryXP:0,lessonMastery:{},last:null,sound:true,unit:'pure1'});
let progress=fresh(),storageOK=true;
function persist(){try{Account.save(progress);}catch{}}
function mergeProgress(cloud,local){
 const a={...fresh(),...cloud},b={...fresh(),...local};
 const types={...b.types};
 for(const [k,v] of Object.entries(a.types||{})){const w=types[k];types[k]=w?{m:Math.max(v.m||0,w.m||0),c:(v.c||0)+(w.c||0),w:(v.w||0)+(w.w||0)}:v;}
 const tests={...b.tests};for(const [k,v] of Object.entries(a.tests||{}))tests[k]=!tests[k]||v.best>=tests[k].best?v:tests[k];
 return {...b,...a,xp:Math.max(a.xp,b.xp),answered:Math.max(a.answered,b.answered),correct:Math.max(a.correct,b.correct),
  masteryXP:Math.max(a.masteryXP||0,b.masteryXP||0),lessonMastery:mergeLessonMastery(a.lessonMastery,b.lessonMastery),
  lessons:{...b.lessons,...a.lessons},types,tests,cards:{...b.cards,...a.cards},blitzBest:Math.max(a.blitzBest,b.blitzBest),sortBest:Math.max(a.sortBest,b.sortBest)};
}
function mergeLessonMastery(cloud={},local={}){
 const merged={...local};
 for(const [k,v] of Object.entries(cloud)){const w=merged[k];merged[k]=w?{days:Math.max(v.days||0,w.days||0),last:[v.last,w.last].filter(Boolean).sort().pop()||null}:v;}
 return merged;
}
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function todayCount(){return progress.daily.date===dayKey()?progress.daily.count:0;}
function currentStreak(){
 const last=progress.streak.last;if(!last)return 0;
 const y=new Date();y.setDate(y.getDate()-1);
 return last===dayKey()||last===dayKey(y)?progress.streak.count:0;
}
function touchStreak(){
 const today=dayKey();if(progress.streak.last===today)return;
 const y=new Date();y.setDate(y.getDate()-1);
 progress.streak.count=progress.streak.last===dayKey(y)?progress.streak.count+1:1;
 progress.streak.last=today;progress.streak.best=Math.max(progress.streak.best||0,progress.streak.count);
}
const typeKey=(chId,typeId)=>chId+':'+typeId;
const typeState=(chId,typeId)=>progress.types[typeKey(chId,typeId)]||{m:0,c:0,w:0};
function recordAnswer(chId,typeId,correct){
 const k=typeKey(chId,typeId),s={...typeState(chId,typeId)};
 if(correct){s.c++;s.m=Math.min(3,s.m+1);}else{s.w++;s.m=Math.max(0,s.m-1);}
 progress.types[k]=s;progress.answered++;
 if(correct){
  progress.correct++;touchStreak();
  if(progress.daily.date!==dayKey())progress.daily={date:dayKey(),count:0};
  progress.daily.count++;
  if(progress.daily.count===progress.goal){toast('Daily goal smashed! '+progress.goal+' correct today.');Confetti?.burst?.();}
 }
 progress.last=chId;persist();
}
function chapterMastery(ch){const n=ch.types.length;return n?ch.types.reduce((s,t)=>s+typeState(ch.id,t.id).m,0)/(3*n):0;}
/* Answer bars: green for correct, red for incorrect, neutral for not yet answered */
const answerLabel=(correct,incorrect)=>Math.round(correct)+' correct, '+Math.round(incorrect)+' incorrect';
function answerBarHTML(cls,correct,incorrect,total,label){
 const share=n=>total?100*n/total:0;
 return '<div class="'+cls+' answer-bar" role="img" aria-label="'+label+'" title="'+label+'"><i class="answer-correct" style="width:'+share(correct)+'%"></i><i class="answer-incorrect" style="width:'+share(incorrect)+'%"></i></div>';
}
function updateAnswerBar(bar,correct,incorrect,total){
 bar.querySelector('.answer-correct').style.width=(total?100*correct/total:0)+'%';
 bar.querySelector('.answer-incorrect').style.width=(total?100*incorrect/total:0)+'%';
 const label=answerLabel(correct,incorrect);bar.setAttribute('aria-label',label);bar.title=label;
}
/* Each question type is one equal slice of the chapter bar, split by how often it was answered correctly */
function chapterAnswerBar(ch,cls){
 let correct=0,incorrect=0,right=0,wrong=0;
 for(const type of ch.types){
  const {c,w}=typeState(ch.id,type.id);if(!(c+w))continue;
  correct+=c/(c+w);incorrect+=w/(c+w);right+=c;wrong+=w;
 }
 return answerBarHTML(cls,correct,incorrect,ch.types.length,answerLabel(right,wrong));
}
function chapterStars(ch){
 return (progress.lessons[ch.id]?1:0)+(ch.types.length&&ch.types.every(t=>typeState(ch.id,t.id).m>=2)?1:0)+((progress.tests[ch.id]?.best||0)>=PASS_MARK?1:0);
}
const starsHTML=n=>'<span class="stars" aria-label="'+n+' of 3 stars">'+[0,1,2].map(i=>'<span class="'+(i<n?'on':'')+'">★</span>').join('')+'</span>';
const dotsHTML=m=>'<span class="dots" aria-label="Mastery '+m+' of 3">'+[0,1,2].map(i=>'<i class="'+(i<m?'on':'')+'"></i>').join('')+'</span>';

/* Lesson mastery: marking a learned lesson as revised again, on a later day, earns half the lesson's XP as mastery XP.
   Each different day counts: 1 day Learned ●○○, 2 days Revised ●●○, 3 or more days Mastered ●●●. */
const LESSON_XP=20,LESSON_MASTERY_XP=LESSON_XP/2;
const LESSON_RANKS=['Not learned','Learned','Revised','Mastered'];
const lessonRecord=chId=>progress.lessonMastery[chId]||(progress.lessons[chId]?{days:1,last:null}:null);
const lessonRank=chId=>Math.min(3,lessonRecord(chId)?.days||0);
const lessonRevisableToday=chId=>{const r=lessonRecord(chId);return !!r&&r.last!==dayKey();};
function lessonBanner(ch){
 const learned=progress.lessons[ch.id],rank=lessonRank(ch.id),record=lessonRecord(ch.id);
 if(!learned)return '<div class="done-banner"><div><b>Finished the lesson?</b><div class="learn-note">Mark it as learned for your first star and '+LESSON_XP+' XP. Revise it again on later days for +'+LESSON_MASTERY_XP+' mastery XP each time.</div></div><div class="btn-row"><button type="button" class="btn good" data-learned>Mark as learned</button><a class="btn light" href="#/c/'+ch.id+'/practise">Start practising →</a></div></div>';
 const ready=lessonRevisableToday(ch.id);
 const note=ready?'Come back to it on a later day? Revise it, then mark it for <b>+'+LESSON_MASTERY_XP+' mastery XP</b>'+(rank<3?' and reach '+LESSON_RANKS[rank+1]:'')+'.'
  :(record.days>1?'Mastery XP earned for this lesson today. ':'')+'Revise it again tomorrow for <b>+'+LESSON_MASTERY_XP+' mastery XP</b>'+(rank<3?' and reach '+LESSON_RANKS[rank+1]:'')+'.';
 return '<div class="done-banner"><div><b class="lesson-rank">Lesson '+LESSON_RANKS[rank].toLowerCase()+' '+dotsHTML(rank)+'</b><div class="learn-note">'+note+' Keep practising every question type for your other stars.</div></div><div class="btn-row">'+(ready?'<button type="button" class="btn mastery" data-revised>Revised it again · +'+LESSON_MASTERY_XP+' mastery XP</button>':'')+'<a class="btn light" href="#/c/'+ch.id+'/practise">Start practising →</a></div></div>';
}
function reviseLesson(ch,anchor){
 if(!lessonRevisableToday(ch.id))return;
 const record={...lessonRecord(ch.id)};record.days++;record.last=dayKey();
 progress.lessonMastery[ch.id]=record;progress.masteryXP+=LESSON_MASTERY_XP;touchStreak();persist();
 addXP(LESSON_MASTERY_XP,anchor,'mastery XP');
 toast(record.days===3?'★ Lesson mastered: '+ch.title:'Lesson revised: now '+LESSON_RANKS[lessonRank(ch.id)].toLowerCase()+' '+'●'.repeat(lessonRank(ch.id))+'○'.repeat(3-lessonRank(ch.id)),record.days===3?'mastery':'');
}

/* XP and levels */
const LEVEL_TITLES=['Number Novice','Index Explorer','Surd Wrangler','Quadratic Cadet','Graph Sketcher','Circle Squarer','Binomial Builder','Trig Tamer','Vector Voyager','Derivative Diver','Integral Initiate','Log Legend','Series Sage','Parametric Pilot','Calculus Captain','Statistics Sleuth','Mechanics Maestro','Proof Pro','A* Contender','Maths Lab Legend'];
const xpFor=level=>50*level*(level-1);
function levelOf(xp){let L=1;while(xp>=xpFor(L+1))L++;const base=xpFor(L),next=xpFor(L+1);return {level:L,title:LEVEL_TITLES[Math.min(L-1,LEVEL_TITLES.length-1)],into:xp-base,need:next-base};}
function addXP(amount,anchor,label='XP'){
 amount=Math.max(0,Math.round(amount));if(!amount)return;
 const before=levelOf(progress.xp).level;progress.xp+=amount;persist();
 if(anchor){const r=anchor.getBoundingClientRect();const pop=document.createElement('div');pop.className='xp-pop'+(label==='XP'?'':' mastery');pop.textContent='+'+amount+' '+label;pop.style.left=(r.left+r.width/2)+'px';pop.style.top=(r.top-6)+'px';document.body.append(pop);setTimeout(()=>pop.remove(),1200);}
 const after=levelOf(progress.xp);
 if(after.level>before){Sound.level();toast('Level up! You’re now level '+after.level+': '+after.title,'level');Confetti?.burst?.();}
 updateSideCard();
}

/* =========================================================================
 * Sound effects (tiny WebAudio blips)
 * ========================================================================= */
const Sound=(()=>{
 let ctx=null;
 function tone(freq,start,dur,type='sine',gain=.07){
  if(!progress.sound)return;
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,ctx.currentTime+start);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+start+dur);o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+start);o.stop(ctx.currentTime+start+dur+.02);}catch{}
 }
 return {ok:()=>{tone(660,0,.12);tone(990,.08,.16);},no:()=>{tone(200,0,.22,'triangle',.06);},level:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.2));},tick:()=>tone(1200,0,.04,'square',.02)};
})();

/* =========================================================================
 * Rendering helpers
 * ========================================================================= */
function renderMath(el){
 if(!el||!window.renderMathInElement)return;
 try{window.renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,ignoredTags:['script','noscript','style','textarea','pre','code','input','option']});}catch(e){console.error(e);}
}
function katexInto(el,tex,display=false){
 if(!el)return;
 try{window.katex.render(tex,el,{throwOnError:false,displayMode:display});}catch{el.textContent=tex;}
}
function toast(text,kind=''){
 $('.toast')?.remove();
 const t=document.createElement('div');t.className='toast '+kind;t.setAttribute('role','status');t.textContent=text;document.body.append(t);
 setTimeout(()=>window.Motion?window.Motion.leave(t,{translate:'0 14px'}):t.remove(),3200);
}
const ICONS={
 map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 exam:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>',
 cards:'<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 6V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/>',
 book:'<path d="M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v15h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3zM12 6v15"/>',
 chart:'<path d="M4 4v16h17M8 15v-4M13 15V7M18 15v-6"/>',
 sigma:'<path d="M18 5H6l6 7-6 7h12"/>',
 integral:'<path d="M15 3c-2 0-3 1-3 3v12c0 2-1 3-3 3"/>',
 bars:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 motion:'<path d="M3 17c4-9 10-11 18-10"/><path d="m17 3 4 4-4 4"/>',
 sound:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
 mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 10 4 4m0-4-4 4"/>',
 flame:'<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 8 0 5 3 8 7 8z"/>'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[n]||ICONS.book)+'</svg>';

/* =========================================================================
 * Questions
 * ========================================================================= */
function buildQuestion(ch,type,seed){
 let q=null,err=null;
 for(let t=0;t<6&&!q;t++){try{q=type.gen(MX.rng(seed+t*7919));}catch(e){err=e;}}
 if(!q){console.error('Question generator failed',ch.id,type.id,err);q={q:'Sorry, this question couldn’t be made. Try the next one.',a:{type:'num',value:0},steps:[]};}
 const parts=q.parts||[{label:'',q:'',a:q.a}];
 return {ch,type,seed,text:q.q||'',parts,steps:q.steps||[],hint:q.hint||type.hint||'',fig:q.fig||'',
  marks:q.marks||type.marks||Math.max(1,parts.length),booklet:q.booklet||type.booklet||[]};
}
function answerHTML(a){
 if(a.show)return a.type==='mc'||a.type==='text'?a.show:'$'+a.show+'$';
 switch(a.type){
  case 'num':return '$'+MX.num(a.value,4)+'$'+(a.unit?' '+a.unit:'');
  case 'list':return '$'+a.values.map(v=>MX.num(v,4)).join(',\\ ')+'$';
  case 'point':return '$\\left('+a.values.map(v=>MX.num(v,4)).join(',\\ ')+'\\right)$';
  case 'points':return a.values.map(p=>'$('+p.map(v=>MX.num(v,4)).join(',\\ ')+')$').join(', ');
  case 'expr':try{return '$'+MX.toTex(MX.parse(a.expr,a.vars||['x']))+(a.plusC?' + c':'')+'$';}catch{return esc(a.expr);}
  case 'eq':return '$'+(a.showEq||a.expr+' = 0')+'$';
  case 'ineq':return '$'+MX.intervalTex(a.intervals,a.var||'x')+'$';
  case 'mc':return a.options[a.correct];
  case 'text':return esc(a.accept[0]);
 }
 return '';
}
const PLACEHOLDER={num:'e.g. 2.5, 3/4 or 2√3',list:'e.g. -2, 3',point:'(x, y)',points:'(x, y), (x, y)',expr:'e.g. 3x^2 - 2x + 1',eq:'e.g. y = 2x + 1',ineq:'e.g. x < -2 or x > 3',text:'Type a word'};
function bookletHelp(keys){
 keys=(keys||[]).filter(k=>BK.BOOKLET[k]);
 if(!keys.length)return '';
 return '<aside class="booklet-help" aria-label="Formulae from the official booklet"><div class="bh-label"><span>FROM THE FORMULA BOOKLET</span><a href="#/booklet">Open booklet ↗</a></div>'+
  keys.map(k=>{const f=BK.BOOKLET[k];return '<div class="booklet-formula"><span>$'+f.tex+'$</span><small>p. '+f.p+'</small></div>';}).join('')+'</aside>';
}
function stepsHTML(steps,hiddenFrom=Infinity){
 return '<ol class="steps">'+steps.map((s,i)=>'<li class="'+(i>=hiddenFrom?'hidden':'')+'"><b>'+s[0]+'</b>'+(s[1]||'')+'</li>').join('')+'</ol>';
}
const LABELS='abcdefgh';
const partName=(p,i,multi)=>p.label||(multi?'('+LABELS[i]+')':'');
function answersHTML(Q){const multi=Q.parts.length>1;return Q.parts.map((p,i)=>{const n=partName(p,i,multi);return (n?'<b>'+n+'</b> ':'')+answerHTML(p.a);}).join('<br>');}
/* Mounts a question card. opts: {mode:'practice'|'test', hints:true, attempts:2, onDone(result)} */
let mountedQuestions=0; // each new question slides in after the last one (motion.js)
function mountQuestion(container,Q,opts={}){
 const maxAttempts=opts.attempts??2,hints=opts.hints!==false;
 const st={attempt:0,done:false,hint:false,mc:{}};
 const multi=Q.parts.length>1;
 const partHTML=(p,i)=>{
  const label=p.label||(multi?'('+LABELS[i]+')':'');
  let input;
  if(p.a.type==='mc'){
   st.mcOrder=st.mcOrder||{};const order=p.a.fixed?p.a.options.map((_,k)=>k):shuffle(p.a.options.map((_,k)=>k));st.mcOrder[i]=order;
   input='<div class="mc" role="group">'+order.map(k=>'<button type="button" data-part="'+i+'" data-opt="'+k+'">'+p.a.options[k]+'</button>').join('')+'</div>';
  }else{
   input='<div class="answer-row">'+(p.a.pre?'<span class="pre">'+p.a.pre+'</span>':'')+'<input class="answer-input" data-part="'+i+'" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" aria-label="Answer'+(label?' '+label:'')+'" placeholder="'+esc(p.a.ph||PLACEHOLDER[p.a.type]||'')+'">'+(p.a.unit?'<span class="unit-label">'+p.a.unit+'</span>':'')+'</div><div class="preview" data-preview="'+i+'"></div>';
  }
  return '<div class="part" data-partbox="'+i+'">'+(label||p.q?'<div class="part-q">'+(label?'<span class="part-label">'+label+'</span>':'')+(p.q||'')+'</div>':'')+input+'</div>';
 };
 const anyText=Q.parts.some(p=>p.a.type!=='mc');
 swapView(container,()=>{container.innerHTML='<article class="qcard" aria-live="polite">'+
  '<div class="q-top"><span class="q-type">'+esc(Q.type.name)+'</span><span class="q-marks">['+Q.marks+' mark'+(Q.marks>1?'s':'')+']</span></div>'+
  '<div class="q-text">'+Q.text+'</div>'+(Q.fig||'')+bookletHelp(Q.booklet)+
  '<div class="parts">'+Q.parts.map(partHTML).join('')+'</div>'+
  (anyText?'<div class="keys" aria-label="Symbol keys">'+['√','π','^','(',')','/','θ','e','ln','≤','≥'].map(k=>'<button type="button" data-key="'+k+'">'+k+'</button>').join('')+'</div>':'')+
  '<div class="q-actions"><button type="button" class="btn" data-act="check">Check answer</button>'+(hints&&Q.hint?'<button type="button" class="btn light" data-act="hint">Hint</button>':'')+'<span class="spacer"></span>'+(opts.mode!=='test'?'<button type="button" class="btn ghost" data-act="reveal">Show solution</button>':'')+'</div>'+
  '<div class="q-extra"></div></article>';},{key:Q,rank:++mountedQuestions,initial:false});
 const card=container.querySelector('.qcard'),extra=card.querySelector('.q-extra');
 renderMath(card);
 let lastInput=card.querySelector('.answer-input');
 card.querySelectorAll('.answer-input').forEach(inp=>{
  inp.addEventListener('focus',()=>{lastInput=inp;});
  inp.addEventListener('input',()=>{inp.classList.remove('ok','no');updatePreview(inp);});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!st.done)check();}});
 });
 function updatePreview(inp){
  const i=+inp.dataset.part,box=card.querySelector('[data-preview="'+i+'"]'),spec=Q.parts[i].a,val=inp.value;
  if(!val.trim()){box.innerHTML='';return;}
  const tex=MX.preview(spec,val);
  if(tex){box.innerHTML='<span>Reads as: </span><span class="pv"></span>';katexInto(box.querySelector('.pv'),tex);}
  else box.innerHTML='<span class="err">Keep going… (I can’t read that yet)</span>';
 }
 card.addEventListener('click',e=>{
  const key=e.target.closest('[data-key]');
  if(key&&lastInput&&!st.done){
   const map={'√':'√(','ln':'ln(','e':'e^'};const ins=map[key.dataset.key]||key.dataset.key;
   const s=lastInput.selectionStart??lastInput.value.length,en=lastInput.selectionEnd??s;
   lastInput.value=lastInput.value.slice(0,s)+ins+lastInput.value.slice(en);lastInput.focus();lastInput.setSelectionRange(s+ins.length,s+ins.length);updatePreview(lastInput);return;
  }
  const opt=e.target.closest('[data-opt]');
  if(opt&&!st.done){
   const i=+opt.dataset.part;st.mc[i]=+opt.dataset.opt;
   card.querySelectorAll('[data-part="'+i+'"][data-opt]').forEach(b=>b.classList.toggle('sel',b===opt));
   card.querySelectorAll('[data-part="'+i+'"][data-opt]').forEach(b=>b.classList.remove('ok','no'));
   if(Q.parts.length===1)check();
   return;
  }
  const act=e.target.closest('[data-act]')?.dataset.act;
  if(act==='check')check();
  if(act==='hint'&&!st.done){st.hint=true;e.target.closest('[data-act]').remove();extra.insertAdjacentHTML('afterbegin','<div class="hint-box"><b>Hint.</b> '+Q.hint+'</div>');renderMath(extra);}
  if(act==='reveal'&&!st.done)finish(false,Q.parts.map(()=>false),true);
 });
 function check(){
  if(st.done)return;
  const results=Q.parts.map((p,i)=>{
   if(p.a.type==='mc')return st.mc[i]==null?{ok:false,empty:true,msg:'Pick an option.'}:MX.check(p.a,st.mc[i]);
   return MX.check(p.a,card.querySelector('.answer-input[data-part="'+i+'"]').value);
  });
  const blocking=results.find(r=>r.empty||r.parseError);
  if(blocking){showMsg(blocking.msg||'Check how you’ve typed that.');return;}
  const oks=results.map(r=>r.ok);
  Q.parts.forEach((p,i)=>mark(i,oks[i]));
  if(oks.every(Boolean)){finish(true,oks);return;}
  st.attempt++;
  if(st.attempt>=maxAttempts){finish(false,oks);return;}
  Sound.no();card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
  const msg=results.find(r=>!r.ok&&r.msg)?.msg;
  showMsg((multi?'Some parts aren’t right yet. ':'Not quite. ')+(msg?msg+' ':'')+'Have another go'+(hints&&Q.hint&&!st.hint?', or take a hint':'')+'.','no');
 }
 function mark(i,ok){
  const inp=card.querySelector('.answer-input[data-part="'+i+'"]');if(inp)inp.classList.toggle('ok',ok),inp.classList.toggle('no',!ok);
  if(Q.parts[i].a.type==='mc'&&st.mc[i]!=null)card.querySelector('[data-part="'+i+'"][data-opt="'+st.mc[i]+'"]')?.classList.add(ok?'ok':'no');
 }
 function showMsg(text,kind='info'){extra.querySelector('.feedback.transient')?.remove();extra.insertAdjacentHTML('beforeend','<div class="feedback transient '+kind+'">'+text+'</div>');}
 function finish(correct,oks,gaveUp=false){
  st.done=true;extra.querySelector('.feedback.transient')?.remove();
  card.querySelectorAll('.answer-input').forEach(i=>i.disabled=true);
  card.querySelector('[data-act="check"]')?.remove();card.querySelector('[data-act="hint"]')?.remove();card.querySelector('[data-act="reveal"]')?.remove();card.querySelector('.keys')?.remove();
  Q.parts.forEach((p,i)=>{if(p.a.type==='mc')card.querySelector('[data-part="'+i+'"][data-opt="'+p.a.correct+'"]')?.classList.add('ok');});
  if(correct)Sound.ok();else if(!gaveUp)Sound.no();
  const answers=answersHTML(Q);
  const head=correct?(st.attempt===0?pickOne(['Spot on!','Nailed it!','Correct!','Lovely work!','Exactly right!']):'Got there!'):gaveUp?'Here’s how it’s done':'Not this time';
  extra.insertAdjacentHTML('beforeend','<div class="feedback '+(correct?'ok':'no')+'"><h3>'+head+'</h3>'+(correct&&!multi?'':'<div>'+(correct?'':'Answer: ')+answers+'</div>')+'</div>'+
   (Q.steps.length?'<div class="solution"><h4>Worked solution</h4>'+stepsHTML(Q.steps)+'</div>':'')+'<div class="q-actions next-row"></div>');
  renderMath(extra);
  const partsCorrect=oks.filter(Boolean).length;
  opts.onDone?.({correct,firstTry:correct&&st.attempt===0,hintUsed:st.hint,gaveUp,partsCorrect,partsTotal:Q.parts.length,marks:Q.marks,anchor:card.querySelector('.feedback')});
 }
 setTimeout(()=>card.querySelector('.answer-input')?.focus({preventScroll:true}),30);
 return {card,next:(label,fn)=>{const row=extra.querySelector('.next-row');row.innerHTML='<button type="button" class="btn" data-next>'+label+' →</button>';const b=row.querySelector('[data-next]');b.addEventListener('click',fn);b.focus({preventScroll:true});}};
}
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
function xpFor_(r,combo=0){
 if(!r.correct)return r.partsCorrect?2*r.partsCorrect:0;
 let xp=8+2*r.marks;if(!r.firstTry)xp*=.5;if(r.hintUsed)xp*=.7;return Math.round(xp+Math.min(combo,5)*2);
}

/* =========================================================================
 * Shell and routing
 * ========================================================================= */
let route={},timers=[],cleanup=[];
function clearTimers(){timers.forEach(t=>clearInterval(t));timers=[];cleanup.forEach(f=>f());cleanup=[];}
function shell(){
 $('#app').innerHTML='<header class="topbar"><a class="lab-brand" href="/" aria-label="All labs"><span class="brand-icon" aria-hidden="true">∑</span><span>Maths Lab</span></a>'+
  '<div class="top-right">'+Account.markup()+'<button type="button" class="chip-btn" data-sound>'+icon(progress.sound?'sound':'mute')+'<span>'+(progress.sound?'Sound on':'Sound off')+'</span></button><a class="small-link" href="'+SPEC_URL+'" target="_blank" rel="noopener">Edexcel specification ↗</a></div></header>'+
  '<div class="layout"><nav class="sidebar" aria-label="Maths Lab"><div class="nav">'+
  [['#/','map','Course'],['#/mixed','exam','Exam practice'],['#/blitz','bolt','Blitz'],['#/cards','cards','Flashcards'],['#/booklet','book','Formula booklet'],['#/progress','chart','Progress']].map(([h,i,l])=>'<a href="'+h+'" data-nav="'+h+'">'+icon(i)+'<span>'+l+'</span></a>').join('')+
  '</div><div class="side-card" id="side-card"></div></nav><main class="main"><div class="content" id="content"></div></main></div>';
 updateSideCard();
}
function updateSideCard(){
 const el=$('#side-card');if(!el)return;const L=levelOf(progress.xp);
 el.innerHTML='<div class="lvl">Level '+L.level+'</div><b>'+L.title+'</b><div class="xpbar"><i style="width:'+pct(L.into,L.need)+'%"></i></div><small><span>'+L.into+' / '+L.need+' XP</span><span>🔥 '+currentStreak()+' day'+(currentStreak()===1?'':'s')+'</span></small>';
}
function setContent(html){
 const c=$('#content');
 swapView(c,()=>{c.innerHTML=html+'<footer class="footer">Independent of Pearson Edexcel. Formulae shown in questions come only from the official <a href="#/booklet">formula booklet</a>.'+(storageOK?'':' · Your latest progress couldn’t be saved yet; it will retry.')+'</footer>';
 renderMath(c);window.scrollTo(0,0);},{key:location.hash.replace(/^#\/?/,''),rank:routeRank(route)});
 $$('.nav a').forEach(a=>{const h=a.dataset.nav;const on=h==='#/'?(route.name==='home'||route.name==='chapter'):location.hash.startsWith(h)||(h==='#/cards'&&route.name==='sort');a.classList.toggle('active',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
 return c;
}
const swapView=(element,update,options)=>window.Motion?window.Motion.swap(element,update,options):update();
// Slide direction follows the sidebar and the chapter order: further along slides in from the right (motion.js).
function routeRank(r){
 let rank=['home','chapter','mixed','blitz','cards','sort','ref','booklet','progress'].indexOf(r.name)*1e6;
 if(r.name==='home')rank+=Math.max(0,UNITS.findIndex(u=>u.id===(r.unit||progress.unit)));
 if(r.name==='chapter')rank+=1000*(1+CHAPTERS.indexOf(r.ch))+100*['learn','practise','test'].indexOf(r.tab)+(r.type?1+r.ch.types.findIndex(t=>t.id===r.type):0);
 return rank;
}
function parseRoute(){
 const parts=(location.hash.replace(/^#\/?/,'')||'').split('/').filter(Boolean);
 if(!parts.length)return {name:'home'};
 if(parts[0]==='u')return {name:'home',unit:parts[1]};
 if(parts[0]==='c'&&CH[parts[1]])return {name:'chapter',ch:CH[parts[1]],tab:parts[2]||'learn',type:parts[3]};
 if(['mixed','blitz','cards','sort','booklet','progress'].includes(parts[0]))return {name:parts[0]};
 return {name:'home'};
}
function render(){
 clearTimers();route=parseRoute();
 /* Each page gets a fresh #content, so click handlers from pages visited earlier can't fire again
    (they used to pile up: marking one lesson as learned also marked every lesson visited before it). */
 if(!$('#content'))shell();else{const old=$('#content'),fresh=old.cloneNode(false);window.Motion?.handOver(old,fresh);old.replaceWith(fresh);}
 const views={home:viewHome,chapter:viewChapter,mixed:viewMixed,blitz:viewBlitz,cards:viewCards,sort:viewSort,booklet:viewBooklet,progress:viewProgress};
 (views[route.name]||viewHome)();
 document.title=(route.name==='chapter'?route.ch.title+' · ':'')+'Maths Lab — Edexcel A level Maths';
}
window.addEventListener('hashchange',render);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-sound]')){progress.sound=!progress.sound;persist();const b=$('[data-sound]');b.innerHTML=icon(progress.sound?'sound':'mute')+'<span>'+(progress.sound?'Sound on':'Sound off')+'</span>';if(progress.sound)Sound.ok();}
});

/* =========================================================================
 * Home: course map
 * ========================================================================= */
function ring(value,total){
 const r=26,c=2*Math.PI*r,f=Math.min(1,total?value/total:0);
 return '<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="'+r+'"/><circle class="fg" cx="32" cy="32" r="'+r+'" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-f))+'" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle">'+value+'</text></svg>';
}
function viewHome(){
 const unitId=route.unit&&UNIT_ORDER[route.unit]!=null?route.unit:(progress.unit||'pure1');
 if(route.unit&&progress.unit!==unitId){progress.unit=unitId;persist();}
 const unit=UNITS.find(u=>u.id===unitId)||UNITS[0];
 const L=levelOf(progress.xp),last=CH[progress.last],first=CHAPTERS.find(c=>c.unit===unit.id)||CHAPTERS[0];
 const greeting=progress.answered?'Welcome back, '+L.title.toLowerCase()+'.':'Let’s learn some maths.';
 const chapters=CHAPTERS.filter(c=>c.unit===unit.id);
 const unitCard=ch=>{
  const stars=chapterStars(ch),m=chapterMastery(ch);
  return '<a class="ch-card'+(stars===3?' done':'')+'" href="#/c/'+ch.id+'"><span class="ch-year">'+(ch.year===1?'YEAR 1':'YEAR 2')+'</span><span class="ch-num">'+ch.num+'</span><h3>'+esc(ch.title)+'</h3><p>'+esc(ch.blurb)+'</p><div class="mastery-label"><span>Mastery '+dotsHTML(lessonRank(ch.id))+'</span><b>'+Math.round(100*m)+'%</b></div>'+chapterAnswerBar(ch,'minibar')+'<div class="ch-meta"><span>'+ch.types.length+' question types</span>'+starsHTML(stars)+'</div></a>';
 };
 setContent(
  '<section class="hero"><div><div class="eyebrow">Edexcel A level Maths · 9MA0</div><h1>'+greeting+'</h1><p>Every chapter has a lesson with worked examples, practice for every question type, and a chapter test. Earn XP, keep your streak, collect three stars.</p><div class="btn-row">'+
  (last?'<a class="btn accent" href="#/c/'+last.id+'/practise">Continue: '+esc(last.title)+'</a>':'<a class="btn accent" href="#/c/'+first.id+'">Start with '+esc(first.title)+'</a>')+'<a class="btn light" href="#/blitz">⚡ Play Blitz</a></div></div>'+
  '<div class="hero-stats"><div class="hero-stat">'+ring(todayCount(),progress.goal)+'<span>today’s goal: '+progress.goal+'</span></div><div class="hero-stat"><b>🔥 '+currentStreak()+'</b><span>day streak</span></div><div class="hero-stat"><b>'+L.level+'</b><span>level · '+progress.xp+' XP</span></div></div><div class="hero-art" aria-hidden="true">∫</div></section>'+
  '<div class="unit-tabs" role="tablist">'+UNITS.map(u=>{const cs=CHAPTERS.filter(c=>c.unit===u.id);const s=cs.reduce((a,c)=>a+chapterStars(c),0);return '<a role="tab" class="unit-tab'+(u.id===unit.id?' active':'')+'" href="#/u/'+u.id+'" aria-selected="'+(u.id===unit.id)+'" style="text-decoration:none">'+u.name+' <small>'+s+'/'+cs.length*3+' ★</small></a>';}).join('')+'</div>'+
  '<div class="unit-intro"><p><b>'+unit.name+'</b> · '+unit.paper+'</p><p>★ lesson learned · ★ every question type practised · ★ chapter test passed</p><p class="mastery-help"><b>Mastery</b> fills as you get each question type right in a row (●●● = mastered). Revise a learned lesson again on a later day for <b>+'+LESSON_MASTERY_XP+' mastery XP</b>.</p></div>'+
  '<div class="chapter-grid">'+chapters.map(unitCard).join('')+'</div>'
 );
}

/* =========================================================================
 * Chapter: learn / practise / test
 * ========================================================================= */
function viewChapter(){
 const ch=route.ch,tab=route.tab;
 const unit=UNITS.find(u=>u.id===ch.unit);
 const head='<div class="crumbs"><a href="#/u/'+unit.id+'">'+unit.name+'</a> / Chapter '+ch.num+'</div><div class="ch-head"><div><h1>'+esc(ch.title)+'</h1><p>'+esc(ch.blurb)+(ch.spec?' · Spec '+esc(ch.spec):'')+'</p></div>'+starsHTML(chapterStars(ch))+'</div>'+
  '<nav class="tabs" aria-label="Chapter sections">'+[['learn','Learn'],['practise','Practise'],['test','Chapter test']].map(([k,l])=>'<a href="#/c/'+ch.id+(k==='learn'?'':'/'+k)+'" class="'+(tab===k?'active':'')+'">'+l+'</a>').join('')+'</nav>';
 if(progress.last!==ch.id){progress.last=ch.id;persist();}
 if(tab==='practise')return viewPractise(ch,head);
 if(tab==='test')return viewTest(ch,head);
 return viewLearn(ch,head);
}
/* Lesson sections:
 *  {t:'note',h,b}            heading + HTML (starts a new card)
 *  {t:'formula',name,book}   a booklet formula, shown with its page   | {t:'formula',name,tex,mem:true} a formula to memorise
 *  {t:'tip'|'trap'|'exam',b} callouts                                 | {t:'worked',h,q,steps} worked example
 *  {t:'explore',title,params,view,plot,readout,note}                  interactive graph with sliders
 */
function viewLearn(ch,head){
 let html='',open=false,tocItems=[];
 const close=()=>{if(open){html+='</section>';open=false;}};
 ch.learn.forEach((s,i)=>{
  if(s.t==='note'){close();const id='s'+i;tocItems.push([id,s.h]);html+='<section class="block" id="'+id+'"><h2>'+s.h+'</h2>'+(s.b||'');open=true;return;}
  if(s.t==='explore'){close();html+='<div class="explore" data-explore="'+i+'"></div>';return;}
  if(!open){html+='<section class="block">';open=true;}
  if(s.t==='formula'){
   const f=s.book?BK.BOOKLET[s.book]:null;
   html+='<div class="formula"><div class="f-tex"><div class="f-name">'+esc(s.name)+'</div>$$'+(f?f.tex:s.tex)+'$$</div>'+(f?'<span class="badge book">In the booklet · p. '+f.p+'</span>':'<span class="badge mem">Memorise · not in booklet</span>')+'</div>';
  }else if(s.t==='tip'||s.t==='trap'||s.t==='exam'){
   html+='<div class="callout '+s.t+'"><b>'+({tip:'Tip',trap:'Common mistake',exam:'Exam technique'})[s.t]+'</b>'+s.b+'</div>';
  }else if(s.t==='worked'){
   html+='<div class="type-card"><header><h3>'+(s.h||'Worked example')+'</h3></header><div class="type-q">'+s.q+'</div>'+stepsHTML(s.steps)+'</div>';
  }else if(s.t==='html')html+=s.b;
 });
 close();
 tocItems.push(['types','Question types']);
 html+='<section class="block" id="types"><h2>Every question type, with a worked example</h2><p>Each type below comes up in this chapter. Step through the worked example, then practise that exact type.</p>'+
  ch.types.map((t,i)=>{const s=typeState(ch.id,t.id);return '<div class="type-card" data-type="'+i+'"><header><h3>'+(i+1)+'. '+esc(t.name)+'</h3>'+dotsHTML(s.m)+'</header><div class="type-actions"><button type="button" class="btn small light" data-example="'+i+'">See worked example</button><a class="btn small ghost" href="#/c/'+ch.id+'/practise/'+t.id+'">Practise this type →</a></div><div class="example" data-example-box="'+i+'"></div></div>';}).join('')+'</section>';
 html+=lessonBanner(ch);
 const c=setContent(head+'<div class="learn"><div>'+html+'</div><aside class="toc"><h4>In this lesson</h4>'+tocItems.map(([id,h])=>'<a href="#" data-jump="'+id+'">'+h+'</a>').join('')+'<div style="margin-top:12px"><a class="btn small" href="#/c/'+ch.id+'/practise" style="color:#fff;border:0;width:100%">Practise</a></div></aside></div>');
 c.querySelectorAll('[data-explore]').forEach(el=>mountExplorer(el,ch.learn[+el.dataset.explore]));
 c.addEventListener('click',e=>{
  const j=e.target.closest('[data-jump]');if(j){e.preventDefault();document.getElementById(j.dataset.jump)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  const ex=e.target.closest('[data-example]');if(ex)showExample(ch,+ex.dataset.example,ex);
  const reveal=box=>{box.querySelectorAll('[data-nextstep],[data-allsteps]').forEach(b=>b.remove());const a=box.querySelector('.example-answer');if(a)a.style.display='';};
  const step=e.target.closest('[data-nextstep]');if(step){const box=step.closest('.example');box.querySelector('.steps li.hidden')?.classList.remove('hidden');if(!box.querySelector('.steps li.hidden'))reveal(box);}
  const all=e.target.closest('[data-allsteps]');if(all){const box=all.closest('.example');box.querySelectorAll('.steps li.hidden').forEach(li=>li.classList.remove('hidden'));reveal(box);}
  if(e.target.closest('[data-revised]')){reviseLesson(ch,e.target);const banner=c.querySelector('.done-banner');if(banner){banner.outerHTML=lessonBanner(ch);renderMath(c.querySelector('.done-banner'));}return;}
  if(e.target.closest('[data-learned]')){if(progress.lessons[ch.id])return;progress.lessons[ch.id]=true;progress.lessonMastery[ch.id]={days:1,last:dayKey()};persist();addXP(LESSON_XP,e.target);toast('Lesson learned: first star earned ★');setTimeout(()=>{location.hash='#/c/'+ch.id+'/practise';},700);}
 });
}
const exampleCount={};
function showExample(ch,i,btn){
 const t=ch.types[i],box=document.querySelector('[data-example-box="'+i+'"]'),k=ch.id+'/'+t.id;
 exampleCount[k]=(exampleCount[k]||0)+1;
 // The first example is always the same one; "New example" makes fresh ones.
 const Q=buildQuestion(ch,t,exampleCount[k]===1?hashString(k)%100000+11:randomSeed());
 const answers=answersHTML(Q),many=Q.steps.length>1;
 box.innerHTML='<div class="type-q">'+Q.text+Q.parts.filter(p=>p.q).map((p,k)=>'<div style="margin-top:6px"><b>'+(p.label||'('+LABELS[k]+')')+'</b> '+p.q+'</div>').join('')+(Q.fig||'')+'</div>'+bookletHelp(Q.booklet)+
  stepsHTML(Q.steps,1)+'<div class="type-actions">'+(many?'<button type="button" class="btn small" data-nextstep>Next step</button><button type="button" class="btn small light" data-allsteps>Show all steps</button>':'')+'</div><div class="feedback info example-answer" style="margin-top:10px'+(many?';display:none':'')+'"><b>Answer:</b><br>'+answers+'</div>';
 renderMath(box);btn.textContent='New example';
}
/* Explorer: sliders drive an SVG plot drawn by MX.plotSVG */
function mountExplorer(el,cfg){
 const p={};cfg.params.forEach(q=>p[q.id]=q.value);
 el.innerHTML='<header><b>'+cfg.title+'</b><span>Explore</span></header><div class="explore-body"><div class="explore-plot"></div><div class="explore-side">'+
  cfg.params.map(q=>'<div class="slider"><label for="ex-'+q.id+'"><span>'+(q.label||q.id)+'</span><output data-out="'+q.id+'">'+q.value+'</output></label><input id="ex-'+q.id+'" type="range" min="'+q.min+'" max="'+q.max+'" step="'+(q.step||1)+'" value="'+q.value+'" data-param="'+q.id+'"></div>').join('')+
  '<div class="readout"></div>'+(cfg.note?'<div class="explore-note">'+cfg.note+'</div>':'')+'</div></div>';
 const draw=()=>{
  const spec=cfg.plot(p);
  el.querySelector('.explore-plot').innerHTML=MX.plotSVG({w:460,h:340,view:spec.view||cfg.view,...spec});
  const ro=el.querySelector('.readout');ro.innerHTML=cfg.readout?cfg.readout(p):'';renderMath(ro);
 };
 el.addEventListener('input',e=>{const id=e.target.dataset.param;if(!id)return;p[id]=parseFloat(e.target.value);el.querySelector('[data-out="'+id+'"]').textContent=MX.num(p[id],3);draw();});
 draw();
}

/* Practice: adaptive within a chapter, or one chosen type */
function pickType(ch,lastId){
 const weights=ch.types.map(t=>{const m=typeState(ch.id,t.id).m;return t.id===lastId&&ch.types.length>1?0:(4-m)**2;});
 let total=weights.reduce((a,b)=>a+b,0),x=Math.random()*total;
 for(let i=0;i<weights.length;i++){x-=weights[i];if(x<=0)return ch.types[i];}
 return ch.types[0];
}
function viewPractise(ch,head){
 const chosen=ch.types.find(t=>t.id===route.type);
 const sess={answered:0,correct:0,combo:0,xp:0,lastType:null};
 const chips='<div class="type-picker" role="group" aria-label="Question type"><a class="type-chip'+(chosen?'':' active')+'" href="#/c/'+ch.id+'/practise" style="text-decoration:none">🎯 Mixed (adapts to you)</a>'+
  ch.types.map(t=>'<a class="type-chip'+(chosen===t?' active':'')+'" href="#/c/'+ch.id+'/practise/'+t.id+'" style="text-decoration:none">'+esc(t.name)+' '+dotsHTML(typeState(ch.id,t.id).m)+'</a>').join('')+'</div>';
 const c=setContent(head+chips+'<div class="session-bar practice-bar">'+answerBarHTML('track',0,0,0,answerLabel(0,0))+'</div><div class="practice"><div id="qslot"></div><aside class="side-panel" id="sess"></aside></div>');
 /* The type chips and header stars are drawn once, so redraw them as answers change mastery */
 const refreshMastery=()=>{
  c.querySelectorAll('.type-picker .dots').forEach((dots,i)=>{dots.outerHTML=dotsHTML(typeState(ch.id,ch.types[i].id).m);});
  const stars=c.querySelector('.ch-head .stars');if(stars)stars.outerHTML=starsHTML(chapterStars(ch));
 };
 const side=()=>{c.querySelector('#sess').innerHTML='<h4>This session</h4><div class="side-row"><span>Answered</span><b>'+sess.answered+'</b></div><div class="side-row"><span>Correct</span><b>'+sess.correct+'</b></div><div class="side-row"><span>Combo</span><span class="combo">'+(sess.combo>1?'🔥 ×'+sess.combo:'–')+'</span></div><div class="side-row"><span>XP earned</span><b>'+sess.xp+'</b></div><h4 style="margin-top:16px">Chapter mastery</h4><div class="xpbar"><i style="width:'+Math.round(100*chapterMastery(ch))+'%"></i></div><div class="side-row" style="margin-top:6px"><span>Stars</span>'+starsHTML(chapterStars(ch))+'</div><div style="margin-top:12px;display:grid;gap:8px"><a class="btn small light" href="#/c/'+ch.id+'">Back to the lesson</a><a class="btn small" href="#/c/'+ch.id+'/test" style="color:#fff">Take the chapter test</a></div>';};
 const next=()=>{
  const t=chosen||pickType(ch,sess.lastType);sess.lastType=t.id;
  const Q=buildQuestion(ch,t,randomSeed());
  const ctl=mountQuestion(c.querySelector('#qslot'),Q,{mode:'practice',attempts:2,onDone:r=>{
   const before=chapterStars(ch);
   recordAnswer(ch.id,t.id,r.correct);sess.answered++;
   if(r.correct){sess.correct++;sess.combo++;}else sess.combo=0;
   updateAnswerBar(c.querySelector('.practice-bar .answer-bar'),sess.correct,sess.answered-sess.correct,sess.answered);
   const xp=xpFor_(r,sess.combo-1);sess.xp+=xp;addXP(xp,r.anchor);
   if(chapterStars(ch)>before)toast('New star earned in '+ch.title+' ★');
   side();refreshMastery();ctl.next('Next question',next);
  }});
  c.querySelector('#qslot').scrollIntoView({block:'nearest'});
 };
 side();next();
}

/* Tests and mixed exam practice share one session runner */
function buildItems(pool,count){
 // Round-robin through shuffled types so a test covers as many question types as possible.
 const items=[];let deck=[];
 while(items.length<count&&pool.length){if(!deck.length)deck=shuffle(pool);const [ch,t]=deck.pop();items.push({ch,t,seed:randomSeed()});}
 return items;
}
function runSession(cfg){
 const s={i:0,results:[],start:Date.now(),items:cfg.items};
 const c=setContent((cfg.head||'')+'<div class="session-bar">'+answerBarHTML('track',0,0,0,answerLabel(0,0))+'<span class="timer" id="timer">0:00</span></div><div id="qslot"></div>');
 const tick=()=>{const sec=Math.floor((Date.now()-s.start)/1000);const el=$('#timer');if(el)el.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');};
 timers.push(setInterval(tick,1000));
 const show=()=>{
  const it=s.items[s.i];const Q=buildQuestion(it.ch,it.t,it.seed);
  const ctl=mountQuestion(c.querySelector('#qslot'),Q,{mode:'test',attempts:1,hints:false,onDone:r=>{
   recordAnswer(it.ch.id,it.t.id,r.correct);
   s.results.push({it,r,marks:Q.marks,got:r.correct?Q.marks:Math.floor(Q.marks*r.partsCorrect/Math.max(1,r.partsTotal))});
   const right=s.results.filter(x=>x.r.correct).length;
   updateAnswerBar(c.querySelector('.session-bar .answer-bar'),right,s.results.length-right,s.items.length);
   addXP(r.correct?6+Q.marks*2:0,r.anchor);
   s.i++;ctl.next(s.i<s.items.length?'Next question':'See results',()=>s.i<s.items.length?show():finish());
  }});
  window.scrollTo(0,0);
 };
 const finish=()=>{
  clearTimers();
  const total=s.results.reduce((a,x)=>a+x.marks,0),got=s.results.reduce((a,x)=>a+x.got,0),score=pct(got,total);
  const sec=Math.floor((Date.now()-s.start)/1000);
  cfg.onFinish?.(score);
  const pass=score>=PASS_MARK;
  if(pass){Confetti?.burst?.();Sound.level();}
  swapView(c,()=>{c.innerHTML=(cfg.head||'')+'<div class="summary"><div class="eyebrow">'+esc(cfg.title)+'</div><div class="big">'+score+'%</div><p>'+got+' / '+total+' marks in '+Math.floor(sec/60)+'m '+(sec%60)+'s · '+(pass?'Passed! '+(cfg.passText||''):'Pass mark is '+PASS_MARK+'%. Have another go.')+'</p><div class="btn-row" style="justify-content:center">'+(cfg.again?'<button type="button" class="btn" data-again>Try again</button>':'')+'<a class="btn light" href="'+(cfg.back||'#/')+'">'+(cfg.backText||'Back')+'</a></div>'+
   '<div class="result-list">'+s.results.map(x=>'<div class="result-row"><span>'+esc(x.it.ch.title)+' · '+esc(x.it.t.name)+'</span><span class="tag '+(x.r.correct?'ok':'no')+'">'+x.got+'/'+x.marks+'</span>'+(x.r.correct?'':'<a class="btn small ghost" href="#/c/'+x.it.ch.id+'/practise/'+x.it.t.id+'">Practise</a>')+'</div>').join('')+'</div></div>';
  renderMath(c);},{rank:Infinity});
  c.querySelector('[data-again]')?.addEventListener('click',cfg.again);
  if(pass)addXP(cfg.bonus||40,c.querySelector('.big'));
 };
 show();
}
function viewTest(ch,head){
 const best=progress.tests[ch.id]?.best;
 const c=setContent(head+'<div class="block" style="max-width:640px"><h2>Chapter test</h2><p>'+TEST_LENGTH+' questions covering the question types in this chapter. No hints and one attempt each, like the real thing. The worked solution appears after each answer.</p><ul><li>Pass mark: <b>'+PASS_MARK+'%</b> of the marks → your third star ★</li><li>Have your calculator ready. Formulae you need from the booklet are shown with the question.</li></ul>'+(best!=null?'<p>Your best so far: <b>'+best+'%</b></p>':'')+'<button type="button" class="btn" data-start>Start the test</button></div>');
 const start=()=>{
  const items=buildItems(ch.types.map(t=>[ch,t]),TEST_LENGTH);
  runSession({items,title:'Chapter test · '+ch.title,head,back:'#/c/'+ch.id+'/practise',backText:'Back to practice',again:start,bonus:60,passText:'Third star earned ★',
   onFinish:score=>{const prev=progress.tests[ch.id];progress.tests[ch.id]={best:Math.max(score,prev?.best||0),last:score,at:Date.now()};persist();}});
 };
 c.querySelector('[data-start]').addEventListener('click',start);
}
function viewMixed(){
 const presets=[['pure','Pure (Papers 1 & 2)',['pure1','pure2']],['applied','Statistics & Mechanics (Paper 3)',['stats','mech']],['as','AS content (Year 1)',null],['all','Everything',UNITS.map(u=>u.id)]];
 let preset='pure',count=10,learnedOnly=false;
 const c=setContent('<div class="page-head"><div class="eyebrow">Exam practice</div><h1>Mixed questions, exam style.</h1><p>Questions are drawn from across the course, so you have to recognise the topic yourself, just like in the exam. No hints, one attempt each.</p></div><div class="block"><h3 style="margin-top:0">Which paper?</h3><div class="setup-grid" id="presets"></div><h3>How many questions?</h3><div class="seg" id="count">'+[5,10,15,20].map(n=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('')+'</div><h3>Chapters</h3><label class="pick" style="max-width:420px"><input type="checkbox" id="learned"> Only chapters I’ve marked as learned</label><div class="btn-row" style="margin-top:18px"><button type="button" class="btn" data-start>Start exam practice</button><span id="pool-note" class="unit-label"></span></div></div>');
 const pool=()=>{
  const p=presets.find(x=>x[0]===preset);
  return CHAPTERS.filter(ch=>(p[2]?p[2].includes(ch.unit):ch.year===1)&&(!learnedOnly||progress.lessons[ch.id])).flatMap(ch=>ch.types.map(t=>[ch,t]));
 };
 const draw=()=>{
  c.querySelector('#presets').innerHTML=presets.map(p=>'<label class="pick'+(p[0]===preset?' on':'')+'"><input type="radio" name="preset" value="'+p[0]+'"'+(p[0]===preset?' checked':'')+'> '+p[1]+'</label>').join('');
  c.querySelectorAll('#count button').forEach(b=>b.classList.toggle('on',+b.dataset.n===count));
  const n=pool().length;c.querySelector('#pool-note').textContent=n?n+' question types in the mix':'No chapters match yet: mark some lessons as learned or untick the box.';
  c.querySelector('[data-start]').disabled=!n;
 };
 c.addEventListener('change',e=>{if(e.target.name==='preset')preset=e.target.value;if(e.target.id==='learned')learnedOnly=e.target.checked;draw();});
 c.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){count=+b.dataset.n;draw();}});
 const start=()=>runSession({items:buildItems(pool(),count),title:'Exam practice',back:'#/mixed',backText:'New set',again:start,bonus:40});
 c.querySelector('[data-start]').addEventListener('click',start);
 draw();
}

/* =========================================================================
 * Blitz: 60 seconds of quick-fire questions with a combo multiplier
 * ========================================================================= */
function viewBlitz(){
 const scopes=[['all','Everything'],['pure1','Pure Year 1'],['pure2','Pure Year 2'],['stats','Statistics'],['mech','Mechanics']];
 let scope='all';
 const quickPool=sc=>CHAPTERS.filter(ch=>sc==='all'||ch.unit===sc).flatMap(ch=>ch.types.filter(t=>t.quick).map(t=>[ch,t]));
 const intro=()=>{
  const c=setContent('<div class="blitz"><div class="page-head" style="text-align:center"><div class="eyebrow">Game</div><h1>⚡ Maths Blitz</h1><p style="margin:8px auto 0">'+BLITZ_SECONDS+' seconds. Quick-fire questions. Every 3 in a row raises your multiplier (up to ×4). A wrong answer resets it. Press Enter to submit, or Skip.</p></div>'+
   '<div class="blitz-card" style="text-align:center"><div class="blitz-topic">Choose your arena</div><div class="seg" style="background:#ffffff10;border-color:#ffffff30;margin:10px 0 18px;flex-wrap:wrap">'+scopes.map(([k,l])=>'<button type="button" data-scope="'+k+'" style="color:#fff">'+l+'</button>').join('')+'</div><div style="font-size:14px;color:#d9cbe6;margin-bottom:16px">Best score: <b style="color:#fff">'+progress.blitzBest+'</b></div><button type="button" class="btn accent" data-go style="font-size:17px;padding:14px 26px">Start Blitz</button><p id="blitz-note" style="font-size:12px;color:#cdb8e0;margin-top:12px"></p></div></div>');
  const sync=()=>{c.querySelectorAll('[data-scope]').forEach(b=>b.classList.toggle('on',b.dataset.scope===scope));const n=quickPool(scope).length;c.querySelector('#blitz-note').textContent=n+' quick-fire question types in this arena';c.querySelector('[data-go]').disabled=!n;};
  c.addEventListener('click',e=>{const b=e.target.closest('[data-scope]');if(b){scope=b.dataset.scope;sync();}if(e.target.closest('[data-go]'))play();});
  sync();
 };
 const play=()=>{
  const pool=quickPool(scope);
  const g={score:0,combo:0,mult:1,end:Date.now()+BLITZ_SECONDS*1000,right:0,wrong:0,over:false,Q:null};
  const c=setContent('<div class="blitz"><div class="blitz-card"><div class="blitz-flash"></div><div class="blitz-top"><span class="blitz-time" id="bt">'+BLITZ_SECONDS+'</span><span><span class="blitz-score" id="bs">0</span><span class="blitz-mult" id="bm">×1</span></span></div><div class="blitz-topic" id="btopic"></div><div class="blitz-q" id="bq"></div><div id="bin"></div><div class="blitz-prev" id="bp"></div></div><p style="text-align:center;margin-top:14px;font-size:13px;color:var(--muted)">Tip: type fractions like 3/4 and surds like 2√3 (or 2sqrt3).</p></div>');
  const flash=k=>{const f=c.querySelector('.blitz-flash');f.className='blitz-flash';void f.offsetWidth;f.className='blitz-flash '+k;};
  const hud=()=>{c.querySelector('#bs').textContent=g.score;c.querySelector('#bm').textContent='×'+g.mult;};
  const next=()=>{
   const [ch,t]=pool[Math.floor(Math.random()*pool.length)];
   g.Q=buildQuestion(ch,t,randomSeed());g.ch=ch;g.t=t;
   const p=g.Q.parts[0];
   c.querySelector('#btopic').textContent=ch.title+' · '+t.name;
   c.querySelector('#bq').innerHTML='<div>'+g.Q.text+(p.q?' '+p.q:'')+'</div>';renderMath(c.querySelector('#bq'));
   const bin=c.querySelector('#bin');c.querySelector('#bp').innerHTML='';
   if(p.a.type==='mc'){bin.innerHTML='<div class="mc">'+shuffle(p.a.options.map((_,k)=>k)).map(k=>'<button type="button" data-bo="'+k+'">'+p.a.options[k]+'</button>').join('')+'</div><div class="btn-row" style="justify-content:flex-end;margin-top:10px"><button type="button" class="btn small light" data-skip>Skip</button></div>';renderMath(bin);}
   else{bin.innerHTML='<div class="blitz-in">'+(p.a.pre?'<span style="align-self:center">'+p.a.pre+'</span>':'')+'<input id="bi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(p.a.ph||PLACEHOLDER[p.a.type]||'')+'"><button type="button" class="btn accent" data-bgo>Go</button><button type="button" class="btn light" data-skip>Skip</button></div>';renderMath(bin);const inp=bin.querySelector('#bi');inp.focus();
    inp.addEventListener('input',()=>{const tex=MX.preview(p.a,inp.value);const bp=c.querySelector('#bp');if(tex)katexInto(bp,tex);else bp.textContent='';});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit(inp.value);}});}
  };
  const submit=val=>{
   if(g.over)return;const p=g.Q.parts[0];const r=MX.check(p.a,val);
   if(r.empty||r.parseError){c.querySelector('#bp').textContent=r.msg||'';return;}
   recordAnswer(g.ch.id,g.t.id,r.ok);
   if(r.ok){g.right++;g.combo++;g.score+=10*g.mult;if(g.combo%3===0&&g.mult<4){g.mult++;Sound.level();}else Sound.ok();flash('ok');}
   else{g.wrong++;g.combo=0;g.mult=1;Sound.no();flash('no');toast('Answer: '+stripTags(answerHTML(p.a)));}
   hud();next();
  };
  c.addEventListener('click',e=>{
   const o=e.target.closest('[data-bo]');if(o)submit(o.dataset.bo);
   if(e.target.closest('[data-bgo]'))submit(c.querySelector('#bi')?.value);
   if(e.target.closest('[data-skip]')){g.combo=0;g.mult=1;hud();next();}
  });
  timers.push(setInterval(()=>{
   const left=Math.max(0,Math.ceil((g.end-Date.now())/1000));const el=c.querySelector('#bt');if(!el)return;el.textContent=left;el.classList.toggle('low',left<=10);
   if(left<=0&&!g.over){g.over=true;over();}
  },200));
  const over=()=>{
   clearTimers();const best=g.score>progress.blitzBest;if(best){progress.blitzBest=g.score;persist();Confetti?.burst?.();}
   c.querySelector('.blitz').innerHTML='<div class="summary"><div class="eyebrow">Time’s up</div><div class="big">'+g.score+'</div><p>'+g.right+' right · '+g.wrong+' wrong · '+(best?'New best score! 🎉':'Best: '+progress.blitzBest)+'</p><div class="btn-row" style="justify-content:center"><button type="button" class="btn accent" data-again>Play again</button><a class="btn light" href="#/">Back to the course</a></div></div>';
   c.querySelector('[data-again]').addEventListener('click',play);
   addXP(Math.round(g.score/5),c.querySelector('.big'));
  };
  hud();next();
 };
 intro();
}
const stripTags=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\$/g,'');};

/* =========================================================================
 * Flashcards: formulae to memorise (not in the booklet)
 * ========================================================================= */
function viewCards(){
 const topics=['All',...new Set(BK.MEMORISE.map(m=>m.topic))];let topic='All',deck=[],i=0,flipped=false;
 const id=m=>hashString(m.name).toString(36);
 const box=m=>progress.cards[id(m)]||0;
 const build=()=>{const list=BK.MEMORISE.filter(m=>topic==='All'||m.topic===topic);deck=shuffle(list).sort((a,b)=>box(a)-box(b));i=0;flipped=false;};
 build();
 const c=setContent('<div class="page-head"><div class="eyebrow">Flashcards</div><h1>Formulae you must memorise.</h1><p>None of these are printed in the formula booklet, so the exam won’t give them to you. Tap a card to flip it. “Got it” moves it back in the deck; “Again” brings it round sooner.</p></div><div class="type-picker" id="topics"></div><div id="deck"></div><div class="block" style="margin-top:22px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap"><div><b>Booklet or brain?</b><div style="font-size:13px;color:var(--muted)">A quick game: is a formula printed in the booklet, or do you need to know it? Best: '+progress.sortBest+'/15</div></div><a class="btn" href="#/sort">Play</a></div>');
 const draw=()=>{
  c.querySelector('#topics').innerHTML=topics.map(t=>'<button type="button" class="type-chip'+(t===topic?' active':'')+'" data-topic="'+t+'">'+t+'</button>').join('');
  const known=BK.MEMORISE.filter(m=>(topic==='All'||m.topic===topic)&&box(m)>=2).length,total=BK.MEMORISE.filter(m=>topic==='All'||m.topic===topic).length;
  if(!deck.length){c.querySelector('#deck').innerHTML='<p class="empty">No cards here.</p>';return;}
  const m=deck[i%deck.length];
  c.querySelector('#deck').innerHTML='<div class="flash"><div class="flash-card'+(flipped?' flipped':'')+'" tabindex="0" role="button" aria-label="Flip card"><div class="flash-face"><div class="ft">'+esc(m.name)+'</div><small>'+esc(m.topic)+' · tap to flip</small></div><div class="flash-face back"><div>$$'+m.tex+'$$</div><small>Not in the booklet</small></div></div>'+
   '<div class="btn-row" style="justify-content:center;margin-top:16px"><button type="button" class="btn light" data-again>Again</button><button type="button" class="btn good" data-got>Got it</button></div><p style="text-align:center;font-size:13px;color:var(--muted);margin-top:10px">Card '+((i%deck.length)+1)+' of '+deck.length+' · '+known+'/'+total+' learned</p></div>';
  renderMath(c.querySelector('#deck'));
 };
 c.addEventListener('click',e=>{
  const t=e.target.closest('[data-topic]');if(t){topic=t.dataset.topic;build();draw();return;}
  if(e.target.closest('.flash-card')){flipped=!flipped;c.querySelector('.flash-card').classList.toggle('flipped',flipped);return;}
  const m=deck[i%deck.length];
  if(e.target.closest('[data-got]')){progress.cards[id(m)]=Math.min(3,box(m)+1);persist();if(box(m)===2)addXP(5,e.target);i++;flipped=false;draw();}
  if(e.target.closest('[data-again]')){progress.cards[id(m)]=0;persist();deck.splice(Math.min(deck.length,(i%deck.length)+3),0,m);i++;flipped=false;draw();}
 });
 c.addEventListener('keydown',e=>{if(e.target.closest?.('.flash-card')&&(e.key===' '||e.key==='Enter')){e.preventDefault();flipped=!flipped;e.target.classList.toggle('flipped',flipped);}});
 draw();
}
function viewSort(){
 const ROUNDS=15;
 const bookItems=Object.entries(BK.BOOKLET).filter(([k])=>!['binomN','binomR','trapezium','iCosec','iSec','sampleMean','bayes','indep','smallAngle'].includes(k)).map(([k,f])=>({tex:f.tex,book:true,p:f.p,sec:f.sec}));
 const memItems=BK.MEMORISE.map(m=>({tex:m.tex,book:false,name:m.name}));
 let items=[],i=0,score=0,answered=false;
 const start=()=>{items=shuffle([...shuffle(bookItems).slice(0,8),...shuffle(memItems).slice(0,7)]).slice(0,ROUNDS);i=0;score=0;draw();};
 const c=setContent('<div class="page-head" style="text-align:center"><div class="eyebrow">Game</div><h1>Booklet or brain?</h1><p style="margin:8px auto 0">Is this formula printed in the Edexcel formula booklet, or must you memorise it?</p></div><div id="sort"></div>');
 const draw=()=>{
  const box=c.querySelector('#sort');
  if(i>=items.length){
   const best=score>progress.sortBest;if(best){progress.sortBest=score;persist();}if(score>=12)Confetti?.burst?.();
   box.innerHTML='<div class="summary" style="max-width:620px;margin:0 auto"><div class="big">'+score+'/'+ROUNDS+'</div><p>'+(best?'New best! ':'Best: '+progress.sortBest+'/'+ROUNDS+'. ')+(score>=12?'You know your booklet.':'Learn the “memorise” ones with the flashcards.')+'</p><div class="btn-row" style="justify-content:center"><button type="button" class="btn" data-restart>Play again</button><a class="btn light" href="#/cards">Flashcards</a></div></div>';
   addXP(score*2,box.querySelector('.big'));return;
  }
  const it=items[i];answered=false;
  box.innerHTML='<div class="sort-card"><div class="eyebrow">'+(i+1)+' of '+ROUNDS+' · score '+score+'</div><div class="sort-formula">$$'+it.tex+'$$</div><div class="sort-buttons"><button type="button" class="b1" data-pick="book">📘 In the booklet</button><button type="button" class="b2" data-pick="mem">🧠 Memorise it</button></div><div id="sort-fb"></div></div>';
  renderMath(box);
 };
 c.addEventListener('click',e=>{
  if(e.target.closest('[data-restart]')){start();return;}
  const b=e.target.closest('[data-pick]');if(!b||answered)return;answered=true;
  const it=items[i],ok=(b.dataset.pick==='book')===it.book;if(ok){score++;Sound.ok();}else Sound.no();
  c.querySelector('#sort-fb').innerHTML='<div class="feedback '+(ok?'ok':'no')+'"><b>'+(ok?'Correct!':'Not quite.')+'</b> '+(it.book?'It’s printed on page '+it.p+' ('+esc(it.sec)+').':'It’s not in the booklet: '+esc(it.name)+' must be learned.')+'</div><div class="btn-row" style="justify-content:center;margin-top:12px"><button type="button" class="btn" data-nextsort>Next →</button></div>';
  c.querySelector('[data-nextsort]').focus();
 });
 c.addEventListener('click',e=>{if(e.target.closest('[data-nextsort]')){i++;draw();}});
 start();
}

/* =========================================================================
 * Formula booklet and statistical tables
 * ========================================================================= */
function viewBooklet(){
 const subs=BK.SECTIONS.map(([sec,subsecs])=>'<div class="booklet-sec"><h2>'+sec+'</h2>'+subsecs.map(sub=>{
  const fs=Object.values(BK.BOOKLET).filter(f=>f.sec===sub);
  return '<div class="booklet-sub"><h3><span>'+sub+'</span><small>p. '+fs[0].p+'</small></h3>'+fs.map(f=>'<div class="bf">$$'+f.tex+'$$</div>').join('')+'</div>';
 }).join('')+'</div>').join('');
 const normal='<table class="data-table"><tr><th>$p$</th><th>$z$</th><th>$p$</th><th>$z$</th></tr>'+BK.NORMAL_POINTS.slice(0,6).map((r,k)=>{const s=BK.NORMAL_POINTS[k+6];return '<tr><td>'+r[0].toFixed(4)+'</td><td>'+r[1].toFixed(4)+'</td><td>'+s[0].toFixed(4)+'</td><td>'+s[1].toFixed(4)+'</td></tr>';}).join('')+'</table>';
 const pmcc='<table class="data-table"><tr><th>$n$</th>'+BK.PMCC_LEVELS.map(l=>'<th>'+l+'</th>').join('')+'</tr>'+Object.entries(BK.PMCC).map(([n,v])=>'<tr><td>'+n+'</td>'+v.map(x=>'<td>'+x.toFixed(4)+'</td>').join('')+'</tr>').join('')+'</table>';
 const c=setContent('<div class="page-head"><div class="eyebrow">Formula booklet</div><h1>What the exam gives you.</h1><p>The A level Mathematics section of Pearson’s <i>'+BK.NAME+'</i>, pages 5–8, plus the statistical tables you need. Anything not on this page, you must memorise: practise those with the <a href="#/cards">flashcards</a>. <a href="'+BK.URL+'" target="_blank" rel="noopener">Get the official PDF ↗</a></p></div>'+subs+
  '<div class="booklet-sec"><h2>Statistical tables</h2><div class="booklet-sub"><h3><span>Binomial cumulative distribution function</span><small>p. 29</small></h3><p style="font-size:13px;color:var(--muted)">The tabulated value is $\\mathrm{P}(X \\le x)$ where $X \\sim \\mathrm{B}(n, p)$.</p><div class="btn-row" style="margin:8px 0"><label>$n$ <select id="bn">'+BK.BINOM_N.map(n=>'<option'+(n===10?' selected':'')+'>'+n+'</option>').join('')+'</select></label><label>$p$ <select id="bpp">'+BK.BINOM_P.map(p=>'<option'+(p===0.3?' selected':'')+'>'+p.toFixed(2)+'</option>').join('')+'</select></label></div><div class="table-wrap" id="btable"></div></div>'+
  '<div class="booklet-sub"><h3><span>Percentage points of the normal distribution</span><small>p. 34</small></h3><p style="font-size:13px;color:var(--muted)">The values $z$ are those which $Z \\sim \\mathrm{N}(0, 1)$ exceeds with probability $p$, i.e. $\\mathrm{P}(Z > z) = p$.</p><div class="table-wrap">'+normal+'</div></div>'+
  '<div class="booklet-sub"><h3><span>Critical values for correlation coefficients: product moment coefficient</span><small>p. 37</small></h3><p style="font-size:13px;color:var(--muted)">Minimum value a sample correlation coefficient must reach to be significant at the level shown, on a one-tailed test.</p><div class="table-wrap">'+pmcc+'</div></div></div>');
 const draw=()=>{const n=+c.querySelector('#bn').value,p=+c.querySelector('#bpp').value;
  c.querySelector('#btable').innerHTML='<table class="data-table"><tr><th>$x$</th>'+Array.from({length:Math.min(n,25)},(_,k)=>'<th>'+k+'</th>').join('')+'</tr><tr><td>$\\mathrm{P}(X \\le x)$</td>'+Array.from({length:Math.min(n,25)},(_,k)=>'<td>'+MX.binomCdf(n,p,k).toFixed(4)+'</td>').join('')+'</tr></table>';renderMath(c.querySelector('#btable'));};
 c.addEventListener('change',e=>{if(e.target.id==='bn'||e.target.id==='bpp')draw();});
 draw();
}

/* =========================================================================
 * Progress
 * ========================================================================= */
function masteryStats(){
 const allTypes=CHAPTERS.flatMap(ch=>ch.types.map(t=>typeState(ch.id,t.id)));
 const typesMastered=allTypes.filter(s=>s.m>=3).length,overall=allTypes.length?allTypes.reduce((s,t)=>s+t.m,0)/(3*allTypes.length):0;
 const revised=CHAPTERS.filter(c=>lessonRank(c.id)>=2).length,mastered=CHAPTERS.filter(c=>lessonRank(c.id)>=3).length;
 const ready=CHAPTERS.filter(c=>lessonRevisableToday(c.id)).sort((a,b)=>(lessonRecord(a.id).last||'').localeCompare(lessonRecord(b.id).last||'')).slice(0,6);
 return '<section class="block mastery-block"><h2>Mastery</h2><p>Mastery shows what you can still do later, not just what you’ve done once. Get every question type to ●●●, and come back to lessons on later days: each revision earns +'+LESSON_MASTERY_XP+' mastery XP.</p>'+
  '<div class="stat-grid"><div class="stat"><b>'+pct(overall,1)+'%</b><span>overall mastery</span></div><div class="stat"><b>'+typesMastered+'/'+allTypes.length+'</b><span>question types mastered ●●●</span></div><div class="stat"><b>'+revised+'/'+CHAPTERS.length+'</b><span>lessons revised ●●○ (mastered ●●● '+mastered+')</span></div><div class="stat"><b>'+progress.masteryXP+'</b><span>mastery XP earned</span></div></div>'+
  (ready.length?'<h3 class="ready-title">Ready to revise today</h3><div class="ready-list">'+ready.map(c=>'<a class="ready-row" href="#/c/'+c.id+'">'+dotsHTML(lessonRank(c.id))+'<span>'+esc(c.title)+'</span><b>+'+LESSON_MASTERY_XP+' XP</b></a>').join('')+'</div>':'')+'</section>';
}
function viewProgress(){
 const L=levelOf(progress.xp);
 const lessons=CHAPTERS.filter(c=>progress.lessons[c.id]).length,passed=CHAPTERS.filter(c=>(progress.tests[c.id]?.best||0)>=PASS_MARK).length;
 const stars=CHAPTERS.reduce((s,c)=>s+chapterStars(c),0);
 const weak=CHAPTERS.flatMap(ch=>ch.types.map(t=>({ch,t,s:typeState(ch.id,t.id)}))).filter(x=>x.s.w>0&&x.s.m<2).sort((a,b)=>a.s.m-b.s.m||b.s.w-a.s.w).slice(0,8);
 setContent('<div class="page-head"><div class="eyebrow">Progress</div><h1>Level '+L.level+': '+L.title+'</h1><p>'+progress.xp+' XP · '+(L.need-L.into)+' XP to level '+(L.level+1)+' · '+progress.masteryXP+' mastery XP</p><div class="xpbar" style="max-width:460px;margin-top:10px"><i style="width:'+pct(L.into,L.need)+'%"></i></div></div>'+
  '<div class="stat-grid"><div class="stat"><b>'+stars+'/'+CHAPTERS.length*3+'</b><span>stars</span></div><div class="stat"><b>'+progress.correct+'</b><span>correct answers ('+pct(progress.correct,progress.answered)+'% accuracy)</span></div><div class="stat"><b>🔥 '+currentStreak()+'</b><span>day streak (best '+(progress.streak.best||0)+')</span></div><div class="stat"><b>'+progress.blitzBest+'</b><span>Blitz best</span></div></div>'+
  '<div class="stat-grid"><div class="stat"><b>'+lessons+'/'+CHAPTERS.length+'</b><span>lessons learned</span></div><div class="stat"><b>'+passed+'/'+CHAPTERS.length+'</b><span>chapter tests passed</span></div><div class="stat"><b>'+todayCount()+'/'+progress.goal+'</b><span>today’s goal</span></div><div class="stat"><b>'+progress.sortBest+'/15</b><span>Booklet or brain? best</span></div></div>'+
  masteryStats()+
  '<section class="block"><h2>Revisit these</h2>'+(weak.length?weak.map(x=>'<div class="prog-row"><a href="#/c/'+x.ch.id+'/practise/'+x.t.id+'">'+esc(x.t.name)+' <span style="color:var(--muted);font-weight:400">· '+esc(x.ch.title)+'</span></a>'+dotsHTML(x.s.m)+'<a class="btn small light" href="#/c/'+x.ch.id+'/practise/'+x.t.id+'">Practise</a></div>').join(''):'<p class="empty">Nothing to revisit yet. Questions you get wrong will show up here.</p>')+'</section>'+
  UNITS.map(u=>'<section class="block"><h2>'+u.name+'</h2>'+CHAPTERS.filter(c=>c.unit===u.id).map(ch=>'<div class="prog-row"><a href="#/c/'+ch.id+'">'+ch.num+'. '+esc(ch.title)+'</a>'+chapterAnswerBar(ch,'minibar hide-sm')+''+starsHTML(chapterStars(ch))+'</div>').join('')+'</section>').join('')+
  '<section class="block"><h2>Daily goal</h2><p>How many correct answers a day should count as your goal?</p><div class="seg" id="goal">'+[5,10,20,30].map(n=>'<button type="button" data-goal="'+n+'" class="'+(progress.goal===n?'on':'')+'">'+n+'</button>').join('')+'</div></section>');
 $('#goal').addEventListener('click',e=>{const b=e.target.closest('[data-goal]');if(!b)return;progress.goal=+b.dataset.goal;persist();viewProgress();});
}

/* =========================================================================
 * Start
 * ========================================================================= */
Account.start({key:STORAGE_KEY,home:false,merge:mergeProgress,
 onSync:ok=>{storageOK=ok;},
 onReady:data=>{progress={...fresh(),...(data||{})};progress.streak={...fresh().streak,...progress.streak};progress.daily={...fresh().daily,...progress.daily};progress.lessonMastery={...progress.lessonMastery};$('#app').innerHTML='';render();}
});
/* Exposed for automated checks of the course content. */
window.MathsLab={CHAPTERS,UNITS,buildQuestion,answerHTML};
})();
