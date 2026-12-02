/* ML Lab — Unit 1: Python for machine learning. */
(function(){
const {py,h}=window.MLContent;
const FUNCTION_NOTE={tip:'In tasks like this one you write <b>functions</b>. The starter code has each one ready, with a line <code>raise NotImplementedError</code> that you replace with your own code. Run checks the example tests; Submit adds hidden ones.'};

window.ML_LESSONS.push(
{id:'hello-python',unit:'python',title:'Hello, Python',topics:['print','input','f-strings'],mode:'program',sampleInput:'Ada\n7.5',
 learn:[
  {p:'Nearly all machine learning is written in <b>Python</b>. It’s quick to write, easy to read, and has superb libraries for maths. If you know another language such as C#, most ideas carry straight over. The big differences:'},
  {list:['No semicolons. One statement per line.','No braces <code>{ }</code>. Python uses <b>indentation</b> (4 spaces) to group lines into blocks.','No type names. <code>age = 17</code> creates a variable; Python works out that it’s an <code>int</code>.','Comments start with <code>#</code>.']},
  {code:py`
name = "Ada"
age = 17
height = 1.68
print("Hello,", name)
print(f"{name} is {age} and {height:.1f} m tall")
print(age * 2, age / 2, age // 2, age ** 2)`,output:'Hello, Ada\nAda is 17 and 1.7 m tall\n34 8.5 8 289'},
  {p:'<code>print</code> puts spaces between its arguments. An <b>f-string</b> (an <code>f</code> before the quotes) replaces anything in <code>{ }</code> with its value; <code>{height:.1f}</code> shows a number to 1 decimal place.'},
  {table:[['Operator','Meaning','Example'],['<code>/</code>','divide (always gives a float)','<code>7 / 2</code> is <code>3.5</code>'],['<code>//</code>','whole-number divide','<code>7 // 2</code> is <code>3</code>'],['<code>%</code>','remainder','<code>7 % 2</code> is <code>1</code>'],['<code>**</code>','power','<code>2 ** 10</code> is <code>1024</code>']]},
  {p:'<code>input()</code> reads a line typed by the user and always gives back a <b>string</b>. Convert it with <code>int(...)</code> or <code>float(...)</code> before doing maths.'},
  {code:py`
hours = float(input())     # "7.5" becomes 7.5
print(hours * 2)`},
  {tip:'Type your program’s input into the <b>Program input</b> box under the editor: one line per <code>input()</code>. Don’t pass a prompt to <code>input()</code> in these tasks, because the tests compare everything your program prints.'}
 ],
 task:'<p>Read a <b>name</b> (first line) and how many <b>hours they sleep each night</b> (second line, can be a decimal). Print how many hours they sleep in a week, to 1 decimal place:</p><pre>Ada sleeps 52.5 hours a week.</pre><p>That’s for the input <code>Ada</code> and <code>7.5</code>.</p>',
 starter:'# Read the name, then the hours of sleep per night.\n\n',
 tests:py`
t.program("Ada, 7.5 hours", "Ada\n7.5\n", "Ada sleeps 52.5 hours a week.")
t.program("Sam, 8 hours", "Sam\n8\n", "Sam sleeps 56.0 hours a week.")
t.program("Kai, 6.25 hours", "Kai\n6.25\n", "Kai sleeps 43.8 hours a week.", hidden=True)
t.program("Bo, 9 hours", "Bo\n9\n", "Bo sleeps 63.0 hours a week.", hidden=True)`,
 hints:['<code>name = input()</code> then <code>hours = float(input())</code>.','<code>print(f"{name} sleeps {hours * 7:.1f} hours a week.")</code>'],
 solution:py`
name = input()
hours = float(input())
print(f"{name} sleeps {hours * 7:.1f} hours a week.")`},

{id:'lists-loops',unit:'python',title:'Lists and loops',topics:['list','for','range','append'],
 learn:[
  {p:'A <b>list</b> holds values in order. Positions (indexes) start at 0, and negative indexes count from the end.'},
  {code:py`
scores = [12, 7, 30, 18]
print(scores[0], scores[-1])   # first and last
print(scores[1:3])             # a slice: items 1 and 2
print(len(scores), sum(scores), max(scores))
scores.append(25)              # add to the end
print(scores)`,output:'12 18\n[7, 30]\n4 67 30\n[12, 7, 30, 18, 25]'},
  {p:'A <code>for</code> loop runs its indented block once for each item. <code>range(n)</code> gives 0, 1, …, n − 1, and <code>enumerate</code> gives each position with its item.'},
  {code:py`
for score in scores:
    print(score * 2)

for i in range(3):
    print("step", i)

for position, score in enumerate(scores):
    print(position, score)`},
  {p:'To build a new list, start with an empty one and <code>append</code> to it inside a loop. You’ll use this pattern constantly, for example to record the loss after each training step.'},
  {code:py`
doubled = []
for score in scores:
    doubled.append(score * 2)`},
  FUNCTION_NOTE
 ],
 task:'<p>Write two functions.</p><ul><li><code>running_totals(numbers)</code> returns a new list where each item is the total of all the numbers up to and including that position.</li><li><code>count_above(numbers, threshold)</code> returns how many numbers are bigger than <code>threshold</code>.</li></ul><pre>running_totals([3, 1, 4, 1]) → [3, 4, 8, 9]\nrunning_totals([])           → []\ncount_above([3, 1, 4, 1], 2) → 2</pre>',
 starter:py`
def running_totals(numbers):
    raise NotImplementedError


def count_above(numbers, threshold):
    raise NotImplementedError
`,
 tests:py`
t.check("running_totals([3, 1, 4, 1])", lambda: running_totals([3, 1, 4, 1]), [3, 4, 8, 9])
t.check("running_totals([])", lambda: running_totals([]), [])
t.check("count_above([3, 1, 4, 1], 2)", lambda: count_above([3, 1, 4, 1], 2), 2)
t.check("running_totals([5])", lambda: running_totals([5]), [5], hidden=True)
t.check("running_totals([2, -2, 2, -2])", lambda: running_totals([2, -2, 2, -2]), [2, 0, 2, 0], hidden=True)
t.check("count_above([], 0)", lambda: count_above([], 0), 0, hidden=True)
t.check("count_above([5, 5, 6], 5) (equal isn't bigger)", lambda: count_above([5, 5, 6], 5), 1, hidden=True)
numbers = [1, 2, 3]
t.that("running_totals doesn't change the list it's given", lambda: (running_totals(numbers), numbers)[1] == [1, 2, 3], "the original list is unchanged", hidden=True)`,
 hints:['Keep a variable <code>total = 0</code>. In the loop, add each number to it and append <code>total</code> to a results list.','For <code>count_above</code>, start a count at 0 and add 1 whenever <code>number > threshold</code>.'],
 solution:py`
def running_totals(numbers):
    totals = []
    total = 0
    for number in numbers:
        total += number
        totals.append(total)
    return totals


def count_above(numbers, threshold):
    count = 0
    for number in numbers:
        if number > threshold:
            count += 1
    return count
`},

{id:'decisions-comprehensions',unit:'python',title:'Decisions and list comprehensions',topics:['if/elif/else','and/or','[x for x in …]'],
 learn:[
  {p:'An <code>if</code> line ends with a colon, and the code it controls is indented. <code>elif</code> means “else if”. Python writes the logical operators as words: <code>and</code>, <code>or</code>, <code>not</code>.'},
  {code:py`
temperature = 23
if temperature > 30:
    print("hot")
elif temperature > 18 and temperature <= 30:
    print("warm")
else:
    print("cold")`,output:'warm'},
  {p:'A <b>list comprehension</b> builds a list in one line. Read it as “this expression, for each item, if this condition”.'},
  {code:py`
numbers = [4, -1, 7, 0, -3]
squares = [n * n for n in numbers]             # [16, 1, 49, 0, 9]
positives = [n for n in numbers if n > 0]       # [4, 7]
labels = ["big" if n > 3 else "small" for n in numbers]`},
  {p:'The last line uses a <b>conditional expression</b>: <code>a if condition else b</code>. It’s Python’s version of C#’s <code>condition ? a : b</code>.'},
  {tip:'Comprehensions are shorter and usually faster than a loop with <code>append</code>. Use whichever you find clearer.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>grade(mark)</code> returns <code>"A"</code> for 70 or more, <code>"B"</code> for 60 or more, <code>"C"</code> for 50 or more, <code>"D"</code> for 40 or more, otherwise <code>"U"</code>.</li><li><code>positive_squares(numbers)</code> returns the squares of only the positive numbers, in order. Try a list comprehension.</li></ul><pre>grade(72) → "A"      grade(40) → "D"      grade(12) → "U"\npositive_squares([4, -1, 7, 0]) → [16, 49]</pre>',
 starter:py`
def grade(mark):
    raise NotImplementedError


def positive_squares(numbers):
    raise NotImplementedError
`,
 tests:py`
t.check("grade(72)", lambda: grade(72), "A")
t.check("grade(40)", lambda: grade(40), "D")
t.check("grade(12)", lambda: grade(12), "U")
t.check("positive_squares([4, -1, 7, 0])", lambda: positive_squares([4, -1, 7, 0]), [16, 49])
for mark, letter in [(70, "A"), (69, "B"), (60, "B"), (59, "C"), (50, "C"), (49, "D"), (39, "U"), (100, "A"), (0, "U")]:
    t.check(f"grade({mark})", lambda mark=mark: grade(mark), letter, hidden=True)
t.check("positive_squares([])", lambda: positive_squares([]), [], hidden=True)
t.check("positive_squares([-2, -3])", lambda: positive_squares([-2, -3]), [], hidden=True)
t.check("positive_squares([0.5, 3])", lambda: positive_squares([0.5, 3]), [0.25, 9], hidden=True)`,
 hints:['Check the highest grade first: <code>if mark >= 70: return "A"</code>, then <code>elif mark >= 60</code> and so on.','<code>return [n * n for n in numbers if n > 0]</code>'],
 solution:py`
def grade(mark):
    if mark >= 70:
        return "A"
    elif mark >= 60:
        return "B"
    elif mark >= 50:
        return "C"
    elif mark >= 40:
        return "D"
    else:
        return "U"


def positive_squares(numbers):
    return [n * n for n in numbers if n > 0]
`},

{id:'functions-tuples',unit:'python',title:'Functions and tuples',topics:['def','return a, b','default arguments','lambda'],
 learn:[
  {p:'<code>def</code> defines a function. A function can return <b>several values at once</b>: Python packs them into a <b>tuple</b>, and you can unpack them straight into separate variables.'},
  {code:py`
def divide(a, b):
    return a // b, a % b      # a tuple of two values

quotient, remainder = divide(17, 5)
print(quotient, remainder)`,output:'3 2'},
  {p:'Parameters can have <b>default values</b>, and you can pass arguments by name. You’ll see this all the time in ML code, for settings such as <code>learning_rate=0.01</code>.'},
  {code:py`
def train(steps, learning_rate=0.01, verbose=False):
    ...

train(100)
train(100, learning_rate=0.1)`},
  {p:'Functions are values too: you can pass one into another function. A <code>lambda</code> is a tiny unnamed function written in one line.'},
  {code:py`
def apply_twice(function, x):
    return function(function(x))

print(apply_twice(lambda n: n * 3, 2))    # 18`},
  {tip:'<code>sum(values) / len(values)</code> gives the mean of a list.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>stats(values)</code> returns a tuple <code>(smallest, largest, mean)</code>.</li><li><code>apply_to_all(function, values, times=1)</code> returns a new list where <code>function</code> has been applied to every value <code>times</code> times.</li></ul><pre>stats([4, 8, 6])                         → (4, 8, 6.0)\napply_to_all(lambda x: x + 1, [1, 2])    → [2, 3]\napply_to_all(lambda x: x * 2, [1, 5], times=3) → [8, 40]</pre>',
 starter:py`
def stats(values):
    raise NotImplementedError


def apply_to_all(function, values, times=1):
    raise NotImplementedError
`,
 tests:py`
t.check("stats([4, 8, 6])", lambda: stats([4, 8, 6]), (4, 8, 6.0))
t.check("apply_to_all(lambda x: x + 1, [1, 2])", lambda: apply_to_all(lambda x: x + 1, [1, 2]), [2, 3])
t.check("apply_to_all(lambda x: x * 2, [1, 5], times=3)", lambda: apply_to_all(lambda x: x * 2, [1, 5], times=3), [8, 40])
t.that("stats returns a tuple", lambda: isinstance(stats([1, 2]), tuple), "a tuple, eg return smallest, largest, mean", hidden=True)
t.check("stats([-3])", lambda: stats([-3]), (-3, -3, -3.0), hidden=True)
t.check("stats([1, 2, 3, 4])", lambda: stats([1, 2, 3, 4]), (1, 4, 2.5), hidden=True)
t.check("apply_to_all(str.upper, ['a', 'b'])", lambda: apply_to_all(str.upper, ["a", "b"]), ["A", "B"], hidden=True)
t.check("apply_to_all(abs, [-1, 2], times=0)", lambda: apply_to_all(abs, [-1, 2], times=0), [-1, 2], hidden=True)`,
 hints:['<code>return min(values), max(values), sum(values) / len(values)</code>','For each value, use a loop <code>for _ in range(times):</code> to keep replacing it with <code>function(value)</code>.'],
 solution:py`
def stats(values):
    return min(values), max(values), sum(values) / len(values)


def apply_to_all(function, values, times=1):
    results = []
    for value in values:
        for _ in range(times):
            value = function(value)
        results.append(value)
    return results
`},

{id:'strings',unit:'python',title:'Working with text',topics:['str methods','split/join','set','sorted'],
 learn:[
  {p:'Language models start from plain text, so string handling matters. A string behaves like a list of characters: you can index it, slice it, loop over it and take its <code>len</code>.'},
  {code:py`
word = "Hello"
print(word[0], word[-1], word[1:4], len(word))
print(word.lower(), word.upper())
print("  padded  ".strip())
print("a,b,c".split(","))
print("-".join(["x", "y", "z"]))
print("ell" in word)`,output:'H o ell 5\nhello HELLO\npadded\n[\'a\', \'b\', \'c\']\nx-y-z\nTrue'},
  {p:'<code>.split()</code> with no argument splits on any whitespace and ignores repeats. <code>.strip(chars)</code> removes any of the given characters from both ends.'},
  {p:'A <b>set</b> keeps only one copy of each value, and <code>sorted</code> returns a new sorted list. Together they give the unique items in order.'},
  {code:py`
letters = sorted(set("banana"))
print(letters)`,output:"['a', 'b', 'n']"},
  {tip:'Strings can’t be changed in place. Methods like <code>.lower()</code> return a <i>new</i> string, so write <code>text = text.lower()</code>.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>vocabulary(text)</code> returns a sorted list of the different characters in <code>text</code> (spaces and punctuation included).</li><li><code>clean_words(text)</code> returns the words in lower case, with any of these characters removed from the start and end of each word: <code>. , ! ? ; : "</code>. Leave out anything that becomes empty.</li></ul><pre>vocabulary("hello") → [\'e\', \'h\', \'l\', \'o\']\nclean_words(\'Hi, Bob! "Run" - now.\') → [\'hi\', \'bob\', \'run\', \'-\', \'now\']</pre>',
 starter:py`
def vocabulary(text):
    raise NotImplementedError


def clean_words(text):
    raise NotImplementedError
`,
 tests:py`
t.check('vocabulary("hello")', lambda: vocabulary("hello"), ["e", "h", "l", "o"])
t.check("clean_words('Hi, Bob! \"Run\" - now.')", lambda: clean_words('Hi, Bob! "Run" - now.'), ["hi", "bob", "run", "-", "now"])
t.check('vocabulary("")', lambda: vocabulary(""), [], hidden=True)
t.check('vocabulary("a b,a")', lambda: vocabulary("a b,a"), [" ", ",", "a", "b"], hidden=True)
t.check('clean_words("   ")', lambda: clean_words("   "), [], hidden=True)
t.check("clean_words('?! What?!  Yes;')", lambda: clean_words("?! What?!  Yes;"), ["what", "yes"], hidden=True)
t.check("clean_words(\"don't STOP\")", lambda: clean_words("don't STOP"), ["don't", "stop"], hidden=True)`,
 hints:['<code>sorted(set(text))</code> does all of <code>vocabulary</code>.','Loop over <code>text.lower().split()</code>, call <code>word.strip(\'.,!?;:"\')</code>, and keep the result if it isn’t empty.'],
 solution:py`
def vocabulary(text):
    return sorted(set(text))


def clean_words(text):
    words = []
    for word in text.lower().split():
        word = word.strip('.,!?;:"')
        if word:
            words.append(word)
    return words
`},

{id:'dictionaries',unit:'python',title:'Dictionaries and counting',topics:['dict','get','items','sorted(key=…)'],
 learn:[
  {p:'A <b>dictionary</b> maps keys to values, like a C# <code>Dictionary</code>. Looking up a key is very fast.'},
  {code:py`
ages = {"Ada": 36, "Alan": 41}
ages["Grace"] = 85                 # add or replace
print(ages["Ada"], "Bob" in ages, ages.get("Bob", 0))
for name, age in ages.items():
    print(name, age)`,output:'36 False 0\nAda 36\nAlan 41\nGrace 85'},
  {p:'Counting is the classic use. <code>counts.get(word, 0)</code> gives the current count, or 0 if the word hasn’t been seen yet. The first language model you build will be exactly this: counting which character follows which.'},
  {code:py`
counts = {}
for word in "the cat and the hat".split():
    counts[word] = counts.get(word, 0) + 1
print(counts)`,output:"{'the': 2, 'cat': 1, 'and': 1, 'hat': 1}"},
  {p:'<code>sorted</code> takes a <code>key</code> function that says what to sort by. Returning a tuple sorts by the first item, then breaks ties with the next.'},
  {code:py`
# Most common first; ties in alphabetical order.
ranked = sorted(counts, key=lambda word: (-counts[word], word))
print(ranked)`,output:"['the', 'and', 'cat', 'hat']"}
 ],
 task:'<p>Write two functions.</p><ul><li><code>count_words(text)</code> returns a dictionary of how often each word appears. Make the text lower case and split it on whitespace (don’t remove punctuation).</li><li><code>top_words(counts, n)</code> returns a list of the <code>n</code> most common words in a counts dictionary, most common first. Break ties alphabetically.</li></ul><pre>count_words("The cat saw the dog") → {\'the\': 2, \'cat\': 1, \'saw\': 1, \'dog\': 1}\ntop_words({\'b\': 2, \'a\': 2, \'c\': 5}, 2) → [\'c\', \'a\']</pre>',
 starter:py`
def count_words(text):
    raise NotImplementedError


def top_words(counts, n):
    raise NotImplementedError
`,
 tests:py`
t.check('count_words("The cat saw the dog")', lambda: count_words("The cat saw the dog"), {"the": 2, "cat": 1, "saw": 1, "dog": 1})
t.check("top_words({'b': 2, 'a': 2, 'c': 5}, 2)", lambda: top_words({"b": 2, "a": 2, "c": 5}, 2), ["c", "a"])
t.check('count_words("")', lambda: count_words(""), {}, hidden=True)
t.check('count_words("a A a. b")', lambda: count_words("a A a. b"), {"a": 2, "a.": 1, "b": 1}, hidden=True)
t.check("top_words({'x': 1}, 3)", lambda: top_words({"x": 1}, 3), ["x"], hidden=True)
t.check("top_words(counts of a longer text, 3)", lambda: top_words(count_words("to be or not to be that is the question to"), 3), ["to", "be", "is"], hidden=True)`,
 hints:['<code>counts[word] = counts.get(word, 0) + 1</code> inside a loop over <code>text.lower().split()</code>.','<code>sorted(counts, key=lambda w: (-counts[w], w))[:n]</code>. Slicing past the end of a list is fine in Python.'],
 solution:py`
def count_words(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts


def top_words(counts, n):
    return sorted(counts, key=lambda word: (-counts[word], word))[:n]
`},

{id:'classes',unit:'python',title:'Classes and objects',topics:['class','__init__','self','methods'],
 learn:[
  {p:'Models in machine learning are usually <b>objects</b>: they hold their learned numbers (the <b>parameters</b>) and have methods such as <code>predict</code>. A Python class looks like this:'},
  {code:py`
class Thermostat:
    def __init__(self, target):
        self.target = target          # an attribute
        self.readings = []

    def record(self, temperature):
        self.readings.append(temperature)

    def too_cold(self):
        return self.readings[-1] < self.target

room = Thermostat(20)
room.record(18.5)
print(room.too_cold(), room.target)`,output:'True 20'},
  {list:['<code>__init__</code> is the constructor. It runs when you write <code>Thermostat(20)</code>.','Every method takes <code>self</code> first: the object it’s called on. Python passes it automatically.','Attributes are created by assigning to <code>self.something</code>. There’s no need to declare them first.']},
  {tip:'There’s no <code>public</code> or <code>private</code> in Python. By convention, a name starting with an underscore, like <code>self._cache</code>, is meant for internal use.'}
 ],
 task:'<p>Write two classes.</p><ul><li><code>Line(slope, intercept)</code> stores both numbers as attributes <code>slope</code> and <code>intercept</code>, and has a method <code>predict(x)</code> that returns <code>slope * x + intercept</code>.</li><li><code>RunningAverage()</code> starts with no values. <code>add(value)</code> records a value, and <code>average()</code> returns the mean of everything added so far (<code>0.0</code> if nothing has been added).</li></ul><pre>line = Line(2, 1)\nline.predict(3)    → 7\n\nr = RunningAverage()\nr.add(4); r.add(6)\nr.average()        → 5.0</pre>',
 starter:py`
class Line:
    def __init__(self, slope, intercept):
        raise NotImplementedError

    def predict(self, x):
        raise NotImplementedError


class RunningAverage:
    def __init__(self):
        raise NotImplementedError

    def add(self, value):
        raise NotImplementedError

    def average(self):
        raise NotImplementedError
`,
 tests:py`
t.check("Line(2, 1).predict(3)", lambda: Line(2, 1).predict(3), 7)
def _average_of(values):
    r = RunningAverage()
    for v in values:
        r.add(v)
    return r.average()
t.check("average after adding 4 and 6", lambda: _average_of([4, 6]), 5.0)
t.check("Line(0.5, -2).predict(10)", lambda: Line(0.5, -2).predict(10), 3.0, hidden=True)
t.check("Line(3, 4).slope and .intercept", lambda: (Line(3, 4).slope, Line(3, 4).intercept), (3, 4), hidden=True)
t.check("average with nothing added", lambda: _average_of([]), 0.0, hidden=True)
t.check("average of 1, 2, 3, 10", lambda: _average_of([1, 2, 3, 10]), 4.0, hidden=True)
def _two_averages():
    a, b = RunningAverage(), RunningAverage()
    a.add(10)
    b.add(2)
    return a.average(), b.average()
t.check("two RunningAverage objects don't share values", _two_averages, (10.0, 2.0), hidden=True)`,
 hints:['In <code>__init__</code>, write <code>self.slope = slope</code> and <code>self.intercept = intercept</code>.','For <code>RunningAverage</code>, keep <code>self.total</code> and <code>self.count</code>. Check <code>if self.count == 0</code> before dividing.'],
 solution:py`
class Line:
    def __init__(self, slope, intercept):
        self.slope = slope
        self.intercept = intercept

    def predict(self, x):
        return self.slope * x + self.intercept


class RunningAverage:
    def __init__(self):
        self.total = 0
        self.count = 0

    def add(self, value):
        self.total += value
        self.count += 1

    def average(self):
        if self.count == 0:
            return 0.0
        return self.total / self.count
`},

{id:'randomness',unit:'python',title:'Randomness and seeds',topics:['random','choices','seed'],
 learn:[
  {p:'Machine learning uses randomness everywhere: starting weights, shuffling data, and choosing which word a language model says next. Python’s <code>random</code> module provides it.'},
  {code:py`
import random

print(random.random())              # a float from 0 up to (not including) 1
print(random.randint(1, 6))         # 1 to 6, both included
print(random.choice(["rock", "paper", "scissors"]))
print(random.choices(["a", "b"], weights=[9, 1], k=5))   # 5 picks, "a" 9 times as likely`},
  {p:'<code>random.choices</code> with <code>weights</code> is exactly how a language model picks its next token: each option is chosen in proportion to its probability.'},
  {p:'Computer “randomness” is really a long, fixed sequence of numbers that looks random. Setting the <b>seed</b> chooses where the sequence starts, so the same seed always gives the same results. That makes experiments <b>reproducible</b>: you can rerun your code and get exactly the same model.'},
  {code:py`
random.seed(42)
first = [random.randint(1, 6) for _ in range(5)]
random.seed(42)
second = [random.randint(1, 6) for _ in range(5)]
print(first == second)`,output:'True'},
  {tip:'<code>_</code> is a normal variable name, used by convention when you don’t need the loop variable.'}
 ],
 task:'<p>Write <code>weighted_picks(options, weights, n, seed)</code>. It should set the seed with <code>random.seed(seed)</code>, then return a list of <code>n</code> items picked from <code>options</code>, each chosen with probability in proportion to its weight.</p><pre>weighted_picks(["H", "T"], [1, 1], 4, seed=0) → eg [\'T\', \'T\', \'H\', \'T\']</pre><p>The tests check that the same seed gives the same picks, and that over many picks each option turns up about as often as its weight says.</p>',
 starter:py`
import random


def weighted_picks(options, weights, n, seed):
    raise NotImplementedError
`,
 tests:py`
t.check("weighted_picks(['H', 'T'], [1, 1], 4, seed=0) gives 4 picks", lambda: len(weighted_picks(["H", "T"], [1, 1], 4, seed=0)), 4)
t.that("the same seed gives the same picks", lambda: weighted_picks(["a", "b", "c"], [1, 2, 3], 20, seed=5) == weighted_picks(["a", "b", "c"], [1, 2, 3], 20, seed=5), "identical lists")
t.that("every pick is one of the options", lambda: set(weighted_picks(["x", "y"], [3, 1], 50, seed=1)) <= {"x", "y"}, "only 'x' and 'y'", hidden=True)
def _share(option, picks):
    return picks.count(option) / len(picks)
picks = None
def _many():
    global picks
    picks = weighted_picks(["a", "b", "c"], [1, 2, 7], 20000, seed=3)
    return picks
t.that("'c' (weight 7 of 10) is picked about 70% of the time", lambda: 0.67 < _share("c", _many()) < 0.73, "between 67% and 73%", lambda: _share("c", picks), hidden=True)
t.that("'a' (weight 1 of 10) is picked about 10% of the time", lambda: 0.08 < _share("a", picks) < 0.12, "between 8% and 12%", lambda: _share("a", picks), hidden=True)
t.that("different seeds give different picks", lambda: weighted_picks(["a", "b"], [1, 1], 30, seed=1) != weighted_picks(["a", "b"], [1, 1], 30, seed=2), "different lists", hidden=True)`,
 hints:['Call <code>random.seed(seed)</code> first.','<code>return random.choices(options, weights=weights, k=n)</code>'],
 solution:py`
import random


def weighted_picks(options, weights, n, seed):
    random.seed(seed)
    return random.choices(options, weights=weights, k=n)
`}
);
})();
