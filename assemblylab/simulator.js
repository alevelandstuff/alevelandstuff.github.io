/*
 * Assembly Lab — the simulator.
 * Assembles and runs programs written in the AQA (7516/7517 Paper 2) assembly language:
 * LDR STR ADD SUB MOV CMP B BEQ BNE BGT BLT AND ORR EOR MVN LSL LSR HALT,
 * with immediate (#n) and direct (memory address) addressing and registers R0–R12.
 * Registers and memory hold 8-bit values (0–255) so binary stays easy to read.
 *
 * Exposes window.AsmSimulator in the browser and module.exports under Node (for checks).
 */
(function(){
'use strict';

/* =========================================================================
 * 1. The simulator: parse → run → check
 * ========================================================================= */

const WORD_MAX = 255;          // 8-bit registers and memory cells
const ADDRESS_MAX = 255;       // memory addresses 0–255
const REGISTER_COUNT = 13;     // R0–R12
const STEP_LIMIT = 200000;     // stops runaway loops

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

/* Helpers used by the lesson and challenge definitions. */
const randomBetween=(low,high)=>low+Math.floor(Math.random()*(high-low+1));
const memoryInput=(...pairs)=>{const memory={};for(let i=0;i<pairs.length;i+=2)memory[pairs[i]]=pairs[i+1];return {memory};};
const countOnes=value=>value.toString(2).split('').filter(bit=>bit==='1').length;
const greatestCommonDivisor=(a,b)=>{while(a!==b){if(a>b)a-=b;else b-=a;}return a;};
const STARTER='// Write your program here. Text after // is a comment.\n\n';

const AsmSimulator={assemble,createMachine,step,runToEnd,checkExpected,checkRules,buildTests,runTests,findCommentStart,
 INSTRUCTION_FORMS,INSTRUCTION_REFERENCE,REGISTER_COUNT,randomBetween,memoryInput,countOnes,greatestCommonDivisor,STARTER};
if(typeof module!=='undefined'&&module.exports)module.exports=AsmSimulator;
if(typeof window!=='undefined')window.AsmSimulator=AsmSimulator;
})();
