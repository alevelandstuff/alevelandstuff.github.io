/* Checks SQL Lab's content without a browser.
   - every worked example runs and shows something; every model solution passes its own tests, with no warnings
   - starter code doesn't already pass
   - ORDER BY results have no ties, and queries have no duplicate records, so there's only one right answer
   - wrong answers fail: each condition dropped, each boundary moved, sorting dropped or reversed, plus wrong-answers.js
   Usage: node tools/sqllab-check/check.js */
const path=require('path'),fs=require('fs'),zlib=require('zlib');
const lab=path.join(__dirname,'../../sqllab');
const Engine=require(lab+'/engine.js'),DATABASES=require(lab+'/databases.js'),COURSE=require(lab+'/lessons.js'),CHALLENGES=require(lab+'/challenges.js');
const EXTRA=require('./wrong-answers.js');
let problems=0;
const fail=(where,message)=>{problems++;console.log('✘ '+where+': '+message);};

/* Plausible slips made from a correct answer. */
function mutants(source){
 const list=[],swap=(name,pattern,replacement)=>{for(const match of source.matchAll(pattern))list.push([name+' “'+match[0].trim().replace(/\s+/g,' ')+'”',source.slice(0,match.index)+match[0].replace(pattern,replacement)+source.slice(match.index+match[0].length)]);};
 const lines=source.split('\n');
 lines.forEach((line,i)=>{
  if(/^\s*AND /.test(line)&&!/BETWEEN/.test(lines[i-1]||''))list.push(['dropped “'+line.trim()+'”',lines.filter((_,j)=>j!==i).join('\n')+(/;\s*$/.test(line)?';':'')]);
  if(/^\s*ORDER BY/.test(line)){
   list.push(['dropped ORDER BY',lines.filter((_,j)=>j!==i).join('\n')]);
   list.push(['reversed ORDER BY',lines.map((l,j)=>j!==i?l:/DESC/.test(l)?l.replace('DESC','ASC'):l.replace(/\s*ASC$/,'')+' DESC').join('\n')]);
  }
  if(/^WHERE /.test(line)&&/^\s*AND /.test(lines[i+1]||'')){const next=lines[i+1].replace(/^\s*AND /,'WHERE ');list.push(['dropped “'+line+'”',[...lines.slice(0,i),next,...lines.slice(i+2)].join('\n')]);}
  else if(/^WHERE /.test(line))list.push(['dropped “'+line+'”',lines.filter((_,j)=>j!==i).join('\n')]);
 });
 swap('boundary',/ >= /g,' > ');swap('boundary',/ <= /g,' < ');swap('boundary',/ > /g,' >= ');swap('boundary',/ < /g,' <= ');
 if(/ OR /.test(source)){list.push(['OR became AND',source.replace(/ OR /g,' AND ')]);if(/\n\s*AND/.test(source)&&/\(/.test(source)&&/^(SELECT|UPDATE)/.test(source))list.push(['no brackets',source.replace(/[()]/g,'')]);}
 return list;
}

(async()=>{
 const init=require(lab+'/runtime/sql-wasm.js');
 Engine.start(await init({wasmBinary:zlib.gunzipSync(fs.readFileSync(lab+'/runtime/sql-wasm.wasm.gz'))}));
 const tasks=[...COURSE.LESSONS.map(t=>({kind:'lesson',...t})),...CHALLENGES.map(t=>({kind:'challenge',...t}))];
 const ids=new Set();let wrongCount=0;
 for(const task of tasks){
  const where=task.kind+' '+task.id,db=DATABASES[task.db],key=task.kind+task.id;
  if(ids.has(key))fail(where,'duplicate id');ids.add(key);
  if(!db){fail(where,'unknown database '+task.db);continue;}
  for(const block of task.learn||[])if(block.example){
   const outcome=Engine.run(db,block.example.code),n=block.example.code.split('\n').length;
   if(outcome.error)fail(where,'worked example: '+outcome.error);
   if(outcome.warnings.length)fail(where,'worked example warning: '+outcome.warnings[0].message);
   if(/^SELECT/.test(block.example.code)&&!outcome.results[0]?.rows.length)fail(where,'worked example finds nothing');
   if(block.example.notes.length!==n)fail(where,'worked example has '+n+' lines but '+block.example.notes.length+' notes');
   if(block.example.code===task.solution)fail(where,'worked example gives the task away');
  }
  const result=Engine.check(db,task,task.solution);
  if(!result.passed)fail(where,'solution fails: '+(result.error||[...result.tests.map(t=>t.problem),...result.rules].filter(Boolean).join(' / ')));
  if(result.shown.warnings.length)fail(where,'solution warning: '+result.shown.warnings[0].message);
  if(task.starter&&Engine.check(db,task,task.starter).passed)fail(where,'starter already passes');
  const type=Engine.taskType(task),variants=Engine.hiddenVariants(db,task);
  if(type!=='create'&&variants.length<4)fail(where,'only '+variants.length+' hidden variants');
  if(type==='query'){
   if(!!task.ordered!==/ORDER BY/.test(task.solution))fail(where,'ordered flag doesn’t match the solution');
   for(const rows of [undefined,...variants.map(v=>v.rows)]){
    const found=Engine.run(db,task.solution,rows).results[0].rows;
    if(!rows&&(found.length<1||found.length>10))fail(where,'returns '+found.length+' records on the visible data');
    if(new Set(found.map(r=>JSON.stringify(r))).size!==found.length)fail(where,'duplicate records in the answer');
    if(task.ordered){
     const sortField=/ORDER BY ([\w.]+)/.exec(task.solution)[1],keys=Engine.run(db,task.solution.replace(/^SELECT /,'SELECT '+sortField+' AS SortKey, '),rows).results[0].rows.map(r=>r[0]);
     if(new Set(keys).size!==keys.length){fail(where,'ties in ORDER BY '+sortField);break;}
    }
   }
  }
  for(const [name,source] of [...mutants(task.solution),...(EXTRA.wrong[task.id]||[]).map(s=>['extra wrong answer '+JSON.stringify(s),s])]){
   wrongCount++;if(Engine.check(db,task,source).passed)fail(where,'wrong answer passes: '+name);
  }
  for(const source of EXTRA.right[task.id]||[]){const r=Engine.check(db,task,source);if(!r.passed)fail(where,'right answer fails: '+JSON.stringify(source)+' '+(r.error||[...r.tests.map(t=>t.problem),...r.rules].filter(Boolean).join(' / ')));}
 }
 for(const [source,pattern] of EXTRA.messages){
  const r=Engine.run(DATABASES.vet,source),said=[r.error,...r.warnings.map(w=>w.message)].filter(Boolean).join(' ');
  if(!pattern.test(said))fail('message',JSON.stringify(source)+' said: '+said);
 }
 for(const source of EXTRA.quiet){const r=Engine.run(DATABASES.vet,source);if(r.error||r.warnings.length)fail('false alarm',JSON.stringify(source)+' said: '+(r.error||r.warnings[0].message));}
 console.log(COURSE.LESSONS.length+' lessons, '+CHALLENGES.length+' challenges, '+wrongCount+' wrong answers tried. '+(problems?problems+' problem(s).':'All good.'));
 process.exit(problems?1:0);
})();
