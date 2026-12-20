/* CS Lab · Computer systems and architecture (AQA 4.6, 4.7). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table,bin}=CSX,{code,int,txt,mc,ans,sci}=LK;

/* ======================= 22. Logic gates and Boolean algebra ======================= */
// [TeX, evaluator(a,b,c)]
const EXPR3=[
 [T`A \cdot B + C`,(a,b,c)=>(a&b)|c],[T`\overline{A + B} \cdot C`,(a,b,c)=>(1-(a|b))&c],[T`(A + B) \cdot \overline{C}`,(a,b,c)=>(a|b)&(1-c)],
 [T`\overline{A \cdot B} + C`,(a,b,c)=>(1-(a&b))|c],[T`(A \oplus B) \cdot C`,(a,b,c)=>(a^b)&c],[T`\overline{A} \cdot B + A \cdot \overline{C}`,(a,b,c)=>((1-a)&b)|(a&(1-c))],
 [T`\overline{(A + B) \cdot C}`,(a,b,c)=>1-((a|b)&c)],[T`A \oplus (B + C)`,(a,b,c)=>a^(b|c)]
];
const EXPR2=[[T`A \cdot \overline{B}`,(a,b)=>a&(1-b)],[T`\overline{A} + B`,(a,b)=>(1-a)|b],[T`\overline{A \cdot B}`,(a,b)=>1-(a&b)],[T`\overline{A + B}`,(a,b)=>1-(a|b)],[T`A \oplus B`,(a,b)=>a^b],[T`\overline{A} \cdot \overline{B} + A \cdot B`,(a,b)=>1-(a^b)],[T`\overline{A} \cdot B`,(a,b)=>(1-a)&b],[T`A + \overline{A} \cdot B`,(a,b)=>a|b]];
const GATES=[['AND','0001'],['OR','0111'],['NAND','1110'],['NOR','1000'],['XOR','0110']];
// [expression, simplified, [wrong…]] (checked by brute force in tools)
const SIMPLIFY=[
 [T`A \cdot B + A \cdot \overline{B}`,T`A`,[T`B`,T`A \cdot B`,T`1`]],
 [T`A + A \cdot B`,T`A`,[T`A \cdot B`,T`B`,T`A + B`]],
 [T`A \cdot (A + B)`,T`A`,[T`A + B`,T`B`,T`A \cdot B`]],
 [T`\overline{\overline{A} \cdot \overline{B}}`,T`A + B`,[T`A \cdot B`,T`\overline{A + B}`,T`\overline{A} + \overline{B}`]],
 [T`(A + B) \cdot (A + \overline{B})`,T`A`,[T`B`,T`A + B`,T`1`]],
 [T`A \cdot \overline{A} + B`,T`B`,[T`A`,T`0`,T`A + B`]],
 [T`\overline{A} \cdot B + A \cdot B`,T`B`,[T`A`,T`A \cdot B`,T`\overline{A}`]],
 [T`A + \overline{A} \cdot B`,T`A + B`,[T`A`,T`B`,T`A \cdot B`]],
 [T`\overline{A + \overline{B}}`,T`\overline{A} \cdot B`,[T`A \cdot \overline{B}`,T`\overline{A} + B`,T`A + B`]],
 [T`(A + B) \cdot \overline{A}`,T`\overline{A} \cdot B`,[T`B`,T`A \cdot B`,T`\overline{A}`]],
 [T`A \cdot B + A \cdot B \cdot C`,T`A \cdot B`,[T`C`,T`A \cdot B \cdot C`,T`A + B`]],
 [T`\overline{A} \cdot \overline{B} + \overline{A} \cdot B`,T`\overline{A}`,[T`\overline{B}`,T`A`,T`0`]]
];
const rows3=[[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]];
labChapter({id:'cs-logic',unit:'sys',year:1,num:22,title:'Logic gates and Boolean algebra',blurb:'Gates and truth tables, Boolean expressions, simplification, adders and flip-flops',spec:'4.6.1, 4.6.4–4.6.5',
defs:[['Truth table','A table showing the output of a logic circuit for every possible combination of inputs.'],['Half adder','A logic circuit that adds two bits, giving a sum bit and a carry bit.'],['Full adder','A logic circuit that adds two bits and a carry-in bit, giving a sum bit and a carry-out bit.'],['D-type flip-flop','A circuit that stores one bit: on each clock pulse its output takes the value of its data input, and it holds that value until the next pulse.'],['De Morgan’s laws','The rules that NOT (A AND B) = (NOT A) OR (NOT B), and NOT (A OR B) = (NOT A) AND (NOT B).']],
learn:[
 {t:'note',h:'Gates',b:table(['Gate','Expression','Output is 1 when…'],[['NOT',T`$\overline{A}$`,'A is 0'],['AND',T`$A \cdot B$`,'both inputs are 1'],['OR',T`$A + B$`,'at least one input is 1'],['XOR',T`$A \oplus B$`,'the inputs are different'],['NAND',T`$\overline{A \cdot B}$`,'not both inputs are 1'],['NOR',T`$\overline{A + B}$`,'both inputs are 0']])+'<p>With n inputs, a truth table has 2ⁿ rows. List them in binary order: 00, 01, 10, 11.</p>'},
 {t:'note',h:'Boolean algebra',b:T`<p>Key laws: $A + A \cdot B = A$ (absorption), $A \cdot \overline{A} = 0$, $A + \overline{A} = 1$, $A + 1 = 1$, $A \cdot 1 = A$, $\overline{\overline{A}} = A$, and De Morgan: $\overline{A \cdot B} = \overline{A} + \overline{B}$, $\overline{A + B} = \overline{A} \cdot \overline{B}$. The full list is on the <a href="#/ref">quick reference</a>.</p>`},
 {t:'worked',h:'Worked example: simplify',q:T`Simplify $\overline{A} \cdot B + A \cdot B + A \cdot \overline{B}$.`,steps:[['Factor the first two',T`$B(\overline{A} + A) + A \cdot \overline{B} = B + A \cdot \overline{B}$`],['Use $X + \overline{X} \cdot Y = X + Y$',T`$B + A$`],['Answer',T`$A + B$`]]},
 {t:'trap',b:T`To apply De Morgan: break the bar, and change the operator under it. $\overline{A + B}$ becomes $\overline{A} \cdot \overline{B}$, not $\overline{A} + \overline{B}$.`},
 {t:'note',h:'Adders and flip-flops',b:T`<p><b>Half adder</b>: Sum $= A \oplus B$, Carry $= A \cdot B$. A <b>full adder</b> adds A, B and a carry-in; full adders chained together add multi-bit numbers. A <b>D-type flip-flop</b> is edge-triggered: on each rising clock edge its output Q copies the input D, so it stores one bit. Registers are built from flip-flops.</p>`},
 {t:'html',b:table(['A','B','Sum','Carry'],[['0','0','0','0'],['0','1','1','0'],['1','0','1','0'],['1','1','0','1']],{num:true})}
],
types:[
 bankType('logic'),
 {id:'evaluate',name:'Evaluating expressions',marks:1,quick:true,gen(r){
  const [tex,f]=r.pick(EXPR3),[a,b,c]=r.pick(rows3),v=f(a,b,c);
  return {q:T`What is the output of $${tex}$ when A = ${a}, B = ${b} and C = ${c}?`,a:int(v),hint:'Work inside brackets and bars first.',steps:[['Substitute',T`A = ${a}, B = ${b}, C = ${c}`],['Output',String(v)]]};
 }},
 {id:'truth',name:'Truth tables',marks:2,quick:true,gen(r){
  const [tex,f]=r.pick(EXPR2),col=[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>f(a,b)).join('');
  return {q:T`Complete the output column of the truth table for $Q = ${tex}$. Type the four outputs for AB = 00, 01, 10, 11 in order, e.g. 0110.`,a:txt(col,{ph:'e.g. 0110'}),hint:'Work out Q for each row in turn.',steps:[['Rows',[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>'AB = '+a+b+': Q = '+f(a,b)).join('<br>')],['Column',col]]};
 }},
 {id:'gate',name:'Which gate?',marks:1,quick:true,gen(r){
  const [g,o]=r.pick(GATES);
  return {q:'A two-input gate gives this truth table. Which gate is it?'+table(['A','B','Q'],[[0,0,o[0]],[0,1,o[1]],[1,0,o[2]],[1,1,o[3]]],{num:true}),a:mc(g,GATES.map(x=>x[0]).filter(x=>x!==g).slice(0,3)),hint:'Look at when the output is 1.',steps:[['Answer',g]]};
 }},
 {id:'simplify',name:'Simplifying expressions',marks:2,gen(r){
  const [e,s,w]=r.pick(SIMPLIFY);
  return {q:T`Simplify $${e}$.`,a:mc('$'+s+'$',w.map(x=>'$'+x+'$')),hint:'Look for absorption, complements and De Morgan.',steps:[['Simplified',T`$${s}$`],['Check','Both expressions give the same output in every row of a truth table.']]};
 }},
 {id:'adder',name:'Half and full adders',marks:2,gen(r){
  const full=r.chance(.5),a=r.int(0,1),b=r.int(0,1),c=full?r.int(0,1):0,t=a+b+c;
  return {q:full?'A full adder has inputs A = '+a+', B = '+b+' and carry-in = '+c+'. What are the sum and carry-out?':'A half adder has inputs A = '+a+' and B = '+b+'. What are the sum and carry outputs?',parts:[{label:'Sum',a:int(t%2)},{label:'Carry',a:int(t>>1)}],hint:'Add the bits: the sum is the units bit and the carry is the twos bit.',steps:[['Add',a+' + '+b+(full?' + '+c:'')+' = '+t+' = '+(t>>1)+''+t%2+' in binary'],['Outputs','Sum = '+t%2+', carry = '+(t>>1)]]};
 }},
 mcType('demorgan','De Morgan and flip-flops',[
  [T`Which is equivalent to $\overline{A \cdot B}$?`,T`$\overline{A} + \overline{B}$`,[T`$\overline{A} \cdot \overline{B}$`,T`$A + B$`,T`$\overline{A + B}$`],'Break the bar and change AND to OR.'],
  [T`Which is equivalent to $\overline{A + B}$?`,T`$\overline{A} \cdot \overline{B}$`,[T`$\overline{A} + \overline{B}$`,T`$A \cdot B$`,T`$\overline{A \cdot B}$`],'Break the bar and change OR to AND.'],
  ['How many rows does a truth table with 3 inputs have?','8',['6','3','9'],'2³ = 8.'],
  ['What does a D-type flip-flop do?','Stores one bit: its output copies D on each clock edge',['Adds two bits','Inverts its input','Compares two numbers'],''],
  ['Why are full adders used rather than half adders to add multi-bit numbers?','A full adder can also add the carry from the previous column',['Half adders cannot add 1 + 1','Full adders need no clock','Half adders are slower'],''],
  ['Which single gate type can be used to build every other gate?','NAND',['AND','XOR','OR'],'NAND (and NOR) are universal gates.']
 ]),
 defsType()
]});

