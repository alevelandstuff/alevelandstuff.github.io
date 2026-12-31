/* The task column on lesson pages, shared by every programming lab.
 *
 * On wide screens the task, the editor and the output sit in one column (.task-side) that stays
 * in view while the explanation scrolls. When the window is too short for all three, the column
 * scrolls by itself, so after Run or Submit it is moved to whatever the reader needs to see next.
 * On narrow screens the column isn't used and none of this moves the page.
 *
 *  - TaskColumn.follow(action) wraps a lab's Workspace.action
 *  - TaskColumn.jumpButton is the "Go to your task" link shown above the explanation on narrow screens
 */
(function(){
'use strict';
const $=selector=>document.querySelector(selector);

function reveal(element){
 const column=element?.closest('.task-side');if(!column?.getClientRects().length)return; // no box of its own on narrow screens
 const target=element.getBoundingClientRect(),view=column.getBoundingClientRect();
 if(target.top<view.top)column.scrollTop-=view.top-target.top;
 else if(target.bottom>view.bottom)column.scrollTop+=Math.min(target.bottom-view.bottom,target.top-view.top);
 // Near the top of the page the column hasn't reached its resting place yet, so its foot can be below the window.
 const below=element.getBoundingClientRect().bottom-innerHeight,travel=column.getBoundingClientRect().top-parseFloat(getComputedStyle(column).top);
 if(below>0&&travel>0)window.scrollBy(0,Math.min(below+16,travel));
}

function follow(action){
 return async name=>{
  if(name!=='run'&&name!=='submit')return action(name);
  const column=$('.task-side'),bannerBefore=$('#success-slot .success');
  reveal($('#output'));
  await action(name);
  if(!column?.isConnected)return; // moved to another page while it ran
  const banner=$('#success-slot .success');
  if(banner&&banner!==bannerBefore)reveal($('#success-slot'));
  else if($('#results .data-table')&&!$('#output .err'))reveal($('#results'));
  else reveal($('#output'));
 };
}

document.addEventListener('click',event=>{
 if(event.target.closest?.('[data-jump-task]'))$('#task-card')?.scrollIntoView({block:'start',behavior:window.Motion?.canAnimate()?'smooth':'auto'});
});

window.TaskColumn={follow,jumpButton:'<button type="button" class="btn jump-task" data-jump-task>Go to your task ↓</button>'};
})();
