/* ML Lab — Unit 5: Classification. */
(function(){
const {py,h}=window.MLContent;

const SIGMOID=py`
def sigmoid(z):
    e = np.exp(-np.abs(z))
    return np.where(z >= 0, 1 / (1 + e), e / (1 + e))
`;
const TRAIN_LOGISTIC=SIGMOID+py`

def train_logistic(X, y, learning_rate, steps):
    w = np.zeros(X.shape[1])
    b = 0.0
    for _ in range(steps):
        p = sigmoid(X @ w + b)
        w = w - learning_rate * X.T @ (p - y) / len(y)
        b = b - learning_rate * (p - y).mean()
    return w, b
`;
const SOFTMAX=py`
def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)
`;

window.ML_LESSONS.push(
{id:'sigmoid',unit:'classification',title:'From scores to probabilities: sigmoid',topics:['sigmoid','logistic function','overflow'],
 learn:[
  {p:h`For a yes/no question (spam or not? pass or fail?) we’d like the model to output a <b>probability</b> between 0 and 1. A weighted sum $z = \mathbf{w}\cdot\mathbf{x} + b$ can be any number at all, so we squash it with the <b>sigmoid</b> (logistic) function:`},
  {math:h`\sigma(z) = \frac{1}{1 + e^{-z}}`},
  {svg:'<svg viewBox="0 0 320 150" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="11"><line x1="20" y1="125" x2="300" y2="125" stroke="#9db3b6"/><line x1="160" y1="15" x2="160" y2="130" stroke="#9db3b6"/><line x1="20" y1="25" x2="300" y2="25" stroke="#d9e7e8" stroke-dasharray="4 4"/><path d="M20 124.3 C 100 123, 125 115, 140 100 S 155 76, 160 75 S 175 55, 185 45 S 220 27, 300 25.7" fill="none" stroke="#0e7480" stroke-width="2.5"/><text x="296" y="140" text-anchor="end" fill="#5f7579">z</text><text x="166" y="22" fill="#5f7579">1</text><text x="166" y="72" fill="#5f7579">0.5</text><text x="166" y="122" fill="#5f7579">0</text></svg>',caption:'Big negative z → close to 0. z = 0 → exactly 0.5. Big positive z → close to 1.'},
  {p:h`Its derivative is neat, and you’ll need it later: $\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$.`},
  {warn:'Written directly, <code>1 / (1 + np.exp(-z))</code> overflows for very negative <i>z</i> (eg <code>np.exp(1000)</code> is too big for a float). The answer still comes out as 0, but with an overflow warning. A stable version only ever calls <code>exp</code> on a negative number:'},
  {code:py`
e = np.exp(-np.abs(z))                         # always between 0 and 1
np.where(z >= 0, 1 / (1 + e), e / (1 + e))     # same maths, rearranged for z < 0`},
  {tip:h`For $z < 0$, multiplying top and bottom of $\frac{1}{1+e^{-z}}$ by $e^{z}$ gives $\frac{e^{z}}{1 + e^{z}}$, which is the second branch.`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>sigmoid(z)</code> works on numbers and whole arrays and never overflows, even for <code>z = ±1000</code>.</li><li><code>predict_proba(X, w, b)</code> returns the probability for each row of <code>X</code>: the sigmoid of <code>X @ w + b</code>.</li></ul>',
 starter:py`
import numpy as np


def sigmoid(z):
    raise NotImplementedError


def predict_proba(X, w, b):
    raise NotImplementedError
`,
 tests:py`
t.check("sigmoid(0)", lambda: float(sigmoid(np.array(0.0))), 0.5)
t.check("sigmoid([-2, 0, 2])", lambda: sigmoid(np.array([-2.0, 0.0, 2.0])), 1 / (1 + np.exp(-np.array([-2.0, 0.0, 2.0]))))
t.check("predict_proba(example)", lambda: predict_proba(np.array([[1.0, 2.0], [0.0, -1.0]]), np.array([0.5, -0.25]), 0.1), 1 / (1 + np.exp(-np.array([0.1, 0.35]))))
def _no_overflow():
    with np.errstate(over="raise"):
        return sigmoid(np.array([-1000.0, 1000.0]))
t.check("sigmoid([-1000, 1000]) without overflowing", _no_overflow, np.array([0.0, 1.0]), hidden=True)
z = np.linspace(-30, 30, 61)
t.check("sigmoid on -30 to 30", lambda: sigmoid(z), 1 / (1 + np.exp(-z)), hidden=True)
t.check("sigmoid keeps 2D shapes", lambda: sigmoid(np.zeros((3, 4))).shape, (3, 4), hidden=True)`,
 hints:['Use the two-line stable version from “The idea”.','<code>predict_proba</code> is <code>sigmoid(X @ w + b)</code>.'],
 solution:py`
import numpy as np


def sigmoid(z):
    e = np.exp(-np.abs(z))
    return np.where(z >= 0, 1 / (1 + e), e / (1 + e))


def predict_proba(X, w, b):
    return sigmoid(X @ w + b)
`},

{id:'log-loss',unit:'classification',title:'Measuring probability: cross-entropy',topics:['binary cross-entropy','log loss','clipping'],
 learn:[
  {p:'How should we score a predicted probability $p$ against the true label $y$ (0 or 1)? The standard loss is <b>binary cross-entropy</b>, also called log loss:'},
  {math:h`L = -\frac{1}{n}\sum_i \Big[y_i \log p_i + (1 - y_i)\log(1 - p_i)\Big]`},
  {p:h`Only one of the two terms is “switched on” for each example. If $y = 1$ the loss is $-\log p$; if $y = 0$ it’s $-\log(1 - p)$. In both cases it’s minus the log of the probability the model gave to the <b>right answer</b>.`},
  {table:[['Probability given to the right answer','Loss −log p'],['0.99','0.01'],['0.9','0.11'],['0.5','0.69'],['0.1','2.30'],['0.001','6.91']]},
  {p:'Confident and right costs almost nothing; confident and wrong costs a lot. That’s exactly the behaviour we want, and it’s why cross-entropy works better than mean squared error for classification.'},
  {warn:h`<code>np.log(0)</code> is <code>-inf</code>. Clip probabilities into $[\epsilon, 1 - \epsilon]$ with a tiny $\epsilon$ such as $10^{-12}$ before taking logs.`},
  {tip:'The same idea with many classes is <b>categorical cross-entropy</b>, the loss used to train every large language model.'}
 ],
 task:'<p>Write <code>binary_cross_entropy(y, p)</code>, the mean binary cross-entropy for arrays of labels <code>y</code> (0 or 1) and probabilities <code>p</code>. Clip <code>p</code> to <code>[1e-12, 1 - 1e-12]</code> first.</p>',
 starter:py`
import numpy as np


def binary_cross_entropy(y, p):
    raise NotImplementedError
`,
 tests:py`
t.check("y=[1, 0], p=[0.9, 0.2]", lambda: binary_cross_entropy(np.array([1, 0]), np.array([0.9, 0.2])), -(np.log(0.9) + np.log(0.8)) / 2)
t.check("p = 0.5 everywhere gives log 2", lambda: binary_cross_entropy(np.array([0, 1, 1, 0]), np.full(4, 0.5)), np.log(2))
t.that("a perfectly wrong prediction gives a large but finite loss", lambda: 20 < binary_cross_entropy(np.array([1.0]), np.array([0.0])) < 30, "about 27.6", lambda: binary_cross_entropy(np.array([1.0]), np.array([0.0])), hidden=True)
t.check("a perfect prediction gives (almost) 0", lambda: binary_cross_entropy(np.array([1.0, 0.0]), np.array([1.0, 0.0])), 0.0, tol=1e-9, hidden=True)
rng = np.random.default_rng(0)
y = rng.integers(0, 2, 100)
p = rng.uniform(0.01, 0.99, 100)
t.check("random labels and probabilities", lambda: binary_cross_entropy(y, p), float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()), hidden=True)`,
 hints:['<code>p = np.clip(p, 1e-12, 1 - 1e-12)</code>','<code>return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()</code>'],
 solution:py`
import numpy as np


def binary_cross_entropy(y, p):
    p = np.clip(p, 1e-12, 1 - 1e-12)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()
`},

{id:'logistic-regression',unit:'classification',title:'Logistic regression',topics:['gradient','training','threshold'],
 learn:[
  {p:'<b>Logistic regression</b> is linear regression passed through a sigmoid and trained with cross-entropy. Despite the name, it’s a <b>classifier</b>.'},
  {math:h`p = \sigma(\mathbf{w}\cdot\mathbf{x} + b)`},
  {p:'Something lovely happens when you differentiate the cross-entropy loss through the sigmoid: the messy terms cancel and the gradient has exactly the same shape as linear regression’s:'},
  {math:h`\nabla_{\mathbf{w}} L = \frac{1}{n}X^{\mathsf{T}}(\mathbf{p} - \mathbf{y}) \qquad \frac{\partial L}{\partial b} = \frac{1}{n}\sum_i (p_i - y_i)`},
  {p:h`To turn probabilities into decisions, use a <b>threshold</b>: predict 1 when $p \ge 0.5$. Raising the threshold trades recall for precision.`},
  {code:py`
from lab import data
X, y = data.students(300)          # hours revised, hours slept → passed?
X = (X - X.mean(axis=0)) / X.std(axis=0)`},
  {tip:'After training, each weight tells you how much its feature pushes towards “yes”. Positive weights raise the probability; bigger magnitudes matter more (when the features are standardised).'}
 ],
 task:'<p><code>sigmoid</code> is provided. Write three functions.</p><ul><li><code>gradients(X, y, w, b)</code> returns <code>(dw, db)</code> for the cross-entropy loss.</li><li><code>train_logistic(X, y, learning_rate, steps)</code> starts from zeros and returns <code>(w, b)</code>.</li><li><code>predict(X, w, b, threshold=0.5)</code> returns an array of 0s and 1s.</li></ul><p>On the standardised students data, train on 200 students and test on the other 100. You should get over 80% right.</p>',
 starter:py`
import numpy as np
from lab import data
` + SIGMOID + py`

def gradients(X, y, w, b):
    raise NotImplementedError


def train_logistic(X, y, learning_rate, steps):
    raise NotImplementedError


def predict(X, w, b, threshold=0.5):
    raise NotImplementedError


X, y = data.students(300)
X = (X - X.mean(axis=0)) / X.std(axis=0)
# w, b = train_logistic(X[:200], y[:200], 0.5, 1000)
# print("test accuracy:", (predict(X[200:], w, b) == y[200:]).mean())
`,
 tests:py`
X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
y = np.array([1, 0, 1])
t.check("gradients at zero weights", lambda: gradients(X, y, np.zeros(2), 0.0), (X.T @ (0.5 - y) / 3, (0.5 - y).mean()))
t.check("predict with a threshold of 0.5", lambda: predict(X, np.array([2.0, -2.0]), 0.0), np.array([1, 0, 1]))
t.check("predict with a threshold of 0.9", lambda: predict(X, np.array([2.0, -2.0]), 0.0, threshold=0.9), np.array([0, 0, 0]), hidden=True)
from lab import data
Xs, ys = data.students(300)
Xs = (Xs - Xs.mean(axis=0)) / Xs.std(axis=0)
model = None
def _train():
    global model
    model = train_logistic(Xs[:200], ys[:200], 0.5, 1000)
    return (predict(Xs[200:], *model) == ys[200:]).mean()
t.that("over 80% accuracy on 100 unseen students", lambda: _train() > 0.8, "> 0.8", lambda: (predict(Xs[200:], *model) == ys[200:]).mean(), hidden=True)
t.that("revising more raises the chance of passing", lambda: model[0][0] > 0, "a positive weight for hours revised", lambda: model[0], hidden=True)
rng = np.random.default_rng(3)
Xr, yr, wr = rng.normal(size=(20, 3)), rng.integers(0, 2, 20), rng.normal(size=3)
p = 1 / (1 + np.exp(-(Xr @ wr + 0.3)))
t.check("gradients at random weights", lambda: gradients(Xr, yr, wr, 0.3), (Xr.T @ (p - yr) / 20, (p - yr).mean()), hidden=True)`,
 hints:['<code>p = sigmoid(X @ w + b)</code>, then <code>dw = X.T @ (p - y) / len(y)</code> and <code>db = (p - y).mean()</code>.','<code>predict</code>: <code>(sigmoid(X @ w + b) >= threshold).astype(int)</code>.'],
 solution:py`
import numpy as np
from lab import data
` + SIGMOID + py`

def gradients(X, y, w, b):
    p = sigmoid(X @ w + b)
    return X.T @ (p - y) / len(y), (p - y).mean()


def train_logistic(X, y, learning_rate, steps):
    w = np.zeros(X.shape[1])
    b = 0.0
    for _ in range(steps):
        dw, db = gradients(X, y, w, b)
        w = w - learning_rate * dw
        b = b - learning_rate * db
    return w, b


def predict(X, w, b, threshold=0.5):
    return (sigmoid(X @ w + b) >= threshold).astype(int)


X, y = data.students(300)
X = (X - X.mean(axis=0)) / X.std(axis=0)
w, b = train_logistic(X[:200], y[:200], 0.5, 1000)
print("test accuracy:", (predict(X[200:], w, b) == y[200:]).mean())
`},

{id:'decision-boundary',unit:'classification',title:'Decision boundaries and feature engineering',topics:['linear boundary','feature engineering','circles'],
 learn:[
  {p:h`Logistic regression predicts 1 exactly when $\mathbf{w}\cdot\mathbf{x} + b \ge 0$. With two features the boundary $w_1x_1 + w_2x_2 + b = 0$ is a <b>straight line</b>. Rearranged for plotting:`},
  {math:h`x_2 = -\frac{w_1 x_1 + b}{w_2}`},
  {p:'So a linear model can only separate classes with a straight line (or a flat plane, in more dimensions). For data like a small circle inside a big one, no straight line works.'},
  {p:'The fix is <b>feature engineering</b>: add new features made from the old ones. With $x_1^2$ and $x_2^2$ as extra inputs, the boundary $w_3x_1^2 + w_4x_2^2 + b = 0$ can be a circle, and the model is still linear in its weights.'},
  {code:py`
import lab
from lab import data
X, y = data.circles(300, noise=0.08)
lab.scatter(X, y, title="No straight line separates these")`},
  {tip:'Choosing good features by hand used to be most of the work in machine learning. Neural networks learn their own features instead, which is a big part of why they took over.'}
 ],
 task:'<p><code>sigmoid</code> and <code>train_logistic</code> are provided. Write two functions.</p><ul><li><code>boundary_y(x1, w, b)</code> returns the $x_2$ value on the decision boundary for each $x_1$ (two features).</li><li><code>add_quadratic_features(X)</code> turns columns $x_1, x_2$ into five columns: $x_1, x_2, x_1^2, x_2^2, x_1x_2$.</li></ul><p>The tests train on the circles data with your features and need over 95% accuracy (a straight line gets about 55%). Use <code>lab.show_boundary</code> to see the circle it learns.</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + TRAIN_LOGISTIC + py`

def boundary_y(x1, w, b):
    raise NotImplementedError


def add_quadratic_features(X):
    raise NotImplementedError


X, y = data.circles(300, noise=0.08)
# w, b = train_logistic(add_quadratic_features(X), y, 0.5, 2000)
# lab.show_boundary(lambda P: sigmoid(add_quadratic_features(P) @ w + b), X, y)
`,
 tests:py`
t.check("boundary_y([0, 1], w=[1, 2], b=-2)", lambda: boundary_y(np.array([0.0, 1.0]), np.array([1.0, 2.0]), -2.0), np.array([1.0, 0.5]))
t.check("add_quadratic_features([[2, 3]])", lambda: add_quadratic_features(np.array([[2.0, 3.0]])), np.array([[2.0, 3.0, 4.0, 9.0, 6.0]]))
R = np.random.default_rng(0).normal(size=(10, 2))
t.check("add_quadratic_features on 10 rows", lambda: add_quadratic_features(R), np.c_[R, R ** 2, R[:, 0] * R[:, 1]], hidden=True)
from lab import data
Xc, yc = data.circles(300, noise=0.08)
def _accuracy():
    w, b = train_logistic(add_quadratic_features(Xc), yc, 0.5, 2000)
    return (((add_quadratic_features(Xc) @ w + b) >= 0).astype(int) == yc).mean()
t.that("over 95% on the circles with quadratic features", lambda: _accuracy() > 0.95, "> 0.95", _accuracy, hidden=True)
w, b = np.array([0.3, -1.5]), 0.6
xs = np.linspace(-2, 2, 9)
t.check("points from boundary_y are on the boundary", lambda: w[0] * xs + w[1] * boundary_y(xs, w, b) + b, np.zeros(9), tol=1e-9, hidden=True)`,
 hints:['<code>return -(w[0] * x1 + b) / w[1]</code>','<code>np.column_stack([X[:, 0], X[:, 1], X[:, 0] ** 2, X[:, 1] ** 2, X[:, 0] * X[:, 1]])</code>'],
 solution:py`
import numpy as np
from lab import data
import lab
` + TRAIN_LOGISTIC + py`

def boundary_y(x1, w, b):
    return -(w[0] * x1 + b) / w[1]


def add_quadratic_features(X):
    return np.column_stack([X[:, 0], X[:, 1], X[:, 0] ** 2, X[:, 1] ** 2, X[:, 0] * X[:, 1]])


X, y = data.circles(300, noise=0.08)
w, b = train_logistic(add_quadratic_features(X), y, 0.5, 2000)
lab.show_boundary(lambda P: sigmoid(add_quadratic_features(P) @ w + b), X, y, title="A circle, learned by a linear model")
`},

{id:'softmax',unit:'classification',title:'Softmax: many classes',topics:['softmax','logits','numerical stability'],
 learn:[
  {p:'With more than two classes (ten digits, or every word in a vocabulary), the model outputs one score per class. These raw scores are called <b>logits</b>. <b>Softmax</b> turns them into probabilities that are all positive and add up to 1:'},
  {math:h`\text{softmax}(\mathbf{z})_i = \frac{e^{z_i}}{\sum_j e^{z_j}}`},
  {code:py`
z = np.array([2.0, 1.0, 0.1])
e = np.exp(z)
print(e / e.sum())          # [0.659 0.242 0.099]`},
  {p:'Exponentiating makes everything positive and exaggerates differences, so the biggest logit gets the largest share. With two classes, softmax is the same as sigmoid.'},
  {p:'<b>Stability trick:</b> <code>np.exp(1000)</code> overflows. But subtracting the same number from every logit doesn’t change the answer (it cancels between top and bottom), so subtract the <b>largest</b> logit first. Then the biggest exponent is $e^0 = 1$ and nothing can overflow.'},
  {math:h`\frac{e^{z_i - m}}{\sum_j e^{z_j - m}} = \frac{e^{z_i}e^{-m}}{e^{-m}\sum_j e^{z_j}} = \frac{e^{z_i}}{\sum_j e^{z_j}}`},
  {tip:'Make it work along the last axis with <code>axis=-1, keepdims=True</code>. Then the same function handles one row of logits or a whole batch of shape <code>(n, classes)</code>.'}
 ],
 task:'<p>Write <code>softmax(z)</code>. It must work for a 1D array of logits and for a 2D array (softmax of each row), and must not overflow for huge logits.</p><pre>softmax(np.array([2.0, 1.0, 0.1])) → array([0.659, 0.242, 0.099])\nsoftmax(np.array([1000.0, 1000.0])) → array([0.5, 0.5])</pre>',
 starter:py`
import numpy as np


def softmax(z):
    raise NotImplementedError
`,
 tests:py`
t.check("softmax([2, 1, 0.1])", lambda: softmax(np.array([2.0, 1.0, 0.1])), np.exp([2.0, 1.0, 0.1]) / np.exp([2.0, 1.0, 0.1]).sum())
t.check("softmax([1000, 1000])", lambda: softmax(np.array([1000.0, 1000.0])), np.array([0.5, 0.5]))
Z = np.random.default_rng(0).normal(0, 3, (5, 4))
ref = np.exp(Z) / np.exp(Z).sum(axis=1, keepdims=True)
t.check("softmax of each row of a 5x4 array", lambda: softmax(Z), ref, hidden=True)
t.check("rows sum to 1", lambda: softmax(Z).sum(axis=1), np.ones(5), hidden=True)
t.check("softmax([-1000, 0])", lambda: softmax(np.array([-1000.0, 0.0])), np.array([0.0, 1.0]), hidden=True)
t.check("adding a constant changes nothing", lambda: softmax(Z + 50), ref, hidden=True)`,
 hints:['Subtract <code>z.max(axis=-1, keepdims=True)</code> from <code>z</code>.','Then <code>e = np.exp(z)</code> and <code>return e / e.sum(axis=-1, keepdims=True)</code>.'],
 solution:py`
import numpy as np
` + SOFTMAX},

{id:'cross-entropy',unit:'classification',title:'One-hot labels and cross-entropy',topics:['one-hot','cross-entropy','softmax gradient'],
 learn:[
  {p:'To compare a label with a row of probabilities, write the label as a <b>one-hot</b> vector: all zeros except a 1 at the label’s position. With 4 classes, label 2 is $[0, 0, 1, 0]$.'},
  {p:'The <b>cross-entropy</b> loss for one example is minus the log of the probability given to the true class:'},
  {math:h`L = -\log p_{y} = -\sum_k \text{onehot}_k \log p_k`},
  {p:'With NumPy you can pick out the right probability in every row at once using two index arrays, one for the rows and one for the columns:'},
  {code:py`
probs = np.array([[0.7, 0.2, 0.1],
                  [0.1, 0.1, 0.8]])
y = np.array([0, 2])
print(probs[np.arange(2), y])       # [0.7 0.8]: row 0 column 0, row 1 column 2`},
  {p:h`Now the best result in this unit. Combine softmax with cross-entropy and differentiate with respect to the <b>logits</b> $\mathbf{z}$, and almost everything cancels:`},
  {math:h`\frac{\partial L}{\partial \mathbf{z}} = \mathbf{p} - \text{onehot}(y)`},
  {p:'The gradient is simply “what you predicted minus what you should have predicted”. Averaged over a batch of $n$ examples, divide by $n$. This tiny formula is at the end of every classifier and every language model you’ll train.'}
 ],
 task:h`<p><code>softmax</code> is provided. Write three functions.</p><ul><li><code>one_hot(y, n_classes)</code> returns an array of shape <code>(len(y), n_classes)</code>.</li><li><code>cross_entropy(probs, y)</code> returns the mean of $-\log p$ of the true class (clip probabilities below at <code>1e-12</code>).</li><li><code>softmax_ce_gradient(logits, y)</code> returns the gradient of the mean cross-entropy with respect to the logits: <code>(softmax(logits) − one_hot) / n</code>.</li></ul>`,
 starter:py`
import numpy as np
` + SOFTMAX + py`

def one_hot(y, n_classes):
    raise NotImplementedError


def cross_entropy(probs, y):
    raise NotImplementedError


def softmax_ce_gradient(logits, y):
    raise NotImplementedError
`,
 tests:py`
t.check("one_hot([0, 2], 3)", lambda: one_hot(np.array([0, 2]), 3), np.array([[1.0, 0.0, 0.0], [0.0, 0.0, 1.0]]))
probs = np.array([[0.7, 0.2, 0.1], [0.1, 0.1, 0.8]])
t.check("cross_entropy(example)", lambda: cross_entropy(probs, np.array([0, 2])), -(np.log(0.7) + np.log(0.8)) / 2)
rng = np.random.default_rng(1)
Z = rng.normal(size=(6, 5))
yz = rng.integers(0, 5, 6)
def _loss(z):
    p = softmax(z.reshape(6, 5))
    return -np.log(p[np.arange(6), yz]).mean()
def _numerical():
    g = np.zeros(30)
    flat = Z.ravel()
    for i in range(30):
        up, down = flat.copy(), flat.copy()
        up[i] += 1e-6
        down[i] -= 1e-6
        g[i] = (_loss(up) - _loss(down)) / 2e-6
    return g.reshape(6, 5)
t.check("softmax_ce_gradient matches a numerical gradient", lambda: softmax_ce_gradient(Z, yz), _numerical(), tol=1e-5)
t.check("cross_entropy with a zero probability stays finite", lambda: cross_entropy(np.array([[1.0, 0.0]]), np.array([1])), -np.log(1e-12), hidden=True)
t.check("one_hot(..., 10) row sums", lambda: one_hot(np.array([3, 9, 0, 3]), 10).sum(axis=1), np.ones(4), hidden=True)
t.check("one_hot(..., 10) positions", lambda: one_hot(np.array([3, 9, 0, 3]), 10).argmax(axis=1), np.array([3, 9, 0, 3]), hidden=True)
t.check("gradient rows sum to 0", lambda: softmax_ce_gradient(Z, yz).sum(axis=1), np.zeros(6), tol=1e-9, hidden=True)`,
 hints:['<code>np.eye(n_classes)[y]</code> picks rows of the identity matrix: a neat one-hot trick.','<code>p = np.clip(probs[np.arange(len(y)), y], 1e-12, None)</code>, then <code>-np.log(p).mean()</code>.','<code>(softmax(logits) - one_hot(y, logits.shape[1])) / len(y)</code>'],
 solution:py`
import numpy as np
` + SOFTMAX + py`

def one_hot(y, n_classes):
    return np.eye(n_classes)[y]


def cross_entropy(probs, y):
    p = np.clip(probs[np.arange(len(y)), y], 1e-12, None)
    return -np.log(p).mean()


def softmax_ce_gradient(logits, y):
    return (softmax(logits) - one_hot(y, logits.shape[1])) / len(y)
`},

{id:'softmax-regression',unit:'classification',title:'Reading digits with softmax regression',topics:['multi-class','weights as images','digits'],
 learn:[
  {p:'Put it together: a linear model with one weight vector per class, softmax on top, trained with cross-entropy. This is <b>softmax regression</b> (multinomial logistic regression).'},
  {math:h`\mathbf{p} = \text{softmax}(X W + \mathbf{b})`},
  {p:h`For 16 × 16 digit images, $X$ is <code>(n, 256)</code> (flattened pixels), $W$ is <code>(256, 10)</code> and $\mathbf{b}$ has 10 entries. The gradients come straight from the softmax-cross-entropy result, with $G = (P - Y_{\text{onehot}})/n$:`},
  {math:h`\nabla_W L = X^{\mathsf{T}}G \qquad \nabla_{\mathbf{b}} L = \sum_i G_i`},
  {p:'Column $k$ of $W$ has one weight per pixel, so you can <b>draw it as an image</b>. It shows the template the model matches against each digit: bright where ink makes that digit more likely, dark where ink makes it less likely.'},
  {code:py`
images, labels = data.digits(1500)
X = images.reshape(len(images), -1)        # (1500, 256)
lab.show_images(W.T.reshape(10, 16, 16), cols=10, titles=range(10), title="What each class looks for")`}
 ],
 task:'<p><code>softmax</code> is provided. Write two functions.</p><ul><li><code>train_softmax(X, y, n_classes, learning_rate, steps)</code> starts with zero <code>W</code> and <code>b</code>, runs full-batch gradient descent, and returns <code>(W, b)</code>.</li><li><code>predict(X, W, b)</code> returns the most likely class for each row.</li></ul><p>Train on 1000 digits (rate 1.0, 300 steps) and check you get over 78% of 500 unseen digits right. Then show the weights as images.</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + SOFTMAX + py`

def train_softmax(X, y, n_classes, learning_rate, steps):
    raise NotImplementedError


def predict(X, W, b):
    raise NotImplementedError


images, labels = data.digits(1500)
X = images.reshape(len(images), -1)
# W, b = train_softmax(X[:1000], labels[:1000], 10, 1.0, 300)
# print("test accuracy:", (predict(X[1000:], W, b) == labels[1000:]).mean())
# lab.show_images(W.T.reshape(10, 16, 16), cols=10, titles=range(10), title="What each class looks for")
`,
 tests:py`
Xt = np.array([[1.0, 0.0], [0.0, 1.0]])
t.check("predict with hand-made weights", lambda: predict(Xt, np.array([[2.0, 0.0], [0.0, 3.0]]), np.zeros(2)), np.array([0, 1]))
t.check("one step from zeros: W", lambda: train_softmax(Xt, np.array([1, 0]), 2, 0.5, 1)[0], 0.5 * np.array([[-0.25, 0.25], [0.25, -0.25]]))
t.check("one step from zeros: b", lambda: train_softmax(Xt, np.array([1, 1]), 2, 0.5, 1)[1], np.array([-0.25, 0.25]), hidden=True)
from lab import data
images, labels = data.digits(1500)
X = images.reshape(1500, -1)
model = None
def _accuracy():
    global model
    model = train_softmax(X[:1000], labels[:1000], 10, 1.0, 300)
    return (predict(X[1000:], *model) == labels[1000:]).mean()
t.that("over 78% on 500 unseen digits", lambda: _accuracy() > 0.78, "> 0.78", lambda: (predict(X[1000:], *model) == labels[1000:]).mean(), hidden=True)
t.check("W has shape (256, 10)", lambda: model[0].shape, (256, 10), hidden=True)`,
 hints:['Each step: <code>P = softmax(X @ W + b)</code>, <code>G = (P - np.eye(n_classes)[y]) / len(y)</code>.','Then <code>W -= learning_rate * X.T @ G</code> and <code>b -= learning_rate * G.sum(axis=0)</code>. Start with <code>W = np.zeros((X.shape[1], n_classes))</code>.','<code>predict</code>: <code>(X @ W + b).argmax(axis=1)</code>. Softmax doesn’t change which score is biggest.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + SOFTMAX + py`

def train_softmax(X, y, n_classes, learning_rate, steps):
    W = np.zeros((X.shape[1], n_classes))
    b = np.zeros(n_classes)
    Y = np.eye(n_classes)[y]
    for _ in range(steps):
        G = (softmax(X @ W + b) - Y) / len(y)
        W = W - learning_rate * X.T @ G
        b = b - learning_rate * G.sum(axis=0)
    return W, b


def predict(X, W, b):
    return (X @ W + b).argmax(axis=1)


images, labels = data.digits(1500)
X = images.reshape(len(images), -1)
W, b = train_softmax(X[:1000], labels[:1000], 10, 1.0, 300)
print("test accuracy:", (predict(X[1000:], W, b) == labels[1000:]).mean())
lab.show_images(W.T.reshape(10, 16, 16), cols=10, titles=range(10), title="What each class looks for")
`}
);
})();