/* ======================= 23. Hardware, software and translators ======================= */
labChapter({id:'cs-software',unit:'sys',year:1,num:23,title:'Hardware, software and translators',blurb:'System and application software, operating systems, language levels, compilers, interpreters and assemblers',spec:'4.6.1–4.6.3',
defs:[['Hardware','The physical components of a computer system.'],['Software','The programs that run on a computer system.'],['System software','Software that manages and runs the hardware and provides a platform for other software, such as operating systems, utilities, libraries and translators.'],['Application software','Software that lets the user carry out a task, such as a word processor or web browser.'],['Operating system','System software that hides the complexity of the hardware and manages resources: processor, memory, input/output and storage.'],['Compiler','A translator that converts a whole high-level program into object code before it is run.'],['Interpreter','A translator that analyses and executes a high-level program one statement at a time.'],['Assembler','A translator that converts assembly language into machine code.'],['Bytecode','An intermediate form of code that is run by a virtual machine, so the same code can run on different platforms.']],
learn:[
 {t:'note',h:'Kinds of software',b:'<p><b>System software</b>: operating systems, <b>utility programs</b> (backup, compression, disk defragmentation, antivirus), <b>libraries</b> (pre-written, tested code), and <b>translators</b>. <b>Application software</b> does tasks for the user. The <b>operating system</b> hides the hardware’s complexity behind a virtual machine and manages the processor (scheduling), memory, I/O devices and files.</p>'},
 {t:'note',h:'Language levels',b:table(['Level','Features'],[['Machine code','binary instructions the processor runs directly; hard to read and write'],['Assembly language','mnemonics such as ADD and LDR; one instruction per machine code instruction; processor-specific'],['High-level (imperative)','statements like English and maths; one statement becomes many machine instructions; portable']])+'<p>Low-level languages give direct control of hardware and can be very efficient, which suits embedded systems and device drivers. High-level languages are quicker to write, debug and maintain.</p>'},
 {t:'note',h:'Translators',b:table(['','Compiler','Interpreter'],[['Translates','the whole program at once, to object code','one statement at a time, each time it runs'],['Running','fast; source code not needed','slower; needs the interpreter'],['Errors','reported together after compiling','stops at the first error: handy while developing'],['Distribution','object code hides the source','users get the source code']])+'<p>Some languages compile to <b>bytecode</b>, run by a virtual machine, for portability.</p>'}
],
types:[
 bankType('software'),
 mcType('classify','System or application software?',[
  ['Is a disk defragmenter system software or application software?','System software (a utility)',['Application software','Hardware','A translator only'],''],
  ['Is a web browser system software or application software?','Application software',['System software','A utility program','An operating system'],''],
  ['Which of these is a utility program?','Backup software',['A spreadsheet','A game','A web browser'],'Utilities maintain and protect the computer.'],
  ['Why do programmers use libraries?','They provide pre-written, tested code, saving time and reducing errors',['They make programs run without an OS','They translate code','They store user files'],''],
  ['Which is a job of the operating system?','Scheduling processes on the CPU and managing memory',['Writing documents','Translating code into assembly','Designing web pages'],''],
  ['How does the operating system hide the complexity of the hardware?','It provides a simpler interface (a virtual machine) to programs and users',['It removes hardware','It compiles every program','It turns off unused devices permanently'],'']
 ]),
 mcType('translators','Choosing a translator',[
  ['Which translator converts assembly language into machine code?','Assembler',['Compiler','Interpreter','Linker'],''],
  ['A developer wants to test each line as they write it. Which translator suits this best?','Interpreter',['Compiler','Assembler','None'],'It runs code immediately and stops at the first error.'],
  ['A company wants to sell a program without giving away its source code. Which translator should it use?','Compiler',['Interpreter','Assembler','No translator'],'Only the object code is distributed.'],
  ['Why is a compiled program usually faster to run than an interpreted one?','It has already been translated into machine code',['It has fewer lines','It uses less memory','It is checked for errors as it runs'],''],
  ['What is the main benefit of compiling to bytecode?','The same bytecode can run on any platform with a suitable virtual machine',['It is faster than machine code','It needs no translator','It cannot contain errors'],''],
  ['What does a compiler produce?','Object code (machine code)',['Source code','Assembly language only','Bytecode only, always'],'']
 ]),
 mcType('levels','Low-level or high-level?',[
  ['Which is a feature of assembly language?','Each instruction usually matches one machine code instruction',['It is the same on every processor','It uses English-like statements','It needs no translator'],''],
  ['Why might a device driver be written in a low-level language?','It gives direct control of hardware and efficient code',['It is easier to read','It is portable','It has more libraries'],''],
  ['Which is an advantage of high-level languages?','They are easier to write, read and maintain, and are portable',['They give direct control of registers','They run without translation','They always produce smaller code'],''],
  ['What is machine code?','Binary instructions the processor executes directly',['A high-level language','Assembly mnemonics','Bytecode'],''],
  ['What is an imperative high-level language?','One whose statements say how to change the program’s state, step by step',['One with no variables','A language for processors only','A language that cannot use loops'],'']
 ]),
 defsType()
]});

