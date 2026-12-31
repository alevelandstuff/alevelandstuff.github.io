/* ML Lab — Unit 7: Neural networks from scratch. */
(function(){
const {py,h}=window.MLContent;

const SOFTMAX=py`
def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)
`;
const INIT=py`
def init_params(n_in, hidden, n_out, rng):
    return {"W1": rng.normal(0, np.sqrt(2 / n_in), (n_in, hidden)), "b1": np.zeros(hidden),
            "W2": rng.normal(0, np.sqrt(2 / hidden), (hidden, n_out)), "b2": np.zeros(n_out)}
`;
const FORWARD=py`
def forward(X, params):
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    return softmax(logits), {"X": X, "z1": z1, "h": h, "logits": logits}
`;
const BACKWARD=py`
def backward(y, params, cache):
    n = len(y)
    d_logits = softmax(cache["logits"])
    d_logits[np.arange(n), y] -= 1
    d_logits /= n
    grads = {"W2": cache["h"].T @ d_logits, "b2": d_logits.sum(axis=0)}
    d_h = d_logits @ params["W2"].T
    d_z1 = d_h * (cache["z1"] > 0)
    grads["W1"] = cache["X"].T @ d_z1
    grads["b1"] = d_z1.sum(axis=0)
    return grads
`;
const TRAIN=py`
def train_mlp(X, y, hidden, n_classes, learning_rate, epochs, batch_size, seed):
    rng = np.random.default_rng(seed)
    params = init_params(X.shape[1], hidden, n_classes, rng)
    losses = []
    for _ in range(epochs):
        order = rng.permutation(len(X))
        for start in range(0, len(X), batch_size):
            batch = order[start:start + batch_size]
            probs, cache = forward(X[batch], params)
            losses.append(-np.log(probs[np.arange(len(batch)), y[batch]]).mean())
            grads = backward(y[batch], params, cache)
            for name in params:
                params[name] -= learning_rate * grads[name]
    return params, losses
`;
const MLP_SVG='<svg viewBox="0 0 360 180" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="11"><g stroke="#b9d2d5" stroke-width="1">'+[40,90,140].map(y1=>[25,65,105,145].map(y2=>'<line x1="60" y1="'+y1+'" x2="180" y2="'+(y2+5)+'"/>').join('')).join('')+[30,70,110,150].map(y1=>[60,120].map(y2=>'<line x1="180" y1="'+y1+'" x2="300" y2="'+y2+'"/>').join('')).join('')+'</g>'+[40,90,140].map(y=>'<circle cx="60" cy="'+y+'" r="13" fill="#e1f2f3" stroke="#0e7480"/>').join('')+[30,70,110,150].map(y=>'<circle cx="180" cy="'+y+'" r="13" fill="#fff8e8" stroke="#d9822b"/>').join('')+[60,120].map(y=>'<circle cx="300" cy="'+y+'" r="13" fill="#f3e3f0" stroke="#86286f"/>').join('')+'<text x="60" y="172" text-anchor="middle" fill="#5f7579">inputs x</text><text x="180" y="172" text-anchor="middle" fill="#5f7579">hidden h = relu(xW₁ + b₁)</text><text x="300" y="172" text-anchor="middle" fill="#5f7579">outputs</text></svg>';

window.ML_LESSONS.push(
{id:'perceptron',unit:'neural',title:'The perceptron: one artificial neuron',topics:['neuron','step function','perceptron rule'],
 learn:[
  {p:'An artificial <b>neuron</b> is loosely inspired by brain cells: it adds up its inputs, each multiplied by a <b>weight</b>, adds a <b>bias</b>, and then “fires” depending on the total. The very first neural network, the <b>perceptron</b> (1958), fires 1 if the total is positive and 0 otherwise:'},
  {math:h`\hat{y} = \begin{cases}1 & \text{if } \mathbf{w}\cdot\mathbf{x} + b > 0\\ 0 & \text{otherwise}\end{cases}`},
  {p:'Its learning rule is beautifully simple. Go through the examples one at a time. When it gets one wrong, nudge the weights towards the right answer:'},
  {math:h`\mathbf{w} \leftarrow \mathbf{w} + \eta\,(y - \hat{y})\,\mathbf{x} \qquad b \leftarrow b + \eta\,(y - \hat{y})`},
  {p:h`If it’s right, $y - \hat{y} = 0$ and nothing changes. If it said 0 but should have said 1, the weights move towards $\mathbf{x}$, making the total bigger next time.`},
  {p:'If a straight line can separate the classes, the perceptron is guaranteed to find one. But famously it can’t learn <b>XOR</b> (“one or the other but not both”), because no straight line separates those points. Fixing that needs <b>layers</b> of neurons, which is where we’re heading.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>perceptron_predict(X, w, b)</code> returns an array of 0s and 1s, one per row.</li><li><code>train_perceptron(X, y, epochs, learning_rate=1.0)</code> starts with all-zero weights and <code>b = 0</code>, and for each epoch goes through the rows <b>in order</b>, applying the perceptron rule to each one. Return <code>(w, b)</code>.</li></ul><p>It should learn AND perfectly, but not XOR.</p>',
 starter:py`
import numpy as np


def perceptron_predict(X, w, b):
    raise NotImplementedError


def train_perceptron(X, y, epochs, learning_rate=1.0):
    raise NotImplementedError


inputs = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
and_labels = np.array([0, 0, 0, 1])
xor_labels = np.array([0, 1, 1, 0])
`,
 tests:py`
inputs = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
t.check("perceptron_predict with w=[1, 1], b=-1.5", lambda: perceptron_predict(inputs, np.array([1.0, 1.0]), -1.5), np.array([0, 0, 0, 1]))
t.check("learns AND", lambda: perceptron_predict(inputs, *train_perceptron(inputs, np.array([0, 0, 0, 1]), 10)), np.array([0, 0, 0, 1]))
t.check("learns OR", lambda: perceptron_predict(inputs, *train_perceptron(inputs, np.array([0, 1, 1, 1]), 10)), np.array([0, 1, 1, 1]), hidden=True)
t.that("can't learn XOR", lambda: (perceptron_predict(inputs, *train_perceptron(inputs, np.array([0, 1, 1, 0]), 50)) != np.array([0, 1, 1, 0])).any(), "at least one mistake", hidden=True)
t.check("one epoch on AND gives w=[1, 1], b=1", lambda: train_perceptron(inputs, np.array([0, 0, 0, 1]), 1), (np.array([1.0, 1.0]), 1.0), hidden=True)
from lab import data
Xb, yb = data.blobs(100, centers=2, spread=0.7, seed=2)
t.check("separates two clusters perfectly", lambda: perceptron_predict(Xb, *train_perceptron(Xb, yb, 20)), yb, hidden=True)`,
 hints:['<code>perceptron_predict</code>: <code>(X @ w + b > 0).astype(int)</code>.','Training: <code>for _ in range(epochs): for x, target in zip(X, y):</code> compute <code>prediction = int(x @ w + b > 0)</code>, then <code>w = w + learning_rate * (target - prediction) * x</code> and the same for <code>b</code>.'],
 solution:py`
import numpy as np


def perceptron_predict(X, w, b):
    return (X @ w + b > 0).astype(int)


def train_perceptron(X, y, epochs, learning_rate=1.0):
    w = np.zeros(X.shape[1])
    b = 0.0
    for _ in range(epochs):
        for x, target in zip(X, y):
            prediction = int(x @ w + b > 0)
            w = w + learning_rate * (target - prediction) * x
            b = b + learning_rate * (target - prediction)
    return w, b


inputs = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
for name, labels in [("AND", np.array([0, 0, 0, 1])), ("XOR", np.array([0, 1, 1, 0]))]:
    w, b = train_perceptron(inputs, labels, 20)
    print(name, perceptron_predict(inputs, w, b), "should be", labels)
`},

{id:'activations',unit:'neural',title:'Activation functions',topics:['ReLU','tanh','why non-linearity'],
 learn:[
  {p:'Modern networks swap the perceptron’s jumpy step function for smooth <b>activation functions</b>, so that gradient descent can work out which way to nudge each weight.'},
  {table:[['Name','Formula','Derivative','Notes'],['ReLU',h`$\max(0, z)$`,'1 if $z > 0$, else 0','The default choice: cheap and works well.'],['tanh',h`$\tanh z$`,h`$1 - \tanh^2 z$`,'Outputs between −1 and 1.'],['sigmoid',h`$\sigma(z) = \frac{1}{1+e^{-z}}$`,h`$\sigma(z)(1 - \sigma(z))$`,'Outputs between 0 and 1.']]},
  {p:h`Why have an activation at all? Without one, a layer is just $\mathbf{x}W + \mathbf{b}$, and two of them in a row collapse into one:`},
  {math:h`(\mathbf{x}W_1 + \mathbf{b}_1)W_2 + \mathbf{b}_2 = \mathbf{x}\underbrace{(W_1W_2)}_{W} + \underbrace{(\mathbf{b}_1W_2 + \mathbf{b}_2)}_{\mathbf{b}}`},
  {p:'However many linear layers you stack, the result is still a single linear model, which can only draw straight boundaries. A non-linear activation between the layers breaks this and lets the network bend its boundaries into any shape.'},
  {code:py`
import lab
z = np.linspace(-4, 4, 100)
lab.plot((z, np.maximum(z, 0)), (z, np.tanh(z)), (z, 1 / (1 + np.exp(-z))), labels=["relu", "tanh", "sigmoid"])`}
 ],
 task:h`<p>Write four functions.</p><ul><li><code>relu(z)</code> and <code>relu_grad(z)</code> (1.0 where $z > 0$, else 0.0).</li><li><code>tanh_grad(z)</code>: the derivative of tanh at $z$.</li><li><code>collapse(W1, b1, W2, b2)</code>: returns the single <code>(W, b)</code> that does the same as the two linear layers in the formula above.</li></ul>`,
 starter:py`
import numpy as np


def relu(z):
    raise NotImplementedError


def relu_grad(z):
    raise NotImplementedError


def tanh_grad(z):
    raise NotImplementedError


def collapse(W1, b1, W2, b2):
    raise NotImplementedError
`,
 tests:py`
z = np.array([-2.0, 0.0, 3.0])
t.check("relu([-2, 0, 3])", lambda: relu(z), np.array([0.0, 0.0, 3.0]))
t.check("relu_grad([-2, 0, 3])", lambda: relu_grad(z), np.array([0.0, 0.0, 1.0]))
t.check("tanh_grad(0)", lambda: float(tanh_grad(np.array(0.0))), 1.0)
zz = np.linspace(-3, 3, 13)
t.check("tanh_grad matches a numerical derivative", lambda: tanh_grad(zz), (np.tanh(zz + 1e-6) - np.tanh(zz - 1e-6)) / 2e-6, tol=1e-6, hidden=True)
rng = np.random.default_rng(0)
W1, b1, W2, b2 = rng.normal(size=(3, 4)), rng.normal(size=4), rng.normal(size=(4, 2)), rng.normal(size=2)
X = rng.normal(size=(5, 3))
def _same_output():
    W, b = collapse(W1, b1, W2, b2)
    return X @ W + b
t.check("collapse gives the same outputs as two layers", _same_output, (X @ W1 + b1) @ W2 + b2, hidden=True)
t.check("collapse: W has shape (3, 2)", lambda: np.shape(collapse(W1, b1, W2, b2)[0]), (3, 2), hidden=True)`,
 hints:['<code>relu_grad</code>: <code>(z > 0).astype(float)</code>.','<code>tanh_grad</code>: <code>1 - np.tanh(z) ** 2</code>.','<code>collapse</code>: <code>return W1 @ W2, b1 @ W2 + b2</code>.'],
 solution:py`
import numpy as np


def relu(z):
    return np.maximum(z, 0)


def relu_grad(z):
    return (z > 0).astype(float)


def tanh_grad(z):
    return 1 - np.tanh(z) ** 2


def collapse(W1, b1, W2, b2):
    return W1 @ W2, b1 @ W2 + b2
`},

{id:'dense-layer',unit:'neural',title:'Layers and weight initialisation',topics:['dense layer','batches','He initialisation'],
 learn:[
  {p:'A <b>dense</b> (fully connected) layer is many neurons side by side, each looking at every input. With a <b>batch</b> of examples as the rows of $X$, the whole layer is one matrix multiplication:'},
  {math:h`Z = XW + \mathbf{b} \qquad X: (n, d_{\text{in}}) \quad W: (d_{\text{in}}, d_{\text{out}}) \quad Z: (n, d_{\text{out}})`},
  {p:h`Column $j$ of $W$ holds neuron $j$’s weights, and $\mathbf{b}$ has one bias per neuron (broadcast over the rows).`},
  {p:'<b>Starting weights matter.</b> If every weight starts at 0, every neuron in a layer computes the same thing and gets the same gradient, so they stay identical forever. Start them at small random values instead. But how small?'},
  {list:['Too big and the outputs grow layer after layer until they explode.','Too small and they shrink towards 0, and so do the gradients.']},
  {p:h`<b>He initialisation</b> is designed for ReLU layers: draw each weight from a normal distribution with standard deviation $\sqrt{2/d_{\text{in}}}$. That keeps the size of the signal roughly steady from layer to layer. Biases start at 0.`},
  {code:py`
rng = np.random.default_rng(0)
W = rng.normal(0, np.sqrt(2 / n_in), size=(n_in, n_out))
b = np.zeros(n_out)`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>init_dense(n_in, n_out, rng)</code> returns <code>(W, b)</code> with He-initialised weights of shape <code>(n_in, n_out)</code> and zero biases.</li><li><code>dense_forward(X, W, b)</code> returns <code>X @ W + b</code>.</li></ul><p>The tests also push data through 10 ReLU layers of your weights and check the signal neither explodes nor vanishes.</p>',
 starter:py`
import numpy as np


def init_dense(n_in, n_out, rng):
    raise NotImplementedError


def dense_forward(X, W, b):
    raise NotImplementedError
`,
 tests:py`
rng = np.random.default_rng(0)
t.check("init_dense(4, 3): shapes", lambda: tuple(a.shape for a in init_dense(4, 3, rng)), ((4, 3), (3,)))
t.check("dense_forward(example)", lambda: dense_forward(np.array([[1.0, 2.0]]), np.array([[1.0, 0.0, -1.0], [0.5, 2.0, 1.0]]), np.array([0.0, 1.0, 2.0])), np.array([[2.0, 5.0, 3.0]]))
t.check("biases start at zero", lambda: init_dense(50, 20, np.random.default_rng(1))[1], np.zeros(20), hidden=True)
t.that("weights have standard deviation about sqrt(2 / n_in)", lambda: abs(init_dense(400, 300, np.random.default_rng(2))[0].std() - np.sqrt(2 / 400)) < 0.005, "close to 0.0707", lambda: init_dense(400, 300, np.random.default_rng(2))[0].std(), hidden=True)
def _deep_signal():
    r = np.random.default_rng(3)
    x = r.normal(size=(200, 100))
    for _ in range(10):
        W, b = init_dense(100, 100, r)
        x = np.maximum(dense_forward(x, W, b), 0)
    return float(np.sqrt((x ** 2).mean()))
t.that("after 10 ReLU layers the signal is still a sensible size", lambda: 0.3 < _deep_signal() < 3, "root-mean-square between 0.3 and 3", _deep_signal, hidden=True)
t.that("weights are random, not all equal", lambda: init_dense(5, 5, np.random.default_rng(4))[0].std() > 0, "different values", hidden=True)`,
 hints:['<code>W = rng.normal(0, np.sqrt(2 / n_in), size=(n_in, n_out))</code>','<code>dense_forward</code> is one line.'],
 solution:py`
import numpy as np


def init_dense(n_in, n_out, rng):
    return rng.normal(0, np.sqrt(2 / n_in), size=(n_in, n_out)), np.zeros(n_out)


def dense_forward(X, W, b):
    return X @ W + b
`},

{id:'forward-pass',unit:'neural',title:'A neural network’s forward pass',topics:['MLP','hidden layer','cache'],
 learn:[
  {p:'A <b>multi-layer perceptron</b> (MLP) chains layers together with activations in between. Ours has one hidden layer:'},
  {svg:MLP_SVG,caption:'Inputs → a hidden layer with ReLU → output logits → softmax probabilities.'},
  {math:h`\begin{aligned} Z_1 &= XW_1 + \mathbf{b}_1 \\ H &= \text{relu}(Z_1) \\ \text{logits} &= HW_2 + \mathbf{b}_2 \\ P &= \text{softmax}(\text{logits}) \end{aligned}`},
  {p:'The hidden layer learns its own <b>features</b>: each hidden neuron becomes a detector for some useful pattern, and the output layer combines them. That’s how it can draw curved boundaries a linear model can’t.'},
  {p:'Keep the parameters together in a dictionary, <code>params = {"W1": …, "b1": …, "W2": …, "b2": …}</code>.'},
  {p:'Training will need the in-between values $Z_1$ and $H$ again when working backwards, so the forward pass also returns them in a <b>cache</b> dictionary. Saving them costs memory but saves recalculating them.'}
 ],
 task:'<p><code>softmax</code> and <code>init_params</code> are provided. Write two functions.</p><ul><li><code>forward(X, params)</code> returns <code>(probs, cache)</code>, where <code>cache</code> is a dictionary with keys <code>"X"</code>, <code>"z1"</code>, <code>"h"</code> and <code>"logits"</code>.</li><li><code>predict(X, params)</code> returns the most likely class for each row.</li></ul>',
 starter:py`
import numpy as np
` + SOFTMAX + `
` + INIT + py`

def forward(X, params):
    raise NotImplementedError


def predict(X, params):
    raise NotImplementedError


params = init_params(2, 8, 3, np.random.default_rng(0))
# probs, cache = forward(np.array([[0.5, -1.0]]), params)
# print(probs, probs.sum())
`,
 tests:py`
params = {"W1": np.array([[1.0, -1.0], [0.5, 2.0]]), "b1": np.array([0.0, 1.0]), "W2": np.array([[1.0, 0.0, 2.0], [0.0, 1.0, -1.0]]), "b2": np.array([0.1, 0.0, 0.0])}
X = np.array([[2.0, 1.0]])
z1 = X @ params["W1"] + params["b1"]
h = np.maximum(z1, 0)
logits = h @ params["W2"] + params["b2"]
t.check("forward: probabilities", lambda: forward(X, params)[0], np.exp(logits) / np.exp(logits).sum())
t.check("forward: cache['h']", lambda: forward(X, params)[1]["h"], h)
t.check("forward: cache['z1'] and cache['logits']", lambda: (forward(X, params)[1]["z1"], forward(X, params)[1]["logits"]), (z1, logits), hidden=True)
p = init_params(4, 16, 5, np.random.default_rng(1))
Xr = np.random.default_rng(2).normal(size=(30, 4))
t.check("probabilities for a batch of 30: shape", lambda: forward(Xr, p)[0].shape, (30, 5), hidden=True)
t.check("each row of probabilities sums to 1", lambda: forward(Xr, p)[0].sum(axis=1), np.ones(30), hidden=True)
t.check("predict on a batch", lambda: predict(Xr, p), (np.maximum(Xr @ p["W1"] + p["b1"], 0) @ p["W2"] + p["b2"]).argmax(axis=1), hidden=True)`,
 hints:['Follow the four lines of maths in order; ReLU is <code>np.maximum(z1, 0)</code>.','<code>return softmax(logits), {"X": X, "z1": z1, "h": h, "logits": logits}</code>','<code>predict</code>: <code>forward(X, params)[0].argmax(axis=1)</code>.'],
 solution:py`
import numpy as np
` + SOFTMAX + `
` + INIT + `
` + FORWARD + py`

def predict(X, params):
    return forward(X, params)[0].argmax(axis=1)


params = init_params(2, 8, 3, np.random.default_rng(0))
probs, cache = forward(np.array([[0.5, -1.0]]), params)
print(probs, probs.sum())
`},

{id:'chain-rule',unit:'neural',title:'The chain rule, by hand',topics:['chain rule','computational graph','gradient check'],
 learn:[
  {p:h`To train a network we need $\frac{\partial L}{\partial w}$ for every weight. The tool is the <b>chain rule</b>: if $L$ depends on $a$, which depends on $z$, which depends on $w$, then the derivatives multiply along the chain:`},
  {math:h`\frac{\partial L}{\partial w} = \frac{\partial L}{\partial a}\cdot\frac{\partial a}{\partial z}\cdot\frac{\partial z}{\partial w}`},
  {p:'Take one sigmoid neuron with a squared-error loss, and break it into simple steps, a <b>computational graph</b>:'},
  {math:h`z = \mathbf{w}\cdot\mathbf{x} + b \;\rightarrow\; a = \sigma(z) \;\rightarrow\; L = (a - y)^2`},
  {p:'Each step has an easy local derivative:'},
  {math:h`\frac{\partial L}{\partial a} = 2(a - y) \qquad \frac{\partial a}{\partial z} = a(1 - a) \qquad \frac{\partial z}{\partial w_j} = x_j \qquad \frac{\partial z}{\partial b} = 1`},
  {p:h`Work <b>backwards</b> from the loss, multiplying as you go. First $\delta = \frac{\partial L}{\partial z} = 2(a - y)\,a(1 - a)$, then $\frac{\partial L}{\partial \mathbf{w}} = \delta\,\mathbf{x}$ and $\frac{\partial L}{\partial b} = \delta$.`},
  {p:'Going backwards like this, reusing each result for the step before, is <b>backpropagation</b>. Every deep-learning library does exactly this, just with much bigger graphs.'},
  {tip:'Always check hand-derived gradients against a numerical estimate. If they disagree, the maths (or the code) is wrong.'}
 ],
 task:h`<p>Write <code>neuron_gradients(x, y, w, b)</code> for the neuron above, returning <code>(dw, db)</code>: the gradient of $L = (\sigma(\mathbf{w}\cdot\mathbf{x} + b) - y)^2$ for one example, with <code>x</code> and <code>w</code> 1D arrays. Also write <code>neuron_loss(x, y, w, b)</code>; the tests compare your gradient with a numerical one.</p>`,
 starter:py`
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def neuron_loss(x, y, w, b):
    raise NotImplementedError


def neuron_gradients(x, y, w, b):
    raise NotImplementedError
`,
 tests:py`
x, w = np.array([1.0, 2.0]), np.array([0.5, -0.25])
a = 1 / (1 + np.exp(-(x @ w + 0.0)))
t.check("neuron_loss(example)", lambda: neuron_loss(x, 1.0, w, 0.0), (a - 1.0) ** 2)
delta = 2 * (a - 1.0) * a * (1 - a)
t.check("neuron_gradients(example)", lambda: neuron_gradients(x, 1.0, w, 0.0), (delta * x, delta))
rng = np.random.default_rng(0)
for trial in range(3):
    xr, wr, br, yr = rng.normal(size=4), rng.normal(size=4), float(rng.normal()), float(rng.integers(0, 2))
    def _numerical(xr=xr, wr=wr, br=br, yr=yr):
        L = lambda w_, b_: (1 / (1 + np.exp(-(xr @ w_ + b_))) - yr) ** 2
        dw = np.array([(L(wr + e, br) - L(wr - e, br)) / 2e-6 for e in np.eye(4) * 1e-6])
        return dw, (L(wr, br + 1e-6) - L(wr, br - 1e-6)) / 2e-6
    t.check(f"matches a numerical gradient (random test {trial + 1})", lambda xr=xr, wr=wr, br=br, yr=yr: neuron_gradients(xr, yr, wr, br), _numerical(), tol=1e-5, hidden=True)`,
 hints:['<code>a = sigmoid(x @ w + b)</code>; the loss is <code>(a - y) ** 2</code>.','<code>delta = 2 * (a - y) * a * (1 - a)</code>, then <code>return delta * x, delta</code>.'],
 solution:py`
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def neuron_loss(x, y, w, b):
    return (sigmoid(x @ w + b) - y) ** 2


def neuron_gradients(x, y, w, b):
    a = sigmoid(x @ w + b)
    delta = 2 * (a - y) * a * (1 - a)
    return delta * x, delta
`},

{id:'dense-backward',unit:'neural',title:'Backpropagation through a layer',topics:['dW = Xᵀ dZ','dX = dZ Wᵀ','ReLU backward'],
 learn:[
  {p:h`Now the same idea for a whole layer, $Z = XW + \mathbf{b}$. Suppose the layers above have already worked out $dZ = \frac{\partial L}{\partial Z}$, which has the same shape as $Z$. Then:`},
  {math:h`dW = X^{\mathsf{T}}dZ \qquad d\mathbf{b} = \sum_{\text{rows}} dZ \qquad dX = dZ\,W^{\mathsf{T}}`},
  {p:h`You don’t need to memorise these: <b>check the shapes</b>. $dW$ must have the same shape as $W$, which is $(d_{\text{in}}, d_{\text{out}})$. The only way to get that from $X$ $(n, d_{\text{in}})$ and $dZ$ $(n, d_{\text{out}})$ is $X^{\mathsf{T}}dZ$. Likewise $dX$ must match $X$, so it’s $dZ\,W^{\mathsf{T}}$.`},
  {p:'$dW$ sums the contributions from every example in the batch, and the bias gradient sums $dZ$ down the rows because the bias was broadcast to every row.'},
  {p:'$dX$ is passed down to the layer below, so it can do the same thing. That’s how the gradient flows through the whole network.'},
  {p:h`Through a ReLU, $H = \max(0, Z)$, the gradient passes straight through where $Z > 0$ and is blocked where it isn’t:`},
  {math:h`dZ = dH \odot \mathbb{1}[Z > 0]`},
  {p:h`$\odot$ means element-wise multiplication (<code>*</code> in NumPy).`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>dense_backward(dZ, X, W)</code> returns <code>(dX, dW, db)</code>.</li><li><code>relu_backward(dH, Z)</code> returns <code>dZ</code>.</li></ul><p>The tests check them against numerical gradients.</p>',
 starter:py`
import numpy as np


def dense_backward(dZ, X, W):
    raise NotImplementedError


def relu_backward(dH, Z):
    raise NotImplementedError
`,
 tests:py`
X = np.array([[1.0, 2.0], [3.0, -1.0]])
W = np.array([[0.5, -1.0, 2.0], [1.0, 0.0, -0.5]])
dZ = np.array([[1.0, 0.0, -1.0], [0.5, 2.0, 1.0]])
t.check("dense_backward(example)", lambda: dense_backward(dZ, X, W), (dZ @ W.T, X.T @ dZ, dZ.sum(axis=0)))
t.check("relu_backward(example)", lambda: relu_backward(np.array([[1.0, 2.0, 3.0]]), np.array([[-1.0, 0.0, 4.0]])), np.array([[0.0, 0.0, 3.0]]))
rng = np.random.default_rng(1)
Xr, Wr, br, G = rng.normal(size=(5, 3)), rng.normal(size=(3, 4)), rng.normal(size=4), rng.normal(size=(5, 4))
loss = lambda X_, W_, b_: ((X_ @ W_ + b_) * G).sum()       # so dZ = G
def _numerical(which):
    target = {"X": Xr, "W": Wr, "b": br}[which].copy()
    grad = np.zeros_like(target)
    for i in np.ndindex(target.shape):
        args = {"X": Xr, "W": Wr, "b": br}
        up, down = target.copy(), target.copy()
        up[i] += 1e-6
        down[i] -= 1e-6
        a1 = dict(args); a1[which] = up
        a2 = dict(args); a2[which] = down
        grad[i] = (loss(a1["X"], a1["W"], a1["b"]) - loss(a2["X"], a2["W"], a2["b"])) / 2e-6
    return grad
t.check("dX matches a numerical gradient", lambda: dense_backward(G, Xr, Wr)[0], _numerical("X"), tol=1e-5, hidden=True)
t.check("dW matches a numerical gradient", lambda: dense_backward(G, Xr, Wr)[1], _numerical("W"), tol=1e-5, hidden=True)
t.check("db matches a numerical gradient", lambda: dense_backward(G, Xr, Wr)[2], _numerical("b"), tol=1e-5, hidden=True)
Zr, Hr = rng.normal(size=(4, 6)), rng.normal(size=(4, 6))
t.check("relu_backward on random values", lambda: relu_backward(Hr, Zr), Hr * (Zr > 0), hidden=True)`,
 hints:['<code>return dZ @ W.T, X.T @ dZ, dZ.sum(axis=0)</code>','<code>return dH * (Z > 0)</code>'],
 solution:py`
import numpy as np


def dense_backward(dZ, X, W):
    return dZ @ W.T, X.T @ dZ, dZ.sum(axis=0)


def relu_backward(dH, Z):
    return dH * (Z > 0)
`},

{id:'backprop',unit:'neural',title:'Backpropagation through the whole network',topics:['backward pass','gradient check','softmax + cross-entropy'],
 learn:[
  {p:'Time to put the pieces together and backpropagate through the full network from the forward-pass lesson, with a cross-entropy loss averaged over the batch. Work from the top down:'},
  {steps:[h`<b>Logits</b>: from the softmax and cross-entropy result, $d\,\text{logits} = (P - Y_{\text{onehot}}) / n$.`,h`<b>Output layer</b>: $dW_2 = H^{\mathsf{T}}\,d\,\text{logits}$, $\;d\mathbf{b}_2 = \sum d\,\text{logits}$, $\;dH = d\,\text{logits}\;W_2^{\mathsf{T}}$.`,h`<b>ReLU</b>: $dZ_1 = dH \odot \mathbb{1}[Z_1 > 0]$.`,h`<b>Hidden layer</b>: $dW_1 = X^{\mathsf{T}}dZ_1$, $\;d\mathbf{b}_1 = \sum dZ_1$.`]},
  {p:'That’s all of backpropagation for this network: four short steps, each one using the values saved in the cache.'},
  {code:py`
d_logits = softmax(cache["logits"])
d_logits[np.arange(n), y] -= 1      # subtract the one-hot without building it
d_logits /= n`},
  {tip:'If training doesn’t work later, a gradient check here is the first thing to try.'}
 ],
 task:'<p><code>softmax</code>, <code>init_params</code> and <code>forward</code> are provided. Write <code>backward(y, params, cache)</code>, returning a dictionary of gradients with the same keys as <code>params</code>: <code>"W1"</code>, <code>"b1"</code>, <code>"W2"</code>, <code>"b2"</code>. Each must match the shape of its parameter.</p>',
 starter:py`
import numpy as np
` + SOFTMAX + `
` + INIT + `
` + FORWARD + py`

def backward(y, params, cache):
    raise NotImplementedError
`,
 tests:py`
rng = np.random.default_rng(0)
params = init_params(3, 5, 4, rng)
X = rng.normal(size=(6, 3))
y = rng.integers(0, 4, 6)
def _loss(p):
    probs = forward(X, p)[0]
    return -np.log(probs[np.arange(6), y]).mean()
def _numerical(name):
    grad = np.zeros_like(params[name])
    for i in np.ndindex(grad.shape):
        old = params[name][i]
        params[name][i] = old + 1e-6
        up = _loss(params)
        params[name][i] = old - 1e-6
        down = _loss(params)
        params[name][i] = old
        grad[i] = (up - down) / 2e-6
    return grad
grads = None
def _grads(name):
    global grads
    grads = backward(y, params, forward(X, params)[1])
    return grads[name]
t.check("dW2 matches a numerical gradient", lambda: _grads("W2"), _numerical("W2"), tol=1e-5)
t.check("db2 matches a numerical gradient", lambda: _grads("b2"), _numerical("b2"), tol=1e-5)
t.check("dW1 matches a numerical gradient", lambda: _grads("W1"), _numerical("W1"), tol=1e-5, hidden=True)
t.check("db1 matches a numerical gradient", lambda: _grads("b1"), _numerical("b1"), tol=1e-5, hidden=True)
t.check("backward returns the four gradients", lambda: sorted(backward(y, params, forward(X, params)[1]).keys()), ["W1", "W2", "b1", "b2"], hidden=True)`,
 hints:['Start with <code>d_logits</code> as in “The idea”. Use <code>cache["h"]</code>, <code>cache["z1"]</code> and <code>cache["X"]</code>.','<code>grads["W2"] = cache["h"].T @ d_logits</code>, <code>grads["b2"] = d_logits.sum(axis=0)</code>, <code>d_h = d_logits @ params["W2"].T</code>.','<code>d_z1 = d_h * (cache["z1"] > 0)</code>, then <code>grads["W1"] = cache["X"].T @ d_z1</code> and <code>grads["b1"] = d_z1.sum(axis=0)</code>.'],
 solution:py`
import numpy as np
` + SOFTMAX + `
` + INIT + `
` + FORWARD + `
` + BACKWARD},

{id:'train-mlp',unit:'neural',title:'Training a network with mini-batches',topics:['mini-batch SGD','epochs','spirals'],
 learn:[
  {p:'Computing the gradient on the whole dataset every step is slow when there are millions of examples. <b>Mini-batch stochastic gradient descent</b> uses a small random batch (say 32 examples) for each step instead. The gradient is noisier, but you take many more steps for the same work, and the noise can even help escape poor solutions.'},
  {steps:['Shuffle the data at the start of each <b>epoch</b> (one pass through all of it).','Cut it into batches.',h`For each batch: forward, loss, backward, update every parameter with $\theta \leftarrow \theta - \eta\,\nabla_\theta L$.`]},
  {code:py`
for epoch in range(epochs):
    order = rng.permutation(len(X))
    for start in range(0, len(X), batch_size):
        batch = order[start:start + batch_size]
        ...`},
  {p:'The spirals dataset is the test: three arms wound round each other. A linear model is hopeless on it, but a network with a hidden layer can learn the swirls.'},
  {tip:'Plot the losses. A noisy curve that trends downwards is normal for mini-batches.'}
 ],
 task:'<p><code>softmax</code>, <code>init_params</code>, <code>forward</code> and <code>backward</code> are provided. Write <code>train_mlp(X, y, hidden, n_classes, learning_rate, epochs, batch_size, seed)</code>:</p><ul><li>make <code>rng = np.random.default_rng(seed)</code> and <code>params = init_params(X.shape[1], hidden, n_classes, rng)</code>,</li><li>run the training loop above (shuffle with <code>rng.permutation</code> at the start of every epoch), recording the mean cross-entropy loss of every batch,</li><li>return <code>(params, losses)</code>.</li></ul><p>On the spirals (hidden 64, rate 0.5, 200 epochs, batch size 32) it should get over 95% of the training points right. Look at the boundary it learns!</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + SOFTMAX + `
` + INIT + `
` + FORWARD + `
` + BACKWARD + py`

def train_mlp(X, y, hidden, n_classes, learning_rate, epochs, batch_size, seed):
    raise NotImplementedError


X, y = data.spirals(300)
# params, losses = train_mlp(X, y, 64, 3, 0.5, 200, 32, seed=0)
# lab.plot(losses, title="Loss per batch")
# lab.show_boundary(lambda P: forward(P, params)[0], X, y, title="What the network learned")
`,
 tests:py`
from lab import data
X, y = data.spirals(300)
result = None
def _accuracy():
    global result
    result = train_mlp(X, y, 64, 3, 0.5, 200, 32, seed=0)
    return (forward(X, result[0])[0].argmax(axis=1) == y).mean()
t.that("over 95% of the spiral points right", lambda: _accuracy() > 0.95, "> 0.95", lambda: (forward(X, result[0])[0].argmax(axis=1) == y).mean())
t.check("one loss per batch (10 batches × 200 epochs)", lambda: len(result[1]), 2000)
t.that("the loss falls", lambda: np.mean(result[1][-50:]) < np.mean(result[1][:50]) / 3, "much lower at the end", hidden=True)
t.check("params keep their shapes", lambda: {k: v.shape for k, v in result[0].items()}, {"W1": (2, 64), "b1": (64,), "W2": (64, 3), "b2": (3,)}, hidden=True)
p0 = init_params(2, 4, 3, np.random.default_rng(1))
r0 = np.random.default_rng(1)
init_params(2, 4, 3, r0)
order = r0.permutation(10)
probs, cache = forward(X[:10][order], p0)
g = backward(y[:10][order], p0, cache)
t.check("one batch from the seed's starting weights", lambda: train_mlp(X[:10], y[:10], 4, 3, 0.1, 1, 10, seed=1)[0]["W2"], p0["W2"] - 0.1 * g["W2"], hidden=True)`,
 hints:['Copy the loop from “The idea”. Inside it: <code>probs, cache = forward(X[batch], params)</code>.','Loss for the batch: <code>-np.log(probs[np.arange(len(batch)), y[batch]]).mean()</code>.','Update with <code>for name in params: params[name] -= learning_rate * grads[name]</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + SOFTMAX + `
` + INIT + `
` + FORWARD + `
` + BACKWARD + `
` + TRAIN + py`

X, y = data.spirals(300)
params, losses = train_mlp(X, y, 64, 3, 0.5, 200, 32, seed=0)
lab.plot(losses, title="Loss per batch")
lab.show_boundary(lambda P: forward(P, params)[0], X, y, title="What the network learned")
`},

{id:'mlp-digits',unit:'neural',title:'A network that reads handwriting',topics:['digits','test accuracy','hidden features'],
 learn:[
  {p:'Your softmax regression got about 83% of the digits right. A network with a hidden layer can do much better, because its hidden neurons learn <b>features</b> such as loops, strokes and corners, and the output layer combines them.'},
  {p:'The same <code>train_mlp</code> works unchanged: the input is just wider (256 pixels) and there are 10 classes. Typical settings:'},
  {table:[['Hyperparameter','A good start'],['hidden size','128'],['learning rate','0.2'],['epochs','15'],['batch size','32']]},
  {p:'Each <b>column</b> of $W_1$ holds one hidden neuron’s 256 input weights, so you can draw it as a 16 × 16 image and see what that neuron responds to:'},
  {code:py`
lab.show_images(params["W1"].T[:16].reshape(16, 16, 16), cols=8, title="What 16 hidden neurons look for")`},
  {tip:'Always report accuracy on a <b>test set</b> the network never trained on. Training accuracy can be near 100% even when the network has partly memorised.'}
 ],
 task:'<p>Everything from the last lesson is provided. Write two functions.</p><ul><li><code>accuracy(X, y, params)</code> returns the fraction of rows the network classifies correctly.</li><li><code>train_digits(X_train, y_train)</code> trains a network and returns its <code>params</code> (choose your own settings, or use the table).</li></ul><p>The tests train on the first 1500 digits and need over 90% accuracy on the other 500.</p>',
 timeLimit:120,
 starter:py`
import numpy as np
from lab import data
import lab
` + SOFTMAX + `
` + INIT + `
` + FORWARD + `
` + BACKWARD + `
` + TRAIN + py`

def accuracy(X, y, params):
    raise NotImplementedError


def train_digits(X_train, y_train):
    raise NotImplementedError


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
X_train, y_train, X_test, y_test = X[:1500], labels[:1500], X[1500:], labels[1500:]
# params = train_digits(X_train, y_train)
# print("test accuracy:", accuracy(X_test, y_test, params))
`,
 tests:py`
p = init_params(4, 3, 2, np.random.default_rng(0))
Xs = np.random.default_rng(1).normal(size=(20, 4))
ys = forward(Xs, p)[0].argmax(axis=1)
t.check("accuracy of a model on its own predictions", lambda: accuracy(Xs, ys, p), 1.0)
t.check("accuracy against flipped labels", lambda: accuracy(Xs, 1 - ys, p), 0.0)
from lab import data
images, labels = data.digits(2000)
X = images.reshape(2000, -1)
trained = None
def _test_accuracy():
    global trained
    trained = train_digits(X[:1500], labels[:1500])
    return accuracy(X[1500:], labels[1500:], trained)
t.that("over 90% on 500 unseen digits", lambda: _test_accuracy() > 0.9, "> 0.9", lambda: accuracy(X[1500:], labels[1500:], trained), hidden=True)`,
 hints:['<code>accuracy</code>: <code>(forward(X, params)[0].argmax(axis=1) == y).mean()</code>.','<code>train_digits</code> can be one line: <code>return train_mlp(X_train, y_train, 128, 10, 0.2, 15, 32, seed=0)[0]</code>.'],
 solution:py`
import numpy as np
from lab import data
import lab
` + SOFTMAX + `
` + INIT + `
` + FORWARD + `
` + BACKWARD + `
` + TRAIN + py`

def accuracy(X, y, params):
    return (forward(X, params)[0].argmax(axis=1) == y).mean()


def train_digits(X_train, y_train):
    return train_mlp(X_train, y_train, 128, 10, 0.2, 15, 32, seed=0)[0]


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
X_train, y_train, X_test, y_test = X[:1500], labels[:1500], X[1500:], labels[1500:]
params = train_digits(X_train, y_train)
print("test accuracy:", accuracy(X_test, y_test, params))
lab.show_images(params["W1"].T[:16].reshape(16, 16, 16), cols=8, title="What 16 hidden neurons look for")
`}
);
})();
