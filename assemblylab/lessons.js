/*
 * Assembly Lab — lessons: a beginner-to-exam course on the AQA assembly language instruction set.
 * Each lesson: notes ("learn" blocks), a task, tests (inputs + expected memory/registers), hints and a model solution.
 * Learn blocks: {p}, {list}, {tip}, {reference:[mnemonics]}, {compare:[[code, meaning]]}, {pseudo}, {example:{title,code,notes,memory,pseudo,bits}}
 */
(function(){
const {randomBetween,memoryInput,greatestCommonDivisor,STARTER}=window.AsmSimulator;

const UNITS=[
 {id:1,level:'Beginner',title:'First steps',summary:'Registers, memory and arithmetic. Get data in, work on it, put it back.'},
 {id:2,level:'Beginner',title:'Making decisions',summary:'Labels, branches and comparisons. Assembly’s version of IF…ELSE.'},
 {id:3,level:'Intermediate',title:'Loops',summary:'Branch backwards to repeat. Multiply, divide and translate exam pseudocode.'},
 {id:4,level:'Intermediate',title:'Working with bits',summary:'AND, ORR, EOR, MVN and shifts. Masks, flipping bits and quick × and ÷.'}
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
 task:'A number is at address <b>100</b>. Store at address <b>101</b> the number with its <b>lower 4 bits cleared</b> to 0. Store at address <b>102</b> the <b>original</b> number with its <b>rightmost bit set</b> to 1.',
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
 task:'A number is at address <b>100</b>. Store its bitwise <b>NOT</b> at address <b>101</b>. Store at address <b>102</b> the <b>original</b> number with its <b>lower 4 bits flipped</b> (and the upper 4 left alone).',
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
 task:'A number (0–63) is at address <b>100</b>. Multiply it by <b>4</b> and store the answer at address <b>101</b>. Divide the <b>original</b> number by <b>2</b> and store the whole-number part at address <b>102</b>. Use shifts: no ADD allowed.',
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

window.ASM_UNITS=UNITS;
window.ASM_LESSONS=LESSONS;
})();
