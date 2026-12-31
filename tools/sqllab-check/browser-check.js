/* Solves every SQL Lab lesson and challenge through the real page in Chromium, then opens each main page and reports console errors.
   Usage: serve the site root on http://127.0.0.1:8765, then: node tools/sqllab-check/browser-check.js
   Add SCREENSHOTS=folder to save a screenshot of some pages. */
const {chromium}=require('playwright');
const path=require('path');
const SITE='http://127.0.0.1:8765',folder=process.env.SCREENSHOTS,PAGES=4;
let problems=0;const errors=[];
const fail=message=>{problems++;console.log('✘ '+message);};
(async()=>{
 const browser=await chromium.launch();
 const open=async(viewport={width:1360,height:900})=>{
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.addInitScript(()=>sessionStorage.setItem('alevelandstuff-demo','1'));
  await page.goto(SITE+'/sqllab/');
  await page.waitForFunction(()=>window.SqlLabApp?.Engine.isReady());
  return page;
 };
 const go=async(page,route)=>{await page.evaluate(r=>{location.hash='#/'+r;},route);await page.waitForTimeout(350);};
 const shot=async(page,name)=>{if(folder){await page.waitForTimeout(300);await page.screenshot({path:path.join(folder,name+'.png'),fullPage:true});}};
 const list=await open();
 const tasks=await list.evaluate(()=>[...SqlLabApp.LESSONS.map(t=>['lesson',t.id,t.solution,t.title]),...SqlLabApp.CHALLENGES.map(t=>['challenge',t.id,t.solution,t.title])]);
 let solved=0;const queue=tasks.slice();
 const solver=async()=>{
  const page=await open();
  for(let task;(task=queue.shift());){
   const [kind,id,solution,title]=task;
   await go(page,kind+'/'+id);
   await page.waitForFunction(t=>document.querySelector('.title-row h1')?.textContent===t,title);
   if(kind==='lesson'&&(await page.$$eval('.example-result',els=>els.some(el=>!el.querySelector('tbody tr')))))fail(id+': worked example has no result');
   if(['two-tables','where'].includes(id))await shot(page,'before-'+id);
   await page.fill('#code-input','SELECT Nothing FROM Nowhere');await page.click('[data-action="submit"]');
   if(await page.$('#success-slot .success')||!(await page.$('.output .err')))fail(id+': a wrong answer was not reported');
   await page.fill('#code-input',solution);
   await page.click('[data-action="run"]');await page.click('[data-action="submit"]');
   if(await page.waitForSelector('#success-slot .success',{timeout:4000}).catch(()=>null))solved++;else fail(kind+' '+id+': '+await page.textContent('#output'));
   if(['update','bookings'].includes(id))await shot(page,'after-'+id);
  }
  await page.close();
 };
 const mainPages=async()=>{
  for(const name of ['lessons','challenges','progress','playground']){
   await go(list,name);
   if(name==='playground'){
    await list.selectOption('#playground-database','vet');
    if(!(await list.textContent('#playground-tables')).includes('Vet surgery'))fail('playground: changing database did nothing');
    await list.selectOption('#playground-database','school');await list.click('[data-action="run"]');
    if(!(await list.$('#results tbody tr')))fail('playground: no results');
   }
   await shot(list,name);
  }
  await list.goto(SITE+'/');await list.waitForSelector('.sql-pick');await shot(list,'home');
 };
 const phone=async()=>{
  const page=await open({width:390,height:844});
  for(const name of ['lessons','lesson/two-tables','lesson/create','playground','challenge/bookings']){
   await go(page,name);
   const wide=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(wide>0)fail(name+' is '+wide+'px too wide on a phone');
   await shot(page,'phone-'+name.replace('/','-'));
  }
 };
 await Promise.all([...Array.from({length:PAGES},solver),mainPages(),phone()]);
 if(errors.length){problems+=errors.length;console.log('Console errors:\n'+errors.join('\n'));}
 console.log(solved+' of '+tasks.length+' tasks solved in the browser. '+(problems?problems+' problem(s).':'All good.'));
 await browser.close();process.exit(problems?1:0);
})();
