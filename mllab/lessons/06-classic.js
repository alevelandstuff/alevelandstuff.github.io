/* ML Lab — Unit 6: More classic models. */
(function(){
const {py,h}=window.MLContent;

const TOKENS=py`
def tokens(message):
    return re.findall(r"[a-z0-9£']+", message.lower())
`;
const NB_TRAIN=py`
def train_naive_bayes(messages, labels):
    vocab = sorted({word for message in messages for word in tokens(message)})
    priors = {c: labels.count(c) / len(labels) for c in (0, 1)}
    word_probs = {}
    for c in (0, 1):
        counts = {word: 0 for word in vocab}
        for message, label in zip(messages, labels):
            if label == c:
                for word in tokens(message):
                    counts[word] += 1
        total = sum(counts.values())
        word_probs[c] = {word: (counts[word] + 1) / (total + len(vocab)) for word in vocab}
    return priors, word_probs, vocab
`;
const GINI=py`
def gini(labels):
    if len(labels) == 0:
        return 0.0
    p = np.bincount(labels) / len(labels)
    return 1 - (p ** 2).sum()
`;
const BEST_SPLIT=py`
def best_split(X, y):
    best_feature, best_threshold, best_score = None, None, gini(y)
    for feature in range(X.shape[1]):
        values = np.unique(X[:, feature])
        for threshold in (values[:-1] + values[1:]) / 2:
            left = X[:, feature] <= threshold
            score = (left.sum() * gini(y[left]) + (~left).sum() * gini(y[~left])) / len(y)
            if score < best_score:
                best_feature, best_threshold, best_score = feature, threshold, score
    return best_feature, best_threshold, best_score
`;

window.ML_LESSONS.push(
{id:'naive-bayes-train',unit:'classic',title:'Naive Bayes: learning from word counts',topics:['Bayes’ theorem','P(word | class)','Laplace smoothing'],
 learn:[
  {p:'How likely is a message to be spam, given the words in it? <b>Bayes’ theorem</b> flips the question round into things we can count:'},
  {math:h`P(\text{spam} \mid \text{words}) = \frac{P(\text{words} \mid \text{spam})\,P(\text{spam})}{P(\text{words})}`},
  {p:h`$P(\text{spam})$ is the <b>prior</b>: the fraction of training messages that are spam. For $P(\text{words} \mid \text{spam})$ we make a bold, <b>naive</b> assumption: each word appears independently of the others. Then it’s just a product of single-word probabilities:`},
  {math:h`P(\text{words} \mid \text{spam}) \approx \prod_{w} P(w \mid \text{spam})`},
  {p:h`And $P(w \mid \text{spam})$ is counted from the data: how many times $w$ appears in spam, divided by the total number of words in spam.`},
  {p:h`<b>Smoothing.</b> If “prize” never appeared in a normal message, $P(\text{prize} \mid \text{not spam}) = 0$, and one word would make the whole product 0 however normal the rest looked. <b>Laplace smoothing</b> pretends every vocabulary word was seen once more than it was:`},
  {math:h`P(w \mid c) = \frac{\text{count}(w, c) + 1}{\text{total words in } c + |V|}`},
  {p:'$|V|$ is the size of the vocabulary: the number of different words in the training messages. Adding it to the bottom keeps the probabilities for each class adding up to 1.'},
  {code:py`
from lab import data
pairs = data.spam()                 # [(message, label), ...], label 1 = spam
print(pairs[0])`}
 ],
 task:h`<p>A <code>tokens(message)</code> function is provided: it splits a message into lower-case words. Write <code>train_naive_bayes(messages, labels)</code>, where <code>labels</code> is a list of 0s and 1s. Return a tuple <code>(priors, word_probs, vocab)</code>:</p><ul><li><code>vocab</code>: a sorted list of every different word in all the messages.</li><li><code>priors</code>: <code>{0: P(class 0), 1: P(class 1)}</code>.</li><li><code>word_probs</code>: <code>{0: {word: P(word | 0), ...}, 1: {...}}</code> with Laplace smoothing, with an entry for every vocabulary word in both classes.</li></ul>`,
 starter:py`
import re
from lab import data
` + TOKENS + py`

def train_naive_bayes(messages, labels):
    raise NotImplementedError


pairs = data.spam()
messages = [message for message, label in pairs]
labels = [label for message, label in pairs]
`,
 tests:py`
msgs = ["win cash now", "win a prize", "lunch now"]
labs = [1, 1, 0]
model = None
def _train():
    global model
    model = train_naive_bayes(msgs, labs)
    return model[2]
t.check("vocab for the small example", _train, ["a", "cash", "lunch", "now", "prize", "win"])
t.check("priors", lambda: model[0], {0: 1 / 3, 1: 2 / 3})
t.check("P('win' | spam) = (2 + 1) / (6 + 6)", lambda: model[1][1]["win"], 3 / 12)
t.check("P('win' | not spam) = (0 + 1) / (2 + 6)", lambda: model[1][0]["win"], 1 / 8, hidden=True)
from lab import data
pairs = data.spam()
big = train_naive_bayes([m for m, l in pairs], [l for m, l in pairs])
t.check("each class's word probabilities add up to 1", lambda: [round(sum(big[1][c].values()), 9) for c in (0, 1)], [1.0, 1.0], hidden=True)
t.that("'free' is far more likely in spam", lambda: big[1][1]["free"] > 3 * big[1][0]["free"], "P(free | spam) > 3 × P(free | not spam)", hidden=True)
t.check("every vocab word is in both classes", lambda: (len(big[1][0]), len(big[1][1])), (len(big[2]), len(big[2])), hidden=True)`,
 hints:['<code>vocab = sorted({word for message in messages for word in tokens(message)})</code>','For each class <code>c</code>, start <code>counts = {word: 0 for word in vocab}</code> and add 1 for every word of every message with that label.','Then <code>total = sum(counts.values())</code> and each probability is <code>(counts[word] + 1) / (total + len(vocab))</code>.'],
 solution:py`
import re
from lab import data
` + TOKENS + `
` + NB_TRAIN + py`

pairs = data.spam()
messages = [message for message, label in pairs]
labels = [label for message, label in pairs]
priors, word_probs, vocab = train_naive_bayes(messages, labels)
print(len(vocab), "words;", priors)
`},

{id:'naive-bayes-predict',unit:'classic',title:'Naive Bayes: a spam filter',topics:['log probabilities','underflow','argmax'],
 learn:[
  {p:h`To classify a message, score each class and pick the bigger score. The bottom of Bayes’ theorem, $P(\text{words})$, is the same for both classes, so we can ignore it:`},
  {math:h`\text{score}(c) = P(c)\prod_{w \in \text{message}} P(w \mid c)`},
  {p:'Multiplying lots of small probabilities quickly <b>underflows</b>: the result becomes smaller than the smallest number a float can store, and turns into 0. So take logs. The log of a product is the sum of the logs, and since log only ever increases, the class with the bigger score still wins:'},
  {math:h`\log \text{score}(c) = \log P(c) + \sum_{w} \log P(w \mid c)`},
  {code:py`
import math
print(0.01 ** 400)              # 0.0: underflow
print(400 * math.log(0.01))     # -1842.07: no problem`},
  {p:'Words that never appeared in training aren’t in the vocabulary. The simplest approach, used here, is to skip them.'},
  {tip:'Summing log probabilities instead of multiplying probabilities is used all over ML. Language models report their losses as average negative log probabilities for exactly this reason.'}
 ],
 task:h`<p><code>tokens</code> and <code>train_naive_bayes</code> are provided. Write two functions.</p><ul><li><code>log_score(message, c, priors, word_probs)</code> returns $\log P(c) + \sum \log P(w \mid c)$ over the message’s tokens, skipping words that aren’t in <code>word_probs[c]</code>.</li><li><code>classify(message, priors, word_probs)</code> returns 1 if spam scores higher, otherwise 0.</li></ul><p>The tests train on 48 messages and need at least 85% right on the other 16.</p>`,
 starter:py`
import re
import math
from lab import data
` + TOKENS + `
` + NB_TRAIN + py`

def log_score(message, c, priors, word_probs):
    raise NotImplementedError


def classify(message, priors, word_probs):
    raise NotImplementedError


pairs = data.spam()
messages = [message for message, label in pairs]
labels = [label for message, label in pairs]
priors, word_probs, vocab = train_naive_bayes(messages[:48], labels[:48])
# print(classify("Claim your free prize now", priors, word_probs))
`,
 tests:py`
import math
priors = {0: 0.5, 1: 0.5}
word_probs = {0: {"hi": 0.5, "win": 0.1, "now": 0.4}, 1: {"hi": 0.1, "win": 0.6, "now": 0.3}}
t.check("log_score('win now', spam)", lambda: log_score("win now", 1, priors, word_probs), math.log(0.5) + math.log(0.6) + math.log(0.3))
t.check("classify('win now')", lambda: classify("win now", priors, word_probs), 1)
t.check("classify('hi there') skips the unknown word", lambda: classify("hi there", priors, word_probs), 0)
t.check("log_score of a message with no known words is the log prior", lambda: log_score("zebra", 0, {0: 0.25, 1: 0.75}, word_probs), math.log(0.25), hidden=True)
from lab import data
pairs = data.spam()
msgs, labs = [m for m, l in pairs], [l for m, l in pairs]
p, wp, v = train_naive_bayes(msgs[:48], labs[:48])
t.that("at least 85% of the 16 unseen messages right", lambda: sum(classify(m, p, wp) == l for m, l in zip(msgs[48:], labs[48:])) >= 14, "14 or more of 16", lambda: sum(classify(m, p, wp) == l for m, l in zip(msgs[48:], labs[48:])), hidden=True)
t.check("a long message doesn't underflow", lambda: classify(" ".join(["free prize cash now"] * 200), p, wp), 1, hidden=True)`,
 hints:['Start with <code>total = math.log(priors[c])</code>, then add <code>math.log(word_probs[c][word])</code> for each token that’s in <code>word_probs[c]</code>.','<code>return 1 if log_score(message, 1, ...) > log_score(message, 0, ...) else 0</code>'],
 solution:py`
import re
import math
from lab import data
` + TOKENS + `
` + NB_TRAIN + py`

def log_score(message, c, priors, word_probs):
    total = math.log(priors[c])
    for word in tokens(message):
        if word in word_probs[c]:
            total += math.log(word_probs[c][word])
    return total


def classify(message, priors, word_probs):
    return 1 if log_score(message, 1, priors, word_probs) > log_score(message, 0, priors, word_probs) else 0


pairs = data.spam()
messages = [message for message, label in pairs]
labels = [label for message, label in pairs]
priors, word_probs, vocab = train_naive_bayes(messages[:48], labels[:48])
for message in ["Claim your free prize now", "Can we meet after school?"]:
    print(message, "→", "spam" if classify(message, priors, word_probs) else "not spam")
`},

{id:'gini',unit:'classic',title:'Decision trees: measuring purity',topics:['Gini impurity','weighted impurity'],
 learn:[
  {p:'A <b>decision tree</b> classifies by asking a sequence of yes/no questions about the features, like a flowchart: “Is the width ≤ 6.5 cm? If so, is the height ≤ 6 cm?” Each leaf at the bottom gives a prediction.'},
  {svg:'<svg viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="11.5"><rect x="120" y="8" width="120" height="30" rx="8" fill="#e1f2f3" stroke="#0e7480"/><text x="180" y="27" text-anchor="middle">width ≤ 6.5?</text><line x1="160" y1="38" x2="95" y2="70" stroke="#5f7579"/><line x1="200" y1="38" x2="265" y2="70" stroke="#5f7579"/><text x="118" y="58" fill="#5f7579">yes</text><text x="232" y="58" fill="#5f7579">no</text><rect x="35" y="70" width="120" height="30" rx="8" fill="#e1f2f3" stroke="#0e7480"/><text x="95" y="89" text-anchor="middle">height ≤ 6.4?</text><rect x="215" y="70" width="100" height="30" rx="15" fill="#fff8e8" stroke="#d9822b"/><text x="265" y="89" text-anchor="middle">apple</text><line x1="75" y1="100" x2="50" y2="130" stroke="#5f7579"/><line x1="115" y1="100" x2="140" y2="130" stroke="#5f7579"/><rect x="5" y="130" width="90" height="30" rx="15" fill="#fff8e8" stroke="#d9822b"/><text x="50" y="149" text-anchor="middle">mandarin</text><rect x="100" y="130" width="90" height="30" rx="15" fill="#fff8e8" stroke="#d9822b"/><text x="145" y="149" text-anchor="middle">lemon</text></svg>',caption:'A small decision tree for the fruit data.'},
  {p:'Good questions split the data into groups that are as <b>pure</b> as possible: ideally each group contains only one class. <b>Gini impurity</b> measures how mixed a group is, where $p_k$ is the fraction of the group in class $k$:'},
  {math:h`G = 1 - \sum_k p_k^2`},
  {list:['All one class: $G = 1 - 1^2 = 0$ (perfectly pure).','Half and half: $G = 1 - (0.5^2 + 0.5^2) = 0.5$.','It’s the chance that two examples picked at random from the group have different labels.']},
  {p:'A split produces two groups of different sizes, so score it by the <b>weighted average</b> impurity, weighting each side by its share of the examples:'},
  {math:h`G_{\text{split}} = \frac{n_L}{n}G_L + \frac{n_R}{n}G_R`},
  {tip:'<code>np.bincount(labels) / len(labels)</code> gives every class fraction $p_k$ at once (for labels 0, 1, 2, …).'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>gini(labels)</code> returns the Gini impurity of an array of integer labels. An empty array has impurity 0.</li><li><code>weighted_gini(left, right)</code> returns the weighted impurity of a split into two label arrays.</li></ul>',
 starter:py`
import numpy as np


def gini(labels):
    raise NotImplementedError


def weighted_gini(left, right):
    raise NotImplementedError
`,
 tests:py`
t.check("gini([1, 1, 1])", lambda: gini(np.array([1, 1, 1])), 0.0)
t.check("gini([0, 1, 0, 1])", lambda: gini(np.array([0, 1, 0, 1])), 0.5)
t.check("weighted_gini([0, 0], [1, 1, 0])", lambda: weighted_gini(np.array([0, 0]), np.array([1, 1, 0])), (2 / 5) * 0 + (3 / 5) * (1 - (1 / 9 + 4 / 9)))
t.check("gini of an empty array", lambda: gini(np.array([], dtype=int)), 0.0, hidden=True)
t.check("gini of three equal classes", lambda: gini(np.array([0, 1, 2, 2, 1, 0])), 2 / 3, hidden=True)
t.check("gini([2, 2, 2, 5])", lambda: gini(np.array([2, 2, 2, 5])), 1 - (0.75 ** 2 + 0.25 ** 2), hidden=True)
t.check("weighted_gini with an empty side", lambda: weighted_gini(np.array([], dtype=int), np.array([0, 1])), 0.5, hidden=True)`,
 hints:['<code>p = np.bincount(labels) / len(labels)</code>; then <code>1 - (p ** 2).sum()</code>. Check for an empty array first.','<code>n = len(left) + len(right)</code>, then <code>len(left) / n * gini(left) + len(right) / n * gini(right)</code>.'],
 solution:py`
import numpy as np
` + GINI + py`

def weighted_gini(left, right):
    n = len(left) + len(right)
    return len(left) / n * gini(left) + len(right) / n * gini(right)
`},

{id:'best-split',unit:'classic',title:'Decision trees: finding the best question',topics:['thresholds','greedy search'],
 learn:[
  {p:'Each question has the form “is feature $j$ ≤ threshold $t$?”. To choose the best one, try them all and keep the one with the lowest weighted impurity. That’s a <b>greedy</b> search: it picks the best question right now, without planning ahead.'},
  {p:'Which thresholds are worth trying? Between two neighbouring values every threshold splits the data the same way, so just try the <b>midpoints</b> between consecutive different values:'},
  {code:py`
values = np.unique(X[:, feature])            # sorted, no repeats: [1. 2. 4.]
thresholds = (values[:-1] + values[1:]) / 2  # [1.5 3. ]`},
  {p:'For each threshold, make a boolean mask for the left side, <code>X[:, feature] <= threshold</code>; the right side is everything else, <code>~mask</code> (the <code>~</code> flips True and False).'},
  {tip:'Only accept a split if it’s <b>strictly better</b> than the impurity you start with. If nothing improves, there’s no useful question and the node should become a leaf.'}
 ],
 task:'<p><code>gini</code> is provided. Write <code>best_split(X, y)</code>, returning a tuple <code>(feature, threshold, score)</code> for the split with the lowest weighted Gini impurity. Try the features in order, and the midpoint thresholds in increasing order, and only replace the best when a score is <b>strictly lower</b>. Start with <code>(None, None, gini(y))</code>, so that’s what comes back if no split helps.</p>',
 starter:py`
import numpy as np
` + GINI + py`

def best_split(X, y):
    raise NotImplementedError
`,
 tests:py`
X = np.array([[1.0, 5.0], [2.0, 4.0], [3.0, 3.0], [4.0, 2.0]])
y = np.array([0, 0, 1, 1])
t.check("best_split(simple example)", lambda: best_split(X, y), (0, 2.5, 0.0))
t.check("no useful split", lambda: best_split(np.array([[1.0], [1.0]]), np.array([0, 1])), (None, None, 0.5))
def _reference(X, y):
    best = (None, None, gini(y))
    for f in range(X.shape[1]):
        v = np.unique(X[:, f])
        for th in (v[:-1] + v[1:]) / 2:
            m = X[:, f] <= th
            s = (m.sum() * gini(y[m]) + (~m).sum() * gini(y[~m])) / len(y)
            if s < best[2]:
                best = (f, th, s)
    return best
from lab import data
Xm, ym = data.moons(120, noise=0.3, seed=5)
t.check("best_split on noisy moons", lambda: best_split(Xm, ym), _reference(Xm, ym), hidden=True)
Xf, yf = data.fruit(60, seed=3)
t.check("best_split on the fruit data", lambda: best_split(Xf, yf), _reference(Xf, yf), hidden=True)
t.check("a pure node can't improve", lambda: best_split(np.array([[1.0], [2.0]]), np.array([1, 1])), (None, None, 0.0), hidden=True)`,
 hints:['Loop <code>for feature in range(X.shape[1]):</code>, then over the midpoints of <code>np.unique(X[:, feature])</code>.','Score: <code>(left.sum() * gini(y[left]) + (~left).sum() * gini(y[~left])) / len(y)</code> where <code>left</code> is the mask.'],
 solution:py`
import numpy as np
` + GINI + `
` + BEST_SPLIT},

{id:'decision-tree',unit:'classic',title:'Building a decision tree',topics:['recursion','max depth','leaves'],
 learn:[
  {p:'A tree is built <b>recursively</b>: find the best split, divide the data, then build a smaller tree for each side in exactly the same way. Stop and make a <b>leaf</b> when:'},
  {list:['the node is pure (one class left),','the tree has reached its <b>maximum depth</b>,','or no split improves the impurity.']},
  {p:'A leaf predicts the most common label among its training examples. We’ll store the tree as nested dictionaries:'},
  {code:py`
{"feature": 0, "threshold": 6.5,
 "left":  {"feature": 1, "threshold": 6.4,
           "left": {"leaf": 2}, "right": {"leaf": 1}},
 "right": {"leaf": 0}}`},
  {p:'To predict, start at the top and follow the questions down until you reach a leaf.'},
  {p:'<b>Depth controls overfitting.</b> A tree with no depth limit keeps splitting until every leaf is pure, memorising the noise. Limiting the depth (or the minimum number of examples in a leaf) keeps it general.'},
  {tip:'<b>Random forests</b> train many trees on random subsets of the data and features, then let them vote. They’re still one of the best models for tables of data.'}
 ],
 task:'<p><code>gini</code> and <code>best_split</code> are provided. Write two functions.</p><ul><li><code>build_tree(X, y, max_depth, depth=0)</code> returns a nested dictionary as above. Make a leaf <code>{"leaf": label}</code> (the most common label, as a plain <code>int</code>) when the node is pure, when <code>depth == max_depth</code>, or when <code>best_split</code> returns <code>None</code> for the feature. Otherwise split with <code>X[:, feature] <= threshold</code> going left.</li><li><code>predict_tree(tree, X)</code> returns an array of predictions, one per row.</li></ul><p>On noisy moons, a depth-5 tree should get over 85% of new points right.</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + GINI + `
` + BEST_SPLIT + py`

def build_tree(X, y, max_depth, depth=0):
    raise NotImplementedError


def predict_tree(tree, X):
    raise NotImplementedError


X, y = data.moons(300, noise=0.25, seed=2)
# tree = build_tree(X[:200], y[:200], max_depth=5)
# lab.show_boundary(lambda P: predict_tree(tree, P), X[:200], y[:200], title="Depth 5")
`,
 tests:py`
X = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([0, 0, 1, 1])
t.check("build_tree on a simple example", lambda: build_tree(X, y, 3), {"feature": 0, "threshold": 2.5, "left": {"leaf": 0}, "right": {"leaf": 1}})
t.check("max_depth 0 gives a single leaf", lambda: build_tree(X, np.array([0, 1, 1, 1]), 0), {"leaf": 1})
t.check("predict_tree on the simple example", lambda: predict_tree(build_tree(X, y, 3), np.array([[0.0], [2.4], [2.6], [9.0]])), np.array([0, 0, 1, 1]), hidden=True)
from lab import data
Xm, ym = data.moons(300, noise=0.25, seed=2)
tree = None
def _test_accuracy():
    global tree
    tree = build_tree(Xm[:200], ym[:200], 5)
    return (predict_tree(tree, Xm[200:]) == ym[200:]).mean()
t.that("over 85% on unseen moons with depth 5", lambda: _test_accuracy() > 0.85, "> 0.85", lambda: (predict_tree(tree, Xm[200:]) == ym[200:]).mean(), hidden=True)
def _depth(node):
    return 0 if "leaf" in node else 1 + max(_depth(node["left"]), _depth(node["right"]))
t.that("the tree is no deeper than max_depth", lambda: _depth(build_tree(Xm[:200], ym[:200], 3)) <= 3, "depth ≤ 3", hidden=True)
t.that("leaf labels are plain ints", lambda: isinstance(build_tree(X, y, 0)["leaf"], int), "an int", hidden=True)`,
 hints:['The leaf label is <code>int(np.bincount(y).argmax())</code>. Check the three stopping rules first and return a leaf if any applies.','Otherwise: <code>feature, threshold, _ = best_split(X, y)</code>, <code>left = X[:, feature] <= threshold</code>, and recurse on <code>X[left], y[left]</code> and <code>X[~left], y[~left]</code> with <code>depth + 1</code>.','To predict one row, <code>while "leaf" not in node:</code> go left if <code>x[node["feature"]] <= node["threshold"]</code>, else right.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + GINI + `
` + BEST_SPLIT + py`

def build_tree(X, y, max_depth, depth=0):
    majority = int(np.bincount(y).argmax())
    if len(np.unique(y)) == 1 or depth == max_depth:
        return {"leaf": majority}
    feature, threshold, _ = best_split(X, y)
    if feature is None:
        return {"leaf": majority}
    left = X[:, feature] <= threshold
    return {"feature": feature, "threshold": threshold,
            "left": build_tree(X[left], y[left], max_depth, depth + 1),
            "right": build_tree(X[~left], y[~left], max_depth, depth + 1)}


def predict_tree(tree, X):
    predictions = []
    for x in X:
        node = tree
        while "leaf" not in node:
            node = node["left"] if x[node["feature"]] <= node["threshold"] else node["right"]
        predictions.append(node["leaf"])
    return np.array(predictions)


X, y = data.moons(300, noise=0.25, seed=2)
tree = build_tree(X[:200], y[:200], max_depth=5)
print("test accuracy:", (predict_tree(tree, X[200:]) == y[200:]).mean())
lab.show_boundary(lambda P: predict_tree(tree, P), X[:200], y[:200], title="Depth 5")
`},

{id:'kmeans',unit:'classic',title:'k-means clustering',topics:['unsupervised','centres','assign and update'],
 learn:[
  {p:'So far every example had a label. In <b>unsupervised learning</b> there are none, and the model has to find structure by itself. <b>Clustering</b> groups similar examples together: customers with similar habits, or images that look alike.'},
  {p:'<b>k-means</b> finds $k$ clusters, each described by a <b>centre</b> point. Start with $k$ random examples as the centres, then repeat two steps:'},
  {steps:['<b>Assign</b>: give every point to its nearest centre.','<b>Update</b>: move each centre to the mean of the points assigned to it.']},
  {p:'Each round can only lower the total squared distance from points to their centres, so it settles down after a few rounds.'},
  {p:'Distances from every point to every centre in one go, using broadcasting:'},
  {code:py`
# X: (n, d)   centres: (k, d)
differences = X[:, None, :] - centres[None, :, :]   # (n, k, d)
squared = (differences ** 2).sum(axis=2)            # (n, k)
labels = squared.argmin(axis=1)                     # nearest centre for each point`},
  {warn:'A centre can end up with no points. Its mean would be <code>nan</code>, so leave that centre where it was.'},
  {tip:'The result depends on the random start. In practice you run k-means several times and keep the best result.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>assign(X, centres)</code> returns, for each row of <code>X</code>, the index of its nearest centre.</li><li><code>update(X, labels, centres)</code> returns new centres: the mean of each cluster’s points (keep the old centre for an empty cluster).</li><li><code>kmeans(X, k, steps, seed)</code> picks <code>k</code> different rows as starting centres with <code>np.random.default_rng(seed).choice(len(X), k, replace=False)</code>, runs <code>steps</code> rounds of assign then update, and returns <code>(centres, labels)</code> where <code>labels = assign(X, centres)</code> for the final centres.</li></ul>',
 starter:py`
import numpy as np
from lab import data
import lab


def assign(X, centres):
    raise NotImplementedError


def update(X, labels, centres):
    raise NotImplementedError


def kmeans(X, k, steps, seed):
    raise NotImplementedError


X, true_labels = data.blobs(300, centers=3, spread=0.8, seed=1)
# centres, labels = kmeans(X, 3, 10, seed=1)
# lab.scatter(X, labels, title="k-means found these clusters")
`,
 tests:py`
X = np.array([[0.0, 0.0], [0.0, 1.0], [10.0, 10.0], [10.0, 11.0]])
C = np.array([[0.0, 0.5], [9.0, 9.0]])
t.check("assign(example)", lambda: assign(X, C), np.array([0, 0, 1, 1]))
t.check("update(example)", lambda: update(X, np.array([0, 0, 1, 1]), C), np.array([[0.0, 0.5], [10.0, 10.5]]))
t.check("update keeps an empty cluster's centre", lambda: update(X, np.array([0, 0, 0, 0]), C), np.array([[5.0, 5.5], [9.0, 9.0]]), hidden=True)
from lab import data
Xb, yb = data.blobs(300, centers=3, spread=0.8, seed=1)
def _purity():
    centres, labels = kmeans(Xb, 3, 10, seed=1)
    return sum(np.bincount(yb[labels == c]).max() for c in range(3) if (labels == c).any()) / len(yb)
t.that("the clusters match the true groups (over 95% purity)", lambda: _purity() > 0.95, "> 0.95", _purity, hidden=True)
t.check("kmeans returns 3 centres of 2 numbers", lambda: kmeans(Xb, 3, 5, seed=2)[0].shape, (3, 2), hidden=True)
R = np.random.default_rng(0).normal(size=(40, 3))
Cr = R[:4]
t.check("assign on random 3D data", lambda: assign(R, Cr), ((R[:, None] - Cr[None]) ** 2).sum(2).argmin(1), hidden=True)`,
 hints:['<code>assign</code>: <code>((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2).argmin(axis=1)</code>.','<code>update</code>: copy <code>centres</code>, then for each <code>c</code> where <code>(labels == c).any()</code>, set row <code>c</code> to <code>X[labels == c].mean(axis=0)</code>.','<code>kmeans</code>: <code>centres = X[rng.choice(len(X), k, replace=False)]</code>, then loop.'],
 solution:py`
import numpy as np
from lab import data
import lab


def assign(X, centres):
    return ((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2).argmin(axis=1)


def update(X, labels, centres):
    new_centres = centres.astype(float).copy()
    for c in range(len(centres)):
        if (labels == c).any():
            new_centres[c] = X[labels == c].mean(axis=0)
    return new_centres


def kmeans(X, k, steps, seed):
    rng = np.random.default_rng(seed)
    centres = X[rng.choice(len(X), k, replace=False)]
    for _ in range(steps):
        centres = update(X, assign(X, centres), centres)
    return centres, assign(X, centres)


X, true_labels = data.blobs(300, centers=3, spread=0.8, seed=1)
centres, labels = kmeans(X, 3, 10, seed=1)
lab.scatter(X, labels, title="k-means found these clusters")
`},

{id:'pca',unit:'classic',title:'PCA: squashing dimensions',topics:['covariance','eigenvectors','explained variance'],
 learn:[
  {p:'A 16 × 16 image has 256 features, but you can’t draw 256 dimensions. <b>Principal component analysis</b> (PCA) finds the few directions in which the data varies most, and describes each example by its position along them.'},
  {p:'Those directions are the <b>eigenvectors</b> of the data’s <b>covariance matrix</b>. After centring the data (subtracting the column means), the covariance matrix is:'},
  {math:h`C = \frac{1}{n - 1} X_c^{\mathsf{T}} X_c`},
  {p:h`$C_{ij}$ says how features $i$ and $j$ vary together. An eigenvector $\mathbf{v}$ of $C$ satisfies $C\mathbf{v} = \lambda\mathbf{v}$, and its <b>eigenvalue</b> $\lambda$ is the variance of the data along that direction. So sort by eigenvalue, biggest first, and keep the top few.`},
  {code:py`
values, vectors = np.linalg.eigh(C)     # for symmetric matrices; eigenvalues in INCREASING order
order = np.argsort(values)[::-1]        # biggest first
components = vectors[:, order[:2]].T    # each ROW is one direction`},
  {p:'The <b>explained variance ratio</b> of a component is its eigenvalue divided by the sum of all eigenvalues: the share of the total variation it captures.'},
  {p:'To <b>project</b> data, centre it with the same means and multiply: <code>(X - mean) @ components.T</code> gives each example’s coordinates along the components.'},
  {warn:h`An eigenvector can point either way: $-\mathbf{v}$ works just as well. To give one definite answer, flip each component so that its entry with the largest absolute value is positive.`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>pca(X, n_components)</code> returns <code>(mean, components, ratios)</code>: the column means, an array of shape <code>(n_components, d)</code> with one unit-length direction per row (biggest variance first, sign fixed as in the warning), and the explained variance ratios of those components.</li><li><code>project(X, mean, components)</code> returns the coordinates of each row along the components.</li></ul><p>Then project the digits down to 2D and scatter-plot them by label.</p>',
 starter:py`
import numpy as np
from lab import data
import lab


def pca(X, n_components):
    raise NotImplementedError


def project(X, mean, components):
    raise NotImplementedError


images, labels = data.digits(600)
X = images.reshape(600, -1)
# mean, components, ratios = pca(X, 2)
# lab.scatter(project(X, mean, components), labels, title="Digits in 2D")
# lab.show_images(components.reshape(-1, 16, 16), title="The two main directions")
`,
 tests:py`
X = np.array([[2.0, 0.0], [0.0, 0.0], [4.0, 0.0], [6.0, 0.0]])
t.check("the main direction of points along the x axis", lambda: pca(X, 1)[1], np.array([[1.0, 0.0]]), tol=1e-9)
t.check("its explained variance ratio", lambda: pca(X, 1)[2], np.array([1.0]), tol=1e-9)
t.check("project(points along x)", lambda: project(X, *pca(X, 1)[:2]), np.array([[-1.0], [-3.0], [1.0], [3.0]]), tol=1e-9)
rng = np.random.default_rng(0)
R = rng.normal(size=(200, 3)) @ np.array([[3.0, 0.5, 0.0], [0.0, 1.0, 0.2], [0.0, 0.0, 0.3]])
def _reference(X, k):
    m = X.mean(0)
    vals, vecs = np.linalg.eigh(np.cov(X - m, rowvar=False))
    o = np.argsort(vals)[::-1]
    comps = vecs[:, o[:k]].T
    comps = comps * np.sign(comps[np.arange(k), np.abs(comps).argmax(1)])[:, None]
    return m, comps, vals[o[:k]] / vals.sum()
ref = _reference(R, 2)
t.check("components of correlated 3D data", lambda: pca(R, 2)[1], ref[1], tol=1e-6, hidden=True)
t.check("explained variance ratios", lambda: pca(R, 2)[2], ref[2], tol=1e-6, hidden=True)
t.check("components have length 1", lambda: np.linalg.norm(pca(R, 2)[1], axis=1), np.ones(2), tol=1e-9, hidden=True)
t.check("projected data has mean 0", lambda: project(R, *pca(R, 2)[:2]).mean(axis=0), np.zeros(2), tol=1e-9, hidden=True)`,
 hints:['<code>mean = X.mean(axis=0)</code>, <code>Xc = X - mean</code>, <code>C = Xc.T @ Xc / (len(X) - 1)</code>, then <code>np.linalg.eigh(C)</code>.','Sign fix: <code>signs = np.sign(components[np.arange(k), np.abs(components).argmax(axis=1)])</code> then <code>components = components * signs[:, None]</code>.','Ratios: <code>values[order[:k]] / values.sum()</code>. <code>project</code>: <code>(X - mean) @ components.T</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab


def pca(X, n_components):
    mean = X.mean(axis=0)
    centred = X - mean
    covariance = centred.T @ centred / (len(X) - 1)
    values, vectors = np.linalg.eigh(covariance)
    order = np.argsort(values)[::-1][:n_components]
    components = vectors[:, order].T
    signs = np.sign(components[np.arange(n_components), np.abs(components).argmax(axis=1)])
    components = components * signs[:, None]
    return mean, components, values[order] / values.sum()


def project(X, mean, components):
    return (X - mean) @ components.T


images, labels = data.digits(600)
X = images.reshape(600, -1)
mean, components, ratios = pca(X, 2)
print("explained variance:", ratios.round(3))
lab.scatter(project(X, mean, components), labels, title="Digits in 2D")
lab.show_images(components.reshape(-1, 16, 16), title="The two main directions")
`}
);
})();
