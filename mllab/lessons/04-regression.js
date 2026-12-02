/* ML Lab — Unit 4: Linear regression and gradient descent. */
(function(){
const {py,h}=window.MLContent;

const TRAIN_MULTI=py`
def train(X, y, learning_rate, steps):
    """Gradient descent for linear regression. Returns w, b and the loss before each step."""
    w = np.zeros(X.shape[1])
    b = 0.0
    losses = []
    for _ in range(steps):
        error = X @ w + b - y
        losses.append(float((error ** 2).mean()))
        w = w - learning_rate * 2 * X.T @ error / len(y)
        b = b - learning_rate * 2 * error.mean()
    return w, b, losses
`;

window.ML_LESSONS.push(
{id:'line-fit',unit:'regression',title:'A line of best fit',topics:['model','prediction','mean squared error'],
 learn:[
  {p:'<b>Regression</b> predicts a number. The simplest regression model is a straight line with two <b>parameters</b>: a weight (slope) $w$ and a bias (intercept) $b$.'},
  {math:h`\hat{y} = w x + b`},
  {p:h`$\hat{y}$ (“y hat”) is the model’s <b>prediction</b>; $y$ is the true value. To learn, the model needs a single number saying how wrong it is overall: a <b>loss function</b>. For regression the usual choice is the <b>mean squared error</b>:`},
  {math:h`\text{MSE} = \frac{1}{n}\sum_{i=1}^{n} (\hat{y}_i - y_i)^2`},
  {list:['Squaring makes every error positive, so errors above and below the line don’t cancel out.','It punishes big mistakes much more than small ones: an error of 10 costs 100.','It has a smooth slope everywhere, which gradient descent needs.']},
  {p:'Learning means finding the $w$ and $b$ that make the loss as small as possible.'},
  {code:py`
from lab import data
import lab

x, y = data.line(50)
lab.plot((x, y), (x, 2 * x + 1), labels=["data", "guess: y = 2x + 1"])`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>predict(x, w, b)</code> returns <code>w * x + b</code> (it should work on a whole array of <code>x</code> values).</li><li><code>mse(y_true, y_pred)</code> returns the mean squared error as a single number.</li></ul><p>Then try a few values of <code>w</code> and <code>b</code> by hand on <code>data.line()</code> and see how low you can get the loss.</p>',
 starter:py`
import numpy as np
from lab import data


def predict(x, w, b):
    raise NotImplementedError


def mse(y_true, y_pred):
    raise NotImplementedError


x, y = data.line(50)
# Try changing these:
w, b = 1.0, 0.0
# print(mse(y, predict(x, w, b)))
`,
 tests:py`
t.check("predict([0, 1, 2], w=3, b=1)", lambda: predict(np.array([0.0, 1.0, 2.0]), 3, 1), np.array([1.0, 4.0, 7.0]))
t.check("mse([1, 2, 3], [1, 2, 5])", lambda: mse(np.array([1.0, 2.0, 3.0]), np.array([1.0, 2.0, 5.0])), 4 / 3)
t.check("mse of a perfect prediction", lambda: mse(np.array([3.0, -1.0]), np.array([3.0, -1.0])), 0.0, hidden=True)
from lab import data
x, y = data.line(50)
t.check("mse on data.line with w=2, b=1", lambda: mse(y, predict(x, 2.0, 1.0)), float(((2 * x + 1 - y) ** 2).mean()), hidden=True)
t.that("mse returns a single number", lambda: np.ndim(mse(y, predict(x, 1, 0))) == 0, "a scalar, not an array", hidden=True)`,
 hints:['<code>predict</code> is one line: <code>return w * x + b</code>.','<code>return ((y_pred - y_true) ** 2).mean()</code>'],
 solution:py`
import numpy as np
from lab import data


def predict(x, w, b):
    return w * x + b


def mse(y_true, y_pred):
    return ((y_pred - y_true) ** 2).mean()


x, y = data.line(50)
w, b = 2.0, 0.8
print(mse(y, predict(x, w, b)))
`},

{id:'least-squares',unit:'regression',title:'Least squares: the exact answer',topics:['closed form','covariance','R²'],
 learn:[
  {p:'For a straight line, calculus gives the best $w$ and $b$ exactly. Set the derivatives of the MSE to zero and solve, and you get the <b>least-squares</b> line (you may have met this in statistics as the regression line):'},
  {math:h`w = \frac{\sum_i (x_i - \bar{x})(y_i - \bar{y})}{\sum_i (x_i - \bar{x})^2} \qquad b = \bar{y} - w\bar{x}`},
  {p:h`$\bar{x}$ and $\bar{y}$ are the means. The line always passes through the point $(\bar{x}, \bar{y})$.`},
  {p:h`How good is the fit? $R^2$ compares your errors with those of the laziest possible model, one that always predicts the mean $\bar{y}$:`},
  {math:h`R^2 = 1 - \frac{\sum_i (y_i - \hat{y}_i)^2}{\sum_i (y_i - \bar{y})^2}`},
  {p:'$R^2 = 1$ is a perfect fit; $R^2 = 0$ is no better than guessing the mean.'},
  {tip:'Exact formulas like this only exist for simple models. For neural networks there’s no formula, which is why the next lessons build gradient descent. It’s handy to have the exact answer to check gradient descent against, though.'}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>fit_line(x, y)</code> returns the least-squares <code>(w, b)</code> using the formulas.</li><li><code>r_squared(y, y_pred)</code> returns $R^2$.</li></ul>`,
 starter:py`
import numpy as np
from lab import data
import lab


def fit_line(x, y):
    raise NotImplementedError


def r_squared(y, y_pred):
    raise NotImplementedError


x, y = data.line(50)
# w, b = fit_line(x, y)
# lab.plot((x, y), (x, w * x + b), labels=["data", "least squares"])
`,
 tests:py`
t.check("fit_line on points exactly on y = 3x - 2", lambda: fit_line(np.array([0.0, 1.0, 2.0, 5.0]), np.array([-2.0, 1.0, 4.0, 13.0])), (3.0, -2.0))
t.check("r_squared of a perfect fit", lambda: r_squared(np.array([1.0, 2.0, 3.0]), np.array([1.0, 2.0, 3.0])), 1.0)
from lab import data
x, y = data.line(50)
w_ref, b_ref = np.polyfit(x, y, 1)
t.check("fit_line on data.line(50)", lambda: fit_line(x, y), (w_ref, b_ref), hidden=True)
t.check("r_squared of always predicting the mean", lambda: r_squared(y, np.full(50, y.mean())), 0.0, tol=1e-9, hidden=True)
t.check("r_squared of the least-squares line", lambda: r_squared(y, w_ref * x + b_ref), 1 - ((y - w_ref * x - b_ref) ** 2).sum() / ((y - y.mean()) ** 2).sum(), hidden=True)
x2, y2 = data.line(80, slope=-0.5, intercept=10, noise=3, seed=4)
t.check("fit_line on noisier data", lambda: fit_line(x2, y2), tuple(np.polyfit(x2, y2, 1)), hidden=True)`,
 hints:['<code>dx = x - x.mean()</code> and <code>dy = y - y.mean()</code>; then <code>w = (dx * dy).sum() / (dx ** 2).sum()</code>.','<code>1 - ((y - y_pred) ** 2).sum() / ((y - y.mean()) ** 2).sum()</code>'],
 solution:py`
import numpy as np
from lab import data
import lab


def fit_line(x, y):
    dx = x - x.mean()
    dy = y - y.mean()
    w = (dx * dy).sum() / (dx ** 2).sum()
    b = y.mean() - w * x.mean()
    return w, b


def r_squared(y, y_pred):
    return 1 - ((y - y_pred) ** 2).sum() / ((y - y.mean()) ** 2).sum()


x, y = data.line(50)
w, b = fit_line(x, y)
print(f"w = {w:.3f}, b = {b:.3f}, R² = {r_squared(y, w * x + b):.3f}")
lab.plot((x, y), (x, w * x + b), labels=["data", "least squares"])
`},

{id:'derivatives',unit:'regression',title:'Gradients: which way is downhill?',topics:['derivative','partial derivatives','numerical gradient'],
 learn:[
  {p:h`The <b>derivative</b> $f'(x)$ is the slope of $f$ at $x$: how much $f$ changes for a tiny change in $x$. If the slope is positive, decreasing $x$ makes $f$ smaller. That’s the whole idea behind training.`},
  {p:'You can estimate a derivative without any algebra, by nudging $x$ a tiny amount $h$ each way. This <b>central difference</b> is very accurate:'},
  {math:h`f'(x) \approx \frac{f(x + h) - f(x - h)}{2h}`},
  {p:h`A loss usually depends on many parameters. The <b>partial derivative</b> $\frac{\partial L}{\partial w_i}$ is the slope when you change only $w_i$ and keep the rest fixed. Put all of them in a vector and you have the <b>gradient</b> $\nabla L$, which points in the direction where the loss increases fastest.`},
  {math:h`\nabla L = \left(\frac{\partial L}{\partial w_1}, \frac{\partial L}{\partial w_2}, \dots, \frac{\partial L}{\partial w_n}\right)`},
  {p:'Numerical gradients are too slow for training: a model with a million parameters would need two million loss calculations per step. But they’re perfect for <b>checking</b> gradients you’ve worked out by hand. This is called <b>gradient checking</b>, and you’ll use it many times in this course.'},
  {warn:'Make a <b>copy</b> of the parameters before nudging one, or put the original value back afterwards; otherwise your nudges pile up.'}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>numerical_derivative(f, x, h=1e-5)</code> estimates $f'(x)$ with the central difference.</li><li><code>numerical_gradient(f, params, h=1e-5)</code>: <code>params</code> is a 1D NumPy array and <code>f</code> takes such an array and returns a number. Return an array of the same shape holding the estimated partial derivative for each parameter.</li></ul><pre>numerical_derivative(lambda x: x ** 2, 3.0) → ≈ 6.0\nnumerical_gradient(lambda p: p[0] ** 2 + 3 * p[1], np.array([1.0, 5.0])) → ≈ [2., 3.]</pre>`,
 starter:py`
import numpy as np


def numerical_derivative(f, x, h=1e-5):
    raise NotImplementedError


def numerical_gradient(f, params, h=1e-5):
    raise NotImplementedError
`,
 tests:py`
t.check("derivative of x² at 3", lambda: numerical_derivative(lambda x: x ** 2, 3.0), 6.0, tol=1e-6)
t.check("gradient of p0² + 3·p1 at (1, 5)", lambda: numerical_gradient(lambda p: p[0] ** 2 + 3 * p[1], np.array([1.0, 5.0])), np.array([2.0, 3.0]), tol=1e-6)
t.check("derivative of sin at 0", lambda: numerical_derivative(np.sin, 0.0), 1.0, tol=1e-6, hidden=True)
t.check("derivative of exp at 1", lambda: numerical_derivative(np.exp, 1.0), np.e, tol=1e-6, hidden=True)
p = np.array([0.5, -1.0, 2.0])
t.check("gradient of sum of squares", lambda: numerical_gradient(lambda q: (q ** 2).sum(), p), 2 * p, tol=1e-6, hidden=True)
t.that("numerical_gradient leaves params unchanged", lambda: (numerical_gradient(lambda q: q.sum(), p), p)[1].tolist() == [0.5, -1.0, 2.0], "params unchanged", hidden=True)
X = np.random.default_rng(0).normal(size=(10, 3))
yv = np.random.default_rng(1).normal(size=10)
w = np.array([0.1, -0.2, 0.3])
loss = lambda w: ((X @ w - yv) ** 2).mean()
t.check("gradient of an MSE loss", lambda: numerical_gradient(loss, w), 2 * X.T @ (X @ w - yv) / 10, tol=1e-5, hidden=True)`,
 hints:['<code>return (f(x + h) - f(x - h)) / (2 * h)</code>','For each <code>i</code>: copy <code>params</code> twice, add <code>h</code> to element <code>i</code> of one and subtract it from the other, then apply the central difference.'],
 solution:py`
import numpy as np


def numerical_derivative(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)


def numerical_gradient(f, params, h=1e-5):
    gradient = np.zeros_like(params, dtype=float)
    for i in range(len(params)):
        up = params.astype(float).copy()
        down = params.astype(float).copy()
        up[i] += h
        down[i] -= h
        gradient[i] = (f(up) - f(down)) / (2 * h)
    return gradient
`},

{id:'gradient-descent',unit:'regression',title:'Gradient descent',topics:['learning rate','steps','minimum'],
 learn:[
  {p:'<b>Gradient descent</b> finds the minimum of a function by walking downhill. Start somewhere, work out the slope, take a small step the opposite way, and repeat:'},
  {math:h`x \leftarrow x - \eta \, f'(x)`},
  {p:h`$\eta$ (the Greek letter eta) is the <b>learning rate</b>: how big a step to take. Steep slope, big step; flat slope, small step. At the bottom the slope is zero, so the steps shrink to nothing.`},
  {p:h`Try it on $f(x) = (x - 3)^2$, whose minimum is at $x = 3$. Its derivative is $f'(x) = 2(x - 3)$.`},
  {code:py`
x = 0.0
for step in range(5):
    x = x - 0.1 * 2 * (x - 3)
    print(round(x, 4))`,output:'0.6\n1.08\n1.464\n1.7712\n2.017'},
  {list:['Too small a learning rate and it takes forever.','Too big and it overshoots the minimum, bouncing from side to side, or even flies off to infinity.',h`With many parameters it’s exactly the same, using the gradient vector: $\mathbf{w} \leftarrow \mathbf{w} - \eta \nabla L$.`]},
  {p:'This one idea, applied to millions of parameters at once, is how every neural network, including large language models, is trained.'}
 ],
 task:'<p>Write <code>gradient_descent(gradient, start, learning_rate, steps)</code>. <code>gradient</code> is a function that returns the slope at a point. Starting from <code>start</code>, take <code>steps</code> steps and return a list of every position visited: the start first, then the position after each step (so the list has <code>steps + 1</code> items).</p><p>Plot the path for learning rates 0.1, 0.9 and 1.1 and see what happens.</p>',
 starter:py`
import lab


def gradient_descent(gradient, start, learning_rate, steps):
    raise NotImplementedError


slope = lambda x: 2 * (x - 3)      # the derivative of (x - 3) ** 2
# for rate in [0.1, 0.9, 1.1]:
#     lab.plot(gradient_descent(slope, 0.0, rate, 20), title=f"learning rate {rate}")
`,
 tests:py`
slope = lambda x: 2 * (x - 3)
t.check("first steps on (x-3)² from 0 with rate 0.1", lambda: gradient_descent(slope, 0.0, 0.1, 3), [0.0, 0.6, 1.08, 1.464])
t.check("100 steps end very near 3", lambda: gradient_descent(slope, 0.0, 0.1, 100)[-1], 3.0, tol=1e-6)
t.check("list length is steps + 1", lambda: len(gradient_descent(slope, 10.0, 0.2, 7)), 8, hidden=True)
t.that("learning rate 1.1 diverges", lambda: abs(gradient_descent(slope, 0.0, 1.1, 50)[-1] - 3) > 100, "moves away from the minimum", hidden=True)
t.check("rate 0.5 jumps straight to the minimum", lambda: gradient_descent(slope, -7.0, 0.5, 1), [-7.0, 3.0], hidden=True)
t.check("minimum of x⁴ - 3x³ + 2 (at x = 2.25)", lambda: gradient_descent(lambda x: 4 * x ** 3 - 9 * x ** 2, 4.0, 0.01, 2000)[-1], 2.25, tol=1e-4, hidden=True)`,
 hints:['Start with <code>path = [start]</code> and <code>x = start</code>.','In a loop: <code>x = x - learning_rate * gradient(x)</code>, then <code>path.append(x)</code>.'],
 solution:py`
import lab


def gradient_descent(gradient, start, learning_rate, steps):
    x = start
    path = [x]
    for _ in range(steps):
        x = x - learning_rate * gradient(x)
        path.append(x)
    return path


slope = lambda x: 2 * (x - 3)
for rate in [0.1, 0.9, 1.1]:
    lab.plot(gradient_descent(slope, 0.0, rate, 20), title=f"learning rate {rate}")
`},

{id:'train-line',unit:'regression',title:'Training a line with gradient descent',topics:['∂L/∂w','∂L/∂b','training loop'],
 learn:[
  {p:h`Now combine the pieces: use gradient descent to find the line that minimises the MSE. We need the partial derivatives of the loss with respect to each parameter. With $\hat{y}_i = wx_i + b$, the chain rule gives:`},
  {math:h`\frac{\partial L}{\partial w} = \frac{2}{n}\sum_i (\hat{y}_i - y_i)\,x_i \qquad \frac{\partial L}{\partial b} = \frac{2}{n}\sum_i (\hat{y}_i - y_i)`},
  {p:h`Read them like this: each example’s <b>error</b> $(\hat{y}_i - y_i)$ pushes on the parameters. For $w$ the push is scaled by $x_i$, because $w$ matters more for examples with big $x$.`},
  {p:'A <b>training loop</b> repeats four steps:'},
  {steps:['<b>Forward</b>: make predictions with the current parameters.','<b>Loss</b>: measure how wrong they are (and record it, to plot later).','<b>Gradients</b>: work out which way each parameter should move.','<b>Update</b>: move each parameter a small step downhill.']},
  {code:py`
w, b = 0.0, 0.0
for step in range(steps):
    y_pred = w * x + b
    dw, db = gradients(x, y, w, b)
    w -= learning_rate * dw
    b -= learning_rate * db`},
  {tip:'Check your gradient formulas against <code>numerical_gradient</code> from the last-but-one lesson if they don’t seem to work.'}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>gradients(x, y, w, b)</code> returns the tuple <code>(dw, db)</code> of MSE partial derivatives.</li><li><code>train_line(x, y, learning_rate, steps)</code> starts from $w = b = 0$, runs gradient descent, and returns <code>(w, b, losses)</code>, where <code>losses</code> lists the MSE <b>before</b> each update.</li></ul><p>With learning rate 0.02 and 2000 steps on <code>data.line(50)</code> you should get the same line as least squares.</p>`,
 starter:py`
import numpy as np
from lab import data
import lab


def gradients(x, y, w, b):
    raise NotImplementedError


def train_line(x, y, learning_rate, steps):
    raise NotImplementedError


x, y = data.line(50)
# w, b, losses = train_line(x, y, 0.02, 2000)
# lab.plot(losses, title="Loss", logy=True)
`,
 tests:py`
x = np.array([0.0, 1.0, 2.0])
y = np.array([1.0, 3.0, 5.0])
t.check("gradients at w=0, b=0", lambda: gradients(x, y, 0.0, 0.0), (-26 / 3, -6.0))
t.check("gradients at the perfect line (w=2, b=1)", lambda: gradients(x, y, 2.0, 1.0), (0.0, 0.0))
from lab import data
xl, yl = data.line(50)
result = None
def _train():
    global result
    result = train_line(xl, yl, 0.02, 2000)
    return result[0], result[1]
t.check("train_line matches least squares", _train, tuple(np.polyfit(xl, yl, 1)), tol=1e-4, hidden=True)
t.check("losses has one entry per step", lambda: len(result[2]), 2000, hidden=True)
t.check("the first loss is the loss at w = b = 0", lambda: result[2][0], float((yl ** 2).mean()), hidden=True)
t.that("the loss goes down", lambda: result[2][-1] < result[2][0] / 10, "last loss far below the first", hidden=True)`,
 hints:['<code>error = w * x + b - y</code>, then <code>dw = 2 * (error * x).mean()</code> and <code>db = 2 * error.mean()</code>.','In <code>train_line</code>, append <code>((w * x + b - y) ** 2).mean()</code> to <code>losses</code> before updating <code>w</code> and <code>b</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab


def gradients(x, y, w, b):
    error = w * x + b - y
    return 2 * (error * x).mean(), 2 * error.mean()


def train_line(x, y, learning_rate, steps):
    w, b = 0.0, 0.0
    losses = []
    for _ in range(steps):
        losses.append(((w * x + b - y) ** 2).mean())
        dw, db = gradients(x, y, w, b)
        w -= learning_rate * dw
        b -= learning_rate * db
    return w, b, losses


x, y = data.line(50)
w, b, losses = train_line(x, y, 0.02, 2000)
print(f"w = {w:.3f}, b = {b:.3f}")
lab.plot(losses, title="Loss", logy=True)
`},

{id:'multiple-features',unit:'regression',title:'Many features: vectorised regression',topics:['X @ w + b','Xᵀ error','house prices'],
 learn:[
  {p:'Real problems have many features. A house price might depend on its size, bedrooms, age and distance from the centre. The model becomes a weighted sum of all of them, which for a whole dataset is one matrix multiplication:'},
  {math:h`\hat{\mathbf{y}} = X\mathbf{w} + b`},
  {p:h`Here $X$ has shape (n examples, d features) and $\mathbf{w}$ has one weight per feature. The gradients become:`},
  {math:h`\nabla_{\mathbf{w}} L = \frac{2}{n} X^{\mathsf{T}}(\hat{\mathbf{y}} - \mathbf{y}) \qquad \frac{\partial L}{\partial b} = \frac{2}{n}\sum_i (\hat{y}_i - y_i)`},
  {p:h`$X^{\mathsf{T}}(\hat{\mathbf{y}} - \mathbf{y})$ computes $\sum_i (\hat{y}_i - y_i)x_{ij}$ for every feature $j$ at once: exactly the single-feature formula, done for each column. Check the shapes: <code>(d, n) @ (n,)</code> gives <code>(d,)</code>, one number per weight.`},
  {code:py`
from lab import data
X, y = data.houses(200)
print(data.HOUSE_FEATURES)
print(X[:2], y[:2])`},
  {tip:'Standardise the features first (as in the scaling lesson). With raw features measured in very different units, no single learning rate suits every weight.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>predict(X, w, b)</code></li><li><code>gradients(X, y, w, b)</code> returns <code>(dw, db)</code>, where <code>dw</code> has one value per feature.</li><li><code>train(X, y, learning_rate, steps)</code> starts with all-zero weights and <code>b = 0</code>, and returns <code>(w, b, losses)</code> like last lesson.</li></ul><p>On the standardised house data, 500 steps at learning rate 0.1 should match the exact least-squares answer.</p>',
 starter:py`
import numpy as np
from lab import data


def predict(X, w, b):
    raise NotImplementedError


def gradients(X, y, w, b):
    raise NotImplementedError


def train(X, y, learning_rate, steps):
    raise NotImplementedError


X, y = data.houses(200)
X = (X - X.mean(axis=0)) / X.std(axis=0)
# w, b, losses = train(X, y, 0.1, 500)
# print({name: round(float(weight), 1) for name, weight in zip(data.HOUSE_FEATURES, w)}, round(b, 1))
`,
 tests:py`
X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 7.0]])
y = np.array([3.0, 8.0, 13.0])
t.check("predict(example, w=[1, 2], b=0.5)", lambda: predict(X, np.array([1.0, 2.0]), 0.5), np.array([5.5, 11.5, 19.5]))
t.check("gradients at zero weights", lambda: gradients(X, y, np.zeros(2), 0.0), (2 * X.T @ (-y) / 3, 2 * (-y).mean()))
from lab import data
Xh, yh = data.houses(200)
Xh = (Xh - Xh.mean(axis=0)) / Xh.std(axis=0)
exact = np.linalg.lstsq(np.c_[Xh, np.ones(200)], yh, rcond=None)[0]
result = None
def _weights():
    global result
    result = train(Xh, yh, 0.1, 500)
    return result[0]
t.check("trained weights match least squares", _weights, exact[:4], tol=1e-3, hidden=True)
t.check("trained bias matches least squares", lambda: result[1], exact[4], tol=1e-3, hidden=True)
t.check("gradients: dw has one value per feature", lambda: np.shape(gradients(Xh, yh, np.zeros(4), 0.0)[0]), (4,), hidden=True)
t.that("losses fall", lambda: result[2][-1] < result[2][0], "the last loss is lower than the first", hidden=True)`,
 hints:['<code>predict</code>: <code>X @ w + b</code>.','<code>error = predict(X, w, b) - y</code>, <code>dw = 2 * X.T @ error / len(y)</code>, <code>db = 2 * error.mean()</code>.','<code>train</code> is last lesson’s loop with <code>w = np.zeros(X.shape[1])</code>.'],
 solution:py`
import numpy as np
from lab import data


def predict(X, w, b):
    return X @ w + b


def gradients(X, y, w, b):
    error = predict(X, w, b) - y
    return 2 * X.T @ error / len(y), 2 * error.mean()


def train(X, y, learning_rate, steps):
    w = np.zeros(X.shape[1])
    b = 0.0
    losses = []
    for _ in range(steps):
        losses.append(((predict(X, w, b) - y) ** 2).mean())
        dw, db = gradients(X, y, w, b)
        w = w - learning_rate * dw
        b = b - learning_rate * db
    return w, b, losses


X, y = data.houses(200)
X = (X - X.mean(axis=0)) / X.std(axis=0)
w, b, losses = train(X, y, 0.1, 500)
print({name: round(float(weight), 1) for name, weight in zip(data.HOUSE_FEATURES, w)}, round(b, 1))
`},

{id:'learning-rate',unit:'regression',title:'Choosing the learning rate',topics:['divergence','loss curves','log scale'],
 learn:[
  {p:'The learning rate is the most important hyperparameter in deep learning. The loss curve tells you whether you’ve got it right:'},
  {list:['<b>Too small</b>: the loss falls, but painfully slowly.','<b>About right</b>: the loss drops quickly, then levels off.','<b>Too big</b>: the loss jumps around, or grows until it becomes <code>inf</code> or <code>nan</code> (“not a number”). This is <b>divergence</b>.']},
  {p:'Losses often span many orders of magnitude, so plot them on a <b>log scale</b> to see the detail: <code>lab.plot(losses, logy=True)</code>.'},
  {p:'A common way to choose: try rates spread out by factors of 10 (0.001, 0.01, 0.1, 1), keep the best, then refine around it.'},
  {code:py`
import math
print(math.isnan(float("nan")), math.isinf(float("inf")))   # True True
print(np.isfinite([1.0, np.inf, np.nan]))                   # [ True False False]`},
  {tip:'A <code>RuntimeWarning: overflow</code> message while training almost always means the learning rate is too high.'}
 ],
 task:'<p>The <code>train</code> function from last lesson is provided. Write two functions.</p><ul><li><code>diverged(losses)</code> returns <code>True</code> if any loss is not finite (inf or nan), or if the last loss is bigger than the first.</li><li><code>best_learning_rate(X, y, rates, steps)</code> trains once per rate and returns the rate with the lowest final loss, ignoring any that diverged.</li></ul><p>Plot the loss curves for several rates on one chart to compare them.</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + TRAIN_MULTI + py`

def diverged(losses):
    raise NotImplementedError


def best_learning_rate(X, y, rates, steps):
    raise NotImplementedError


X, y = data.houses(200)
X = (X - X.mean(axis=0)) / X.std(axis=0)
# curves = [train(X, y, rate, 100)[2] for rate in [0.001, 0.01, 0.1]]
# lab.plot(*curves, labels=["0.001", "0.01", "0.1"], logy=True)
`,
 tests:py`
t.check("diverged([10, 5, 2])", lambda: diverged([10.0, 5.0, 2.0]), False)
t.check("diverged([10, 50, 2000])", lambda: diverged([10.0, 50.0, 2000.0]), True)
t.check("diverged with a nan", lambda: diverged([10.0, float("nan"), 1.0]), True, hidden=True)
t.check("diverged with an inf", lambda: diverged([10.0, float("inf"), 1.0]), True, hidden=True)
from lab import data
Xh, yh = data.houses(200)
Xh = (Xh - Xh.mean(axis=0)) / Xh.std(axis=0)
import warnings
def _best(rates):
    with warnings.catch_warnings(), np.errstate(all="ignore"):
        warnings.simplefilter("ignore")
        return best_learning_rate(Xh, yh, rates, 100)
t.check("best of [0.001, 0.01, 0.1, 0.5, 1.0] for 100 steps", lambda: _best([0.001, 0.01, 0.1, 0.5, 1.0]), 0.5, hidden=True)
t.check("best of [0.0001, 0.003]", lambda: _best([0.0001, 0.003]), 0.003, hidden=True)`,
 hints:['<code>not np.all(np.isfinite(losses))</code> spots inf and nan. Then compare <code>losses[-1] > losses[0]</code>.','Keep <code>best_rate</code> and <code>best_loss = float("inf")</code>; for each rate, skip it if <code>diverged(losses)</code>, otherwise compare <code>losses[-1]</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + TRAIN_MULTI + py`

def diverged(losses):
    return bool(not np.all(np.isfinite(losses)) or losses[-1] > losses[0])


def best_learning_rate(X, y, rates, steps):
    best_rate, best_loss = None, float("inf")
    for rate in rates:
        losses = train(X, y, rate, steps)[2]
        if not diverged(losses) and losses[-1] < best_loss:
            best_rate, best_loss = rate, losses[-1]
    return best_rate


X, y = data.houses(200)
X = (X - X.mean(axis=0)) / X.std(axis=0)
curves = [train(X, y, rate, 100)[2] for rate in [0.001, 0.01, 0.1]]
lab.plot(*curves, labels=["0.001", "0.01", "0.1"], logy=True, title="Loss for three learning rates")
`},

{id:'polynomial-ridge',unit:'regression',title:'Curves, overfitting and regularisation',topics:['polynomial features','ridge','L2 penalty'],
 learn:[
  {p:h`A linear model can fit curves if you give it curved features. With $x, x^2, x^3, \dots$ as columns, $\hat{y} = w_1x + w_2x^2 + w_3x^3 + b$ is a <b>polynomial</b>, but it’s still linear in the weights, so least squares still works.`},
  {p:'Give it too many powers, though, and it bends itself through every noisy training point: a classic case of <b>overfitting</b>. Its weights become enormous, cancelling each other out to make the wild wiggles.'},
  {p:h`<b>Regularisation</b> discourages that. <b>Ridge regression</b> adds a penalty on the size of the weights to the loss, controlled by $\lambda$:`},
  {math:h`L = \sum_i (\hat{y}_i - y_i)^2 + \lambda \sum_j w_j^2`},
  {p:'Setting the gradient to zero gives an exact solution. With $A$ = the features plus a column of ones for the bias:'},
  {math:h`\begin{pmatrix}\mathbf{w}\\ b\end{pmatrix} = (A^{\mathsf{T}}A + \lambda I')^{-1}A^{\mathsf{T}}\mathbf{y}`},
  {p:h`$I'$ is the identity matrix with a 0 in the bias position: the bias isn’t penalised. In code, don’t calculate the inverse; ask NumPy to <b>solve</b> the equations, which is faster and more accurate:`},
  {code:py`
A = np.concatenate([X, np.ones((len(X), 1))], axis=1)
penalty = lam * np.eye(A.shape[1])
penalty[-1, -1] = 0                      # don't penalise the bias
solution = np.linalg.solve(A.T @ A + penalty, A.T @ y)
w, b = solution[:-1], solution[-1]`},
  {tip:'The same idea in gradient descent is called <b>weight decay</b>: every step, shrink each weight slightly towards zero.'}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>polynomial_features(x, degree)</code> turns a 1D array into an array with columns $x, x^2, \dots, x^{degree}$.</li><li><code>ridge_fit(X, y, lam)</code> returns <code>(w, b)</code> using the formula above.</li></ul><p>The tests fit a degree-9 polynomial to 12 noisy points and check that a little regularisation does much better on new points than none.</p>`,
 starter:py`
import numpy as np
import lab


def polynomial_features(x, degree):
    raise NotImplementedError


def ridge_fit(X, y, lam):
    raise NotImplementedError


rng = np.random.default_rng(1)
x = rng.uniform(0, 1, 12)
y = np.sin(2 * np.pi * x) + rng.normal(0, 0.2, 12)
grid = np.linspace(0, 1, 100)
# for lam in [0.0, 1e-3]:
#     w, b = ridge_fit(polynomial_features(x, 9), y, lam)
#     lab.plot((x, y), (grid, polynomial_features(grid, 9) @ w + b), labels=["data", f"λ = {lam}"])
`,
 tests:py`
t.check("polynomial_features([1, 2, 3], 3)", lambda: polynomial_features(np.array([1.0, 2.0, 3.0]), 3), np.array([[1.0, 1.0, 1.0], [2.0, 4.0, 8.0], [3.0, 9.0, 27.0]]))
X = np.array([[0.0], [1.0], [2.0], [3.0]])
y = np.array([1.0, 3.0, 5.0, 7.0])
t.check("ridge_fit with lam = 0 is least squares", lambda: ridge_fit(X, y, 0.0), (np.array([2.0]), 1.0), tol=1e-8)
rng = np.random.default_rng(1)
x = rng.uniform(0, 1, 12)
yv = np.sin(2 * np.pi * x) + rng.normal(0, 0.2, 12)
xt = rng.uniform(0, 1, 200)
yt = np.sin(2 * np.pi * xt)
def _test_error(lam):
    w, b = ridge_fit(polynomial_features(x, 9), yv, lam)
    return float(((polynomial_features(xt, 9) @ w + b - yt) ** 2).mean())
t.that("λ = 0.001 beats λ = 0 on new points", lambda: _test_error(1e-3) < _test_error(0.0) / 5, "far lower test error", lambda: (_test_error(0.0), _test_error(1e-3)), hidden=True)
t.that("bigger λ gives smaller weights", lambda: np.abs(ridge_fit(polynomial_features(x, 9), yv, 1.0)[0]).sum() < np.abs(ridge_fit(polynomial_features(x, 9), yv, 0.01)[0]).sum(), "sum of |w| shrinks", hidden=True)
Xr = rng.normal(size=(30, 3))
yr = Xr @ np.array([1.0, -2.0, 0.5]) + 4 + rng.normal(0, 0.1, 30)
A = np.c_[Xr, np.ones(30)]
P = np.eye(4) * 2.0
P[-1, -1] = 0
ref = np.linalg.solve(A.T @ A + P, A.T @ yr)
t.check("ridge_fit with lam = 2: weights", lambda: ridge_fit(Xr, yr, 2.0)[0], ref[:3], hidden=True)
t.check("ridge_fit with lam = 2: the bias isn't penalised", lambda: ridge_fit(Xr, yr, 2.0)[1], ref[3], hidden=True)`,
 hints:['<code>np.column_stack([x ** p for p in range(1, degree + 1)])</code>','Follow the code in “The idea” exactly: build <code>A</code>, then <code>penalty</code>, then <code>np.linalg.solve</code>.'],
 solution:py`
import numpy as np
import lab


def polynomial_features(x, degree):
    return np.column_stack([x ** p for p in range(1, degree + 1)])


def ridge_fit(X, y, lam):
    A = np.concatenate([X, np.ones((len(X), 1))], axis=1)
    penalty = lam * np.eye(A.shape[1])
    penalty[-1, -1] = 0
    solution = np.linalg.solve(A.T @ A + penalty, A.T @ y)
    return solution[:-1], solution[-1]


rng = np.random.default_rng(1)
x = rng.uniform(0, 1, 12)
y = np.sin(2 * np.pi * x) + rng.normal(0, 0.2, 12)
grid = np.linspace(0, 1, 100)
for lam in [0.0, 1e-3]:
    w, b = ridge_fit(polynomial_features(x, 9), y, lam)
    lab.plot((x, y), (grid, polynomial_features(grid, 9) @ w + b), labels=["data", f"λ = {lam}"])
`}
);
})();
