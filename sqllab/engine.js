/*
 * SQL Lab — runs and marks SQL. Real queries on a real database: SQLite compiled to WebAssembly (runtime/, from sql.js).
 * Every run starts from a fresh copy of the practice database, so nothing can be broken for good.
 *
 * How Submit marks a task (check):
 *  - Queries:         your result must match the model answer's result (field order doesn't matter; row order only if task.ordered).
 *  - Changes to data: every table must end up the same as after the model answer.
 *  - CREATE TABLE:    the new table's fields, types, primary key and foreign keys must match the model answer's.
 *  Queries and changes are also run on hidden copies with the data shuffled, so a lucky or hard-coded answer fails.
 *
 * Works in the browser (window.SqlEngine) and in Node for tools/sqllab-check/check.js.
 */
(function(){
'use strict';

const HIDDEN_VARIANTS=8;
const MAX_ROWS=5000;
let SQL=null;

/* =========================================================================
 * Building databases
 * ========================================================================= */
function start(sqlModule){SQL=sqlModule;}
const isReady=()=>!!SQL;

function createStatement(table){
 const lines=table.fields.map(([name,type])=>'  '+name+' '+type);
 lines.push('  PRIMARY KEY ('+table.key.join(', ')+')');
 for(const [field,[otherTable,otherField]] of Object.entries(table.links||{}))lines.push('  FOREIGN KEY ('+field+') REFERENCES '+otherTable+'('+otherField+')');
 return 'CREATE TABLE '+table.name+' (\n'+lines.join(',\n')+'\n)';
}
function build(definition,rowsByTable){
 const db=new SQL.Database();
 db.run('PRAGMA foreign_keys=ON');
 for(const table of definition.tables){
  db.run(createStatement(table));
  const insert=db.prepare('INSERT INTO '+table.name+' VALUES ('+table.fields.map(()=>'?').join(',')+')');
  for(const row of rowsByTable?.[table.name]||table.rows)insert.run(row);
  insert.free();
 }
 return db;
}

/* Hidden copies of the data: shuffle every column that isn't the whole primary key. Repeatable for a given seed. */
function seededRandom(seed){
 let state=seed*2654435761>>>0;
 return ()=>{state=state+0x6D2B79F5>>>0;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
function shuffledRows(definition,seed){
 const random=seededRandom(seed),result={};
 for(const table of definition.tables){
  const rows=table.rows.map(row=>row.slice());
  table.fields.forEach(([name],column)=>{
   if(table.key.length===1&&table.key[0]===name)return;
   const values=rows.map(row=>row[column]);
   for(let i=values.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[values[i],values[j]]=[values[j],values[i]];}
   rows.forEach((row,i)=>{row[column]=values[i];});
  });
  const keyColumns=table.key.map(name=>table.fields.findIndex(([field])=>field===name)),seen=new Set();
  result[table.name]=rows.filter(row=>{const key=keyColumns.map(c=>row[c]).join('|');if(seen.has(key))return false;seen.add(key);return true;});
 }
 return result;
}

/* =========================================================================
 * Running SQL
 * ========================================================================= */
const lineAt=(source,position)=>source.slice(0,Math.max(0,position)).split('\n').length;

/* Runs every statement in the source. Returns {results:[{columns,rows}], changes, statements, error, line}. */
function execute(db,source){
 const outcome={results:[],changes:0,statements:0,error:null,line:null};
 if(!stripComments(source).replace(/[;\s]/g,'')){outcome.error='There’s no SQL to run yet. Write a statement first.';return outcome;}
 if(/\bRECURSIVE\b/i.test(blankStrings(source))){outcome.error='RECURSIVE queries are switched off here because they can run forever. You don’t need them for A-level.';return outcome;}
 let iterator=null,statementStart=0,statement=null;
 try{
  iterator=db.iterateStatements(source);
  for(;;){
   statementStart=source.length-iterator.getRemainingSQL().length;
   const next=iterator.next();
   if(next.done)break;
   statement=next.value;outcome.statements++;
   const columns=statement.getColumnNames();
   if(columns.length){
    const rows=[];
    while(statement.step()){rows.push(statement.get());if(rows.length>MAX_ROWS)throw new Error('too many rows');}
    outcome.results.push({columns,rows});
   }else{statement.step();outcome.changes+=/^\s*(INSERT|UPDATE|DELETE)/i.test(stripComments(statement.getSQL()))?db.getRowsModified():0;}
  }
 }catch(problem){
  const message=String(problem.message||problem);
  const failing=source.slice(statementStart);
  const near=/near "([^"]+)"|unrecognized token: "(.+)"$|no such (?:column|table): (.+)$|ambiguous column name: (.+)$/.exec(message);
  const token=near&&(near[1]||near[2]||near[3]||near[4]);
  const lead=/^(\s|--[^\n]*\n)*/.exec(failing)[0].length;
  const offset=token?locate(db,blankComments(failing),token,/syntax error/.test(message)):-1;
  outcome.line=lineAt(source,statementStart+(offset>=0?offset:lead));
  outcome.error=explainError(message,failing,offset);
 }
 return outcome;
}
/* Where the problem word is. A word can appear more than once, so for a syntax error, find the first place
   where cutting the statement off just after the word gives the same error. */
function locate(db,code,token,isSyntaxError){
 const escaped=token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),pattern=new RegExp(/^\w+$/.test(token)?'\\b'+escaped+'\\b':escaped,'g');
 const places=[...code.matchAll(pattern)].map(match=>match.index);
 if(isSyntaxError)for(const place of places){
  try{db.prepare(code.slice(0,place+token.length)).free();}
  catch(problem){if(String(problem.message).includes('near "'+token+'"'))return place;}
 }
 return places.length?places[0]:-1;
}
/* Everything currently in the database: [{name, columns:[{name,type,key}], rows}]. */
function snapshot(db){
 const names=(db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")[0]?.values||[]).map(row=>row[0]);
 return names.map(name=>{
  const quoted='"'+name.replace(/"/g,'""')+'"';
  const columns=(db.exec('PRAGMA table_info('+quoted+')')[0]?.values||[]).map(row=>({name:row[1],type:row[2],key:row[5]}));
  const links={};
  for(const row of db.exec('PRAGMA foreign_key_list('+quoted+')')[0]?.values||[])links[row[3].toLowerCase()]=[row[2],row[4]];
  return {name,columns,links,rows:db.exec('SELECT * FROM '+quoted)[0]?.values||[]};
 });
}
/* Run a script on a fresh copy of a practice database. */
function run(definition,source,rowsByTable){
 const db=build(definition,rowsByTable);
 try{
  const before=snapshot(db),outcome=execute(db,source);
  return {...outcome,before,after:snapshot(db),warnings:warnings(source)};
 }finally{db.close();}
}

/* =========================================================================
 * Error messages in plain English
 * ========================================================================= */
/* Copies of the source with parts blanked out by spaces, so positions still line up. */
const blankOut=text=>text.replace(/[^\n]/g,' ');
function blankComments(source){return source.replace(/'(?:[^']|'')*'|"[^"]*"|--[^\n]*|\/\*[\s\S]*?\*\//g,part=>/^['"]/.test(part)?part:blankOut(part));}
function stripComments(source){return blankComments(source);}
function blankStrings(source){return blankComments(source).replace(/'(?:[^']|'')*'|"[^"]*"/g,part=>part[0]+'·'.repeat(part.length-2)+part[0]);}

function explainError(message,statement,offset){
 const code=blankStrings(statement);
 let match;
 if(/[‘’“”]/.test(code))return 'Those are curly quotes, probably from pasted text. Use straight ones: \'text\'.';
 if((match=/no such table: (.+)/.exec(message)))return 'There’s no table called '+match[1]+'. Check the spelling against the list of tables.';
 if((match=/no such column: (.+)/.exec(message))){
  if(/^\s*SELECT\b/i.test(code)&&!/\bFROM\b/i.test(code))return 'There’s no FROM clause, so SQL doesn’t know which table to look in. Write SELECT fields, then FROM table.';
  if(match[1].includes('.'))return 'SQL can’t find '+match[1]+'. Check that the table is in your FROM clause and that the field is in that table.';
  return 'There’s no field called '+match[1]+' in the tables you’re using. If '+match[1]+' is a piece of text, put it in quotes: \''+match[1]+'\'. If it’s a field, check the spelling and that its table is in FROM.';
 }
 if((match=/ambiguous column name: (.+)/.exec(message)))return match[1]+' is in more than one of your tables, so SQL can’t tell which you mean. Write the table name first, like Table.'+match[1].split('.').pop()+'.';
 if((match=/unrecognized token: "(.+)"$/.exec(message))){
  if(/^['"]/.test(match[1]))return 'A quote is never closed. Text needs a quote at both ends: \'text\'.';
  if(/^\d/.test(match[1]))return match[1]+' looks like text, so it needs quotes: \''+match[1]+'\'.';
  if(match[1]==='#')return 'Write dates here as \'YYYY-MM-DD\', in quotes. (AQA mark schemes have accepted # around dates too, but this database doesn’t.)';
  return 'SQL doesn’t understand '+match[1]+'.';
 }
 if(/near "#/.test(message))return 'Write dates here as \'YYYY-MM-DD\', in quotes. (AQA mark schemes have accepted # around dates too, but this database doesn’t.)';
 if((match=/(\d+) values for (\d+) columns/.exec(message)))return 'You listed '+match[2]+' field'+(match[2]==='1'?'':'s')+' but gave '+match[1]+' value'+(match[1]==='1'?'':'s')+'. There must be one value for each field, in the same order.';
 if((match=/table (.+) has (\d+) columns but (\d+) values/.exec(message)))return match[1]+' has '+match[2]+' fields but you gave '+match[3]+' value'+(match[3]==='1'?'':'s')+'. Give a value for every field, or list the fields you’re filling in after the table name.';
 if((match=/table (.+) has no column named (.+)/.exec(message)))return match[1]+' has no field called '+match[2]+'. Check the spelling.';
 if((match=/UNIQUE constraint failed: (.+)/.exec(message)))return 'A record with that primary key ('+match[1]+') already exists. Primary keys must be unique.';
 if((match=/NOT NULL constraint failed: (.+)/.exec(message)))return match[1]+' was set up as NOT NULL, so it must be given a value.';
 if(/FOREIGN KEY constraint failed/.test(message))return /^\s*DELETE/i.test(code)
  ?'Other records still refer to a record you’re deleting, through a foreign key. The database refuses, because those records would point at nothing. Delete the records that refer to it first.'
  :'A foreign key value doesn’t match any record in the linked table. The database refuses, because the new value would point at nothing.';
 if(/foreign key mismatch/.test(message))return 'A foreign key must point at the primary key of the other table. Check the table and field after REFERENCES.';
 if((match=/table (.+) already exists/.exec(message)))return 'There’s already a table called '+match[1]+'.';
 if(/too many rows/.test(message))return 'That query makes more than '+MAX_ROWS+' records. You probably haven’t linked your tables together.';
 if(/incomplete input/.test(message)){
  const opened=(code.match(/\(/g)||[]).length,closed=(code.match(/\)/g)||[]).length;
  return opened>closed?'A bracket is opened but never closed.':'The statement stops too early. Something is missing at the end.';
 }
 if((match=/near "([^"]+)"/.exec(message)))return explainSyntax(match[1],code,offset);
 return message.charAt(0).toUpperCase()+message.slice(1)+'.';
}
function explainSyntax(token,code,offset){
 const upper=token.toUpperCase(),before=code.slice(0,Math.max(0,offset)).trimEnd();
 if(/\bINNERJOIN\b/i.test(code))return 'INNER JOIN is two words.';
 if(/\bORDERBY\b/i.test(code))return 'ORDER BY is two words.';
 if(/=[<>]/.test(code))return 'Write the comparison the other way round: >= or <=, with the = last.';
 if(upper==='*'&&/^\s*DELETE/i.test(code))return 'DELETE removes whole records, so it doesn’t take a list of fields or a *. Write DELETE FROM table.';
 if(upper==='WHERE'&&/^\s*INSERT/i.test(code))return 'INSERT INTO adds a new record, so it has no WHERE. To change a record that already exists, use UPDATE.';
 if(/^(DESCENDING|ASCENDING)$/.test(upper))return 'Use the short form: '+(upper==='DESCENDING'?'DESC':'ASC')+'.';
 if(/,$/.test(before))return 'There’s an extra comma before '+token+'.';
 if(upper==='WHERE'&&/\bORDER\s+BY\b/i.test(before))return 'ORDER BY must come after WHERE. The order is SELECT, FROM, WHERE, ORDER BY.';
 if(upper==='FROM'&&/\bWHERE\b/i.test(before))return 'FROM must come before WHERE. The order is SELECT, FROM, WHERE, ORDER BY.';
 if(/^(SELECT|INSERT|UPDATE|DELETE|CREATE)$/.test(upper)&&before)return 'If '+upper+' starts a new statement, end the one before it with a semicolon.';
 if(/^\s*CREATE/i.test(code)&&/\bKEY$/i.test(before))return 'Put the key field in brackets: '+(/FOREIGN\s+KEY$/i.test(before)?'FOREIGN KEY':'PRIMARY KEY')+' ('+token+').';
 if(/^\s*CREATE/i.test(code)&&/^\d+$/.test(token))return 'Put the length in brackets straight after the type, like VARCHAR('+token+').';
 return 'Something is wrong at or just before “'+token+'”. Check for a missing comma, quote or keyword, or a misspelled word.';
}

/* Mistakes that SQL runs without complaint but that almost never mean what the writer intended. */
function warnings(source){
 const found=[],code=blankStrings(source),text=blankComments(source);
 const add=(index,message)=>found.push({line:lineAt(source,index),message});
 let match;
 const literal='(?:\'·*\'|"·*"|\\d+(?:\\.\\d+)?)';
 if((match=new RegExp('\\b(OR|AND)\\s+'+literal+'\\s*(?=$|[;)]|\\bAND\\b|\\bOR\\b|\\bORDER\\b)','i').exec(code))&&!(match[1].toUpperCase()==='AND'&&/\bBETWEEN\b[^;]*$/i.test(code.slice(0,match.index))))
  add(match.index,'Each side of '+match[1].toUpperCase()+' must be a full comparison. Write the field again: Field = a '+match[1].toUpperCase()+' Field = b.');
 if((match=/\bSET\b([^;]*?)(?=\bWHERE\b|;|$)/i.exec(code))&&/\bAND\b/i.test(match[1]))add(match.index+match[0].search(/\bAND\b/i),'In SET, separate the changes with commas, not AND.');
 if((match=/(^|[^\w'"·-])(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})(?!['"\w])/.exec(code)))add(match.index+match[1].length,'That date has no quotes, so SQL treats it as a sum. Write \'YYYY-MM-DD\'.');
 if((match=/['"](?:\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}[\/.]\d{1,2}[\/.]\d{1,2})['"]/.exec(text)))add(match.index,'Dates in this database are stored as \'YYYY-MM-DD\', so write them that way round.');
 if((match=/[\w.]+\s*[<>]=?\s*[\w.]+\s*[<>]=?\s*[\w.]+/.exec(code)))add(match.index,'You can’t chain comparisons. Write two, joined with AND: Field >= a AND Field <= b.');
 if((match=/==/.exec(code)))add(match.index,'SQL uses a single = to compare. This database lets == through, but use = in the exam.');
 return found;
}

/* =========================================================================
 * Marking
 * ========================================================================= */
const normaliseValue=value=>typeof value==='number'?Math.round(value*1e6)/1e6:value;
const rowKey=row=>JSON.stringify(row.map(normaliseValue));
const plural=(n,word)=>n+' '+word+(n===1?'':'s');

/* Put the learner's fields in the model answer's order. Returns {rows} or {problem}. */
function alignFields(actual,expected){
 const have=actual.columns.map(c=>c.toLowerCase()),want=expected.columns.map(c=>c.toLowerCase());
 const missing=expected.columns.filter(c=>!have.includes(c.toLowerCase())),extra=actual.columns.filter(c=>!want.includes(c.toLowerCase()));
 if(missing.length&&actual.columns.length===expected.columns.length&&extra.length===missing.length)return {problem:'The fields are wrong. You selected '+extra.join(', ')+', but the question needs '+missing.join(', ')+'.'};
 if(missing.length)return {problem:'You haven’t selected '+missing.join(' or ')+'.'};
 if(extra.length)return {problem:'You selected '+(extra.length===1?'a field that isn’t':'fields that aren’t')+' asked for: '+extra.join(', ')+'.'};
 if(have.length!==want.length)return {problem:'You selected the same field more than once.'};
 const order=want.map(name=>have.indexOf(name));
 return {rows:actual.rows.map(row=>order.map(i=>row[i]))};
}
function difference(actualRows,expectedRows){
 const remaining=new Map();
 for(const row of expectedRows){const key=rowKey(row);remaining.set(key,(remaining.get(key)||0)+1);}
 let extra=0;
 for(const row of actualRows){const key=rowKey(row),count=remaining.get(key)||0;if(count)remaining.set(key,count-1);else extra++;}
 let missing=0;for(const count of remaining.values())missing+=count;
 return {extra,missing};
}
function compareQuery(actual,expected,ordered){
 if(!actual)return 'Your SQL didn’t return any results. This task needs a SELECT query.';
 const aligned=alignFields(actual,expected);
 if(aligned.problem)return aligned.problem;
 const {extra,missing}=difference(aligned.rows,expected.rows);
 if(extra||missing){
  const counts='You returned '+plural(actual.rows.length,'record')+' and there should be '+expected.rows.length+'.';
  return (extra&&missing?plural(extra,'record')+' shouldn’t be there and '+missing+(missing===1?' is':' are')+' missing.':extra?plural(extra,'record')+' shouldn’t be there.':plural(missing,'record')+(missing===1?' is':' are')+' missing.')+' '+counts;
 }
 if(ordered&&aligned.rows.some((row,i)=>rowKey(row)!==rowKey(expected.rows[i])))return 'The right records, but in the wrong order. Check ORDER BY.';
 return null;
}
function compareTables(actual,expected){
 for(const want of expected){
  const have=actual.find(t=>t.name.toLowerCase()===want.name.toLowerCase());
  if(!have)return 'The table '+want.name+' is missing.';
  const {extra,missing}=difference(have.rows,want.rows);
  if(extra||missing){
   if(have.rows.length===want.rows.length)return plural(missing,'record')+' in '+want.name+(missing===1?' doesn’t':' don’t')+' have the right values.';
   return want.name+' should finish with '+plural(want.rows.length,'record')+', but it has '+have.rows.length+'.';
  }
 }
 const added=actual.find(t=>!expected.some(e=>e.name.toLowerCase()===t.name.toLowerCase()));
 return added?'There’s an extra table called '+added.name+'.':null;
}

/* Data types by family, so INT and INTEGER (or VARCHAR and TEXT) count as the same. */
const TYPE_FAMILIES=[
 ['a whole number (INT)',/^(INT|INTEGER|SMALLINT|TINYINT|BIGINT|MEDIUMINT)(\s*\(\d+\))?$/],
 ['text (VARCHAR)',/^(VARCHAR2?|NVARCHAR|CHAR|NCHAR|CHARACTER|TEXT|STRING)(\s*\(\d+\))?$/],
 ['a decimal number (REAL)',/^(REAL|FLOAT|DOUBLE|DOUBLE PRECISION|DECIMAL|NUMERIC|MONEY|CURRENCY)(\s*\(\d+(\s*,\s*\d+)?\))?$/],
 ['a date (DATE)',/^(DATE|DATETIME|TIMESTAMP)$/],
 ['a time (TIME)',/^(TIME|DATETIME|TIMESTAMP)$/],
 ['true or false (BOOLEAN)',/^(BOOLEAN|BOOL|BIT)$/]
];
const familiesOf=type=>TYPE_FAMILIES.filter(([,pattern])=>pattern.test(type.trim().toUpperCase())).map(([name])=>name);
function compareNewTable(actual,want){
 const have=actual.find(t=>t.name.toLowerCase()===want.name.toLowerCase());
 if(!have)return 'There’s no table called '+want.name+' yet.';
 const find=(table,name)=>table.columns.find(c=>c.name.toLowerCase()===name.toLowerCase());
 for(const column of have.columns){
  if(!column.type)return column.name+' has no data type. Write one after the field name.';
  if(!familiesOf(column.type).length)return '“'+column.type+'” isn’t a data type for '+column.name+'. Check the spelling, and that there’s a comma after each field.';
 }
 for(const column of want.columns){
  const mine=find(have,column.name);
  if(!mine)return want.name+' needs a field called '+column.name+'.';
  const expectedFamilies=familiesOf(column.type);
  if(!familiesOf(mine.type).some(f=>expectedFamilies.includes(f)))return column.name+' should be '+expectedFamilies[0]+'. '+mine.type+' isn’t the best choice.';
 }
 const extra=have.columns.find(c=>!find(want,c.name));
 if(extra)return extra.name+' isn’t one of the fields asked for.';
 const keyOf=table=>table.columns.filter(c=>c.key).map(c=>c.name);
 const wantKey=keyOf(want),haveKey=keyOf(have),lower=list=>list.map(n=>n.toLowerCase()).sort().join();
 if(!haveKey.length)return want.name+' has no primary key.';
 if(lower(wantKey)!==lower(haveKey))return 'The primary key should be '+wantKey.join(' and ')+(wantKey.length>1?' together':'')+', not '+haveKey.join(' and ')+'.';
 for(const [field,[table]] of Object.entries(want.links)){
  const fieldName=find(want,field).name,link=have.links[field];
  if(!link)return fieldName+' should be a foreign key that references '+table+'.';
  if(link[0].toLowerCase()!==table.toLowerCase())return fieldName+' should reference '+table+', not '+link[0]+'.';
  const parent=actual.find(t=>t.name.toLowerCase()===table.toLowerCase());
  const parentKey=parent?.columns.filter(c=>c.key).map(c=>c.name)[0];
  if(link[1]&&parentKey&&link[1].toLowerCase()!==parentKey.toLowerCase())return fieldName+' should reference '+table+'('+parentKey+'), not '+table+'('+link[1]+').';
 }
 const wrongLink=Object.keys(have.links).find(field=>!want.links[field]);
 if(wrongLink)return find(have,wrongLink).name+' shouldn’t be a foreign key.';
 return null;
}

/* What kind of thing the task asks for, worked out from its model answer. */
function taskType(task){return /^\s*SELECT/i.test(task.solution)?'query':/\bCREATE\s+TABLE\b/i.test(task.solution)?'create':'change';}

/* Compare one run with the model answer's run. Returns a problem in words, or null if it's right. */
function compareRuns(task,mine,model){
 const type=taskType(task);
 if(type==='query')return compareQuery(mine.results[mine.results.length-1],model.results[0],task.ordered);
 const isNew=table=>!model.before.some(t=>t.name===table.name);
 if(type==='create')for(const table of model.after.filter(isNew)){const problem=compareNewTable(mine.after,table);if(problem)return problem;}
 if(type==='create'){
  // Compare new tables' rows by field name, since the fields may be in another order.
  const reorder=mine.after.map(table=>{const want=model.after.find(t=>t.name.toLowerCase()===table.name.toLowerCase());if(!want||!isNew(want))return table;const order=want.columns.map(c=>table.columns.findIndex(m=>m.name.toLowerCase()===c.name.toLowerCase()));return {...table,rows:table.rows.map(row=>order.map(i=>row[i]))};});
  return compareTables(reorder,model.after);
 }
 return compareTables(mine.after,model.after);
}

/* Shuffled copies on which the model answer works and has something to find. */
function hiddenVariants(definition,task){
 if(taskType(task)==='create')return [];
 const variants=[];
 for(let seed=1;seed<=60&&variants.length<HIDDEN_VARIANTS;seed++){
  const rows=shuffledRows(definition,seed),model=run(definition,task.solution,rows);
  if(model.error)continue;
  if(taskType(task)==='query'?model.results[0].rows.length:model.changes)variants.push({rows,model});
 }
 return variants;
}

/* Mark an answer. Returns {passed, error, line, tests:[{name, problem}], rules:[…], shown} where shown is the run on the visible data. */
function check(definition,task,source){
 const mine=run(definition,source);
 if(mine.error)return {passed:false,error:mine.error,line:mine.line,tests:[],rules:[],shown:mine};
 const tests=[{name:'The data you can see',problem:compareRuns(task,mine,run(definition,task.solution))}];
 const variants=hiddenVariants(definition,task);
 if(variants.length){
  let problem=null;
  for(const variant of variants){
   const attempt=run(definition,source,variant.rows);
   problem=attempt.error||compareRuns(task,attempt,variant.model);
   if(problem)break;
  }
  tests.push({name:'The same tables with different data (hidden)',problem});
 }
 const code=blankStrings(source);
 const rules=(task.requires||[]).filter(rule=>!rule.pattern.test(code)).map(rule=>rule.message);
 return {passed:tests.every(t=>!t.problem)&&!rules.length,error:null,line:null,tests,rules,shown:mine};
}

const api={start,isReady,run,check,build,shuffledRows,createStatement,taskType,hiddenVariants,compareRuns,blankStrings,blankComments};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.SqlEngine=api;
})();
