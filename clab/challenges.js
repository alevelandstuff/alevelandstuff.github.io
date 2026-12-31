/*
 * C Lab — challenges, rated 1 (warm-up) to 10 (very hard). None are locked.
 * Each: id, title, difficulty, tags, task (HTML), starter, tests, hints, solution.
 * mode 'program': tests = [label, keyboard input, expected output, hidden?, options]; otherwise tests are C code
 * (see the top of lessons.js for the checks available). Check content with: node tools/clab-check/check.js
 */
(function(){
const c=(strings,...values)=>String.raw(strings,...values).replace(/^\n/,'');
/* Starter code for "write these functions" challenges: each signature gets a body returning a placeholder. */
const BASE_INCLUDES=['stdio.h','stdlib.h','string.h','stdbool.h'];
function placeholder(signature){
 const type=signature.slice(0,signature.search(/\w+\s*\(/)).trim();
 if(type==='void')return '\n';
 if(type.endsWith('*'))return '    return NULL;\n';
 if(type==='bool')return '    return false;\n';
 return '    return 0;\n';
}
function stubWith(extraIncludes,preamble,...signatures){
 const includes=[...BASE_INCLUDES,...extraIncludes].map(name=>'#include <'+name+'>').join('\n');
 return includes+'\n\n'+(preamble?preamble.replace(/\n*$/,'\n\n'):'')+signatures.map(s=>s+' {\n'+placeholder(s)+'}\n').join('\n');
}
const stub=(...signatures)=>stubWith([],'',...signatures);
const program=(extraIncludes,body)=>[...BASE_INCLUDES.slice(0,1),...extraIncludes].map(name=>'#include <'+name+'>').join('\n')+'\n\nint main(void) {\n'+(body||'    \n')+'    return 0;\n}\n';

window.C_CHALLENGES=[
/* ---------------- 1 ---------------- */
{id:'add',title:'Add two numbers',difficulty:1,tags:['basics'],
 task:'<p>Return the sum of <code>a</code> and <code>b</code>.</p><pre>add(2, 3)   → 5\nadd(-4, 10) → 6</pre>',
 starter:stub('int add(int a, int b)'),
 tests:c`
CHECK("add(2, 3)", add(2, 3), 5);
CHECK("add(-4, 10)", add(-4, 10), 6);
HIDDEN();
CHECK("add(0, 0)", add(0, 0), 0);
CHECK("add(-7, -8)", add(-7, -8), -15);
CHECK("add(1000000, 2345678)", add(1000000, 2345678), 3345678);`,
 hints:['<code>return a + b;</code>'],
 solution:c`
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}`},

{id:'even-or-odd',title:'Even or odd',difficulty:1,tags:['basics','maths'],
 task:'<p>Return the string <code>"Even"</code> or <code>"Odd"</code>. Watch out for negative numbers.</p><pre>even_or_odd(4)  → "Even"\neven_or_odd(-7) → "Odd"</pre>',
 starter:stub('const char *even_or_odd(int n)'),
 tests:c`
CHECK("even_or_odd(4)", even_or_odd(4), "Even");
CHECK("even_or_odd(7)", even_or_odd(7), "Odd");
HIDDEN();
CHECK("even_or_odd(-7)", even_or_odd(-7), "Odd");
CHECK("even_or_odd(0)", even_or_odd(0), "Even");
CHECK("even_or_odd(-10)", even_or_odd(-10), "Even");`,
 hints:['In C, <code>-7 % 2</code> is <code>-1</code>, not 1. So test <code>n % 2 == 0</code> rather than <code>n % 2 == 1</code>.','A function can return text in quotes: <code>return "Even";</code>'],
 solution:c`
#include <stdio.h>

const char *even_or_odd(int n) {
    if (n % 2 == 0) {
        return "Even";
    }
    return "Odd";
}`},

{id:'fahrenheit',title:'Celsius to Fahrenheit',difficulty:1,tags:['basics','maths'],
 task:'<p>Convert a temperature using F = C × 9 / 5 + 32.</p><pre>to_fahrenheit(100)  → 212\nto_fahrenheit(37.5) → 99.5</pre>',
 starter:stub('double to_fahrenheit(double celsius)'),
 tests:c`
CHECK("to_fahrenheit(100)", to_fahrenheit(100), 212.0);
CHECK("to_fahrenheit(37.5)", to_fahrenheit(37.5), 99.5);
HIDDEN();
CHECK("to_fahrenheit(-40)", to_fahrenheit(-40), -40.0);
CHECK("to_fahrenheit(0)", to_fahrenheit(0), 32.0);
CHECK("to_fahrenheit(1)", to_fahrenheit(1), 33.8);`,
 hints:['Watch out: <code>9 / 5</code> with ints is 1. Write <code>9.0 / 5</code>, or multiply first: <code>celsius * 9 / 5</code>.'],
 solution:c`
#include <stdio.h>

double to_fahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}`},

{id:'max-of-three',title:'Biggest of three',difficulty:1,tags:['basics'],
 task:'<p>Return the largest of three numbers.</p><pre>max_of_three(3, 9, 4)   → 9\nmax_of_three(-1, -5, -2) → -1</pre>',
 starter:stub('int max_of_three(int a, int b, int c)'),
 tests:c`
CHECK("max_of_three(3, 9, 4)", max_of_three(3, 9, 4), 9);
CHECK("max_of_three(-1, -5, -2)", max_of_three(-1, -5, -2), -1);
HIDDEN();
CHECK("max_of_three(7, 2, 1)", max_of_three(7, 2, 1), 7);
CHECK("max_of_three(1, 2, 8)", max_of_three(1, 2, 8), 8);
CHECK("max_of_three(5, 5, 5)", max_of_three(5, 5, 5), 5);
CHECK("max_of_three(4, 4, 1)", max_of_three(4, 4, 1), 4);`,
 hints:['Start with <code>int largest = a;</code>, then replace it if <code>b</code> or <code>c</code> is bigger.'],
 solution:c`
#include <stdio.h>

int max_of_three(int a, int b, int c) {
    int largest = a;
    if (b > largest) {
        largest = b;
    }
    if (c > largest) {
        largest = c;
    }
    return largest;
}`},

{id:'sign',title:'Which sign?',difficulty:1,tags:['basics','input'],mode:'program',sampleInput:'-12',
 task:'<p>Read a whole number and print <code>Positive</code>, <code>Negative</code> or <code>Zero</code>.</p>',
 starter:program([],'    int number;\n    scanf("%d", &number);\n\n'),
 tests:[
  ['-12','-12\n','Negative'],
  ['5','5\n','Positive'],
  ['0','0\n','Zero',true],
  ['1','1\n','Positive',true],
  ['-1','-1\n','Negative',true]
 ],
 hints:['<code>if (number &gt; 0) { … } else if (number &lt; 0) { … } else { … }</code>'],
 solution:c`
#include <stdio.h>

int main(void) {
    int number;
    scanf("%d", &number);
    if (number > 0) {
        printf("Positive\n");
    } else if (number < 0) {
        printf("Negative\n");
    } else {
        printf("Zero\n");
    }
    return 0;
}`},

{id:'rectangle',title:'Rectangle calculator',difficulty:1,tags:['basics','input','maths'],mode:'program',sampleInput:'4.5 2',
 task:'<p>Read a width and a height (decimals). Print the area and perimeter to 2 decimal places. For <code>4.5 2</code>:</p><pre>Area: 9.00\nPerimeter: 13.00</pre>',
 starter:program([],'    double width, height;\n    scanf("%lf %lf", &width, &height);\n\n'),
 tests:[
  ['4.5 by 2','4.5 2\n','Area: 9.00\nPerimeter: 13.00'],
  ['3 by 3','3\n3\n','Area: 9.00\nPerimeter: 12.00'],
  ['0.1 by 0.2','0.1 0.2\n','Area: 0.02\nPerimeter: 0.60',true],
  ['10.25 by 4','10.25 4\n','Area: 41.00\nPerimeter: 28.50',true]
 ],
 hints:['Area is width × height; perimeter is 2 × (width + height).','<code>printf("Area: %.2f\\n", width * height);</code>'],
 solution:c`
#include <stdio.h>

int main(void) {
    double width, height;
    scanf("%lf %lf", &width, &height);
    printf("Area: %.2f\n", width * height);
    printf("Perimeter: %.2f\n", 2 * (width + height));
    return 0;
}`},

/* ---------------- 2 ---------------- */
{id:'fizzbuzz',title:'FizzBuzz',difficulty:2,tags:['basics','loops','input'],mode:'program',sampleInput:'15',
 task:'<p>Read <code>n</code> and print the numbers from 1 to n, one per line, but print <code>Fizz</code> for multiples of 3, <code>Buzz</code> for multiples of 5 and <code>FizzBuzz</code> for multiples of both.</p>',
 starter:program([],'    int n;\n    scanf("%d", &n);\n\n'),
 tests:[
  ['n = 5','5\n','1\n2\nFizz\n4\nBuzz'],
  ['n = 15','15\n','1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz'],
  ['n = 1','1\n','1',true],
  ['n = 31','31\n','1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16\n17\nFizz\n19\nBuzz\nFizz\n22\n23\nFizz\nBuzz\n26\nFizz\n28\n29\nFizzBuzz\n31',true]
 ],
 hints:['Check the “both” case (<code>i % 15 == 0</code>) first, before 3 and 5 on their own.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) {
            printf("FizzBuzz\n");
        } else if (i % 3 == 0) {
            printf("Fizz\n");
        } else if (i % 5 == 0) {
            printf("Buzz\n");
        } else {
            printf("%d\n", i);
        }
    }
    return 0;
}`},

{id:'factorial-loop',title:'Factorial with a loop',difficulty:2,tags:['maths','loops'],
 task:'<p>Return n! = 1 × 2 × … × n using a loop. 0! is 1. n is at most 20, so use <code>long long</code>.</p><pre>factorial(5)  → 120\nfactorial(20) → 2432902008176640000</pre>',
 starter:stub('long long factorial(int n)'),
 tests:c`
CHECK("factorial(5)", factorial(5), 120);
CHECK("factorial(0)", factorial(0), 1);
HIDDEN();
CHECK("factorial(1)", factorial(1), 1);
CHECK("factorial(10)", factorial(10), 3628800);
CHECK("factorial(13)", factorial(13), 6227020800LL);
CHECK("factorial(20)", factorial(20), 2432902008176640000LL);`,
 hints:['Start with <code>long long result = 1;</code> and multiply by every number from 2 to n.','An <code>int</code> result would overflow after 12!, so make sure every variable in the sum is a <code>long long</code>.'],
 solution:c`
#include <stdio.h>

long long factorial(int n) {
    long long result = 1;
    for (int i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}`},

{id:'reverse-string',title:'Reverse a string',difficulty:2,tags:['strings','loops'],
 task:'<p>Reverse a string <b>in place</b> (change the characters in the array you’re given).</p><pre>"hello" → "olleh"</pre>',
 starter:stub('void reverse_string(char *text)'),
 tests:c`
char word[] = "hello";
reverse_string(word);
CHECK("reverse_string(\"hello\")", word, "olleh");
char pair[] = "ab";
reverse_string(pair);
CHECK("reverse_string(\"ab\")", pair, "ba");
HIDDEN();
char empty[] = "";
reverse_string(empty);
CHECK("reverse_string(\"\")", empty, "");
char one[] = "x";
reverse_string(one);
CHECK("reverse_string(\"x\")", one, "x");
char sentence[] = "Hello, World!";
reverse_string(sentence);
CHECK("reverse_string(\"Hello, World!\")", sentence, "!dlroW ,olleH");
char odd[] = "racecars";
reverse_string(odd);
CHECK("reverse_string(\"racecars\")", odd, "sracecar");`,
 hints:['Find the length with <code>strlen</code>, then swap <code>text[left]</code> and <code>text[right]</code>, moving the two indexes towards the middle.'],
 solution:c`
#include <stdio.h>
#include <string.h>

void reverse_string(char *text) {
    int left = 0;
    int right = (int)strlen(text) - 1;
    while (left < right) {
        char temporary = text[left];
        text[left] = text[right];
        text[right] = temporary;
        left++;
        right--;
    }
}`},

{id:'grade',title:'Grade boundaries',difficulty:2,tags:['basics'],
 task:'<p>Return the grade for a mark out of 100 as a <code>char</code>: <code>\'A\'</code> for 70 or more, <code>\'B\'</code> for 60 or more, <code>\'C\'</code> for 50 or more, <code>\'D\'</code> for 40 or more, otherwise <code>\'U\'</code>.</p>',
 starter:stub('char grade(int mark)'),
 tests:c`
CHECK("grade(85)", grade(85), 'A');
CHECK("grade(65)", grade(65), 'B');
CHECK("grade(12)", grade(12), 'U');
HIDDEN();
CHECK("grade(70)", grade(70), 'A');
CHECK("grade(69)", grade(69), 'B');
CHECK("grade(60)", grade(60), 'B');
CHECK("grade(50)", grade(50), 'C');
CHECK("grade(49)", grade(49), 'D');
CHECK("grade(40)", grade(40), 'D');
CHECK("grade(39)", grade(39), 'U');
CHECK("grade(100)", grade(100), 'A');`,
 hints:['Check from the top grade down with <code>else if</code>, so the first match wins.'],
 solution:c`
#include <stdio.h>

char grade(int mark) {
    if (mark >= 70) {
        return 'A';
    } else if (mark >= 60) {
        return 'B';
    } else if (mark >= 50) {
        return 'C';
    } else if (mark >= 40) {
        return 'D';
    }
    return 'U';
}`},

{id:'index-of-max',title:'Where is the biggest?',difficulty:2,tags:['arrays','loops'],
 task:'<p>Return the index of the largest value. If it appears more than once, return the first index.</p><pre>{4, 9, 2, 9} → 1</pre>',
 starter:stub('int index_of_max(const int numbers[], int length)'),
 tests:c`
CHECK("{4, 9, 2, 9}", index_of_max((int[]){4, 9, 2, 9}, 4), 1);
CHECK("{1, 2, 3}", index_of_max((int[]){1, 2, 3}, 3), 2);
HIDDEN();
CHECK("{7}", index_of_max((int[]){7}, 1), 0);
CHECK("{-5, -2, -9}", index_of_max((int[]){-5, -2, -9}, 3), 1);
CHECK("{8, 1, 1}", index_of_max((int[]){8, 1, 1}, 3), 0);
CHECK("{0, 0, 0}", index_of_max((int[]){0, 0, 0}, 3), 0);`,
 hints:['Keep the index of the best value so far, starting at 0. Only replace it when a value is strictly bigger.'],
 solution:c`
#include <stdio.h>

int index_of_max(const int numbers[], int length) {
    int best = 0;
    for (int i = 1; i < length; i++) {
        if (numbers[i] > numbers[best]) {
            best = i;
        }
    }
    return best;
}`},

{id:'sum-positives',title:'Sum of positives',difficulty:2,tags:['arrays','loops'],
 task:'<p>Return the total of the values that are greater than 0.</p><pre>{3, -1, 4, -5, 0} → 7</pre>',
 starter:stub('int sum_positives(const int numbers[], int length)'),
 tests:c`
CHECK("{3, -1, 4, -5, 0}", sum_positives((int[]){3, -1, 4, -5, 0}, 5), 7);
CHECK("{-2, -3}", sum_positives((int[]){-2, -3}, 2), 0);
HIDDEN();
CHECK("empty", sum_positives((int[]){1}, 0), 0);
CHECK("{10, 20, 30}", sum_positives((int[]){10, 20, 30}, 3), 60);
CHECK("{0, 0, 1}", sum_positives((int[]){0, 0, 1}, 3), 1);`,
 hints:['Loop over the array and only add values where <code>numbers[i] &gt; 0</code>.'],
 solution:c`
#include <stdio.h>

int sum_positives(const int numbers[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) {
        if (numbers[i] > 0) {
            total += numbers[i];
        }
    }
    return total;
}`},

{id:'stopwatch',title:'Stopwatch display',difficulty:2,tags:['strings','maths'],
 task:'<p>Write a number of seconds into <code>result</code> as <code>HH:MM:SS</code>, with two digits for each part.</p><pre>3725 → "01:02:05"\n59   → "00:00:59"</pre>',
 starter:stub('void format_time(int total_seconds, char result[])'),
 tests:c`
char text[20];
format_time(3725, text);
CHECK("format_time(3725)", text, "01:02:05");
format_time(59, text);
CHECK("format_time(59)", text, "00:00:59");
HIDDEN();
format_time(0, text);
CHECK("format_time(0)", text, "00:00:00");
format_time(86399, text);
CHECK("format_time(86399)", text, "23:59:59");
format_time(36000, text);
CHECK("format_time(36000)", text, "10:00:00");
format_time(600, text);
CHECK("format_time(600)", text, "00:10:00");`,
 hints:['Work out hours, minutes and seconds with <code>/</code> and <code>%</code>.','<code>%02d</code> prints a number with at least 2 digits, padding with a 0. <code>sprintf(result, "%02d:%02d:%02d", …)</code>'],
 solution:c`
#include <stdio.h>

void format_time(int total_seconds, char result[]) {
    int hours = total_seconds / 3600;
    int minutes = total_seconds % 3600 / 60;
    int seconds = total_seconds % 60;
    sprintf(result, "%02d:%02d:%02d", hours, minutes, seconds);
}`},

{id:'times-grid',title:'Multiplication grid',difficulty:2,tags:['loops','input'],mode:'program',sampleInput:'4',
 task:'<p>Read <code>n</code> and print an n × n multiplication grid. Each number takes 4 characters (<code>%4d</code>). For <code>4</code>:</p><pre>   1   2   3   4\n   2   4   6   8\n   3   6   9  12\n   4   8  12  16</pre>',
 starter:program([],'    int n;\n    scanf("%d", &n);\n\n'),
 tests:[
  ['n = 4','4\n','   1   2   3   4\n   2   4   6   8\n   3   6   9  12\n   4   8  12  16'],
  ['n = 1','1\n','   1'],
  ['n = 6','6\n','   1   2   3   4   5   6\n   2   4   6   8  10  12\n   3   6   9  12  15  18\n   4   8  12  16  20  24\n   5  10  15  20  25  30\n   6  12  18  24  30  36',true],
  ['n = 10 (last row)','10\n','   1   2   3   4   5   6   7   8   9  10\n   2   4   6   8  10  12  14  16  18  20\n   3   6   9  12  15  18  21  24  27  30\n   4   8  12  16  20  24  28  32  36  40\n   5  10  15  20  25  30  35  40  45  50\n   6  12  18  24  30  36  42  48  54  60\n   7  14  21  28  35  42  49  56  63  70\n   8  16  24  32  40  48  56  64  72  80\n   9  18  27  36  45  54  63  72  81  90\n  10  20  30  40  50  60  70  80  90 100',true]
 ],
 hints:['Two nested <code>for</code> loops: rows outside, columns inside, and <code>printf("\\n")</code> after each row.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int column = 1; column <= n; column++) {
            printf("%4d", row * column);
        }
        printf("\n");
    }
    return 0;
}`},

{id:'count-digits',title:'Count the digits',difficulty:2,tags:['maths','loops'],
 task:'<p>Return how many digits a whole number has. Negative numbers have the same number of digits as positive ones, and 0 has 1 digit.</p><pre>count_digits(12345) → 5\ncount_digits(-907)  → 3</pre>',
 starter:stub('int count_digits(long long n)'),
 tests:c`
CHECK("count_digits(12345)", count_digits(12345), 5);
CHECK("count_digits(-907)", count_digits(-907), 3);
HIDDEN();
CHECK("count_digits(0)", count_digits(0), 1);
CHECK("count_digits(9)", count_digits(9), 1);
CHECK("count_digits(10)", count_digits(10), 2);
CHECK("count_digits(-1)", count_digits(-1), 1);
CHECK("count_digits(1000000000000)", count_digits(1000000000000LL), 13);`,
 hints:['Keep dividing by 10 until the number is 0, counting as you go.','Use a do-while loop so that 0 still counts as one digit. Dividing a negative number by 10 heads towards 0 too, so negatives work without changing the sign.'],
 solution:c`
#include <stdio.h>

int count_digits(long long n) {
    int digits = 0;
    do {
        digits++;
        n /= 10;
    } while (n != 0);
    return digits;
}`},

/* ---------------- 3 ---------------- */
{id:'is-prime',title:'Prime test',difficulty:3,tags:['maths','loops'],
 task:'<p>Return whether <code>n</code> is prime: a whole number bigger than 1 with no divisors except 1 and itself. It must be fast enough for numbers up to 2 billion.</p>',
 starter:stub('bool is_prime(int n)'),
 tests:c`
CHECK("is_prime(7)", is_prime(7), true);
CHECK("is_prime(9)", is_prime(9), false);
CHECK("is_prime(2)", is_prime(2), true);
HIDDEN();
CHECK("is_prime(1)", is_prime(1), false);
CHECK("is_prime(0)", is_prime(0), false);
CHECK("is_prime(-7)", is_prime(-7), false);
CHECK("is_prime(97)", is_prime(97), true);
CHECK("is_prime(91)", is_prime(91), false);
CHECK("is_prime(2147483647)", is_prime(2147483647), true);
CHECK("is_prime(2147483646)", is_prime(2147483646), false);
CHECK("is_prime(1000000007)", is_prime(1000000007), true);`,
 hints:['Numbers below 2 aren’t prime.','You only need to try divisors up to the square root: loop while <code>(long long)divisor * divisor &lt;= n</code>. (The cast stops the multiplication overflowing.)'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int divisor = 2; (long long)divisor * divisor <= n; divisor++) {
        if (n % divisor == 0) {
            return false;
        }
    }
    return true;
}`},

{id:'fibonacci',title:'Fibonacci number',difficulty:3,tags:['maths','loops'],
 task:'<p>The Fibonacci sequence starts 0, 1, and each number after that is the sum of the two before: 0, 1, 1, 2, 3, 5, 8, … Return the n<sup>th</sup> number, counting from 0. n can be up to 90, so it must be quick.</p><pre>fibonacci(0) → 0\nfibonacci(6) → 8</pre>',
 starter:stub('long long fibonacci(int n)'),
 tests:c`
CHECK("fibonacci(0)", fibonacci(0), 0);
CHECK("fibonacci(1)", fibonacci(1), 1);
CHECK("fibonacci(6)", fibonacci(6), 8);
HIDDEN();
CHECK("fibonacci(2)", fibonacci(2), 1);
CHECK("fibonacci(20)", fibonacci(20), 6765);
CHECK("fibonacci(50)", fibonacci(50), 12586269025LL);
CHECK("fibonacci(90)", fibonacci(90), 2880067194370816120LL);`,
 hints:['Recursion is far too slow for n = 90. Use a loop that keeps the previous two numbers.','<code>long long previous = 0, current = 1;</code> then repeat: <code>next = previous + current; previous = current; current = next;</code>'],
 solution:c`
#include <stdio.h>

long long fibonacci(int n) {
    long long previous = 0;
    long long current = 1;
    for (int i = 0; i < n; i++) {
        long long next = previous + current;
        previous = current;
        current = next;
    }
    return previous;
}`},

{id:'collatz',title:'Collatz steps',difficulty:3,tags:['maths','loops'],
 task:'<p>Start with a positive number. If it’s even, halve it; if it’s odd, multiply by 3 and add 1. Return how many steps it takes to reach 1.</p><pre>collatz_steps(6) → 8   (6, 3, 10, 5, 16, 8, 4, 2, 1)\ncollatz_steps(1) → 0</pre>',
 starter:stub('int collatz_steps(long long n)'),
 tests:c`
CHECK("collatz_steps(6)", collatz_steps(6), 8);
CHECK("collatz_steps(1)", collatz_steps(1), 0);
HIDDEN();
CHECK("collatz_steps(2)", collatz_steps(2), 1);
CHECK("collatz_steps(27)", collatz_steps(27), 111);
CHECK("collatz_steps(97)", collatz_steps(97), 118);
CHECK("collatz_steps(837799)", collatz_steps(837799), 524);
CHECK("collatz_steps(63728127)", collatz_steps(63728127), 949);`,
 hints:['<code>while (n != 1) { … steps++; }</code>','Values can climb very high before coming down, which is why <code>n</code> is a <code>long long</code>.'],
 solution:c`
#include <stdio.h>

int collatz_steps(long long n) {
    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) {
            n /= 2;
        } else {
            n = 3 * n + 1;
        }
        steps++;
    }
    return steps;
}`},

{id:'digital-root',title:'Digital root',difficulty:3,tags:['maths','loops'],
 task:'<p>Add up a number’s digits. If the answer has more than one digit, add up <i>its</i> digits, and so on until one digit is left.</p><pre>digital_root(942)    → 6   (9 + 4 + 2 = 15, 1 + 5 = 6)\ndigital_root(132189) → 6</pre>',
 starter:stub('int digital_root(long long n)'),
 tests:c`
CHECK("digital_root(942)", digital_root(942), 6);
CHECK("digital_root(132189)", digital_root(132189), 6);
HIDDEN();
CHECK("digital_root(0)", digital_root(0), 0);
CHECK("digital_root(7)", digital_root(7), 7);
CHECK("digital_root(10)", digital_root(10), 1);
CHECK("digital_root(99999999999)", digital_root(99999999999LL), 9);
CHECK("digital_root(493193)", digital_root(493193), 2);`,
 hints:['Write the digit sum as a loop: <code>sum += n % 10; n /= 10;</code>','Repeat the whole thing while the number is 10 or more.'],
 solution:c`
#include <stdio.h>

int digital_root(long long n) {
    while (n >= 10) {
        long long sum = 0;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        n = sum;
    }
    return (int)n;
}`},

{id:'palindrome-number',title:'Palindrome number',difficulty:3,tags:['maths','loops'],
 task:'<p>Return whether a number reads the same backwards, <b>without</b> turning it into a string. Negative numbers are never palindromes.</p><pre>is_palindrome_number(12321) → true\nis_palindrome_number(123)   → false</pre>',
 starter:stub('bool is_palindrome_number(int n)'),
 tests:c`
CHECK("is_palindrome_number(12321)", is_palindrome_number(12321), true);
CHECK("is_palindrome_number(123)", is_palindrome_number(123), false);
HIDDEN();
CHECK("is_palindrome_number(0)", is_palindrome_number(0), true);
CHECK("is_palindrome_number(7)", is_palindrome_number(7), true);
CHECK("is_palindrome_number(10)", is_palindrome_number(10), false);
CHECK("is_palindrome_number(-121)", is_palindrome_number(-121), false);
CHECK("is_palindrome_number(1221)", is_palindrome_number(1221), true);
CHECK("is_palindrome_number(2147447412)", is_palindrome_number(2147447412), true);
CHECK("is_palindrome_number(2147483647)", is_palindrome_number(2147483647), false);`,
 hints:['Build the reversed number digit by digit: <code>reversed = reversed * 10 + n % 10; n /= 10;</code>','Use a <code>long long</code> for the reversed number: reversing a big int can overflow an int.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool is_palindrome_number(int n) {
    if (n < 0) {
        return false;
    }
    long long reversed = 0;
    int remaining = n;
    while (remaining > 0) {
        reversed = reversed * 10 + remaining % 10;
        remaining /= 10;
    }
    return reversed == n;
}`},

