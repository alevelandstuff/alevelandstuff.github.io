/* ML Lab — Unit 9: Training deep networks well. */
(function(){
const {py,h}=window.MLContent;

window.ML_LESSONS.push(
{id:'initialisation',unit:'training',title:'Vanishing and exploding signals',topics:['weight scale','He initialisation','deep networks'],
 learn:[
  {p:'Deep networks multiply the signal by a weight matrix at every layer. If each layer shrinks it a little, after 50 layers it has <b>vanished</b>; if each layer grows it a little, it <b>explodes</b>. The gradients going backwards suffer in the same way, and training stalls or blows up.'},
  {p:h`Think of one layer, $z = \sum_{i=1}^{n} w_i x_i$, with random weights of standard deviation $s$. Adding up $n$ independent terms multiplies the variance by $n$, so the signal’s size changes by a factor of about $s\sqrt{n}$ per layer. ReLU then zeroes half of it, halving the variance.`},
  {p:h`To keep the size steady through ReLU layers we need $s^2 \cdot n / 2 = 1$, which gives <b>He initialisation</b>:`},
  {math:h`s = \sqrt{\frac{2}{n_{\text{in}}}}`},
  {p:h`For tanh layers, <b>Xavier (Glorot) initialisation</b> uses $s = \sqrt{\frac{2}{n_{\text{in}} + n_{\text{out}}}}$.`},
  {p:h`A good way to see this is to push random data through a deep stack of layers and track the <b>root-mean-square</b> (RMS) size of the activations after each one: $\sqrt{\text{mean}(x^2)}$.`},
  {code:py`
import lab
lab.plot(activation_rms(0.05, 20, 100, relu, 0), activation_rms(he_std(100), 20, 100, relu, 0),
         labels=["std 0.05", "He"], logy=True, title="Signal size through 20 layers")`}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>he_std(n_in)</code> returns $\sqrt{2 / n_{\text{in}}}$.</li><li><code>activation_rms(weight_std, depth, width, activation, seed)</code>: make <code>rng = np.random.default_rng(seed)</code>, draw an input <code>x = rng.normal(size=(500, width))</code>, then <code>depth</code> times draw <code>W = rng.normal(0, weight_std, (width, width))</code> and set <code>x = activation(x @ W)</code>. Return a list of the RMS of <code>x</code> after each layer.</li></ul>`,
 starter:py`
import numpy as np
import lab

relu = lambda z: np.maximum(z, 0)


def he_std(n_in):
    raise NotImplementedError


def activation_rms(weight_std, depth, width, activation, seed):
    raise NotImplementedError
`,
 tests:py`
relu = lambda z: np.maximum(z, 0)
t.check("he_std(50)", lambda: he_std(50), 0.2)
def _reference(s, depth, width, act, seed):
    rng = np.random.default_rng(seed)
    x = rng.normal(size=(500, width))
    out = []
    for _ in range(depth):
        x = act(x @ rng.normal(0, s, (width, width)))
        out.append(float(np.sqrt((x ** 2).mean())))
    return out
t.check("activation_rms(0.1, 3, 20, relu, seed 0)", lambda: activation_rms(0.1, 3, 20, relu, 0), _reference(0.1, 3, 20, relu, 0))
t.that("std 0.01 makes the signal vanish", lambda: activation_rms(0.01, 10, 100, relu, 1)[-1] < 1e-6, "tiny after 10 layers", hidden=True)
t.that("std 1 makes it explode", lambda: activation_rms(1.0, 10, 100, relu, 1)[-1] > 1e6, "huge after 10 layers", hidden=True)
t.that("He initialisation keeps it steady", lambda: 0.2 < activation_rms(he_std(100), 30, 100, relu, 1)[-1] < 5, "between 0.2 and 5 after 30 layers", lambda: activation_rms(he_std(100), 30, 100, relu, 1)[-1], hidden=True)
t.check("works with tanh too", lambda: activation_rms(0.2, 4, 30, np.tanh, 2), _reference(0.2, 4, 30, np.tanh, 2), hidden=True)`,
 hints:['<code>he_std</code>: <code>np.sqrt(2 / n_in)</code>.','Draw <code>x</code> first, then each <code>W</code> inside the loop, so the random numbers come out in the same order as the tests expect.','RMS: <code>float(np.sqrt((x ** 2).mean()))</code>.'],
 solution:py`
import numpy as np
import lab

relu = lambda z: np.maximum(z, 0)


def he_std(n_in):
    return np.sqrt(2 / n_in)


def activation_rms(weight_std, depth, width, activation, seed):
    rng = np.random.default_rng(seed)
    x = rng.normal(size=(500, width))
    sizes = []
    for _ in range(depth):
        W = rng.normal(0, weight_std, (width, width))
        x = activation(x @ W)
        sizes.append(float(np.sqrt((x ** 2).mean())))
    return sizes


lab.plot(activation_rms(0.05, 20, 100, relu, 0), activation_rms(he_std(100), 20, 100, relu, 0),
         labels=["std 0.05", "He"], logy=True, title="Signal size through 20 layers")
`},

{id:'momentum',unit:'training',title:'Momentum',topics:['velocity','ravines','SGD with momentum'],
 learn:[
  {p:'Loss surfaces often look like long, narrow valleys: steep across, gentle along. Plain gradient descent zig-zags from wall to wall and crawls along the floor.'},
  {p:'<b>Momentum</b> fixes this by keeping a running <b>velocity</b>, like a ball rolling downhill. Each step adds the new gradient to a decayed copy of the old velocity, then moves by the velocity:'},
  {math:h`\mathbf{v} \leftarrow \beta\mathbf{v} + \nabla L \qquad \boldsymbol{\theta} \leftarrow \boldsymbol{\theta} - \eta\,\mathbf{v}`},
  {p:h`Across the valley the gradients keep flipping sign, so they cancel out in $\mathbf{v}$. Along the valley they all point the same way, so they add up and the ball speeds up. $\beta = 0.9$ is the usual choice; $\beta = 0$ is plain gradient descent.`},
  {code:py`
# A long thin bowl: f(x, y) = x² + 25 y²
gradient = lambda p: np.array([2 * p[0], 50 * p[1]])`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>momentum_step(params, grads, velocity, learning_rate, beta)</code> returns <code>(new_params, new_velocity)</code> using the update above.</li><li><code>minimise(gradient, start, learning_rate, beta, steps)</code> starts with zero velocity at <code>start</code> (an array), takes <code>steps</code> momentum steps, and returns the final position.</li></ul><p>On the long thin bowl, momentum should get much closer to the minimum at (0, 0) than plain gradient descent in the same number of steps.</p>',
 starter:py`
import numpy as np


def momentum_step(params, grads, velocity, learning_rate, beta):
    raise NotImplementedError


def minimise(gradient, start, learning_rate, beta, steps):
    raise NotImplementedError


gradient = lambda p: np.array([2 * p[0], 50 * p[1]])
# print(minimise(gradient, np.array([10.0, 1.0]), 0.015, 0.0, 100))
# print(minimise(gradient, np.array([10.0, 1.0]), 0.015, 0.9, 100))
`,
 tests:py`
t.check("one step from zero velocity", lambda: momentum_step(np.array([1.0, 2.0]), np.array([0.5, -1.0]), np.zeros(2), 0.1, 0.9), (np.array([0.95, 2.1]), np.array([0.5, -1.0])))
t.check("a step with existing velocity", lambda: momentum_step(np.array([0.0]), np.array([1.0]), np.array([2.0]), 0.5, 0.9), (np.array([-1.4]), np.array([2.8])))
gradient = lambda p: np.array([2 * p[0], 50 * p[1]])
start = np.array([10.0, 1.0])
t.that("momentum beats plain gradient descent on a long thin bowl", lambda: np.linalg.norm(minimise(gradient, start, 0.015, 0.9, 100)) < np.linalg.norm(minimise(gradient, start, 0.015, 0.0, 100)) / 10, "10 times closer to (0, 0)", lambda: (minimise(gradient, start, 0.015, 0.9, 100), minimise(gradient, start, 0.015, 0.0, 100)), hidden=True)
t.check("beta = 0 is plain gradient descent", lambda: minimise(lambda p: 2 * (p - 3), np.array([0.0]), 0.1, 0.0, 3), np.array([1.464]), hidden=True)`,
 hints:['<code>new_velocity = beta * velocity + grads</code>, then <code>new_params = params - learning_rate * new_velocity</code>.','In <code>minimise</code>, start with <code>velocity = np.zeros_like(start)</code> and call <code>momentum_step</code> in a loop.'],
 solution:py`
import numpy as np


def momentum_step(params, grads, velocity, learning_rate, beta):
    new_velocity = beta * velocity + grads
    return params - learning_rate * new_velocity, new_velocity


def minimise(gradient, start, learning_rate, beta, steps):
    params = start.astype(float)
    velocity = np.zeros_like(params)
    for _ in range(steps):
        params, velocity = momentum_step(params, gradient(params), velocity, learning_rate, beta)
    return params


gradient = lambda p: np.array([2 * p[0], 50 * p[1]])
print("plain:   ", minimise(gradient, np.array([10.0, 1.0]), 0.015, 0.0, 100))
print("momentum:", minimise(gradient, np.array([10.0, 1.0]), 0.015, 0.9, 100))
`},

{id:'adam',unit:'training',title:'Adam',topics:['adaptive learning rates','bias correction'],
 learn:[
  {p:'<b>Adam</b> is the most widely used optimiser in deep learning, including for large language models. It combines momentum with a separate, automatically adjusted step size for every parameter.'},
  {p:h`It keeps two running averages: $\mathbf{m}$, of the gradients (momentum), and $\mathbf{v}$, of the <b>squared</b> gradients (how big they typically are):`},
  {math:h`\mathbf{m} \leftarrow \beta_1\mathbf{m} + (1 - \beta_1)\mathbf{g} \qquad \mathbf{v} \leftarrow \beta_2\mathbf{v} + (1 - \beta_2)\mathbf{g}^2`},
  {p:'Both start at zero, which biases them towards zero for the first few steps, so they’re corrected using the step number $t$ (starting at 1):'},
  {math:h`\hat{\mathbf{m}} = \frac{\mathbf{m}}{1 - \beta_1^t} \qquad \hat{\mathbf{v}} = \frac{\mathbf{v}}{1 - \beta_2^t} \qquad \boldsymbol{\theta} \leftarrow \boldsymbol{\theta} - \eta\,\frac{\hat{\mathbf{m}}}{\sqrt{\hat{\mathbf{v}}} + \epsilon}`},
  {p:h`Dividing by $\sqrt{\hat{\mathbf{v}}}$ means a parameter whose gradients are always tiny still takes decent steps, and one with huge gradients takes careful ones. Every step has a size of roughly $\eta$, whatever the scale of the gradient.`},
  {table:[['Setting','Usual value'],[h`$\eta$ (learning rate)`,'0.001 (often 0.0003 for transformers)'],[h`$\beta_1$`,'0.9'],[h`$\beta_2$`,'0.999'],[h`$\epsilon$`,'$10^{-8}$']]}
 ],
 task:'<p>Write <code>adam_step(params, grads, m, v, t, learning_rate=0.001, beta1=0.9, beta2=0.999, eps=1e-8)</code>, returning <code>(new_params, new_m, new_v)</code>. <code>t</code> is the step number, starting from 1.</p>',
 starter:py`
import numpy as np


def adam_step(params, grads, m, v, t, learning_rate=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
    raise NotImplementedError
`,
 tests:py`
t.check("first step moves each parameter by about the learning rate", lambda: adam_step(np.array([1.0, -1.0]), np.array([0.2, -3.0]), np.zeros(2), np.zeros(2), 1, learning_rate=0.1)[0], np.array([0.9, -0.9]), tol=1e-6)
t.check("first step: m and v", lambda: adam_step(np.array([1.0, -1.0]), np.array([0.2, -3.0]), np.zeros(2), np.zeros(2), 1, learning_rate=0.1)[1:], (np.array([0.02, -0.3]), np.array([0.2 ** 2 * 0.001, 9 * 0.001])))
def _reference(p, g, m, v, t, lr=0.001, b1=0.9, b2=0.999, eps=1e-8):
    m = b1 * m + (1 - b1) * g
    v = b2 * v + (1 - b2) * g * g
    return p - lr * (m / (1 - b1 ** t)) / (np.sqrt(v / (1 - b2 ** t)) + eps), m, v
rng = np.random.default_rng(0)
state = (rng.normal(size=5), rng.normal(size=5), rng.normal(size=5), rng.uniform(0, 1, 5))
t.check("a later step (t = 7) matches", lambda: adam_step(*state, 7, learning_rate=0.01), _reference(*state, 7, lr=0.01), hidden=True)
def _minimise():
    x, m, v = np.array([3.0, -4.0]), np.zeros(2), np.zeros(2)
    for step in range(1, 2001):
        x, m, v = adam_step(x, 2 * x * np.array([1.0, 100.0]), m, v, step, learning_rate=0.05)
    return x
t.check("minimises a badly scaled bowl", _minimise, np.zeros(2), tol=1e-3, hidden=True)`,
 hints:['Update <code>m</code> and <code>v</code> first, then make the corrected copies <code>m_hat = m / (1 - beta1 ** t)</code> and <code>v_hat = v / (1 - beta2 ** t)</code>.','<code>new_params = params - learning_rate * m_hat / (np.sqrt(v_hat) + eps)</code>, and return the uncorrected <code>m</code> and <code>v</code>.'],
 solution:py`
import numpy as np


def adam_step(params, grads, m, v, t, learning_rate=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
    m = beta1 * m + (1 - beta1) * grads
    v = beta2 * v + (1 - beta2) * grads ** 2
    m_hat = m / (1 - beta1 ** t)
    v_hat = v / (1 - beta2 ** t)
    return params - learning_rate * m_hat / (np.sqrt(v_hat) + eps), m, v
`},

{id:'dropout',unit:'training',title:'Dropout',topics:['regularisation','inverted dropout','train vs eval'],
 learn:[
  {p:'Big networks can memorise their training data. <b>Dropout</b> is a simple, surprisingly effective fix: during training, randomly switch off each neuron’s output with probability $p$ (often 0.1–0.5), using a fresh random choice every step.'},
  {p:'No neuron can rely on any particular other neuron being there, so the network learns more robust, spread-out features. It’s a bit like training a huge crowd of smaller networks and averaging them.'},
  {p:h`Switching off a fraction $p$ of the outputs makes the total smaller, so <b>inverted dropout</b> scales the survivors up by $\frac{1}{1-p}$. The expected value of each output then stays the same:`},
  {math:h`\text{out} = x \odot \frac{\text{mask}}{1 - p} \qquad \text{mask}_i = \begin{cases}1 & \text{with probability } 1 - p\\ 0 & \text{with probability } p\end{cases}`},
  {p:'At test time (<b>evaluation mode</b>) dropout does nothing at all: you want the full network and repeatable answers. That’s why layers like this need to know whether they’re training: <code>model.train()</code> and <code>model.eval()</code> in <code>lab.nn</code> and PyTorch.'},
  {p:h`Backwards, the gradient flows only through the neurons that were kept, with the same scaling: $dx = d\text{out} \odot \frac{\text{mask}}{1 - p}$.`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>dropout(x, p, rng, training=True)</code> returns <code>(out, scale)</code>, where <code>scale = (rng.random(x.shape) >= p) / (1 - p)</code> and <code>out = x * scale</code>. When <code>training</code> is <code>False</code>, return <code>x</code> unchanged and a scale of all ones (and don’t use <code>rng</code>).</li><li><code>dropout_backward(d_out, scale)</code> returns the gradient for <code>x</code>.</li></ul>',
 starter:py`
import numpy as np


def dropout(x, p, rng, training=True):
    raise NotImplementedError


def dropout_backward(d_out, scale):
    raise NotImplementedError
`,
 tests:py`
x = np.arange(1.0, 9.0).reshape(2, 4)
r = np.random.default_rng(0)
keep = (r.random(x.shape) >= 0.5) / 0.5
t.check("dropout with p = 0.5 (seed 0)", lambda: dropout(x, 0.5, np.random.default_rng(0))[0], x * keep)
t.check("evaluation mode changes nothing", lambda: dropout(x, 0.5, np.random.default_rng(0), training=False), (x, np.ones_like(x)))
t.check("dropout_backward", lambda: dropout_backward(np.ones((2, 4)), keep), keep, hidden=True)
big = np.ones((400, 500))
t.that("the average output stays about the same", lambda: abs(dropout(big, 0.3, np.random.default_rng(1))[0].mean() - 1) < 0.01, "mean close to 1", hidden=True)
t.that("about 30% of outputs are zero with p = 0.3", lambda: abs((dropout(big, 0.3, np.random.default_rng(2))[0] == 0).mean() - 0.3) < 0.01, "close to 30%", hidden=True)
t.check("p = 0 keeps everything", lambda: dropout(x, 0.0, np.random.default_rng(3))[0], x, hidden=True)`,
 hints:['<code>scale = (rng.random(x.shape) >= p) / (1 - p)</code>, then <code>return x * scale, scale</code>.','In evaluation mode: <code>return x, np.ones_like(x)</code>.','<code>dropout_backward</code> is <code>d_out * scale</code>.'],
 solution:py`
import numpy as np


def dropout(x, p, rng, training=True):
    if not training:
        return x, np.ones_like(x)
    scale = (rng.random(x.shape) >= p) / (1 - p)
    return x * scale, scale


def dropout_backward(d_out, scale):
    return d_out * scale
`},

{id:'normalisation',unit:'training',title:'Batch norm and layer norm',topics:['normalisation','γ and β','transformers use layer norm'],
 learn:[
  {p:h`Keeping activations well scaled helps deep networks train fast and stably. <b>Normalisation layers</b> do it directly: shift and scale values so they have mean 0 and variance 1, then let the network choose its own scale and shift with two learned parameters, $\gamma$ (gain) and $\beta$ (bias):`},
  {math:h`\hat{x} = \frac{x - \mu}{\sqrt{\sigma^2 + \epsilon}} \qquad y = \gamma\,\hat{x} + \beta`},
  {p:h`The two common kinds differ only in <b>which numbers</b> $\mu$ and $\sigma^2$ are computed over, for activations of shape <code>(batch, features)</code>:`},
  {table:[['','Batch norm','Layer norm'],['Averages over','the batch, for each feature (axis 0)','the features, for each example (axis −1)'],['Used in','convolutional networks','transformers and LLMs'],['Depends on the other examples in the batch?','yes','no']]},
  {p:'Layer norm treats each example on its own, which suits language models: it works the same for a batch of one when generating text. You’ll use it in every transformer block later.'},
  {tip:h`$\epsilon$ (eg $10^{-5}$) stops division by zero when the variance is 0. Use NumPy’s <code>var</code>, which divides by $n$.`}
 ],
 task:'<p>Write two functions, each taking a 2D array <code>x</code>, 1D arrays <code>gamma</code> and <code>beta</code> (one value per feature) and <code>eps=1e-5</code>.</p><ul><li><code>batch_norm(x, gamma, beta, eps=1e-5)</code> normalises each column (feature) over the batch.</li><li><code>layer_norm(x, gamma, beta, eps=1e-5)</code> normalises each row (example) over its features.</li></ul>',
 starter:py`
import numpy as np


def batch_norm(x, gamma, beta, eps=1e-5):
    raise NotImplementedError


def layer_norm(x, gamma, beta, eps=1e-5):
    raise NotImplementedError
`,
 tests:py`
x = np.array([[1.0, 10.0, 3.0], [3.0, 30.0, 3.0]])
g, b = np.ones(3), np.zeros(3)
t.check("batch_norm(example)", lambda: batch_norm(x, g, b), (x - x.mean(0)) / np.sqrt(x.var(0) + 1e-5))
t.check("layer_norm(example)", lambda: layer_norm(x, g, b), (x - x.mean(1, keepdims=True)) / np.sqrt(x.var(1, keepdims=True) + 1e-5))
rng = np.random.default_rng(0)
R = rng.normal(5, 3, (64, 8))
gamma, beta = rng.normal(size=8), rng.normal(size=8)
t.check("batch_norm: every column has mean beta", lambda: batch_norm(R, gamma, beta).mean(axis=0), beta, tol=1e-6, hidden=True)
t.check("layer_norm: each row of the normalised part has mean 0 and std 1", lambda: (layer_norm(R, np.ones(8), np.zeros(8)).mean(axis=1), layer_norm(R, np.ones(8), np.zeros(8)).std(axis=1)), (np.zeros(64), np.ones(64)), tol=1e-4, hidden=True)
t.check("layer_norm with gamma and beta", lambda: layer_norm(R, gamma, beta), gamma * (R - R.mean(1, keepdims=True)) / np.sqrt(R.var(1, keepdims=True) + 1e-5) + beta, hidden=True)
t.check("layer_norm of a single example works", lambda: layer_norm(np.array([[2.0, 4.0]]), np.ones(2), np.zeros(2)), np.array([[-1.0, 1.0]]), tol=1e-4, hidden=True)`,
 hints:['Batch norm: <code>mean = x.mean(axis=0)</code>, <code>var = x.var(axis=0)</code>.','Layer norm: the same with <code>axis=-1, keepdims=True</code>, so the results broadcast back over each row.','Finish both with <code>gamma * x_hat + beta</code>.'],
 solution:py`
import numpy as np


def batch_norm(x, gamma, beta, eps=1e-5):
    x_hat = (x - x.mean(axis=0)) / np.sqrt(x.var(axis=0) + eps)
    return gamma * x_hat + beta


def layer_norm(x, gamma, beta, eps=1e-5):
    mean = x.mean(axis=-1, keepdims=True)
    var = x.var(axis=-1, keepdims=True)
    return gamma * (x - mean) / np.sqrt(var + eps) + beta
`},

{id:'lr-schedule',unit:'training',title:'Learning-rate schedules',topics:['warmup','cosine decay'],
 learn:[
  {p:'One fixed learning rate is rarely best for the whole of training. Big models are usually trained with a <b>schedule</b>:'},
  {list:['<b>Warmup</b>: start tiny and rise linearly to the maximum over the first few hundred steps. Early on the weights are random and Adam’s averages are unreliable, so big steps can wreck things.','<b>Cosine decay</b>: then glide smoothly down to a small minimum, following half a cosine wave. Small final steps let the model settle into a good spot instead of bouncing around it.']},
  {p:'For step $s$ (counting from 0), with $W$ warmup steps and $T$ steps in total:'},
  {math:h`\eta(s) = \begin{cases}\eta_{\max}\,\dfrac{s + 1}{W} & s < W \\[2ex] \eta_{\min} + \tfrac{1}{2}(\eta_{\max} - \eta_{\min})\big(1 + \cos(\pi\,p)\big) & s \ge W\end{cases} \qquad p = \frac{s - W}{T - W}`},
  {p:h`Clamp $p$ at 1 so the rate stays at $\eta_{\min}$ if training runs past $T$ steps. This is the schedule used to train most GPT-style models.`},
  {code:py`
import lab
lab.plot([learning_rate_at(s, 0.001, 100, 1000, 0.0001) for s in range(1000)], title="Warmup then cosine decay")`}
 ],
 task:'<p>Write <code>learning_rate_at(step, max_lr, warmup_steps, total_steps, min_lr)</code> following the formula, with $p$ clamped to at most 1.</p>',
 starter:py`
import math
import lab


def learning_rate_at(step, max_lr, warmup_steps, total_steps, min_lr):
    raise NotImplementedError
`,
 tests:py`
import math
t.check("first warmup step", lambda: learning_rate_at(0, 0.01, 10, 100, 0.001), 0.001)
t.check("end of warmup", lambda: learning_rate_at(9, 0.01, 10, 100, 0.001), 0.01)
t.check("start of decay is the max", lambda: learning_rate_at(10, 0.01, 10, 100, 0.001), 0.01)
t.check("halfway through decay", lambda: learning_rate_at(55, 0.01, 10, 100, 0.001), 0.0055, hidden=True)
t.check("end of training", lambda: learning_rate_at(100, 0.01, 10, 100, 0.001), 0.001, hidden=True)
t.check("past the end stays at the minimum", lambda: learning_rate_at(500, 0.01, 10, 100, 0.001), 0.001, hidden=True)
t.check("a quarter of the way through decay", lambda: learning_rate_at(32.5, 0.01, 10, 100, 0.001), 0.001 + 0.5 * 0.009 * (1 + math.cos(math.pi * 0.25)), hidden=True)`,
 hints:['If <code>step < warmup_steps</code>: <code>return max_lr * (step + 1) / warmup_steps</code>.','Otherwise <code>p = min((step - warmup_steps) / (total_steps - warmup_steps), 1.0)</code> and use the cosine formula with <code>math.cos(math.pi * p)</code>.'],
 solution:py`
import math
import lab


def learning_rate_at(step, max_lr, warmup_steps, total_steps, min_lr):
    if step < warmup_steps:
        return max_lr * (step + 1) / warmup_steps
    p = min((step - warmup_steps) / (total_steps - warmup_steps), 1.0)
    return min_lr + 0.5 * (max_lr - min_lr) * (1 + math.cos(math.pi * p))


lab.plot([learning_rate_at(s, 0.001, 100, 1000, 0.0001) for s in range(1000)], title="Warmup then cosine decay")
`},

{id:'clipping-early-stopping',unit:'training',title:'Gradient clipping and early stopping',topics:['global norm','patience','validation loss'],
 learn:[
  {p:'Two more tools you’ll see in almost every training script.'},
  {h:'Gradient clipping'},
  {p:'Now and then one batch produces a huge gradient (common in language models), and a single giant step can undo hours of training. <b>Clipping by global norm</b> measures the size of <i>all</i> the gradients together, and if it’s too big, scales every gradient down by the same factor so their combined size equals the limit:'},
  {math:h`\|g\| = \sqrt{\sum_{\text{all arrays}}\;\sum_{\text{entries}} g^2} \qquad \text{if } \|g\| > c:\; g \leftarrow g\cdot\frac{c}{\|g\|}`},
  {p:'The direction is unchanged; only the step length is capped.'},
  {h:'Early stopping'},
  {p:'Track the loss on a validation set after every epoch. Once it hasn’t improved for <b>patience</b> epochs in a row, stop, and keep the weights from the best epoch. It’s the simplest guard against overfitting.'},
  {code:py`
val_losses = [0.9, 0.7, 0.6, 0.62, 0.61, 0.65, 0.7]
# best at epoch 2; with patience 3, stop at epoch 5 (three epochs without improving)`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>clip_by_global_norm(grads, max_norm)</code>: <code>grads</code> is a list of arrays. Return <code>(clipped, norm)</code>, where <code>norm</code> is the global norm before clipping and <code>clipped</code> is a new list (scaled if <code>norm > max_norm</code>, otherwise unchanged).</li><li><code>early_stopping(val_losses, patience)</code> returns <code>(best_epoch, stop_epoch)</code>. An epoch improves on the best only if its loss is strictly lower. Stop at the first epoch that is <code>patience</code> epochs after the best; if that never happens, <code>stop_epoch</code> is the last epoch.</li></ul>',
 starter:py`
import numpy as np


def clip_by_global_norm(grads, max_norm):
    raise NotImplementedError


def early_stopping(val_losses, patience):
    raise NotImplementedError
`,
 tests:py`
g = [np.array([3.0, 0.0]), np.array([[0.0], [4.0]])]
t.check("global norm of [3, 0] and [[0], [4]]", lambda: clip_by_global_norm(g, 10.0)[1], 5.0)
t.check("clipped to a norm of 1", lambda: clip_by_global_norm(g, 1.0)[0], [np.array([0.6, 0.0]), np.array([[0.0], [0.8]])])
t.check("early_stopping on the example", lambda: early_stopping([0.9, 0.7, 0.6, 0.62, 0.61, 0.65, 0.7], 3), (2, 5))
t.check("no clipping when under the limit", lambda: clip_by_global_norm(g, 5.0)[0], g, hidden=True)
t.that("clip_by_global_norm doesn't change the input arrays", lambda: (clip_by_global_norm(g, 1.0), g[0][0])[1] == 3.0, "inputs unchanged", hidden=True)
t.check("never stops early", lambda: early_stopping([5.0, 4.0, 3.0, 2.0], 2), (3, 3), hidden=True)
t.check("equal isn't an improvement", lambda: early_stopping([1.0, 1.0, 1.0, 0.5], 2), (0, 2), hidden=True)
t.check("patience 1", lambda: early_stopping([3.0, 2.0, 2.5, 1.0], 1), (1, 2), hidden=True)`,
 hints:['<code>norm = float(np.sqrt(sum((g ** 2).sum() for g in grads)))</code>; then <code>scale = max_norm / norm</code> if it’s too big.','For early stopping, loop with <code>enumerate</code>, keeping <code>best_loss</code> and <code>best_epoch</code>; <code>if epoch - best_epoch >= patience: return best_epoch, epoch</code>.'],
 solution:py`
import numpy as np


def clip_by_global_norm(grads, max_norm):
    norm = float(np.sqrt(sum((g ** 2).sum() for g in grads)))
    if norm > max_norm:
        return [g * (max_norm / norm) for g in grads], norm
    return [g.copy() for g in grads], norm


def early_stopping(val_losses, patience):
    best_loss, best_epoch = float("inf"), 0
    for epoch, loss in enumerate(val_losses):
        if loss < best_loss:
            best_loss, best_epoch = loss, epoch
        if epoch - best_epoch >= patience:
            return best_epoch, epoch
    return best_epoch, len(val_losses) - 1
`}
);
})();
