/*
 * Automated checks for lab kit content (Physics Lab, CS Lab).
 * Run: node tools/labkit-check/check.js physicslab|cslab [seedsPerType] [chapterIdFilter]
 *  - every question generator runs for many seeds without throwing
 *  - the stated answer passes the lab's own answer checker (so a correct learner can always be marked right)
 *  - no NaN / undefined / Infinity leaks into question text, answers or worked solutions
 *  - every piece of LaTeX compiles in KaTeX
 *  - booklet keys used by questions exist in the official booklet data, and lesson sections render
 */
const fs=require('fs'),path=require('path'),vm=require('vm');
let problems=0,questions=0;const seen=new Set();
const root=path.join(__dirname,'..','..');
const lab=process.argv[2]||'physicslab',seeds=+process.argv[3]||150,filter=process.argv[4]||'';
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
const load=f=>vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const html=fs.readFileSync(path.join(root,lab,'index.html'),'utf8');
['mllab/vendor/katex/katex.min.js'].forEach(f=>{const k={module:{exports:{}},exports:{}};vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),Object.assign(k,{self:k,window:k}));ctx.katex=k.module.exports.default||k.module.exports||k.katex;});
for(const m of html.matchAll(/src="\/((?:mathslab\/engine|labkit\/kit|[a-z]+lab\/(?:course|bank|chapters\/[^"?]+)))\.js/g)){vm.runInContext('var MX=window.MX,LK=window.LK,PH=window.PH,CSX=window.CSX,labChapter=window.labChapter;',ctx);load(m[1]+'.js');}
const MX=ctx.window.MX,LK=ctx.window.LK,LAB=ctx.window.LAB,CHAPTERS=ctx.window.LAB_CHAPTERS,katex=ctx.katex;
const BK={BOOKLET:LAB.formulae||{}};
const report=(where,msg)=>{const key=where.split('#')[0]+'|'+msg.slice(0,60);if(seen.has(key))return;seen.add(key);problems++;console.log('✗',where,'—',msg);};
function texCheck(where,text){
 if(typeof text!=='string')return;
 if(/NaN|undefined|Infinity|\[object/.test(text.replace(/\\infty/g,'')))report(where,'bad value in text: '+text.slice(0,140));
 const maths=[...text.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)].map(m=>[m[1]||m[2],!!m[1]]);
 for(const [m,display] of maths){try{katex.renderToString(m,{throwOnError:true,displayMode:display});}catch(e){report(where,'KaTeX: '+e.message.slice(0,120)+' in '+m.slice(0,120));}}
 if(/(^|[^\\])\\(frac|sqrt|left|right)\b/.test(text.replace(/\$\$[\s\S]*?\$\$/g,'').replace(/\$[^$]*\$/g,'')))report(where,'LaTeX outside $…$: '+text.slice(0,100));
}
function canonical(a){
 if(a.typed!=null)return a.typed;
 const n=v=>Number.isInteger(v)?String(v):(Math.abs(v)<1e-4||Math.abs(v)>1e9?v.toExponential(10):v.toFixed(10));
 switch(a.type){
  case 'num':return n(a.value);
  case 'list':return a.values.map(n).join(', ');
  case 'point':return '('+a.values.map(n).join(', ')+')';
  case 'points':return a.values.map(p=>'('+p.map(n).join(', ')+')').join(', ');
  case 'expr':return a.expr+(a.plusC?' + c':'');
  case 'eq':return '0 = '+a.expr;
  case 'ineq':return a.intervals.map(([lo,hi,li,hi2])=>{const v=a.var||'x';if(!isFinite(lo))return v+(hi2?'<=':'<')+n(hi);if(!isFinite(hi))return v+(li?'>=':'>')+n(lo);return n(lo)+(li?'<=':'<')+v+(hi2?'<=':'<')+n(hi);}).join(' or ');
  case 'mc':return a.correct;
  case 'text':return a.accept[0];
 }
}
if(!filter){
 const ids=new Set();for(const ch of CHAPTERS){if(ids.has(ch.id))report(ch.id,'duplicate chapter id');ids.add(ch.id);if(!LAB.units.some(u=>u.id===ch.unit))report(ch.id,'unknown unit '+ch.unit);}
 for(const c of LAB.cards.deck){texCheck('card '+c.front,c.front);texCheck('card '+c.front,c.back);}
 for(const it of LAB.sort.items){texCheck('sort',it.q);texCheck('sort',it.why||'');}
 for(const f of Object.values(BK.BOOKLET))texCheck('formula '+f.sec,'$'+f.tex+'$');
 texCheck('ref page',LAB.ref.render());
}
for(const ch of CHAPTERS){
 if(filter&&!ch.id.includes(filter))continue;
 if(!ch.types?.length)report(ch.id,'no question types');
 (ch.defs||[]).forEach(d=>{texCheck(ch.id+' defs',d[0]);texCheck(ch.id+' defs',d[1]);});
 if(ch.types.length<4)report(ch.id,'only '+ch.types.length+' question types');
 ch.learn.forEach((s,i)=>{
  const w=ch.id+' learn['+i+']';
  if(s.t==='formula'){if(s.ref&&!BK.BOOKLET[s.ref])report(w,'unknown formula key '+s.ref);if(!s.ref)texCheck(w,'$'+s.tex+'$');texCheck(w,s.where);}
  else if(s.t==='explore'){const p={};s.params.forEach(q=>p[q.id]=q.value);try{const sp=s.plot(p);MX.plotSVG({view:sp.view||s.view,...sp});texCheck(w,s.readout?s.readout(p):'');}catch(e){report(w,'explorer failed: '+e.message);}
   // sweep every slider across its range
   for(const q of s.params)for(let v=q.min;v<=q.max+1e-9;v+=(q.max-q.min)/6){const pp={...p,[q.id]:+v.toFixed(4)};try{s.plot(pp);s.readout&&texCheck(w,s.readout(pp));}catch(e){report(w,'explorer failed at '+q.id+'='+v+': '+e.message);}}}
  else for(const k of ['h','b','q','where'])texCheck(w,s[k]);
  if(s.t==='formula'&&s.ref&&!BK.BOOKLET[s.ref])report(w,'unknown formula key '+s.ref);
  if(s.steps)s.steps.forEach(st=>{texCheck(w,st[0]);texCheck(w,st[1]);});
 });
 const ids=new Set();
 for(const t of ch.types){
  if(ids.has(t.id))report(ch.id,'duplicate type id '+t.id);ids.add(t.id);
  for(const k of t.booklet||[])if(!BK.BOOKLET[k])report(ch.id+'/'+t.id,'unknown booklet key '+k);
  for(let s=1;s<=seeds;s++){
   const w=ch.id+'/'+t.id+'#'+s;let q;
   try{q=t.gen(MX.rng(s*7919+13));}catch(e){report(w,'generator threw: '+e.message);continue;}
   questions++;
   if(!q||typeof q.q!=='string')report(w,'no question text');
   const parts=q.parts||[{a:q.a}];
   if(!parts.length||parts.some(p=>!p.a))report(w,'missing answer spec');
   if(!q.steps?.length)report(w,'no worked solution steps');
   for(const k of q.booklet||[])if(!BK.BOOKLET[k])report(w,'unknown booklet key '+k);
   texCheck(w,q.q);texCheck(w,q.hint);(q.steps||[]).forEach(st=>{texCheck(w,st[0]);texCheck(w,st[1]);});
   if(q.fig&&/NaN|undefined/.test(q.fig))report(w,'bad figure');
   parts.forEach((p,i)=>{
    const a=p.a;if(!a)return;texCheck(w,p.label);texCheck(w,p.q);
    if(a.show)texCheck(w,a.type==='mc'||a.type==='text'?a.show:'$'+a.show+'$');
    if(a.type==='mc'){a.options.forEach(o=>texCheck(w,o));if(new Set(a.options).size!==a.options.length)report(w,'duplicate MC options: '+a.options.join(' | '));if(!(a.correct>=0&&a.correct<a.options.length))report(w,'MC correct index out of range');}
    if(a.type==='num'&&!isFinite(a.value))report(w,'non-finite answer');
    if(a.type==='list'&&a.values.some(v=>!isFinite(v)))report(w,'non-finite list answer');
    const res=LK.check(a,canonical(a));
    if(!res.ok)report(w,'own answer rejected: part '+i+' '+JSON.stringify(a).slice(0,200)+' → '+JSON.stringify(res));
   });
  }
 }
}
console.log(CHAPTERS.length+' chapters, '+CHAPTERS.reduce((s,c)=>s+c.types.length,0)+' question types, '+questions+' questions generated, '+problems+' problem(s)');
process.exit(problems?1:0);