{id:'acronym',title:'Make an acronym',difficulty:3,tags:['strings'],
 task:'<p>Write the upper-case first letter of every word into <code>result</code>. Words are separated by spaces or hyphens, and there may be extra spaces.</p><pre>"Portable Network Graphics" → "PNG"\n"complementary metal-oxide semiconductor" → "CMOS"</pre>',
 starter:stubWith(['ctype.h'],'','void make_acronym(const char *phrase, char result[])'),
 tests:c`
char text[50];
make_acronym("Portable Network Graphics", text);
CHECK("\"Portable Network Graphics\"", text, "PNG");
make_acronym("complementary metal-oxide semiconductor", text);
CHECK("\"complementary metal-oxide semiconductor\"", text, "CMOS");
HIDDEN();
make_acronym("", text);
CHECK("\"\"", text, "");
make_acronym("  as   soon as  possible ", text);
CHECK("extra spaces", text, "ASAP");
make_acronym("one", text);
CHECK("\"one\"", text, "O");
make_acronym("Ruby on Rails", text);
CHECK("\"Ruby on Rails\"", text, "ROR");`,
 hints:['A letter starts a word if it’s the first character, or the character before it is a space or hyphen.','Keep a separate index for where the next letter goes in <code>result</code>, and finish with <code>\'\\0\'</code>.'],
 solution:c`
#include <stdio.h>
#include <ctype.h>

void make_acronym(const char *phrase, char result[]) {
    int length = 0;
    for (int i = 0; phrase[i] != '\0'; i++) {
        bool starts_word = i == 0 || phrase[i - 1] == ' ' || phrase[i - 1] == '-';
        if (starts_word && phrase[i] != ' ' && phrase[i] != '-') {
            result[length] = toupper(phrase[i]);
            length++;
        }
    }
    result[length] = '\0';
}`},

{id:'word-count',title:'Count lines, words and characters',difficulty:3,tags:['strings','input'],mode:'program',sampleInput:'Hello world\n  C is fun  \n',
 task:'<p>Read all the input with <code>getchar</code> until <code>EOF</code>, then print the number of lines, words and characters, like the Unix <code>wc</code> command:</p><pre>2 5 25</pre><ul><li>Lines: the number of <code>\'\\n\'</code> characters.</li><li>Words: runs of characters that aren’t spaces, tabs or new lines.</li><li>Characters: everything, including spaces and new lines.</li></ul>',
 starter:program(['ctype.h','stdbool.h'],'    int letter;\n\n'),
 tests:[
  ['Sample','Hello world\n  C is fun  \n','2 5 25'],
  ['One word','word\n','1 1 5'],
  ['No input','','0 0 0',true],
  ['No final new line','a b c','0 3 5',true],
  ['Tabs and blank lines','one\ttwo\n\n\nthree\n','4 3 16',true]
 ],
 hints:['<code>while ((letter = getchar()) != EOF) { … }</code>. Note that <code>letter</code> is an <code>int</code>, so it can hold EOF.','Count a word when you meet a non-space character just after a space (or at the start). <code>isspace</code> covers spaces, tabs and new lines.'],
 solution:c`
#include <stdio.h>
#include <ctype.h>
#include <stdbool.h>

int main(void) {
    int letter;
    int lines = 0, words = 0, characters = 0;
    bool in_word = false;
    while ((letter = getchar()) != EOF) {
        characters++;
        if (letter == '\n') {
            lines++;
        }
        if (isspace(letter)) {
            in_word = false;
        } else if (!in_word) {
            in_word = true;
            words++;
        }
    }
    printf("%d %d %d\n", lines, words, characters);
    return 0;
}`},

{id:'missing-number',title:'The missing number',difficulty:3,tags:['arrays','maths'],
 task:'<p>An array holds every whole number from 1 to <code>length + 1</code> except one, in any order. Return the missing one.</p><pre>{3, 1, 5, 2} → 4</pre>',
 starter:stub('int missing_number(const int numbers[], int length)'),
 tests:c`
CHECK("{3, 1, 5, 2}", missing_number((int[]){3, 1, 5, 2}, 4), 4);
CHECK("{2}", missing_number((int[]){2}, 1), 1);
HIDDEN();
CHECK("{1}", missing_number((int[]){1}, 1), 2);
CHECK("{1, 2, 3, 4, 5, 6, 7, 8, 9}", missing_number((int[]){1, 2, 3, 4, 5, 6, 7, 8, 9}, 9), 10);
{
    int big[9999];
    for (int i = 0, value = 1; i < 9999; value++) {
        if (value != 1234) big[i++] = value;
    }
    CHECK("1 to 10000 without 1234", missing_number(big, 9999), 1234);
}`,
 hints:['The numbers 1 to n add up to n × (n + 1) / 2. Subtract the array’s total from that.','Use <code>long long</code> for the totals so they can’t overflow.'],
 solution:c`
#include <stdio.h>

int missing_number(const int numbers[], int length) {
    long long n = length + 1;
    long long expected = n * (n + 1) / 2;
    long long total = 0;
    for (int i = 0; i < length; i++) {
        total += numbers[i];
    }
    return (int)(expected - total);
}`},

{id:'remove-duplicates',title:'Remove duplicates from a sorted array',difficulty:3,tags:['arrays'],
 task:'<p>The array is sorted. Remove repeated values <b>in place</b>, so each value appears once at the start of the array in order, and return how many values are left.</p><pre>{1, 1, 2, 3, 3, 3} → returns 3, array starts {1, 2, 3}</pre>',
 starter:stub('int remove_duplicates(int numbers[], int length)'),
 tests:c`
int numbers[] = {1, 1, 2, 3, 3, 3};
int count = remove_duplicates(numbers, 6);
CHECK("{1, 1, 2, 3, 3, 3}: count", count, 3);
CHECK_INTS("{1, 1, 2, 3, 3, 3}: values", numbers, 3, "1, 2, 3");
HIDDEN();
int same[] = {4, 4, 4, 4};
CHECK("all the same: count", remove_duplicates(same, 4), 1);
CHECK_INTS("all the same: values", same, 1, "4");
int unique[] = {-3, 0, 2, 9};
CHECK("no duplicates: count", remove_duplicates(unique, 4), 4);
CHECK_INTS("no duplicates: values", unique, 4, "-3, 0, 2, 9");
int empty[] = {1};
CHECK("empty", remove_duplicates(empty, 0), 0);
int many[] = {0, 0, 1, 1, 1, 2, 2, 3, 3, 4};
CHECK("{0, 0, 1, 1, 1, 2, 2, 3, 3, 4}: count", remove_duplicates(many, 10), 5);
CHECK_INTS("{0, 0, 1, 1, 1, 2, 2, 3, 3, 4}: values", many, 5, "0, 1, 2, 3, 4");`,
 hints:['Keep a “write” index for where the next new value goes. Walk through the array with a “read” index.','A value is new if it differs from the last value written.'],
 solution:c`
#include <stdio.h>

int remove_duplicates(int numbers[], int length) {
    if (length == 0) {
        return 0;
    }
    int write = 1;
    for (int read = 1; read < length; read++) {
        if (numbers[read] != numbers[write - 1]) {
            numbers[write] = numbers[read];
            write++;
        }
    }
    return write;
}`},

