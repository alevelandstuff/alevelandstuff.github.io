/* ML Lab — Unit 3: Data and your first model. */
(function(){
const {py,h}=window.MLContent;

const KNN=py`
def predict_knn(X_train, y_train, X_test, k):
    predictions = []
    for x in X_test:
        distances = np.sqrt(((X_train - x) ** 2).sum(axis=1))
        nearest = np.argsort(distances)[:k]
        predictions.append(np.bincount(y_train[nearest]).argmax())
    return np.array(predictions)
`;

window.ML_LESSONS.push(
{id:'features-labels',unit:'first-models',title:'Features, labels and datasets',topics:['X and y','classification','regression'],
 learn:[
  {p:'<b>Machine learning</b> means writing programs that learn how to do a task from <b>examples</b>, instead of following rules a person wrote. In <b>supervised learning</b> every example comes with the right answer:'},
  {list:['The <b>features</b> describe an example: a fruit’s width and height, a house’s size and age, an image’s pixels. They’re stored in an array <code>X</code> with one row per example.','The <b>label</b> (or target) is the answer we want the model to predict. They’re stored in an array <code>y</code>, with <code>y[i]</code> belonging to row <code>X[i]</code>.']},
  {p:'If the label is a category (apple, lemon or mandarin; spam or not spam) the task is <b>classification</b>. If it’s a number (a price, a temperature) it’s <b>regression</b>. When there are no labels at all and the model has to find structure by itself, it’s <b>unsupervised learning</b>.'},
  {code:py`
from lab import data
import lab

X, y = data.fruit(90)
print(X.shape, y.shape)       # (90, 2) (90,)
print(X[:3], y[:3])           # width and height in cm; 0 apple, 1 lemon, 2 mandarin
lab.scatter(X, y, title="Fruit: width vs height")`},
  {p:'Before building a model, look at the data. How many examples of each class are there? What does a typical example of each class look like? A scatter plot often shows at a glance whether the classes can be told apart.'},
  {tip:'<code>np.unique(y, return_counts=True)</code> gives the different labels and how many times each appears.'}
 ],
 task:'<p>Write two functions that describe a labelled dataset.</p><ul><li><code>class_counts(y)</code> returns a dictionary mapping each label to how many examples have it.</li><li><code>class_means(X, y)</code> returns a dictionary mapping each label to the <b>mean row</b> of <code>X</code> for that label (a 1D array with one mean per feature).</li></ul><pre>class_counts(np.array([0, 2, 0, 1, 0])) → {0: 3, 1: 1, 2: 1}</pre><p>Try plotting the fruit data with <code>lab.scatter</code> too.</p>',
 starter:py`
import numpy as np
from lab import data
import lab


def class_counts(y):
    raise NotImplementedError


def class_means(X, y):
    raise NotImplementedError


X, y = data.fruit(90)
lab.scatter(X, y, title="Fruit: width vs height (cm)")
`,
 tests:py`
t.check("class_counts([0, 2, 0, 1, 0])", lambda: class_counts(np.array([0, 2, 0, 1, 0])), {0: 3, 1: 1, 2: 1})
Xs = np.array([[1.0, 10.0], [3.0, 30.0], [5.0, 0.0]])
ys = np.array([1, 1, 0])
t.check("class_means: label 1", lambda: class_means(Xs, ys)[1], np.array([2.0, 20.0]))
from lab import data
X, y = data.fruit(90)
t.check("class_counts on the fruit data", lambda: class_counts(y), {0: 30, 1: 30, 2: 30}, hidden=True)
t.check("class_means on the fruit data: lemons", lambda: class_means(X, y)[1], X[y == 1].mean(axis=0), hidden=True)
t.check("class_means has one entry per label", lambda: sorted(class_means(X, y).keys()), [0, 1, 2], hidden=True)
t.that("class_counts keys are plain labels", lambda: all(int(k) == k for k in class_counts(y)), "labels as keys", hidden=True)`,
 hints:['<code>labels, counts = np.unique(y, return_counts=True)</code>, then build the dictionary with a loop or <code>dict(zip(...))</code>. Convert labels with <code>int(label)</code>.','<code>{int(label): X[y == label].mean(axis=0) for label in np.unique(y)}</code>'],
 solution:py`
import numpy as np
from lab import data
import lab


def class_counts(y):
    labels, counts = np.unique(y, return_counts=True)
    return {int(label): int(count) for label, count in zip(labels, counts)}


def class_means(X, y):
    return {int(label): X[y == label].mean(axis=0) for label in np.unique(y)}


X, y = data.fruit(90)
lab.scatter(X, y, title="Fruit: width vs height (cm)")
`},

{id:'train-test-split',unit:'first-models',title:'Training and test sets',topics:['generalisation','train_test_split'],
 learn:[
  {p:'A model that has only memorised its examples is useless. What we care about is how well it does on <b>new</b> data it has never seen. This is called <b>generalisation</b>.'},
  {p:'So before training, split the data in two:'},
  {list:['The <b>training set</b> (often 70–80%) is what the model learns from.','The <b>test set</b> is locked away and only used at the very end, to estimate how the model will do in the real world.']},
  {p:'Shuffle first: datasets are often stored in order (all the apples, then all the lemons), and you want both sets to be a fair mix.'},
  {code:py`
rng = np.random.default_rng(0)
order = rng.permutation(len(X))
test_count = int(len(X) * 0.25)
test_rows, train_rows = order[:test_count], order[test_count:]`},
  {warn:'Never let test data influence training in any way, even indirectly, for example by choosing settings based on test accuracy. If you do, your test score becomes too optimistic. This is called <b>data leakage</b>.'}
 ],
 task:'<p>Write <code>train_test_split(X, y, test_fraction, seed)</code>. Shuffle the row positions with <code>np.random.default_rng(seed).permutation</code>, put the first <code>int(len(X) * test_fraction)</code> of them in the test set and the rest in the training set, and return <code>X_train, X_test, y_train, y_test</code> (in that order).</p>',
 starter:py`
import numpy as np


def train_test_split(X, y, test_fraction, seed):
    raise NotImplementedError
`,
 tests:py`
X = np.arange(40).reshape(20, 2)
y = np.arange(20)
parts = None
def _split():
    global parts
    parts = train_test_split(X, y, 0.25, seed=0)
    return [len(p) for p in parts]
t.check("sizes for 20 rows with test_fraction 0.25", _split, [15, 5, 15, 5])
t.that("rows and labels stay together", lambda: np.array_equal(parts[0][:, 0] // 2, parts[2]) and np.array_equal(parts[1][:, 0] // 2, parts[3]), "X_train[i] still goes with y_train[i]")
t.that("no row is in both sets, and none is lost", lambda: sorted(np.concatenate([parts[2], parts[3]]).tolist()) == list(range(20)), "every row exactly once", hidden=True)
t.that("the split is shuffled", lambda: not np.array_equal(parts[3], np.arange(5)), "a random choice of test rows", hidden=True)
t.that("the same seed gives the same split", lambda: np.array_equal(train_test_split(X, y, 0.3, seed=9)[3], train_test_split(X, y, 0.3, seed=9)[3]), "identical splits", hidden=True)
t.check("test_fraction 0.1 of 95 rows", lambda: len(train_test_split(np.zeros((95, 3)), np.zeros(95), 0.1, seed=1)[1]), 9, hidden=True)`,
 hints:['<code>order = np.random.default_rng(seed).permutation(len(X))</code> and <code>n_test = int(len(X) * test_fraction)</code>.','<code>test, train = order[:n_test], order[n_test:]</code>, then <code>return X[train], X[test], y[train], y[test]</code>.'],
 solution:py`
import numpy as np


def train_test_split(X, y, test_fraction, seed):
    order = np.random.default_rng(seed).permutation(len(X))
    n_test = int(len(X) * test_fraction)
    test, train = order[:n_test], order[n_test:]
    return X[train], X[test], y[train], y[test]
`},

{id:'nearest-neighbour',unit:'first-models',title:'Your first model: nearest neighbour',topics:['distance','1-NN','argmin'],
 learn:[
  {p:'Here’s about the simplest learning algorithm there is. To classify a new example, find the training example that is <b>closest</b> to it and copy its label. That’s the <b>nearest-neighbour</b> classifier.'},
  {p:'“Closest” means smallest <b>Euclidean distance</b>: the straight-line distance between the two feature vectors.'},
  {math:h`d(\mathbf{a}, \mathbf{b}) = \sqrt{\sum_{j} (a_j - b_j)^2}`},
  {code:py`
x_new = np.array([7.4, 7.1])                         # a new fruit
distances = np.sqrt(((X_train - x_new) ** 2).sum(axis=1))
nearest = distances.argmin()                         # position of the smallest distance
print(y_train[nearest])`},
  {p:'Notice there’s no real “training” step: the model just stores the training data. All the work happens at prediction time. Models like this are called <b>instance-based</b>.'},
  {tip:'Your <code>distances</code> function can be reused inside <code>predict_1nn</code>: loop over the test rows and call it for each one.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>distances(X_train, x)</code> returns the Euclidean distance from every row of <code>X_train</code> to the single example <code>x</code>.</li><li><code>predict_1nn(X_train, y_train, X_test)</code> returns an array with the label of the nearest training example for each row of <code>X_test</code>.</li></ul><p>The tests also check your classifier gets over 85% right on fruit it hasn’t seen.</p>',
 starter:py`
import numpy as np


def distances(X_train, x):
    raise NotImplementedError


def predict_1nn(X_train, y_train, X_test):
    raise NotImplementedError
`,
 tests:py`
Xt = np.array([[0.0, 0.0], [10.0, 10.0], [0.0, 3.0]])
yt = np.array([0, 1, 2])
t.check("distances to (0, 4)", lambda: distances(Xt, np.array([0.0, 4.0])), np.array([4.0, np.sqrt(136), 1.0]))
t.check("predict_1nn for (1, 1) and (9, 8)", lambda: predict_1nn(Xt, yt, np.array([[1.0, 1.0], [9.0, 8.0]])), np.array([0, 1]))
from lab import data
X, y = data.fruit(150, seed=1)
order = np.random.default_rng(0).permutation(150)
train, test = order[:110], order[110:]
t.that("accuracy on 40 unseen fruit is over 85%", lambda: (predict_1nn(X[train], y[train], X[test]) == y[test]).mean() > 0.85, "> 0.85", lambda: (predict_1nn(X[train], y[train], X[test]) == y[test]).mean(), hidden=True)
t.check("predicting the training data gives the training labels", lambda: predict_1nn(X[train], y[train], X[train][:20]), y[train][:20], hidden=True)
t.check("predict_1nn returns one label per test row", lambda: np.asarray(predict_1nn(Xt, yt, np.zeros((7, 2)))).shape, (7,), hidden=True)`,
 hints:['<code>np.sqrt(((X_train - x) ** 2).sum(axis=1))</code>','In <code>predict_1nn</code>: <code>[y_train[distances(X_train, x).argmin()] for x in X_test]</code>, wrapped in <code>np.array(...)</code>.'],
 solution:py`
import numpy as np


def distances(X_train, x):
    return np.sqrt(((X_train - x) ** 2).sum(axis=1))


def predict_1nn(X_train, y_train, X_test):
    return np.array([y_train[distances(X_train, x).argmin()] for x in X_test])
`},

{id:'knn',unit:'first-models',title:'k nearest neighbours',topics:['argsort','majority vote','bincount'],
 learn:[
  {p:'One neighbour can be misleading: an unusual training example (an <b>outlier</b>) or a mislabelled one wins every vote near it. Instead, look at the <b>k</b> nearest neighbours and take a <b>majority vote</b>.'},
  {code:py`
distances = np.sqrt(((X_train - x) ** 2).sum(axis=1))
nearest = np.argsort(distances)[:k]       # positions of the k smallest distances
votes = y_train[nearest]                  # their labels, eg [2, 0, 2, 2, 1]
print(np.bincount(votes))                 # [1 1 3]: how many votes each label got
print(np.bincount(votes).argmax())        # 2 wins`},
  {list:['<code>np.argsort</code> returns the positions that would sort the array, smallest first.','<code>np.bincount</code> counts how many times 0, 1, 2, … appear. Its <code>argmax</code> is the most common label; if there’s a tie, the smallest label wins.']},
  {p:'Small <i>k</i> gives a wiggly decision boundary that follows every quirk of the training data. Large <i>k</i> gives a smooth one, but too large and it ignores real detail. Choosing <i>k</i> well is the topic of a later lesson.'},
  {code:py`
import lab
lab.show_boundary(lambda points: predict_knn(X_train, y_train, points, 5), X_train, y_train, title="k = 5")`}
 ],
 task:'<p>Write <code>predict_knn(X_train, y_train, X_test, k)</code>. For each test row, find the <code>k</code> nearest training rows and predict the most common label among them (ties go to the smallest label). Return an array of predictions.</p><p>Compare <code>k = 1</code> and <code>k = 15</code> with <code>lab.show_boundary</code> on the moons data.</p>',
 starter:py`
import numpy as np
from lab import data
import lab


def predict_knn(X_train, y_train, X_test, k):
    raise NotImplementedError


X, y = data.moons(200, noise=0.25)
lab.show_boundary(lambda points: predict_knn(X, y, points, 1), X, y, title="k = 1")
lab.show_boundary(lambda points: predict_knn(X, y, points, 15), X, y, title="k = 15")
`,
 tests:py`
Xt = np.array([[0.0], [1.0], [2.0], [10.0], [11.0]])
yt = np.array([0, 0, 1, 1, 1])
t.check("k = 1 at x = 0.4", lambda: predict_knn(Xt, yt, np.array([[0.4]]), 1), np.array([0]))
t.check("k = 3 at x = 0.4 (votes 0, 0, 1)", lambda: predict_knn(Xt, yt, np.array([[0.4]]), 3), np.array([0]))
t.check("k = 5 at x = 0.4 (votes 0, 0, 1, 1, 1)", lambda: predict_knn(Xt, yt, np.array([[0.4]]), 5), np.array([1]))
def _reference(X_train, y_train, X_test, k):
    out = []
    for x in X_test:
        d = np.sqrt(((X_train - x) ** 2).sum(axis=1))
        out.append(np.bincount(y_train[np.argsort(d)[:k]]).argmax())
    return np.array(out)
from lab import data
X, y = data.spirals(240, classes=3, seed=4)
Xq = np.random.default_rng(1).uniform(-1, 1, (60, 2))
for k in (1, 4, 9):
    t.check(f"k = {k} on spirals matches the expected predictions", lambda k=k: predict_knn(X, y, Xq, k), _reference(X, y, Xq, k), hidden=True)
t.check("tie between labels 0 and 1 goes to 0", lambda: predict_knn(np.array([[0.0], [2.0]]), np.array([1, 0]), np.array([[1.0]]), 2), np.array([0]), hidden=True)`,
 hints:['For each <code>x</code> in <code>X_test</code>: compute the distances, then <code>nearest = np.argsort(distances)[:k]</code>.','The prediction is <code>np.bincount(y_train[nearest]).argmax()</code>. Collect them in a list and return <code>np.array(predictions)</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab

` + KNN + py`

X, y = data.moons(200, noise=0.25)
lab.show_boundary(lambda points: predict_knn(X, y, points, 1), X, y, title="k = 1")
lab.show_boundary(lambda points: predict_knn(X, y, points, 15), X, y, title="k = 15")
`},

{id:'evaluation',unit:'first-models',title:'Measuring a classifier',topics:['accuracy','confusion matrix','precision','recall'],
 learn:[
  {p:'<b>Accuracy</b> is the fraction of predictions that are right. It’s simple, but it can mislead. If 99% of emails are not spam, a “model” that always says <i>not spam</i> is 99% accurate and completely useless.'},
  {p:'A <b>confusion matrix</b> shows exactly which mistakes are made. Entry <code>[i, j]</code> counts examples whose true class is <i>i</i> and predicted class is <i>j</i>, so the diagonal holds the correct predictions.'},
  {code:py`
y_true = np.array([0, 0, 1, 1, 1, 2])
y_pred = np.array([0, 1, 1, 1, 0, 2])
#              predicted 0  1  2
# true 0:                1  1  0
# true 1:                1  2  0
# true 2:                0  0  1`},
  {p:'For a yes/no task, with one class called <b>positive</b> (eg spam):'},
  {list:[h`<b>Precision</b>: of everything predicted positive, what fraction really was? $\dfrac{TP}{TP + FP}$`,h`<b>Recall</b>: of everything really positive, what fraction did we find? $\dfrac{TP}{TP + FN}$`]},
  {p:'TP, FP and FN are true positives, false positives and false negatives. A spam filter needs high precision (don’t bin real emails); a disease screening test needs high recall (don’t miss anyone who’s ill).'},
  {tip:'<code>np.add.at(matrix, (y_true, y_pred), 1)</code> adds 1 at every (true, predicted) position in one go, even when positions repeat.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>accuracy(y_true, y_pred)</code>: the fraction of positions where they match.</li><li><code>confusion_matrix(y_true, y_pred, n_classes)</code>: an <code>n_classes</code> × <code>n_classes</code> array of integer counts, rows = true class, columns = predicted class.</li><li><code>precision_recall(y_true, y_pred, positive)</code>: returns the tuple <code>(precision, recall)</code> for the class <code>positive</code>. If nothing was predicted positive, precision is 0.0; if nothing is really positive, recall is 0.0.</li></ul>',
 starter:py`
import numpy as np


def accuracy(y_true, y_pred):
    raise NotImplementedError


def confusion_matrix(y_true, y_pred, n_classes):
    raise NotImplementedError


def precision_recall(y_true, y_pred, positive):
    raise NotImplementedError
`,
 tests:py`
yt = np.array([0, 0, 1, 1, 1, 2])
yp = np.array([0, 1, 1, 1, 0, 2])
t.check("accuracy(example)", lambda: accuracy(yt, yp), 4 / 6)
t.check("confusion_matrix(example, 3)", lambda: confusion_matrix(yt, yp, 3), np.array([[1, 1, 0], [1, 2, 0], [0, 0, 1]]))
t.check("precision_recall(example, positive=1)", lambda: precision_recall(yt, yp, 1), (2 / 3, 2 / 3))
rng = np.random.default_rng(6)
a, b = rng.integers(0, 4, 300), rng.integers(0, 4, 300)
ref = np.zeros((4, 4), dtype=int)
for i, j in zip(a, b):
    ref[i, j] += 1
t.check("confusion_matrix on 300 random labels", lambda: confusion_matrix(a, b, 4), ref, hidden=True)
t.check("accuracy on 300 random labels", lambda: accuracy(a, b), float((a == b).mean()), hidden=True)
t.check("precision_recall with no positive predictions", lambda: precision_recall(np.array([1, 0]), np.array([0, 0]), 1), (0.0, 0.0), hidden=True)
t.check("precision_recall: 1 TP, 3 FP, 0 FN", lambda: precision_recall(np.array([1, 0, 0, 0]), np.array([1, 1, 1, 1]), 1), (0.25, 1.0), hidden=True)
t.check("confusion_matrix with an unused class", lambda: confusion_matrix(np.array([0, 2]), np.array([0, 0]), 3), np.array([[1, 0, 0], [0, 0, 0], [1, 0, 0]]), hidden=True)`,
 hints:['<code>accuracy</code>: <code>(y_true == y_pred).mean()</code>.','Start with <code>m = np.zeros((n_classes, n_classes), dtype=int)</code> and add 1 to <code>m[t, p]</code> for each pair (a loop over <code>zip(y_true, y_pred)</code> is fine).','<code>tp = ((y_pred == positive) & (y_true == positive)).sum()</code>; precision divides by <code>(y_pred == positive).sum()</code>, recall by <code>(y_true == positive).sum()</code>.'],
 solution:py`
import numpy as np


def accuracy(y_true, y_pred):
    return float((y_true == y_pred).mean())


def confusion_matrix(y_true, y_pred, n_classes):
    matrix = np.zeros((n_classes, n_classes), dtype=int)
    np.add.at(matrix, (y_true, y_pred), 1)
    return matrix


def precision_recall(y_true, y_pred, positive):
    true_positives = ((y_pred == positive) & (y_true == positive)).sum()
    predicted = (y_pred == positive).sum()
    actual = (y_true == positive).sum()
    precision = true_positives / predicted if predicted else 0.0
    recall = true_positives / actual if actual else 0.0
    return float(precision), float(recall)
`},

{id:'scaling',unit:'first-models',title:'Feature scaling',topics:['standardisation','z-scores','fit on training data'],
 learn:[
  {p:'Distance-based models compare features directly. If one feature is measured in thousands (a salary in £) and another in single digits (years of experience), the big one completely dominates every distance, however unimportant it is.'},
  {p:'<b>Standardising</b> fixes this by giving every feature mean 0 and standard deviation 1. Each value becomes a <b>z-score</b>: how many standard deviations it is from the mean.'},
  {math:h`z = \frac{x - \mu}{\sigma}`},
  {p:h`Work out $\mu$ and $\sigma$ for each column from the <b>training data only</b>, then use those same numbers to transform the test data. Calculating them from the test data would be leakage.`},
  {code:py`
mean = X_train.mean(axis=0)
std = X_train.std(axis=0)
X_train_scaled = (X_train - mean) / std
X_test_scaled = (X_test - mean) / std        # training statistics, not test ones`},
  {warn:'If a column never changes, its standard deviation is 0 and you’d divide by zero. Replace any zero standard deviations with 1 first.'},
  {tip:'Gradient descent (next unit) also trains much faster on standardised features.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>fit_scaler(X)</code> returns a tuple <code>(mean, std)</code> of per-column arrays, with any 0 in <code>std</code> replaced by 1.</li><li><code>transform(X, mean, std)</code> returns the standardised <code>X</code>.</li></ul><p>The tests also check that scaling rescues k-NN on a dataset where a useless feature is measured in huge units. <code>predict_knn</code> is provided.</p>',
 starter:py`
import numpy as np
` + KNN + py`

def fit_scaler(X):
    raise NotImplementedError


def transform(X, mean, std):
    raise NotImplementedError
`,
 tests:py`
X = np.array([[1.0, 100.0, 5.0], [3.0, 300.0, 5.0], [5.0, 200.0, 5.0]])
t.check("fit_scaler(example): mean", lambda: fit_scaler(X)[0], np.array([3.0, 200.0, 5.0]))
t.check("fit_scaler(example): std (constant column → 1)", lambda: fit_scaler(X)[1], np.array([np.sqrt(8 / 3), np.sqrt(20000 / 3), 1.0]))
t.check("transform(example)", lambda: transform(X, *fit_scaler(X)), (X - X.mean(0)) / np.array([np.sqrt(8 / 3), np.sqrt(20000 / 3), 1.0]))
from lab import data
Xf, yf = data.fruit(150, seed=2)
noise = np.random.default_rng(0).uniform(0, 5000, (150, 1))     # a useless feature with huge numbers
Xn = np.concatenate([Xf, noise], axis=1)
tr, te = np.arange(110), np.arange(110, 150)
def _scaled_accuracy():
    m, s = fit_scaler(Xn[tr])
    return (predict_knn(transform(Xn[tr], m, s), yf[tr], transform(Xn[te], m, s), 5) == yf[te]).mean()
t.that("scaling lifts k-NN accuracy above 70% (unscaled it's under 40%)", lambda: _scaled_accuracy() > 0.7, "> 0.7", _scaled_accuracy, hidden=True)
R = np.random.default_rng(1).normal(10, 4, (200, 3))
t.check("standardised training columns have mean 0", lambda: transform(R, *fit_scaler(R)).mean(axis=0), np.zeros(3), tol=1e-8, hidden=True)
t.check("standardised training columns have std 1", lambda: transform(R, *fit_scaler(R)).std(axis=0), np.ones(3), hidden=True)
t.that("fit_scaler doesn't change X", lambda: (fit_scaler(X), X)[1][0, 0] == 1.0, "X unchanged", hidden=True)`,
 hints:['<code>mean = X.mean(axis=0)</code> and <code>std = X.std(axis=0)</code>.','<code>std = np.where(std == 0, 1.0, std)</code> replaces zeros without changing the others.','<code>transform</code> is one line: <code>(X - mean) / std</code>.'],
 solution:py`
import numpy as np
` + KNN + py`

def fit_scaler(X):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std = np.where(std == 0, 1.0, std)
    return mean, std


def transform(X, mean, std):
    return (X - mean) / std
`},

{id:'validation',unit:'first-models',title:'Overfitting and choosing k',topics:['validation set','overfitting','hyperparameters'],
 learn:[
  {p:'Settings you choose rather than learn, like <i>k</i> in k-NN, are called <b>hyperparameters</b>. How do you choose them without touching the test set? Split the training data again: hold back a <b>validation set</b> and pick whichever setting does best on it.'},
  {list:['<b>Training set</b>: the model learns from this.','<b>Validation set</b>: compare settings on this.','<b>Test set</b>: one final, honest score at the end.']},
  {p:'With <i>k</i> = 1, k-NN gets <b>100%</b> on its own training data (every point’s nearest neighbour is itself), but that says nothing about new data. A model that fits the training data, noise and all, but does worse on new data is <b>overfitting</b>. One that is too simple to capture the pattern is <b>underfitting</b>.'},
  {svg:'<svg viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="11"><line x1="40" y1="140" x2="340" y2="140" stroke="#5f7579"/><line x1="40" y1="140" x2="40" y2="15" stroke="#5f7579"/><text x="190" y="162" text-anchor="middle" fill="#5f7579">model complexity (eg 1 / k)</text><text x="16" y="80" text-anchor="middle" fill="#5f7579" transform="rotate(-90 16 80)">error</text><path d="M45 40 C 120 90, 200 120, 335 132" fill="none" stroke="#0e7480" stroke-width="2.5"/><path d="M45 60 C 110 100, 170 108, 210 104 S 300 70, 335 40" fill="none" stroke="#d9822b" stroke-width="2.5"/><text x="300" y="126" fill="#0e7480">training</text><text x="268" y="52" fill="#d9822b">validation</text><line x1="190" y1="20" x2="190" y2="140" stroke="#9db3b6" stroke-dasharray="4 4"/><text x="110" y="28" text-anchor="middle" fill="#5f7579">underfitting</text><text x="270" y="28" text-anchor="middle" fill="#5f7579">overfitting</text></svg>',caption:'Training error keeps falling as a model gets more flexible; validation error falls, then rises once it starts fitting noise.'}
 ],
 task:'<p>Write <code>choose_k(X_train, y_train, X_val, y_val, ks)</code>. For each <code>k</code> in the list <code>ks</code>, predict the validation set with <code>predict_knn</code> (provided) and measure the accuracy. Return the <code>k</code> with the highest validation accuracy; if several tie, return the smallest of them.</p>',
 starter:py`
import numpy as np
` + KNN + py`

def choose_k(X_train, y_train, X_val, y_val, ks):
    raise NotImplementedError
`,
 tests:py`
Xa = np.array([[0.0], [1.0], [2.0], [3.0], [10.0], [11.0], [12.0]])
ya = np.array([0, 0, 1, 0, 1, 1, 1])
Xv = np.array([[2.2], [0.5], [11.5]])
yv = np.array([0, 0, 1])
t.check("choose_k on a small example", lambda: choose_k(Xa, ya, Xv, yv, [1, 3, 5]), 3)
from lab import data
X, y = data.moons(300, noise=0.35, seed=3)
def _reference(ks):
    scores = [(predict_knn(X[:200], y[:200], X[200:], k) == y[200:]).mean() for k in ks]
    return ks[int(np.argmax(scores))]
ks = [1, 3, 5, 9, 15, 25, 51]
t.check("choose_k on noisy moons", lambda: choose_k(X[:200], y[:200], X[200:], y[200:], ks), _reference(ks), hidden=True)
t.check("ties go to the smallest k", lambda: choose_k(Xa, ya, Xv[1:], yv[1:], [5, 3, 1]), 1, hidden=True)
t.that("choose_k returns one of the ks", lambda: choose_k(X[:200], y[:200], X[200:], y[200:], [2, 4, 8]) in (2, 4, 8), "one of 2, 4, 8", hidden=True)`,
 hints:['Loop over <code>ks</code>, compute <code>(predict_knn(X_train, y_train, X_val, k) == y_val).mean()</code>, and remember the best score so far.','Only replace the best when the new score is strictly bigger, after first sorting the ks: <code>for k in sorted(ks):</code>.'],
 solution:py`
import numpy as np
` + KNN + py`

def choose_k(X_train, y_train, X_val, y_val, ks):
    best_k, best_score = None, -1.0
    for k in sorted(ks):
        score = (predict_knn(X_train, y_train, X_val, k) == y_val).mean()
        if score > best_score:
            best_k, best_score = k, score
    return best_k
`}
);
})();