/* ======================= 24. The processor and assembly language ======================= */
function runAsm(prog,mem={}){
 const R={},labels={},lines=prog.split('\n').map(l=>l.trim()).filter(Boolean),M={...mem};let pc=0,flag=0,steps=0;
 lines.forEach((l,i)=>{const m=l.match(/^(\w+):/);if(m)labels[m[1]]=i;});
 const val=o=>o.startsWith('#')?+o.slice(1):R[o]??0;
 while(pc<lines.length&&steps++<500){
  const l=lines[pc].replace(/^\w+:\s*/,'');const [op,...rest]=l.split(/\s+/);const a=rest.join(' ').split(/,\s*/);pc++;
  switch(op){
   case 'MOV':R[a[0]]=val(a[1]);break;case 'ADD':R[a[0]]=val(a[1])+val(a[2]);break;case 'SUB':R[a[0]]=val(a[1])-val(a[2]);break;
   case 'LSL':R[a[0]]=val(a[1])<<val(a[2]);break;case 'LSR':R[a[0]]=val(a[1])>>val(a[2]);break;case 'AND':R[a[0]]=val(a[1])&val(a[2]);break;case 'ORR':R[a[0]]=val(a[1])|val(a[2]);break;case 'EOR':R[a[0]]=val(a[1])^val(a[2]);break;
   case 'LDR':R[a[0]]=M[+a[1]]??0;break;case 'STR':M[+a[1]]=R[a[0]];break;
   case 'CMP':flag=val(a[0])-val(a[1]);break;case 'B':pc=labels[a[0]];break;
   case 'BEQ':if(flag===0)pc=labels[a[0]];break;case 'BNE':if(flag!==0)pc=labels[a[0]];break;case 'BGT':if(flag>0)pc=labels[a[0]];break;case 'BLT':if(flag<0)pc=labels[a[0]];break;
   case 'HALT':pc=lines.length;break;
  }
 }
 return {R,M};
}
labChapter({id:'cs-processor',unit:'sys',year:1,num:24,title:'The processor and assembly language',blurb:'Von Neumann and Harvard architecture, buses, registers, the fetch-execute cycle, instruction formats and AQA assembly',spec:'4.7.1–4.7.3',
defs:[['Stored program concept','Machine code instructions are stored in main memory, then fetched and executed serially by the processor.'],['Von Neumann architecture','A design in which data and instructions share the same memory and buses.'],['Harvard architecture','A design with separate memories (and buses) for instructions and data.'],['Program counter (PC)','The register that holds the address of the next instruction to be fetched.'],['Memory address register (MAR)','The register that holds the address of the memory location being read from or written to.'],['Memory buffer register (MBR)','The register that holds data or an instruction just read from memory, or about to be written to it.'],['Current instruction register (CIR)','The register that holds the instruction currently being decoded and executed.'],['Opcode','The part of a machine code instruction that says which operation to perform.'],['Operand','The part of a machine code instruction that holds the data, or the address of the data, to use.'],['Interrupt','A signal to the processor that something needs attention, causing it to pause its current task and run an interrupt service routine.']],
learn:[
 {t:'note',h:'Architecture',b:'<p>The processor, main memory and I/O controllers are connected by the <b>address bus</b> (one-way, carries addresses), <b>data bus</b> (two-way) and <b>control bus</b> (signals such as memory read, write, clock and interrupt). <b>Von Neumann</b> machines share one memory for data and instructions (general-purpose computers). <b>Harvard</b> machines have separate instruction and data memories, so both can be fetched at once (embedded systems, DSPs).</p>'},
 {t:'formula',name:'Address bus',ref:'address'},
 {t:'note',h:'The fetch-execute cycle',b:'<ol><li>PC → MAR (address of next instruction)</li><li>Read from memory: instruction → MBR; PC incremented</li><li>MBR → CIR</li><li>The control unit decodes the instruction in the CIR</li><li>Execute: e.g. operand address → MAR, data → MBR → accumulator/ALU</li><li>Check for interrupts</li></ol><p>Other registers: the <b>status register</b> holds flags (zero, negative, carry, overflow); <b>general-purpose registers</b> (R0–R12 in AQA assembly) hold working data.</p>'},
 {t:'note',h:'Instruction format and addressing',b:'<p>An instruction is split into an <b>opcode</b> and <b>operand(s)</b>. With n opcode bits there can be 2ⁿ different instructions. <b>Immediate addressing</b>: the operand is the value itself (<code class="ic">#5</code>). <b>Direct addressing</b>: the operand is the memory address holding the value.</p>'},
 {t:'formula',name:'Instructions from opcode bits',ref:'opcode'},
 {t:'code',h:'AQA assembly: multiply by repeated addition',code:"      MOV R0, #0       ; total\n      MOV R1, #4       ; counter\nloop: ADD R0, R0, #7\n      SUB R1, R1, #1\n      CMP R1, #0\n      BNE loop\n      HALT             ; R0 = 28"},
 {t:'note',h:'Interrupts',b:'<p>When an interrupt arrives, the processor finishes the current fetch-execute cycle, saves the contents of its registers (on a stack), runs the <b>interrupt service routine</b>, then restores the registers and carries on. Interrupts have priorities.</p>'}
],
types:[
 bankType('architecture'),
 {id:'asm',name:'Tracing assembly language',marks:2,gen(r){
  const kind=r.int(0,4);let prog,reg,mem={};
  if(kind===0){const a=r.int(5,50),b=r.int(5,50),c=r.int(1,20);prog=`MOV R0, #${a}\nMOV R1, #${b}\nADD R2, R0, R1\nSUB R2, R2, #${c}\nHALT`;reg='R2';}
  else if(kind===1){const n=r.int(2,6),k=r.int(2,9);prog=`      MOV R0, #0\n      MOV R1, #${n}\nloop: ADD R0, R0, #${k}\n      SUB R1, R1, #1\n      CMP R1, #0\n      BNE loop\n      HALT`;reg='R0';}
  else if(kind===2){const a=r.int(1,30),b=r.int(1,30);prog=`      MOV R0, #${a}\n      CMP R0, #${b}\n      BGT big\n      MOV R1, #1\n      B end\nbig:  MOV R1, #2\nend:  HALT`;reg='R1';}
  else if(kind===3){const a=r.int(1,15),k=r.int(1,3),m=r.pick([15,12,7,240,60]);prog=`MOV R0, #${a}\nLSL R1, R0, #${k}\nAND R2, R1, #${m}\nHALT`;reg='R2';}
  else{const x=r.int(1,60),y=r.int(1,60);mem={100:x,101:y};prog=`LDR R0, 100\nLDR R1, 101\nSUB R2, R0, R1\nADD R2, R2, R0\nSTR R2, 102\nHALT`;reg='M102';}
  const res=runAsm(prog,mem),v=reg==='M102'?res.M[102]:res.R[reg];
  return {q:(kind===4?'Memory location 100 holds '+mem[100]+' and location 101 holds '+mem[101]+'. ':'')+'What '+(reg==='M102'?'value is stored in memory location 102':'value is in '+reg)+' when this AQA assembly program halts?'+code(prog),a:int(v),hint:'Keep a table of each register’s value. # means an immediate value.',
   steps:[['Registers at the end',Object.entries(res.R).map(([k,x])=>k+' = '+x).join(', ')+(reg==='M102'?'; location 102 = '+res.M[102]:'')],['Answer',String(v)]]};
 }},
 {id:'address',name:'Bus widths and memory',marks:1,quick:true,booklet:['address','opcode'],gen(r){
  const k=r.int(0,2);
  if(k===0){const n=r.int(8,32);return {q:'A processor has a '+n+'-bit address bus. How many memory locations can it address?',a:int(2**n),hint:'Each extra address line doubles the number of addresses.',steps:[['Locations',T`$2^{${n}} = ${2**n}$`]]};}
  if(k===1){const o=r.int(3,8);return {q:'A machine code instruction format uses '+o+' bits for the opcode. What is the maximum number of different instructions?',a:int(2**o),hint:'2 to the power of the opcode bits.',steps:[['Instructions',T`$2^{${o}} = ${2**o}$`]]};}
  const L=r.pick([12,16,24,32]),o=r.int(4,8),opd=L-o;return {q:'Instructions are '+L+' bits long, with '+o+' bits for the opcode and the rest for one operand. What is the largest unsigned value an immediate operand can hold?',a:int(2**opd-1),hint:'The operand has '+L+' − '+o+' bits.',steps:[['Operand bits',L+' − '+o+' = '+opd],['Largest',T`$2^{${opd}} - 1 = ${2**opd-1}$`]]};
 }},
 mcType('fde','The fetch-execute cycle',[
  ['What is the first step of the fetch stage?','The contents of the PC are copied to the MAR',['The instruction is decoded','The MBR is copied to the CIR','The PC is set to 0'],''],
  ['When is the program counter incremented?','During the fetch stage, after the address has been copied to the MAR',['After the instruction has been executed','Only when a branch happens','During decoding'],''],
  ['Which register holds the instruction being decoded?','Current instruction register (CIR)',['Memory address register','Program counter','Status register'],''],
  ['Which bus carries addresses from the processor to memory?','The address bus',['The data bus','The control bus','The USB bus'],'It is one-way.'],
  ['Which register holds flags such as zero and overflow?','The status register',['The program counter','The MAR','The CIR'],''],
  ['What does a branch instruction such as B loop change?','The program counter',['The MBR only','The data bus width','The clock speed'],''],
  ['What happens to the registers when an interrupt is serviced?','Their contents are saved (on a stack) and restored afterwards',['They are cleared','They are sent to the printer','Nothing happens to them'],''],
  ['Where is Harvard architecture commonly used?','Embedded systems and digital signal processors',['Most desktop PCs','Web servers only','Never in practice'],'']
 ]),
 mcType('addressing','Addressing modes',[
  ['In ADD R1, R2, #9, what does #9 mean?','The value 9 is used directly (immediate addressing)',['The value in memory location 9','Register 9','Jump to line 9'],''],
  ['In LDR R0, 120, where does the value loaded into R0 come from?','Memory location 120 (direct addressing)',['The number 120 itself','Register 120','The program counter'],''],
  ['What does CMP R1, #0 do?','Compares R1 with 0 and sets flags for a following branch',['Copies 0 into R1','Adds 0 to R1','Stops the program'],''],
  ['What does MVN R2, R1 do?','Puts the bitwise NOT of R1 into R2',['Moves R2 into R1','Multiplies R1 by R2','Moves the value of R1 into R2 unchanged'],''],
  ['What does LSL R1, R0, #2 do to an unsigned value?','Multiplies the value of R0 by 4 and puts it in R1',['Divides R0 by 4','Adds 2 to R0','Moves R1 into R0'],'']
 ]),
 defsType()
]});