{id:'strong-password',title:'Strong password',difficulty:3,tags:['strings'],
 task:'<p>A password is strong if it has at least 8 characters and contains at least one upper-case letter, one lower-case letter, one digit and one other character (such as <code>!</code> or a space).</p>',
 starter:stubWith(['ctype.h'],'','bool is_strong(const char *password)'),
 tests:c`
CHECK("is_strong(\"Passw0rd!\")", is_strong("Passw0rd!"), true);
CHECK("is_strong(\"password\")", is_strong("password"), false);
HIDDEN();
CHECK("too short", is_strong("Ab1!"), false);
CHECK("no upper case", is_strong("passw0rd!"), false);
CHECK("no lower case", is_strong("PASSW0RD!"), false);
CHECK("no digit", is_strong("Password!"), false);
CHECK("no symbol", is_strong("Passw0rd"), false);
CHECK("exactly 8", is_strong("aB3$aB3$"), true);
CHECK("a space counts as a symbol", is_strong("Open 5esame"), true);
CHECK("empty", is_strong(""), false);`,
 hints:['Use four <code>bool</code> flags, set by <code>isupper</code>, <code>islower</code>, <code>isdigit</code> and “none of those”.'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <stdbool.h>
#include <ctype.h>

bool is_strong(const char *password) {
    bool has_upper = false, has_lower = false, has_digit = false, has_other = false;
    for (int i = 0; password[i] != '\0'; i++) {
        if (isupper(password[i])) {
            has_upper = true;
        } else if (islower(password[i])) {
            has_lower = true;
        } else if (isdigit(password[i])) {
            has_digit = true;
        } else {
            has_other = true;
        }
    }
    return strlen(password) >= 8 && has_upper && has_lower && has_digit && has_other;
}`},

{id:'trim',title:'Trim the spaces',difficulty:3,tags:['strings','pointers'],
 task:'<p>Remove spaces, tabs and new lines from both ends of a string, <b>in place</b>. The text should end up starting at <code>text[0]</code>.</p><pre>"  hello world \n" → "hello world"</pre>',
 starter:stubWith(['ctype.h'],'','void trim(char *text)'),
 tests:c`
char text[50] = "  hello world \n";
trim(text);
CHECK("\"  hello world \\n\"", text, "hello world");
strcpy(text, "no spaces");
trim(text);
CHECK("\"no spaces\"", text, "no spaces");
HIDDEN();
strcpy(text, "     ");
trim(text);
CHECK("only spaces", text, "");
strcpy(text, "");
trim(text);
CHECK("empty", text, "");
strcpy(text, "\t\tx");
trim(text);
CHECK("leading tabs", text, "x");
strcpy(text, "y   ");
trim(text);
CHECK("trailing spaces", text, "y");
strcpy(text, " a  b ");
trim(text);
CHECK("inner spaces stay", text, "a  b");`,
 hints:['Chop the end first: while the last character is a space (<code>isspace</code>), replace it with <code>\'\\0\'</code>.','Then count the spaces at the start and move the rest of the string left with <code>memmove(text, text + start, strlen(text + start) + 1)</code>. (memmove is safe when the source and destination overlap.)'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <ctype.h>

void trim(char *text) {
    size_t length = strlen(text);
    while (length > 0 && isspace(text[length - 1])) {
        length--;
        text[length] = '\0';
    }
    size_t start = 0;
    while (isspace(text[start])) {
        start++;
    }
    memmove(text, text + start, length - start + 1);
}`},

/* ---------------- 4 ---------------- */
{id:'anagrams',title:'Anagram check',difficulty:4,tags:['strings','arrays'],
 task:'<p>Two phrases are anagrams if they use exactly the same letters the same number of times. Ignore case, and ignore anything that isn’t a letter.</p><pre>are_anagrams("Listen", "Silent")             → true\nare_anagrams("Dormitory", "Dirty room!")     → true\nare_anagrams("apple", "paper")               → false</pre>',
 starter:stubWith(['ctype.h'],'','bool are_anagrams(const char *first, const char *second)'),
 tests:c`
CHECK("\"Listen\", \"Silent\"", are_anagrams("Listen", "Silent"), true);
CHECK("\"Dormitory\", \"Dirty room!\"", are_anagrams("Dormitory", "Dirty room!"), true);
CHECK("\"apple\", \"paper\"", are_anagrams("apple", "paper"), false);
HIDDEN();
CHECK("\"\", \"\"", are_anagrams("", ""), true);
CHECK("\"aab\", \"abb\"", are_anagrams("aab", "abb"), false);
CHECK("\"abc\", \"abcd\"", are_anagrams("abc", "abcd"), false);
CHECK("\"The eyes\", \"They see\"", are_anagrams("The eyes", "They see"), true);
CHECK("\"Astronomer\", \"Moon starer\"", are_anagrams("Astronomer", "Moon starer"), true);
CHECK("\"Hello\", \"Olelh!!!\"", are_anagrams("Hello", "Olelh!!!"), true);`,
 hints:['Count letters in an array <code>int counts[26] = {0};</code>, using <code>tolower(letter) - \'a\'</code> as the index.','Add 1 for each letter of the first phrase and subtract 1 for each letter of the second. They’re anagrams if every count ends at 0.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>
#include <ctype.h>

bool are_anagrams(const char *first, const char *second) {
    int counts[26] = {0};
    for (int i = 0; first[i] != '\0'; i++) {
        if (isalpha(first[i])) {
            counts[tolower(first[i]) - 'a']++;
        }
    }
    for (int i = 0; second[i] != '\0'; i++) {
        if (isalpha(second[i])) {
            counts[tolower(second[i]) - 'a']--;
        }
    }
    for (int letter = 0; letter < 26; letter++) {
        if (counts[letter] != 0) {
            return false;
        }
    }
    return true;
}`},

{id:'binary',title:'Binary conversion',difficulty:4,tags:['maths','strings','bits'],
 task:'<p>Write the binary form of a number into <code>result</code>, with no leading zeros (0 is <code>"0"</code>). Then write the reverse: turn a string of 0s and 1s back into a number.</p><pre>to_binary(13)        → "1101"\nfrom_binary("101010") → 42</pre>',
 starter:stub('void to_binary(unsigned int value, char result[])','unsigned int from_binary(const char *binary)'),
 tests:c`
char text[40];
to_binary(13, text);
CHECK("to_binary(13)", text, "1101");
to_binary(0, text);
CHECK("to_binary(0)", text, "0");
CHECK("from_binary(\"101010\")", from_binary("101010"), 42u);
HIDDEN();
to_binary(1, text);
CHECK("to_binary(1)", text, "1");
to_binary(256, text);
CHECK("to_binary(256)", text, "100000000");
to_binary(4294967295u, text);
CHECK("to_binary(4294967295)", text, "11111111111111111111111111111111");
CHECK("from_binary(\"0\")", from_binary("0"), 0u);
CHECK("from_binary(\"0001\")", from_binary("0001"), 1u);
CHECK("from_binary of 32 ones", from_binary("11111111111111111111111111111111"), 4294967295u);
to_binary(from_binary("1100101"), text);
CHECK("round trip", text, "1100101");`,
 hints:['<code>value % 2</code> is the last bit, and <code>value / 2</code> drops it. That gives the bits backwards, so write them into a temporary array and copy them out in reverse.','For from_binary, go left to right: <code>result = result * 2 + (binary[i] - \'0\');</code>'],
 solution:c`
#include <stdio.h>

void to_binary(unsigned int value, char result[]) {
    char backwards[33];
    int length = 0;
    do {
        backwards[length] = (char)('0' + value % 2);
        length++;
        value /= 2;
    } while (value > 0);
    for (int i = 0; i < length; i++) {
        result[i] = backwards[length - 1 - i];
    }
    result[length] = '\0';
}

unsigned int from_binary(const char *binary) {
    unsigned int result = 0;
    for (int i = 0; binary[i] != '\0'; i++) {
        result = result * 2 + (unsigned int)(binary[i] - '0');
    }
    return result;
}`},

{id:'caesar',title:'Caesar cipher',difficulty:4,tags:['strings'],
 task:'<p>Shift every letter in the text <code>shift</code> places along the alphabet, in place, wrapping round from z to a. Keep upper and lower case, and leave everything else alone. The shift can be negative or bigger than 26.</p><pre>caesar("Hello, World!", 3) → "Khoor, Zruog!"\ncaesar("abc", -1)          → "zab"</pre>',
 starter:stubWith(['ctype.h'],'','void caesar(char *text, int shift)'),
 tests:c`
char text[60] = "Hello, World!";
caesar(text, 3);
CHECK("caesar(\"Hello, World!\", 3)", text, "Khoor, Zruog!");
strcpy(text, "abc");
caesar(text, -1);
CHECK("caesar(\"abc\", -1)", text, "zab");
HIDDEN();
strcpy(text, "xyz XYZ");
caesar(text, 3);
CHECK("wrapping", text, "abc ABC");
strcpy(text, "Khoor, Zruog!");
caesar(text, -3);
CHECK("decrypting", text, "Hello, World!");
strcpy(text, "Same");
caesar(text, 26);
CHECK("shift 26", text, "Same");
strcpy(text, "abc");
caesar(text, 55);
CHECK("shift 55", text, "def");
strcpy(text, "abc");
caesar(text, -55);
CHECK("shift -55", text, "xyz");
strcpy(text, "123 !?");
caesar(text, 5);
CHECK("no letters", text, "123 !?");`,
 hints:['Turn the shift into 0 to 25 first: <code>shift = ((shift % 26) + 26) % 26;</code> (In C, % of a negative number is negative.)','For a lower-case letter: <code>text[i] = \'a\' + (text[i] - \'a\' + shift) % 26;</code>, and the same with <code>\'A\'</code> for upper case.'],
 solution:c`
#include <stdio.h>
#include <ctype.h>

void caesar(char *text, int shift) {
    shift = ((shift % 26) + 26) % 26;
    for (int i = 0; text[i] != '\0'; i++) {
        if (islower(text[i])) {
            text[i] = (char)('a' + (text[i] - 'a' + shift) % 26);
        } else if (isupper(text[i])) {
            text[i] = (char)('A' + (text[i] - 'A' + shift) % 26);
        }
    }
}`},

{id:'common-prefix',title:'Longest common prefix',difficulty:4,tags:['strings'],
 task:'<p>Write the longest text that every word starts with into <code>result</code>.</p><pre>{"flower", "flow", "flight"} → "fl"\n{"dog", "car"}               → ""</pre>',
 starter:stub('void common_prefix(const char *words[], int count, char result[])'),
 tests:c`
char text[50];
const char *flowers[] = {"flower", "flow", "flight"};
common_prefix(flowers, 3, text);
CHECK("{\"flower\", \"flow\", \"flight\"}", text, "fl");
const char *pets[] = {"dog", "car"};
common_prefix(pets, 2, text);
CHECK("{\"dog\", \"car\"}", text, "");
HIDDEN();
const char *one[] = {"alone"};
common_prefix(one, 1, text);
CHECK("one word", text, "alone");
const char *inter[] = {"interview", "internet", "interval", "internal"};
common_prefix(inter, 4, text);
CHECK("four words", text, "inter");
const char *with_empty[] = {"abc", "", "abd"};
common_prefix(with_empty, 3, text);
CHECK("an empty word", text, "");
const char *same[] = {"same", "same"};
common_prefix(same, 2, text);
CHECK("identical words", text, "same");
const char *shorter[] = {"prefix", "pre"};
common_prefix(shorter, 2, text);
CHECK("one word is the prefix", text, "pre");`,
 hints:['Check position 0 of every word, then position 1, and so on. Stop at the first position where a word ends or a letter differs from <code>words[0]</code>.','Copy that many characters of <code>words[0]</code> into result and add <code>\'\\0\'</code>.'],
 solution:c`
#include <stdio.h>
#include <string.h>

void common_prefix(const char *words[], int count, char result[]) {
    int length = 0;
    while (words[0][length] != '\0') {
        char letter = words[0][length];
        int i = 1;
        while (i < count && words[i][length] == letter) {
            i++;
        }
        if (i < count) {
            break;
        }
        length++;
    }
    memcpy(result, words[0], length);
    result[length] = '\0';
}`},

{id:'gcd-lcm',title:'GCD and LCM',difficulty:4,tags:['maths','recursion'],
 task:'<p>Return the greatest common divisor and the lowest common multiple of two positive numbers. Use Euclid’s algorithm for the GCD: gcd(a, b) = gcd(b, a mod b), and gcd(a, 0) = a.</p><pre>gcd(48, 18) → 6\nlcm(4, 6)   → 12</pre>',
 starter:stub('int gcd(int a, int b)','long long lcm(int a, int b)'),
 tests:c`
CHECK("gcd(48, 18)", gcd(48, 18), 6);
CHECK("gcd(7, 13)", gcd(7, 13), 1);
CHECK("lcm(4, 6)", lcm(4, 6), 12);
HIDDEN();
CHECK("gcd(18, 48)", gcd(18, 48), 6);
CHECK("gcd(5, 5)", gcd(5, 5), 5);
CHECK("gcd(1, 1000000)", gcd(1, 1000000), 1);
CHECK("gcd(1071, 462)", gcd(1071, 462), 21);
CHECK("lcm(7, 13)", lcm(7, 13), 91);
CHECK("lcm(5, 5)", lcm(5, 5), 5);
CHECK("lcm(2000000000, 1999999999)", lcm(2000000000, 1999999999), 3999999998000000000LL);`,
 hints:['<code>if (b == 0) return a; return gcd(b, a % b);</code>','lcm(a, b) = a / gcd(a, b) × b. Divide first, and use <code>long long</code>, so it can’t overflow.'],
 solution:c`
#include <stdio.h>

int gcd(int a, int b) {
    if (b == 0) {
        return a;
    }
    return gcd(b, a % b);
}

long long lcm(int a, int b) {
    return (long long)(a / gcd(a, b)) * b;
}`},

{id:'merge-sorted',title:'Merge two sorted arrays',difficulty:4,tags:['arrays','algorithms'],
 task:'<p>Both arrays are sorted. Write all their values, in sorted order, into <code>result</code> (which is big enough). Don’t just join and sort: walk through both arrays at once.</p><pre>{1, 4, 9} and {2, 3, 10, 11} → {1, 2, 3, 4, 9, 10, 11}</pre>',
 starter:stub('void merge_sorted(const int first[], int first_length, const int second[], int second_length, int result[])'),
 tests:c`
int result[20];
merge_sorted((int[]){1, 4, 9}, 3, (int[]){2, 3, 10, 11}, 4, result);
CHECK_INTS("{1, 4, 9} and {2, 3, 10, 11}", result, 7, "1, 2, 3, 4, 9, 10, 11");
HIDDEN();
merge_sorted((int[]){1}, 0, (int[]){5, 6}, 2, result);
CHECK_INTS("empty first array", result, 2, "5, 6");
merge_sorted((int[]){5, 6}, 2, (int[]){1}, 0, result);
CHECK_INTS("empty second array", result, 2, "5, 6");
merge_sorted((int[]){2, 2, 2}, 3, (int[]){2, 2}, 2, result);
CHECK_INTS("all equal", result, 5, "2, 2, 2, 2, 2");
merge_sorted((int[]){7, 8, 9}, 3, (int[]){1, 2, 3}, 3, result);
CHECK_INTS("all of the second first", result, 6, "1, 2, 3, 7, 8, 9");
merge_sorted((int[]){-5, 0, 5}, 3, (int[]){-6, -1, 4, 100}, 4, result);
CHECK_INTS("negatives", result, 7, "-6, -5, -1, 0, 4, 5, 100");`,
 hints:['Keep an index into each array. Repeatedly copy the smaller of <code>first[i]</code> and <code>second[j]</code> and move that index on.','When one array runs out, copy whatever’s left of the other.'],
 solution:c`
#include <stdio.h>

void merge_sorted(const int first[], int first_length, const int second[], int second_length, int result[]) {
    int i = 0, j = 0, k = 0;
    while (i < first_length && j < second_length) {
        if (first[i] <= second[j]) {
            result[k++] = first[i++];
        } else {
            result[k++] = second[j++];
        }
    }
    while (i < first_length) {
        result[k++] = first[i++];
    }
    while (j < second_length) {
        result[k++] = second[j++];
    }
}`},

{id:'pascal',title:'Pascal’s triangle',difficulty:4,tags:['arrays','maths','input'],mode:'program',sampleInput:'5',
 task:'<p>Read <code>n</code> (1 to 30) and print the first n rows of Pascal’s triangle. Each row starts and ends with 1, and every other number is the sum of the two above it. Separate numbers with single spaces. For <code>5</code>:</p><pre>1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1</pre>',
 starter:program([],'    int n;\n    scanf("%d", &n);\n\n'),
 tests:[
  ['5 rows','5\n','1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1'],
  ['1 row','1\n','1'],
  ['8 rows','8\n','1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1\n1 5 10 10 5 1\n1 6 15 20 15 6 1\n1 7 21 35 35 21 7 1',true],
  ['30 rows','30\n','1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1\n1 5 10 10 5 1\n1 6 15 20 15 6 1\n1 7 21 35 35 21 7 1\n1 8 28 56 70 56 28 8 1\n1 9 36 84 126 126 84 36 9 1\n1 10 45 120 210 252 210 120 45 10 1\n1 11 55 165 330 462 462 330 165 55 11 1\n1 12 66 220 495 792 924 792 495 220 66 12 1\n1 13 78 286 715 1287 1716 1716 1287 715 286 78 13 1\n1 14 91 364 1001 2002 3003 3432 3003 2002 1001 364 91 14 1\n1 15 105 455 1365 3003 5005 6435 6435 5005 3003 1365 455 105 15 1\n1 16 120 560 1820 4368 8008 11440 12870 11440 8008 4368 1820 560 120 16 1\n1 17 136 680 2380 6188 12376 19448 24310 24310 19448 12376 6188 2380 680 136 17 1\n1 18 153 816 3060 8568 18564 31824 43758 48620 43758 31824 18564 8568 3060 816 153 18 1\n1 19 171 969 3876 11628 27132 50388 75582 92378 92378 75582 50388 27132 11628 3876 969 171 19 1\n1 20 190 1140 4845 15504 38760 77520 125970 167960 184756 167960 125970 77520 38760 15504 4845 1140 190 20 1\n1 21 210 1330 5985 20349 54264 116280 203490 293930 352716 352716 293930 203490 116280 54264 20349 5985 1330 210 21 1\n1 22 231 1540 7315 26334 74613 170544 319770 497420 646646 705432 646646 497420 319770 170544 74613 26334 7315 1540 231 22 1\n1 23 253 1771 8855 33649 100947 245157 490314 817190 1144066 1352078 1352078 1144066 817190 490314 245157 100947 33649 8855 1771 253 23 1\n1 24 276 2024 10626 42504 134596 346104 735471 1307504 1961256 2496144 2704156 2496144 1961256 1307504 735471 346104 134596 42504 10626 2024 276 24 1\n1 25 300 2300 12650 53130 177100 480700 1081575 2042975 3268760 4457400 5200300 5200300 4457400 3268760 2042975 1081575 480700 177100 53130 12650 2300 300 25 1\n1 26 325 2600 14950 65780 230230 657800 1562275 3124550 5311735 7726160 9657700 10400600 9657700 7726160 5311735 3124550 1562275 657800 230230 65780 14950 2600 325 26 1\n1 27 351 2925 17550 80730 296010 888030 2220075 4686825 8436285 13037895 17383860 20058300 20058300 17383860 13037895 8436285 4686825 2220075 888030 296010 80730 17550 2925 351 27 1\n1 28 378 3276 20475 98280 376740 1184040 3108105 6906900 13123110 21474180 30421755 37442160 40116600 37442160 30421755 21474180 13123110 6906900 3108105 1184040 376740 98280 20475 3276 378 28 1\n1 29 406 3654 23751 118755 475020 1560780 4292145 10015005 20030010 34597290 51895935 67863915 77558760 77558760 67863915 51895935 34597290 20030010 10015005 4292145 1560780 475020 118755 23751 3654 406 29 1',true]
 ],
 hints:['Keep one row in an array. To make the next row from it, work from the right-hand end backwards: <code>row[i] = row[i] + row[i - 1];</code>','Start with an array of zeros except <code>row[0] = 1</code>. Print a space <i>before</i> every number except the first, so no line ends with a space.'],
 solution:c`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int row[31] = {1};
    for (int r = 0; r < n; r++) {
        for (int i = r; i > 0; i--) {
            row[i] += row[i - 1];
        }
        for (int i = 0; i <= r; i++) {
            if (i > 0) {
                printf(" ");
            }
            printf("%d", row[i]);
        }
        printf("\n");
    }
    return 0;
}`},

{id:'second-largest',title:'Second largest',difficulty:4,tags:['arrays'],
 task:'<p>Return the second-largest value in the array, <b>counting repeated values once</b>, in one pass through it. The array always has at least two different values.</p><pre>{4, 9, 2, 9, 7} → 7</pre>',
 starter:stub('int second_largest(const int numbers[], int length)'),
 tests:c`
CHECK("{4, 9, 2, 9, 7}", second_largest((int[]){4, 9, 2, 9, 7}, 5), 7);
CHECK("{1, 2}", second_largest((int[]){1, 2}, 2), 1);
HIDDEN();
CHECK("{2, 1}", second_largest((int[]){2, 1}, 2), 1);
CHECK("{5, 5, 5, 3}", second_largest((int[]){5, 5, 5, 3}, 4), 3);
CHECK("{3, 5, 5, 5}", second_largest((int[]){3, 5, 5, 5}, 4), 3);
CHECK("{-1, -9, -3}", second_largest((int[]){-1, -9, -3}, 3), -3);
CHECK("{10, 20, 30, 40, 50}", second_largest((int[]){10, 20, 30, 40, 50}, 5), 40);
CHECK("{-2147483648, 0}", second_largest((int[]){-2147483647 - 1, 0}, 2), -2147483647 - 1);`,
 hints:['Track <code>largest</code> and <code>second</code>. A new largest pushes the old largest down into <code>second</code>.','Starting values are tricky. <code>INT_MIN</code> from <code>&lt;limits.h&gt;</code> is the smallest int, or use a <code>bool</code> to remember whether <code>second</code> has been set yet.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int second_largest(const int numbers[], int length) {
    int largest = numbers[0];
    int second = 0;
    bool has_second = false;
    for (int i = 1; i < length; i++) {
        int value = numbers[i];
        if (value > largest) {
            second = largest;
            has_second = true;
            largest = value;
        } else if (value < largest && (!has_second || value > second)) {
            second = value;
            has_second = true;
        }
    }
    return second;
}`},

{id:'transpose',title:'Transpose a matrix',difficulty:4,tags:['arrays'],
 task:'<p>Write the transpose of a <code>rows</code> × <code>columns</code> matrix into <code>result</code>, which is <code>columns</code> × <code>rows</code>. Row r of the matrix becomes column r of the result.</p><pre>{{1, 2, 3},      {{1, 4},\n {4, 5, 6}}  →    {2, 5},\n                  {3, 6}}</pre><p>The parameters use <b>variable-length array</b> syntax, <code>int matrix[rows][columns]</code>, so the sizes can be anything.</p>',
 starter:stub('void transpose(int rows, int columns, int matrix[rows][columns], int result[columns][rows])'),
 tests:c`
int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};
int result[3][2];
transpose(2, 3, matrix, result);
CHECK_INTS("transpose of {{1, 2, 3}, {4, 5, 6}}", &result[0][0], 6, "1, 4, 2, 5, 3, 6");
HIDDEN();
int square[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int square_result[3][3];
transpose(3, 3, square, square_result);
CHECK_INTS("3 by 3", &square_result[0][0], 9, "1, 4, 7, 2, 5, 8, 3, 6, 9");
int row[1][4] = {{9, 8, 7, 6}};
int column[4][1];
transpose(1, 4, row, column);
CHECK_INTS("one row", &column[0][0], 4, "9, 8, 7, 6");
int single[1][1] = {{42}};
int single_result[1][1];
transpose(1, 1, single, single_result);
CHECK("1 by 1", single_result[0][0], 42);`,
 hints:['Two nested loops over the matrix, and <code>result[c][r] = matrix[r][c];</code>'],
 solution:c`
#include <stdio.h>

void transpose(int rows, int columns, int matrix[rows][columns], int result[columns][rows]) {
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < columns; c++) {
            result[c][r] = matrix[r][c];
        }
    }
}`},

{id:'split-words',title:'Split into words',difficulty:4,tags:['strings','pointers'],
 task:'<p>Split <code>text</code> into words separated by spaces and commas. Store a pointer to each word in <code>words</code> (at most <code>max_words</code> of them) and return how many there are. You may change <code>text</code>: <code>strtok</code> from <code>&lt;string.h&gt;</code> is made for this.</p><pre>"red, green,,blue" → 3 words: "red", "green", "blue"</pre>',
 starter:stub('int split_words(char *text, char *words[], int max_words)'),
 tests:c`
char text[100] = "red, green,,blue";
char *words[10];
int count = split_words(text, words, 10);
CHECK("count for \"red, green,,blue\"", count, 3);
CHECK("first word", words[0], "red");
CHECK("second word", words[1], "green");
CHECK("third word", words[2], "blue");
HIDDEN();
strcpy(text, "   ");
CHECK("only spaces", split_words(text, words, 10), 0);
strcpy(text, "one");
CHECK("one word: count", split_words(text, words, 10), 1);
CHECK("one word", words[0], "one");
strcpy(text, "a b c d e f g");
CHECK("stops at max_words", split_words(text, words, 4), 4);
CHECK("the fourth word", words[3], "d");
strcpy(text, " ,leading,and trailing, ");
CHECK("leading and trailing separators", split_words(text, words, 10), 3);
CHECK("last word", words[2], "trailing");`,
 hints:['<code>char *word = strtok(text, " ,");</code> gives the first word; then <code>strtok(NULL, " ,")</code> gives each next one, until it returns NULL.','strtok replaces each separator after a word with <code>\'\\0\'</code>, so each pointer is a proper string inside <code>text</code>.'],
 solution:c`
#include <stdio.h>
#include <string.h>

int split_words(char *text, char *words[], int max_words) {
    int count = 0;
    char *word = strtok(text, " ,");
    while (word != NULL && count < max_words) {
        words[count] = word;
        count++;
        word = strtok(NULL, " ,");
    }
    return count;
}`},

{id:'parse-int',title:'Safe number parsing',difficulty:4,tags:['strings','pointers'],
 task:'<p>Turn text into an <code>int</code>, but only if it’s valid: an optional <code>+</code> or <code>-</code>, then one or more digits, and nothing else. If it’s valid, store the number through <code>result</code> and return true. Return false for anything else, including numbers too big for an int. Don’t use the library’s conversion functions.</p><pre>parse_int("-42", &amp;n)  → true, n is -42\nparse_int("4x2", &amp;n)  → false</pre>',
 starter:stub('bool parse_int(const char *text, int *result)'),
 tests:c`
int number = 0;
CHECK_TRUE("parse_int(\"-42\")", parse_int("-42", &number));
CHECK("-42 is stored", number, -42);
CHECK_FALSE("parse_int(\"4x2\")", parse_int("4x2", &number));
CHECK_TRUE("parse_int(\"123\")", parse_int("123", &number));
CHECK("123 is stored", number, 123);
HIDDEN();
CHECK_FALSE("empty", parse_int("", &number));
CHECK_FALSE("just a sign", parse_int("-", &number));
CHECK_TRUE("plus sign", parse_int("+7", &number));
CHECK("+7 is stored", number, 7);
CHECK_FALSE("a space", parse_int(" 5", &number));
CHECK_FALSE("a decimal", parse_int("1.5", &number));
CHECK_TRUE("the biggest int", parse_int("2147483647", &number));
CHECK("2147483647 is stored", number, 2147483647);
CHECK_TRUE("the smallest int", parse_int("-2147483648", &number));
CHECK("-2147483648 is stored", number, -2147483647 - 1);
CHECK_FALSE("too big", parse_int("2147483648", &number));
CHECK_FALSE("far too big", parse_int("99999999999999999999", &number));
number = 5;
parse_int("bad", &number);
CHECK("result is unchanged when invalid", number, 5);`,
 hints:['Skip a sign at the start, remembering whether it was <code>-</code>. Then check there’s at least one character left and every character is a digit.','Build the value in a <code>long long</code>, and give up as soon as it’s bigger than 2147483648.','Only write to <code>*result</code> once you know the text is valid.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool parse_int(const char *text, int *result) {
    int i = 0;
    bool negative = false;
    if (text[i] == '+' || text[i] == '-') {
        negative = text[i] == '-';
        i++;
    }
    if (text[i] == '\0') {
        return false;
    }
    long long value = 0;
    for (; text[i] != '\0'; i++) {
        if (text[i] < '0' || text[i] > '9') {
            return false;
        }
        value = value * 10 + (text[i] - '0');
        if (value > 2147483648LL) {
            return false;
        }
    }
    if (negative) {
        value = -value;
    }
    if (value > 2147483647LL) {
        return false;
    }
    *result = (int)value;
    return true;
}`},

/* ---------------- 5 ---------------- */
{id:'first-occurrence',title:'Binary search for the first match',difficulty:5,tags:['algorithms','arrays'],
 task:'<p>The array is sorted and may contain repeats. Return the index of the <b>first</b> occurrence of <code>target</code>, or −1. It must be a binary search: the tests use arrays of a million values.</p><pre>{1, 3, 3, 3, 8}, target 3 → 1</pre>',
 starter:stub('int first_occurrence(const int sorted[], int length, int target)'),
 tests:c`
CHECK("{1, 3, 3, 3, 8}, 3", first_occurrence((int[]){1, 3, 3, 3, 8}, 5, 3), 1);
CHECK("{1, 3, 3, 3, 8}, 4", first_occurrence((int[]){1, 3, 3, 3, 8}, 5, 4), -1);
HIDDEN();
CHECK("{5, 5, 5, 5}, 5", first_occurrence((int[]){5, 5, 5, 5}, 4, 5), 0);
CHECK("{1, 2, 3}, 3", first_occurrence((int[]){1, 2, 3}, 3, 3), 2);
CHECK("{1, 2, 3}, 0", first_occurrence((int[]){1, 2, 3}, 3, 0), -1);
CHECK("{1, 2, 3}, 9", first_occurrence((int[]){1, 2, 3}, 3, 9), -1);
CHECK("empty", first_occurrence((int[]){1}, 0, 1), -1);
{
    int *big = malloc(1000000 * sizeof(int));
    for (int i = 0; i < 1000000; i++) big[i] = i / 4;
    int total = 0;
    for (int repeat = 0; repeat < 2000; repeat++) total += first_occurrence(big, 1000000, 123456);
    CHECK("a million values, 2000 searches", total / 2000, 493824);
    CHECK("a million values, missing", first_occurrence(big, 1000000, 300000), -1);
    free(big);
}`,
 hints:['Do a normal binary search, but when you find the target, record the index and keep searching the <b>left</b> half.','<code>if (sorted[middle] &gt;= target) high = middle - 1; else low = middle + 1;</code> and remember <code>middle</code> whenever it’s a match.'],
 solution:c`
#include <stdio.h>

int first_occurrence(const int sorted[], int length, int target) {
    int low = 0, high = length - 1, found = -1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        if (sorted[middle] >= target) {
            if (sorted[middle] == target) {
                found = middle;
            }
            high = middle - 1;
        } else {
            low = middle + 1;
        }
    }
    return found;
}`},

{id:'insertion-sort',title:'Insertion sort',difficulty:5,tags:['algorithms','sorting'],
 task:'<p>Sort the array into ascending order using <b>insertion sort</b>: take each value in turn and slide it left past every bigger value before it, like sorting a hand of cards. Don’t use <code>qsort</code>.</p>',
 starter:stub('void insertion_sort(int numbers[], int length)'),
 tests:c`
int numbers[] = {5, 2, 9, 1, 5, 6};
insertion_sort(numbers, 6);
CHECK_INTS("{5, 2, 9, 1, 5, 6}", numbers, 6, "1, 2, 5, 5, 6, 9");
HIDDEN();
int sorted[] = {1, 2, 3};
insertion_sort(sorted, 3);
CHECK_INTS("already sorted", sorted, 3, "1, 2, 3");
int backwards[] = {9, 7, 5, 3, 1, -1};
insertion_sort(backwards, 6);
CHECK_INTS("backwards", backwards, 6, "-1, 1, 3, 5, 7, 9");
int one[] = {42};
insertion_sort(one, 1);
CHECK_INTS("one value", one, 1, "42");
int partly[] = {4, 3, 2, 1, 100, 200};
insertion_sort(partly, 4);
CHECK_INTS("only the first 4", partly, 6, "1, 2, 3, 4, 100, 200");`,
 hints:['For each i from 1, save <code>value = numbers[i]</code>. Move <code>j</code> left from i while <code>numbers[j - 1] &gt; value</code>, shifting each bigger value one place right.','Then drop <code>value</code> into the gap at <code>numbers[j]</code>.'],
 solution:c`
#include <stdio.h>

void insertion_sort(int numbers[], int length) {
    for (int i = 1; i < length; i++) {
        int value = numbers[i];
        int j = i;
        while (j > 0 && numbers[j - 1] > value) {
            numbers[j] = numbers[j - 1];
            j--;
        }
        numbers[j] = value;
    }
}`},

{id:'to-roman',title:'Number → Roman numerals',difficulty:5,tags:['strings','maths'],
 task:'<p>Write a number from 1 to 3999 in Roman numerals. Use the subtractive forms IV, IX, XL, XC, CD and CM.</p><pre>to_roman(1994) → "MCMXCIV"\nto_roman(58)   → "LVIII"</pre>',
 starter:stub('void to_roman(int number, char result[])'),
 tests:c`
char text[20];
to_roman(1994, text);
CHECK("to_roman(1994)", text, "MCMXCIV");
to_roman(58, text);
CHECK("to_roman(58)", text, "LVIII");
HIDDEN();
to_roman(1, text);
CHECK("to_roman(1)", text, "I");
to_roman(4, text);
CHECK("to_roman(4)", text, "IV");
to_roman(9, text);
CHECK("to_roman(9)", text, "IX");
to_roman(40, text);
CHECK("to_roman(40)", text, "XL");
to_roman(444, text);
CHECK("to_roman(444)", text, "CDXLIV");
to_roman(3999, text);
CHECK("to_roman(3999)", text, "MMMCMXCIX");
to_roman(2024, text);
CHECK("to_roman(2024)", text, "MMXXIV");`,
 hints:['Make two matching arrays: values <code>{1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1}</code> and symbols <code>{"M", "CM", "D", …}</code>.','Start with an empty result. For each value, while the number is at least that big, <code>strcat</code> the symbol and subtract.'],
 solution:c`
#include <stdio.h>
#include <string.h>

void to_roman(int number, char result[]) {
    const int values[] = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    const char *symbols[] = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    result[0] = '\0';
    for (int i = 0; i < 13; i++) {
        while (number >= values[i]) {
            strcat(result, symbols[i]);
            number -= values[i];
        }
    }
}`},

{id:'from-roman',title:'Roman numerals → number',difficulty:5,tags:['strings','maths'],
 task:'<p>Turn a valid Roman numeral back into a number. A smaller symbol before a bigger one is subtracted (IV is 4).</p><pre>from_roman("MCMXCIV") → 1994</pre>',
 starter:stub('int from_roman(const char *roman)'),
 tests:c`
CHECK("from_roman(\"MCMXCIV\")", from_roman("MCMXCIV"), 1994);
CHECK("from_roman(\"LVIII\")", from_roman("LVIII"), 58);
HIDDEN();
CHECK("from_roman(\"I\")", from_roman("I"), 1);
CHECK("from_roman(\"IV\")", from_roman("IV"), 4);
CHECK("from_roman(\"IX\")", from_roman("IX"), 9);
CHECK("from_roman(\"XLII\")", from_roman("XLII"), 42);
CHECK("from_roman(\"CDXLIV\")", from_roman("CDXLIV"), 444);
CHECK("from_roman(\"MMMCMXCIX\")", from_roman("MMMCMXCIX"), 3999);
CHECK("from_roman(\"MMXXIV\")", from_roman("MMXXIV"), 2024);`,
 hints:['Write a helper that turns one letter into its value with a <code>switch</code>.','Add each symbol’s value, unless the next symbol is bigger: then subtract it instead.'],
 solution:c`
#include <stdio.h>

int symbol_value(char symbol) {
    switch (symbol) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        case 'M': return 1000;
        default: return 0;
    }
}

int from_roman(const char *roman) {
    int total = 0;
    for (int i = 0; roman[i] != '\0'; i++) {
        int value = symbol_value(roman[i]);
        if (symbol_value(roman[i + 1]) > value) {
            total -= value;
        } else {
            total += value;
        }
    }
    return total;
}`},

{id:'matrix-multiply',title:'Matrix multiplication',difficulty:5,tags:['arrays','maths'],
 task:'<p>Multiply two n × n matrices into <code>result</code>. Each entry result[i][j] is row i of <code>a</code> times column j of <code>b</code>: the sum of a[i][k] × b[k][j] for every k.</p><pre>{{1, 2},   {{5, 6},    {{19, 22},\n {3, 4}} × {7, 8}}  =  {43, 50}}</pre>',
 starter:stub('void matrix_multiply(int n, int a[n][n], int b[n][n], int result[n][n])'),
 tests:c`
int a[2][2] = {{1, 2}, {3, 4}};
int b[2][2] = {{5, 6}, {7, 8}};
int result[2][2];
matrix_multiply(2, a, b, result);
CHECK_INTS("{{1, 2}, {3, 4}} × {{5, 6}, {7, 8}}", &result[0][0], 4, "19, 22, 43, 50");
HIDDEN();
matrix_multiply(2, b, a, result);
CHECK_INTS("the other way round", &result[0][0], 4, "23, 34, 31, 46");
int identity[3][3] = {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}};
int m[3][3] = {{2, -1, 0}, {4, 5, 6}, {-7, 8, 9}};
int product[3][3];
matrix_multiply(3, identity, m, product);
CHECK_INTS("identity × m", &product[0][0], 9, "2, -1, 0, 4, 5, 6, -7, 8, 9");
matrix_multiply(3, m, m, product);
CHECK_INTS("m × m", &product[0][0], 9, "0, -7, -6, -14, 69, 84, -45, 119, 129");
int one_a[1][1] = {{6}}, one_b[1][1] = {{7}}, one_result[1][1];
matrix_multiply(1, one_a, one_b, one_result);
CHECK("1 by 1", one_result[0][0], 42);`,
 hints:['Three nested loops: i over rows, j over columns, and k to add up the products.','Set <code>result[i][j]</code> to 0 before adding into it.'],
 solution:c`
#include <stdio.h>

void matrix_multiply(int n, int a[n][n], int b[n][n], int result[n][n]) {
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int total = 0;
            for (int k = 0; k < n; k++) {
                total += a[i][k] * b[k][j];
            }
            result[i][j] = total;
        }
    }
}`},

{id:'max-profit',title:'Best time to sell',difficulty:5,tags:['arrays','algorithms'],
 task:'<p><code>prices[i]</code> is a share price on day i. Buy on one day and sell on a <b>later</b> day. Return the biggest profit possible, or 0 if you can’t make one. It must work in one pass: the tests use 100,000 days.</p><pre>{7, 1, 5, 3, 6, 4} → 5   (buy at 1, sell at 6)</pre>',
 starter:stub('int max_profit(const int prices[], int length)'),
 tests:c`
CHECK("{7, 1, 5, 3, 6, 4}", max_profit((int[]){7, 1, 5, 3, 6, 4}, 6), 5);
CHECK("{7, 6, 4, 3, 1}", max_profit((int[]){7, 6, 4, 3, 1}, 5), 0);
HIDDEN();
CHECK("one day", max_profit((int[]){5}, 1), 0);
CHECK("{2, 4, 1}", max_profit((int[]){2, 4, 1}, 3), 2);
CHECK("{3, 3, 3}", max_profit((int[]){3, 3, 3}, 3), 0);
CHECK("{1, 2, 3, 4, 5}", max_profit((int[]){1, 2, 3, 4, 5}, 5), 4);
CHECK("{9, 2, 8, 1, 3}", max_profit((int[]){9, 2, 8, 1, 3}, 5), 6);
{
    int *prices = malloc(100000 * sizeof(int));
    for (int i = 0; i < 100000; i++) prices[i] = (i * 7919) % 100003;
    CHECK("100,000 days", max_profit(prices, 100000), 100002);
    free(prices);
}`,
 hints:['Walk through the days keeping the cheapest price so far.','On each day, selling today would make <code>price - cheapest</code>. Keep the best of those.'],
 solution:c`
#include <stdio.h>

int max_profit(const int prices[], int length) {
    int cheapest = prices[0];
    int best = 0;
    for (int day = 1; day < length; day++) {
        if (prices[day] - cheapest > best) {
            best = prices[day] - cheapest;
        }
        if (prices[day] < cheapest) {
            cheapest = prices[day];
        }
    }
    return best;
}`},

{id:'run-length',title:'Run-length encoding',difficulty:5,tags:['strings'],
 task:'<p>Compress text by writing each run of the same letter as the letter followed by how many times it repeats. Then write the decoder too. The text contains only letters, and runs can be longer than 9.</p><pre>encode("aaabccdddd")  → "a3b1c2d4"\ndecode("x12y1")       → "xxxxxxxxxxxxy"</pre>',
 starter:stub('void encode(const char *text, char result[])','void decode(const char *encoded, char result[])'),
 tests:c`
char text[200];
encode("aaabccdddd", text);
CHECK("encode(\"aaabccdddd\")", text, "a3b1c2d4");
decode("x12y1", text);
CHECK("decode(\"x12y1\")", text, "xxxxxxxxxxxxy");
HIDDEN();
encode("", text);
CHECK("encode(\"\")", text, "");
decode("", text);
CHECK("decode(\"\")", text, "");
encode("abc", text);
CHECK("encode(\"abc\")", text, "a1b1c1");
encode("zzzzzzzzzzzzzzzzzzzzzzzzz", text);
CHECK("encode 25 z's", text, "z25");
encode("aAaa", text);
CHECK("case matters", text, "a1A1a2");
decode("a3b1c2d4", text);
CHECK("decode(\"a3b1c2d4\")", text, "aaabccdddd");
{
    char round[200];
    encode("hhhheeeeeelllllllloooooo", text);
    decode(text, round);
    CHECK("round trip", round, "hhhheeeeeelllllllloooooo");
}`,
 hints:['encode: for each run, count how far the same letter continues, then <code>sprintf(result + length, "%c%d", letter, count)</code>. sprintf returns how many characters it wrote, which tells you the new length.','decode: read a letter, then read digits into a number (<code>count = count * 10 + digit</code>), then write the letter that many times.'],
 solution:c`
#include <stdio.h>
#include <ctype.h>

void encode(const char *text, char result[]) {
    int length = 0;
    result[0] = '\0';
    for (int i = 0; text[i] != '\0';) {
        int run = 1;
        while (text[i + run] == text[i]) {
            run++;
        }
        length += sprintf(result + length, "%c%d", text[i], run);
        i += run;
    }
}

