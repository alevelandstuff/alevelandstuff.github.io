/* Motion: shared slide-and-fade transitions for every lab.
 *
 * Motion.swap(container, update, options) replaces what is inside container.
 * The old view slides and fades out while the new one slides and fades in.
 * update() still runs synchronously, so code straight after the call sees the
 * new page exactly as it did before animations were added.
 *
 *   options.key      the same key as last time means "same view, just refreshed": no animation
 *   options.rank     a number for the view's place in the lab; a higher rank slides in from
 *                    the right (forwards), a lower rank from the left (backwards)
 *   options.initial  false skips the entrance the first time the container is filled
 *   options.fadeOnly fade without sliding
 *
 * Motion.enter(element, options) fades and slides one element in.
 * Motion.leave(element, options) fades and slides one element out, then removes it.
 *
 * The outgoing view is shown by a copy (a "ghost") kept inside a shadow root, so
 * document.querySelector and form controls never see it. Everything is skipped
 * when the reader prefers reduced motion.
 */
(function(){
 'use strict';

 const reducedMotion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 const EASE_OUT='cubic-bezier(.22,1,.36,1)';
 const EASE_IN='cubic-bezier(.4,0,.9,.4)';
 const SLIDE_DISTANCE=34;
 const RISE_DISTANCE=14;
 const ENTER_DURATION=440;
 const FADE_OUT_EASE='cubic-bezier(.2,.6,.4,1)';
 const EXIT_DURATION=220;
 const EXIT_FADE_DURATION=180;
 const ENTER_DELAY_AFTER_EXIT=90;
 const STAGGER_STEP=45;
 const MAX_STAGGERED_CHILDREN=6;
 const MAX_GHOST_ELEMENTS=5000;

 const viewStates=new WeakMap();
 const activeGhosts=new WeakMap();

 function canAnimate(){
  return !(reducedMotion&&reducedMotion.matches)&&typeof Element.prototype.animate==='function'&&!document.hidden;
 }

 function directionBetween(previousRank,nextRank){
  if(typeof previousRank!=='number'||typeof nextRank!=='number'||Number.isNaN(previousRank)||Number.isNaN(nextRank))return 1;
  return Math.sign(nextRank-previousRank);
 }

 function enterKeyframe(direction,fadeOnly){
  if(fadeOnly)return {opacity:0};
  if(direction===0)return {opacity:0,translate:'0 '+RISE_DISTANCE+'px'};
  return {opacity:0,translate:(direction*SLIDE_DISTANCE)+'px 0'};
 }
 function exitKeyframe(direction,fadeOnly){
  if(fadeOnly)return {opacity:0};
  if(direction===0)return {opacity:0,translate:'0 -'+Math.round(RISE_DISTANCE*.6)+'px'};
  return {opacity:0,translate:(-direction*SLIDE_DISTANCE*.7)+'px 0'};
 }

 /* ---------- The ghost of the outgoing view ---------- */
 let ghostStyleSheet=null,ghostStyleSignature='';
 function ruleCount(sheet){try{return sheet.cssRules.length;}catch{return -1;}}
 function stylesForGhosts(){
  if(typeof CSSStyleSheet!=='function'||!('adoptedStyleSheets' in Document.prototype))return null;
  const sheets=[...document.styleSheets];
  const signature=sheets.map(sheet=>(sheet.href||'inline')+':'+ruleCount(sheet)).join('|');
  if(ghostStyleSheet&&signature===ghostStyleSignature)return ghostStyleSheet;
  let cssText='';
  for(const sheet of sheets){
   let rules;try{rules=sheet.cssRules;}catch{continue;}
   for(const rule of rules)if(!(typeof CSSImportRule!=='undefined'&&rule instanceof CSSImportRule))cssText+=rule.cssText+'\n';
  }
  // The copy is a still picture: none of its own entrance animations should replay.
  cssText+='*,*::before,*::after{animation:none!important;transition:none!important}';
  try{
   const sheet=new CSSStyleSheet();
   sheet.replaceSync(cssText);
   ghostStyleSheet=sheet;ghostStyleSignature=signature;
  }catch{return null;}
  return ghostStyleSheet;
 }

 // cloneNode copies markup, not what the reader typed, drew or scrolled.
 function copyLiveState(source,copy){
  const sourceElements=source.getElementsByTagName('*'),copiedElements=copy.getElementsByTagName('*');
  const scrolled=[];
  for(let i=0;i<sourceElements.length;i++){
   const from=sourceElements[i],to=copiedElements[i];if(!to)break;
   const tag=from.tagName;
   if(tag==='INPUT'){to.value=from.value;to.checked=from.checked;}
   else if(tag==='TEXTAREA')to.value=from.value;
   else if(tag==='SELECT')to.selectedIndex=from.selectedIndex;
   else if(tag==='CANVAS'){try{to.getContext('2d').drawImage(from,0,0);}catch{}}
   if(from.scrollTop||from.scrollLeft)scrolled.push([to,from.scrollTop,from.scrollLeft]);
  }
  return scrolled;
 }

 function makeGhost(container){
  const rect=container.getBoundingClientRect();
  if(!rect.width||!rect.height||rect.bottom<=0||rect.top>=window.innerHeight)return null;
  if(container.getElementsByTagName('*').length>MAX_GHOST_ELEMENTS)return null;
  const styles=stylesForGhosts();if(!styles)return null;

  // Clip the ghost to the container's parent so it slides beneath the sidebar, not over it.
  const clipElement=container.parentElement&&container.parentElement!==document.body?container.parentElement:document.documentElement;
  const clipRect=clipElement===document.documentElement?{left:0,width:window.innerWidth}:clipElement.getBoundingClientRect();

  const host=document.createElement('div');
  host.className='motion-ghost';
  host.setAttribute('aria-hidden','true');
  host.inert=true;
  host.style.left=clipRect.left+'px';
  host.style.width=clipRect.width+'px';
  const shadow=host.attachShadow({mode:'open'});
  shadow.adoptedStyleSheets=[styles];

  // Rebuild the ancestor chain with boxless copies so selectors such as ".main .content > .panel" still match.
  let parent=shadow;
  const ancestors=[];
  for(let el=container.parentElement;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement)ancestors.unshift(el);
  for(const ancestor of ancestors){
   const box=ancestor.cloneNode(false);
   box.style.setProperty('display','contents','important');
   parent.append(box);parent=box;
  }

  const copy=container.cloneNode(true);
  const scrolled=copyLiveState(container,copy);
  const place={position:'absolute',left:(rect.left-clipRect.left)+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',margin:'0','box-sizing':'border-box','max-width':'none','min-height':'0',transform:'none'};
  for(const property in place)copy.style.setProperty(property,place[property],'important');
  parent.append(copy);
  document.body.append(host);
  for(const [element,top,left] of scrolled){element.scrollTop=top;element.scrollLeft=left;}
  return {host,copy};
 }

 // The old view accelerates away but fades early, so it is nearly gone before the new one arrives.
 function playExit(ghost,direction,fadeOnly){
  const remove=()=>ghost.host.remove();
  try{
   const {opacity,...movement}=exitKeyframe(direction,fadeOnly);
   if(movement.translate)ghost.copy.animate([{translate:'0 0'},movement],{duration:EXIT_DURATION,easing:EASE_IN,fill:'forwards'});
   ghost.copy.animate([{opacity:1},{opacity}],{duration:EXIT_FADE_DURATION,easing:FADE_OUT_EASE,fill:'forwards'}).finished.then(remove,remove);
  }catch{remove();}
  setTimeout(remove,EXIT_DURATION+500);
 }

 function playEnter(container,direction,{delay=0,fadeOnly=false,stagger=true}={}){
  const from=enterKeyframe(direction,fadeOnly);
  const children=[...container.children].filter(child=>child.getClientRects().length);
  const targets=children.length?children:[container];
  targets.forEach((child,index)=>{
   const step=stagger?Math.min(index,MAX_STAGGERED_CHILDREN)*STAGGER_STEP:0;
   try{child.animate([from,{opacity:1,translate:'0 0'}],{duration:ENTER_DURATION,delay:delay+step,easing:EASE_OUT,fill:'backwards'});}catch{}
  });
 }

 // Pages that jump back to the top after a swap should jump, not glide.
 function withInstantScroll(update){
  const root=document.documentElement,before=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';
  try{return update();}
  finally{requestAnimationFrame(()=>{root.style.scrollBehavior=before;});}
 }

 /* ---------- Public API ---------- */
 function swap(container,update,options={}){
  if(!container)return update();
  const previous=viewStates.get(container);
  const key=options.key;
  viewStates.set(container,{key,rank:options.rank});
  const sameView=previous&&key!==undefined&&previous.key===key;
  if(!canAnimate()||sameView||(!previous&&options.initial===false)){dropHandedOverGhost(container);return update();}

  const direction=previous?directionBetween(previous.rank,options.rank):0;
  activeGhosts.get(container)?.host.remove();
  const handed=handedOverGhosts.get(container);handedOverGhosts.delete(container);
  const ghost=handed||(container.childElementCount?makeGhost(container):null);
  if(ghost)activeGhosts.set(container,ghost);

  const result=withInstantScroll(update);
  playEnter(container,direction,{delay:ghost?ENTER_DELAY_AFTER_EXIT:0,fadeOnly:options.fadeOnly,stagger:options.stagger!==false});
  if(ghost)playExit(ghost,direction,options.fadeOnly);
  return result;
 }

 /* A lab that replaces its content element with a fresh, empty one calls
  * handOver(oldElement, newElement) just before the replacement. The old view is
  * captured while it is still on the page, and the next swap into the new element
  * slides it away. If no swap follows in the same task, the capture is discarded. */
 const handedOverGhosts=new WeakMap();
 function dropHandedOverGhost(container){
  const ghost=handedOverGhosts.get(container);
  if(ghost){ghost.host.remove();handedOverGhosts.delete(container);}
 }
 function handOver(oldElement,newElement){
  if(!oldElement||!newElement)return;
  const state=viewStates.get(oldElement);
  if(state)viewStates.set(newElement,state);
  activeGhosts.get(oldElement)?.host.remove();
  if(!canAnimate()||!oldElement.childElementCount)return;
  const ghost=makeGhost(oldElement);if(!ghost)return;
  handedOverGhosts.set(newElement,ghost);
  setTimeout(()=>dropHandedOverGhost(newElement),0);
 }

 function enter(element,{direction=0,delay=0,fadeOnly=false,duration=ENTER_DURATION}={}){
  if(!element||!canAnimate())return;
  try{element.animate([enterKeyframe(direction,fadeOnly),{opacity:1,translate:'0 0'}],{duration,delay,easing:EASE_OUT,fill:'backwards'});}catch{}
 }

 function leave(element,{direction=0,fadeOnly=false,duration=260,translate}={}){
  if(!element)return Promise.resolve();
  if(!canAnimate()||!element.isConnected){element.remove();return Promise.resolve();}
  const to=translate?{opacity:0,translate}:exitKeyframe(direction,fadeOnly);
  return new Promise(resolve=>{
   const done=()=>{element.remove();resolve();};
   try{element.animate([{opacity:1,translate:'0 0'},to],{duration,easing:EASE_IN,fill:'forwards'}).finished.then(done,done);}
   catch{done();}
  });
 }

 /* ---------- Moving between labs ----------
  * Full page loads cross-fade with the View Transitions API where the browser supports it
  * (see motion.css). Going back to the lab picker slides the other way. */
 // The incoming page runs the animation, so it decides the direction. This file is
 // loaded in <head> so the listener exists before the first frame is drawn.
 window.addEventListener('pagereveal',event=>{
  const transition=event.viewTransition;if(!transition)return;
  if(reducedMotion&&reducedMotion.matches){transition.skipTransition();return;}
  if(location.pathname==='/'||location.pathname==='/index.html')transition.types?.add('motion-back');
 });

 window.Motion={swap,handOver,enter,leave,canAnimate};
})();
