/*
 * C# Lab — challenges, rated 1 (warm-up) to 10 (very hard). None are locked.
 * Each: id, title, difficulty, tags, task (HTML), starter, tests (body of LabTests.Run(TestKit t)), hints, solution.
 */
(function(){
const cs=(strings,...values)=>String.raw(strings,...values).replace(/^\n/,'');
/* Starter code for "write these methods" challenges: each signature gets a body that throws. */
const stub=(...signatures)=>'public static class Solution\n{\n'+signatures.map(s=>'    '+s+'\n    {\n        throw new NotImplementedException();\n    }\n').join('\n')+'}\n';

window.CSHARP_CHALLENGES=[
/* ---------------- 1 ---------------- */
{id:'add',title:'Add two numbers',difficulty:1,tags:['basics'],
 task:'<p>Return the sum of <code>a</code> and <code>b</code>.</p><pre>Add(2, 3)   → 5\nAdd(-4, 10) → 6</pre>',
 starter:stub('public static int Add(int a, int b)'),
 tests:cs`
        t.Check("Add(2, 3)", () => Solution.Add(2, 3), 5);
        t.Check("Add(-4, 10)", () => Solution.Add(-4, 10), 6);
        var random = new Random();
        for (int i = 0; i < 5; i++) { int a = random.Next(-1000, 1000), b = random.Next(-1000, 1000); t.Check($"Add({a}, {b})", () => Solution.Add(a, b), a + b, hidden: true); }`,
 hints:['<code>return a + b;</code>'],
 solution:cs`
public static class Solution
{
    public static int Add(int a, int b) => a + b;
}`},

{id:'even-or-odd',title:'Even or odd',difficulty:1,tags:['basics','maths'],
 task:'<p>Return <code>"Even"</code> or <code>"Odd"</code>. Watch out for negative numbers.</p><pre>EvenOrOdd(4)  → "Even"\nEvenOrOdd(-7) → "Odd"</pre>',
 starter:stub('public static string EvenOrOdd(int n)'),
 tests:cs`
        t.Check("EvenOrOdd(4)", () => Solution.EvenOrOdd(4), "Even");
        t.Check("EvenOrOdd(7)", () => Solution.EvenOrOdd(7), "Odd");
        t.Check("EvenOrOdd(-7)", () => Solution.EvenOrOdd(-7), "Odd", hidden: true);
        t.Check("EvenOrOdd(0)", () => Solution.EvenOrOdd(0), "Even", hidden: true);
        t.Check("EvenOrOdd(-10)", () => Solution.EvenOrOdd(-10), "Even", hidden: true);`,
 hints:['In C#, <code>-7 % 2</code> is <code>-1</code>, not 1. Test <code>n % 2 == 0</code> instead.'],
 solution:cs`
public static class Solution
{
    public static string EvenOrOdd(int n) => n % 2 == 0 ? "Even" : "Odd";
}`},

{id:'fahrenheit',title:'Celsius to Fahrenheit',difficulty:1,tags:['basics','maths'],
 task:'<p>Convert a temperature using F = C × 9 / 5 + 32.</p><pre>ToFahrenheit(100) → 212\nToFahrenheit(37.5) → 99.5</pre>',
 starter:stub('public static double ToFahrenheit(double celsius)'),
 tests:cs`
        t.Check("ToFahrenheit(100)", () => Solution.ToFahrenheit(100), 212.0);
        t.Check("ToFahrenheit(37.5)", () => Solution.ToFahrenheit(37.5), 99.5);
        t.Check("ToFahrenheit(-40)", () => Solution.ToFahrenheit(-40), -40.0, hidden: true);
        t.Check("ToFahrenheit(0)", () => Solution.ToFahrenheit(0), 32.0, hidden: true);`,
 hints:['Watch out: <code>9 / 5</code> with ints is 1. Use <code>9.0 / 5</code> or multiply first.'],
 solution:cs`
public static class Solution
{
    public static double ToFahrenheit(double celsius) => celsius * 9 / 5 + 32;
}`},

{id:'greet',title:'Polite greeting',difficulty:1,tags:['basics','strings'],
 task:'<p>Return <code>"Hello, NAME!"</code>. If the name is null, empty or only spaces, return <code>"Hello, stranger!"</code>. Trim spaces off the name.</p><pre>Greet("Ada")    → "Hello, Ada!"\nGreet("  Bo ")  → "Hello, Bo!"\nGreet("")       → "Hello, stranger!"</pre>',
 starter:stub('public static string Greet(string name)'),
 tests:cs`
        t.Check("Greet(\"Ada\")", () => Solution.Greet("Ada"), "Hello, Ada!");
        t.Check("Greet(\"  Bo \")", () => Solution.Greet("  Bo "), "Hello, Bo!");
        t.Check("Greet(\"\")", () => Solution.Greet(""), "Hello, stranger!");
        t.Check("Greet(null)", () => Solution.Greet(null), "Hello, stranger!", hidden: true);
        t.Check("Greet(\"   \")", () => Solution.Greet("   "), "Hello, stranger!", hidden: true);`,
 hints:['<code>string.IsNullOrWhiteSpace(name)</code> handles all three “no name” cases.'],
 solution:cs`
public static class Solution
{
    public static string Greet(string name) =>
        string.IsNullOrWhiteSpace(name) ? "Hello, stranger!" : $"Hello, {name.Trim()}!";
}`},

{id:'max-of-three',title:'Biggest of three',difficulty:1,tags:['basics'],
 task:'<p>Return the largest of three integers.</p><pre>MaxOfThree(4, 9, 2) → 9</pre>',
 starter:stub('public static int MaxOfThree(int a, int b, int c)'),
 tests:cs`
        t.Check("MaxOfThree(4, 9, 2)", () => Solution.MaxOfThree(4, 9, 2), 9);
        t.Check("MaxOfThree(-1, -5, -3)", () => Solution.MaxOfThree(-1, -5, -3), -1);
        var random = new Random();
        for (int i = 0; i < 6; i++) { int a = random.Next(-50, 50), b = random.Next(-50, 50), c = random.Next(-50, 50); t.Check($"MaxOfThree({a}, {b}, {c})", () => Solution.MaxOfThree(a, b, c), Math.Max(a, Math.Max(b, c)), hidden: true); }`,
 hints:['<code>Math.Max</code> takes two numbers, so you can nest it.'],
 solution:cs`
public static class Solution
{
    public static int MaxOfThree(int a, int b, int c) => Math.Max(a, Math.Max(b, c));
}`},

{id:'sign',title:'Which sign?',difficulty:1,tags:['basics'],
 task:'<p>Return <code>-1</code> for negative numbers, <code>0</code> for zero and <code>1</code> for positive numbers. Use if/else rather than Math.Sign.</p>',
 starter:stub('public static int Sign(int n)'),
 tests:cs`
        t.Check("Sign(-12)", () => Solution.Sign(-12), -1);
        t.Check("Sign(0)", () => Solution.Sign(0), 0);
        t.Check("Sign(5)", () => Solution.Sign(5), 1);
        t.Check("Sign(int.MinValue)", () => Solution.Sign(int.MinValue), -1, hidden: true);
        t.Check("Sign(int.MaxValue)", () => Solution.Sign(int.MaxValue), 1, hidden: true);`,
 hints:['Three cases: <code>if (n &lt; 0) … else if (n == 0) … else …</code>'],
 solution:cs`
public static class Solution
{
    public static int Sign(int n)
    {
        if (n < 0) return -1;
        if (n == 0) return 0;
        return 1;
    }
}`},

/* ---------------- 2 ---------------- */
{id:'fizzbuzz',title:'FizzBuzz',difficulty:2,tags:['basics','maths'],
 task:'<p>Return <code>"Fizz"</code> for multiples of 3, <code>"Buzz"</code> for multiples of 5, <code>"FizzBuzz"</code> for multiples of both, and otherwise the number as a string.</p><pre>FizzBuzz(9)  → "Fizz"\nFizzBuzz(30) → "FizzBuzz"\nFizzBuzz(7)  → "7"</pre>',
 starter:stub('public static string FizzBuzz(int n)'),
 tests:cs`
        t.Check("FizzBuzz(9)", () => Solution.FizzBuzz(9), "Fizz");
        t.Check("FizzBuzz(10)", () => Solution.FizzBuzz(10), "Buzz");
        t.Check("FizzBuzz(30)", () => Solution.FizzBuzz(30), "FizzBuzz");
        t.Check("FizzBuzz(7)", () => Solution.FizzBuzz(7), "7");
        for (int n = 1; n <= 45; n += 4) { int k = n; t.Check($"FizzBuzz({k})", () => Solution.FizzBuzz(k), k % 15 == 0 ? "FizzBuzz" : k % 3 == 0 ? "Fizz" : k % 5 == 0 ? "Buzz" : k.ToString(), hidden: true); }`,
 hints:['Check the “both” case first: <code>n % 15 == 0</code>.'],
 solution:cs`
public static class Solution
{
    public static string FizzBuzz(int n)
    {
        if (n % 15 == 0) return "FizzBuzz";
        if (n % 3 == 0) return "Fizz";
        if (n % 5 == 0) return "Buzz";
        return n.ToString();
    }
}`},

{id:'count-vowels',title:'Count the vowels',difficulty:2,tags:['strings','loops'],
 task:'<p>Count the vowels (a, e, i, o, u) in a string, in either case.</p><pre>CountVowels("Programming in C#") → 4</pre>',
 starter:stub('public static int CountVowels(string text)'),
 tests:cs`
        t.Check("CountVowels(\"Programming in C#\")", () => Solution.CountVowels("Programming in C#"), 4);
        t.Check("CountVowels(\"AEIOU aeiou\")", () => Solution.CountVowels("AEIOU aeiou"), 10);
        t.Check("CountVowels(\"rhythm\")", () => Solution.CountVowels("rhythm"), 0);
        t.Check("CountVowels(\"\")", () => Solution.CountVowels(""), 0, hidden: true);
        t.Check("CountVowels(\"Queueing\")", () => Solution.CountVowels("Queueing"), 5, hidden: true);`,
 hints:['Loop over each <code>char</code>, lower-case it, and check <code>"aeiou".Contains(c)</code>.'],
 solution:cs`
public static class Solution
{
    public static int CountVowels(string text)
    {
        int count = 0;
        foreach (char c in text.ToLower())
        {
            if ("aeiou".Contains(c)) count++;
        }
        return count;
    }
}`},

{id:'reverse-string',title:'Reverse a string',difficulty:2,tags:['strings','loops'],
 task:'<p>Return the string backwards, without using <code>Array.Reverse</code> or LINQ’s <code>Reverse</code>.</p><pre>Reverse("hello") → "olleh"</pre>',
 starter:stub('public static string Reverse(string text)'),
 tests:cs`
        t.Check("Reverse(\"hello\")", () => Solution.Reverse("hello"), "olleh");
        t.Check("Reverse(\"\")", () => Solution.Reverse(""), "");
        t.Check("Reverse(\"a\")", () => Solution.Reverse("a"), "a");
        t.Check("Reverse(\"C# is fun!\")", () => Solution.Reverse("C# is fun!"), "!nuf si #C", hidden: true);
        t.Check("Reverse(\"racecar\")", () => Solution.Reverse("racecar"), "racecar", hidden: true);`,
 hints:['Loop from the last index (<code>text.Length - 1</code>) down to 0, appending to a StringBuilder.'],
 solution:cs`
public static class Solution
{
    public static string Reverse(string text)
    {
        var builder = new StringBuilder(text.Length);
        for (int i = text.Length - 1; i >= 0; i--) builder.Append(text[i]);
        return builder.ToString();
    }
}`},

{id:'leap-year',title:'Leap year',difficulty:2,tags:['basics','maths'],
 task:'<p>A year is a leap year if it’s divisible by 4, except century years, which must be divisible by 400. Don’t use <code>DateTime.IsLeapYear</code>.</p><pre>IsLeapYear(2024) → true\nIsLeapYear(1900) → false\nIsLeapYear(2000) → true</pre>',
 starter:stub('public static bool IsLeapYear(int year)'),
 tests:cs`
        t.Check("IsLeapYear(2024)", () => Solution.IsLeapYear(2024), true);
        t.Check("IsLeapYear(2023)", () => Solution.IsLeapYear(2023), false);
        t.Check("IsLeapYear(1900)", () => Solution.IsLeapYear(1900), false);
        t.Check("IsLeapYear(2000)", () => Solution.IsLeapYear(2000), true);
        foreach (int y in new[] { 1600, 1700, 1996, 2100, 2400, 1 }) { int year = y; t.Check($"IsLeapYear({year})", () => Solution.IsLeapYear(year), DateTime.IsLeapYear(year), hidden: true); }`,
 hints:['<code>year % 4 == 0 &amp;&amp; (year % 100 != 0 || year % 400 == 0)</code>'],
 solution:cs`
public static class Solution
{
    public static bool IsLeapYear(int year) => year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
}`},

{id:'factorial',title:'Factorial',difficulty:2,tags:['maths','loops'],
 task:'<p>Return n! = 1 × 2 × … × n as a <code>long</code>, where 0! = 1 and n is at most 20.</p>',
 starter:stub('public static long Factorial(int n)'),
 tests:cs`
        t.Check("Factorial(5)", () => Solution.Factorial(5), 120L);
        t.Check("Factorial(0)", () => Solution.Factorial(0), 1L);
        t.Check("Factorial(20)", () => Solution.Factorial(20), 2432902008176640000L);
        t.Check("Factorial(1)", () => Solution.Factorial(1), 1L, hidden: true);
        t.Check("Factorial(13)", () => Solution.Factorial(13), 6227020800L, hidden: true);`,
 hints:['Use a <code>long</code> for the running product. 13! is already too big for an int.'],
 solution:cs`
public static class Solution
{
    public static long Factorial(int n)
    {
        long result = 1;
        for (int i = 2; i <= n; i++) result *= i;
        return result;
    }
}`},

{id:'clock',title:'Stopwatch display',difficulty:2,tags:['maths','strings'],
 task:'<p>Turn a number of seconds into <code>mm:ss</code>, always with two digits each. Minutes can go past 59.</p><pre>Clock(125)  → "02:05"\nClock(3600) → "60:00"</pre>',
 starter:stub('public static string Clock(int seconds)'),
 tests:cs`
        t.Check("Clock(125)", () => Solution.Clock(125), "02:05");
        t.Check("Clock(0)", () => Solution.Clock(0), "00:00");
        t.Check("Clock(3600)", () => Solution.Clock(3600), "60:00");
        t.Check("Clock(59)", () => Solution.Clock(59), "00:59", hidden: true);
        t.Check("Clock(6001)", () => Solution.Clock(6001), "100:01", hidden: true);`,
 hints:['Minutes are <code>seconds / 60</code> and leftover seconds are <code>seconds % 60</code>. Format with <code>:00</code>.'],
 solution:cs`
public static class Solution
{
    public static string Clock(int seconds) => $"{seconds / 60:00}:{seconds % 60:00}";
}`},

{id:'grade',title:'Grade boundaries',difficulty:2,tags:['basics'],
 task:'<p>Return a letter grade: 70+ → <code>\'A\'</code>, 60–69 → <code>\'B\'</code>, 50–59 → <code>\'C\'</code>, 40–49 → <code>\'D\'</code>, below 40 → <code>\'U\'</code>. Throw <code>ArgumentOutOfRangeException</code> for scores below 0 or above 100.</p>',
 starter:stub('public static char Grade(int score)'),
 tests:cs`
        t.Check("Grade(85)", () => Solution.Grade(85), 'A');
        t.Check("Grade(69)", () => Solution.Grade(69), 'B');
        t.Check("Grade(50)", () => Solution.Grade(50), 'C');
        t.Check("Grade(12)", () => Solution.Grade(12), 'U');
        t.Throws<ArgumentOutOfRangeException>("Grade(101)", () => Solution.Grade(101));
        t.Check("Grade(40)", () => Solution.Grade(40), 'D', hidden: true);
        t.Check("Grade(39)", () => Solution.Grade(39), 'U', hidden: true);
        t.Check("Grade(100)", () => Solution.Grade(100), 'A', hidden: true);
        t.Throws<ArgumentOutOfRangeException>("Grade(-1)", () => Solution.Grade(-1), hidden: true);`,
 hints:['A switch expression with relational patterns fits nicely: <code>score switch { &lt; 0 or &gt; 100 =&gt; throw …, &gt;= 70 =&gt; \'A\', … }</code>'],
 solution:cs`
public static class Solution
{
    public static char Grade(int score) => score switch
    {
        < 0 or > 100 => throw new ArgumentOutOfRangeException(nameof(score)),
        >= 70 => 'A',
        >= 60 => 'B',
        >= 50 => 'C',
        >= 40 => 'D',
        _ => 'U'
    };
}`},

{id:'index-of-max',title:'Where is the biggest?',difficulty:2,tags:['arrays','loops'],
 task:'<p>Return the index of the largest value (the first one if it appears more than once), or <code>-1</code> for an empty array.</p><pre>IndexOfMax([3, 9, 2, 9]) → 1</pre>',
 starter:stub('public static int IndexOfMax(int[] numbers)'),
 tests:cs`
        t.Check("IndexOfMax([3, 9, 2, 9])", () => Solution.IndexOfMax(new[] { 3, 9, 2, 9 }), 1);
        t.Check("IndexOfMax([])", () => Solution.IndexOfMax(new int[0]), -1);
        t.Check("IndexOfMax([-5, -2, -8])", () => Solution.IndexOfMax(new[] { -5, -2, -8 }), 1);
        var random = new Random();
        for (int i = 0; i < 5; i++) { var data = Enumerable.Range(0, random.Next(1, 12)).Select(_ => random.Next(-30, 30)).ToArray(); t.Check($"IndexOfMax([{string.Join(", ", data)}])", () => Solution.IndexOfMax(data), Array.IndexOf(data, data.Max()), hidden: true); }`,
 hints:['Keep the best index so far. Only replace it when a value is strictly greater.'],
 solution:cs`
public static class Solution
{
    public static int IndexOfMax(int[] numbers)
    {
        if (numbers.Length == 0) return -1;
        int best = 0;
        for (int i = 1; i < numbers.Length; i++)
        {
            if (numbers[i] > numbers[best]) best = i;
        }
        return best;
    }
}`},

{id:'sum-positives',title:'Sum of positives',difficulty:2,tags:['arrays','loops'],
 task:'<p>Add up only the positive numbers in the array.</p><pre>SumOfPositives([1, -4, 7, 12, -2]) → 20</pre>',
 starter:stub('public static int SumOfPositives(int[] numbers)'),
 tests:cs`
        t.Check("SumOfPositives([1, -4, 7, 12, -2])", () => Solution.SumOfPositives(new[] { 1, -4, 7, 12, -2 }), 20);
        t.Check("SumOfPositives([])", () => Solution.SumOfPositives(new int[0]), 0);
        var random = new Random();
        for (int i = 0; i < 5; i++) { var data = Enumerable.Range(0, random.Next(0, 10)).Select(_ => random.Next(-20, 20)).ToArray(); t.Check($"SumOfPositives([{string.Join(", ", data)}])", () => Solution.SumOfPositives(data), data.Where(x => x > 0).Sum(), hidden: true); }`,
 hints:['A foreach with an if inside, or LINQ: <code>numbers.Where(n =&gt; n &gt; 0).Sum()</code>.'],
 solution:cs`
public static class Solution
{
    public static int SumOfPositives(int[] numbers) => numbers.Where(n => n > 0).Sum();
}`},

/* ---------------- 3 ---------------- */
{id:'palindrome',title:'Palindrome checker',difficulty:3,tags:['strings'],
 task:'<p>Return true if the text reads the same forwards and backwards, ignoring case and anything that isn’t a letter or digit.</p><pre>IsPalindrome("Was it a car or a cat I saw?") → true\nIsPalindrome("C# 1") → false</pre>',
 starter:stub('public static bool IsPalindrome(string text)'),
 tests:cs`
        t.Check("IsPalindrome(\"Was it a car or a cat I saw?\")", () => Solution.IsPalindrome("Was it a car or a cat I saw?"), true);
        t.Check("IsPalindrome(\"C# 1\")", () => Solution.IsPalindrome("C# 1"), false);
        t.Check("IsPalindrome(\"\")", () => Solution.IsPalindrome(""), true);
        t.Check("IsPalindrome(\"No 'x' in Nixon\")", () => Solution.IsPalindrome("No 'x' in Nixon"), true, hidden: true);
        t.Check("IsPalindrome(\"12321\")", () => Solution.IsPalindrome("12321"), true, hidden: true);
        t.Check("IsPalindrome(\"ab\")", () => Solution.IsPalindrome("ab"), false, hidden: true);`,
 hints:['<code>char.IsLetterOrDigit</code> picks out the characters that count.','Compare from both ends, moving inwards.'],
 solution:cs`
public static class Solution
{
    public static bool IsPalindrome(string text)
    {
        var cleaned = new string(text.Where(char.IsLetterOrDigit).Select(char.ToLower).ToArray());
        for (int i = 0, j = cleaned.Length - 1; i < j; i++, j--)
        {
            if (cleaned[i] != cleaned[j]) return false;
        }
        return true;
    }
}`},

{id:'word-count',title:'Word counter',difficulty:3,tags:['strings'],
 task:'<p>Count the words. Words are separated by any whitespace (spaces, tabs, new lines), possibly several in a row.</p><pre>CountWords("  The quick\tbrown  fox\n") → 4</pre>',
 starter:stub('public static int CountWords(string text)'),
 tests:cs`
        t.Check("CountWords(\"  The quick\\tbrown  fox\\n\")", () => Solution.CountWords("  The quick\tbrown  fox\n"), 4);
        t.Check("CountWords(\"\")", () => Solution.CountWords(""), 0);
        t.Check("CountWords(\"one\")", () => Solution.CountWords("one"), 1);
        t.Check("CountWords(\"   \")", () => Solution.CountWords("   "), 0, hidden: true);
        t.Check("CountWords(\"a\\n\\nb\\r\\nc\")", () => Solution.CountWords("a\n\nb\r\nc"), 3, hidden: true);`,
 hints:['<code>text.Split((char[])null, StringSplitOptions.RemoveEmptyEntries)</code> splits on all whitespace.','Or count each place where a non-space character follows a space (or the start).'],
 solution:cs`
public static class Solution
{
    public static int CountWords(string text) =>
        text.Split((char[])null, StringSplitOptions.RemoveEmptyEntries).Length;
}`},

{id:'fibonacci',title:'Fibonacci number',difficulty:3,tags:['maths','loops'],
 task:'<p>Return the nth Fibonacci number, where F(0) = 0, F(1) = 1 and F(n) = F(n−1) + F(n−2). n can be up to 90, so make it fast.</p><pre>Fibonacci(10) → 55</pre>',
 starter:stub('public static long Fibonacci(int n)'),
 tests:cs`
        t.Check("Fibonacci(0)", () => Solution.Fibonacci(0), 0L);
        t.Check("Fibonacci(1)", () => Solution.Fibonacci(1), 1L);
        t.Check("Fibonacci(10)", () => Solution.Fibonacci(10), 55L);
        t.Check("Fibonacci(90)", () => Solution.Fibonacci(90), 2880067194370816120L, hidden: true);
        t.Check("Fibonacci(50)", () => Solution.Fibonacci(50), 12586269025L, hidden: true);`,
 hints:['Naive recursion is far too slow for n = 90. Loop instead, keeping just the last two values.'],
 solution:cs`
public static class Solution
{
    public static long Fibonacci(int n)
    {
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) (a, b) = (b, a + b);
        return a;
    }
}`},

{id:'digital-root',title:'Digital root',difficulty:3,tags:['maths','loops'],
 task:'<p>Keep adding up a number’s digits until only one digit is left.</p><pre>DigitalRoot(942)  → 6   (9+4+2 = 15, 1+5 = 6)\nDigitalRoot(7)    → 7</pre>',
 starter:stub('public static int DigitalRoot(int n)'),
 tests:cs`
        t.Check("DigitalRoot(942)", () => Solution.DigitalRoot(942), 6);
        t.Check("DigitalRoot(7)", () => Solution.DigitalRoot(7), 7);
        t.Check("DigitalRoot(0)", () => Solution.DigitalRoot(0), 0);
        var random = new Random();
        for (int i = 0; i < 5; i++) { int n = random.Next(1, int.MaxValue); t.Check($"DigitalRoot({n})", () => Solution.DigitalRoot(n), 1 + (n - 1) % 9, hidden: true); }`,
 hints:['Outer loop while n ≥ 10. Inner loop sums the digits with <code>% 10</code> and <code>/ 10</code>.'],
 solution:cs`
public static class Solution
{
    public static int DigitalRoot(int n)
    {
        while (n >= 10)
        {
            int sum = 0;
            while (n > 0) { sum += n % 10; n /= 10; }
            n = sum;
        }
        return n;
    }
}`},

{id:'remove-duplicates',title:'Remove duplicates',difficulty:3,tags:['collections'],
 task:'<p>Return a new list without repeated values, keeping the first time each value appears, in its original order.</p><pre>RemoveDuplicates([3, 1, 3, 2, 1]) → [3, 1, 2]</pre>',
 starter:stub('public static List<int> RemoveDuplicates(List<int> items)'),
 tests:cs`
        t.Check("RemoveDuplicates([3, 1, 3, 2, 1])", () => Solution.RemoveDuplicates(new List<int> { 3, 1, 3, 2, 1 }), new List<int> { 3, 1, 2 });
        t.Check("RemoveDuplicates([])", () => Solution.RemoveDuplicates(new List<int>()), new List<int>());
        var random = new Random();
        for (int i = 0; i < 4; i++) { var data = Enumerable.Range(0, random.Next(1, 15)).Select(_ => random.Next(0, 6)).ToList(); t.Check($"RemoveDuplicates([{string.Join(", ", data)}])", () => Solution.RemoveDuplicates(new List<int>(data)), data.Distinct().ToList(), hidden: true); }`,
 hints:['A <code>HashSet&lt;int&gt;</code> remembers what you’ve already seen. <code>Add</code> returns false for repeats.'],
 solution:cs`
public static class Solution
{
    public static List<int> RemoveDuplicates(List<int> items)
    {
        var seen = new HashSet<int>();
        var result = new List<int>();
        foreach (int item in items)
        {
            if (seen.Add(item)) result.Add(item);
        }
        return result;
    }
}`},

{id:'missing-number',title:'The missing number',difficulty:3,tags:['arrays','maths'],
 task:'<p>The array holds every number from 1 to n except one, in any order, so n is one more than the array’s length. Find the missing number (it could be n itself).</p><pre>MissingNumber([3, 1, 5, 4]) → 2</pre>',
 starter:stub('public static int MissingNumber(int[] numbers)'),
 tests:cs`
        t.Check("MissingNumber([3, 1, 5, 4])", () => Solution.MissingNumber(new[] { 3, 1, 5, 4 }), 2);
        t.Check("MissingNumber([1])", () => Solution.MissingNumber(new[] { 1 }), 2);
        t.Check("MissingNumber([2])", () => Solution.MissingNumber(new[] { 2 }), 1);
        var random = new Random();
        for (int i = 0; i < 4; i++) { int n = random.Next(2, 200), missing = random.Next(1, n + 1); var data = Enumerable.Range(1, n).Where(x => x != missing).OrderBy(_ => random.Next()).ToArray(); t.Check($"MissingNumber(1..{n} without one)", () => Solution.MissingNumber(data), missing, hidden: true); }`,
 hints:['The array has n − 1 items, so n = Length + 1.','1 + 2 + … + n = n(n + 1) / 2. Subtract the actual total.'],
 solution:cs`
public static class Solution
{
    public static int MissingNumber(int[] numbers)
    {
        int n = numbers.Length + 1;
        return n * (n + 1) / 2 - numbers.Sum();
    }
}`},

{id:'letter-counts',title:'Letter frequencies',difficulty:3,tags:['collections','strings'],
 task:'<p>Count each letter, lower-cased, ignoring anything that isn’t a letter.</p><pre>LetterCounts("Hello!") → { h: 1, e: 1, l: 2, o: 1 }</pre>',
 starter:stub('public static Dictionary<char, int> LetterCounts(string text)'),
 tests:cs`
        t.Check("LetterCounts(\"Hello!\")", () => Solution.LetterCounts("Hello!"), new Dictionary<char, int> { ['h'] = 1, ['e'] = 1, ['l'] = 2, ['o'] = 1 });
        t.Check("LetterCounts(\"\")", () => Solution.LetterCounts(""), new Dictionary<char, int>());
        t.Check("LetterCounts(\"AaA 123\")", () => Solution.LetterCounts("AaA 123"), new Dictionary<char, int> { ['a'] = 3 }, hidden: true);`,
 hints:['<code>counts[c] = counts.GetValueOrDefault(c) + 1;</code>'],
 solution:cs`
public static class Solution
{
    public static Dictionary<char, int> LetterCounts(string text)
    {
        var counts = new Dictionary<char, int>();
        foreach (char raw in text)
        {
            if (!char.IsLetter(raw)) continue;
            char c = char.ToLower(raw);
            counts[c] = counts.GetValueOrDefault(c) + 1;
        }
        return counts;
    }
}`},

{id:'is-prime',title:'Prime test',difficulty:3,tags:['maths','loops'],
 task:'<p>Return true if n is prime. It needs to be quick for numbers up to two billion.</p>',
 starter:stub('public static bool IsPrime(int n)'),
 tests:cs`
        t.Check("IsPrime(2)", () => Solution.IsPrime(2), true);
        t.Check("IsPrime(1)", () => Solution.IsPrime(1), false);
        t.Check("IsPrime(91)", () => Solution.IsPrime(91), false);
        t.Check("IsPrime(97)", () => Solution.IsPrime(97), true);
        t.Check("IsPrime(-7)", () => Solution.IsPrime(-7), false, hidden: true);
        t.Check("IsPrime(2147483647)", () => Solution.IsPrime(2147483647), true, hidden: true);
        t.Check("IsPrime(1000000007)", () => Solution.IsPrime(1000000007), true, hidden: true);
        t.Check("IsPrime(999999999)", () => Solution.IsPrime(999999999), false, hidden: true);`,
 hints:['Only test divisors up to √n.','Careful: <code>d * d</code> can overflow an int near two billion. Use a long.'],
 solution:cs`
public static class Solution
{
    public static bool IsPrime(int n)
    {
        if (n < 2) return false;
        if (n % 2 == 0) return n == 2;
        for (long d = 3; d * d <= n; d += 2)
        {
            if (n % d == 0) return false;
        }
        return true;
    }
}`},

{id:'acronym',title:'Make an acronym',difficulty:3,tags:['strings'],
 task:'<p>Take the first letter of each word, in upper case. Hyphens also separate words, and any other punctuation is ignored.</p><pre>Acronym("Portable Network Graphics")  → "PNG"\nAcronym("Complementary metal-oxide semiconductor") → "CMOS"</pre>',
 starter:stub('public static string Acronym(string phrase)'),
 tests:cs`
        t.Check("Acronym(\"Portable Network Graphics\")", () => Solution.Acronym("Portable Network Graphics"), "PNG");
        t.Check("Acronym(\"Complementary metal-oxide semiconductor\")", () => Solution.Acronym("Complementary metal-oxide semiconductor"), "CMOS");
        t.Check("Acronym(\"First In, First Out\")", () => Solution.Acronym("First In, First Out"), "FIFO", hidden: true);
        t.Check("Acronym(\"  as soon   as possible \")", () => Solution.Acronym("  as soon   as possible "), "ASAP", hidden: true);`,
 hints:['Split on both spaces and hyphens: <code>phrase.Split(new[] { \' \', \'-\' }, StringSplitOptions.RemoveEmptyEntries)</code>.'],
 solution:cs`
public static class Solution
{
    public static string Acronym(string phrase)
    {
        var letters = phrase.Split(new[] { ' ', '-' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(word => word.FirstOrDefault(char.IsLetter))
            .Where(c => c != default(char))
            .Select(char.ToUpper);
        return new string(letters.ToArray());
    }
}`},

{id:'strong-password',title:'Strong password',difficulty:3,tags:['strings'],
 task:'<p>A password is strong if it has at least 8 characters, an upper-case letter, a lower-case letter, a digit, and a character that’s none of those (eg <code>!</code>).</p>',
 starter:stub('public static bool IsStrong(string password)'),
 tests:cs`
        t.Check("IsStrong(\"Passw0rd!\")", () => Solution.IsStrong("Passw0rd!"), true);
        t.Check("IsStrong(\"password\")", () => Solution.IsStrong("password"), false);
        t.Check("IsStrong(\"Pa0!\")", () => Solution.IsStrong("Pa0!"), false);
        t.Check("IsStrong(\"PASSWORD1!\")", () => Solution.IsStrong("PASSWORD1!"), false, hidden: true);
        t.Check("IsStrong(\"Password12\")", () => Solution.IsStrong("Password12"), false, hidden: true);
        t.Check("IsStrong(\"aB3$aB3$\")", () => Solution.IsStrong("aB3$aB3$"), true, hidden: true);`,
 hints:['<code>password.Any(char.IsUpper)</code> and friends make this short.'],
 solution:cs`
public static class Solution
{
    public static bool IsStrong(string password) =>
        password.Length >= 8 &&
        password.Any(char.IsUpper) &&
        password.Any(char.IsLower) &&
        password.Any(char.IsDigit) &&
        password.Any(c => !char.IsLetterOrDigit(c));
}`},

{id:'collatz',title:'Collatz steps',difficulty:3,tags:['maths','loops'],
 task:'<p>Starting from n (n ≥ 1): if it’s even, halve it, otherwise make it 3n + 1. Count the steps needed to reach 1.</p><pre>CollatzSteps(6) → 8   (6 3 10 5 16 8 4 2 1)</pre>',
 starter:stub('public static int CollatzSteps(int n)'),
 tests:cs`
        t.Check("CollatzSteps(6)", () => Solution.CollatzSteps(6), 8);
        t.Check("CollatzSteps(1)", () => Solution.CollatzSteps(1), 0);
        t.Check("CollatzSteps(27)", () => Solution.CollatzSteps(27), 111);
        t.Check("CollatzSteps(837799)", () => Solution.CollatzSteps(837799), 524, hidden: true);`,
 hints:['Values can go higher than int allows for big starts. Do the maths with a <code>long</code>.'],
 solution:cs`
public static class Solution
{
    public static int CollatzSteps(int n)
    {
        long value = n;
        int steps = 0;
        while (value != 1)
        {
            value = value % 2 == 0 ? value / 2 : 3 * value + 1;
            steps++;
        }
        return steps;
    }
}`},

{id:'armstrong',title:'Armstrong numbers',difficulty:3,tags:['maths'],
 task:'<p>An Armstrong number equals the sum of its digits, each raised to the power of how many digits it has. 153 = 1³ + 5³ + 3³. Return whether n (n ≥ 0) is one.</p>',
 starter:stub('public static bool IsArmstrong(int n)'),
 tests:cs`
        t.Check("IsArmstrong(153)", () => Solution.IsArmstrong(153), true);
        t.Check("IsArmstrong(154)", () => Solution.IsArmstrong(154), false);
        t.Check("IsArmstrong(9)", () => Solution.IsArmstrong(9), true);
        t.Check("IsArmstrong(9474)", () => Solution.IsArmstrong(9474), true, hidden: true);
        t.Check("IsArmstrong(10)", () => Solution.IsArmstrong(10), false, hidden: true);
        t.Check("IsArmstrong(0)", () => Solution.IsArmstrong(0), true, hidden: true);`,
 hints:['<code>n.ToString()</code> gives you the digits and how many there are.'],
 solution:cs`
public static class Solution
{
    public static bool IsArmstrong(int n)
    {
        string digits = n.ToString();
        long total = 0;
        foreach (char d in digits) total += (long)Math.Pow(d - '0', digits.Length);
        return total == n;
    }
}`},

/* ---------------- 4 ---------------- */
{id:'anagrams',title:'Anagram check',difficulty:4,tags:['strings','collections'],
 task:'<p>Two phrases are anagrams if they use exactly the same letters. Ignore case, spaces and punctuation.</p><pre>AreAnagrams("Listen", "Silent")             → true\nAreAnagrams("Dormitory", "dirty room!")     → true\nAreAnagrams("abc", "abd")                   → false</pre>',
 starter:stub('public static bool AreAnagrams(string a, string b)'),
 tests:cs`
        t.Check("AreAnagrams(\"Listen\", \"Silent\")", () => Solution.AreAnagrams("Listen", "Silent"), true);
        t.Check("AreAnagrams(\"Dormitory\", \"dirty room!\")", () => Solution.AreAnagrams("Dormitory", "dirty room!"), true);
        t.Check("AreAnagrams(\"abc\", \"abd\")", () => Solution.AreAnagrams("abc", "abd"), false);
        t.Check("AreAnagrams(\"aab\", \"abb\")", () => Solution.AreAnagrams("aab", "abb"), false, hidden: true);
        t.Check("AreAnagrams(\"\", \"!!\")", () => Solution.AreAnagrams("", "!!"), true, hidden: true);`,
 hints:['Clean each phrase to lower-case letters only, sort the letters, and compare the results.'],
 solution:cs`
public static class Solution
{
    public static bool AreAnagrams(string a, string b) => Key(a) == Key(b);

    private static string Key(string text) =>
        new string(text.Where(char.IsLetter).Select(char.ToLower).OrderBy(c => c).ToArray());
}`},

{id:'second-largest',title:'Second largest',difficulty:4,tags:['arrays'],
 task:'<p>Return the second largest <b>distinct</b> value, or <code>null</code> if there isn’t one. Try to do it in a single pass.</p><pre>SecondLargest([4, 9, 9, 2]) → 4\nSecondLargest([5, 5])       → null</pre>',
 starter:stub('public static int? SecondLargest(int[] numbers)'),
 tests:cs`
        t.Check("SecondLargest([4, 9, 9, 2])", () => Solution.SecondLargest(new[] { 4, 9, 9, 2 }), (int?)4);
        t.Check("SecondLargest([5, 5])", () => Solution.SecondLargest(new[] { 5, 5 }), (int?)null);
        t.Check("SecondLargest([])", () => Solution.SecondLargest(new int[0]), (int?)null);
        var random = new Random();
        for (int i = 0; i < 5; i++) { var data = Enumerable.Range(0, random.Next(2, 12)).Select(_ => random.Next(-10, 10)).ToArray(); var d = data.Distinct().OrderByDescending(x => x).ToList(); int? expected = d.Count > 1 ? d[1] : null; t.Check($"SecondLargest([{string.Join(", ", data)}])", () => Solution.SecondLargest(data), expected, hidden: true); }`,
 hints:['Track <code>int? first = null, second = null;</code> and update them as you go.'],
 solution:cs`
public static class Solution
{
    public static int? SecondLargest(int[] numbers)
    {
        int? first = null, second = null;
        foreach (int n in numbers)
        {
            if (first == null || n > first) { second = first; first = n; }
            else if (n != first && (second == null || n > second)) second = n;
        }
        return second;
    }
}`},

{id:'binary',title:'Binary conversion',difficulty:4,tags:['maths','strings'],
 task:'<p>Write both directions without using <code>Convert</code>:</p><pre>ToBinary(13)        → "1101"\nToBinary(0)         → "0"\nFromBinary("101010") → 42</pre>',
 starter:stub('public static string ToBinary(int n)','public static int FromBinary(string bits)'),
 tests:cs`
        t.Check("ToBinary(13)", () => Solution.ToBinary(13), "1101");
        t.Check("ToBinary(0)", () => Solution.ToBinary(0), "0");
        t.Check("FromBinary(\"101010\")", () => Solution.FromBinary("101010"), 42);
        var random = new Random();
        for (int i = 0; i < 5; i++) { int n = random.Next(1, 100000); string bits = Convert.ToString(n, 2); t.Check($"ToBinary({n})", () => Solution.ToBinary(n), bits, hidden: true); t.Check($"FromBinary(\"{bits}\")", () => Solution.FromBinary(bits), n, hidden: true); }`,
 hints:['ToBinary: repeatedly take <code>n % 2</code> (the next bit, from the right) and halve n.','FromBinary: for each bit from the left, <code>value = value * 2 + bit</code>.'],
 solution:cs`
public static class Solution
{
    public static string ToBinary(int n)
    {
        if (n == 0) return "0";
        var bits = new StringBuilder();
        while (n > 0)
        {
            bits.Insert(0, n % 2);
            n /= 2;
        }
        return bits.ToString();
    }

    public static int FromBinary(string bits)
    {
        int value = 0;
        foreach (char bit in bits) value = value * 2 + (bit - '0');
        return value;
    }
}`},

{id:'caesar',title:'Caesar cipher',difficulty:4,tags:['strings'],
 task:'<p>Shift each letter by <code>shift</code> places, wrapping round the alphabet. Keep upper/lower case and leave other characters alone. The shift can be negative or bigger than 26.</p><pre>Caesar("Hello, World!", 3) → "Khoor, Zruog!"\nCaesar("abc", -1)          → "zab"</pre>',
 starter:stub('public static string Caesar(string text, int shift)'),
 tests:cs`
        t.Check("Caesar(\"Hello, World!\", 3)", () => Solution.Caesar("Hello, World!", 3), "Khoor, Zruog!");
        t.Check("Caesar(\"abc\", -1)", () => Solution.Caesar("abc", -1), "zab");
        t.Check("Caesar(\"xyz\", 29)", () => Solution.Caesar("xyz", 29), "abc");
        t.Check("Caesar(\"Zebra-123\", 1)", () => Solution.Caesar("Zebra-123", 1), "Afcsb-123", hidden: true);
        t.Check("round trip", () => Solution.Caesar(Solution.Caesar("The Quick Brown Fox", 11), -11), "The Quick Brown Fox", hidden: true);
        t.Check("Caesar(\"abc\", -27)", () => Solution.Caesar("abc", -27), "zab", hidden: true);`,
 hints:['For a letter: work out its position (0–25), add the shift, and wrap with <code>((x % 26) + 26) % 26</code> so negative values work.'],
 solution:cs`
public static class Solution
{
    public static string Caesar(string text, int shift)
    {
        var result = new StringBuilder(text.Length);
        foreach (char c in text)
        {
            if (char.IsLetter(c) && c < 128)
            {
                char start = char.IsUpper(c) ? 'A' : 'a';
                int position = ((c - start + shift) % 26 + 26) % 26;
                result.Append((char)(start + position));
            }
            else result.Append(c);
        }
        return result.ToString();
    }
}`},

{id:'merge-sorted',title:'Merge two sorted arrays',difficulty:4,tags:['arrays','algorithms'],
 task:'<p>Both arrays are sorted smallest first. Merge them into one sorted array <b>without</b> sorting it afterwards: walk through both at once.</p><pre>MergeSorted([1, 4, 9], [2, 3, 10]) → [1, 2, 3, 4, 9, 10]</pre>',
 starter:stub('public static int[] MergeSorted(int[] a, int[] b)'),
 tests:cs`
        t.Check("MergeSorted([1, 4, 9], [2, 3, 10])", () => Solution.MergeSorted(new[] { 1, 4, 9 }, new[] { 2, 3, 10 }), new[] { 1, 2, 3, 4, 9, 10 });
        t.Check("MergeSorted([], [5])", () => Solution.MergeSorted(new int[0], new[] { 5 }), new[] { 5 });
        var random = new Random();
        for (int i = 0; i < 4; i++) { var a = Enumerable.Range(0, random.Next(0, 8)).Select(_ => random.Next(0, 30)).OrderBy(x => x).ToArray(); var b = Enumerable.Range(0, random.Next(0, 8)).Select(_ => random.Next(0, 30)).OrderBy(x => x).ToArray(); t.Check($"MergeSorted([{string.Join(", ", a)}], [{string.Join(", ", b)}])", () => Solution.MergeSorted(a, b), a.Concat(b).OrderBy(x => x).ToArray(), hidden: true); }`,
 hints:['Keep an index into each array. Repeatedly take the smaller front value, and when one array runs out, copy the rest of the other.'],
 solution:cs`
public static class Solution
{
    public static int[] MergeSorted(int[] a, int[] b)
    {
        var result = new int[a.Length + b.Length];
        int i = 0, j = 0, k = 0;
        while (i < a.Length && j < b.Length) result[k++] = a[i] <= b[j] ? a[i++] : b[j++];
        while (i < a.Length) result[k++] = a[i++];
        while (j < b.Length) result[k++] = b[j++];
        return result;
    }
}`},

{id:'rotate-array',title:'Rotate an array',difficulty:4,tags:['arrays'],
 task:'<p>Return a new array rotated <b>right</b> by k places. k may be bigger than the length, or negative (rotate left).</p><pre>Rotate([1, 2, 3, 4, 5], 2)  → [4, 5, 1, 2, 3]\nRotate([1, 2, 3, 4, 5], -1) → [2, 3, 4, 5, 1]</pre>',
 starter:stub('public static int[] Rotate(int[] items, int k)'),
 tests:cs`
        t.Check("Rotate([1, 2, 3, 4, 5], 2)", () => Solution.Rotate(new[] { 1, 2, 3, 4, 5 }, 2), new[] { 4, 5, 1, 2, 3 });
        t.Check("Rotate([1, 2, 3, 4, 5], -1)", () => Solution.Rotate(new[] { 1, 2, 3, 4, 5 }, -1), new[] { 2, 3, 4, 5, 1 });
        t.Check("Rotate([1, 2, 3], 7)", () => Solution.Rotate(new[] { 1, 2, 3 }, 7), new[] { 3, 1, 2 });
        t.Check("Rotate([], 3)", () => Solution.Rotate(new int[0], 3), new int[0], hidden: true);
        t.Check("Rotate([9], -5)", () => Solution.Rotate(new[] { 9 }, -5), new[] { 9 }, hidden: true);`,
 hints:['Item i moves to position <code>(i + k) mod n</code>, using a mod that’s never negative.'],
 solution:cs`
public static class Solution
{
    public static int[] Rotate(int[] items, int k)
    {
        int n = items.Length;
        var result = new int[n];
        if (n == 0) return result;
        int shift = ((k % n) + n) % n;
        for (int i = 0; i < n; i++) result[(i + shift) % n] = items[i];
        return result;
    }
}`},

{id:'gcd-lcm',title:'GCD and LCM',difficulty:4,tags:['maths','recursion'],
 task:'<p>Write the greatest common divisor using Euclid’s algorithm, and the lowest common multiple. Inputs are positive.</p><pre>Gcd(48, 18) → 6\nLcm(4, 6)   → 12</pre>',
 starter:stub('public static long Gcd(long a, long b)','public static long Lcm(long a, long b)'),
 tests:cs`
        t.Check("Gcd(48, 18)", () => Solution.Gcd(48, 18), 6L);
        t.Check("Gcd(17, 5)", () => Solution.Gcd(17, 5), 1L);
        t.Check("Lcm(4, 6)", () => Solution.Lcm(4, 6), 12L);
        t.Check("Lcm(21, 6)", () => Solution.Lcm(21, 6), 42L);
        t.Check("Gcd(1071, 462)", () => Solution.Gcd(1071, 462), 21L, hidden: true);
        t.Check("Lcm(1000000, 999999)", () => Solution.Lcm(1000000, 999999), 999999000000L, hidden: true);`,
 hints:['Euclid: gcd(a, b) = gcd(b, a mod b), and gcd(a, 0) = a.','Lcm = a / gcd × b. Divide first to avoid overflow.'],
 solution:cs`
public static class Solution
{
    public static long Gcd(long a, long b) => b == 0 ? a : Gcd(b, a % b);

    public static long Lcm(long a, long b) => a / Gcd(a, b) * b;
}`},

{id:'transpose',title:'Transpose a matrix',difficulty:4,tags:['arrays'],
 task:'<p>Swap rows and columns of a rectangular jagged array.</p><pre>Transpose([[1, 2, 3],\n           [4, 5, 6]]) → [[1, 4], [2, 5], [3, 6]]</pre>',
 starter:stub('public static int[][] Transpose(int[][] matrix)'),
 tests:cs`
        t.Check("Transpose 2 × 3", () => Solution.Transpose(new[] { new[] { 1, 2, 3 }, new[] { 4, 5, 6 } }), new[] { new[] { 1, 4 }, new[] { 2, 5 }, new[] { 3, 6 } });
        t.Check("Transpose 1 × 1", () => Solution.Transpose(new[] { new[] { 7 } }), new[] { new[] { 7 } });
        t.Check("Transpose 3 × 1", () => Solution.Transpose(new[] { new[] { 1 }, new[] { 2 }, new[] { 3 } }), new[] { new[] { 1, 2, 3 } }, hidden: true);`,
 hints:['The result has <code>matrix[0].Length</code> rows, and <code>result[c][r] = matrix[r][c]</code>.'],
 solution:cs`
public static class Solution
{
    public static int[][] Transpose(int[][] matrix)
    {
        int rows = matrix.Length, columns = matrix[0].Length;
        var result = new int[columns][];
        for (int c = 0; c < columns; c++)
        {
            result[c] = new int[rows];
            for (int r = 0; r < rows; r++) result[c][r] = matrix[r][c];
        }
        return result;
    }
}`},

{id:'common-prefix',title:'Longest common prefix',difficulty:4,tags:['strings'],
 task:'<p>Return the longest string that every word starts with (empty if there’s none, or no words).</p><pre>LongestCommonPrefix(["flower", "flow", "flight"]) → "fl"</pre>',
 starter:stub('public static string LongestCommonPrefix(string[] words)'),
 tests:cs`
        t.Check("[flower, flow, flight]", () => Solution.LongestCommonPrefix(new[] { "flower", "flow", "flight" }), "fl");
        t.Check("[dog, racecar, car]", () => Solution.LongestCommonPrefix(new[] { "dog", "racecar", "car" }), "");
        t.Check("[]", () => Solution.LongestCommonPrefix(new string[0]), "");
        t.Check("[interstellar, internet, interval]", () => Solution.LongestCommonPrefix(new[] { "interstellar", "internet", "interval" }), "inter", hidden: true);
        t.Check("[same, same]", () => Solution.LongestCommonPrefix(new[] { "same", "same" }), "same", hidden: true);
        t.Check("[a]", () => Solution.LongestCommonPrefix(new[] { "a" }), "a", hidden: true);`,
 hints:['Start with the first word as the prefix and shorten it until every word starts with it.'],
 solution:cs`
public static class Solution
{
    public static string LongestCommonPrefix(string[] words)
    {
        if (words.Length == 0) return "";
        string prefix = words[0];
        foreach (var word in words)
        {
            while (!word.StartsWith(prefix, StringComparison.Ordinal)) prefix = prefix[..^1];
        }
        return prefix;
    }
}`},

{id:'pascal',title:'Pascal’s triangle',difficulty:4,tags:['arrays','maths'],
 task:'<p>Return the first <code>rows</code> rows of Pascal’s triangle. Each number is the sum of the two above it.</p><pre>Pascal(4) → [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]</pre>',
 starter:stub('public static List<List<int>> Pascal(int rows)'),
 tests:cs`
        t.Check("Pascal(4)", () => Solution.Pascal(4), new List<List<int>> { new() { 1 }, new() { 1, 1 }, new() { 1, 2, 1 }, new() { 1, 3, 3, 1 } });
        t.Check("Pascal(0)", () => Solution.Pascal(0), new List<List<int>>());
        t.Check("Pascal(10) last row", () => Solution.Pascal(10)[9], new List<int> { 1, 9, 36, 84, 126, 126, 84, 36, 9, 1 }, hidden: true);`,
 hints:['Each new row starts and ends with 1. The middle values are <code>previous[i - 1] + previous[i]</code>.'],
 solution:cs`
public static class Solution
{
    public static List<List<int>> Pascal(int rows)
    {
        var triangle = new List<List<int>>();
        for (int r = 0; r < rows; r++)
        {
            var row = new List<int> { 1 };
            for (int i = 1; i < r; i++) row.Add(triangle[r - 1][i - 1] + triangle[r - 1][i]);
            if (r > 0) row.Add(1);
            triangle.Add(row);
        }
        return triangle;
    }
}`},

{id:'weather-stats',title:'Weather statistics',difficulty:4,tags:['linq','records'],
 task:'<p>A record <code>Reading(string City, double Temperature)</code> is provided. Write:</p><ul><li><code>string HottestCity(List&lt;Reading&gt; readings)</code>, the city with the single hottest reading</li><li><code>double AverageFor(List&lt;Reading&gt; readings, string city)</code>, which returns 0 if there are no readings for that city</li><li><code>List&lt;string&gt; CitiesAbove(List&lt;Reading&gt; readings, double limit)</code>, the cities whose <b>average</b> is above the limit, in alphabetical order</li></ul>',
 starter:cs`
public record Reading(string City, double Temperature);

public static class Solution
{
    public static string HottestCity(List<Reading> readings)
    {
        throw new NotImplementedException();
    }

    public static double AverageFor(List<Reading> readings, string city)
    {
        throw new NotImplementedException();
    }

    public static List<string> CitiesAbove(List<Reading> readings, double limit)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        var data = new List<Reading> { new("Leeds", 14), new("Rome", 29.5), new("Leeds", 18), new("Oslo", 4), new("Rome", 21), new("Oslo", 9) };
        t.Check("HottestCity", () => Solution.HottestCity(data), "Rome");
        t.Check("AverageFor(\"Leeds\")", () => Solution.AverageFor(data, "Leeds"), 16.0);
        t.Check("AverageFor(\"Paris\")", () => Solution.AverageFor(data, "Paris"), 0.0);
        t.Check("CitiesAbove(10)", () => Solution.CitiesAbove(data, 10), new List<string> { "Leeds", "Rome" });
        t.Check("CitiesAbove(30)", () => Solution.CitiesAbove(data, 30), new List<string>(), hidden: true);`,
 hints:['<code>readings.MaxBy(r =&gt; r.Temperature).City</code>','CitiesAbove: <code>GroupBy(r =&gt; r.City)</code>, keep groups whose <code>Average</code> is above the limit, then sort the keys.'],
 solution:cs`
public record Reading(string City, double Temperature);

public static class Solution
{
    public static string HottestCity(List<Reading> readings) => readings.MaxBy(r => r.Temperature).City;

    public static double AverageFor(List<Reading> readings, string city)
    {
        var matching = readings.Where(r => r.City == city).ToList();
        return matching.Count == 0 ? 0 : matching.Average(r => r.Temperature);
    }

    public static List<string> CitiesAbove(List<Reading> readings, double limit) =>
        readings.GroupBy(r => r.City)
            .Where(g => g.Average(r => r.Temperature) > limit)
            .Select(g => g.Key)
            .OrderBy(city => city, StringComparer.Ordinal)
            .ToList();
}`},

/* ---------------- 5 ---------------- */
{id:'two-sum',title:'Two sum',difficulty:5,tags:['arrays','collections','algorithms'],
 task:'<p>Find the two positions whose values add up to <code>target</code>, and return them as <code>(i, j)</code> with i &lt; j. There’s exactly one answer. Aim for one pass with a dictionary, not two nested loops.</p><pre>TwoSum([2, 7, 11, 15], 9) → (0, 1)\nTwoSum([3, 2, 4], 6)      → (1, 2)</pre>',
 starter:stub('public static (int, int) TwoSum(int[] numbers, int target)'),
 tests:cs`
        t.Check("TwoSum([2, 7, 11, 15], 9)", () => Solution.TwoSum(new[] { 2, 7, 11, 15 }, 9), (0, 1));
        t.Check("TwoSum([3, 2, 4], 6)", () => Solution.TwoSum(new[] { 3, 2, 4 }, 6), (1, 2));
        t.Check("TwoSum([3, 3], 6)", () => Solution.TwoSum(new[] { 3, 3 }, 6), (0, 1));
        var big = Enumerable.Range(1, 20000).Select(x => x * 2).ToArray();
        t.Check("TwoSum(20,000 even numbers, 79998)", () => Solution.TwoSum(big, 79998), (19998, 19999), hidden: true);
        t.Check("TwoSum([-5, 10, 4, 1], -1)", () => Solution.TwoSum(new[] { -5, 10, 4, 1 }, -1), (0, 2), hidden: true);`,
 hints:['For each value, the partner you need is <code>target - value</code>. Have you seen it already?','Store each value’s index in a <code>Dictionary&lt;int, int&gt;</code> after checking it.'],
 solution:cs`
public static class Solution
{
    public static (int, int) TwoSum(int[] numbers, int target)
    {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < numbers.Length; i++)
        {
            if (seen.TryGetValue(target - numbers[i], out int j)) return (j, i);
            seen[numbers[i]] = i;
        }
        throw new ArgumentException("No pair adds up to the target.");
    }
}`},

{id:'roman-to-int',title:'Roman numerals → number',difficulty:5,tags:['strings','maths'],
 task:'<p>Convert a valid Roman numeral (1 to 3999) to an int. A smaller value before a larger one is subtracted: IV = 4, XC = 90.</p><pre>FromRoman("MCMXCIV") → 1994</pre>',
 starter:stub('public static int FromRoman(string roman)'),
 tests:cs`
        t.Check("FromRoman(\"III\")", () => Solution.FromRoman("III"), 3);
        t.Check("FromRoman(\"IV\")", () => Solution.FromRoman("IV"), 4);
        t.Check("FromRoman(\"MCMXCIV\")", () => Solution.FromRoman("MCMXCIV"), 1994);
        t.Check("FromRoman(\"MMMCMXCIX\")", () => Solution.FromRoman("MMMCMXCIX"), 3999, hidden: true);
        t.Check("FromRoman(\"XLII\")", () => Solution.FromRoman("XLII"), 42, hidden: true);
        t.Check("FromRoman(\"CDXLIV\")", () => Solution.FromRoman("CDXLIV"), 444, hidden: true);`,
 hints:['Look up each letter’s value. If the next letter is bigger, subtract this one. Otherwise add it.'],
 solution:cs`
public static class Solution
{
    private static readonly Dictionary<char, int> Values = new()
    {
        ['I'] = 1, ['V'] = 5, ['X'] = 10, ['L'] = 50, ['C'] = 100, ['D'] = 500, ['M'] = 1000
    };

    public static int FromRoman(string roman)
    {
        int total = 0;
        for (int i = 0; i < roman.Length; i++)
        {
            int value = Values[roman[i]];
            bool smallerThanNext = i + 1 < roman.Length && value < Values[roman[i + 1]];
            total += smallerThanNext ? -value : value;
        }
        return total;
    }
}`},

{id:'int-to-roman',title:'Number → Roman numerals',difficulty:5,tags:['strings','maths'],
 task:'<p>Convert 1–3999 to Roman numerals, using the subtractive forms (IV, IX, XL, XC, CD, CM).</p><pre>ToRoman(1994) → "MCMXCIV"\nToRoman(58)   → "LVIII"</pre>',
 starter:stub('public static string ToRoman(int number)'),
 tests:cs`
        t.Check("ToRoman(4)", () => Solution.ToRoman(4), "IV");
        t.Check("ToRoman(58)", () => Solution.ToRoman(58), "LVIII");
        t.Check("ToRoman(1994)", () => Solution.ToRoman(1994), "MCMXCIV");
        t.Check("ToRoman(3999)", () => Solution.ToRoman(3999), "MMMCMXCIX", hidden: true);
        t.Check("ToRoman(444)", () => Solution.ToRoman(444), "CDXLIV", hidden: true);
        t.Check("ToRoman(1)", () => Solution.ToRoman(1), "I", hidden: true);`,
 hints:['Make a table from biggest to smallest that includes the pairs: 1000 M, 900 CM, 500 D, 400 CD, …, 1 I.','Repeatedly subtract the biggest value that fits, appending its symbol.'],
 solution:cs`
public static class Solution
{
    private static readonly (int Value, string Symbol)[] Table =
    {
        (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
        (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")
    };

    public static string ToRoman(int number)
    {
        var result = new StringBuilder();
        foreach (var (value, symbol) in Table)
        {
            while (number >= value)
            {
                result.Append(symbol);
                number -= value;
            }
        }
        return result.ToString();
    }
}`},

{id:'run-length',title:'Run-length encoding',difficulty:5,tags:['strings'],
 task:'<p>Write both directions. Counts can be more than one digit, and only letters are encoded.</p><pre>Encode("AAAABBBCCD")  → "4A3B2C1D"\nDecode("12W1B3W")     → "WWWWWWWWWWWWBWWW"</pre>',
 starter:stub('public static string Encode(string text)','public static string Decode(string encoded)'),
 tests:cs`
        t.Check("Encode(\"AAAABBBCCD\")", () => Solution.Encode("AAAABBBCCD"), "4A3B2C1D");
        t.Check("Decode(\"12W1B3W\")", () => Solution.Decode("12W1B3W"), "WWWWWWWWWWWWBWWW");
        t.Check("Encode(\"\")", () => Solution.Encode(""), "");
        var random = new Random();
        for (int i = 0; i < 4; i++) { var text = new string(Enumerable.Range(0, random.Next(1, 40)).Select(_ => "ABC"[random.Next(3) / 2 + (random.Next(5) == 0 ? 1 : 0)]).ToArray()); t.Check($"Decode(Encode(\"{text}\"))", () => Solution.Decode(Solution.Encode(text)), text, hidden: true); }
        t.Check("Encode 15 Zs", () => Solution.Encode(new string('Z', 15)), "15Z", hidden: true);`,
 hints:['Decode: build up a number from digits until you hit a letter, then append that letter that many times.'],
 solution:cs`
public static class Solution
{
    public static string Encode(string text)
    {
        var result = new StringBuilder();
        for (int i = 0; i < text.Length;)
        {
            int j = i;
            while (j < text.Length && text[j] == text[i]) j++;
            result.Append(j - i).Append(text[i]);
            i = j;
        }
        return result.ToString();
    }

    public static string Decode(string encoded)
    {
        var result = new StringBuilder();
        int count = 0;
        foreach (char c in encoded)
        {
            if (char.IsDigit(c)) count = count * 10 + (c - '0');
            else
            {
                result.Append(c, count);
                count = 0;
            }
        }
        return result.ToString();
    }
}`},

{id:'shopping-cart',title:'Shopping cart',difficulty:5,tags:['oop','collections'],
 task:'<p>Write <code>public class Cart</code>:</p><ul><li><code>void Add(string item, decimal price, int quantity = 1)</code>: adding an item that’s already in the cart increases its quantity (keep the first price)</li><li><code>bool Remove(string item)</code>: removes it completely, returning false if it wasn’t there</li><li><code>int ItemCount</code>: the total quantity of all items</li><li><code>decimal Total</code>: the sum of price × quantity, after any discount</li><li><code>void ApplyDiscount(int percent)</code>: 0–100, applied to the total (applying again replaces the old discount). Throw <code>ArgumentOutOfRangeException</code> outside that range.</li></ul>',
 starter:cs`
public class Cart
{
}
`,
 tests:cs`
        t.Check("two items", () => { var c = new Cart(); c.Add("Tea", 2.50m, 2); c.Add("Cake", 3m); return (c.ItemCount, c.Total); }, (3, 8.00m));
        t.Check("adding again increases quantity", () => { var c = new Cart(); c.Add("Tea", 2.50m); c.Add("Tea", 9.99m, 3); return (c.ItemCount, c.Total); }, (4, 10.00m));
        t.Check("Remove", () => { var c = new Cart(); c.Add("Tea", 2m); return (c.Remove("Tea"), c.Remove("Tea"), c.ItemCount); }, (true, false, 0));
        t.Check("25% discount", () => { var c = new Cart(); c.Add("Book", 20m, 2); c.ApplyDiscount(25); return c.Total; }, 30m);
        t.Check("discount replaced, not stacked", () => { var c = new Cart(); c.Add("Book", 100m); c.ApplyDiscount(50); c.ApplyDiscount(10); return c.Total; }, 90m);
        t.Throws<ArgumentOutOfRangeException>("ApplyDiscount(120)", () => new Cart().ApplyDiscount(120));
        t.Check("empty cart", () => (new Cart().ItemCount, new Cart().Total), (0, 0m), hidden: true);
        t.Throws<ArgumentOutOfRangeException>("ApplyDiscount(-1)", () => new Cart().ApplyDiscount(-1), hidden: true);`,
 hints:['Store items in a <code>Dictionary&lt;string, (decimal Price, int Quantity)&gt;</code>.','Total = sum × (100 − discount) / 100.'],
 solution:cs`
public class Cart
{
    private readonly Dictionary<string, (decimal Price, int Quantity)> items = new();
    private int discountPercent;

    public void Add(string item, decimal price, int quantity = 1)
    {
        if (items.TryGetValue(item, out var existing)) items[item] = (existing.Price, existing.Quantity + quantity);
        else items[item] = (price, quantity);
    }

    public bool Remove(string item) => items.Remove(item);

    public int ItemCount => items.Values.Sum(line => line.Quantity);

    public decimal Total => items.Values.Sum(line => line.Price * line.Quantity) * (100 - discountPercent) / 100;

    public void ApplyDiscount(int percent)
    {
        if (percent < 0 || percent > 100) throw new ArgumentOutOfRangeException(nameof(percent));
        discountPercent = percent;
    }
}`},

{id:'max-profit',title:'Best time to sell',difficulty:5,tags:['arrays','algorithms'],
 task:'<p><code>prices[i]</code> is a share price on day i. Buy once and sell once, on a later day, to make the most profit. Return 0 if no profit is possible. Do it in one pass.</p><pre>MaxProfit([7, 1, 5, 3, 6, 4]) → 5   (buy at 1, sell at 6)</pre>',
 starter:stub('public static int MaxProfit(int[] prices)'),
 tests:cs`
        t.Check("MaxProfit([7, 1, 5, 3, 6, 4])", () => Solution.MaxProfit(new[] { 7, 1, 5, 3, 6, 4 }), 5);
        t.Check("MaxProfit([7, 6, 4, 3, 1])", () => Solution.MaxProfit(new[] { 7, 6, 4, 3, 1 }), 0);
        t.Check("MaxProfit([])", () => Solution.MaxProfit(new int[0]), 0);
        var random = new Random();
        for (int i = 0; i < 4; i++) { var p = Enumerable.Range(0, random.Next(2, 30)).Select(_ => random.Next(1, 100)).ToArray(); int best = 0; for (int a = 0; a < p.Length; a++) for (int b = a + 1; b < p.Length; b++) best = Math.Max(best, p[b] - p[a]); t.Check($"MaxProfit([{string.Join(", ", p)}])", () => Solution.MaxProfit(p), best, hidden: true); }`,
 hints:['Track the lowest price so far. On each day, the best you could do selling today is price − lowest.'],
 solution:cs`
public static class Solution
{
    public static int MaxProfit(int[] prices)
    {
        int lowest = int.MaxValue, best = 0;
        foreach (int price in prices)
        {
            lowest = Math.Min(lowest, price);
            best = Math.Max(best, price - lowest);
        }
        return best;
    }
}`},

{id:'binary-search',title:'Binary search',difficulty:5,tags:['algorithms','arrays'],
 task:'<p>The array is sorted smallest first. Return the index of <code>target</code>, or -1. Halve the search range each step: don’t loop through every item.</p>',
 starter:stub('public static int BinarySearch(int[] sorted, int target)'),
 tests:cs`
        var data = new[] { 1, 3, 5, 7, 9, 11, 13 };
        t.Check("find 7", () => Solution.BinarySearch(data, 7), 3);
        t.Check("find 1", () => Solution.BinarySearch(data, 1), 0);
        t.Check("find 13", () => Solution.BinarySearch(data, 13), 6);
        t.Check("find 4", () => Solution.BinarySearch(data, 4), -1);
        t.Check("empty array", () => Solution.BinarySearch(new int[0], 4), -1);
        var big = Enumerable.Range(0, 1000000).Select(x => x * 3).ToArray();
        t.Check("find 2,999,997 in a million items", () => Solution.BinarySearch(big, 2999997), 999999, hidden: true);
        t.Check("find 1,500,001 (missing) in a million items", () => Solution.BinarySearch(big, 1500001), -1, hidden: true);`,
 hints:['Keep <code>low</code> and <code>high</code>. Look at the middle, then throw away the half that can’t contain the target.','Loop while <code>low &lt;= high</code>, and use <code>low + (high - low) / 2</code> for the middle.'],
 solution:cs`
public static class Solution
{
    public static int BinarySearch(int[] sorted, int target)
    {
        int low = 0, high = sorted.Length - 1;
        while (low <= high)
        {
            int middle = low + (high - low) / 2;
            if (sorted[middle] == target) return middle;
            if (sorted[middle] < target) low = middle + 1;
            else high = middle - 1;
        }
        return -1;
    }
}`},

{id:'insertion-sort',title:'Insertion sort',difficulty:5,tags:['algorithms','sorting'],
 task:'<p>Sort the array <b>in place</b> (smallest first) with insertion sort. Don’t use <code>Array.Sort</code> or LINQ.</p>',
 starter:stub('public static void InsertionSort(int[] items)'),
 tests:cs`
        t.That("[5, 2, 9, 1, 5, 6]", () => { var a = new[] { 5, 2, 9, 1, 5, 6 }; Solution.InsertionSort(a); return a.SequenceEqual(new[] { 1, 2, 5, 5, 6, 9 }); }, "[1, 2, 5, 5, 6, 9]");
        t.That("[]", () => { var a = new int[0]; Solution.InsertionSort(a); return a.Length == 0; }, "[]");
        var random = new Random();
        for (int i = 0; i < 4; i++) { var a = Enumerable.Range(0, random.Next(1, 60)).Select(_ => random.Next(-100, 100)).ToArray(); var expected = a.OrderBy(x => x).ToArray(); t.That($"random array of {a.Length}", () => { var copy = (int[])a.Clone(); Solution.InsertionSort(copy); return copy.SequenceEqual(expected); }, "sorted", hidden: true); }`,
 hints:['Grow a sorted section from the left. Take the next item and shift bigger items one place right until you find its spot.'],
 solution:cs`
public static class Solution
{
    public static void InsertionSort(int[] items)
    {
        for (int i = 1; i < items.Length; i++)
        {
            int current = items[i], j = i - 1;
            while (j >= 0 && items[j] > current)
            {
                items[j + 1] = items[j];
                j--;
            }
            items[j + 1] = current;
        }
    }
}`},

{id:'sieve',title:'Sieve of Eratosthenes',difficulty:5,tags:['maths','algorithms'],
 task:'<p>Return every prime up to and including n, smallest first, using the sieve: cross off the multiples of each prime.</p><pre>PrimesUpTo(20) → [2, 3, 5, 7, 11, 13, 17, 19]</pre>',
 starter:stub('public static List<int> PrimesUpTo(int n)'),
 tests:cs`
        t.Check("PrimesUpTo(20)", () => Solution.PrimesUpTo(20), new List<int> { 2, 3, 5, 7, 11, 13, 17, 19 });
        t.Check("PrimesUpTo(1)", () => Solution.PrimesUpTo(1), new List<int>());
        t.Check("PrimesUpTo(2)", () => Solution.PrimesUpTo(2), new List<int> { 2 });
        t.Check("count of primes up to 100,000", () => Solution.PrimesUpTo(100000).Count, 9592, hidden: true);`,
 hints:['Make a <code>bool[] composite = new bool[n + 1]</code>.','For each p starting at 2 that isn’t crossed off, cross off p², p² + p, p² + 2p, …'],
 solution:cs`
public static class Solution
{
    public static List<int> PrimesUpTo(int n)
    {
        var primes = new List<int>();
        if (n < 2) return primes;
        var composite = new bool[n + 1];
        for (int p = 2; p <= n; p++)
        {
            if (composite[p]) continue;
            primes.Add(p);
            for (long multiple = (long)p * p; multiple <= n; multiple += p) composite[multiple] = true;
        }
        return primes;
    }
}`},

{id:'generic-stack',title:'Build a generic stack',difficulty:5,tags:['oop','generics','data structures'],
 task:'<p>Write <code>public class MyStack&lt;T&gt;</code> <b>backed by an array</b> that doubles in size when full (don’t use <code>Stack&lt;T&gt;</code> or <code>List&lt;T&gt;</code>):</p><ul><li><code>void Push(T item)</code></li><li><code>T Pop()</code> and <code>T Peek()</code>, which throw <code>InvalidOperationException</code> when empty</li><li><code>int Count</code> and <code>bool IsEmpty</code></li></ul>',
 starter:cs`
public class MyStack<T>
{
    private T[] items = new T[4];
    private int count;
}
`,
 tests:cs`
        t.Check("push 1, 2, 3 then pop", () => { var s = new MyStack<int>(); s.Push(1); s.Push(2); s.Push(3); return (s.Pop(), s.Peek(), s.Count); }, (3, 2, 2));
        t.Check("new stack IsEmpty", () => new MyStack<string>().IsEmpty, true);
        t.Throws<InvalidOperationException>("Pop on empty", () => new MyStack<int>().Pop());
        t.Throws<InvalidOperationException>("Peek on empty", () => new MyStack<int>().Peek());
        t.Check("grows past its starting size", () => { var s = new MyStack<int>(); for (int i = 0; i < 1000; i++) s.Push(i); int total = 0; while (!s.IsEmpty) total += s.Pop(); return total; }, 499500);
        t.Check("works with strings", () => { var s = new MyStack<string>(); s.Push("a"); s.Push("b"); return s.Pop() + s.Pop(); }, "ba", hidden: true);`,
 hints:['Push: if <code>count == items.Length</code>, <code>Array.Resize(ref items, items.Length * 2)</code> first.','Pop: <code>count--</code> and return <code>items[count]</code>.'],
 solution:cs`
public class MyStack<T>
{
    private T[] items = new T[4];
    private int count;

    public int Count => count;
    public bool IsEmpty => count == 0;

    public void Push(T item)
    {
        if (count == items.Length) Array.Resize(ref items, items.Length * 2);
        items[count++] = item;
    }

    public T Peek()
    {
        if (count == 0) throw new InvalidOperationException("The stack is empty.");
        return items[count - 1];
    }

    public T Pop()
    {
        T item = Peek();
        items[--count] = default!;
        return item;
    }
}`},

{id:'shapes',title:'Shape hierarchy',difficulty:5,tags:['oop','inheritance'],
 task:'<p>Write an <code>abstract class Shape</code> with <code>abstract double Area()</code> and <code>abstract string Name { get; }</code>, plus a normal method <code>string Describe()</code> → <code>"Circle with area 3.14"</code> (area to 2 decimal places).</p><p>Then <code>Circle(double radius)</code>, <code>Square(double side)</code> and <code>Triangle(double baseLength, double height)</code>, and <code>public static class Shapes</code> with <code>string Largest(List&lt;Shape&gt; shapes)</code>, which returns the Name of the shape with the biggest area.</p>',
 starter:cs`
public abstract class Shape
{
}

public static class Shapes
{
    public static string Largest(List<Shape> shapes)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        t.Check("new Circle(1).Describe()", () => new Circle(1).Describe(), "Circle with area 3.14");
        t.Check("new Square(3).Area()", () => new Square(3).Area(), 9.0);
        t.Check("new Triangle(4, 5).Area()", () => new Triangle(4, 5).Area(), 10.0);
        t.Check("Triangle Name", () => new Triangle(1, 1).Name, "Triangle");
        t.Check("Largest", () => Shapes.Largest(new List<Shape> { new Square(2), new Circle(1.5), new Triangle(10, 1) }), "Circle");
        t.Check("new Square(2.5).Describe()", () => new Square(2.5).Describe(), "Square with area 6.25", hidden: true);
        t.That("Shape is abstract", () => typeof(Shape).IsAbstract, "Shape is abstract", hidden: true);`,
 hints:['Each derived class: <code>public override string Name =&gt; "Square";</code> and <code>public override double Area() =&gt; side * side;</code>','Describe lives in Shape: <code>$"{Name} with area {Area():F2}"</code>.'],
 solution:cs`
public abstract class Shape
{
    public abstract double Area();
    public abstract string Name { get; }
    public string Describe() => $"{Name} with area {Area():F2}";
}

public class Circle : Shape
{
    private readonly double radius;
    public Circle(double radius) => this.radius = radius;
    public override string Name => "Circle";
    public override double Area() => Math.PI * radius * radius;
}

public class Square : Shape
{
    private readonly double side;
    public Square(double side) => this.side = side;
    public override string Name => "Square";
    public override double Area() => side * side;
}

public class Triangle : Shape
{
    private readonly double baseLength, height;
    public Triangle(double baseLength, double height) { this.baseLength = baseLength; this.height = height; }
    public override string Name => "Triangle";
    public override double Area() => 0.5 * baseLength * height;
}

public static class Shapes
{
    public static string Largest(List<Shape> shapes) => shapes.MaxBy(s => s.Area()).Name;
}`},

{id:'matrix-multiply',title:'Matrix multiplication',difficulty:5,tags:['arrays','maths'],
 task:'<p>Multiply two matrices (jagged arrays). If the number of columns in a doesn’t match the number of rows in b, throw <code>ArgumentException</code>.</p><pre>[[1, 2],    [[5, 6],     [[19, 22],\n [3, 4]]  ×  [7, 8]]  =   [43, 50]]</pre>',
 starter:stub('public static int[][] Multiply(int[][] a, int[][] b)'),
 tests:cs`
        t.Check("2 × 2 by 2 × 2", () => Solution.Multiply(new[] { new[] { 1, 2 }, new[] { 3, 4 } }, new[] { new[] { 5, 6 }, new[] { 7, 8 } }), new[] { new[] { 19, 22 }, new[] { 43, 50 } });
        t.Check("1 × 3 by 3 × 1", () => Solution.Multiply(new[] { new[] { 1, 2, 3 } }, new[] { new[] { 4 }, new[] { 5 }, new[] { 6 } }), new[] { new[] { 32 } });
        t.Throws<ArgumentException>("incompatible sizes", () => Solution.Multiply(new[] { new[] { 1, 2 } }, new[] { new[] { 1, 2 } }));
        t.Check("identity", () => Solution.Multiply(new[] { new[] { 1, 0 }, new[] { 0, 1 } }, new[] { new[] { 9, 8 }, new[] { 7, 6 } }), new[] { new[] { 9, 8 }, new[] { 7, 6 } }, hidden: true);`,
 hints:['result[i][j] = the sum over k of a[i][k] × b[k][j].'],
 solution:cs`
public static class Solution
{
    public static int[][] Multiply(int[][] a, int[][] b)
    {
        if (a[0].Length != b.Length) throw new ArgumentException("Columns of a must equal rows of b.");
        var result = new int[a.Length][];
        for (int i = 0; i < a.Length; i++)
        {
            result[i] = new int[b[0].Length];
            for (int j = 0; j < b[0].Length; j++)
                for (int k = 0; k < b.Length; k++)
                    result[i][j] += a[i][k] * b[k][j];
        }
        return result;
    }
}`},

/* ---------------- 6 ---------------- */
{id:'merge-sort',title:'Merge sort',difficulty:6,tags:['algorithms','sorting','recursion'],
 task:'<p>Return a sorted copy of the list using merge sort: split in half, sort each half recursively, then merge. No built-in sorting.</p>',
 starter:stub('public static List<int> MergeSort(List<int> items)'),
 tests:cs`
        t.Check("MergeSort([38, 27, 43, 3, 9, 82, 10])", () => Solution.MergeSort(new List<int> { 38, 27, 43, 3, 9, 82, 10 }), new List<int> { 3, 9, 10, 27, 38, 43, 82 });
        t.Check("MergeSort([])", () => Solution.MergeSort(new List<int>()), new List<int>());
        var random = new Random();
        var big = Enumerable.Range(0, 5000).Select(_ => random.Next(-10000, 10000)).ToList();
        t.Check("5,000 random numbers", () => Solution.MergeSort(new List<int>(big)), big.OrderBy(x => x).ToList(), hidden: true);
        t.Check("already sorted", () => Solution.MergeSort(Enumerable.Range(0, 100).ToList()), Enumerable.Range(0, 100).ToList(), hidden: true);`,
 hints:['Base case: a list of 0 or 1 items is already sorted.','<code>items.GetRange(0, middle)</code> and <code>items.GetRange(middle, items.Count - middle)</code> split it.'],
 solution:cs`
public static class Solution
{
    public static List<int> MergeSort(List<int> items)
    {
        if (items.Count <= 1) return new List<int>(items);
        int middle = items.Count / 2;
        var left = MergeSort(items.GetRange(0, middle));
        var right = MergeSort(items.GetRange(middle, items.Count - middle));
        var merged = new List<int>(items.Count);
        int i = 0, j = 0;
        while (i < left.Count && j < right.Count) merged.Add(left[i] <= right[j] ? left[i++] : right[j++]);
        while (i < left.Count) merged.Add(left[i++]);
        while (j < right.Count) merged.Add(right[j++]);
        return merged;
    }
}`},

{id:'spiral',title:'Spiral order',difficulty:6,tags:['arrays','algorithms'],
 task:'<p>Return the values of a rectangular matrix in clockwise spiral order, starting at the top left.</p><pre>[[1, 2, 3],\n [4, 5, 6],   → [1, 2, 3, 6, 9, 8, 7, 4, 5]\n [7, 8, 9]]</pre>',
 starter:stub('public static List<int> SpiralOrder(int[][] matrix)'),
 tests:cs`
        t.Check("3 × 3", () => Solution.SpiralOrder(new[] { new[] { 1, 2, 3 }, new[] { 4, 5, 6 }, new[] { 7, 8, 9 } }), new List<int> { 1, 2, 3, 6, 9, 8, 7, 4, 5 });
        t.Check("3 × 4", () => Solution.SpiralOrder(new[] { new[] { 1, 2, 3, 4 }, new[] { 5, 6, 7, 8 }, new[] { 9, 10, 11, 12 } }), new List<int> { 1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7 });
        t.Check("1 × 1", () => Solution.SpiralOrder(new[] { new[] { 7 } }), new List<int> { 7 });
        t.Check("4 × 1 column", () => Solution.SpiralOrder(new[] { new[] { 1 }, new[] { 2 }, new[] { 3 }, new[] { 4 } }), new List<int> { 1, 2, 3, 4 }, hidden: true);
        t.Check("1 × 4 row", () => Solution.SpiralOrder(new[] { new[] { 1, 2, 3, 4 } }), new List<int> { 1, 2, 3, 4 }, hidden: true);`,
 hints:['Keep four boundaries: top, bottom, left and right. Walk each edge, then shrink that boundary.','Check the boundaries haven’t crossed before walking the bottom and left edges.'],
 solution:cs`
public static class Solution
{
    public static List<int> SpiralOrder(int[][] matrix)
    {
        var result = new List<int>();
        int top = 0, bottom = matrix.Length - 1, left = 0, right = matrix[0].Length - 1;
        while (top <= bottom && left <= right)
        {
            for (int c = left; c <= right; c++) result.Add(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) result.Add(matrix[r][right]);
            right--;
            if (top <= bottom)
            {
                for (int c = right; c >= left; c--) result.Add(matrix[bottom][c]);
                bottom--;
            }
            if (left <= right)
            {
                for (int r = bottom; r >= top; r--) result.Add(matrix[r][left]);
                left++;
            }
        }
        return result;
    }
}`},

{id:'top-words',title:'Most common words',difficulty:6,tags:['linq','strings','collections'],
 task:'<p>Return the <code>n</code> most frequent words, most frequent first, with ties in alphabetical order. Words are made of letters and apostrophes, and the counting ignores case (return them lower case).</p><pre>TopWords("The cat and the hat. THE END, and that is that!", 3) → ["the", "and", "that"]</pre>',
 starter:stub('public static List<string> TopWords(string text, int n)'),
 tests:cs`
        t.Check("TopWords(…, 3)", () => Solution.TopWords("The cat and the hat. THE END, and that is that!", 3), new List<string> { "the", "and", "that" });
        t.Check("TopWords(\"b a c b a\", 5)", () => Solution.TopWords("b a c b a", 5), new List<string> { "a", "b", "c" });
        t.Check("TopWords(\"\", 2)", () => Solution.TopWords("", 2), new List<string>());
        t.Check("apostrophes are part of words", () => Solution.TopWords("don't don't do", 1), new List<string> { "don't" }, hidden: true);
        t.Check("punctuation is ignored", () => Solution.TopWords("Yes! yes? YES... no", 2), new List<string> { "yes", "no" }, hidden: true);`,
 hints:['<code>Regex.Matches(text.ToLower(), "[a-z\']+")</code> pulls out the words (add <code>using System.Text.RegularExpressions;</code>).','Group, then <code>OrderByDescending(g =&gt; g.Count()).ThenBy(g =&gt; g.Key)</code>, then <code>Take(n)</code>.'],
 solution:cs`
using System.Text.RegularExpressions;

public static class Solution
{
    public static List<string> TopWords(string text, int n) =>
        Regex.Matches(text.ToLower(), "[a-z']+")
            .Select(m => m.Value)
            .GroupBy(word => word)
            .OrderByDescending(g => g.Count())
            .ThenBy(g => g.Key, StringComparer.Ordinal)
            .Take(n)
            .Select(g => g.Key)
            .ToList();
}`},

{id:'sudoku-validator',title:'Sudoku validator',difficulty:6,tags:['arrays','collections'],
 task:'<p>Given a completed 9 × 9 grid, return true if every row, every column and every 3 × 3 box contains the digits 1–9 exactly once.</p>',
 starter:stub('public static bool IsValidSudoku(int[][] grid)'),
 tests:cs`
        int[][] Solved() => new[] {
            new[] {5,3,4,6,7,8,9,1,2}, new[] {6,7,2,1,9,5,3,4,8}, new[] {1,9,8,3,4,2,5,6,7},
            new[] {8,5,9,7,6,1,4,2,3}, new[] {4,2,6,8,5,3,7,9,1}, new[] {7,1,3,9,2,4,8,5,6},
            new[] {9,6,1,5,3,7,2,8,4}, new[] {2,8,7,4,1,9,6,3,5}, new[] {3,4,5,2,8,6,1,7,9} };
        t.Check("a valid grid", () => Solution.IsValidSudoku(Solved()), true);
        t.Check("two cells swapped in a row", () => { var g = Solved(); (g[0][0], g[0][1]) = (g[0][1], g[0][0]); return Solution.IsValidSudoku(g); }, false);
        t.Check("a 0 in the grid", () => { var g = Solved(); g[4][4] = 0; return Solution.IsValidSudoku(g); }, false);
        t.Check("rows fine but boxes wrong", () => { var rows = Enumerable.Range(0, 9).Select(r => Enumerable.Range(0, 9).Select(c => (r + c) % 9 + 1).ToArray()).ToArray(); return Solution.IsValidSudoku(rows); }, false, hidden: true);
        t.Check("columns swapped within a band (still valid)", () => { var g = Solved(); foreach (var row in g) (row[0], row[1]) = (row[1], row[0]); return Solution.IsValidSudoku(g); }, true, hidden: true);`,
 hints:['Use a HashSet for each row, column and box, or check each group with <code>OrderBy(x =&gt; x).SequenceEqual(1..9)</code>.','Cell (r, c) is in box <code>(r / 3) * 3 + c / 3</code>.'],
 solution:cs`
public static class Solution
{
    public static bool IsValidSudoku(int[][] grid)
    {
        var rows = new HashSet<int>[9]; var columns = new HashSet<int>[9]; var boxes = new HashSet<int>[9];
        for (int i = 0; i < 9; i++) { rows[i] = new(); columns[i] = new(); boxes[i] = new(); }
        for (int r = 0; r < 9; r++)
        {
            for (int c = 0; c < 9; c++)
            {
                int value = grid[r][c];
                if (value < 1 || value > 9) return false;
                if (!rows[r].Add(value) || !columns[c].Add(value) || !boxes[r / 3 * 3 + c / 3].Add(value)) return false;
            }
        }
        return true;
    }
}`},

{id:'queue-from-stacks',title:'Queue from two stacks',difficulty:6,tags:['data structures','generics'],
 task:'<p>Write <code>public class StackQueue&lt;T&gt;</code>, a first-in-first-out queue that uses only two <code>Stack&lt;T&gt;</code> objects inside. It needs <code>Enqueue</code>, <code>Dequeue</code> and <code>Peek</code> (both throw <code>InvalidOperationException</code> when empty), and <code>Count</code>. Each operation should be fast on average: don’t move every item on every call.</p>',
 starter:cs`
public class StackQueue<T>
{
    private readonly Stack<T> incoming = new();
    private readonly Stack<T> outgoing = new();
}
`,
 tests:cs`
        t.Check("FIFO order", () => { var q = new StackQueue<int>(); q.Enqueue(1); q.Enqueue(2); q.Enqueue(3); return (q.Dequeue(), q.Dequeue(), q.Count); }, (1, 2, 1));
        t.Check("interleaved", () => { var q = new StackQueue<string>(); q.Enqueue("a"); q.Enqueue("b"); var x = q.Dequeue(); q.Enqueue("c"); return x + q.Peek() + q.Dequeue() + q.Dequeue(); }, "abbc");
        t.Throws<InvalidOperationException>("Dequeue on empty", () => new StackQueue<int>().Dequeue());
        t.Check("100,000 items", () => { var q = new StackQueue<int>(); long total = 0; for (int i = 0; i < 100000; i++) { q.Enqueue(i); if (i % 3 == 0) total += q.Dequeue(); } while (q.Count > 0) total += q.Dequeue(); return total; }, 4999950000L, hidden: true);
        t.Throws<InvalidOperationException>("Peek on empty", () => new StackQueue<int>().Peek(), hidden: true);`,
 hints:['Push new items onto <code>incoming</code>.','To dequeue: if <code>outgoing</code> is empty, pop everything from incoming onto outgoing (which reverses the order). Then pop from outgoing.'],
 solution:cs`
public class StackQueue<T>
{
    private readonly Stack<T> incoming = new();
    private readonly Stack<T> outgoing = new();

    public int Count => incoming.Count + outgoing.Count;

    public void Enqueue(T item) => incoming.Push(item);

    public T Dequeue()
    {
        Refill();
        return outgoing.Pop();
    }

    public T Peek()
    {
        Refill();
        return outgoing.Peek();
    }

    private void Refill()
    {
        if (outgoing.Count == 0)
        {
            while (incoming.Count > 0) outgoing.Push(incoming.Pop());
        }
        if (outgoing.Count == 0) throw new InvalidOperationException("The queue is empty.");
    }
}`},

{id:'quicksort',title:'Quicksort',difficulty:6,tags:['algorithms','sorting','recursion'],
 task:'<p>Sort the array <b>in place</b> with quicksort: pick a pivot, partition the items around it, then recurse on each side. No built-in sorting.</p>',
 starter:stub('public static void QuickSort(int[] items)'),
 tests:cs`
        t.That("[3, 6, 8, 10, 1, 2, 1]", () => { var a = new[] { 3, 6, 8, 10, 1, 2, 1 }; Solution.QuickSort(a); return a.SequenceEqual(new[] { 1, 1, 2, 3, 6, 8, 10 }); }, "[1, 1, 2, 3, 6, 8, 10]");
        t.That("[]", () => { var a = new int[0]; Solution.QuickSort(a); return true; }, "no crash");
        var random = new Random();
        var big = Enumerable.Range(0, 20000).Select(_ => random.Next(-50000, 50000)).ToArray();
        t.That("20,000 random numbers", () => { var copy = (int[])big.Clone(); Solution.QuickSort(copy); return copy.SequenceEqual(big.OrderBy(x => x)); }, "sorted", hidden: true);
        t.That("20,000 already sorted (bad pivots get slow)", () => { var a = Enumerable.Range(0, 20000).ToArray(); Solution.QuickSort(a); return a.SequenceEqual(Enumerable.Range(0, 20000)); }, "sorted", hidden: true);
        t.That("5,000 copies of the same number", () => { var a = Enumerable.Repeat(7, 5000).ToArray(); Solution.QuickSort(a); return a.All(x => x == 7); }, "sorted", hidden: true);`,
 hints:['Write a helper <code>Sort(int[] a, int low, int high)</code> and recurse on the two partitions.','Choose the <i>middle</i> element as the pivot. Picking the first one makes already-sorted input very slow.'],
 solution:cs`
public static class Solution
{
    public static void QuickSort(int[] items) => Sort(items, 0, items.Length - 1);

    private static void Sort(int[] a, int low, int high)
    {
        while (low < high)
        {
            int pivot = a[low + (high - low) / 2];
            int i = low, j = high;
            while (i <= j)
            {
                while (a[i] < pivot) i++;
                while (a[j] > pivot) j--;
                if (i <= j) { (a[i], a[j]) = (a[j], a[i]); i++; j--; }
            }
            // Recurse into the smaller side and loop on the larger one to keep the call stack shallow.
            if (j - low < high - i) { Sort(a, low, j); low = i; }
            else { Sort(a, i, high); high = j; }
        }
    }
}`},

{id:'merge-intervals',title:'Merge intervals',difficulty:6,tags:['algorithms','sorting'],
 task:'<p>Merge every overlapping interval and return the result sorted by start. Intervals that just touch, like (1, 3) and (3, 5), also merge.</p><pre>[(1, 3), (8, 10), (2, 6), (15, 18)] → [(1, 6), (8, 10), (15, 18)]</pre>',
 starter:stub('public static List<(int Start, int End)> Merge(List<(int Start, int End)> intervals)'),
 tests:cs`
        t.Check("[(1,3), (8,10), (2,6), (15,18)]", () => Solution.Merge(new List<(int, int)> { (1, 3), (8, 10), (2, 6), (15, 18) }), new List<(int, int)> { (1, 6), (8, 10), (15, 18) });
        t.Check("touching", () => Solution.Merge(new List<(int, int)> { (1, 3), (3, 5) }), new List<(int, int)> { (1, 5) });
        t.Check("empty", () => Solution.Merge(new List<(int, int)>()), new List<(int, int)>());
        t.Check("one inside another", () => Solution.Merge(new List<(int, int)> { (1, 10), (2, 3), (4, 5) }), new List<(int, int)> { (1, 10) }, hidden: true);
        t.Check("unsorted, separate", () => Solution.Merge(new List<(int, int)> { (20, 21), (1, 2), (5, 6) }), new List<(int, int)> { (1, 2), (5, 6), (20, 21) }, hidden: true);`,
 hints:['Sort by Start first. Then walk through, extending the last merged interval whenever the next one starts at or before its end.'],
 solution:cs`
public static class Solution
{
    public static List<(int Start, int End)> Merge(List<(int Start, int End)> intervals)
    {
        var result = new List<(int Start, int End)>();
        foreach (var interval in intervals.OrderBy(i => i.Start))
        {
            if (result.Count > 0 && interval.Start <= result[^1].End)
                result[^1] = (result[^1].Start, Math.Max(result[^1].End, interval.End));
            else
                result.Add(interval);
        }
        return result;
    }
}`},

{id:'game-of-life',title:'Game of Life',difficulty:6,tags:['arrays','simulation'],
 task:'<p>Return the next generation of Conway’s Game of Life. Cells off the edge count as dead.</p><ul><li>A live cell with 2 or 3 live neighbours survives. Otherwise it dies.</li><li>A dead cell with exactly 3 live neighbours comes alive.</li></ul><p>Don’t change the input grid.</p>',
 starter:stub('public static bool[][] NextGeneration(bool[][] grid)'),
 tests:cs`
        bool[][] Parse(params string[] rows) => rows.Select(r => r.Select(c => c == '#').ToArray()).ToArray();
        string Show(bool[][] g) => string.Join("/", g.Select(r => new string(r.Select(c => c ? '#' : '.').ToArray())));
        t.Check("blinker flips", () => Show(Solution.NextGeneration(Parse(".....", "..#..", "..#..", "..#..", "....."))), ".....,.....,.###.,.....,.....".Replace(',', '/'));
        t.Check("block stays", () => Show(Solution.NextGeneration(Parse("....", ".##.", ".##.", "...."))), "..../.##./.##./....");
        t.Check("lonely cell dies", () => Show(Solution.NextGeneration(Parse("...", ".#.", "..."))), ".../.../...");
        t.Check("input unchanged", () => { var g = Parse("###"); Solution.NextGeneration(g); return Show(g); }, "###", hidden: true);
        t.Check("glider step", () => Show(Solution.NextGeneration(Parse(".#...", "..#..", "###..", ".....", "....."))), "...../#.#../.##../.#.../.....", hidden: true);`,
 hints:['Make a new grid. For each cell, count live neighbours in the 8 surrounding positions, skipping any that are off the grid.'],
 solution:cs`
public static class Solution
{
    public static bool[][] NextGeneration(bool[][] grid)
    {
        int rows = grid.Length, columns = grid[0].Length;
        var next = new bool[rows][];
        for (int r = 0; r < rows; r++)
        {
            next[r] = new bool[columns];
            for (int c = 0; c < columns; c++)
            {
                int neighbours = 0;
                for (int dr = -1; dr <= 1; dr++)
                    for (int dc = -1; dc <= 1; dc++)
                    {
                        if (dr == 0 && dc == 0) continue;
                        int nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < columns && grid[nr][nc]) neighbours++;
                    }
                next[r][c] = grid[r][c] ? neighbours == 2 || neighbours == 3 : neighbours == 3;
            }
        }
        return next;
    }
}`},

{id:'group-anagrams',title:'Group the anagrams',difficulty:6,tags:['collections','strings','linq'],
 task:'<p>Group words that are anagrams of each other. Inside each group, keep the words in their original order. Order the groups by where their first word appeared.</p><pre>["eat", "tea", "tan", "ate", "nat", "bat"] → [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]</pre>',
 starter:stub('public static List<List<string>> GroupAnagrams(string[] words)'),
 tests:cs`
        t.Check("eat, tea, tan, ate, nat, bat", () => Solution.GroupAnagrams(new[] { "eat", "tea", "tan", "ate", "nat", "bat" }), new List<List<string>> { new() { "eat", "tea", "ate" }, new() { "tan", "nat" }, new() { "bat" } });
        t.Check("no words", () => Solution.GroupAnagrams(new string[0]), new List<List<string>>());
        t.Check("repeats", () => Solution.GroupAnagrams(new[] { "a", "a", "b" }), new List<List<string>> { new() { "a", "a" }, new() { "b" } }, hidden: true);`,
 hints:['Two words are anagrams when their letters sorted are equal, so use that as a dictionary key.','LINQ’s <code>GroupBy</code> keeps groups in the order they first appear.'],
 solution:cs`
public static class Solution
{
    public static List<List<string>> GroupAnagrams(string[] words) =>
        words.GroupBy(w => new string(w.OrderBy(c => c).ToArray()))
             .Select(g => g.ToList())
             .ToList();
}`},

{id:'class-results',title:'Class results report',difficulty:6,tags:['linq','records'],
 task:'<p>A record <code>Result(string Student, string Subject, int Mark)</code> is provided. In <code>Solution</code> write:</p><ul><li><code>Dictionary&lt;string, double&gt; AverageBySubject(List&lt;Result&gt; results)</code></li><li><code>string BestStudent(List&lt;Result&gt; results)</code>: the highest average mark across all of their results (ties → alphabetical)</li><li><code>List&lt;string&gt; AllAbove(List&lt;Result&gt; results, int mark)</code>: students whose <i>every</i> mark is above <code>mark</code>, in alphabetical order</li></ul>',
 starter:cs`
public record Result(string Student, string Subject, int Mark);

public static class Solution
{
    public static Dictionary<string, double> AverageBySubject(List<Result> results)
    {
        throw new NotImplementedException();
    }

    public static string BestStudent(List<Result> results)
    {
        throw new NotImplementedException();
    }

    public static List<string> AllAbove(List<Result> results, int mark)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        var data = new List<Result> {
            new("Zoe", "Maths", 80), new("Zoe", "Physics", 70), new("Amir", "Maths", 90), new("Amir", "Physics", 60),
            new("Bea", "Maths", 50), new("Bea", "Physics", 95), new("Bea", "CS", 85) };
        t.Check("AverageBySubject", () => Solution.AverageBySubject(data), new Dictionary<string, double> { ["Maths"] = 220.0 / 3, ["Physics"] = 75.0, ["CS"] = 85.0 });
        t.Check("BestStudent", () => Solution.BestStudent(data), "Bea");
        t.Check("AllAbove(65)", () => Solution.AllAbove(data, 65), new List<string> { "Zoe" });
        t.Check("AllAbove(40)", () => Solution.AllAbove(data, 40), new List<string> { "Amir", "Bea", "Zoe" });
        t.Check("BestStudent tie → alphabetical", () => Solution.BestStudent(new List<Result> { new("Max", "A", 50), new("Kim", "A", 50) }), "Kim", hidden: true);`,
 hints:['<code>GroupBy(r =&gt; r.Student)</code>, then work out each group’s <code>Average(r =&gt; r.Mark)</code>.','For BestStudent: <code>OrderByDescending(average).ThenBy(name).First()</code>.'],
 solution:cs`
public record Result(string Student, string Subject, int Mark);

public static class Solution
{
    public static Dictionary<string, double> AverageBySubject(List<Result> results) =>
        results.GroupBy(r => r.Subject).ToDictionary(g => g.Key, g => g.Average(r => r.Mark));

    public static string BestStudent(List<Result> results) =>
        results.GroupBy(r => r.Student)
            .OrderByDescending(g => g.Average(r => r.Mark))
            .ThenBy(g => g.Key, StringComparer.Ordinal)
            .First().Key;

    public static List<string> AllAbove(List<Result> results, int mark) =>
        results.GroupBy(r => r.Student)
            .Where(g => g.All(r => r.Mark > mark))
            .Select(g => g.Key)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToList();
}`},

{id:'max-meetings',title:'Most meetings in one room',difficulty:6,tags:['algorithms','sorting'],
 task:'<p>Each meeting is <code>(Start, End)</code>. Return the most meetings that can be held in one room without overlapping. A meeting can start at the exact time another ends.</p><pre>[(1, 4), (3, 5), (0, 6), (5, 7), (8, 9), (5, 9)] → 3</pre>',
 starter:stub('public static int MaxMeetings((int Start, int End)[] meetings)'),
 tests:cs`
        t.Check("example", () => Solution.MaxMeetings(new[] { (1, 4), (3, 5), (0, 6), (5, 7), (8, 9), (5, 9) }), 3);
        t.Check("back to back", () => Solution.MaxMeetings(new[] { (1, 2), (2, 3), (3, 4) }), 3);
        t.Check("none", () => Solution.MaxMeetings(new (int, int)[0]), 0);
        t.Check("all overlap", () => Solution.MaxMeetings(new[] { (1, 10), (2, 9), (3, 8) }), 1, hidden: true);
        t.Check("long one first", () => Solution.MaxMeetings(new[] { (0, 100), (1, 2), (3, 4), (5, 6) }), 3, hidden: true);`,
 hints:['Greedy works here: always choose the meeting that <b>ends</b> earliest among those that still fit.'],
 solution:cs`
public static class Solution
{
    public static int MaxMeetings((int Start, int End)[] meetings)
    {
        int count = 0, freeFrom = int.MinValue;
        foreach (var meeting in meetings.OrderBy(m => m.End))
        {
            if (meeting.Start >= freeFrom)
            {
                count++;
                freeFrom = meeting.End;
            }
        }
        return count;
    }
}`},

{id:'fetch-all',title:'Fetch everything at once',difficulty:6,tags:['async'],
 task:'<p>A slow method <code>FetchAsync(int id)</code> is provided: it waits 20 ms and returns <code>"item ID"</code>. Write <code>Task&lt;List&lt;string&gt;&gt; FetchAllAsync(int[] ids)</code>, which fetches all of them <b>at the same time</b> and returns the results in the same order as the ids. Fetching 50 should take nowhere near 50 × 20 ms.</p>',
 starter:cs`
public static class Solution
{
    public static async Task<string> FetchAsync(int id)
    {
        await Task.Delay(20);
        return $"item {id}";
    }

    public static async Task<List<string>> FetchAllAsync(int[] ids)
    {
        throw new NotImplementedException();
    }
}
`,
 tests:cs`
        await t.CheckAsync("FetchAllAsync([3, 1, 2])", () => Solution.FetchAllAsync(new[] { 3, 1, 2 }), new List<string> { "item 3", "item 1", "item 2" });
        await t.CheckAsync("FetchAllAsync([])", () => Solution.FetchAllAsync(new int[0]), new List<string>());
        var watch = System.Diagnostics.Stopwatch.StartNew();
        var all = await Solution.FetchAllAsync(Enumerable.Range(1, 50).ToArray());
        long ms = watch.ElapsedMilliseconds;
        t.That("50 fetches run at the same time", () => ms < 500 && all.Count == 50, "under 500 ms", () => ms + " ms for " + all.Count + " items");`,
 hints:['Start every task first: <code>var tasks = ids.Select(FetchAsync).ToList();</code>','<code>await Task.WhenAll(tasks)</code> returns the results in the same order as the tasks.'],
 solution:cs`
public static class Solution
{
    public static async Task<string> FetchAsync(int id)
    {
        await Task.Delay(20);
        return $"item {id}";
    }

    public static async Task<List<string>> FetchAllAsync(int[] ids)
    {
        string[] results = await Task.WhenAll(ids.Select(FetchAsync));
        return results.ToList();
    }
}`},

/* ---------------- 7 ---------------- */
{id:'longest-unique',title:'Longest run without repeats',difficulty:7,tags:['strings','algorithms'],
 task:'<p>Return the length of the longest substring with no repeated characters. Inputs can be long, so aim for one pass (a “sliding window”).</p><pre>LongestUnique("abcabcbb") → 3   ("abc")\nLongestUnique("pwwkew")   → 3   ("wke")</pre>',
 starter:stub('public static int LongestUnique(string text)'),
 tests:cs`
        t.Check("\"abcabcbb\"", () => Solution.LongestUnique("abcabcbb"), 3);
        t.Check("\"bbbbb\"", () => Solution.LongestUnique("bbbbb"), 1);
        t.Check("\"pwwkew\"", () => Solution.LongestUnique("pwwkew"), 3);
        t.Check("\"\"", () => Solution.LongestUnique(""), 0);
        t.Check("\"abba\"", () => Solution.LongestUnique("abba"), 2, hidden: true);
        var random = new Random(7);
        var longText = new string(Enumerable.Range(0, 100000).Select(_ => (char)('a' + random.Next(26))).ToArray()) + "abcdefghijklmnopqrstuvwxyz";
        t.Check("100,000 characters ending with the alphabet", () => Solution.LongestUnique(longText), 26, hidden: true);`,
 hints:['Keep a window [start, i] with no repeats, and remember the last position of each character in a dictionary.','When you see a character already inside the window, move start to just after its previous position.'],
 solution:cs`
public static class Solution
{
    public static int LongestUnique(string text)
    {
        var lastSeen = new Dictionary<char, int>();
        int best = 0, start = 0;
        for (int i = 0; i < text.Length; i++)
        {
            if (lastSeen.TryGetValue(text[i], out int previous) && previous >= start) start = previous + 1;
            lastSeen[text[i]] = i;
            best = Math.Max(best, i - start + 1);
        }
        return best;
    }
}`},

{id:'count-islands',title:'Count the islands',difficulty:7,tags:['algorithms','graphs','recursion'],
 task:'<p>In the grid, <code>#</code> is land and <code>.</code> is water. Count the islands: groups of land joined up, down, left or right (not diagonally).</p><pre>##...\n##..#   → 4\n..#..\n...##</pre>',
 starter:stub('public static int CountIslands(string[] grid)'),
 tests:cs`
        t.Check("example", () => Solution.CountIslands(new[] { "##...", "##..#", "..#..", "...##" }), 4);
        t.Check("all water", () => Solution.CountIslands(new[] { "...", "..." }), 0);
        t.Check("diagonals don't join", () => Solution.CountIslands(new[] { "#.#", ".#.", "#.#" }), 5);
        t.Check("one big U shape", () => Solution.CountIslands(new[] { "#.#", "#.#", "###" }), 1, hidden: true);
        var big = Enumerable.Range(0, 200).Select(r => new string(Enumerable.Range(0, 200).Select(c => r % 2 == 0 || c == 0 ? '#' : '.').ToArray())).ToArray();
        t.Check("200 × 200 comb (deep search)", () => Solution.CountIslands(big), 1, hidden: true);`,
 hints:['Loop over every cell. When you find unvisited land, count an island, then “flood” it: mark every connected land cell as visited.','A queue (breadth-first search) avoids running out of stack on huge islands.'],
 solution:cs`
public static class Solution
{
    public static int CountIslands(string[] grid)
    {
        int rows = grid.Length, columns = rows == 0 ? 0 : grid[0].Length, islands = 0;
        var visited = new bool[rows, columns];
        var queue = new Queue<(int R, int C)>();
        for (int r = 0; r < rows; r++)
        {
            for (int c = 0; c < columns; c++)
            {
                if (grid[r][c] != '#' || visited[r, c]) continue;
                islands++;
                visited[r, c] = true;
                queue.Enqueue((r, c));
                while (queue.Count > 0)
                {
                    var (cr, cc) = queue.Dequeue();
                    foreach (var (nr, nc) in new[] { (cr + 1, cc), (cr - 1, cc), (cr, cc + 1), (cr, cc - 1) })
                    {
                        if (nr < 0 || nr >= rows || nc < 0 || nc >= columns || visited[nr, nc] || grid[nr][nc] != '#') continue;
                        visited[nr, nc] = true;
                        queue.Enqueue((nr, nc));
                    }
                }
            }
        }
        return islands;
    }
}`},

{id:'rpn',title:'Reverse Polish calculator',difficulty:7,tags:['data structures','strings'],
 task:'<p>Evaluate an expression in Reverse Polish Notation, where each operator comes after its two operands. Tokens are separated by spaces, and the operators are <code>+ - * /</code>. Numbers may be negative or decimals. Throw <code>InvalidOperationException</code> if the expression is malformed.</p><pre>EvaluateRpn("3 4 + 2 *")     → 14\nEvaluateRpn("5 1 2 + 4 * + 3 -") → 14</pre>',
 starter:stub('public static double EvaluateRpn(string expression)'),
 tests:cs`
        t.Check("\"3 4 + 2 *\"", () => Solution.EvaluateRpn("3 4 + 2 *"), 14.0);
        t.Check("\"5 1 2 + 4 * + 3 -\"", () => Solution.EvaluateRpn("5 1 2 + 4 * + 3 -"), 14.0);
        t.Check("\"10 4 /\"", () => Solution.EvaluateRpn("10 4 /"), 2.5);
        t.Check("\"-3 2 *\"", () => Solution.EvaluateRpn("-3 2 *"), -6.0);
        t.Throws<InvalidOperationException>("\"1 +\"", () => Solution.EvaluateRpn("1 +"));
        t.Throws<InvalidOperationException>("\"1 2\"", () => Solution.EvaluateRpn("1 2"), hidden: true);
        t.Check("\"2.5 2 * 1 -\"", () => Solution.EvaluateRpn("2.5 2 * 1 -"), 4.0, hidden: true);`,
 hints:['Push numbers onto a <code>Stack&lt;double&gt;</code>. On an operator, pop two (the second popped is the left side), apply it, and push the result.','At the end there must be exactly one value left. Parse with <code>CultureInfo.InvariantCulture</code>.'],
 solution:cs`
using System.Globalization;

public static class Solution
{
    public static double EvaluateRpn(string expression)
    {
        var stack = new Stack<double>();
        foreach (var token in expression.Split(' ', StringSplitOptions.RemoveEmptyEntries))
        {
            if (token is "+" or "-" or "*" or "/")
            {
                if (stack.Count < 2) throw new InvalidOperationException("Not enough operands for " + token);
                double right = stack.Pop(), left = stack.Pop();
                stack.Push(token switch { "+" => left + right, "-" => left - right, "*" => left * right, _ => left / right });
            }
            else stack.Push(double.Parse(token, CultureInfo.InvariantCulture));
        }
        if (stack.Count != 1) throw new InvalidOperationException("The expression didn't reduce to one value.");
        return stack.Pop();
    }
}`},

{id:'linked-list',title:'Build a linked list',difficulty:7,tags:['data structures','generics','oop'],
 task:'<p>Write <code>public class SinglyLinkedList&lt;T&gt;</code> using your own node class (no List or LinkedList inside):</p><ul><li><code>void AddLast(T value)</code> and <code>void AddFirst(T value)</code></li><li><code>int Count</code></li><li><code>T Get(int index)</code> and <code>void RemoveAt(int index)</code>, which throw <code>ArgumentOutOfRangeException</code> for a bad index</li><li><code>void Reverse()</code>, which reverses the list in place by relinking the nodes</li><li><code>T[] ToArray()</code></li></ul>',
 starter:cs`
public class SinglyLinkedList<T>
{
    private class Node
    {
        public T Value;
        public Node Next;
        public Node(T value) => Value = value;
    }

    private Node head;
    private int count;
}
`,
 tests:cs`
        t.Check("AddLast ×3, AddFirst", () => { var l = new SinglyLinkedList<int>(); l.AddLast(1); l.AddLast(2); l.AddLast(3); l.AddFirst(0); return l.ToArray(); }, new[] { 0, 1, 2, 3 });
        t.Check("Get(2)", () => { var l = new SinglyLinkedList<string>(); l.AddLast("a"); l.AddLast("b"); l.AddLast("c"); return l.Get(2); }, "c");
        t.Check("RemoveAt(0) and RemoveAt(last), then Count", () => { var l = new SinglyLinkedList<int>(); foreach (var x in new[] { 1, 2, 3, 4 }) l.AddLast(x); l.RemoveAt(0); l.RemoveAt(2); return string.Join(", ", l.ToArray()) + " | Count " + l.Count; }, "2, 3 | Count 2");
        t.Check("Reverse", () => { var l = new SinglyLinkedList<int>(); foreach (var x in new[] { 1, 2, 3, 4, 5 }) l.AddLast(x); l.Reverse(); return l.ToArray(); }, new[] { 5, 4, 3, 2, 1 });
        t.Throws<ArgumentOutOfRangeException>("Get(5) on 2 items", () => { var l = new SinglyLinkedList<int>(); l.AddLast(1); l.AddLast(2); l.Get(5); });
        t.Check("Reverse empty", () => { var l = new SinglyLinkedList<int>(); l.Reverse(); return l.ToArray(); }, new int[0], hidden: true);
        t.Check("AddLast after RemoveAt(last)", () => { var l = new SinglyLinkedList<int>(); l.AddLast(1); l.AddLast(2); l.RemoveAt(1); l.AddLast(9); return l.ToArray(); }, new[] { 1, 9 }, hidden: true);
        t.Throws<ArgumentOutOfRangeException>("RemoveAt(-1)", () => new SinglyLinkedList<int>().RemoveAt(-1), hidden: true);`,
 hints:['AddLast: walk to the last node (or keep a <code>tail</code> field) and set its Next.','Reverse: walk through with <code>previous</code>, <code>current</code> and <code>next</code> variables, pointing each node back at the previous one.'],
 solution:cs`
public class SinglyLinkedList<T>
{
    private class Node
    {
        public T Value;
        public Node Next;
        public Node(T value) => Value = value;
    }

    private Node head;
    private int count;

    public int Count => count;

    public void AddFirst(T value)
    {
        head = new Node(value) { Next = head };
        count++;
    }

    public void AddLast(T value)
    {
        var node = new Node(value);
        if (head == null) head = node;
        else
        {
            var current = head;
            while (current.Next != null) current = current.Next;
            current.Next = node;
        }
        count++;
    }

    private Node NodeAt(int index)
    {
        if (index < 0 || index >= count) throw new ArgumentOutOfRangeException(nameof(index));
        var current = head;
        for (int i = 0; i < index; i++) current = current.Next;
        return current;
    }

    public T Get(int index) => NodeAt(index).Value;

    public void RemoveAt(int index)
    {
        if (index < 0 || index >= count) throw new ArgumentOutOfRangeException(nameof(index));
        if (index == 0) head = head.Next;
        else
        {
            var before = NodeAt(index - 1);
            before.Next = before.Next.Next;
        }
        count--;
    }

    public void Reverse()
    {
        Node previous = null, current = head;
        while (current != null)
        {
            var next = current.Next;
            current.Next = previous;
            previous = current;
            current = next;
        }
        head = previous;
    }

    public T[] ToArray()
    {
        var result = new T[count];
        int i = 0;
        for (var current = head; current != null; current = current.Next) result[i++] = current.Value;
        return result;
    }
}`},

{id:'subsets',title:'All subsets',difficulty:7,tags:['recursion','algorithms'],
 task:'<p>Return every subset (the power set) of a set of distinct numbers, including the empty set. Any order is accepted.</p><pre>Subsets([1, 2, 3]) → [], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]</pre>',
 starter:stub('public static List<List<int>> Subsets(int[] items)'),
 tests:cs`
        string Canon(List<List<int>> sets) => string.Join(" ", sets.Select(s => "{" + string.Join(",", s.OrderBy(x => x)) + "}").OrderBy(s => s, StringComparer.Ordinal));
        string Expected(int[] items) { var all = new List<List<int>>(); for (int mask = 0; mask < (1 << items.Length); mask++) all.Add(items.Where((_, i) => (mask & (1 << i)) != 0).ToList()); return Canon(all); }
        t.Check("Subsets([1, 2, 3])", () => Canon(Solution.Subsets(new[] { 1, 2, 3 })), Expected(new[] { 1, 2, 3 }));
        t.Check("Subsets([])", () => Canon(Solution.Subsets(new int[0])), "{}");
        t.Check("Subsets of 10 items: count", () => Solution.Subsets(Enumerable.Range(1, 10).ToArray()).Count, 1024, hidden: true);
        t.Check("Subsets([5, -1, 9, 4])", () => Canon(Solution.Subsets(new[] { 5, -1, 9, 4 })), Expected(new[] { 5, -1, 9, 4 }), hidden: true);`,
 hints:['Start with just the empty set. For each item, copy every subset you already have and add the item to each copy.','Or recurse: for each item, either include it or don’t.'],
 solution:cs`
public static class Solution
{
    public static List<List<int>> Subsets(int[] items)
    {
        var result = new List<List<int>> { new List<int>() };
        foreach (int item in items)
        {
            int existing = result.Count;
            for (int i = 0; i < existing; i++)
            {
                result.Add(new List<int>(result[i]) { item });
            }
        }
        return result;
    }
}`},

{id:'permutations',title:'Permutations',difficulty:7,tags:['recursion','strings'],
 task:'<p>Return every <b>distinct</b> arrangement of the letters, sorted alphabetically. Letters can repeat.</p><pre>Permutations("abc") → ["abc", "acb", "bac", "bca", "cab", "cba"]\nPermutations("aab") → ["aab", "aba", "baa"]</pre>',
 starter:stub('public static List<string> Permutations(string letters)'),
 tests:cs`
        t.Check("\"abc\"", () => Solution.Permutations("abc"), new List<string> { "abc", "acb", "bac", "bca", "cab", "cba" });
        t.Check("\"aab\"", () => Solution.Permutations("aab"), new List<string> { "aab", "aba", "baa" });
        t.Check("\"x\"", () => Solution.Permutations("x"), new List<string> { "x" });
        t.Check("\"aaaa\"", () => Solution.Permutations("aaaa"), new List<string> { "aaaa" }, hidden: true);
        t.Check("\"abcdefg\" count", () => Solution.Permutations("abcdefg").Count, 5040, hidden: true);
        t.Check("\"aabbcc\" count", () => Solution.Permutations("aabbcc").Count, 90, hidden: true);`,
 hints:['Recursive idea: for each distinct letter, put it first, then add every permutation of the remaining letters.','Skipping repeated letters at the same position avoids duplicates. A HashSet plus sorting at the end also works.'],
 solution:cs`
public static class Solution
{
    public static List<string> Permutations(string letters)
    {
        var results = new List<string>();
        var sorted = letters.OrderBy(c => c).ToArray();
        Build(sorted, new bool[sorted.Length], new StringBuilder(), results);
        return results;
    }

    private static void Build(char[] letters, bool[] used, StringBuilder current, List<string> results)
    {
        if (current.Length == letters.Length) { results.Add(current.ToString()); return; }
        for (int i = 0; i < letters.Length; i++)
        {
            if (used[i]) continue;
            if (i > 0 && letters[i] == letters[i - 1] && !used[i - 1]) continue;   // skip duplicate choices
            used[i] = true;
            current.Append(letters[i]);
            Build(letters, used, current, results);
            current.Length--;
            used[i] = false;
        }
    }
}`},

{id:'number-words',title:'Numbers in words',difficulty:7,tags:['strings','recursion'],
 task:'<p>Write numbers from 0 to 999,999 in British English words. Put “and” before the tens and units when there are hundreds or thousands in front of them, and hyphens in numbers like forty-two:</p><pre>ToWords(0)      → "zero"\nToWords(42)     → "forty-two"\nToWords(115)    → "one hundred and fifteen"\nToWords(1005)   → "one thousand and five"\nToWords(123456) → "one hundred and twenty-three thousand four hundred and fifty-six"</pre>',
 starter:stub('public static string ToWords(int number)'),
 tests:cs`
        t.Check("ToWords(0)", () => Solution.ToWords(0), "zero");
        t.Check("ToWords(13)", () => Solution.ToWords(13), "thirteen");
        t.Check("ToWords(42)", () => Solution.ToWords(42), "forty-two");
        t.Check("ToWords(100)", () => Solution.ToWords(100), "one hundred");
        t.Check("ToWords(115)", () => Solution.ToWords(115), "one hundred and fifteen");
        t.Check("ToWords(1005)", () => Solution.ToWords(1005), "one thousand and five");
        t.Check("ToWords(123456)", () => Solution.ToWords(123456), "one hundred and twenty-three thousand four hundred and fifty-six");
        t.Check("ToWords(70000)", () => Solution.ToWords(70000), "seventy thousand", hidden: true);
        t.Check("ToWords(999999)", () => Solution.ToWords(999999), "nine hundred and ninety-nine thousand nine hundred and ninety-nine", hidden: true);
        t.Check("ToWords(2020)", () => Solution.ToWords(2020), "two thousand and twenty", hidden: true);
        t.Check("ToWords(1100)", () => Solution.ToWords(1100), "one thousand one hundred", hidden: true);`,
 hints:['Write a helper for 0–999, then combine: thousands part + " thousand" + the rest.','If the thousands part is non-zero and the rest is between 1 and 99, join them with “ and ”.'],
 solution:cs`
public static class Solution
{
    private static readonly string[] Small = { "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
        "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen" };
    private static readonly string[] Tens = { "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety" };

    public static string ToWords(int number)
    {
        if (number < 1000) return UnderThousand(number);
        int thousands = number / 1000, rest = number % 1000;
        string result = UnderThousand(thousands) + " thousand";
        if (rest == 0) return result;
        return result + (rest < 100 ? " and " : " ") + UnderThousand(rest);
    }

    private static string UnderThousand(int n)
    {
        if (n < 20) return Small[n];
        if (n < 100) return Tens[n / 10] + (n % 10 == 0 ? "" : "-" + Small[n % 10]);
        string words = Small[n / 100] + " hundred";
        return n % 100 == 0 ? words : words + " and " + UnderThousand(n % 100);
    }
}`},

{id:'coin-change',title:'Fewest coins',difficulty:7,tags:['dynamic programming','algorithms'],
 task:'<p>Return the fewest coins that add up to <code>amount</code>, using unlimited coins of the given values, or -1 if it can’t be done. Greedy (always taking the biggest coin) isn’t always right!</p><pre>MinCoins([1, 2, 5], 11)  → 3   (5 + 5 + 1)\nMinCoins([1, 3, 4], 6)   → 2   (3 + 3, not 4 + 1 + 1)\nMinCoins([2], 3)         → -1</pre>',
 starter:stub('public static int MinCoins(int[] coins, int amount)'),
 tests:cs`
        t.Check("MinCoins([1, 2, 5], 11)", () => Solution.MinCoins(new[] { 1, 2, 5 }, 11), 3);
        t.Check("MinCoins([1, 3, 4], 6)", () => Solution.MinCoins(new[] { 1, 3, 4 }, 6), 2);
        t.Check("MinCoins([2], 3)", () => Solution.MinCoins(new[] { 2 }, 3), -1);
        t.Check("MinCoins([7], 0)", () => Solution.MinCoins(new[] { 7 }, 0), 0);
        t.Check("MinCoins([1, 2, 5, 10, 20, 50, 100, 200], 9999)", () => Solution.MinCoins(new[] { 1, 2, 5, 10, 20, 50, 100, 200 }, 9999), 56, hidden: true);
        t.Check("MinCoins([186, 419, 83, 408], 6249)", () => Solution.MinCoins(new[] { 186, 419, 83, 408 }, 6249), 20, hidden: true);`,
 hints:['Dynamic programming: <code>best[a]</code> = fewest coins for amount a. <code>best[0] = 0</code>.','<code>best[a] = min over coins c ≤ a of best[a - c] + 1</code>.'],
 solution:cs`
public static class Solution
{
    public static int MinCoins(int[] coins, int amount)
    {
        var best = new int[amount + 1];
        Array.Fill(best, int.MaxValue);
        best[0] = 0;
        for (int a = 1; a <= amount; a++)
        {
            foreach (int coin in coins)
            {
                if (coin <= a && best[a - coin] != int.MaxValue) best[a] = Math.Min(best[a], best[a - coin] + 1);
            }
        }
        return best[amount] == int.MaxValue ? -1 : best[amount];
    }
}`},

{id:'bst',title:'Binary search tree',difficulty:7,tags:['data structures','recursion','oop'],
 task:'<p>Write <code>public class BinarySearchTree</code> for ints (duplicates are ignored):</p><ul><li><code>void Insert(int value)</code> and <code>bool Contains(int value)</code></li><li><code>List&lt;int&gt; InOrder()</code>: the values smallest first</li><li><code>int Height()</code>: an empty tree is 0 and one node is 1</li><li><code>int Min()</code>, which throws <code>InvalidOperationException</code> when empty</li></ul>',
 starter:cs`
public class BinarySearchTree
{
    private class Node
    {
        public int Value;
        public Node Left, Right;
        public Node(int value) => Value = value;
    }

    private Node root;
}
`,
 tests:cs`
        BinarySearchTree Build(params int[] values) { var tree = new BinarySearchTree(); foreach (var v in values) tree.Insert(v); return tree; }
        t.Check("InOrder of 50 30 70 20 40 60 80", () => Build(50, 30, 70, 20, 40, 60, 80).InOrder(), new List<int> { 20, 30, 40, 50, 60, 70, 80 });
        t.Check("Contains", () => { var tree = Build(8, 3, 10); return (tree.Contains(10), tree.Contains(4)); }, (true, false));
        t.Check("Height of a balanced tree", () => Build(50, 30, 70, 20, 40, 60, 80).Height(), 3);
        t.Check("Height of a chain", () => Build(1, 2, 3, 4).Height(), 4);
        t.Check("duplicates ignored", () => Build(5, 5, 5).InOrder(), new List<int> { 5 });
        t.Check("Min", () => Build(9, 4, 17, 2, 6).Min(), 2);
        t.Throws<InvalidOperationException>("Min of empty tree", () => new BinarySearchTree().Min());
        t.Check("Height of empty", () => new BinarySearchTree().Height(), 0, hidden: true);
        var random = new Random();
        var data = Enumerable.Range(0, 500).Select(_ => random.Next(-1000, 1000)).ToArray();
        t.Check("500 random values in order", () => Build(data).InOrder(), data.Distinct().OrderBy(x => x).ToList(), hidden: true);`,
 hints:['Insert recursively: go left if the value is smaller, right if it’s bigger, and stop if it’s equal.','Height(node) = 0 for null, otherwise 1 + the larger of the two children’s heights.'],
 solution:cs`
public class BinarySearchTree
{
    private class Node
    {
        public int Value;
        public Node Left, Right;
        public Node(int value) => Value = value;
    }

    private Node root;

    public void Insert(int value) => root = Insert(root, value);

    private static Node Insert(Node node, int value)
    {
        if (node == null) return new Node(value);
        if (value < node.Value) node.Left = Insert(node.Left, value);
        else if (value > node.Value) node.Right = Insert(node.Right, value);
        return node;
    }

    public bool Contains(int value)
    {
        var node = root;
        while (node != null)
        {
            if (value == node.Value) return true;
            node = value < node.Value ? node.Left : node.Right;
        }
        return false;
    }

    public List<int> InOrder()
    {
        var result = new List<int>();
        Walk(root, result);
        return result;
    }

    private static void Walk(Node node, List<int> result)
    {
        if (node == null) return;
        Walk(node.Left, result);
        result.Add(node.Value);
        Walk(node.Right, result);
    }

    public int Height() => Height(root);
    private static int Height(Node node) => node == null ? 0 : 1 + Math.Max(Height(node.Left), Height(node.Right));

    public int Min()
    {
        if (root == null) throw new InvalidOperationException("The tree is empty.");
        var node = root;
        while (node.Left != null) node = node.Left;
        return node.Value;
    }
}`},

{id:'longest-palindrome',title:'Longest palindromic substring',difficulty:7,tags:['strings','algorithms'],
 task:'<p>Return the longest substring that’s a palindrome (the first one if there’s a tie). Case-sensitive, and every character counts.</p><pre>LongestPalindrome("babad") → "bab"\nLongestPalindrome("cbbd")  → "bb"</pre>',
 starter:stub('public static string LongestPalindrome(string text)'),
 tests:cs`
        t.Check("\"babad\"", () => Solution.LongestPalindrome("babad"), "bab");
        t.Check("\"cbbd\"", () => Solution.LongestPalindrome("cbbd"), "bb");
        t.Check("\"a\"", () => Solution.LongestPalindrome("a"), "a");
        t.Check("\"forgeeksskeegfor\"", () => Solution.LongestPalindrome("forgeeksskeegfor"), "geeksskeeg", hidden: true);
        t.Check("\"\"", () => Solution.LongestPalindrome(""), "", hidden: true);
        var longText = new string('x', 1500) + "abcdcba" + new string('y', 1500);
        t.Check("3,007 characters", () => Solution.LongestPalindrome(longText).Length, 1500, hidden: true);`,
 hints:['Every palindrome has a centre: a character (odd length) or a gap between two characters (even length).','Expand outwards from each of the 2n − 1 centres while the ends match.'],
 solution:cs`
public static class Solution
{
    public static string LongestPalindrome(string text)
    {
        int bestStart = 0, bestLength = 0;
        for (int centre = 0; centre < 2 * text.Length - 1; centre++)
        {
            int left = centre / 2, right = left + centre % 2;
            while (left >= 0 && right < text.Length && text[left] == text[right]) { left--; right++; }
            int length = right - left - 1;
            if (length > bestLength) { bestLength = length; bestStart = left + 1; }
        }
        return text.Substring(bestStart, bestLength);
    }
}`},

{id:'bowling',title:'Ten-pin bowling score',difficulty:7,tags:['algorithms','arrays'],
 task:'<p>Given every roll in a complete game, return the score:</p><ul><li>10 frames. A frame is two rolls, unless the first knocks down all 10 pins (a <b>strike</b>).</li><li>A <b>spare</b> (10 pins over two rolls) scores 10 plus the next roll.</li><li>A strike scores 10 plus the next two rolls.</li><li>A spare or strike in the 10th frame earns the bonus rolls needed to score it.</li></ul><pre>All strikes (12 rolls of 10) → 300\nAll 9 then 0 → 90</pre>',
 starter:stub('public static int Score(int[] rolls)'),
 tests:cs`
        t.Check("perfect game", () => Solution.Score(Enumerable.Repeat(10, 12).ToArray()), 300);
        t.Check("all 9, 0", () => Solution.Score(Enumerable.Range(0, 20).Select(i => i % 2 == 0 ? 9 : 0).ToArray()), 90);
        t.Check("all spares 5/5 + bonus 5", () => Solution.Score(Enumerable.Repeat(5, 21).ToArray()), 150);
        t.Check("gutter game", () => Solution.Score(new int[20]), 0);
        t.Check("mixed game", () => Solution.Score(new[] { 10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1 }), 167, hidden: true);
        t.Check("spare in last frame", () => Solution.Score(new[] { 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 7,3,5 }), 15, hidden: true);`,
 hints:['Walk frame by frame with an index into the rolls. A strike uses one roll for the frame, otherwise two.','You don’t need special code for the bonus rolls: just stop after 10 frames.'],
 solution:cs`
public static class Solution
{
    public static int Score(int[] rolls)
    {
        int score = 0, i = 0;
        for (int frame = 0; frame < 10; frame++)
        {
            if (rolls[i] == 10)
            {
                score += 10 + rolls[i + 1] + rolls[i + 2];
                i += 1;
            }
            else if (rolls[i] + rolls[i + 1] == 10)
            {
                score += 10 + rolls[i + 2];
                i += 2;
            }
            else
            {
                score += rolls[i] + rolls[i + 1];
                i += 2;
            }
        }
        return score;
    }
}`},

/* ---------------- 8 ---------------- */
{id:'grid-path',title:'Shortest path through a maze',difficulty:8,tags:['graphs','algorithms'],
 task:'<p>The maze has <code>S</code> (start), <code>E</code> (end), <code>#</code> (wall) and <code>.</code> (open). You move up, down, left or right. Return the fewest steps from S to E, or -1 if E can’t be reached.</p><pre>S.#.\n..#E   → 6\n....</pre>',
 starter:stub('public static int ShortestPath(string[] maze)'),
 tests:cs`
        t.Check("example", () => Solution.ShortestPath(new[] { "S.#.", "..#E", "...." }), 6);
        t.Check("next to each other", () => Solution.ShortestPath(new[] { "SE" }), 1);
        t.Check("walled off", () => Solution.ShortestPath(new[] { "S#E" }), -1);
        t.Check("winding", () => Solution.ShortestPath(new[] { "S#...", ".#.#.", ".#.#.", "...#E" }), 13, hidden: true);
        var open = Enumerable.Range(0, 150).Select(r => new string('.', 150)).ToArray();
        open[0] = "S" + open[0].Substring(1); open[149] = open[149].Substring(0, 149) + "E";
        t.Check("150 × 150 open field", () => Solution.ShortestPath(open), 298, hidden: true);`,
 hints:['Breadth-first search finds shortest paths in an unweighted grid. Use a <code>Queue</code> of positions and a distances array.','Mark cells as visited when you <i>enqueue</i> them, not when you dequeue them.'],
 solution:cs`
public static class Solution
{
    public static int ShortestPath(string[] maze)
    {
        int rows = maze.Length, columns = maze[0].Length;
        var distance = new int[rows, columns];
        for (int r = 0; r < rows; r++) for (int c = 0; c < columns; c++) distance[r, c] = -1;
        var queue = new Queue<(int R, int C)>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < columns; c++)
                if (maze[r][c] == 'S') { distance[r, c] = 0; queue.Enqueue((r, c)); }
        while (queue.Count > 0)
        {
            var (r, c) = queue.Dequeue();
            if (maze[r][c] == 'E') return distance[r, c];
            foreach (var (nr, nc) in new[] { (r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1) })
            {
                if (nr < 0 || nr >= rows || nc < 0 || nc >= columns || maze[nr][nc] == '#' || distance[nr, nc] != -1) continue;
                distance[nr, nc] = distance[r, c] + 1;
                queue.Enqueue((nr, nc));
            }
        }
        return -1;
    }
}`},

{id:'dijkstra',title:'Cheapest route (Dijkstra)',difficulty:8,tags:['graphs','algorithms'],
 task:'<p>Nodes are numbered 0 to n − 1. Each edge <code>{from, to, cost}</code> is one-way, with a non-negative cost. Return the cheapest total cost from <code>start</code> to <code>end</code>, or -1 if there’s no route.</p>',
 starter:stub('public static int Cheapest(int n, int[][] edges, int start, int end)'),
 tests:cs`
        var edges = new[] { new[] { 0, 1, 4 }, new[] { 0, 2, 1 }, new[] { 2, 1, 2 }, new[] { 1, 3, 1 }, new[] { 2, 3, 5 } };
        t.Check("0 → 3", () => Solution.Cheapest(4, edges, 0, 3), 4);
        t.Check("0 → 1", () => Solution.Cheapest(4, edges, 0, 1), 3);
        t.Check("3 → 0 (one-way edges)", () => Solution.Cheapest(4, edges, 3, 0), -1);
        t.Check("start = end", () => Solution.Cheapest(4, edges, 2, 2), 0);
        var random = new Random(3);
        int n = 300;
        var many = new List<int[]>();
        for (int i = 0; i < n - 1; i++) many.Add(new[] { i, i + 1, 10 });
        for (int i = 0; i < 2000; i++) { int a = random.Next(n), b = random.Next(n); many.Add(new[] { a, b, random.Next(5, 100) }); }
        var dist = Enumerable.Repeat(long.MaxValue, n).ToArray(); dist[0] = 0;
        for (int round = 0; round < n; round++) foreach (var e in many) if (dist[e[0]] != long.MaxValue && dist[e[0]] + e[2] < dist[e[1]]) dist[e[1]] = dist[e[0]] + e[2];
        t.Check("300 nodes, 2,300 edges", () => Solution.Cheapest(n, many.ToArray(), 0, n - 1), (int)dist[n - 1], hidden: true);`,
 hints:['Build an adjacency list, then use a <code>PriorityQueue&lt;int, int&gt;</code> ordered by distance so far.','When you dequeue a node whose stored distance is already smaller, skip it.'],
 solution:cs`
public static class Solution
{
    public static int Cheapest(int n, int[][] edges, int start, int end)
    {
        var graph = new List<(int To, int Cost)>[n];
        for (int i = 0; i < n; i++) graph[i] = new();
        foreach (var e in edges) graph[e[0]].Add((e[1], e[2]));
        var distance = Enumerable.Repeat(int.MaxValue, n).ToArray();
        distance[start] = 0;
        var queue = new PriorityQueue<int, int>();
        queue.Enqueue(start, 0);
        while (queue.TryDequeue(out int node, out int sofar))
        {
            if (sofar > distance[node]) continue;
            if (node == end) return sofar;
            foreach (var (to, cost) in graph[node])
            {
                if (sofar + cost < distance[to])
                {
                    distance[to] = sofar + cost;
                    queue.Enqueue(to, distance[to]);
                }
            }
        }
        return -1;
    }
}`},

{id:'lis',title:'Longest increasing subsequence',difficulty:8,tags:['dynamic programming','algorithms'],
 task:'<p>Return the length of the longest strictly increasing subsequence. The items don’t have to be next to each other, but they must stay in order.</p><pre>[10, 9, 2, 5, 3, 7, 101, 18] → 4   (2, 3, 7, 18)</pre><p>The hidden tests include 20,000 numbers, so O(n²) won’t do: aim for O(n log n).</p>',
 starter:stub('public static int LongestIncreasing(int[] numbers)'),
 tests:cs`
        t.Check("[10, 9, 2, 5, 3, 7, 101, 18]", () => Solution.LongestIncreasing(new[] { 10, 9, 2, 5, 3, 7, 101, 18 }), 4);
        t.Check("[7, 7, 7]", () => Solution.LongestIncreasing(new[] { 7, 7, 7 }), 1);
        t.Check("[]", () => Solution.LongestIncreasing(new int[0]), 0);
        t.Check("[0, 1, 0, 3, 2, 3]", () => Solution.LongestIncreasing(new[] { 0, 1, 0, 3, 2, 3 }), 4, hidden: true);
        t.Check("20,000 increasing", () => Solution.LongestIncreasing(Enumerable.Range(0, 20000).ToArray()), 20000, hidden: true);
        t.Check("20,000 zig-zag", () => Solution.LongestIncreasing(Enumerable.Range(0, 20000).Select(i => i % 2 == 0 ? i : -i).ToArray()), 10000, hidden: true);`,
 hints:['Keep <code>tails[k]</code> = the smallest possible last value of an increasing run of length k + 1.','For each number, binary-search <code>tails</code> for the first value ≥ it and replace that value (or append).'],
 solution:cs`
public static class Solution
{
    public static int LongestIncreasing(int[] numbers)
    {
        var tails = new List<int>();
        foreach (int n in numbers)
        {
            int low = 0, high = tails.Count;
            while (low < high)
            {
                int middle = (low + high) / 2;
                if (tails[middle] < n) low = middle + 1; else high = middle;
            }
            if (low == tails.Count) tails.Add(n); else tails[low] = n;
        }
        return tails.Count;
    }
}`},

{id:'edit-distance',title:'Edit distance',difficulty:8,tags:['dynamic programming','strings'],
 task:'<p>Return the fewest single-character insertions, deletions or substitutions needed to turn <code>a</code> into <code>b</code> (the Levenshtein distance).</p><pre>EditDistance("kitten", "sitting") → 3</pre>',
 starter:stub('public static int EditDistance(string a, string b)'),
 tests:cs`
        t.Check("kitten → sitting", () => Solution.EditDistance("kitten", "sitting"), 3);
        t.Check("same → same", () => Solution.EditDistance("same", "same"), 0);
        t.Check("\"\" → abc", () => Solution.EditDistance("", "abc"), 3);
        t.Check("intention → execution", () => Solution.EditDistance("intention", "execution"), 5, hidden: true);
        t.Check("long strings", () => Solution.EditDistance(new string('a', 800) + "b", "b" + new string('a', 800)), 2, hidden: true);`,
 hints:['<code>d[i, j]</code> = the distance between the first i characters of a and the first j of b.','<code>d[i, j] = min(d[i-1, j] + 1, d[i, j-1] + 1, d[i-1, j-1] + (a[i-1] == b[j-1] ? 0 : 1))</code>'],
 solution:cs`
public static class Solution
{
    public static int EditDistance(string a, string b)
    {
        var previous = new int[b.Length + 1];
        var current = new int[b.Length + 1];
        for (int j = 0; j <= b.Length; j++) previous[j] = j;
        for (int i = 1; i <= a.Length; i++)
        {
            current[0] = i;
            for (int j = 1; j <= b.Length; j++)
            {
                int substitute = previous[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1);
                current[j] = Math.Min(substitute, Math.Min(previous[j] + 1, current[j - 1] + 1));
            }
            (previous, current) = (current, previous);
        }
        return previous[b.Length];
    }
}`},

{id:'course-order',title:'Course order (topological sort)',difficulty:8,tags:['graphs','algorithms'],
 task:'<p><code>prerequisites[course]</code> lists the courses that must be taken before it. Every course appears as a key. Return an order to take all the courses, choosing the <b>alphabetically first</b> available course whenever there’s a choice. Return <code>null</code> if there’s a cycle.</p><pre>{ "Maths": [], "Physics": ["Maths"], "Astro": ["Physics", "Maths"] } → ["Maths", "Physics", "Astro"]</pre>',
 starter:stub('public static List<string> CourseOrder(Dictionary<string, List<string>> prerequisites)'),
 tests:cs`
        t.Check("chain", () => Solution.CourseOrder(new() { ["Maths"] = new(), ["Physics"] = new() { "Maths" }, ["Astro"] = new() { "Physics", "Maths" } }), new List<string> { "Maths", "Physics", "Astro" });
        t.Check("alphabetical choice", () => Solution.CourseOrder(new() { ["C"] = new(), ["B"] = new(), ["A"] = new() { "C" } }), new List<string> { "B", "C", "A" });
        t.Check("cycle", () => Solution.CourseOrder(new() { ["X"] = new() { "Y" }, ["Y"] = new() { "X" } }), (List<string>)null);
        t.Check("diamond", () => Solution.CourseOrder(new() { ["D"] = new() { "B", "C" }, ["B"] = new() { "A" }, ["C"] = new() { "A" }, ["A"] = new() }), new List<string> { "A", "B", "C", "D" }, hidden: true);
        t.Check("empty", () => Solution.CourseOrder(new()), new List<string>(), hidden: true);
        t.Check("self-loop", () => Solution.CourseOrder(new() { ["Z"] = new() { "Z" } }), (List<string>)null, hidden: true);`,
 hints:['Kahn’s algorithm: count each course’s unmet prerequisites, and repeatedly take a course whose count is 0.','A <code>SortedSet&lt;string&gt;</code> of ready courses always gives you the alphabetically first one. If you finish with courses left over, there’s a cycle.'],
 solution:cs`
public static class Solution
{
    public static List<string> CourseOrder(Dictionary<string, List<string>> prerequisites)
    {
        var remaining = prerequisites.ToDictionary(p => p.Key, p => p.Value.Distinct().Count());
        var unlocks = prerequisites.Keys.ToDictionary(k => k, _ => new List<string>());
        foreach (var (course, needs) in prerequisites)
            foreach (var need in needs.Distinct()) unlocks[need].Add(course);
        var ready = new SortedSet<string>(remaining.Where(r => r.Value == 0).Select(r => r.Key), StringComparer.Ordinal);
        var order = new List<string>();
        while (ready.Count > 0)
        {
            string next = ready.Min!;
            ready.Remove(next);
            order.Add(next);
            foreach (var course in unlocks[next])
            {
                if (--remaining[course] == 0) ready.Add(course);
            }
        }
        return order.Count == prerequisites.Count ? order : null;
    }
}`},

{id:'lru-cache',title:'LRU cache',difficulty:8,tags:['data structures','generics','oop'],
 task:'<p>Write <code>public class LruCache&lt;TKey, TValue&gt;</code> with a fixed capacity. When it’s full, adding a new key removes the <b>least recently used</b> one. Reading or updating a key counts as using it. Both operations should be O(1).</p><ul><li><code>LruCache(int capacity)</code></li><li><code>bool TryGet(TKey key, out TValue value)</code></li><li><code>void Put(TKey key, TValue value)</code></li><li><code>int Count</code></li></ul>',
 starter:cs`
public class LruCache<TKey, TValue>
{
    public LruCache(int capacity)
    {
    }
}
`,
 tests:cs`
        t.Check("evicts least recently used", () => { var c = new LruCache<int, string>(2); c.Put(1, "a"); c.Put(2, "b"); c.TryGet(1, out _); c.Put(3, "c"); return (c.TryGet(1, out var x) ? x : "gone", c.TryGet(2, out var y) ? y : "gone", c.TryGet(3, out var z) ? z : "gone"); }, ("a", "gone", "c"));
        t.Check("updating counts as use", () => { var c = new LruCache<string, int>(2); c.Put("x", 1); c.Put("y", 2); c.Put("x", 10); c.Put("z", 3); return (c.TryGet("x", out var x) ? x : -1, c.TryGet("y", out var y) ? y : -1, c.Count); }, (10, -1, 2));
        t.Check("capacity 1", () => { var c = new LruCache<int, int>(1); c.Put(1, 1); c.Put(2, 2); return (c.TryGet(1, out _), c.TryGet(2, out var v) ? v : -1); }, (false, 2));
        t.Check("200,000 operations", () => { var c = new LruCache<int, int>(1000); int hits = 0; for (int i = 0; i < 100000; i++) { c.Put(i % 1500, i); if (c.TryGet((i * 7) % 1500, out _)) hits++; } return c.Count; }, 1000, hidden: true);`,
 hints:['Combine a <code>Dictionary&lt;TKey, LinkedListNode&lt;…&gt;&gt;</code> with a <code>LinkedList</code> kept in order of use.','On use, move the node to the front. To evict, remove the last node, and remove its key from the dictionary too.'],
 solution:cs`
public class LruCache<TKey, TValue>
{
    private readonly int capacity;
    private readonly Dictionary<TKey, LinkedListNode<(TKey Key, TValue Value)>> lookup = new();
    private readonly LinkedList<(TKey Key, TValue Value)> order = new();

    public LruCache(int capacity) => this.capacity = capacity;

    public int Count => lookup.Count;

    public bool TryGet(TKey key, out TValue value)
    {
        if (lookup.TryGetValue(key, out var node))
        {
            order.Remove(node);
            order.AddFirst(node);
            value = node.Value.Value;
            return true;
        }
        value = default!;
        return false;
    }

    public void Put(TKey key, TValue value)
    {
        if (lookup.TryGetValue(key, out var existing))
        {
            order.Remove(existing);
            lookup.Remove(key);
        }
        else if (lookup.Count == capacity)
        {
            var oldest = order.Last!;
            order.RemoveLast();
            lookup.Remove(oldest.Value.Key);
        }
        lookup[key] = order.AddFirst((key, value));
    }
}`},

{id:'n-queens',title:'N queens',difficulty:8,tags:['recursion','algorithms'],
 task:'<p>Count the ways to place n queens on an n × n chessboard so that no two attack each other (same row, column or diagonal).</p><pre>CountQueens(4) → 2\nCountQueens(8) → 92</pre>',
 starter:stub('public static int CountQueens(int n)'),
 tests:cs`
        t.Check("CountQueens(1)", () => Solution.CountQueens(1), 1);
        t.Check("CountQueens(3)", () => Solution.CountQueens(3), 0);
        t.Check("CountQueens(4)", () => Solution.CountQueens(4), 2);
        t.Check("CountQueens(8)", () => Solution.CountQueens(8), 92, hidden: true);
        t.Check("CountQueens(9)", () => Solution.CountQueens(9), 352, hidden: true);`,
 hints:['Place one queen per row, recursively. Track which columns and diagonals are taken.','Cells on the same diagonal share <code>row - column</code> (one direction) or <code>row + column</code> (the other).'],
 solution:cs`
public static class Solution
{
    public static int CountQueens(int n) => Place(0, n, new bool[n], new bool[2 * n], new bool[2 * n]);

    private static int Place(int row, int n, bool[] columns, bool[] down, bool[] up)
    {
        if (row == n) return 1;
        int ways = 0;
        for (int c = 0; c < n; c++)
        {
            if (columns[c] || down[row - c + n] || up[row + c]) continue;
            columns[c] = down[row - c + n] = up[row + c] = true;
            ways += Place(row + 1, n, columns, down, up);
            columns[c] = down[row - c + n] = up[row + c] = false;
        }
        return ways;
    }
}`},

{id:'knapsack',title:'0/1 knapsack',difficulty:8,tags:['dynamic programming','algorithms'],
 task:'<p>Each item has a weight and a value, and you can take each item at most once. Return the greatest total value whose total weight fits within <code>capacity</code>.</p><pre>weights [1, 3, 4, 5], values [1, 4, 5, 7], capacity 7 → 9</pre>',
 starter:stub('public static int MaxValue(int[] weights, int[] values, int capacity)'),
 tests:cs`
        t.Check("example", () => Solution.MaxValue(new[] { 1, 3, 4, 5 }, new[] { 1, 4, 5, 7 }, 7), 9);
        t.Check("nothing fits", () => Solution.MaxValue(new[] { 5 }, new[] { 10 }, 4), 0);
        t.Check("take everything", () => Solution.MaxValue(new[] { 1, 2 }, new[] { 3, 4 }, 10), 7);
        t.Check("classic", () => Solution.MaxValue(new[] { 10, 20, 30 }, new[] { 60, 100, 120 }, 50), 220, hidden: true);
        var random = new Random(11);
        var w = Enumerable.Range(0, 100).Select(_ => random.Next(1, 60)).ToArray(); var v = Enumerable.Range(0, 100).Select(_ => random.Next(1, 100)).ToArray();
        var best = new int[1001]; for (int i = 0; i < 100; i++) for (int c = 1000; c >= w[i]; c--) best[c] = Math.Max(best[c], best[c - w[i]] + v[i]);
        t.Check("100 items, capacity 1,000", () => Solution.MaxValue(w, v, 1000), best[1000], hidden: true);`,
 hints:['<code>best[c]</code> = the best value with capacity c, using the items so far.','For each item, loop c <b>downwards</b> from capacity to its weight so it’s only used once: <code>best[c] = max(best[c], best[c - w] + v)</code>.'],
 solution:cs`
public static class Solution
{
    public static int MaxValue(int[] weights, int[] values, int capacity)
    {
        var best = new int[capacity + 1];
        for (int i = 0; i < weights.Length; i++)
        {
            for (int c = capacity; c >= weights[i]; c--)
            {
                best[c] = Math.Max(best[c], best[c - weights[i]] + values[i]);
            }
        }
        return best[capacity];
    }
}`},

{id:'count-change',title:'Ways to make change',difficulty:7,tags:['dynamic programming','maths'],
 task:'<p>Count the different ways to make <code>amount</code> from unlimited coins of the given values. Order doesn’t matter: 1 + 2 is the same as 2 + 1.</p><pre>Ways([1, 2, 5], 5) → 4   (5, 2+2+1, 2+1+1+1, 1+1+1+1+1)</pre>',
 starter:stub('public static long Ways(int[] coins, int amount)'),
 tests:cs`
        t.Check("Ways([1, 2, 5], 5)", () => Solution.Ways(new[] { 1, 2, 5 }, 5), 4L);
        t.Check("Ways([2], 3)", () => Solution.Ways(new[] { 2 }, 3), 0L);
        t.Check("Ways([10], 0)", () => Solution.Ways(new[] { 10 }, 0), 1L);
        t.Check("UK coins, £2", () => Solution.Ways(new[] { 1, 2, 5, 10, 20, 50, 100, 200 }, 200), 73682L, hidden: true);
        t.Check("UK coins, £10", () => Solution.Ways(new[] { 1, 2, 5, 10, 20, 50, 100, 200 }, 1000), 321335886L, hidden: true);`,
 hints:['<code>ways[a]</code> = the number of ways to make a. <code>ways[0] = 1</code>.','Loop over the <b>coins</b> on the outside and amounts on the inside. That stops orderings being counted twice.'],
 solution:cs`
public static class Solution
{
    public static long Ways(int[] coins, int amount)
    {
        var ways = new long[amount + 1];
        ways[0] = 1;
        foreach (int coin in coins)
        {
            for (int a = coin; a <= amount; a++) ways[a] += ways[a - coin];
        }
        return ways[amount];
    }
}`},

/* ---------------- 9 ---------------- */
{id:'calculator',title:'Expression calculator',difficulty:9,tags:['strings','recursion','parsing'],
 task:'<p>Evaluate an arithmetic expression with <code>+ - * /</code>, brackets, unary minus, decimals and spaces, using the normal precedence rules. Throw <code>FormatException</code> for malformed input.</p><pre>Evaluate("2 + 3 * 4")        → 14\nEvaluate("(2 + 3) * 4")      → 20\nEvaluate("-(1.5 + 2) * -2")  → 7\nEvaluate("10 / 4 - 1")       → 1.5</pre>',
 starter:stub('public static double Evaluate(string expression)'),
 tests:cs`
        t.Check("2 + 3 * 4", () => Solution.Evaluate("2 + 3 * 4"), 14.0);
        t.Check("(2 + 3) * 4", () => Solution.Evaluate("(2 + 3) * 4"), 20.0);
        t.Check("-(1.5 + 2) * -2", () => Solution.Evaluate("-(1.5 + 2) * -2"), 7.0);
        t.Check("10 / 4 - 1", () => Solution.Evaluate("10 / 4 - 1"), 1.5);
        t.Check("8 - 3 - 2 (left to right)", () => Solution.Evaluate("8 - 3 - 2"), 3.0);
        t.Throws<FormatException>("\"2 +\"", () => Solution.Evaluate("2 +"));
        t.Throws<FormatException>("\"(1 + 2\"", () => Solution.Evaluate("(1 + 2"), hidden: true);
        t.Check("((((7))))", () => Solution.Evaluate("((((7))))"), 7.0, hidden: true);
        t.Check("2*3+4*5-6/3", () => Solution.Evaluate("2*3+4*5-6/3"), 24.0, hidden: true);
        t.Check("100 / 10 / 5", () => Solution.Evaluate("100 / 10 / 5"), 2.0, hidden: true);`,
 hints:['Recursive descent: Expression = Term { (+|-) Term }, Term = Factor { (*|/) Factor }, Factor = number | ( Expression ) | -Factor.','Keep a position index in the string, and skip spaces before reading each token.'],
 solution:cs`
using System.Globalization;

public static class Solution
{
    public static double Evaluate(string expression)
    {
        var parser = new Parser(expression);
        double value = parser.Expression();
        parser.SkipSpaces();
        if (!parser.AtEnd) throw new FormatException("Unexpected text at position " + parser.Position);
        return value;
    }

    private class Parser
    {
        private readonly string text;
        public int Position;
        public Parser(string text) => this.text = text;
        public bool AtEnd => Position >= text.Length;
        public void SkipSpaces() { while (!AtEnd && text[Position] == ' ') Position++; }

        private bool Accept(char c)
        {
            SkipSpaces();
            if (!AtEnd && text[Position] == c) { Position++; return true; }
            return false;
        }

        public double Expression()
        {
            double value = Term();
            while (true)
            {
                if (Accept('+')) value += Term();
                else if (Accept('-')) value -= Term();
                else return value;
            }
        }

        private double Term()
        {
            double value = Factor();
            while (true)
            {
                if (Accept('*')) value *= Factor();
                else if (Accept('/')) value /= Factor();
                else return value;
            }
        }

        private double Factor()
        {
            if (Accept('-')) return -Factor();
            if (Accept('('))
            {
                double inner = Expression();
                if (!Accept(')')) throw new FormatException("Missing )");
                return inner;
            }
            SkipSpaces();
            int start = Position;
            while (!AtEnd && (char.IsDigit(text[Position]) || text[Position] == '.')) Position++;
            if (start == Position) throw new FormatException("Expected a number at position " + start);
            return double.Parse(text[start..Position], CultureInfo.InvariantCulture);
        }
    }
}`},

{id:'sudoku-solver',title:'Sudoku solver',difficulty:9,tags:['recursion','algorithms','arrays'],
 task:'<p>Solve the sudoku in place. 0 marks an empty cell. Every puzzle in the tests has exactly one solution.</p>',
 starter:stub('public static void Solve(int[][] grid)'),
 tests:cs`
        int[][] Parse(string s) => Enumerable.Range(0, 9).Select(r => s.Substring(r * 9, 9).Select(c => c - '0').ToArray()).ToArray();
        string Flat(int[][] g) => string.Concat(g.SelectMany(r => r));
        string puzzle = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
        string answer = "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
        t.Check("classic puzzle", () => { var g = Parse(puzzle); Solution.Solve(g); return Flat(g); }, answer);
        t.Check("already solved", () => { var g = Parse(answer); Solution.Solve(g); return Flat(g); }, answer);
        string harder = "000000907000420180000705026100904000050000040000507009920108000034059000507000000";
        bool ValidSolution(int[][] g, string givens)
        {
            for (int i = 0; i < 81; i++) if (givens[i] != '0' && g[i / 9][i % 9] != givens[i] - '0') return false;
            for (int k = 0; k < 9; k++)
            {
                var row = new HashSet<int>(); var column = new HashSet<int>(); var box = new HashSet<int>();
                for (int m = 0; m < 9; m++) { row.Add(g[k][m]); column.Add(g[m][k]); box.Add(g[k / 3 * 3 + m / 3][k % 3 * 3 + m % 3]); }
                if (row.Count != 9 || column.Count != 9 || box.Count != 9 || row.Min() != 1 || row.Max() != 9) return false;
            }
            return true;
        }
        t.That("harder puzzle", () => { var g = Parse(harder); Solution.Solve(g); return ValidSolution(g, harder); }, "a correct, complete grid that keeps the given digits", () => Flat(Parse(harder)), hidden: true);`,
 hints:['Backtracking: find an empty cell, try each digit that doesn’t clash with its row, column or box, and recurse. Undo the digit if the recursion fails.','Return a bool from your recursive helper so you can stop as soon as the grid is full.'],
 solution:cs`
public static class Solution
{
    public static void Solve(int[][] grid) => Fill(grid);

    private static bool Fill(int[][] grid)
    {
        for (int r = 0; r < 9; r++)
        {
            for (int c = 0; c < 9; c++)
            {
                if (grid[r][c] != 0) continue;
                for (int digit = 1; digit <= 9; digit++)
                {
                    if (!Allowed(grid, r, c, digit)) continue;
                    grid[r][c] = digit;
                    if (Fill(grid)) return true;
                    grid[r][c] = 0;
                }
                return false;
            }
        }
        return true;
    }

    private static bool Allowed(int[][] grid, int row, int column, int digit)
    {
        for (int i = 0; i < 9; i++)
        {
            if (grid[row][i] == digit || grid[i][column] == digit) return false;
            if (grid[row / 3 * 3 + i / 3][column / 3 * 3 + i % 3] == digit) return false;
        }
        return true;
    }
}`},

{id:'word-ladder',title:'Word ladder',difficulty:9,tags:['graphs','strings','algorithms'],
 task:'<p>Change <code>start</code> into <code>end</code> one letter at a time. Every word along the way, including the end word, must be in the dictionary. Return the number of words in the shortest ladder, counting both the start and end words, or 0 if it’s impossible.</p><pre>Ladder("hit", "cog", [hot, dot, dog, lot, log, cog]) → 5   (hit hot dot dog cog)</pre>',
 starter:stub('public static int Ladder(string start, string end, List<string> words)'),
 tests:cs`
        var words = new List<string> { "hot", "dot", "dog", "lot", "log", "cog" };
        t.Check("hit → cog", () => Solution.Ladder("hit", "cog", words), 5);
        t.Check("end not in the dictionary", () => Solution.Ladder("hit", "cog", new List<string> { "hot", "dot", "dog", "lot", "log" }), 0);
        t.Check("one step", () => Solution.Ladder("cat", "cot", new List<string> { "cot" }), 2);
        t.Check("cold → warm", () => Solution.Ladder("cold", "warm", new List<string> { "cord", "card", "ward", "warm", "word", "worm", "corm", "wold" }), 5, hidden: true);`,
 hints:['Breadth-first search where each word is a node, linked to words one letter different.','To find neighbours quickly, try changing each position to every letter a–z and check a HashSet.'],
 solution:cs`
public static class Solution
{
    public static int Ladder(string start, string end, List<string> words)
    {
        var dictionary = new HashSet<string>(words);
        if (!dictionary.Contains(end)) return 0;
        var queue = new Queue<(string Word, int Length)>();
        queue.Enqueue((start, 1));
        var seen = new HashSet<string> { start };
        while (queue.Count > 0)
        {
            var (word, length) = queue.Dequeue();
            if (word == end) return length;
            var letters = word.ToCharArray();
            for (int i = 0; i < letters.Length; i++)
            {
                char original = letters[i];
                for (char c = 'a'; c <= 'z'; c++)
                {
                    if (c == original) continue;
                    letters[i] = c;
                    var next = new string(letters);
                    if (dictionary.Contains(next) && seen.Add(next)) queue.Enqueue((next, length + 1));
                }
                letters[i] = original;
            }
        }
        return 0;
    }
}`},

{id:'mst',title:'Cheapest network (spanning tree)',difficulty:9,tags:['graphs','algorithms'],
 task:'<p>n towns, numbered 0 to n − 1, can be linked by the possible two-way cables <code>{a, b, cost}</code>. Return the lowest total cost that connects every town, or -1 if that’s impossible. Kruskal’s algorithm with a union-find works well.</p>',
 starter:stub('public static long CheapestNetwork(int n, int[][] cables)'),
 tests:cs`
        t.Check("4 towns", () => Solution.CheapestNetwork(4, new[] { new[] { 0, 1, 1 }, new[] { 1, 2, 4 }, new[] { 0, 2, 3 }, new[] { 2, 3, 2 }, new[] { 1, 3, 5 } }), 6L);
        t.Check("disconnected", () => Solution.CheapestNetwork(3, new[] { new[] { 0, 1, 5 } }), -1L);
        t.Check("one town", () => Solution.CheapestNetwork(1, new int[0][]), 0L);
        var random = new Random(5);
        int n = 400;
        var cables = new List<int[]>();
        for (int i = 1; i < n; i++) cables.Add(new[] { i, random.Next(i), random.Next(1, 1000) });
        for (int i = 0; i < 3000; i++) cables.Add(new[] { random.Next(n), random.Next(n), random.Next(1, 1000) });
        long Prim() { var inTree = new bool[n]; var best = Enumerable.Repeat(long.MaxValue, n).ToArray(); best[0] = 0; long total = 0; var adj = Enumerable.Range(0, n).Select(_ => new List<(int, int)>()).ToArray(); foreach (var c in cables) { adj[c[0]].Add((c[1], c[2])); adj[c[1]].Add((c[0], c[2])); } for (int k = 0; k < n; k++) { int u = -1; for (int v = 0; v < n; v++) if (!inTree[v] && (u == -1 || best[v] < best[u])) u = v; inTree[u] = true; total += best[u]; foreach (var (v, w) in adj[u]) if (!inTree[v] && w < best[v]) best[v] = w; } return total; }
        t.Check("400 towns, 3,399 cables", () => Solution.CheapestNetwork(n, cables.ToArray()), Prim(), hidden: true);`,
 hints:['Sort the cables by cost and take each one that joins two towns not yet connected.','Union-find: <code>parent[]</code> with a Find that follows parents (with path compression) tells you whether two towns are already connected.'],
 solution:cs`
public static class Solution
{
    public static long CheapestNetwork(int n, int[][] cables)
    {
        var parent = Enumerable.Range(0, n).ToArray();
        int Find(int x)
        {
            while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
            return x;
        }
        long total = 0;
        int joined = 1;
        foreach (var cable in cables.OrderBy(c => c[2]))
        {
            int a = Find(cable[0]), b = Find(cable[1]);
            if (a == b) continue;
            parent[a] = b;
            total += cable[2];
            joined++;
        }
        return joined == n ? total : -1;
    }
}`},

{id:'nested-lists',title:'Parse nested lists',difficulty:9,tags:['parsing','recursion','strings'],
 task:'<p>Parse text like <code>"[1, [2, -3], [], [[4]]]"</code> into nested <code>List&lt;object&gt;</code>s, where each item is either an <code>int</code> or another <code>List&lt;object&gt;</code>. Spaces are optional. Throw <code>FormatException</code> for malformed input.</p>',
 starter:stub('public static List<object> Parse(string text)'),
 tests:cs`
        t.Check("[1, 2, 3]", () => Solution.Parse("[1, 2, 3]"), new List<object> { 1, 2, 3 });
        t.Check("[]", () => Solution.Parse("[]"), new List<object>());
        t.Check("[1, [2, -3], [], [[4]]]", () => Solution.Parse("[1, [2, -3], [], [[4]]]"), new List<object> { 1, new List<object> { 2, -3 }, new List<object>(), new List<object> { new List<object> { 4 } } });
        t.Throws<FormatException>("[1, 2", () => Solution.Parse("[1, 2"));
        t.Throws<FormatException>("[1,,2]", () => Solution.Parse("[1,,2]"), hidden: true);
        t.Check("[[],[[]]]", () => Solution.Parse("[[],[[]]]"), new List<object> { new List<object>(), new List<object> { new List<object>() } }, hidden: true);
        t.Throws<FormatException>("[1] extra", () => Solution.Parse("[1] extra"), hidden: true);`,
 hints:['A recursive helper that reads one list starting at a position, and returns both the list and where it stopped.','Inside a list: if the next character is [ recurse, if it’s a digit or - read a number, then expect , or ].'],
 solution:cs`
public static class Solution
{
    public static List<object> Parse(string text)
    {
        int position = 0;
        var result = ReadList(text, ref position);
        Skip(text, ref position);
        if (position != text.Length) throw new FormatException("Unexpected text after the list.");
        return result;
    }

    private static void Skip(string text, ref int position)
    {
        while (position < text.Length && char.IsWhiteSpace(text[position])) position++;
    }

    private static void Expect(string text, ref int position, char c)
    {
        Skip(text, ref position);
        if (position >= text.Length || text[position] != c) throw new FormatException($"Expected '{c}' at position {position}.");
        position++;
    }

    private static List<object> ReadList(string text, ref int position)
    {
        Expect(text, ref position, '[');
        var list = new List<object>();
        Skip(text, ref position);
        if (position < text.Length && text[position] == ']') { position++; return list; }
        while (true)
        {
            Skip(text, ref position);
            if (position < text.Length && text[position] == '[') list.Add(ReadList(text, ref position));
            else
            {
                int start = position;
                if (position < text.Length && text[position] == '-') position++;
                while (position < text.Length && char.IsDigit(text[position])) position++;
                if (!int.TryParse(text[start..position], out int number)) throw new FormatException($"Expected a number at position {start}.");
                list.Add(number);
            }
            Skip(text, ref position);
            if (position < text.Length && text[position] == ',') { position++; continue; }
            Expect(text, ref position, ']');
            return list;
        }
    }
}`},

/* ---------------- 10 ---------------- */
{id:'mini-interpreter',title:'A tiny programming language',difficulty:10,tags:['parsing','interpreters','strings'],
 task:'<p>Write an interpreter for a small language. A program is lines of:</p><ul><li><code>let NAME = EXPRESSION</code></li><li><code>print EXPRESSION</code></li><li><code>while EXPRESSION</code> … <code>end</code>: repeat the lines in between while the expression isn’t 0 (loops can nest)</li></ul><p>Expressions use integers, variables, <code>+ - * / %</code> (integer maths), <code>&lt; &gt; ==</code> (giving 1 or 0), brackets and normal precedence (comparisons lowest). Return the printed values in order. Using an undefined variable throws <code>InvalidOperationException</code>.</p><pre>let n = 5\nlet total = 0\nwhile n > 0\n  let total = total + n\n  let n = n - 1\nend\nprint total * 2      → ["30"]</pre>',
 starter:stub('public static List<string> Run(string program)'),
 tests:cs`
        t.Check("sum loop", () => Solution.Run("let n = 5\nlet total = 0\nwhile n > 0\n  let total = total + n\n  let n = n - 1\nend\nprint total * 2"), new List<string> { "30" });
        t.Check("precedence and brackets", () => Solution.Run("print 2 + 3 * 4\nprint (2 + 3) * 4\nprint 17 % 5 == 2"), new List<string> { "14", "20", "1" });
        t.Check("nested loops", () => Solution.Run("let i = 0\nlet count = 0\nwhile i < 3\n  let j = 0\n  while j < 4\n    let count = count + 1\n    let j = j + 1\n  end\n  let i = i + 1\nend\nprint count"), new List<string> { "12" });
        t.Throws<InvalidOperationException>("undefined variable", () => Solution.Run("print x + 1"));
        t.Check("fizz-ish", () => Solution.Run("let i = 1\nwhile i < 7\n  print i % 3 == 0\n  let i = i + 1\nend"), new List<string> { "0", "0", "1", "0", "0", "1" }, hidden: true);
        t.Check("primes under 30", () => Solution.Run("let n = 2\nwhile n < 30\n  let d = 2\n  let prime = 1\n  while d * d < n + 1\n    let r = n % d\n    let prime = prime * (0 < r)\n    let d = d + 1\n  end\n  let p = prime\n  while p\n    print n\n    let p = 0\n  end\n  let n = n + 1\nend"), new List<string> { "2", "3", "5", "7", "11", "13", "17", "19", "23", "29" }, hidden: true);
        t.Check("blank lines and spacing", () => Solution.Run("\n  let  a=7\n\nprint a*a-1\n"), new List<string> { "48" }, hidden: true);`,
 hints:['First split the program into lines, and match each <code>while</code> to its <code>end</code> with a stack so you know where to jump.','Run with a program counter: at <code>end</code>, jump back to the matching while. At a while whose condition is 0, jump past its end. Evaluate expressions with a recursive-descent parser over tokens.'],
 solution:cs`
using System.Text.RegularExpressions;

public static class Solution
{
    public static List<string> Run(string program)
    {
        var lines = program.Split('\n').Select(l => l.Trim()).Where(l => l.Length > 0).ToList();
        var matching = new Dictionary<int, int>();
        var open = new Stack<int>();
        for (int i = 0; i < lines.Count; i++)
        {
            if (lines[i].StartsWith("while ")) open.Push(i);
            else if (lines[i] == "end") { int start = open.Pop(); matching[start] = i; matching[i] = start; }
        }
        var variables = new Dictionary<string, long>();
        var output = new List<string>();
        int pc = 0;
        while (pc < lines.Count)
        {
            string line = lines[pc];
            if (line.StartsWith("let "))
            {
                int equals = line.IndexOf('=');
                variables[line[4..equals].Trim()] = Eval(line[(equals + 1)..], variables);
                pc++;
            }
            else if (line.StartsWith("print "))
            {
                output.Add(Eval(line[6..], variables).ToString());
                pc++;
            }
            else if (line.StartsWith("while "))
            {
                pc = Eval(line[6..], variables) != 0 ? pc + 1 : matching[pc] + 1;
            }
            else if (line == "end") pc = matching[pc];
            else throw new FormatException("Unknown line: " + line);
        }
        return output;
    }

    private static long Eval(string expression, Dictionary<string, long> variables)
    {
        var tokens = Regex.Matches(expression, @"\d+|[A-Za-z_]\w*|==|[-+*/%<>()]").Select(m => m.Value).ToList();
        int i = 0;
        string Peek() => i < tokens.Count ? tokens[i] : null;
        long Comparison()
        {
            long left = Sum();
            while (Peek() is "<" or ">" or "==")
            {
                string op = tokens[i++]; long right = Sum();
                left = op switch { "<" => left < right ? 1 : 0, ">" => left > right ? 1 : 0, _ => left == right ? 1 : 0 };
            }
            return left;
        }
        long Sum()
        {
            long left = Product();
            while (Peek() is "+" or "-") { string op = tokens[i++]; long right = Product(); left = op == "+" ? left + right : left - right; }
            return left;
        }
        long Product()
        {
            long left = Unary();
            while (Peek() is "*" or "/" or "%")
            {
                string op = tokens[i++]; long right = Unary();
                left = op == "*" ? left * right : op == "/" ? left / right : left % right;
            }
            return left;
        }
        long Unary()
        {
            if (Peek() == "-") { i++; return -Unary(); }
            if (Peek() == "(") { i++; long inner = Comparison(); i++; return inner; }
            string token = tokens[i++];
            if (char.IsDigit(token[0])) return long.Parse(token);
            if (!variables.TryGetValue(token, out long value)) throw new InvalidOperationException("Undefined variable " + token);
            return value;
        }
        return Comparison();
    }
}`},

{id:'regex-matcher',title:'Regular expression matcher',difficulty:10,tags:['dynamic programming','strings','recursion'],
 task:'<p>Implement matching for a tiny regex language, without using <code>Regex</code>:</p><ul><li><code>.</code> matches any single character</li><li><code>*</code> means zero or more of the item before it</li><li>everything else matches itself</li></ul><p>The pattern must match the <b>whole</b> text.</p><pre>IsMatch("aab", "c*a*b")              → true\nIsMatch("mississippi", "mis*is*p*.") → false\nIsMatch("ab", ".*")                  → true</pre>',
 starter:stub('public static bool IsMatch(string text, string pattern)'),
 tests:cs`
        t.Check("aa ~ a", () => Solution.IsMatch("aa", "a"), false);
        t.Check("aa ~ a*", () => Solution.IsMatch("aa", "a*"), true);
        t.Check("ab ~ .*", () => Solution.IsMatch("ab", ".*"), true);
        t.Check("aab ~ c*a*b", () => Solution.IsMatch("aab", "c*a*b"), true);
        t.Check("mississippi ~ mis*is*p*.", () => Solution.IsMatch("mississippi", "mis*is*p*."), false);
        t.Check("\"\" ~ a*b*", () => Solution.IsMatch("", "a*b*"), true, hidden: true);
        t.Check("ab ~ .*c", () => Solution.IsMatch("ab", ".*c"), false, hidden: true);
        t.Check("long: 30 a's ~ a*a*a*a*a*a*a*a*a*b", () => Solution.IsMatch(new string('a', 30), "a*a*a*a*a*a*a*a*a*b"), false, hidden: true);
        t.Check("aaa ~ ab*a*c*a", () => Solution.IsMatch("aaa", "ab*a*c*a"), true, hidden: true);`,
 hints:['<code>match[i, j]</code> = does text from i onwards match pattern from j onwards? Fill it in from the end backwards.','If <code>pattern[j + 1] == \'*\'</code>: either skip “x*” entirely (j + 2), or, if the current character matches, use one more (i + 1, same j).'],
 solution:cs`
public static class Solution
{
    public static bool IsMatch(string text, string pattern)
    {
        var match = new bool[text.Length + 1, pattern.Length + 1];
        match[text.Length, pattern.Length] = true;
        for (int i = text.Length; i >= 0; i--)
        {
            for (int j = pattern.Length - 1; j >= 0; j--)
            {
                bool first = i < text.Length && (pattern[j] == text[i] || pattern[j] == '.');
                if (j + 1 < pattern.Length && pattern[j + 1] == '*')
                    match[i, j] = match[i, j + 2] || (first && match[i + 1, j]);
                else
                    match[i, j] = first && match[i + 1, j + 1];
            }
        }
        return match[0, 0];
    }
}`},

{id:'huffman',title:'Huffman coding',difficulty:10,tags:['data structures','algorithms','greedy'],
 task:'<p>Huffman coding gives common characters short bit-codes and rare ones long codes. Return the total number of bits needed to encode the text with an optimal Huffman code. If the text has only one distinct character, each one costs 1 bit.</p><pre>EncodedLength("aaaabbc") → 10   (a = 0, b = 10, c = 11: 4×1 + 2×2 + 1×2)</pre>',
 starter:stub('public static long EncodedLength(string text)'),
 tests:cs`
        t.Check("\"aaaabbc\"", () => Solution.EncodedLength("aaaabbc"), 10L);
        t.Check("\"aaaa\"", () => Solution.EncodedLength("aaaa"), 4L);
        t.Check("\"\"", () => Solution.EncodedLength(""), 0L);
        t.Check("\"abcd\"", () => Solution.EncodedLength("abcd"), 8L);
        long Expected(string s) { var q = new PriorityQueue<long, long>(); foreach (var g in s.GroupBy(c => c)) q.Enqueue(g.Count(), g.Count()); if (q.Count == 1) return s.Length; long total = 0; while (q.Count > 1) { long a = q.Dequeue(), b = q.Dequeue(); total += a + b; q.Enqueue(a + b, a + b); } return total; }
        string sentence = "the quick brown fox jumps over the lazy dog and keeps running far away";
        t.Check("a sentence", () => Solution.EncodedLength(sentence), Expected(sentence), hidden: true);
        var random = new Random(9);
        string skewed = new string(Enumerable.Range(0, 5000).Select(_ => (char)('a' + (int)Math.Floor(Math.Sqrt(random.Next(676))))).ToArray());
        t.Check("5,000 skewed characters", () => Solution.EncodedLength(skewed), Expected(skewed), hidden: true);`,
 hints:['Put each character’s frequency into a <code>PriorityQueue</code>. Repeatedly remove the two smallest, add their sum back, and add that sum to the running total.','That running total is exactly the encoded length: every merge adds one bit to each character underneath it.'],
 solution:cs`
public static class Solution
{
    public static long EncodedLength(string text)
    {
        if (text.Length == 0) return 0;
        var queue = new PriorityQueue<long, long>();
        foreach (var group in text.GroupBy(c => c)) queue.Enqueue(group.Count(), group.Count());
        if (queue.Count == 1) return text.Length;
        long total = 0;
        while (queue.Count > 1)
        {
            long merged = queue.Dequeue() + queue.Dequeue();
            total += merged;
            queue.Enqueue(merged, merged);
        }
        return total;
    }
}`}
];
})();