void decode(const char *encoded, char result[]) {
    int length = 0;
    for (int i = 0; encoded[i] != '\0';) {
        char letter = encoded[i];
        i++;
        int count = 0;
        while (isdigit(encoded[i])) {
            count = count * 10 + (encoded[i] - '0');
            i++;
        }
        for (int j = 0; j < count; j++) {
            result[length] = letter;
            length++;
        }
    }
    result[length] = '\0';
}`},

{id:'sieve',title:'Sieve of Eratosthenes',difficulty:5,tags:['maths','algorithms'],
 task:'<p>Write every prime up to and including <code>limit</code> into <code>primes</code>, in order, and return how many there are. Use the sieve: cross out the multiples of each prime, and whatever is left is prime. The tests go up to 2 million.</p><pre>primes_up_to(20, …) → 8: {2, 3, 5, 7, 11, 13, 17, 19}</pre>',
 starter:stub('int primes_up_to(int limit, int primes[])'),
 tests:c`
int primes[200];
CHECK("primes_up_to(20) count", primes_up_to(20, primes), 8);
CHECK_INTS("primes up to 20", primes, 8, "2, 3, 5, 7, 11, 13, 17, 19");
HIDDEN();
CHECK("primes_up_to(1)", primes_up_to(1, primes), 0);
CHECK("primes_up_to(2)", primes_up_to(2, primes), 1);
CHECK("primes_up_to(100)", primes_up_to(100, primes), 25);
CHECK("the 25th prime", primes[24], 97);
{
    int *many = malloc(150000 * sizeof(int));
    CHECK("primes_up_to(2000000)", primes_up_to(2000000, many), 148933);
    CHECK("the biggest prime below 2 million", many[148932], 1999993);
    free(many);
}
CHECK_NO_LEAKS("no leaks");`,
 hints:['Make a <code>bool</code> array of <code>limit + 1</code> entries with <code>calloc</code> (all false = “not crossed out”), and free it at the end.','For each <code>n</code> from 2 that isn’t crossed out, it’s prime: cross out <code>n * n</code>, <code>n * n + n</code>, … up to the limit.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

int primes_up_to(int limit, int primes[]) {
    if (limit < 2) {
        return 0;
    }
    bool *crossed_out = calloc(limit + 1, sizeof(bool));
    if (crossed_out == NULL) {
        return 0;
    }
    int count = 0;
    for (int n = 2; n <= limit; n++) {
        if (crossed_out[n]) {
            continue;
        }
        primes[count] = n;
        count++;
        for (long long multiple = (long long)n * n; multiple <= limit; multiple += n) {
            crossed_out[multiple] = true;
        }
    }
    free(crossed_out);
    return count;
}`},

{id:'fractions',title:'Fraction arithmetic',difficulty:5,tags:['structs','maths'],
 task:'<p>Using the <code>Fraction</code> struct in the starter code, write functions that return answers in <b>lowest terms</b>, with a positive denominator (any minus sign goes on the numerator).</p><ul><li><code>Fraction simplify(Fraction f)</code></li><li><code>Fraction add_fractions(Fraction a, Fraction b)</code></li><li><code>Fraction multiply_fractions(Fraction a, Fraction b)</code></li></ul><pre>1/2 + 1/3 = 5/6\n2/4 simplifies to 1/2\n3/-9 simplifies to -1/3</pre>',
 starter:stubWith([],'typedef struct {\n    int numerator;\n    int denominator;\n} Fraction;','Fraction simplify(Fraction f)','Fraction add_fractions(Fraction a, Fraction b)','Fraction multiply_fractions(Fraction a, Fraction b)').replace(/return 0;/g,'return f;').replace('Fraction add_fractions(Fraction a, Fraction b) {\n    return f;','Fraction add_fractions(Fraction a, Fraction b) {\n    return a;').replace('Fraction multiply_fractions(Fraction a, Fraction b) {\n    return f;','Fraction multiply_fractions(Fraction a, Fraction b) {\n    return a;'),
 tests:c`
Fraction half = {1, 2}, third = {1, 3};
Fraction sum = add_fractions(half, third);
CHECK("1/2 + 1/3: numerator", sum.numerator, 5);
CHECK("1/2 + 1/3: denominator", sum.denominator, 6);
Fraction two_quarters = simplify((Fraction){2, 4});
CHECK("2/4 simplified: numerator", two_quarters.numerator, 1);
CHECK("2/4 simplified: denominator", two_quarters.denominator, 2);
Fraction negative = simplify((Fraction){3, -9});
CHECK("3/-9 simplified: numerator", negative.numerator, -1);
CHECK("3/-9 simplified: denominator", negative.denominator, 3);
HIDDEN();
Fraction product = multiply_fractions((Fraction){2, 3}, (Fraction){9, 4});
CHECK("2/3 × 9/4: numerator", product.numerator, 3);
CHECK("2/3 × 9/4: denominator", product.denominator, 2);
Fraction zero = add_fractions((Fraction){1, 4}, (Fraction){-1, 4});
CHECK("1/4 + -1/4: numerator", zero.numerator, 0);
CHECK("1/4 + -1/4: denominator", zero.denominator, 1);
Fraction both_negative = simplify((Fraction){-6, -8});
CHECK("-6/-8 simplified: numerator", both_negative.numerator, 3);
CHECK("-6/-8 simplified: denominator", both_negative.denominator, 4);
Fraction whole = add_fractions((Fraction){5, 6}, (Fraction){7, 6});
CHECK("5/6 + 7/6: numerator", whole.numerator, 2);
CHECK("5/6 + 7/6: denominator", whole.denominator, 1);
Fraction negative_product = multiply_fractions((Fraction){-3, 5}, (Fraction){10, 7});
CHECK("-3/5 × 10/7: numerator", negative_product.numerator, -6);
CHECK("-3/5 × 10/7: denominator", negative_product.denominator, 7);`,
 hints:['Write a <code>gcd</code> helper (Euclid’s algorithm) that works on the absolute values, and divide both parts by it.','If the denominator is negative, flip the sign of both parts. A zero numerator should simplify to 0/1.','a/b + c/d = (ad + cb) / bd, then simplify.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int numerator;
    int denominator;
} Fraction;

int gcd(int a, int b) {
    a = abs(a);
    b = abs(b);
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

Fraction simplify(Fraction f) {
    if (f.numerator == 0) {
        Fraction zero = {0, 1};
        return zero;
    }
    int divisor = gcd(f.numerator, f.denominator);
    f.numerator /= divisor;
    f.denominator /= divisor;
    if (f.denominator < 0) {
        f.numerator = -f.numerator;
        f.denominator = -f.denominator;
    }
    return f;
}

Fraction add_fractions(Fraction a, Fraction b) {
    Fraction sum = {a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator};
    return simplify(sum);
}

Fraction multiply_fractions(Fraction a, Fraction b) {
    Fraction product = {a.numerator * b.numerator, a.denominator * b.denominator};
    return simplify(product);
}`},

{id:'inventory',title:'Shop inventory',difficulty:5,tags:['structs','strings'],
 task:'<p>A shop keeps an array of <code>Item</code> structs (see the starter code).</p><ul><li><code>double stock_value(const Item items[], int count)</code> returns the total value: quantity × price, added up.</li><li><code>int find_item(const Item items[], int count, const char *name)</code> returns the index of the item with that name, or −1.</li><li><code>bool sell(Item items[], int count, const char *name, int amount)</code> reduces the item’s quantity and returns true, but only if the item exists and there’s enough stock. Otherwise it changes nothing and returns false.</li></ul>',
 starter:stubWith([],'typedef struct {\n    char name[20];\n    int quantity;\n    double price;\n} Item;','double stock_value(const Item items[], int count)','int find_item(const Item items[], int count, const char *name)','bool sell(Item items[], int count, const char *name, int amount)'),
 tests:c`
Item shop[3] = {{"apple", 10, 0.5}, {"bread", 3, 1.2}, {"cheese", 2, 4.75}};
CHECK("stock_value", stock_value(shop, 3), 18.1);
CHECK("find_item \"bread\"", find_item(shop, 3, "bread"), 1);
CHECK("find_item \"milk\"", find_item(shop, 3, "milk"), -1);
CHECK_TRUE("sell 4 apples", sell(shop, 3, "apple", 4));
CHECK("apples left", shop[0].quantity, 6);
HIDDEN();
CHECK_FALSE("sell 3 cheese (only 2)", sell(shop, 3, "cheese", 3));
CHECK("cheese unchanged", shop[2].quantity, 2);
CHECK_FALSE("sell milk", sell(shop, 3, "milk", 1));
CHECK_TRUE("sell all the bread", sell(shop, 3, "bread", 3));
CHECK("bread left", shop[1].quantity, 0);
CHECK_FALSE("sell more bread", sell(shop, 3, "bread", 1));
CHECK("stock_value after selling", stock_value(shop, 3), 12.5);
CHECK("stock_value of nothing", stock_value(shop, 0), 0.0);
CHECK("find_item is exact", find_item(shop, 3, "Apple"), -1);
CHECK("find_item the last", find_item(shop, 3, "cheese"), 2);`,
 hints:['<code>total += items[i].quantity * items[i].price;</code>','Compare names with <code>strcmp(items[i].name, name) == 0</code>.','sell can use find_item, then check <code>items[index].quantity &gt;= amount</code> before subtracting.'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <stdbool.h>

typedef struct {
    char name[20];
    int quantity;
    double price;
} Item;

double stock_value(const Item items[], int count) {
    double total = 0;
    for (int i = 0; i < count; i++) {
        total += items[i].quantity * items[i].price;
    }
    return total;
}

int find_item(const Item items[], int count, const char *name) {
    for (int i = 0; i < count; i++) {
        if (strcmp(items[i].name, name) == 0) {
            return i;
        }
    }
    return -1;
}

bool sell(Item items[], int count, const char *name, int amount) {
    int index = find_item(items, count, name);
    if (index < 0 || items[index].quantity < amount) {
        return false;
    }
    items[index].quantity -= amount;
    return true;
}`},

{id:'string-builder',title:'String builder',difficulty:5,tags:['memory','strings'],
 task:'<p>Build a string that grows as you add to it, using the <code>StringBuilder</code> struct in the starter code.</p><ul><li><code>void sb_init(StringBuilder *builder)</code> makes an empty builder whose <code>text</code> is a valid empty string on the heap.</li><li><code>bool sb_append(StringBuilder *builder, const char *more)</code> adds text on the end, growing the memory with <code>realloc</code> (at least doubling) when needed. Return false if memory runs out.</li><li><code>void sb_free(StringBuilder *builder)</code> frees the memory.</li></ul>',
 starter:stubWith([],'typedef struct {\n    char *text;\n    size_t length;\n    size_t capacity;\n} StringBuilder;','void sb_init(StringBuilder *builder)','bool sb_append(StringBuilder *builder, const char *more)','void sb_free(StringBuilder *builder)'),
 tests:c`
StringBuilder builder;
sb_init(&builder);
CHECK("a new builder is empty", builder.text, "");
sb_append(&builder, "Hello");
sb_append(&builder, ", ");
sb_append(&builder, "world!");
CHECK("after three appends", builder.text, "Hello, world!");
CHECK("length", (int)builder.length, 13);
sb_free(&builder);
CHECK_NO_LEAKS("sb_free frees the memory");
HIDDEN();
{
    StringBuilder numbers;
    sb_init(&numbers);
    char piece[12];
    for (int i = 0; i < 1000; i++) {
        snprintf(piece, sizeof piece, "%d,", i);
        sb_append(&numbers, piece);
    }
    CHECK("length after 1000 appends", (int)numbers.length, 3890);
    CHECK("the end", numbers.text + numbers.length - 8, "998,999,");
    CHECK_TRUE("capacity is enough", numbers.capacity > numbers.length);
    CHECK_TRUE("capacity isn't too big", numbers.capacity <= 4 * (numbers.length + 1));
    sb_append(&numbers, "");
    CHECK("appending nothing", (int)numbers.length, 3890);
    sb_free(&numbers);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['sb_init: <code>malloc</code> a small block (say 16 bytes), put <code>\'\\0\'</code> in it, and set length 0 and capacity 16.','sb_append: the new length is <code>builder-&gt;length + strlen(more)</code>. While it plus 1 is bigger than the capacity, double the capacity, then <code>realloc</code> once into a temporary pointer.','Copy the new text to <code>builder-&gt;text + builder-&gt;length</code> with <code>memcpy</code> or <code>strcpy</code>.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

typedef struct {
    char *text;
    size_t length;
    size_t capacity;
} StringBuilder;

void sb_init(StringBuilder *builder) {
    builder->capacity = 16;
    builder->length = 0;
    builder->text = malloc(builder->capacity);
    if (builder->text != NULL) {
        builder->text[0] = '\0';
    }
}

bool sb_append(StringBuilder *builder, const char *more) {
    size_t extra = strlen(more);
    size_t needed = builder->length + extra + 1;
    if (needed > builder->capacity) {
        size_t new_capacity = builder->capacity;
        while (new_capacity < needed) {
            new_capacity *= 2;
        }
        char *bigger = realloc(builder->text, new_capacity);
        if (bigger == NULL) {
            return false;
        }
        builder->text = bigger;
        builder->capacity = new_capacity;
    }
    memcpy(builder->text + builder->length, more, extra + 1);
    builder->length += extra;
    return true;
}

void sb_free(StringBuilder *builder) {
    free(builder->text);
    builder->text = NULL;
    builder->length = 0;
    builder->capacity = 0;
}`},

/* ---------------- 6 ---------------- */
{id:'game-of-life',title:'Game of Life',difficulty:6,tags:['arrays','simulation'],
 task:'<p>In Conway’s Game of Life each cell is alive (1) or dead (0). Write the next generation into <code>next</code>, using these rules, where neighbours are the 8 cells around a cell (cells off the edge count as dead):</p><ul><li>A live cell with 2 or 3 live neighbours stays alive; otherwise it dies.</li><li>A dead cell with exactly 3 live neighbours comes alive.</li></ul>',
 starter:stub('void life_step(int rows, int columns, int grid[rows][columns], int next[rows][columns])'),
 tests:c`
int blinker[3][3] = {{0, 1, 0}, {0, 1, 0}, {0, 1, 0}};
int next[3][3];
life_step(3, 3, blinker, next);
CHECK_INTS("a blinker turns sideways", &next[0][0], 9, "0, 0, 0, 1, 1, 1, 0, 0, 0");
int block[4][4] = {{0, 0, 0, 0}, {0, 1, 1, 0}, {0, 1, 1, 0}, {0, 0, 0, 0}};
int block_next[4][4];
life_step(4, 4, block, block_next);
CHECK_INTS("a block stays still", &block_next[0][0], 16, "0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0");
HIDDEN();
int glider[5][5] = {{0, 1, 0, 0, 0}, {0, 0, 1, 0, 0}, {1, 1, 1, 0, 0}, {0, 0, 0, 0, 0}, {0, 0, 0, 0, 0}};
int g1[5][5], g2[5][5];
life_step(5, 5, glider, g1);
CHECK_INTS("a glider, step 1", &g1[0][0], 25, "0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0");
life_step(5, 5, g1, g2);
CHECK_INTS("a glider, step 2", &g2[0][0], 25, "0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0");
int corner[2][2] = {{1, 1}, {1, 0}};
int corner_next[2][2];
life_step(2, 2, corner, corner_next);
CHECK_INTS("corners", &corner_next[0][0], 4, "1, 1, 1, 1");
int lonely[1][3] = {{1, 1, 1}};
int lonely_next[1][3];
life_step(1, 3, lonely, lonely_next);
CHECK_INTS("one row", &lonely_next[0][0], 3, "0, 1, 0");`,
 hints:['Write a helper that counts the live neighbours of (r, c), looping dr and dc from −1 to 1, skipping (0, 0) and anything off the grid.','Read only from <code>grid</code> and write only to <code>next</code>, so the changes don’t affect each other.'],
 solution:c`
#include <stdio.h>

int live_neighbours(int rows, int columns, int grid[rows][columns], int row, int column) {
    int count = 0;
    for (int dr = -1; dr <= 1; dr++) {
        for (int dc = -1; dc <= 1; dc++) {
            int r = row + dr, c = column + dc;
            if ((dr != 0 || dc != 0) && r >= 0 && r < rows && c >= 0 && c < columns) {
                count += grid[r][c];
            }
        }
    }
    return count;
}

void life_step(int rows, int columns, int grid[rows][columns], int next[rows][columns]) {
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < columns; c++) {
            int neighbours = live_neighbours(rows, columns, grid, r, c);
            if (grid[r][c]) {
                next[r][c] = neighbours == 2 || neighbours == 3;
            } else {
                next[r][c] = neighbours == 3;
            }
        }
    }
}`},

{id:'merge-sort',title:'Merge sort',difficulty:6,tags:['algorithms','sorting','recursion'],
 task:'<p>Sort an array with <b>merge sort</b>: split it in half, sort each half (recursively), then merge the two sorted halves. It must handle 200,000 values quickly, and free any memory it uses.</p>',
 starter:stub('void merge_sort(int numbers[], int length)'),
 tests:c`
int numbers[] = {38, 27, 43, 3, 9, 82, 10};
merge_sort(numbers, 7);
CHECK_INTS("{38, 27, 43, 3, 9, 82, 10}", numbers, 7, "3, 9, 10, 27, 38, 43, 82");
HIDDEN();
int one[] = {5};
merge_sort(one, 1);
CHECK_INTS("one value", one, 1, "5");
int repeats[] = {2, 1, 2, 1, 2, 1};
merge_sort(repeats, 6);
CHECK_INTS("repeats", repeats, 6, "1, 1, 1, 2, 2, 2");
merge_sort(numbers, 0);
{
    int *big = malloc(200000 * sizeof(int));
    for (int i = 0; i < 200000; i++) big[i] = (int)((i * 2654435761u) % 1000003);
    merge_sort(big, 200000);
    bool sorted = true;
    for (int i = 1; i < 200000; i++) if (big[i - 1] > big[i]) sorted = false;
    CHECK_TRUE("200,000 values are sorted", sorted);
    free(big);
}
CHECK_NO_LEAKS("no leaks");`,
 hints:['Write a recursive helper <code>sort_range(numbers, temporary, start, end)</code>. If the range has fewer than 2 values, it’s sorted already.','Allocate one temporary array of <code>length</code> ints at the start, use it for every merge, and free it at the end.','Merging works like the “merge two sorted arrays” challenge: merge into the temporary array, then copy back.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void sort_range(int numbers[], int temporary[], int start, int end) {
    if (end - start < 2) {
        return;
    }
    int middle = start + (end - start) / 2;
    sort_range(numbers, temporary, start, middle);
    sort_range(numbers, temporary, middle, end);
    int left = start, right = middle, out = start;
    while (left < middle && right < end) {
        if (numbers[left] <= numbers[right]) {
            temporary[out++] = numbers[left++];
        } else {
            temporary[out++] = numbers[right++];
        }
    }
    while (left < middle) {
        temporary[out++] = numbers[left++];
    }
    while (right < end) {
        temporary[out++] = numbers[right++];
    }
    memcpy(numbers + start, temporary + start, (end - start) * sizeof(int));
}

void merge_sort(int numbers[], int length) {
    if (length < 2) {
        return;
    }
    int *temporary = malloc(length * sizeof(int));
    if (temporary == NULL) {
        return;
    }
    sort_range(numbers, temporary, 0, length);
    free(temporary);
}`},

{id:'quicksort',title:'Quicksort',difficulty:6,tags:['algorithms','sorting','recursion'],
 task:'<p>Sort an array with <b>quicksort</b>: pick a pivot, partition the array so smaller values come before it and bigger ones after, then sort each side recursively. Don’t use <code>qsort</code>. It must handle 200,000 values quickly, including ones that are already sorted.</p>',
 starter:stub('void quicksort(int numbers[], int length)'),
 tests:c`
int numbers[] = {10, 7, 8, 9, 1, 5};
quicksort(numbers, 6);
CHECK_INTS("{10, 7, 8, 9, 1, 5}", numbers, 6, "1, 5, 7, 8, 9, 10");
HIDDEN();
int one[] = {5};
quicksort(one, 1);
CHECK_INTS("one value", one, 1, "5");
int repeats[] = {3, 3, 1, 3, 1, 3};
quicksort(repeats, 6);
CHECK_INTS("repeats", repeats, 6, "1, 1, 3, 3, 3, 3");
{
    int *big = malloc(200000 * sizeof(int));
    for (int i = 0; i < 200000; i++) big[i] = (int)((i * 2654435761u) % 1000003);
    quicksort(big, 200000);
    bool sorted = true;
    for (int i = 1; i < 200000; i++) if (big[i - 1] > big[i]) sorted = false;
    CHECK_TRUE("200,000 random values", sorted);
    for (int i = 0; i < 200000; i++) big[i] = i;
    quicksort(big, 200000);
    CHECK("200,000 already-sorted values", big[199999], 199999);
    for (int i = 0; i < 200000; i++) big[i] = i % 7;
    quicksort(big, 200000);
    CHECK("200,000 values with lots of repeats", big[100000], 3);
    free(big);
}`,
 hints:['Always picking the first value as the pivot makes sorted input very slow, and the recursion very deep. Pick the middle value instead.','Hoare partitioning handles repeats well: move <code>i</code> right while <code>numbers[i] &lt; pivot</code>, move <code>j</code> left while <code>numbers[j] &gt; pivot</code>, swap, and repeat until they cross.','Recurse on the two parts, <code>low..j</code> and <code>i..high</code>.'],
 solution:c`
#include <stdio.h>

void sort_between(int numbers[], int low, int high) {
    while (low < high) {
        int pivot = numbers[low + (high - low) / 2];
        int i = low, j = high;
        while (i <= j) {
            while (numbers[i] < pivot) {
                i++;
            }
            while (numbers[j] > pivot) {
                j--;
            }
            if (i <= j) {
                int temporary = numbers[i];
                numbers[i] = numbers[j];
                numbers[j] = temporary;
                i++;
                j--;
            }
        }
        if (j - low < high - i) {
            sort_between(numbers, low, j);
            low = i;
        } else {
            sort_between(numbers, i, high);
            high = j;
        }
    }
}

void quicksort(int numbers[], int length) {
    sort_between(numbers, 0, length - 1);
}`},

{id:'spiral',title:'Spiral order',difficulty:6,tags:['arrays'],
 task:'<p>Write the values of a matrix into <code>result</code> in spiral order: along the top row, down the right side, back along the bottom, up the left, and so on inwards. Return how many values were written.</p><pre>{{1, 2, 3},\n {4, 5, 6},   →  {1, 2, 3, 6, 9, 8, 7, 4, 5}\n {7, 8, 9}}</pre>',
 starter:stub('int spiral_order(int rows, int columns, int matrix[rows][columns], int result[])'),
 tests:c`
int square[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int result[30];
CHECK("3 by 3: count", spiral_order(3, 3, square, result), 9);
CHECK_INTS("3 by 3", result, 9, "1, 2, 3, 6, 9, 8, 7, 4, 5");
HIDDEN();
int wide[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
spiral_order(3, 4, wide, result);
CHECK_INTS("3 by 4", result, 12, "1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7");
int tall[4][2] = {{1, 2}, {3, 4}, {5, 6}, {7, 8}};
spiral_order(4, 2, tall, result);
CHECK_INTS("4 by 2", result, 8, "1, 2, 4, 6, 8, 7, 5, 3");
int row[1][4] = {{1, 2, 3, 4}};
CHECK("one row: count", spiral_order(1, 4, row, result), 4);
CHECK_INTS("one row", result, 4, "1, 2, 3, 4");
int column[3][1] = {{1}, {2}, {3}};
spiral_order(3, 1, column, result);
CHECK_INTS("one column", result, 3, "1, 2, 3");
int five[5][5];
for (int r = 0; r < 5; r++) for (int c = 0; c < 5; c++) five[r][c] = r * 5 + c;
spiral_order(5, 5, five, result);
CHECK_INTS("5 by 5", result, 25, "0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15, 10, 5, 6, 7, 8, 13, 18, 17, 16, 11, 12");`,
 hints:['Keep four boundaries: <code>top</code>, <code>bottom</code>, <code>left</code>, <code>right</code>. Walk the top row and then move <code>top</code> down; walk the right column and move <code>right</code> in; and so on.','Before walking the bottom row and the left column, check the boundaries haven’t crossed, or a single row or column is visited twice.'],
 solution:c`
#include <stdio.h>

int spiral_order(int rows, int columns, int matrix[rows][columns], int result[]) {
    int top = 0, bottom = rows - 1, left = 0, right = columns - 1;
    int count = 0;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) {
            result[count++] = matrix[top][c];
        }
        top++;
        for (int r = top; r <= bottom; r++) {
            result[count++] = matrix[r][right];
        }
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) {
                result[count++] = matrix[bottom][c];
            }
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) {
                result[count++] = matrix[r][left];
            }
            left++;
        }
    }
    return count;
}`},

{id:'sudoku-validator',title:'Sudoku validator',difficulty:6,tags:['arrays'],
 task:'<p>A 9 × 9 Sudoku grid holds the digits 1–9, with 0 for an empty square. Return whether it’s valid so far: no digit repeats in any row, column or 3 × 3 box. (It doesn’t need to be solvable.)</p>',
 starter:stub('bool valid_sudoku(int grid[9][9])'),
 tests:c`
int puzzle[9][9] = {
    {5, 3, 0, 0, 7, 0, 0, 0, 0}, {6, 0, 0, 1, 9, 5, 0, 0, 0}, {0, 9, 8, 0, 0, 0, 0, 6, 0},
    {8, 0, 0, 0, 6, 0, 0, 0, 3}, {4, 0, 0, 8, 0, 3, 0, 0, 1}, {7, 0, 0, 0, 2, 0, 0, 0, 6},
    {0, 6, 0, 0, 0, 0, 2, 8, 0}, {0, 0, 0, 4, 1, 9, 0, 0, 5}, {0, 0, 0, 0, 8, 0, 0, 7, 9}};
