/*
 * Lab XP: XP, levels and mastery for the programming labs (C Lab, C# Lab, Assembly Lab, SQL Lab, ML Lab).
 * Uses the same level curve as the A level labs: level L starts at 50·L·(L−1) XP.
 *
 * XP
 *  - Finishing a lesson for the first time:  LESSON_XP (40).
 *  - Solving a challenge for the first time: CHALLENGE_XP_PER_DIFFICULTY × difficulty (10–100).
 * Mastery XP
 *  - Finishing a lesson or challenge you have already finished earns half its XP again, as mastery XP.
 *  - Mastery XP is paid once per lesson or challenge per day, so it rewards coming back to something
 *    on another day rather than pressing Submit twice.
 *  - Each different day you finish something raises its mastery rank:
 *      1 day → Learned ●○○, 2 days → Practised ●●○, 3 or more days → Mastered ●●●
 *
 * Saved with the rest of the lab's progress:
 *  xp, masteryXP, mastery: {'lesson:<id>' or 'challenge:<id>': {days, last}}  (last is a YYYY-MM-DD day, or null)
 *
 * Usage (see clab/app.js):
 *  const XP=LabXP.create({lessons, challenges, getProgress:()=>progress, save:persist, isDone:(kind,id)=>…});
 *  mergeProgress: return {...merged, ...LabXP.merge(cloud, local)}
 *  after loading or resetting progress: XP.ensure()
 *  when every test passes: const reward=XP.complete(kind, task, anchorElement)
 */
