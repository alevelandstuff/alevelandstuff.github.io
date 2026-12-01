/*
 * C# Lab — lessons.
 * Each lesson: notes ("learn" blocks), a task, starter code, tests (C# run against the learner's code), hints and a model solution.
 * mode 'program': the learner writes a whole program; tests run it with keyboard input and compare the output.
 * mode 'tests':   the learner writes methods or classes; tests call them directly.
 * Test code is the body of LabTests.Run(TestKit t). See tools/csharp-runner/TestKitSource.cs for the checks available.
 */
(function(){
const cs=(strings,...values)=>String.raw(strings,...values).replace(/^\n/,'');

window.CSHARP_UNITS=[
 {id:'basics',title:'First steps',level:'Beginner',summary:'Your first programs: output, variables, keyboard input, maths and text.'},
 {id:'decisions',title:'Making decisions',level:'Beginner',summary:'Run different code depending on conditions: if, else, logic and switch.'},
 {id:'loops',title:'Loops',level:'Beginner',summary:'Repeat code with while, do-while and for, and the classic loop algorithms.'},
 {id:'methods',title:'Methods',level:'Beginner',summary:'Split programs into named, reusable pieces. Parameters, return values and recursion.'},
 {id:'collections',title:'Arrays and collections',level:'Intermediate',summary:'Store many values: arrays, 2D arrays, List, Dictionary, HashSet, Stack and Queue.'},
 {id:'text',title:'Working with text',level:'Intermediate',summary:'String methods, characters, StringBuilder and formatting numbers.'},
 {id:'oop',title:'Object-oriented programming',level:'Intermediate',summary:'Classes, objects, properties, static members, inheritance and interfaces.'},
 {id:'errors',title:'Errors and null',level:'Intermediate',summary:'Exceptions, throwing your own, and handling null safely.'},
 {id:'types',title:'Types in depth',level:'Advanced',summary:'Enums, records, structs, generics, delegates, events and extension methods.'},
 {id:'linq',title:'LINQ',level:'Advanced',summary:'Query collections the C# way: filter, transform, sort, aggregate and group.'},
 {id:'modern',title:'Modern C#',level:'Advanced',summary:'Pattern matching, tuples, iterators, IComparable, async/await and operators.'}
];

const METHOD_NOTE={tip:'In method tasks your code goes inside <code>public static class Solution</code>, so the tests can call it. Each method in the starter code just throws <code>NotImplementedException</code>. Replace that line with your own code.'};

window.CSHARP_LESSONS=[
/* ======================= First steps ======================= */
{id:'hello',unit:'basics',title:'Hello, world',topics:['Console.WriteLine','statements'],mode:'program',
 learn:[
  {p:'A C# program is a list of <b>statements</b> that run in order, from top to bottom. <code>Console.WriteLine</code> prints a line of text to the screen and then moves onto a new line.'},
  {code:cs`
Console.WriteLine("Hello, world!");
Console.WriteLine("This is my first program.");`,output:'Hello, world!\nThis is my first program.'},
  {list:['Every statement ends with a semicolon <code>;</code>.','Text inside double quotes is a <b>string</b>. It’s printed exactly as written.','C# is <b>case-sensitive</b>: <code>console.writeline</code> won’t work, but <code>Console.WriteLine</code> will.','<code>Console.Write</code> prints <i>without</i> moving to a new line afterwards.']},
  {p:'Lines starting with <code>//</code> are <b>comments</b>. C# ignores them, so use them to leave notes for people reading your code.'},
  {tip:'Modern C# lets you write statements straight into the file. These are called <b>top-level statements</b>. Older code wraps everything in <code>class Program { static void Main() { … } }</code>. Both work here.'}
 ],
 task:'<p>Write a program that prints exactly these two lines:</p><pre>Hello, world!\nI\'m learning C#.</pre>',
 starter:'// Write your code below, then press Run (or Ctrl + Enter).\n\n',
 tests:cs`
        await t.Program("Prints both lines", "", "Hello, world!\nI'm learning C#.");`,
 hints:['You need two <code>Console.WriteLine</code> statements.','Don’t forget the semicolon at the end of each line, and copy the text exactly, including the full stops.'],
 solution:cs`
Console.WriteLine("Hello, world!");
Console.WriteLine("I'm learning C#.");`},

{id:'variables',unit:'basics',title:'Variables and types',topics:['int','double','string','bool','var'],mode:'program',
 learn:[
  {p:'A <b>variable</b> is a named box that stores a value. In C# every variable has a <b>type</b>, which decides what it can hold.'},
  {table:[['Type','Holds','Example'],['<code>int</code>','whole numbers','<code>int age = 17;</code>'],['<code>double</code>','decimal numbers','<code>double height = 1.75;</code>'],['<code>string</code>','text','<code>string name = "Ada";</code>'],['<code>bool</code>','true or false','<code>bool isReady = true;</code>'],['<code>char</code>','a single character','<code>char grade = \'A\';</code>']]},
  {p:'You can change a variable later with <code>=</code>, but only to a value of the same type. <code>var</code> lets C# work out the type from the starting value, but it’s still fixed after that.'},
  {code:cs`
string name = "Ada";
int age = 36;
age = age + 1;          // now 37
var city = "London";    // C# works out this is a string
Console.WriteLine(name + " is " + age + " and lives in " + city);
Console.WriteLine($"{name} is {age} and lives in {city}");`,output:'Ada is 37 and lives in London\nAda is 37 and lives in London'},
  {p:'The second line uses <b>string interpolation</b>: put <code>$</code> before the quotes and any variable inside <code>{ }</code> is replaced by its value. It’s usually clearer than joining with <code>+</code>.'},
  {tip:'C# variable names use <b>camelCase</b>: a lower-case first word, then a capital letter for each new word (<code>highScore</code>, <code>isLoggedIn</code>). When a <code>bool</code> is printed it shows as <code>True</code> or <code>False</code>.'}
 ],
 task:'<p>Create variables for a film: title <b>Inception</b>, year <b>2010</b>, rating <b>8.8</b>, and whether you’ve seen it (<b>true</b>). Then print exactly:</p><pre>Inception (2010) is rated 8.8\nSeen it: True</pre>',
 starter:'// Create four variables with suitable types, then print them.\n\n',
 tests:cs`
        await t.Program("Prints the film details", "", "Inception (2010) is rated 8.8\nSeen it: True");`,
 hints:['Use <code>string</code>, <code>int</code>, <code>double</code> and <code>bool</code>.','<code>Console.WriteLine($"{title} ({year}) is rated {rating}");</code>'],
 solution:cs`
string title = "Inception";
int year = 2010;
double rating = 8.8;
bool seenIt = true;

Console.WriteLine($"{title} ({year}) is rated {rating}");
Console.WriteLine($"Seen it: {seenIt}");`},

{id:'input',unit:'basics',title:'Keyboard input',topics:['Console.ReadLine','int.Parse'],mode:'program',sampleInput:'Ada\n2008',
 learn:[
  {p:'<code>Console.ReadLine()</code> waits for the user to type a line and press Enter, then gives you what they typed as a <code>string</code>.'},
  {p:'Text that looks like a number is still text: <code>"5" + "5"</code> is <code>"55"</code>. To do maths, convert it first with <code>int.Parse</code> (whole numbers) or <code>double.Parse</code> (decimals).'},
  {code:cs`
Console.Write("What's your name? ");
string name = Console.ReadLine();

Console.Write("How old are you? ");
int age = int.Parse(Console.ReadLine());

Console.WriteLine($"Hi {name}, next year you'll be {age + 1}.");`},
  {tip:'In C# Lab, type your program’s input into the <b>Program input</b> box under the editor. Each line there is what one <code>Console.ReadLine()</code> receives.'},
  {warn:'<code>int.Parse("hello")</code> crashes with a <code>FormatException</code>. Later you’ll meet <code>int.TryParse</code>, which handles bad input safely.'}
 ],
 task:'<p>Read a <b>name</b> (first line) and a <b>birth year</b> (second line). Print:</p><pre>Hello, NAME! In 2030 you will turn AGE.</pre><p>where AGE is 2030 minus the birth year. For input <code>Ada</code> and <code>2008</code> the output is <code>Hello, Ada! In 2030 you will turn 22.</code></p>',
 starter:'// Read the name, then the year.\n\n',
 tests:cs`
        await t.Program("Ada, 2008", "Ada\n2008\n", "Hello, Ada! In 2030 you will turn 22.");
        await t.Program("Grace, 1990", "Grace\n1990\n", "Hello, Grace! In 2030 you will turn 40.");
        await t.Program("Alan, 2015", "Alan\n2015\n", "Hello, Alan! In 2030 you will turn 15.", hidden: true);`,
 hints:['Read the year with <code>int.Parse(Console.ReadLine())</code>.','Make sure you print nothing else: no prompts like “Enter your name”, because the tests compare the whole output.'],
 solution:cs`
string name = Console.ReadLine();
int birthYear = int.Parse(Console.ReadLine());
Console.WriteLine($"Hello, {name}! In 2030 you will turn {2030 - birthYear}.");`},

{id:'arithmetic',unit:'basics',title:'Doing maths',topics:['+ - * /','%','Math'],mode:'program',sampleInput:'135',
 learn:[
  {table:[['Operator','Meaning','Example','Result'],['<code>+ - *</code>','add, subtract, multiply','<code>7 * 3</code>','21'],['<code>/</code>','divide','<code>7 / 2</code>','<b>3</b> (both ints)'],['<code>/</code>','divide','<code>7.0 / 2</code>','3.5'],['<code>%</code>','remainder (modulo)','<code>7 % 2</code>','1']]},
  {warn:'Dividing one <code>int</code> by another gives an <code>int</code>: the decimal part is thrown away. If either side is a <code>double</code>, you get a decimal answer.'},
  {p:'Brackets and normal maths order (BIDMAS) apply. Useful shortcuts: <code>x += 5</code> means <code>x = x + 5</code>, and <code>x++</code> adds 1.'},
  {code:cs`
int sweets = 17, children = 5;
Console.WriteLine(sweets / children);   // 3 each
Console.WriteLine(sweets % children);   // 2 left over
Console.WriteLine(Math.Sqrt(16));       // 4
Console.WriteLine(Math.Pow(2, 10));     // 1024
Console.WriteLine((double)sweets / children); // 3.4`},
  {p:'<code>(double)</code> is a <b>cast</b>: it converts a value to another type. <code>(int)3.9</code> gives 3, because casting to int chops off the decimal part.'}
 ],
 task:'<p>Read a whole number of <b>minutes</b>. Print it as hours and minutes, then in seconds:</p><pre>2 hours and 15 minutes\n8100 seconds</pre><p>(That example is for the input <code>135</code>.)</p>',
 starter:'int totalMinutes = int.Parse(Console.ReadLine());\n\n',
 tests:cs`
        await t.Program("135 minutes", "135\n", "2 hours and 15 minutes\n8100 seconds");
        await t.Program("59 minutes", "59\n", "0 hours and 59 minutes\n3540 seconds");
        await t.Program("600 minutes", "600\n", "10 hours and 0 minutes\n36000 seconds", hidden: true);
        await t.Program("61 minutes", "61\n", "1 hours and 1 minutes\n3660 seconds", hidden: true);`,
 hints:['Hours = minutes / 60 (integer division). Leftover minutes = minutes % 60.','Seconds = minutes × 60.'],
 solution:cs`
int totalMinutes = int.Parse(Console.ReadLine());
int hours = totalMinutes / 60;
int minutes = totalMinutes % 60;
Console.WriteLine($"{hours} hours and {minutes} minutes");
Console.WriteLine($"{totalMinutes * 60} seconds");`},

{id:'strings',unit:'basics',title:'Working with strings',topics:['interpolation','ToUpper','Trim','Length'],mode:'program',sampleInput:'  ada lovelace  ',
 learn:[
  {p:'Strings come with lots of built-in tools. They’re called with a dot after the string:'},
  {table:[['Code','Result'],['<code>"Hello".Length</code>','5'],['<code>"Hello".ToUpper()</code>','"HELLO"'],['<code>"  hi  ".Trim()</code>','"hi"'],['<code>"Hello"[0]</code>','\'H\' (a char: counting starts at 0)'],['<code>"Hello".Contains("ell")</code>','true'],['<code>"Hello".Replace("l", "L")</code>','"HeLLo"']]},
  {p:'Strings are <b>immutable</b>: methods like <code>ToUpper()</code> give back a <i>new</i> string, and the original stays the same. Store the result if you want to keep it: <code>name = name.Trim();</code>'},
  {p:'Special characters are written with a backslash: <code>\\n</code> is a new line, <code>\\t</code> a tab, <code>\\"</code> a double quote and <code>\\\\</code> a backslash.'},
  {code:cs`
string word = "  Banana ";
word = word.Trim();
Console.WriteLine($"{word} has {word.Length} letters and starts with {word[0]}");
Console.WriteLine($"Shouting: {word.ToUpper()}!");`,output:'Banana has 6 letters and starts with B\nShouting: BANANA!'}
 ],
 task:'<p>Read a full name, which may have extra spaces at either end. Print three lines (the example is for the input <code>"  ada lovelace  "</code>):</p><pre>Name: ADA LOVELACE\nCharacters: 12\nInitial: A</pre><p><b>Characters</b> is the length after trimming, and <b>Initial</b> is the first character in upper case.</p>',
 starter:'string fullName = Console.ReadLine();\n\n',
 tests:cs`
        await t.Program("\"  ada lovelace  \"", "  ada lovelace  \n", "Name: ADA LOVELACE\nCharacters: 12\nInitial: A");
        await t.Program("\"grace hopper\"", "grace hopper\n", "Name: GRACE HOPPER\nCharacters: 12\nInitial: G");
        await t.Program("\" Alan Turing\"", " Alan Turing\n", "Name: ALAN TURING\nCharacters: 11\nInitial: A", hidden: true);`,
 hints:['Trim first and store the result: <code>string name = fullName.Trim();</code>','<code>name[0]</code> is a <code>char</code>. <code>char.ToUpper(name[0])</code> makes it upper case (or use <code>name.ToUpper()[0]</code>).'],
 solution:cs`
string fullName = Console.ReadLine();
string name = fullName.Trim();
Console.WriteLine($"Name: {name.ToUpper()}");
Console.WriteLine($"Characters: {name.Length}");
Console.WriteLine($"Initial: {char.ToUpper(name[0])}");`},

/* ======================= Making decisions ======================= */
{id:'if-else',unit:'decisions',title:'if and else',topics:['if','else','comparisons'],mode:'program',sampleInput:'15',
 learn:[
  {p:'An <code>if</code> statement runs a block of code only when its <b>condition</b> is true. The <code>else</code> block runs when it’s false.'},
  {code:cs`
int score = int.Parse(Console.ReadLine());
if (score >= 50)
{
    Console.WriteLine("Pass");
}
else
{
    Console.WriteLine("Try again");
}`},
  {table:[['Operator','Meaning'],['<code>==</code>','equal to'],['<code>!=</code>','not equal to'],['<code>&lt;</code>, <code>&gt;</code>','less than, greater than'],['<code>&lt;=</code>, <code>&gt;=</code>','less than or equal, greater than or equal']]},
  {warn:'<code>=</code> <i>stores</i> a value and <code>==</code> <i>compares</i> two values. <code>if (x = 5)</code> is a compile error in C#.'},
  {tip:'A comparison gives a <code>bool</code>, so you can store it: <code>bool passed = score >= 50;</code> and then write <code>if (passed)</code>.'}
 ],
 task:'<p>Read an <b>age</b>. If it’s 18 or over, print <code>You can vote</code>. Otherwise print <code>You can vote in N years</code>, where N is how many years are left until 18.</p>',
 starter:'int age = int.Parse(Console.ReadLine());\n\n',
 tests:cs`
        await t.Program("age 18", "18\n", "You can vote");
        await t.Program("age 15", "15\n", "You can vote in 3 years");
        await t.Program("age 40", "40\n", "You can vote", hidden: true);
        await t.Program("age 0", "0\n", "You can vote in 18 years", hidden: true);`,
 hints:['Years left = 18 − age.','<code>if (age >= 18) { … } else { … }</code>'],
 solution:cs`
int age = int.Parse(Console.ReadLine());
if (age >= 18)
{
    Console.WriteLine("You can vote");
}
else
{
    Console.WriteLine($"You can vote in {18 - age} years");
}`},

{id:'logic',unit:'decisions',title:'else if and logical operators',topics:['else if','&&','||','!'],mode:'program',sampleInput:'12\nyes',
 learn:[
  {p:'Chain conditions with <code>else if</code>. C# checks them in order and runs only the <b>first</b> block whose condition is true.'},
  {code:cs`
int mark = 64;
if (mark >= 70) Console.WriteLine("A");
else if (mark >= 60) Console.WriteLine("B");   // runs: 64 ≥ 60
else if (mark >= 50) Console.WriteLine("C");   // skipped: a block already ran
else Console.WriteLine("U");`},
  {p:'Combine conditions with <b>logical operators</b>:'},
  {table:[['Operator','Meaning','True when…'],['<code>&amp;&amp;</code>','AND','both sides are true'],['<code>||</code>','OR','at least one side is true'],['<code>!</code>','NOT','the condition is false']]},
  {code:cs`
int hour = 14;
bool weekend = false;
if (hour >= 9 && hour < 17 && !weekend) Console.WriteLine("Shop is open");`},
  {tip:'<code>&amp;&amp;</code> and <code>||</code> <b>short-circuit</b>: if the left side already decides the answer, the right side isn’t checked at all.'}
 ],
 task:'<p>Read a <b>temperature</b> (whole number, first line) and whether it’s <b>raining</b> (<code>yes</code> or <code>no</code>, second line). Print two lines.</p><p>Line 1: <code>Freezing</code> below 0, <code>Cold</code> from 0 to 14, <code>Mild</code> from 15 to 24, <code>Hot</code> from 25 up.</p><p>Line 2: <code>Stay inside!</code> if it’s raining <b>and</b> below 15, otherwise <code>Take an umbrella</code> if it’s raining, otherwise <code>Enjoy the day</code>.</p>',
 starter:'int temperature = int.Parse(Console.ReadLine());\nbool raining = Console.ReadLine() == "yes";\n\n',
 tests:cs`
        await t.Program("12, raining", "12\nyes\n", "Cold\nStay inside!");
        await t.Program("20, dry", "20\nno\n", "Mild\nEnjoy the day");
        await t.Program("-3, dry", "-3\nno\n", "Freezing\nEnjoy the day");
        await t.Program("25, raining", "25\nyes\n", "Hot\nTake an umbrella");
        await t.Program("15, raining", "15\nyes\n", "Mild\nTake an umbrella", hidden: true);
        await t.Program("0, dry", "0\nno\n", "Cold\nEnjoy the day", hidden: true);
        await t.Program("14, raining", "14\nyes\n", "Cold\nStay inside!", hidden: true);`,
 hints:['Check the boundaries carefully: 0, 14, 15, 24 and 25.','For line 2, test the most specific case first: <code>if (raining &amp;&amp; temperature &lt; 15)</code>.'],
 solution:cs`
int temperature = int.Parse(Console.ReadLine());
bool raining = Console.ReadLine() == "yes";

if (temperature < 0) Console.WriteLine("Freezing");
else if (temperature < 15) Console.WriteLine("Cold");
else if (temperature < 25) Console.WriteLine("Mild");
else Console.WriteLine("Hot");

if (raining && temperature < 15) Console.WriteLine("Stay inside!");
else if (raining) Console.WriteLine("Take an umbrella");
else Console.WriteLine("Enjoy the day");`},

{id:'switch',unit:'decisions',title:'switch',topics:['switch statement','switch expression'],mode:'program',sampleInput:'6',
 learn:[
  {p:'When you compare one value against lots of options, <code>switch</code> is tidier than a long <code>else if</code> chain.'},
  {code:cs`
int choice = 2;
switch (choice)
{
    case 1:
        Console.WriteLine("Start game");
        break;
    case 2:
    case 3:
        Console.WriteLine("Options");   // runs for 2 or 3
        break;
    default:
        Console.WriteLine("Unknown choice");
        break;
}`,caption:'switch statement'},
  {p:'Each <code>case</code> ends with <code>break</code>. <code>default</code> catches everything else.'},
  {p:'A <b>switch expression</b> is a shorter, modern form that <i>produces a value</i>. Each arm is <code>pattern =&gt; result</code>, and <code>_</code> matches anything:'},
  {code:cs`
string size = choice switch
{
    1 => "Small",
    2 or 3 => "Medium",
    _ => "Large"
};`,caption:'switch expression'}
 ],
 task:'<p>Read a day number from 1 to 7 (1 = Monday). Print the day name, then <code>Weekend</code> for days 6 and 7 or <code>Weekday</code> for the rest. For any other number print just <code>Invalid day</code>.</p><pre>Saturday\nWeekend</pre>',
 starter:'int day = int.Parse(Console.ReadLine());\n\n',
 tests:cs`
        await t.Program("6", "6\n", "Saturday\nWeekend");
        await t.Program("1", "1\n", "Monday\nWeekday");
        await t.Program("9", "9\n", "Invalid day");
        await t.Program("3", "3\n", "Wednesday\nWeekday", hidden: true);
        await t.Program("7", "7\n", "Sunday\nWeekend", hidden: true);
        await t.Program("0", "0\n", "Invalid day", hidden: true);`,
 hints:['A switch expression can turn the number into the name, with <code>_ =&gt; "Invalid day"</code> for the rest.','Then print Weekend or Weekday, but only if the day was valid.'],
 solution:cs`
int day = int.Parse(Console.ReadLine());
string name = day switch
{
    1 => "Monday",
    2 => "Tuesday",
    3 => "Wednesday",
    4 => "Thursday",
    5 => "Friday",
    6 => "Saturday",
    7 => "Sunday",
    _ => "Invalid day"
};
Console.WriteLine(name);
if (day >= 1 && day <= 7)
{
    Console.WriteLine(day >= 6 ? "Weekend" : "Weekday");
}`},

/* ======================= Loops ======================= */
{id:'while',unit:'loops',title:'while and do-while',topics:['while','do-while','sentinel'],mode:'program',sampleInput:'4\n10\n6\n0',
 learn:[
  {p:'A <code>while</code> loop repeats its block <b>as long as</b> its condition is true. The condition is checked before every pass, so the block might run zero times.'},
  {code:cs`
int countdown = 3;
while (countdown > 0)
{
    Console.WriteLine(countdown);
    countdown--;
}
Console.WriteLine("Lift off!");`,output:'3\n2\n1\nLift off!'},
  {p:'A <code>do … while</code> loop checks its condition at the <i>end</i>, so it always runs at least once. That’s handy for “ask until the answer is valid”.'},
  {code:cs`
int guess;
do
{
    guess = int.Parse(Console.ReadLine());
} while (guess != 7);`},
  {warn:'If nothing inside the loop ever makes the condition false, it runs forever. Here, code that runs for more than 8 seconds is stopped.'},
  {tip:'A <b>sentinel value</b> is a special input that means “stop”, such as 0 at the end of a list of numbers.'}
 ],
 task:'<p>Read whole numbers, one per line, until the number <b>0</b>. Then print the total and how many numbers there were (not counting the 0):</p><pre>Total: 20\nCount: 3</pre><p>(That’s for the input 4, 10, 6, 0.)</p>',
 starter:'int total = 0;\nint count = 0;\n\n',
 tests:cs`
        await t.Program("4, 10, 6, 0", "4\n10\n6\n0\n", "Total: 20\nCount: 3");
        await t.Program("just 0", "0\n", "Total: 0\nCount: 0");
        await t.Program("-5, 5, 7, 0", "-5\n5\n7\n0\n", "Total: 7\nCount: 3", hidden: true);`,
 hints:['Read the first number before the loop, then loop <code>while (number != 0)</code>.','Inside the loop: add to the total, add 1 to the count, then read the next number.'],
 solution:cs`
int total = 0;
int count = 0;
int number = int.Parse(Console.ReadLine());
while (number != 0)
{
    total += number;
    count++;
    number = int.Parse(Console.ReadLine());
}
Console.WriteLine($"Total: {total}");
Console.WriteLine($"Count: {count}");`},

{id:'for',unit:'loops',title:'for loops',topics:['for','counting'],mode:'program',sampleInput:'7',
 learn:[
  {p:'A <code>for</code> loop is the neat way to repeat something a set number of times. Its brackets hold three parts: <b>start</b>; <b>keep going while</b>; <b>step</b>.'},
  {code:cs`
for (int i = 1; i <= 5; i++)
{
    Console.WriteLine($"Line {i}");
}`,output:'Line 1\nLine 2\nLine 3\nLine 4\nLine 5'},
  {list:['Count down: <code>for (int i = 10; i &gt; 0; i--)</code>','Count in twos: <code>for (int i = 0; i &lt;= 20; i += 2)</code>','The loop variable <code>i</code> only exists inside the loop.']},
  {tip:'Programmers often count from 0, because array positions start at 0: <code>for (int i = 0; i &lt; 10; i++)</code> runs 10 times.'}
 ],
 task:'<p>Read a number <b>n</b> and print its times table from 1 to 10, like this for n = 7:</p><pre>7 x 1 = 7\n7 x 2 = 14\n…\n7 x 10 = 70</pre>',
 starter:'int n = int.Parse(Console.ReadLine());\n\n',
 tests:cs`
        string Table(int n) { var lines = new List<string>(); for (int i = 1; i <= 10; i++) lines.Add($"{n} x {i} = {n * i}"); return string.Join("\n", lines); }
        await t.Program("n = 7", "7\n", Table(7));
        await t.Program("n = 12", "12\n", Table(12));
        await t.Program("n = 1", "1\n", Table(1), hidden: true);`,
 hints:['<code>for (int i = 1; i &lt;= 10; i++)</code>','Print with <code>$"{n} x {i} = {n * i}"</code>.'],
 solution:cs`
int n = int.Parse(Console.ReadLine());
for (int i = 1; i <= 10; i++)
{
    Console.WriteLine($"{n} x {i} = {n * i}");
}`},

{id:'nested-loops',unit:'loops',title:'Nested loops',topics:['loops in loops','Console.Write'],mode:'program',sampleInput:'3',
 learn:[
  {p:'A loop can sit inside another loop. For each pass of the outer loop, the inner loop runs <i>all the way through</i>. That’s perfect for rows and columns.'},
  {code:cs`
for (int row = 1; row <= 3; row++)
{
    for (int column = 1; column <= 4; column++)
    {
        Console.Write("#");
    }
    Console.WriteLine();   // end the row
}`,output:'####\n####\n####'},
  {p:'Use <code>Console.Write</code> inside the inner loop so everything stays on one line, then <code>Console.WriteLine()</code> after it to start the next row.'},
  {tip:'If the outer loop runs 10 times and the inner loop 10 times, the inner body runs 10 × 10 = 100 times. Nested loops get slow quickly with big numbers.'}
 ],
 task:'<p>Read <b>n</b> and print an n × n multiplication grid. Separate numbers with single spaces. For n = 3:</p><pre>1 2 3\n2 4 6\n3 6 9</pre>',
 starter:'int n = int.Parse(Console.ReadLine());\n\n',
 tests:cs`
        string Grid(int n) { var rows = new List<string>(); for (int r = 1; r <= n; r++) { var cells = new List<string>(); for (int c = 1; c <= n; c++) cells.Add((r * c).ToString()); rows.Add(string.Join(" ", cells)); } return string.Join("\n", rows); }
        await t.Program("n = 3", "3\n", Grid(3));
        await t.Program("n = 5", "5\n", Grid(5));
        await t.Program("n = 1", "1\n", Grid(1), hidden: true);
        await t.Program("n = 9", "9\n", Grid(9), hidden: true);`,
 hints:['Outer loop over rows, inner loop over columns. Each cell is row × column.','A space after the last number is fine. The checker ignores spaces at the end of a line.'],
 solution:cs`
int n = int.Parse(Console.ReadLine());
for (int row = 1; row <= n; row++)
{
    for (int column = 1; column <= n; column++)
    {
        Console.Write($"{row * column} ");
    }
    Console.WriteLine();
}`},

{id:'loop-algorithms',unit:'loops',title:'break, continue and classic loop algorithms',topics:['break','continue','max/min'],mode:'program',sampleInput:'5\n8\n-2\n3\n15\n-7',
 learn:[
  {p:'<code>break</code> leaves a loop immediately. <code>continue</code> skips the rest of this pass and jumps to the next one.'},
  {code:cs`
for (int i = 1; i <= 10; i++)
{
    if (i % 2 == 0) continue;   // skip even numbers
    if (i > 7) break;           // stop completely after 7
    Console.Write(i + " ");
}`,output:'1 3 5 7'},
  {h:'Patterns worth knowing'},
  {list:['<b>Running total:</b> start <code>total = 0</code>, add each value.','<b>Counting:</b> start <code>count = 0</code>, add 1 when something matches.','<b>Largest so far:</b> start with the first value (or <code>int.MinValue</code>) and replace it whenever you see something bigger.']},
  {code:cs`
int largest = int.MinValue;
foreach (int value in new[] { 4, 19, 7 })
{
    if (value > largest) largest = value;
}
Console.WriteLine(largest); // 19`}
 ],
 task:'<p>The first line is <b>N</b>, then N whole numbers follow, one per line. Ignore any <b>negative</b> numbers. Print the largest and smallest of the rest:</p><pre>Largest: 15\nSmallest: 3</pre><p>If there were no non-negative numbers, print <code>No valid numbers</code> instead.</p>',
 starter:'int n = int.Parse(Console.ReadLine());\n\n',
 tests:cs`
        await t.Program("8, -2, 3, 15, -7", "5\n8\n-2\n3\n15\n-7\n", "Largest: 15\nSmallest: 3");
        await t.Program("all negative", "2\n-1\n-9\n", "No valid numbers");
        await t.Program("single 0", "1\n0\n", "Largest: 0\nSmallest: 0");
        await t.Program("hidden mix", "4\n100\n-100\n50\n75\n", "Largest: 100\nSmallest: 50", hidden: true);`,
 hints:['Start <code>largest = int.MinValue</code>, <code>smallest = int.MaxValue</code>, and keep a count of valid numbers.','In the loop: read the number; <code>if (number &lt; 0) continue;</code>; then update largest, smallest and the count.'],
 solution:cs`
int n = int.Parse(Console.ReadLine());
int largest = int.MinValue, smallest = int.MaxValue, valid = 0;
for (int i = 0; i < n; i++)
{
    int number = int.Parse(Console.ReadLine());
    if (number < 0) continue;
    valid++;
    if (number > largest) largest = number;
    if (number < smallest) smallest = number;
}
if (valid == 0)
{
    Console.WriteLine("No valid numbers");
}
else
{
    Console.WriteLine($"Largest: {largest}");
    Console.WriteLine($"Smallest: {smallest}");
}`},

/* ======================= Methods ======================= */
{id:'methods',unit:'methods',title:'Writing methods',topics:['return','parameters','void'],mode:'tests',
 learn:[
  {p:'A <b>method</b> is a named block of code you can call whenever you need it. It can take <b>parameters</b> (inputs) and <b>return</b> a value (an output).'},
  {code:cs`
static int Add(int a, int b)
{
    return a + b;
}

static void SayHi(string name)     // void: returns nothing
{
    Console.WriteLine($"Hi, {name}!");
}

int total = Add(3, 4);   // 7
SayHi("Ada");`},
  {list:['The type before the name (<code>int</code>) is the <b>return type</b>. <code>void</code> means the method doesn’t return anything.','<code>return</code> sends a value back and ends the method straight away.','The values you pass in (<code>3, 4</code>) are <b>arguments</b>. The variables that receive them (<code>a, b</code>) are <b>parameters</b>.','Method names use <b>PascalCase</b>: <code>CalculateTotal</code>.']},
  {p:'A method whose body is just one expression can use the <code>=&gt;</code> short form: <code>static int Square(int n) =&gt; n * n;</code>'},
  METHOD_NOTE
 ],
 task:'<p>Write three methods:</p><ul><li><code>Square(int n)</code> returns n × n.</li><li><code>IsEven(int n)</code> returns <code>true</code> if n is even.</li><li><code>Greet(string name)</code> returns <code>"Hello, NAME!"</code>.</li></ul>',
 starter:cs`
public static class Solution
{
    public static int Square(int n)
    {
        throw new NotImplementedException();
    }

    public static bool IsEven(int n)
    {
        throw new NotImplementedException();
    }

    public static string Greet(string name)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Square(4)", () => Solution.Square(4), 16);
        t.Check("Square(-3)", () => Solution.Square(-3), 9);
        t.Check("IsEven(10)", () => Solution.IsEven(10), true);
        t.Check("IsEven(7)", () => Solution.IsEven(7), false);
        t.Check("Greet(\"Ada\")", () => Solution.Greet("Ada"), "Hello, Ada!");
        t.Check("Square(0)", () => Solution.Square(0), 0, hidden: true);
        t.Check("IsEven(-4)", () => Solution.IsEven(-4), true, hidden: true);
        t.Check("IsEven(-3)", () => Solution.IsEven(-3), false, hidden: true);
        t.Check("Greet(\"Grace\")", () => Solution.Greet("Grace"), "Hello, Grace!", hidden: true);`,
 hints:['Replace each <code>throw</code> line with a <code>return</code>, eg <code>return n * n;</code>','Even means the remainder when dividing by 2 is 0: <code>n % 2 == 0</code>.'],
 solution:cs`
public static class Solution
{
    public static int Square(int n) => n * n;

    public static bool IsEven(int n) => n % 2 == 0;

    public static string Greet(string name) => $"Hello, {name}!";
}`},

{id:'parameters',unit:'methods',title:'Overloading and optional parameters',topics:['overloading','optional','named arguments'],mode:'tests',
 learn:[
  {p:'<b>Overloading</b> means having several methods with the same name but different parameters. C# picks the one that matches the arguments you pass.'},
  {code:cs`
static int Biggest(int a, int b) => a > b ? a : b;
static int Biggest(int a, int b, int c) => Biggest(Biggest(a, b), c);

Biggest(3, 9);      // calls the 2-parameter version
Biggest(3, 9, 4);   // calls the 3-parameter version`},
  {p:'<code>condition ? a : b</code> is the <b>conditional operator</b>: if the condition is true you get a, otherwise b.'},
  {p:'An <b>optional parameter</b> has a default value, so callers can leave it out. <b>Named arguments</b> let you say which parameter you mean:'},
  {code:cs`
static string Line(int length = 10, char symbol = '-') => new string(symbol, length);

Line();                 // "----------"
Line(3);                // "---"
Line(symbol: '*');      // "**********"`},
  METHOD_NOTE
 ],
 task:'<ul><li><code>Area(double radius)</code> returns the area of a circle (π r², using <code>Math.PI</code>).</li><li><code>Area(double width, double height)</code> returns the area of a rectangle.</li><li><code>Repeat(string text, int times = 2, string separator = " ")</code> returns the text repeated <code>times</code> times, joined by the separator. <code>Repeat("ha")</code> → <code>"ha ha"</code>, and <code>Repeat("ho", 3, "-")</code> → <code>"ho-ho-ho"</code>.</li></ul>',
 starter:cs`
public static class Solution
{
    public static double Area(double radius)
    {
        throw new NotImplementedException();
    }

    // Write the rectangle version of Area here.

    public static string Repeat(string text, int times = 2, string separator = " ")
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Area(1)", () => Solution.Area(1), Math.PI);
        t.Check("Area(2.5)", () => Solution.Area(2.5), Math.PI * 6.25);
        t.Check("Area(3, 4)", () => Solution.Area(3, 4), 12.0);
        t.Check("Repeat(\"ha\")", () => Solution.Repeat("ha"), "ha ha");
        t.Check("Repeat(\"ho\", 3, \"-\")", () => Solution.Repeat("ho", 3, "-"), "ho-ho-ho");
        t.Check("Repeat(\"x\", times: 4)", () => Solution.Repeat("x", times: 4), "x x x x", hidden: true);
        t.Check("Repeat(\"solo\", 1)", () => Solution.Repeat("solo", 1), "solo", hidden: true);
        t.Check("Area(0.5, 10)", () => Solution.Area(0.5, 10), 5.0, hidden: true);`,
 hints:['The rectangle version is <code>public static double Area(double width, double height)</code>.','For Repeat, build it in a loop, or use <code>string.Join(separator, Enumerable.Repeat(text, times))</code>.'],
 solution:cs`
public static class Solution
{
    public static double Area(double radius) => Math.PI * radius * radius;

    public static double Area(double width, double height) => width * height;

    public static string Repeat(string text, int times = 2, string separator = " ")
    {
        string result = "";
        for (int i = 0; i < times; i++)
        {
            if (i > 0) result += separator;
            result += text;
        }
        return result;
    }
}`},

{id:'ref-out',unit:'methods',title:'ref, out and TryParse',topics:['ref','out','TryParse'],mode:'tests',
 learn:[
  {p:'Normally a method gets a <b>copy</b> of each value you pass in, so changing a parameter doesn’t change the caller’s variable. <code>ref</code> passes the variable itself instead:'},
  {code:cs`
static void Double(ref int number) => number *= 2;

int x = 5;
Double(ref x);
Console.WriteLine(x); // 10`},
  {p:'<code>out</code> is for extra results: the method <i>must</i> set the out parameter before it finishes. The best-known example is <code>int.TryParse</code>, which converts safely and tells you whether it worked:'},
  {code:cs`
if (int.TryParse("42", out int value))
{
    Console.WriteLine(value + 1); // 43
}
else
{
    Console.WriteLine("Not a number");
}`},
  {tip:'Prefer <code>TryParse</code> to <code>Parse</code> for anything a user typed: bad input gives you <code>false</code> instead of crashing your program.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>TryParseScore(string text, out int score)</code> returns <code>true</code> and sets score if the text is a whole number from 0 to 100. Otherwise it returns <code>false</code> and sets score to 0.</li><li><code>Swap(ref int a, ref int b)</code> swaps the two variables’ values.</li></ul>',
 starter:cs`
public static class Solution
{
    public static bool TryParseScore(string text, out int score)
    {
        throw new NotImplementedException();
    }

    public static void Swap(ref int a, ref int b)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("TryParseScore(\"42\")", () => { bool ok = Solution.TryParseScore("42", out int s); return (ok, s); }, (true, 42));
        t.Check("TryParseScore(\"abc\")", () => { bool ok = Solution.TryParseScore("abc", out int s); return (ok, s); }, (false, 0));
        t.Check("TryParseScore(\"101\")", () => { bool ok = Solution.TryParseScore("101", out int s); return (ok, s); }, (false, 0));
        t.That("Swap(ref a, ref b) with a = 3, b = 8", () => { int a = 3, b = 8; Solution.Swap(ref a, ref b); return a == 8 && b == 3; }, "a = 8, b = 3");
        t.Check("TryParseScore(\"0\")", () => { bool ok = Solution.TryParseScore("0", out int s); return (ok, s); }, (true, 0), hidden: true);
        t.Check("TryParseScore(\"100\")", () => { bool ok = Solution.TryParseScore("100", out int s); return (ok, s); }, (true, 100), hidden: true);
        t.Check("TryParseScore(\"-1\")", () => { bool ok = Solution.TryParseScore("-1", out int s); return (ok, s); }, (false, 0), hidden: true);
        t.That("Swap with equal values", () => { int a = 5, b = 5; Solution.Swap(ref a, ref b); return a == 5 && b == 5; }, "a = 5, b = 5", hidden: true);`,
 hints:['Use <code>int.TryParse(text, out score)</code>, then also check the range.','For Swap you need a temporary variable: <code>int temp = a; a = b; b = temp;</code>'],
 solution:cs`
public static class Solution
{
    public static bool TryParseScore(string text, out int score)
    {
        if (int.TryParse(text, out score) && score >= 0 && score <= 100)
        {
            return true;
        }
        score = 0;
        return false;
    }

    public static void Swap(ref int a, ref int b)
    {
        int temp = a;
        a = b;
        b = temp;
    }
}`},

{id:'recursion',unit:'methods',title:'Recursion',topics:['base case','call stack'],mode:'tests',
 learn:[
  {p:'A <b>recursive</b> method calls itself, each time on a smaller version of the problem, until it reaches a <b>base case</b> it can answer directly.'},
  {code:cs`
static int Factorial(int n)
{
    if (n <= 1) return 1;          // base case
    return n * Factorial(n - 1);   // recursive case
}
// Factorial(4) = 4 * Factorial(3) = 4 * 3 * Factorial(2) = 4 * 3 * 2 * 1 = 24`},
  {p:'Each call waits on the <b>call stack</b> until the call it made returns. Without a base case the calls never stop, and the program crashes with a <code>StackOverflowException</code>.'},
  {tip:'Anything recursion can do, a loop can do too. Recursion shines when the data is naturally nested, like folders inside folders or trees.'},
  METHOD_NOTE
 ],
 task:'<p>Write these <b>recursively</b>:</p><ul><li><code>long Factorial(int n)</code>, where Factorial(0) = 1.</li><li><code>int SumDigits(int n)</code> for n ≥ 0: <code>SumDigits(4096)</code> → 19.</li><li><code>int Power(int baseValue, int exponent)</code> for exponent ≥ 0.</li></ul>',
 starter:cs`
public static class Solution
{
    public static long Factorial(int n)
    {
        throw new NotImplementedException();
    }

    public static int SumDigits(int n)
    {
        throw new NotImplementedException();
    }

    public static int Power(int baseValue, int exponent)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Factorial(5)", () => Solution.Factorial(5), 120L);
        t.Check("Factorial(0)", () => Solution.Factorial(0), 1L);
        t.Check("Factorial(20)", () => Solution.Factorial(20), 2432902008176640000L);
        t.Check("SumDigits(4096)", () => Solution.SumDigits(4096), 19);
        t.Check("SumDigits(7)", () => Solution.SumDigits(7), 7);
        t.Check("Power(2, 10)", () => Solution.Power(2, 10), 1024);
        t.Check("Power(5, 0)", () => Solution.Power(5, 0), 1);
        t.Check("SumDigits(0)", () => Solution.SumDigits(0), 0, hidden: true);
        t.Check("SumDigits(999999)", () => Solution.SumDigits(999999), 54, hidden: true);
        t.Check("Power(-3, 3)", () => Solution.Power(-3, 3), -27, hidden: true);`,
 hints:['SumDigits: the last digit is <code>n % 10</code> and the rest is <code>n / 10</code>. The base case is n &lt; 10.','Power: base case exponent == 0 returns 1. Otherwise baseValue × Power(baseValue, exponent − 1).'],
 solution:cs`
public static class Solution
{
    public static long Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);

    public static int SumDigits(int n) => n < 10 ? n : n % 10 + SumDigits(n / 10);

    public static int Power(int baseValue, int exponent) =>
        exponent == 0 ? 1 : baseValue * Power(baseValue, exponent - 1);
}`},

/* ======================= Arrays and collections ======================= */
{id:'arrays',unit:'collections',title:'Arrays',topics:['int[]','Length','foreach'],mode:'tests',
 learn:[
  {p:'An <b>array</b> stores a fixed number of values of the same type. Positions (<b>indexes</b>) start at 0.'},
  {code:cs`
int[] scores = { 12, 7, 19, 4 };
int[] empty = new int[5];        // five zeros

Console.WriteLine(scores[0]);    // 12
Console.WriteLine(scores.Length); // 4
scores[1] = 8;                   // change one value

foreach (int score in scores)    // visit every value
{
    Console.WriteLine(score);
}`},
  {p:'Use <code>foreach</code> when you just need each value, and a <code>for</code> loop when you also need the index: <code>for (int i = 0; i &lt; scores.Length; i++)</code>.'},
  {warn:'The last index is <code>Length - 1</code>. Going past it throws an <code>IndexOutOfRangeException</code>.'},
  {tip:'Arrays are <b>reference types</b>: if a method changes an array you pass in, the caller sees the change. To leave the original alone, make a new array.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>Sum(int[] numbers)</code> returns the total.</li><li><code>CountAbove(int[] numbers, int limit)</code> returns how many values are greater than <code>limit</code>.</li><li><code>Reversed(int[] numbers)</code> returns a <b>new</b> array in reverse order, leaving the original unchanged.</li></ul>',
 starter:cs`
public static class Solution
{
    public static int Sum(int[] numbers)
    {
        throw new NotImplementedException();
    }

    public static int CountAbove(int[] numbers, int limit)
    {
        throw new NotImplementedException();
    }

    public static int[] Reversed(int[] numbers)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Sum([3, 5, 9])", () => Solution.Sum(new[] { 3, 5, 9 }), 17);
        t.Check("Sum([])", () => Solution.Sum(new int[0]), 0);
        t.Check("CountAbove([1, 8, 3, 12], 4)", () => Solution.CountAbove(new[] { 1, 8, 3, 12 }, 4), 2);
        t.Check("Reversed([1, 2, 3])", () => Solution.Reversed(new[] { 1, 2, 3 }), new[] { 3, 2, 1 });
        t.That("Reversed leaves the original unchanged", () => { var original = new[] { 4, 5, 6 }; Solution.Reversed(original); return original[0] == 4 && original[2] == 6; }, "original still [4, 5, 6]");
        var random = new Random();
        for (int i = 0; i < 3; i++)
        {
            var data = Enumerable.Range(0, random.Next(1, 9)).Select(_ => random.Next(-20, 50)).ToArray();
            int limit = random.Next(0, 30);
            t.Check($"Sum([{string.Join(", ", data)}])", () => Solution.Sum(data), data.Sum(), hidden: true);
            t.Check($"CountAbove([{string.Join(", ", data)}], {limit})", () => Solution.CountAbove(data, limit), data.Count(x => x > limit), hidden: true);
            t.Check($"Reversed([{string.Join(", ", data)}])", () => Solution.Reversed((int[])data.Clone()), data.Reverse().ToArray(), hidden: true);
        }`,
 hints:['Make the new array the same size: <code>int[] result = new int[numbers.Length];</code>','Position i of the result is <code>numbers[numbers.Length - 1 - i]</code>.'],
 solution:cs`
public static class Solution
{
    public static int Sum(int[] numbers)
    {
        int total = 0;
        foreach (int n in numbers) total += n;
        return total;
    }

    public static int CountAbove(int[] numbers, int limit)
    {
        int count = 0;
        foreach (int n in numbers) if (n > limit) count++;
        return count;
    }

    public static int[] Reversed(int[] numbers)
    {
        int[] result = new int[numbers.Length];
        for (int i = 0; i < numbers.Length; i++)
        {
            result[i] = numbers[numbers.Length - 1 - i];
        }
        return result;
    }
}`},

{id:'2d-arrays',unit:'collections',title:'2D arrays',topics:['int[,]','GetLength','grids'],mode:'tests',
 learn:[
  {p:'A <b>2D array</b> is a grid with rows and columns. Write it as <code>int[,]</code> and reach a cell with <code>grid[row, column]</code>.'},
  {code:cs`
int[,] grid =
{
    { 1, 2, 3 },
    { 4, 5, 6 }
};
Console.WriteLine(grid[1, 2]);         // 6 (row 1, column 2)
int rows = grid.GetLength(0);          // 2
int columns = grid.GetLength(1);       // 3

for (int r = 0; r < rows; r++)
{
    for (int c = 0; c < columns; c++)
    {
        Console.Write(grid[r, c] + " ");
    }
    Console.WriteLine();
}`},
  {p:'Create an empty grid with <code>new int[rows, columns]</code>. Every cell starts at 0.'},
  {tip:'C# also has <b>jagged arrays</b> (<code>int[][]</code>): an array of arrays, where each row can be a different length.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>RowTotals(int[,] grid)</code> returns an array with the total of each row.</li><li><code>Count(int[,] grid, int value)</code> returns how many cells equal <code>value</code>.</li><li><code>Identity(int size)</code> returns a size × size grid with 1s on the diagonal from top left to bottom right, and 0s everywhere else.</li></ul>',
 starter:cs`
public static class Solution
{
    public static int[] RowTotals(int[,] grid)
    {
        throw new NotImplementedException();
    }

    public static int Count(int[,] grid, int value)
    {
        throw new NotImplementedException();
    }

    public static int[,] Identity(int size)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        var grid = new int[,] { { 1, 2, 3 }, { 4, 5, 6 } };
        t.Check("RowTotals([[1,2,3],[4,5,6]])", () => Solution.RowTotals(grid), new[] { 6, 15 });
        t.Check("Count(grid of 7s and 0s, 7)", () => Solution.Count(new int[,] { { 7, 0 }, { 7, 7 } }, 7), 3);
        t.Check("Count(..., 9)", () => Solution.Count(grid, 9), 0);
        t.That("Identity(3)", () => { var m = Solution.Identity(3); return m.GetLength(0) == 3 && m.GetLength(1) == 3 && m[0,0] == 1 && m[1,1] == 1 && m[2,2] == 1 && m[0,1] == 0 && m[2,0] == 0; }, "3 × 3 with 1s on the diagonal");
        t.That("Identity(1)", () => { var m = Solution.Identity(1); return m.Length == 1 && m[0,0] == 1; }, "[[1]]", hidden: true);
        t.Check("RowTotals of a 3 × 1 grid", () => Solution.RowTotals(new int[,] { { 5 }, { -5 }, { 9 } }), new[] { 5, -5, 9 }, hidden: true);
        t.That("Identity(4) has exactly four 1s", () => { var m = Solution.Identity(4); int ones = 0; foreach (var v in m) if (v == 1) ones++; return ones == 4 && m.Length == 16; }, "four 1s in 16 cells", hidden: true);`,
 hints:['RowTotals: make <code>new int[grid.GetLength(0)]</code> and add each cell into <code>totals[r]</code>.','Identity: a cell is on the diagonal when its row equals its column.'],
 solution:cs`
public static class Solution
{
    public static int[] RowTotals(int[,] grid)
    {
        int[] totals = new int[grid.GetLength(0)];
        for (int r = 0; r < grid.GetLength(0); r++)
            for (int c = 0; c < grid.GetLength(1); c++)
                totals[r] += grid[r, c];
        return totals;
    }

    public static int Count(int[,] grid, int value)
    {
        int count = 0;
        foreach (int cell in grid) if (cell == value) count++;
        return count;
    }

    public static int[,] Identity(int size)
    {
        int[,] result = new int[size, size];
        for (int i = 0; i < size; i++) result[i, i] = 1;
        return result;
    }
}`},

{id:'lists',unit:'collections',title:'List<T>',topics:['List','Add','Remove','Count'],mode:'tests',
 learn:[
  {p:'A <code>List&lt;T&gt;</code> is like an array that can grow and shrink. The <code>T</code> in angle brackets is the type it holds: <code>List&lt;string&gt;</code>, <code>List&lt;int&gt;</code>…'},
  {code:cs`
var names = new List<string> { "Ada", "Alan" };
names.Add("Grace");               // [Ada, Alan, Grace]
names.Insert(0, "Tim");           // [Tim, Ada, Alan, Grace]
names.Remove("Alan");             // [Tim, Ada, Grace]
Console.WriteLine(names.Count);   // 3 (Count, not Length)
Console.WriteLine(names[1]);      // Ada
Console.WriteLine(names.Contains("Grace")); // True
names.RemoveAll(n => n.StartsWith("T"));    // removes Tim`},
  {warn:'Don’t add or remove items inside a <code>foreach</code> over the same list: it throws an exception. Loop backwards with <code>for</code>, or use <code>RemoveAll</code>.'},
  {tip:'<code>n =&gt; n.StartsWith("T")</code> is a <b>lambda</b>: a tiny inline function. You’ll see lots more of these in the LINQ unit.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>LongWords(List&lt;string&gt; words, int minLength)</code> returns a new list of the words with at least <code>minLength</code> characters, in their original order.</li><li><code>RunningTotals(List&lt;int&gt; numbers)</code> returns a list where each item is the total so far: [3, 1, 4] → [3, 4, 8].</li><li><code>RemoveNegatives(List&lt;int&gt; numbers)</code> removes every negative number from the list itself (it returns nothing).</li></ul>',
 starter:cs`
public static class Solution
{
    public static List<string> LongWords(List<string> words, int minLength)
    {
        throw new NotImplementedException();
    }

    public static List<int> RunningTotals(List<int> numbers)
    {
        throw new NotImplementedException();
    }

    public static void RemoveNegatives(List<int> numbers)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("LongWords([cat, horse, ox, zebra], 4)", () => Solution.LongWords(new List<string> { "cat", "horse", "ox", "zebra" }, 4), new List<string> { "horse", "zebra" });
        t.Check("RunningTotals([3, 1, 4])", () => Solution.RunningTotals(new List<int> { 3, 1, 4 }), new List<int> { 3, 4, 8 });
        t.Check("RunningTotals([])", () => Solution.RunningTotals(new List<int>()), new List<int>());
        t.That("RemoveNegatives([4, -1, -2, 7, -3])", () => { var list = new List<int> { 4, -1, -2, 7, -3 }; Solution.RemoveNegatives(list); return list.SequenceEqual(new[] { 4, 7 }); }, "list becomes [4, 7]");
        t.Check("LongWords([], 1)", () => Solution.LongWords(new List<string>(), 1), new List<string>(), hidden: true);
        t.Check("RunningTotals([5, -5, 5])", () => Solution.RunningTotals(new List<int> { 5, -5, 5 }), new List<int> { 5, 0, 5 }, hidden: true);
        t.That("RemoveNegatives keeps 0", () => { var list = new List<int> { 0, -9, 0 }; Solution.RemoveNegatives(list); return list.SequenceEqual(new[] { 0, 0 }); }, "list becomes [0, 0]", hidden: true);`,
 hints:['Build the new list with a loop and <code>result.Add(word)</code>.','For RemoveNegatives, <code>numbers.RemoveAll(n =&gt; n &lt; 0);</code> does it in one line.'],
 solution:cs`
public static class Solution
{
    public static List<string> LongWords(List<string> words, int minLength)
    {
        var result = new List<string>();
        foreach (var word in words)
        {
            if (word.Length >= minLength) result.Add(word);
        }
        return result;
    }

    public static List<int> RunningTotals(List<int> numbers)
    {
        var result = new List<int>();
        int total = 0;
        foreach (int n in numbers)
        {
            total += n;
            result.Add(total);
        }
        return result;
    }

    public static void RemoveNegatives(List<int> numbers) => numbers.RemoveAll(n => n < 0);
}`},

{id:'dictionaries',unit:'collections',title:'Dictionary<TKey, TValue>',topics:['Dictionary','ContainsKey','TryGetValue'],mode:'tests',
 learn:[
  {p:'A <b>dictionary</b> stores <b>key → value</b> pairs, so you can look a value up by its key instantly. Keys are unique.'},
  {code:cs`
var ages = new Dictionary<string, int>
{
    ["Ada"] = 36,
    ["Alan"] = 41
};
ages["Grace"] = 85;               // add, or replace if it exists
Console.WriteLine(ages["Ada"]);   // 36

if (ages.TryGetValue("Tim", out int timAge)) Console.WriteLine(timAge);
else Console.WriteLine("No Tim");

foreach (var pair in ages)
{
    Console.WriteLine($"{pair.Key}: {pair.Value}");
}`},
  {warn:'Reading a key that doesn’t exist, like <code>ages["Tim"]</code>, throws <code>KeyNotFoundException</code>. Check with <code>ContainsKey</code> or use <code>TryGetValue</code>.'},
  {h:'The counting pattern'},
  {code:cs`
var counts = new Dictionary<char, int>();
foreach (char letter in "banana")
{
    counts[letter] = counts.GetValueOrDefault(letter) + 1;
}
// b: 1, a: 3, n: 2`},
  METHOD_NOTE
 ],
 task:'<ul><li><code>WordCounts(string sentence)</code> returns how many times each word appears. Make words lower case and split on spaces: <code>"The cat the hat"</code> → { the: 2, cat: 1, hat: 1 }.</li><li><code>MostCommonWord(string sentence)</code> returns the most frequent word (lower case). If there’s a tie, return the one that comes first alphabetically.</li></ul>',
 starter:cs`
public static class Solution
{
    public static Dictionary<string, int> WordCounts(string sentence)
    {
        throw new NotImplementedException();
    }

    public static string MostCommonWord(string sentence)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("WordCounts(\"The cat the hat\")", () => Solution.WordCounts("The cat the hat"), new Dictionary<string, int> { ["the"] = 2, ["cat"] = 1, ["hat"] = 1 });
        t.Check("WordCounts(\"hello\")", () => Solution.WordCounts("hello"), new Dictionary<string, int> { ["hello"] = 1 });
        t.Check("MostCommonWord(\"a b b c c c\")", () => Solution.MostCommonWord("a b b c c c"), "c");
        t.Check("MostCommonWord(\"dog cat Dog CAT\") (tie)", () => Solution.MostCommonWord("dog cat Dog CAT"), "cat");
        t.Check("WordCounts(\"Go go GO\")", () => Solution.WordCounts("Go go GO"), new Dictionary<string, int> { ["go"] = 3 }, hidden: true);
        t.Check("MostCommonWord(\"zebra apple\")", () => Solution.MostCommonWord("zebra apple"), "apple", hidden: true);`,
 hints:['<code>sentence.ToLower().Split(\' \', StringSplitOptions.RemoveEmptyEntries)</code> gives you the words.','For MostCommonWord, loop over the counts, keeping the best word. Replace it if a count is higher, or equal with <code>string.Compare(word, best) &lt; 0</code>.'],
 solution:cs`
public static class Solution
{
    public static Dictionary<string, int> WordCounts(string sentence)
    {
        var counts = new Dictionary<string, int>();
        foreach (var word in sentence.ToLower().Split(' ', StringSplitOptions.RemoveEmptyEntries))
        {
            counts[word] = counts.GetValueOrDefault(word) + 1;
        }
        return counts;
    }

    public static string MostCommonWord(string sentence)
    {
        string best = null;
        int bestCount = 0;
        foreach (var pair in WordCounts(sentence))
        {
            if (pair.Value > bestCount || (pair.Value == bestCount && string.CompareOrdinal(pair.Key, best) < 0))
            {
                best = pair.Key;
                bestCount = pair.Value;
            }
        }
        return best;
    }
}`},

{id:'sets-stacks-queues',unit:'collections',title:'HashSet, Stack and Queue',topics:['HashSet','Stack','Queue'],mode:'tests',
 learn:[
  {table:[['Collection','What it’s for','Key methods'],['<code>HashSet&lt;T&gt;</code>','unique items, very fast “is it in here?” checks','<code>Add</code> (returns false if it was already there), <code>Contains</code>, <code>IntersectWith</code>'],['<code>Stack&lt;T&gt;</code>','last in, first out (LIFO), like a pile of plates','<code>Push</code>, <code>Pop</code>, <code>Peek</code>'],['<code>Queue&lt;T&gt;</code>','first in, first out (FIFO), like a real queue','<code>Enqueue</code>, <code>Dequeue</code>, <code>Peek</code>']]},
  {code:cs`
var seen = new HashSet<string>();
seen.Add("red");
Console.WriteLine(seen.Add("red"));   // False: already there

var undo = new Stack<string>();
undo.Push("type A"); undo.Push("type B");
Console.WriteLine(undo.Pop());        // type B (the last one in)

var line = new Queue<string>();
line.Enqueue("Ada"); line.Enqueue("Alan");
Console.WriteLine(line.Dequeue());    // Ada (the first one in)`},
  {tip:'Stacks are perfect for matching brackets: push each opening bracket, and when you meet a closing one, pop and check they pair up.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>HasDuplicates(int[] items)</code> returns true if any value appears more than once.</li><li><code>IsBalanced(string text)</code> returns true if every bracket <code>( [ {</code> is closed by its matching <code>) ] }</code> in the right order. Ignore all other characters: <code>"{a[b](c)}"</code> → true and <code>"([)]"</code> → false.</li><li><code>CommonItems(int[] a, int[] b)</code> returns the values found in both arrays, without repeats, sorted smallest first.</li></ul>',
 starter:cs`
public static class Solution
{
    public static bool HasDuplicates(int[] items)
    {
        throw new NotImplementedException();
    }

    public static bool IsBalanced(string text)
    {
        throw new NotImplementedException();
    }

    public static List<int> CommonItems(int[] a, int[] b)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("HasDuplicates([1, 2, 3, 2])", () => Solution.HasDuplicates(new[] { 1, 2, 3, 2 }), true);
        t.Check("HasDuplicates([1, 2, 3])", () => Solution.HasDuplicates(new[] { 1, 2, 3 }), false);
        t.Check("IsBalanced(\"{a[b](c)}\")", () => Solution.IsBalanced("{a[b](c)}"), true);
        t.Check("IsBalanced(\"([)]\")", () => Solution.IsBalanced("([)]"), false);
        t.Check("IsBalanced(\"((\")", () => Solution.IsBalanced("(("), false);
        t.Check("CommonItems([5, 1, 3, 3], [3, 5, 7])", () => Solution.CommonItems(new[] { 5, 1, 3, 3 }, new[] { 3, 5, 7 }), new List<int> { 3, 5 });
        t.Check("IsBalanced(\"\")", () => Solution.IsBalanced(""), true, hidden: true);
        t.Check("IsBalanced(\")(\")", () => Solution.IsBalanced(")("), false, hidden: true);
        t.Check("HasDuplicates([])", () => Solution.HasDuplicates(new int[0]), false, hidden: true);
        t.Check("CommonItems([1, 2], [3, 4])", () => Solution.CommonItems(new[] { 1, 2 }, new[] { 3, 4 }), new List<int>(), hidden: true);`,
 hints:['HasDuplicates: <code>if (!seen.Add(item)) return true;</code>','IsBalanced: on a closing bracket, if the stack is empty or the popped bracket doesn’t match, return false. At the end, the stack must be empty.'],
 solution:cs`
public static class Solution
{
    public static bool HasDuplicates(int[] items)
    {
        var seen = new HashSet<int>();
        foreach (int item in items)
        {
            if (!seen.Add(item)) return true;
        }
        return false;
    }

    public static bool IsBalanced(string text)
    {
        var open = new Stack<char>();
        foreach (char c in text)
        {
            if (c == '(' || c == '[' || c == '{') open.Push(c);
            else if (c == ')' || c == ']' || c == '}')
            {
                if (open.Count == 0) return false;
                char expected = c == ')' ? '(' : c == ']' ? '[' : '{';
                if (open.Pop() != expected) return false;
            }
        }
        return open.Count == 0;
    }

    public static List<int> CommonItems(int[] a, int[] b)
    {
        var common = new HashSet<int>(a);
        common.IntersectWith(b);
        var result = new List<int>(common);
        result.Sort();
        return result;
    }
}`},

/* ======================= Working with text ======================= */
{id:'string-methods',unit:'text',title:'Splitting, joining and searching',topics:['Split','Join','IndexOf','Substring'],mode:'tests',
 learn:[
  {table:[['Code','Result'],['<code>"a,b,c".Split(\',\')</code>','["a", "b", "c"]'],['<code>string.Join("-", parts)</code>','"a-b-c"'],['<code>"banana".IndexOf("an")</code>','1 (−1 if not found)'],['<code>"banana".Substring(2, 3)</code>','"nan" (start at 2, take 3)'],['<code>"Hello".StartsWith("He")</code>','true'],['<code>"Hi there".Replace("there", "you")</code>','"Hi you"']]},
  {p:'Many string methods let you ignore upper and lower case by passing <code>StringComparison.OrdinalIgnoreCase</code>:'},
  {code:cs`
string title = "The Hobbit";
bool startsWithThe = title.StartsWith("the", StringComparison.OrdinalIgnoreCase); // true
bool same = string.Equals("ADA", "ada", StringComparison.OrdinalIgnoreCase);       // true

string[] words = "  lots   of   spaces ".Split(' ', StringSplitOptions.RemoveEmptyEntries);
Console.WriteLine(words.Length); // 3`},
  METHOD_NOTE
 ],
 task:'<ul><li><code>Initials(string fullName)</code>: <code>"ada king lovelace"</code> → <code>"AKL"</code> (any number of names, possibly with extra spaces).</li><li><code>CountWord(string text, string word)</code> counts whole-word matches, ignoring case: <code>("The cat and THE dog", "the")</code> → 2.</li><li><code>Censor(string text, string word)</code> replaces every appearance of <code>word</code> (ignoring case) with asterisks of the same length: <code>("Darn it, DARN", "darn")</code> → <code>"**** it, ****"</code>.</li></ul>',
 starter:cs`
public static class Solution
{
    public static string Initials(string fullName)
    {
        throw new NotImplementedException();
    }

    public static int CountWord(string text, string word)
    {
        throw new NotImplementedException();
    }

    public static string Censor(string text, string word)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Initials(\"ada king lovelace\")", () => Solution.Initials("ada king lovelace"), "AKL");
        t.Check("Initials(\"  Grace   Hopper \")", () => Solution.Initials("  Grace   Hopper "), "GH");
        t.Check("CountWord(\"The cat and THE dog\", \"the\")", () => Solution.CountWord("The cat and THE dog", "the"), 2);
        t.Check("CountWord(\"there they them\", \"the\")", () => Solution.CountWord("there they them", "the"), 0);
        t.Check("Censor(\"Darn it, DARN\", \"darn\")", () => Solution.Censor("Darn it, DARN", "darn"), "**** it, ****");
        t.Check("Initials(\"x\")", () => Solution.Initials("x"), "X", hidden: true);
        t.Check("Censor(\"nothing here\", \"bad\")", () => Solution.Censor("nothing here", "bad"), "nothing here", hidden: true);
        t.Check("CountWord(\"go go go\", \"GO\")", () => Solution.CountWord("go go go", "GO"), 3, hidden: true);`,
 hints:['Split with <code>StringSplitOptions.RemoveEmptyEntries</code> so extra spaces don’t give empty words.','Censor: <code>text.Replace(word, new string(\'*\', word.Length), StringComparison.OrdinalIgnoreCase)</code>.'],
 solution:cs`
public static class Solution
{
    public static string Initials(string fullName)
    {
        string result = "";
        foreach (var part in fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries))
        {
            result += char.ToUpper(part[0]);
        }
        return result;
    }

    public static int CountWord(string text, string word)
    {
        int count = 0;
        foreach (var part in text.Split(' ', StringSplitOptions.RemoveEmptyEntries))
        {
            if (string.Equals(part, word, StringComparison.OrdinalIgnoreCase)) count++;
        }
        return count;
    }

    public static string Censor(string text, string word) =>
        text.Replace(word, new string('*', word.Length), StringComparison.OrdinalIgnoreCase);
}`},

{id:'chars-stringbuilder',unit:'text',title:'Characters and StringBuilder',topics:['char','StringBuilder'],mode:'tests',
 learn:[
  {p:'A <code>char</code> is a single character, written in single quotes: <code>\'a\'</code>. The <code>char</code> type has handy tests:'},
  {list:['<code>char.IsLetter(c)</code>, <code>char.IsDigit(c)</code>, <code>char.IsWhiteSpace(c)</code>, <code>char.IsUpper(c)</code>','<code>char.ToUpper(c)</code>, <code>char.ToLower(c)</code>','Characters are numbers underneath: <code>\'a\' + 1</code> is 98, and <code>(char)(\'a\' + 1)</code> is <code>\'b\'</code>.']},
  {p:'Because strings are immutable, <code>result += something</code> inside a big loop makes a brand new string every time. A <code>StringBuilder</code> builds text efficiently:'},
  {code:cs`
var builder = new StringBuilder();
for (int i = 1; i <= 3; i++)
{
    builder.Append(i).Append(", ");
}
builder.Length -= 2;                 // remove the final ", "
Console.WriteLine(builder.ToString()); // 1, 2, 3`},
  METHOD_NOTE
 ],
 task:'<ul><li><code>IsPalindrome(string text)</code>: true if the letters read the same both ways, ignoring case and anything that isn’t a letter. <code>"Never odd or even"</code> → true.</li><li><code>Compress(string text)</code>: replace each run of a repeated character with the character and its count: <code>"aaabcc"</code> → <code>"a3b1c2"</code>.</li><li><code>Capitalise(string sentence)</code>: make the first letter of each word upper case and the rest lower case: <code>"hELLO wORLD"</code> → <code>"Hello World"</code>. Words are separated by single spaces.</li></ul>',
 starter:cs`
public static class Solution
{
    public static bool IsPalindrome(string text)
    {
        throw new NotImplementedException();
    }

    public static string Compress(string text)
    {
        throw new NotImplementedException();
    }

    public static string Capitalise(string sentence)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("IsPalindrome(\"Never odd or even\")", () => Solution.IsPalindrome("Never odd or even"), true);
        t.Check("IsPalindrome(\"Hello\")", () => Solution.IsPalindrome("Hello"), false);
        t.Check("Compress(\"aaabcc\")", () => Solution.Compress("aaabcc"), "a3b1c2");
        t.Check("Compress(\"\")", () => Solution.Compress(""), "");
        t.Check("Capitalise(\"hELLO wORLD\")", () => Solution.Capitalise("hELLO wORLD"), "Hello World");
        t.Check("IsPalindrome(\"A man, a plan, a canal: Panama!\")", () => Solution.IsPalindrome("A man, a plan, a canal: Panama!"), true, hidden: true);
        t.Check("Compress(\"zzzzzzzzzzzz\")", () => Solution.Compress("zzzzzzzzzzzz"), "z12", hidden: true);
        t.Check("Compress(\"abab\")", () => Solution.Compress("abab"), "a1b1a1b1", hidden: true);
        t.Check("Capitalise(\"c\")", () => Solution.Capitalise("c"), "C", hidden: true);`,
 hints:['IsPalindrome: build a string of just the lower-case letters, then compare it with its reverse.','Compress: walk along the string counting how long each run is. When the character changes, append the character and its count.'],
 solution:cs`
public static class Solution
{
    public static bool IsPalindrome(string text)
    {
        var letters = new StringBuilder();
        foreach (char c in text) if (char.IsLetter(c)) letters.Append(char.ToLower(c));
        string forwards = letters.ToString();
        for (int i = 0; i < forwards.Length / 2; i++)
        {
            if (forwards[i] != forwards[forwards.Length - 1 - i]) return false;
        }
        return true;
    }

    public static string Compress(string text)
    {
        var result = new StringBuilder();
        int i = 0;
        while (i < text.Length)
        {
            int runEnd = i;
            while (runEnd < text.Length && text[runEnd] == text[i]) runEnd++;
            result.Append(text[i]).Append(runEnd - i);
            i = runEnd;
        }
        return result.ToString();
    }

    public static string Capitalise(string sentence)
    {
        var words = sentence.Split(' ');
        for (int i = 0; i < words.Length; i++)
        {
            if (words[i].Length > 0)
                words[i] = char.ToUpper(words[i][0]) + words[i].Substring(1).ToLower();
        }
        return string.Join(" ", words);
    }
}`},

{id:'formatting',unit:'text',title:'Formatting numbers',topics:['format strings','alignment','decimal'],mode:'tests',
 learn:[
  {p:'Inside an interpolated string, a colon after the value lets you choose its <b>format</b>:'},
  {table:[['Code','Result'],['<code>$"{3.14159:F2}"</code>','3.14 (2 decimal places)'],['<code>$"{1234567:N0}"</code>','1,234,567'],['<code>$"{7:000}"</code>','007'],['<code>$"{0.25:0.0%}"</code>','25.0%'],['<code>$"[{"hi",6}]"</code>','[    hi] (right-aligned in 6 characters)'],['<code>$"[{"hi",-6}]"</code>','[hi    ] (left-aligned)']]},
  {p:'Use <code>decimal</code> (with an <code>m</code> suffix: <code>9.99m</code>) for money. A <code>double</code> stores numbers in binary, so it can’t hold values like 0.1 exactly. <code>decimal</code> can.'},
  {code:cs`
Console.WriteLine(0.1 + 0.2);       // 0.30000000000000004
Console.WriteLine(0.1m + 0.2m);     // 0.3
Console.WriteLine(Math.Round(2.675m, 2)); // 2.68`},
  {tip:'<code>Math.Round</code> uses “banker’s rounding” by default: halves round to the nearest <i>even</i> number, so <code>Math.Round(2.5)</code> is 2. Pass <code>MidpointRounding.AwayFromZero</code> to round halves up.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>Price(decimal amount)</code> → <code>"£12.50"</code> (always 2 decimal places, with thousands separators: <code>1234.5m</code> → <code>"£1,234.50"</code>).</li><li><code>Percentage(int part, int whole)</code> → the percentage to 1 decimal place followed by %: <code>(3, 8)</code> → <code>"37.5%"</code>.</li><li><code>Row(string item, int quantity)</code> → the item left-aligned in 10 characters, then the quantity right-aligned in 4: <code>("Tea", 3)</code> → <code>"Tea          3"</code>.</li></ul>',
 starter:cs`
public static class Solution
{
    public static string Price(decimal amount)
    {
        throw new NotImplementedException();
    }

    public static string Percentage(int part, int whole)
    {
        throw new NotImplementedException();
    }

    public static string Row(string item, int quantity)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Price(12.5m)", () => Solution.Price(12.5m), "£12.50");
        t.Check("Price(1234.5m)", () => Solution.Price(1234.5m), "£1,234.50");
        t.Check("Percentage(3, 8)", () => Solution.Percentage(3, 8), "37.5%");
        t.Check("Percentage(1, 3)", () => Solution.Percentage(1, 3), "33.3%");
        t.Check("Row(\"Tea\", 3)", () => Solution.Row("Tea", 3), "Tea          3");
        t.Check("Price(0m)", () => Solution.Price(0m), "£0.00", hidden: true);
        t.Check("Percentage(5, 5)", () => Solution.Percentage(5, 5), "100.0%", hidden: true);
        t.Check("Row(\"Biscuits\", 120)", () => Solution.Row("Biscuits", 120), "Biscuits   120", hidden: true);`,
 hints:['<code>$"£{amount:N2}"</code> gives thousands separators and 2 decimal places.','Percentage: work it out as a double, eg <code>100.0 * part / whole</code>, then format with <code>F1</code>. Row: <code>$"{item,-10}{quantity,4}"</code>.'],
 solution:cs`
public static class Solution
{
    public static string Price(decimal amount) => $"£{amount:N2}";

    public static string Percentage(int part, int whole) => $"{100.0 * part / whole:F1}%";

    public static string Row(string item, int quantity) => $"{item,-10}{quantity,4}";
}`},

/* ======================= Object-oriented programming ======================= */
{id:'classes',unit:'oop',title:'Classes and objects',topics:['class','constructor','new','fields'],mode:'tests',
 learn:[
  {p:'A <b>class</b> is a blueprint. It describes the data an object holds (<b>fields</b>) and what it can do (<b>methods</b>). An <b>object</b> is one thing built from that blueprint with <code>new</code>.'},
  {code:cs`
public class Dog
{
    private string name;          // field: each Dog has its own
    private int tricks;

    public Dog(string name)       // constructor: runs when you write new Dog(...)
    {
        this.name = name;
        tricks = 0;
    }

    public void LearnTrick() => tricks++;

    public string Describe() => $"{name} knows {tricks} tricks";
}

var rex = new Dog("Rex");
rex.LearnTrick();
Console.WriteLine(rex.Describe());   // Rex knows 1 tricks`},
  {list:['<code>private</code> members can only be used inside the class. <code>public</code> ones can be used anywhere. Keeping data private and changing it only through methods is called <b>encapsulation</b>.','<code>this.name</code> means “this object’s field”, which is useful when a parameter has the same name.','Each object has its own copy of the fields: two Dogs can know different numbers of tricks.']},
  {tip:'In class tasks, write your class straight into the editor. There’s no Solution class needed. The tests create objects from your class and call its methods.'}
 ],
 task:'<p>Write a <code>public class Counter</code> with:</p><ul><li>a constructor <code>Counter(int start = 0)</code></li><li><code>void Increment()</code>, which adds 1</li><li><code>void Decrement()</code>, which subtracts 1 but never goes below 0</li><li><code>void Reset()</code>, which goes back to the starting value</li><li><code>int GetValue()</code>, which returns the current count</li></ul>',
 starter:cs`
public class Counter
{
    // fields go here

    public Counter(int start = 0)
    {
    }

    // write Increment, Decrement, Reset and GetValue
}
`,
 tests:cs`
        t.Check("new Counter().GetValue()", () => new Counter().GetValue(), 0);
        t.Check("new Counter(5), Increment twice", () => { var c = new Counter(5); c.Increment(); c.Increment(); return c.GetValue(); }, 7);
        t.Check("new Counter(1), Decrement three times", () => { var c = new Counter(1); c.Decrement(); c.Decrement(); c.Decrement(); return c.GetValue(); }, 0);
        t.Check("new Counter(3), Increment, then Reset", () => { var c = new Counter(3); c.Increment(); c.Reset(); return c.GetValue(); }, 3);
        t.Check("two counters are independent", () => { var a = new Counter(); var b = new Counter(); a.Increment(); return (a.GetValue(), b.GetValue()); }, (1, 0));
        t.Check("Reset after going down", () => { var c = new Counter(10); c.Decrement(); c.Decrement(); c.Reset(); c.Decrement(); return c.GetValue(); }, 9, hidden: true);`,
 hints:['You need two private fields: the starting value and the current count.','Decrement: <code>if (count &gt; 0) count--;</code>'],
 solution:cs`
public class Counter
{
    private readonly int start;
    private int count;

    public Counter(int start = 0)
    {
        this.start = start;
        count = start;
    }

    public void Increment() => count++;

    public void Decrement()
    {
        if (count > 0) count--;
    }

    public void Reset() => count = start;

    public int GetValue() => count;
}`},

{id:'properties',unit:'oop',title:'Properties',topics:['get','set','computed properties'],mode:'tests',
 learn:[
  {p:'A <b>property</b> looks like a field from outside, but behind it is a <code>get</code> (read) and a <code>set</code> (write) that can run code. Properties are the normal way for C# classes to expose data.'},
  {code:cs`
public class Player
{
    public string Name { get; }                  // read-only: set in the constructor
    public int Score { get; private set; }       // anyone can read, only Player can change
    public bool IsWinning => Score >= 100;       // computed every time it's read

    private int lives = 3;
    public int Lives
    {
        get => lives;
        set => lives = Math.Max(0, value);       // 'value' is what was assigned
    }

    public Player(string name) => Name = name;
    public void AddPoints(int points) => Score += points;
}`},
  {list:['<code>{ get; set; }</code> is an <b>auto-property</b>: C# makes the hidden field for you.','Leave out <code>set</code> (or make it <code>private set</code>) to stop outside code changing it.','A property with only <code>=&gt;</code> is computed each time, from other data.']},
  {tip:'Property names use PascalCase (<code>Score</code>), and private fields use camelCase (<code>lives</code>).'}
 ],
 task:'<p>Write a <code>public class Temperature</code> with:</p><ul><li>a constructor <code>Temperature(double celsius)</code></li><li>a read/write property <code>double Celsius</code></li><li>a read/write property <code>double Fahrenheit</code> that <b>converts</b> to and from Celsius (F = C × 9 / 5 + 32). Store only Celsius.</li><li>a read-only computed property <code>bool IsFreezing</code>, true when Celsius ≤ 0</li></ul>',
 starter:cs`
public class Temperature
{
    public Temperature(double celsius)
    {
    }
}
`,
 tests:cs`
        t.Check("new Temperature(100).Fahrenheit", () => new Temperature(100).Fahrenheit, 212.0);
        t.Check("new Temperature(-40).Fahrenheit", () => new Temperature(-40).Fahrenheit, -40.0);
        t.Check("set Fahrenheit = 50, read Celsius", () => { var temp = new Temperature(0); temp.Fahrenheit = 50; return temp.Celsius; }, 10.0);
        t.Check("new Temperature(0).IsFreezing", () => new Temperature(0).IsFreezing, true);
        t.Check("set Celsius = 21.5, IsFreezing", () => { var temp = new Temperature(-5); temp.Celsius = 21.5; return temp.IsFreezing; }, false);
        t.Check("set Celsius = 37, Fahrenheit", () => { var temp = new Temperature(0); temp.Celsius = 37; return temp.Fahrenheit; }, 98.6, hidden: true);`,
 hints:['<code>public double Celsius { get; set; }</code> is enough for Celsius.','<code>public double Fahrenheit { get =&gt; Celsius * 9 / 5 + 32; set =&gt; Celsius = (value - 32) * 5 / 9; }</code>'],
 solution:cs`
public class Temperature
{
    public double Celsius { get; set; }

    public double Fahrenheit
    {
        get => Celsius * 9 / 5 + 32;
        set => Celsius = (value - 32) * 5 / 9;
    }

    public bool IsFreezing => Celsius <= 0;

    public Temperature(double celsius) => Celsius = celsius;
}`},

{id:'static',unit:'oop',title:'Static members',topics:['static','const','shared data'],mode:'tests',
 learn:[
  {p:'Normal members belong to each object. <b>Static</b> members belong to the class itself, so there’s just one shared copy. Use them through the class name: <code>Math.Sqrt</code>, <code>Console.WriteLine</code> and <code>int.Parse</code> are all static.'},
  {code:cs`
public class Order
{
    private static int created = 0;           // shared by all orders
    public const decimal VatRate = 0.2m;      // a constant: never changes

    public int Id { get; }

    public Order()
    {
        created++;
        Id = created;                          // 1, 2, 3, …
    }

    public static int TotalCreated => created;
}

new Order(); new Order();
Console.WriteLine(Order.TotalCreated);       // 2`},
  {p:'A <code>static class</code> can’t be used to create objects. It just groups related static methods together, like the <code>Solution</code> classes in method tasks.'},
  {warn:'Static methods can’t use instance fields directly. There’s no “this object” to read them from.'}
 ],
 task:'<p>Write a <code>public class Ticket</code> where:</p><ul><li>each new ticket gets the next <code>int Number</code>, starting from 1</li><li><code>static int Issued</code> says how many tickets have been made</li><li><code>static void ResetCount()</code> sets the count back to 0</li><li><code>string Code</code> is <code>"T"</code> followed by the number padded to 3 digits: ticket 7 → <code>"T007"</code></li></ul>',
 starter:cs`
public class Ticket
{
}
`,
 tests:cs`
        t.Check("ResetCount, then two tickets", () => { Ticket.ResetCount(); var a = new Ticket(); var b = new Ticket(); return (a.Number, b.Number); }, (1, 2));
        t.Check("Issued after three tickets", () => { Ticket.ResetCount(); new Ticket(); new Ticket(); new Ticket(); return Ticket.Issued; }, 3);
        t.Check("Code of ticket 7", () => { Ticket.ResetCount(); Ticket last = null; for (int i = 0; i < 7; i++) last = new Ticket(); return last.Code; }, "T007");
        t.Check("ResetCount sets Issued to 0", () => { new Ticket(); Ticket.ResetCount(); return Ticket.Issued; }, 0);
        t.Check("Code of ticket 123", () => { Ticket.ResetCount(); Ticket last = null; for (int i = 0; i < 123; i++) last = new Ticket(); return last.Code; }, "T123", hidden: true);`,
 hints:['<code>private static int issued;</code> plus <code>public static int Issued =&gt; issued;</code>','In the constructor: <code>issued++; Number = issued;</code>. Code: <code>$"T{Number:000}"</code>.'],
 solution:cs`
public class Ticket
{
    private static int issued;

    public static int Issued => issued;
    public static void ResetCount() => issued = 0;

    public int Number { get; }
    public string Code => $"T{Number:000}";

    public Ticket()
    {
        issued++;
        Number = issued;
    }
}`},

{id:'inheritance',unit:'oop',title:'Inheritance',topics:['base class','virtual','override'],mode:'tests',
 learn:[
  {p:'<b>Inheritance</b> lets one class build on another. The new <b>derived</b> class gets all of the <b>base</b> class’s members and can add or change behaviour.'},
  {code:cs`
public class Vehicle
{
    public string Name { get; }
    public Vehicle(string name) => Name = name;

    public virtual int Wheels() => 4;               // virtual: may be overridden
    public string Describe() => $"{Name} has {Wheels()} wheels";
}

public class Motorbike : Vehicle                     // Motorbike inherits from Vehicle
{
    public Motorbike(string name) : base(name) { }   // pass name up to Vehicle's constructor
    public override int Wheels() => 2;
}

Vehicle v = new Motorbike("Vespa");
Console.WriteLine(v.Describe());   // Vespa has 2 wheels`},
  {p:'Notice that <code>Describe</code> is written once, in the base class, but it calls the <i>overridden</i> <code>Wheels</code>. Each object uses its own version: this is <b>polymorphism</b>.'},
  {list:['<code>protected</code> members are visible to derived classes, but not to anyone else.','<code>base.Method()</code> calls the base class’s version from inside an override.','A class can inherit from only one class.']}
 ],
 task:'<p>Write:</p><ul><li><code>public class Animal</code> with a <code>string Name</code> property set by its constructor, a <code>virtual string Sound()</code> that returns <code>"..."</code>, and <code>string Describe()</code> returning <code>"NAME says SOUND"</code></li><li><code>public class Dog : Animal</code>, whose sound is <code>"Woof"</code></li><li><code>public class Cat : Animal</code>, whose sound is <code>"Meow"</code></li></ul>',
 starter:cs`
public class Animal
{
}

public class Dog : Animal
{
}

public class Cat : Animal
{
}
`,
 tests:cs`
        t.Check("new Animal(\"Thing\").Describe()", () => new Animal("Thing").Describe(), "Thing says ...");
        t.Check("Animal a = new Dog(\"Rex\"); a.Describe()", () => { Animal a = new Dog("Rex"); return a.Describe(); }, "Rex says Woof");
        t.Check("new Cat(\"Tom\").Sound()", () => new Cat("Tom").Sound(), "Meow");
        t.Check("list of animals", () => new List<Animal> { new Dog("A"), new Cat("B"), new Animal("C") }.Select(x => x.Sound()).ToList(), new List<string> { "Woof", "Meow", "..." });
        t.Check("Cat's Name", () => new Cat("Felix").Name, "Felix", hidden: true);`,
 hints:['Dog needs a constructor that passes the name up: <code>public Dog(string name) : base(name) { }</code>','Mark Sound <code>virtual</code> in Animal and <code>override</code> it in Dog and Cat.'],
 solution:cs`
public class Animal
{
    public string Name { get; }
    public Animal(string name) => Name = name;

    public virtual string Sound() => "...";
    public string Describe() => $"{Name} says {Sound()}";
}

public class Dog : Animal
{
    public Dog(string name) : base(name) { }
    public override string Sound() => "Woof";
}

public class Cat : Animal
{
    public Cat(string name) : base(name) { }
    public override string Sound() => "Meow";
}`},

{id:'interfaces',unit:'oop',title:'Interfaces and abstract classes',topics:['interface','abstract','polymorphism'],mode:'tests',
 learn:[
  {p:'An <b>interface</b> is a contract: a list of members a class promises to have, with no data of its own. Interface names start with <code>I</code>.'},
  {code:cs`
public interface IPayable
{
    decimal AmountDue();
}

public class Invoice : IPayable
{
    public decimal Total { get; set; }
    public decimal AmountDue() => Total;
}

public class Subscription : IPayable
{
    public decimal Monthly { get; set; }
    public decimal AmountDue() => Monthly;
}

// Code can work with ANY IPayable without knowing the real class:
decimal Owed(List<IPayable> bills) => bills.Sum(b => b.AmountDue());`},
  {p:'An <b>abstract class</b> sits between a class and an interface. You can’t create one with <code>new</code>, and it can mix normal members with <code>abstract</code> ones that derived classes must override.'},
  {table:[['','Interface','Abstract class'],['How many can a class use?','as many as it likes','just one'],['Can hold data (fields)?','no','yes'],['Typical use','“can do” abilities: IComparable, IDisposable','a shared base with some common code']]}
 ],
 task:'<p>Write:</p><ul><li><code>public interface IShape</code> with <code>double Area()</code> and <code>double Perimeter()</code></li><li><code>public class Circle : IShape</code> with constructor <code>Circle(double radius)</code></li><li><code>public class Rectangle : IShape</code> with constructor <code>Rectangle(double width, double height)</code></li><li><code>public static class Shapes</code> with <code>double TotalArea(List&lt;IShape&gt; shapes)</code></li></ul>',
 starter:cs`
public interface IShape
{
}

public class Circle : IShape
{
}

public class Rectangle : IShape
{
}

public static class Shapes
{
    public static double TotalArea(List<IShape> shapes)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("new Circle(1).Area()", () => new Circle(1).Area(), Math.PI);
        t.Check("new Circle(2).Perimeter()", () => new Circle(2).Perimeter(), 4 * Math.PI);
        t.Check("new Rectangle(3, 4).Area()", () => new Rectangle(3, 4).Area(), 12.0);
        t.Check("new Rectangle(3, 4).Perimeter()", () => new Rectangle(3, 4).Perimeter(), 14.0);
        t.Check("TotalArea([Circle(1), Rectangle(2, 5)])", () => Shapes.TotalArea(new List<IShape> { new Circle(1), new Rectangle(2, 5) }), Math.PI + 10);
        t.Check("TotalArea([])", () => Shapes.TotalArea(new List<IShape>()), 0.0, hidden: true);`,
 hints:['In the interface, members have no body: <code>double Area();</code>','Circle: area π r², perimeter 2 π r. Rectangle: area w × h, perimeter 2(w + h).'],
 solution:cs`
public interface IShape
{
    double Area();
    double Perimeter();
}

public class Circle : IShape
{
    private readonly double radius;
    public Circle(double radius) => this.radius = radius;
    public double Area() => Math.PI * radius * radius;
    public double Perimeter() => 2 * Math.PI * radius;
}

public class Rectangle : IShape
{
    private readonly double width, height;
    public Rectangle(double width, double height) { this.width = width; this.height = height; }
    public double Area() => width * height;
    public double Perimeter() => 2 * (width + height);
}

public static class Shapes
{
    public static double TotalArea(List<IShape> shapes)
    {
        double total = 0;
        foreach (var shape in shapes) total += shape.Area();
        return total;
    }
}`},

{id:'composition',unit:'oop',title:'Objects that hold objects',topics:['composition','encapsulation'],mode:'tests',
 learn:[
  {p:'Real programs are built from objects that <b>contain</b> other objects: a Library has Books, and an Order has OrderLines. This is called <b>composition</b> (“has a”), as opposed to inheritance (“is a”).'},
  {code:cs`
public class Playlist
{
    private readonly List<string> songs = new();   // the list itself is private

    public int Count => songs.Count;
    public IReadOnlyList<string> Songs => songs;   // others can look but not change

    public void Add(string song)
    {
        if (!songs.Contains(song)) songs.Add(song);  // the class enforces its own rules
    }
}`},
  {tip:'Keeping the list private means only the class’s own methods can change it, so it can always enforce its rules (like “no duplicates”). <code>IReadOnlyList&lt;T&gt;</code> lets callers read the items without being able to add or remove any.'}
 ],
 task:'<p>A <code>Book</code> class is provided. Write <code>public class Library</code> with:</p><ul><li><code>void Add(Book book)</code></li><li><code>int Count</code> (a property)</li><li><code>List&lt;Book&gt; ByAuthor(string author)</code>, matching the author name exactly, in the order the books were added</li><li><code>Book Oldest()</code>, which returns the book with the smallest Year, or <code>null</code> if the library is empty</li></ul>',
 starter:cs`
public class Book
{
    public string Title { get; }
    public string Author { get; }
    public int Year { get; }

    public Book(string title, string author, int year)
    {
        Title = title;
        Author = author;
        Year = year;
    }
}

public class Library
{
}
`,
 tests:cs`
        var library = new Library();
        library.Add(new Book("Emma", "Austen", 1815));
        library.Add(new Book("Dracula", "Stoker", 1897));
        library.Add(new Book("Persuasion", "Austen", 1817));
        t.Check("Count", () => library.Count, 3);
        t.Check("ByAuthor(\"Austen\") titles", () => library.ByAuthor("Austen").Select(b => b.Title).ToList(), new List<string> { "Emma", "Persuasion" });
        t.Check("ByAuthor(\"Nobody\")", () => library.ByAuthor("Nobody").Count, 0);
        t.Check("Oldest().Title", () => library.Oldest().Title, "Emma");
        t.Check("empty library Oldest()", () => new Library().Oldest(), (Book)null);
        t.Check("empty library Count", () => new Library().Count, 0, hidden: true);`,
 hints:['Keep a <code>private readonly List&lt;Book&gt; books = new();</code>','Oldest: if there are no books return null. Otherwise loop, keeping the book with the smallest Year.'],
 solution:cs`
public class Book
{
    public string Title { get; }
    public string Author { get; }
    public int Year { get; }

    public Book(string title, string author, int year)
    {
        Title = title;
        Author = author;
        Year = year;
    }
}

public class Library
{
    private readonly List<Book> books = new();

    public int Count => books.Count;

    public void Add(Book book) => books.Add(book);

    public List<Book> ByAuthor(string author) => books.FindAll(b => b.Author == author);

    public Book Oldest()
    {
        Book oldest = null;
        foreach (var book in books)
        {
            if (oldest == null || book.Year < oldest.Year) oldest = book;
        }
        return oldest;
    }
}`},

/* ======================= Errors and null ======================= */
{id:'exceptions',unit:'errors',title:'Catching exceptions',topics:['try','catch','finally'],mode:'tests',
 learn:[
  {p:'When something goes wrong at run time, C# <b>throws an exception</b>. If nothing catches it, the program crashes. A <code>try</code> / <code>catch</code> lets you deal with it instead.'},
  {code:cs`
try
{
    int number = int.Parse("twelve");      // throws FormatException
    Console.WriteLine("This line is skipped");
}
catch (FormatException)
{
    Console.WriteLine("That wasn't a number");
}
catch (Exception error)                    // catches anything else
{
    Console.WriteLine("Something else: " + error.Message);
}
finally
{
    Console.WriteLine("finally always runs");
}`},
  {table:[['Exception','Typical cause'],['<code>FormatException</code>','parsing text that isn’t a number'],['<code>DivideByZeroException</code>','integer division by 0'],['<code>IndexOutOfRangeException</code>','array index past the end'],['<code>NullReferenceException</code>','using something that is null'],['<code>KeyNotFoundException</code>','a missing dictionary key']]},
  {tip:'Catch the most specific exceptions first. Only catch what you can sensibly handle. And if a check like <code>TryParse</code> or <code>ContainsKey</code> can avoid the exception, that’s usually better.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>ParseOrDefault(string text, int fallback)</code> returns the number, or <code>fallback</code> if parsing throws. Use try/catch for practice.</li><li><code>SafeDivide(int a, int b)</code> returns the result of <code>a / b</code> as a string, or <code>"Cannot divide by zero"</code> by catching <code>DivideByZeroException</code>.</li><li><code>SumValid(string[] items)</code> adds up every item that parses as an int, skipping the rest.</li></ul>',
 starter:cs`
public static class Solution
{
    public static int ParseOrDefault(string text, int fallback)
    {
        throw new NotImplementedException();
    }

    public static string SafeDivide(int a, int b)
    {
        throw new NotImplementedException();
    }

    public static int SumValid(string[] items)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("ParseOrDefault(\"42\", -1)", () => Solution.ParseOrDefault("42", -1), 42);
        t.Check("ParseOrDefault(\"forty\", -1)", () => Solution.ParseOrDefault("forty", -1), -1);
        t.Check("SafeDivide(10, 3)", () => Solution.SafeDivide(10, 3), "3");
        t.Check("SafeDivide(5, 0)", () => Solution.SafeDivide(5, 0), "Cannot divide by zero");
        t.Check("SumValid([\"4\", \"x\", \"10\", \"\", \"-1\"])", () => Solution.SumValid(new[] { "4", "x", "10", "", "-1" }), 13);
        t.Check("ParseOrDefault(\"\", 7)", () => Solution.ParseOrDefault("", 7), 7, hidden: true);
        t.Check("SumValid([])", () => Solution.SumValid(new string[0]), 0, hidden: true);`,
 hints:['<code>try { return int.Parse(text); } catch (FormatException) { return fallback; }</code>','SumValid can call ParseOrDefault with a fallback of 0.'],
 solution:cs`
public static class Solution
{
    public static int ParseOrDefault(string text, int fallback)
    {
        try
        {
            return int.Parse(text);
        }
        catch (FormatException)
        {
            return fallback;
        }
    }

    public static string SafeDivide(int a, int b)
    {
        try
        {
            return (a / b).ToString();
        }
        catch (DivideByZeroException)
        {
            return "Cannot divide by zero";
        }
    }

    public static int SumValid(string[] items)
    {
        int total = 0;
        foreach (var item in items) total += ParseOrDefault(item, 0);
        return total;
    }
}`},

{id:'throwing',unit:'errors',title:'Throwing your own exceptions',topics:['throw','custom exceptions','validation'],mode:'tests',
 learn:[
  {p:'Your own code should <b>throw</b> an exception when it’s asked to do something invalid. That stops bad data silently spreading.'},
  {code:cs`
public void SetAge(int age)
{
    if (age < 0) throw new ArgumentOutOfRangeException(nameof(age), "Age can't be negative");
    this.age = age;
}`},
  {table:[['Throw this…','…when'],['<code>ArgumentException</code>','an argument is invalid'],['<code>ArgumentOutOfRangeException</code>','a number is outside its allowed range'],['<code>ArgumentNullException</code>','an argument is null but mustn’t be'],['<code>InvalidOperationException</code>','the object isn’t in a state where this is allowed']]},
  {p:'You can make your own exception type by inheriting from <code>Exception</code>:'},
  {code:cs`
public class OutOfStockException : Exception
{
    public OutOfStockException(string message) : base(message) { }
}`},
  {tip:'<code>nameof(age)</code> gives the text <code>"age"</code>, and it updates automatically if you rename the variable.'}
 ],
 task:'<p>Write:</p><ul><li><code>public class InsufficientFundsException : Exception</code></li><li><code>public class BankAccount</code> with <code>decimal Balance { get; private set; }</code>, starting at 0</li><li><code>void Deposit(decimal amount)</code>, which throws <code>ArgumentOutOfRangeException</code> if the amount is 0 or less</li><li><code>void Withdraw(decimal amount)</code>, which throws <code>ArgumentOutOfRangeException</code> if the amount is 0 or less, and <code>InsufficientFundsException</code> if it’s more than the balance</li></ul>',
 starter:cs`
public class InsufficientFundsException : Exception
{
}

public class BankAccount
{
}
`,
 tests:cs`
        t.Check("Deposit 50, Withdraw 20 → Balance", () => { var a = new BankAccount(); a.Deposit(50m); a.Withdraw(20m); return a.Balance; }, 30m);
        t.Throws<ArgumentOutOfRangeException>("Deposit(0)", () => new BankAccount().Deposit(0m));
        t.Throws<ArgumentOutOfRangeException>("Deposit(-5)", () => new BankAccount().Deposit(-5m));
        t.Throws<InsufficientFundsException>("Withdraw more than the balance", () => { var a = new BankAccount(); a.Deposit(10m); a.Withdraw(10.01m); });
        t.Check("failed withdrawal leaves the balance alone", () => { var a = new BankAccount(); a.Deposit(10m); try { a.Withdraw(99m); } catch (InsufficientFundsException) { } return a.Balance; }, 10m);
        t.Throws<ArgumentOutOfRangeException>("Withdraw(-1)", () => { var a = new BankAccount(); a.Deposit(10m); a.Withdraw(-1m); }, hidden: true);
        t.Check("withdraw the exact balance", () => { var a = new BankAccount(); a.Deposit(25.5m); a.Withdraw(25.5m); return a.Balance; }, 0m, hidden: true);`,
 hints:['The exception class needs a constructor: <code>public InsufficientFundsException(string message) : base(message) { }</code> (a parameterless one works too).','Check the conditions first and throw. Only change Balance once everything’s valid.'],
 solution:cs`
public class InsufficientFundsException : Exception
{
    public InsufficientFundsException(string message) : base(message) { }
}

public class BankAccount
{
    public decimal Balance { get; private set; }

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount), "Deposits must be positive.");
        Balance += amount;
    }

    public void Withdraw(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount), "Withdrawals must be positive.");
        if (amount > Balance) throw new InsufficientFundsException($"Can't withdraw {amount}: the balance is only {Balance}.");
        Balance -= amount;
    }
}`},

{id:'null',unit:'errors',title:'Handling null',topics:['int?','?.','??','??='],mode:'tests',
 learn:[
  {p:'<code>null</code> means “no object”. Using a member of something that’s null throws a <code>NullReferenceException</code>, one of the most common bugs there is. C# has operators that make null easy to handle:'},
  {table:[['Code','Meaning'],['<code>int? x = null;</code>','a <b>nullable</b> int: either a number or null'],['<code>name?.Length</code>','null if name is null, otherwise its Length'],['<code>a ?? b</code>','a, unless a is null, then b'],['<code>x ??= 5;</code>','set x to 5 only if it’s currently null'],['<code>x.HasValue</code> / <code>x.Value</code>','check for, and read, a nullable’s value']]},
  {code:cs`
string nickname = null;
string shown = nickname ?? "Guest";          // "Guest"
int length = nickname?.Length ?? 0;          // 0, with no crash

int? bestScore = null;
bestScore ??= 10;                            // now 10
if (bestScore is int score) Console.WriteLine(score);`},
  {tip:'Writing <code>string?</code> tells readers (and the compiler) that a string is <i>allowed</i> to be null. It’s part of C#’s nullable reference types feature.'},
  METHOD_NOTE
 ],
 task:'<ul><li><code>int? IndexOf(int[] items, int target)</code> returns the index of the first match, or <code>null</code> if there isn’t one.</li><li><code>DisplayName(string? nickname, string fullName)</code> returns the nickname, unless it’s null or only whitespace. Then it returns the full name.</li><li><code>TotalLength(string?[] words)</code> adds up the lengths of the words, counting null as 0.</li></ul>',
 starter:cs`
public static class Solution
{
    public static int? IndexOf(int[] items, int target)
    {
        throw new NotImplementedException();
    }

    public static string DisplayName(string? nickname, string fullName)
    {
        throw new NotImplementedException();
    }

    public static int TotalLength(string?[] words)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("IndexOf([4, 8, 8], 8)", () => Solution.IndexOf(new[] { 4, 8, 8 }, 8), (int?)1);
        t.Check("IndexOf([4, 8], 5)", () => Solution.IndexOf(new[] { 4, 8 }, 5), (int?)null);
        t.Check("DisplayName(null, \"Ada Lovelace\")", () => Solution.DisplayName(null, "Ada Lovelace"), "Ada Lovelace");
        t.Check("DisplayName(\"   \", \"Ada Lovelace\")", () => Solution.DisplayName("   ", "Ada Lovelace"), "Ada Lovelace");
        t.Check("DisplayName(\"Countess\", \"Ada Lovelace\")", () => Solution.DisplayName("Countess", "Ada Lovelace"), "Countess");
        t.Check("TotalLength([\"ab\", null, \"cde\"])", () => Solution.TotalLength(new[] { "ab", null, "cde" }), 5);
        t.Check("IndexOf([], 1)", () => Solution.IndexOf(new int[0], 1), (int?)null, hidden: true);
        t.Check("TotalLength([null, null])", () => Solution.TotalLength(new string[] { null, null }), 0, hidden: true);`,
 hints:['IndexOf: loop with a for, return i on a match, and return null after the loop.','<code>string.IsNullOrWhiteSpace(nickname)</code> covers both cases. TotalLength: <code>total += word?.Length ?? 0;</code>'],
 solution:cs`
public static class Solution
{
    public static int? IndexOf(int[] items, int target)
    {
        for (int i = 0; i < items.Length; i++)
        {
            if (items[i] == target) return i;
        }
        return null;
    }

    public static string DisplayName(string? nickname, string fullName) =>
        string.IsNullOrWhiteSpace(nickname) ? fullName : nickname;

    public static int TotalLength(string?[] words)
    {
        int total = 0;
        foreach (var word in words) total += word?.Length ?? 0;
        return total;
    }
}`},

/* ======================= Types in depth ======================= */
{id:'enums',unit:'types',title:'Enums',topics:['enum','switch expressions'],mode:'tests',
 learn:[
  {p:'An <b>enum</b> is a type with a fixed set of named values. It’s much safer than using magic numbers or strings for things like days, states or directions.'},
  {code:cs`
public enum TrafficLight { Red, Amber, Green }

TrafficLight light = TrafficLight.Red;

TrafficLight Next(TrafficLight current) => current switch
{
    TrafficLight.Red => TrafficLight.Green,
    TrafficLight.Green => TrafficLight.Amber,
    TrafficLight.Amber => TrafficLight.Red,
    _ => throw new ArgumentOutOfRangeException(nameof(current))
};

Console.WriteLine(Next(light));      // Green
Console.WriteLine((int)TrafficLight.Amber);   // 1: enums are numbers underneath`},
  {list:['Enum values print as their names. <code>Enum.Parse&lt;TrafficLight&gt;("Green")</code> goes from text back to the value.','<code>Enum.GetValues&lt;TrafficLight&gt;()</code> lists all of them.','<code>[Flags]</code> enums can combine values, eg <code>Read | Write</code>.']}
 ],
 task:'<p>Write <code>public enum Season { Spring, Summer, Autumn, Winter }</code> and <code>public static class Seasons</code> with:</p><ul><li><code>Season FromMonth(int month)</code>: 12, 1, 2 → Winter; 3–5 Spring; 6–8 Summer; 9–11 Autumn. Throw <code>ArgumentOutOfRangeException</code> for any other number.</li><li><code>Season Next(Season season)</code>: the following season (Winter → Spring).</li></ul>',
 starter:cs`
public enum Season { Spring, Summer, Autumn, Winter }

public static class Seasons
{
    public static Season FromMonth(int month)
    {
        throw new NotImplementedException();
    }

    public static Season Next(Season season)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("FromMonth(1)", () => Seasons.FromMonth(1), Season.Winter);
        t.Check("FromMonth(4)", () => Seasons.FromMonth(4), Season.Spring);
        t.Check("FromMonth(8)", () => Seasons.FromMonth(8), Season.Summer);
        t.Check("FromMonth(11)", () => Seasons.FromMonth(11), Season.Autumn);
        t.Throws<ArgumentOutOfRangeException>("FromMonth(13)", () => Seasons.FromMonth(13));
        t.Check("Next(Winter)", () => Seasons.Next(Season.Winter), Season.Spring);
        t.Check("Next(Spring)", () => Seasons.Next(Season.Spring), Season.Summer);
        t.Check("FromMonth(12)", () => Seasons.FromMonth(12), Season.Winter, hidden: true);
        t.Throws<ArgumentOutOfRangeException>("FromMonth(0)", () => Seasons.FromMonth(0), hidden: true);
        t.Check("Next(Autumn)", () => Seasons.Next(Season.Autumn), Season.Winter, hidden: true);`,
 hints:['Pattern matching makes FromMonth neat: <code>month switch { 12 or 1 or 2 =&gt; Season.Winter, &gt;= 3 and &lt;= 5 =&gt; Season.Spring, … }</code>','Next could cast: <code>(Season)(((int)season + 1) % 4)</code>.'],
 solution:cs`
public enum Season { Spring, Summer, Autumn, Winter }

public static class Seasons
{
    public static Season FromMonth(int month) => month switch
    {
        12 or 1 or 2 => Season.Winter,
        >= 3 and <= 5 => Season.Spring,
        >= 6 and <= 8 => Season.Summer,
        >= 9 and <= 11 => Season.Autumn,
        _ => throw new ArgumentOutOfRangeException(nameof(month))
    };

    public static Season Next(Season season) => (Season)(((int)season + 1) % 4);
}`},

{id:'records',unit:'types',title:'Records and structs',topics:['record','with','value equality','struct'],mode:'tests',
 learn:[
  {p:'Classes are <b>reference types</b>: two variables can point at the same object, and <code>==</code> asks “is this the same object?”. A <b>record</b> is a class designed for data. It compares by <i>value</i>, prints nicely and is easy to copy.'},
  {code:cs`
public record Person(string Name, int Age);   // a whole class in one line

var a = new Person("Ada", 36);
var b = new Person("Ada", 36);
Console.WriteLine(a == b);     // True: same values
Console.WriteLine(a);          // Person { Name = Ada, Age = 36 }

var older = a with { Age = 37 };   // copy with one change; a is untouched`},
  {p:'Record properties are <code>init</code>-only: you set them when the object is created and can’t change them afterwards. Data that can’t change after it’s made is called <b>immutable</b>, and it’s much easier to reason about.'},
  {p:'A <b>struct</b> is a <b>value type</b>: assigning one copies all its data, like an int. Use structs for small values such as points or colours (<code>record struct</code> combines both ideas).'},
  {code:cs`
public struct Pixel { public int X; public int Y; }
var p1 = new Pixel { X = 1, Y = 2 };
var p2 = p1;      // a full copy
p2.X = 99;        // p1.X is still 1`}
 ],
 task:'<p>Write <code>public record Point(int X, int Y)</code> with a method <code>Point Translate(int dx, int dy)</code> that returns a moved copy, using <code>with</code>. Then write <code>public static class Geometry</code> with <code>double Distance(Point a, Point b)</code> (straight-line distance).</p>',
 starter:cs`
public record Point(int X, int Y)
{
    public Point Translate(int dx, int dy)
    {
        throw new NotImplementedException();
    }
}

public static class Geometry
{
    public static double Distance(Point a, Point b)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("new Point(1, 2).Translate(3, -1)", () => new Point(1, 2).Translate(3, -1), new Point(4, 1));
        t.Check("Translate doesn't change the original", () => { var p = new Point(5, 5); p.Translate(1, 1); return p; }, new Point(5, 5));
        t.Check("Distance((0,0), (3,4))", () => Geometry.Distance(new Point(0, 0), new Point(3, 4)), 5.0);
        t.Check("records compare by value", () => new Point(2, 3) == new Point(2, 3), true);
        t.Check("Distance((-1,-1), (2,3))", () => Geometry.Distance(new Point(-1, -1), new Point(2, 3)), 5.0, hidden: true);
        t.Check("Distance to itself", () => Geometry.Distance(new Point(7, 7), new Point(7, 7)), 0.0, hidden: true);`,
 hints:['<code>return this with { X = X + dx, Y = Y + dy };</code>','Distance: <code>Math.Sqrt(dx * dx + dy * dy)</code>, where dx = b.X − a.X.'],
 solution:cs`
public record Point(int X, int Y)
{
    public Point Translate(int dx, int dy) => this with { X = X + dx, Y = Y + dy };
}

public static class Geometry
{
    public static double Distance(Point a, Point b)
    {
        int dx = b.X - a.X, dy = b.Y - a.Y;
        return Math.Sqrt(dx * dx + dy * dy);
    }
}`},

{id:'generics',unit:'types',title:'Generics',topics:['<T>','constraints','generic classes'],mode:'tests',
 learn:[
  {p:'<b>Generics</b> let you write code once that works for any type. <code>List&lt;T&gt;</code> is generic: the same class gives you <code>List&lt;int&gt;</code>, <code>List&lt;string&gt;</code> and so on, all fully type-checked.'},
  {code:cs`
static T FirstOr<T>(List<T> items, T fallback) => items.Count > 0 ? items[0] : fallback;

FirstOr(new List<int>(), -1);              // -1  (T is int)
FirstOr(new List<string> { "hi" }, "");    // "hi" (T is string)

public class Box<T>
{
    public T Contents { get; }
    public Box(T contents) => Contents = contents;
}`},
  {p:'<b>Constraints</b> limit which types are allowed, so you can use their abilities. <code>where T : IComparable&lt;T&gt;</code> means T must be able to compare itself with <code>CompareTo</code>:'},
  {code:cs`
static T Smaller<T>(T a, T b) where T : IComparable<T> =>
    a.CompareTo(b) <= 0 ? a : b;   // CompareTo: negative, zero or positive`},
  {tip:'Other constraints include <code>where T : class</code> (reference types), <code>where T : struct</code> (value types) and <code>where T : new()</code> (must have an empty constructor).'}
 ],
 task:'<ul><li>In <code>public static class Generic</code>: <code>T Largest&lt;T&gt;(List&lt;T&gt; items) where T : IComparable&lt;T&gt;</code>, which throws <code>InvalidOperationException</code> for an empty list, and <code>List&lt;T&gt; Repeat&lt;T&gt;(T item, int times)</code>.</li><li><code>public class Pair&lt;TFirst, TSecond&gt;</code> with properties <code>First</code> and <code>Second</code>, a constructor taking both, and <code>Pair&lt;TSecond, TFirst&gt; Swap()</code>.</li></ul>',
 starter:cs`
public static class Generic
{
    public static T Largest<T>(List<T> items) where T : IComparable<T>
    {
        throw new NotImplementedException();
    }

    public static List<T> Repeat<T>(T item, int times)
    {
        throw new NotImplementedException();
    }
}

public class Pair<TFirst, TSecond>
{
}
`,
 tests:cs`
        t.Check("Largest([3, 9, 2])", () => Generic.Largest(new List<int> { 3, 9, 2 }), 9);
        t.Check("Largest([\"pear\", \"apple\", \"zucchini\"])", () => Generic.Largest(new List<string> { "pear", "apple", "zucchini" }), "zucchini");
        t.Throws<InvalidOperationException>("Largest([])", () => Generic.Largest(new List<double>()));
        t.Check("Repeat('x', 3)", () => Generic.Repeat('x', 3), new List<char> { 'x', 'x', 'x' });
        t.Check("new Pair<string, int>(\"age\", 36).Swap()", () => { var swapped = new Pair<string, int>("age", 36).Swap(); return (swapped.First, swapped.Second); }, (36, "age"));
        t.Check("Repeat(\"a\", 0)", () => Generic.Repeat("a", 0), new List<string>(), hidden: true);
        t.Check("Largest([-5, -1, -9])", () => Generic.Largest(new List<int> { -5, -1, -9 }), -1, hidden: true);`,
 hints:['Largest: start with items[0] and replace it whenever <code>item.CompareTo(best) &gt; 0</code>.','Swap: <code>public Pair&lt;TSecond, TFirst&gt; Swap() =&gt; new Pair&lt;TSecond, TFirst&gt;(Second, First);</code>'],
 solution:cs`
public static class Generic
{
    public static T Largest<T>(List<T> items) where T : IComparable<T>
    {
        if (items.Count == 0) throw new InvalidOperationException("The list is empty.");
        T best = items[0];
        foreach (var item in items)
        {
            if (item.CompareTo(best) > 0) best = item;
        }
        return best;
    }

    public static List<T> Repeat<T>(T item, int times)
    {
        var result = new List<T>();
        for (int i = 0; i < times; i++) result.Add(item);
        return result;
    }
}

public class Pair<TFirst, TSecond>
{
    public TFirst First { get; }
    public TSecond Second { get; }

    public Pair(TFirst first, TSecond second)
    {
        First = first;
        Second = second;
    }

    public Pair<TSecond, TFirst> Swap() => new Pair<TSecond, TFirst>(Second, First);
}`},

{id:'delegates',unit:'types',title:'Delegates and lambdas',topics:['Func','Action','lambda','closure'],mode:'tests',
 learn:[
  {p:'In C# you can store a <b>method in a variable</b> and pass it around. The variable’s type is a <b>delegate</b>. You’ll mostly use the built-in ones:'},
  {table:[['Type','Meaning'],['<code>Func&lt;int, int&gt;</code>','takes an int, returns an int (the last type is the return type)'],['<code>Func&lt;string, int, bool&gt;</code>','takes a string and an int, returns a bool'],['<code>Action&lt;string&gt;</code>','takes a string, returns nothing'],['<code>Predicate&lt;T&gt;</code>','takes a T, returns a bool']]},
  {p:'A <b>lambda</b> is a short, unnamed method written with <code>=&gt;</code>:'},
  {code:cs`
Func<int, int> square = x => x * x;
Func<int, int, int> add = (a, b) => a + b;
Action<string> shout = message => Console.WriteLine(message.ToUpper() + "!");

Console.WriteLine(square(5));   // 25
shout("hello");                 // HELLO!

int ApplyToTen(Func<int, int> f) => f(10);
Console.WriteLine(ApplyToTen(square));   // 100`},
  {p:'Lambdas can use variables from around them. This is a <b>closure</b>: the lambda keeps those variables alive.'},
  {code:cs`
Func<int> MakeCounter()
{
    int count = 0;
    return () => ++count;     // remembers count between calls
}
var next = MakeCounter();
next(); next();
Console.WriteLine(next());    // 3`}
 ],
 task:'<p>In <code>public static class Functions</code> write:</p><ul><li><code>int ApplyTwice(Func&lt;int, int&gt; f, int x)</code>, which returns f(f(x))</li><li><code>List&lt;T&gt; Filter&lt;T&gt;(List&lt;T&gt; items, Func&lt;T, bool&gt; keep)</code> (without using LINQ’s Where)</li><li><code>Func&lt;int, int&gt; MakeMultiplier(int factor)</code>, which returns a function that multiplies by factor</li></ul>',
 starter:cs`
public static class Functions
{
    public static int ApplyTwice(Func<int, int> f, int x)
    {
        throw new NotImplementedException();
    }

    public static List<T> Filter<T>(List<T> items, Func<T, bool> keep)
    {
        throw new NotImplementedException();
    }

    public static Func<int, int> MakeMultiplier(int factor)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("ApplyTwice(x => x + 3, 10)", () => Functions.ApplyTwice(x => x + 3, 10), 16);
        t.Check("ApplyTwice(x => x * x, 3)", () => Functions.ApplyTwice(x => x * x, 3), 81);
        t.Check("Filter([1..6], even)", () => Functions.Filter(new List<int> { 1, 2, 3, 4, 5, 6 }, n => n % 2 == 0), new List<int> { 2, 4, 6 });
        t.Check("Filter(words, starts with 'b')", () => Functions.Filter(new List<string> { "bee", "ant", "bat" }, w => w.StartsWith("b")), new List<string> { "bee", "bat" });
        t.Check("MakeMultiplier(3)(7)", () => Functions.MakeMultiplier(3)(7), 21);
        t.Check("two multipliers are independent", () => { var double2 = Functions.MakeMultiplier(2); var triple = Functions.MakeMultiplier(3); return (double2(5), triple(5)); }, (10, 15), hidden: true);`,
 hints:['ApplyTwice is a one-liner: <code>=&gt; f(f(x));</code>','MakeMultiplier returns a lambda: <code>return x =&gt; x * factor;</code>'],
 solution:cs`
public static class Functions
{
    public static int ApplyTwice(Func<int, int> f, int x) => f(f(x));

    public static List<T> Filter<T>(List<T> items, Func<T, bool> keep)
    {
        var result = new List<T>();
        foreach (var item in items)
        {
            if (keep(item)) result.Add(item);
        }
        return result;
    }

    public static Func<int, int> MakeMultiplier(int factor) => x => x * factor;
}`},

{id:'events',unit:'types',title:'Events',topics:['event','+=','Invoke'],mode:'tests',
 learn:[
  {p:'An <b>event</b> lets an object announce that something happened, without knowing who’s listening. Other code <b>subscribes</b> with <code>+=</code> and provides a method to run.'},
  {code:cs`
public class Button
{
    public event Action<string>? Clicked;          // listeners receive a string

    public void Press(string who)
    {
        Clicked?.Invoke(who);                      // ?. : only if someone subscribed
    }
}

var button = new Button();
button.Clicked += name => Console.WriteLine($"{name} pressed the button");
button.Clicked += name => Console.WriteLine("Beep!");
button.Press("Ada");`,output:'Ada pressed the button\nBeep!'},
  {list:['Only the class that declares the event can raise it. Outside code can only add (<code>+=</code>) or remove (<code>-=</code>) handlers.','The standard .NET pattern uses <code>EventHandler&lt;TEventArgs&gt;</code> with <code>(object sender, TEventArgs e)</code>, but <code>Action</code> is simpler to start with.']}
 ],
 task:'<p>Write <code>public class Thermostat</code> with:</p><ul><li>a constructor <code>Thermostat(double limit)</code> and a <code>double Limit</code> property</li><li><code>public event Action&lt;double&gt;? TooHot;</code></li><li><code>void Report(double temperature)</code>, which raises TooHot with the temperature whenever it’s <b>above</b> the limit</li><li><code>int Alerts</code>, a property counting how many times TooHot has been raised</li></ul>',
 starter:cs`
public class Thermostat
{
}
`,
 tests:cs`
        t.Check("alerts for temperatures above the limit", () => { var th = new Thermostat(25); var heard = new List<double>(); th.TooHot += x => heard.Add(x); th.Report(20); th.Report(26.5); th.Report(25); th.Report(30); return heard; }, new List<double> { 26.5, 30 });
        t.Check("Alerts count", () => { var th = new Thermostat(10); th.Report(11); th.Report(12); th.Report(5); return th.Alerts; }, 2);
        t.Check("Report with no subscribers doesn't crash", () => { var th = new Thermostat(0); th.Report(99); return th.Alerts; }, 1);
        t.Check("Limit property", () => new Thermostat(18.5).Limit, 18.5);
        t.Check("two subscribers both hear it", () => { var th = new Thermostat(1); int a = 0, b = 0; th.TooHot += _ => a++; th.TooHot += _ => b++; th.Report(2); return (a, b); }, (1, 1), hidden: true);`,
 hints:['In Report: <code>if (temperature &gt; Limit) { Alerts++; TooHot?.Invoke(temperature); }</code>','Use <code>public int Alerts { get; private set; }</code>.'],
 solution:cs`
public class Thermostat
{
    public double Limit { get; }
    public int Alerts { get; private set; }
    public event Action<double>? TooHot;

    public Thermostat(double limit) => Limit = limit;

    public void Report(double temperature)
    {
        if (temperature > Limit)
        {
            Alerts++;
            TooHot?.Invoke(temperature);
        }
    }
}`},

{id:'extension-methods',unit:'types',title:'Extension methods',topics:['this parameter','static class'],mode:'tests',
 learn:[
  {p:'An <b>extension method</b> adds a new method to an existing type, even one you didn’t write, such as <code>string</code> or <code>int</code>. Put a static method in a static class, and mark the first parameter with <code>this</code>:'},
  {code:cs`
public static class NumberExtensions
{
    public static bool IsEven(this int n) => n % 2 == 0;
    public static int Clamp(this int n, int low, int high) => Math.Max(low, Math.Min(high, n));
}

Console.WriteLine(10.IsEven());       // True
Console.WriteLine(150.Clamp(0, 100)); // 100`},
  {tip:'That’s exactly how LINQ works: <code>Where</code>, <code>Select</code> and friends are extension methods on <code>IEnumerable&lt;T&gt;</code>.'}
 ],
 task:'<p>Write <code>public static class StringExtensions</code> with:</p><ul><li><code>string Truncate(this string text, int maxLength)</code>: if the text is longer than maxLength, keep the first maxLength characters and add <code>"..."</code>. Otherwise return it unchanged.</li><li><code>int WordCount(this string text)</code>: the number of words separated by spaces (ignoring extra spaces).</li></ul><p>And <code>public static class IntExtensions</code> with <code>bool IsPrime(this int n)</code>.</p>',
 starter:cs`
public static class StringExtensions
{
}

public static class IntExtensions
{
}
`,
 tests:cs`
        t.Check("\"Hello world\".Truncate(5)", () => "Hello world".Truncate(5), "Hello...");
        t.Check("\"Hi\".Truncate(5)", () => "Hi".Truncate(5), "Hi");
        t.Check("\"  the  quick brown fox \".WordCount()", () => "  the  quick brown fox ".WordCount(), 4);
        t.Check("\"\".WordCount()", () => "".WordCount(), 0);
        t.Check("primes under 20", () => Enumerable.Range(0, 20).Where(n => n.IsPrime()).ToList(), new List<int> { 2, 3, 5, 7, 11, 13, 17, 19 });
        t.Check("97.IsPrime()", () => 97.IsPrime(), true, hidden: true);
        t.Check("91.IsPrime()", () => 91.IsPrime(), false, hidden: true);
        t.Check("\"abcde\".Truncate(5)", () => "abcde".Truncate(5), "abcde", hidden: true);`,
 hints:['Truncate: <code>text.Length &lt;= maxLength ? text : text.Substring(0, maxLength) + "..."</code>','IsPrime: numbers below 2 aren’t prime. Otherwise try dividing by every d with d × d ≤ n.'],
 solution:cs`
public static class StringExtensions
{
    public static string Truncate(this string text, int maxLength) =>
        text.Length <= maxLength ? text : text.Substring(0, maxLength) + "...";

    public static int WordCount(this string text) =>
        text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}

public static class IntExtensions
{
    public static bool IsPrime(this int n)
    {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++)
        {
            if (n % d == 0) return false;
        }
        return true;
    }
}`},

/* ======================= LINQ ======================= */
{id:'linq-basics',unit:'linq',title:'LINQ: Where, Select, OrderBy',topics:['Where','Select','OrderBy','ToList'],mode:'tests',
 learn:[
  {p:'<b>LINQ</b> (Language Integrated Query) gives every collection a set of methods for filtering, transforming and sorting, which you chain together with lambdas.'},
  {code:cs`
int[] numbers = { 5, 12, 8, 3, 20 };

var result = numbers
    .Where(n => n > 4)          // keep: 5, 12, 8, 20
    .Select(n => n * 10)        // transform: 50, 120, 80, 200
    .OrderBy(n => n)            // sort: 50, 80, 120, 200
    .ToList();                  // make a List<int>`},
  {table:[['Method','Does'],['<code>Where(x =&gt; …)</code>','keeps items where the condition is true'],['<code>Select(x =&gt; …)</code>','turns each item into something else'],['<code>OrderBy</code> / <code>OrderByDescending</code>','sorts by a key'],['<code>ThenBy</code>','breaks ties in a sort'],['<code>Take(n)</code> / <code>Skip(n)</code>','first n items / everything after the first n'],['<code>Distinct()</code>','removes repeats'],['<code>ToList()</code> / <code>ToArray()</code>','runs the query and stores the results']]},
  {tip:'LINQ queries are <b>lazy</b>: nothing runs until you loop over the result or call something like <code>ToList()</code>.'}
 ],
 task:'<p>In <code>public static class Queries</code>:</p><ul><li><code>int[] SquaresOfEvens(int[] numbers)</code>: the squares of the even numbers, in their original order.</li><li><code>List&lt;string&gt; SortedByLength(List&lt;string&gt; words)</code>: shortest first, with ties in alphabetical order.</li><li><code>List&lt;int&gt; TopThree(List&lt;int&gt; scores)</code>: the three highest distinct scores, highest first (fewer if there aren’t three).</li></ul>',
 starter:cs`
public static class Queries
{
    public static int[] SquaresOfEvens(int[] numbers)
    {
        throw new NotImplementedException();
    }

    public static List<string> SortedByLength(List<string> words)
    {
        throw new NotImplementedException();
    }

    public static List<int> TopThree(List<int> scores)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("SquaresOfEvens([1, 2, 3, 4, 6])", () => Queries.SquaresOfEvens(new[] { 1, 2, 3, 4, 6 }), new[] { 4, 16, 36 });
        t.Check("SortedByLength([pear, fig, apple, kiwi])", () => Queries.SortedByLength(new List<string> { "pear", "fig", "apple", "kiwi" }), new List<string> { "fig", "kiwi", "pear", "apple" });
        t.Check("TopThree([50, 90, 70, 90, 60])", () => Queries.TopThree(new List<int> { 50, 90, 70, 90, 60 }), new List<int> { 90, 70, 60 });
        t.Check("TopThree([5, 5])", () => Queries.TopThree(new List<int> { 5, 5 }), new List<int> { 5 });
        t.Check("SquaresOfEvens([])", () => Queries.SquaresOfEvens(new int[0]), new int[0], hidden: true);
        t.Check("SquaresOfEvens([-2, -3])", () => Queries.SquaresOfEvens(new[] { -2, -3 }), new[] { 4 }, hidden: true);`,
 hints:['<code>numbers.Where(n =&gt; n % 2 == 0).Select(n =&gt; n * n).ToArray()</code>','<code>.OrderBy(w =&gt; w.Length).ThenBy(w =&gt; w)</code>, and <code>.Distinct().OrderByDescending(s =&gt; s).Take(3)</code>.'],
 solution:cs`
public static class Queries
{
    public static int[] SquaresOfEvens(int[] numbers) =>
        numbers.Where(n => n % 2 == 0).Select(n => n * n).ToArray();

    public static List<string> SortedByLength(List<string> words) =>
        words.OrderBy(w => w.Length).ThenBy(w => w, StringComparer.Ordinal).ToList();

    public static List<int> TopThree(List<int> scores) =>
        scores.Distinct().OrderByDescending(s => s).Take(3).ToList();
}`},

{id:'linq-aggregates',unit:'linq',title:'LINQ: counting and summarising',topics:['Sum','Average','Max','Any','All','First'],mode:'tests',
 learn:[
  {table:[['Method','Returns'],['<code>Count()</code>, <code>Count(x =&gt; …)</code>','how many (that match)'],['<code>Sum(x =&gt; …)</code>, <code>Average(…)</code>','total, mean'],['<code>Min</code>, <code>Max</code>','smallest, largest value'],['<code>MinBy(x =&gt; …)</code>, <code>MaxBy</code>','the <i>item</i> with the smallest or largest key'],['<code>Any(x =&gt; …)</code>, <code>All(…)</code>','does any item / every item match?'],['<code>First(x =&gt; …)</code>','first match (throws if none)'],['<code>FirstOrDefault(…)</code>','first match, or null/0 if none']]},
  {code:cs`
public record Film(string Title, int Year, double Rating);

var films = new List<Film>
{
    new("Up", 2009, 8.3), new("Cars", 2006, 7.2), new("Coco", 2017, 8.4)
};
double average = films.Average(f => f.Rating);       // 7.97
Film best = films.MaxBy(f => f.Rating);              // Coco
bool anyOld = films.Any(f => f.Year < 2000);         // false
int recent = films.Count(f => f.Year >= 2009);       // 2`}
 ],
 task:'<p>A record <code>Student(string Name, int Score)</code> is provided. In <code>public static class Stats</code> write:</p><ul><li><code>double AverageScore(List&lt;Student&gt; students)</code></li><li><code>string TopStudent(List&lt;Student&gt; students)</code>, the name of the highest scorer (the first one if there’s a tie)</li><li><code>bool AllPassed(List&lt;Student&gt; students, int passMark)</code></li><li><code>int CountBetween(List&lt;Student&gt; students, int low, int high)</code>, counting scores from low to high inclusive</li></ul>',
 starter:cs`
public record Student(string Name, int Score);

public static class Stats
{
    public static double AverageScore(List<Student> students)
    {
        throw new NotImplementedException();
    }

    public static string TopStudent(List<Student> students)
    {
        throw new NotImplementedException();
    }

    public static bool AllPassed(List<Student> students, int passMark)
    {
        throw new NotImplementedException();
    }

    public static int CountBetween(List<Student> students, int low, int high)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        var group = new List<Student> { new("Ada", 72), new("Alan", 91), new("Grace", 91), new("Tim", 48) };
        t.Check("AverageScore", () => Stats.AverageScore(group), 75.5);
        t.Check("TopStudent (tie → first)", () => Stats.TopStudent(group), "Alan");
        t.Check("AllPassed(group, 40)", () => Stats.AllPassed(group, 40), true);
        t.Check("AllPassed(group, 50)", () => Stats.AllPassed(group, 50), false);
        t.Check("CountBetween(group, 70, 91)", () => Stats.CountBetween(group, 70, 91), 3);
        t.Check("AllPassed([], 50)", () => Stats.AllPassed(new List<Student>(), 50), true, hidden: true);
        t.Check("TopStudent of one", () => Stats.TopStudent(new List<Student> { new("Solo", 1) }), "Solo", hidden: true);`,
 hints:['<code>students.Average(s =&gt; s.Score)</code>','<code>students.MaxBy(s =&gt; s.Score).Name</code>, <code>students.All(s =&gt; s.Score &gt;= passMark)</code>.'],
 solution:cs`
public record Student(string Name, int Score);

public static class Stats
{
    public static double AverageScore(List<Student> students) => students.Average(s => s.Score);

    public static string TopStudent(List<Student> students) => students.MaxBy(s => s.Score).Name;

    public static bool AllPassed(List<Student> students, int passMark) => students.All(s => s.Score >= passMark);

    public static int CountBetween(List<Student> students, int low, int high) =>
        students.Count(s => s.Score >= low && s.Score <= high);
}`},

{id:'linq-grouping',unit:'linq',title:'LINQ: grouping and flattening',topics:['GroupBy','ToDictionary','SelectMany'],mode:'tests',
 learn:[
  {p:'<code>GroupBy</code> sorts items into buckets that share a key. Each group has a <code>Key</code> and is itself a collection you can summarise:'},
  {code:cs`
var words = new[] { "apple", "avocado", "banana", "blueberry", "cherry" };

foreach (var group in words.GroupBy(w => w[0]))
{
    Console.WriteLine($"{group.Key}: {group.Count()} words");
}
// a: 2 words, b: 2 words, c: 1 words

Dictionary<char, int> lengths = words
    .GroupBy(w => w[0])
    .ToDictionary(g => g.Key, g => g.Sum(w => w.Length));`},
  {p:'<code>SelectMany</code> <b>flattens</b>: when each item holds a collection, it joins all of those collections into one sequence.'},
  {code:cs`
var classes = new List<string[]> { new[] { "Ada", "Alan" }, new[] { "Grace" } };
var everyone = classes.SelectMany(c => c).ToList();   // Ada, Alan, Grace`},
  {tip:'LINQ also has a <b>query syntax</b> that looks like SQL: <code>from w in words where w.Length &gt; 5 select w.ToUpper()</code>. It compiles to the same method calls.'}
 ],
 task:'<p>A record <code>Sale(string Category, int Amount)</code> is provided. In <code>public static class Report</code>:</p><ul><li><code>Dictionary&lt;string, int&gt; TotalsByCategory(List&lt;Sale&gt; sales)</code></li><li><code>string BestCategory(List&lt;Sale&gt; sales)</code>, the category with the highest total</li><li><code>List&lt;string&gt; AllTags(List&lt;string[]&gt; tagLists)</code>, every tag once, in alphabetical order</li></ul>',
 starter:cs`
public record Sale(string Category, int Amount);

public static class Report
{
    public static Dictionary<string, int> TotalsByCategory(List<Sale> sales)
    {
        throw new NotImplementedException();
    }

    public static string BestCategory(List<Sale> sales)
    {
        throw new NotImplementedException();
    }

    public static List<string> AllTags(List<string[]> tagLists)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        var sales = new List<Sale> { new("Books", 12), new("Games", 40), new("Books", 30), new("Toys", 5), new("Games", 1) };
        t.Check("TotalsByCategory", () => Report.TotalsByCategory(sales), new Dictionary<string, int> { ["Books"] = 42, ["Games"] = 41, ["Toys"] = 5 });
        t.Check("BestCategory", () => Report.BestCategory(sales), "Books");
        t.Check("AllTags", () => Report.AllTags(new List<string[]> { new[] { "red", "blue" }, new[] { "green", "red" }, new string[0] }), new List<string> { "blue", "green", "red" });
        t.Check("TotalsByCategory([])", () => Report.TotalsByCategory(new List<Sale>()), new Dictionary<string, int>(), hidden: true);
        t.Check("BestCategory with one sale", () => Report.BestCategory(new List<Sale> { new("Only", 3) }), "Only", hidden: true);`,
 hints:['<code>sales.GroupBy(s =&gt; s.Category).ToDictionary(g =&gt; g.Key, g =&gt; g.Sum(s =&gt; s.Amount))</code>','BestCategory: <code>TotalsByCategory(sales).MaxBy(pair =&gt; pair.Value).Key</code>. AllTags: <code>SelectMany</code>, <code>Distinct</code>, <code>OrderBy</code>.'],
 solution:cs`
public record Sale(string Category, int Amount);

public static class Report
{
    public static Dictionary<string, int> TotalsByCategory(List<Sale> sales) =>
        sales.GroupBy(s => s.Category).ToDictionary(g => g.Key, g => g.Sum(s => s.Amount));

    public static string BestCategory(List<Sale> sales) =>
        TotalsByCategory(sales).MaxBy(pair => pair.Value).Key;

    public static List<string> AllTags(List<string[]> tagLists) =>
        tagLists.SelectMany(tags => tags).Distinct().OrderBy(tag => tag, StringComparer.Ordinal).ToList();
}`},

/* ======================= Modern C# ======================= */
{id:'pattern-matching',unit:'modern',title:'Pattern matching',topics:['is','switch patterns','relational','property patterns'],mode:'tests',
 learn:[
  {p:'<b>Patterns</b> test the shape of a value and pull data out of it in one go. They work in <code>is</code> checks and switch expressions.'},
  {code:cs`
object thing = 42;
if (thing is int number && number > 10) Console.WriteLine($"big int {number}");

string Classify(object value) => value switch
{
    null => "nothing",
    int n when n < 0 => "negative int",          // type pattern + guard
    int => "int",
    string { Length: 0 } => "empty string",       // property pattern
    string s => $"text of length {s.Length}",
    _ => "something else"
};

string Size(int cm) => cm switch
{
    < 100 => "small",                            // relational patterns
    >= 100 and < 180 => "medium",                // logical patterns
    _ => "large"
};`},
  {p:'Tuples can be matched too, which is great for combining several conditions:'},
  {code:cs`
string Rps(string a, string b) => (a, b) switch
{
    ("rock", "scissors") or ("scissors", "paper") or ("paper", "rock") => "A wins",
    _ when a == b => "draw",
    _ => "B wins"
};`}
 ],
 task:'<p>In <code>public static class Patterns</code>:</p><ul><li><code>string Describe(object? value)</code>: <code>null</code> → <code>"null"</code>; a negative int → <code>"negative int"</code>; any other int → <code>"int"</code>; a string → <code>"string of length N"</code>; a <code>bool</code> → <code>"bool"</code>; anything else → <code>"unknown"</code>.</li><li><code>string Quadrant(int x, int y)</code>: <code>"origin"</code> for (0, 0); <code>"axis"</code> if exactly one is 0; otherwise <code>"first"</code> (x&gt;0, y&gt;0), <code>"second"</code> (x&lt;0, y&gt;0), <code>"third"</code> (both &lt;0) or <code>"fourth"</code> (x&gt;0, y&lt;0). Use a switch on the tuple <code>(x, y)</code>.</li></ul>',
 starter:cs`
public static class Patterns
{
    public static string Describe(object? value)
    {
        throw new NotImplementedException();
    }

    public static string Quadrant(int x, int y)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Describe(null)", () => Patterns.Describe(null), "null");
        t.Check("Describe(-4)", () => Patterns.Describe(-4), "negative int");
        t.Check("Describe(4)", () => Patterns.Describe(4), "int");
        t.Check("Describe(\"hello\")", () => Patterns.Describe("hello"), "string of length 5");
        t.Check("Describe(true)", () => Patterns.Describe(true), "bool");
        t.Check("Describe(3.5)", () => Patterns.Describe(3.5), "unknown");
        t.Check("Quadrant(0, 0)", () => Patterns.Quadrant(0, 0), "origin");
        t.Check("Quadrant(3, 0)", () => Patterns.Quadrant(3, 0), "axis");
        t.Check("Quadrant(2, 5)", () => Patterns.Quadrant(2, 5), "first");
        t.Check("Quadrant(-2, 5)", () => Patterns.Quadrant(-2, 5), "second");
        t.Check("Quadrant(-1, -1)", () => Patterns.Quadrant(-1, -1), "third", hidden: true);
        t.Check("Quadrant(7, -3)", () => Patterns.Quadrant(7, -3), "fourth", hidden: true);
        t.Check("Quadrant(0, -9)", () => Patterns.Quadrant(0, -9), "axis", hidden: true);
        t.Check("Describe(0)", () => Patterns.Describe(0), "int", hidden: true);`,
 hints:['<code>value switch { null =&gt; "null", int n when n &lt; 0 =&gt; "negative int", int =&gt; "int", string s =&gt; …, bool =&gt; "bool", _ =&gt; "unknown" }</code>','<code>(x, y) switch { (0, 0) =&gt; "origin", (0, _) or (_, 0) =&gt; "axis", (&gt; 0, &gt; 0) =&gt; "first", … }</code>'],
 solution:cs`
public static class Patterns
{
    public static string Describe(object? value) => value switch
    {
        null => "null",
        int n when n < 0 => "negative int",
        int => "int",
        string s => $"string of length {s.Length}",
        bool => "bool",
        _ => "unknown"
    };

    public static string Quadrant(int x, int y) => (x, y) switch
    {
        (0, 0) => "origin",
        (0, _) or (_, 0) => "axis",
        (> 0, > 0) => "first",
        (< 0, > 0) => "second",
        (< 0, < 0) => "third",
        _ => "fourth"
    };
}`},

{id:'tuples',unit:'modern',title:'Tuples and deconstruction',topics:['(int, string)','named elements','var (a, b)'],mode:'tests',
 learn:[
  {p:'A <b>tuple</b> groups a few values together without writing a class. It’s ideal for returning more than one result from a method.'},
  {code:cs`
static (int Wins, int Losses) Record(string results)
{
    int wins = results.Count(c => c == 'W');
    return (wins, results.Length - wins);
}

var record = Record("WWLW");
Console.WriteLine(record.Wins);        // 3

var (wins, losses) = Record("LLW");    // deconstruction into two variables
Console.WriteLine($"{wins}-{losses}"); // 1-2

int a = 1, b = 2;
(a, b) = (b, a);                       // swap in one line`},
  {tip:'Tuples compare by value: <code>(1, "a") == (1, "a")</code> is true. For anything bigger, or anything that needs behaviour, use a record or a class instead.'}
 ],
 task:'<p>In <code>public static class Tuples</code>:</p><ul><li><code>(int Min, int Max) MinMax(int[] numbers)</code>, using a single loop</li><li><code>(string First, string Last) SplitName(string fullName)</code>: the first word, and the <i>last</i> word (ignore any middle names)</li><li><code>(int Quotient, int Remainder) Divide(int a, int b)</code></li></ul>',
 starter:cs`
public static class Tuples
{
    public static (int Min, int Max) MinMax(int[] numbers)
    {
        throw new NotImplementedException();
    }

    public static (string First, string Last) SplitName(string fullName)
    {
        throw new NotImplementedException();
    }

    public static (int Quotient, int Remainder) Divide(int a, int b)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("MinMax([4, -2, 9, 0])", () => Tuples.MinMax(new[] { 4, -2, 9, 0 }), (-2, 9));
        t.Check("MinMax([7])", () => Tuples.MinMax(new[] { 7 }), (7, 7));
        t.Check("SplitName(\"Ada King Lovelace\")", () => Tuples.SplitName("Ada King Lovelace"), ("Ada", "Lovelace"));
        t.Check("Divide(17, 5)", () => Tuples.Divide(17, 5), (3, 2));
        t.Check("named elements: Divide(9, 2).Remainder", () => Tuples.Divide(9, 2).Remainder, 1);
        t.Check("SplitName(\"Grace Hopper\")", () => Tuples.SplitName("Grace Hopper"), ("Grace", "Hopper"), hidden: true);
        t.Check("MinMax([-1, -1])", () => Tuples.MinMax(new[] { -1, -1 }), (-1, -1), hidden: true);`,
 hints:['MinMax: start both at numbers[0], then loop over the rest.','SplitName: <code>var parts = fullName.Split(\' \'); return (parts[0], parts[^1]);</code>. <code>^1</code> means “1 from the end”.'],
 solution:cs`
public static class Tuples
{
    public static (int Min, int Max) MinMax(int[] numbers)
    {
        int min = numbers[0], max = numbers[0];
        foreach (int n in numbers)
        {
            if (n < min) min = n;
            if (n > max) max = n;
        }
        return (min, max);
    }

    public static (string First, string Last) SplitName(string fullName)
    {
        var parts = fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return (parts[0], parts[^1]);
    }

    public static (int Quotient, int Remainder) Divide(int a, int b) => (a / b, a % b);
}`},

{id:'iterators',unit:'modern',title:'Iterators and yield',topics:['IEnumerable','yield return','lazy'],mode:'tests',
 learn:[
  {p:'<code>IEnumerable&lt;T&gt;</code> is anything you can <code>foreach</code> over. With <code>yield return</code> you can write your own sequence, and C# produces the values <b>one at a time, only when they’re asked for</b>.'},
  {code:cs`
static IEnumerable<int> Evens(int max)
{
    for (int n = 0; n <= max; n += 2)
    {
        yield return n;          // hand back one value, then pause here
    }
}

foreach (int e in Evens(6)) Console.Write(e + " ");   // 0 2 4 6

static IEnumerable<int> Naturals()
{
    int n = 1;
    while (true) yield return n++;    // infinite, but that's fine…
}
var firstFive = Naturals().Take(5).ToList();          // …because Take stops early`},
  {p:'<code>yield break</code> ends the sequence early. Because sequences are lazy, they can be infinite, and LINQ methods chain onto them without doing any work until you ask for results.'}
 ],
 task:'<p>In <code>public static class Sequences</code> write, using <code>yield return</code>:</p><ul><li><code>IEnumerable&lt;int&gt; Countdown(int from)</code>: from, from − 1, …, 1</li><li><code>IEnumerable&lt;long&gt; Fibonacci()</code>: the infinite sequence 1, 1, 2, 3, 5, 8, …</li><li><code>IEnumerable&lt;T&gt; EveryOther&lt;T&gt;(IEnumerable&lt;T&gt; items)</code>: the 1st, 3rd, 5th… items</li></ul>',
 starter:cs`
public static class Sequences
{
    public static IEnumerable<int> Countdown(int from)
    {
        throw new NotImplementedException();
    }

    public static IEnumerable<long> Fibonacci()
    {
        throw new NotImplementedException();
    }

    public static IEnumerable<T> EveryOther<T>(IEnumerable<T> items)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Countdown(5)", () => Sequences.Countdown(5).ToArray(), new[] { 5, 4, 3, 2, 1 });
        t.Check("Countdown(0)", () => Sequences.Countdown(0).ToArray(), new int[0]);
        t.Check("Fibonacci().Take(10)", () => Sequences.Fibonacci().Take(10).ToArray(), new long[] { 1, 1, 2, 3, 5, 8, 13, 21, 34, 55 });
        t.Check("EveryOther(\"abcdefg\")", () => new string(Sequences.EveryOther("abcdefg").ToArray()), "aceg");
        t.Check("Fibonacci().ElementAt(80)", () => Sequences.Fibonacci().ElementAt(80), 37889062373143906L, hidden: true);
        t.Check("EveryOther of an infinite sequence", () => Sequences.EveryOther(Sequences.Fibonacci()).Take(4).ToArray(), new long[] { 1, 2, 5, 13 }, hidden: true);`,
 hints:['Fibonacci: keep two variables, <code>long a = 1, b = 1;</code>, then <code>while (true) { yield return a; (a, b) = (b, a + b); }</code>','EveryOther: count as you foreach, and only <code>yield return</code> when the count is even.'],
 solution:cs`
public static class Sequences
{
    public static IEnumerable<int> Countdown(int from)
    {
        for (int n = from; n >= 1; n--) yield return n;
    }

    public static IEnumerable<long> Fibonacci()
    {
        long a = 1, b = 1;
        while (true)
        {
            yield return a;
            (a, b) = (b, a + b);
        }
    }

    public static IEnumerable<T> EveryOther<T>(IEnumerable<T> items)
    {
        int index = 0;
        foreach (var item in items)
        {
            if (index % 2 == 0) yield return item;
            index++;
        }
    }
}`},

{id:'icomparable',unit:'modern',title:'IComparable and sorting your own types',topics:['IComparable<T>','CompareTo','ToString'],mode:'tests',
 learn:[
  {p:'To sort your own objects with <code>Sort()</code> or <code>OrderBy(x =&gt; x)</code>, C# needs to know how two of them compare. Implement <code>IComparable&lt;T&gt;</code> and its single method <code>CompareTo</code>:'},
  {list:['return a <b>negative</b> number if <code>this</code> comes first','<b>zero</b> if they’re equal in order','a <b>positive</b> number if <code>other</code> comes first']},
  {code:cs`
public class Runner : IComparable<Runner>
{
    public string Name { get; }
    public double Seconds { get; }
    public Runner(string name, double seconds) { Name = name; Seconds = seconds; }

    public int CompareTo(Runner? other) => Seconds.CompareTo(other!.Seconds);   // fastest first
    public override string ToString() => $"{Name} ({Seconds}s)";
}

var race = new List<Runner> { new("Ada", 12.1), new("Alan", 11.4) };
race.Sort();   // uses CompareTo`},
  {p:'Overriding <code>ToString()</code> controls how an object looks when it’s printed or used in string interpolation.'},
  {tip:'Built-in types already have <code>CompareTo</code>, so you can compare field by field: <code>int c = Major.CompareTo(other.Major); if (c != 0) return c; …</code>'}
 ],
 task:'<p>Write <code>public class Version : IComparable&lt;Version&gt;</code> with:</p><ul><li>int properties <code>Major</code>, <code>Minor</code> and <code>Patch</code>, and a constructor taking all three</li><li><code>static Version Parse(string text)</code>, which turns <code>"1.12.3"</code> into a Version</li><li><code>CompareTo</code>, so 1.2.10 comes after 1.2.9 (compare the numbers, not the text)</li><li><code>ToString()</code> returning <code>"1.12.3"</code></li></ul>',
 starter:cs`
public class Version : IComparable<Version>
{
    public int CompareTo(Version? other)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("Parse(\"1.12.3\").ToString()", () => Version.Parse("1.12.3").ToString(), "1.12.3");
        t.Check("Parse(\"2.0.1\").Minor", () => Version.Parse("2.0.1").Minor, 0);
        t.Check("1.2.10 > 1.2.9", () => Version.Parse("1.2.10").CompareTo(Version.Parse("1.2.9")) > 0, true);
        t.Check("2.0.0 > 1.99.99", () => Version.Parse("2.0.0").CompareTo(Version.Parse("1.99.99")) > 0, true);
        t.Check("sort a list", () => { var list = new[] { "1.10.0", "1.2.0", "0.9.9", "1.2.10", "1.2.9" }.Select(Version.Parse).ToList(); list.Sort(); return list.Select(v => v.ToString()).ToList(); }, new List<string> { "0.9.9", "1.2.0", "1.2.9", "1.2.10", "1.10.0" });
        t.Check("equal versions compare as 0", () => new Version(3, 1, 4).CompareTo(Version.Parse("3.1.4")), 0, hidden: true);`,
 hints:['Parse: <code>var parts = text.Split(\'.\').Select(int.Parse).ToArray();</code>','CompareTo: compare Major first. If those are equal compare Minor, then Patch.'],
 solution:cs`
public class Version : IComparable<Version>
{
    public int Major { get; }
    public int Minor { get; }
    public int Patch { get; }

    public Version(int major, int minor, int patch)
    {
        Major = major;
        Minor = minor;
        Patch = patch;
    }

    public static Version Parse(string text)
    {
        var parts = text.Split('.').Select(int.Parse).ToArray();
        return new Version(parts[0], parts[1], parts[2]);
    }

    public int CompareTo(Version? other)
    {
        int result = Major.CompareTo(other!.Major);
        if (result != 0) return result;
        result = Minor.CompareTo(other.Minor);
        if (result != 0) return result;
        return Patch.CompareTo(other.Patch);
    }

    public override string ToString() => $"{Major}.{Minor}.{Patch}";
}`},

{id:'async',unit:'modern',title:'async and await',topics:['Task','async','await','Task.WhenAll'],mode:'tests',
 learn:[
  {p:'Some work involves <b>waiting</b>: downloading a file, querying a database, or a timer. <code>async</code> and <code>await</code> let a method wait without blocking everything else.'},
  {code:cs`
static async Task<string> DownloadAsync(string name)
{
    await Task.Delay(500);              // pretend to wait half a second
    return $"{name} downloaded";
}

string result = await DownloadAsync("photo.jpg");`},
  {list:['An async method returns <code>Task</code> (no result) or <code>Task&lt;T&gt;</code> (a result of type T).','<code>await</code> pauses <i>this</i> method until the task finishes, then hands you its result.','By convention, async method names end in <code>Async</code>.']},
  {p:'Start several tasks <i>before</i> awaiting any of them and they run at the same time. <code>Task.WhenAll</code> waits for all of them:'},
  {code:cs`
var tasks = new[] { DownloadAsync("a"), DownloadAsync("b"), DownloadAsync("c") };
string[] results = await Task.WhenAll(tasks);   // about 0.5s in total, not 1.5s`},
  {warn:'Avoid <code>.Result</code>, <code>.Wait()</code> and <code>Thread.Sleep</code>. They block instead of awaiting. In C# Lab your code runs in the browser on a single thread, so they fail with an error here.'}
 ],
 task:'<p>In <code>public static class Async</code>:</p><ul><li><code>Task&lt;int&gt; DoubleLaterAsync(int x)</code>: wait 10 ms with <code>Task.Delay</code>, then return x × 2.</li><li><code>Task&lt;int&gt; SumOfDoublesAsync(int[] numbers)</code>: double every number with DoubleLaterAsync, <b>all at the same time</b> (use <code>Task.WhenAll</code>), and return the total.</li><li><code>Task&lt;List&lt;string&gt;&gt; StepsAsync(int count)</code>: for i from 1 to count, await <code>Task.Delay(1)</code> then add <code>"step i"</code> to a list, in order.</li></ul>',
 starter:cs`
public static class Async
{
    public static async Task<int> DoubleLaterAsync(int x)
    {
        throw new NotImplementedException();
    }

    public static async Task<int> SumOfDoublesAsync(int[] numbers)
    {
        throw new NotImplementedException();
    }

    public static async Task<List<string>> StepsAsync(int count)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        await t.CheckAsync("DoubleLaterAsync(21)", () => Async.DoubleLaterAsync(21), 42);
        await t.CheckAsync("SumOfDoublesAsync([1, 2, 3, 4])", () => Async.SumOfDoublesAsync(new[] { 1, 2, 3, 4 }), 20);
        await t.CheckAsync("SumOfDoublesAsync([])", () => Async.SumOfDoublesAsync(new int[0]), 0);
        await t.CheckAsync("StepsAsync(3)", () => Async.StepsAsync(3), new List<string> { "step 1", "step 2", "step 3" });
        var watch = System.Diagnostics.Stopwatch.StartNew();
        await Async.SumOfDoublesAsync(Enumerable.Range(1, 30).ToArray());
        long elapsed = watch.ElapsedMilliseconds;
        t.That("30 doubles run at the same time (well under 300 ms)", () => elapsed < 250, "under 250 ms", () => elapsed + " ms");
        await t.CheckAsync("StepsAsync(0)", () => Async.StepsAsync(0), new List<string>(), hidden: true);`,
 hints:['<code>await Task.Delay(10); return x * 2;</code>','<code>int[] doubled = await Task.WhenAll(numbers.Select(DoubleLaterAsync)); return doubled.Sum();</code>'],
 solution:cs`
public static class Async
{
    public static async Task<int> DoubleLaterAsync(int x)
    {
        await Task.Delay(10);
        return x * 2;
    }

    public static async Task<int> SumOfDoublesAsync(int[] numbers)
    {
        int[] doubled = await Task.WhenAll(numbers.Select(DoubleLaterAsync));
        return doubled.Sum();
    }

    public static async Task<List<string>> StepsAsync(int count)
    {
        var steps = new List<string>();
        for (int i = 1; i <= count; i++)
        {
            await Task.Delay(1);
            steps.Add($"step {i}");
        }
        return steps;
    }
}`},

{id:'operators',unit:'modern',title:'Operator overloading',topics:['operator +','record struct','indexers'],mode:'tests',
 learn:[
  {p:'You can teach C# what <code>+</code>, <code>-</code>, <code>*</code>, <code>==</code> and friends mean for your own types. That makes maths-like types read naturally.'},
  {code:cs`
public readonly record struct Money(decimal Amount)
{
    public static Money operator +(Money a, Money b) => new(a.Amount + b.Amount);
    public static Money operator *(Money a, int times) => new(a.Amount * times);
    public override string ToString() => $"£{Amount:0.00}";
}

var price = new Money(2.50m);
Console.WriteLine(price * 3 + new Money(1m));   // £8.50`},
  {list:['Operators are <code>public static</code> methods named <code>operator +</code> and so on.','If you overload <code>==</code> you must also overload <code>!=</code>. Records do both for you, comparing every field.','<code>readonly record struct</code> gives you a small, immutable value type with equality built in.']},
  {p:'An <b>indexer</b> lets objects use square brackets: <code>public double this[int i] =&gt; values[i];</code>'}
 ],
 task:'<p>Write <code>public readonly record struct Vector(double X, double Y)</code> with:</p><ul><li><code>+</code> and <code>-</code> between two vectors</li><li><code>*</code> by a <code>double</code>, both ways round (<code>v * 2</code> and <code>2 * v</code>)</li><li><code>double Length</code> (a property)</li><li><code>static Vector Zero</code></li></ul>',
 starter:cs`
public readonly record struct Vector(double X, double Y)
{
}
`,
 tests:cs`
        t.Check("(1, 2) + (3, 4)", () => new Vector(1, 2) + new Vector(3, 4), new Vector(4, 6));
        t.Check("(5, 5) - (1, 2)", () => new Vector(5, 5) - new Vector(1, 2), new Vector(4, 3));
        t.Check("(1, -2) * 3", () => new Vector(1, -2) * 3, new Vector(3, -6));
        t.Check("2 * (1.5, 4)", () => 2 * new Vector(1.5, 4), new Vector(3, 8));
        t.Check("(3, 4).Length", () => new Vector(3, 4).Length, 5.0);
        t.Check("Vector.Zero", () => Vector.Zero, new Vector(0, 0));
        t.Check("v + Zero == v", () => new Vector(7, 8) + Vector.Zero == new Vector(7, 8), true, hidden: true);`,
 hints:['<code>public static Vector operator +(Vector a, Vector b) =&gt; new(a.X + b.X, a.Y + b.Y);</code>','You need two * operators: <code>(Vector v, double k)</code> and <code>(double k, Vector v)</code>. Length is <code>Math.Sqrt(X * X + Y * Y)</code>.'],
 solution:cs`
public readonly record struct Vector(double X, double Y)
{
    public static Vector Zero => new(0, 0);

    public double Length => Math.Sqrt(X * X + Y * Y);

    public static Vector operator +(Vector a, Vector b) => new(a.X + b.X, a.Y + b.Y);
    public static Vector operator -(Vector a, Vector b) => new(a.X - b.X, a.Y - b.Y);
    public static Vector operator *(Vector v, double k) => new(v.X * k, v.Y * k);
    public static Vector operator *(double k, Vector v) => v * k;
}`}
];
})();