CHECK_TRUE("the classic puzzle", valid_sudoku(puzzle));
puzzle[0][2] = 5;
CHECK_FALSE("5 twice in the first row", valid_sudoku(puzzle));
HIDDEN();
puzzle[0][2] = 0;
puzzle[8][0] = 5;
CHECK_FALSE("5 twice in the first column", valid_sudoku(puzzle));
puzzle[8][0] = 0;
puzzle[1][1] = 8;
CHECK_FALSE("8 twice in the top-left box", valid_sudoku(puzzle));
puzzle[1][1] = 0;
puzzle[4][4] = 5;
CHECK_TRUE("a legal extra 5 in the centre", valid_sudoku(puzzle));
puzzle[4][4] = 0;
int empty[9][9] = {{0}};
CHECK_TRUE("an empty grid", valid_sudoku(empty));
int solved[9][9];
for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) solved[r][c] = (r * 3 + r / 3 + c) % 9 + 1;
CHECK_TRUE("a full solved grid", valid_sudoku(solved));
int temporary = solved[0][0]; solved[0][0] = solved[0][1]; solved[0][1] = temporary;
CHECK_FALSE("two squares swapped", valid_sudoku(solved));`,
 hints:['Check each row with a <code>bool seen[10]</code> array, reset for every row. Do the same for columns and boxes.','Box b (0 to 8) starts at row <code>(b / 3) * 3</code> and column <code>(b % 3) * 3</code>.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool valid_sudoku(int grid[9][9]) {
    for (int i = 0; i < 9; i++) {
        bool row_seen[10] = {false}, column_seen[10] = {false}, box_seen[10] = {false};
        for (int j = 0; j < 9; j++) {
            int row_value = grid[i][j];
            int column_value = grid[j][i];
            int box_value = grid[(i / 3) * 3 + j / 3][(i % 3) * 3 + j % 3];
            if (row_value != 0) {
                if (row_seen[row_value]) {
                    return false;
                }
                row_seen[row_value] = true;
            }
            if (column_value != 0) {
                if (column_seen[column_value]) {
                    return false;
                }
                column_seen[column_value] = true;
            }
            if (box_value != 0) {
                if (box_seen[box_value]) {
                    return false;
                }
                box_seen[box_value] = true;
            }
        }
    }
    return true;
}`},

{id:'merge-intervals',title:'Merge intervals',difficulty:6,tags:['algorithms','sorting','structs'],
 task:'<p>Each <code>Interval</code> runs from <code>start</code> to <code>end</code>. Merge any that overlap or touch, <b>in place</b>, leaving the merged intervals at the start of the array sorted by start, and return how many there are.</p><pre>{1, 3} {8, 10} {2, 6} {15, 18}  →  3 intervals: {1, 6} {8, 10} {15, 18}\n{1, 4} {4, 5}                    →  1 interval: {1, 5}</pre>',
 starter:stubWith([],'typedef struct {\n    int start;\n    int end;\n} Interval;','int merge_intervals(Interval intervals[], int count)'),
 tests:c`
Interval list[] = {{1, 3}, {8, 10}, {2, 6}, {15, 18}};
int count = merge_intervals(list, 4);
CHECK("count", count, 3);
CHECK_INTS("merged", &list[0].start, 6, "1, 6, 8, 10, 15, 18");
Interval touching[] = {{1, 4}, {4, 5}};
CHECK("touching intervals merge", merge_intervals(touching, 2), 1);
CHECK_INTS("touching result", &touching[0].start, 2, "1, 5");
HIDDEN();
Interval inside[] = {{1, 10}, {2, 3}, {4, 5}};
CHECK("intervals inside another", merge_intervals(inside, 3), 1);
CHECK_INTS("inside result", &inside[0].start, 2, "1, 10");
Interval apart[] = {{7, 8}, {1, 2}, {4, 5}};
CHECK("nothing overlaps", merge_intervals(apart, 3), 3);
CHECK_INTS("sorted by start", &apart[0].start, 6, "1, 2, 4, 5, 7, 8");
Interval one[] = {{3, 3}};
CHECK("one interval", merge_intervals(one, 1), 1);
CHECK("none", merge_intervals(one, 0), 0);
Interval chain[] = {{5, 7}, {1, 2}, {6, 9}, {2, 3}, {10, 12}, {9, 10}};
CHECK("a chain", merge_intervals(chain, 6), 2);
CHECK_INTS("chain result", &chain[0].start, 4, "1, 3, 5, 12");`,
 hints:['Sort by start first, with <code>qsort</code> and a comparator that compares the <code>start</code> members.','Then walk through, keeping the last merged interval. If the next one starts at or before its end, extend the end (to whichever end is bigger); otherwise it starts a new merged interval.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int start;
    int end;
} Interval;

int compare_starts(const void *first, const void *second) {
    const Interval *a = first;
    const Interval *b = second;
    return (a->start > b->start) - (a->start < b->start);
}

int merge_intervals(Interval intervals[], int count) {
    if (count == 0) {
        return 0;
    }
    qsort(intervals, count, sizeof(Interval), compare_starts);
    int merged = 0;
    for (int i = 1; i < count; i++) {
        if (intervals[i].start <= intervals[merged].end) {
            if (intervals[i].end > intervals[merged].end) {
                intervals[merged].end = intervals[i].end;
            }
        } else {
            merged++;
            intervals[merged] = intervals[i];
        }
    }
    return merged + 1;
}`},

{id:'circular-queue',title:'Circular queue',difficulty:6,tags:['data structures'],
 task:'<p>Build a queue of ints in a fixed array of <code>QUEUE_SIZE</code> slots, using the <code>Queue</code> struct in the starter code. Space freed at the front must be reused, so a queue that is filled and emptied over and over never runs out of room.</p><ul><li><code>void queue_init(Queue *queue)</code></li><li><code>bool enqueue(Queue *queue, int value)</code>: false if full.</li><li><code>bool dequeue(Queue *queue, int *value)</code>: false if empty.</li><li><code>int queue_size(const Queue *queue)</code></li></ul>',
 starter:stubWith([],'#define QUEUE_SIZE 5\n\ntypedef struct {\n    int items[QUEUE_SIZE];\n    int front;\n    int count;\n} Queue;','void queue_init(Queue *queue)','bool enqueue(Queue *queue, int value)','bool dequeue(Queue *queue, int *value)','int queue_size(const Queue *queue)'),
 tests:c`
Queue queue;
queue_init(&queue);
int value = 0;
CHECK_FALSE("dequeue from an empty queue", dequeue(&queue, &value));
enqueue(&queue, 1);
enqueue(&queue, 2);
enqueue(&queue, 3);
CHECK("size after 3", queue_size(&queue), 3);
dequeue(&queue, &value);
CHECK("first out is the first in", value, 1);
dequeue(&queue, &value);
CHECK("then 2", value, 2);
HIDDEN();
for (int i = 4; i <= 7; i++) enqueue(&queue, i);
CHECK("size when full", queue_size(&queue), 5);
CHECK_FALSE("enqueue when full", enqueue(&queue, 99));
int order[5];
for (int i = 0; i < 5; i++) dequeue(&queue, &order[i]);
CHECK_INTS("order after wrapping round", order, 5, "3, 4, 5, 6, 7");
CHECK("empty again", queue_size(&queue), 0);
{
    bool all_ok = true;
    int expected = 0, next = 0;
    for (int round = 0; round < 1000; round++) {
        for (int i = 0; i < 3; i++) if (!enqueue(&queue, next++)) all_ok = false;
        for (int i = 0; i < 3; i++) { int got; if (!dequeue(&queue, &got) || got != expected++) all_ok = false; }
    }
    CHECK_TRUE("1000 rounds of fill and empty", all_ok);
}`,
 hints:['queue_init sets <code>front</code> and <code>count</code> to 0.','The back slot is <code>(queue-&gt;front + queue-&gt;count) % QUEUE_SIZE</code>.','Dequeue takes <code>items[front]</code>, then moves <code>front</code> on with <code>(front + 1) % QUEUE_SIZE</code>.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

#define QUEUE_SIZE 5

typedef struct {
    int items[QUEUE_SIZE];
    int front;
    int count;
} Queue;

void queue_init(Queue *queue) {
    queue->front = 0;
    queue->count = 0;
}

bool enqueue(Queue *queue, int value) {
    if (queue->count == QUEUE_SIZE) {
        return false;
    }
    queue->items[(queue->front + queue->count) % QUEUE_SIZE] = value;
    queue->count++;
    return true;
}

bool dequeue(Queue *queue, int *value) {
    if (queue->count == 0) {
        return false;
    }
    *value = queue->items[queue->front];
    queue->front = (queue->front + 1) % QUEUE_SIZE;
    queue->count--;
    return true;
}

int queue_size(const Queue *queue) {
    return queue->count;
}`},

{id:'top-words',title:'Most common words',difficulty:6,tags:['strings','sorting','input'],mode:'program',sampleInput:'The cat and the hat.\nThe cat sat!',
 task:'<p>Read text until the input runs out. A word is a run of letters; ignore case. Print the 3 most common words (or fewer, if there aren’t 3) with their counts. Break ties alphabetically. For the sample input:</p><pre>the 3\ncat 2\nand 1</pre><p>There are at most 500 different words, each under 30 letters.</p>',
 starter:program(['string.h','ctype.h','stdlib.h'],'    \n'),
 tests:[
  ['Sample','The cat and the hat.\nThe cat sat!\n','the 3\ncat 2\nand 1'],
  ['Two words','b a b\n','b 2\na 1'],
  ['No words','123 ... !!!\n','',true],
  ['Ties are alphabetical','pear apple fig apple pear fig kiwi\n','apple 2\nfig 2\npear 2',true],
  ['Apostrophes split words','It\'s what it is, isn\'t it? IT is.\n','it 4\nis 2\nisn 1',true]
 ],
 hints:['Read one character at a time with <code>getchar</code>. Add lower-case letters to the current word; when a non-letter ends a word, record it.','Keep an array of structs <code>{char word[30]; int count;}</code>. Look up each word with <code>strcmp</code> and add it if it’s new.','Sort with <code>qsort</code>: a comparator returning “higher count first, then <code>strcmp</code>”.'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <ctype.h>
#include <stdlib.h>

typedef struct {
    char word[30];
    int count;
} WordCount;

WordCount words[500];
int word_total = 0;

void record(const char *word) {
    for (int i = 0; i < word_total; i++) {
        if (strcmp(words[i].word, word) == 0) {
            words[i].count++;
            return;
        }
    }
    strcpy(words[word_total].word, word);
    words[word_total].count = 1;
    word_total++;
}

int by_count_then_word(const void *first, const void *second) {
    const WordCount *a = first;
    const WordCount *b = second;
    if (a->count != b->count) {
        return b->count - a->count;
    }
    return strcmp(a->word, b->word);
}

int main(void) {
    char current[30];
    int length = 0;
    int letter;
    do {
        letter = getchar();
        if (letter != EOF && isalpha(letter)) {
            current[length++] = (char)tolower(letter);
        } else if (length > 0) {
            current[length] = '\0';
            record(current);
            length = 0;
        }
    } while (letter != EOF);

    qsort(words, word_total, sizeof(WordCount), by_count_then_word);
    for (int i = 0; i < word_total && i < 3; i++) {
        printf("%s %d\n", words[i].word, words[i].count);
    }
    return 0;
}`},

{id:'merge-lists',title:'Merge two sorted linked lists',difficulty:6,tags:['data structures','pointers'],
 task:'<p>Both lists are sorted. Merge them into one sorted list by relinking their existing nodes (don’t allocate any new ones), and return its head.</p><pre>1 → 4 → 9  and  2 → 3 → 10  →  1 → 2 → 3 → 4 → 9 → 10</pre>',
 starter:stubWith([],'typedef struct Node {\n    int value;\n    struct Node *next;\n} Node;','Node *merge_lists(Node *first, Node *second)'),
 tests:c`
Node n9 = {9, NULL}, n4 = {4, &n9}, n1 = {1, &n4};
Node n10 = {10, NULL}, n3 = {3, &n10}, n2 = {2, &n3};
Node *merged = merge_lists(&n1, &n2);
int values[10], count = 0;
for (Node *node = merged; node != NULL && count < 10; node = node->next) values[count++] = node->value;
CHECK("length", count, 6);
CHECK_INTS("merged", values, 6, "1, 2, 3, 4, 9, 10");
HIDDEN();
{
    Node a = {5, NULL};
    CHECK_TRUE("merging with an empty list", merge_lists(&a, NULL) == &a);
    CHECK_TRUE("merging an empty list", merge_lists(NULL, &a) == &a);
    CHECK_TRUE("two empty lists", merge_lists(NULL, NULL) == NULL);
    Node c3 = {3, NULL}, c2 = {2, &c3}, c1 = {1, &c2};
    Node d6 = {6, NULL}, d5 = {5, &d6}, d4 = {4, &d5};
    Node *head = merge_lists(&d4, &c1);
    int seen[10], total = 0;
    for (Node *node = head; node != NULL && total < 10; node = node->next) seen[total++] = node->value;
    CHECK_INTS("one list entirely before the other", seen, total, "1, 2, 3, 4, 5, 6");
    Node e2 = {2, NULL}, e1 = {2, &e2};
    Node f2 = {2, NULL};
    head = merge_lists(&e1, &f2);
    total = 0;
    for (Node *node = head; node != NULL && total < 10; node = node->next) seen[total++] = node->value;
    CHECK_INTS("equal values", seen, total, "2, 2, 2");
}`,
 hints:['Use a dummy node on the stack, <code>Node dummy = {0, NULL};</code>, and a <code>tail</code> pointer that starts at it.','While both lists have nodes, attach the smaller head to <code>tail-&gt;next</code> and move along. Then attach whatever is left. Return <code>dummy.next</code>.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

Node *merge_lists(Node *first, Node *second) {
    Node dummy = {0, NULL};
    Node *tail = &dummy;
    while (first != NULL && second != NULL) {
        if (first->value <= second->value) {
            tail->next = first;
            first = first->next;
        } else {
            tail->next = second;
            second = second->next;
        }
        tail = tail->next;
    }
    tail->next = first != NULL ? first : second;
    return dummy.next;
}`},

{id:'big-addition',title:'Adding huge numbers',difficulty:6,tags:['strings','maths'],
 task:'<p>Numbers too big for any C type can be stored as strings of digits. Add two non-negative numbers given as strings and write the answer into <code>result</code> (which is big enough), with no leading zeros.</p><pre>add_big("99999999999999999999", "1") → "100000000000000000000"</pre>',
 starter:stub('void add_big(const char *first, const char *second, char result[])'),
 tests:c`
char text[200];
add_big("99999999999999999999", "1", text);
CHECK("99999999999999999999 + 1", text, "100000000000000000000");
add_big("123", "877", text);
CHECK("123 + 877", text, "1000");
HIDDEN();
add_big("0", "0", text);
CHECK("0 + 0", text, "0");
add_big("5", "123456", text);
CHECK("5 + 123456", text, "123461");
add_big("123456", "5", text);
CHECK("123456 + 5", text, "123461");
add_big("18446744073709551615", "18446744073709551615", text);
CHECK("2 × the biggest unsigned long long", text, "36893488147419103230");
add_big("31415926535897932384626433832795028841971", "27182818284590452353602874713526624977572", text);
CHECK("π + e digits", text, "58598744820488384738229308546321653819543");`,
 hints:['Add from the right-hand end of both strings, carrying 1 when a column reaches 10, just like column addition on paper.','The digits come out backwards, so write them into a temporary array and reverse at the end, or work out the answer’s length first and fill it from the right.'],
 solution:c`
#include <stdio.h>
#include <string.h>

void add_big(const char *first, const char *second, char result[]) {
    int i = (int)strlen(first) - 1;
    int j = (int)strlen(second) - 1;
    int carry = 0;
    char backwards[202];
    int length = 0;
    while (i >= 0 || j >= 0 || carry) {
        int sum = carry;
        if (i >= 0) {
            sum += first[i--] - '0';
        }
        if (j >= 0) {
            sum += second[j--] - '0';
        }
        backwards[length++] = (char)('0' + sum % 10);
        carry = sum / 10;
    }
    while (length > 1 && backwards[length - 1] == '0') {
        length--;
    }
    for (int k = 0; k < length; k++) {
        result[k] = backwards[length - 1 - k];
    }
    result[length] = '\0';
}`},

/* ---------------- 7 ---------------- */
{id:'bst-delete',title:'Deleting from a binary search tree',difficulty:7,tags:['data structures','recursion','memory'],
 task:'<p>Write <code>TreeNode *delete_value(TreeNode *root, int value)</code>, which removes <code>value</code> from a binary search tree (if it’s there), frees its node, and returns the new root. <code>insert</code> and <code>free_tree</code> are written for you.</p><p>The hard case is a node with two children: replace its value with the smallest value in its right subtree, then delete that value from the right subtree.</p>',
 starter:c`
#include <stdio.h>
#include <stdlib.h>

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

void free_tree(TreeNode *root) {
    if (root != NULL) {
        free_tree(root->left);
        free_tree(root->right);
        free(root);
    }
}

TreeNode *delete_value(TreeNode *root, int value) {
    return root;
}
`,
 tests:c`
TreeNode *root = NULL;
int values[] = {50, 30, 70, 20, 40, 60, 80};
for (int i = 0; i < 7; i++) root = insert(root, values[i]);
root = delete_value(root, 20);
CHECK_TRUE("deleting a leaf", root->left->left == NULL);
root = delete_value(root, 30);
CHECK("deleting a node with one child", root->left->value, 40);
root = delete_value(root, 50);
CHECK("deleting the root (two children)", root->value, 60);
CHECK_TRUE("60 has gone from the right subtree", root->right->left == NULL);
free_tree(root);
CHECK_NO_LEAKS("deleted nodes are freed");
HIDDEN();
{
    TreeNode *tree = NULL;
    for (int i = 0; i < 7; i++) tree = insert(tree, values[i]);
    tree = delete_value(tree, 99);
    CHECK("deleting a missing value changes nothing", tree->value, 50);
    tree = delete_value(tree, 70);
    CHECK("deleting 70 (two children)", tree->right->value, 80);
    CHECK("its left child stays", tree->right->left->value, 60);
    for (int i = 0; i < 7; i++) tree = delete_value(tree, values[i]);
    CHECK_TRUE("deleting everything", tree == NULL);
    TreeNode *line = NULL;
    for (int i = 1; i <= 5; i++) line = insert(line, i);
    line = delete_value(line, 1);
    CHECK("deleting the root of a line", line->value, 2);
    line = delete_value(line, 5);
    line = delete_value(line, 3);
    CHECK("then the middle", line->right->value, 4);
    free_tree(line);
    CHECK_TRUE("deleting from an empty tree", delete_value(NULL, 1) == NULL);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['Search recursively like insert: <code>root-&gt;left = delete_value(root-&gt;left, value);</code> when the value is smaller, and the same on the right.','When you find it: with no left child, save <code>root-&gt;right</code>, free the node and return the saved pointer. Likewise with no right child.','With two children, find the smallest node in the right subtree (keep going left), copy its value into this node, then <code>root-&gt;right = delete_value(root-&gt;right, that_value);</code>'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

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

void free_tree(TreeNode *root) {
    if (root != NULL) {
        free_tree(root->left);
        free_tree(root->right);
        free(root);
    }
}

TreeNode *delete_value(TreeNode *root, int value) {
    if (root == NULL) {
        return NULL;
    }
    if (value < root->value) {
        root->left = delete_value(root->left, value);
    } else if (value > root->value) {
        root->right = delete_value(root->right, value);
    } else if (root->left == NULL) {
        TreeNode *right = root->right;
        free(root);
        return right;
    } else if (root->right == NULL) {
        TreeNode *left = root->left;
        free(root);
        return left;
    } else {
        TreeNode *smallest = root->right;
        while (smallest->left != NULL) {
            smallest = smallest->left;
        }
        root->value = smallest->value;
        root->right = delete_value(root->right, smallest->value);
    }
    return root;
}`},

{id:'coin-change',title:'Fewest coins',difficulty:7,tags:['dynamic programming','algorithms'],
 task:'<p>Return the fewest coins needed to make <code>amount</code> from the given coin values (you have as many of each as you like), or −1 if it can’t be done. Always taking the biggest coin doesn’t always work: with coins {1, 3, 4}, 6 is best made as 3 + 3.</p>',
 starter:stub('int fewest_coins(const int coins[], int coin_count, int amount)'),
 tests:c`
CHECK("{1, 3, 4}, 6", fewest_coins((int[]){1, 3, 4}, 3, 6), 2);
CHECK("{1, 2, 5}, 11", fewest_coins((int[]){1, 2, 5}, 3, 11), 3);
CHECK("{2}, 3", fewest_coins((int[]){2}, 1, 3), -1);
HIDDEN();
CHECK("amount 0", fewest_coins((int[]){1, 2}, 2, 0), 0);
CHECK("{186, 419, 83, 408}, 6249", fewest_coins((int[]){186, 419, 83, 408}, 4, 6249), 20);
CHECK("{5, 10}, 3", fewest_coins((int[]){5, 10}, 2, 3), -1);
CHECK("{1, 5, 10, 25, 50, 100, 200}, 9999", fewest_coins((int[]){1, 5, 10, 25, 50, 100, 200}, 7, 9999), 58);
CHECK("{7, 3}, 100000", fewest_coins((int[]){7, 3}, 2, 100000), 14288);
CHECK_NO_LEAKS("no leaks");`,
 hints:['Work out the best answer for every amount from 0 up to <code>amount</code>, in an array <code>best</code> (on the heap: it can be big). <code>best[0]</code> is 0.','For each amount a, try every coin c ≤ a: if <code>best[a - c]</code> is possible, <code>best[a - c] + 1</code> is a candidate for <code>best[a]</code>.','Use −1 (or a huge number) to mean “impossible”, and remember to free the array.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>

int fewest_coins(const int coins[], int coin_count, int amount) {
    int *best = malloc((amount + 1) * sizeof(int));
    if (best == NULL) {
        return -1;
    }
    best[0] = 0;
    for (int total = 1; total <= amount; total++) {
        best[total] = -1;
        for (int i = 0; i < coin_count; i++) {
            int coin = coins[i];
            if (coin <= total && best[total - coin] != -1) {
                int candidate = best[total - coin] + 1;
                if (best[total] == -1 || candidate < best[total]) {
                    best[total] = candidate;
                }
            }
        }
    }
    int answer = best[amount];
    free(best);
    return answer;
}`},

{id:'count-islands',title:'Count the islands',difficulty:7,tags:['algorithms','recursion','arrays'],
 task:'<p>A map is a grid of <code>\'#\'</code> (land) and <code>\'.\'</code> (water). An island is a group of land squares joined up, down, left or right (not diagonally). Return how many islands there are. You may change the grid.</p><pre>##..#\n#...#\n..#..   → 3 islands\n.....</pre>',
 starter:stub('int count_islands(int rows, int columns, char grid[rows][columns])'),
 tests:c`
char map[4][5] = {
    {'#', '#', '.', '.', '#'},
    {'#', '.', '.', '.', '#'},
    {'.', '.', '#', '.', '.'},
    {'.', '.', '.', '.', '.'}};
CHECK("the example", count_islands(4, 5, map), 3);
HIDDEN();
char diagonal[3][3] = {{'#', '.', '#'}, {'.', '#', '.'}, {'#', '.', '#'}};
CHECK("diagonals don't join", count_islands(3, 3, diagonal), 5);
char water[2][2] = {{'.', '.'}, {'.', '.'}};
CHECK("all water", count_islands(2, 2, water), 0);
char land[3][4] = {{'#', '#', '#', '#'}, {'#', '#', '#', '#'}, {'#', '#', '#', '#'}};
CHECK("all land", count_islands(3, 4, land), 1);
char ring[5][5] = {
    {'#', '#', '#', '#', '#'},
    {'#', '.', '.', '.', '#'},
    {'#', '.', '#', '.', '#'},
    {'#', '.', '.', '.', '#'},
    {'#', '#', '#', '#', '#'}};
CHECK("an island in a lake", count_islands(5, 5, ring), 2);
char snake[3][5] = {{'#', '#', '#', '#', '#'}, {'.', '.', '.', '.', '#'}, {'#', '#', '#', '#', '#'}};
CHECK("a snake", count_islands(3, 5, snake), 1);
{
    char big[60][60];
    for (int r = 0; r < 60; r++) for (int c = 0; c < 60; c++) big[r][c] = (r % 3 == 2 || c % 3 == 2) ? '.' : '#';
    CHECK("400 small islands", count_islands(60, 60, big), 400);
}`,
 hints:['Scan every square. When you find land, count a new island and then “sink” the whole island so it isn’t counted again.','Sinking is a recursive <b>flood fill</b>: if (r, c) is on the grid and is land, set it to water and flood fill its four neighbours.'],
 solution:c`
#include <stdio.h>

void sink(int rows, int columns, char grid[rows][columns], int r, int c) {
    if (r < 0 || r >= rows || c < 0 || c >= columns || grid[r][c] != '#') {
        return;
    }
    grid[r][c] = '.';
    sink(rows, columns, grid, r + 1, c);
    sink(rows, columns, grid, r - 1, c);
    sink(rows, columns, grid, r, c + 1);
    sink(rows, columns, grid, r, c - 1);
}

int count_islands(int rows, int columns, char grid[rows][columns]) {
    int islands = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < columns; c++) {
            if (grid[r][c] == '#') {
                islands++;
                sink(rows, columns, grid, r, c);
            }
        }
    }
    return islands;
}`},

{id:'longest-unique',title:'Longest run without repeats',difficulty:7,tags:['strings','algorithms'],
 task:'<p>Return the length of the longest stretch of the text in which no character appears twice. It must be fast: the tests include text 100,000 characters long.</p><pre>"abcabcbb" → 3   ("abc")\n"pwwkew"   → 3   ("wke")</pre>',
 starter:stub('int longest_unique_run(const char *text)'),
 tests:c`
CHECK("\"abcabcbb\"", longest_unique_run("abcabcbb"), 3);
CHECK("\"pwwkew\"", longest_unique_run("pwwkew"), 3);
CHECK("\"bbbb\"", longest_unique_run("bbbb"), 1);
HIDDEN();
CHECK("\"\"", longest_unique_run(""), 0);
CHECK("\"abcdef\"", longest_unique_run("abcdef"), 6);
CHECK("\"abba\"", longest_unique_run("abba"), 2);
CHECK("\"dvdf\"", longest_unique_run("dvdf"), 3);
CHECK("\"The quick brown fox\"", longest_unique_run("The quick brown fox"), 11);
{
    char *long_text = malloc(100001);
    for (int i = 0; i < 100000; i++) long_text[i] = (char)('a' + (i * 7) % 26);
    long_text[100000] = '\0';
    CHECK("100,000 characters", longest_unique_run(long_text), 26);
    free(long_text);
}`,
 hints:['Use a “sliding window”: a start index, and an array <code>last_seen[256]</code> holding the last index where each character appeared (−1 for never).','For each position i, if the character was last seen at or after <code>start</code>, move <code>start</code> to just after that. The window <code>start..i</code> has no repeats.','Index the array with <code>(unsigned char)text[i]</code> so characters above 127 can’t give a negative index.'],
 solution:c`
#include <stdio.h>

int longest_unique_run(const char *text) {
    int last_seen[256];
    for (int i = 0; i < 256; i++) {
        last_seen[i] = -1;
    }
    int start = 0, best = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        unsigned char letter = (unsigned char)text[i];
        if (last_seen[letter] >= start) {
            start = last_seen[letter] + 1;
        }
        last_seen[letter] = i;
        if (i - start + 1 > best) {
            best = i - start + 1;
        }
    }
    return best;
}`},

{id:'rpn',title:'Reverse Polish calculator',difficulty:7,tags:['data structures','strings'],
 task:'<p>In Reverse Polish Notation the operator comes after its two numbers, so no brackets are needed: <code>3 4 + 2 *</code> means (3 + 4) × 2. Evaluate an expression of numbers (which may be decimals) and <code>+ - * /</code>, separated by spaces. Store the answer through <code>result</code> and return true, or return false if the expression is invalid (too few numbers for an operator, numbers left over, or an unknown symbol).</p>',
 starter:stub('bool evaluate_rpn(const char *expression, double *result)'),
 tests:c`
