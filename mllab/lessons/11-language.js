/* ML Lab — Unit 11: Language models. */
(function(){
const {py,h}=window.MLContent;

const NAMES_VOCAB=py`
words = data.names()
itos = ["."] + sorted(set("".join(words)))      # "." marks the start and end of a name
stoi = {ch: i for i, ch in enumerate(itos)}
`;
const BIGRAM=py`
def bigram_counts(words, stoi):
    counts = np.zeros((len(stoi), len(stoi)), dtype=int)
    for word in words:
        chars = "." + word + "."
        for a, b in zip(chars, chars[1:]):
            counts[stoi[a], stoi[b]] += 1
    return counts


def bigram_probs(counts, smoothing=1):
    smoothed = counts + smoothing
    return smoothed / smoothed.sum(axis=1, keepdims=True)
`;
const WORD_VECTORS=py`
vectors = {        # made-up 4D word vectors: [royalty, male (+) or female (-), age, animal]
    "king": np.array([0.9, 0.8, 0.7, 0.0]), "queen": np.array([0.9, -0.8, 0.7, 0.0]),
    "prince": np.array([0.8, 0.8, 0.1, 0.0]), "princess": np.array([0.8, -0.8, 0.1, 0.0]),
    "man": np.array([0.1, 0.8, 0.7, 0.0]), "woman": np.array([0.1, -0.8, 0.7, 0.0]),
    "boy": np.array([0.05, 0.8, 0.1, 0.0]), "girl": np.array([0.05, -0.8, 0.1, 0.0]),
    "dog": np.array([0.0, 0.0, 0.6, 0.9]), "puppy": np.array([0.0, 0.0, 0.1, 0.9]),
    "cat": np.array([0.0, 0.0, 0.6, 0.85]), "kitten": np.array([0.0, 0.0, 0.1, 0.85]),
}
`;

window.ML_LESSONS.push(
{id:'char-tokeniser',unit:'language',title:'Text to numbers: tokenising',topics:['vocabulary','encode','decode'],
 learn:[
  {p:'A <b>language model</b> predicts what comes next in a piece of text. Large language models like the ones behind chatbots are, at heart, exactly this, scaled up enormously. In this unit you’ll build small ones from scratch.'},
  {p:'Models work with numbers, not letters, so the first step is a <b>tokeniser</b>: it splits text into <b>tokens</b> and gives each different token a number. The simplest choice is one token per character.'},
  {list:['The <b>vocabulary</b> is the list of all the different tokens. Here: every different character in the text, sorted.','<code>stoi</code> (“string to integer”) maps each character to its number; <code>itos</code> (“integer to string”) goes back.','<b>Encoding</b> turns text into a list of numbers; <b>decoding</b> turns numbers back into text.']},
  {code:py`
text = "hello"
itos = sorted(set(text))                      # ['e', 'h', 'l', 'o']
stoi = {ch: i for i, ch in enumerate(itos)}   # {'e': 0, 'h': 1, 'l': 2, 'o': 3}
print([stoi[ch] for ch in text])              # [1, 0, 2, 2, 3]`},
  {tip:'A <b>dictionary comprehension</b> like <code>{ch: i for i, ch in enumerate(itos)}</code> builds a dictionary in one line, just like a list comprehension builds a list.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>build_vocab(text)</code> returns <code>(stoi, itos)</code>: <code>itos</code> is the sorted list of different characters, and <code>stoi</code> maps each one to its position in <code>itos</code>.</li><li><code>encode(text, stoi)</code> returns a list of integers.</li><li><code>decode(ids, itos)</code> returns a string.</li></ul>',
 starter:py`
from lab import data


def build_vocab(text):
    raise NotImplementedError


def encode(text, stoi):
    raise NotImplementedError


def decode(ids, itos):
    raise NotImplementedError


text = data.text("rhymes")
# stoi, itos = build_vocab(text)
# print(len(itos), "characters:", "".join(itos))
# print(encode("Humpty", stoi))
`,
 tests:py`
t.check("build_vocab('hello')", lambda: build_vocab("hello"), ({"e": 0, "h": 1, "l": 2, "o": 3}, ["e", "h", "l", "o"]))
t.check("encode('hello')", lambda: encode("hello", {"e": 0, "h": 1, "l": 2, "o": 3}), [1, 0, 2, 2, 3])
t.check("decode([3, 2, 0])", lambda: decode([3, 2, 0], ["e", "h", "l", "o"]), "ole")
from lab import data
text = data.text("rhymes")
t.check("decode(encode(rhymes)) gives the rhymes back", lambda: (lambda s, i: decode(encode(text, s), i))(*build_vocab(text)), text, hidden=True)
t.check("vocabulary size of the rhymes", lambda: len(build_vocab(text)[1]), len(set(text)), hidden=True)
t.check("encode('') is empty", lambda: encode("", {"a": 0}), [], hidden=True)`,
 hints:['<code>itos = sorted(set(text))</code> and <code>stoi = {ch: i for i, ch in enumerate(itos)}</code>.','<code>encode</code>: <code>[stoi[ch] for ch in text]</code>. <code>decode</code>: <code>"".join(itos[i] for i in ids)</code>.'],
 solution:py`
from lab import data


def build_vocab(text):
    itos = sorted(set(text))
    stoi = {ch: i for i, ch in enumerate(itos)}
    return stoi, itos


def encode(text, stoi):
    return [stoi[ch] for ch in text]


def decode(ids, itos):
    return "".join(itos[i] for i in ids)


text = data.text("rhymes")
stoi, itos = build_vocab(text)
print(len(itos), "characters:", repr("".join(itos)))
print(encode("Humpty", stoi))
`},

{id:'bigram-counts',unit:'language',title:'A bigram model: counting pairs',topics:['bigram','start and end tokens','smoothing'],
 learn:[
  {p:'The simplest language model looks at just the current character and predicts the next one. It’s a <b>bigram</b> model (“bi” = two), and you can build it by <b>counting</b>: how often is “a” followed by “n”?'},
  {p:'To model whole names, mark where each one starts and ends with a special token. Here we use <code>.</code> for both, so “ava” becomes <code>.ava.</code> and contributes four pairs: <code>.a</code>, <code>av</code>, <code>va</code>, <code>a.</code>. The pair <code>.a</code> counts how often names <i>start</i> with “a”, and <code>a.</code> how often they <i>end</i> with it.'},
  {p:h`Store the counts in a $V \times V$ array: row = current character, column = next character. Dividing each row by its total gives the probabilities $P(\text{next} \mid \text{current})$.`},
  {math:h`P(b \mid a) = \frac{\text{count}(a, b) + s}{\sum_{b'} \big(\text{count}(a, b') + s\big)}`},
  {p:'$s$ is <b>smoothing</b>, as in naive Bayes: without it, any pair never seen in training would get probability 0.'},
  {code:py`
` + NAMES_VOCAB + py`
counts = bigram_counts(words, stoi)       # you'll write this
lab.heatmap(counts, rows=itos, cols=itos, title="How often each character follows another")`},
  {tip:'<code>zip(chars, chars[1:])</code> gives every neighbouring pair in a string.'}
 ],
 task:'<p>The names, <code>itos</code> and <code>stoi</code> are set up (index 0 is <code>"."</code>). Write two functions.</p><ul><li><code>bigram_counts(words, stoi)</code> returns a <code>(V, V)</code> integer array of pair counts, with each word wrapped as <code>"." + word + "."</code>.</li><li><code>bigram_probs(counts, smoothing=1)</code> adds <code>smoothing</code> to every count and divides each row by its sum.</li></ul>',
 starter:py`
import numpy as np
from lab import data
import lab
` + NAMES_VOCAB + py`

def bigram_counts(words, stoi):
    raise NotImplementedError


def bigram_probs(counts, smoothing=1):
    raise NotImplementedError


# counts = bigram_counts(words, stoi)
# lab.heatmap(counts, rows=itos, cols=itos, title="How often each character follows another")
`,
 tests:py`
small = {".": 0, "a": 1, "b": 2}
t.check("bigram_counts(['ab', 'a'])", lambda: bigram_counts(["ab", "a"], small), np.array([[0, 2, 0], [1, 0, 1], [1, 0, 0]]))
t.check("bigram_probs with smoothing 1", lambda: bigram_probs(np.array([[0, 2, 0], [1, 0, 1], [1, 0, 0]])), np.array([[1, 3, 1], [2, 1, 2], [2, 1, 1]]) / np.array([[5], [5], [4]]))
from lab import data
words = data.names()
itos = ["."] + sorted(set("".join(words)))
stoi = {ch: i for i, ch in enumerate(itos)}
C = None
def _total():
    global C
    C = bigram_counts(words, stoi)
    return int(C.sum())
t.check("total pairs in all the names", _total, sum(len(w) + 1 for w in words), hidden=True)
t.check("names starting with 'a'", lambda: int(C[0, stoi["a"]]), sum(w[0] == "a" for w in words), hidden=True)
t.check("every row of bigram_probs sums to 1", lambda: bigram_probs(C, 0.5).sum(axis=1), np.ones(len(itos)), hidden=True)
t.check("smoothing 0 gives plain fractions", lambda: bigram_probs(np.array([[1, 3]]), 0), np.array([[0.25, 0.75]]), hidden=True)`,
 hints:['Start with <code>np.zeros((len(stoi), len(stoi)), dtype=int)</code>. For each word, <code>chars = "." + word + "."</code>, then add 1 for each pair in <code>zip(chars, chars[1:])</code>.','<code>smoothed = counts + smoothing</code>, then <code>smoothed / smoothed.sum(axis=1, keepdims=True)</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + NAMES_VOCAB + `
` + BIGRAM + py`

counts = bigram_counts(words, stoi)
lab.heatmap(counts, rows=itos, cols=itos, title="How often each character follows another")
`},

{id:'sampling-temperature',unit:'language',title:'Generating text and temperature',topics:['sampling','temperature','generation loop'],
 learn:[
  {p:'To <b>generate</b> a name, start at the start token and repeatedly pick a next character <b>at random</b>, using the model’s probabilities, until it picks the end token. This loop is exactly how every language model writes, one token at a time:'},
  {code:py`
index = 0                                     # start at "."
while True:
    index = rng.choice(len(P), p=P[index])    # pick the next character
    if index == 0:                            # "." again means the end
        break
    name += itos[index]`},
  {p:'<b>Temperature</b> $T$ controls how adventurous it is. Raise every probability to the power $1/T$ and renormalise:'},
  {math:h`p_i' = \frac{p_i^{1/T}}{\sum_j p_j^{1/T}}`},
  {list:['$T = 1$: unchanged.',h`$T < 1$: the likely choices get even likelier. Safer and more repetitive. As $T \to 0$ it always picks the single most likely option.`,'$T > 1$: flatter, more random, more “creative”, and more nonsense.']},
  {p:h`With logits (the scores before softmax) it’s the same as dividing them by $T$: $\text{softmax}(\mathbf{z}/T)$. That’s the temperature setting you see in chatbot settings.`},
  {tip:'<code>rng.choice(n, p=probs)</code> picks a number from 0 to n − 1 with the given probabilities.'}
 ],
 task:'<p>The bigram model is provided. Write two functions.</p><ul><li><code>apply_temperature(probs, temperature)</code> for a 1D array of probabilities.</li><li><code>generate(P, itos, rng, temperature=1.0, max_length=20)</code> runs the loop above, applying the temperature to each row before sampling with <code>rng.choice(len(p), p=p)</code>. Stop at the end token or after <code>max_length</code> characters. Return the name (without dots).</li></ul>',
 starter:py`
import numpy as np
from lab import data
` + NAMES_VOCAB + `
` + BIGRAM + py`
P = bigram_probs(bigram_counts(words, stoi))


def apply_temperature(probs, temperature):
    raise NotImplementedError


def generate(P, itos, rng, temperature=1.0, max_length=20):
    raise NotImplementedError


rng = np.random.default_rng(0)
# for temperature in [0.5, 1.0, 1.5]:
#     print(temperature, [generate(P, itos, rng, temperature) for _ in range(6)])
`,
 tests:py`
p = np.array([0.5, 0.3, 0.2])
t.check("temperature 1 changes nothing", lambda: apply_temperature(p, 1.0), p)
t.check("temperature 0.5 squares then normalises", lambda: apply_temperature(p, 0.5), p ** 2 / (p ** 2).sum())
t.check("temperature 0.01 picks the most likely", lambda: apply_temperature(p, 0.01), np.array([1.0, 0.0, 0.0]), tol=1e-6, hidden=True)
def _reference(P, itos, rng, temperature=1.0, max_length=20):
    out, index = "", 0
    while len(out) < max_length:
        q = P[index] ** (1 / temperature)
        q = q / q.sum()
        index = rng.choice(len(q), p=q)
        if index == 0:
            break
        out += itos[index]
    return out
Pt = np.array([[0.0, 0.5, 0.5], [0.4, 0.3, 0.3], [0.5, 0.25, 0.25]])
toy = [".", "x", "y"]
t.check("generate with seed 3", lambda: [generate(Pt, toy, r) for r in [np.random.default_rng(3)] for _ in range(5)], [_reference(Pt, toy, r) for r in [np.random.default_rng(3)] for _ in range(5)])
t.check("generate at temperature 2, seed 5", lambda: [generate(Pt, toy, r, 2.0) for r in [np.random.default_rng(5)] for _ in range(5)], [_reference(Pt, toy, r, 2.0) for r in [np.random.default_rng(5)] for _ in range(5)], hidden=True)
loop = np.array([[0.0, 1.0], [0.0, 1.0]])
t.check("stops at max_length", lambda: generate(loop, [".", "z"], np.random.default_rng(0), max_length=7), "zzzzzzz", hidden=True)`,
 hints:['<code>q = probs ** (1 / temperature)</code>, then <code>q / q.sum()</code>.','In <code>generate</code>: <code>while len(name) < max_length:</code> apply the temperature to <code>P[index]</code>, sample, break on 0, otherwise add <code>itos[index]</code>.'],
 solution:py`
import numpy as np
from lab import data
` + NAMES_VOCAB + `
` + BIGRAM + py`
P = bigram_probs(bigram_counts(words, stoi))


def apply_temperature(probs, temperature):
    q = probs ** (1 / temperature)
    return q / q.sum()


def generate(P, itos, rng, temperature=1.0, max_length=20):
    name, index = "", 0
    while len(name) < max_length:
        p = apply_temperature(P[index], temperature)
        index = rng.choice(len(p), p=p)
        if index == 0:
            break
        name += itos[index]
    return name


rng = np.random.default_rng(0)
for temperature in [0.5, 1.0, 1.5]:
    print(temperature, [generate(P, itos, rng, temperature) for _ in range(6)])
`},

{id:'perplexity',unit:'language',title:'How good is a language model?',topics:['negative log-likelihood','perplexity'],
 learn:[
  {p:'A good language model gives <b>high probability</b> to real text. So score it on text it hasn’t trained on, by the average <b>negative log-likelihood</b> (NLL) of each actual next token:'},
  {math:h`\text{NLL} = -\frac{1}{N}\sum_{t=1}^{N} \log P(x_t \mid \text{what came before})`},
  {p:'That’s the same cross-entropy loss used to train classifiers, now applied to every position in the text. Lower is better.'},
  {p:'A friendlier number is the <b>perplexity</b>:'},
  {math:h`\text{perplexity} = e^{\text{NLL}}`},
  {p:'It reads as “the model is as unsure as if it were choosing uniformly between this many options”. A model that guesses uniformly from 27 characters has perplexity exactly 27. Every improvement in language modelling, from bigrams to GPT, is a lower perplexity on held-out text.'},
  {tip:'Include the end-of-name token: predicting <i>when a name stops</i> is part of the job.'}
 ],
 task:h`<p>The bigram model is provided. Write two functions.</p><ul><li><code>average_nll(words, P, stoi)</code>: the mean of $-\log P(b \mid a)$ over every pair in every <code>"." + word + "."</code>.</li><li><code>perplexity(nll)</code>.</li></ul><p>Compare the bigram model with a uniform one.</p>`,
 starter:py`
import numpy as np
from lab import data
` + NAMES_VOCAB + `
` + BIGRAM + py`

def average_nll(words, P, stoi):
    raise NotImplementedError


def perplexity(nll):
    raise NotImplementedError


P = bigram_probs(bigram_counts(words[:400], stoi))
uniform = np.full((len(itos), len(itos)), 1 / len(itos))
# for name, model in [("bigram", P), ("uniform", uniform)]:
#     nll = average_nll(words[400:], model, stoi)
#     print(name, round(nll, 3), round(perplexity(nll), 2))
`,
 tests:py`
small = {".": 0, "a": 1}
Ps = np.array([[0.2, 0.8], [0.5, 0.5]])
t.check("average_nll(['a'])", lambda: average_nll(["a"], Ps, small), -(np.log(0.8) + np.log(0.5)) / 2)
t.check("perplexity(log 27) = 27", lambda: perplexity(np.log(27)), 27.0)
from lab import data
words = data.names()
itos = ["."] + sorted(set("".join(words)))
stoi = {ch: i for i, ch in enumerate(itos)}
uniform = np.full((len(itos), len(itos)), 1 / len(itos))
t.check("a uniform model's perplexity is the vocabulary size", lambda: perplexity(average_nll(words, uniform, stoi)), float(len(itos)), hidden=True)
P = bigram_probs(bigram_counts(words[:400], stoi))
pairs = [(stoi[a], stoi[b]) for w in words[400:] for a, b in zip("." + w, w + ".")]
t.check("bigram NLL on unseen names", lambda: average_nll(words[400:], P, stoi), float(-np.mean([np.log(P[a, b]) for a, b in pairs])), hidden=True)
t.that("the bigram beats the uniform model", lambda: average_nll(words[400:], P, stoi) < average_nll(words[400:], uniform, stoi), "a lower NLL", hidden=True)`,
 hints:['Collect <code>np.log(P[stoi[a], stoi[b]])</code> for every pair in a list, then return minus its mean.','<code>perplexity</code>: <code>np.exp(nll)</code>.'],
 solution:py`
import numpy as np
from lab import data
` + NAMES_VOCAB + `
` + BIGRAM + py`

def average_nll(words, P, stoi):
    logs = []
    for word in words:
        chars = "." + word + "."
        for a, b in zip(chars, chars[1:]):
            logs.append(np.log(P[stoi[a], stoi[b]]))
    return float(-np.mean(logs))


def perplexity(nll):
    return float(np.exp(nll))


P = bigram_probs(bigram_counts(words[:400], stoi))
uniform = np.full((len(itos), len(itos)), 1 / len(itos))
for name, model in [("bigram", P), ("uniform", uniform)]:
    nll = average_nll(words[400:], model, stoi)
    print(name, round(nll, 3), round(perplexity(nll), 2))
`},

{id:'neural-bigram',unit:'language',title:'The same model, as a neural network',topics:['one-hot input','logits','gradient descent'],
 learn:[
  {p:'Now rebuild the bigram model as a (very small) neural network, trained by gradient descent instead of counting. It’s the bridge to everything that follows: once the model is trained by gradients, we can make it as big and clever as we like.'},
  {p:h`Feed in the current character as a one-hot vector $\mathbf{x}$ and multiply by a $V \times V$ weight matrix $W$ to get logits. But a one-hot vector times a matrix just <b>picks out one row</b>:`},
  {math:h`\text{onehot}(i)\,W = W_i \qquad\Rightarrow\qquad \text{logits} = W[\text{current}]`},
  {p:'So row $i$ of $W$ holds the logits for “what follows character $i$”. Softmax makes them probabilities, and the loss is the cross-entropy against the actual next character.'},
  {p:h`The gradient is the familiar $(P - Y_{\text{onehot}})/n$ for each example, and it goes to the row that example used. Several examples share a row, so add their contributions with <code>np.add.at</code>:`},
  {code:py`
G = softmax(W[xs])                  # (n, V)
G[np.arange(n), ys] -= 1
G /= n
dW = np.zeros_like(W)
np.add.at(dW, xs, G)                # row xs[k] += G[k], for every k`},
  {p:h`After training, $\text{softmax}(W)$ should match the counted probabilities: both are the best possible bigram model.`}
 ],
 task:'<p><code>softmax</code> is provided. Write two functions.</p><ul><li><code>make_pairs(words, stoi)</code> returns two integer arrays <code>(xs, ys)</code>: the current and next character index for every pair in every <code>"." + word + "."</code>.</li><li><code>train_neural_bigram(xs, ys, vocab_size, steps, learning_rate)</code> starts with <code>W</code> all zeros, does full-batch gradient descent, and returns <code>(W, losses)</code> (the loss before each update).</li></ul><p>With rate 50 for 300 steps, the final loss should be within 0.03 of the counting model’s (with no smoothing).</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + NAMES_VOCAB + py`

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)


def make_pairs(words, stoi):
    raise NotImplementedError


def train_neural_bigram(xs, ys, vocab_size, steps, learning_rate):
    raise NotImplementedError


# xs, ys = make_pairs(words, stoi)
# W, losses = train_neural_bigram(xs, ys, len(itos), 300, 50)
# lab.plot(losses, title="Loss")
`,
 tests:py`
small = {".": 0, "a": 1, "b": 2}
t.check("make_pairs(['ab'])", lambda: tuple(np.asarray(v).tolist() for v in make_pairs(["ab"], small)), ([0, 1, 2], [1, 2, 0]))
t.check("the first loss is log(V) (all-zero weights)", lambda: train_neural_bigram(np.array([0, 1, 2]), np.array([1, 2, 0]), 3, 1, 1.0)[1][0], np.log(3))
from lab import data
words = data.names()
itos = ["."] + sorted(set("".join(words)))
stoi = {ch: i for i, ch in enumerate(itos)}
xs, ys = (np.array(v) for v in zip(*[(stoi[a], stoi[b]) for w in words for a, b in zip("." + w, w + ".")]))
counts = np.zeros((len(itos), len(itos)))
np.add.at(counts, (xs, ys), 1)
best = float(-np.log((counts / counts.sum(1, keepdims=True))[xs, ys]).mean())
result = None
def _final():
    global result
    result = train_neural_bigram(xs, ys, len(itos), 300, 50)
    return result[1][-1]
t.that("final loss within 0.03 of the counting model", lambda: abs(_final() - best) < 0.03, f"about {best:.3f}", lambda: result[1][-1], hidden=True)
t.check("W has shape (V, V)", lambda: result[0].shape, (len(itos), len(itos)), hidden=True)
t.check("make_pairs on all the names: number of pairs", lambda: len(make_pairs(words, stoi)[0]), len(xs), hidden=True)`,
 hints:['<code>make_pairs</code>: loop as in the counting lesson, appending <code>stoi[a]</code> to one list and <code>stoi[b]</code> to another; return them as <code>np.array</code>s.','Each step: <code>probs = softmax(W[xs])</code>; loss is <code>-np.log(probs[np.arange(n), ys]).mean()</code>; then the gradient code from “The idea” and <code>W -= learning_rate * dW</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + NAMES_VOCAB + py`

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)


def make_pairs(words, stoi):
    xs, ys = [], []
    for word in words:
        chars = "." + word + "."
        for a, b in zip(chars, chars[1:]):
            xs.append(stoi[a])
            ys.append(stoi[b])
    return np.array(xs), np.array(ys)


def train_neural_bigram(xs, ys, vocab_size, steps, learning_rate):
    W = np.zeros((vocab_size, vocab_size))
    n = len(xs)
    losses = []
    for _ in range(steps):
        probs = softmax(W[xs])
        losses.append(float(-np.log(probs[np.arange(n), ys]).mean()))
        G = probs.copy()
        G[np.arange(n), ys] -= 1
        G /= n
        dW = np.zeros_like(W)
        np.add.at(dW, xs, G)
        W -= learning_rate * dW
    return W, losses


xs, ys = make_pairs(words, stoi)
W, losses = train_neural_bigram(xs, ys, len(itos), 300, 50)
lab.plot(losses, title="Loss")
`},

{id:'context-model',unit:'language',title:'More context: embeddings and an MLP',topics:['Embedding','context window','lab.nn'],
 learn:[
  {p:'One character of context isn’t much. To see further back, feed the model the last <b>several</b> tokens: a <b>context window</b> of, say, 8 characters.'},
  {p:'A lookup table with a row for every possible 8-character context would be astronomically big. Instead, give each character a small learned vector, its <b>embedding</b>, and let a neural network combine them:'},
  {steps:[h`<b>Embed</b>: look up a vector (say 12 numbers) for each of the 8 context characters. <code>nn.Embedding(V, 12)</code> is a learnable $V \times 12$ table, and indexing it is the same row-picking trick as last lesson.`,'<b>Concatenate</b> the 8 vectors into one of length 96.','<b>MLP</b>: a hidden layer with tanh, then a layer producing $V$ logits.']},
  {p:'Characters used in similar ways (vowels, say) end up with similar embeddings, because that helps the predictions. Nobody tells the model what a vowel is; it discovers the idea.'},
  {p:'To make training examples from a long encoded text, slide a window along it: inputs are <code>ids[i:i + block]</code> and the target is <code>ids[i + block]</code>.'},
  {code:py`
ids = np.array(encode("Tom had a red ball."))
block = 8
X = np.stack([ids[i:i + block] for i in range(len(ids) - block)])   # (n, 8)
Y = ids[block:]                                                      # (n,)`},
  {tip:'This model, from a 2003 paper by Bengio and colleagues, is the direct ancestor of today’s LLMs. A transformer swaps the MLP for attention, which is next unit.'}
 ],
 task:'<p>The stories are encoded for you. Write:</p><ul><li><code>make_dataset(ids, block_size)</code> returning <code>(X, Y)</code> as above.</li><li><code>class CharMLP(nn.Module)</code> with <code>__init__(self, vocab_size, block_size, embed_dim=12, hidden=128)</code> creating <code>self.embed = nn.Embedding(...)</code>, <code>self.hidden = nn.Linear(block_size * embed_dim, hidden)</code>, <code>self.out = nn.Linear(hidden, vocab_size)</code>, and <code>forward(X)</code> returning logits <code>(n, vocab_size)</code> (embed, reshape to <code>(n, -1)</code>, linear, tanh, linear).</li><li><code>train(model, X, Y, steps, seed)</code>: Adam (lr 0.005), random batches of 64 from <code>np.random.default_rng(seed).integers</code>; return the losses.</li></ul><p>A bigram model scores about 1.87 on the validation text. Your model needs under 0.6 after 1500 steps.</p>',
 timeLimit:180,
 starter:py`
import numpy as np
from lab import nn, data
import lab

text = data.stories(600)
itos = sorted(set(text))
stoi = {ch: i for i, ch in enumerate(itos)}
ids = np.array([stoi[ch] for ch in text])
split = int(len(ids) * 0.9)
train_ids, val_ids = ids[:split], ids[split:]


def make_dataset(ids, block_size):
    raise NotImplementedError


class CharMLP(nn.Module):
    def __init__(self, vocab_size, block_size, embed_dim=12, hidden=128):
        raise NotImplementedError

    def forward(self, X):
        raise NotImplementedError


def train(model, X, Y, steps, seed):
    raise NotImplementedError


def generate(model, context, length, rng):
    """Writes length more characters after the context (a list of ids)."""
    out = list(context)
    block = len(context)
    for _ in range(length):
        with nn.no_grad():
            logits = model(np.array([out[-block:]])).data[0]
        p = np.exp(logits - logits.max())
        out.append(int(rng.choice(len(p), p=p / p.sum())))
    return "".join(itos[i] for i in out)


# nn.manual_seed(0)
# X, Y = make_dataset(train_ids, 8)
# model = CharMLP(len(itos), 8)
# losses = train(model, X, Y, 1500, seed=0)
# Xv, Yv = make_dataset(val_ids, 8)
# with nn.no_grad():
#     print("validation loss:", nn.cross_entropy(model(Xv), Yv).item())
# print(generate(model, list(train_ids[:8]), 200, np.random.default_rng(1)))
`,
 tests:py`
t.check("make_dataset([1..6], 3)", lambda: tuple(np.asarray(v).tolist() for v in make_dataset(np.array([1, 2, 3, 4, 5, 6]), 3)), ([[1, 2, 3], [2, 3, 4], [3, 4, 5]], [4, 5, 6]))
from lab import nn
t.check("CharMLP output shape", lambda: CharMLP(30, 8)(np.zeros((5, 8), dtype=int)).shape, (5, 30))
t.check("CharMLP parameter count", lambda: CharMLP(30, 8).num_parameters(), 30 * 12 + 96 * 128 + 128 + 128 * 30 + 30, hidden=True)
model = None
def _val_loss():
    global model
    nn.manual_seed(0)
    X, Y = make_dataset(train_ids, 8)
    model = CharMLP(len(itos), 8)
    train(model, X, Y, 1500, seed=0)
    Xv, Yv = make_dataset(val_ids, 8)
    with nn.no_grad():
        return nn.cross_entropy(model(Xv), Yv).item()
loss = []
t.that("validation loss under 0.6 (a bigram gets 1.87)", lambda: loss.append(_val_loss()) or loss[-1] < 0.6, "< 0.6", lambda: loss[-1], hidden=True)`,
 hints:['<code>make_dataset</code>: <code>X = np.stack([ids[i:i + block_size] for i in range(len(ids) - block_size)])</code> and <code>Y = ids[block_size:]</code>.','<code>forward</code>: <code>e = self.embed(X)</code> has shape <code>(n, block, embed_dim)</code>; then <code>self.out(self.hidden(e.reshape(len(X), -1)).tanh())</code>.','<code>train</code> is the usual loop with <code>nn.cross_entropy(model(X[batch]), Y[batch])</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab

text = data.stories(600)
itos = sorted(set(text))
stoi = {ch: i for i, ch in enumerate(itos)}
ids = np.array([stoi[ch] for ch in text])
split = int(len(ids) * 0.9)
train_ids, val_ids = ids[:split], ids[split:]


def make_dataset(ids, block_size):
    X = np.stack([ids[i:i + block_size] for i in range(len(ids) - block_size)])
    return X, ids[block_size:]


class CharMLP(nn.Module):
    def __init__(self, vocab_size, block_size, embed_dim=12, hidden=128):
        self.embed = nn.Embedding(vocab_size, embed_dim)
        self.hidden = nn.Linear(block_size * embed_dim, hidden)
        self.out = nn.Linear(hidden, vocab_size)

    def forward(self, X):
        e = self.embed(X)
        return self.out(self.hidden(e.reshape(len(X), -1)).tanh())


def train(model, X, Y, steps, seed):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(model.parameters(), lr=0.005)
    losses = []
    for _ in range(steps):
        batch = rng.integers(0, len(X), 64)
        loss = nn.cross_entropy(model(X[batch]), Y[batch])
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
    return losses


def generate(model, context, length, rng):
    """Writes length more characters after the context (a list of ids)."""
    out = list(context)
    block = len(context)
    for _ in range(length):
        with nn.no_grad():
            logits = model(np.array([out[-block:]])).data[0]
        p = np.exp(logits - logits.max())
        out.append(int(rng.choice(len(p), p=p / p.sum())))
    return "".join(itos[i] for i in out)


nn.manual_seed(0)
X, Y = make_dataset(train_ids, 8)
model = CharMLP(len(itos), 8)
losses = train(model, X, Y, 1500, seed=0)
Xv, Yv = make_dataset(val_ids, 8)
with nn.no_grad():
    print("validation loss:", nn.cross_entropy(model(Xv), Yv).item())
print(generate(model, list(train_ids[:8]), 200, np.random.default_rng(1)))
`},

{id:'bpe',unit:'language',title:'Byte pair encoding',topics:['subword tokens','merges','GPT tokenisers'],
 learn:[
  {p:'Characters make for long sequences, and whole words make an enormous vocabulary that still misses new words. Real LLMs use something in between: <b>subword</b> tokens, built by <b>byte pair encoding</b> (BPE).'},
  {steps:['Start from the text’s bytes (numbers 0–255; for plain English, one per character).','Count every pair of neighbouring tokens.','Replace every occurrence of the most common pair with a brand-new token (256, then 257, …), and record the merge.','Repeat for as many merges as you want.']},
  {p:'Common chunks like “the”, “ing” or “ hello” become single tokens; rare words are still spelled out from smaller pieces, so no word is ever unknown. GPT-style tokenisers learn tens of thousands of merges this way.'},
  {code:py`
ids = list("aaabdaaabac".encode("utf-8"))   # [97, 97, 97, 98, 100, 97, 97, 97, 98, 97, 99]
# most common pair: (97, 97) "aa", 4 times → becomes token 256
# merged, left to right: [256, 97, 98, 100, 256, 97, 98, 97, 99]`},
  {p:'Merge <b>left to right without overlapping</b>: in “aaa”, the first two a’s merge and the third is left alone.'},
  {tip:'If two pairs are equally common, take the one whose first occurrence comes first. A dictionary keeps keys in the order they were added, and <code>max(counts, key=counts.get)</code> returns the first of any ties.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>pair_counts(ids)</code> returns a dictionary mapping each neighbouring pair (a tuple) to its count, with pairs added in the order they first appear.</li><li><code>merge(ids, pair, new_id)</code> returns a new list with every non-overlapping occurrence of <code>pair</code> (scanning left to right) replaced by <code>new_id</code>.</li><li><code>train_bpe(text, num_merges)</code> starts from <code>list(text.encode("utf-8"))</code> and does <code>num_merges</code> merges with new ids 256, 257, … Return <code>(ids, merges)</code>, where <code>merges</code> is a list of <code>(pair, new_id)</code>. Stop early if no pair appears twice.</li></ul>',
 starter:py`
from lab import data


def pair_counts(ids):
    raise NotImplementedError


def merge(ids, pair, new_id):
    raise NotImplementedError


def train_bpe(text, num_merges):
    raise NotImplementedError


text = data.text("rhymes")
# ids, merges = train_bpe(text, 30)
# print(len(text.encode("utf-8")), "bytes →", len(ids), "tokens")
# for pair, new_id in merges[:10]:
#     print(new_id, "=", pair)
`,
 tests:py`
ids = list("aaabdaaabac".encode("utf-8"))
t.check("pair_counts('aaabdaaabac')", lambda: pair_counts(ids), {(97, 97): 4, (97, 98): 2, (98, 100): 1, (100, 97): 1, (98, 97): 1, (97, 99): 1})
t.check("merge (97, 97) → 256", lambda: merge(ids, (97, 97), 256), [256, 97, 98, 100, 256, 97, 98, 97, 99])
t.check("train_bpe('aaabdaaabac', 3)", lambda: train_bpe("aaabdaaabac", 3), ([258, 100, 258, 97, 99], [((97, 97), 256), ((256, 97), 257), ((257, 98), 258)]))
t.check("merge doesn't overlap", lambda: merge([1, 1, 1, 1, 1], (1, 1), 9), [9, 9, 1], hidden=True)
t.check("stops when no pair repeats", lambda: train_bpe("abc", 5), ([97, 98, 99], []), hidden=True)
from lab import data
text = data.text("rhymes")
def _decode(ids, merges):
    table = {i: bytes([i]) for i in range(256)}
    for (a, b), new in merges:
        table[new] = table[a] + table[b]
    return b"".join(table[i] for i in ids).decode("utf-8")
t.that("merging is reversible on the rhymes", lambda: _decode(*train_bpe(text, 40)) == text, "decodes back to the original text", hidden=True)
t.that("40 merges make the rhymes much shorter", lambda: len(train_bpe(text, 40)[0]) < 0.75 * len(text.encode("utf-8")), "under 75% of the bytes", hidden=True)`,
 hints:['<code>pair_counts</code>: <code>for pair in zip(ids, ids[1:]): counts[pair] = counts.get(pair, 0) + 1</code>.','<code>merge</code>: walk with an index <code>i</code>; if <code>i < len(ids) - 1</code> and <code>(ids[i], ids[i + 1]) == pair</code>, append <code>new_id</code> and jump <code>i += 2</code>, else append <code>ids[i]</code> and <code>i += 1</code>.','<code>train_bpe</code>: each round, <code>counts = pair_counts(ids)</code>; stop if empty or <code>max(counts.values()) < 2</code>; otherwise merge <code>max(counts, key=counts.get)</code>.'],
 solution:py`
from lab import data


def pair_counts(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts


def merge(ids, pair, new_id):
    out, i = [], 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out


def train_bpe(text, num_merges):
    ids = list(text.encode("utf-8"))
    merges = []
    for k in range(num_merges):
        counts = pair_counts(ids)
        if not counts or max(counts.values()) < 2:
            break
        pair = max(counts, key=counts.get)
        ids = merge(ids, pair, 256 + k)
        merges.append((pair, 256 + k))
    return ids, merges


text = data.text("rhymes")
ids, merges = train_bpe(text, 30)
print(len(text.encode("utf-8")), "bytes →", len(ids), "tokens")
names = {i: bytes([i]) for i in range(256)}
for (a, b), new_id in merges:
    names[new_id] = names[a] + names[b]
print([names[new_id].decode() for _, new_id in merges[:15]])
`},

{id:'rnn',unit:'language',title:'Recurrent neural networks',topics:['hidden state','unrolling','vanishing gradients'],
 learn:[
  {p:h`A fixed context window can’t see anything older than its window. A <b>recurrent neural network</b> (RNN) reads a sequence one token at a time and carries a <b>hidden state</b> $\mathbf{h}$, a running memory of everything so far:`},
  {math:h`\mathbf{h}_t = \tanh(\mathbf{x}_t W_x + \mathbf{h}_{t-1} W_h + \mathbf{b})`},
  {p:h`The same weights are used at every step, so it handles sequences of any length. Predictions come from the hidden state, for example $\text{logits}_t = \mathbf{h}_t W_y$.`},
  {p:'Training “unrolls” the loop into one long chain and backpropagates through all of it: <b>backpropagation through time</b>. That exposes the RNN’s weakness. The gradient reaching step 1 from step 100 has been multiplied by $W_h$ (and tanh’s derivative) about 100 times, so it usually <b>vanishes</b> (or occasionally explodes). RNNs struggle to learn long-range connections.'},
  {list:['<b>LSTMs</b> and <b>GRUs</b> add “gates” that decide what to keep, which lets gradients survive much longer.','But they still read one token at a time, which can’t be spread across a GPU’s thousands of cores. The <b>transformer</b> (next unit) reads every position at once and connects any two directly, which is why it took over.']},
  {tip:'You’ll see the memory at work in the tests: change the first input and the final hidden state changes too.'}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>rnn_step(x, h, Wx, Wh, b)</code> returns the next hidden state.</li><li><code>rnn_forward(xs, h0, Wx, Wh, b)</code>: <code>xs</code> has shape <code>(T, d)</code>, one input per time step. Return an array of shape <code>(T, hidden)</code> holding $\mathbf{h}_1, \dots, \mathbf{h}_T$.</li></ul>`,
 starter:py`
import numpy as np


def rnn_step(x, h, Wx, Wh, b):
    raise NotImplementedError


def rnn_forward(xs, h0, Wx, Wh, b):
    raise NotImplementedError
`,
 tests:py`
Wx, Wh, b = np.array([[1.0, 0.0]]), np.array([[0.5, 0.0], [0.0, 0.5]]), np.zeros(2)
t.check("rnn_step(x=[1], h=[0, 0])", lambda: rnn_step(np.array([1.0]), np.zeros(2), Wx, Wh, b), np.array([np.tanh(1.0), 0.0]))
h1 = np.tanh(np.array([1.0, 0.0]))
t.check("two steps", lambda: rnn_forward(np.array([[1.0], [0.0]]), np.zeros(2), Wx, Wh, b), np.stack([h1, np.tanh(0.5 * h1)]))
rng = np.random.default_rng(0)
Wx2, Wh2, b2 = rng.normal(size=(3, 5)), rng.normal(size=(5, 5)) * 0.5, rng.normal(size=5)
xs = rng.normal(size=(6, 3))
def _reference(xs, h):
    out = []
    for x in xs:
        h = np.tanh(x @ Wx2 + h @ Wh2 + b2)
        out.append(h)
    return np.array(out)
t.check("6 steps of a random RNN", lambda: rnn_forward(xs, np.zeros(5), Wx2, Wh2, b2), _reference(xs, np.zeros(5)), hidden=True)
changed = xs.copy()
changed[0] += 1.0
t.that("the last hidden state remembers the first input", lambda: not np.allclose(rnn_forward(xs, np.zeros(5), Wx2, Wh2, b2)[-1], rnn_forward(changed, np.zeros(5), Wx2, Wh2, b2)[-1]), "a different final state", hidden=True)
t.check("output shape", lambda: rnn_forward(np.zeros((10, 3)), np.zeros(5), Wx2, Wh2, b2).shape, (10, 5), hidden=True)`,
 hints:['<code>rnn_step</code>: <code>np.tanh(x @ Wx + h @ Wh + b)</code>.','<code>rnn_forward</code>: start with <code>h = h0</code>; for each <code>x</code> in <code>xs</code>, update <code>h</code> and append it; return <code>np.array(states)</code>.'],
 solution:py`
import numpy as np


def rnn_step(x, h, Wx, Wh, b):
    return np.tanh(x @ Wx + h @ Wh + b)


def rnn_forward(xs, h0, Wx, Wh, b):
    h = h0
    states = []
    for x in xs:
        h = rnn_step(x, h, Wx, Wh, b)
        states.append(h)
    return np.array(states)
`},

{id:'word-vectors',unit:'language',title:'Word vectors and meaning',topics:['embeddings','cosine similarity','analogies'],
 learn:[
  {p:'An embedding turns each token into a vector, and training arranges those vectors so that tokens used in similar ways end up close together. With word-level embeddings this captures something like <b>meaning</b>: “puppy” lands near “dog”, and “queen” near “king”.'},
  {p:'Closeness is usually measured by <b>cosine similarity</b>: the cosine of the angle between two vectors. It’s 1 when they point the same way, 0 when they’re at right angles and −1 when opposite, whatever their lengths.'},
  {math:h`\cos\theta = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|}`},
  {p:'Famously, directions in the space can mean something too. If one direction roughly means “male to female”, then:'},
  {math:h`\vec{\text{king}} - \vec{\text{man}} + \vec{\text{woman}} \approx \vec{\text{queen}}`},
  {p:'We’ll use a tiny set of made-up 4D vectors whose dimensions mean royalty, male/female, age and animal, so you can see why it works. Learned embeddings have hundreds of dimensions with no labels, but behave in the same spirit.'},
  {tip:'Embeddings of whole sentences or documents are how search and “retrieval-augmented” chatbots find relevant text. That’s coming up in the next-but-one unit.'}
 ],
 task:'<p>The <code>vectors</code> dictionary is provided. Write three functions.</p><ul><li><code>cosine_similarity(a, b)</code></li><li><code>most_similar(word, vectors, n)</code> returns the <code>n</code> other words with the highest cosine similarity to <code>word</code>, best first.</li><li><code>analogy(a, b, c, vectors)</code> answers “<code>a</code> is to <code>b</code> as <code>c</code> is to ?”: the word (other than <code>a</code>, <code>b</code> and <code>c</code>) most similar to <code>vectors[b] − vectors[a] + vectors[c]</code>.</li></ul><pre>analogy("man", "king", "woman", vectors) → "queen"</pre>',
 starter:py`
import numpy as np
` + WORD_VECTORS + py`

def cosine_similarity(a, b):
    raise NotImplementedError


def most_similar(word, vectors, n):
    raise NotImplementedError


def analogy(a, b, c, vectors):
    raise NotImplementedError
`,
 tests:py`
t.check("cosine_similarity of parallel vectors", lambda: cosine_similarity(np.array([1.0, 2.0]), np.array([2.0, 4.0])), 1.0)
t.check("cosine_similarity of perpendicular vectors", lambda: cosine_similarity(np.array([1.0, 0.0]), np.array([0.0, 3.0])), 0.0)
t.check('analogy("man", "king", "woman")', lambda: analogy("man", "king", "woman", vectors), "queen")
t.check('most_similar("puppy", 2)', lambda: most_similar("puppy", vectors, 2), ["kitten", "dog"], hidden=True)
t.check('analogy("dog", "puppy", "cat")', lambda: analogy("dog", "puppy", "cat", vectors), "kitten", hidden=True)
t.check('analogy("boy", "man", "girl")', lambda: analogy("boy", "man", "girl", vectors), "woman", hidden=True)
t.that("most_similar doesn't return the word itself", lambda: "king" not in most_similar("king", vectors, 5), "no 'king'", hidden=True)
t.check("opposite vectors", lambda: cosine_similarity(np.array([1.0, -1.0]), np.array([-2.0, 2.0])), -1.0, hidden=True)`,
 hints:['<code>a @ b / (np.linalg.norm(a) * np.linalg.norm(b))</code>','<code>most_similar</code>: <code>others = [w for w in vectors if w != word]</code>, then sort them with <code>key=lambda w: -cosine_similarity(vectors[word], vectors[w])</code>.','<code>analogy</code>: <code>target = vectors[b] - vectors[a] + vectors[c]</code>; return the best of the words not in <code>(a, b, c)</code>.'],
 solution:py`
import numpy as np
` + WORD_VECTORS + py`

def cosine_similarity(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))


def most_similar(word, vectors, n):
    others = [w for w in vectors if w != word]
    return sorted(others, key=lambda w: -cosine_similarity(vectors[word], vectors[w]))[:n]


def analogy(a, b, c, vectors):
    target = vectors[b] - vectors[a] + vectors[c]
    candidates = [w for w in vectors if w not in (a, b, c)]
    return max(candidates, key=lambda w: cosine_similarity(target, vectors[w]))
`}
);
})();
