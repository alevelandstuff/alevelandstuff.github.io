/*
 * ML Lab — challenges, rated 1 (warm-up) to 10 (very hard). None are locked.
 * Each: id, title, difficulty, tags, task (HTML; $maths$ allowed), starter, tests (Python run with `t`), hints, solution,
 * and optionally timeLimit (seconds).
 */
(function(){
const {py,h}=window.MLContent;
/* Starter code: imports, then each signature with a body that raises NotImplementedError. */
const stub=(imports,...signatures)=>(imports?imports+'\n\n\n':'')+signatures.map(s=>'def '+s+':\n    raise NotImplementedError\n').join('\n\n');
const NP='import numpy as np';

window.ML_CHALLENGES=[
/* ---------------- 1 ---------------- */
{id:'summarise',title:'Summary statistics',difficulty:1,tags:['python'],
 task:'<p>Return a dictionary with the <code>"min"</code>, <code>"max"</code>, <code>"mean"</code> and <code>"range"</code> (max − min) of a non-empty list of numbers.</p><pre>summarise([4, 1, 7]) → {"min": 1, "max": 7, "mean": 4.0, "range": 6}</pre>',
 starter:stub('','summarise(values)'),
 tests:py`
t.check("summarise([4, 1, 7])", lambda: summarise([4, 1, 7]), {"min": 1, "max": 7, "mean": 4.0, "range": 6})
t.check("summarise([5])", lambda: summarise([5]), {"min": 5, "max": 5, "mean": 5.0, "range": 0}, hidden=True)
t.check("summarise([-2.5, 2.5, 3])", lambda: summarise([-2.5, 2.5, 3]), {"min": -2.5, "max": 3, "mean": 1.0, "range": 5.5}, hidden=True)`,
 hints:['<code>min(values)</code>, <code>max(values)</code> and <code>sum(values) / len(values)</code>.'],
 solution:py`
def summarise(values):
    smallest, largest = min(values), max(values)
    return {"min": smallest, "max": largest, "mean": sum(values) / len(values), "range": largest - smallest}
`},

{id:'unit-vector',title:'Unit vector',difficulty:1,tags:['numpy'],
 task:'<p>Scale a NumPy vector to length 1 (divide by its Euclidean length). A vector of all zeros comes back unchanged.</p><pre>unit(np.array([3.0, 4.0])) → array([0.6, 0.8])</pre>',
 starter:stub(NP,'unit(v)'),
 tests:py`
t.check("unit([3, 4])", lambda: unit(np.array([3.0, 4.0])), np.array([0.6, 0.8]))
t.check("unit of zeros", lambda: unit(np.zeros(3)), np.zeros(3), hidden=True)
v = np.random.default_rng(0).normal(size=10)
t.check("a random vector ends up length 1", lambda: np.linalg.norm(unit(v)), 1.0, hidden=True)
t.check("direction is kept", lambda: unit(v), v / np.sqrt((v ** 2).sum()), hidden=True)`,
 hints:['<code>length = np.sqrt((v ** 2).sum())</code> (or <code>np.linalg.norm(v)</code>). Check for 0 before dividing.'],
 solution:py`
import numpy as np


def unit(v):
    length = np.linalg.norm(v)
    return v if length == 0 else v / length
`},

{id:'majority-vote',title:'Majority vote',difficulty:1,tags:['data'],
 task:'<p>Return the most common label in a list of non-negative integers. If several are equally common, return the smallest.</p><pre>majority([2, 1, 2, 1, 0]) → 1</pre>',
 starter:stub(NP,'majority(labels)'),
 tests:py`
t.check("majority([2, 1, 2, 1, 0])", lambda: majority([2, 1, 2, 1, 0]), 1)
t.check("majority([3])", lambda: majority([3]), 3, hidden=True)
t.check("majority([0, 5, 5, 5, 0])", lambda: majority([0, 5, 5, 5, 0]), 5, hidden=True)
t.check("majority([7, 4])", lambda: majority([7, 4]), 4, hidden=True)`,
 hints:['<code>np.bincount(labels).argmax()</code> does exactly this.'],
 solution:py`
import numpy as np


def majority(labels):
    return int(np.bincount(labels).argmax())
`},

{id:'fire-or-not',title:'Does the neuron fire?',difficulty:1,tags:['neural'],
 task:h`<p>A step-function neuron outputs 1 if $\mathbf{w}\cdot\mathbf{x} + b > 0$, else 0. Return that for one input vector.</p><pre>fires(np.array([1, 2]), np.array([0.5, -0.1]), 0.0) → 1</pre>`,
 starter:stub(NP,'fires(x, w, b)'),
 tests:py`
t.check("fires([1, 2], [0.5, -0.1], 0)", lambda: fires(np.array([1, 2]), np.array([0.5, -0.1]), 0.0), 1)
t.check("exactly 0 doesn't fire", lambda: fires(np.array([1, 1]), np.array([1.0, -1.0]), 0.0), 0, hidden=True)
t.check("a negative total", lambda: fires(np.array([2, 3]), np.array([-1.0, 0.5]), -0.1), 0, hidden=True)`,
 hints:['<code>return 1 if x @ w + b > 0 else 0</code>'],
 solution:py`
import numpy as np


def fires(x, w, b):
    return 1 if x @ w + b > 0 else 0
`},

/* ---------------- 2 ---------------- */
{id:'normalise-columns',title:'Squash every column into [0, 1]',difficulty:2,tags:['numpy','data'],
 task:'<p>Min-max scale each column of a 2D array so its smallest value is 0 and largest is 1. A column whose values are all the same becomes all zeros.</p>',
 starter:stub(NP,'normalise_columns(X)'),
 tests:py`
X = np.array([[1.0, 5.0, 2.0], [3.0, 5.0, 4.0], [2.0, 5.0, 0.0]])
t.check("example with a constant column", lambda: normalise_columns(X), np.array([[0.0, 0.0, 0.5], [1.0, 0.0, 1.0], [0.5, 0.0, 0.0]]))
R = np.random.default_rng(0).normal(10, 5, (30, 4))
t.check("random data: column minimums", lambda: normalise_columns(R).min(axis=0), np.zeros(4), hidden=True)
t.check("random data: column maximums", lambda: normalise_columns(R).max(axis=0), np.ones(4), hidden=True)`,
 hints:['<code>low, high = X.min(axis=0), X.max(axis=0)</code>; divide by <code>np.where(high > low, high - low, 1)</code>.'],
 solution:py`
import numpy as np


def normalise_columns(X):
    low, high = X.min(axis=0), X.max(axis=0)
    return (X - low) / np.where(high > low, high - low, 1)
`},

{id:'manhattan',title:'City-block distance',difficulty:2,tags:['distance','numpy'],
 task:'<p>The <b>Manhattan</b> distance between two points adds up the absolute differences of their coordinates (like walking along a city grid). Write <code>manhattan(a, b)</code> and <code>nearest(X, x)</code>, which returns the index of the row of <code>X</code> closest to <code>x</code> by Manhattan distance (first one if tied).</p>',
 starter:stub(NP,'manhattan(a, b)','nearest(X, x)'),
 tests:py`
t.check("manhattan([1, 2], [4, -2])", lambda: manhattan(np.array([1, 2]), np.array([4, -2])), 7)
X = np.array([[0.0, 0.0], [5.0, 5.0], [1.0, 3.0]])
t.check("nearest to (2, 2)", lambda: nearest(X, np.array([2.0, 2.0])), 2)
R = np.random.default_rng(1).normal(size=(50, 3))
q = np.array([0.2, -0.1, 0.4])
t.check("nearest in 3D", lambda: nearest(R, q), int(np.abs(R - q).sum(axis=1).argmin()), hidden=True)
t.check("ties go to the first", lambda: nearest(np.array([[1.0], [-1.0]]), np.array([0.0])), 0, hidden=True)`,
 hints:['<code>np.abs(a - b).sum()</code>','For every row at once: <code>np.abs(X - x).sum(axis=1).argmin()</code>.'],
 solution:py`
import numpy as np


def manhattan(a, b):
    return np.abs(a - b).sum()


def nearest(X, x):
    return int(np.abs(X - x).sum(axis=1).argmin())
`},

{id:'one-hot-round-trip',title:'One-hot there and back',difficulty:2,tags:['numpy'],
 task:'<p>Write <code>one_hot(labels, k)</code> (rows of length <code>k</code>) and <code>from_one_hot(M)</code>, which turns one-hot rows back into labels.</p>',
 starter:stub(NP,'one_hot(labels, k)','from_one_hot(M)'),
 tests:py`
t.check("one_hot([1, 0, 2], 3)", lambda: one_hot(np.array([1, 0, 2]), 3), np.array([[0.0, 1.0, 0.0], [1.0, 0.0, 0.0], [0.0, 0.0, 1.0]]))
t.check("from_one_hot", lambda: from_one_hot(np.array([[0, 0, 1], [0, 1, 0]])), np.array([2, 1]))
y = np.random.default_rng(2).integers(0, 10, 100)
t.check("round trip of 100 labels", lambda: from_one_hot(one_hot(y, 10)), y, hidden=True)`,
 hints:['<code>np.eye(k)[labels]</code>','<code>M.argmax(axis=1)</code>'],
 solution:py`
import numpy as np


def one_hot(labels, k):
    return np.eye(k)[labels]


def from_one_hot(M):
    return M.argmax(axis=1)
`},

{id:'moving-average',title:'Smoothing a loss curve',difficulty:2,tags:['numpy','training'],
 task:'<p>Mini-batch losses are noisy. Return the moving average of a 1D array over a window of <code>w</code> values: item <i>i</i> of the result is the mean of <code>values[i:i + w]</code>, so the result has <code>len(values) − w + 1</code> items.</p><pre>moving_average(np.array([1, 2, 3, 4, 5]), 2) → array([1.5, 2.5, 3.5, 4.5])</pre>',
 starter:stub(NP,'moving_average(values, w)'),
 tests:py`
t.check("window 2", lambda: moving_average(np.array([1, 2, 3, 4, 5]), 2), np.array([1.5, 2.5, 3.5, 4.5]))
v = np.random.default_rng(3).normal(size=200)
t.check("window 25 on 200 values", lambda: moving_average(v, 25), np.array([v[i:i + 25].mean() for i in range(176)]), hidden=True)
t.check("window 1 changes nothing", lambda: moving_average(v, 1), v, hidden=True)`,
 hints:['A list comprehension works: <code>np.array([values[i:i + w].mean() for i in range(len(values) - w + 1)])</code>.','Faster: <code>np.convolve(values, np.ones(w) / w, mode="valid")</code>.'],
 solution:py`
import numpy as np


def moving_average(values, w):
    return np.convolve(values, np.ones(w) / w, mode="valid")
`},

{id:'top-k-accuracy',title:'Top-k accuracy',difficulty:2,tags:['evaluation'],
 task:'<p>Image classifiers are often scored by <b>top-5 accuracy</b>: a prediction counts as right if the true class is among the <i>k</i> highest scores. Given a score array <code>(n, classes)</code> and labels, return the top-<i>k</i> accuracy.</p>',
 starter:stub(NP,'top_k_accuracy(scores, labels, k)'),
 tests:py`
S = np.array([[0.1, 0.5, 0.4], [0.7, 0.2, 0.1], [0.3, 0.2, 0.5]])
t.check("top-1", lambda: top_k_accuracy(S, np.array([2, 0, 1]), 1), 1 / 3)
t.check("top-2", lambda: top_k_accuracy(S, np.array([2, 0, 1]), 2), 2 / 3)
R = np.random.default_rng(4).normal(size=(100, 10))
y = np.random.default_rng(5).integers(0, 10, 100)
ref = float(np.mean([y[i] in np.argsort(-R[i])[:3] for i in range(100)]))
t.check("top-3 on random scores", lambda: top_k_accuracy(R, y, 3), ref, hidden=True)
t.check("top-10 of 10 classes is always 1", lambda: top_k_accuracy(R, y, 10), 1.0, hidden=True)`,
 hints:['<code>top = np.argsort(-scores, axis=1)[:, :k]</code> gives the k best classes for each row.','<code>(top == labels[:, None]).any(axis=1).mean()</code>'],
 solution:py`
import numpy as np


def top_k_accuracy(scores, labels, k):
    top = np.argsort(-scores, axis=1)[:, :k]
    return float((top == labels[:, None]).any(axis=1).mean())
`},

/* ---------------- 3 ---------------- */
{id:'regression-losses',title:'Three regression losses',difficulty:3,tags:['losses','regression'],
 task:h`<p>Write <code>mae</code> (mean absolute error), <code>rmse</code> (root mean squared error) and <code>huber(y, p, delta=1.0)</code>. Huber loss is squared for small errors and linear for big ones, so outliers matter less:</p><p>$$\ell(e) = \begin{cases}\tfrac{1}{2}e^2 & |e| \le \delta\\ \delta\left(|e| - \tfrac{1}{2}\delta\right) & |e| > \delta\end{cases}$$</p><p>with $e = p - y$, averaged over all examples.</p>`,
 starter:stub(NP,'mae(y, p)','rmse(y, p)','huber(y, p, delta=1.0)'),
 tests:py`
y, p = np.array([1.0, 2.0, 3.0]), np.array([1.5, 2.0, 6.0])
t.check("mae", lambda: mae(y, p), 3.5 / 3)
t.check("rmse", lambda: rmse(y, p), np.sqrt(9.25 / 3))
t.check("huber (delta 1)", lambda: huber(y, p), (0.125 + 0 + 2.5) / 3)
t.check("huber (delta 5) is half the squared error here", lambda: huber(y, p, 5.0), (0.125 + 0 + 4.5) / 3, hidden=True)
r = np.random.default_rng(0)
a, b = r.normal(size=50), r.normal(size=50) * 3
e = np.abs(b - a)
t.check("huber on random data", lambda: huber(a, b, 2.0), float(np.where(e <= 2, 0.5 * e ** 2, 2 * (e - 1)).mean()), hidden=True)`,
 hints:['<code>e = np.abs(p - y)</code>, then <code>np.where(e <= delta, 0.5 * e ** 2, delta * (e - 0.5 * delta)).mean()</code>.'],
 solution:py`
import numpy as np


def mae(y, p):
    return np.abs(p - y).mean()


def rmse(y, p):
    return np.sqrt(((p - y) ** 2).mean())


def huber(y, p, delta=1.0):
    e = np.abs(p - y)
    return np.where(e <= delta, 0.5 * e ** 2, delta * (e - 0.5 * delta)).mean()
`},

{id:'f1-score',title:'F1 score',difficulty:3,tags:['evaluation'],
 task:h`<p>For binary labels (1 = positive), return the F1 score: the harmonic mean of precision and recall, $F_1 = \dfrac{2PR}{P + R}$. Return 0.0 if there are no true positives.</p>`,
 starter:stub(NP,'f1(y_true, y_pred)'),
 tests:py`
t.check("example", lambda: f1(np.array([1, 1, 0, 0, 1]), np.array([1, 0, 1, 0, 1])), 2 / 3)
t.check("no true positives", lambda: f1(np.array([1, 0]), np.array([0, 1])), 0.0, hidden=True)
t.check("perfect", lambda: f1(np.array([0, 1, 1]), np.array([0, 1, 1])), 1.0, hidden=True)
r = np.random.default_rng(1)
a, b = r.integers(0, 2, 200), r.integers(0, 2, 200)
tp, fp, fn = ((a == 1) & (b == 1)).sum(), ((a == 0) & (b == 1)).sum(), ((a == 1) & (b == 0)).sum()
t.check("random labels", lambda: f1(a, b), 2 * tp / (2 * tp + fp + fn), hidden=True)`,
 hints:['Count <code>tp</code>, <code>fp</code> and <code>fn</code> with masks.',h`$F_1$ simplifies to $\dfrac{2\,TP}{2\,TP + FP + FN}$.`],
 solution:py`
import numpy as np


def f1(y_true, y_pred):
    tp = ((y_true == 1) & (y_pred == 1)).sum()
    fp = ((y_true == 0) & (y_pred == 1)).sum()
    fn = ((y_true == 1) & (y_pred == 0)).sum()
    return 0.0 if tp == 0 else float(2 * tp / (2 * tp + fp + fn))
`},

{id:'stratified-split',title:'A fair split',difficulty:3,tags:['data'],
 task:'<p>A random split can leave a rare class out of the test set. A <b>stratified</b> split takes the same fraction of every class. Return <code>(train_idx, test_idx)</code>, two sorted integer arrays of row positions: for each class (in increasing order), shuffle its positions with <code>rng.permutation</code> and put the first <code>round(count * test_fraction)</code> in the test set.</p>',
 starter:stub(NP,'stratified_split(y, test_fraction, rng)'),
 tests:py`
y = np.array([0] * 20 + [1] * 10 + [2] * 5)
split = lambda: stratified_split(y, 0.2, np.random.default_rng(0))
t.check("test set takes 20% of each class", lambda: np.bincount(y[split()[1]]).tolist(), [4, 2, 1])
t.check("every row is used exactly once", lambda: sorted(np.concatenate(split()).tolist()), list(range(35)), hidden=True)
t.that("indexes come back sorted", lambda: all(np.all(np.diff(part) > 0) for part in split()), "sorted", hidden=True)
def _reference(y, f, rng):
    test = []
    for c in np.unique(y):
        idx = rng.permutation(np.where(y == c)[0])
        test.extend(idx[:int(round(len(idx) * f))])
    test = np.sort(np.array(test))
    return np.setdiff1d(np.arange(len(y)), test), test
t.check("same rows as expected for seed 3", lambda: stratified_split(y, 0.3, np.random.default_rng(3))[1], _reference(y, 0.3, np.random.default_rng(3))[1], hidden=True)`,
 hints:['Loop over <code>np.unique(y)</code>; <code>np.where(y == c)[0]</code> gives that class’s positions.','At the end, <code>np.sort</code> the test positions and get the rest with <code>np.setdiff1d(np.arange(len(y)), test)</code>.'],
 solution:py`
import numpy as np


def stratified_split(y, test_fraction, rng):
    test = []
    for c in np.unique(y):
        positions = rng.permutation(np.where(y == c)[0])
        test.extend(positions[:int(round(len(positions) * test_fraction))])
    test = np.sort(np.array(test, dtype=int))
    return np.setdiff1d(np.arange(len(y)), test), test
`},

{id:'batch-generator',title:'A batch generator',difficulty:3,tags:['python','training'],
 task:'<p>Write a <b>generator</b> function (one that uses <code>yield</code>) that gives back <code>(X_batch, y_batch)</code> pairs of up to <code>size</code> rows, in order, including a smaller last batch.</p><pre>list(batches(np.arange(5), np.arange(5), 2)) → 3 batches: [0 1], [2 3], [4]</pre>',
 starter:py`
import numpy as np


def batches(X, y, size):
    # use yield
    raise NotImplementedError
`,
 tests:py`
out = None
def _sizes():
    global out
    out = list(batches(np.arange(5), np.arange(5) * 10, 2))
    return [len(xb) for xb, yb in out]
t.check("batch sizes", _sizes, [2, 2, 1])
t.check("the last batch", lambda: (out[-1][0].tolist(), out[-1][1].tolist()), ([4], [40]))
import types
t.that("it's a generator", lambda: isinstance(batches(np.arange(3), np.arange(3), 1), types.GeneratorType), "uses yield", hidden=True)
t.check("exact multiple: 6 rows in batches of 3", lambda: len(list(batches(np.zeros((6, 2)), np.zeros(6), 3))), 2, hidden=True)`,
 hints:['<code>for start in range(0, len(X), size): yield X[start:start + size], y[start:start + size]</code>'],
 solution:py`
import numpy as np


def batches(X, y, size):
    for start in range(0, len(X), size):
        yield X[start:start + size], y[start:start + size]
`},

{id:'leaky-relu',title:'Leaky ReLU',difficulty:3,tags:['activations'],
 task:'<p>A plain ReLU neuron that only ever gets negative inputs has zero gradient and stops learning (“dies”). <b>Leaky ReLU</b> keeps a small slope for negative inputs: <code>x</code> if <code>x > 0</code>, else <code>slope * x</code>. Write <code>leaky_relu(x, slope=0.01)</code> and its derivative <code>leaky_relu_grad(x, slope=0.01)</code> (use <code>slope</code> at exactly 0).</p>',
 starter:stub(NP,'leaky_relu(x, slope=0.01)','leaky_relu_grad(x, slope=0.01)'),
 tests:py`
x = np.array([-2.0, 0.0, 3.0])
t.check("leaky_relu", lambda: leaky_relu(x), np.array([-0.02, 0.0, 3.0]))
t.check("leaky_relu_grad", lambda: leaky_relu_grad(x), np.array([0.01, 0.01, 1.0]))
z = np.linspace(-3, 3, 13) + 0.05
t.check("gradient matches a numerical derivative", lambda: leaky_relu_grad(z, 0.2), (leaky_relu(z + 1e-6, 0.2) - leaky_relu(z - 1e-6, 0.2)) / 2e-6, tol=1e-6, hidden=True)
t.check("slope 0.3", lambda: leaky_relu(np.array([-1.0, 1.0]), 0.3), np.array([-0.3, 1.0]), hidden=True)`,
 hints:['<code>np.where(x > 0, x, slope * x)</code>','<code>np.where(x > 0, 1.0, slope)</code>'],
 solution:py`
import numpy as np


def leaky_relu(x, slope=0.01):
    return np.where(x > 0, x, slope * x)


def leaky_relu_grad(x, slope=0.01):
    return np.where(x > 0, 1.0, slope)
`},

{id:'gradient-check',title:'Gradient checker',difficulty:3,tags:['calculus'],
 task:h`<p>Write <code>gradient_error(f, grad, x, h=1e-5)</code>. <code>f</code> maps a 1D array to a number and <code>grad(x)</code> claims to give its gradient. Estimate the gradient numerically (central differences) and return the largest <b>relative error</b> over the entries:</p><p>$$\frac{|g_{\text{numerical}} - g_{\text{claimed}}|}{\max(|g_{\text{numerical}}| + |g_{\text{claimed}}|,\; 10^{-12})}$$</p><p>Correct gradients give about $10^{-8}$ or less.</p>`,
 starter:stub(NP,'gradient_error(f, grad, x, h=1e-5)'),
 tests:py`
f = lambda x: (x ** 2).sum()
x = np.array([1.0, -2.0, 3.0])
t.that("a correct gradient gives a tiny error", lambda: gradient_error(f, lambda x: 2 * x, x) < 1e-7, "< 1e-7")
t.that("a wrong gradient gives a big error", lambda: gradient_error(f, lambda x: 3 * x, x) > 0.1, "> 0.1", hidden=True)
g = lambda x: np.sin(x).sum() * x[0]
dg = lambda x: np.cos(x) * x[0] + np.eye(len(x))[0] * np.sin(x).sum()
t.that("a trickier function", lambda: gradient_error(g, dg, np.array([0.3, 1.2, -0.7])) < 1e-6, "< 1e-6", hidden=True)
t.that("x is left unchanged", lambda: (gradient_error(f, lambda x: 2 * x, x), x)[1].tolist() == [1.0, -2.0, 3.0], "unchanged", hidden=True)`,
 hints:['For each <code>i</code>, copy <code>x</code> twice, nudge entry <code>i</code> by ±h, and use <code>(f(up) - f(down)) / (2 * h)</code>.','Then <code>np.max(np.abs(num - claimed) / np.maximum(np.abs(num) + np.abs(claimed), 1e-12))</code>.'],
 solution:py`
import numpy as np


def gradient_error(f, grad, x, h=1e-5):
    numerical = np.zeros(len(x))
    for i in range(len(x)):
        up, down = x.astype(float).copy(), x.astype(float).copy()
        up[i] += h
        down[i] -= h
        numerical[i] = (f(up) - f(down)) / (2 * h)
    claimed = grad(x)
    return float(np.max(np.abs(numerical - claimed) / np.maximum(np.abs(numerical) + np.abs(claimed), 1e-12)))
`},

/* ---------------- 4 ---------------- */
{id:'cosine-knn',title:'Nearest neighbours by angle',difficulty:4,tags:['knn','distance'],
 task:'<p>For text and embeddings, direction matters more than length. Write <code>cosine_knn(X_train, y_train, X_test, k)</code>: for each test row, take the <code>k</code> training rows with the highest <b>cosine similarity</b> and return the majority label (ties → smallest label).</p>',
 starter:stub(NP,'cosine_knn(X_train, y_train, X_test, k)'),
 tests:py`
Xt = np.array([[1.0, 0.0], [10.0, 1.0], [0.0, 1.0], [0.1, 3.0]])
yt = np.array([0, 0, 1, 1])
t.check("length doesn't matter, only direction", lambda: cosine_knn(Xt, yt, np.array([[100.0, 5.0], [0.0, 0.2]]), 1), np.array([0, 1]))
def _reference(A, ya, B, k):
    An = A / np.linalg.norm(A, axis=1, keepdims=True)
    Bn = B / np.linalg.norm(B, axis=1, keepdims=True)
    S = Bn @ An.T
    return np.array([np.bincount(ya[np.argsort(-s, kind="stable")[:k]]).argmax() for s in S])
r = np.random.default_rng(0)
A, B = r.normal(size=(60, 5)), r.normal(size=(20, 5))
ya = r.integers(0, 3, 60)
t.check("k = 5 on random data", lambda: cosine_knn(A, ya, B, 5), _reference(A, ya, B, 5), hidden=True)`,
 hints:['Normalise every row of both arrays to length 1; then <code>S = X_test_n @ X_train_n.T</code> holds all the cosine similarities.','For each row of <code>S</code>: <code>np.argsort(-row)[:k]</code>, then <code>np.bincount(...).argmax()</code>.'],
 solution:py`
import numpy as np


def cosine_knn(X_train, y_train, X_test, k):
    A = X_train / np.linalg.norm(X_train, axis=1, keepdims=True)
    B = X_test / np.linalg.norm(X_test, axis=1, keepdims=True)
    S = B @ A.T
    return np.array([np.bincount(y_train[np.argsort(-row, kind="stable")[:k]]).argmax() for row in S])
`},

{id:'scaler-class',title:'A StandardScaler class',difficulty:4,tags:['data','python'],
 task:'<p>Write a class <code>StandardScaler</code> with <code>fit(X)</code> (stores per-column <code>mean_</code> and <code>std_</code>, with zeros in <code>std_</code> replaced by 1, and returns <code>self</code>), <code>transform(X)</code>, and <code>inverse_transform(Z)</code> which undoes it.</p>',
 starter:py`
import numpy as np


class StandardScaler:
    def fit(self, X):
        raise NotImplementedError

    def transform(self, X):
        raise NotImplementedError

    def inverse_transform(self, Z):
        raise NotImplementedError
`,
 tests:py`
X = np.array([[1.0, 10.0, 3.0], [3.0, 30.0, 3.0]])
t.check("fit then transform", lambda: StandardScaler().fit(X).transform(X), np.array([[-1.0, -1.0, 0.0], [1.0, 1.0, 0.0]]))
R = np.random.default_rng(0).normal(4, 2, (40, 3))
t.check("inverse_transform undoes transform", lambda: (lambda s: s.inverse_transform(s.transform(R)))(StandardScaler().fit(R)), R, hidden=True)
t.check("fit returns the scaler", lambda: isinstance(StandardScaler().fit(R), StandardScaler), True, hidden=True)
t.check("std_ with a constant column", lambda: StandardScaler().fit(X).std_, np.array([1.0, 10.0, 1.0]), hidden=True)`,
 hints:['In <code>fit</code>: <code>self.mean_ = X.mean(axis=0)</code>, <code>std = X.std(axis=0)</code>, <code>self.std_ = np.where(std == 0, 1.0, std)</code>, <code>return self</code>.','<code>inverse_transform</code>: <code>Z * self.std_ + self.mean_</code>.'],
 solution:py`
import numpy as np


class StandardScaler:
    def fit(self, X):
        self.mean_ = X.mean(axis=0)
        std = X.std(axis=0)
        self.std_ = np.where(std == 0, 1.0, std)
        return self

    def transform(self, X):
        return (X - self.mean_) / self.std_

    def inverse_transform(self, Z):
        return Z * self.std_ + self.mean_
`},

{id:'ngrams',title:'N-grams',difficulty:4,tags:['language'],
 task:'<p>Write <code>ngrams(tokens, n)</code>, returning the list of every run of <code>n</code> neighbouring tokens as tuples, and <code>most_common_ngram(tokens, n)</code>, returning the most frequent one (if tied, the one that appears first).</p><pre>ngrams(["a", "b", "c", "d"], 3) → [("a", "b", "c"), ("b", "c", "d")]</pre>',
 starter:stub('','ngrams(tokens, n)','most_common_ngram(tokens, n)'),
 tests:py`
t.check("trigrams", lambda: ngrams(["a", "b", "c", "d"], 3), [("a", "b", "c"), ("b", "c", "d")])
words = "the cat sat on the mat the cat ran".split()
t.check("most common bigram", lambda: most_common_ngram(words, 2), ("the", "cat"))
t.check("n bigger than the text", lambda: ngrams(["x"], 2), [], hidden=True)
t.check("ties go to the first", lambda: most_common_ngram(list("abcd"), 2), ("a", "b"), hidden=True)`,
 hints:['<code>[tuple(tokens[i:i + n]) for i in range(len(tokens) - n + 1)]</code>','Count in a dictionary in order, then <code>max(counts, key=counts.get)</code>.'],
 solution:py`
def ngrams(tokens, n):
    return [tuple(tokens[i:i + n]) for i in range(len(tokens) - n + 1)]


def most_common_ngram(tokens, n):
    counts = {}
    for gram in ngrams(tokens, n):
        counts[gram] = counts.get(gram, 0) + 1
    return max(counts, key=counts.get)
`},

{id:'entropy-kl',title:'Entropy and KL divergence',difficulty:4,tags:['information','maths'],
 task:h`<p>For probability vectors $p$ and $q$, in nats (natural logs), with $0 \log 0 = 0$:</p><ul><li><code>entropy(p)</code> $= -\sum_i p_i \log p_i$</li><li><code>cross_entropy(p, q)</code> $= -\sum_i p_i \log q_i$</li><li><code>kl(p, q)</code> $= \sum_i p_i \log \frac{p_i}{q_i}$, which equals cross-entropy minus entropy.</li></ul>`,
 starter:stub(NP,'entropy(p)','cross_entropy(p, q)','kl(p, q)'),
 tests:py`
p = np.array([0.5, 0.5, 0.0])
q = np.array([0.25, 0.25, 0.5])
t.check("entropy of a fair coin", lambda: entropy(p), np.log(2))
t.check("cross_entropy", lambda: cross_entropy(p, q), np.log(4))
t.check("kl", lambda: kl(p, q), np.log(2))
t.check("kl(p, p) = 0", lambda: kl(q, q), 0.0, hidden=True)
r = np.random.default_rng(0).uniform(size=6)
s = np.random.default_rng(1).uniform(size=6)
r, s = r / r.sum(), s / s.sum()
t.check("kl = cross-entropy − entropy", lambda: kl(r, s), float(-(r * np.log(s)).sum() + (r * np.log(r)).sum()), hidden=True)
t.check("entropy of a certain outcome", lambda: entropy(np.array([0.0, 1.0])), 0.0, hidden=True)`,
 hints:['Only sum over entries where <code>p > 0</code>: <code>m = p > 0</code>, then <code>-(p[m] * np.log(p[m])).sum()</code>.','<code>kl</code> can simply be <code>cross_entropy(p, q) - entropy(p)</code>.'],
 solution:py`
import numpy as np


def entropy(p):
    m = p > 0
    return float(-(p[m] * np.log(p[m])).sum())


def cross_entropy(p, q):
    m = p > 0
    return float(-(p[m] * np.log(q[m])).sum())


def kl(p, q):
    return cross_entropy(p, q) - entropy(p)
`},

{id:'log-sum-exp',title:'The log-sum-exp trick',difficulty:4,tags:['numerics'],
 task:h`<p>$\log\sum_i e^{x_i}$ appears everywhere (softmax, cross-entropy, language models), but computed directly it overflows. Use $\log\sum_i e^{x_i} = m + \log\sum_i e^{x_i - m}$ with $m = \max_i x_i$. Write <code>logsumexp(x, axis=-1)</code> (reducing that axis) and <code>log_softmax(x)</code> (along the last axis), both stable for huge values.</p>`,
 starter:stub(NP,'logsumexp(x, axis=-1)','log_softmax(x)'),
 tests:py`
t.check("logsumexp([1, 2, 3])", lambda: logsumexp(np.array([1.0, 2.0, 3.0])), np.log(np.exp([1.0, 2.0, 3.0]).sum()))
t.check("logsumexp([1000, 1000])", lambda: logsumexp(np.array([1000.0, 1000.0])), 1000 + np.log(2))
X = np.random.default_rng(0).normal(size=(4, 5)) * 3
t.check("logsumexp along axis 0", lambda: logsumexp(X, axis=0), np.log(np.exp(X).sum(axis=0)), hidden=True)
t.check("log_softmax rows", lambda: log_softmax(X), X - np.log(np.exp(X).sum(axis=1, keepdims=True)), hidden=True)
t.check("log_softmax of huge values", lambda: log_softmax(np.array([[1000.0, 0.0]])), np.array([[0.0, -1000.0]]), hidden=True)`,
 hints:['<code>m = x.max(axis=axis, keepdims=True)</code>; then <code>np.squeeze(m, axis) + np.log(np.exp(x - m).sum(axis=axis))</code>.','<code>log_softmax(x) = x - logsumexp(x, axis=-1)[..., None]</code>'],
 solution:py`
import numpy as np


def logsumexp(x, axis=-1):
    m = x.max(axis=axis, keepdims=True)
    return np.squeeze(m, axis) + np.log(np.exp(x - m).sum(axis=axis))


def log_softmax(x):
    return x - logsumexp(x, axis=-1)[..., None]
`},

{id:'normal-equation',title:'Regression in one line',difficulty:4,tags:['regression'],
 task:h`<p>Fit $\hat{y} = X\mathbf{w} + b$ exactly by least squares and return <code>(w, b)</code>. Add a column of ones for the bias and use <code>np.linalg.lstsq</code> (or solve the normal equations $A^{\mathsf{T}}A\,\boldsymbol\theta = A^{\mathsf{T}}\mathbf{y}$).</p>`,
 starter:stub(NP,'fit(X, y)'),
 tests:py`
X = np.array([[0.0], [1.0], [2.0]])
t.check("points on y = 2x + 1", lambda: fit(X, np.array([1.0, 3.0, 5.0])), (np.array([2.0]), 1.0), tol=1e-8)
from lab import data
Xh, yh = data.houses(150)
ref = np.linalg.lstsq(np.c_[Xh, np.ones(150)], yh, rcond=None)[0]
t.check("house prices", lambda: fit(Xh, yh), (ref[:4], ref[4]), tol=1e-6, hidden=True)`,
 hints:['<code>A = np.concatenate([X, np.ones((len(X), 1))], axis=1)</code>','<code>theta = np.linalg.lstsq(A, y, rcond=None)[0]</code>; return <code>theta[:-1], theta[-1]</code>.'],
 solution:py`
import numpy as np


def fit(X, y):
    A = np.concatenate([X, np.ones((len(X), 1))], axis=1)
    theta = np.linalg.lstsq(A, y, rcond=None)[0]
    return theta[:-1], theta[-1]
`},

/* ---------------- 5 ---------------- */
{id:'augment-images',title:'Data augmentation',difficulty:5,tags:['images','numpy'],
 task:'<p>More training data for free: transform the images you have. For arrays of images shaped <code>(n, h, w)</code>, write <code>flip_horizontal(images)</code> (mirror left to right) and <code>shift(images, dx, dy)</code>, which moves the picture <code>dx</code> pixels right and <code>dy</code> pixels down (negative values go left/up), filling the uncovered edge with zeros.</p>',
 starter:stub(NP,'flip_horizontal(images)','shift(images, dx, dy)'),
 tests:py`
img = np.arange(9.0).reshape(1, 3, 3)
t.check("flip", lambda: flip_horizontal(img), np.array([[[2.0, 1.0, 0.0], [5.0, 4.0, 3.0], [8.0, 7.0, 6.0]]]))
t.check("shift right 1", lambda: shift(img, 1, 0), np.array([[[0.0, 0.0, 1.0], [0.0, 3.0, 4.0], [0.0, 6.0, 7.0]]]))
t.check("shift up 1", lambda: shift(img, 0, -1), np.array([[[3.0, 4.0, 5.0], [6.0, 7.0, 8.0], [0.0, 0.0, 0.0]]]), hidden=True)
R = np.random.default_rng(0).uniform(size=(4, 6, 6))
ref = np.zeros_like(R)
ref[:, 2:, :4] = R[:, :4, 2:]
t.check("shift left 2 and down 2", lambda: shift(R, -2, 2), ref, hidden=True)
t.check("shift by 0 changes nothing", lambda: shift(R, 0, 0), R, hidden=True)`,
 hints:['<code>images[:, :, ::-1]</code> flips every row.','For <code>shift</code>, start with <code>out = np.zeros_like(images)</code> and copy the overlapping block. With <code>dx = 1</code> and width <code>w</code>: <code>out[:, :, 1:] = images[:, :, :w - 1]</code>.'],
 solution:py`
import numpy as np


def flip_horizontal(images):
    return images[:, :, ::-1]


def shift(images, dx, dy):
    n, h, w = images.shape
    out = np.zeros_like(images)
    src_rows = slice(max(0, -dy), h - max(0, dy))
    dst_rows = slice(max(0, dy), h - max(0, -dy))
    src_cols = slice(max(0, -dx), w - max(0, dx))
    dst_cols = slice(max(0, dx), w - max(0, -dx))
    out[:, dst_rows, dst_cols] = images[:, src_rows, src_cols]
    return out
`},

{id:'knn-regression',title:'k-NN for numbers',difficulty:5,tags:['knn','regression'],
 task:'<p>k nearest neighbours can predict numbers too: average the targets of the <code>k</code> nearest training points (Euclidean distance). Write <code>knn_regress(X_train, y_train, X_test, k)</code>. The tests fit a noisy curve and need a low error.</p>',
 starter:stub(NP,'knn_regress(X_train, y_train, X_test, k)'),
 tests:py`
Xt = np.array([[0.0], [1.0], [2.0], [10.0]])
yt = np.array([0.0, 2.0, 4.0, 100.0])
t.check("k = 2 at x = 0.6", lambda: knn_regress(Xt, yt, np.array([[0.6]]), 2), np.array([1.0]))
r = np.random.default_rng(0)
x = r.uniform(0, 6, (300, 1))
y = np.sin(x[:, 0]) + r.normal(0, 0.1, 300)
xs = np.linspace(0.2, 5.8, 50)[:, None]
t.that("fits a noisy sine curve (RMSE under 0.1)", lambda: np.sqrt(((knn_regress(x, y, xs, 7) - np.sin(xs[:, 0])) ** 2).mean()) < 0.1, "< 0.1", lambda: np.sqrt(((knn_regress(x, y, xs, 7) - np.sin(xs[:, 0])) ** 2).mean()), hidden=True)`,
 hints:['For each test row: distances, <code>np.argsort(d)[:k]</code>, then <code>y_train[nearest].mean()</code>.'],
 solution:py`
import numpy as np


def knn_regress(X_train, y_train, X_test, k):
    out = []
    for x in X_test:
        d = np.sqrt(((X_train - x) ** 2).sum(axis=1))
        out.append(y_train[np.argsort(d)[:k]].mean())
    return np.array(out)
`},

{id:'one-vs-rest',title:'One-vs-rest classification',difficulty:5,tags:['classification'],
 task:'<p>Build a multi-class classifier from binary ones. For each class <i>c</i>, train a logistic regression (gradient descent from zeros, learning rate 0.5, 500 steps) to answer “is it class <i>c</i>?”. Predict the class whose model is most confident. Write <code>train_ovr(X, y, n_classes)</code>, returning <code>(W, b)</code> with one column of <code>W</code> and one entry of <code>b</code> per class, and <code>predict_ovr(X, W, b)</code>.</p>',
 starter:stub(NP,'train_ovr(X, y, n_classes)','predict_ovr(X, W, b)'),
 tests:py`
from lab import data
X, y = data.blobs(300, centers=3, spread=1.0, seed=2)
model = None
def _accuracy():
    global model
    model = train_ovr(X[:200], y[:200], 3)
    return (predict_ovr(X[200:], *model) == y[200:]).mean()
t.that("over 90% on unseen points", lambda: _accuracy() > 0.9, "> 0.9", lambda: (predict_ovr(X[200:], *model) == y[200:]).mean())
t.check("W has one column per class", lambda: model[0].shape, (2, 3), hidden=True)
sig = lambda z: 1 / (1 + np.exp(-z))
def _ref_column():
    w, b, t_ = np.zeros(2), 0.0, (y[:200] == 1).astype(float)
    for _ in range(500):
        p = sig(X[:200] @ w + b)
        w, b = w - 0.5 * X[:200].T @ (p - t_) / 200, b - 0.5 * (p - t_).mean()
    return w
t.check("class 1's weights match a plain logistic regression", lambda: model[0][:, 1], _ref_column(), tol=1e-6, hidden=True)`,
 hints:['Train one model per class with targets <code>(y == c).astype(float)</code>.','Predict with <code>(X @ W + b).argmax(axis=1)</code>; the sigmoid doesn’t change which score is biggest.'],
 solution:py`
import numpy as np


def _sigmoid(z):
    return 1 / (1 + np.exp(-z))


def train_ovr(X, y, n_classes):
    W = np.zeros((X.shape[1], n_classes))
    b = np.zeros(n_classes)
    for c in range(n_classes):
        target = (y == c).astype(float)
        w, bias = np.zeros(X.shape[1]), 0.0
        for _ in range(500):
            p = _sigmoid(X @ w + bias)
            w = w - 0.5 * X.T @ (p - target) / len(y)
            bias = bias - 0.5 * (p - target).mean()
        W[:, c], b[c] = w, bias
    return W, b


def predict_ovr(X, W, b):
    return (X @ W + b).argmax(axis=1)
`},

{id:'sobel-edges',title:'Edge strength',difficulty:5,tags:['images','cnn'],
 task:h`<p>Combine the Sobel filters to measure edge strength in any direction. With $G_x$ = valid convolution with <code>[[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]</code> and $G_y$ with its transpose, return $\sqrt{G_x^2 + G_y^2}$ for a 2D image.</p>`,
 starter:stub(NP,'edge_strength(image)'),
 tests:py`
img = np.zeros((5, 5))
img[:, 3:] = 1
t.check("a vertical edge", lambda: edge_strength(img), np.array([[0.0, 4.0, 4.0]] * 3))
def _conv(a, k):
    return np.array([[(a[i:i + 3, j:j + 3] * k).sum() for j in range(a.shape[1] - 2)] for i in range(a.shape[0] - 2)])
K = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
R = np.random.default_rng(0).uniform(size=(8, 7))
t.check("random image", lambda: edge_strength(R), np.sqrt(_conv(R, K) ** 2 + _conv(R, K.T) ** 2), hidden=True)
t.check("a flat image has no edges", lambda: edge_strength(np.ones((4, 4))), np.zeros((2, 2)), hidden=True)`,
 hints:['Write a small valid convolution helper (or reuse yours from the lessons) and call it with both kernels.'],
 solution:py`
import numpy as np

SOBEL = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])


def _convolve(image, kernel):
    k = kernel.shape[0]
    h, w = image.shape[0] - k + 1, image.shape[1] - k + 1
    return np.array([[(image[i:i + k, j:j + k] * kernel).sum() for j in range(w)] for i in range(h)])


def edge_strength(image):
    gx, gy = _convolve(image, SOBEL), _convolve(image, SOBEL.T)
    return np.sqrt(gx ** 2 + gy ** 2)
`},

{id:'word-vocab',title:'A word tokeniser with unknowns',difficulty:5,tags:['language'],
 task:'<p>Word-level tokenisers keep only words seen often enough. Write <code>build_vocab(texts, min_count)</code>: split each text with <code>.lower().split()</code>, and return a list starting with <code>"&lt;unk&gt;"</code> followed by every word appearing at least <code>min_count</code> times overall, sorted. Then <code>encode(text, vocab)</code> returns token ids, using 0 (<code>&lt;unk&gt;</code>) for words not in the vocabulary.</p>',
 starter:stub('','build_vocab(texts, min_count)','encode(text, vocab)'),
 tests:py`
texts = ["the cat sat", "The dog sat", "a cat"]
t.check("build_vocab(min_count=2)", lambda: build_vocab(texts, 2), ["<unk>", "cat", "sat", "the"])
t.check("encode with an unknown word", lambda: encode("the bird sat", ["<unk>", "cat", "sat", "the"]), [3, 0, 2])
t.check("min_count 1 keeps everything", lambda: build_vocab(texts, 1), ["<unk>", "a", "cat", "dog", "sat", "the"], hidden=True)
t.check("encode is case-insensitive", lambda: encode("CAT Sat", ["<unk>", "cat", "sat"]), [1, 2], hidden=True)`,
 hints:['Count words in a dictionary, keep those with <code>count >= min_count</code>, sort them, and put <code>"&lt;unk&gt;"</code> in front.','<code>encode</code>: build <code>position = {w: i for i, w in enumerate(vocab)}</code> and use <code>position.get(word, 0)</code>.'],
 solution:py`
def build_vocab(texts, min_count):
    counts = {}
    for text in texts:
        for word in text.lower().split():
            counts[word] = counts.get(word, 0) + 1
    return ["<unk>"] + sorted(w for w, c in counts.items() if c >= min_count)


def encode(text, vocab):
    position = {w: i for i, w in enumerate(vocab)}
    return [position.get(word, 0) for word in text.lower().split()]
`},

/* ---------------- 6 ---------------- */
{id:'gaussian-naive-bayes',title:'Gaussian naive Bayes',difficulty:6,tags:['classic','classification'],
 task:h`<p>Naive Bayes for numbers: model each feature of each class as a normal distribution. Write <code>fit(X, y)</code> returning <code>(classes, priors, means, variances)</code> (variances get <code>1e-9</code> added) and <code>predict(X, model)</code>, which picks the class with the highest $\log P(c) + \sum_j \log \mathcal{N}(x_j; \mu_{cj}, \sigma^2_{cj})$.</p>`,
 starter:stub(NP,'fit(X, y)','predict(X, model)'),
 tests:py`
from lab import data
X, y = data.fruit(150, seed=4)
model = None
def _acc():
    global model
    model = fit(X[:100], y[:100])
    return (predict(X[100:], model) == y[100:]).mean()
t.that("over 90% of unseen fruit", lambda: _acc() > 0.9, "> 0.9", lambda: (predict(X[100:], model) == y[100:]).mean())
t.check("means", lambda: model[2], np.array([X[:100][y[:100] == c].mean(0) for c in range(3)]), hidden=True)
t.check("priors", lambda: model[1], np.bincount(y[:100]) / 100, hidden=True)
Xs = np.array([[0.0], [0.2], [5.0], [5.2]])
t.check("a simple 1D case", lambda: predict(np.array([[0.1], [4.9], [2.4]]), fit(Xs, np.array([0, 0, 1, 1]))), np.array([0, 1, 0]), hidden=True)`,
 hints:['<code>classes = np.unique(y)</code>; for each class, the rows <code>X[y == c]</code> give its mean, variance and prior.','Log density of each feature: <code>-0.5 * np.log(2 * np.pi * var) - (x - mean) ** 2 / (2 * var)</code>; sum over features and add <code>np.log(prior)</code>.'],
 solution:py`
import numpy as np


def fit(X, y):
    classes = np.unique(y)
    priors = np.array([(y == c).mean() for c in classes])
    means = np.array([X[y == c].mean(axis=0) for c in classes])
    variances = np.array([X[y == c].var(axis=0) + 1e-9 for c in classes])
    return classes, priors, means, variances


def predict(X, model):
    classes, priors, means, variances = model
    scores = np.log(priors)[None, :] + (-0.5 * np.log(2 * np.pi * variances)[None]
                                         - (X[:, None, :] - means[None]) ** 2 / (2 * variances[None])).sum(axis=2)
    return classes[scores.argmax(axis=1)]
`},

{id:'kmeans-plus-plus',title:'k-means++ starting centres',difficulty:6,tags:['clustering'],
 task:h`<p>Random starting centres can make k-means get stuck. <b>k-means++</b> spreads them out: the first centre is <code>X[rng.integers(len(X))]</code>; each next one is a row chosen with probability proportional to $D(x)^2$, its squared distance to the nearest centre chosen so far (use <code>rng.choice(len(X), p=probabilities)</code>). Return the <code>(k, d)</code> array of centres.</p>`,
 starter:stub(NP,'kmeans_plus_plus(X, k, rng)'),
 tests:py`
def _reference(X, k, rng):
    centres = [X[rng.integers(len(X))]]
    for _ in range(k - 1):
        d2 = ((X[:, None] - np.array(centres)[None]) ** 2).sum(2).min(1)
        centres.append(X[rng.choice(len(X), p=d2 / d2.sum())])
    return np.array(centres)
from lab import data
X, y = data.blobs(200, centers=4, spread=0.5, seed=1)
t.check("same centres as expected for seed 0", lambda: kmeans_plus_plus(X, 4, np.random.default_rng(0)), _reference(X, 4, np.random.default_rng(0)))
t.check("seed 5", lambda: kmeans_plus_plus(X, 3, np.random.default_rng(5)), _reference(X, 3, np.random.default_rng(5)), hidden=True)
t.that("the centres land in different clusters", lambda: len(set(y[[int(np.argmin(((X - c) ** 2).sum(1))) for c in kmeans_plus_plus(X, 4, np.random.default_rng(2))]])) == 4, "4 different clusters", hidden=True)`,
 hints:['Keep a list of centres. Each round, the squared distance to the nearest centre is <code>((X[:, None] - C[None]) ** 2).sum(2).min(1)</code>.','Divide by its sum to get probabilities.'],
 solution:py`
import numpy as np


def kmeans_plus_plus(X, k, rng):
    centres = [X[rng.integers(len(X))]]
    for _ in range(k - 1):
        d2 = ((X[:, None] - np.array(centres)[None]) ** 2).sum(axis=2).min(axis=1)
        centres.append(X[rng.choice(len(X), p=d2 / d2.sum())])
    return np.array(centres)
`},

{id:'xor-network',title:'Solve XOR by hand',difficulty:6,tags:['neural'],
 task:'<p>The perceptron can’t learn XOR, but a network with a hidden layer can. Write <code>train_xor(seed)</code> in NumPy (no <code>lab.nn</code>): a network with 2 inputs, a hidden layer of 8 tanh units and one sigmoid output and a sigmoid output, trained with full-batch gradient descent on the four XOR examples using binary cross-entropy. Return a function <code>predict(X)</code> giving 0/1 for each row. It must get all four right.</p>',
 starter:py`
import numpy as np

X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
Y = np.array([0.0, 1.0, 1.0, 0.0])


def train_xor(seed):
    raise NotImplementedError
`,
 tests:py`
X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
t.check("predicts XOR (seed 0)", lambda: np.asarray(train_xor(0)(X)).ravel().tolist(), [0, 1, 1, 0])
t.check("predicts XOR (seed 1)", lambda: np.asarray(train_xor(1)(X)).ravel().tolist(), [0, 1, 1, 0], hidden=True)
t.check("predicts XOR (seed 2)", lambda: np.asarray(train_xor(2)(X)).ravel().tolist(), [0, 1, 1, 0], hidden=True)`,
 hints:['Forward: <code>h = np.tanh(X @ W1 + b1)</code>, <code>p = sigmoid(h @ W2 + b2)</code>.','With cross-entropy, the gradient at the output logit is <code>(p - Y) / 4</code>. Back through tanh multiply by <code>1 - h ** 2</code>.','A learning rate around 1 and a few thousand steps works well. (With only 4 hidden units some starting weights get stuck: wider networks are easier to train.)'],
 solution:py`
import numpy as np

X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
Y = np.array([0.0, 1.0, 1.0, 0.0])


def train_xor(seed):
    rng = np.random.default_rng(seed)
    W1, b1 = rng.normal(0, 1, (2, 8)), np.zeros(8)
    W2, b2 = rng.normal(0, 1, (8, 1)), np.zeros(1)
    sigmoid = lambda z: 1 / (1 + np.exp(-z))
    for _ in range(5000):
        h = np.tanh(X @ W1 + b1)
        p = sigmoid(h @ W2 + b2)[:, 0]
        d_out = ((p - Y) / 4)[:, None]
        dW2, db2 = h.T @ d_out, d_out.sum(axis=0)
        d_h = d_out @ W2.T * (1 - h ** 2)
        dW1, db1 = X.T @ d_h, d_h.sum(axis=0)
        W1, b1, W2, b2 = W1 - dW1, b1 - db1, W2 - dW2, b2 - db2
    return lambda inputs: (sigmoid(np.tanh(inputs @ W1 + b1) @ W2 + b2)[:, 0] > 0.5).astype(int)
`},

{id:'beam-search',title:'Beam search',difficulty:6,tags:['language'],
 task:h`<p>Greedy decoding picks the best token at each step, which can miss the best overall sequence. <b>Beam search</b> keeps the <code>beam</code> best partial sequences at every step. Given a transition matrix <code>P</code> (row = current token, column = next) and start token 0, return <code>(tokens, log_prob)</code> for the best sequence of <code>length</code> tokens after the start (the start isn’t included). Score sequences by total log probability; when sorting candidates, break ties by the token sequence (smallest first).</p>`,
 starter:stub(NP,'beam_search(P, length, beam)'),
 tests:py`
P = np.array([[0.0, 0.6, 0.4], [0.0, 0.5, 0.5], [0.0, 0.05, 0.95]])
t.check("beam 1 is greedy", lambda: beam_search(P, 2, 1)[0], [1, 1])
t.check("beam 2 finds a better sequence", lambda: beam_search(P, 2, 2), ([2, 2], np.log(0.4) + np.log(0.95)))
import itertools
r = np.random.default_rng(0)
Q = r.uniform(size=(4, 4))
Q /= Q.sum(axis=1, keepdims=True)
best = max(itertools.product(range(4), repeat=3), key=lambda s: sum(np.log(Q[a, b]) for a, b in zip((0,) + s, s)))
t.check("a wide beam matches trying every sequence", lambda: beam_search(Q, 3, 64)[0], list(best), hidden=True)`,
 hints:['Start with <code>beams = [([], 0.0)]</code>. Each step, extend every beam by every token, adding <code>np.log(P[last, token])</code> (last = 0 for an empty beam).','Keep <code>sorted(candidates, key=lambda c: (-c[1], c[0]))[:beam]</code>. Use <code>np.errstate(divide="ignore")</code> for log of 0.'],
 solution:py`
import numpy as np


def beam_search(P, length, beam):
    beams = [([], 0.0)]
    with np.errstate(divide="ignore"):
        logP = np.log(P)
    for _ in range(length):
        candidates = []
        for tokens, score in beams:
            last = tokens[-1] if tokens else 0
            for token in range(P.shape[1]):
                candidates.append((tokens + [token], score + logP[last, token]))
        beams = sorted(candidates, key=lambda c: (-c[1], c[0]))[:beam]
    return beams[0][0], float(beams[0][1])
`},

{id:'value-iteration',title:'Value iteration',difficulty:6,tags:['rl'],
 task:h`<p>When you know the environment exactly, you can compute the best policy without trial and error. On the 4 × 4 grid from the RL unit (start 0, pit 5 worth −1, goal 15 worth +1; both end the episode), repeat for every state that isn’t the pit or goal:</p><p>$$V(s) \leftarrow \max_a \big[r(s, a) + \gamma\,V(s')\,[s' \text{ not terminal}]\big]$$</p><p>Start from $V = 0$ and do <code>sweeps</code> full sweeps over states 0–15 in order, updating in place. Return <code>V</code> (length 16; the pit and goal stay 0).</p>`,
 starter:py`
import numpy as np

PIT, GOAL = 5, 15
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]


def step(state, action):
    row, col = divmod(state, 4)
    d_row, d_col = MOVES[action]
    row, col = min(max(row + d_row, 0), 3), min(max(col + d_col, 0), 3)
    s = row * 4 + col
    return s, (1.0 if s == GOAL else -1.0 if s == PIT else 0.0), s in (PIT, GOAL)


def value_iteration(gamma, sweeps):
    raise NotImplementedError
`,
 tests:py`
V = None
def _v():
    global V
    V = value_iteration(0.9, 50)
    return V[14]
t.check("next to the goal, V = 1", _v, 1.0)
t.check("the start is 6 moves away: 0.9^5", lambda: V[0], 0.9 ** 5)
t.check("terminal states stay 0", lambda: (V[5], V[15]), (0.0, 0.0), hidden=True)
t.check("state 4, next to the pit, is 5 moves from the goal", lambda: V[4], 0.9 ** 4, hidden=True)
t.check("one sweep", lambda: value_iteration(0.9, 1)[11], 1.0, hidden=True)`,
 hints:['<code>for s in range(16):</code> skip the pit and goal; for each action call <code>step</code>, and value it as <code>r + (0 if done else gamma * V[s2])</code>; set <code>V[s]</code> to the best.'],
 solution:py`
import numpy as np

PIT, GOAL = 5, 15
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]


def step(state, action):
    row, col = divmod(state, 4)
    d_row, d_col = MOVES[action]
    row, col = min(max(row + d_row, 0), 3), min(max(col + d_col, 0), 3)
    s = row * 4 + col
    return s, (1.0 if s == GOAL else -1.0 if s == PIT else 0.0), s in (PIT, GOAL)


def value_iteration(gamma, sweeps):
    V = np.zeros(16)
    for _ in range(sweeps):
        for s in range(16):
            if s in (PIT, GOAL):
                continue
            best = -np.inf
            for a in range(4):
                s2, r, done = step(s, a)
                best = max(best, r + (0 if done else gamma * V[s2]))
            V[s] = best
    return V
`},

{id:'rmsprop',title:'RMSprop',difficulty:6,tags:['optimisation'],
 task:h`<p>RMSprop divides each step by a running average of squared gradients: $v \leftarrow \rho v + (1 - \rho)g^2$, then $\theta \leftarrow \theta - \eta\,g / (\sqrt{v} + \epsilon)$. Write <code>rmsprop_step(theta, grad, v, lr, rho=0.9, eps=1e-8)</code> returning <code>(theta, v)</code>, and <code>minimise(grad_fn, start, lr, steps)</code> returning the final point.</p>`,
 starter:stub(NP,'rmsprop_step(theta, grad, v, lr, rho=0.9, eps=1e-8)','minimise(grad_fn, start, lr, steps)'),
 tests:py`
t.check("one step from v = 0", lambda: rmsprop_step(np.array([1.0]), np.array([2.0]), np.zeros(1), 0.1), (np.array([1.0 - 0.1 * 2 / (np.sqrt(0.4) + 1e-8)]), np.array([0.4])))
g = lambda p: np.array([2 * p[0], 2000 * p[1]])          # a badly scaled bowl
t.that("handles a badly scaled bowl", lambda: np.abs(minimise(g, np.array([5.0, 5.0]), 0.01, 2000)).max() < 0.05, "both coordinates near 0", lambda: minimise(g, np.array([5.0, 5.0]), 0.01, 2000), hidden=True)`,
 hints:['<code>v = rho * v + (1 - rho) * grad ** 2</code>, then <code>theta - lr * grad / (np.sqrt(v) + eps)</code>.'],
 solution:py`
import numpy as np


def rmsprop_step(theta, grad, v, lr, rho=0.9, eps=1e-8):
    v = rho * v + (1 - rho) * grad ** 2
    return theta - lr * grad / (np.sqrt(v) + eps), v


def minimise(grad_fn, start, lr, steps):
    theta, v = start.astype(float), np.zeros_like(start, dtype=float)
    for _ in range(steps):
        theta, v = rmsprop_step(theta, grad_fn(theta), v, lr)
    return theta
`},

/* ---------------- 7 ---------------- */
{id:'forecast-sine',title:'Forecasting a time series',difficulty:7,tags:['regression','sequences'],
 task:'<p>Predict the future from the past. Write <code>make_windows(series, w)</code> returning <code>(X, y)</code>: each row of <code>X</code> is <code>w</code> consecutive values and <code>y</code> is the value after them. Then <code>forecast(series, w, steps)</code>: fit a linear regression (with bias) on all windows of the series, then predict <code>steps</code> values ahead, feeding each prediction back in as input.</p>',
 starter:stub(NP,'make_windows(series, w)','forecast(series, w, steps)'),
 tests:py`
t.check("make_windows([1..5], 2)", lambda: tuple(np.asarray(v).tolist() for v in make_windows(np.arange(1.0, 6.0), 2)), ([[1.0, 2.0], [2.0, 3.0], [3.0, 4.0]], [3.0, 4.0, 5.0]))
t.check("continues a straight line", lambda: forecast(np.arange(10.0), 3, 4), np.array([10.0, 11.0, 12.0, 13.0]), tol=1e-6)
x = np.arange(300)
s = np.sin(x * 0.2) + 0.5 * np.sin(x * 0.05)
t.that("forecasts 30 steps of a wavy series (RMSE under 0.05)", lambda: np.sqrt(((forecast(s[:250], 8, 30) - s[250:280]) ** 2).mean()) < 0.05, "< 0.05", lambda: np.sqrt(((forecast(s[:250], 8, 30) - s[250:280]) ** 2).mean()), hidden=True)`,
 hints:['<code>X = np.stack([series[i:i + w] for i in range(len(series) - w)])</code>, <code>y = series[w:]</code>.','Fit with <code>np.linalg.lstsq</code> on <code>X</code> plus a ones column. Then keep a list <code>history</code>: predict from <code>history[-w:]</code> and append each prediction.'],
 solution:py`
import numpy as np


def make_windows(series, w):
    X = np.stack([series[i:i + w] for i in range(len(series) - w)])
    return X, series[w:]


def forecast(series, w, steps):
    X, y = make_windows(series, w)
    theta = np.linalg.lstsq(np.c_[X, np.ones(len(X))], y, rcond=None)[0]
    history = list(series)
    out = []
    for _ in range(steps):
        value = np.array(history[-w:]) @ theta[:-1] + theta[-1]
        out.append(value)
        history.append(value)
    return np.array(out)
`},

{id:'bpe-encode',title:'Encoding with learned merges',difficulty:7,tags:['language'],
 task:'<p>After training BPE you get a list of merges, in order: <code>[((a, b), new_id), ...]</code>. To encode new text, start from its UTF-8 bytes and apply every merge <b>in training order</b> (each one left to right, without overlapping). Write <code>encode(text, merges)</code> and <code>decode(ids, merges)</code>, which turns ids back into text.</p>',
 starter:stub('','encode(text, merges)','decode(ids, merges)'),
 tests:py`
merges = [((97, 97), 256), ((256, 97), 257), ((257, 98), 258)]
t.check("encode('aaabdaaabac')", lambda: encode("aaabdaaabac", merges), [258, 100, 258, 97, 99])
t.check("decode back", lambda: decode([258, 100, 258, 97, 99], merges), "aaabdaaabac")
t.check("text with none of the pairs", lambda: encode("xyz", merges), [120, 121, 122], hidden=True)
t.check("round trip with non-ASCII text", lambda: decode(encode("café aaab", merges), merges), "café aaab", hidden=True)
t.check("encode('aaaa')", lambda: encode("aaaa", merges), [256, 256], hidden=True)`,
 hints:['For each <code>(pair, new_id)</code>, walk through the ids and replace non-overlapping occurrences, exactly like the BPE lesson’s <code>merge</code>.','To decode, build <code>table = {i: bytes([i]) for i in range(256)}</code>, add <code>table[new] = table[a] + table[b]</code> for each merge, then join and <code>.decode("utf-8")</code>.'],
 solution:py`
def _merge(ids, pair, new_id):
    out, i = [], 0
    while i < len(ids):
        if i < len(ids) - 1 and (ids[i], ids[i + 1]) == pair:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out


def encode(text, merges):
    ids = list(text.encode("utf-8"))
    for pair, new_id in merges:
        ids = _merge(ids, pair, new_id)
    return ids


def decode(ids, merges):
    table = {i: bytes([i]) for i in range(256)}
    for (a, b), new_id in merges:
        table[new_id] = table[a] + table[b]
    return b"".join(table[i] for i in ids).decode("utf-8")
`},

{id:'conv-backward',title:'Backpropagation through convolution',difficulty:7,tags:['cnn','neural'],
 task:h`<p>For a valid 2D convolution <code>out = conv(image, kernel)</code> (single channel), and the gradient <code>d_out</code> of the loss with respect to <code>out</code>, return <code>(d_image, d_kernel)</code>. Each output pixel used a patch of the image times the kernel, so it sends <code>d_out[i, j] * patch</code> to the kernel and <code>d_out[i, j] * kernel</code> back onto that patch.</p>`,
 starter:stub(NP,'conv_backward(image, kernel, d_out)'),
 tests:py`
def _conv(a, k):
    n = k.shape[0]
    return np.array([[(a[i:i + n, j:j + n] * k).sum() for j in range(a.shape[1] - n + 1)] for i in range(a.shape[0] - n + 1)])
r = np.random.default_rng(0)
img, ker = r.normal(size=(6, 5)), r.normal(size=(3, 3))
G = r.normal(size=(4, 3))
loss = lambda a, k: (_conv(a, k) * G).sum()
def _numerical(which):
    target = (img if which == 0 else ker).copy()
    grad = np.zeros_like(target)
    for idx in np.ndindex(target.shape):
        up, down = target.copy(), target.copy()
        up[idx] += 1e-6
        down[idx] -= 1e-6
        grad[idx] = ((loss(up, ker) - loss(down, ker)) if which == 0 else (loss(img, up) - loss(img, down))) / 2e-6
    return grad
t.check("d_kernel matches a numerical gradient", lambda: conv_backward(img, ker, G)[1], _numerical(1), tol=1e-5)
t.check("d_image matches a numerical gradient", lambda: conv_backward(img, ker, G)[0], _numerical(0), tol=1e-5, hidden=True)`,
 hints:['Start <code>d_image = np.zeros_like(image)</code> and <code>d_kernel = np.zeros_like(kernel)</code>; loop over every output position.','<code>d_kernel += d_out[i, j] * image[i:i + k, j:j + k]</code> and <code>d_image[i:i + k, j:j + k] += d_out[i, j] * kernel</code>.'],
 solution:py`
import numpy as np


def conv_backward(image, kernel, d_out):
    k = kernel.shape[0]
    d_image, d_kernel = np.zeros_like(image), np.zeros_like(kernel)
    for i in range(d_out.shape[0]):
        for j in range(d_out.shape[1]):
            d_kernel += d_out[i, j] * image[i:i + k, j:j + k]
            d_image[i:i + k, j:j + k] += d_out[i, j] * kernel
    return d_image, d_kernel
`},

{id:'regression-tree',title:'A regression tree',difficulty:7,tags:['classic','regression'],
 task:'<p>Decision trees can predict numbers: each leaf predicts the <b>mean</b> target of its examples, and splits are chosen to minimise the total squared error of the two sides. Write <code>build(X, y, max_depth)</code> (a leaf when <code>max_depth</code> is reached, fewer than 2 examples remain, or no split reduces the error) and <code>predict(tree, X)</code>. Try midpoints between sorted unique values of each feature, as in the lessons; use nested dictionaries.</p>',
 starter:stub(NP,'build(X, y, max_depth)','predict(tree, X)'),
 tests:py`
X = np.array([[1.0], [2.0], [3.0], [10.0], [11.0]])
y = np.array([1.0, 1.0, 1.0, 5.0, 7.0])
t.check("depth 1 splits the two groups", lambda: predict(build(X, y, 1), np.array([[0.0], [2.5], [9.0]])), np.array([1.0, 1.0, 6.0]))
r = np.random.default_rng(0)
x = r.uniform(0, 6, (300, 1))
yy = np.sin(x[:, 0]) + r.normal(0, 0.1, 300)
xs = np.linspace(0.1, 5.9, 60)[:, None]
t.that("depth 5 fits a noisy sine (RMSE under 0.15)", lambda: np.sqrt(((predict(build(x, yy, 5), xs) - np.sin(xs[:, 0])) ** 2).mean()) < 0.15, "< 0.15", lambda: np.sqrt(((predict(build(x, yy, 5), xs) - np.sin(xs[:, 0])) ** 2).mean()), hidden=True)
t.check("depth 0 predicts the mean", lambda: predict(build(X, y, 0), X), np.full(5, y.mean()), hidden=True)`,
 hints:['Error of a group: <code>((v - v.mean()) ** 2).sum()</code> (0 for an empty group).','Same recursion as the classification tree, but leaves store <code>float(y.mean())</code>.'],
 solution:py`
import numpy as np


def _sse(v):
    return float(((v - v.mean()) ** 2).sum()) if len(v) else 0.0


def build(X, y, max_depth):
    if max_depth == 0 or len(y) < 2:
        return {"leaf": float(y.mean())}
    best = (None, None, _sse(y))
    for f in range(X.shape[1]):
        values = np.unique(X[:, f])
        for threshold in (values[:-1] + values[1:]) / 2:
            left = X[:, f] <= threshold
            score = _sse(y[left]) + _sse(y[~left])
            if score < best[2]:
                best = (f, threshold, score)
    feature, threshold, _ = best
    if feature is None:
        return {"leaf": float(y.mean())}
    left = X[:, feature] <= threshold
    return {"feature": feature, "threshold": threshold,
            "left": build(X[left], y[left], max_depth - 1), "right": build(X[~left], y[~left], max_depth - 1)}


def predict(tree, X):
    out = []
    for x in X:
        node = tree
        while "leaf" not in node:
            node = node["left"] if x[node["feature"]] <= node["threshold"] else node["right"]
        out.append(node["leaf"])
    return np.array(out)
`},

{id:'gmm-1d',title:'A Gaussian mixture with EM',difficulty:7,tags:['clustering'],
 task:h`<p>Fit a mixture of two normal distributions to 1D data with the <b>expectation–maximisation</b> algorithm. Start with means <code>[min(x), max(x)]</code>, both variances equal to <code>x.var()</code> and weights <code>[0.5, 0.5]</code>. Repeat <code>steps</code> times:</p><ul><li><b>E-step</b>: responsibility $r_{ik} \propto \pi_k\,\mathcal{N}(x_i; \mu_k, \sigma_k^2)$, normalised over $k$.</li><li><b>M-step</b>: $N_k = \sum_i r_{ik}$, $\pi_k = N_k / n$, $\mu_k = \sum_i r_{ik}x_i / N_k$, $\sigma_k^2 = \sum_i r_{ik}(x_i - \mu_k)^2 / N_k$.</li></ul><p>Return <code>(weights, means, variances)</code> as arrays.</p>`,
 starter:stub(NP,'fit_gmm(x, steps)'),
 tests:py`
r = np.random.default_rng(0)
x = np.concatenate([r.normal(-2, 0.5, 300), r.normal(3, 1.0, 200)])
model = None
def _means():
    global model
    model = fit_gmm(x, 100)
    return model[1]
t.check("recovers the two means", _means, np.array([-2.0, 3.0]), tol=0.15)
t.check("and their weights", lambda: model[0], np.array([0.6, 0.4]), tol=0.05, hidden=True)
t.check("and variances", lambda: model[2], np.array([0.25, 1.0]), tol=0.25, hidden=True)`,
 hints:['Normal density: <code>np.exp(-(x - m) ** 2 / (2 * v)) / np.sqrt(2 * np.pi * v)</code>. Compute it for both components as an array of shape <code>(n, 2)</code>.','Normalise each row of responsibilities to sum to 1, then apply the M-step formulas with <code>axis=0</code> sums.'],
 solution:py`
import numpy as np


def fit_gmm(x, steps):
    means = np.array([x.min(), x.max()], dtype=float)
    variances = np.array([x.var(), x.var()])
    weights = np.array([0.5, 0.5])
    for _ in range(steps):
        dens = np.exp(-(x[:, None] - means) ** 2 / (2 * variances)) / np.sqrt(2 * np.pi * variances)
        resp = weights * dens
        resp /= resp.sum(axis=1, keepdims=True)
        Nk = resp.sum(axis=0)
        weights = Nk / len(x)
        means = (resp * x[:, None]).sum(axis=0) / Nk
        variances = (resp * (x[:, None] - means) ** 2).sum(axis=0) / Nk
    return weights, means, variances
`},

/* ---------------- 8 ---------------- */
{id:'lstm-cell',title:'An LSTM cell',difficulty:8,tags:['sequences','neural'],
 task:h`<p>LSTMs fix the RNN’s vanishing gradients with a <b>cell state</b> $c$ and gates. With $z = [\mathbf{x}, \mathbf{h}]\,W + \mathbf{b}$ (input and previous hidden state joined, $W$ of shape $(d + H, 4H)$), split $z$ into four parts of width $H$, in the order <b>i, f, g, o</b>:</p><p>$$i = \sigma(z_i),\; f = \sigma(z_f),\; g = \tanh(z_g),\; o = \sigma(z_o) \qquad c' = f \odot c + i \odot g \qquad h' = o \odot \tanh(c')$$</p><p>Write <code>lstm_step(x, h, c, W, b)</code> returning <code>(h_new, c_new)</code> for 1D vectors, and <code>lstm_forward(xs, W, b, H)</code> running from zero states over the rows of <code>xs</code> and returning all hidden states <code>(T, H)</code>.</p>`,
 starter:stub(NP,'lstm_step(x, h, c, W, b)','lstm_forward(xs, W, b, H)'),
 tests:py`
sig = lambda z: 1 / (1 + np.exp(-z))
def _ref_step(x, h, c, W, b):
    H = len(h)
    z = np.concatenate([x, h]) @ W + b
    i, f, g, o = sig(z[:H]), sig(z[H:2 * H]), np.tanh(z[2 * H:3 * H]), sig(z[3 * H:])
    c2 = f * c + i * g
    return o * np.tanh(c2), c2
r = np.random.default_rng(0)
d, H = 3, 4
W, b = r.normal(size=(d + H, 4 * H)), r.normal(size=4 * H)
x, h, c = r.normal(size=d), r.normal(size=H), r.normal(size=H)
t.check("one step", lambda: lstm_step(x, h, c, W, b), _ref_step(x, h, c, W, b))
xs = r.normal(size=(6, d))
def _ref_forward():
    hh, cc, out = np.zeros(H), np.zeros(H), []
    for xt in xs:
        hh, cc = _ref_step(xt, hh, cc, W, b)
        out.append(hh)
    return np.array(out)
t.check("a 6-step sequence", lambda: lstm_forward(xs, W, b, H), _ref_forward(), hidden=True)`,
 hints:['<code>z = np.concatenate([x, h]) @ W + b</code>, then slice <code>z[:H]</code>, <code>z[H:2*H]</code>, …','In <code>lstm_forward</code>, keep <code>h</code> and <code>c</code> (both start as <code>np.zeros(H)</code>) and collect each <code>h</code>.'],
 solution:py`
import numpy as np


def _sigmoid(z):
    return 1 / (1 + np.exp(-z))


def lstm_step(x, h, c, W, b):
    H = len(h)
    z = np.concatenate([x, h]) @ W + b
    i, f = _sigmoid(z[:H]), _sigmoid(z[H:2 * H])
    g, o = np.tanh(z[2 * H:3 * H]), _sigmoid(z[3 * H:])
    c_new = f * c + i * g
    return o * np.tanh(c_new), c_new


def lstm_forward(xs, W, b, H):
    h, c, states = np.zeros(H), np.zeros(H), []
    for x in xs:
        h, c = lstm_step(x, h, c, W, b)
        states.append(h)
    return np.array(states)
`},

{id:'layernorm-backward',title:'Backpropagating layer norm',difficulty:8,tags:['neural','calculus'],
 task:h`<p>For $y = \gamma\hat{x} + \beta$ with $\hat{x} = (x - \mu)/\sqrt{\sigma^2 + \epsilon}$ computed along each row (last axis, $n$ features), return <code>(dx, dgamma, dbeta)</code> given <code>dy</code>. The known result for the input gradient, row by row, with $g = \gamma \odot dy$:</p><p>$$dx = \frac{1}{n\sqrt{\sigma^2 + \epsilon}}\Big(n\,g - \textstyle\sum g - \hat{x}\sum(g \odot \hat{x})\Big)$$</p><p>(sums over the row). <code>dgamma</code> and <code>dbeta</code> sum over all rows.</p>`,
 starter:stub(NP,'layernorm_backward(x, gamma, dy, eps=1e-5)'),
 tests:py`
def _forward(x, g, b, eps=1e-5):
    m, v = x.mean(-1, keepdims=True), x.var(-1, keepdims=True)
    return g * (x - m) / np.sqrt(v + eps) + b
r = np.random.default_rng(0)
x, g, beta, G = r.normal(size=(3, 5)), r.normal(size=5), r.normal(size=5), r.normal(size=(3, 5))
def _numerical(which):
    target = [x, g, beta][which].copy()
    grad = np.zeros_like(target)
    for idx in np.ndindex(target.shape):
        args = [x.copy(), g.copy(), beta.copy()]
        args[which][idx] += 1e-6
        up = (_forward(*args) * G).sum()
        args[which][idx] -= 2e-6
        down = (_forward(*args) * G).sum()
        grad[idx] = (up - down) / 2e-6
    return grad
t.check("dx matches a numerical gradient", lambda: layernorm_backward(x, g, G)[0], _numerical(0), tol=1e-5)
t.check("dgamma", lambda: layernorm_backward(x, g, G)[1], _numerical(1), tol=1e-5, hidden=True)
t.check("dbeta", lambda: layernorm_backward(x, g, G)[2], _numerical(2), tol=1e-5, hidden=True)`,
 hints:['Recompute <code>x_hat</code> and <code>inv = 1 / np.sqrt(var + eps)</code> with <code>keepdims=True</code>.','<code>dgamma = (dy * x_hat).sum(axis=0)</code>, <code>dbeta = dy.sum(axis=0)</code>; then apply the formula with <code>axis=-1, keepdims=True</code> sums.'],
 solution:py`
import numpy as np


def layernorm_backward(x, gamma, dy, eps=1e-5):
    n = x.shape[-1]
    mean = x.mean(axis=-1, keepdims=True)
    inv = 1 / np.sqrt(x.var(axis=-1, keepdims=True) + eps)
    x_hat = (x - mean) * inv
    g = dy * gamma
    dx = inv / n * (n * g - g.sum(axis=-1, keepdims=True) - x_hat * (g * x_hat).sum(axis=-1, keepdims=True))
    return dx, (dy * x_hat).sum(axis=0), dy.sum(axis=0)
`},

{id:'rope',title:'Rotary position embeddings',difficulty:8,tags:['transformers'],
 task:h`<p>Many modern LLMs encode positions by <b>rotating</b> queries and keys. Treat each pair of entries $(x_{2i}, x_{2i+1})$ as a point and rotate it by angle $m\,\theta_i$, where $m$ is the position and $\theta_i = 10000^{-2i/d}$:</p><p>$$\begin{pmatrix}x'_{2i}\\ x'_{2i+1}\end{pmatrix} = \begin{pmatrix}\cos m\theta_i & -\sin m\theta_i\\ \sin m\theta_i & \cos m\theta_i\end{pmatrix}\begin{pmatrix}x_{2i}\\ x_{2i+1}\end{pmatrix}$$</p><p>Write <code>rope(x, positions)</code> for <code>x</code> of shape <code>(T, d)</code> and integer positions <code>(T,)</code>. The magic: the dot product of a rotated query and key depends only on their <b>relative</b> position.</p>`,
 starter:stub(NP,'rope(x, positions)'),
 tests:py`
x = np.array([[1.0, 0.0, 2.0, 0.0]])
theta = 10000 ** (-np.arange(2) * 2 / 4)
t.check("rotating one row at position 1", lambda: rope(x, np.array([1])), np.array([[np.cos(1.0), np.sin(1.0), 2 * np.cos(theta[1]), 2 * np.sin(theta[1])]]))
r = np.random.default_rng(0)
q, k = r.normal(size=(1, 8)), r.normal(size=(1, 8))
dot = lambda m, n: (rope(q, np.array([m])) @ rope(k, np.array([n])).T).item()
t.that("only the relative position matters", lambda: abs(dot(3, 1) - dot(12, 10)) < 1e-9, "q·k the same for positions (3, 1) and (12, 10)")
t.check("position 0 changes nothing", lambda: rope(q, np.array([0])), q, hidden=True)
t.check("lengths are unchanged", lambda: np.linalg.norm(rope(r.normal(size=(5, 6)) * 0 + np.arange(6.0), np.arange(5)), axis=1), np.full(5, np.linalg.norm(np.arange(6.0))), hidden=True)`,
 hints:['<code>angles = positions[:, None] * theta[None, :]</code> with shape <code>(T, d/2)</code>.','<code>even, odd = x[:, 0::2], x[:, 1::2]</code>; the rotated pair is <code>even * cos - odd * sin</code> and <code>even * sin + odd * cos</code>. Interleave them back into the even and odd columns.'],
 solution:py`
import numpy as np


def rope(x, positions):
    d = x.shape[1]
    theta = 10000 ** (-np.arange(d // 2) * 2 / d)
    angles = np.asarray(positions)[:, None] * theta[None, :]
    cos, sin = np.cos(angles), np.sin(angles)
    even, odd = x[:, 0::2], x[:, 1::2]
    out = np.empty_like(x, dtype=float)
    out[:, 0::2] = even * cos - odd * sin
    out[:, 1::2] = even * sin + odd * cos
    return out
`},

{id:'viterbi',title:'The Viterbi algorithm',difficulty:8,tags:['sequences'],
 task:h`<p>A hidden Markov model has hidden states that change over time and emit observations. Given start probabilities <code>pi</code> $(S)$, transitions <code>A</code> $(S \times S)$, emission probabilities <code>B</code> $(S \times O)$ and an observation sequence, find the most likely sequence of hidden states with dynamic programming (work with logs). Return <code>(states, log_prob)</code>.</p>`,
 starter:stub(NP,'viterbi(pi, A, B, observations)'),
 tests:py`
pi = np.array([0.6, 0.4])
A = np.array([[0.7, 0.3], [0.4, 0.6]])
B = np.array([[0.1, 0.4, 0.5], [0.6, 0.3, 0.1]])
obs = [0, 1, 2]
import itertools
def _brute(pi, A, B, obs):
    best = max(itertools.product(range(len(pi)), repeat=len(obs)),
               key=lambda s: np.log(pi[s[0]]) + np.log(B[s[0], obs[0]]) + sum(np.log(A[s[t - 1], s[t]]) + np.log(B[s[t], obs[t]]) for t in range(1, len(obs))))
    s = best
    return list(best), float(np.log(pi[s[0]]) + np.log(B[s[0], obs[0]]) + sum(np.log(A[s[t - 1], s[t]]) + np.log(B[s[t], obs[t]]) for t in range(1, len(obs))))
t.check("weather example", lambda: viterbi(pi, A, B, obs), _brute(pi, A, B, obs))
r = np.random.default_rng(0)
P = r.uniform(size=3); P /= P.sum()
A2 = r.uniform(size=(3, 3)); A2 /= A2.sum(1, keepdims=True)
B2 = r.uniform(size=(3, 4)); B2 /= B2.sum(1, keepdims=True)
o2 = list(r.integers(0, 4, 6))
t.check("a random 3-state model over 6 steps", lambda: viterbi(P, A2, B2, o2), _brute(P, A2, B2, o2), hidden=True)`,
 hints:['<code>score[s]</code> = best log probability of any path ending in state <code>s</code> so far. Start with <code>np.log(pi) + np.log(B[:, obs[0]])</code>.','Each step: <code>cand = score[:, None] + np.log(A)</code>; keep <code>back = cand.argmax(axis=0)</code> and <code>score = cand.max(axis=0) + np.log(B[:, o])</code>. Follow <code>back</code> pointers from the best final state.'],
 solution:py`
import numpy as np


def viterbi(pi, A, B, observations):
    logA, logB = np.log(A), np.log(B)
    score = np.log(pi) + logB[:, observations[0]]
    pointers = []
    for o in observations[1:]:
        candidates = score[:, None] + logA
        pointers.append(candidates.argmax(axis=0))
        score = candidates.max(axis=0) + logB[:, o]
    state = int(score.argmax())
    path = [state]
    for back in reversed(pointers):
        state = int(back[state])
        path.append(state)
    return path[::-1], float(score.max())
`},

{id:'ddim-step',title:'Fast sampling with DDIM',difficulty:8,tags:['diffusion'],
 task:h`<p>DDIM samples deterministically and can skip steps. Given $\mathbf{x}_t$ and the model’s clean-image guess $\hat{\mathbf{x}}_0$ (clip it to [−1, 1]), recover the implied noise and re-noise to an earlier step $s$:</p><p>$$\hat{\boldsymbol\epsilon} = \frac{\mathbf{x}_t - \sqrt{\bar\alpha_t}\,\hat{\mathbf{x}}_0}{\sqrt{1 - \bar\alpha_t}} \qquad \mathbf{x}_s = \sqrt{\bar\alpha_s}\,\hat{\mathbf{x}}_0 + \sqrt{1 - \bar\alpha_s}\,\hat{\boldsymbol\epsilon}$$</p><p>Write <code>ddim_step(x_t, x0_hat, ab_t, ab_s)</code> and <code>ddim_sample(predict_x0, x_T, alpha_bar, steps)</code>: visit the time steps <code>np.linspace(len(alpha_bar) - 1, 0, steps).round().astype(int)</code> in order, at each one getting <code>predict_x0(x, t)</code> and stepping to the next listed time (after the last one, return the clipped $\hat{\mathbf{x}}_0$).</p>`,
 starter:stub(NP,'ddim_step(x_t, x0_hat, ab_t, ab_s)','ddim_sample(predict_x0, x_T, alpha_bar, steps)'),
 tests:py`
x_t, x0 = np.array([0.5, -2.0]), np.array([0.8, -1.5])
eps = (x_t - np.sqrt(0.3) * np.array([0.8, -1.0])) / np.sqrt(0.7)
t.check("one step", lambda: ddim_step(x_t, x0, 0.3, 0.8), np.sqrt(0.8) * np.array([0.8, -1.0]) + np.sqrt(0.2) * eps)
ab = np.cumprod(1 - np.linspace(1e-4, 0.2, 50))
f = lambda x, t: np.tanh(x) * 0.9 + t * 0.001
def _ref(x, steps):
    ts = np.linspace(49, 0, steps).round().astype(int)
    for i, t_ in enumerate(ts):
        x0h = np.clip(f(x, t_), -1, 1)
        if i == len(ts) - 1:
            return x0h
        e = (x - np.sqrt(ab[t_]) * x0h) / np.sqrt(1 - ab[t_])
        x = np.sqrt(ab[ts[i + 1]]) * x0h + np.sqrt(1 - ab[ts[i + 1]]) * e
xT = np.random.default_rng(0).normal(size=(3, 4))
t.check("10-step sampling with a stand-in model", lambda: ddim_sample(f, xT, ab, 10), _ref(xT, 10), hidden=True)
t.check("deterministic: the same start gives the same result", lambda: np.allclose(ddim_sample(f, xT, ab, 5), ddim_sample(f, xT, ab, 5)), True, hidden=True)`,
 hints:['In <code>ddim_step</code>, clip first, then compute <code>eps</code>, then <code>x_s</code>.','In the sampler, loop over <code>enumerate(times)</code>; on the last index return the clipped guess, otherwise call <code>ddim_step</code> with <code>alpha_bar[t]</code> and <code>alpha_bar[times[i + 1]]</code>.'],
 solution:py`
import numpy as np


def ddim_step(x_t, x0_hat, ab_t, ab_s):
    x0_hat = np.clip(x0_hat, -1, 1)
    eps = (x_t - np.sqrt(ab_t) * x0_hat) / np.sqrt(1 - ab_t)
    return np.sqrt(ab_s) * x0_hat + np.sqrt(1 - ab_s) * eps


def ddim_sample(predict_x0, x_T, alpha_bar, steps):
    times = np.linspace(len(alpha_bar) - 1, 0, steps).round().astype(int)
    x = x_T
    for i, t in enumerate(times):
        x0_hat = predict_x0(x, t)
        if i == len(times) - 1:
            return np.clip(x0_hat, -1, 1)
        x = ddim_step(x, x0_hat, alpha_bar[t], alpha_bar[times[i + 1]])
`},

/* ---------------- 9 ---------------- */
{id:'attention-backward',title:'Backpropagation through attention',difficulty:9,tags:['transformers','calculus'],
 task:h`<p>For one head without a mask, $S = QK^{\mathsf T}/\sqrt{d}$, $P = \text{softmax}(S)$ (rows), $O = PV$. Given $dO$, return <code>(dQ, dK, dV)</code>. You’ll need $dV = P^{\mathsf T}dO$, $dP = dO\,V^{\mathsf T}$, the softmax backward $dS = P \odot (dP - \text{rowsum}(dP \odot P))$, and then the matrix-product rules for $S$.</p>`,
 starter:stub(NP,'attention_backward(Q, K, V, dO)'),
 tests:py`
def _forward(Q, K, V):
    S = Q @ K.T / np.sqrt(Q.shape[1])
    P = np.exp(S - S.max(1, keepdims=True))
    P /= P.sum(1, keepdims=True)
    return P @ V
r = np.random.default_rng(0)
Q, K, V, G = r.normal(size=(4, 3)), r.normal(size=(5, 3)), r.normal(size=(5, 2)), r.normal(size=(4, 2))
def _numerical(which):
    arrays = [Q, K, V]
    grad = np.zeros_like(arrays[which])
    for idx in np.ndindex(grad.shape):
        up = [a.copy() for a in arrays]
        down = [a.copy() for a in arrays]
        up[which][idx] += 1e-6
        down[which][idx] -= 1e-6
        grad[idx] = ((_forward(*up) * G).sum() - (_forward(*down) * G).sum()) / 2e-6
    return grad
t.check("dV", lambda: attention_backward(Q, K, V, G)[2], _numerical(2), tol=1e-5)
t.check("dQ", lambda: attention_backward(Q, K, V, G)[0], _numerical(0), tol=1e-5, hidden=True)
t.check("dK", lambda: attention_backward(Q, K, V, G)[1], _numerical(1), tol=1e-5, hidden=True)`,
 hints:['Recompute $S$ and $P$ in the backward function.',h`After $dS$: $dQ = dS\,K/\sqrt{d}$ and $dK = dS^{\mathsf T}Q/\sqrt{d}$.`],
 solution:py`
import numpy as np


def attention_backward(Q, K, V, dO):
    d = Q.shape[1]
    S = Q @ K.T / np.sqrt(d)
    P = np.exp(S - S.max(axis=1, keepdims=True))
    P /= P.sum(axis=1, keepdims=True)
    dV = P.T @ dO
    dP = dO @ V.T
    dS = P * (dP - (dP * P).sum(axis=1, keepdims=True))
    return dS @ K / np.sqrt(d), dS.T @ Q / np.sqrt(d), dV
`},

{id:'diffusion-2d',title:'Diffusion on a 2D dataset',difficulty:9,tags:['diffusion','lab.nn'],
 task:'<p>Train a diffusion model on the two-moons dataset (2D points, standardised for you) with <code>lab.nn</code>, then sample 500 new points from noise. Write <code>generate(seed)</code> that does everything and returns an array of shape <code>(500, 2)</code>. Any architecture, schedule and parameterisation you like (the diffusion unit’s approach works well with a small MLP). The tests need at least 60% of your points within 0.2 of a real point, and the points must spread over both moons.</p>',
 timeLimit:300,
 starter:py`
import numpy as np
from lab import nn, data
import lab

X, _ = data.moons(1000, noise=0.05)
X = (X - X.mean(axis=0)) / X.std(axis=0)


def generate(seed):
    raise NotImplementedError


# points = generate(0)
# lab.scatter(np.concatenate([X[:300], points[:300]]), np.r_[np.zeros(300), np.ones(300)], title="Real (0) and generated (1)")
`,
 tests:py`
from lab import data
X, y = data.moons(1000, noise=0.05)
mu, sd = X.mean(axis=0), X.std(axis=0)
Xs = (X - mu) / sd
pts = []
def _close():
    pts.append(np.asarray(generate(0)))
    d = np.sqrt(((pts[-1][:, None] - Xs[None]) ** 2).sum(2)).min(1)
    return float((d < 0.2).mean())
result = []
t.that("at least 60% of points within 0.2 of the data", lambda: result.append(_close()) or result[-1] >= 0.6, ">= 0.6", lambda: result[-1])
t.check("500 points in 2D", lambda: pts[-1].shape, (500, 2), hidden=True)
def _both_moons():
    nearest = np.sqrt(((pts[-1][:, None] - Xs[None]) ** 2).sum(2)).argmin(1)
    share = (y[nearest] == 1).mean()
    return 0.25 < share < 0.75
t.that("samples cover both moons", _both_moons, "between 25% and 75% on each moon", hidden=True)`,
 hints:['A good recipe: 50 steps with betas from 1e-4 to 0.2, an MLP of width 128 taking the point plus a 16-number time embedding, Adam lr 0.003, 2000 steps of batches of 128.','Sample with the reverse process from the diffusion unit, starting from <code>rng.normal(size=(500, 2))</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab

X, _ = data.moons(1000, noise=0.05)
X = (X - X.mean(axis=0)) / X.std(axis=0)


def _embed(t, dim=16):
    half = dim // 2
    freqs = np.exp(-np.log(10000) * np.arange(half) / half)
    args = np.asarray(t)[:, None] * freqs[None]
    return np.concatenate([np.sin(args), np.cos(args)], axis=1)


def generate(seed):
    T = 50
    betas = np.linspace(1e-4, 0.2, T)
    ab = np.cumprod(1 - betas)
    nn.manual_seed(seed)
    rng = np.random.default_rng(seed)
    net = nn.Sequential(nn.Linear(18, 128), nn.GELU(), nn.Linear(128, 128), nn.GELU(), nn.Linear(128, 2))
    optimiser = nn.Adam(net.parameters(), lr=0.003)
    predict = lambda x, t: net(nn.concat([nn.Tensor(x), nn.Tensor(_embed(t))], axis=1))
    for _ in range(2000):
        x0 = X[rng.integers(0, len(X), 128)]
        t = rng.integers(0, T, 128)
        eps = rng.normal(size=x0.shape)
        x_t = np.sqrt(ab[t])[:, None] * x0 + np.sqrt(1 - ab[t])[:, None] * eps
        loss = nn.mse(predict(x_t, t), eps)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    x = rng.normal(size=(500, 2))
    with nn.no_grad():
        for t in range(T - 1, -1, -1):
            eps_hat = predict(x, np.full(500, t)).data
            x = (x - betas[t] / np.sqrt(1 - ab[t]) * eps_hat) / np.sqrt(1 - betas[t])
            if t > 0:
                x = x + np.sqrt(betas[t]) * rng.normal(size=x.shape)
    return x


points = generate(0)
lab.scatter(np.concatenate([X[:300], points[:300]]), np.r_[np.zeros(300), np.ones(300)], title="Real (0) and generated (1)")
`},

{id:'monte-carlo-cards',title:'A card player that learns',difficulty:9,tags:['rl'],
 task:'<p>A simplified card game: you start with a total drawn by <code>rng.integers(4, 12)</code>. Each turn choose <b>hit</b> (1: add <code>rng.integers(1, 11)</code>; over 21 means you lose, reward −1) or <b>stick</b> (0: the dealer draws a total <code>rng.integers(15, 23)</code>; dealer over 21 or your total higher wins +1, equal is 0, lower is −1). Using <b>Monte Carlo control</b> with ε-greedy exploration (ε = 0.1), learn <code>Q[total, action]</code> for totals 0–21 from <code>episodes</code> episodes, averaging the return of each (state, action) pair visited. Write <code>learn(episodes, seed)</code> returning <code>Q</code> of shape <code>(22, 2)</code>. (Draw random numbers in the order described.)</p><p>The tests check the learned policy sticks on high totals and hits on low ones.</p>',
 timeLimit:120,
 starter:stub(NP,'learn(episodes, seed)'),
 tests:py`
Q = []
def _policy():
    Q.append(learn(20000, 0))
    return Q[-1].shape
t.check("Q has a row per total and a column per action", _policy, (22, 2))
t.that("hits on 10 or less (can't go bust)", lambda: all(Q[-1][s, 1] > Q[-1][s, 0] for s in range(4, 11)), "hit preferred for totals 4-10", hidden=True)
t.that("sticks on 20 and 21", lambda: all(Q[-1][s, 0] > Q[-1][s, 1] for s in (20, 21)), "stick preferred", hidden=True)`,
 hints:['Each episode: record the (total, action) pairs visited, play to the end to get the reward, then add that reward to every visited pair’s running average (rewards only come at the end, so the return is the same for all).','Choose actions with <code>rng.integers(2)</code> when <code>rng.random() < 0.1</code>, otherwise <code>int(np.argmax(Q[total]))</code>.'],
 solution:py`
import numpy as np


def learn(episodes, seed):
    rng = np.random.default_rng(seed)
    Q = np.zeros((22, 2))
    counts = np.zeros((22, 2))
    for _ in range(episodes):
        total = int(rng.integers(4, 12))
        visited, reward = [], 0
        while True:
            action = int(rng.integers(2)) if rng.random() < 0.1 else int(np.argmax(Q[total]))
            visited.append((total, action))
            if action == 1:
                total += int(rng.integers(1, 11))
                if total > 21:
                    reward = -1
                    break
            else:
                dealer = int(rng.integers(15, 23))
                reward = 1 if dealer > 21 or total > dealer else (0 if total == dealer else -1)
                break
        for state, action in visited:
            counts[state, action] += 1
            Q[state, action] += (reward - Q[state, action]) / counts[state, action]
    return Q
`},

/* ---------------- 10 ---------------- */
{id:'autograd-engine',title:'Your own tensor autograd',difficulty:10,tags:['autograd','calculus'],
 task:'<p>Build a <code>Tensor</code> class (NumPy inside) with automatic differentiation for <code>+</code>, <code>-</code>, <code>*</code>, <code>@</code> (2D), unary minus, <code>exp()</code>, <code>log()</code>, <code>sum(axis=None)</code> and <code>backward()</code>, including <b>broadcasting</b> in <code>+</code>, <code>-</code> and <code>*</code> (numbers count as tensors). Each tensor has <code>.data</code> and <code>.grad</code> (a zeros array until gradients arrive). Then use only your class to write <code>train_logistic(X, y, steps, lr)</code>, which returns trained <code>(w, b)</code> NumPy arrays (shapes <code>(d, 1)</code> and <code>(1,)</code>) minimising the mean binary cross-entropy with predictions <code>1 / (1 + exp(−(X @ w + b)))</code>.</p>',
 timeLimit:120,
 starter:py`
import numpy as np


class Tensor:
    def __init__(self, data, parents=()):
        self.data = np.asarray(data, dtype=float)
        self.grad = np.zeros_like(self.data)
        self.parents = parents
        self._backward = lambda: None

    def backward(self):
        raise NotImplementedError


def train_logistic(X, y, steps, lr):
    raise NotImplementedError
`,
 tests:py`
def _numerical(f, arrays, k):
    grad = np.zeros_like(arrays[k])
    for i in np.ndindex(grad.shape):
        up = [a.copy() for a in arrays]
        down = [a.copy() for a in arrays]
        up[k][i] += 1e-6
        down[k][i] -= 1e-6
        grad[i] = (f(*up) - f(*down)) / 2e-6
    return grad
r = np.random.default_rng(0)
A, B, c = r.normal(size=(3, 4)), r.normal(size=(4, 2)), r.normal(size=(2,))
def _grads():
    a, b, cc = Tensor(A), Tensor(B), Tensor(c)
    ((a @ b + cc) * (a @ b) - cc.exp()).sum().backward()
    return a.grad, b.grad, cc.grad
f = lambda A_, B_, c_: ((A_ @ B_ + c_) * (A_ @ B_) - np.exp(c_)).sum()
t.check("gradient for A", lambda: _grads()[0], _numerical(f, [A, B, c], 0), tol=1e-5)
t.check("gradient for the broadcast c", lambda: _grads()[2], _numerical(f, [A, B, c], 2), tol=1e-5, hidden=True)
P = r.uniform(0.5, 2, size=(3, 3))
def _log_grad():
    p = Tensor(P)
    (p.log() * 2 - p).sum(axis=0).sum().backward()
    return p.grad
t.check("log, numbers and sum(axis)", _log_grad, 2 / P - 1, tol=1e-6, hidden=True)
from lab import data
X, y = data.students(300)
X = (X - X.mean(0)) / X.std(0)
def _accuracy():
    w, b = train_logistic(X[:200], y[:200], 300, 0.5)
    return float((((X[200:] @ w + b)[:, 0] > 0).astype(int) == y[200:]).mean())
t.that("your engine trains a classifier (over 80% on unseen students)", lambda: _accuracy() > 0.8, "> 0.8", _accuracy, hidden=True)`,
 hints:['Copy the structure from the “From numbers to tensors” lesson: an <code>unbroadcast</code> helper, closures that add to <code>.grad</code>, and a topological sort in <code>backward()</code>.','Wrap plain numbers: <code>other = other if isinstance(other, Tensor) else Tensor(other)</code>. Subtraction can be <code>self + (-other)</code>.','<code>sum(axis)</code> backward: expand the gradient back with <code>np.expand_dims</code> (when an axis was given) and broadcast it to the input’s shape.'],
 solution:py`
import numpy as np


def _unbroadcast(grad, shape):
    while grad.ndim > len(shape):
        grad = grad.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and grad.shape[axis] != 1:
            grad = grad.sum(axis=axis, keepdims=True)
    return grad.reshape(shape)


class Tensor:
    def __init__(self, data, parents=()):
        self.data = np.asarray(data, dtype=float)
        self.grad = np.zeros_like(self.data)
        self.parents = parents
        self._backward = lambda: None

    @staticmethod
    def _wrap(value):
        return value if isinstance(value, Tensor) else Tensor(value)

    def __add__(self, other):
        other = Tensor._wrap(other)
        out = Tensor(self.data + other.data, (self, other))

        def _backward():
            self.grad = self.grad + _unbroadcast(out.grad, self.data.shape)
            other.grad = other.grad + _unbroadcast(out.grad, other.data.shape)
        out._backward = _backward
        return out

    __radd__ = __add__

    def __neg__(self):
        return self * -1.0

    def __sub__(self, other):
        return self + (-Tensor._wrap(other))

    def __rsub__(self, other):
        return Tensor._wrap(other) + (-self)

    def __mul__(self, other):
        other = Tensor._wrap(other)
        out = Tensor(self.data * other.data, (self, other))

        def _backward():
            self.grad = self.grad + _unbroadcast(out.grad * other.data, self.data.shape)
            other.grad = other.grad + _unbroadcast(out.grad * self.data, other.data.shape)
        out._backward = _backward
        return out

    __rmul__ = __mul__

    def __matmul__(self, other):
        out = Tensor(self.data @ other.data, (self, other))

        def _backward():
            self.grad = self.grad + out.grad @ other.data.T
            other.grad = other.grad + self.data.T @ out.grad
        out._backward = _backward
        return out

    def exp(self):
        out = Tensor(np.exp(self.data), (self,))

        def _backward():
            self.grad = self.grad + out.grad * out.data
        out._backward = _backward
        return out

    def log(self):
        out = Tensor(np.log(self.data), (self,))

        def _backward():
            self.grad = self.grad + out.grad / self.data
        out._backward = _backward
        return out

    def sum(self, axis=None):
        out = Tensor(self.data.sum(axis=axis), (self,))

        def _backward():
            g = out.grad if axis is None else np.expand_dims(out.grad, axis)
            self.grad = self.grad + np.broadcast_to(g, self.data.shape)
        out._backward = _backward
        return out

    def backward(self):
        order, seen = [], set()

        def visit(node):
            if id(node) not in seen:
                seen.add(id(node))
                for parent in node.parents:
                    visit(parent)
                order.append(node)
        visit(self)
        self.grad = np.ones_like(self.data)
        for node in reversed(order):
            node._backward()


def train_logistic(X, y, steps, lr):
    w = np.zeros((X.shape[1], 1))
    b = np.zeros(1)
    Xt, Y = Tensor(X), Tensor(y.reshape(-1, 1).astype(float))
    n = len(y)
    for _ in range(steps):
        tw, tb = Tensor(w), Tensor(b)
        z = Xt @ tw + tb
        # p = 1 / (1 + exp(-z)); log p = -log(1 + exp(-z)); log(1 - p) = -z - log(1 + exp(-z))
        log_one_plus = ((-z).exp() + 1.0).log()
        loss = ((Y * log_one_plus) + ((1.0 - Y) * (z + log_one_plus))).sum() * (1.0 / n)
        loss.backward()
        w = w - lr * tw.grad
        b = b - lr * tb.grad
    return w, b
`},

{id:'transformer-sort',title:'Teach a transformer to sort',difficulty:10,tags:['transformers','lab.nn'],
 task:'<p>Train a small GPT-style model (with <code>lab.nn</code>) that <b>sorts</b> five digits. Sequences look like <code>3 1 4 1 5 | 1 1 3 4 5</code>, using tokens 0–9 for digits and 10 for the separator; the model reads the first six tokens and must generate the five sorted digits one at a time. Write <code>train_sorter(seed)</code>, which builds and trains your model and returns a function <code>sort_digits(batch)</code>: given an integer array <code>(n, 5)</code> it returns the model’s <code>(n, 5)</code> greedy predictions. The tests need at least 90% of 200 unseen sequences exactly right.</p>',
 timeLimit:360,
 starter:py`
import numpy as np
from lab import nn


def train_sorter(seed):
    raise NotImplementedError
`,
 tests:py`
sorter = []
def _accuracy():
    sorter.append(train_sorter(0))
    xs = np.random.default_rng(123).integers(0, 10, (200, 5))
    out = np.asarray(sorter[-1](xs))
    return float((out == np.sort(xs, axis=1)).all(axis=1).mean())
result = []
t.that("at least 90% of 200 unseen sequences sorted exactly", lambda: result.append(_accuracy()) or result[-1] >= 0.9, ">= 0.9", lambda: result[-1])`,
 hints:['Reuse the GPT from the transformers unit (dim 32, 4 heads, 2 layers, block size 11). Train on random sequences, with the loss only on the positions that predict the sorted half: <code>nn.cross_entropy(logits[:, 5:, :], targets[:, 5:])</code>.','About 1500 steps of 32 sequences with Adam (lr 0.003) is plenty.','To predict: start from the five digits plus the separator and append <code>argmax</code> of the last position’s logits five times.'],
 solution:py`
import numpy as np
from lab import nn


class CausalSelfAttention(nn.Module):
    def __init__(self, dim, n_heads, block_size):
        self.n_heads = n_heads
        self.query, self.key, self.value = nn.Linear(dim, dim), nn.Linear(dim, dim), nn.Linear(dim, dim)
        self.proj = nn.Linear(dim, dim)
        self.mask = np.triu(np.ones((block_size, block_size), dtype=bool), k=1)

    def forward(self, x):
        B, T, C = x.shape
        hs = C // self.n_heads
        heads = lambda t: t.reshape(B, T, self.n_heads, hs).transpose(1, 2)
        q, k, v = heads(self.query(x)), heads(self.key(x)), heads(self.value(x))
        w = nn.softmax(((q @ k.transpose(-2, -1)) * (1.0 / np.sqrt(hs))).masked_fill(self.mask[:T, :T], float("-inf")), axis=-1)
        return self.proj((w @ v).transpose(1, 2).reshape(B, T, C))


class Block(nn.Module):
    def __init__(self, dim, n_heads, block_size):
        self.ln1, self.ln2 = nn.LayerNorm(dim), nn.LayerNorm(dim)
        self.attn = CausalSelfAttention(dim, n_heads, block_size)
        self.mlp = nn.Sequential(nn.Linear(dim, 4 * dim), nn.GELU(), nn.Linear(4 * dim, dim))

    def forward(self, x):
        x = x + self.attn(self.ln1(x))
        return x + self.mlp(self.ln2(x))


class GPT(nn.Module):
    def __init__(self, vocab, block_size, dim=32, n_heads=4, n_layers=2):
        self.tok, self.pos = nn.Embedding(vocab, dim), nn.Embedding(block_size, dim)
        self.blocks = [Block(dim, n_heads, block_size) for _ in range(n_layers)]
        self.ln_f, self.head = nn.LayerNorm(dim), nn.Linear(dim, vocab)

    def forward(self, idx):
        x = self.tok(idx) + self.pos(np.arange(idx.shape[1]))
        for block in self.blocks:
            x = block(x)
        return self.head(self.ln_f(x))


def train_sorter(seed):
    nn.manual_seed(seed)
    rng = np.random.default_rng(seed)
    model = GPT(11, 11)
    optimiser = nn.Adam(model.parameters(), lr=0.003)
    for _ in range(1500):
        digits = rng.integers(0, 10, (32, 5))
        seq = np.concatenate([digits, np.full((32, 1), 10), np.sort(digits, axis=1)], axis=1)
        x, y = seq[:, :-1], seq[:, 1:]
        loss = nn.cross_entropy(model(x)[:, 5:, :], y[:, 5:])
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()

    def sort_digits(batch):
        seq = np.concatenate([batch, np.full((len(batch), 1), 10)], axis=1)
        with nn.no_grad():
            for _ in range(5):
                nxt = model(seq).data[:, -1].argmax(axis=1)
                seq = np.concatenate([seq, nxt[:, None]], axis=1)
        return seq[:, 6:]
    return sort_digits
`}
];
})();