double answer = 0;
CHECK_TRUE("\"3 4 + 2 *\" is valid", evaluate_rpn("3 4 + 2 *", &answer));
CHECK("\"3 4 + 2 *\"", answer, 14.0);
CHECK_TRUE("\"5 1 2 + 4 * + 3 -\" is valid", evaluate_rpn("5 1 2 + 4 * + 3 -", &answer));
CHECK("\"5 1 2 + 4 * + 3 -\"", answer, 14.0);
CHECK_FALSE("\"1 +\"", evaluate_rpn("1 +", &answer));
HIDDEN();
CHECK_TRUE("one number", evaluate_rpn("42", &answer));
CHECK("\"42\"", answer, 42.0);
CHECK_TRUE("decimals", evaluate_rpn("2.5 0.5 /", &answer));
CHECK("\"2.5 0.5 /\"", answer, 5.0);
CHECK_TRUE("negative numbers", evaluate_rpn("-3 4 *", &answer));
CHECK("\"-3 4 *\"", answer, -12.0);
CHECK_TRUE("subtraction order", evaluate_rpn("10 4 -", &answer));
CHECK("\"10 4 -\"", answer, 6.0);
CHECK_TRUE("extra spaces", evaluate_rpn("  1   2 +  ", &answer));
CHECK("\"  1   2 +  \"", answer, 3.0);
CHECK_FALSE("numbers left over", evaluate_rpn("1 2 3 +", &answer));
CHECK_FALSE("empty", evaluate_rpn("", &answer));
CHECK_FALSE("unknown symbol", evaluate_rpn("2 3 ^", &answer));`,
 hints:['Use an array of doubles as a stack. Walk along the string with a pointer: skip spaces, then count the length of the next token (up to a space or the end).','If a token is one of <code>+ - * /</code> on its own, pop two values (the second popped is the left-hand one), apply it and push the answer. Otherwise use <code>strtod</code> to read a number, and check it used the whole token.','At the end there must be exactly one value on the stack.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

bool evaluate_rpn(const char *expression, double *result) {
    double stack[100];
    int count = 0;
    const char *position = expression;
    while (*position != '\0') {
        if (*position == ' ') {
            position++;
            continue;
        }
        int length = 0;
        while (position[length] != '\0' && position[length] != ' ') {
            length++;
        }
        if (length == 1 && strchr("+-*/", position[0]) != NULL) {
            if (count < 2) {
                return false;
            }
            double right = stack[--count];
            double left = stack[--count];
            switch (position[0]) {
                case '+': stack[count++] = left + right; break;
                case '-': stack[count++] = left - right; break;
                case '*': stack[count++] = left * right; break;
                default: stack[count++] = left / right; break;
            }
        } else {
            char *end;
            double value = strtod(position, &end);
            if (end != position + length || count == 100) {
                return false;
            }
            stack[count++] = value;
        }
        position += length;
    }
    if (count != 1) {
        return false;
    }
    *result = stack[0];
    return true;
}`},