/* ======================= 25. Performance, storage and devices ======================= */
labChapter({id:'cs-hardware',unit:'sys',year:1,num:25,title:'Performance, storage and devices',blurb:'Factors affecting processor performance, secondary storage and input/output devices',spec:'4.7.3–4.7.5',
defs:[['Clock speed','The number of clock cycles the processor completes per second, measured in hertz.'],['Cache','A small, very fast memory close to the processor that holds frequently used data and instructions.'],['Word length','The number of bits the processor can process as a single unit.'],['Multi-core processor','A processor with several independent processing units (cores) that can execute instructions at the same time.'],['Volatile memory','Memory that loses its contents when the power is switched off.'],['Secondary storage','Non-volatile storage that keeps programs and data when the computer is off, such as hard disks and SSDs.']],
learn:[
 {t:'note',h:'Processor performance',b:table(['Factor','Why it helps'],[['More cores','instructions can run in parallel, if the software can use them'],['Larger cache','fewer slow trips to main memory'],['Higher clock speed','more fetch-execute cycles per second'],['Longer word length','more bits processed in one operation'],['Wider address bus','more memory can be addressed'],['Wider data bus','more bits moved per transfer']])},
 {t:'worked',h:'Worked example: clock speed',q:'How long does one clock cycle take at 2.5 GHz?',steps:[['Cycles per second',T`$2.5 \times 10^{9}$`],['Time per cycle',T`$\dfrac{1}{2.5 \times 10^{9}} = 4 \times 10^{-10}$ s = 0.4 ns`]]},
 {t:'note',h:'Secondary storage',b:table(['Device','How it works','Notes'],[['Hard disk','magnetised regions on spinning platters, read by a moving head','large, cheap per GB; slower; moving parts'],['Solid-state drive','NAND flash memory: charge trapped in floating-gate transistors','fast access, robust, silent; dearer per GB; limited write cycles'],['Optical disc','a laser reads pits and lands (light reflected or scattered)','cheap, portable; slow; small capacity']])},
 {t:'note',h:'Input and output devices',b:'<p><b>Barcode readers</b> shine light on the bars and detect the reflected pattern. <b>Digital cameras</b> focus light onto a sensor (CCD or CMOS) of photosites that turn light into a voltage, then into binary. <b>RFID</b>: a reader’s radio waves power a passive tag, which transmits its data back. <b>Laser printers</b> use a laser to charge a drum so toner sticks to it, then transfer and fuse the toner onto paper with heat.</p>'}
],
types:[
 {id:'clock',name:'Clock speed calculations',marks:2,gen(r){
  const ghz=r.pick([1.2,1.6,2,2.4,2.5,3,3.2,4]),k=r.int(0,2);
  if(k===0)return {q:'How long does one clock cycle take at '+ghz+' GHz? Give your answer in nanoseconds.',a:ans(1/ghz,'ns',{sf:3}),hint:'Time = 1 ÷ frequency. 1 GHz gives 1 ns per cycle.',steps:[['Time',T`$\dfrac{1}{${ghz} \times 10^{9}} = ${sci(1/ghz,3)} \times 10^{-9}$ s`],['ns',sci(1/ghz,3)+' ns']]};
  if(k===1){const c=r.int(2,8),t=r.int(2,10);return {q:'A '+ghz+' GHz processor completes one instruction every '+c+' clock cycles. How many instructions can it complete in '+t+' seconds?',a:ans(ghz*1e9/c*t,'',{sf:3}),hint:'Cycles in '+t+' s ÷ cycles per instruction.',steps:[['Cycles',T`$${ghz} \times 10^{9} \times ${t} = ${sci(ghz*1e9*t,3)}$`],['Instructions',T`$\div ${c} = ${sci(ghz*1e9*t/c,3)}$`]]};}
  const n=r.int(1,4)*2;return {q:'A program takes 12 seconds to run on one core. Only the part that takes '+(12-n)+' seconds can be split across cores; the remaining '+n+' seconds must run on one core. Ideally, how long does it take on 4 cores?',a:ans(n+(12-n)/4,'s',{sf:3}),hint:'Only the parallel part is shared out.',steps:[['Parallel part',(12-n)+' ÷ 4 = '+(12-n)/4+' s'],['Total',n+' + '+(12-n)/4+' = '+(n+(12-n)/4)+' s']]};
 }},
 mcType('performance','Processor performance',[
  ['Why might doubling the number of cores not double the speed of a program?','Not all of the program can run in parallel',['Cores share one clock cycle','Cache gets slower','Cores cannot access memory'],''],
  ['How does a larger cache improve performance?','More data and instructions can be fetched from fast cache instead of slower main memory',['It increases the clock speed','It widens the address bus','It adds more cores'],''],
  ['What is the effect of a longer word length?','More bits can be processed in one operation',['More memory locations can be addressed','The clock speed increases','The cache is larger'],''],
  ['What does increasing the width of the address bus do?','Increases the number of memory locations that can be addressed',['Makes each instruction faster','Increases the word length','Adds more registers'],''],
  ['Why can increasing clock speed cause problems?','The processor gets hotter and uses more power',['It reduces the cache size','It makes instructions longer','It stops interrupts'],'']
 ]),
 mcType('storage','Secondary storage',[
  ['Which storage device has no moving parts and uses floating-gate transistors?','Solid-state drive',['Hard disk drive','Optical disc','Magnetic tape'],''],
  ['How is data stored on a hard disk?','As magnetised regions on spinning platters',['As charge in transistors','As pits and lands read by a laser','As holes punched in a card'],''],
  ['How is data read from an optical disc?','A laser is reflected (or scattered) by pits and lands',['A magnetic head senses regions','Charge is measured in cells','Radio waves are sent to it'],''],
  ['Why is an SSD often chosen for a laptop?','It is fast, light, robust and uses little power',['It is cheapest per gigabyte','It has unlimited write cycles','It has the largest capacity'],''],
  ['Which is an advantage of a hard disk over an SSD?','Lower cost per gigabyte',['Faster access','No moving parts','More robust when dropped'],''],
  ['Why is secondary storage needed?','RAM is volatile, so data and programs must be kept somewhere when the power is off',['It is faster than RAM','The CPU cannot use RAM','It replaces the cache'],'']
 ]),
 mcType('devices','Input and output devices',[
  ['How does a passive RFID tag get its power?','From the radio waves sent by the reader',['From a battery inside the tag','From sunlight','From the barcode'],''],
  ['How does a barcode reader read a barcode?','It shines light on the bars and detects the pattern of reflected light',['It sends radio waves','It uses a magnetic head','It takes a colour photograph'],''],
  ['In a laser printer, what does the laser do?','Changes the charge on parts of a drum so toner sticks only there',['Burns the image onto the paper','Melts ink','Reads the page'],''],
  ['How does a digital camera capture an image?','Light hits a sensor of photosites, each giving a voltage that is turned into binary',['A laser scans the scene','The lens stores the image','Radio waves are reflected'],''],
  ['What fuses toner onto paper in a laser printer?','Heated rollers',['The laser','Static electricity alone','Ultraviolet light'],'']
 ]),
 defsType()
]});
})();
