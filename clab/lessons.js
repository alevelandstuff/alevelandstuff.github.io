/*
 * C Lab — lessons.
 * Each lesson: notes ("learn" blocks), a task, starter code, tests, hints and a model solution.
 * mode 'program': the learner writes a whole program. tests = [label, keyboard input, expected output, hidden?, options].
 * otherwise:      the learner writes functions. tests = C code calling them with CHECK, CHECK_TRUE, CHECK_FALSE,
 *                 CHECK_INTS, CHECK_DOUBLES, CHECK_PRINTS and CHECK_NO_LEAKS; everything after HIDDEN() is hidden.
 * Check content with: node tools/clab-check/check.js
 */
(function(){
const c=(strings,...values)=>String.raw(strings,...values).replace(/^\n/,'');

window.C_UNITS=[
 {id:'basics',title:'First steps',level:'Beginner',summary:'Your first programs: printf, variables, scanf, arithmetic and characters.'},
 {id:'decisions',title:'Making decisions',level:'Beginner',summary:'Run different code depending on conditions: if, else, logical operators and switch.'},
 {id:'loops',title:'Loops',level:'Beginner',summary:'Repeat code with while, do-while and for, and the classic loop algorithms.'},
 {id:'functions',title:'Functions',level:'Beginner',summary:'Split programs into named, reusable pieces. Parameters, return values, scope, recursion and the maths library.'},
 {id:'arrays',title:'Arrays',level:'Intermediate',summary:'Store many values in a row: arrays, passing them to functions, 2D grids, searching and sorting.'},
 {id:'strings',title:'Strings',level:'Intermediate',summary:'Text in C is an array of chars ending in \\0. The string library, characters and reading whole lines.'},
 {id:'pointers',title:'Pointers',level:'Intermediate',summary:'Addresses and the variables that hold them: the idea that makes C, C.'},
 {id:'structs',title:'Structs and enums',level:'Intermediate',summary:'Group related values into your own types, and give names to sets of options.'},
 {id:'memory',title:'Dynamic memory',level:'Advanced',summary:'Ask for memory while the program runs with malloc, grow it with realloc, and give it back with free.'},
 {id:'structures',title:'Data structures',level:'Advanced',summary:'Build linked lists, stacks, queues, binary search trees and hash tables from scratch.'},
 {id:'advanced',title:'Advanced C',level:'Advanced',summary:'Function pointers, bitwise operators, files and the preprocessor.'}
];

const FUNCTION_NOTE={tip:'In function tasks you only write the functions: there’s no <code>main</code>. The tests call your functions directly, so keep the names, parameters and return types exactly as given. Each function in the starter code returns a placeholder so that it compiles. Replace it with your own code.'};

window.C_LESSONS=[
/* ======================= First steps ======================= */
{id:'hello',unit:'basics',title:'Hello, world',topics:['printf','main','#include'],mode:'program',
 learn:[
  {p:'Every C program starts running at a function called <code>main</code>. Here’s the smallest useful program:'},
  {code:c`
#include <stdio.h>

int main(void) {
    printf("Hello, world!\n");
    printf("This is my first program.\n");
    return 0;
}`,output:'Hello, world!\nThis is my first program.'},
  {list:[
   '<code>#include &lt;stdio.h&gt;</code> brings in the <b>st</b>andar<b>d</b> <b>i</b>nput/<b>o</b>utput library, which gives you <code>printf</code>.',
   '<code>int main(void)</code> is where the program starts. Its code goes between the braces <code>{ }</code>.',
   '<code>printf</code> prints text exactly as written. It does <i>not</i> move to a new line by itself: <code>\\n</code> means “new line”.',
   'Every statement ends with a semicolon <code>;</code>.',
   '<code>return 0;</code> ends <code>main</code> and tells the computer the program finished without problems.'
  ]},
  {p:'C is <b>case-sensitive</b>: <code>Printf</code> or <code>PRINTF</code> won’t work. Text between <code>//</code> and the end of a line is a <b>comment</b>, which C ignores. So is anything between <code>/*</code> and <code>*/</code>.'},
  {tip:'Real C is <b>compiled</b>: a compiler such as gcc turns your whole file into machine code first, then it runs. If there’s a mistake anywhere, nothing runs. C Lab works the same way and explains each compile error in plain English.'}
 ],
 task:'<p>Write a program that prints exactly these two lines:</p><pre>Hello, world!\nI\'m learning C.</pre>',
 starter:c`
#include <stdio.h>

int main(void) {
    // Write your printf statements here, then press Run (or Ctrl + Enter).

    return 0;
}
`,
 tests:[
  ['Prints both lines','','Hello, world!\nI\'m learning C.'],
  ['Exactly two lines','','Hello, world!\nI\'m learning C.',true]
 ],
 hints:['You need two <code>printf</code> statements, each ending in <code>\\n</code>.','Copy the text exactly, including the apostrophe and the full stops: <code>printf("I\'m learning C.\\n");</code>'],
 solution:c`
#include <stdio.h>

int main(void) {
    printf("Hello, world!\n");
    printf("I'm learning C.\n");
    return 0;
}`},

{id:'variables',unit:'basics',title:'Variables and printf',topics:['int','double','char','%d %f %c'],mode:'program',
 learn:[
  {p:'A <b>variable</b> is a named box in memory that holds a value. In C you must give every variable a <b>type</b> when you create (<b>declare</b>) it, and the type can never change.'},
  {table:[['Type','Holds','Example','printf code'],['<code>int</code>','whole numbers','<code>int age = 17;</code>','<code>%d</code>'],['<code>double</code>','decimal numbers','<code>double height = 1.75;</code>','<code>%f</code>'],['<code>char</code>','one character','<code>char grade = \'A\';</code>','<code>%c</code>'],['text (a string)','several characters','<code>"Ada"</code>','<code>%s</code>']]},
  {p:'To print a variable, put a <b>format code</b> in the text where the value should go, then list the values after it, in the same order:'},
  {code:c`
#include <stdio.h>

int main(void) {
    int age = 36;
    double height = 1.65;
    char initial = 'A';

    age = age + 1;    // change the value: now 37
    printf("%c is %d years old\n", initial, age);
    printf("Height: %f m\n", height);
    printf("Height: %.2f m\n", height);
    printf("%s was born in %d\n", "Ada", 1815);
    return 0;
}`,output:'A is 37 years old\nHeight: 1.650000 m\nHeight: 1.65 m\nAda was born in 1815'},
  {list:['<code>%f</code> shows six decimal places. <code>%.2f</code> shows two (rounded), <code>%.1f</code> one, and so on.','Single quotes are for one <code>char</code>: <code>\'A\'</code>. Double quotes are for text: <code>"A"</code>. They’re different things in C.','Variable names use letters, digits and underscores, and can’t start with a digit. C programmers usually write <code>snake_case</code>: <code>high_score</code>, <code>is_ready</code>.']},
  {warn:'A variable you declare but don’t give a value holds rubbish until you do. Real C quietly uses the rubbish. C Lab stops and tells you when you read a variable that hasn’t been given a value.'}
 ],
 task:'<p>Create variables for a film: year <b>2010</b>, rating <b>8.8</b> and grade <b>A</b>. Then use them in <code>printf</code> to print exactly:</p><pre>Inception (2010) is rated 8.8\nGrade: A</pre>',
 starter:c`
#include <stdio.h>

int main(void) {
    // Create an int, a double and a char, then print them.

    return 0;
}
`,
 tests:[
  ['Prints the film details','','Inception (2010) is rated 8.8\nGrade: A'],
  ['Exact output','','Inception (2010) is rated 8.8\nGrade: A',true]
 ],
 hints:['<code>int year = 2010;</code>, <code>double rating = 8.8;</code> and <code>char grade = \'A\';</code>','<code>printf("Inception (%d) is rated %.1f\\n", year, rating);</code>'],
 solution:c`
#include <stdio.h>

int main(void) {
    int year = 2010;
    double rating = 8.8;
    char grade = 'A';

    printf("Inception (%d) is rated %.1f\n", year, rating);
    printf("Grade: %c\n", grade);
    return 0;
}`},

{id:'input',unit:'basics',title:'Keyboard input with scanf',topics:['scanf','&','%s'],mode:'program',sampleInput:'Ada\n2008',
 learn:[
  {p:'<code>scanf</code> reads what the user types. It uses the same format codes as <code>printf</code>, but for a <code>double</code> you write <code>%lf</code>.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int age;
    double height;
    char name[50];      // room for a word of up to 49 letters

    printf("Name? ");
    scanf("%49s", name);
    printf("Age and height? ");
    scanf("%d %lf", &age, &height);

    printf("\n%s is %d and %.2f m tall.\n", name, age, height);
    return 0;
}`,input:'Ada 17 1.62',output:'Name? Age and height? \nAda is 17 and 1.62 m tall.'},
  {list:[
   'Put <code>&amp;</code> before a number variable: <code>&amp;age</code> means “the place where <code>age</code> is stored”, so <code>scanf</code> can put the value there. You’ll learn exactly why in the pointers unit.',
   'A word of text is read into a <b>char array</b>, eg <code>char name[50];</code>, with <code>%s</code> and <i>no</i> <code>&amp;</code>. <code>%49s</code> stops after 49 characters so the word can’t overflow the array.',
   '<code>%s</code> reads one word: it stops at a space. You’ll read whole lines later with <code>fgets</code>.',
   '<code>scanf</code> skips spaces and new lines before a number, so it doesn’t matter whether the values are on one line or several.'
  ]},
  {tip:'Type your program’s input into the <b>Program input</b> box under the editor before you press Run. The output panel shows what your program prints, but not what was typed.'}
 ],
 task:'<p>Read a <b>first name</b> and then a <b>birth year</b>. Print:</p><pre>Hello, NAME! In 2030 you will turn AGE.</pre><p>where AGE is 2030 minus the birth year. For input <code>Ada</code> and <code>2008</code> the output is <code>Hello, Ada! In 2030 you will turn 22.</code></p><p>Don’t print any prompts: the tests compare your whole output.</p>',
 starter:c`
#include <stdio.h>

int main(void) {
    char name[50];
    int birth_year;

    // Read the name, then the year.

    return 0;
}
`,
 tests:[
  ['Ada, 2008','Ada\n2008\n','Hello, Ada! In 2030 you will turn 22.'],
  ['Grace, 1990','Grace\n1990\n','Hello, Grace! In 2030 you will turn 40.'],
  ['Alan, 2015','Alan\n2015\n','Hello, Alan! In 2030 you will turn 15.',true],
  ['Both on one line','Linus 2000\n','Hello, Linus! In 2030 you will turn 30.',true]
 ],
 hints:['<code>scanf("%49s", name);</code> reads the name (no <code>&amp;</code> for a char array). <code>scanf("%d", &amp;birth_year);</code> reads the year.','<code>printf("Hello, %s! In 2030 you will turn %d.\\n", name, 2030 - birth_year);</code>'],
 solution:c`
#include <stdio.h>

int main(void) {
    char name[50];
    int birth_year;

    scanf("%49s", name);
    scanf("%d", &birth_year);
    printf("Hello, %s! In 2030 you will turn %d.\n", name, 2030 - birth_year);
    return 0;
}`},

{id:'arithmetic',unit:'basics',title:'Doing maths',topics:['+ - * /','%','casts','math.h'],mode:'program',sampleInput:'135',
 learn:[
  {table:[['Operator','Meaning','Example','Result'],['<code>+ - *</code>','add, subtract, multiply','<code>7 * 3</code>','21'],['<code>/</code>','divide two ints','<code>7 / 2</code>','<b>3</b>'],['<code>/</code>','divide with a double','<code>7.0 / 2</code>','3.5'],['<code>%</code>','remainder (ints only)','<code>7 % 2</code>','1']]},
  {warn:'Dividing one <code>int</code> by another gives an <code>int</code>: the decimal part is thrown away (not rounded). If either side is a <code>double</code>, you get a decimal answer.'},
  {p:'A <b>cast</b> converts a value to another type: <code>(double)total / count</code> makes the division decimal, and <code>(int)3.9</code> is 3. Shortcuts: <code>x += 5</code> means <code>x = x + 5</code>, and <code>x++</code> adds 1.'},
  {code:c`
#include <stdio.h>
#include <math.h>

int main(void) {
    int sweets = 17, children = 5;
    printf("%d each\n", sweets / children);
    printf("%d left over\n", sweets % children);
    printf("%.1f exactly\n", (double)sweets / children);
    printf("%.0f\n", sqrt(16));
    printf("%.0f\n", pow(2, 10));
    return 0;
}`,output:'3 each\n2 left over\n3.4 exactly\n4\n1024'},
  {p:'<code>math.h</code> has <code>sqrt</code>, <code>pow</code>, <code>fabs</code> (size of a number), <code>floor</code>, <code>ceil</code>, <code>round</code> and more. They all work with <code>double</code>s. (On a real computer you may need to compile with <code>-lm</code> to use them.)'}
 ],
 task:'<p>Read a whole number of <b>minutes</b>. Print it as hours and minutes, then in seconds:</p><pre>2 hours and 15 minutes\n8100 seconds</pre><p>(That example is for the input <code>135</code>.)</p>',
 starter:c`
#include <stdio.h>

int main(void) {
    int total_minutes;
    scanf("%d", &total_minutes);

    return 0;
}
`,
 tests:[
  ['135 minutes','135\n','2 hours and 15 minutes\n8100 seconds'],
  ['59 minutes','59\n','0 hours and 59 minutes\n3540 seconds'],
  ['600 minutes','600\n','10 hours and 0 minutes\n36000 seconds',true],
  ['61 minutes','61\n','1 hours and 1 minutes\n3660 seconds',true]
 ],
 hints:['Hours = minutes / 60 (integer division). Leftover minutes = minutes % 60.','Seconds = minutes × 60.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int total_minutes;
    scanf("%d", &total_minutes);

    int hours = total_minutes / 60;
    int minutes = total_minutes % 60;
    printf("%d hours and %d minutes\n", hours, minutes);
    printf("%d seconds\n", total_minutes * 60);
    return 0;
}`},

{id:'characters',unit:'basics',title:'Characters are numbers',topics:['char','ASCII','sizeof','overflow'],mode:'program',sampleInput:'c',
 learn:[
  {p:'Inside the computer a <code>char</code> is just a small number: its <b>ASCII code</b>. <code>\'A\'</code> is 65, <code>\'B\'</code> is 66, <code>\'a\'</code> is 97 and <code>\'0\'</code> is 48. So you can do maths with characters.'},
  {code:c`
#include <stdio.h>

int main(void) {
    char letter = 'A';
    printf("%c has code %d\n", letter, letter);
    printf("Next: %c\n", letter + 1);
    printf("Lower case: %c\n", letter + ('a' - 'A'));

    char digit = '7';
    int value = digit - '0';    // the digit's value, 7
    printf("%d\n", value * 2);
    return 0;
}`,output:'A has code 65\nNext: B\nLower case: a\n14'},
  {p:'Each type takes a fixed number of bytes, which limits the values it can hold. <code>sizeof</code> tells you how many:'},
  {table:[['Type','Bytes (usually)','Range'],['<code>char</code>','1','−128 to 127'],['<code>int</code>','4','about ±2.1 billion'],['<code>long long</code>','8','about ±9.2 × 10<sup>18</sup>'],['<code>unsigned int</code>','4','0 to about 4.3 billion'],['<code>double</code>','8','about 15 significant digits']]},
  {warn:'Going past the top of an <code>int</code>’s range is called <b>overflow</b>. In real C it’s undefined behaviour: the program may print nonsense. Use <code>long long</code> (printed with <code>%lld</code>) when numbers might get big.'},
  {p:'To read one character, use <code>scanf(" %c", &amp;letter)</code>. The space before <code>%c</code> skips any spaces or new lines first.'}
 ],
 task:'<p>Read one lower-case letter (it won’t be <code>z</code>). Print its ASCII code, the letter in upper case and the next letter of the alphabet. For input <code>c</code>:</p><pre>Letter: c\nCode: 99\nUpper case: C\nNext letter: d</pre>',
 starter:c`
#include <stdio.h>

int main(void) {
    char letter;
    scanf(" %c", &letter);

    return 0;
}
`,
 tests:[
  ['c','c\n','Letter: c\nCode: 99\nUpper case: C\nNext letter: d'],
  ['a','a\n','Letter: a\nCode: 97\nUpper case: A\nNext letter: b'],
  ['m','m\n','Letter: m\nCode: 109\nUpper case: M\nNext letter: n',true],
  ['y','y\n','Letter: y\nCode: 121\nUpper case: Y\nNext letter: z',true]
 ],
 hints:['Print the code with <code>%d</code>: <code>printf("Code: %d\\n", letter);</code>','Upper case letters are 32 lower than lower case ones: <code>letter - \'a\' + \'A\'</code> (or <code>letter - 32</code>).'],
 solution:c`
#include <stdio.h>

int main(void) {
    char letter;
    scanf(" %c", &letter);

    printf("Letter: %c\n", letter);
    printf("Code: %d\n", letter);
    printf("Upper case: %c\n", letter - 'a' + 'A');
    printf("Next letter: %c\n", letter + 1);
    return 0;
}`},

/* ======================= Making decisions ======================= */
{id:'if-else',unit:'decisions',title:'if and else',topics:['if','else','comparisons'],mode:'program',sampleInput:'72',
 learn:[
  {p:'An <code>if</code> statement runs code only when a condition is true. <code>else</code> runs when it isn’t.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int temperature = 25;
    if (temperature > 20) {
        printf("Warm\n");
    } else {
        printf("Cool\n");
    }
    printf("Done\n");
    return 0;
}`,output:'Warm\nDone'},
  {table:[['Operator','Means'],['<code>==</code>','equal to (two equals signs!)'],['<code>!=</code>','not equal to'],['<code>&lt;  &gt;</code>','less than, greater than'],['<code>&lt;=  &gt;=</code>','less than or equal, greater than or equal']]},
  {warn:'<code>if (x = 5)</code> <i>sets</i> x to 5 instead of comparing, and the condition is always true. Use <code>==</code> to compare. C Lab gives an error when it sees this mistake.'},
  {p:'In C a condition is really a number: <b>0 means false</b> and anything else means true. A comparison such as <code>5 &gt; 3</code> gives 1.'},
  {tip:'Always use braces <code>{ }</code>, even for a single line. Without them only the first statement belongs to the <code>if</code>, which is a famous source of bugs.'}
 ],
 task:'<p>Read a test mark out of 100. Print <code>Pass</code> if it is 40 or more, otherwise <code>Fail</code>. If the mark is exactly 100, print a second line: <code>Perfect score!</code></p>',
 starter:c`
#include <stdio.h>

int main(void) {
    int mark;
    scanf("%d", &mark);

    return 0;
}
`,
 tests:[
  ['72 passes','72\n','Pass'],
  ['39 fails','39\n','Fail'],
  ['100 is perfect','100\n','Pass\nPerfect score!'],
  ['40 passes (boundary)','40\n','Pass',true],
  ['0 fails','0\n','Fail',true],
  ['99 is not perfect','99\n','Pass',true]
 ],
 hints:['<code>if (mark &gt;= 40) { … } else { … }</code>','The perfect-score check is a separate <code>if</code> after the first one.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int mark;
    scanf("%d", &mark);

    if (mark >= 40) {
        printf("Pass\n");
    } else {
        printf("Fail\n");
    }
    if (mark == 100) {
        printf("Perfect score!\n");
    }
    return 0;
}`},

{id:'logic',unit:'decisions',title:'else if and logical operators',topics:['else if','&&','||','!','bool'],mode:'program',sampleInput:'2024',
 learn:[
  {p:'Chain conditions with <code>else if</code>. C checks them from the top and runs only the <b>first</b> one that’s true.'},
  {code:c`
if (score >= 70) {
    printf("Grade A\n");
} else if (score >= 50) {
    printf("Grade B\n");
} else {
    printf("Try again\n");
}`},
  {table:[['Operator','Meaning','True when'],['<code>&amp;&amp;</code>','and','both sides are true'],['<code>||</code>','or','at least one side is true'],['<code>!</code>','not','the condition is false']]},
  {p:'C checks <code>&amp;&amp;</code> and <code>||</code> from left to right and stops as soon as it knows the answer, so in <code>count != 0 &amp;&amp; total / count &gt; 5</code> the division never happens when <code>count</code> is 0.'},
  {p:'For true/false variables, include <code>&lt;stdbool.h&gt;</code> and use the <code>bool</code> type with the values <code>true</code> and <code>false</code>:'},
  {code:c`
#include <stdio.h>
#include <stdbool.h>

int main(void) {
    int age = 16;
    bool has_ticket = true;
    bool can_enter = age >= 12 && has_ticket;
    if (!can_enter) {
        printf("Sorry\n");
    } else {
        printf("Welcome\n");
    }
    return 0;
}`,output:'Welcome'}
 ],
 task:'<p>Read a year and say whether it is a leap year. A year is a leap year if it divides by 4, <b>except</b> years that divide by 100, which are only leap years if they also divide by 400.</p><pre>2024 is a leap year</pre><pre>1900 is not a leap year</pre>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>

int main(void) {
    int year;
    scanf("%d", &year);

    return 0;
}
`,
 tests:[
  ['2024','2024\n','2024 is a leap year'],
  ['2023','2023\n','2023 is not a leap year'],
  ['1900','1900\n','1900 is not a leap year'],
  ['2000','2000\n','2000 is a leap year',true],
  ['2100','2100\n','2100 is not a leap year',true],
  ['1996','1996\n','1996 is a leap year',true]
 ],
 hints:['“Divides by 4” means <code>year % 4 == 0</code>.','<code>bool leap = (year % 4 == 0 &amp;&amp; year % 100 != 0) || year % 400 == 0;</code>'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int main(void) {
    int year;
    scanf("%d", &year);

    bool is_leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    if (is_leap) {
        printf("%d is a leap year\n", year);
    } else {
        printf("%d is not a leap year\n", year);
    }
    return 0;
}`},

{id:'switch',unit:'decisions',title:'switch and the ?: operator',topics:['switch','case','break','?:'],mode:'program',sampleInput:'6 * 7',
 learn:[
  {p:'<code>switch</code> picks a branch by comparing one whole number (or <code>char</code>) against fixed values:'},
  {code:c`
switch (day) {
    case 6:
    case 7:
        printf("Weekend\n");
        break;
    case 5:
        printf("Nearly the weekend\n");
        break;
    default:
        printf("Weekday\n");
}`},
  {list:['<code>break</code> jumps out of the switch. Without it, C carries on into the next case. This is called <b>fall-through</b>. It’s useful for sharing code (like 6 and 7 above) but a classic bug when forgotten.','<code>default</code> runs when no case matches.','Cases must be constants: you can’t write <code>case x &gt; 5:</code> and you can’t switch on a string.']},
  {p:'The <b>conditional operator</b> <code>condition ? a : b</code> gives <code>a</code> if the condition is true, otherwise <code>b</code>. It’s handy inside <code>printf</code>:'},
  {code:c`
#include <stdio.h>

int main(void) {
    int count = 1;
    printf("%d item%s\n", count, count == 1 ? "" : "s");
    count = 3;
    printf("%d item%s\n", count, count == 1 ? "" : "s");
    return 0;
}`,output:'1 item\n3 items'},
  {tip:'<code>%g</code> prints a <code>double</code> without trailing zeros: 42.0 prints as <code>42</code> and 0.5 as <code>0.5</code>.'}
 ],
 task:'<p>Build a calculator. Read a number, an operator character and another number, eg <code>6 * 7</code>, using <code>scanf("%lf %c %lf", …)</code>. Print the answer with <code>%g</code>:</p><pre>6 * 7 = 42</pre><ul><li>Support <code>+ - * /</code>. Print the numbers with <code>%g</code> too.</li><li>Dividing by 0 prints <code>Cannot divide by zero</code>.</li><li>Any other operator prints <code>Unknown operator X</code>, where X is the operator.</li></ul>',
 starter:c`
#include <stdio.h>

int main(void) {
    double first, second;
    char operation;
    scanf("%lf %c %lf", &first, &operation, &second);

    return 0;
}
`,
 tests:[
  ['6 * 7','6 * 7\n','6 * 7 = 42'],
  ['7 / 2','7 / 2\n','7 / 2 = 3.5'],
  ['1 / 0','1 / 0\n','Cannot divide by zero'],
  ['2 ^ 3','2 ^ 3\n','Unknown operator ^'],
  ['2.5 + 0.25','2.5 + 0.25\n','2.5 + 0.25 = 2.75',true],
  ['3 - 10','3 - 10\n','3 - 10 = -7',true],
  ['No spaces','8/4\n','8 / 4 = 2',true]
 ],
 hints:['<code>switch (operation) { case \'+\': … break; case \'-\': … }</code>','Inside <code>case \'/\':</code> check <code>if (second == 0)</code> before dividing. Put the unknown-operator message in <code>default:</code>.'],
 solution:c`
#include <stdio.h>

int main(void) {
    double first, second;
    char operation;
    scanf("%lf %c %lf", &first, &operation, &second);

    switch (operation) {
        case '+':
            printf("%g + %g = %g\n", first, second, first + second);
            break;
        case '-':
            printf("%g - %g = %g\n", first, second, first - second);
            break;
        case '*':
            printf("%g * %g = %g\n", first, second, first * second);
            break;
        case '/':
            if (second == 0) {
                printf("Cannot divide by zero\n");
            } else {
                printf("%g / %g = %g\n", first, second, first / second);
            }
            break;
        default:
            printf("Unknown operator %c\n", operation);
    }
    return 0;
}`},

/* ======================= Loops ======================= */
{id:'while',unit:'loops',title:'while and do-while',topics:['while','do-while','sentinel','scanf result'],mode:'program',sampleInput:'4\n10\n6\n0',
 learn:[
  {p:'A <code>while</code> loop repeats its body as long as its condition is true. The condition is checked <b>before</b> each pass, so the body might not run at all.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int countdown = 3;
    while (countdown > 0) {
        printf("%d...\n", countdown);
        countdown--;
    }
    printf("Lift off!\n");
    return 0;
}`,output:'3...\n2...\n1...\nLift off!'},
  {p:'A <code>do … while</code> loop checks <b>after</b> each pass, so its body always runs at least once. Note the semicolon at the end.'},
  {code:c`
int guess;
do {
    printf("Guess a number from 1 to 10: ");
    scanf("%d", &guess);
} while (guess < 1 || guess > 10);`},
  {p:'A <b>sentinel</b> is a special value that means “stop”, such as 0 at the end of a list of numbers. <code>scanf</code> also <b>returns</b> how many values it read, and <code>EOF</code> when there’s no input left, so this reads numbers until the input runs out:'},
  {code:c`
int number;
while (scanf("%d", &number) == 1) {
    // use number
}`},
  {warn:'If nothing in the loop changes the condition, it never ends. C Lab stops programs that run for more than a few seconds and shows the line they were stuck on.'}
 ],
 task:'<p>Read whole numbers until you read a <code>0</code> (don’t count the 0). There’s always at least one number before it. Print how many there were, their total and their average to 2 decimal places. For <code>4 10 6 0</code>:</p><pre>Count: 3\nTotal: 20\nAverage: 6.67</pre>',
 starter:c`
#include <stdio.h>

int main(void) {
    int number;
    int count = 0;
    int total = 0;

    return 0;
}
`,
 tests:[
  ['4 10 6 0','4\n10\n6\n0\n','Count: 3\nTotal: 20\nAverage: 6.67'],
  ['One number','5\n0\n','Count: 1\nTotal: 5\nAverage: 5.00'],
  ['Negatives','-3 7 -1 0\n','Count: 3\nTotal: 3\nAverage: 1.00',true],
  ['Ten numbers','1 2 3 4 5 6 7 8 9 10 0\n','Count: 10\nTotal: 55\nAverage: 5.50',true]
 ],
 hints:['Read the first number before the loop, then <code>while (number != 0) { …; scanf("%d", &amp;number); }</code>','The average needs a decimal division: <code>(double)total / count</code>.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int number;
    int count = 0;
    int total = 0;

    scanf("%d", &number);
    while (number != 0) {
        count++;
        total += number;
        scanf("%d", &number);
    }
    printf("Count: %d\n", count);
    printf("Total: %d\n", total);
    printf("Average: %.2f\n", (double)total / count);
    return 0;
}`},

{id:'for',unit:'loops',title:'for loops',topics:['for','counting','%3d'],mode:'program',sampleInput:'7',
 learn:[
  {p:'A <code>for</code> loop packs the three parts of a counting loop into one line: <b>start</b>; <b>keep going while</b>; <b>step</b>.'},
  {code:c`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) {
        printf("%d ", i);
    }
    printf("\n");
    for (int i = 10; i > 0; i -= 3) {
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}`,output:'1 2 3 4 5 \n10 7 4 1 '},
  {list:['The variable declared in the loop (<code>i</code>) only exists inside the loop.','The three parts are separated by <b>semicolons</b>, not commas.','Counting from 0 with <code>i &lt; n</code> runs exactly <code>n</code> times. This is the usual pattern for arrays.']},
  {p:'A number between <code>%</code> and the letter sets a minimum <b>width</b>, which lines up columns: <code>printf("%3d", 7)</code> prints <code>  7</code> (two spaces, then 7). A minus sign lines up on the left: <code>%-5d</code>.'},
  {warn:'<code>for (int i = 0; i &lt; 10; i++);</code> with a semicolon at the end has an empty body: the block after it runs once, after the loop. C Lab warns about this.'}
 ],
 task:'<p>Read a whole number <code>n</code> and print its times table from 1 to 12. Each number in the answer is printed with width 3. For <code>7</code>:</p><pre> 1 x 7 =   7\n 2 x 7 =  14\n…\n12 x 7 =  84</pre><p>(The first number has width 2.)</p>',
 starter:c`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    return 0;
}
`,
 tests:[
  ['7','7\n',' 1 x 7 =   7\n 2 x 7 =  14\n 3 x 7 =  21\n 4 x 7 =  28\n 5 x 7 =  35\n 6 x 7 =  42\n 7 x 7 =  49\n 8 x 7 =  56\n 9 x 7 =  63\n10 x 7 =  70\n11 x 7 =  77\n12 x 7 =  84'],
  ['12','12\n',' 1 x 12 =  12\n 2 x 12 =  24\n 3 x 12 =  36\n 4 x 12 =  48\n 5 x 12 =  60\n 6 x 12 =  72\n 7 x 12 =  84\n 8 x 12 =  96\n 9 x 12 = 108\n10 x 12 = 120\n11 x 12 = 132\n12 x 12 = 144'],
  ['3','3\n',' 1 x 3 =   3\n 2 x 3 =   6\n 3 x 3 =   9\n 4 x 3 =  12\n 5 x 3 =  15\n 6 x 3 =  18\n 7 x 3 =  21\n 8 x 3 =  24\n 9 x 3 =  27\n10 x 3 =  30\n11 x 3 =  33\n12 x 3 =  36',true]
 ],
 hints:['<code>for (int i = 1; i &lt;= 12; i++)</code>','<code>printf("%2d x %d = %3d\\n", i, n, i * n);</code>'],
 solution:c`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    for (int i = 1; i <= 12; i++) {
        printf("%2d x %d = %3d\n", i, n, i * n);
    }
    return 0;
}`},

{id:'nested-loops',unit:'loops',title:'Nested loops',topics:['loops in loops','patterns','putchar'],mode:'program',sampleInput:'4',
 learn:[
  {p:'A loop inside another loop runs completely, from start to finish, for <b>every</b> pass of the outer loop. This is perfect for rows and columns.'},
  {code:c`
#include <stdio.h>

int main(void) {
    for (int row = 1; row <= 3; row++) {
        for (int column = 1; column <= 4; column++) {
            printf("%d", row * column);
            putchar(column < 4 ? '\t' : '\n');
        }
    }
    return 0;
}`,output:'1\t2\t3\t4\n2\t4\t6\t8\n3\t6\t9\t12'},
  {p:'<code>putchar(\'*\')</code> prints a single character. It’s a neat way to build patterns one character at a time.'},
  {tip:'For patterns, work out how many of each character row number <code>r</code> needs. In a right-aligned triangle of height 4, row <code>r</code> has <code>4 - r</code> spaces then <code>r</code> stars.'}
 ],
 task:'<p>Read a height <code>n</code> and print a right-aligned triangle of stars. For <code>4</code>:</p><pre>   *\n  **\n ***\n****</pre>',
 starter:c`
#include <stdio.h>

int main(void) {
    int height;
    scanf("%d", &height);

    return 0;
}
`,
 tests:[
  ['Height 4','4\n','   *\n  **\n ***\n****'],
  ['Height 1','1\n','*'],
  ['Height 6','6\n','     *\n    **\n   ***\n  ****\n *****\n******',true],
  ['Height 2','2\n',' *\n**',true]
 ],
 hints:['Outer loop: <code>for (int row = 1; row &lt;= height; row++)</code>. Inside it, one loop for spaces and one for stars, then <code>putchar(\'\\n\')</code>.','Row <code>row</code> has <code>height - row</code> spaces and <code>row</code> stars.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int height;
    scanf("%d", &height);

    for (int row = 1; row <= height; row++) {
        for (int space = 0; space < height - row; space++) {
            putchar(' ');
        }
        for (int star = 0; star < row; star++) {
            putchar('*');
        }
        putchar('\n');
    }
    return 0;
}`},

{id:'loop-algorithms',unit:'loops',title:'break, continue and classic loop algorithms',topics:['break','continue','largest/smallest','counting'],mode:'program',sampleInput:'6\n5 8 -2 3 15 -7',
 learn:[
  {p:'<code>break</code> leaves a loop straight away. <code>continue</code> skips the rest of this pass and goes on to the next one.'},
  {code:c`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0) {
            continue;   // skip multiples of 3
        }
        if (i > 7) {
            break;      // stop completely
        }
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}`,output:'1 2 4 5 7 '},
  {p:'Three algorithms come up again and again:'},
  {list:['<b>Total</b>: start a variable at 0 and add each value.','<b>Count</b>: start at 0 and add 1 each time a value matches a condition.','<b>Largest / smallest</b>: start with the <i>first</i> value, then replace it whenever you see a bigger (or smaller) one.']},
  {code:c`
int largest;
scanf("%d", &largest);           // the first value
for (int i = 1; i < count; i++) {
    int value;
    scanf("%d", &value);
    if (value > largest) {
        largest = value;
    }
}`},
  {warn:'Don’t start “largest” at 0: if every value is negative, 0 would wrongly win. Start with the first value instead.'}
 ],
 task:'<p>The first number is how many values follow (at least 1). Read the values, then print the largest, the smallest and how many are positive (more than 0). For <code>6</code> then <code>5 8 -2 3 15 -7</code>:</p><pre>Largest: 15\nSmallest: -7\nPositive: 4</pre>',
 starter:c`
#include <stdio.h>

int main(void) {
    int count;
    scanf("%d", &count);

    return 0;
}
`,
 tests:[
  ['Six values','6\n5 8 -2 3 15 -7\n','Largest: 15\nSmallest: -7\nPositive: 4'],
  ['All negative','3\n-5 -2 -9\n','Largest: -2\nSmallest: -9\nPositive: 0'],
  ['One value','1\n42\n','Largest: 42\nSmallest: 42\nPositive: 1',true],
  ['Zeros are not positive','4\n0 0 1 0\n','Largest: 1\nSmallest: 0\nPositive: 1',true]
 ],
 hints:['Read the first value into both <code>largest</code> and <code>smallest</code>, then loop over the rest.','Count positives with <code>if (value &gt; 0) { positive++; }</code>, and don’t forget to check the first value too.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int count;
    scanf("%d", &count);

    int first;
    scanf("%d", &first);
    int largest = first;
    int smallest = first;
    int positive = first > 0 ? 1 : 0;

    for (int i = 1; i < count; i++) {
        int value;
        scanf("%d", &value);
        if (value > largest) {
            largest = value;
        }
        if (value < smallest) {
            smallest = value;
        }
        if (value > 0) {
            positive++;
        }
    }
    printf("Largest: %d\n", largest);
    printf("Smallest: %d\n", smallest);
    printf("Positive: %d\n", positive);
    return 0;
}`},

/* ======================= Functions ======================= */
{id:'functions',unit:'functions',title:'Writing functions',topics:['return','parameters','void','prototypes'],
 learn:[
  {p:'A <b>function</b> is a named block of code you can call whenever you need it. It can take <b>parameters</b> (inputs) and <b>return</b> a value (an output).'},
  {code:c`
#include <stdio.h>
#include <stdbool.h>

int add(int first, int second) {
    return first + second;
}

bool is_teenager(int age) {
    return age >= 13 && age <= 19;
}

void say_hi(int times) {      // void: returns nothing
    for (int i = 0; i < times; i++) {
        printf("Hi! ");
    }
    printf("\n");
}

int main(void) {
    int total = add(3, 4);
    printf("%d\n", total);
    printf("%d\n", is_teenager(15));
    say_hi(2);
    return 0;
}`,output:'7\n1\nHi! Hi! '},
  {list:['The type before the name is the <b>return type</b>. <code>void</code> means the function doesn’t return anything.','<code>return</code> sends a value back and ends the function straight away.','The values you pass in (<code>3, 4</code>) are <b>arguments</b>. The variables that receive them (<code>first, second</code>) are <b>parameters</b>. They’re <b>copies</b>: changing a parameter doesn’t change the caller’s variable.']},
  {p:'C reads your file from top to bottom, so a function must be declared <b>before</b> it’s called. If you want <code>main</code> at the top, put a <b>prototype</b> (the first line with a semicolon) above it: <code>int add(int first, int second);</code>'},
  FUNCTION_NOTE
 ],
 task:'<p>Write three functions:</p><ul><li><code>int square(int n)</code> returns n × n.</li><li><code>bool is_even(int n)</code> returns <code>true</code> if n is even.</li><li><code>void print_line(int length)</code> prints <code>length</code> dashes, then a new line. <code>print_line(5)</code> prints <code>-----</code>.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>

int square(int n) {
    return 0;
}

bool is_even(int n) {
    return false;
}

void print_line(int length) {

}
`,
 tests:c`
CHECK("square(4)", square(4), 16);
CHECK("square(-3)", square(-3), 9);
CHECK("is_even(10)", is_even(10), true);
CHECK("is_even(7)", is_even(7), false);
CHECK_PRINTS("print_line(5)", print_line(5), "-----\n");
HIDDEN();
CHECK("square(0)", square(0), 0);
CHECK("is_even(-4)", is_even(-4), true);
CHECK("is_even(-3)", is_even(-3), false);
CHECK_PRINTS("print_line(1)", print_line(1), "-\n");
CHECK_PRINTS("print_line(12)", print_line(12), "------------\n");`,
 hints:['Replace each placeholder <code>return</code> with the real answer, eg <code>return n * n;</code>','Even means the remainder when dividing by 2 is 0: <code>return n % 2 == 0;</code>','<code>print_line</code> needs a loop that calls <code>putchar(\'-\')</code> <code>length</code> times, then <code>putchar(\'\\n\')</code>.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int square(int n) {
    return n * n;
}

bool is_even(int n) {
    return n % 2 == 0;
}

void print_line(int length) {
    for (int i = 0; i < length; i++) {
        putchar('-');
    }
    putchar('\n');
}`},

{id:'scope',unit:'functions',title:'Scope, static and constants',topics:['local','global','static','#define','const'],
 learn:[
  {p:'A variable declared inside a function (or inside any <code>{ }</code> block) is <b>local</b>: it only exists until the block ends, and each call gets a fresh one. A variable declared outside every function is <b>global</b>: every function can see it, and it lasts for the whole program.'},
  {p:'A <code>static</code> local variable is a halfway house: only its function can see it, but it keeps its value between calls. It’s set to its starting value once, before the program starts.'},
  {code:c`
#include <stdio.h>

int count_calls(void) {
    static int calls = 0;   // remembered between calls
    calls++;
    return calls;
}

int main(void) {
    count_calls();
    count_calls();
    printf("%d\n", count_calls());
    return 0;
}`,output:'3'},
  {p:'Values that never change should be named <b>constants</b>. There are two ways:'},
  {code:c`
#define MAX_PLAYERS 4          // the preprocessor swaps the name for 4 everywhere
const double GRAVITY = 9.81;   // a variable that can't be changed`},
  {list:['By tradition constants are written in <code>UPPER_CASE</code>.','<code>#define</code> lines have no <code>=</code> and no semicolon.','Trying to assign to a <code>const</code> variable is a compile error.']},
  {tip:'Avoid global variables that change: when anything can change them, bugs are hard to track down. Pass values in as parameters and return results instead.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>int next_ticket(void)</code> returns 1 the first time it’s called, then 2, then 3, and so on. Use a <code>static</code> variable.</li><li><code>double circle_area(double radius)</code> returns π r². Define <code>PI</code> as 3.14159265358979 with <code>#define</code>.</li><li><code>int clamp(int value, int low, int high)</code> returns <code>low</code> if value is below it, <code>high</code> if value is above it, and <code>value</code> otherwise.</li></ul>',
 starter:c`
#include <stdio.h>

int next_ticket(void) {
    return 0;
}

double circle_area(double radius) {
    return 0;
}

int clamp(int value, int low, int high) {
    return 0;
}
`,
 tests:c`
CHECK("first ticket", next_ticket(), 1);
CHECK("second ticket", next_ticket(), 2);
CHECK("circle_area(1)", circle_area(1), 3.14159265358979);
CHECK("circle_area(2.5)", circle_area(2.5), 19.6349540849362);
CHECK("clamp(5, 0, 10)", clamp(5, 0, 10), 5);
CHECK("clamp(-3, 0, 10)", clamp(-3, 0, 10), 0);
CHECK("clamp(99, 0, 10)", clamp(99, 0, 10), 10);
HIDDEN();
CHECK("third ticket", next_ticket(), 3);
for (int i = 0; i < 6; i++) next_ticket();
CHECK("tenth ticket", next_ticket(), 10);
CHECK("circle_area(0)", circle_area(0), 0.0);
CHECK("clamp(10, 0, 10)", clamp(10, 0, 10), 10);
CHECK("clamp(-50, -20, -10)", clamp(-50, -20, -10), -20);`,
 hints:['<code>static int ticket = 0;</code> then add 1 and return it.','<code>#define PI 3.14159265358979</code> goes near the top, outside the functions. Then <code>return PI * radius * radius;</code>'],
 solution:c`
#include <stdio.h>

#define PI 3.14159265358979

int next_ticket(void) {
    static int ticket = 0;
    ticket++;
    return ticket;
}

double circle_area(double radius) {
    return PI * radius * radius;
}

int clamp(int value, int low, int high) {
    if (value < low) {
        return low;
    }
    if (value > high) {
        return high;
    }
    return value;
}`},

{id:'recursion',unit:'functions',title:'Recursion',topics:['base case','call stack','long long'],
 learn:[
  {p:'A <b>recursive</b> function calls itself to solve a smaller version of the same problem. Every recursive function needs a <b>base case</b>: a simple case it answers directly, without calling itself.'},
  {code:c`
#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) {
        return 1;                    // base case
    }
    return n * factorial(n - 1);     // recursive case
}

int main(void) {
    printf("%lld\n", factorial(5));
    printf("%lld\n", factorial(20));
    return 0;
}`,output:'120\n2432902008176640000'},
  {p:'Each call gets its own copy of <code>n</code>, stored in a <b>stack frame</b> on the <b>call stack</b>. <code>factorial(5)</code> waits for <code>factorial(4)</code>, which waits for <code>factorial(3)</code>… until the base case returns and the answers multiply back up.'},
  {table:[['Call','Waits for','Returns'],['factorial(3)','3 × factorial(2)','6'],['factorial(2)','2 × factorial(1)','2'],['factorial(1)','nothing: base case','1']]},
  {warn:'Without a base case (or if it’s never reached) the calls go on until the stack runs out of space. This is a <b>stack overflow</b>, and C Lab shows you which function caused it.'},
  {tip:'<code>long long</code> holds whole numbers up to about 9.2 × 10<sup>18</sup>. Print it with <code>%lld</code>. An <code>int</code> overflows after factorial(12).'},
  FUNCTION_NOTE
 ],
 task:'<p>Write these using recursion:</p><ul><li><code>long long factorial(int n)</code>: n! (and 0! is 1).</li><li><code>int sum_digits(int n)</code>: the sum of the digits of a non-negative number. <code>sum_digits(1234)</code> is 10.</li><li><code>long long power(int base, int exponent)</code>: base to the power of a non-negative exponent.</li></ul>',
 starter:c`
#include <stdio.h>

long long factorial(int n) {
    return 0;
}

int sum_digits(int n) {
    return 0;
}

long long power(int base, int exponent) {
    return 0;
}
`,
 tests:c`
CHECK("factorial(5)", factorial(5), 120);
CHECK("factorial(0)", factorial(0), 1);
CHECK("sum_digits(1234)", sum_digits(1234), 10);
CHECK("sum_digits(7)", sum_digits(7), 7);
CHECK("power(2, 10)", power(2, 10), 1024);
CHECK("power(5, 0)", power(5, 0), 1);
HIDDEN();
CHECK("factorial(1)", factorial(1), 1);
CHECK("factorial(20)", factorial(20), 2432902008176640000LL);
CHECK("sum_digits(0)", sum_digits(0), 0);
CHECK("sum_digits(99999)", sum_digits(99999), 45);
CHECK("power(3, 4)", power(3, 4), 81);
CHECK("power(10, 18)", power(10, 18), 1000000000000000000LL);
CHECK("power(-2, 3)", power(-2, 3), -8);`,
 hints:['Factorial: base case <code>n &lt;= 1</code> returns 1; otherwise <code>n * factorial(n - 1)</code>.','The last digit is <code>n % 10</code> and the rest of the number is <code>n / 10</code>. So <code>sum_digits(n)</code> is <code>n % 10 + sum_digits(n / 10)</code>, with base case <code>n &lt; 10</code>.','<code>power(base, 0)</code> is 1; otherwise <code>base * power(base, exponent - 1)</code>.'],
 solution:c`
#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

int sum_digits(int n) {
    if (n < 10) {
        return n;
    }
    return n % 10 + sum_digits(n / 10);
}

long long power(int base, int exponent) {
    if (exponent == 0) {
        return 1;
    }
    return base * power(base, exponent - 1);
}`},

{id:'maths-random',unit:'functions',title:'The maths library and random numbers',topics:['math.h','rand','srand','RAND_MAX'],
 learn:[
  {p:'<code>&lt;math.h&gt;</code> has the usual maths functions. They take and return <code>double</code>s.'},
  {table:[['Function','Gives','Example'],['<code>sqrt(x)</code>','square root','<code>sqrt(2)</code> ≈ 1.414'],['<code>pow(x, y)</code>','x to the power y','<code>pow(2, 0.5)</code> ≈ 1.414'],['<code>fabs(x)</code>','size without the sign','<code>fabs(-3.5)</code> = 3.5'],['<code>round(x)</code>','nearest whole number','<code>round(2.5)</code> = 3'],['<code>floor(x)</code> / <code>ceil(x)</code>','round down / up','<code>floor(-1.5)</code> = −2'],['<code>sin cos tan</code>','trig, in radians','<code>cos(0)</code> = 1']]},
  {p:'<code>rand()</code> from <code>&lt;stdlib.h&gt;</code> returns a <b>pseudo-random</b> whole number from 0 to <code>RAND_MAX</code>. To get a number in a range, use the remainder:'},
  {code:c`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    srand(time(NULL));             // seed from the clock: different each run
    int die = rand() % 6 + 1;      // 1 to 6
    int percent = rand() % 101;    // 0 to 100
    printf("%d %d\n", die, percent);
    return 0;
}`},
  {list:['<code>rand() % 6</code> gives 0 to 5, so add 1 for a die.','The numbers come from a formula. Without <code>srand</code> you get the same sequence every run, which is handy for testing.','Call <code>srand</code> <b>once</b>, at the start of <code>main</code>, not before every <code>rand()</code>.']},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>int roll_die(int sides)</code> returns a random whole number from 1 to <code>sides</code>.</li><li><code>double hypotenuse(double a, double b)</code> returns the length of the longest side of a right-angled triangle with shorter sides a and b.</li><li><code>int round_to_nearest(double value, int step)</code> rounds value to the nearest multiple of <code>step</code>, eg <code>round_to_nearest(17.4, 5)</code> is 15 and <code>round_to_nearest(17.5, 5)</code> is 20.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

int roll_die(int sides) {
    return 0;
}

double hypotenuse(double a, double b) {
    return 0;
}

int round_to_nearest(double value, int step) {
    return 0;
}
`,
 tests:c`
{
    bool in_range = true, seen[7] = {false};
    for (int i = 0; i < 600; i++) {
        int roll = roll_die(6);
        if (roll < 1 || roll > 6) in_range = false;
        else seen[roll] = true;
    }
    CHECK_TRUE("roll_die(6) is always 1 to 6", in_range);
    CHECK_TRUE("roll_die(6) rolls every number", seen[1] && seen[2] && seen[3] && seen[4] && seen[5] && seen[6]);
}
CHECK("hypotenuse(3, 4)", hypotenuse(3, 4), 5.0);
CHECK("round_to_nearest(17.4, 5)", round_to_nearest(17.4, 5), 15);
CHECK("round_to_nearest(17.5, 5)", round_to_nearest(17.5, 5), 20);
HIDDEN();
{
    bool in_range = true, seen_one = false, seen_twenty = false;
    for (int i = 0; i < 2000; i++) {
        int roll = roll_die(20);
        if (roll < 1 || roll > 20) in_range = false;
        if (roll == 1) seen_one = true;
        if (roll == 20) seen_twenty = true;
    }
    CHECK_TRUE("roll_die(20) is always 1 to 20", in_range);
    CHECK_TRUE("roll_die(20) reaches both ends", seen_one && seen_twenty);
    CHECK("roll_die(1)", roll_die(1), 1);
}
CHECK("hypotenuse(1, 1)", hypotenuse(1, 1), 1.4142135623731);
CHECK("hypotenuse(5, 12)", hypotenuse(5, 12), 13.0);
CHECK("round_to_nearest(3, 10)", round_to_nearest(3, 10), 0);
CHECK("round_to_nearest(149.99, 100)", round_to_nearest(149.99, 100), 100);
CHECK("round_to_nearest(7, 1)", round_to_nearest(7, 1), 7);`,
 hints:['<code>return rand() % sides + 1;</code>','Pythagoras: <code>sqrt(a * a + b * b)</code>.','Divide by the step, round, then multiply back: <code>(int)round(value / step) * step</code>.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

int roll_die(int sides) {
    return rand() % sides + 1;
}

double hypotenuse(double a, double b) {
    return sqrt(a * a + b * b);
}

int round_to_nearest(double value, int step) {
    return (int)round(value / step) * step;
}`},

/* ======================= Arrays ======================= */
{id:'arrays',unit:'arrays',title:'Arrays',topics:['int numbers[5]','indexes','sizeof','passing arrays'],
 learn:[
  {p:'An <b>array</b> stores a fixed number of values of the same type, side by side in memory. You choose the size when you declare it, and it can never change.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int scores[5] = {70, 85, 62, 90, 78};
    scores[2] = 65;                       // change the third value

    int length = sizeof scores / sizeof scores[0];   // 5
    int total = 0;
    for (int i = 0; i < length; i++) {
        total += scores[i];
    }
    printf("First %d, last %d, total %d\n", scores[0], scores[length - 1], total);
    return 0;
}`,output:'First 70, last 78, total 388'},
  {list:['Indexes start at <b>0</b>, so an array of 5 has indexes 0 to 4.','<code>int counts[26] = {0};</code> sets every value to 0. Values you don’t list are set to 0 too.','<code>sizeof scores</code> is the size of the whole array in bytes, so dividing by the size of one element gives the length. This only works where the array was declared.']},
  {warn:'C doesn’t check indexes. <code>scores[5]</code> reads whatever happens to be in memory after the array, and writing there can corrupt other variables. C Lab catches this and tells you which array and index went wrong.'},
  {p:'When you pass an array to a function, the function can’t tell how long it is, so you always pass the <b>length</b> as well:'},
  {code:c`
int largest(int numbers[], int length) {
    int best = numbers[0];
    for (int i = 1; i < length; i++) {
        if (numbers[i] > best) {
            best = numbers[i];
        }
    }
    return best;
}`},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>int sum_array(int numbers[], int length)</code> returns the total.</li><li><code>double average(int numbers[], int length)</code> returns the mean (a decimal).</li><li><code>int count_above(int numbers[], int length, int threshold)</code> returns how many values are greater than <code>threshold</code>.</li></ul>',
 starter:c`
#include <stdio.h>

int sum_array(int numbers[], int length) {
    return 0;
}

double average(int numbers[], int length) {
    return 0;
}

int count_above(int numbers[], int length, int threshold) {
    return 0;
}
`,
 tests:c`
int scores[] = {70, 85, 62, 90, 78};
CHECK("sum_array of {70, 85, 62, 90, 78}", sum_array(scores, 5), 385);
CHECK("average of {70, 85, 62, 90, 78}", average(scores, 5), 77.0);
CHECK("count_above(..., 75)", count_above(scores, 5, 75), 3);
int pair[] = {1, 2};
CHECK("average of {1, 2}", average(pair, 2), 1.5);
HIDDEN();
int single[] = {-4};
CHECK("sum_array of {-4}", sum_array(single, 1), -4);
CHECK("average of {-4}", average(single, 1), -4.0);
CHECK("count_above(..., 90)", count_above(scores, 5, 90), 0);
CHECK("count_above(..., 0)", count_above(scores, 5, 0), 5);
int mixed[] = {3, -3, 10, 0, 7, 2};
CHECK("sum_array of six", sum_array(mixed, 6), 19);
CHECK("first three only", sum_array(mixed, 3), 10);
CHECK("average of six", average(mixed, 6), 19.0 / 6);`,
 hints:['Loop with <code>for (int i = 0; i &lt; length; i++)</code> and add <code>numbers[i]</code> to a total.','For the average, reuse <code>sum_array</code> and divide as a double: <code>(double)sum_array(numbers, length) / length</code>.'],
 solution:c`
#include <stdio.h>

int sum_array(int numbers[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) {
        total += numbers[i];
    }
    return total;
}

double average(int numbers[], int length) {
    return (double)sum_array(numbers, length) / length;
}

int count_above(int numbers[], int length, int threshold) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (numbers[i] > threshold) {
            count++;
        }
    }
    return count;
}`},

{id:'array-changes',unit:'arrays',title:'Changing arrays in functions',topics:['in-place','swapping','reverse'],
 learn:[
  {p:'Ordinary parameters are copies, but arrays are different: a function receives the array’s <b>address</b>, not a copy of its values. So a function <i>can</i> change the caller’s array.'},
  {code:c`
#include <stdio.h>

void add_bonus(int scores[], int length, int bonus) {
    for (int i = 0; i < length; i++) {
        scores[i] += bonus;
    }
}

int main(void) {
    int scores[3] = {50, 60, 70};
    add_bonus(scores, 3, 5);
    printf("%d %d %d\n", scores[0], scores[1], scores[2]);
    return 0;
}`,output:'55 65 75'},
  {p:'To <b>swap</b> two values you need a temporary variable, otherwise the first value is lost:'},
  {code:c`
int temporary = numbers[0];
numbers[0] = numbers[1];
numbers[1] = temporary;`},
  {tip:'To reverse an array in place, swap the first and last values, then the second and second-to-last, and so on, stopping at the middle. Two index variables, one moving up from the start and one moving down from the end, keep it simple.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>void double_all(int numbers[], int length)</code> doubles every value.</li><li><code>void reverse(int numbers[], int length)</code> reverses the order of the values.</li><li><code>void rotate_left(int numbers[], int length)</code> moves every value one place left, and the first value to the end: {1, 2, 3, 4} becomes {2, 3, 4, 1}.</li></ul>',
 starter:c`
#include <stdio.h>

void double_all(int numbers[], int length) {

}

void reverse(int numbers[], int length) {

}

void rotate_left(int numbers[], int length) {

}
`,
 tests:c`
{
    int numbers[] = {1, 2, 3, 4};
    double_all(numbers, 4);
    CHECK_INTS("double_all {1, 2, 3, 4}", numbers, 4, "2, 4, 6, 8");
}
{
    int numbers[] = {1, 2, 3, 4, 5};
    reverse(numbers, 5);
    CHECK_INTS("reverse {1, 2, 3, 4, 5}", numbers, 5, "5, 4, 3, 2, 1");
}
{
    int numbers[] = {1, 2, 3, 4};
    rotate_left(numbers, 4);
    CHECK_INTS("rotate_left {1, 2, 3, 4}", numbers, 4, "2, 3, 4, 1");
}
HIDDEN();
{
    int numbers[] = {-3, 0, 7};
    double_all(numbers, 3);
    CHECK_INTS("double_all {-3, 0, 7}", numbers, 3, "-6, 0, 14");
}
{
    int numbers[] = {8, 6, 4, 2};
    reverse(numbers, 4);
    CHECK_INTS("reverse an even length", numbers, 4, "2, 4, 6, 8");
}
{
    int numbers[] = {42};
    reverse(numbers, 1);
    CHECK_INTS("reverse one value", numbers, 1, "42");
    rotate_left(numbers, 1);
    CHECK_INTS("rotate_left one value", numbers, 1, "42");
}
{
    int numbers[] = {9, 8, 7, 6, 5};
    rotate_left(numbers, 5);
    rotate_left(numbers, 5);
    CHECK_INTS("rotate_left twice", numbers, 5, "7, 6, 5, 9, 8");
}
{
    int numbers[] = {1, 2, 3, 4, 5, 6};
    reverse(numbers, 3);
    CHECK_INTS("reverse only the first 3", numbers, 6, "3, 2, 1, 4, 5, 6");
}`,
 hints:['<code>numbers[i] *= 2;</code> inside a loop.','For reverse: <code>for (int left = 0, right = length - 1; left &lt; right; left++, right--)</code> and swap <code>numbers[left]</code> with <code>numbers[right]</code>.','For rotate_left: remember <code>numbers[0]</code>, shift each value with <code>numbers[i] = numbers[i + 1]</code>, then put the remembered value at the end.'],
 solution:c`
#include <stdio.h>

void double_all(int numbers[], int length) {
    for (int i = 0; i < length; i++) {
        numbers[i] *= 2;
    }
}

void reverse(int numbers[], int length) {
    for (int left = 0, right = length - 1; left < right; left++, right--) {
        int temporary = numbers[left];
        numbers[left] = numbers[right];
        numbers[right] = temporary;
    }
}

void rotate_left(int numbers[], int length) {
    int first = numbers[0];
    for (int i = 0; i < length - 1; i++) {
        numbers[i] = numbers[i + 1];
    }
    numbers[length - 1] = first;
}`},

{id:'2d-arrays',unit:'arrays',title:'2D arrays',topics:['int grid[3][3]','rows and columns','nested loops'],
 learn:[
  {p:'A <b>2D array</b> is an array of rows. <code>int grid[3][4]</code> has 3 rows of 4 columns, and <code>grid[row][column]</code> picks one value.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int grid[3][4] = {
        {1, 2, 3, 4},
        {5, 6, 7, 8},
        {9, 10, 11, 12}
    };
    for (int row = 0; row < 3; row++) {
        for (int column = 0; column < 4; column++) {
            printf("%3d", grid[row][column]);
        }
        printf("\n");
    }
    return 0;
}`,output:'  1  2  3  4\n  5  6  7  8\n  9 10 11 12'},
  {p:'In memory the rows are stored one after another. That’s why a function that takes a 2D array must know the number of <b>columns</b>, so it can work out where each row starts. The usual way is a constant:'},
  {code:c`
#define SIZE 3

int corner_total(int matrix[SIZE][SIZE]) {
    return matrix[0][0] + matrix[0][SIZE - 1] + matrix[SIZE - 1][0] + matrix[SIZE - 1][SIZE - 1];
}`},
  {tip:'The <b>main diagonal</b> of a square grid is the values where the row and column are equal: <code>matrix[i][i]</code>. A grid is <b>symmetric</b> if <code>matrix[row][column] == matrix[column][row]</code> everywhere.'},
  FUNCTION_NOTE
 ],
 task:'<p>For a 3 × 3 grid (use the <code>SIZE</code> constant):</p><ul><li><code>int diagonal_sum(int matrix[SIZE][SIZE])</code> adds up the main diagonal.</li><li><code>bool is_symmetric(int matrix[SIZE][SIZE])</code> says whether the grid equals its own mirror image across the diagonal.</li><li><code>int biggest_row(int matrix[SIZE][SIZE])</code> returns the index of the row with the largest total (the first one if there’s a tie).</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>

#define SIZE 3

int diagonal_sum(int matrix[SIZE][SIZE]) {
    return 0;
}

bool is_symmetric(int matrix[SIZE][SIZE]) {
    return false;
}

int biggest_row(int matrix[SIZE][SIZE]) {
    return -1;
}
`,
 tests:c`
int counting[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int mirror[3][3] = {{1, 7, 3}, {7, 4, 5}, {3, 5, 6}};
CHECK("diagonal_sum of 1..9", diagonal_sum(counting), 15);
CHECK("is_symmetric of 1..9", is_symmetric(counting), false);
CHECK("is_symmetric of a mirror grid", is_symmetric(mirror), true);
CHECK("biggest_row of 1..9", biggest_row(counting), 2);
HIDDEN();
int zeros[3][3] = {{0}};
CHECK("diagonal_sum of zeros", diagonal_sum(zeros), 0);
CHECK("is_symmetric of zeros", is_symmetric(zeros), true);
CHECK("biggest_row tie goes to the first", biggest_row(zeros), 0);
int almost[3][3] = {{1, 2, 3}, {2, 1, 4}, {3, 5, 1}};
CHECK("is_symmetric nearly", is_symmetric(almost), false);
CHECK("diagonal_sum of a mirror grid", diagonal_sum(mirror), 11);
int negative[3][3] = {{-5, -5, -5}, {-1, -2, -3}, {-9, 0, 0}};
CHECK("biggest_row with negatives", biggest_row(negative), 1);`,
 hints:['The diagonal is <code>matrix[i][i]</code> for i from 0 to SIZE − 1.','For symmetry, loop over every row and column and return <code>false</code> as soon as <code>matrix[row][column] != matrix[column][row]</code>. Return <code>true</code> after the loops.','For biggest_row, work out each row’s total in an inner loop. Only replace the best row when a total is strictly bigger.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

#define SIZE 3

int diagonal_sum(int matrix[SIZE][SIZE]) {
    int total = 0;
    for (int i = 0; i < SIZE; i++) {
        total += matrix[i][i];
    }
    return total;
}

bool is_symmetric(int matrix[SIZE][SIZE]) {
    for (int row = 0; row < SIZE; row++) {
        for (int column = 0; column < SIZE; column++) {
            if (matrix[row][column] != matrix[column][row]) {
                return false;
            }
        }
    }
    return true;
}

int biggest_row(int matrix[SIZE][SIZE]) {
    int best_row = 0;
    int best_total = 0;
    for (int row = 0; row < SIZE; row++) {
        int total = 0;
        for (int column = 0; column < SIZE; column++) {
            total += matrix[row][column];
        }
        if (row == 0 || total > best_total) {
            best_row = row;
            best_total = total;
        }
    }
    return best_row;
}`},

{id:'searching-sorting',unit:'arrays',title:'Searching and sorting',topics:['linear search','binary search','bubble sort'],
 learn:[
  {p:'A <b>linear search</b> checks each value in turn. It works on any array, but may look at every value.'},
  {p:'A <b>binary search</b> only works on a <b>sorted</b> array, but it’s much faster: look at the middle value, and throw away the half that can’t contain the target. Each step halves what’s left, so even a million values take about 20 steps.'},
  {code:c`
int binary_search(int sorted[], int length, int target) {
    int low = 0, high = length - 1;
    while (low <= high) {
        int middle = (low + high) / 2;
        if (sorted[middle] == target) {
            return middle;
        } else if (sorted[middle] < target) {
            low = middle + 1;      // target is in the right half
        } else {
            high = middle - 1;     // target is in the left half
        }
    }
    return -1;                     // not found
}`},
  {p:'A <b>bubble sort</b> walks through the array swapping neighbours that are in the wrong order. After each pass the largest remaining value has “bubbled” to the end. If a pass makes no swaps, the array is sorted and you can stop early.'},
  {table:[['Pass','Array','Swaps'],['start','5 1 4 2','–'],['1','1 4 2 <b>5</b>','3'],['2','1 2 <b>4 5</b>','1'],['3','1 2 4 5','0: stop']]},
  {tip:'Returning <code>-1</code> for “not found” is a common C convention, because −1 can never be a real index.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>int linear_search(int numbers[], int length, int target)</code> returns the index of the first match, or −1.</li><li><code>int binary_search(int sorted[], int length, int target)</code> returns the index of target in a sorted array, or −1. It must use binary search: the hidden tests count how many values it looks at.</li><li><code>void bubble_sort(int numbers[], int length)</code> sorts into ascending order.</li></ul><p>Use the <code>look(array, index)</code> helper in the starter code to read values in <code>binary_search</code>: it counts each look.</p>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>

int looks = 0;
int look(int array[], int index) {
    looks++;
    return array[index];
}

int linear_search(int numbers[], int length, int target) {
    return -1;
}

int binary_search(int sorted[], int length, int target) {
    // Read values with look(sorted, index) instead of sorted[index].
    return -1;
}

void bubble_sort(int numbers[], int length) {

}
`,
 tests:c`
int numbers[] = {7, 3, 9, 3, 1};
CHECK("linear_search for 9", linear_search(numbers, 5, 9), 2);
CHECK("linear_search finds the first 3", linear_search(numbers, 5, 3), 1);
CHECK("linear_search for 8", linear_search(numbers, 5, 8), -1);
int sorted[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
CHECK("binary_search for 23", binary_search(sorted, 10, 23), 5);
CHECK("binary_search for 4", binary_search(sorted, 10, 4), -1);
bubble_sort(numbers, 5);
CHECK_INTS("bubble_sort {7, 3, 9, 3, 1}", numbers, 5, "1, 3, 3, 7, 9");
HIDDEN();
CHECK("binary_search for the first value", binary_search(sorted, 10, 2), 0);
CHECK("binary_search for the last value", binary_search(sorted, 10, 91), 9);
CHECK("binary_search past the end", binary_search(sorted, 10, 100), -1);
{
    int big[1000];
    for (int i = 0; i < 1000; i++) big[i] = i * 3;
    looks = 0;
    CHECK("binary_search in 1000 values", binary_search(big, 1000, 2997), 999);
    CHECK_TRUE("binary_search looks at no more than 11 values", looks <= 11);
    looks = 0;
    CHECK("binary_search for a missing value", binary_search(big, 1000, 1000), -1);
    CHECK_TRUE("binary_search gives up quickly", looks <= 11);
}
{
    int backwards[] = {6, 5, 4, 3, 2, 1};
    bubble_sort(backwards, 6);
    CHECK_INTS("bubble_sort a backwards array", backwards, 6, "1, 2, 3, 4, 5, 6");
    int negatives[] = {0, -10, 5, -3};
    bubble_sort(negatives, 4);
    CHECK_INTS("bubble_sort with negatives", negatives, 4, "-10, -3, 0, 5");
    int one[] = {4};
    bubble_sort(one, 1);
    CHECK_INTS("bubble_sort one value", one, 1, "4");
}
CHECK("linear_search an empty range", linear_search(numbers, 0, 1), -1);`,
 hints:['Linear search: loop over every index and <code>return i;</code> as soon as <code>numbers[i] == target</code>. After the loop, <code>return -1;</code>','Binary search: keep <code>low</code> and <code>high</code> indexes, look at the middle with <code>look(sorted, middle)</code>, and move <code>low</code> or <code>high</code> past it.','Bubble sort: an outer loop for the passes, and an inner loop comparing <code>numbers[i]</code> with <code>numbers[i + 1]</code>.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int looks = 0;
int look(int array[], int index) {
    looks++;
    return array[index];
}

int linear_search(int numbers[], int length, int target) {
    for (int i = 0; i < length; i++) {
        if (numbers[i] == target) {
            return i;
        }
    }
    return -1;
}

int binary_search(int sorted[], int length, int target) {
    int low = 0;
    int high = length - 1;
    while (low <= high) {
        int middle = (low + high) / 2;
        int value = look(sorted, middle);
        if (value == target) {
            return middle;
        } else if (value < target) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return -1;
}

void bubble_sort(int numbers[], int length) {
    bool swapped = true;
    for (int pass = 0; pass < length - 1 && swapped; pass++) {
        swapped = false;
        for (int i = 0; i < length - 1 - pass; i++) {
            if (numbers[i] > numbers[i + 1]) {
                int temporary = numbers[i];
                numbers[i] = numbers[i + 1];
                numbers[i + 1] = temporary;
                swapped = true;
            }
        }
    }
}`},

/* ======================= Strings ======================= */
{id:'strings',unit:'strings',title:'Strings are char arrays',topics:['char name[20]','\\0','%s','looping over text'],
 learn:[
  {p:'C has no string type. A string is an <b>array of chars</b> with a special <b>null character</b> <code>\'\\0\'</code> (the number 0) after the last letter, marking where the text ends.'},
  {memory:[{name:'name[0]',value:"'A'"},{name:'[1]',value:"'d'"},{name:'[2]',value:"'a'"},{name:'[3]',value:"'\\0'"},{name:'[4]',value:'?',dim:true},{name:'[5]',value:'?',dim:true}],caption:'char name[6] = "Ada";',note:'The array has room for 6 chars, but the string is 3 letters long. The \\0 says where it stops.'},
  {code:c`
#include <stdio.h>

int main(void) {
    char name[6] = "Ada";     // 'A', 'd', 'a', '\0'
    printf("%s has %c as its first letter\n", name, name[0]);

    int length = 0;
    while (name[length] != '\0') {
        length++;
    }
    printf("%d letters\n", length);

    name[0] = 'E';
    printf("%s\n", name);
    return 0;
}`,output:'Ada has A as its first letter\n3 letters\nEda'},
  {list:['A string needs one more char than its length, for the <code>\\0</code>. <code>char word[5]</code> holds at most 4 letters.','<code>"A"</code> is a string (two chars: <code>\'A\'</code> and <code>\'\\0\'</code>). <code>\'A\'</code> is one char.','The usual loop over a string is <code>for (int i = 0; text[i] != \'\\0\'; i++)</code>.','A function that only reads a string should take <code>const char text[]</code>. <code>const</code> promises not to change it, so you can pass text in quotes.']},
  {warn:'You can’t copy or compare strings with <code>=</code> or <code>==</code>. Those work on the array’s address, not its letters. The next lesson shows the functions that do the job.'},
  FUNCTION_NOTE
 ],
 task:'<p>Write these without using <code>&lt;string.h&gt;</code>:</p><ul><li><code>int text_length(const char text[])</code> returns the number of characters before the <code>\\0</code>.</li><li><code>int count_char(const char text[], char wanted)</code> returns how many times <code>wanted</code> appears.</li><li><code>int count_vowels(const char text[])</code> counts the vowels a, e, i, o and u, in lower or upper case.</li></ul>',
 starter:c`
#include <stdio.h>

int text_length(const char text[]) {
    return 0;
}

int count_char(const char text[], char wanted) {
    return 0;
}

int count_vowels(const char text[]) {
    return 0;
}
`,
 tests:c`
CHECK("text_length(\"hello\")", text_length("hello"), 5);
CHECK("text_length(\"\")", text_length(""), 0);
CHECK("count_char(\"banana\", 'a')", count_char("banana", 'a'), 3);
CHECK("count_char(\"banana\", 'z')", count_char("banana", 'z'), 0);
CHECK("count_vowels(\"Programming\")", count_vowels("Programming"), 3);
HIDDEN();
CHECK("text_length(\"a b c\")", text_length("a b c"), 5);
{
    char word[20] = "cat";
    CHECK("text_length of a big array", text_length(word), 3);
}
CHECK("count_char is case-sensitive", count_char("Anna", 'a'), 1);
CHECK("count_char(\"\", 'a')", count_char("", 'a'), 0);
CHECK("count_vowels(\"AEIOU aeiou\")", count_vowels("AEIOU aeiou"), 10);
CHECK("count_vowels(\"rhythm\")", count_vowels("rhythm"), 0);`,
 hints:['Count up from 0 until you reach <code>\'\\0\'</code>.','For vowels, a <code>switch</code> with several <code>case</code>s sharing one action works well: <code>case \'a\': case \'e\': … case \'U\': count++; break;</code>'],
 solution:c`
#include <stdio.h>

int text_length(const char text[]) {
    int length = 0;
    while (text[length] != '\0') {
        length++;
    }
    return length;
}

int count_char(const char text[], char wanted) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == wanted) {
            count++;
        }
    }
    return count;
}

int count_vowels(const char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        switch (text[i]) {
            case 'a': case 'e': case 'i': case 'o': case 'u':
            case 'A': case 'E': case 'I': case 'O': case 'U':
                count++;
                break;
        }
    }
    return count;
}`},

{id:'string-library',unit:'strings',title:'The string library',topics:['strlen','strcpy','strcat','strcmp','snprintf'],
 learn:[
  {p:'<code>&lt;string.h&gt;</code> has the functions for working with strings:'},
  {table:[['Function','Does'],['<code>strlen(s)</code>','the length, not counting <code>\\0</code>'],['<code>strcpy(dest, src)</code>','copies src into dest (dest = src)'],['<code>strcat(dest, src)</code>','adds src onto the end of dest'],['<code>strcmp(a, b)</code>','0 if equal; negative if a comes first alphabetically; positive if b does'],['<code>strchr(s, c)</code>','finds a char (gives a pointer, or NULL)'],['<code>strstr(s, word)</code>','finds a substring (gives a pointer, or NULL)']]},
  {code:c`
#include <stdio.h>
#include <string.h>

int main(void) {
    char full_name[40];
    strcpy(full_name, "Ada");
    strcat(full_name, " ");
    strcat(full_name, "Lovelace");
    printf("%s (%zu letters)\n", full_name, strlen(full_name));

    if (strcmp(full_name, "Ada Lovelace") == 0) {
        printf("Same text\n");
    }

    char label[20];
    snprintf(label, sizeof label, "Player %d: %s", 3, "Ada");
    printf("%s\n", label);
    return 0;
}`,output:'Ada Lovelace (12 letters)\nSame text\nPlayer 3: Ada'},
  {warn:'<code>strcpy</code> and <code>strcat</code> don’t know how big the destination is. If the text doesn’t fit, they write past the end of the array: a <b>buffer overflow</b>, one of the most famous security bugs. Make sure the destination has room for every letter <i>plus</i> the <code>\\0</code>.'},
  {p:'<code>snprintf</code> is <code>printf</code> into a string. Its second argument is the size of the destination, and it never writes past it, which makes it the safest way to build text.'},
  {tip:'<code>strlen</code> returns a <code>size_t</code>, an unsigned whole number type for sizes. Print it with <code>%zu</code>, or cast it: <code>(int)strlen(s)</code>.'},
  FUNCTION_NOTE
 ],
 task:'<p>Each function writes its answer into <code>result</code>, which is big enough:</p><ul><li><code>void make_greeting(const char name[], char result[])</code> makes <code>"Hello, NAME!"</code>.</li><li><code>void make_initials(const char first[], const char last[], char result[])</code> makes initials like <code>"A.L."</code>.</li><li><code>void first_alphabetically(const char first[], const char second[], char result[])</code> copies whichever word comes first in alphabetical order (using <code>strcmp</code>).</li></ul>',
 starter:c`
#include <stdio.h>
#include <string.h>

void make_greeting(const char name[], char result[]) {

}

void make_initials(const char first[], const char last[], char result[]) {

}

void first_alphabetically(const char first[], const char second[], char result[]) {

}
`,
 tests:c`
char result[100] = "";
make_greeting("Ada", result);
CHECK("make_greeting(\"Ada\")", result, "Hello, Ada!");
make_initials("Ada", "Lovelace", result);
CHECK("make_initials(\"Ada\", \"Lovelace\")", result, "A.L.");
first_alphabetically("pear", "apple", result);
CHECK("first_alphabetically(\"pear\", \"apple\")", result, "apple");
first_alphabetically("cat", "dog", result);
CHECK("first_alphabetically(\"cat\", \"dog\")", result, "cat");
HIDDEN();
strcpy(result, "old text that is quite long");
make_greeting("Grace Hopper", result);
CHECK("make_greeting replaces old text", result, "Hello, Grace Hopper!");
make_initials("grace", "hopper", result);
CHECK("make_initials(\"grace\", \"hopper\")", result, "g.h.");
first_alphabetically("same", "same", result);
CHECK("first_alphabetically of equal words", result, "same");
first_alphabetically("car", "card", result);
CHECK("first_alphabetically(\"car\", \"card\")", result, "car");
first_alphabetically("Zebra", "apple", result);
CHECK("capitals come before lower case", result, "Zebra");`,
 hints:['<code>snprintf(result, 100, "Hello, %s!", name);</code> or <code>strcpy</code> then <code>strcat</code>.','A string’s first letter is <code>first[0]</code>. <code>snprintf(result, 100, "%c.%c.", first[0], last[0]);</code>','<code>if (strcmp(first, second) &lt;= 0) { strcpy(result, first); } else { … }</code>'],
 solution:c`
#include <stdio.h>
#include <string.h>

void make_greeting(const char name[], char result[]) {
    strcpy(result, "Hello, ");
    strcat(result, name);
    strcat(result, "!");
}

void make_initials(const char first[], const char last[], char result[]) {
    sprintf(result, "%c.%c.", first[0], last[0]);
}

void first_alphabetically(const char first[], const char second[], char result[]) {
    if (strcmp(first, second) <= 0) {
        strcpy(result, first);
    } else {
        strcpy(result, second);
    }
}`},

{id:'characters-ctype',unit:'strings',title:'Characters and ctype.h',topics:['toupper','isalpha','isdigit','changing strings'],
 learn:[
  {p:'<code>&lt;ctype.h&gt;</code> has functions for testing and changing single characters:'},
  {table:[['Function','True (non-zero) for'],['<code>isalpha(c)</code>','letters'],['<code>isdigit(c)</code>','digits 0–9'],['<code>isalnum(c)</code>','letters and digits'],['<code>isspace(c)</code>','spaces, tabs and new lines'],['<code>isupper(c)</code> / <code>islower(c)</code>','upper / lower case letters'],['<code>toupper(c)</code> / <code>tolower(c)</code>','give the upper / lower case version']]},
  {code:c`
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char text[] = "Hello, World 2025";
    int letters = 0, digits = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            letters++;
            text[i] = tolower(text[i]);
        } else if (isdigit(text[i])) {
            digits++;
        }
    }
    printf("%s: %d letters, %d digits\n", text, letters, digits);
    return 0;
}`,output:'hello, world 2025: 10 letters, 4 digits'},
  {p:'Note that <code>text</code> was declared as an <b>array</b>, <code>char text[] = "…"</code>, which makes a copy you’re allowed to change.'},
  {warn:'A pointer to text in quotes, <code>char *text = "Hello";</code>, points at a <b>string literal</b>, which can’t be changed. Writing to it crashes many real programs. C Lab stops with an explanation.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>void to_upper_case(char text[])</code> changes every letter in <code>text</code> to upper case.</li><li><code>int count_digits(const char text[])</code> returns how many digits there are.</li><li><code>bool is_palindrome(const char text[])</code> says whether the text reads the same backwards, <b>ignoring case and anything that isn’t a letter</b>. <code>"Never odd or even"</code> is a palindrome.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

void to_upper_case(char text[]) {

}

int count_digits(const char text[]) {
    return 0;
}

bool is_palindrome(const char text[]) {
    return false;
}
`,
 tests:c`
char text[50] = "Hello, World!";
to_upper_case(text);
CHECK("to_upper_case(\"Hello, World!\")", text, "HELLO, WORLD!");
CHECK("count_digits(\"R2-D2\")", count_digits("R2-D2"), 2);
CHECK("is_palindrome(\"racecar\")", is_palindrome("racecar"), true);
CHECK("is_palindrome(\"Never odd or even\")", is_palindrome("Never odd or even"), true);
CHECK("is_palindrome(\"hello\")", is_palindrome("hello"), false);
HIDDEN();
strcpy(text, "abc 123 xyz");
to_upper_case(text);
CHECK("to_upper_case keeps digits", text, "ABC 123 XYZ");
CHECK("count_digits(\"no digits\")", count_digits("no digits"), 0);
CHECK("count_digits(\"0123456789\")", count_digits("0123456789"), 10);
CHECK("is_palindrome(\"A man, a plan, a canal: Panama!\")", is_palindrome("A man, a plan, a canal: Panama!"), true);
CHECK("is_palindrome(\"\")", is_palindrome(""), true);
CHECK("is_palindrome(\"ab\")", is_palindrome("ab"), false);
CHECK("is_palindrome(\"Abba\")", is_palindrome("Abba"), true);
CHECK("is_palindrome(\"abca\")", is_palindrome("abca"), false);`,
 hints:['<code>text[i] = toupper(text[i]);</code> for every character.','For the palindrome, use two indexes: <code>left</code> from the start and <code>right</code> from the end. Skip anything that isn’t a letter, then compare <code>tolower</code> of both.','Stop when <code>left &gt;= right</code>. If you never found a mismatch, it’s a palindrome.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

void to_upper_case(char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        text[i] = toupper(text[i]);
    }
}

int count_digits(const char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isdigit(text[i])) {
            count++;
        }
    }
    return count;
}

bool is_palindrome(const char text[]) {
    int left = 0;
    int right = (int)strlen(text) - 1;
    while (left < right) {
        if (!isalpha(text[left])) {
            left++;
        } else if (!isalpha(text[right])) {
            right--;
        } else {
            if (tolower(text[left]) != tolower(text[right])) {
                return false;
            }
            left++;
            right--;
        }
    }
    return true;
}`},

{id:'reading-lines',unit:'strings',title:'Reading whole lines',topics:['fgets','EOF','strcspn','sscanf'],mode:'program',sampleInput:'the quick brown fox\n  jumps   over\n\nthe lazy dog',
 learn:[
  {p:'<code>scanf("%s", …)</code> stops at the first space. To read a whole line, use <code>fgets</code>:'},
  {code:c`
char line[100];
fgets(line, sizeof line, stdin);`},
  {list:['It reads up to the end of the line, but never more than <code>sizeof line - 1</code> characters, so it can’t overflow.','It <b>keeps the new line</b> <code>\'\\n\'</code> at the end. Remove it with <code>line[strcspn(line, "\\n")] = \'\\0\';</code>','It returns <code>NULL</code> when there’s nothing left to read, so this loop handles every line of input:']},
  {code:c`
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[100];
    int line_number = 0;
    while (fgets(line, sizeof line, stdin) != NULL) {
        line[strcspn(line, "\n")] = '\0';
        line_number++;
        printf("%d: [%s]\n", line_number, line);
    }
    return 0;
}`,input:'first line\nsecond line\n',output:'1: [first line]\n2: [second line]'},
  {p:'<code>sscanf</code> is <code>scanf</code> reading from a string. Read a line with <code>fgets</code>, then pull numbers out of it: <code>sscanf(line, "%d %d", &amp;a, &amp;b)</code>. It returns how many values it read, so you can spot bad input.'},
  {warn:'Mixing <code>scanf("%d")</code> and <code>fgets</code> is a classic trap: <code>scanf</code> leaves the new line after the number, so the next <code>fgets</code> reads an empty line. Read every line with <code>fgets</code> and use <code>sscanf</code> on it instead.'}
 ],
 task:'<p>Read every line of input until it runs out. For each line, print its number and how many words it has. Words are separated by one or more spaces, and a line may start or end with spaces. For the sample input:</p><pre>Line 1: 4 words\nLine 2: 2 words\nLine 3: 0 words\nLine 4: 3 words</pre>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char line[200];

    return 0;
}
`,
 tests:[
  ['Sample input','the quick brown fox\n  jumps   over\n\nthe lazy dog\n','Line 1: 4 words\nLine 2: 2 words\nLine 3: 0 words\nLine 4: 3 words'],
  ['One line','Hello, world!\n','Line 1: 2 words'],
  ['Last line has no new line','one two\nthree','Line 1: 2 words\nLine 2: 1 words',true],
  ['Spaces only','     \nword\n','Line 1: 0 words\nLine 2: 1 words',true],
  ['No input','','',true]
 ],
 hints:['<code>while (fgets(line, sizeof line, stdin) != NULL) { … }</code>','A word starts wherever a character isn’t a space but the one before it was (or it’s the first character). Count those starts.','Use <code>isspace</code> so the <code>\'\\n\'</code> at the end counts as a space.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char line[200];
    int line_number = 0;
    while (fgets(line, sizeof line, stdin) != NULL) {
        line_number++;
        int words = 0;
        bool in_word = false;
        for (int i = 0; line[i] != '\0'; i++) {
            if (isspace(line[i])) {
                in_word = false;
            } else if (!in_word) {
                in_word = true;
                words++;
            }
        }
        printf("Line %d: %d words\n", line_number, words);
    }
    return 0;
}`},

/* ======================= Pointers ======================= */
{id:'pointers',unit:'pointers',title:'Addresses and pointers',topics:['&','*','int *','NULL'],
 learn:[
  {p:'Every variable lives at an <b>address</b>: a number saying where it is in memory. <code>&amp;x</code> gives the address of <code>x</code>. A <b>pointer</b> is a variable that holds an address.'},
  {memory:[{name:'score',value:'42',addr:'0x1000'},{name:'pointer',value:'0x1000',addr:'0x2000',pointer:true}],caption:'int score = 42;  int *pointer = &score;',note:'pointer holds score’s address, so we say it “points to” score.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int score = 42;
    int *pointer = &score;   // pointer holds the address of score

    printf("%d\n", *pointer);    // follow the pointer: 42
    *pointer = 50;               // change what it points to
    printf("%d\n", score);       // score is now 50
    return 0;
}`,output:'42\n50'},
  {table:[['Code','Means'],['<code>int *pointer;</code>','declare a pointer to an int'],['<code>&amp;score</code>','the address of score'],['<code>*pointer</code>','the int that pointer points to (“dereference”)'],['<code>NULL</code>','a pointer to nothing']]},
  {list:['The <code>*</code> means two different things: in a declaration (<code>int *pointer</code>) it says “this is a pointer”; in an expression (<code>*pointer = 50</code>) it says “follow the pointer”.','A pointer’s type says what it points to: an <code>int *</code> points to an int, a <code>char *</code> to a char.','Print an address with <code>%p</code>. The number itself doesn’t matter much: it changes from run to run.']},
  {warn:'Following a <code>NULL</code> pointer, or one that was never given an address, crashes real programs (a “segmentation fault”), often with no explanation. C Lab tells you which pointer it was.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>void set_to_zero(int *value)</code> sets the int that <code>value</code> points to to 0.</li><li><code>void add_points(int *score, int points)</code> adds <code>points</code> to the int that <code>score</code> points to.</li><li><code>int *larger(int *first, int *second)</code> returns whichever <b>pointer</b> points to the bigger number (<code>first</code> if they’re equal).</li></ul>',
 starter:c`
#include <stdio.h>

void set_to_zero(int *value) {

}

void add_points(int *score, int points) {

}

int *larger(int *first, int *second) {
    return NULL;
}
`,
 tests:c`
int a = 7, b = 12;
set_to_zero(&a);
CHECK("set_to_zero(&a) makes a 0", a, 0);
add_points(&b, 5);
CHECK("add_points(&b, 5) makes b 17", b, 17);
a = 3;
CHECK_TRUE("larger(&a, &b) returns &b", larger(&a, &b) == &b);
HIDDEN();
add_points(&b, -20);
CHECK("add_points(&b, -20)", b, -3);
CHECK_TRUE("larger(&a, &b) returns &a", larger(&a, &b) == &a);
b = 3;
CHECK_TRUE("larger with equal values returns the first", larger(&a, &b) == &a);
CHECK_TRUE("larger with equal values (other order)", larger(&b, &a) == &b);
*larger(&a, &b) = 100;
CHECK("changing through the returned pointer", a, 100);
CHECK("b is unchanged", b, 3);`,
 hints:['<code>*value = 0;</code> changes the int that <code>value</code> points to.','<code>*score += points;</code>','Compare the numbers <code>*first</code> and <code>*second</code>, but return the pointers themselves: <code>return first;</code>'],
 solution:c`
#include <stdio.h>

void set_to_zero(int *value) {
    *value = 0;
}

void add_points(int *score, int points) {
    *score += points;
}

int *larger(int *first, int *second) {
    if (*second > *first) {
        return second;
    }
    return first;
}`},

{id:'pointer-parameters',unit:'pointers',title:'Pointers as parameters',topics:['swap','output parameters','scanf’s &'],
 learn:[
  {p:'Parameters are copies, so this swap doesn’t work. It swaps the copies, and the caller’s variables don’t change:'},
  {code:c`
void broken_swap(int first, int second) {
    int temporary = first;
    first = second;
    second = temporary;
}`},
  {p:'Pass <b>addresses</b> instead, and the function can reach back into the caller’s variables:'},
  {code:c`
#include <stdio.h>

void swap(int *first, int *second) {
    int temporary = *first;
    *first = *second;
    *second = temporary;
}

int main(void) {
    int x = 1, y = 2;
    swap(&x, &y);
    printf("x = %d, y = %d\n", x, y);
    return 0;
}`,output:'x = 2, y = 1'},
  {p:'This is how a C function “returns” more than one value: the caller passes addresses for the answers to be written into. They’re called <b>output parameters</b>. It’s exactly why <code>scanf</code> needs <code>&amp;</code>: you’re giving it the address to store what it reads.'},
  {code:c`
void divide(int dividend, int divisor, int *quotient, int *remainder) {
    *quotient = dividend / divisor;
    *remainder = dividend % divisor;
}

int q, r;
divide(17, 5, &q, &r);    // q is 3, r is 2`},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>void swap(int *first, int *second)</code> swaps two ints.</li><li><code>void min_max(int numbers[], int length, int *smallest, int *largest)</code> stores the smallest and largest values.</li><li><code>void split_time(int total_seconds, int *hours, int *minutes, int *seconds)</code> splits a number of seconds, eg 3725 → 1 hour, 2 minutes, 5 seconds.</li></ul>',
 starter:c`
#include <stdio.h>

void swap(int *first, int *second) {

}

void min_max(int numbers[], int length, int *smallest, int *largest) {

}

void split_time(int total_seconds, int *hours, int *minutes, int *seconds) {

}
`,
 tests:c`
int x = 1, y = 2;
swap(&x, &y);
CHECK("swap: x becomes 2", x, 2);
CHECK("swap: y becomes 1", y, 1);
int numbers[] = {4, -2, 9, 0};
int smallest = 0, largest = 0;
min_max(numbers, 4, &smallest, &largest);
CHECK("min_max smallest", smallest, -2);
CHECK("min_max largest", largest, 9);
int hours = -1, minutes = -1, seconds = -1;
split_time(3725, &hours, &minutes, &seconds);
CHECK("split_time(3725) hours", hours, 1);
CHECK("split_time(3725) minutes", minutes, 2);
CHECK("split_time(3725) seconds", seconds, 5);
HIDDEN();
swap(&x, &x);
CHECK("swap a variable with itself", x, 2);
int one[] = {-7};
min_max(one, 1, &smallest, &largest);
CHECK("min_max of one value (smallest)", smallest, -7);
CHECK("min_max of one value (largest)", largest, -7);
int negatives[] = {-5, -9, -1};
min_max(negatives, 3, &smallest, &largest);
CHECK("min_max of negatives (largest)", largest, -1);
CHECK("min_max of negatives (smallest)", smallest, -9);
split_time(59, &hours, &minutes, &seconds);
CHECK("split_time(59) hours", hours, 0);
CHECK("split_time(59) seconds", seconds, 59);
split_time(86399, &hours, &minutes, &seconds);
CHECK("split_time(86399) hours", hours, 23);
CHECK("split_time(86399) minutes", minutes, 59);
CHECK("split_time(86399) seconds", seconds, 59);`,
 hints:['Swap exactly like the notes: a temporary holding <code>*first</code>.','In min_max, start both answers at <code>numbers[0]</code>, then loop. Write through the pointers: <code>*smallest = numbers[i];</code>','<code>*hours = total_seconds / 3600;</code>, then minutes from what’s left, then seconds.'],
 solution:c`
#include <stdio.h>

void swap(int *first, int *second) {
    int temporary = *first;
    *first = *second;
    *second = temporary;
}

void min_max(int numbers[], int length, int *smallest, int *largest) {
    *smallest = numbers[0];
    *largest = numbers[0];
    for (int i = 1; i < length; i++) {
        if (numbers[i] < *smallest) {
            *smallest = numbers[i];
        }
        if (numbers[i] > *largest) {
            *largest = numbers[i];
        }
    }
}

void split_time(int total_seconds, int *hours, int *minutes, int *seconds) {
    *hours = total_seconds / 3600;
    *minutes = total_seconds % 3600 / 60;
    *seconds = total_seconds % 60;
}`},

{id:'pointer-arithmetic',unit:'pointers',title:'Pointers and arrays',topics:['pointer arithmetic','*(p + i)','walking a string'],
 learn:[
  {p:'An array’s name, used in an expression, turns into a pointer to its first element. That’s why passing an array to a function passes its address. And adding 1 to a pointer moves it on by <b>one element</b>, not one byte.'},
  {memory:[{name:'numbers[0]',value:'10',addr:'0x1000'},{name:'[1]',value:'20',addr:'0x1004'},{name:'[2]',value:'30',addr:'0x1008'},{name:'pointer',value:'0x1004',addr:'',pointer:true}],caption:'int numbers[3] = {10, 20, 30};  int *pointer = numbers + 1;',note:'Each int takes 4 bytes, so numbers + 1 is 4 bytes after numbers. *pointer is 20.'},
  {code:c`
#include <stdio.h>

int main(void) {
    int numbers[] = {10, 20, 30, 40};
    int *pointer = numbers;          // same as &numbers[0]

    printf("%d\n", *(pointer + 2));  // 30: the same as numbers[2]
    pointer++;                       // move on to numbers[1]
    printf("%d\n", *pointer);        // 20

    int *end = numbers + 4;          // just past the last element
    printf("%d elements\n", (int)(end - numbers));
    return 0;
}`,output:'30\n20\n4 elements'},
  {list:['<code>numbers[i]</code> is just a short way of writing <code>*(numbers + i)</code>.','Subtracting two pointers into the same array gives the number of elements between them.','A <code>char *</code> can walk through a string until it reaches <code>\\0</code>:']},
  {code:c`
int count_spaces(const char *text) {
    int count = 0;
    for (const char *letter = text; *letter != '\0'; letter++) {
        if (*letter == ' ') {
            count++;
        }
    }
    return count;
}`},
  {warn:'A pointer may point <i>just</i> past the end of an array (like <code>end</code> above), but following it is a mistake. C Lab tells you when a pointer has wandered outside its array.'},
  FUNCTION_NOTE
 ],
 task:'<p>Use pointers rather than <code>[ ]</code> indexes:</p><ul><li><code>int sum_range(const int *start, const int *end)</code> adds the values from <code>start</code> up to, but not including, <code>end</code>.</li><li><code>char *find_char(char *text, char wanted)</code> returns a pointer to the first <code>wanted</code> in <code>text</code>, or <code>NULL</code>.</li><li><code>void copy_text(char *destination, const char *source)</code> copies a string, including its <code>\\0</code> (your own <code>strcpy</code>).</li></ul>',
 starter:c`
#include <stdio.h>

int sum_range(const int *start, const int *end) {
    return 0;
}

char *find_char(char *text, char wanted) {
    return NULL;
}

void copy_text(char *destination, const char *source) {

}
`,
 tests:c`
int numbers[] = {10, 20, 30, 40};
CHECK("sum_range(numbers, numbers + 4)", sum_range(numbers, numbers + 4), 100);
CHECK("sum_range(numbers + 1, numbers + 3)", sum_range(numbers + 1, numbers + 3), 50);
char text[] = "hello";
CHECK_TRUE("find_char(text, 'l') points to text[2]", find_char(text, 'l') == &text[2]);
CHECK_TRUE("find_char(text, 'z') is NULL", find_char(text, 'z') == NULL);
char copy[20] = "xxxxxxxxxxxxxxxxxxx";
copy_text(copy, "cat");
CHECK("copy_text(copy, \"cat\")", copy, "cat");
HIDDEN();
CHECK("sum_range of nothing", sum_range(numbers + 2, numbers + 2), 0);
CHECK_TRUE("find_char finds the first letter", find_char(text, 'h') == text);
CHECK_TRUE("find_char finds the last letter", find_char(text, 'o') == &text[4]);
CHECK_TRUE("find_char in an empty string", find_char(text + 5, 'h') == NULL);
copy_text(copy, "");
CHECK("copy_text of an empty string", copy, "");
copy_text(copy, "a longer string");
CHECK("copy_text of a longer string", copy, "a longer string");
{
    char *found = find_char(text, 'e');
    *found = 'a';
    CHECK("changing text through find_char", text, "hallo");
}`,
 hints:['<code>while (start != end) { total += *start; start++; }</code>','In find_char, walk a pointer along the text until <code>*text == \'\\0\'</code>, returning it as soon as <code>*text == wanted</code>.','For copy_text, copy characters one at a time, then write the <code>\'\\0\'</code> at the end. (The famous one-liner is <code>while ((*destination++ = *source++) != \'\\0\') { }</code>.)'],
 solution:c`
#include <stdio.h>

int sum_range(const int *start, const int *end) {
    int total = 0;
    for (const int *current = start; current != end; current++) {
        total += *current;
    }
    return total;
}

char *find_char(char *text, char wanted) {
    for (char *letter = text; *letter != '\0'; letter++) {
        if (*letter == wanted) {
            return letter;
        }
    }
    return NULL;
}

void copy_text(char *destination, const char *source) {
    while (*source != '\0') {
        *destination = *source;
        destination++;
        source++;
    }
    *destination = '\0';
}`},

{id:'arrays-of-strings',unit:'pointers',title:'Arrays of strings',topics:['const char *names[]','char names[][20]','argv'],
 learn:[
  {p:'There are two ways to store a list of words:'},
  {code:c`
const char *planets[] = {"Mercury", "Venus", "Earth"};   // an array of pointers
char animals[3][10] = {"cat", "dog", "horse"};           // a 2D array of chars`},
  {list:['<code>planets</code> is an array of 3 pointers, each pointing to a string literal somewhere else. The words can be any length, but can’t be changed.','<code>animals</code> stores the letters themselves: 3 rows of 10 chars. Each word can be changed, but must fit in 10 chars (including <code>\\0</code>).','Either way, <code>planets[1]</code> is a string you can print with <code>%s</code>, and <code>planets[1][0]</code> is its first letter.']},
  {code:c`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *planets[] = {"Mercury", "Venus", "Earth", "Mars"};
    int count = sizeof planets / sizeof planets[0];
    for (int i = 0; i < count; i++) {
        printf("%-8s %zu letters, starts with %c\n", planets[i], strlen(planets[i]), planets[i][0]);
    }
    return 0;
}`,output:'Mercury  7 letters, starts with M\nVenus    5 letters, starts with V\nEarth    5 letters, starts with E\nMars     4 letters, starts with M'},
  {tip:'This is how command-line programs get their arguments: <code>int main(int argc, char *argv[])</code>. <code>argv</code> is an array of strings, one per word typed after the program’s name, and <code>argc</code> says how many there are.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>int longest_word(const char *words[], int count)</code> returns the index of the longest word (the first one if there’s a tie).</li><li><code>int count_starting_with(const char *words[], int count, char letter)</code> counts the words that start with <code>letter</code>, in either case.</li><li><code>int find_word(const char *words[], int count, const char *wanted)</code> returns the index of <code>wanted</code>, or −1.</li></ul>',
 starter:c`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int longest_word(const char *words[], int count) {
    return -1;
}

int count_starting_with(const char *words[], int count, char letter) {
    return 0;
}

int find_word(const char *words[], int count, const char *wanted) {
    return -1;
}
`,
 tests:c`
const char *planets[] = {"Mercury", "Venus", "Earth", "Mars", "Jupiter"};
CHECK("longest_word(planets)", longest_word(planets, 5), 0);
CHECK("count_starting_with(planets, 'M')", count_starting_with(planets, 5, 'M'), 2);
CHECK("find_word(planets, \"Mars\")", find_word(planets, 5, "Mars"), 3);
CHECK("find_word(planets, \"Pluto\")", find_word(planets, 5, "Pluto"), -1);
HIDDEN();
const char *fruit[] = {"fig", "apple", "Avocado", "kiwi", "banana"};
CHECK("longest_word(fruit)", longest_word(fruit, 5), 2);
CHECK("count_starting_with ignores case", count_starting_with(fruit, 5, 'a'), 2);
CHECK("count_starting_with(fruit, 'z')", count_starting_with(fruit, 5, 'z'), 0);
CHECK("find_word is case-sensitive", find_word(fruit, 5, "Apple"), -1);
CHECK("find_word the last word", find_word(fruit, 5, "banana"), 4);
CHECK("longest_word of the first two", longest_word(fruit, 2), 1);
{
    char typed[10] = "kiwi";
    CHECK("find_word with a char array", find_word(fruit, 5, typed), 3);
}`,
 hints:['Keep the index of the best word so far. Compare <code>strlen(words[i])</code> with <code>strlen(words[best])</code>.','<code>tolower(words[i][0]) == tolower(letter)</code>','<code>strcmp(words[i], wanted) == 0</code> means the words match.'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

int longest_word(const char *words[], int count) {
    int best = 0;
    for (int i = 1; i < count; i++) {
        if (strlen(words[i]) > strlen(words[best])) {
            best = i;
        }
    }
    return best;
}

int count_starting_with(const char *words[], int count, char letter) {
    int total = 0;
    for (int i = 0; i < count; i++) {
        if (tolower(words[i][0]) == tolower(letter)) {
            total++;
        }
    }
    return total;
}

int find_word(const char *words[], int count, const char *wanted) {
    for (int i = 0; i < count; i++) {
        if (strcmp(words[i], wanted) == 0) {
            return i;
        }
    }
    return -1;
}`},

/* ======================= Structs and enums ======================= */
{id:'structs',unit:'structs',title:'Structs and typedef',topics:['struct','typedef','.','returning structs'],
 learn:[
  {p:'A <b>struct</b> groups several values, called <b>members</b>, into one new type. <code>typedef</code> gives the type a short name.'},
  {code:c`
#include <stdio.h>

typedef struct {
    char name[20];
    int age;
    double height;
} Person;

void print_person(Person person) {
    printf("%s, %d, %.2f m\n", person.name, person.age, person.height);
}

int main(void) {
    Person ada = {"Ada", 36, 1.65};
    Person grace = {.name = "Grace", .age = 85, .height = 1.68};
    ada.age++;
    print_person(ada);
    print_person(grace);
    return 0;
}`,output:'Ada, 37, 1.65 m\nGrace, 85, 1.68 m'},
  {list:['Reach a member with a dot: <code>ada.age</code>.','Initialise in order, <code>{"Ada", 36, 1.65}</code>, or by name with <b>designated initialisers</b>: <code>{.age = 85}</code>. Members you leave out are set to 0.','Structs are passed and returned <b>by value</b>: the function gets a copy. Assigning one struct to another (<code>Person copy = ada;</code>) copies every member, even arrays inside it.','You can’t compare structs with <code>==</code>. Compare the members you care about.']},
  {p:'Without <code>typedef</code> you’d write <code>struct Person</code> every time you used the type. Both styles are common.'},
  FUNCTION_NOTE
 ],
 task:'<p>Using the <code>Point</code> type in the starter code:</p><ul><li><code>Point make_point(double x, double y)</code> returns a point.</li><li><code>double distance(Point a, Point b)</code> returns the straight-line distance between two points.</li><li><code>Point midpoint(Point a, Point b)</code> returns the point halfway between them.</li></ul>',
 starter:c`
#include <stdio.h>
#include <math.h>

typedef struct {
    double x;
    double y;
} Point;

Point make_point(double x, double y) {
    Point point = {0, 0};
    return point;
}

double distance(Point a, Point b) {
    return 0;
}

Point midpoint(Point a, Point b) {
    Point point = {0, 0};
    return point;
}
`,
 tests:c`
Point p = make_point(3, 4);
CHECK("make_point(3, 4).x", p.x, 3.0);
CHECK("make_point(3, 4).y", p.y, 4.0);
Point origin = {0, 0};
CHECK("distance from (0, 0) to (3, 4)", distance(origin, p), 5.0);
Point middle = midpoint(origin, p);
CHECK("midpoint x", middle.x, 1.5);
CHECK("midpoint y", middle.y, 2.0);
HIDDEN();
Point a = make_point(-1, -1), b = make_point(2, 3);
CHECK("distance from (-1, -1) to (2, 3)", distance(a, b), 5.0);
CHECK("distance is the same both ways", distance(b, a), 5.0);
CHECK("distance to itself", distance(a, a), 0.0);
middle = midpoint(a, b);
CHECK("midpoint of (-1, -1) and (2, 3): x", middle.x, 0.5);
CHECK("midpoint of (-1, -1) and (2, 3): y", middle.y, 1.0);
CHECK("make_point(-2.5, 7).x", make_point(-2.5, 7).x, -2.5);`,
 hints:['<code>Point point = {x, y}; return point;</code> or <code>return (Point){x, y};</code>','Distance: <code>sqrt(dx * dx + dy * dy)</code> where <code>dx = b.x - a.x</code>.','Midpoint: the average of the x values and the average of the y values.'],
 solution:c`
#include <stdio.h>
#include <math.h>

typedef struct {
    double x;
    double y;
} Point;

Point make_point(double x, double y) {
    Point point = {x, y};
    return point;
}

double distance(Point a, Point b) {
    double dx = b.x - a.x;
    double dy = b.y - a.y;
    return sqrt(dx * dx + dy * dy);
}

Point midpoint(Point a, Point b) {
    Point point = {(a.x + b.x) / 2, (a.y + b.y) / 2};
    return point;
}`},

{id:'struct-pointers',unit:'structs',title:'Pointers to structs and arrays of structs',topics:['->','arrays of structs','const'],
 learn:[
  {p:'To let a function <b>change</b> a struct, pass a pointer to it. Then use the arrow <code>-&gt;</code> to reach a member through the pointer: <code>player-&gt;score</code> is short for <code>(*player).score</code>.'},
  {code:c`
#include <stdio.h>

typedef struct {
    char name[20];
    int score;
} Player;

void add_points(Player *player, int points) {
    player->score += points;
}

int main(void) {
    Player team[3] = {{"Ada", 10}, {"Alan", 25}, {"Grace", 18}};
    add_points(&team[0], 20);
    for (int i = 0; i < 3; i++) {
        printf("%-6s %d\n", team[i].name, team[i].score);
    }
    return 0;
}`,output:'Ada    30\nAlan   25\nGrace  18'},
  {list:['Use <code>.</code> on a struct and <code>-&gt;</code> on a pointer to a struct.','Passing a pointer also avoids copying a big struct. If the function only reads it, write <code>const Player *player</code> to promise you won’t change it.','An array of structs works like any other array: <code>team[1].score</code> is the second player’s score.']},
  FUNCTION_NOTE
 ],
 task:'<p>Using the <code>Player</code> type in the starter code:</p><ul><li><code>void add_points(Player *player, int points)</code> adds to the player’s score.</li><li><code>int best_player(const Player players[], int count)</code> returns the index of the highest score (the first if there’s a tie).</li><li><code>void rename_player(Player *player, const char *new_name)</code> changes the player’s name (it will fit).</li></ul>',
 starter:c`
#include <stdio.h>
#include <string.h>

typedef struct {
    char name[20];
    int score;
} Player;

void add_points(Player *player, int points) {

}

int best_player(const Player players[], int count) {
    return -1;
}

void rename_player(Player *player, const char *new_name) {

}
`,
 tests:c`
Player team[3] = {{"Ada", 10}, {"Alan", 25}, {"Grace", 18}};
add_points(&team[0], 5);
CHECK("add_points(&team[0], 5)", team[0].score, 15);
CHECK("best_player", best_player(team, 3), 1);
rename_player(&team[2], "Hopper");
CHECK("rename_player", team[2].name, "Hopper");
HIDDEN();
add_points(&team[0], 20);
CHECK("best_player after more points", best_player(team, 3), 0);
add_points(&team[1], 10);
CHECK("best_player with a tie", best_player(team, 3), 0);
CHECK("the other players are unchanged", team[2].score, 18);
add_points(&team[2], -30);
CHECK("negative points", team[2].score, -12);
CHECK("best_player of one", best_player(team + 2, 1), 0);
rename_player(&team[1], "Turing");
CHECK("rename_player again", team[1].name, "Turing");
CHECK("rename keeps the score", team[1].score, 35);`,
 hints:['<code>player-&gt;score += points;</code>','Keep the best index so far and compare <code>players[i].score</code> with <code>players[best].score</code>.','You can’t assign to an array, so use <code>strcpy(player-&gt;name, new_name);</code>'],
 solution:c`
#include <stdio.h>
#include <string.h>

typedef struct {
    char name[20];
    int score;
} Player;

void add_points(Player *player, int points) {
    player->score += points;
}

int best_player(const Player players[], int count) {
    int best = 0;
    for (int i = 1; i < count; i++) {
        if (players[i].score > players[best].score) {
            best = i;
        }
    }
    return best;
}

void rename_player(Player *player, const char *new_name) {
    strcpy(player->name, new_name);
}`},

{id:'enums-unions',unit:'structs',title:'Enums and unions',topics:['enum','switch on an enum','union'],
 learn:[
  {p:'An <b>enum</b> gives names to a set of whole-number options. It makes code far clearer than “magic numbers”.'},
  {code:c`
#include <stdio.h>

typedef enum { RED, AMBER, GREEN } Light;   // RED is 0, AMBER is 1, GREEN is 2

Light next_light(Light light) {
    switch (light) {
        case RED:   return GREEN;
        case GREEN: return AMBER;
        case AMBER: return RED;
    }
    return RED;
}

int main(void) {
    const char *names[] = {"red", "amber", "green"};
    Light light = RED;
    for (int i = 0; i < 4; i++) {
        printf("%s ", names[light]);
        light = next_light(light);
    }
    printf("\n");
    return 0;
}`,output:'red green amber red '},
  {list:['The names count up from 0, so they can index an array of descriptions.','You can choose the values: <code>enum { LOW = 1, HIGH = 10 };</code>','By tradition enum values are written in <code>UPPER_CASE</code>.']},
  {p:'A <b>union</b> looks like a struct, but its members share the <b>same</b> memory, so it holds only one of them at a time. It’s usually paired with an enum that records which one is in use, called a <b>tagged union</b>:'},
  {code:c`
typedef enum { CIRCLE, RECTANGLE } ShapeKind;

typedef struct {
    ShapeKind kind;
    union {
        double radius;                          // used when kind is CIRCLE
        struct { double width, height; } size;  // used when kind is RECTANGLE
    };
} Shape;

double area(Shape shape) {
    if (shape.kind == CIRCLE) {
        return 3.14159 * shape.radius * shape.radius;
    }
    return shape.size.width * shape.size.height;
}`},
  FUNCTION_NOTE
 ],
 task:'<p>Using the <code>Direction</code> enum in the starter code:</p><ul><li><code>Direction turn_right(Direction facing)</code>: NORTH → EAST → SOUTH → WEST → NORTH.</li><li><code>Direction turn_left(Direction facing)</code>: the other way.</li><li><code>const char *direction_name(Direction facing)</code> returns <code>"north"</code>, <code>"east"</code>, <code>"south"</code> or <code>"west"</code>.</li></ul>',
 starter:c`
#include <stdio.h>

typedef enum { NORTH, EAST, SOUTH, WEST } Direction;

Direction turn_right(Direction facing) {
    return NORTH;
}

Direction turn_left(Direction facing) {
    return NORTH;
}

const char *direction_name(Direction facing) {
    return "";
}
`,
 tests:c`
CHECK("turn_right(NORTH) is EAST", turn_right(NORTH), EAST);
CHECK("turn_right(WEST) is NORTH", turn_right(WEST), NORTH);
CHECK("turn_left(NORTH) is WEST", turn_left(NORTH), WEST);
CHECK("direction_name(SOUTH)", direction_name(SOUTH), "south");
HIDDEN();
CHECK("turn_right(EAST) is SOUTH", turn_right(EAST), SOUTH);
CHECK("turn_right(SOUTH) is WEST", turn_right(SOUTH), WEST);
CHECK("turn_left(EAST) is NORTH", turn_left(EAST), NORTH);
CHECK("turn_left(SOUTH) is EAST", turn_left(SOUTH), EAST);
CHECK("turn_left(WEST) is SOUTH", turn_left(WEST), SOUTH);
CHECK("direction_name(NORTH)", direction_name(NORTH), "north");
CHECK("direction_name(EAST)", direction_name(EAST), "east");
CHECK("direction_name(WEST)", direction_name(WEST), "west");
{
    Direction facing = NORTH;
    for (int i = 0; i < 7; i++) facing = turn_right(facing);
    CHECK("seven right turns", direction_name(facing), "west");
    facing = turn_left(turn_right(facing));
    CHECK("right then left", direction_name(facing), "west");
}`,
 hints:['The values are 0 to 3, so turning right is adding 1 and wrapping round: <code>(facing + 1) % 4</code>.','Turning left is adding 3 (the same as subtracting 1, without going negative).','For the names, an array of strings indexed by the enum works: <code>static const char *names[] = {"north", …};</code>'],
 solution:c`
#include <stdio.h>

typedef enum { NORTH, EAST, SOUTH, WEST } Direction;

Direction turn_right(Direction facing) {
    return (facing + 1) % 4;
}

Direction turn_left(Direction facing) {
    return (facing + 3) % 4;
}

const char *direction_name(Direction facing) {
    static const char *names[] = {"north", "east", "south", "west"};
    return names[facing];
}`},

/* ======================= Dynamic memory ======================= */
{id:'malloc',unit:'memory',title:'malloc and free',topics:['stack and heap','malloc','free','NULL checks'],
 learn:[
  {p:'Local variables live on the <b>stack</b>. They’re created when a function starts and destroyed when it returns, and their sizes are fixed when you write the code. For memory that must outlive a function, or whose size you only find out while running, ask for space on the <b>heap</b>:'},
  {code:c`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int count = 5;
    int *squares = malloc(count * sizeof(int));   // room for 5 ints
    if (squares == NULL) {
        printf("Out of memory\n");
        return 1;
    }
    for (int i = 0; i < count; i++) {
        squares[i] = i * i;        // use it just like an array
    }
    printf("%d\n", squares[4]);
    free(squares);                 // give it back
    return 0;
}`,output:'16'},
  {list:['<code>malloc(bytes)</code> from <code>&lt;stdlib.h&gt;</code> returns a pointer to that many bytes, or <code>NULL</code> if there’s no memory left. Always check.','Work out the bytes with <code>sizeof</code>: <code>count * sizeof(int)</code>, or <code>count * sizeof *squares</code>, which stays right if the type changes.','<code>calloc(count, size)</code> does the same but sets every byte to 0. <code>malloc</code>’s memory starts full of rubbish.','Every <code>malloc</code> needs exactly one <code>free</code>, once you’ve finished with the memory.']},
  {table:[['Mistake','Name','What C Lab says'],['never calling free','memory leak','lists the blocks never freed and where they were allocated'],['using memory after free','use after free','points to the line that freed it'],['calling free twice','double free','points to both frees'],['going past the end','heap buffer overflow','names the block and the index']]},
  {tip:'A function can return heap memory to its caller. The caller then owns it and is responsible for freeing it. Say so in a comment above the function.'},
  FUNCTION_NOTE
 ],
 task:'<p>Each function returns a new array on the heap. The tests free them.</p><ul><li><code>int *make_range(int count)</code> returns {1, 2, …, count}.</li><li><code>int *copy_array(const int numbers[], int length)</code> returns a copy.</li><li><code>int *join_arrays(const int first[], int first_length, const int second[], int second_length)</code> returns the first array’s values followed by the second’s.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>

int *make_range(int count) {
    return NULL;
}

int *copy_array(const int numbers[], int length) {
    return NULL;
}

int *join_arrays(const int first[], int first_length, const int second[], int second_length) {
    return NULL;
}
`,
 tests:c`
int *range = make_range(5);
CHECK_INTS("make_range(5)", range, 5, "1, 2, 3, 4, 5");
int original[] = {7, 8, 9};
int *copy = copy_array(original, 3);
CHECK_INTS("copy_array({7, 8, 9})", copy, 3, "7, 8, 9");
CHECK_TRUE("copy_array makes a new array", copy != original);
int *joined = join_arrays(range, 2, original, 3);
CHECK_INTS("join_arrays", joined, 5, "1, 2, 7, 8, 9");
free(range);
free(copy);
free(joined);
CHECK_NO_LEAKS("everything can be freed");
HIDDEN();
{
    int *one = make_range(1);
    CHECK_INTS("make_range(1)", one, 1, "1");
    free(one);
    int *big = make_range(1000);
    CHECK("make_range(1000) last value", big[999], 1000);
    int *big_copy = copy_array(big, 1000);
    big[0] = -1;
    CHECK("changing the original doesn't change the copy", big_copy[0], 1);
    int *both = join_arrays(big, 3, big_copy, 2);
    CHECK_INTS("join_arrays after a change", both, 5, "-1, 2, 3, 1, 2");
    int *right_only = join_arrays(big, 0, original, 3);
    CHECK_INTS("join_arrays with an empty first array", right_only, 3, "7, 8, 9");
    free(big);
    free(big_copy);
    free(both);
    free(right_only);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['<code>int *numbers = malloc(count * sizeof(int));</code> then fill it with a loop and <code>return numbers;</code>','For the copy, allocate <code>length</code> ints and copy each value (or use <code>memcpy</code> from <code>&lt;string.h&gt;</code>).','join_arrays needs <code>first_length + second_length</code> ints. Copy the second array starting at index <code>first_length</code>.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

int *make_range(int count) {
    int *numbers = malloc(count * sizeof(int));
    if (numbers == NULL) {
        return NULL;
    }
    for (int i = 0; i < count; i++) {
        numbers[i] = i + 1;
    }
    return numbers;
}

int *copy_array(const int numbers[], int length) {
    int *copy = malloc(length * sizeof(int));
    if (copy == NULL) {
        return NULL;
    }
    for (int i = 0; i < length; i++) {
        copy[i] = numbers[i];
    }
    return copy;
}

int *join_arrays(const int first[], int first_length, const int second[], int second_length) {
    int *joined = malloc((first_length + second_length) * sizeof(int));
    if (joined == NULL) {
        return NULL;
    }
    for (int i = 0; i < first_length; i++) {
        joined[i] = first[i];
    }
    for (int i = 0; i < second_length; i++) {
        joined[first_length + i] = second[i];
    }
    return joined;
}`},

{id:'heap-strings',unit:'memory',title:'Strings on the heap',topics:['strlen + 1','strdup','building strings'],
 learn:[
  {p:'A function that makes a new string of unknown length has to put it on the heap, and the caller must free it later. The key is to allocate <b>one more byte than the length</b>, for the <code>\\0</code>:'},
  {code:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *make_title(const char *name) {
    const char *prefix = "Dr ";
    char *title = malloc(strlen(prefix) + strlen(name) + 1);   // + 1 for '\0'
    if (title == NULL) {
        return NULL;
    }
    strcpy(title, prefix);
    strcat(title, name);
    return title;          // the caller must free this
}

int main(void) {
    char *title = make_title("Who");
    printf("%s\n", title);
    free(title);
    return 0;
}`,output:'Dr Who'},
  {warn:'Forgetting the <code>+ 1</code> is the most common heap bug in C: the <code>\\0</code> is written one byte past the end of the block. Real C usually carries on as if nothing happened, until something else breaks much later. C Lab stops at the exact line.'},
  {p:'Copying a string onto the heap is so common that C23 added <code>strdup(text)</code>, which does it for you. Here you’ll write your own.'},
  FUNCTION_NOTE
 ],
 task:'<p>Each function returns a new string on the heap. The tests free them.</p><ul><li><code>char *duplicate(const char *text)</code> returns a copy of text.</li><li><code>char *join_with_space(const char *first, const char *second)</code> returns <code>"first second"</code>.</li><li><code>char *repeat_text(const char *text, int times)</code> returns text repeated <code>times</code> times. <code>repeat_text("ab", 3)</code> is <code>"ababab"</code>, and 0 times gives <code>""</code>.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *duplicate(const char *text) {
    return NULL;
}

char *join_with_space(const char *first, const char *second) {
    return NULL;
}

char *repeat_text(const char *text, int times) {
    return NULL;
}
`,
 tests:c`
char *copy = duplicate("hello");
CHECK("duplicate(\"hello\")", copy, "hello");
char *joined = join_with_space("Ada", "Lovelace");
CHECK("join_with_space(\"Ada\", \"Lovelace\")", joined, "Ada Lovelace");
char *repeated = repeat_text("ab", 3);
CHECK("repeat_text(\"ab\", 3)", repeated, "ababab");
free(copy);
free(joined);
free(repeated);
CHECK_NO_LEAKS("everything can be freed");
HIDDEN();
{
    char original[] = "change me";
    char *copy = duplicate(original);
    original[0] = 'X';
    CHECK("the copy is separate", copy, "change me");
    char *empty = duplicate("");
    CHECK("duplicate(\"\")", empty, "");
    char *nothing = repeat_text("abc", 0);
    CHECK("repeat_text(\"abc\", 0)", nothing, "");
    char *once = repeat_text("x", 1);
    CHECK("repeat_text(\"x\", 1)", once, "x");
    char *many = repeat_text("-", 50);
    CHECK("repeat_text(\"-\", 50) has 50 characters", (int)strlen(many), 50);
    char *spaced = join_with_space("", "end");
    CHECK("join_with_space(\"\", \"end\")", spaced, " end");
    free(copy);
    free(empty);
    free(nothing);
    free(once);
    free(many);
    free(spaced);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['<code>char *copy = malloc(strlen(text) + 1);</code> then <code>strcpy(copy, text);</code>','For join_with_space you need both lengths, plus 1 for the space and 1 for the <code>\\0</code>.','For repeat_text, allocate <code>strlen(text) * times + 1</code> bytes, set the first byte to <code>\'\\0\'</code>, then <code>strcat</code> in a loop.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *duplicate(const char *text) {
    char *copy = malloc(strlen(text) + 1);
    if (copy == NULL) {
        return NULL;
    }
    strcpy(copy, text);
    return copy;
}

char *join_with_space(const char *first, const char *second) {
    char *joined = malloc(strlen(first) + 1 + strlen(second) + 1);
    if (joined == NULL) {
        return NULL;
    }
    strcpy(joined, first);
    strcat(joined, " ");
    strcat(joined, second);
    return joined;
}

char *repeat_text(const char *text, int times) {
    size_t length = strlen(text);
    char *result = malloc(length * times + 1);
    if (result == NULL) {
        return NULL;
    }
    result[0] = '\0';
    for (int i = 0; i < times; i++) {
        strcat(result, text);
    }
    return result;
}`},

{id:'realloc',unit:'memory',title:'Growing arrays with realloc',topics:['realloc','capacity','dynamic arrays'],
 learn:[
  {p:'An array can’t grow, but heap memory can be <b>reallocated</b>. <code>realloc(pointer, new_bytes)</code> gives you a bigger (or smaller) block with the old contents copied in. It may move the block, so always use the pointer it returns.'},
  {code:c`
int *bigger = realloc(numbers, new_capacity * sizeof(int));
if (bigger == NULL) {
    // the old block is still there and still yours: free it or keep using it
} else {
    numbers = bigger;
}`},
  {p:'A <b>dynamic array</b> keeps track of how many items it holds (its <b>length</b>) and how many it has room for (its <b>capacity</b>). When it’s full, it <b>doubles</b> its capacity. Doubling means adding a million items only needs about 20 reallocations, rather than a million.'},
  {table:[['Pushes so far','Length','Capacity'],['0','0','0'],['1','1','4'],['4','4','4'],['5','5','8'],['9','9','16']]},
  {warn:'<code>numbers = realloc(numbers, …)</code> loses the original block if realloc fails, because <code>numbers</code> is overwritten with <code>NULL</code>. Use a separate variable as above.'},
  {tip:'<code>realloc(NULL, bytes)</code> works just like <code>malloc(bytes)</code>, so an empty dynamic array can start with <code>items = NULL</code>.'},
  FUNCTION_NOTE
 ],
 task:'<p>Write a dynamic array of ints using the <code>IntList</code> type in the starter code:</p><ul><li><code>void list_init(IntList *list)</code>: an empty list with <code>items</code> NULL and capacity 0.</li><li><code>bool list_push(IntList *list, int value)</code> adds a value at the end and returns <code>true</code>, or <code>false</code> if memory ran out. When full, grow the capacity to 4 if it was 0, otherwise double it.</li><li><code>void list_free(IntList *list)</code> frees the memory and makes the list empty again.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct {
    int *items;
    int length;
    int capacity;
} IntList;

void list_init(IntList *list) {

}

bool list_push(IntList *list, int value) {
    return false;
}

void list_free(IntList *list) {

}
`,
 tests:c`
IntList list;
list_init(&list);
CHECK("a new list has length 0", list.length, 0);
CHECK("a new list has capacity 0", list.capacity, 0);
CHECK_TRUE("list_push(&list, 10) returns true", list_push(&list, 10));
CHECK("length after one push", list.length, 1);
CHECK("capacity after one push", list.capacity, 4);
for (int i = 2; i <= 5; i++) list_push(&list, i * 10);
CHECK_INTS("items after five pushes", list.items, 5, "10, 20, 30, 40, 50");
CHECK("capacity after five pushes", list.capacity, 8);
list_free(&list);
CHECK_TRUE("list_free sets items to NULL", list.items == NULL);
CHECK_NO_LEAKS("list_free frees the memory");
HIDDEN();
{
    IntList big;
    list_init(&big);
    for (int i = 0; i < 1000; i++) list_push(&big, i * i);
    CHECK("length after 1000 pushes", big.length, 1000);
    CHECK("capacity after 1000 pushes", big.capacity, 1024);
    CHECK("item 999", big.items[999], 998001);
    CHECK("item 0", big.items[0], 0);
    list_free(&big);
    CHECK("length after list_free", big.length, 0);
    CHECK("capacity after list_free", big.capacity, 0);
    list_push(&big, 7);
    CHECK("a freed list can be used again", big.items[0], 7);
    list_free(&big);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['list_init sets <code>list-&gt;items = NULL;</code> and the two counts to 0.','In list_push, if <code>list-&gt;length == list-&gt;capacity</code>, work out the new capacity, <code>realloc</code> into a temporary pointer, and return <code>false</code> if it’s NULL.','Then <code>list-&gt;items[list-&gt;length] = value; list-&gt;length++;</code>'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct {
    int *items;
    int length;
    int capacity;
} IntList;

void list_init(IntList *list) {
    list->items = NULL;
    list->length = 0;
    list->capacity = 0;
}

bool list_push(IntList *list, int value) {
    if (list->length == list->capacity) {
        int new_capacity = list->capacity == 0 ? 4 : list->capacity * 2;
        int *bigger = realloc(list->items, new_capacity * sizeof(int));
        if (bigger == NULL) {
            return false;
        }
        list->items = bigger;
        list->capacity = new_capacity;
    }
    list->items[list->length] = value;
    list->length++;
    return true;
}

void list_free(IntList *list) {
    free(list->items);
    list_init(list);
}`},

{id:'memory-bugs',unit:'memory',title:'Finding memory bugs',topics:['debugging','dangling pointers','use after free','off by one'],
 learn:[
  {p:'Memory bugs are what make C hard. The worst part is that real C rarely stops when one happens: the program carries on with corrupted memory and fails later, somewhere else, or only on another computer. C Lab checks every memory access, so it can stop at the exact line and explain.'},
  {table:[['Bug','Looks like','Fix'],['Off by one','<code>malloc(strlen(s))</code>','<code>malloc(strlen(s) + 1)</code>'],['Dangling pointer','<code>int result[10]; … return result;</code>','<code>malloc</code> the array, or let the caller pass one in'],['Use after free','<code>free(p); total += p[0];</code>','finish using memory before freeing it'],['Leak','<code>p = malloc(…); p = malloc(…);</code>','free the first block before losing its pointer'],['Freeing in the wrong order','<code>free(list); free(list[0]);</code>','free the parts first, then the container']]},
  {p:'Read C Lab’s message carefully: it names the variable or block, says what went wrong, and gives the line. For use after free and leaks it also says where the memory was allocated or freed.'},
  {tip:'On a real computer, the tools that do this job are <b>Valgrind</b> and <b>AddressSanitizer</b> (compile with <code>gcc -fsanitize=address</code>). Professional C programmers use them all the time.'},
  FUNCTION_NOTE
 ],
 task:'<p>The starter code has four functions, and each one has a memory bug. Run the tests, read C Lab’s messages, and fix them.</p><ul><li><code>char *shout(const char *text)</code> returns a new string: the text in upper case followed by <code>!</code>.</li><li><code>int *first_squares(int count)</code> returns a new array {0, 1, 4, 9, …}.</li><li><code>int sum_and_free(int *numbers, int count)</code> adds up a heap array, frees it, and returns the total.</li><li><code>void free_words(char **words, int count)</code> frees an array of heap strings, and the array itself.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

char *shout(const char *text) {
    size_t length = strlen(text);
    char *result = malloc(length);
    for (size_t i = 0; i < length; i++) {
        result[i] = toupper(text[i]);
    }
    result[length] = '!';
    result[length + 1] = '\0';
    return result;
}

int *first_squares(int count) {
    int squares[100];
    for (int i = 0; i < count; i++) {
        squares[i] = i * i;
    }
    return squares;
}

int sum_and_free(int *numbers, int count) {
    free(numbers);
    int total = 0;
    for (int i = 0; i < count; i++) {
        total += numbers[i];
    }
    return total;
}

void free_words(char **words, int count) {
    free(words);
    for (int i = 0; i < count; i++) {
        free(words[i]);
    }
}
`,
 tests:c`
char *loud = shout("hello");
CHECK("shout(\"hello\")", loud, "HELLO!");
free(loud);
int *squares = first_squares(5);
CHECK_INTS("first_squares(5)", squares, 5, "0, 1, 4, 9, 16");
free(squares);
int *numbers = malloc(3 * sizeof(int));
numbers[0] = 4; numbers[1] = 5; numbers[2] = 6;
CHECK("sum_and_free({4, 5, 6})", sum_and_free(numbers, 3), 15);
char **words = malloc(2 * sizeof(char *));
words[0] = malloc(4); strcpy(words[0], "one");
words[1] = malloc(4); strcpy(words[1], "two");
free_words(words, 2);
CHECK_NO_LEAKS("everything is freed");
HIDDEN();
{
    char *empty = shout("");
    CHECK("shout(\"\")", empty, "!");
    free(empty);
    char *sentence = shout("Stop, now");
    CHECK("shout(\"Stop, now\")", sentence, "STOP, NOW!");
    free(sentence);
    int *one = first_squares(1);
    CHECK_INTS("first_squares(1)", one, 1, "0");
    int *many = first_squares(200);
    CHECK("first_squares(200) last value", many[199], 39601);
    free(one);
    free(many);
    int *single = malloc(sizeof(int));
    *single = -9;
    CHECK("sum_and_free({-9})", sum_and_free(single, 1), -9);
    char **none = malloc(sizeof(char *));
    free_words(none, 0);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['shout writes the <code>!</code> and the <code>\\0</code> after the letters, so it needs <code>length + 2</code> bytes.','first_squares returns the address of a local array, which vanishes when it returns. Allocate the array with <code>malloc(count * sizeof(int))</code>. That also removes the 100-item limit.','sum_and_free and free_words both free memory and then use it. Move the <code>free</code> so it happens last.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

char *shout(const char *text) {
    size_t length = strlen(text);
    char *result = malloc(length + 2);
    if (result == NULL) {
        return NULL;
    }
    for (size_t i = 0; i < length; i++) {
        result[i] = toupper(text[i]);
    }
    result[length] = '!';
    result[length + 1] = '\0';
    return result;
}

int *first_squares(int count) {
    int *squares = malloc(count * sizeof(int));
    if (squares == NULL) {
        return NULL;
    }
    for (int i = 0; i < count; i++) {
        squares[i] = i * i;
    }
    return squares;
}

int sum_and_free(int *numbers, int count) {
    int total = 0;
    for (int i = 0; i < count; i++) {
        total += numbers[i];
    }
    free(numbers);
    return total;
}

void free_words(char **words, int count) {
    for (int i = 0; i < count; i++) {
        free(words[i]);
    }
    free(words);
}`},

/* ======================= Data structures ======================= */
{id:'linked-lists',unit:'structures',title:'Linked lists',topics:['struct Node','next pointers','traversal','freeing a list'],
 learn:[
  {p:'A <b>linked list</b> is a chain of <b>nodes</b>. Each node holds a value and a pointer to the next node. The last node’s pointer is <code>NULL</code>. You keep a pointer to the first node, called the <b>head</b>.'},
  {memory:[{name:'head',value:'→',pointer:true},{name:'node',value:'3 | →'},{name:'node',value:'7 | →'},{name:'node',value:'1 | NULL'}],caption:'A list holding 3, 7, 1',note:'Unlike an array, the nodes can be anywhere in memory. Adding to the front is instant: no values need to move.'},
  {code:c`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;     // the struct needs its own name to point to itself
} Node;

Node *push_front(Node *head, int value) {
    Node *node = malloc(sizeof(Node));
    node->value = value;
    node->next = head;     // the new node points to the old first node
    return node;           // and becomes the new head
}

int main(void) {
    Node *head = NULL;     // an empty list
    head = push_front(head, 1);
    head = push_front(head, 7);
    head = push_front(head, 3);

    for (Node *current = head; current != NULL; current = current->next) {
        printf("%d ", current->value);
    }
    printf("\n");

    while (head != NULL) {             // free every node
        Node *next = head->next;       // remember the next one first!
        free(head);
        head = next;
    }
    return 0;
}`,output:'3 7 1 '},
  {list:['The loop <code>for (Node *current = head; current != NULL; current = current-&gt;next)</code> visits every node. You’ll write it a lot.','To free a list, save <code>next</code> <i>before</i> freeing a node: after <code>free(head)</code>, <code>head-&gt;next</code> is a use after free.','An empty list is just <code>NULL</code>, so check for it.']},
  FUNCTION_NOTE
 ],
 task:'<p>Using the <code>Node</code> type in the starter code:</p><ul><li><code>Node *push_front(Node *head, int value)</code> adds a node at the front and returns the new head.</li><li><code>int list_length(const Node *head)</code> counts the nodes.</li><li><code>int list_sum(const Node *head)</code> adds up the values.</li><li><code>void free_list(Node *head)</code> frees every node.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

Node *push_front(Node *head, int value) {
    return head;
}

int list_length(const Node *head) {
    return 0;
}

int list_sum(const Node *head) {
    return 0;
}

void free_list(Node *head) {

}
`,
 tests:c`
Node *head = NULL;
CHECK("list_length of an empty list", list_length(head), 0);
head = push_front(head, 1);
head = push_front(head, 7);
head = push_front(head, 3);
CHECK("head value after pushing 1, 7, 3", head->value, 3);
CHECK("second value", head->next->value, 7);
CHECK_TRUE("the last node's next is NULL", head->next->next->next == NULL);
CHECK("list_length", list_length(head), 3);
CHECK("list_sum", list_sum(head), 11);
free_list(head);
CHECK_NO_LEAKS("free_list frees every node");
HIDDEN();
{
    Node *list = NULL;
    CHECK("list_sum of an empty list", list_sum(list), 0);
    free_list(list);
    for (int i = 1; i <= 100; i++) list = push_front(list, i);
    CHECK("list_length of 100", list_length(list), 100);
    CHECK("list_sum of 1 to 100", list_sum(list), 5050);
    CHECK("the head is the last value pushed", list->value, 100);
    free_list(list);
    list = push_front(NULL, -5);
    CHECK("one node", list_sum(list), -5);
    free_list(list);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['push_front: <code>malloc</code> a node, set its <code>value</code>, point its <code>next</code> at the old head, and return it.','length and sum use the loop from the notes.','free_list: <code>while (head != NULL) { Node *next = head-&gt;next; free(head); head = next; }</code>'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

Node *push_front(Node *head, int value) {
    Node *node = malloc(sizeof(Node));
    if (node == NULL) {
        return head;
    }
    node->value = value;
    node->next = head;
    return node;
}

int list_length(const Node *head) {
    int count = 0;
    for (const Node *current = head; current != NULL; current = current->next) {
        count++;
    }
    return count;
}

int list_sum(const Node *head) {
    int total = 0;
    for (const Node *current = head; current != NULL; current = current->next) {
        total += current->value;
    }
    return total;
}

void free_list(Node *head) {
    while (head != NULL) {
        Node *next = head->next;
        free(head);
        head = next;
    }
}`},

{id:'linked-lists-2',unit:'structures',title:'Changing linked lists',topics:['Node **','append','remove','reverse'],
 learn:[
  {p:'Some changes affect the head itself: adding to an empty list, or removing the first node. A function can only change the caller’s head pointer if it gets the head pointer’s <b>address</b>: a <b>pointer to a pointer</b>, <code>Node **head</code>.'},
  {code:c`
void push_front(Node **head, int value) {
    Node *node = malloc(sizeof(Node));
    node->value = value;
    node->next = *head;   // *head is the caller's head pointer
    *head = node;         // so this changes it
}

Node *list = NULL;
push_front(&list, 5);     // pass the address of the head`},
  {p:'To remove a node, make the pointer that points to it skip over it, then free it. Using a <code>Node **</code> that walks along the list means the head needs no special case:'},
  {code:c`
void remove_first(Node **head) {
    if (*head != NULL) {
        Node *old = *head;
        *head = old->next;
        free(old);
    }
}

// Walk a Node ** along the list: link points at the pointer we may change.
for (Node **link = head; *link != NULL; link = &(*link)->next) {
    // *link is the current node
}`},
  {tip:'To reverse a list, walk along it turning each <code>next</code> pointer round to point backwards. You need three pointers: the previous node, the current node and the next node.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>void append(Node **head, int value)</code> adds a node at the <b>end</b>.</li><li><code>bool remove_value(Node **head, int value)</code> removes and frees the first node holding <code>value</code>, returning <code>true</code>, or returns <code>false</code> if there isn’t one.</li><li><code>Node *reverse_list(Node *head)</code> reverses the list by changing its pointers (don’t allocate any nodes) and returns the new head.</li></ul><p><code>free_list</code> is written for you.</p>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

void free_list(Node *head) {
    while (head != NULL) {
        Node *next = head->next;
        free(head);
        head = next;
    }
}

void append(Node **head, int value) {

}

bool remove_value(Node **head, int value) {
    return false;
}

Node *reverse_list(Node *head) {
    return head;
}
`,
 tests:c`
Node *list = NULL;
append(&list, 1);
append(&list, 2);
append(&list, 3);
CHECK("first value after appending 1, 2, 3", list->value, 1);
CHECK("last value", list->next->next->value, 3);
CHECK_TRUE("remove_value(&list, 2)", remove_value(&list, 2));
CHECK("after removing 2, the second value is 3", list->next->value, 3);
CHECK_FALSE("remove_value(&list, 9)", remove_value(&list, 9));
list = reverse_list(list);
CHECK("after reversing, the head is 3", list->value, 3);
CHECK("then 1", list->next->value, 1);
free_list(list);
CHECK_NO_LEAKS("no leaks");
HIDDEN();
{
    Node *numbers = NULL;
    for (int i = 1; i <= 5; i++) append(&numbers, i * 10);
    CHECK_TRUE("remove the head", remove_value(&numbers, 10));
    CHECK("new head", numbers->value, 20);
    CHECK_TRUE("remove the tail", remove_value(&numbers, 50));
    CHECK_TRUE("the list now ends at 40", numbers->next->next->next == NULL);
    numbers = reverse_list(numbers);
    CHECK("reversed head", numbers->value, 40);
    CHECK("reversed middle", numbers->next->value, 30);
    CHECK("reversed tail", numbers->next->next->value, 20);
    CHECK_TRUE("reversed tail's next is NULL", numbers->next->next->next == NULL);
    CHECK_TRUE("remove_value removes only the first match", remove_value(&numbers, 30));
    append(&numbers, 20);
    CHECK_TRUE("duplicates: remove one 20", remove_value(&numbers, 20));
    CHECK("the other 20 is still there", numbers->next->value, 20);
    free_list(numbers);
    Node *empty = NULL;
    CHECK_FALSE("remove from an empty list", remove_value(&empty, 1));
    CHECK_TRUE("reverse an empty list", reverse_list(empty) == NULL);
    append(&empty, 8);
    CHECK_TRUE("remove the only node", remove_value(&empty, 8));
    CHECK_TRUE("the list is empty again", empty == NULL);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['append: if <code>*head == NULL</code>, the new node becomes the head. Otherwise walk to the last node and set its <code>next</code>. (Or walk a <code>Node **link</code> until <code>*link == NULL</code> and set <code>*link</code>.)','remove_value: walk <code>Node **link</code> as in the notes. When <code>(*link)-&gt;value == value</code>, save the node, set <code>*link = node-&gt;next</code>, free it and return true.','reverse: <code>Node *previous = NULL;</code> then for each node, save <code>next</code>, set <code>current-&gt;next = previous</code>, and move both pointers on. Return <code>previous</code>.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

void free_list(Node *head) {
    while (head != NULL) {
        Node *next = head->next;
        free(head);
        head = next;
    }
}

void append(Node **head, int value) {
    Node *node = malloc(sizeof(Node));
    if (node == NULL) {
        return;
    }
    node->value = value;
    node->next = NULL;
    Node **link = head;
    while (*link != NULL) {
        link = &(*link)->next;
    }
    *link = node;
}

bool remove_value(Node **head, int value) {
    for (Node **link = head; *link != NULL; link = &(*link)->next) {
        if ((*link)->value == value) {
            Node *found = *link;
            *link = found->next;
            free(found);
            return true;
        }
    }
    return false;
}

Node *reverse_list(Node *head) {
    Node *previous = NULL;
    Node *current = head;
    while (current != NULL) {
        Node *next = current->next;
        current->next = previous;
        previous = current;
        current = next;
    }
    return previous;
}`},

{id:'stacks-queues',unit:'structures',title:'Stacks and queues',topics:['push','pop','LIFO','circular queue'],
 learn:[
  {p:'A <b>stack</b> is last in, first out (LIFO), like a pile of plates: you <b>push</b> onto the top and <b>pop</b> from the top. A <b>queue</b> is first in, first out (FIFO), like a real queue.'},
  {p:'A stack is easy to build from an array and a count of how many items it holds:'},
  {code:c`
#define STACK_SIZE 100

typedef struct {
    int items[STACK_SIZE];
    int count;              // also the index of the next free slot
} Stack;

bool push(Stack *stack, int value) {
    if (stack->count == STACK_SIZE) {
        return false;       // full: "stack overflow"
    }
    stack->items[stack->count] = value;
    stack->count++;
    return true;
}`},
  {p:'A queue in an array uses a <b>circular buffer</b>: the front and back indexes wrap round to 0 when they reach the end, using <code>% QUEUE_SIZE</code>, so space freed at the front is reused.'},
  {code:c`
typedef struct {
    int items[QUEUE_SIZE];
    int front;     // index of the first item
    int count;     // how many items there are
} Queue;

// the back of the queue is at (front + count) % QUEUE_SIZE`},
  {p:'Stacks are everywhere: the call stack, undo buttons, and checking brackets. For brackets, push every opening bracket; at each closing bracket, pop and check it matches. At the end, the stack must be empty.'},
  {tip:'A function that might fail and also needs to give back a value often returns <code>bool</code> for success and writes the value through a pointer: <code>bool pop(Stack *stack, int *value)</code>.'},
  FUNCTION_NOTE
 ],
 task:'<p>Using the <code>Stack</code> type in the starter code:</p><ul><li><code>void stack_init(Stack *stack)</code> makes an empty stack.</li><li><code>bool push(Stack *stack, char value)</code> returns false if the stack is full.</li><li><code>bool pop(Stack *stack, char *value)</code> stores the top value and removes it, or returns false if the stack is empty.</li><li><code>bool brackets_balanced(const char *text)</code> checks that every <code>( [ {</code> in the text is closed by the matching <code>) ] }</code> in the right order. Other characters don’t matter.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>

#define STACK_SIZE 100

typedef struct {
    char items[STACK_SIZE];
    int count;
} Stack;

void stack_init(Stack *stack) {

}

bool push(Stack *stack, char value) {
    return false;
}

bool pop(Stack *stack, char *value) {
    return false;
}

bool brackets_balanced(const char *text) {
    return false;
}
`,
 tests:c`
Stack stack;
stack_init(&stack);
char top = 0;
CHECK_FALSE("pop from an empty stack", pop(&stack, &top));
push(&stack, 'a');
push(&stack, 'b');
CHECK_TRUE("pop returns true", pop(&stack, &top));
CHECK("the last value pushed comes out first", top, 'b');
pop(&stack, &top);
CHECK("then the first", top, 'a');
CHECK_TRUE("brackets_balanced(\"(a[b]{c})\")", brackets_balanced("(a[b]{c})"));
CHECK_FALSE("brackets_balanced(\"(]\")", brackets_balanced("(]"));
CHECK_FALSE("brackets_balanced(\"((\")", brackets_balanced("(("));
HIDDEN();
{
    Stack full;
    stack_init(&full);
    bool all_pushed = true;
    for (int i = 0; i < 100; i++) if (!push(&full, 'x')) all_pushed = false;
    CHECK_TRUE("100 pushes fit", all_pushed);
    CHECK_FALSE("the 101st push fails", push(&full, 'y'));
    char last = 0;
    pop(&full, &last);
    CHECK("pop after a failed push", last, 'x');
    CHECK_TRUE("brackets_balanced(\"\")", brackets_balanced(""));
    CHECK_TRUE("brackets_balanced(\"no brackets\")", brackets_balanced("no brackets"));
    CHECK_FALSE("brackets_balanced(\")(\")", brackets_balanced(")("));
    CHECK_FALSE("brackets_balanced(\"([)]\")", brackets_balanced("([)]"));
    CHECK_TRUE("brackets_balanced(\"int main(void) { return a[0]; }\")", brackets_balanced("int main(void) { return a[0]; }"));
    CHECK_FALSE("brackets_balanced(\"{[()]}}\")", brackets_balanced("{[()]}}"));
    CHECK_TRUE("brackets_balanced(\"{{{{[[[(())]]]}}}}\")", brackets_balanced("{{{{[[[(())]]]}}}}"));
}`,
 hints:['stack_init sets <code>count</code> to 0. pop: if count is 0 return false; otherwise <code>stack-&gt;count--; *value = stack-&gt;items[stack-&gt;count];</code>','In brackets_balanced, make a local <code>Stack</code>. Push each opening bracket. For a closing bracket, pop (fail if empty) and check the popped bracket is its partner.','At the end, the text is balanced only if the stack is empty.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

#define STACK_SIZE 100

typedef struct {
    char items[STACK_SIZE];
    int count;
} Stack;

void stack_init(Stack *stack) {
    stack->count = 0;
}

bool push(Stack *stack, char value) {
    if (stack->count == STACK_SIZE) {
        return false;
    }
    stack->items[stack->count] = value;
    stack->count++;
    return true;
}

bool pop(Stack *stack, char *value) {
    if (stack->count == 0) {
        return false;
    }
    stack->count--;
    *value = stack->items[stack->count];
    return true;
}

bool brackets_balanced(const char *text) {
    Stack open_brackets;
    stack_init(&open_brackets);
    for (int i = 0; text[i] != '\0'; i++) {
        char letter = text[i];
        if (letter == '(' || letter == '[' || letter == '{') {
            if (!push(&open_brackets, letter)) {
                return false;
            }
        } else if (letter == ')' || letter == ']' || letter == '}') {
            char opening;
            if (!pop(&open_brackets, &opening)) {
                return false;
            }
            if ((letter == ')' && opening != '(') || (letter == ']' && opening != '[') || (letter == '}' && opening != '{')) {
                return false;
            }
        }
    }
    return open_brackets.count == 0;
}`},

{id:'binary-trees',unit:'structures',title:'Binary search trees',topics:['tree nodes','insert','search','in-order traversal'],
 learn:[
  {p:'A <b>binary tree</b> is made of nodes that each have up to two children, <b>left</b> and <b>right</b>. In a <b>binary search tree</b> (BST), everything in a node’s left subtree is smaller than it, and everything in its right subtree is bigger. So searching only follows one path down, like a binary search.'},
  {code:c`
typedef struct TreeNode {
    int value;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *insert(TreeNode *root, int value) {
    if (root == NULL) {                      // found the empty spot
        TreeNode *node = malloc(sizeof(TreeNode));
        node->value = value;
        node->left = node->right = NULL;
        return node;
    }
    if (value < root->value) {
        root->left = insert(root->left, value);
    } else if (value > root->value) {
        root->right = insert(root->right, value);
    }                                        // equal: already there
    return root;
}`},
  {p:'Trees are naturally recursive: a tree is a node with two smaller trees under it. Most tree functions look like this: handle the empty tree (<code>NULL</code>), then deal with the node and call yourself on each side.'},
  {list:['<b>In-order traversal</b>: left subtree, then the node, then the right subtree. For a BST it visits the values in sorted order.','<b>Height</b>: the number of nodes on the longest path from the root down. An empty tree has height 0.','<b>Freeing</b>: free both subtrees first, then the node (a <b>post-order</b> traversal).']},
  FUNCTION_NOTE
 ],
 task:'<p>Using the <code>TreeNode</code> type and the <code>insert</code> function in the starter code:</p><ul><li><code>bool contains(const TreeNode *root, int value)</code> searches the tree.</li><li><code>int tree_height(const TreeNode *root)</code> returns the height.</li><li><code>void print_in_order(const TreeNode *root)</code> prints the values in order, each followed by a space.</li><li><code>void free_tree(TreeNode *root)</code> frees every node.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct TreeNode {
    int value;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *insert(TreeNode *root, int value) {
    if (root == NULL) {
        TreeNode *node = malloc(sizeof(TreeNode));
        node->value = value;
        node->left = NULL;
        node->right = NULL;
        return node;
    }
    if (value < root->value) {
        root->left = insert(root->left, value);
    } else if (value > root->value) {
        root->right = insert(root->right, value);
    }
    return root;
}

bool contains(const TreeNode *root, int value) {
    return false;
}

int tree_height(const TreeNode *root) {
    return 0;
}

void print_in_order(const TreeNode *root) {

}

void free_tree(TreeNode *root) {

}
`,
 tests:c`
TreeNode *root = NULL;
int values[] = {50, 30, 70, 20, 40, 60, 80};
for (int i = 0; i < 7; i++) root = insert(root, values[i]);
CHECK_TRUE("contains(root, 40)", contains(root, 40));
CHECK_FALSE("contains(root, 45)", contains(root, 45));
CHECK("tree_height of a full tree of 7", tree_height(root), 3);
CHECK_PRINTS("print_in_order", print_in_order(root), "20 30 40 50 60 70 80 ");
free_tree(root);
CHECK_NO_LEAKS("free_tree frees every node");
HIDDEN();
{
    TreeNode *empty = NULL;
    CHECK_FALSE("contains in an empty tree", contains(empty, 1));
    CHECK("tree_height of an empty tree", tree_height(empty), 0);
    CHECK_PRINTS("print_in_order of an empty tree", print_in_order(empty), "");
    free_tree(empty);
    TreeNode *line = NULL;
    for (int i = 1; i <= 10; i++) line = insert(line, i);
    CHECK("tree_height when inserting in order", tree_height(line), 10);
    CHECK_TRUE("contains(line, 10)", contains(line, 10));
    CHECK_TRUE("contains(line, 1)", contains(line, 1));
    CHECK_FALSE("contains(line, 11)", contains(line, 11));
    free_tree(line);
    TreeNode *mixed = NULL;
    int more[] = {8, 3, 10, 1, 6, 14, 4, 7, 13, 6};
    for (int i = 0; i < 10; i++) mixed = insert(mixed, more[i]);
    CHECK_PRINTS("print_in_order skips duplicates", print_in_order(mixed), "1 3 4 6 7 8 10 13 14 ");
    CHECK("tree_height", tree_height(mixed), 4);
    free_tree(mixed);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['contains: if root is NULL, false. If the value matches, true. Otherwise search left or right, depending on whether the value is smaller.','tree_height: an empty tree is 0; otherwise 1 + the larger of the two subtrees’ heights.','print_in_order: print the left subtree, then <code>printf("%d ", root-&gt;value)</code>, then the right subtree. free_tree: free both subtrees, then the node.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct TreeNode {
    int value;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *insert(TreeNode *root, int value) {
    if (root == NULL) {
        TreeNode *node = malloc(sizeof(TreeNode));
        node->value = value;
        node->left = NULL;
        node->right = NULL;
        return node;
    }
    if (value < root->value) {
        root->left = insert(root->left, value);
    } else if (value > root->value) {
        root->right = insert(root->right, value);
    }
    return root;
}

bool contains(const TreeNode *root, int value) {
    if (root == NULL) {
        return false;
    }
    if (value == root->value) {
        return true;
    }
    if (value < root->value) {
        return contains(root->left, value);
    }
    return contains(root->right, value);
}

int tree_height(const TreeNode *root) {
    if (root == NULL) {
        return 0;
    }
    int left_height = tree_height(root->left);
    int right_height = tree_height(root->right);
    return 1 + (left_height > right_height ? left_height : right_height);
}

void print_in_order(const TreeNode *root) {
    if (root == NULL) {
        return;
    }
    print_in_order(root->left);
    printf("%d ", root->value);
    print_in_order(root->right);
}

void free_tree(TreeNode *root) {
    if (root == NULL) {
        return;
    }
    free_tree(root->left);
    free_tree(root->right);
    free(root);
}`},

{id:'hash-tables',unit:'structures',title:'Hash tables',topics:['hash functions','buckets','chaining'],
 learn:[
  {p:'A <b>hash table</b> finds things by key almost instantly. A <b>hash function</b> turns the key (say, a word) into a number, and that number picks a <b>bucket</b> in an array. Look-ups only need to check one bucket instead of every item.'},
  {code:c`
#define BUCKET_COUNT 64

unsigned int hash(const char *word) {
    unsigned int value = 5381;                 // the "djb2" hash
    for (int i = 0; word[i] != '\0'; i++) {
        value = value * 33 + (unsigned char)word[i];
    }
    return value % BUCKET_COUNT;
}`},
  {p:'Different keys can land in the same bucket: a <b>collision</b>. With <b>chaining</b>, each bucket holds a linked list of every entry that hashed there. Searching means hashing the key and walking that one short list.'},
  {code:c`
typedef struct Entry {
    char *word;              // a heap copy of the key
    int count;
    struct Entry *next;      // the next entry in the same bucket
} Entry;

typedef struct {
    Entry *buckets[BUCKET_COUNT];   // each starts as NULL (an empty list)
} WordCounts;`},
  {list:['Unsigned arithmetic wraps round instead of overflowing, which is exactly what a hash function wants.','Store a <b>copy</b> of each key on the heap: the caller’s string might change or disappear.','Freeing the table means freeing each entry’s word, then the entry, in every bucket.']},
  FUNCTION_NOTE
 ],
 task:'<p>Build a word counter using the types and <code>hash</code> function in the starter code. A table starts with every bucket <code>NULL</code>.</p><ul><li><code>void add_word(WordCounts *counts, const char *word)</code> adds 1 to the word’s count, creating an entry (with a heap copy of the word) if it’s new.</li><li><code>int count_of(const WordCounts *counts, const char *word)</code> returns the word’s count, or 0.</li><li><code>void free_counts(WordCounts *counts)</code> frees every entry and its word, and sets the buckets back to <code>NULL</code>.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BUCKET_COUNT 64

typedef struct Entry {
    char *word;
    int count;
    struct Entry *next;
} Entry;

typedef struct {
    Entry *buckets[BUCKET_COUNT];
} WordCounts;

unsigned int hash(const char *word) {
    unsigned int value = 5381;
    for (int i = 0; word[i] != '\0'; i++) {
        value = value * 33 + (unsigned char)word[i];
    }
    return value % BUCKET_COUNT;
}

void add_word(WordCounts *counts, const char *word) {

}

int count_of(const WordCounts *counts, const char *word) {
    return 0;
}

void free_counts(WordCounts *counts) {

}
`,
 tests:c`
WordCounts counts = {{NULL}};
add_word(&counts, "the");
add_word(&counts, "cat");
add_word(&counts, "the");
CHECK("count_of \"the\"", count_of(&counts, "the"), 2);
CHECK("count_of \"cat\"", count_of(&counts, "cat"), 1);
CHECK("count_of \"dog\"", count_of(&counts, "dog"), 0);
free_counts(&counts);
CHECK("free_counts empties the table", count_of(&counts, "the"), 0);
CHECK_NO_LEAKS("free_counts frees everything");
HIDDEN();
{
    WordCounts table = {{NULL}};
    char word[20];
    for (int i = 0; i < 500; i++) {
        snprintf(word, sizeof word, "word%d", i % 100);
        add_word(&table, word);
    }
    CHECK("count_of word7 after 500 adds", count_of(&table, "word7"), 5);
    CHECK("count_of word99", count_of(&table, "word99"), 5);
    CHECK("count_of word100", count_of(&table, "word100"), 0);
    strcpy(word, "changed");
    CHECK("the table keeps its own copy of each word", count_of(&table, "word0"), 5);
    add_word(&table, "");
    CHECK("the empty word", count_of(&table, ""), 1);
    CHECK("words are case-sensitive", count_of(&table, "WORD1"), 0);
    free_counts(&table);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['Both add_word and count_of start with <code>Entry *entry = counts-&gt;buckets[hash(word)];</code> and walk that list, comparing with <code>strcmp</code>.','To add a new entry, <code>malloc</code> an Entry, <code>malloc(strlen(word) + 1)</code> and <code>strcpy</code> for the word, set count to 1, and push it onto the front of its bucket’s list.','free_counts: for each bucket, walk the list saving <code>next</code>, freeing <code>entry-&gt;word</code> and then <code>entry</code>. Then set the bucket to NULL.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BUCKET_COUNT 64

typedef struct Entry {
    char *word;
    int count;
    struct Entry *next;
} Entry;

typedef struct {
    Entry *buckets[BUCKET_COUNT];
} WordCounts;

unsigned int hash(const char *word) {
    unsigned int value = 5381;
    for (int i = 0; word[i] != '\0'; i++) {
        value = value * 33 + (unsigned char)word[i];
    }
    return value % BUCKET_COUNT;
}

void add_word(WordCounts *counts, const char *word) {
    unsigned int bucket = hash(word);
    for (Entry *entry = counts->buckets[bucket]; entry != NULL; entry = entry->next) {
        if (strcmp(entry->word, word) == 0) {
            entry->count++;
            return;
        }
    }
    Entry *entry = malloc(sizeof(Entry));
    if (entry == NULL) {
        return;
    }
    entry->word = malloc(strlen(word) + 1);
    if (entry->word == NULL) {
        free(entry);
        return;
    }
    strcpy(entry->word, word);
    entry->count = 1;
    entry->next = counts->buckets[bucket];
    counts->buckets[bucket] = entry;
}

int count_of(const WordCounts *counts, const char *word) {
    for (Entry *entry = counts->buckets[hash(word)]; entry != NULL; entry = entry->next) {
        if (strcmp(entry->word, word) == 0) {
            return entry->count;
        }
    }
    return 0;
}

void free_counts(WordCounts *counts) {
    for (int bucket = 0; bucket < BUCKET_COUNT; bucket++) {
        Entry *entry = counts->buckets[bucket];
        while (entry != NULL) {
            Entry *next = entry->next;
            free(entry->word);
            free(entry);
            entry = next;
        }
        counts->buckets[bucket] = NULL;
    }
}`},

/* ======================= Advanced C ======================= */
{id:'function-pointers',unit:'advanced',title:'Function pointers and qsort',topics:['int (*f)(int)','callbacks','qsort','comparators'],
 learn:[
  {p:'Functions have addresses too, so you can store a function in a variable or pass it to another function. The syntax takes some getting used to:'},
  {code:c`
#include <stdio.h>

int doubled(int n) { return n * 2; }
int squared(int n) { return n * n; }

void print_all(int numbers[], int length, int (*change)(int)) {
    for (int i = 0; i < length; i++) {
        printf("%d ", change(numbers[i]));   // call whichever function we were given
    }
    printf("\n");
}

int main(void) {
    int numbers[] = {1, 2, 3, 4};
    print_all(numbers, 4, doubled);
    print_all(numbers, 4, squared);

    int (*operation)(int) = squared;   // a variable holding a function
    printf("%d\n", operation(9));
    return 0;
}`,output:'2 4 6 8 \n1 4 9 16 \n81'},
  {list:['<code>int (*change)(int)</code> reads as “change is a pointer to a function that takes an int and returns an int”. The brackets round <code>*change</code> matter.','A function’s name on its own (no brackets) is its address, so you pass <code>doubled</code>, not <code>doubled()</code>.','<code>typedef int (*IntChanger)(int);</code> gives the type a friendlier name.']},
  {p:'The standard library’s <code>qsort</code> can sort any array, because you pass it a <b>comparator</b> function that says which of two items comes first. It gets pointers to the two items as <code>const void *</code> (a pointer to anything), which you convert back to the real type:'},
  {code:c`
#include <stdio.h>
#include <stdlib.h>

int compare_ascending(const void *first, const void *second) {
    int a = *(const int *)first;
    int b = *(const int *)second;
    return (a > b) - (a < b);   // negative, 0 or positive
}

int main(void) {
    int numbers[] = {42, 7, 19, 3};
    qsort(numbers, 4, sizeof numbers[0], compare_ascending);
    for (int i = 0; i < 4; i++) {
        printf("%d ", numbers[i]);
    }
    printf("\n");
    return 0;
}`,output:'3 7 19 42 '},
  {warn:'<code>return a - b;</code> is a popular comparator, but it can overflow for big numbers and give the wrong sign. <code>(a &gt; b) - (a &lt; b)</code> is always safe.'},
  FUNCTION_NOTE
 ],
 task:'<p>The starter code has some small functions the tests pass in. Write:</p><ul><li><code>void apply_to_all(int numbers[], int length, int (*change)(int))</code> replaces each value with <code>change(value)</code>.</li><li><code>int count_matching(int numbers[], int length, bool (*test)(int))</code> counts the values for which <code>test</code> returns true.</li><li><code>void sort_descending(int numbers[], int length)</code> sorts biggest first using <code>qsort</code> and a comparator you write.</li></ul>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

// Functions the tests pass to yours.
int doubled(int n) { return n * 2; }
int negated(int n) { return -n; }
bool is_even(int n) { return n % 2 == 0; }
bool is_positive(int n) { return n > 0; }

void apply_to_all(int numbers[], int length, int (*change)(int)) {

}

int count_matching(int numbers[], int length, bool (*test)(int)) {
    return 0;
}

void sort_descending(int numbers[], int length) {

}
`,
 tests:c`
int numbers[] = {3, -1, 4, 1, -5};
CHECK("count_matching(numbers, 5, is_positive)", count_matching(numbers, 5, is_positive), 3);
CHECK("count_matching(numbers, 5, is_even)", count_matching(numbers, 5, is_even), 1);
apply_to_all(numbers, 5, doubled);
CHECK_INTS("apply_to_all(numbers, 5, doubled)", numbers, 5, "6, -2, 8, 2, -10");
sort_descending(numbers, 5);
CHECK_INTS("sort_descending", numbers, 5, "8, 6, 2, -2, -10");
HIDDEN();
apply_to_all(numbers, 5, negated);
CHECK_INTS("apply_to_all(numbers, 5, negated)", numbers, 5, "-8, -6, -2, 2, 10");
CHECK("count_matching all even", count_matching(numbers, 5, is_even), 5);
CHECK("count_matching of nothing", count_matching(numbers, 0, is_even), 0);
{
    int big[] = {2147483647, -2147483647, 0, 5, -5, 2147483647};
    sort_descending(big, 6);
    CHECK_INTS("sort_descending with huge values", big, 6, "2147483647, 2147483647, 5, 0, -5, -2147483647");
    int one[] = {9};
    sort_descending(one, 1);
    CHECK_INTS("sort_descending one value", one, 1, "9");
}`,
 hints:['Inside apply_to_all, call the function through its parameter: <code>numbers[i] = change(numbers[i]);</code>','count_matching: <code>if (test(numbers[i])) { count++; }</code>','Write <code>int compare_descending(const void *first, const void *second)</code> that returns <code>(b &gt; a) - (b &lt; a)</code>, then call <code>qsort(numbers, length, sizeof numbers[0], compare_descending);</code>'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

// Functions the tests pass to yours.
int doubled(int n) { return n * 2; }
int negated(int n) { return -n; }
bool is_even(int n) { return n % 2 == 0; }
bool is_positive(int n) { return n > 0; }

void apply_to_all(int numbers[], int length, int (*change)(int)) {
    for (int i = 0; i < length; i++) {
        numbers[i] = change(numbers[i]);
    }
}

int count_matching(int numbers[], int length, bool (*test)(int)) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (test(numbers[i])) {
            count++;
        }
    }
    return count;
}

int compare_descending(const void *first, const void *second) {
    int a = *(const int *)first;
    int b = *(const int *)second;
    return (b > a) - (b < a);
}

void sort_descending(int numbers[], int length) {
    qsort(numbers, length, sizeof numbers[0], compare_descending);
}`},

{id:'bitwise',unit:'advanced',title:'Bitwise operators',topics:['& | ^ ~','<< >>','masks','flags'],
 learn:[
  {p:'Bitwise operators work on the individual <b>bits</b> (binary digits) of whole numbers. They’re used for flags, compact storage, graphics, networking and talking to hardware.'},
  {table:[['Operator','Name','Example (binary)','Result'],['<code>&amp;</code>','AND','<code>1100 &amp; 1010</code>','<code>1000</code>'],['<code>|</code>','OR','<code>1100 | 1010</code>','<code>1110</code>'],['<code>^</code>','XOR (exclusive or)','<code>1100 ^ 1010</code>','<code>0110</code>'],['<code>~</code>','NOT (flip every bit)','<code>~0000…1100</code>','<code>1111…0011</code>'],['<code>&lt;&lt; n</code>','shift left by n (× 2<sup>n</sup>)','<code>0011 &lt;&lt; 2</code>','<code>1100</code>'],['<code>&gt;&gt; n</code>','shift right by n (÷ 2<sup>n</sup>)','<code>1100 &gt;&gt; 2</code>','<code>0011</code>']]},
  {p:'A <b>mask</b> picks out particular bits. <code>1u &lt;&lt; n</code> is a number with only bit n set (bit 0 is the rightmost), and the classic recipes are:'},
  {code:c`
value |= 1u << n;            // set bit n
value &= ~(1u << n);         // clear bit n
value ^= 1u << n;            // flip bit n
bool is_set = (value >> n) & 1u;   // test bit n`},
  {code:c`
#include <stdio.h>

#define CAN_READ  (1u << 0)    // 001
#define CAN_WRITE (1u << 1)    // 010
#define CAN_RUN   (1u << 2)    // 100

int main(void) {
    unsigned int permissions = CAN_READ | CAN_RUN;   // 101
    if (permissions & CAN_WRITE) {
        printf("writable\n");
    } else {
        printf("read-only\n");
    }
    printf("%u %x\n", permissions, 255u);
    return 0;
}`,output:'read-only\n5 ff'},
  {warn:'Don’t confuse <code>&amp;</code> with <code>&amp;&amp;</code>, or <code>|</code> with <code>||</code>. Also note that <code>^</code> is XOR, not “to the power of”: <code>2 ^ 3</code> is 1. Use <code>unsigned</code> types for bit work: shifting negative numbers is risky.'},
  {tip:'<code>%x</code> prints a number in hexadecimal and <code>%u</code> prints an unsigned int. Each hex digit is exactly four bits.'},
  FUNCTION_NOTE
 ],
 task:'<ul><li><code>int count_set_bits(unsigned int value)</code> counts the 1 bits. 13 is 1101 in binary, so it has 3.</li><li><code>bool is_power_of_two(unsigned int value)</code>: 1, 2, 4, 8, … (and 0 is not).</li><li><code>unsigned int set_bit(unsigned int value, int position)</code> and <code>unsigned int clear_bit(unsigned int value, int position)</code> return the value with that bit set to 1 or 0.</li><li><code>bool bit_is_set(unsigned int value, int position)</code></li></ul>',
 starter:c`
#include <stdio.h>
#include <stdbool.h>

int count_set_bits(unsigned int value) {
    return 0;
}

bool is_power_of_two(unsigned int value) {
    return false;
}

unsigned int set_bit(unsigned int value, int position) {
    return value;
}

unsigned int clear_bit(unsigned int value, int position) {
    return value;
}

bool bit_is_set(unsigned int value, int position) {
    return false;
}
`,
 tests:c`
CHECK("count_set_bits(13)", count_set_bits(13), 3);
CHECK("count_set_bits(0)", count_set_bits(0), 0);
CHECK("is_power_of_two(64)", is_power_of_two(64), true);
CHECK("is_power_of_two(12)", is_power_of_two(12), false);
CHECK("set_bit(8, 0)", set_bit(8, 0), 9u);
CHECK("clear_bit(15, 1)", clear_bit(15, 1), 13u);
CHECK("bit_is_set(5, 2)", bit_is_set(5, 2), true);
CHECK("bit_is_set(5, 1)", bit_is_set(5, 1), false);
HIDDEN();
CHECK("count_set_bits(255)", count_set_bits(255), 8);
CHECK("count_set_bits(4294967295u)", count_set_bits(4294967295u), 32);
CHECK("count_set_bits(2147483648u)", count_set_bits(2147483648u), 1);
CHECK("is_power_of_two(0)", is_power_of_two(0), false);
CHECK("is_power_of_two(1)", is_power_of_two(1), true);
CHECK("is_power_of_two(2147483648u)", is_power_of_two(2147483648u), true);
CHECK("is_power_of_two(2147483647u)", is_power_of_two(2147483647u), false);
CHECK("set_bit on a bit that's already set", set_bit(9, 3), 9u);
CHECK("set_bit(0, 31)", set_bit(0, 31), 2147483648u);
CHECK("clear_bit on a bit that's already clear", clear_bit(8, 0), 8u);
CHECK("clear_bit(4294967295u, 31)", clear_bit(4294967295u, 31), 2147483647u);
CHECK("bit_is_set(2147483648u, 31)", bit_is_set(2147483648u, 31), true);
CHECK("bit_is_set(1, 0)", bit_is_set(1, 0), true);`,
 hints:['count_set_bits: while value isn’t 0, add <code>value &amp; 1</code> to a count and shift <code>value &gt;&gt;= 1</code>.','A power of two has exactly one bit set. (A neat trick: <code>value &amp; (value - 1)</code> is 0 only for powers of two, and for 0.)','Use the recipes in the notes with <code>1u &lt;&lt; position</code>.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int count_set_bits(unsigned int value) {
    int count = 0;
    while (value != 0) {
        count += value & 1u;
        value >>= 1;
    }
    return count;
}

bool is_power_of_two(unsigned int value) {
    return value != 0 && (value & (value - 1)) == 0;
}

unsigned int set_bit(unsigned int value, int position) {
    return value | (1u << position);
}

unsigned int clear_bit(unsigned int value, int position) {
    return value & ~(1u << position);
}

bool bit_is_set(unsigned int value, int position) {
    return (value >> position) & 1u;
}`},

{id:'files',unit:'advanced',title:'Reading and writing files',topics:['fopen','fprintf','fscanf','fgets','fclose'],mode:'program',
 files:{'scores.txt':'Ada 72\nAlan 45\nGrace 91\nLinus 50\nTim 38\n'},sampleInput:'',
 learn:[
  {p:'Files work like the keyboard and screen, through a <code>FILE *</code>. Open one with <code>fopen</code>, use the <code>f</code> versions of the functions you already know, then <code>fclose</code> it.'},
  {code:c`
FILE *file = fopen("notes.txt", "w");     // "r" read, "w" write (wipes it), "a" append
if (file == NULL) {
    printf("Could not open notes.txt\n");
    return 1;
}
fprintf(file, "Score: %d\n", 42);          // like printf, into the file
fclose(file);`},
  {table:[['Keyboard / screen','File'],['<code>printf(…)</code>','<code>fprintf(file, …)</code>'],['<code>scanf(…)</code>','<code>fscanf(file, …)</code>'],['<code>fgets(line, size, stdin)</code>','<code>fgets(line, size, file)</code>'],['<code>getchar()</code>','<code>fgetc(file)</code>']]},
  {p:'Reading a file of records is usually a loop that stops when <code>fscanf</code> can’t read a whole record:'},
  {code:c`
char name[50];
int score;
while (fscanf(file, "%49s %d", name, &score) == 2) {
    // use name and score
}`},
  {list:['<code>fopen</code> returns <code>NULL</code> when it fails (the file doesn’t exist, or you’re not allowed to open it). Always check.','Always <code>fclose</code> what you open: some writing may not reach the file until you do. C Lab warns about files left open.','<code>stdin</code>, <code>stdout</code> and <code>stderr</code> are <code>FILE *</code>s too, so <code>fprintf(stderr, "Error!\\n")</code> prints an error message.']},
  {tip:'In C Lab, files live in a pretend folder that resets each run. The task gives you <code>scores.txt</code>, and the output panel shows any file your program writes.'}
 ],
 task:'<p><code>scores.txt</code> holds a name and a score on each line. Read it, then:</p><ul><li>Print the best player and the average score to 1 decimal place:<pre>Best: Grace (91)\nAverage: 59.2</pre></li><li>Write the names of everyone who scored 50 or more into a new file, <code>passed.txt</code>, one per line.</li><li>If <code>scores.txt</code> can’t be opened, print <code>Could not open scores.txt</code> and return 1 from <code>main</code>.</li></ul><p>The file always has at least one line.</p>',
 starter:c`
#include <stdio.h>

int main(void) {
    FILE *scores = fopen("scores.txt", "r");

    return 0;
}
`,
 tests:[
  ['The example file','','Best: Grace (91)\nAverage: 59.2',false,{files:{'scores.txt':'Ada 72\nAlan 45\nGrace 91\nLinus 50\nTim 38\n'},expectFiles:{'passed.txt':'Ada\nGrace\nLinus\n'}}],
  ['Nobody passes','','Best: Kim (49)\nAverage: 30.0',false,{files:{'scores.txt':'Lee 11\nKim 49\n'},expectFiles:{'passed.txt':''}}],
  ['Missing file','','Could not open scores.txt',false,{files:{},exitCode:1}],
  ['One player','','Best: Solo (100)\nAverage: 100.0',true,{files:{'scores.txt':'Solo 100\n'},expectFiles:{'passed.txt':'Solo\n'}}],
  ['A tie for best keeps the first','','Best: Ann (80)\nAverage: 70.0',true,{files:{'scores.txt':'Ann 80\nBen 80\nCal 50\n'},expectFiles:{'passed.txt':'Ann\nBen\nCal\n'}}]
 ],
 hints:['Check <code>if (scores == NULL)</code> first. Then open <code>passed.txt</code> with mode <code>"w"</code>.','Loop with <code>while (fscanf(scores, "%49s %d", name, &amp;score) == 2)</code>, keeping a count, a total and the best so far. To remember the best name, <code>strcpy</code> it into another array.','Inside the loop, <code>if (score &gt;= 50) { fprintf(passed, "%s\\n", name); }</code>. Close both files at the end.'],
 solution:c`
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *scores = fopen("scores.txt", "r");
    if (scores == NULL) {
        printf("Could not open scores.txt\n");
        return 1;
    }
    FILE *passed = fopen("passed.txt", "w");
    if (passed == NULL) {
        printf("Could not create passed.txt\n");
        fclose(scores);
        return 1;
    }

    char name[50];
    char best_name[50] = "";
    int score;
    int best_score = 0;
    int count = 0;
    int total = 0;
    while (fscanf(scores, "%49s %d", name, &score) == 2) {
        if (count == 0 || score > best_score) {
            best_score = score;
            strcpy(best_name, name);
        }
        count++;
        total += score;
        if (score >= 50) {
            fprintf(passed, "%s\n", name);
        }
    }
    fclose(scores);
    fclose(passed);

    printf("Best: %s (%d)\n", best_name, best_score);
    printf("Average: %.1f\n", (double)total / count);
    return 0;
}`},

{id:'preprocessor',unit:'advanced',title:'The preprocessor and macros',topics:['#define macros','brackets in macros','#ifdef','assert'],
 learn:[
  {p:'Before compiling, C runs the <b>preprocessor</b>, which handles every line starting with <code>#</code>. It works on the <i>text</i> of your program: <code>#include</code> pastes in a header file, and <code>#define</code> sets up text replacements.'},
  {p:'A <b>macro</b> with parameters looks like a function, but it’s replaced by its text before compiling. That makes brackets very important:'},
  {code:c`
#include <stdio.h>

#define BAD_DOUBLE(x) x + x
#define DOUBLE(x) ((x) + (x))

int main(void) {
    printf("%d\n", 10 * BAD_DOUBLE(3));   // becomes 10 * 3 + 3
    printf("%d\n", 10 * DOUBLE(3));       // becomes 10 * ((3) + (3))
    return 0;
}`,output:'33\n60'},
  {list:['Put brackets round <b>each parameter</b> and round the <b>whole</b> macro.','There’s no space between the macro’s name and its <code>(</code>, and no semicolon at the end.','A macro’s arguments are pasted in as text, so <code>SQUARE(i++)</code> would add 1 to <code>i</code> twice. Prefer functions unless you need a macro.']},
  {p:'Conditional compilation includes code only if a name is defined. It’s used for debugging output, and for <b>include guards</b> that stop a header being pasted in twice:'},
  {code:c`
#define DEBUG

#ifdef DEBUG
    printf("x is %d\n", x);     // only compiled when DEBUG is defined
#endif

// In a header file, my_list.h:
#ifndef MY_LIST_H
#define MY_LIST_H
// ... declarations ...
#endif`},
  {p:'<code>assert(condition)</code> from <code>&lt;assert.h&gt;</code> stops the program with a message if the condition is false. Use it to check things that should always be true.'},
  FUNCTION_NOTE
 ],
 task:'<p>Replace each placeholder <code>0</code> with a macro that works correctly wherever it’s used:</p><ul><li><code>SQUARE(x)</code>: x × x.</li><li><code>MAX(a, b)</code>: the larger of a and b (use <code>?:</code>).</li><li><code>ARRAY_LENGTH(array)</code>: the number of elements in an array.</li><li><code>IS_BETWEEN(x, low, high)</code>: 1 if low ≤ x ≤ high, otherwise 0.</li></ul>',
 starter:c`
#include <stdio.h>

#define SQUARE(x) 0
#define MAX(a, b) 0
#define ARRAY_LENGTH(array) 0
#define IS_BETWEEN(x, low, high) 0
`,
 tests:c`
CHECK("SQUARE(5)", SQUARE(5), 25);
CHECK("SQUARE(1 + 2)", SQUARE(1 + 2), 9);
CHECK("MAX(3, 7)", MAX(3, 7), 7);
{
    int values[12];
    CHECK("ARRAY_LENGTH of int values[12]", (int)ARRAY_LENGTH(values), 12);
}
CHECK("IS_BETWEEN(5, 1, 10)", IS_BETWEEN(5, 1, 10), 1);
CHECK("IS_BETWEEN(0, 1, 10)", IS_BETWEEN(0, 1, 10), 0);
HIDDEN();
CHECK("100 / SQUARE(5)", 100 / SQUARE(5), 4);
CHECK("SQUARE(2.5)", SQUARE(2.5), 6.25);
CHECK("MAX(1 + 1, 1)", MAX(1 + 1, 1), 2);
CHECK("10 - MAX(2, 3)", 10 - MAX(2, 3), 7);
CHECK("MAX(-4, -9)", MAX(-4, -9), -4);
{
    double readings[] = {1.5, 2.5, 3.5};
    char word[] = "hello";
    CHECK("ARRAY_LENGTH of 3 doubles", (int)ARRAY_LENGTH(readings), 3);
    CHECK("ARRAY_LENGTH of char word[] = \"hello\"", (int)ARRAY_LENGTH(word), 6);
}
CHECK("IS_BETWEEN(10, 1, 10)", IS_BETWEEN(10, 1, 10), 1);
CHECK("IS_BETWEEN(1, 1, 10)", IS_BETWEEN(1, 1, 10), 1);
CHECK("IS_BETWEEN(2 + 9, 1, 10)", IS_BETWEEN(2 + 9, 1, 10), 0);
CHECK("!IS_BETWEEN(5, 1, 10)", !IS_BETWEEN(5, 1, 10), 0);`,
 hints:['<code>#define SQUARE(x) ((x) * (x))</code>','<code>#define MAX(a, b) ((a) &gt; (b) ? (a) : (b))</code>','<code>ARRAY_LENGTH</code> divides the size of the whole array by the size of one element. <code>IS_BETWEEN</code> is <code>((low) &lt;= (x) &amp;&amp; (x) &lt;= (high))</code>.'],
 solution:c`
#include <stdio.h>

#define SQUARE(x) ((x) * (x))
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define ARRAY_LENGTH(array) (sizeof(array) / sizeof((array)[0]))
#define IS_BETWEEN(x, low, high) ((low) <= (x) && (x) <= (high))
`}
];
})();