{id:'permutations',title:'Permutations',difficulty:7,tags:['recursion','strings','input'],mode:'program',sampleInput:'cab',
 task:'<p>Read a word of up to 8 different letters and print every arrangement of its letters, one per line, in alphabetical order. For <code>cab</code>:</p><pre>abc\nacb\nbac\nbca\ncab\ncba</pre>',
 starter:program(['string.h','stdlib.h','stdbool.h'],'    char word[10];\n    scanf("%9s", word);\n\n'),
 tests:[
  ['cab','cab\n','abc\nacb\nbac\nbca\ncab\ncba'],
  ['one letter','x\n','x'],
  ['two letters','ba\n','ab\nba',true],
  ['four letters','dcba\n','abcd\nabdc\nacbd\nacdb\nadbc\nadcb\nbacd\nbadc\nbcad\nbcda\nbdac\nbdca\ncabd\ncadb\ncbad\ncbda\ncdab\ncdba\ndabc\ndacb\ndbac\ndbca\ndcab\ndcba',true]
 ],
 hints:['Sort the letters first (qsort with a char comparator), so the arrangements come out in alphabetical order.','Recursively build the arrangement one position at a time. Keep a <code>bool used[]</code> array; at each position try every unused letter in order, mark it used, recurse, then unmark it.','When every position is filled, print the arrangement.'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <stdbool.h>

int compare_chars(const void *first, const void *second) {
    return *(const char *)first - *(const char *)second;
}

void arrange(const char *letters, int length, bool used[], char current[], int position) {
    if (position == length) {
        current[length] = '\0';
        printf("%s\n", current);
        return;
    }
    for (int i = 0; i < length; i++) {
        if (!used[i]) {
            used[i] = true;
            current[position] = letters[i];
            arrange(letters, length, used, current, position + 1);
            used[i] = false;
        }
    }
}

int main(void) {
    char word[10];
    scanf("%9s", word);
    int length = (int)strlen(word);
    qsort(word, length, 1, compare_chars);
    bool used[10] = {false};
    char current[10];
    arrange(word, length, used, current, 0);
    return 0;
}`},

{id:'number-words',title:'Numbers in words',difficulty:7,tags:['strings','recursion'],
 task:'<p>Write a number from 0 to 999,999 in British English words, putting “and” before the tens and units when there are hundreds or thousands in front of them, and hyphens in numbers like forty-two.</p><pre>0      → "zero"\n42     → "forty-two"\n105    → "one hundred and five"\n1001   → "one thousand and one"\n999999 → "nine hundred and ninety-nine thousand nine hundred and ninety-nine"</pre>',
 starter:stub('void number_to_words(int number, char result[])'),
 tests:c`
char text[200];
number_to_words(0, text);
CHECK("0", text, "zero");
number_to_words(42, text);
CHECK("42", text, "forty-two");
number_to_words(105, text);
CHECK("105", text, "one hundred and five");
number_to_words(1001, text);
CHECK("1001", text, "one thousand and one");
HIDDEN();
number_to_words(13, text);
CHECK("13", text, "thirteen");
number_to_words(70, text);
CHECK("70", text, "seventy");
number_to_words(300, text);
CHECK("300", text, "three hundred");
number_to_words(1000, text);
CHECK("1000", text, "one thousand");
number_to_words(2024, text);
CHECK("2024", text, "two thousand and twenty-four");
number_to_words(12345, text);
CHECK("12345", text, "twelve thousand three hundred and forty-five");
number_to_words(100100, text);
CHECK("100100", text, "one hundred thousand one hundred");
number_to_words(999999, text);
CHECK("999999", text, "nine hundred and ninety-nine thousand nine hundred and ninety-nine");`,
 hints:['Write a helper for 1–999 that appends words to the result: “X hundred”, then “and”, then the tens and units.','Numbers below 20 need a lookup table (they’re irregular). Above that, it’s a tens word, plus “-” and a units word if there are units.','For the full number: the thousands part (via the helper) + “ thousand”, then the rest. If there are thousands and the rest is below 100 but not 0, put “ and ” before it.'],
 solution:c`
#include <stdio.h>
#include <string.h>

const char *SMALL[] = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"};
const char *TENS[] = {"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"};

void below_hundred(int number, char result[]) {
    if (number < 20) {
        strcat(result, SMALL[number]);
        return;
    }
    strcat(result, TENS[number / 10]);
    if (number % 10 != 0) {
        strcat(result, "-");
        strcat(result, SMALL[number % 10]);
    }
}

void below_thousand(int number, char result[]) {
    if (number >= 100) {
        strcat(result, SMALL[number / 100]);
        strcat(result, " hundred");
        if (number % 100 != 0) {
            strcat(result, " and ");
        }
    }
    if (number % 100 != 0 || number < 100) {
        below_hundred(number % 100, result);
    }
}

void number_to_words(int number, char result[]) {
    result[0] = '\0';
    if (number == 0) {
        strcpy(result, "zero");
        return;
    }
    int thousands = number / 1000;
    int rest = number % 1000;
    if (thousands > 0) {
        below_thousand(thousands, result);
        strcat(result, " thousand");
        if (rest > 0) {
            strcat(result, rest < 100 ? " and " : " ");
        }
    }
    if (rest > 0) {
        below_thousand(rest, result);
    }
}`},

{id:'deque',title:'Double-ended queue',difficulty:7,tags:['data structures','memory','pointers'],
 task:'<p>A deque lets you add and remove at both ends. Build one as a <b>doubly linked list</b> (each node points to the one before and after it) using the types in the starter code. Every node must be freed when it’s removed.</p><ul><li><code>void deque_init(Deque *deque)</code></li><li><code>bool push_front(Deque *deque, int value)</code> and <code>bool push_back(Deque *deque, int value)</code>: false if memory runs out.</li><li><code>bool pop_front(Deque *deque, int *value)</code> and <code>bool pop_back(Deque *deque, int *value)</code>: false if empty.</li><li><code>void deque_free(Deque *deque)</code> frees every node.</li></ul>',
 starter:stubWith([],'typedef struct DequeNode {\n    int value;\n    struct DequeNode *previous;\n    struct DequeNode *next;\n} DequeNode;\n\ntypedef struct {\n    DequeNode *front;\n    DequeNode *back;\n    int count;\n} Deque;','void deque_init(Deque *deque)','bool push_front(Deque *deque, int value)','bool push_back(Deque *deque, int value)','bool pop_front(Deque *deque, int *value)','bool pop_back(Deque *deque, int *value)','void deque_free(Deque *deque)'),
 tests:c`
Deque deque;
deque_init(&deque);
int value = 0;
CHECK_FALSE("pop_front when empty", pop_front(&deque, &value));
push_back(&deque, 2);
push_back(&deque, 3);
push_front(&deque, 1);
CHECK("count", deque.count, 3);
pop_front(&deque, &value);
CHECK("pop_front", value, 1);
pop_back(&deque, &value);
CHECK("pop_back", value, 3);
pop_back(&deque, &value);
CHECK("the last value", value, 2);
CHECK_TRUE("front is NULL when empty", deque.front == NULL);
CHECK_TRUE("back is NULL when empty", deque.back == NULL);
CHECK_NO_LEAKS("popped nodes are freed");
HIDDEN();
{
    Deque d;
    deque_init(&d);
    for (int i = 0; i < 100; i++) { push_back(&d, i); push_front(&d, -i); }
    CHECK("count after 200 pushes", d.count, 200);
    int front_value, back_value;
    pop_front(&d, &front_value);
    pop_back(&d, &back_value);
    CHECK("front", front_value, -99);
    CHECK("back", back_value, 99);
    CHECK_TRUE("links are consistent", d.front->previous == NULL && d.back->next == NULL && d.front->next->previous == d.front);
    deque_free(&d);
    CHECK_NO_LEAKS("deque_free frees everything");
    deque_init(&d);
    push_front(&d, 7);
    CHECK_TRUE("one node is both front and back", d.front == d.back);
    pop_back(&d, &value);
    CHECK("pop_back of the only node", value, 7);
    CHECK_FALSE("pop_back when empty", pop_back(&d, &value));
    deque_free(&d);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['push_back: make a node with <code>previous = deque-&gt;back</code> and <code>next = NULL</code>. If the deque was empty, it becomes the front too; otherwise the old back’s <code>next</code> points to it.','pop_front: save the front node and its value, move <code>front</code> to its <code>next</code>, and fix the new front’s <code>previous</code> (or set <code>back</code> to NULL if the deque is now empty). Then free the node.','The back operations mirror the front ones with previous and next swapped.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct DequeNode {
    int value;
    struct DequeNode *previous;
    struct DequeNode *next;
} DequeNode;

typedef struct {
    DequeNode *front;
    DequeNode *back;
    int count;
} Deque;

void deque_init(Deque *deque) {
    deque->front = NULL;
    deque->back = NULL;
    deque->count = 0;
}

bool push_front(Deque *deque, int value) {
    DequeNode *node = malloc(sizeof(DequeNode));
    if (node == NULL) {
        return false;
    }
    node->value = value;
    node->previous = NULL;
    node->next = deque->front;
    if (deque->front != NULL) {
        deque->front->previous = node;
    } else {
        deque->back = node;
    }
    deque->front = node;
    deque->count++;
    return true;
}

bool push_back(Deque *deque, int value) {
    DequeNode *node = malloc(sizeof(DequeNode));
    if (node == NULL) {
        return false;
    }
    node->value = value;
    node->next = NULL;
    node->previous = deque->back;
    if (deque->back != NULL) {
        deque->back->next = node;
    } else {
        deque->front = node;
    }
    deque->back = node;
    deque->count++;
    return true;
}

bool pop_front(Deque *deque, int *value) {
    DequeNode *node = deque->front;
    if (node == NULL) {
        return false;
    }
    *value = node->value;
    deque->front = node->next;
    if (deque->front != NULL) {
        deque->front->previous = NULL;
    } else {
        deque->back = NULL;
    }
    free(node);
    deque->count--;
    return true;
}

bool pop_back(Deque *deque, int *value) {
    DequeNode *node = deque->back;
    if (node == NULL) {
        return false;
    }
    *value = node->value;
    deque->back = node->previous;
    if (deque->back != NULL) {
        deque->back->next = NULL;
    } else {
        deque->front = NULL;
    }
    free(node);
    deque->count--;
    return true;
}

void deque_free(Deque *deque) {
    DequeNode *node = deque->front;
    while (node != NULL) {
        DequeNode *next = node->next;
        free(node);
        node = next;
    }
    deque_init(deque);
}`},

{id:'bowling',title:'Ten-pin bowling score',difficulty:7,tags:['algorithms','arrays'],
 task:'<p>Score a complete game of ten-pin bowling from the list of pins knocked down by each roll.</p><ul><li>A game has 10 frames. In each frame you roll until all 10 pins are down or you’ve rolled twice.</li><li>A <b>strike</b> (10 pins with the first roll) scores 10 plus the next two rolls.</li><li>A <b>spare</b> (10 pins with two rolls) scores 10 plus the next roll.</li><li>Otherwise the frame scores the pins knocked down.</li><li>A strike or spare in the 10th frame earns the extra rolls needed for its bonus.</li></ul><pre>12 strikes → 300\n21 rolls of 5 → 150</pre>',
 starter:stub('int bowling_score(const int rolls[], int count)'),
 tests:c`
int perfect[12] = {10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10};
CHECK("a perfect game", bowling_score(perfect, 12), 300);
int fives[21] = {5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5};
CHECK("all spares of 5", bowling_score(fives, 21), 150);
HIDDEN();
int gutter[20] = {0};
CHECK("a gutter game", bowling_score(gutter, 20), 0);
int ones[20] = {1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1};
CHECK("all ones", bowling_score(ones, 20), 20);
int one_spare[20] = {5, 5, 3, 0};
CHECK("one spare", bowling_score(one_spare, 20), 16);
int one_strike[19] = {10, 3, 4};
CHECK("one strike", bowling_score(one_strike, 19), 24);
int example[] = {10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1};
CHECK("a real game", bowling_score(example, 17), 167);
int tenth_spare[21] = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 3, 10};
CHECK("a spare in the 10th frame", bowling_score(tenth_spare, 21), 20);`,
 hints:['Walk through the rolls with an index, one frame at a time, for exactly 10 frames.','Strike: add <code>10 + rolls[i + 1] + rolls[i + 2]</code> and move on 1 roll. Spare: add <code>10 + rolls[i + 2]</code> and move on 2. Otherwise add the two rolls and move on 2.','Because you stop after frame 10, the bonus rolls at the end are only ever used as bonuses.'],
 solution:c`
#include <stdio.h>

int bowling_score(const int rolls[], int count) {
    int score = 0;
    int i = 0;
    for (int frame = 0; frame < 10 && i < count; frame++) {
        if (rolls[i] == 10) {
            score += 10 + rolls[i + 1] + rolls[i + 2];
            i += 1;
        } else if (rolls[i] + rolls[i + 1] == 10) {
            score += 10 + rolls[i + 2];
            i += 2;
        } else {
            score += rolls[i] + rolls[i + 1];
            i += 2;
        }
    }
    return score;
}`},

{id:'dijkstra',title:'Shortest journey (Dijkstra)',difficulty:8,tags:['algorithms','graphs','arrays'],
 task:'<p>Towns are numbered 0 to <code>count − 1</code>. <code>roads[a][b]</code> is the length of the road from town a to town b, or 0 if there isn’t one (roads may be one-way). Use <b>Dijkstra’s algorithm</b> to return the length of the shortest journey from <code>start</code> to <code>end</code>, or −1 if you can’t get there.</p>',
 starter:stub('int shortest_distance(int count, int roads[count][count], int start, int end)'),
 tests:c`
int roads[5][5] = {
    {0, 4, 1, 0, 0},
    {4, 0, 2, 1, 0},
    {1, 2, 0, 5, 0},
    {0, 1, 5, 0, 3},
    {0, 0, 0, 3, 0}};
CHECK("0 to 4", shortest_distance(5, roads, 0, 4), 7);
CHECK("0 to 1 (going via 2 is shorter)", shortest_distance(5, roads, 0, 1), 3);
CHECK("0 to 0", shortest_distance(5, roads, 0, 0), 0);
HIDDEN();
CHECK("4 to 0", shortest_distance(5, roads, 4, 0), 7);
CHECK("0 to 3", shortest_distance(5, roads, 0, 3), 4);
int one_way[3][3] = {{0, 5, 0}, {0, 0, 5}, {1, 0, 0}};
CHECK("one-way roads: 0 to 2", shortest_distance(3, one_way, 0, 2), 10);
CHECK("one-way roads: 2 to 1", shortest_distance(3, one_way, 2, 1), 6);
int islands[4][4] = {{0, 2, 0, 0}, {2, 0, 0, 0}, {0, 0, 0, 2}, {0, 0, 2, 0}};
CHECK("no way across", shortest_distance(4, islands, 0, 3), -1);
{
    int ring[40][40] = {{0}};
    for (int i = 0; i < 40; i++) {
        ring[i][(i + 1) % 40] = 1;
        ring[(i + 1) % 40][i] = 1;
    }
    ring[0][30] = 3;
    ring[30][0] = 3;
    CHECK("a ring with a shortcut: 0 to 20", shortest_distance(40, ring, 0, 20), 13);
    CHECK("a ring with a shortcut: 0 to 35", shortest_distance(40, ring, 0, 35), 5);
    CHECK("a ring with a shortcut: 5 to 25", shortest_distance(40, ring, 5, 25), 13);
}`,
 hints:['Keep two arrays: <code>distance[]</code> (best known distance to each town, starting at a huge value like <code>INT_MAX</code> from <code>&lt;limits.h&gt;</code>, or −1 for “unknown”) and <code>bool done[]</code>.','Set <code>distance[start] = 0</code>. Repeatedly pick the town that isn’t done with the smallest known distance, mark it done, and for each road out of it see if going that way gives a shorter distance to the neighbour.','Stop when there’s no reachable town left that isn’t done. Then <code>distance[end]</code> is the answer (or −1 if it was never reached).'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int shortest_distance(int count, int roads[count][count], int start, int end) {
    int distance[count];
    bool done[count];
    for (int town = 0; town < count; town++) {
        distance[town] = -1;
        done[town] = false;
    }
    distance[start] = 0;
    while (true) {
        int nearest = -1;
        for (int town = 0; town < count; town++) {
            if (!done[town] && distance[town] != -1 && (nearest == -1 || distance[town] < distance[nearest])) {
                nearest = town;
            }
        }
        if (nearest == -1) {
            break;
        }
        done[nearest] = true;
        for (int next = 0; next < count; next++) {
            if (roads[nearest][next] > 0) {
                int through_here = distance[nearest] + roads[nearest][next];
                if (distance[next] == -1 || through_here < distance[next]) {
                    distance[next] = through_here;
                }
            }
        }
    }
    return distance[end];
}`},

{id:'maze-bfs',title:'Escape the maze',difficulty:8,tags:['algorithms','graphs','data structures'],
 task:'<p>A maze is given as an array of strings, all the same length. <code>S</code> is the start, <code>E</code> is the exit, <code>#</code> is a wall and <code>.</code> is open floor. Moving one square up, down, left or right is one step. Return the fewest steps from S to E, or −1 if there’s no way out.</p><pre>S.#\n..#     → 4\n#.E</pre>',
 starter:stub('int shortest_route(int rows, const char *maze[])'),
 tests:c`
const char *small[] = {"S.#", "..#", "#.E"};
CHECK("the small maze", shortest_route(3, small), 4);
const char *example[] = {
    "S.#.....",
    "..#.##.#",
    "#...#..#",
    "##.##.#.",
    "....#..E"};
CHECK("a bigger maze", shortest_route(5, example), 17);
HIDDEN();
const char *walled[] = {"S.#..", "..#..", "###..", "....E"};
CHECK("no way out", shortest_route(4, walled), -1);
const char *open[] = {"S.........", "..........", "..........", ".........E"};
CHECK("an open room", shortest_route(4, open), 12);
const char *spiral[] = {
    "S#########",
    ".#.......#",
    ".#.#####.#",
    ".#.#...#.#",
    ".#.#.#.#.#",
    ".#.#E#.#.#",
    ".#.###.#.#",
    ".#.....#.#",
    ".#######.#",
    ".........."};
CHECK("a spiral", shortest_route(10, spiral), 49);
{
    char grid[30][31];
    const char *big[30];
    for (int r = 0; r < 30; r++) {
        for (int c = 0; c < 30; c++) {
            grid[r][c] = (r % 4 == 1 && c != (r % 8 == 1 ? 0 : 29)) ? '#' : '.';
        }
        grid[r][30] = '\0';
        big[r] = grid[r];
    }
    grid[0][0] = 'S';
    grid[29][29] = 'E';
    CHECK("a 30 × 30 zig-zag", shortest_route(30, big), 232);
}`,
 hints:['This needs a <b>breadth-first search</b>: it explores every square 1 step away, then every square 2 steps away, and so on, so the first time it reaches E is the shortest route.','Use an array as a queue of squares (store <code>row * columns + column</code>), and a <code>distance</code> array for each square, −1 meaning “not visited yet”.','Take a square from the front of the queue; if it’s E, return its distance. Otherwise, for each open, unvisited neighbour, set its distance to one more and add it to the back of the queue.'],
 solution:c`
#include <stdio.h>
#include <string.h>

int shortest_route(int rows, const char *maze[]) {
    int columns = (int)strlen(maze[0]);
    int distance[rows * columns];
    int queue[rows * columns];
    int front = 0, back = 0;
    for (int i = 0; i < rows * columns; i++) {
        distance[i] = -1;
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < columns; c++) {
            if (maze[r][c] == 'S') {
                distance[r * columns + c] = 0;
                queue[back++] = r * columns + c;
            }
        }
    }
    int row_steps[] = {1, -1, 0, 0};
    int column_steps[] = {0, 0, 1, -1};
    while (front < back) {
        int square = queue[front++];
        int r = square / columns, c = square % columns;
        if (maze[r][c] == 'E') {
            return distance[square];
        }
        for (int direction = 0; direction < 4; direction++) {
            int next_row = r + row_steps[direction];
            int next_column = c + column_steps[direction];
            if (next_row < 0 || next_row >= rows || next_column < 0 || next_column >= columns) {
                continue;
            }
            int next = next_row * columns + next_column;
            if (maze[next_row][next_column] != '#' && distance[next] == -1) {
                distance[next] = distance[square] + 1;
                queue[back++] = next;
            }
        }
    }
    return -1;
}`},

{id:'edit-distance',title:'Edit distance',difficulty:8,tags:['algorithms','strings','dynamic programming'],
 task:'<p>The <b>edit distance</b> between two words is the fewest single-character insertions, deletions and replacements needed to turn one into the other. Return it. It must handle strings hundreds of characters long.</p><pre>"kitten" → "sitting"  3   (k→s, e→i, add g)\n"flaw"   → "lawn"     2</pre>',
 starter:stub('int edit_distance(const char *from, const char *to)'),
 tests:c`
CHECK("kitten → sitting", edit_distance("kitten", "sitting"), 3);
CHECK("flaw → lawn", edit_distance("flaw", "lawn"), 2);
CHECK("same → same", edit_distance("same", "same"), 0);
HIDDEN();
CHECK("\"\" → abc", edit_distance("", "abc"), 3);
CHECK("abc → \"\"", edit_distance("abc", ""), 3);
CHECK("intention → execution", edit_distance("intention", "execution"), 5);
CHECK("sunday → saturday", edit_distance("sunday", "saturday"), 3);
{
    char first[301], second[251];
    for (int i = 0; i < 300; i++) first[i] = (char)('a' + (i * 7) % 26);
    first[300] = '\0';
    for (int i = 0; i < 250; i++) second[i] = (char)('a' + (i * 11) % 26);
    second[250] = '\0';
    CHECK("300 and 250 characters", edit_distance(first, second), 275);
}`,
 hints:['Let <code>d[i][j]</code> be the edit distance between the first i characters of <code>from</code> and the first j characters of <code>to</code>. <code>d[i][0] = i</code> and <code>d[0][j] = j</code>.','Otherwise <code>d[i][j]</code> is the smallest of <code>d[i-1][j] + 1</code> (delete), <code>d[i][j-1] + 1</code> (insert) and <code>d[i-1][j-1]</code> plus 1 if the characters differ (replace or keep).','You only ever need the previous row, so two rows of <code>strlen(to) + 1</code> ints are enough.'],
 solution:c`
#include <stdio.h>
#include <string.h>

int smallest(int a, int b, int c) {
    int result = a < b ? a : b;
    return result < c ? result : c;
}

int edit_distance(const char *from, const char *to) {
    int from_length = (int)strlen(from);
    int to_length = (int)strlen(to);
    int previous[to_length + 1];
    int current[to_length + 1];
    for (int j = 0; j <= to_length; j++) {
        previous[j] = j;
    }
    for (int i = 1; i <= from_length; i++) {
        current[0] = i;
        for (int j = 1; j <= to_length; j++) {
            int replace_cost = from[i - 1] == to[j - 1] ? 0 : 1;
            current[j] = smallest(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + replace_cost);
        }
        for (int j = 0; j <= to_length; j++) {
            previous[j] = current[j];
        }
    }
    return previous[to_length];
}`},

{id:'knapsack',title:'Pack the knapsack',difficulty:8,tags:['algorithms','arrays','dynamic programming'],
 task:'<p>You have a bag that can carry a total weight of <code>capacity</code>. Item i weighs <code>weights[i]</code> and is worth <code>values[i]</code>; you can take each item at most once. Return the greatest total value you can carry. (Being greedy doesn’t work: try weights 6, 5, 5 worth 30, 20, 20 with capacity 10.)</p>',
 starter:stub('int best_value(int capacity, int count, const int weights[], const int values[])'),
 tests:c`
int weights[] = {1, 3, 4, 5};
int values[] = {1, 4, 5, 7};
CHECK("capacity 7", best_value(7, 4, weights, values), 9);
int trap_weights[] = {6, 5, 5};
int trap_values[] = {30, 20, 20};
CHECK("greed doesn't work", best_value(10, 3, trap_weights, trap_values), 40);
HIDDEN();
int weights_2[] = {5, 4, 6, 3};
int values_2[] = {10, 40, 30, 50};
CHECK("capacity 10", best_value(10, 4, weights_2, values_2), 90);
int heavy[] = {4, 5};
int heavy_values[] = {10, 20};
CHECK("nothing fits", best_value(3, 2, heavy, heavy_values), 0);
CHECK("no items", best_value(10, 0, heavy, heavy_values), 0);
CHECK("everything fits", best_value(100, 4, weights, values), 17);
{
    int many_weights[50], many_values[50];
    for (int i = 0; i < 50; i++) {
        many_weights[i] = (i * 37) % 23 + 1;
        many_values[i] = (i * 53) % 41 + 1;
    }
    CHECK("50 items, capacity 200", best_value(200, 50, many_weights, many_values), 675);
}`,
 hints:['Trying every combination of 50 items is 2⁵⁰ possibilities: far too many. Use <b>dynamic programming</b> instead.','Let <code>best[c]</code> be the best value with capacity c using the items considered so far, starting all 0.','For each item, go through c from <code>capacity</code> down to the item’s weight: <code>best[c] = max(best[c], best[c - weight] + value)</code>. Going downwards means each item is only used once.'],
 solution:c`
#include <stdio.h>

int best_value(int capacity, int count, const int weights[], const int values[]) {
    int best[capacity + 1];
    for (int c = 0; c <= capacity; c++) {
        best[c] = 0;
    }
    for (int item = 0; item < count; item++) {
        for (int c = capacity; c >= weights[item]; c--) {
            int with_item = best[c - weights[item]] + values[item];
            if (with_item > best[c]) {
                best[c] = with_item;
            }
        }
    }
    return best[capacity];
}`},

{id:'n-queens',title:'N queens',difficulty:8,tags:['recursion','algorithms'],
 task:'<p>In how many ways can you place n chess queens on an n × n board so that no two attack each other (no two share a row, column or diagonal)? Return the number of ways. For n = 8 the answer is 92.</p>',
 starter:stub('int count_queen_placements(int size)'),
 tests:c`
CHECK("n = 1", count_queen_placements(1), 1);
CHECK("n = 4", count_queen_placements(4), 2);
CHECK("n = 8", count_queen_placements(8), 92);
HIDDEN();
CHECK("n = 2", count_queen_placements(2), 0);
CHECK("n = 3", count_queen_placements(3), 0);
CHECK("n = 5", count_queen_placements(5), 10);
CHECK("n = 6", count_queen_placements(6), 4);
CHECK("n = 7", count_queen_placements(7), 40);`,
 hints:['There must be exactly one queen in each row, so place them row by row with a recursive function <code>place(row)</code>.','In each row, try every column. If no earlier queen is in that column or on either diagonal, place the queen there and recurse into the next row. When <code>row == size</code>, you’ve found one complete placement.','Two queens at (r1, c1) and (r2, c2) share a diagonal when <code>abs(r1 - r2) == abs(c1 - c2)</code>. Faster: keep <code>bool</code> arrays for used columns, <code>row + column</code> diagonals and <code>row - column + size</code> diagonals.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int place(int row, int size, bool column_used[], bool down_used[], bool up_used[]) {
    if (row == size) {
        return 1;
    }
    int ways = 0;
    for (int column = 0; column < size; column++) {
        int down = row + column;
        int up = row - column + size;
        if (!column_used[column] && !down_used[down] && !up_used[up]) {
            column_used[column] = down_used[down] = up_used[up] = true;
            ways += place(row + 1, size, column_used, down_used, up_used);
            column_used[column] = down_used[down] = up_used[up] = false;
        }
    }
    return ways;
}

int count_queen_placements(int size) {
    bool column_used[size];
    bool down_used[2 * size];
    bool up_used[2 * size + 1];
    for (int i = 0; i < size; i++) column_used[i] = false;
    for (int i = 0; i < 2 * size; i++) down_used[i] = false;
    for (int i = 0; i <= 2 * size; i++) up_used[i] = false;
    return place(0, size, column_used, down_used, up_used);
}`},

{id:'lru-cache',title:'LRU cache',difficulty:8,tags:['data structures','memory','structs'],
 task:'<p>A cache remembers a limited number of key → value pairs. When it’s full and a new key is added, it throws away the <b>least recently used</b> key (the one that was looked up or stored longest ago). Design the <code>LruCache</code> struct yourself and write:</p><ul><li><code>LruCache *cache_create(int capacity)</code></li><li><code>bool cache_get(LruCache *cache, int key, int *value)</code>: false if the key isn’t there. A successful get counts as a use.</li><li><code>void cache_put(LruCache *cache, int key, int value)</code>: adds or updates a key, which counts as a use.</li><li><code>void cache_free(LruCache *cache)</code></li></ul>',
 starter:stubWith([],'typedef struct {\n    int capacity;\n    // Add the fields you need here.\n} LruCache;','LruCache *cache_create(int capacity)','bool cache_get(LruCache *cache, int key, int *value)','void cache_put(LruCache *cache, int key, int value)','void cache_free(LruCache *cache)'),
 tests:c`
LruCache *cache = cache_create(2);
int value = 0;
cache_put(cache, 1, 100);
cache_put(cache, 2, 200);
CHECK_TRUE("get 1", cache_get(cache, 1, &value));
CHECK("the value for 1", value, 100);
cache_put(cache, 3, 300);
CHECK_FALSE("2 was least recently used, so it's gone", cache_get(cache, 2, &value));
cache_put(cache, 4, 400);
CHECK_FALSE("then 1 is gone", cache_get(cache, 1, &value));
CHECK_TRUE("3 is still there", cache_get(cache, 3, &value));
CHECK("the value for 3", value, 300);
cache_free(cache);
CHECK_NO_LEAKS("cache_free frees everything");
HIDDEN();
{
    LruCache *updates = cache_create(2);
    cache_put(updates, 1, 1);
    cache_put(updates, 2, 2);
    cache_put(updates, 1, 10);
    cache_put(updates, 3, 3);
    CHECK_TRUE("updating 1 counted as using it", cache_get(updates, 1, &value));
    CHECK("1 was updated", value, 10);
    CHECK_FALSE("so 2 was thrown away", cache_get(updates, 2, &value));
    cache_free(updates);
    LruCache *tiny = cache_create(1);
    cache_put(tiny, 5, 50);
    cache_put(tiny, 6, 60);
    CHECK_FALSE("capacity 1: 5 is gone", cache_get(tiny, 5, &value));
    CHECK_TRUE("capacity 1: 6 is there", cache_get(tiny, 6, &value));
    cache_free(tiny);
    LruCache *big = cache_create(100);
    for (int key = 0; key < 200; key++) cache_put(big, key, key * 2);
    CHECK_FALSE("key 99 was evicted", cache_get(big, 99, &value));
    bool all_there = true;
    for (int key = 100; key < 200; key++) {
        if (!cache_get(big, key, &value) || value != key * 2) all_there = false;
    }
    CHECK_TRUE("keys 100 to 199 are all there", all_there);
    cache_free(big);
    CHECK_NO_LEAKS("no leaks in the hidden tests");
}`,
 hints:['A simple design: arrays of <code>keys</code>, <code>values</code> and <code>last_used</code> (all malloc’d with the capacity), a <code>count</code>, and a <code>clock</code> that goes up by one every time the cache is used.','get and put first search for the key. If it’s found, update <code>last_used</code> to the clock (and the value, for put).','If put doesn’t find the key and the cache is full, overwrite the slot with the smallest <code>last_used</code>. (A real cache uses a hash table plus a doubly linked list so everything is O(1), which is a great extension.)'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct {
    int capacity;
    int count;
    int clock;
    int *keys;
    int *values;
    int *last_used;
} LruCache;

LruCache *cache_create(int capacity) {
    LruCache *cache = malloc(sizeof(LruCache));
    cache->capacity = capacity;
    cache->count = 0;
    cache->clock = 0;
    cache->keys = malloc(capacity * sizeof(int));
    cache->values = malloc(capacity * sizeof(int));
    cache->last_used = malloc(capacity * sizeof(int));
    return cache;
}

int find_slot(LruCache *cache, int key) {
    for (int slot = 0; slot < cache->count; slot++) {
        if (cache->keys[slot] == key) {
            return slot;
        }
    }
    return -1;
}

bool cache_get(LruCache *cache, int key, int *value) {
    int slot = find_slot(cache, key);
    if (slot == -1) {
        return false;
    }
    cache->last_used[slot] = ++cache->clock;
    *value = cache->values[slot];
    return true;
}

void cache_put(LruCache *cache, int key, int value) {
    int slot = find_slot(cache, key);
    if (slot == -1) {
        if (cache->count < cache->capacity) {
            slot = cache->count++;
        } else {
            slot = 0;
            for (int i = 1; i < cache->count; i++) {
                if (cache->last_used[i] < cache->last_used[slot]) {
                    slot = i;
                }
            }
        }
        cache->keys[slot] = key;
    }
    cache->values[slot] = value;
    cache->last_used[slot] = ++cache->clock;
}

void cache_free(LruCache *cache) {
    free(cache->keys);
    free(cache->values);
    free(cache->last_used);
    free(cache);
}`},

{id:'course-order',title:'Course order',difficulty:8,tags:['algorithms','graphs','arrays'],
 task:'<p>Courses are numbered 0 to <code>count − 1</code>. Each rule <code>{course, needs}</code> means you must finish course <code>needs</code> before starting <code>course</code>. Fill <code>order</code> with an order to take every course, choosing the <b>lowest-numbered</b> course you’re able to take at each step. Return false if it’s impossible (the rules go round in a circle).</p><pre>4 courses, rules {1,0} {2,0} {3,1} {3,2}  → 0, 1, 2, 3</pre>',
 starter:stub('bool course_order(int count, int rule_count, int rules[][2], int order[])'),
 tests:c`
int order[10];
int rules[4][2] = {{1, 0}, {2, 0}, {3, 1}, {3, 2}};
CHECK_TRUE("possible", course_order(4, 4, rules, order));
CHECK_INTS("the order", order, 4, "0, 1, 2, 3");
int backwards[1][2] = {{0, 1}};
course_order(2, 1, backwards, order);
CHECK_INTS("0 needs 1", order, 2, "1, 0");
int circle[2][2] = {{0, 1}, {1, 0}};
CHECK_FALSE("a circle", course_order(2, 2, circle, order));
HIDDEN();
CHECK_TRUE("no rules", course_order(3, 0, rules, order));
CHECK_INTS("no rules: in number order", order, 3, "0, 1, 2");
int six[6][2] = {{0, 5}, {1, 5}, {2, 4}, {4, 3}, {3, 1}, {0, 2}};
CHECK_TRUE("six courses", course_order(6, 6, six, order));
CHECK_INTS("six courses: the order", order, 6, "5, 1, 3, 4, 2, 0");
int chain[3][2] = {{0, 4}, {1, 0}, {2, 1}};
course_order(5, 3, chain, order);
CHECK_INTS("a chain", order, 5, "3, 4, 0, 1, 2");
int bigger_circle[4][2] = {{1, 0}, {2, 1}, {3, 2}, {1, 3}};
CHECK_FALSE("a circle of three", course_order(5, 4, bigger_circle, order));`,
 hints:['Keep <code>bool done[count]</code>. A course can be taken when it isn’t done and every rule for it has its <code>needs</code> course done.','Repeat <code>count</code> times: find the lowest-numbered course that can be taken, add it to <code>order</code> and mark it done. If there isn’t one, the rules must contain a circle, so return false.','This is a <b>topological sort</b>. A faster version counts each course’s unfinished prerequisites instead of rechecking every rule.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool can_take(int course, int rule_count, int rules[][2], const bool done[]) {
    if (done[course]) {
        return false;
    }
    for (int rule = 0; rule < rule_count; rule++) {
        if (rules[rule][0] == course && !done[rules[rule][1]]) {
            return false;
        }
    }
    return true;
}

bool course_order(int count, int rule_count, int rules[][2], int order[]) {
    bool done[count];
    for (int course = 0; course < count; course++) {
        done[course] = false;
    }
    for (int step = 0; step < count; step++) {
        int next = -1;
        for (int course = 0; course < count && next == -1; course++) {
            if (can_take(course, rule_count, rules, done)) {
                next = course;
            }
        }
        if (next == -1) {
            return false;
        }
        order[step] = next;
        done[next] = true;
    }
    return true;
}`},

{id:'calculator',title:'Calculator',difficulty:9,tags:['recursion','strings','algorithms'],
 task:'<p>Work out the value of a maths expression with numbers (which may be decimals), <code>+ - * / ^</code>, brackets, unary minus and spaces. Store the answer through <code>result</code> and return true, or return false if the expression isn’t valid.</p><ul><li><code>^</code> (power) is done first and goes right to left: <code>2 ^ 3 ^ 2</code> is <code>2 ^ 9</code> = 512.</li><li>Unary minus comes before <code>^</code>, like in maths: <code>-2 ^ 2</code> is −4, and <code>2 ^ -1</code> is 0.5.</li><li>Then <code>* /</code>, then <code>+ -</code>, each going left to right.</li></ul>',
 starter:stubWith(['ctype.h','math.h'],'','bool calculate(const char *expression, double *result)'),
 tests:c`
double answer = 0;
CHECK_TRUE("\"1 + 2 * 3\" is valid", calculate("1 + 2 * 3", &answer));
CHECK("1 + 2 * 3", answer, 7.0);
calculate("(1 + 2) * 3", &answer);
CHECK("(1 + 2) * 3", answer, 9.0);
calculate("2 ^ 3 ^ 2", &answer);
CHECK("2 ^ 3 ^ 2", answer, 512.0);
CHECK_FALSE("\"1 +\" is invalid", calculate("1 +", &answer));
HIDDEN();
calculate("10 / 4", &answer);
CHECK("10 / 4", answer, 2.5);
calculate("-(3 + 4) * 2", &answer);
CHECK("-(3 + 4) * 2", answer, -14.0);
calculate("-2 ^ 2", &answer);
CHECK("-2 ^ 2", answer, -4.0);
calculate("2 ^ -1", &answer);
CHECK("2 ^ -1", answer, 0.5);
calculate(" 3.5*2 ", &answer);
CHECK("\" 3.5*2 \"", answer, 7.0);
calculate("8 - 3 - 2", &answer);
CHECK("8 - 3 - 2", answer, 3.0);
calculate("100 / 10 / 5", &answer);
CHECK("100 / 10 / 5", answer, 2.0);
calculate("((((7))))", &answer);
CHECK("((((7))))", answer, 7.0);
calculate("--3", &answer);
CHECK("--3", answer, 3.0);
calculate("2 * (3 + 4) ^ 2 - 1", &answer);
CHECK("2 * (3 + 4) ^ 2 - 1", answer, 97.0);
CHECK_FALSE("\"(1 + 2\"", calculate("(1 + 2", &answer));
CHECK_FALSE("\"1 + 2)\"", calculate("1 + 2)", &answer));
CHECK_FALSE("\"\"", calculate("", &answer));
CHECK_FALSE("\"2 * * 3\"", calculate("2 * * 3", &answer));
CHECK_FALSE("\"3 4\"", calculate("3 4", &answer));
CHECK_FALSE("\"abc\"", calculate("abc", &answer));`,
 hints:['Write a <b>recursive descent parser</b>: one function per level of precedence, each calling the next level down. Keep the current position in a struct (or a <code>const char **</code>) that every function shares, plus a flag that goes false on an error.','<code>expression</code> = <code>term</code> then any number of (<code>+</code> or <code>-</code>, <code>term</code>). <code>term</code> = <code>unary</code> then any number of (<code>*</code> or <code>/</code>, <code>unary</code>).','<code>unary</code> = <code>-</code> then <code>unary</code>, or a <code>primary</code> optionally followed by <code>^</code> and a <code>unary</code> (that recursion makes ^ go right to left). <code>primary</code> = a number (use <code>strtod</code>) or <code>(</code> <code>expression</code> <code>)</code>.','At the end, skip spaces and check you’ve reached the <code>\'\\0\'</code>.'],
 solution:c`
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <ctype.h>
#include <math.h>

typedef struct {
    const char *position;
    bool valid;
} Parser;

double parse_expression(Parser *parser);

void skip_spaces(Parser *parser) {
    while (*parser->position == ' ') {
        parser->position++;
    }
}

double parse_primary(Parser *parser) {
    skip_spaces(parser);
    char next = *parser->position;
    if (next == '(') {
        parser->position++;
        double value = parse_expression(parser);
        skip_spaces(parser);
        if (*parser->position != ')') {
            parser->valid = false;
            return 0;
        }
        parser->position++;
        return value;
    }
    if (isdigit((unsigned char)next) || next == '.') {
        char *end;
        double value = strtod(parser->position, &end);
        if (end == parser->position) {
            parser->valid = false;
            return 0;
        }
        parser->position = end;
        return value;
    }
    parser->valid = false;
    return 0;
}

double parse_unary(Parser *parser) {
    skip_spaces(parser);
    if (*parser->position == '-') {
        parser->position++;
        return -parse_unary(parser);
    }
    double base = parse_primary(parser);
    skip_spaces(parser);
    if (*parser->position == '^') {
        parser->position++;
        return pow(base, parse_unary(parser));
    }
    return base;
}

double parse_term(Parser *parser) {
    double value = parse_unary(parser);
    while (parser->valid) {
        skip_spaces(parser);
        char operation = *parser->position;
        if (operation != '*' && operation != '/') {
            break;
        }
        parser->position++;
        double right = parse_unary(parser);
        value = operation == '*' ? value * right : value / right;
    }
    return value;
}

double parse_expression(Parser *parser) {
    double value = parse_term(parser);
    while (parser->valid) {
        skip_spaces(parser);
        char operation = *parser->position;
        if (operation != '+' && operation != '-') {
            break;
        }
        parser->position++;
        double right = parse_term(parser);
        value = operation == '+' ? value + right : value - right;
    }
    return value;
}

bool calculate(const char *expression, double *result) {
    Parser parser = {expression, true};
    double value = parse_expression(&parser);
    skip_spaces(&parser);
    if (!parser.valid || *parser.position != '\0') {
        return false;
    }
    *result = value;
    return true;
}`},

{id:'sudoku-solver',title:'Sudoku solver',difficulty:9,tags:['recursion','algorithms','arrays'],
 task:'<p>Solve a sudoku. <code>grid</code> is 9 × 9 with 0 for an empty square. Fill in the empty squares so every row, column and 3 × 3 box contains 1 to 9 exactly once, and return true. If it can’t be solved, return false.</p>',
 starter:stub('bool solve_sudoku(int grid[9][9])'),
 tests:c`
int grid[9][9] = {
    {5, 3, 0, 0, 7, 0, 0, 0, 0},
    {6, 0, 0, 1, 9, 5, 0, 0, 0},
    {0, 9, 8, 0, 0, 0, 0, 6, 0},
    {8, 0, 0, 0, 6, 0, 0, 0, 3},
    {4, 0, 0, 8, 0, 3, 0, 0, 1},
    {7, 0, 0, 0, 2, 0, 0, 0, 6},
    {0, 6, 0, 0, 0, 0, 2, 8, 0},
    {0, 0, 0, 4, 1, 9, 0, 0, 5},
    {0, 0, 0, 0, 8, 0, 0, 7, 9}};
CHECK_TRUE("it can be solved", solve_sudoku(grid));
CHECK_INTS("row 1", grid[0], 9, "5, 3, 4, 6, 7, 8, 9, 1, 2");
CHECK_INTS("row 9", grid[8], 9, "3, 4, 5, 2, 8, 6, 1, 7, 9");
HIDDEN();
CHECK_INTS("row 2", grid[1], 9, "6, 7, 2, 1, 9, 5, 3, 4, 8");
CHECK_INTS("row 3", grid[2], 9, "1, 9, 8, 3, 4, 2, 5, 6, 7");
CHECK_INTS("row 4", grid[3], 9, "8, 5, 9, 7, 6, 1, 4, 2, 3");
CHECK_INTS("row 5", grid[4], 9, "4, 2, 6, 8, 5, 3, 7, 9, 1");
CHECK_INTS("row 6", grid[5], 9, "7, 1, 3, 9, 2, 4, 8, 5, 6");
CHECK_INTS("row 7", grid[6], 9, "9, 6, 1, 5, 3, 7, 2, 8, 4");
CHECK_INTS("row 8", grid[7], 9, "2, 8, 7, 4, 1, 9, 6, 3, 5");
int stuck[9][9] = {{0, 1, 2, 3, 4, 5, 6, 7, 8}};
stuck[5][0] = 9;
CHECK_FALSE("the top-left square has no possible digit", solve_sudoku(stuck));
int finished[9][9] = {
    {5, 3, 4, 6, 7, 8, 9, 1, 2}, {6, 7, 2, 1, 9, 5, 3, 4, 8}, {1, 9, 8, 3, 4, 2, 5, 6, 7},
    {8, 5, 9, 7, 6, 1, 4, 2, 3}, {4, 2, 6, 8, 5, 3, 7, 9, 1}, {7, 1, 3, 9, 2, 4, 8, 5, 6},
    {9, 6, 1, 5, 3, 7, 2, 8, 4}, {2, 8, 7, 4, 1, 9, 6, 3, 5}, {3, 4, 5, 2, 8, 6, 1, 7, 9}};
CHECK_TRUE("an already solved grid", solve_sudoku(finished));`,
 hints:['Use <b>backtracking</b>. Write <code>can_place(grid, row, column, digit)</code> that checks the row, the column and the 3 × 3 box (which starts at <code>row / 3 * 3</code>, <code>column / 3 * 3</code>).','<code>solve_sudoku</code> finds the first empty square. If there isn’t one, the grid is solved: return true.','Otherwise try each digit 1–9 that can be placed there: put it in and call <code>solve_sudoku</code> again. If that returns true, return true; if not, set the square back to 0 and try the next digit. If no digit works, return false.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool can_place(int grid[9][9], int row, int column, int digit) {
    for (int i = 0; i < 9; i++) {
        if (grid[row][i] == digit || grid[i][column] == digit) {
            return false;
        }
    }
    int box_row = row / 3 * 3;
    int box_column = column / 3 * 3;
    for (int r = box_row; r < box_row + 3; r++) {
        for (int c = box_column; c < box_column + 3; c++) {
            if (grid[r][c] == digit) {
                return false;
            }
        }
    }
    return true;
}

bool solve_sudoku(int grid[9][9]) {
    for (int row = 0; row < 9; row++) {
        for (int column = 0; column < 9; column++) {
            if (grid[row][column] != 0) {
                continue;
            }
            for (int digit = 1; digit <= 9; digit++) {
                if (can_place(grid, row, column, digit)) {
                    grid[row][column] = digit;
                    if (solve_sudoku(grid)) {
                        return true;
                    }
                    grid[row][column] = 0;
                }
            }
            return false;
        }
    }
    return true;
}`},

{id:'memory-allocator',title:'Write your own malloc',difficulty:9,tags:['memory','pointers','data structures'],
 task:'<p>Write your own versions of <code>malloc</code> and <code>free</code> that hand out memory from the 4096-byte array <code>heap</code> in the starter code. Don’t call the real malloc.</p><ul><li><code>void *my_malloc(size_t size)</code> returns a block of at least <code>size</code> bytes that doesn’t overlap any block in use, or NULL if there isn’t room (or size is 0).</li><li><code>void my_free(void *pointer)</code> makes the block available again. Freeing NULL does nothing.</li><li>Neighbouring free blocks must be <b>merged</b>, so after everything is freed one 4000-byte block fits again.</li><li>Start every block at a multiple of 8 bytes, so it can hold any type.</li></ul>',
 starter:stubWith([],'#define HEAP_SIZE 4096\n\n// All your memory must come from this array. Don\'t call malloc!\nunsigned char heap[HEAP_SIZE];','void *my_malloc(size_t size)','void my_free(void *pointer)'),
 tests:c`
char *first = my_malloc(100);
char *second = my_malloc(200);
CHECK_TRUE("first isn't NULL", first != NULL);
CHECK_TRUE("second isn't NULL", second != NULL);
CHECK_TRUE("they don't overlap", second >= first + 100 || second + 200 <= first);
memset(first, 'a', 100);
memset(second, 'b', 200);
CHECK("first still holds its data", first[99], 'a');
my_free(first);
my_free(second);
char *whole = my_malloc(4000);
CHECK_TRUE("after freeing both, 4000 bytes fit", whole != NULL);
my_free(whole);
HIDDEN();
CHECK_TRUE("5000 bytes is too big", my_malloc(5000) == NULL);
my_free(NULL);
{
    double *numbers = my_malloc(10 * sizeof(double));
    for (int i = 0; i < 10; i++) numbers[i] = i * 1.5;
    CHECK("a block can hold doubles", numbers[9], 13.5);
    my_free(numbers);
    char *a = my_malloc(1000), *b = my_malloc(1000), *c = my_malloc(1000), *d = my_malloc(1000);
    CHECK_TRUE("four blocks of 1000 fit", a && b && c && d);
    CHECK_TRUE("a fifth doesn't", my_malloc(1000) == NULL);
    my_free(b);
    my_free(c);
    char *middle = my_malloc(1900);
    CHECK_TRUE("two neighbouring free blocks merge", middle != NULL);
    my_free(a);
    my_free(d);
    my_free(middle);
    char *blocks[100];
    int made = 0;
    while (made < 100) {
        char *block = my_malloc(64);
        if (block == NULL) break;
        blocks[made++] = block;
    }
    CHECK_TRUE("at least 40 blocks of 64 bytes fit", made >= 40 && made <= 64);
    for (int i = 0; i < made; i += 2) my_free(blocks[i]);
    for (int i = 1; i < made; i += 2) my_free(blocks[i]);
    whole = my_malloc(4000);
    CHECK_TRUE("after freeing them in a muddled order, 4000 bytes fit", whole != NULL);
    my_free(whole);
}`,
 hints:['Keep a list of blocks, each with a start position in <code>heap</code>, a size and whether it’s in use. To begin with there’s one free block covering the whole heap. (Real allocators store this “header” in the heap itself, just before each block, which is a great extension.)','my_malloc: round the size up to a multiple of 8, then find the first free block that’s big enough. If it’s bigger than needed, <b>split</b> it into a used block and a smaller free block. Return <code>heap + start</code>.','my_free: find the block that starts at the pointer and mark it free. If the block after it is free, join them; if the block before it is free, join them too.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

#define HEAP_SIZE 4096
#define MAX_BLOCKS 512

unsigned char heap[HEAP_SIZE];

typedef struct {
    int start;
    int size;
    bool used;
} Block;

Block blocks[MAX_BLOCKS];
int block_count = 0;

void remove_block(int index) {
    for (int i = index; i < block_count - 1; i++) {
        blocks[i] = blocks[i + 1];
    }
    block_count--;
}

void *my_malloc(size_t size) {
    if (block_count == 0) {
        blocks[0] = (Block){0, HEAP_SIZE, false};
        block_count = 1;
    }
    if (size == 0 || size > HEAP_SIZE) {
        return NULL;
    }
    int needed = (int)((size + 7) / 8 * 8);
    for (int i = 0; i < block_count; i++) {
        if (blocks[i].used || blocks[i].size < needed) {
            continue;
        }
        if (blocks[i].size > needed && block_count < MAX_BLOCKS) {
            for (int j = block_count; j > i + 1; j--) {
                blocks[j] = blocks[j - 1];
            }
            blocks[i + 1] = (Block){blocks[i].start + needed, blocks[i].size - needed, false};
            blocks[i].size = needed;
            block_count++;
        }
        blocks[i].used = true;
        return heap + blocks[i].start;
    }
    return NULL;
}

void my_free(void *pointer) {
    if (pointer == NULL) {
        return;
    }
    for (int i = 0; i < block_count; i++) {
        if (heap + blocks[i].start == pointer && blocks[i].used) {
            blocks[i].used = false;
            if (i + 1 < block_count && !blocks[i + 1].used) {
                blocks[i].size += blocks[i + 1].size;
                remove_block(i + 1);
            }
            if (i > 0 && !blocks[i - 1].used) {
                blocks[i - 1].size += blocks[i].size;
                remove_block(i);
            }
            return;
        }
    }
}`},

{id:'word-ladder',title:'Word ladder',difficulty:9,tags:['algorithms','graphs','strings'],
 task:'<p>A word ladder turns one word into another by changing one letter at a time, where every new word must be in the word list. Return the number of words in the shortest ladder (counting both the start and end words), or 0 if there isn’t one. The start word doesn’t need to be in the list, but every other word does.</p><pre>hit → hot → dot → dog → cog   is 5 words</pre>',
 starter:stub('int ladder_length(const char *start, const char *end, int count, const char *words[])'),
 tests:c`
const char *words[] = {"hot", "dot", "dog", "lot", "log", "cog"};
CHECK("hit → cog", ladder_length("hit", "cog", 6, words), 5);
CHECK("cog isn't in the list", ladder_length("hit", "cog", 5, words), 0);
HIDDEN();
const char *list[] = {"cord", "card", "ward", "warm", "worm", "word", "wore", "core", "corm", "cold",
    "bold", "bolt", "boat", "coat", "cost", "most", "mist", "fist", "fish", "dish",
    "wish", "wash", "cash", "case", "cast", "vast", "vest", "best", "bust", "dust",
    "must", "mule", "mole", "hole", "hold", "held", "herd", "hard", "harm", "farm",
    "form", "foam", "loam", "load", "road", "roam", "room", "boom", "book", "look"};
CHECK("cold → warm", ladder_length("cold", "warm", 50, list), 5);
CHECK("fish → bolt", ladder_length("fish", "bolt", 50, list), 8);
CHECK("book → farm", ladder_length("book", "farm", 50, list), 7);
CHECK("cold → dish", ladder_length("cold", "dish", 50, list), 11);
CHECK("mule → dust", ladder_length("mule", "dust", 50, list), 12);
CHECK("hard → case", ladder_length("hard", "case", 50, list), 11);`,
 hints:['Think of every word as a point in a graph, joined to the words that differ by exactly one letter. You want the shortest path, so use a <b>breadth-first search</b>.','Write <code>one_letter_apart(first, second)</code>. Keep a queue of word indexes and a <code>distance</code> array, with 0 meaning “not reached yet”.','Start by giving every word one letter away from <code>start</code> distance 2 and adding it to the queue. Then take words off the queue: if it’s the end word, return its distance; otherwise give each unreached neighbour distance + 1 and add it to the queue.'],
 solution:c`
#include <stdio.h>
#include <string.h>
#include <stdbool.h>

bool one_letter_apart(const char *first, const char *second) {
    if (strlen(first) != strlen(second)) {
        return false;
    }
    int differences = 0;
    for (int i = 0; first[i] != '\0'; i++) {
        if (first[i] != second[i]) {
            differences++;
        }
    }
    return differences == 1;
}

int ladder_length(const char *start, const char *end, int count, const char *words[]) {
    int distance[count];
    int queue[count];
    int front = 0, back = 0;
    for (int i = 0; i < count; i++) {
        distance[i] = 0;
        if (strcmp(words[i], start) == 0) {
            distance[i] = 1;
        } else if (one_letter_apart(start, words[i])) {
            distance[i] = 2;
            queue[back++] = i;
        }
    }
    while (front < back) {
        int current = queue[front++];
        if (strcmp(words[current], end) == 0) {
            return distance[current];
        }
        for (int i = 0; i < count; i++) {
            if (distance[i] == 0 && one_letter_apart(words[current], words[i])) {
                distance[i] = distance[current] + 1;
                queue[back++] = i;
            }
        }
    }
    return 0;
}`},

{id:'huffman',title:'Huffman coding',difficulty:10,tags:['algorithms','data structures','trees'],
 task:'<p>Huffman coding compresses text by giving common characters short binary codes and rare ones long codes. Build the Huffman tree for the text: start with one node per different character, weighted by how often it appears, and repeatedly join the two lightest nodes under a new node whose weight is their sum, until one node is left. A character’s code length is its depth in the tree.</p><p>Fill <code>code_lengths</code> with each character’s code length (0 for characters not in the text) and return the total number of bits needed to encode the whole text. If the text has only one different character, its code is 1 bit long.</p><pre>"aaaabbc": a → 1 bit, b → 2 bits, c → 2 bits, total 4×1 + 2×2 + 1×2 = 10</pre>',
 starter:stub('int huffman_bits(const char *text, int code_lengths[256])'),
 tests:c`
int lengths[256];
CHECK("\"aaaabbc\"", huffman_bits("aaaabbc", lengths), 10);
CHECK("'a' has a 1-bit code", lengths['a'], 1);
CHECK("'c' has a 2-bit code", lengths['c'], 2);
CHECK("\"abracadabra\"", huffman_bits("abracadabra", lengths), 23);
HIDDEN();
CHECK("\"abracadabra\": 'a' has a 1-bit code", lengths['a'], 1);
CHECK("\"\"", huffman_bits("", lengths), 0);
CHECK("\"aaaa\"", huffman_bits("aaaa", lengths), 4);
CHECK("\"aaaa\": 'a' still needs 1 bit", lengths['a'], 1);
CHECK("\"abcd\"", huffman_bits("abcd", lengths), 8);
CHECK("characters not in the text have length 0", lengths['z'], 0);
{
    const char *sentence = "the quick brown fox jumps over the lazy dog";
    CHECK("a pangram", huffman_bits(sentence, lengths), 192);
    int weighted_total = 0;
    double kraft_sum = 0;
    for (int i = 0; sentence[i] != '\0'; i++) weighted_total += lengths[(unsigned char)sentence[i]];
    for (int i = 0; i < 256; i++) if (lengths[i] > 0) kraft_sum += 1.0 / (1 << lengths[i]);
    CHECK("the code lengths add up to the total", weighted_total, 192);
    CHECK("the code lengths fit a full binary tree", kraft_sum, 1.0);
    char *long_text = malloc(1001);
    for (int i = 0; i < 1000; i++) long_text[i] = (char)('a' + (i * i) % 26);
    long_text[1000] = '\0';
    CHECK("1000 characters", huffman_bits(long_text, lengths), 3846);
    free(long_text);
}`,
 hints:['Count how often each character appears with <code>int counts[256]</code>, indexing with <code>(unsigned char)</code>.','You don’t need pointers for the tree. Use arrays of up to 511 nodes: <code>weight[]</code>, <code>parent[]</code> (−1 for none) and <code>bool joined[]</code>. The first nodes are the leaves; each join adds a new node at the end.','To join, search for the two lightest nodes that haven’t been joined yet. Afterwards, a leaf’s depth is how many times you can follow <code>parent</code> before reaching −1. The total is the sum of count × depth.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

int huffman_bits(const char *text, int code_lengths[256]) {
    int counts[256] = {0};
    int text_length = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        counts[(unsigned char)text[i]]++;
        text_length++;
    }
    int weight[511], parent[511], leaf_of[256];
    bool joined[511];
    int node_count = 0;
    for (int ch = 0; ch < 256; ch++) {
        code_lengths[ch] = 0;
        leaf_of[ch] = -1;
        if (counts[ch] > 0) {
            weight[node_count] = counts[ch];
            parent[node_count] = -1;
            joined[node_count] = false;
            leaf_of[ch] = node_count++;
        }
    }
    if (node_count == 0) {
        return 0;
    }
    if (node_count == 1) {
        for (int ch = 0; ch < 256; ch++) {
            if (counts[ch] > 0) {
                code_lengths[ch] = 1;
            }
        }
        return text_length;
    }
    int leaves = node_count;
    for (int round = 0; round < leaves - 1; round++) {
        int lightest = -1, second = -1;
        for (int node = 0; node < node_count; node++) {
            if (joined[node]) {
                continue;
            }
            if (lightest == -1 || weight[node] < weight[lightest]) {
                second = lightest;
                lightest = node;
            } else if (second == -1 || weight[node] < weight[second]) {
                second = node;
            }
        }
        weight[node_count] = weight[lightest] + weight[second];
        parent[node_count] = -1;
        joined[node_count] = false;
        parent[lightest] = node_count;
        parent[second] = node_count;
        joined[lightest] = true;
        joined[second] = true;
        node_count++;
    }
    int total = 0;
    for (int ch = 0; ch < 256; ch++) {
        if (leaf_of[ch] == -1) {
            continue;
        }
        int depth = 0;
        for (int node = leaf_of[ch]; parent[node] != -1; node = parent[node]) {
            depth++;
        }
        code_lengths[ch] = depth;
        total += depth * counts[ch];
    }
    return total;
}`},

{id:'tape-machine',title:'Tape machine interpreter',difficulty:10,tags:['strings','algorithms','input'],mode:'program',
 sampleInput:'++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+.>++.\n',
 task:'<p>Write an interpreter for a tiny programming language. The machine has a tape of 30,000 cells (each an <code>unsigned char</code> starting at 0) and a pointer to the first cell. The first line of input is the program; the rest of the input is what the program reads. Every character other than these eight is ignored:</p><table><tr><th>Command</th><th>Meaning</th></tr><tr><td><code>&gt;</code> / <code>&lt;</code></td><td>move the pointer right / left</td></tr><tr><td><code>+</code> / <code>-</code></td><td>add / subtract 1 from the current cell (255 + 1 wraps round to 0)</td></tr><tr><td><code>.</code></td><td>print the current cell as a character</td></tr><tr><td><code>,</code></td><td>read a character into the current cell (0 at the end of the input)</td></tr><tr><td><code>[</code></td><td>if the current cell is 0, jump to just after the matching <code>]</code></td></tr><tr><td><code>]</code></td><td>if the current cell isn’t 0, jump back to just after the matching <code>[</code></td></tr></table><p>If the brackets don’t match up, print <code>Unmatched brackets</code> and return 1 from main without running anything. The sample input prints <code>Hello World!</code>.</p>',
 starter:program(['string.h'],'    char code[2001];\n    fgets(code, sizeof code, stdin);\n\n'),
 tests:[
  ['echo the input',',[.,]\nHello, world','Hello, world'],
  ['add two digits',',>,[<+>-]<------------------------------------------------.\n34','7'],
  ['hello world','++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+.>++.\n','Hello World!'],
  ['unmatched [','+[.\n','Unmatched brackets',false,{exitCode:1}],
  ['reverse the input','>,[>,]<[.<]\nabc','cba',true],
  ['a loop that multiplies','++++++[>+++++++<-]>.\n','*',true],
  ['other characters are ignored','Multiply: ++++++[>+++++++<-]>. (prints a star)\n','*',true],
  ['cells wrap round','-[-]+++++++++++++++++++++++++++++++++.\n','!',true],
  ['capital letters',',[--------------------------------.,]\nshout','SHOUT',true],
  ['unmatched ]','+].\n','Unmatched brackets',true,{exitCode:1}]
 ],
 hints:['Read the program with fgets, then use <code>getchar()</code> for the program’s own input (it returns <code>EOF</code> at the end).','Before running, match up the brackets with a stack of positions: push each <code>[</code>; at each <code>]</code>, pop its partner and record both in a <code>partner[]</code> array. An empty stack at a <code>]</code>, or anything left on the stack at the end, means unmatched brackets.','Then run through the program with an index and a <code>switch</code>. For <code>[</code> and <code>]</code>, jump by setting the index to <code>partner[index]</code>; the loop’s <code>index++</code> then moves just past it.'],
 solution:c`
#include <stdio.h>
#include <string.h>

#define TAPE_SIZE 30000
#define CODE_SIZE 2001

int main(void) {
    char code[CODE_SIZE];
    if (fgets(code, sizeof code, stdin) == NULL) {
        return 0;
    }
    int length = (int)strlen(code);
    int partner[CODE_SIZE];
    int open_brackets[CODE_SIZE];
    int open_count = 0;
    for (int i = 0; i < length; i++) {
        if (code[i] == '[') {
            open_brackets[open_count++] = i;
        } else if (code[i] == ']') {
            if (open_count == 0) {
                printf("Unmatched brackets\n");
                return 1;
            }
            int opening = open_brackets[--open_count];
            partner[opening] = i;
            partner[i] = opening;
        }
    }
    if (open_count > 0) {
        printf("Unmatched brackets\n");
        return 1;
    }
    unsigned char tape[TAPE_SIZE] = {0};
    int cell = 0;
    for (int i = 0; i < length; i++) {
        switch (code[i]) {
            case '>': cell++; break;
            case '<': cell--; break;
            case '+': tape[cell]++; break;
            case '-': tape[cell]--; break;
            case '.': putchar(tape[cell]); break;
            case ',': {
                int character = getchar();
                tape[cell] = character == EOF ? 0 : (unsigned char)character;
                break;
            }
            case '[': if (tape[cell] == 0) i = partner[i]; break;
            case ']': if (tape[cell] != 0) i = partner[i]; break;
        }
    }
    return 0;
}`},

{id:'regex-matcher',title:'Regular expression matcher',difficulty:10,tags:['recursion','strings','algorithms'],
 task:'<p>Return whether a pattern matches the <b>whole</b> of the text. Patterns are made of:</p><table><tr><th>Pattern</th><th>Matches</th></tr><tr><td>a normal character</td><td>itself</td></tr><tr><td><code>.</code></td><td>any one character</td></tr><tr><td><code>[abc]</code>, <code>[a-z0-9]</code></td><td>any one character in the set (ranges allowed)</td></tr><tr><td><code>[^aeiou]</code></td><td>any one character <b>not</b> in the set</td></tr><tr><td><code>\\x</code></td><td>the character x itself, e.g. <code>\\.</code> or <code>\\*</code></td></tr><tr><td>…<code>*</code></td><td>the thing before it 0 or more times</td></tr><tr><td>…<code>+</code></td><td>the thing before it 1 or more times</td></tr><tr><td>…<code>?</code></td><td>the thing before it 0 or 1 times</td></tr></table><pre>"colou?r" matches "color" and "colour"\n"[0-9]+\\.[0-9]+" matches "3.14"</pre>',
 starter:stub('bool regex_match(const char *pattern, const char *text)'),
 tests:c`
CHECK_TRUE("abc / abc", regex_match("abc", "abc"));
CHECK_FALSE("abc / abd", regex_match("abc", "abd"));
CHECK_TRUE("a.c / axc", regex_match("a.c", "axc"));
CHECK_TRUE("a*b / aaab", regex_match("a*b", "aaab"));
CHECK_TRUE("colou?r / color", regex_match("colou?r", "color"));
CHECK_TRUE("[a-z]+ / hello", regex_match("[a-z]+", "hello"));
HIDDEN();
CHECK_FALSE("abc / abcd (must match the whole text)", regex_match("abc", "abcd"));
CHECK_FALSE("abc / ab", regex_match("abc", "ab"));
CHECK_FALSE(". / \"\"", regex_match(".", ""));
CHECK_TRUE("a* / \"\"", regex_match("a*", ""));
CHECK_TRUE("a*b / b", regex_match("a*b", "b"));
CHECK_FALSE("a+b / b", regex_match("a+b", "b"));
CHECK_TRUE("a+b / aab", regex_match("a+b", "aab"));
CHECK_TRUE("colou?r / colour", regex_match("colou?r", "colour"));
CHECK_FALSE("colou?r / colouur", regex_match("colou?r", "colouur"));
CHECK_FALSE("[a-z]+ / Hello", regex_match("[a-z]+", "Hello"));
CHECK_TRUE("[A-Z][a-z]* / Hello", regex_match("[A-Z][a-z]*", "Hello"));
CHECK_TRUE("[0-9]+\\.[0-9]+ / 3.14", regex_match("[0-9]+\\.[0-9]+", "3.14"));
CHECK_FALSE("[0-9]+\\.[0-9]+ / 3x14", regex_match("[0-9]+\\.[0-9]+", "3x14"));
CHECK_TRUE("[^aeiou]+ / rhythm", regex_match("[^aeiou]+", "rhythm"));
CHECK_FALSE("[^aeiou]+ / rhyme", regex_match("[^aeiou]+", "rhyme"));
CHECK_TRUE(".* / anything at all", regex_match(".*", "anything at all"));
CHECK_TRUE("a.*z / abcz", regex_match("a.*z", "abcz"));
CHECK_FALSE("a.*z / abczx", regex_match("a.*z", "abczx"));
CHECK_TRUE("x*y*z* / \"\"", regex_match("x*y*z*", ""));
CHECK_TRUE("[abc]*d / abcabcd", regex_match("[abc]*d", "abcabcd"));
CHECK_FALSE(".*.*.*x / 20 a's", regex_match(".*.*.*x", "aaaaaaaaaaaaaaaaaaaa"));
CHECK_TRUE("a?a?a?aaa / aaa", regex_match("a?a?a?aaa", "aaa"));
CHECK_TRUE("\\*+ / ***", regex_match("\\*+", "***"));
CHECK_TRUE("h.llo w*orld / hello orld", regex_match("h.llo w*orld", "hello orld"));
CHECK_TRUE("an email address", regex_match("[a-z0-9_]+@[a-z]+\\.com", "ada_99@example.com"));
CHECK_FALSE("not that kind of email address", regex_match("[a-z0-9_]+@[a-z]+\\.com", "ada@example.co.uk"));
CHECK_TRUE("a.?b / ab", regex_match("a.?b", "ab"));
CHECK_FALSE("a.?b / axxb", regex_match("a.?b", "axxb"));`,
 hints:['Split the problem up. Write <code>atom_matches(pattern, &amp;atom_length, character)</code>: it looks at the single “atom” at the start of the pattern (a character, <code>.</code>, <code>\\x</code> or a whole <code>[...]</code> set), says how long it is, and whether it matches one character. The <code>\'\\0\'</code> at the end of the text never matches.','Then write a recursive <code>match_here(pattern, text)</code>. An empty pattern matches only empty text. Otherwise look at the character just after the atom to see if it’s <code>*</code>, <code>+</code> or <code>?</code>.','No quantifier: the atom must match <code>*text</code> and the rest must match from <code>text + 1</code>. For <code>?</code>: try using the atom once, then try skipping it. For <code>*</code>: try the rest of the pattern at <code>text</code>, then after 1 matching character, then 2, and so on. <code>+</code> is one match followed by <code>*</code>.'],
 solution:c`
#include <stdio.h>
#include <stdbool.h>

bool atom_matches(const char *pattern, int *atom_length, char character) {
    if (pattern[0] == '\\' && pattern[1] != '\0') {
        *atom_length = 2;
        return character != '\0' && character == pattern[1];
    }
    if (pattern[0] == '.') {
        *atom_length = 1;
        return character != '\0';
    }
    if (pattern[0] == '[') {
        int i = 1;
        bool negated = false;
        if (pattern[i] == '^') {
            negated = true;
            i++;
        }
        bool in_set = false;
        while (pattern[i] != '\0' && pattern[i] != ']') {
            if (pattern[i + 1] == '-' && pattern[i + 2] != ']' && pattern[i + 2] != '\0') {
                if (character >= pattern[i] && character <= pattern[i + 2]) {
                    in_set = true;
                }
                i += 3;
            } else {
                if (character == pattern[i]) {
                    in_set = true;
                }
                i++;
            }
        }
        if (pattern[i] == ']') {
            *atom_length = i + 1;
            return character != '\0' && in_set != negated;
        }
    }
    *atom_length = 1;
    return character != '\0' && character == pattern[0];
}

bool match_here(const char *pattern, const char *text) {
    if (*pattern == '\0') {
        return *text == '\0';
    }
    int atom_length;
    bool first_matches = atom_matches(pattern, &atom_length, *text);
    char quantifier = pattern[atom_length];
    const char *rest = pattern + atom_length + 1;
    if (quantifier == '?') {
        return (first_matches && match_here(rest, text + 1)) || match_here(rest, text);
    }
    if (quantifier == '*' || quantifier == '+') {
        if (quantifier == '+') {
            if (!first_matches) {
                return false;
            }
            text++;
        }
        while (true) {
            if (match_here(rest, text)) {
                return true;
            }
            if (!atom_matches(pattern, &atom_length, *text)) {
                return false;
            }
            text++;
        }
    }
    return first_matches && match_here(pattern + atom_length, text + 1);
}

bool regex_match(const char *pattern, const char *text) {
    return match_here(pattern, text);
}`},
];
})();
