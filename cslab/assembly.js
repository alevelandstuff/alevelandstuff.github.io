/*
 * CS Lab — Assembly course.
 * An AQA (7516/7517 Paper 2) assembly language simulator, an 18-lesson beginner course
 * built from coding challenges, and a challenge mode that unlocks once the course is done.
 *
 * Only the instructions on the AQA instruction set insert are supported:
 * LDR STR ADD SUB MOV CMP B BEQ BNE BGT BLT AND ORR EOR MVN LSL LSR HALT
 * with immediate (#n) and direct (memory address) addressing. Registers are R0–R12.
 * To keep binary easy to read, registers and memory hold 8-bit values (0–255).
 *
 * This file loads before the main CS Lab script; its UI functions use that script's
 * globals (progress, persist, shell, escapeHTML, Sound, toast) only when called.
 */
(function(){
'use strict';

/* =========================================================================
 * 1. The simulator: parse → run → check
 * ========================================================================= */

const WORD_MAX = 255;          // 8-bit registers and memory cells
const ADDRESS_MAX = 255;       // memory addresses 0–255
const REGISTER_COUNT = 13;     // R0–R12
const STEP_LIMIT = 50000;      // stops runaway loops

/* Operand kinds for each instruction, exactly as on the AQA insert. */
const INSTRUCTION_FORMS = {
 LDR:['register','address'], STR:['register','address'],
 ADD:['register','register','operand2'], SUB:['register','register','operand2'],
 MOV:['register','operand2'], CMP:['register','operand2'],
 B:['label'], BEQ:['label'], BNE:['label'], BGT:['label'], BLT:['label'],
 AND:['register','register','operand2'], ORR:['register','register','operand2'], EOR:['register','register','operand2'],
 MVN:['register','operand2'],
 LSL:['register','register','operand2'], LSR:['register','register','operand2'],
 HALT:[]
};

/* The AQA insert, used for the reference table and syntax reminders in error messages. */
const INSTRUCTION_REFERENCE = [
 ['LDR','LDR Rd, <memory ref>','Load the value stored in the memory location specified by <memory ref> into register d.'],
 ['STR','STR Rd, <memory ref>','Store the value that is in register d into the memory location specified by <memory ref>.'],
 ['ADD','ADD Rd, Rn, <operand2>','Add the value specified in <operand2> to the value in register n and store the result in register d.'],
 ['SUB','SUB Rd, Rn, <operand2>','Subtract the value specified by <operand2> from the value in register n and store the result in register d.'],
 ['MOV','MOV Rd, <operand2>','Copy the value specified by <operand2> into register d.'],
 ['CMP','CMP Rn, <operand2>','Compare the value stored in register n with the value specified by <operand2>.'],
 ['B','B <label>','Always branch to the instruction at position <label> in the program.'],
 ['BCOND','B<condition> <label>','Branch to the instruction at position <label> if the last comparison met the criterion specified by <condition>: EQ equal to, NE not equal to, GT greater than, LT less than.'],
 ['AND','AND Rd, Rn, <operand2>','Perform a bitwise logical AND operation between the value in register n and the value specified by <operand2> and store the result in register d.'],
 ['ORR','ORR Rd, Rn, <operand2>','Perform a bitwise logical OR operation between the value in register n and the value specified by <operand2> and store the result in register d.'],
 ['EOR','EOR Rd, Rn, <operand2>','Perform a bitwise logical XOR (exclusive or) operation between the value in register n and the value specified by <operand2> and store the result in register d.'],
 ['MVN','MVN Rd, <operand2>','Perform a bitwise logical NOT operation on the value specified by <operand2> and store the result in register d.'],
 ['LSL','LSL Rd, Rn, <operand2>','Logically shift left the value stored in register n by the number of bits specified by <operand2> and store the result in register d.'],
 ['LSR','LSR Rd, Rn, <operand2>','Logically shift right the value stored in register n by the number of bits specified by <operand2> and store the result in register d.'],
 ['HALT','HALT','Stops the execution of the program.']
];
function syntaxOf(mnemonic){
 const key=/^B(EQ|NE|GT|LT)$/.test(mnemonic)?'BCOND':mnemonic;
 const row=INSTRUCTION_REFERENCE.find(r=>r[0]===key);
 return row?row[1].replace('B<condition>',mnemonic):mnemonic;
}

/* Friendly redirects for instructions people expect but AQA doesn't have. */
const NOT_IN_AQA_SET = {
 OR:'Did you mean ORR? The AQA OR instruction is spelt ORR.',
 XOR:'Did you mean EOR? AQA calls exclusive or EOR.',
 NOT:'Did you mean MVN? MVN is the AQA NOT instruction.',
 LOAD:'Did you mean LDR? (LoaD Register)', LD:'Did you mean LDR?', STORE:'Did you mean STR? (STore Register)', ST:'Did you mean STR?',
 JMP:'Did you mean B? In AQA assembly, B <label> always branches.', JUMP:'Did you mean B? In AQA assembly, B <label> always branches.', BRA:'Did you mean B?', BAL:'Use plain B to always branch.',
 BGE:'There is no BGE in the AQA set. "x ≥ y" is the same as "not x < y", so branch with BLT to the other case instead.',
 BLE:'There is no BLE in the AQA set. "x ≤ y" is the same as "not x > y", so branch with BGT to the other case instead.',
 BE:'Did you mean BEQ?', BZ:'Did you mean BEQ? Compare with CMP Rn, #0 first.', BNZ:'Did you mean BNE? Compare with CMP Rn, #0 first.',
 MUL:'There is no multiply instruction in the AQA set. Use repeated addition in a loop, or shifts (LSL) for powers of 2.',
 DIV:'There is no divide instruction in the AQA set. Use repeated subtraction in a loop, or LSR for powers of 2.',
 INC:'There is no INC. Use ADD Rd, Rd, #1.', DEC:'There is no DEC. Use SUB Rd, Rd, #1.',
 INP:'INP is not in the AQA set (it is from a different simulator). Your inputs are already in memory or registers.',
 OUT:'OUT is not in the AQA set. Store your result in memory with STR instead.',
 END:'Did you mean HALT?', STOP:'Did you mean HALT?', HLT:'Did you mean HALT?',
 SHL:'Did you mean LSL?', SHR:'Did you mean LSR?', ASL:'Use LSL (logical shift left).', ASR:'Use LSR (logical shift right).',
 LDA:'Did you mean LDR?', STA:'Did you mean STR?', CMN:'Use CMP.'
};

function findCommentStart(line){
 const slash=line.indexOf('//'),semi=line.indexOf(';');
 if(slash<0)return semi;if(semi<0)return slash;return Math.min(slash,semi);
}

/* Turn one operand string into {kind,value} or an error message. */
function parseOperand(text,kind,mnemonic){
 const syntax=syntaxOf(mnemonic);
 const registerMatch=/^R(\d+)$/i.exec(text);
 if(kind==='label'){
  if(/^[A-Za-z_]\w*$/.test(text)&&!registerMatch)return {kind:'label',value:text};
  return {error:mnemonic+' needs a label to branch to, like "'+mnemonic+' loop". "'+text+'" isn\'t a label name.'};
 }
 if(kind==='register'){
  if(registerMatch){
   const number=Number(registerMatch[1]);
   if(number>12)return {error:'R'+number+' doesn\'t exist. The AQA general-purpose registers are R0 to R12.'};
   return {kind:'register',value:number};
  }
  if(text.startsWith('#'))return {error:'Expected a register (R0–R12) here, not the number '+text+'. Syntax: '+syntax};
  return {error:'Expected a register such as R0 here, not "'+text+'". Syntax: '+syntax};
 }
 if(kind==='operand2'){
  if(registerMatch)return parseOperand(text,'register',mnemonic);
  if(text.startsWith('#')){
   const digits=text.slice(1).trim();
   if(/^-\d+$/.test(digits))return {error:'Negative numbers aren\'t used here: values are 0 to 255.'};
   if(!/^\d+$/.test(digits))return {error:'After # write a decimal number, eg #25. "'+text+'" isn\'t one.'};
   const value=Number(digits);
   if(value>WORD_MAX)return {error:text+' is too big: this simulator\'s registers are 8-bit, so values go from 0 to 255.'};
   return {kind:'immediate',value};
  }
  if(/^\d+$/.test(text))return {error:'Missing #. Write #'+text+' to use the number '+text+'. Without the #, a number means a memory address, and only LDR and STR take memory addresses.'};
  return {error:'"'+text+'" should be #number or a register. Syntax: '+syntax};
 }
 if(kind==='address'){
  if(/^\d+$/.test(text)){
   const value=Number(text);
   if(value>ADDRESS_MAX)return {error:'Memory address '+value+' is out of range. Addresses here run from 0 to '+ADDRESS_MAX+'.'};
   return {kind:'address',value};
  }
  if(text.startsWith('#'))return {error:mnemonic+' uses direct addressing: write the memory address without #, eg '+mnemonic+' R0, 100. To put a number into a register use MOV Rd, '+text+'.'};
  if(registerMatch)return {error:'In the AQA set '+mnemonic+' takes a memory address (like 100), not a register.'};
  return {error:'"'+text+'" should be a memory address like 100. Syntax: '+syntax};
 }
 return {error:'Unexpected operand "'+text+'".'};
}

/* Assemble source code into a list of instructions plus a label table. */
function assemble(source){
 const program=[],labels={},labelLines={},errors=[];
 const lines=String(source||'').replace(/\r/g,'').split('\n');
 lines.forEach((rawLine,index)=>{
  const lineNumber=index+1;
  const commentStart=findCommentStart(rawLine);
  let text=(commentStart<0?rawLine:rawLine.slice(0,commentStart)).trim();
  if(!text)return;
  const labelMatch=/^([A-Za-z_]\w*)\s*:\s*(.*)$/.exec(text);
  if(labelMatch){
   const key=labelMatch[1].toLowerCase();
   if(/^r\d+$/.test(key))errors.push({line:lineNumber,message:'"'+labelMatch[1]+'" looks like a register, so it can\'t be a label name.'});
   else if(key in labels)errors.push({line:lineNumber,message:'The label "'+labelMatch[1]+'" is already used on line '+labelLines[key]+'. Each label name must be unique.'});
   else{labels[key]=program.length;labelLines[key]=lineNumber;}
   text=labelMatch[2].trim();
   if(!text)return;
  }
  if(text.includes(':')){errors.push({line:lineNumber,message:'Labels go at the start of a line: a name, then a colon, eg "loop:".'});return;}
  const firstWord=text.split(/\s+/)[0];
  const mnemonic=firstWord.toUpperCase();
  const form=INSTRUCTION_FORMS[mnemonic];
  if(!form){
   errors.push({line:lineNumber,message:NOT_IN_AQA_SET[mnemonic]?'"'+firstWord+'" isn\'t an AQA instruction. '+NOT_IN_AQA_SET[mnemonic]:'"'+firstWord+'" isn\'t an AQA instruction. Check the instruction set for the right mnemonic.'});
   return;
  }
  const rest=text.slice(firstWord.length).trim();
  const parts=rest?rest.split(',').map(part=>part.trim()):[];
  if(parts.some(part=>!part)){errors.push({line:lineNumber,message:'There\'s an empty operand. Check your commas. Syntax: '+syntaxOf(mnemonic)});return;}
  if(parts.some(part=>/\s/.test(part))){errors.push({line:lineNumber,message:'Separate operands with commas. Syntax: '+syntaxOf(mnemonic)});return;}
  if(parts.length!==form.length){
   errors.push({line:lineNumber,message:mnemonic+' takes '+(form.length?form.length+' operand'+(form.length===1?'':'s'):'no operands')+', but this line has '+parts.length+'. Syntax: '+syntaxOf(mnemonic)});
   return;
  }
  const operands=[];
  for(let i=0;i<form.length;i++){
   const operand=parseOperand(parts[i],form[i],mnemonic);
   if(operand.error){errors.push({line:lineNumber,message:operand.error});return;}
   operands.push(operand);
  }
  program.push({mnemonic,operands,line:lineNumber,text:text.replace(/\s+/g,' ')});
 });
 for(const instruction of program){
  for(const operand of instruction.operands){
   if(operand.kind==='label'&&!(operand.value.toLowerCase() in labels))
    errors.push({line:instruction.line,message:'There\'s no label called "'+operand.value+'". Add a line like "'+operand.value+':" where the branch should go.'});
  }
 }
 if(!program.length&&!errors.length)errors.push({line:1,message:'There are no instructions yet. Write your program, then run it.'});
 errors.sort((a,b)=>a.line-b.line);
 return {program,labels,errors};
}

/* A fresh machine for one run. `input` = {registers:{0:5}, memory:{100:7}} */
function createMachine(assembled,input){
 const registers=new Array(REGISTER_COUNT).fill(0);
 for(const [register,value] of Object.entries(input?.registers||{}))registers[Number(register)]=value;
 const memory={};
 for(const [address,value] of Object.entries(input?.memory||{}))memory[Number(address)]=value;
 return {assembled,registers,memory,programCounter:0,lastComparison:null,steps:0,status:'ready',error:null,warnings:[],unsetReads:[],changed:{registers:[],memory:[]}};
}

function addWarning(machine,message){if(machine.warnings.length<6&&!machine.warnings.includes(message))machine.warnings.push(message);}
function wrap(machine,value,instruction){
 if(value>WORD_MAX)addWarning(machine,'Line '+instruction.line+': '+instruction.mnemonic+' made '+value+', which doesn\'t fit in 8 bits, so it wrapped round to '+(value&WORD_MAX)+'.');
 if(value<0)addWarning(machine,'Line '+instruction.line+': SUB went below zero ('+value+'). Registers can\'t hold negative numbers here, so it wrapped round to '+(value&WORD_MAX)+'.');
 return value&WORD_MAX;
}

/* Execute one instruction. Returns a description of what happened, for the trace. */
function step(machine){
 if(machine.status==='halted'||machine.status==='error')return null;
 const program=machine.assembled.program;
 machine.changed={registers:[],memory:[]};
 if(machine.programCounter>=program.length){
  machine.status='error';
  machine.error='The program ran past its last instruction without reaching HALT. End your program with HALT, and check that no path skips it.';
  return null;
 }
 if(machine.steps>=STEP_LIMIT){
  machine.status='error';
  machine.error='Stopped after '+STEP_LIMIT.toLocaleString('en-GB')+' steps without reaching HALT. A loop probably never ends: check its CMP and branch conditions.';
  return null;
 }
 const instruction=program[machine.programCounter];
 const [first,second,third]=instruction.operands;
 const valueOf=operand=>operand.kind==='register'?machine.registers[operand.value]:operand.value;
 const setRegister=(register,value)=>{machine.registers[register]=value;machine.changed.registers.push(register);return 'R'+register+' = '+value;};
 let nextCounter=machine.programCounter+1,effect='';
 machine.status='running';
 switch(instruction.mnemonic){
  case 'LDR':{
   const address=second.value;
   if(!(address in machine.memory)&&!machine.unsetReads.includes(address)){machine.unsetReads.push(address);addWarning(machine,'Line '+instruction.line+': address '+address+' had nothing stored in it, so LDR read 0.');}
   effect=setRegister(first.value,machine.memory[address]||0);break;
  }
  case 'STR':machine.memory[second.value]=machine.registers[first.value];machine.changed.memory.push(second.value);effect='address '+second.value+' = '+machine.registers[first.value];break;
  case 'ADD':effect=setRegister(first.value,wrap(machine,valueOf(second)+valueOf(third),instruction));break;
  case 'SUB':effect=setRegister(first.value,wrap(machine,valueOf(second)-valueOf(third),instruction));break;
  case 'MOV':effect=setRegister(first.value,valueOf(second));break;
  case 'CMP':{
   const left=valueOf(first),right=valueOf(second);
   machine.lastComparison={left,right,leftName:'R'+first.value,rightName:second.kind==='register'?'R'+second.value:'#'+second.value};
   effect='compared '+left+' with '+right;break;
  }
  case 'B':nextCounter=machine.assembled.labels[first.value.toLowerCase()];effect='branch to '+first.value;break;
  case 'BEQ':case 'BNE':case 'BGT':case 'BLT':{
   const comparison=machine.lastComparison;
   if(!comparison){machine.status='error';machine.error='Line '+instruction.line+': '+instruction.mnemonic+' needs a CMP before it, so it has a comparison to check.';return null;}
   const condition=instruction.mnemonic.slice(1);
   const met={EQ:comparison.left===comparison.right,NE:comparison.left!==comparison.right,GT:comparison.left>comparison.right,LT:comparison.left<comparison.right}[condition];
   if(met)nextCounter=machine.assembled.labels[first.value.toLowerCase()];
   effect=met?'branch taken → '+first.value:'no branch';break;
  }
  case 'AND':effect=setRegister(first.value,valueOf(second)&valueOf(third));break;
  case 'ORR':effect=setRegister(first.value,valueOf(second)|valueOf(third));break;
  case 'EOR':effect=setRegister(first.value,valueOf(second)^valueOf(third));break;
  case 'MVN':effect=setRegister(first.value,(~valueOf(second))&WORD_MAX);break;
  case 'LSL':{
   const shifted=valueOf(second)*Math.pow(2,Math.min(valueOf(third),16));
   if(shifted>WORD_MAX)addWarning(machine,'Line '+instruction.line+': LSL pushed 1 bits off the left-hand end, so they were lost.');
   effect=setRegister(first.value,shifted&WORD_MAX);break;
  }
  case 'LSR':effect=setRegister(first.value,valueOf(third)>=8?0:valueOf(second)>>>valueOf(third));break;
  case 'HALT':machine.status='halted';effect='program stopped';nextCounter=machine.programCounter;break;
 }
 machine.steps++;
 const record={line:instruction.line,text:instruction.text,effect};
 machine.programCounter=nextCounter;
 return record;
}

/* Run to completion, keeping the first `traceLimit` trace entries. */
function runToEnd(machine,traceLimit=0){
 const trace=[];
 while(machine.status!=='halted'&&machine.status!=='error'){
  const record=step(machine);
  if(record&&trace.length<traceLimit)trace.push(record);
 }
 return trace;
}

function checkExpected(machine,expected){
 const mismatches=[];
 for(const [register,value] of Object.entries(expected.registers||{}))
  if(machine.registers[register]!==value)mismatches.push({place:'R'+register,expected:value,actual:machine.registers[register]});
 for(const [address,value] of Object.entries(expected.memory||{})){
  const actual=machine.memory[address];
  if(actual!==value)mismatches.push({place:'address '+address,expected:value,actual:actual===undefined?'nothing stored':actual});
 }
 return mismatches;
}

/* Static checks: required / forbidden instructions, lines that must stay, allowed registers. */
function checkRules(task,assembled,source){
 const used=new Set(assembled.program.map(instruction=>instruction.mnemonic));
 const problems=[];
 for(const mnemonic of task.requires||[]){
  if(mnemonic==='Bcond'){if(!['BEQ','BNE','BGT','BLT'].some(m=>used.has(m)))problems.push('Use a conditional branch (BEQ, BNE, BGT or BLT) in this program.');}
  else if(!used.has(mnemonic))problems.push('Use '+mnemonic+' in this program.');
 }
 for(const mnemonic of task.forbids||[])if(used.has(mnemonic))problems.push('Don\'t use '+mnemonic+' in this one: '+(task.forbidReason||'solve it another way.'));
 for(const rule of task.mustKeep||[])if(!rule.pattern.test(source))problems.push(rule.message);
 if(task.onlyRegisters){
  const allowed=new Set(task.onlyRegisters);
  const extra=new Set();
  for(const instruction of assembled.program)for(const operand of instruction.operands)if(operand.kind==='register'&&!allowed.has(operand.value))extra.add('R'+operand.value);
  if(extra.size)problems.push('Only use '+task.onlyRegisters.map(r=>'R'+r).join(' and ')+' here (you used '+[...extra].join(', ')+').');
 }
 return problems;
}

/* Build the test list: fixed tests first, then freshly generated hidden tests. */
function buildTests(task){
 const fixed=(task.tests||[]).map(input=>({input,hidden:false}));
 const generated=[];
 for(let i=0;i<(task.randomCount??4)&&task.random;i++)generated.push({input:task.random(),hidden:true});
 return [...fixed,...generated].map(test=>({...test,expected:task.expect(test.input)}));
}

function runTests(task,source){
 const assembled=assemble(source);
 if(assembled.errors.length)return {assembled,compileErrors:assembled.errors,results:[],rules:[],passed:false};
 const results=buildTests(task).map(test=>{
  const machine=createMachine(assembled,test.input);
  runToEnd(machine);
  const mismatches=machine.status==='error'?[]:checkExpected(machine,test.expected);
  return {...test,error:machine.error,mismatches,steps:machine.steps,passed:machine.status==='halted'&&!mismatches.length};
 });
 const rules=checkRules(task,assembled,source);
 return {assembled,compileErrors:[],results,rules,passed:results.every(r=>r.passed)&&!rules.length};
}

/* =========================================================================
 * 2. Course content
 * ========================================================================= */

const randomBetween=(low,high)=>low+Math.floor(Math.random()*(high-low+1));
const memoryInput=(...pairs)=>{const memory={};for(let i=0;i<pairs.length;i+=2)memory[pairs[i]]=pairs[i+1];return {memory};};
const countOnes=value=>value.toString(2).split('').filter(bit=>bit==='1').length;
const greatestCommonDivisor=(a,b)=>{while(a!==b){if(a>b)a-=b;else b-=a;}return a;};
const STARTER='// Write your program here. Text after // is a comment.\n\n';

/* Each lesson: learn (notes + worked example), task, tests, hints, model solution.
 * Learn blocks: {p}, {list}, {reference:[mnemonics]}, {example:{title,code,memory,notes}}, {tip}, {pseudo} */
const UNITS=[
 {id:1,title:'First steps',summary:'Registers, memory and arithmetic. Get data in, work on it, put it back.'},
 {id:2,title:'Making decisions',summary:'Labels, branches and comparisons. Assembly’s version of IF…ELSE.'},
 {id:3,title:'Loops',summary:'Branch backwards to repeat. Multiply, divide and translate exam pseudocode.'},
 {id:4,title:'Working with bits',summary:'AND, ORR, EOR, MVN and shifts. Masks, flipping bits and quick × and ÷.'}
];

const LESSONS=[
/* ---------- Unit 1 ---------- */
{id:'registers',unit:1,title:'Hello, registers',introduces:['MOV','HALT'],
 learn:[
  {p:'A CPU can only run <b>machine code</b>: instructions stored as binary. Writing binary by hand is slow and easy to get wrong, so programmers use <b>assembly language</b>. Each machine-code instruction gets a short name called a <b>mnemonic</b>, such as <code>MOV</code> or <code>ADD</code>. An <b>assembler</b> translates assembly into machine code, one assembly instruction for each machine-code instruction.'},
  {p:'Every instruction has an <b>opcode</b>, which says what to do, and usually one or more <b>operands</b>, which say what to do it with. In <code>MOV R3, #42</code> the opcode is <code>MOV</code> and the operands are <code>R3</code> and <code>#42</code>.'},
  {p:'<b>Registers</b> are tiny, very fast storage locations inside the CPU. The AQA instruction set gives you 13 general-purpose registers, <code>R0</code> to <code>R12</code>. In this simulator each one holds a whole number from 0 to 255 (8 bits).'},
  {reference:['MOV','HALT']},
  {p:'A <code>#</code> in front of a number means <i>use this actual value</i>. This is called <b>immediate addressing</b>.'},
  {example:{title:'Worked example',code:'MOV R3, #42\nHALT',notes:['<code>MOV R3, #42</code> copies the value 42 into register R3.','<code>HALT</code> stops the program. Every program you write should end with HALT.']}}
 ],
 task:'Put the value <b>7</b> into <code>R0</code> and the value <b>15</b> into <code>R1</code>, then stop the program.',
 tests:[{}],randomCount:0,expect:()=>({registers:{0:7,1:15}}),requires:['MOV','HALT'],
 hints:['You need two MOV instructions, then HALT.','<code>MOV R0, #7</code> puts 7 into R0. Do the same for R1 with 15.'],
 solution:'MOV R0, #7\nMOV R1, #15\nHALT'},

{id:'copying',unit:1,title:'Copying between registers',introduces:['MOV Rd, Rm'],
 learn:[
  {p:'The last operand of MOV is called <code>&lt;operand2&gt;</code>. The AQA instruction set lets you write it in two ways:'},
  {list:['<code>#n</code>: the number n itself, eg <code>#25</code> means 25.','<code>Rm</code>: the value currently stored in register m, eg <code>R6</code> means whatever R6 holds.']},
  {p:'So <code>MOV R2, R1</code> copies the value in R1 into R2. Despite the name, nothing <i>moves</i>: R1 keeps its value.'},
  {tip:'Writing a new value into a register replaces whatever was in it before. The old value is gone.'},
  {example:{title:'Worked example',code:'MOV R5, #9\nMOV R6, R5\nMOV R5, #0\nHALT',notes:['R5 = 9.','R6 = 9, a copy of R5. R5 is still 9.','R5 is overwritten with 0. R6 still holds 9.','Stop.']}}
 ],
 task:'When your program starts, <code>R0</code> already holds a number (a different one in each test). Copy it into <b>both</b> <code>R1</code> and <code>R2</code>, then set <code>R0</code> to <b>0</b>.',
 tests:[{registers:{0:23}},{registers:{0:200}}],random:()=>({registers:{0:randomBetween(1,255)}}),
 expect:input=>({registers:{0:0,1:input.registers[0],2:input.registers[0]}}),
 hints:['Order matters: copy R0 before you overwrite it.','<code>MOV R1, R0</code> copies R0 into R1.'],
 solution:'MOV R1, R0\nMOV R2, R0\nMOV R0, #0\nHALT'},

{id:'memory',unit:1,title:'Memory: LDR and STR',introduces:['LDR','STR'],
 learn:[
  {p:'There are only a few registers, so most data lives in <b>main memory</b>. Each memory location has a numbered <b>address</b>. The CPU can’t do arithmetic on memory directly. It <b>loads</b> a value into a register, works on it there, then <b>stores</b> the result back.'},
  {reference:['LDR','STR']},
  {p:'Here the operand is a memory address, written <i>without</i> a #. The instruction goes to that address to find the data. This is <b>direct addressing</b>.'},
  {compare:[['MOV R0, #100','R0 = 100, the number itself (immediate addressing)'],['LDR R0, 100','R0 = whatever is stored at address 100 (direct addressing)']]},
  {example:{title:'Worked example',memory:'Address 50 holds 31.',code:'LDR R4, 50\nSTR R4, 60\nHALT',notes:['Load the value at address 50 (31) into R4.','Store R4 at address 60. Address 60 now holds 31, and address 50 still holds 31.','Stop.']}}
 ],
 task:'Address <b>100</b> holds a number. Copy it to address <b>101</b>.',
 tests:[memoryInput(100,42),memoryInput(100,7)],random:()=>memoryInput(100,randomBetween(0,255)),
 expect:input=>({memory:{100:input.memory[100],101:input.memory[100]}}),requires:['LDR','STR'],
 hints:['No instruction copies memory to memory directly. Go through a register.','LDR the value into R0, then STR R0 to the new address.'],
 solution:'LDR R0, 100\nSTR R0, 101\nHALT'},

{id:'add',unit:1,title:'Adding',introduces:['ADD'],
 learn:[
  {reference:['ADD']},
  {p:'ADD takes three operands: where the answer goes (Rd), the first value, which must be a register (Rn), and the second value (operand2, either <code>#n</code> or a register). <code>ADD R2, R0, R1</code> means R2 = R0 + R1.'},
  {p:'The destination can be the same register as a source. <code>ADD R0, R0, #1</code> adds 1 to R0. This is called <b>incrementing</b>.'},
  {example:{title:'Worked example',memory:'Address 50 holds 10.',code:'LDR R0, 50\nADD R0, R0, #5\nSTR R0, 51\nHALT',notes:['R0 = 10.','R0 = 10 + 5 = 15.','Address 51 = 15.','Stop.']}},
  {tip:'Registers here are 8-bit, so an answer above 255 wraps round. This is called <b>overflow</b>. The tests keep the answers in range.'}
 ],
 task:'Addresses <b>100</b> and <b>101</b> each hold a number. Add them together and store the total at address <b>102</b>.',
 tests:[memoryInput(100,5,101,3),memoryInput(100,120,101,80)],random:()=>{const a=randomBetween(0,200);return memoryInput(100,a,101,randomBetween(0,255-a));},
 expect:input=>({memory:{102:input.memory[100]+input.memory[101]}}),requires:['ADD'],
 hints:['Load both numbers into two different registers first.','<code>ADD R2, R0, R1</code>, then store R2 at 102.'],
 solution:'LDR R0, 100\nLDR R1, 101\nADD R2, R0, R1\nSTR R2, 102\nHALT'},

{id:'subtract',unit:1,title:'Subtracting',introduces:['SUB'],
 learn:[
  {reference:['SUB']},
  {p:'<code>SUB Rd, Rn, &lt;operand2&gt;</code> works out <b>Rn − operand2</b> and puts the answer in Rd. Order matters: <code>SUB R2, R0, R1</code> is R0 − R1, not R1 − R0.'},
  {example:{title:'Worked example',memory:'Address 70 holds 20.',code:'LDR R0, 70\nSUB R1, R0, #1\nSTR R1, 71\nHALT',notes:['R0 = 20.','R1 = 20 − 1 = 19. Taking 1 away like this is called <b>decrementing</b>.','Address 71 = 19.','Stop.']}}
 ],
 task:'A shop till. The <b>price</b> is at address <b>100</b> and the <b>amount paid</b> is at address <b>101</b>. Store the change (paid − price) at address <b>102</b>.',
 tests:[memoryInput(100,35,101,50),memoryInput(100,99,101,100)],random:()=>{const price=randomBetween(0,200);return memoryInput(100,price,101,randomBetween(price,255));},
 expect:input=>({memory:{102:input.memory[101]-input.memory[100]}}),requires:['SUB'],
 hints:['Change = paid − price, so the register holding the amount paid goes first after the destination.','<code>SUB R2, R1, R0</code> if R1 holds the amount paid and R0 holds the price.'],
 solution:'LDR R0, 100   // price\nLDR R1, 101   // paid\nSUB R2, R1, R0\nSTR R2, 102\nHALT'},

{id:'combine',unit:1,title:'Putting it together',introduces:['planning'],
 learn:[
  {p:'Real programs chain several steps together. Plan in plain English first, then decide which register holds what.'},
  {p:'There is <b>no multiply instruction</b> in the AQA set. To double a number, add it to itself.'},
  {example:{title:'Worked example: 3 × A',memory:'Address 40 holds A = 12.',code:'LDR R0, 40      // R0 = A\nADD R1, R0, R0  // R1 = 2A\nADD R1, R1, R0  // R1 = 3A\nSTR R1, 41\nHALT',notes:['R0 = 12.','R1 = 12 + 12 = 24.','R1 = 24 + 12 = 36.','Address 41 = 36.','Stop.']}}
 ],
 task:'A rectangle’s <b>length</b> is at address <b>100</b> and its <b>width</b> is at address <b>101</b>. Store its <b>perimeter</b>, 2 × (length + width), at address <b>102</b>.',
 tests:[memoryInput(100,5,101,3),memoryInput(100,40,101,25)],random:()=>memoryInput(100,randomBetween(1,60),101,randomBetween(1,60)),
 expect:input=>({memory:{102:2*(input.memory[100]+input.memory[101])}}),requires:['ADD'],
 hints:['First add length and width together.','Then double that total by adding it to itself: <code>ADD R2, R2, R2</code>.'],
 solution:'LDR R0, 100\nLDR R1, 101\nADD R2, R0, R1   // length + width\nADD R2, R2, R2   // double it\nSTR R2, 102\nHALT'},

/* ---------- Unit 2 ---------- */
{id:'branch',unit:2,title:'Jumping with B',introduces:['B','labels'],
 learn:[
  {p:'The CPU keeps a <b>program counter (PC)</b>, which holds the position of the next instruction. Normally it just moves on to the next line. A <b>branch</b> changes the PC, so the program jumps somewhere else.'},
  {reference:['B']},
  {p:'A <b>label</b> marks a position in your program: write a name followed by a colon, eg <code>skip:</code>. To jump there, write the label’s name after the branch: <code>B skip</code>.'},
  {example:{title:'Worked example',code:'    MOV R0, #5\n    B end\n    MOV R0, #6\nend:\n    HALT',notes:['R0 = 5.','Always branch to the line labelled <code>end</code>.','<i>Never runs</i>: it was jumped over.','The label itself isn’t an instruction. It just marks this spot.','Stop. R0 is still 5.']}},
  {tip:'Indenting instructions so labels stand out isn’t required, but it makes programs much easier to read.'}
 ],
 task:'The program below would end with 99 at address 200. Add <b>one instruction</b> so the <code>MOV R0, #99</code> line is skipped and address <b>200</b> ends up holding <b>1</b>. Don’t delete any of the lines already there.',
 starter:'    MOV R0, #1\n    // add your branch on the next line\n\n    MOV R0, #99\nskip:\n    STR R0, 200\n    HALT\n',
 tests:[{}],randomCount:0,expect:()=>({memory:{200:1}}),requires:['B'],
 mustKeep:[{pattern:/MOV\s+R0\s*,\s*#99/i,message:'Keep the MOV R0, #99 line. The point is to jump over it, not delete it.'},{pattern:/skip\s*:/i,message:'Keep the skip: label.'}],
 hints:['Which label comes after the line you want to skip?','Add <code>B skip</code> straight after <code>MOV R0, #1</code>.'],
 solution:'    MOV R0, #1\n    B skip\n    MOV R0, #99\nskip:\n    STR R0, 200\n    HALT'},

{id:'compare',unit:2,title:'Compare, then branch',introduces:['CMP','BEQ','BNE'],
 learn:[
  {reference:['CMP','BCOND']},
  {p:'<code>CMP</code> compares a register with operand2 and remembers the result. A conditional branch straight after it only jumps if the comparison matched: <code>BEQ</code> if they were equal, <code>BNE</code> if they were not equal. If the condition isn’t met, the program just carries on to the next line.'},
  {p:'To write IF…THEN…ELSE in assembly, branch <i>away</i> to the ELSE part, and finish the THEN part with a <code>B</code> that jumps over the ELSE part.'},
  {example:{title:'Worked example',pseudo:'IF R0 = 10 THEN\n  R1 ← 6\nELSE\n  R1 ← 5\nENDIF',code:'    CMP R0, #10\n    BEQ isTen\n    MOV R1, #5\n    B done\nisTen:\n    MOV R1, #6\ndone:\n    HALT',notes:['Compare R0 with 10.','If they were equal, jump to <code>isTen</code>.','Not equal, so fall through: R1 = 5 (the ELSE part)…','…then jump over the THEN part. Without this line, R1 would be overwritten with 6.','','R1 = 6, only reached when R0 = 10.','','Stop.']}},
  {tip:'Forgetting the <code>B done</code> that jumps over the other branch is the most common mistake in exam answers. Step through the worked example in your head for both cases.'}
 ],
 task:'Two PIN numbers are stored at addresses <b>100</b> and <b>101</b>. If they are <b>equal</b>, store <b>1</b> at address <b>102</b>. Otherwise store <b>0</b> at address <b>102</b>.',
 tests:[memoryInput(100,42,101,42),memoryInput(100,42,101,24)],
 random:()=>{const a=randomBetween(0,255);return memoryInput(100,a,101,Math.random()<.5?a:randomBetween(0,255));},
 expect:input=>({memory:{102:input.memory[100]===input.memory[101]?1:0}}),requires:['CMP','Bcond'],
 hints:['Load both values, then <code>CMP R0, R1</code>.','One way: set R2 to 0 first, then <code>BNE</code> past a <code>MOV R2, #1</code>, then store R2.'],
 solution:'    LDR R0, 100\n    LDR R1, 101\n    MOV R2, #0      // assume not equal\n    CMP R0, R1\n    BNE store\n    MOV R2, #1      // they were equal\nstore:\n    STR R2, 102\n    HALT'},

{id:'greater',unit:2,title:'Greater than, less than',introduces:['BGT','BLT'],
 learn:[
  {p:'After <code>CMP Rn, &lt;operand2&gt;</code>, <code>BGT</code> branches if Rn was <b>greater than</b> operand2, and <code>BLT</code> branches if it was <b>less than</b>. Read it left to right: <code>CMP R0, R1</code> then <code>BGT big</code> means “if R0 &gt; R1, go to big”.'},
  {example:{title:'Worked example',pseudo:'IF R0 < 18 THEN\n  R2 ← 0   (child)\nELSE\n  R2 ← 1   (adult)\nENDIF',code:'    CMP R0, #18\n    BLT child\n    MOV R2, #1\n    B done\nchild:\n    MOV R2, #0\ndone:\n    HALT',notes:['Compare R0 with 18.','If R0 &lt; 18, jump to <code>child</code>.','Otherwise R2 = 1…','…and skip the child part.','','R2 = 0.','','Stop.']}}
 ],
 task:'Addresses <b>100</b> and <b>101</b> each hold a number. Store the <b>larger</b> of the two at address <b>102</b>. If they’re equal, store that value.',
 tests:[memoryInput(100,9,101,4),memoryInput(100,3,101,17),memoryInput(100,8,101,8)],
 random:()=>memoryInput(100,randomBetween(0,255),101,randomBetween(0,255)),
 expect:input=>({memory:{102:Math.max(input.memory[100],input.memory[101])}}),requires:['CMP','Bcond'],
 hints:['Compare the two values with CMP.','If R0 is greater, store R0. Otherwise store R1. You could also STR from two different places.'],
 solution:'    LDR R0, 100\n    LDR R1, 101\n    CMP R0, R1\n    BGT first\n    STR R1, 102     // R1 is larger or equal\n    B done\nfirst:\n    STR R0, 102     // R0 is larger\ndone:\n    HALT'},

{id:'multiway',unit:2,title:'More than two outcomes',introduces:['IF / ELSE IF','≥ and ≤'],
 learn:[
  {p:'The AQA set only has EQ, NE, GT and LT. There is no “greater than or equal”. You can work round it in two ways:'},
  {list:['x ≥ 70 is the same as <b>not</b> (x &lt; 70). So use <code>BLT</code> to branch to the other case.','For whole numbers, x ≥ 70 is the same as x &gt; 69. So <code>CMP R0, #69</code> then <code>BGT</code>.']},
  {p:'For several outcomes, chain comparisons: test one condition, and if it fails, fall through to the next test.'},
  {example:{title:'Worked example: ticket type',pseudo:'IF age < 12 THEN type ← 1      (child)\nELSE IF age > 64 THEN type ← 2 (senior)\nELSE type ← 3                  (adult)',code:'    CMP R0, #12\n    BLT child\n    CMP R0, #64\n    BGT senior\n    MOV R1, #3\n    B done\nchild:\n    MOV R1, #1\n    B done\nsenior:\n    MOV R1, #2\ndone:\n    HALT',notes:['First test: is the age under 12?','','Second test, only reached if the age is 12 or more.','','Neither: adult.','Skip the other cases.','','','Each case ends with <code>B done</code>…','','','…except the last, which falls straight into done.','']}}
 ],
 task:'A test score (0–100) is at address <b>100</b>. Store a grade at address <b>101</b>: <b>3</b> if the score is <b>70 or more</b>, <b>2</b> if it is <b>50 to 69</b>, and <b>1</b> if it is <b>below 50</b>.',
 tests:[memoryInput(100,85),memoryInput(100,70),memoryInput(100,69),memoryInput(100,50),memoryInput(100,49),memoryInput(100,0)],
 random:()=>memoryInput(100,randomBetween(0,100)),
 expect:input=>({memory:{101:input.memory[100]>=70?3:input.memory[100]>=50?2:1}}),requires:['CMP','Bcond'],
 hints:['Watch the boundaries. The tests include exactly 70, 69, 50 and 49.','“70 or more” is the same as “greater than 69”: <code>CMP R0, #69</code> then <code>BGT</code>.'],
 solution:'    LDR R0, 100\n    CMP R0, #69\n    BGT gradeThree   // 70 or more\n    CMP R0, #49\n    BGT gradeTwo     // 50 to 69\n    MOV R1, #1\n    B store\ngradeThree:\n    MOV R1, #3\n    B store\ngradeTwo:\n    MOV R1, #2\nstore:\n    STR R1, 101\n    HALT'},

/* ---------- Unit 3 ---------- */
{id:'loop',unit:3,title:'Your first loop',introduces:['loops'],
 learn:[
  {p:'A loop is just a branch that goes <b>backwards</b>. Every loop needs four things: a starting value, a <b>CMP</b> that decides when to stop, the <b>body</b> to repeat, and a <code>B</code> back to the top.'},
  {p:'This is the shape of a WHILE loop, with the test at the top:'},
  {example:{title:'Worked example: R1 ← 2 × R0, by counting down',pseudo:'R1 ← 0\nWHILE R0 ≠ 0\n  R1 ← R1 + 2\n  R0 ← R0 − 1\nENDWHILE',code:'    MOV R1, #0\nloop:\n    CMP R0, #0\n    BEQ done\n    ADD R1, R1, #2\n    SUB R0, R0, #1\n    B loop\ndone:\n    HALT',notes:['Starting value.','Top of the loop.','The test…','…leave the loop when R0 reaches 0.','Body.','Count down. Without this, the loop never ends!','Back to the test.','','Stop.']}},
  {tip:'Use the <b>Step</b> button to watch a loop run one instruction at a time. It’s the best way to see what each register is doing.'}
 ],
 task:'A number <b>N</b> (1 to 20) is at address <b>100</b>. Store the total <b>1 + 2 + … + N</b> at address <b>101</b>. For example, if N = 4 the answer is 10.',
 tests:[memoryInput(100,4),memoryInput(100,1),memoryInput(100,20)],random:()=>memoryInput(100,randomBetween(1,20)),
 expect:input=>({memory:{101:input.memory[100]*(input.memory[100]+1)/2}}),requires:['Bcond','B'],
 hints:['Keep a running total in one register and a counter in another.','Count N down to 0, adding the counter to the total each time round.'],
 solution:'    LDR R0, 100      // counter = N\n    MOV R1, #0       // total\nloop:\n    CMP R0, #0\n    BEQ done\n    ADD R1, R1, R0   // total = total + counter\n    SUB R0, R0, #1\n    B loop\ndone:\n    STR R1, 101\n    HALT'},

{id:'multiply',unit:3,title:'Multiplying with a loop',introduces:['repeated addition'],
 learn:[
  {p:'With no multiply instruction, A × B means adding A to a total, B times. Writing this loop is a favourite exam question.'},
  {pseudo:'total ← 0\nWHILE B > 0\n  total ← total + A\n  B ← B − 1\nENDWHILE'},
  {tip:'Because the test is at the top, if B is 0 the body never runs and the total stays 0. That’s exactly right for anything × 0. Always check what your loop does with 0.'},
  {example:{title:'Worked example: doubling R0, R1 times',code:'loop:\n    CMP R1, #0\n    BEQ done\n    ADD R0, R0, R0   // double R0\n    SUB R1, R1, #1\n    B loop\ndone:\n    HALT',notes:['','Stop when the counter reaches 0.','','Body: double.','Count down.','Repeat.','','']}}
 ],
 task:'Addresses <b>100</b> and <b>101</b> hold two numbers. Store their <b>product</b> at address <b>102</b>. Either number might be 0.',
 tests:[memoryInput(100,6,101,7),memoryInput(100,9,101,0),memoryInput(100,0,101,12),memoryInput(100,1,101,1)],
 random:()=>{const a=randomBetween(1,25);return memoryInput(100,a,101,randomBetween(0,Math.floor(255/a)));},
 expect:input=>({memory:{102:input.memory[100]*input.memory[101]}}),requires:['Bcond'],
 hints:['Use one register as the total (start at 0) and the second number as the loop counter.','Each time round: <code>ADD R2, R2, R0</code> then <code>SUB R1, R1, #1</code>.'],
 solution:'    LDR R0, 100      // A\n    LDR R1, 101      // B, used as the counter\n    MOV R2, #0       // total\nloop:\n    CMP R1, #0\n    BEQ done\n    ADD R2, R2, R0\n    SUB R1, R1, #1\n    B loop\ndone:\n    STR R2, 102\n    HALT'},

{id:'divide',unit:3,title:'Dividing with a loop',introduces:['repeated subtraction'],
 learn:[
  {p:'Division works the other way round: keep subtracting the divisor while what’s left is at least as big as it, and count how many times you subtracted. The count is the <b>quotient</b>. Whatever is left over is the <b>remainder</b>.'},
  {pseudo:'count ← 0\nWHILE value ≥ divisor\n  value ← value − divisor\n  count ← count + 1\nENDWHILE\n// count = quotient, value = remainder'},
  {tip:'There’s no “≥” branch. “Keep going while value ≥ divisor” is the same as “stop when value &lt; divisor”, so use <code>BLT</code> to leave the loop.'},
  {example:{title:'Worked example: remainder when R0 ÷ 3',code:'loop:\n    CMP R0, #3\n    BLT done     // less than 3 left: stop\n    SUB R0, R0, #3\n    B loop\ndone:\n    HALT         // R0 = remainder',notes:['','','Leave the loop once less than 3 is left.','Take away 3.','Repeat.','','R0 now holds the remainder. Try it in your head with R0 = 11: 11 → 8 → 5 → 2.']}}
 ],
 task:'Divide the number at address <b>100</b> by the number at address <b>101</b> (which is never 0). Store the <b>quotient</b> at address <b>102</b> and the <b>remainder</b> at address <b>103</b>.',
 tests:[memoryInput(100,17,101,5),memoryInput(100,20,101,4),memoryInput(100,3,101,7),memoryInput(100,0,101,3)],
 random:()=>memoryInput(100,randomBetween(0,255),101,randomBetween(1,20)),
 expect:input=>({memory:{102:Math.floor(input.memory[100]/input.memory[101]),103:input.memory[100]%input.memory[101]}}),requires:['Bcond'],
 hints:['Use one register for what’s left (start with the value) and another for the count (start at 0).','At the top of the loop: <code>CMP R0, R1</code> then <code>BLT done</code>.'],
 solution:'    LDR R0, 100      // what is left\n    LDR R1, 101      // divisor\n    MOV R2, #0       // quotient\nloop:\n    CMP R0, R1\n    BLT done\n    SUB R0, R0, R1\n    ADD R2, R2, #1\n    B loop\ndone:\n    STR R2, 102\n    STR R0, 103      // remainder\n    HALT'},

{id:'pseudocode',unit:3,title:'From pseudocode to assembly',introduces:['exam-style translation'],
 learn:[
  {p:'Exam questions often give you pseudocode, tell you which register holds each variable, and ask for the same thing in assembly. Translate one structure at a time:'},
  {list:['<b>WHILE condition</b>: a label at the top, CMP, then branch <i>out</i> of the loop when the condition is false. The loop ends with a <code>B</code> back to the label.','<b>IF…ELSE</b>: CMP, branch to the ELSE part when the condition is false, and end the THEN part with a <code>B</code> over the ELSE part.','<b>Assignment</b> (←): MOV, ADD, SUB and so on.']},
  {example:{title:'Worked example (R0 = X, R1 = Y)',pseudo:'WHILE X < 50\n  X ← X + Y\nENDWHILE',code:'loop:\n    CMP R0, #50\n    BGT done      // X > 50: leave\n    BEQ done      // X = 50: leave\n    ADD R0, R0, R1\n    B loop\ndone:\n    HALT',notes:['','The condition is X &lt; 50…','…so leave when it’s false: when X &gt; 50…','…or when X = 50. (Or use BLT to jump into the body. Both are fine.)','Loop body.','Back to the test.','','']}}
 ],
 task:'Translate this algorithm into assembly. Use <code>R0</code> for <b>A</b> and <code>R1</code> for <b>B</b>. Both starting values are at least 1.<pre class="asm-pseudo">A ← value at address 100\nB ← value at address 101\nWHILE A ≠ B\n  IF A > B THEN\n    A ← A − B\n  ELSE\n    B ← B − A\n  ENDIF\nENDWHILE\nstore A at address 102</pre><span class="asm-aside">This is Euclid’s algorithm for the highest common factor.</span>',
 tests:[memoryInput(100,12,101,18),memoryInput(100,7,101,7),memoryInput(100,35,101,10),memoryInput(100,1,101,9)],
 random:()=>memoryInput(100,randomBetween(1,200),101,randomBetween(1,200)),
 expect:input=>({memory:{102:greatestCommonDivisor(input.memory[100],input.memory[101])}}),requires:['Bcond','B'],
 hints:['The WHILE test: <code>CMP R0, R1</code> then <code>BEQ done</code> leaves the loop when A = B.','Inside the loop, compare again (or reuse the same comparison) and branch to the ELSE part with <code>BLT</code>. Remember the <code>B loop</code> at the end of each path.'],
 solution:'    LDR R0, 100      // A\n    LDR R1, 101      // B\nloop:\n    CMP R0, R1\n    BEQ done         // WHILE A ≠ B\n    BLT elsePart     // IF A > B (not less, not equal)\n    SUB R0, R0, R1   // A ← A − B\n    B loop\nelsePart:\n    SUB R1, R1, R0   // B ← B − A\n    B loop\ndone:\n    STR R0, 102\n    HALT'},

/* ---------- Unit 4 ---------- */
{id:'masks',unit:4,title:'AND and ORR: masks',introduces:['AND','ORR'],
 learn:[
  {p:'Bitwise instructions work on each bit position separately, comparing bit 0 with bit 0, bit 1 with bit 1, and so on.'},
  {reference:['AND','ORR']},
  {list:['<b>AND</b>: the result bit is 1 only if <i>both</i> bits are 1.','<b>ORR</b> (OR): the result bit is 1 if <i>either</i> bit is 1.']},
  {p:'A <b>mask</b> is a value chosen to pick out certain bits. AND with a 1 <b>keeps</b> a bit and AND with a 0 <b>clears</b> it. ORR with a 1 <b>sets</b> a bit to 1 and ORR with a 0 leaves it alone.'},
  {example:{title:'Worked example: keep only the lower 4 bits',memory:'Address 50 holds 182.',bits:'    10110110   (182)\nAND 00001111   (#15, the mask)\n  = 00000110   (6)',code:'LDR R0, 50\nAND R1, R0, #15\nSTR R1, 51\nHALT',notes:['R0 = 182 = 10110110.','The upper 4 bits are cleared and the lower 4 are kept: R1 = 6.','Address 51 = 6.','']}},
  {tip:'The register panel shows every value in binary too, so you can check your masks bit by bit.'}
 ],
 task:'A number is at address <b>100</b>. Store at address <b>101</b> the number with its <b>lower 4 bits cleared</b> to 0. Store at address <b>102</b> the number with its <b>rightmost bit set</b> to 1.',
 tests:[memoryInput(100,182),memoryInput(100,15),memoryInput(100,64)],random:()=>memoryInput(100,randomBetween(0,255)),
 expect:input=>({memory:{101:input.memory[100]&240,102:input.memory[100]|1}}),requires:['AND','ORR'],
 hints:['To clear the lower 4 bits, AND with a mask of 1s on top and 0s underneath: 11110000.','11110000 in denary is 240. To set bit 0, use <code>ORR</code> with <code>#1</code>.'],
 solution:'LDR R0, 100\nAND R1, R0, #240   // 11110000: clear the lower 4 bits\nSTR R1, 101\nORR R2, R0, #1     // 00000001: set the rightmost bit\nSTR R2, 102\nHALT'},

{id:'flip',unit:4,title:'EOR and MVN: flipping bits',introduces:['EOR','MVN'],
 learn:[
  {reference:['EOR','MVN']},
  {list:['<b>EOR</b> (exclusive or, XOR): the result bit is 1 if the two bits are <i>different</i>. So EOR with a 1 <b>flips</b> a bit and EOR with a 0 leaves it alone.','<b>MVN</b> (NOT) flips <i>every</i> bit. It only takes two operands: <code>MVN Rd, &lt;operand2&gt;</code>.']},
  {example:{title:'Worked example',memory:'R0 holds 15 = 00001111.',bits:'MVN 00001111 = 11110000 (240)\n    00001111\nEOR 00000101   (#5)\n  = 00001010   (10)',code:'MVN R1, R0\nEOR R2, R0, #5\nHALT',notes:['R1 = 240: every bit of R0 flipped.','R2 = 10: only the bits where the mask is 1 were flipped.','']}}
 ],
 task:'A number is at address <b>100</b>. Store its bitwise <b>NOT</b> at address <b>101</b>. Store at address <b>102</b> the number with its <b>lower 4 bits flipped</b> (and the upper 4 left alone).',
 tests:[memoryInput(100,15),memoryInput(100,170),memoryInput(100,0)],random:()=>memoryInput(100,randomBetween(0,255)),
 expect:input=>({memory:{101:255-input.memory[100],102:input.memory[100]^15}}),requires:['MVN','EOR'],
 hints:['<code>MVN R1, R0</code> gives you NOT.','To flip only the lower 4 bits, EOR with the mask 00001111, which is 15.'],
 solution:'LDR R0, 100\nMVN R1, R0         // flip every bit\nSTR R1, 101\nEOR R2, R0, #15    // 00001111: flip the lower 4 bits\nSTR R2, 102\nHALT'},

{id:'shifts',unit:4,title:'Shifting: quick × and ÷',introduces:['LSL','LSR'],
 learn:[
  {reference:['LSL','LSR']},
  {p:'<b>LSL</b> (logical shift left) moves every bit left and fills the gaps on the right with 0s. Each place multiplies by 2, so shifting by n places multiplies by 2<sup>n</sup>. <b>LSR</b> moves bits right, which divides by 2<sup>n</sup> and throws away any remainder.'},
  {tip:'Bits shifted off the end are lost. Shift 10000001 left by 1 and you get 00000010, not 258.'},
  {example:{title:'Worked example',memory:'R0 holds 5 = 00000101.',bits:'LSL by 3: 00000101 → 00101000 (40 = 5 × 8)\nLSR by 1: 00000101 → 00000010 (2 = 5 ÷ 2, remainder lost)',code:'LSL R1, R0, #3\nLSR R2, R0, #1\nHALT',notes:['R1 = 5 × 2³ = 40.','R2 = 5 ÷ 2 = 2.','']}}
 ],
 task:'A number (0–63) is at address <b>100</b>. Store the number <b>× 4</b> at address <b>101</b> and the number <b>÷ 2</b> (whole number part only) at address <b>102</b>. Use shifts: no ADD allowed.',
 tests:[memoryInput(100,5),memoryInput(100,63),memoryInput(100,0)],random:()=>memoryInput(100,randomBetween(0,63)),
 expect:input=>({memory:{101:input.memory[100]*4,102:Math.floor(input.memory[100]/2)}}),requires:['LSL','LSR'],forbids:['ADD'],forbidReason:'this lesson is about shifts.',
 hints:['× 4 = × 2², so shift left by 2.','÷ 2 = ÷ 2¹, so shift right by 1.'],
 solution:'LDR R0, 100\nLSL R1, R0, #2     // × 4\nSTR R1, 101\nLSR R2, R0, #1     // ÷ 2\nSTR R2, 102\nHALT'},

{id:'testbit',unit:4,title:'Testing a bit',introduces:['AND + CMP'],
 learn:[
  {p:'To check a single bit, AND the value with a mask that has a 1 in just that position, then CMP the result with 0. If the result is 0, the bit was 0.'},
  {p:'The rightmost bit tells you whether a number is odd or even: <code>AND R1, R0, #1</code> gives 0 for even numbers and 1 for odd numbers.'},
  {example:{title:'Worked example: is bit 7 set?',pseudo:'IF bit 7 of R0 is 1 THEN R2 ← 1 ELSE R2 ← 0',code:'    MOV R2, #0\n    AND R1, R0, #128   // 10000000\n    CMP R1, #0\n    BEQ done           // bit was 0\n    MOV R2, #1\ndone:\n    HALT',notes:['Assume the bit is 0.','Keep only bit 7.','Was it 0?','Yes: leave R2 as 0.','No: the bit was set.','','']}}
 ],
 task:'A number is at address <b>100</b>. If it is <b>even</b>, store it <b>halved</b> at address <b>101</b>. If it is <b>odd</b>, store <b>3 × number + 1</b> at address <b>101</b>.<span class="asm-aside">This is one step of the Collatz sequence. Odd numbers in the tests are at most 83, so the answer fits in 8 bits.</span>',
 tests:[memoryInput(100,10),memoryInput(100,7),memoryInput(100,1),memoryInput(100,254)],
 random:()=>memoryInput(100,Math.random()<.5?2*randomBetween(0,127):2*randomBetween(0,41)+1),
 expect:input=>({memory:{101:input.memory[100]%2?3*input.memory[100]+1:input.memory[100]/2}}),requires:['AND','Bcond'],
 hints:['Test bit 0 with <code>AND R1, R0, #1</code>, then <code>CMP R1, #0</code>.','Halve with <code>LSR R2, R0, #1</code>. For 3 × n, add R0 to itself twice, then add 1.'],
 solution:'    LDR R0, 100\n    AND R1, R0, #1\n    CMP R1, #0\n    BEQ even\n    ADD R2, R0, R0     // odd: 2n\n    ADD R2, R2, R0     // 3n\n    ADD R2, R2, #1     // 3n + 1\n    B store\neven:\n    LSR R2, R0, #1     // n ÷ 2\nstore:\n    STR R2, 101\n    HALT'}
];

/* Challenge mode: unlocked after every lesson is complete. */
const LEVELS={warmup:{label:'Warm-up',points:10},core:{label:'Core',points:20},stretch:{label:'Stretch',points:30}};
function collatzSteps(n){let steps=0,peak=n;while(n!==1){n=n%2?3*n+1:n/2;peak=Math.max(peak,n);steps++;}return {steps,peak};}
const COLLATZ_SAFE=Array.from({length:60},(_,i)=>i+1).filter(n=>collatzSteps(n).peak<=255);
const reverseBits=value=>parseInt(value.toString(2).padStart(8,'0').split('').reverse().join(''),2);
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
const fibonacci=n=>{let a=1,b=1;for(let i=2;i<n;i++)[a,b]=[b,a+b];return n<=2?1:b;};

const CHALLENGES=[
 {id:'max3',level:'warmup',title:'Biggest of three',
  task:'Addresses <b>100</b>, <b>101</b> and <b>102</b> each hold a number. Store the largest at address <b>103</b>.',
  tests:[memoryInput(100,4,101,9,102,2),memoryInput(100,30,101,10,102,50),memoryInput(100,7,101,7,102,7)],
  random:()=>memoryInput(100,randomBetween(0,255),101,randomBetween(0,255),102,randomBetween(0,255)),
  expect:i=>({memory:{103:Math.max(i.memory[100],i.memory[101],i.memory[102])}}),
  hints:['Keep a “largest so far” register. Start it as the first number.','Compare it with each of the others and replace it when one is bigger.'],
  solution:'    LDR R0, 100      // largest so far\n    LDR R1, 101\n    CMP R1, R0\n    BLT checkThird\n    MOV R0, R1\ncheckThird:\n    LDR R1, 102\n    CMP R1, R0\n    BLT store\n    MOV R0, R1\nstore:\n    STR R0, 103\n    HALT'},
 {id:'absdiff',level:'warmup',title:'Distance apart',
  task:'Addresses <b>100</b> and <b>101</b> hold two numbers. Store the <b>difference between them</b> (always 0 or more) at address <b>102</b>. For example, 3 and 10 → 7, and 10 and 3 → 7.',
  tests:[memoryInput(100,3,101,10),memoryInput(100,10,101,3),memoryInput(100,6,101,6)],
  random:()=>memoryInput(100,randomBetween(0,255),101,randomBetween(0,255)),
  expect:i=>({memory:{102:Math.abs(i.memory[100]-i.memory[101])}}),
  hints:['Registers can’t go negative. Work out which number is bigger first.','Then subtract the smaller from the bigger.'],
  solution:'    LDR R0, 100\n    LDR R1, 101\n    CMP R0, R1\n    BLT secondBigger\n    SUB R2, R0, R1\n    B store\nsecondBigger:\n    SUB R2, R1, R0\nstore:\n    STR R2, 102\n    HALT'},
 {id:'range',level:'warmup',title:'In range?',
  task:'A number is at address <b>100</b>. Store <b>1</b> at address <b>101</b> if it is between <b>10 and 20 inclusive</b>, otherwise store <b>0</b>.',
  tests:[memoryInput(100,15),memoryInput(100,10),memoryInput(100,20),memoryInput(100,9),memoryInput(100,21)],
  random:()=>memoryInput(100,randomBetween(0,40)),
  expect:i=>({memory:{101:i.memory[100]>=10&&i.memory[100]<=20?1:0}}),
  hints:['Two tests: too small, or too big? Either one means 0.','“Less than 10” is BLT against #10. “Greater than 20” is BGT against #20.'],
  solution:'    LDR R0, 100\n    MOV R1, #0\n    CMP R0, #10\n    BLT store\n    CMP R0, #20\n    BGT store\n    MOV R1, #1\nstore:\n    STR R1, 101\n    HALT'},
 {id:'swap',level:'warmup',title:'Swap without a spare',
  task:'<code>R0</code> and <code>R1</code> each hold a number. Swap them, so R0 ends with R1’s value and R1 with R0’s. You may <b>only use R0 and R1</b>: no other registers and no memory.',
  tests:[{registers:{0:12,1:200}},{registers:{0:5,1:5}}],random:()=>({registers:{0:randomBetween(0,255),1:randomBetween(0,255)}}),
  expect:i=>({registers:{0:i.registers[1],1:i.registers[0]}}),onlyRegisters:[0,1],forbids:['LDR','STR'],forbidReason:'no memory allowed.',
  hints:['EOR has a neat property: (a EOR b) EOR b = a.','Three EORs: R0 ← R0 EOR R1, then R1 ← R1 EOR R0, then R0 ← R0 EOR R1.'],
  solution:'EOR R0, R0, R1\nEOR R1, R1, R0   // R1 = original R0\nEOR R0, R0, R1   // R0 = original R1\nHALT'},
 {id:'power',level:'core',title:'Powers',
  task:'Store <b>A<sup>B</sup></b> at address <b>102</b>, where A is at address <b>100</b> and B is at address <b>101</b>. Remember that A<sup>0</sup> = 1. The answer is never more than 255.',
  tests:[memoryInput(100,2,101,5),memoryInput(100,3,101,4),memoryInput(100,7,101,0),memoryInput(100,15,101,2)],
  random:()=>{const pairs=[];for(let a=1;a<=15;a++)for(let b=0;b<=8;b++)if(Math.pow(a,b)<=255)pairs.push([a,b]);const [a,b]=pairs[randomBetween(0,pairs.length-1)];return memoryInput(100,a,101,b);},
  expect:i=>({memory:{102:Math.pow(i.memory[100],i.memory[101])}}),
  hints:['A power is repeated multiplication, and multiplication is repeated addition. You need a loop inside a loop.','Outer loop: B times. Inner loop: result ← result × A, done by adding.'],
  solution:'    LDR R0, 100      // A\n    LDR R1, 101      // B: outer counter\n    MOV R2, #1       // result\nouter:\n    CMP R1, #0\n    BEQ done\n    MOV R3, #0       // new result\n    MOV R4, R0       // inner counter = A\ninner:\n    CMP R4, #0\n    BEQ nextPower\n    ADD R3, R3, R2\n    SUB R4, R4, #1\n    B inner\nnextPower:\n    MOV R2, R3\n    SUB R1, R1, #1\n    B outer\ndone:\n    STR R2, 102\n    HALT'},
 {id:'fibonacci',level:'core',title:'Fibonacci',
  task:'The Fibonacci sequence goes 1, 1, 2, 3, 5, 8, … where each term is the sum of the two before. Address <b>100</b> holds N (1 to 13). Store the <b>Nth term</b> at address <b>101</b>.',
  tests:[memoryInput(100,1),memoryInput(100,2),memoryInput(100,7),memoryInput(100,13)],random:()=>memoryInput(100,randomBetween(1,13)),
  expect:i=>({memory:{101:fibonacci(i.memory[100])}}),
  hints:['Keep the previous two terms in two registers.','Each step: next = a + b, then a ← b, b ← next. Count how many steps you have done.'],
  solution:'    LDR R0, 100      // N\n    MOV R1, #1       // a\n    MOV R2, #1       // b\nloop:\n    CMP R0, #2\n    BLT finished     // N is 1\n    BEQ finished     // N is 2\n    ADD R3, R1, R2\n    MOV R1, R2\n    MOV R2, R3\n    SUB R0, R0, #1\n    B loop\nfinished:\n    STR R2, 101\n    HALT'},
 {id:'popcount',level:'core',title:'Count the 1s',
  task:'Store at address <b>101</b> how many bits are <b>1</b> in the binary form of the number at address <b>100</b>. For example, 13 = 00001101 has three 1s.',
  tests:[memoryInput(100,13),memoryInput(100,0),memoryInput(100,255),memoryInput(100,128)],random:()=>memoryInput(100,randomBetween(0,255)),
  expect:i=>({memory:{101:countOnes(i.memory[100])}}),
  hints:['<code>AND</code> with #1 tells you the rightmost bit.','Add that bit to a count, shift right by 1, and repeat until the number is 0.'],
  solution:'    LDR R0, 100\n    MOV R1, #0       // count\nloop:\n    CMP R0, #0\n    BEQ done\n    AND R2, R0, #1\n    ADD R1, R1, R2\n    LSR R0, R0, #1\n    B loop\ndone:\n    STR R1, 101\n    HALT'},
 {id:'multiple3',level:'core',title:'Multiple of 3?',
  task:'Store <b>1</b> at address <b>101</b> if the number at address <b>100</b> is a multiple of 3, otherwise store <b>0</b>. (0 counts as a multiple of 3.)',
  tests:[memoryInput(100,9),memoryInput(100,10),memoryInput(100,0),memoryInput(100,255),memoryInput(100,254)],random:()=>memoryInput(100,randomBetween(0,255)),
  expect:i=>({memory:{101:i.memory[100]%3===0?1:0}}),
  hints:['Find the remainder by repeated subtraction.','Remainder 0 means it’s a multiple.'],
  solution:'    LDR R0, 100\nloop:\n    CMP R0, #3\n    BLT check\n    SUB R0, R0, #3\n    B loop\ncheck:\n    MOV R1, #0\n    CMP R0, #0\n    BNE store\n    MOV R1, #1\nstore:\n    STR R1, 101\n    HALT'},
 {id:'times10',level:'core',title:'Times ten, no loops',
  task:'Store the number at address <b>100</b> (0–25) <b>× 10</b> at address <b>101</b>. You may <b>not</b> use any branches, so no loops allowed.',
  tests:[memoryInput(100,7),memoryInput(100,25),memoryInput(100,0)],random:()=>memoryInput(100,randomBetween(0,25)),
  expect:i=>({memory:{101:i.memory[100]*10}}),requires:['LSL'],forbids:['B','BEQ','BNE','BGT','BLT'],forbidReason:'this one is about shifts, not loops.',
  hints:['10 = 8 + 2.','x × 10 = (x LSL 3) + (x LSL 1).'],
  solution:'LDR R0, 100\nLSL R1, R0, #3   // × 8\nLSL R2, R0, #1   // × 2\nADD R1, R1, R2   // × 10\nSTR R1, 101\nHALT'},
 {id:'gcdmod',level:'stretch',title:'Prime test',
  task:'Store <b>1</b> at address <b>101</b> if the number at address <b>100</b> (0–100) is <b>prime</b>, otherwise store <b>0</b>. Remember that 0 and 1 are not prime.',
  tests:[memoryInput(100,2),memoryInput(100,9),memoryInput(100,1),memoryInput(100,97),memoryInput(100,0),memoryInput(100,91)],random:()=>memoryInput(100,randomBetween(0,100)),
  expect:i=>({memory:{101:isPrime(i.memory[100])?1:0}}),
  hints:['Try every divisor d from 2 up to n − 1. If any of them divides exactly, it’s not prime.','“Divides exactly” = the remainder from repeated subtraction is 0. That’s a loop inside a loop.'],
  solution:'    LDR R0, 100\n    MOV R5, #0       // answer: assume not prime\n    CMP R0, #2\n    BLT store        // 0 and 1 are not prime\n    MOV R1, #2       // divisor\nnextDivisor:\n    CMP R1, R0\n    BEQ prime        // no divisor found\n    MOV R2, R0       // remainder working\nsubtract:\n    CMP R2, R1\n    BLT checkRemainder\n    SUB R2, R2, R1\n    B subtract\ncheckRemainder:\n    CMP R2, #0\n    BEQ store        // divides exactly: not prime\n    ADD R1, R1, #1\n    B nextDivisor\nprime:\n    MOV R5, #1\nstore:\n    STR R5, 101\n    HALT'},
 {id:'collatz',level:'stretch',title:'Collatz steps',
  task:'Start with the number at address <b>100</b>. If it’s even, halve it. If it’s odd, make it 3n + 1. Store at address <b>101</b> how many steps it takes to reach <b>1</b>. (Starting at 1 takes 0 steps; 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 takes 8.)',
  tests:[memoryInput(100,1),memoryInput(100,6),memoryInput(100,7),memoryInput(100,16)],random:()=>memoryInput(100,COLLATZ_SAFE[randomBetween(0,COLLATZ_SAFE.length-1)]),
  expect:i=>({memory:{101:collatzSteps(i.memory[100]).steps}}),
  hints:['This is the “Testing a bit” lesson inside a loop.','Loop until the number equals 1, adding 1 to a step counter each time round.'],
  solution:'    LDR R0, 100\n    MOV R1, #0       // steps\nloop:\n    CMP R0, #1\n    BEQ done\n    ADD R1, R1, #1\n    AND R2, R0, #1\n    CMP R2, #0\n    BEQ even\n    ADD R3, R0, R0\n    ADD R0, R3, R0\n    ADD R0, R0, #1\n    B loop\neven:\n    LSR R0, R0, #1\n    B loop\ndone:\n    STR R1, 101\n    HALT'},
 {id:'sqrt',level:'stretch',title:'Integer square root',
  task:'Store the <b>whole-number square root</b> of the number at address <b>100</b> at address <b>101</b>: the biggest r where r × r ≤ the number. For example, 20 → 4.',
  tests:[memoryInput(100,16),memoryInput(100,20),memoryInput(100,0),memoryInput(100,255),memoryInput(100,1)],random:()=>memoryInput(100,randomBetween(0,255)),
  expect:i=>({memory:{101:Math.floor(Math.sqrt(i.memory[100]))}}),
  hints:['The odd numbers 1, 3, 5, 7, … add up to square numbers.','Keep subtracting 1, 3, 5, … while you can. The number of subtractions is the root.'],
  solution:'    LDR R0, 100\n    MOV R1, #0       // root\n    MOV R2, #1       // next odd number\nloop:\n    CMP R0, R2\n    BLT done\n    SUB R0, R0, R2\n    ADD R1, R1, #1\n    ADD R2, R2, #2\n    B loop\ndone:\n    STR R1, 101\n    HALT'},
 {id:'reverse',level:'stretch',title:'Mirror the bits',
  task:'Reverse the order of the 8 bits of the number at address <b>100</b> and store the result at address <b>101</b>. For example, 00000001 → 10000000 and 11010000 → 00001011.',
  tests:[memoryInput(100,1),memoryInput(100,208),memoryInput(100,255),memoryInput(100,0)],random:()=>memoryInput(100,randomBetween(0,255)),
  expect:i=>({memory:{101:reverseBits(i.memory[100])}}),
  hints:['Build the answer one bit at a time, 8 times.','Each time: shift the answer left by 1, ORR in the input’s rightmost bit, then shift the input right by 1.'],
  solution:'    LDR R0, 100\n    MOV R1, #0       // result\n    MOV R2, #8       // bits left\nloop:\n    CMP R2, #0\n    BEQ done\n    LSL R1, R1, #1\n    AND R3, R0, #1\n    ORR R1, R1, R3\n    LSR R0, R0, #1\n    SUB R2, R2, #1\n    B loop\ndone:\n    STR R1, 101\n    HALT'},
 {id:'parity',level:'stretch',title:'Even parity',
  task:'Address <b>100</b> holds a 7-bit value (0–127). Store it at address <b>101</b> with an <b>even parity bit</b> in bit 7 (value 128). Set bit 7 to 1 if that makes the total number of 1s even, otherwise leave it as 0.',
  tests:[memoryInput(100,7),memoryInput(100,3),memoryInput(100,0),memoryInput(100,127)],random:()=>memoryInput(100,randomBetween(0,127)),
  expect:i=>({memory:{101:countOnes(i.memory[100])%2?i.memory[100]|128:i.memory[100]}}),
  hints:['Count the 1s (see “Count the 1s”), then test whether the count is odd with AND #1.','If it’s odd, ORR the original value with #128.'],
  solution:'    LDR R0, 100\n    MOV R1, R0       // working copy\n    MOV R2, #0       // ones counted\ncount:\n    CMP R1, #0\n    BEQ decide\n    AND R3, R1, #1\n    ADD R2, R2, R3\n    LSR R1, R1, #1\n    B count\ndecide:\n    AND R2, R2, #1\n    CMP R2, #0\n    BEQ store\n    ORR R0, R0, #128\nstore:\n    STR R0, 101\n    HALT'}
];

const Simulator={assemble,createMachine,step,runToEnd,checkExpected,checkRules,buildTests,runTests,INSTRUCTION_REFERENCE,LESSONS,CHALLENGES,UNITS,LEVELS};
if(typeof module!=='undefined'&&module.exports){module.exports=Simulator;return;}

/* =========================================================================
 * 3. Interface
 * ========================================================================= */

const ui={screen:'map',id:null,machine:null,consoleLines:[],hintsShown:0,solutionOpen:false,stepTrace:false,escapePressed:false};

function saved(){
 progress.assembly ||= {};
 const store=progress.assembly;
 store.done ||= {};store.code ||= {};store.failedTests ||= {};store.challenges ||= {};
 return store;
}
const lessonsDone=()=>LESSONS.filter(lesson=>saved().done[lesson.id]).length;
const courseComplete=()=>lessonsDone()===LESSONS.length;
const nextLesson=()=>LESSONS.find(lesson=>!saved().done[lesson.id])||LESSONS[LESSONS.length-1];
const challengePoints=()=>CHALLENGES.filter(c=>saved().challenges[c.id]?.solved).reduce((sum,c)=>sum+LEVELS[c.level].points,0);
const currentTask=()=>ui.screen==='lesson'?LESSONS.find(l=>l.id===ui.id):ui.screen==='challenge'?CHALLENGES.find(c=>c.id===ui.id):null;
const taskKey=task=>(ui.screen==='challenge'?'challenge:':'')+task.id;
const codeFor=task=>saved().code[taskKey(task)]??(task.starter||STARTER);
const binary=value=>Number(value||0).toString(2).padStart(8,'0');
const escape=text=>escapeHTML(text);

/* ---------- Syntax highlighting ---------- */
function highlightLine(line,{active=false,error=false}={}){
 const commentStart=findCommentStart(line);
 let code=commentStart<0?line:line.slice(0,commentStart);
 const comment=commentStart<0?'':line.slice(commentStart);
 let html='';
 const labelMatch=/^(\s*)([A-Za-z_]\w*)(\s*:)/.exec(code);
 if(labelMatch){html+=escape(labelMatch[1])+'<span class="tk-label">'+escape(labelMatch[2])+'</span>'+escape(labelMatch[3]);code=code.slice(labelMatch[0].length);}
 let seenMnemonic=false,isBranch=false;
 html+=code.replace(/(\s+|,|[^\s,]+)/g,token=>{
  if(/^\s+$/.test(token)||token===',')return escape(token);
  if(!seenMnemonic){seenMnemonic=true;const upper=token.toUpperCase();isBranch=/^B(EQ|NE|GT|LT)?$/.test(upper);return INSTRUCTION_FORMS[upper]?'<span class="tk-op">'+escape(token)+'</span>':'<span class="tk-bad">'+escape(token)+'</span>';}
  if(/^R\d+$/i.test(token))return '<span class="tk-reg">'+escape(token)+'</span>';
  if(/^#\d+$/.test(token))return '<span class="tk-imm">'+escape(token)+'</span>';
  if(/^\d+$/.test(token))return '<span class="tk-addr">'+escape(token)+'</span>';
  if(isBranch)return '<span class="tk-label">'+escape(token)+'</span>';
  return escape(token);
 });
 if(comment)html+='<span class="tk-comment">'+escape(comment)+'</span>';
 return '<span class="asm-line'+(active?' active':'')+(error?' error':'')+'">'+(html||' ')+'</span>';
}
function highlightCode(source,activeLine,errorLines){
 return source.split('\n').map((line,i)=>highlightLine(line,{active:activeLine===i+1,error:errorLines?.has(i+1)})).join('');
}
function staticCode(source){return '<pre class="asm-static"><code>'+source.split('\n').map(line=>highlightLine(line)).join('')+'</code></pre>';}

/* ---------- Shared pieces ---------- */
function referenceRows(keys){
 return INSTRUCTION_REFERENCE.filter(r=>!keys||keys.includes(r[0])).map(r=>'<tr><td><code>'+escape(r[1])+'</code></td><td>'+escape(r[2])+'</td></tr>').join('');
}
function referenceTable(keys){return '<table class="asm-ref"><tbody>'+referenceRows(keys)+'</tbody></table>';}
function fullReference(open){
 return '<details class="asm-ref-card"'+(open?' open':'')+'><summary>AQA instruction set <span>The table printed in your Paper 2 exam</span></summary>'+referenceTable()+'<div class="asm-ref-notes"><p><b>Labels:</b> write an identifier followed by a colon (<code>loop:</code>). To branch to it, put the identifier after the branch instruction (<code>B loop</code>).</p><p><b>&lt;operand2&gt;</b> is either <code>#n</code> (use the decimal value n) or <code>Rm</code> (use the value stored in register m).</p><p>General-purpose registers: <code>R0</code> to <code>R12</code>. In this simulator, registers and memory hold 8-bit values (0–255).</p></div></details>';
}
function describeInput(input){
 const parts=[];
 for(const [r,v] of Object.entries(input.registers||{}))parts.push('R'+r+' = '+v);
 for(const [a,v] of Object.entries(input.memory||{}))parts.push('['+a+'] = '+v);
 return parts.join(', ')||'nothing set';
}
function describeExpected(expected){
 const parts=[];
 for(const [r,v] of Object.entries(expected.registers||{}))parts.push('R'+r+' = '+v);
 for(const [a,v] of Object.entries(expected.memory||{}))parts.push('['+a+'] = '+v);
 return parts.join(', ');
}
function examplesTable(task){
 const rows=(task.tests||[]).slice(0,4).map(input=>'<tr><td>'+escape(describeInput(input))+'</td><td>'+escape(describeExpected(task.expect(input)))+'</td></tr>').join('');
 return '<table class="asm-examples"><thead><tr><th>Start with</th><th>Finish with</th></tr></thead><tbody>'+rows+'</tbody></table><p class="asm-small"><code>[100] = 5</code> means address 100 holds 5. Testing also runs '+((task.randomCount??4)?'extra hidden cases with random values':'your program against these cases')+'.</p>';
}

function learnBlocks(blocks){
 return blocks.map(block=>{
  if(block.p)return '<p>'+block.p+'</p>';
  if(block.list)return '<ul>'+block.list.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
  if(block.tip)return '<div class="asm-tip"><b>Tip</b> '+block.tip+'</div>';
  if(block.reference)return referenceTable(block.reference);
  if(block.pseudo)return '<pre class="asm-pseudo">'+escape(block.pseudo)+'</pre>';
  if(block.compare)return '<div class="asm-compare">'+block.compare.map(([code,meaning])=>'<div><code>'+escape(code)+'</code><span>'+escape(meaning)+'</span></div>').join('')+'</div>';
  if(block.example){
   const example=block.example,lines=example.code.split('\n');
   return '<figure class="asm-example"><figcaption>'+escape(example.title)+'</figcaption>'+(example.memory?'<p class="asm-small">'+escape(example.memory)+'</p>':'')+(example.pseudo?'<div class="asm-example-label">Pseudocode</div><pre class="asm-pseudo">'+escape(example.pseudo)+'</pre><div class="asm-example-label">Assembly</div>':'')+(example.bits?'<pre class="asm-bits">'+escape(example.bits)+'</pre>':'')+'<div class="asm-walk">'+lines.map((line,i)=>'<div class="asm-walk-row"><span class="asm-walk-code">'+highlightLine(line)+'</span><span class="asm-walk-note">'+(example.notes?.[i]||'')+'</span></div>').join('')+'</div></figure>';
  }
  return '';
 }).join('');
}

/* ---------- Pages ---------- */
function mapPage(){
 document.title='Assembly course · CS Lab';
 const done=lessonsDone(),total=LESSONS.length,next=nextLesson(),complete=courseComplete();
 const units=UNITS.map(unit=>{
  const lessons=LESSONS.filter(l=>l.unit===unit.id);
  const unitDone=lessons.filter(l=>saved().done[l.id]).length;
  return '<section class="asm-unit"><header><span class="asm-unit-number">Unit '+unit.id+'</span><h2>'+escape(unit.title)+'</h2><p>'+escape(unit.summary)+'</p><small>'+unitDone+' / '+lessons.length+' done</small></header><div class="asm-lesson-list">'+lessons.map(lesson=>{
   const index=LESSONS.indexOf(lesson)+1,isDone=!!saved().done[lesson.id],isNext=!complete&&lesson===next;
   return '<button type="button" class="asm-lesson-row'+(isDone?' done':'')+(isNext?' next':'')+'" data-asm-open="'+lesson.id+'"><span class="asm-lesson-number">'+(isDone?'✓':index)+'</span><span class="asm-lesson-copy"><strong>'+escape(lesson.title)+'</strong><span>'+lesson.introduces.map(x=>'<code>'+escape(x)+'</code>').join(' ')+'</span></span><span class="asm-lesson-go">'+(isNext?'Start':isDone?'Revisit':'Open')+' ›</span></button>';
  }).join('')+'</div></section>';
 }).join('');
 const solved=CHALLENGES.filter(c=>saved().challenges[c.id]?.solved).length;
 const challengeCard=complete
  ?'<section class="asm-challenge-card unlocked"><div><span class="asm-badge">Unlocked</span><h2>Challenge mode</h2><p>'+CHALLENGES.length+' programs to write from scratch, from warm-ups to stretch problems. Score points and try to write each one in as few instructions as you can.</p><small>'+solved+' / '+CHALLENGES.length+' solved · '+challengePoints()+' points</small></div><button type="button" class="btn" data-asm-go="challenges">Enter challenge mode →</button></section>'
  :'<section class="asm-challenge-card"><div><span class="asm-badge locked">🔒 Locked</span><h2>Challenge mode</h2><p>Finish all '+total+' lessons to unlock '+CHALLENGES.length+' assembly programming challenges.</p>'+progressBar(done,total)+'<small>'+(total-done)+' lesson'+(total-done===1?'':'s')+' to go</small></div></section>';
 shell('<div class="asm-page"><div class="intro asm-intro"><div><div class="eyebrow">AQA 7517 · ASSEMBLY LANGUAGE</div><h1>Learn assembly by writing it.</h1><p>Start from zero and build up to exam-style programs. Every lesson is a coding challenge: read the idea, write the program, then run it and test it.</p></div></div><div class="asm-overview"><div class="asm-overview-progress"><b>'+done+' / '+total+'</b><span>lessons complete</span>'+progressBar(done,total)+'</div><button type="button" class="btn" data-asm-open="'+next.id+'">'+(complete?'Revisit the course':done?'Continue: '+escape(next.title):'Start lesson 1')+' →</button></div>'+challengeCard+units+'<section class="asm-scope"><h2>What AQA expects</h2><ul><li>Know the instruction set: you’re given the table in the exam, but you need to be fluent with it.</li><li>Tell <b>immediate</b> addressing (<code>#5</code>, the value itself) from <b>direct</b> addressing (<code>100</code>, the value at that address).</li><li>Read and trace short programs, including loops and branches.</li><li>Write short programs from a description or from pseudocode, with registers already assigned to variables.</li></ul><p class="asm-small">That’s all this course covers. There’s no indirect addressing, stack or interrupts, because AQA doesn’t ask for them in assembly questions.</p></section>'+fullReference(false)+'</div>');
}
function progressBar(done,total){return '<div class="track asm-track"><i style="width:'+(total?100*done/total:0)+'%"></i></div>';}

function workspace(task,title){
 const code=codeFor(task);
 return '<section class="asm-workspace" aria-label="Code editor and machine"><div class="asm-terminal"><div class="asm-terminal-bar"><span class="asm-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="asm-file">'+escape(title)+'.asm</span><span class="asm-keys">Ctrl + Enter to run</span></div><div class="asm-editor"><pre class="asm-gutter" id="asm-gutter" aria-hidden="true"></pre><div class="asm-code"><pre class="asm-highlight" id="asm-highlight" aria-hidden="true"></pre><textarea id="asm-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Assembly code editor. Tab inserts spaces; press Escape then Tab to leave the editor.">'+escape(code)+'</textarea></div></div><div class="asm-toolbar"><button type="button" class="asm-run" data-asm-action="run" title="Run once with the first example (Ctrl+Enter)">▶ Run</button><button type="button" data-asm-action="step" title="Run one instruction at a time">Step</button><button type="button" class="asm-test" data-asm-action="test" title="Check every test case">✓ Test</button><span></span><button type="button" class="asm-reset" data-asm-action="reset" title="Put back the starting code">Reset code</button></div><div class="asm-console" id="asm-console" role="log" aria-live="polite" aria-label="Output"></div></div><div class="asm-machine" id="asm-machine"></div></section>';
}

function hintsBlock(task,canSeeSolution){
 const hints=task.hints||[];
 const shown=hints.slice(0,ui.hintsShown).map((hint,i)=>'<div class="asm-hint"><b>Hint '+(i+1)+'</b> '+hint+'</div>').join('');
 const more=ui.hintsShown<hints.length?'<button type="button" class="btn light" data-asm-action="hint">'+(ui.hintsShown?'Another hint':'Show a hint')+'</button>':'';
 const solution=canSeeSolution?(ui.solutionOpen?'<div class="asm-solution"><div class="asm-example-label">Model solution</div>'+staticCode(task.solution)+'<p class="asm-small">There’s usually more than one correct answer. If yours passes the tests, it’s right.</p></div>':'<button type="button" class="btn ghost" data-asm-action="solution">Show model solution</button>'):'';
 return '<div class="asm-hints" id="asm-hints">'+shown+'<div class="asm-hint-actions">'+more+solution+'</div></div>';
}

function lessonPage(){
 const lesson=currentTask(),index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit);
 document.title=lesson.title+' · Assembly course';
 const isDone=!!saved().done[lesson.id],canSeeSolution=isDone||(saved().failedTests[lesson.id]||0)>=3;
 const previous=LESSONS[index-1],next=LESSONS[index+1];
 shell('<div class="asm-page asm-task-page"><div class="asm-crumbs"><button type="button" class="back" data-asm-go="map">← Assembly course</button><span>Unit '+unit.id+' · '+escape(unit.title)+'</span></div><div class="asm-title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escape(lesson.title)+'</h1></div><div class="asm-dots-progress" aria-label="'+lessonsDone()+' of '+LESSONS.length+' lessons complete">'+LESSONS.map((l,i)=>'<button type="button" data-asm-open="'+l.id+'" class="'+(saved().done[l.id]?'done':'')+(l.id===lesson.id?' current':'')+'" title="'+(i+1)+'. '+escape(l.title)+'" aria-label="Lesson '+(i+1)+': '+escape(l.title)+(saved().done[l.id]?' (complete)':'')+'"></button>').join('')+'</div></div><div class="asm-layout"><div class="asm-brief"><details class="asm-learn"'+(isDone?'':' open')+'><summary><span class="lesson-label">The idea</span></summary><div class="asm-learn-body">'+learnBlocks(lesson.learn)+'</div></details><article class="asm-task'+(isDone?' solved':'')+'" id="asm-task"><div class="lesson-label">Your task</div><div class="asm-task-text">'+lesson.task+'</div>'+examplesTable(lesson)+'<div id="asm-success">'+(isDone?successBanner(lesson,next,true):'')+'</div>'+hintsBlock(lesson,canSeeSolution)+'</article>'+fullReference(false)+'<div class="asm-pager">'+(previous?'<button type="button" class="btn light" data-asm-open="'+previous.id+'">← '+escape(previous.title)+'</button>':'<span></span>')+(next?'<button type="button" class="btn light" data-asm-open="'+next.id+'">'+escape(next.title)+' →</button>':'')+'</div></div>'+workspace(lesson,'lesson-'+String(index+1).padStart(2,'0'))+'</div></div>');
 bindWorkspace();
}

function successBanner(task,next,previously){
 if(ui.screen==='challenge'){
  const record=saved().challenges[task.id];
  return '<div class="asm-success"><b>✓ Solved'+(previously?'':'!')+'</b><span>'+(record?.bestInstructions?'Your best: '+record.bestInstructions+' instructions. Can you do it in fewer?':'')+'</span><button type="button" class="btn" data-asm-go="challenges">More challenges →</button></div>';
 }
 if(!next)return '<div class="asm-success"><b>✓ Course complete'+(previously?'':'!')+'</b><span>You’ve covered all the assembly AQA asks for. Challenge mode is unlocked.</span><button type="button" class="btn" data-asm-go="challenges">Enter challenge mode →</button></div>';
 return '<div class="asm-success"><b>✓ Lesson complete'+(previously?'':'!')+'</b><span>Next up: '+escape(next.title)+'</span><button type="button" class="btn" data-asm-open="'+next.id+'">Next lesson →</button></div>';
}

function challengeListPage(){
 document.title='Challenge mode · Assembly course';
 if(!courseComplete()){ui.screen='map';mapPage();return;}
 const groups=Object.entries(LEVELS).map(([level,info])=>'<section class="asm-unit"><header><span class="asm-unit-number">'+info.points+' points each</span><h2>'+info.label+'</h2></header><div class="asm-challenge-grid">'+CHALLENGES.filter(c=>c.level===level).map(c=>{
  const record=saved().challenges[c.id];
  return '<button type="button" class="asm-challenge'+(record?.solved?' done':'')+'" data-asm-challenge="'+c.id+'"><span class="asm-level '+level+'">'+info.label+'</span><strong>'+escape(c.title)+'</strong><span class="asm-challenge-status">'+(record?.solved?'✓ Solved · best '+record.bestInstructions+' instructions':'Not solved yet')+'</span></button>';
 }).join('')+'</div></section>').join('');
 const solved=CHALLENGES.filter(c=>saved().challenges[c.id]?.solved).length,maxPoints=CHALLENGES.reduce((s,c)=>s+LEVELS[c.level].points,0);
 shell('<div class="asm-page"><button type="button" class="back" data-asm-go="map">← Assembly course</button><div class="intro asm-intro"><div><div class="eyebrow">CHALLENGE MODE</div><h1>Write it from scratch.</h1><p>No notes this time, just a problem and some tests. Hints are there if you get stuck. The fewer instructions your program uses, the better.</p></div></div><div class="asm-overview"><div class="asm-overview-progress"><b>'+challengePoints()+' / '+maxPoints+'</b><span>points · '+solved+' of '+CHALLENGES.length+' solved</span>'+progressBar(solved,CHALLENGES.length)+'</div></div>'+groups+fullReference(false)+'</div>');
}

function challengePage(){
 if(!courseComplete()){ui.screen='map';mapPage();return;}
 const challenge=currentTask(),info=LEVELS[challenge.level],record=saved().challenges[challenge.id];
 document.title=challenge.title+' · Challenge mode';
 const canSeeSolution=!!record?.solved;
 shell('<div class="asm-page asm-task-page"><div class="asm-crumbs"><button type="button" class="back" data-asm-go="challenges">← Challenge mode</button></div><div class="asm-title-row"><div><div class="eyebrow">'+info.label.toUpperCase()+' · '+info.points+' POINTS</div><h1>'+escape(challenge.title)+'</h1></div></div><div class="asm-layout"><div class="asm-brief"><article class="asm-task'+(record?.solved?' solved':'')+'" id="asm-task"><div class="lesson-label">The challenge</div><div class="asm-task-text">'+challenge.task+'</div>'+examplesTable(challenge)+'<div id="asm-success">'+(record?.solved?successBanner(challenge,null,true):'')+'</div>'+hintsBlock(challenge,canSeeSolution)+'</article>'+fullReference(true)+'</div>'+workspace(challenge,challenge.id)+'</div></div>');
 bindWorkspace();
}

function render(){
 if(ui.screen==='lesson'&&currentTask())lessonPage();
 else if(ui.screen==='challenge'&&currentTask())challengePage();
 else if(ui.screen==='challenges')challengeListPage();
 else{ui.screen='map';mapPage();}
}
function go(screen,id){
 ui.screen=screen;ui.id=id||null;ui.machine=null;ui.lastMachine=null;ui.consoleLines=[];ui.hintsShown=0;ui.solutionOpen=false;
 render();window.scrollTo(0,0);
}

/* ---------- Editor ---------- */
let errorLines=new Set();
function editor(){return document.getElementById('asm-input');}
function refreshEditor(){
 const input=editor();if(!input)return;
 const source=input.value,lineCount=source.split('\n').length;
 const active=ui.machine&&ui.machine.status!=='halted'&&ui.machine.status!=='error'?ui.machine.assembled.program[ui.machine.programCounter]?.line:null;
 document.getElementById('asm-highlight').innerHTML=highlightCode(source,active,errorLines);
 document.getElementById('asm-gutter').innerHTML=Array.from({length:lineCount},(_,i)=>'<span class="'+(errorLines.has(i+1)?'error':'')+(active===i+1?' active':'')+'">'+(i+1)+'</span>').join('');
 syncScroll();
}
function syncScroll(){
 const input=editor();if(!input)return;
 const highlight=document.getElementById('asm-highlight'),gutter=document.getElementById('asm-gutter');
 highlight.scrollTop=input.scrollTop;highlight.scrollLeft=input.scrollLeft;gutter.scrollTop=input.scrollTop;
}
function bindWorkspace(){
 const input=editor();if(!input)return;
 errorLines=new Set();
 refreshEditor();renderConsole();renderMachine();
 input.addEventListener('scroll',syncScroll);
 input.addEventListener('input',()=>{
  const task=currentTask();saved().code[taskKey(task)]=input.value;persist();
  if(ui.machine){ui.machine=null;printLine('Code changed: stepping stopped.','dim');renderMachine();}
  errorLines=new Set();refreshEditor();
 });
 input.addEventListener('keydown',event=>{
  if(event.key==='Escape'){ui.escapePressed=true;return;}
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();runAction(event.shiftKey?'test':'run');return;}
  if(event.key==='Tab'&&!ui.escapePressed&&!event.shiftKey){
   event.preventDefault();
   const start=input.selectionStart,end=input.selectionEnd;
   input.setRangeText('    ',start,end,'end');
   input.dispatchEvent(new Event('input'));
  }
  ui.escapePressed=false;
 });
}

/* ---------- Console and machine view ---------- */
function printLine(text,kind=''){ui.consoleLines.push({text,kind});if(ui.consoleLines.length>400)ui.consoleLines.splice(0,ui.consoleLines.length-400);renderConsole();}
function clearConsole(){ui.consoleLines=[];}
function renderConsole(){
 const el=document.getElementById('asm-console');if(!el)return;
 el.innerHTML=ui.consoleLines.length?ui.consoleLines.map(l=>'<div class="'+l.kind+'">'+escape(l.text)+'</div>').join(''):'<div class="dim">Press Run to try your program on the first example, Step to go one instruction at a time, or Test to check every case.</div>';
 el.scrollTop=el.scrollHeight;
}
function renderMachine(machine){
 const el=document.getElementById('asm-machine');if(!el)return;
 machine=machine||ui.machine||ui.lastMachine;
 const task=currentTask();
 const registers=machine?machine.registers:new Array(REGISTER_COUNT).fill(0);
 const addresses=new Set();
 const sample=(task.tests||[{}])[0];
 for(const a of Object.keys(sample.memory||{}))addresses.add(Number(a));
 for(const a of Object.keys(task.expect(sample).memory||{}))addresses.add(Number(a));
 if(machine)for(const a of Object.keys(machine.memory))addresses.add(Number(a));
 const changedRegisters=new Set(machine?.changed.registers||[]),changedMemory=new Set(machine?.changed.memory||[]);
 const status=!machine?'Not run yet':machine.status==='halted'?'Halted after '+machine.steps+' step'+(machine.steps===1?'':'s'):machine.status==='error'?'Stopped with an error':'Paused · next: line '+(machine.assembled.program[machine.programCounter]?.line??'—');
 const comparison=machine?.lastComparison?'Last CMP: '+machine.lastComparison.leftName+' ('+machine.lastComparison.left+') vs '+machine.lastComparison.rightName+' ('+machine.lastComparison.right+')':'';
 el.innerHTML='<div class="asm-machine-head"><h3>Machine state</h3><span>'+escape(status)+'</span></div>'+(comparison?'<div class="asm-compare-line">'+escape(comparison)+'</div>':'')+'<div class="asm-registers">'+registers.map((v,i)=>'<div class="asm-cell'+(changedRegisters.has(i)?' changed':'')+(v?'':' zero')+'"><span>R'+i+'</span><b>'+v+'</b><small>'+binary(v)+'</small></div>').join('')+'</div><div class="asm-memory-head">Memory</div><div class="asm-memory">'+([...addresses].sort((a,b)=>a-b).map(a=>{const v=machine?machine.memory[a]:sample.memory?.[a];return '<div class="asm-cell'+(changedMemory.has(a)?' changed':'')+'"><span>['+a+']</span><b>'+(v===undefined?'–':v)+'</b><small>'+(v===undefined?'empty':binary(v))+'</small></div>';}).join('')||'<p class="asm-small">No memory used.</p>')+'</div>';
}

function compileOrReport(source){
 const assembled=assemble(source);
 errorLines=new Set(assembled.errors.map(e=>e.line));
 refreshEditor();
 if(assembled.errors.length){
  printLine('✘ Your code didn’t assemble. Fix '+(assembled.errors.length===1?'this':'these')+' first:','err');
  for(const e of assembled.errors.slice(0,6))printLine('  Line '+e.line+': '+e.message,'err');
  return null;
 }
 return assembled;
}

function printWarnings(machine){for(const w of machine.warnings)printLine('  ⚠ '+w,'warn');}

function runAction(action){
 const task=currentTask(),input=editor();if(!task||!input)return;
 const source=input.value,sample=(task.tests||[{}])[0];
 if(action==='run'){
  clearConsole();ui.machine=null;
  printLine('$ run   (start with '+describeInput(sample)+')','cmd');
  const assembled=compileOrReport(source);if(!assembled){renderMachine();return;}
  const machine=createMachine(assembled,sample);
  const trace=runToEnd(machine,80);
  for(const r of trace)printLine(String(r.line).padStart(3)+' │ '+r.text.padEnd(22)+' '+r.effect,'trace');
  if(machine.steps>trace.length)printLine('    … '+(machine.steps-trace.length)+' more steps','dim');
  printWarnings(machine);
  if(machine.status==='error')printLine('✘ '+machine.error,'err');
  else{
   printLine('Halted after '+machine.steps+' step'+(machine.steps===1?'':'s')+'.','ok');
   const mismatches=checkExpected(machine,task.expect(sample));
   printLine(mismatches.length?'This example should finish with '+describeExpected(task.expect(sample))+'. '+mismatches.map(m=>m.place+' is '+m.actual).join(', ')+'.':'✔ That matches the expected result for this example. Now press Test to check every case.',mismatches.length?'warn':'ok');
  }
  ui.lastMachine=machine;renderMachine(machine);refreshEditor();return;
 }
 if(action==='step'){
  if(!ui.machine||ui.machine.status==='halted'||ui.machine.status==='error'){
   clearConsole();printLine('$ step   (start with '+describeInput(sample)+')','cmd');
   const assembled=compileOrReport(source);if(!assembled){ui.machine=null;renderMachine();return;}
   ui.machine=createMachine(assembled,sample);
   printLine('Ready. The highlighted line runs next. Press Step again.','dim');
   renderMachine();refreshEditor();return;
  }
  const machine=ui.machine,warningsBefore=machine.warnings.length;
  const record=step(machine);
  if(record)printLine(String(record.line).padStart(3)+' │ '+record.text.padEnd(22)+' '+record.effect,'trace');
  for(const w of machine.warnings.slice(warningsBefore))printLine('  ⚠ '+w,'warn');
  if(machine.status==='error')printLine('✘ '+machine.error,'err');
  if(machine.status==='halted'){
   const mismatches=checkExpected(machine,task.expect(sample));
   printLine('Halted.'+(mismatches.length?' Expected '+describeExpected(task.expect(sample))+'.':' ✔ Matches the expected result.'),mismatches.length?'warn':'ok');
  }
  ui.lastMachine=machine;renderMachine(machine);refreshEditor();
  if(machine.status==='halted'||machine.status==='error')ui.machine=null;
  return;
 }
 if(action==='test'){
  clearConsole();ui.machine=null;printLine('$ test','cmd');
  const assembled=compileOrReport(source);if(!assembled){renderMachine();return;}
  const outcome=runTests(task,source);
  outcome.results.forEach((r,i)=>{
   const name=(r.hidden?'Hidden test ':'Test ')+(i+1)+': '+describeInput(r.input);
   if(r.passed){printLine('✔ '+name,'ok');return;}
   printLine('✘ '+name,'err');
   if(r.error)printLine('    '+r.error,'err');
   else printLine('    Expected '+describeExpected(r.expected)+' but got '+r.mismatches.map(m=>m.place+' = '+m.actual).join(', '),'err');
  });
  for(const rule of outcome.rules)printLine('✘ '+rule,'err');
  const passedCount=outcome.results.filter(r=>r.passed).length;
  printLine(passedCount+' of '+outcome.results.length+' tests passed'+(outcome.rules.length?' · '+outcome.rules.length+' rule'+(outcome.rules.length===1?'':'s')+' not met':'')+'.',outcome.passed?'ok':'warn');
  const firstFailure=outcome.results.find(r=>!r.passed);
  if(firstFailure){const machine=createMachine(assembled,firstFailure.input);runToEnd(machine);ui.lastMachine=machine;renderMachine(machine);}
  else{const machine=createMachine(assembled,sample);runToEnd(machine);ui.lastMachine=machine;renderMachine(machine);}
  refreshEditor();
  if(outcome.passed)completeTask(task,assembled);
  else if(ui.screen==='lesson'){
   const failed=saved().failedTests;failed[task.id]=(failed[task.id]||0)+1;persist();
   if(failed[task.id]===3&&!saved().done[task.id]){printLine('Stuck? The model solution is now available under the task.','dim');refreshHints(task);}
  }
  return;
 }
 if(action==='reset'){
  if(!confirm('Replace your code with the starting code? Your current code will be lost.'))return;
  delete saved().code[taskKey(task)];persist();input.value=codeFor(task);ui.machine=null;ui.lastMachine=null;errorLines=new Set();clearConsole();renderConsole();renderMachine();refreshEditor();input.focus();
 }
}

function refreshHints(task){
 const el=document.getElementById('asm-hints');if(!el)return;
 const canSeeSolution=ui.screen==='challenge'?!!saved().challenges[task.id]?.solved:!!saved().done[task.id]||(saved().failedTests[task.id]||0)>=3;
 el.outerHTML=hintsBlock(task,canSeeSolution);
}

function completeTask(task,assembled){
 const store=saved();
 if(ui.screen==='challenge'){
  const record=store.challenges[task.id]||{};const firstTime=!record.solved;
  const instructions=assembled.program.length;
  const improved=record.bestInstructions&&instructions<record.bestInstructions;
  store.challenges[task.id]={solved:true,bestInstructions:Math.min(record.bestInstructions||Infinity,instructions)};persist();
  printLine(firstTime?'🎉 Challenge solved! +'+LEVELS[task.level].points+' points. Your program uses '+instructions+' instructions.':improved?'🎉 New best: '+instructions+' instructions.':'Solved again in '+instructions+' instructions.','ok');
  Sound.play(firstTime?'finish':'correct');
 }else{
  const firstTime=!store.done[task.id];
  store.done[task.id]=true;persist();
  printLine(firstTime?'🎉 All tests passed. Lesson complete!':'All tests passed.','ok');
  Sound.play(firstTime?'finish':'correct');
  if(firstTime&&courseComplete())setTimeout(()=>toast('Course complete. Challenge mode unlocked!'),300);
  const index=LESSONS.indexOf(task);
  document.querySelectorAll('.asm-dots-progress button')[index]?.classList.add('done');
 }
 const next=ui.screen==='lesson'?LESSONS[LESSONS.indexOf(task)+1]:null;
 const success=document.getElementById('asm-success');if(success)success.innerHTML=successBanner(task,next,false);
 document.getElementById('asm-task')?.classList.add('solved');
 refreshHints(task);
}

/* ---------- Events ---------- */
document.addEventListener('click',event=>{
 if(typeof view==='undefined'||view!=='assembly')return;
 const button=event.target.closest?.('button');if(!button||button.disabled)return;
 const data=button.dataset;
 if(data.asmOpen){go('lesson',data.asmOpen);return;}
 if(data.asmChallenge){go('challenge',data.asmChallenge);return;}
 if(data.asmGo){go(data.asmGo);return;}
 if(data.asmAction==='hint'){ui.hintsShown++;refreshHints(currentTask());return;}
 if(data.asmAction==='solution'){ui.solutionOpen=true;refreshHints(currentTask());return;}
 if(data.asmAction)runAction(data.asmAction);
});

window.AsmCourse={render,Simulator,
 /* Called when the sidebar's Assembly button is pressed: always land on the course map. */
 reset(){ui.screen='map';ui.id=null;ui.machine=null;ui.lastMachine=null;ui.consoleLines=[];ui.hintsShown=0;ui.solutionOpen=false;}
};
})();
