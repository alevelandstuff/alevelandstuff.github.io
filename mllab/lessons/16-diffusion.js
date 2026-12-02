/* ML Lab — Unit 16: Diffusion models. */
(function(){
const {py,h}=window.MLContent;

const SCHEDULE=py`
def linear_betas(T, start, end):
    return np.linspace(start, end, T)


def alpha_bars(betas):
    return np.cumprod(1 - betas)
`;
const ADD_NOISE=py`
def add_noise(x0, t, alpha_bar, eps):
    a = alpha_bar[t].reshape(-1, *([1] * (x0.ndim - 1)))
    return np.sqrt(a) * x0 + np.sqrt(1 - a) * eps
`;
const TIME_EMBED=py`
def time_embedding(t, dim):
    half = dim // 2
    freqs = np.exp(-np.log(10000) * np.arange(half) / half)
    args = np.asarray(t)[:, None] * freqs[None, :]
    return np.concatenate([np.sin(args), np.cos(args)], axis=1)
`;
const DENOISER=py`
class Denoiser(nn.Module):
    def __init__(self, size=256, t_dim=32, hidden=256):
        self.t_dim = t_dim
        self.net = nn.Sequential(nn.Linear(size + t_dim, hidden), nn.GELU(),
                                 nn.Linear(hidden, hidden), nn.GELU(),
                                 nn.Linear(hidden, size))

    def forward(self, x_t, t):
        return self.net(nn.concat([x_t, nn.Tensor(time_embedding(t, self.t_dim))], axis=1))
`;
const TRAIN=py`
def diffusion_loss(model, x0, t, eps, alpha_bar):
    x_t = add_noise(x0, t, alpha_bar, eps)
    return nn.mse(model(nn.Tensor(x_t), t), x0)


def train_diffusion(model, X, steps, seed, alpha_bar):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(model.parameters(), lr=0.002)
    T = len(alpha_bar)
    losses = []
    for _ in range(steps):
        x0 = X[rng.integers(0, len(X), 64)]
        t = rng.integers(0, T, 64)
        eps = rng.normal(size=x0.shape)
        loss = diffusion_loss(model, x0, t, eps, alpha_bar)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
    return losses
`;
const SAMPLE=py`
def posterior_step(x_t, t, x0_hat, betas, alpha_bar, z):
    x0_hat = np.clip(x0_hat, -1, 1)
    previous = alpha_bar[t - 1] if t > 0 else 1.0
    mean = (np.sqrt(previous) * betas[t] / (1 - alpha_bar[t]) * x0_hat
            + np.sqrt(1 - betas[t]) * (1 - previous) / (1 - alpha_bar[t]) * x_t)
    if t == 0:
        return mean
    return mean + np.sqrt(betas[t] * (1 - previous) / (1 - alpha_bar[t])) * z


def sample(model, n, betas, alpha_bar, rng, size=256):
    x = rng.normal(size=(n, size))
    for t in range(len(betas) - 1, -1, -1):
        with nn.no_grad():
            x0_hat = model(nn.Tensor(x), np.full(n, t)).data
        x = posterior_step(x, t, x0_hat, betas, alpha_bar, rng.normal(size=x.shape))
    return x
`;
const SETUP=py`
T = 50
betas = linear_betas(T, 1e-4, 0.2)
alpha_bar = alpha_bars(betas)
images, labels = data.digits(2000)
X = images.reshape(len(images), -1) * 2 - 1        # pixels from -1 to 1
`;

window.ML_LESSONS.push(
{id:'noise-schedule',unit:'diffusion',title:'Diffusion: destroying images slowly',topics:['noise schedule','β','ᾱ'],
 learn:[
  {p:'<b>Diffusion models</b> power today’s image generators. The idea is surprisingly simple. Take a real image and add a little random noise; then a little more; and keep going for $T$ steps until nothing is left but pure static. That’s the <b>forward process</b>, and it needs no learning at all.'},
  {p:'Then train a network to undo <b>one small step</b> of noise. If it can do that, it can start from pure static and remove noise step by step until a brand-new image appears. Generating an image is just denoising, many times.'},
  {p:h`A <b>noise schedule</b> $\beta_1, \dots, \beta_T$ says how much noise each step adds (small at first, more later). Step $t$ keeps $\sqrt{1 - \beta_t}$ of the signal and adds noise of variance $\beta_t$:`},
  {math:h`\mathbf{x}_t = \sqrt{1 - \beta_t}\,\mathbf{x}_{t-1} + \sqrt{\beta_t}\,\boldsymbol{\epsilon}, \qquad \boldsymbol{\epsilon} \sim \mathcal{N}(0, I)`},
  {p:h`Write $\alpha_t = 1 - \beta_t$ and multiply them up: $\bar{\alpha}_t = \alpha_1\alpha_2\cdots\alpha_t$ (“alpha bar”). It says how much of the original image survives after $t$ steps. It starts near 1 and must reach almost 0 at the end, so that the final step really is pure noise.`},
  {code:py`
import lab
betas = linear_betas(50, 1e-4, 0.2)
ab = alpha_bars(betas)
lab.plot(np.sqrt(ab), np.sqrt(1 - ab), labels=["signal kept", "noise added"], xlabel="step t")`},
  {tip:'<code>np.cumprod</code> gives running products, just as <code>np.cumsum</code> gives running totals.'}
 ],
 task:h`<p>Write two functions.</p><ul><li><code>linear_betas(T, start, end)</code> returns <code>T</code> evenly spaced values from <code>start</code> to <code>end</code>.</li><li><code>alpha_bars(betas)</code> returns $\bar{\alpha}_t$ for every step.</li></ul><p>With 50 steps from 0.0001 to 0.2, how much of the image is left at the end?</p>`,
 starter:py`
import numpy as np
import lab


def linear_betas(T, start, end):
    raise NotImplementedError


def alpha_bars(betas):
    raise NotImplementedError


# ab = alpha_bars(linear_betas(50, 1e-4, 0.2))
# print("left at the end:", ab[-1])
# lab.plot(np.sqrt(ab), np.sqrt(1 - ab), labels=["signal kept", "noise added"], xlabel="step t")
`,
 tests:py`
t.check("linear_betas(5, 0.1, 0.5)", lambda: linear_betas(5, 0.1, 0.5), np.array([0.1, 0.2, 0.3, 0.4, 0.5]))
t.check("alpha_bars([0.1, 0.2, 0.5])", lambda: alpha_bars(np.array([0.1, 0.2, 0.5])), np.array([0.9, 0.72, 0.36]))
t.that("after 50 steps almost nothing of the image is left", lambda: alpha_bars(linear_betas(50, 1e-4, 0.2))[-1] < 0.01, "ᾱ below 0.01", lambda: alpha_bars(linear_betas(50, 1e-4, 0.2))[-1], hidden=True)
b = np.random.default_rng(0).uniform(0.01, 0.1, 20)
t.check("alpha_bars on random betas", lambda: alpha_bars(b), np.cumprod(1 - b), hidden=True)
t.that("alpha bar only ever goes down", lambda: np.all(np.diff(alpha_bars(b)) < 0), "decreasing", hidden=True)`,
 hints:['<code>np.linspace(start, end, T)</code>','<code>np.cumprod(1 - betas)</code>'],
 solution:py`
import numpy as np
import lab
` + SCHEDULE + py`

ab = alpha_bars(linear_betas(50, 1e-4, 0.2))
print("left at the end:", ab[-1])
lab.plot(np.sqrt(ab), np.sqrt(1 - ab), labels=["signal kept", "noise added"], xlabel="step t")
`},

{id:'forward-noising',unit:'diffusion',title:'Jumping straight to step t',topics:['closed form','add_noise','reparameterisation'],
 learn:[
  {p:'Training needs noisy images at random steps, and adding noise one step at a time up to step 37 would be slow. Luckily, adding independent normal noises together gives another normal noise, so the steps combine into a single formula:'},
  {math:h`\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\,\mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\,\boldsymbol{\epsilon}, \qquad \boldsymbol{\epsilon} \sim \mathcal{N}(0, I)`},
  {p:h`One line jumps from a clean image $\mathbf{x}_0$ to any step $t$. (It’s the same reparameterisation trick as in the VAE: a mean plus a scale times standard noise.)`},
  {p:'Images are first rescaled from [0, 1] to [−1, 1] (<code>x * 2 - 1</code>), so that they’re centred on 0 like the noise.'},
  {p:'In training each image in a batch gets its <b>own</b> random step, so <code>t</code> is an array. Reshape <code>alpha_bar[t]</code> into a column so that it broadcasts across each image’s pixels:'},
  {code:py`
a = alpha_bar[t].reshape(-1, 1)          # for x0 of shape (batch, 256)
x_t = np.sqrt(a) * x0 + np.sqrt(1 - a) * eps`},
  {tip:'<code>alpha_bar[t].reshape(-1, *([1] * (x0.ndim - 1)))</code> works whatever shape the images are, for example <code>(batch, 16, 16)</code>.'}
 ],
 task:'<p>The schedule functions are provided. Write <code>add_noise(x0, t, alpha_bar, eps)</code>, where <code>x0</code> and <code>eps</code> have shape <code>(batch, …)</code> and <code>t</code> is an integer array with one step per image. Then show one digit at steps 0, 10, 20, 30, 40 and 49.</p>',
 starter:py`
import numpy as np
from lab import data
import lab
` + SCHEDULE + py`

def add_noise(x0, t, alpha_bar, eps):
    raise NotImplementedError


alpha_bar = alpha_bars(linear_betas(50, 1e-4, 0.2))
images, labels = data.digits(1)
digit = images[0] * 2 - 1
steps = np.array([0, 10, 20, 30, 40, 49])
# noisy = add_noise(np.repeat(digit[None], 6, axis=0), steps, alpha_bar, np.random.default_rng(0).normal(size=(6, 16, 16)))
# lab.show_images(noisy, titles=[f"t = {s}" for s in steps], vmin=-1, vmax=1)
`,
 tests:py`
ab = np.array([0.81, 0.25])
x0 = np.array([[1.0, -1.0], [2.0, 0.0]])
eps = np.array([[0.5, 0.5], [1.0, -1.0]])
t.check("add_noise with steps [0, 1]", lambda: add_noise(x0, np.array([0, 1]), ab, eps), np.array([[0.9 + np.sqrt(0.19) * 0.5, -0.9 + np.sqrt(0.19) * 0.5], [1.0 + np.sqrt(0.75), -np.sqrt(0.75)]]))
rng = np.random.default_rng(0)
abr = np.cumprod(1 - np.linspace(1e-4, 0.2, 50))
X, E, tt = rng.normal(size=(5, 16, 16)), rng.normal(size=(5, 16, 16)), np.array([0, 3, 17, 30, 49])
t.check("works on (batch, 16, 16) images", lambda: add_noise(X, tt, abr, E), np.sqrt(abr[tt])[:, None, None] * X + np.sqrt(1 - abr[tt])[:, None, None] * E, hidden=True)
t.check("at ᾱ = 1 nothing changes", lambda: add_noise(x0, np.array([0, 0]), np.array([1.0]), eps), x0, hidden=True)`,
 hints:['<code>a = alpha_bar[t].reshape(-1, *([1] * (x0.ndim - 1)))</code>','<code>return np.sqrt(a) * x0 + np.sqrt(1 - a) * eps</code>'],
 solution:py`
import numpy as np
from lab import data
import lab
` + SCHEDULE + `
` + ADD_NOISE + py`

alpha_bar = alpha_bars(linear_betas(50, 1e-4, 0.2))
images, labels = data.digits(1)
digit = images[0] * 2 - 1
steps = np.array([0, 10, 20, 30, 40, 49])
noisy = add_noise(np.repeat(digit[None], 6, axis=0), steps, alpha_bar, np.random.default_rng(0).normal(size=(6, 16, 16)))
lab.show_images(noisy, titles=[f"t = {s}" for s in steps], vmin=-1, vmax=1)
`},

{id:'denoiser',unit:'diffusion',title:'The denoising network',topics:['time embedding','predicting x₀','ε-prediction'],
 learn:[
  {p:h`The network’s job: given a noisy image $\mathbf{x}_t$ <b>and the step</b> $t$, guess what’s underneath. It must know $t$, because at $t = 2$ the image is nearly clean and at $t = 49$ it’s almost all static, so it gets very different treatment.`},
  {p:'Feed $t$ in as a <b>time embedding</b>: the same sine/cosine idea as transformer positions, so every step gets a distinctive vector the network can use:'},
  {math:h`\text{emb}(t) = \big[\sin(t f_0), \dots, \sin(t f_{k-1}),\; \cos(t f_0), \dots, \cos(t f_{k-1})\big], \qquad f_i = 10000^{-i/k}`},
  {p:'What should it output? There are equivalent choices:'},
  {list:[h`the <b>noise</b> $\boldsymbol{\epsilon}$ that was added (the original 2020 DDPM paper), or`,h`the <b>clean image</b> $\hat{\mathbf{x}}_0$ (what we’ll do), or a mix of the two.`]},
  {p:h`Given $\mathbf{x}_t$ and $t$, each can be converted into the other using the formula from last lesson, $\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\boldsymbol{\epsilon}$. With a small network and a short training run, predicting $\hat{\mathbf{x}}_0$ gives much cleaner pictures, so that’s our choice.`},
  {p:'Real image generators use a <b>U-Net</b>: a convolutional network that shrinks the image and grows it back, with shortcuts between matching sizes. For 16 × 16 digits, an MLP that sees the whole image at once works well:'},
  {code:py`
class Denoiser(nn.Module):
    def __init__(self, size=256, t_dim=32, hidden=256):
        self.t_dim = t_dim
        self.net = nn.Sequential(nn.Linear(size + t_dim, hidden), nn.GELU(),
                                 nn.Linear(hidden, hidden), nn.GELU(),
                                 nn.Linear(hidden, size))`}
 ],
 task:'<p>Write <code>time_embedding(t, dim)</code> for an integer array <code>t</code> (return shape <code>(len(t), dim)</code>, sines in the first half, cosines in the second, with $k$ = <code>dim // 2</code>). Then finish the <code>Denoiser</code>: its <code>forward(x_t, t)</code> joins the image (a Tensor of shape <code>(batch, 256)</code>) and the time embedding along axis 1 with <code>nn.concat</code>, and passes them through <code>self.net</code>.</p>',
 starter:py`
import numpy as np
from lab import nn
import lab


def time_embedding(t, dim):
    raise NotImplementedError


class Denoiser(nn.Module):
    def __init__(self, size=256, t_dim=32, hidden=256):
        self.t_dim = t_dim
        self.net = nn.Sequential(nn.Linear(size + t_dim, hidden), nn.GELU(),
                                 nn.Linear(hidden, hidden), nn.GELU(),
                                 nn.Linear(hidden, size))

    def forward(self, x_t, t):
        raise NotImplementedError


# lab.heatmap(time_embedding(np.arange(50), 32), title="Time embeddings, one row per step")
`,
 tests:py`
from lab import nn
k = np.arange(2)
f = np.exp(-np.log(10000) * k / 2)
t.check("time_embedding([0, 3], 4)", lambda: time_embedding(np.array([0, 3]), 4), np.array([[0.0, 0.0, 1.0, 1.0], np.concatenate([np.sin(3 * f), np.cos(3 * f)])]))
nn.manual_seed(0)
t.check("Denoiser output shape", lambda: Denoiser()(nn.Tensor(np.zeros((5, 256))), np.arange(5)).shape, (5, 256))
def _depends_on_t():
    nn.manual_seed(1)
    d = Denoiser()
    x = nn.Tensor(np.zeros((2, 256)))
    with nn.no_grad():
        return not np.allclose(d(x, np.array([1, 1])).data[0], d(x, np.array([40, 40])).data[0])
t.that("the output depends on t", _depends_on_t, "different outputs for different steps", hidden=True)
t.check("time_embedding(arange(50), 32) shape", lambda: time_embedding(np.arange(50), 32).shape, (50, 32), hidden=True)
t.that("every step gets a different embedding", lambda: len({tuple(np.round(r, 6)) for r in time_embedding(np.arange(50), 32)}) == 50, "50 different rows", hidden=True)`,
 hints:['<code>half = dim // 2</code>, <code>freqs = np.exp(-np.log(10000) * np.arange(half) / half)</code>, <code>args = np.asarray(t)[:, None] * freqs[None, :]</code>.','<code>np.concatenate([np.sin(args), np.cos(args)], axis=1)</code>','<code>forward</code>: <code>self.net(nn.concat([x_t, nn.Tensor(time_embedding(t, self.t_dim))], axis=1))</code>'],
 solution:py`
import numpy as np
from lab import nn
import lab
` + TIME_EMBED + `
` + DENOISER + py`

lab.heatmap(time_embedding(np.arange(50), 32), title="Time embeddings, one row per step")
`},

{id:'train-diffusion',unit:'diffusion',title:'Training the denoiser',topics:['random steps','denoising loss'],
 learn:[
  {p:'Training is pleasingly simple. Each step:'},
  {steps:[h`Pick a batch of clean images $\mathbf{x}_0$.`,'Pick a <b>random step</b> $t$ for each one, from 0 to $T - 1$.',h`Draw noise $\boldsymbol{\epsilon}$ and make $\mathbf{x}_t$ with <code>add_noise</code>.`,h`Ask the network for $\hat{\mathbf{x}}_0$ and take the mean squared error against the real $\mathbf{x}_0$.`]},
  {math:h`L = \big\|\,\hat{\mathbf{x}}_0(\mathbf{x}_t, t) - \mathbf{x}_0\,\big\|^2`},
  {p:h`Because every batch mixes all the noise levels, one network learns to denoise at every step. (The noise-prediction version is identical except the target is $\boldsymbol{\epsilon}$.)`},
  {p:'Don’t expect the loss to approach 0. At large $t$ almost all information is gone, and the best possible guess is a blurry “average digit”, so the loss levels off. That’s fine: the sampler only ever asks for small improvements.'},
  {tip:'This is the slowest training run in the course. Watch the loss print as it goes.'}
 ],
 task:'<p>The schedule, <code>add_noise</code>, <code>time_embedding</code> and <code>Denoiser</code> are provided. Write:</p><ul><li><code>diffusion_loss(model, x0, t, eps, alpha_bar)</code>: make <code>x_t</code>, run <code>model(nn.Tensor(x_t), t)</code>, and return <code>nn.mse</code> against <code>x0</code>.</li><li><code>train_diffusion(model, X, steps, seed, alpha_bar)</code>: Adam (lr 0.002); each step 64 images with <code>rng.integers(0, len(X), 64)</code>, steps <code>rng.integers(0, T, 64)</code>, noise <code>rng.normal(size=x0.shape)</code> (in that order). Return the losses.</li></ul><p>After 1000 steps the average loss over the last 100 must be under 0.3.</p>',
 timeLimit:300,
 starter:py`
import numpy as np
from lab import nn, data
import lab
` + SCHEDULE + `
` + ADD_NOISE + `
` + TIME_EMBED + `
` + DENOISER + `
` + SETUP + py`

def diffusion_loss(model, x0, t, eps, alpha_bar):
    raise NotImplementedError


def train_diffusion(model, X, steps, seed, alpha_bar):
    raise NotImplementedError


# nn.manual_seed(0)
# model = Denoiser()
# losses = train_diffusion(model, X, 1000, seed=0, alpha_bar=alpha_bar)
# lab.plot(losses, title="Denoising loss")
`,
 tests:py`
from lab import nn
class _Identity(nn.Module):
    def forward(self, x, t):
        return x
x0 = np.ones((2, 3))
eps = np.zeros((2, 3))
abt = np.array([0.25, 0.5])
t.check("diffusion_loss with a model that returns its input", lambda: diffusion_loss(_Identity(), x0, np.array([0, 0]), eps, abt).item(), 0.25)
losses = []
def _train():
    nn.manual_seed(0)
    model = Denoiser()
    losses.extend(train_diffusion(model, X, 1000, 0, alpha_bar))
    return float(np.mean(losses[-100:]))
t.that("average loss over the last 100 of 1000 steps under 0.3", lambda: _train() < 0.3, "< 0.3", lambda: np.mean(losses[-100:]), hidden=True)
t.check("one loss per step", lambda: len(losses), 1000, hidden=True)`,
 hints:['<code>diffusion_loss</code>: <code>x_t = add_noise(x0, t, alpha_bar, eps)</code>, then <code>return nn.mse(model(nn.Tensor(x_t), t), x0)</code>.','<code>train_diffusion</code> is the usual loop; draw <code>x0</code>, <code>t</code> and <code>eps</code> in that order each step, then call <code>diffusion_loss</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab
` + SCHEDULE + `
` + ADD_NOISE + `
` + TIME_EMBED + `
` + DENOISER + `
` + SETUP + `
` + TRAIN + py`

nn.manual_seed(0)
model = Denoiser()
losses = train_diffusion(model, X, 1000, seed=0, alpha_bar=alpha_bar)
lab.plot(losses, title="Denoising loss")
`},

{id:'reverse-sampling',unit:'diffusion',title:'Generating images from noise',topics:['reverse process','posterior','sampling loop'],
 learn:[
  {p:h`Now run the process backwards. Start from pure noise $\mathbf{x}_{T-1} \sim \mathcal{N}(0, I)$ and repeat for $t = T - 1$ down to 0:`},
  {steps:[h`Ask the network for its guess of the clean image, $\hat{\mathbf{x}}_0$, and clip it to $[-1, 1]$ (real pixels can’t be outside that range).`,h`Take <b>one small step</b> towards it, using the exact formula for $\mathbf{x}_{t-1}$ given $\mathbf{x}_t$ and $\mathbf{x}_0$ (from the maths of normal distributions):`]},
  {math:h`\mathbf{x}_{t-1} = \underbrace{\frac{\sqrt{\bar{\alpha}_{t-1}}\,\beta_t}{1 - \bar{\alpha}_t}\,\hat{\mathbf{x}}_0 + \frac{\sqrt{\alpha_t}\,(1 - \bar{\alpha}_{t-1})}{1 - \bar{\alpha}_t}\,\mathbf{x}_t}_{\text{mean}} + \sqrt{\frac{\beta_t\,(1 - \bar{\alpha}_{t-1})}{1 - \bar{\alpha}_t}}\;\mathbf{z}`},
  {p:h`Here $\mathbf{z}$ is fresh standard normal noise, $\alpha_t = 1 - \beta_t$, and $\bar{\alpha}_{t-1}$ is taken as 1 when $t = 0$. At the final step ($t = 0$) add no noise: just return the mean.`},
  {p:h`Why not jump straight to $\hat{\mathbf{x}}_0$? Early guesses are blurry averages. Taking small steps and re-guessing lets the image commit to details gradually: first the overall shape, then strokes, then fine detail. The injected noise $\mathbf{z}$ keeps every sample different.`},
  {tip:'This is the DDPM sampler. Faster samplers (DDIM and others) take bigger steps with fewer network calls, which is how modern apps make an image in a few seconds.'}
 ],
 task:'<p>Everything from training is provided. Write:</p><ul><li><code>posterior_step(x_t, t, x0_hat, betas, alpha_bar, z)</code>: clip <code>x0_hat</code>, then return the mean plus the noise term (or just the mean when <code>t == 0</code>).</li><li><code>sample(model, n, betas, alpha_bar, rng, size=256)</code>: start from <code>rng.normal(size=(n, size))</code>; for each step from <code>T − 1</code> down to 0, get <code>x0_hat = model(nn.Tensor(x), np.full(n, t)).data</code> (inside <code>nn.no_grad()</code>) and call <code>posterior_step</code> with <code>z = rng.normal(size=x.shape)</code>. Return the final <code>x</code>.</li></ul><p>Then train a denoiser for 1500 steps and generate some digits!</p>',
 timeLimit:300,
 starter:py`
import numpy as np
from lab import nn, data
import lab
` + SCHEDULE + `
` + ADD_NOISE + `
` + TIME_EMBED + `
` + DENOISER + `
` + SETUP + `
` + TRAIN + py`

def posterior_step(x_t, t, x0_hat, betas, alpha_bar, z):
    raise NotImplementedError


def sample(model, n, betas, alpha_bar, rng, size=256):
    raise NotImplementedError


# nn.manual_seed(0)
# model = Denoiser()
# train_diffusion(model, X, 1500, seed=0, alpha_bar=alpha_bar)
# new = sample(model, 24, betas, alpha_bar, np.random.default_rng(1))
# lab.show_images((new.reshape(-1, 16, 16) + 1) / 2, title="Digits made from pure noise")
`,
 tests:py`
from lab import nn
b = np.array([0.1, 0.2, 0.3])
ab = np.cumprod(1 - b)
xt, x0h, z = np.array([0.5, -2.0]), np.array([0.8, -1.5]), np.array([1.0, -1.0])
def _reference(x_t, t, x0_hat, betas, alpha_bar, z):
    x0_hat = np.clip(x0_hat, -1, 1)
    prev = alpha_bar[t - 1] if t > 0 else 1.0
    mean = np.sqrt(prev) * betas[t] / (1 - alpha_bar[t]) * x0_hat + np.sqrt(1 - betas[t]) * (1 - prev) / (1 - alpha_bar[t]) * x_t
    return mean if t == 0 else mean + np.sqrt(betas[t] * (1 - prev) / (1 - alpha_bar[t])) * z
t.check("posterior_step at t = 2", lambda: posterior_step(xt, 2, x0h, b, ab, z), _reference(xt, 2, x0h, b, ab, z))
t.check("posterior_step at t = 0 returns the clipped guess", lambda: posterior_step(xt, 0, x0h, b, ab, z), np.array([0.8, -1.0]))
class _Fixed(nn.Module):
    def forward(self, x, t):
        return nn.Tensor(np.tanh(x.data) * 0.5 + t[:, None] * 0.01)
def _reference_sample(n, rng):
    x = rng.normal(size=(n, 4))
    for t in range(2, -1, -1):
        x0_hat = np.tanh(x) * 0.5 + t * 0.01
        x = _reference(x, t, x0_hat, b, ab, rng.normal(size=x.shape))
    return x
t.check("sample with a stand-in model", lambda: sample(_Fixed(), 3, b, ab, np.random.default_rng(5), size=4), _reference_sample(3, np.random.default_rng(5)), hidden=True)
t.check("posterior_step at t = 1", lambda: posterior_step(xt, 1, x0h, b, ab, z), _reference(xt, 1, x0h, b, ab, z), hidden=True)`,
 hints:['Clip first: <code>x0_hat = np.clip(x0_hat, -1, 1)</code>. Use <code>previous = alpha_bar[t - 1] if t > 0 else 1.0</code>.',h`Write the mean exactly as in the formula, with <code>np.sqrt(1 - betas[t])</code> for $\sqrt{\alpha_t}$.`,'The loop in <code>sample</code>: <code>for t in range(len(betas) - 1, -1, -1):</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab
` + SCHEDULE + `
` + ADD_NOISE + `
` + TIME_EMBED + `
` + DENOISER + `
` + SETUP + `
` + TRAIN + `
` + SAMPLE + py`

nn.manual_seed(0)
model = Denoiser()
train_diffusion(model, X, 1500, seed=0, alpha_bar=alpha_bar)
new = sample(model, 24, betas, alpha_bar, np.random.default_rng(1))
lab.show_images((new.reshape(-1, 16, 16) + 1) / 2, title="Digits made from pure noise")
`},

{id:'guidance',unit:'diffusion',title:'Steering generation: classifier-free guidance',topics:['conditioning','label dropout','guidance scale'],
 learn:[
  {p:'An unconditional model draws <i>a</i> digit. To ask for a <b>particular</b> one (a 7, say), give the denoiser the label as an extra input: <b>conditioning</b>. Text-to-image models do the same with a description instead of a label.'},
  {p:'<b>Classifier-free guidance</b> makes the model follow the condition much more strongly. During training, the label is randomly replaced by a special “no label” value (say 10% of the time), so one network learns both a <b>conditional</b> and an <b>unconditional</b> prediction. When sampling, run it both ways and push away from the unconditional answer:'},
  {math:h`\hat{\mathbf{x}}_{\text{guided}} = \hat{\mathbf{x}}_{\text{uncond}} + w\,\big(\hat{\mathbf{x}}_{\text{cond}} - \hat{\mathbf{x}}_{\text{uncond}}\big)`},
  {p:'$w = 0$ ignores the label; $w = 1$ is the plain conditional model; $w > 1$ exaggerates whatever makes the prediction look like that label. Image generators typically use $w$ around 5–8: images match the prompt better, at some cost to variety.'},
  {p:'The label goes in as a one-hot vector with one extra slot for “no label”. For 10 digits that’s 11 numbers, with index 10 meaning “unconditional”.'},
  {code:py`
labels = np.array([3, 10, 7])        # 10 = no label
np.eye(11)[labels]                   # (3, 11) one-hot rows`}
 ],
 task:'<p>Write three functions.</p><ul><li><code>label_vectors(labels, n_classes)</code>: one-hot rows of length <code>n_classes + 1</code> (the last slot is “no label”).</li><li><code>drop_labels(labels, p, null_label, rng)</code>: a copy of <code>labels</code> where each one is replaced by <code>null_label</code> when <code>rng.random(len(labels)) < p</code>.</li><li><code>guided_prediction(pred_cond, pred_uncond, w)</code>.</li></ul>',
 starter:py`
import numpy as np


def label_vectors(labels, n_classes):
    raise NotImplementedError


def drop_labels(labels, p, null_label, rng):
    raise NotImplementedError


def guided_prediction(pred_cond, pred_uncond, w):
    raise NotImplementedError
`,
 tests:py`
t.check("label_vectors([2, 3], 3)", lambda: label_vectors(np.array([2, 3]), 3), np.array([[0.0, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 1.0]]))
t.check("guided_prediction with w = 3", lambda: guided_prediction(np.array([1.0, 2.0]), np.array([0.5, 2.5]), 3.0), np.array([2.0, 1.0]))
labels = np.arange(10)
r = np.random.default_rng(0)
expected = np.where(r.random(10) < 0.3, 10, labels)
t.check("drop_labels with p = 0.3, seed 0", lambda: drop_labels(labels, 0.3, 10, np.random.default_rng(0)), expected)
t.check("w = 1 is the conditional prediction", lambda: guided_prediction(np.array([4.0]), np.array([1.0]), 1.0), np.array([4.0]), hidden=True)
t.check("w = 0 is the unconditional prediction", lambda: guided_prediction(np.array([4.0]), np.array([1.0]), 0.0), np.array([1.0]), hidden=True)
many = drop_labels(np.zeros(20000, dtype=int), 0.1, 10, np.random.default_rng(1))
t.that("about 10% of labels dropped with p = 0.1", lambda: abs((many == 10).mean() - 0.1) < 0.01, "close to 10%", hidden=True)
t.that("drop_labels doesn't change its input", lambda: (drop_labels(labels, 1.0, 10, np.random.default_rng(2)), labels)[1].tolist() == list(range(10)), "input unchanged", hidden=True)`,
 hints:['<code>np.eye(n_classes + 1)[labels]</code>','<code>np.where(rng.random(len(labels)) < p, null_label, labels)</code> makes a new array.','<code>pred_uncond + w * (pred_cond - pred_uncond)</code>'],
 solution:py`
import numpy as np


def label_vectors(labels, n_classes):
    return np.eye(n_classes + 1)[labels]


def drop_labels(labels, p, null_label, rng):
    return np.where(rng.random(len(labels)) < p, null_label, labels)


def guided_prediction(pred_cond, pred_uncond, w):
    return pred_uncond + w * (pred_cond - pred_uncond)
`},

{id:'text-to-image',unit:'diffusion',title:'Text to image: connecting words and pictures',topics:['contrastive learning','CLIP','shared embedding space'],
 learn:[
  {p:'How does “a watercolour fox in the snow” steer a diffusion model? The prompt is turned into embeddings by a <b>text encoder</b>, and the denoiser reads them through attention layers (“cross-attention”) at every step. The text encoder has to produce embeddings that capture what images look like, and the classic way to train one is <b>contrastive learning</b>, as in OpenAI’s CLIP.'},
  {p:h`Take a batch of $n$ images with their captions. An image encoder and a text encoder each produce one vector per item, scaled to length 1. Make an $n \times n$ table of similarities between every image and every caption:`},
  {math:h`S_{ij} = \frac{\mathbf{u}_i \cdot \mathbf{v}_j}{\tau}`},
  {p:'The matching pairs sit on the diagonal. Treat each row as a classification problem (“which caption goes with image $i$?”, correct answer $i$) and each column the same way for captions, and average the two cross-entropies:'},
  {math:h`L = \tfrac{1}{2}\big(\text{CE}(S, \text{diag}) + \text{CE}(S^{\mathsf{T}}, \text{diag})\big)`},
  {p:h`Minimising it pulls each image towards its own caption and pushes it away from everyone else’s, so images and text end up in one <b>shared space</b> where “fox” is near pictures of foxes. The temperature $\tau$ (eg 0.07) sharpens the softmax.`},
  {p:'The rest of a modern text-to-image system you’ve now met: a VAE squashes images into a smaller latent space, a diffusion model generates in that space conditioned on the text embeddings, and classifier-free guidance makes it follow the prompt.'}
 ],
 task:'<p><code>softmax</code> is provided. Write two functions.</p><ul><li><code>normalise_rows(M)</code> scales every row to length 1.</li><li><code>contrastive_loss(image_emb, text_emb, temperature)</code>: normalise both, build <code>S = U @ V.T / temperature</code>, and return the average of the cross-entropy of the rows and of the columns, with the correct class for row/column <i>i</i> being <i>i</i>.</li></ul>',
 starter:py`
import numpy as np


def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)


def normalise_rows(M):
    raise NotImplementedError


def contrastive_loss(image_emb, text_emb, temperature):
    raise NotImplementedError
`,
 tests:py`
t.check("normalise_rows", lambda: normalise_rows(np.array([[3.0, 4.0], [0.0, 2.0]])), np.array([[0.6, 0.8], [0.0, 1.0]]))
def _reference(I, Tx, tau):
    U = I / np.linalg.norm(I, axis=1, keepdims=True)
    V = Tx / np.linalg.norm(Tx, axis=1, keepdims=True)
    S = U @ V.T / tau
    n = len(S)
    ce = lambda Z: -np.log(np.exp(Z - Z.max(1, keepdims=True))[np.arange(n), np.arange(n)] / np.exp(Z - Z.max(1, keepdims=True)).sum(1)).mean()
    return (ce(S) + ce(S.T)) / 2
rng = np.random.default_rng(0)
I, Tx = rng.normal(size=(4, 8)), rng.normal(size=(4, 8))
t.check("contrastive_loss on random embeddings", lambda: contrastive_loss(I, Tx, 0.1), _reference(I, Tx, 0.1))
t.that("matching embeddings give a much lower loss", lambda: contrastive_loss(I, I + 0.01 * Tx, 0.1) < contrastive_loss(I, Tx, 0.1) / 5, "far lower when pairs match", hidden=True)
t.check("contrastive_loss is symmetric in images and text", lambda: contrastive_loss(Tx, I, 0.07), _reference(I, Tx, 0.07), hidden=True)
t.check("orthogonal perfect matches", lambda: contrastive_loss(np.eye(3), np.eye(3), 1.0), -np.log(np.e / (np.e + 2)), hidden=True)`,
 hints:['<code>M / np.linalg.norm(M, axis=1, keepdims=True)</code>','<code>S = normalise_rows(image_emb) @ normalise_rows(text_emb).T / temperature</code>; with <code>idx = np.arange(len(S))</code>, the row loss is <code>-np.log(softmax(S)[idx, idx]).mean()</code>.','The column loss is the same calculation on <code>S.T</code>; return the average of the two.'],
 solution:py`
import numpy as np


def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)


def normalise_rows(M):
    return M / np.linalg.norm(M, axis=1, keepdims=True)


def contrastive_loss(image_emb, text_emb, temperature):
    S = normalise_rows(image_emb) @ normalise_rows(text_emb).T / temperature
    idx = np.arange(len(S))
    rows = -np.log(softmax(S)[idx, idx]).mean()
    cols = -np.log(softmax(S.T)[idx, idx]).mean()
    return (rows + cols) / 2
`}
);
})();