(function(){
'use strict';

const LESSON_XP=40;
const CHALLENGE_XP_PER_DIFFICULTY=10;
const MASTERY_SHARE=0.5;
const MASTERED_DAYS=3;
const RANK_NAMES=['Not started','Learned','Practised','Mastered'];
const LEVEL_TITLES=['Newcomer','Tinkerer','Apprentice','Coder','Debugger','Builder','Engineer','Architect','Expert','Guru','Legend'];

const xpAtLevelStart=level=>50*level*(level-1);
function levelOf(xp){
 let level=1;
 while(xp>=xpAtLevelStart(level+1))level++;
 const levelStart=xpAtLevelStart(level),nextLevelStart=xpAtLevelStart(level+1);
 return {level,title:LEVEL_TITLES[Math.min(level-1,LEVEL_TITLES.length-1)],into:xp-levelStart,need:nextLevelStart-levelStart};
}
const dayKey=(date=new Date())=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
const baseXP=(kind,task)=>kind==='lesson'?LESSON_XP:CHALLENGE_XP_PER_DIFFICULTY*(task.difficulty||1);
const masteryXP=(kind,task)=>Math.round(baseXP(kind,task)*MASTERY_SHARE);
const percent=(part,whole)=>whole?Math.round(100*part/whole):0;

/* Combine two copies of progress (cloud and this device): keep the larger totals and the furthest mastery. */
function merge(cloud,local){
 const result={};
 for(const field of ['xp','masteryXP']){
  const values=[cloud?.[field],local?.[field]].filter(v=>typeof v==='number');
  if(values.length)result[field]=Math.max(...values);
 }
 const mastery={...(local?.mastery||{})};
 for(const [key,record] of Object.entries(cloud?.mastery||{})){
  const other=mastery[key];
  mastery[key]=other?{days:Math.max(record.days||0,other.days||0),last:[record.last,other.last].filter(Boolean).sort().pop()||null}:record;
 }
 result.mastery=mastery;
 return result;
}

function create(options){
 const progress=()=>options.getProgress();
 const recordKey=(kind,id)=>kind+':'+id;
 const recordOf=(kind,id)=>progress().mastery?.[recordKey(kind,id)]||null;
 const allTasks=()=>[...options.lessons.map(task=>({kind:'lesson',task})),...options.challenges.map(task=>({kind:'challenge',task}))];

 /* Fill in the XP fields. Anything finished that has no mastery record yet (finished before XP existed,
    or on another device) is counted as learned once and earns its XP now. */
 function ensure(){
  const p=progress();
  let changed=false;
  if(!p.mastery||typeof p.mastery!=='object'){p.mastery={};changed=true;}
  if(typeof p.xp!=='number'){p.xp=0;changed=true;}
  if(typeof p.masteryXP!=='number'){p.masteryXP=0;changed=true;}
  for(const {kind,task} of allTasks()){
   const key=recordKey(kind,task.id);
   if(options.isDone(kind,task.id)&&!p.mastery[key]){p.mastery[key]={days:1,last:null};p.xp+=baseXP(kind,task);changed=true;}
  }
  if(changed)options.save();
  renderCard();
 }

 function rank(kind,id){
  const record=recordOf(kind,id);
  const days=record?record.days:options.isDone(kind,id)?1:0;
  return Math.min(MASTERED_DAYS,days);
 }
 const masteryXPReadyToday=(kind,id)=>{const record=recordOf(kind,id);return !!record&&record.last!==dayKey();};

 function dots(kind,id){
  const r=rank(kind,id);
  return '<span class="mastery-dots rank-'+r+'" title="Mastery: '+RANK_NAMES[r]+'" aria-label="Mastery: '+RANK_NAMES[r]+', '+r+' of 3">'+[0,1,2].map(i=>'<i class="'+(i<r?'on':'')+'"></i>').join('')+'</span>';
 }
 /* Shown next to a lesson or challenge title. */
 function badge(kind,task){
  const r=rank(kind,task.id);
  if(!r)return '<span class="xp-chip" title="XP for finishing this">+'+baseXP(kind,task)+' XP</span>';
  return '<span class="mastery-badge rank-'+r+'">'+dots(kind,task.id)+RANK_NAMES[r]+'</span>';
 }
 /* A line in the success banner: where this lesson or challenge is on the mastery track, and what's next. */
 function strip(kind,task,redoButton){
  const r=rank(kind,task.id),reward=masteryXP(kind,task);
  if(!r)return '';
  const ready=masteryXPReadyToday(kind,task.id);
  const text=ready
   ?(r>=MASTERED_DAYS?'Mastered. Keep it fresh: redo it from scratch for <b>+'+reward+' mastery XP</b>.':'Redo it from scratch for <b>+'+reward+' mastery XP</b> and move up to '+RANK_NAMES[r+1]+'.')
   :r>=MASTERED_DAYS?'Mastered! Come back another day and redo it for <b>+'+reward+' mastery XP</b>.'
   :(recordOf(kind,task.id).days>1?'Mastery XP earned today. ':'')+'Come back tomorrow, redo it from scratch for <b>+'+reward+' mastery XP</b> and reach '+RANK_NAMES[r+1]+'.';
  return '<div class="mastery-strip rank-'+r+'">'+dots(kind,task.id)+'<span class="mastery-text"><b class="mastery-rank">'+RANK_NAMES[r]+'</b> '+text+'</span>'+(ready&&redoButton?redoButton:'')+'</div>';
 }

 /* Call when every test passes. Records the completion, gives XP and returns {type, gain, rank, message}.
    type is 'first', 'mastery' or 'rested' (already earned mastery XP for this today). */
 function complete(kind,task,anchor){
  const p=progress(),key=recordKey(kind,task.id),today=dayKey();
  let record=p.mastery[key],type,gain=0;
  if(!record){record=p.mastery[key]={days:1,last:today};type='first';gain=baseXP(kind,task);}
  else if(record.last===today){type='rested';}
  else{record.days++;record.last=today;type='mastery';gain=masteryXP(kind,task);p.masteryXP+=gain;}
  const r=rank(kind,task.id),thing=kind==='lesson'?'lesson':'challenge';
  let message;
  if(type==='first')message='+'+gain+' XP. Come back on another day and solve it again from scratch for +'+masteryXP(kind,task)+' mastery XP.';
  else if(type==='mastery')message='🔁 +'+gain+' mastery XP. This '+thing+' is now '+RANK_NAMES[r]+' '+'●'.repeat(r)+'○'.repeat(3-r)+(r===MASTERED_DAYS&&record.days===MASTERED_DAYS?'. ★ Mastered!':'.');
  else message='You’ve already earned mastery XP for this '+thing+' today. Redo it tomorrow for +'+masteryXP(kind,task)+' mastery XP.';
  addXP(gain,anchor,type==='mastery'?'mastery XP':'XP');
  if(type==='mastery'&&r===MASTERED_DAYS&&record.days===MASTERED_DAYS)toast('★ Mastered: '+task.title,'mastery');
  return {type,gain,rank:r,message};
 }

 function addXP(amount,anchor,label){
  const p=progress();
  if(amount>0){
   const before=levelOf(p.xp).level;
   p.xp+=amount;
   options.save();
   if(anchor)pop('+'+amount+' '+(label||'XP'),anchor,label==='mastery XP');
   const after=levelOf(p.xp);
   if(after.level>before)toast('Level up! You’re now level '+after.level+': '+after.title,'level');
  }else options.save();
  renderCard();
 }

 function pop(text,anchor,isMastery){
  const box=anchor.getBoundingClientRect(),element=document.createElement('div');
  element.className='labxp-pop'+(isMastery?' mastery':'');
  element.textContent=text;
  element.style.left=(box.left+box.width/2)+'px';
  element.style.top=(box.top-6)+'px';
  document.body.append(element);
  setTimeout(()=>element.remove(),1300);
 }
 function toast(text,kind){
  document.querySelector('.labxp-toast')?.remove();
  const element=document.createElement('div');
  element.className='labxp-toast '+(kind||'');
  element.setAttribute('role','status');
  element.textContent=text;
  document.body.append(element);
  setTimeout(()=>window.Motion?window.Motion.leave(element,{translate:'0 14px'}):element.remove(),3200);
 }

 function counts(){
  const tally={learned:0,practised:0,mastered:0};
  for(const {kind,task} of allTasks()){const r=rank(kind,task.id);if(r===1)tally.learned++;else if(r===2)tally.practised++;else if(r>=3)tally.mastered++;}
  return tally;
 }
 /* Sidebar card (desktop) and topbar pill (phones). Call after the shell is drawn and whenever XP changes. */
 function renderCard(){
  const p=progress();if(typeof p.xp!=='number')return;
  const L=levelOf(p.xp),mastered=counts().mastered;
  const card=document.getElementById('xp-card');
  if(card)card.innerHTML='<a href="#/progress"><div class="xp-level">Level '+L.level+'</div><b>'+L.title+'</b><div class="xp-bar"><i style="width:'+percent(L.into,L.need)+'%"></i></div><small><span>'+L.into+' / '+L.need+' XP</span><span title="Mastered">★ '+mastered+'</span></small></a>';
  const pill=document.getElementById('xp-pill');
  if(pill)pill.textContent='Lv '+L.level+' · '+p.xp+' XP';
 }
 const cardSlot='<div class="xp-card" id="xp-card"></div>';
 const pillSlot='<a class="xp-pill" id="xp-pill" href="#/progress" aria-label="Your level and XP"></a>';

 /* How it works, for the top of the lessons and progress pages. */
 function explainer(){
  return '<div class="mastery-explainer"><b>Earn XP and master everything</b><ol>'+
   '<li>'+dotsFor(1)+'<span><b class="step-name">Learned</b> Finish a lesson (+'+LESSON_XP+' XP) or solve a challenge (+'+CHALLENGE_XP_PER_DIFFICULTY+' XP per difficulty point).</span></li>'+
   '<li>'+dotsFor(2)+'<span><b class="step-name">Practised</b> Come back on another day, start from scratch and pass it again for <b>half its XP as mastery XP</b>.</span></li>'+
   '<li>'+dotsFor(3)+'<span><b class="step-name">Mastered</b> Pass it on a third day. Mastery XP keeps coming once a day each time you redo it.</span></li></ol></div>';
 }
 const dotsFor=r=>'<span class="mastery-dots rank-'+r+'" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<r?'on':'')+'"></i>').join('')+'</span>';

 /* The XP and mastery section of the progress page. */
 function progressPanel(links){
  const p=progress(),L=levelOf(p.xp),tally=counts(),total=allTasks().length;
  const ready=allTasks().filter(({kind,task})=>masteryXPReadyToday(kind,task.id))
   .sort((a,b)=>(recordOf(a.kind,a.task.id).last||'').localeCompare(recordOf(b.kind,b.task.id).last||'')||rank(a.kind,a.task.id)-rank(b.kind,b.task.id))
   .slice(0,8);
  return '<section class="panel xp-panel"><div class="xp-head"><div><div class="xp-level">Level '+L.level+'</div><h2>'+L.title+'</h2><p>'+p.xp+' XP · '+(L.need-L.into)+' XP to level '+(L.level+1)+' · '+p.masteryXP+' of it from mastery</p></div><div class="xp-bar big"><i style="width:'+percent(L.into,L.need)+'%"></i></div></div>'+
   '<div class="mastery-tally">'+[['Learned',1,tally.learned],['Practised',2,tally.practised],['Mastered',3,tally.mastered]].map(([name,r,n])=>'<div class="tally rank-'+r+'">'+dotsFor(r)+'<b>'+n+'</b><span>'+name+'</span></div>').join('')+'<div class="tally"><b>'+percent(tally.mastered,total)+'%</b><span>of the lab mastered</span></div></div>'+
   explainer()+
   '<h3 class="ready-title">Ready for mastery XP today</h3>'+(ready.length?'<div class="ready-list">'+ready.map(({kind,task})=>'<a class="ready-row" href="'+links(kind,task)+'">'+dots(kind,task.id)+'<span>'+task.title.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))+'<small>'+(kind==='lesson'?'Lesson':'Challenge')+'</small></span><b>+'+masteryXP(kind,task)+' XP</b></a>').join('')+'</div>':'<p class="empty">Nothing yet. Anything you finish today will be ready for mastery XP from tomorrow.</p>')+
   '</section>';
 }

 return {ensure,complete,rank,dots,badge,strip,explainer,progressPanel,renderCard,cardSlot,pillSlot,baseXP,masteryXP,levelOf:()=>levelOf(progress().xp)};
}

window.LabXP={create,merge,levelOf,LESSON_XP,CHALLENGE_XP_PER_DIFFICULTY,MASTERY_SHARE};
})();
