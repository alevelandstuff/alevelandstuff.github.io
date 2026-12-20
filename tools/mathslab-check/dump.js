/* Prints one generated question per type (text, answer, steps) for reading through. node dump.js [chapterFilter] [seed] */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..','..');const filter=process.argv[2]||'',seed=+process.argv[3]||5;
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
const html=fs.readFileSync(path.join(root,'mathslab/index.html'),'utf8');
for(const m of html.matchAll(/src="\/(mathslab\/(?:engine|booklet|course|chapters\/[^"?]+)\.js)/g)){vm.runInContext('var MX=window.MX,mathsChapter=window.mathsChapter;',ctx);vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),ctx);}
const strip=s=>String(s??'').replace(/<br>/g,' | ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
for(const ch of ctx.window.MATHS_CHAPTERS){if(filter&&!ch.id.includes(filter))continue;
 for(const t of ch.types){const q=t.gen(ctx.window.MX.rng(seed*7919+13));const parts=q.parts||[{a:q.a}];
  console.log('\n## '+ch.id+'/'+t.id+'\nQ: '+strip(q.q)+'\nA: '+parts.map(p=>strip(p.label||'')+' '+strip(p.q||'')+' => '+JSON.stringify(p.a.type==='mc'?p.a.options[p.a.correct]:p.a.show??p.a.value??p.a.values??p.a.expr??p.a.intervals)).join(' ;; ')+'\nS: '+(q.steps||[]).map((s,i)=>(i+1)+'. '+strip(s[0])+': '+strip(s[1])).join('  '));}}
