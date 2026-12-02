/* ML Lab — Unit 14: Autoencoders and VAEs. */
(function(){
const {py,h}=window.MLContent;

const AE=py`
def build_autoencoder(latent_dim):
    encoder = nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, latent_dim))
    decoder = nn.Sequential(nn.Linear(latent_dim, 128), nn.ReLU(), nn.Linear(128, 256), nn.Sigmoid())
    return encoder, decoder
`;
const TRAIN_AE=py`
def train_autoencoder(encoder, decoder, X, steps, seed):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(encoder.parameters() + decoder.parameters(), lr=0.003)
    losses = []
    for _ in range(steps):
        x = nn.Tensor(X[rng.integers(0, len(X), 64)])
        loss = nn.mse(decoder(encoder(x)), x)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
    return losses
`;
const VAE_PIECES=py`
def reparameterise(mu, logvar, eps):
    return mu + (logvar * 0.5).exp() * eps


def kl_divergence(mu, logvar):
    return (-0.5 * (1 + logvar - mu * mu - logvar.exp()).sum(axis=1)).mean()
`;

window.ML_LESSONS.push(
{id:'generative-intro',unit:'autoencoders',title:'Generative models',topics:['generating vs classifying','pixel model','log-likelihood'],
 learn:[
  {p:'Every model so far has been <b>discriminative</b>: given an image, say which digit it is. A <b>generative</b> model learns what the data itself looks like, well enough to <b>make new examples</b>: new digits, new faces, new sentences. Your GPT was already one, for text. Now for images.'},
  {p:'Start with the simplest idea possible. Treat every pixel independently, and model each one with a normal distribution, using the mean and standard deviation of that pixel across the training images. To generate, draw each pixel from its own distribution.'},
  {math:h`x_{ij} \sim \mathcal{N}(\mu_{ij}, \sigma_{ij}^2)`},
  {p:'Try it and you’ll see the problem: the samples are speckled noise. The mean image is a blurry smudge of every digit at once, and sampling each pixel separately ignores the most important fact about images: <b>pixels depend on each other</b>. If one pixel is part of a stroke, its neighbours probably are too.'},
  {p:'We can still score how well the model fits data, using the <b>log-likelihood</b>: the log of the probability density it gives to real images. For one pixel,'},
  {math:h`\log \mathcal{N}(x;\mu,\sigma) = -\log\sigma - \tfrac{1}{2}\log(2\pi) - \frac{(x - \mu)^2}{2\sigma^2}`},
  {p:'Summed over all pixels, it’s the log probability of the whole image (independence means probabilities multiply, so logs add). The rest of this unit builds models that capture how pixels relate, using a small hidden code.'}
 ],
 task:'<p>Write three functions for images of shape <code>(n, h, w)</code>.</p><ul><li><code>fit_pixel_model(images)</code> returns <code>(mean, std)</code>, each <code>(h, w)</code>, with <code>std</code> floored at 0.05 (use <code>np.maximum</code>) so no pixel has zero spread.</li><li><code>sample_pixel_model(mean, std, n, rng)</code> returns <code>n</code> images drawn with <code>rng.normal(mean, std, size=(n, h, w))</code>, clipped to [0, 1].</li><li><code>log_likelihood(images, mean, std)</code> returns the average over images of the summed per-pixel log density.</li></ul>',
 starter:py`
import numpy as np
from lab import data
import lab


def fit_pixel_model(images):
    raise NotImplementedError


def sample_pixel_model(mean, std, n, rng):
    raise NotImplementedError


def log_likelihood(images, mean, std):
    raise NotImplementedError


images, labels = data.digits(1000)
# mean, std = fit_pixel_model(images)
# lab.show_images([mean, std], titles=["mean", "std"])
# lab.show_images(sample_pixel_model(mean, std, 16, np.random.default_rng(0)), title="Samples: just noise")
`,
 tests:py`
imgs = np.array([[[0.0, 1.0]], [[1.0, 1.0]]])
t.check("fit_pixel_model: mean", lambda: fit_pixel_model(imgs)[0], np.array([[0.5, 1.0]]))
t.check("fit_pixel_model: std (floored at 0.05)", lambda: fit_pixel_model(imgs)[1], np.array([[0.5, 0.05]]))
mean, std = np.array([[0.2, 0.8]]), np.array([[0.1, 0.5]])
x = np.array([[[0.25, 0.5]]])
ref = (-np.log(std) - 0.5 * np.log(2 * np.pi) - (x - mean) ** 2 / (2 * std ** 2)).sum()
t.check("log_likelihood of one image", lambda: log_likelihood(x, mean, std), ref)
r = np.random.default_rng(0)
expected = np.clip(r.normal(mean, std, size=(3, 1, 2)), 0, 1)
t.check("sample_pixel_model with seed 0", lambda: sample_pixel_model(mean, std, 3, np.random.default_rng(0)), expected, hidden=True)
from lab import data
images, _ = data.digits(500)
m, s = None, None
def _fit():
    global m, s
    m, s = fit_pixel_model(images)
    return m.shape, s.shape
t.check("shapes for the digits", _fit, ((16, 16), (16, 16)), hidden=True)
t.that("real digits are more likely than noise", lambda: log_likelihood(images[:50], m, s) > log_likelihood(np.random.default_rng(1).uniform(0, 1, (50, 16, 16)), m, s), "a higher log-likelihood", hidden=True)`,
 hints:['<code>mean = images.mean(axis=0)</code>, <code>std = np.maximum(images.std(axis=0), 0.05)</code>.','<code>np.clip(rng.normal(mean, std, size=(n,) + mean.shape), 0, 1)</code>','Per pixel: <code>-np.log(std) - 0.5 * np.log(2 * np.pi) - (images - mean) ** 2 / (2 * std ** 2)</code>; sum over axes 1 and 2, then take the mean.'],
 solution:py`
import numpy as np
from lab import data
import lab


def fit_pixel_model(images):
    return images.mean(axis=0), np.maximum(images.std(axis=0), 0.05)


def sample_pixel_model(mean, std, n, rng):
    return np.clip(rng.normal(mean, std, size=(n,) + mean.shape), 0, 1)


def log_likelihood(images, mean, std):
    per_pixel = -np.log(std) - 0.5 * np.log(2 * np.pi) - (images - mean) ** 2 / (2 * std ** 2)
    return float(per_pixel.sum(axis=(1, 2)).mean())


images, labels = data.digits(1000)
mean, std = fit_pixel_model(images)
lab.show_images([mean, std], titles=["mean", "std"])
lab.show_images(sample_pixel_model(mean, std, 16, np.random.default_rng(0)), title="Samples: just noise")
`},

{id:'autoencoder',unit:'autoencoders',title:'Autoencoders',topics:['encoder','bottleneck','decoder','reconstruction'],
 learn:[
  {p:'An <b>autoencoder</b> is a network trained to output its own input. That sounds pointless, until you squeeze the data through a narrow <b>bottleneck</b> in the middle:'},
  {svg:'<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="11.5"><path d="M20 15 L130 45 L130 75 L20 105 Z" fill="#e1f2f3" stroke="#0e7480"/><rect x="150" y="45" width="60" height="30" rx="6" fill="#fff8e8" stroke="#d9822b"/><path d="M230 45 L340 15 L340 105 L230 75 Z" fill="#f3e3f0" stroke="#86286f"/><text x="65" y="64" text-anchor="middle">encoder</text><text x="180" y="64" text-anchor="middle">z</text><text x="295" y="64" text-anchor="middle">decoder</text><text x="20" y="118" fill="#5f7579">256 pixels</text><text x="180" y="100" text-anchor="middle" fill="#5f7579">8 numbers</text><text x="340" y="118" text-anchor="end" fill="#5f7579">256 pixels</text></svg>',caption:'The encoder compresses an image into a small code z; the decoder rebuilds the image from z alone.'},
  {p:'To rebuild 256 pixels from just 8 numbers, the network has to discover what really matters about a digit: which digit, how slanted, how thick. The middle layer becomes a compact summary called the <b>latent code</b> (or embedding), and the 8-dimensional space of codes is the <b>latent space</b>.'},
  {p:'Training is ordinary: the loss is the reconstruction error, eg the mean squared error between the input and the output. A sigmoid on the last layer keeps output pixels between 0 and 1.'},
  {code:py`
encoder = nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 8))
decoder = nn.Sequential(nn.Linear(8, 128), nn.ReLU(), nn.Linear(128, 256), nn.Sigmoid())
loss = nn.mse(decoder(encoder(x)), x)`},
  {tip:'Autoencoders are used for compression, removing noise, spotting unusual examples (they rebuild them badly), and as the first stage of image generators. Stable Diffusion runs its diffusion process in an autoencoder’s latent space.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>build_autoencoder(latent_dim)</code> returns <code>(encoder, decoder)</code> as above.</li><li><code>train_autoencoder(encoder, decoder, X, steps, seed)</code>: Adam (lr 0.003) over both networks’ parameters (<code>encoder.parameters() + decoder.parameters()</code>), random batches of 64 rows from <code>np.random.default_rng(seed).integers</code>, MSE loss. Return the losses.</li></ul><p>With an 8-number code and 800 steps, the error on unseen digits must be under 0.05 (always outputting the average digit scores 0.11).</p>',
 timeLimit:120,
 starter:py`
import numpy as np
from lab import nn, data
import lab


def build_autoencoder(latent_dim):
    raise NotImplementedError


def train_autoencoder(encoder, decoder, X, steps, seed):
    raise NotImplementedError


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
# nn.manual_seed(0)
# encoder, decoder = build_autoencoder(8)
# losses = train_autoencoder(encoder, decoder, X[:1500], 800, seed=0)
# with nn.no_grad():
#     rebuilt = decoder(encoder(nn.Tensor(X[1500:1508]))).data
# lab.show_images(np.concatenate([X[1500:1508], rebuilt]).reshape(-1, 16, 16), cols=8, title="Top: originals. Bottom: rebuilt from 8 numbers")
`,
 tests:py`
from lab import nn, data
t.check("encoder output shape", lambda: build_autoencoder(8)[0](nn.Tensor(np.zeros((3, 256)))).shape, (3, 8))
t.that("decoder outputs are between 0 and 1", lambda: (lambda out: out.min() >= 0 and out.max() <= 1)(build_autoencoder(8)[1](nn.Tensor(np.random.default_rng(0).normal(0, 5, (4, 8)))).data), "sigmoid on the output")
images, _ = data.digits(2000)
X = images.reshape(2000, -1)
error = []
def _test_error():
    nn.manual_seed(0)
    enc, dec = build_autoencoder(8)
    train_autoencoder(enc, dec, X[:1500], 800, seed=0)
    with nn.no_grad():
        error.append(nn.mse(dec(enc(nn.Tensor(X[1500:]))), nn.Tensor(X[1500:])).item())
    return error[-1]
t.that("reconstruction error on unseen digits under 0.05", lambda: _test_error() < 0.05, "< 0.05", lambda: error[-1], hidden=True)`,
 hints:['Copy the two <code>nn.Sequential</code>s from “The idea”, with <code>latent_dim</code> in place of 8.','The training loop: <code>x = nn.Tensor(X[rng.integers(0, len(X), 64)])</code>, <code>loss = nn.mse(decoder(encoder(x)), x)</code>, then zero, backward, step.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab
` + AE + `
` + TRAIN_AE + py`

images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
nn.manual_seed(0)
encoder, decoder = build_autoencoder(8)
losses = train_autoencoder(encoder, decoder, X[:1500], 800, seed=0)
with nn.no_grad():
    rebuilt = decoder(encoder(nn.Tensor(X[1500:1508]))).data
lab.show_images(np.concatenate([X[1500:1508], rebuilt]).reshape(-1, 16, 16), cols=8, title="Top: originals. Bottom: rebuilt from 8 numbers")
`},

{id:'latent-space',unit:'autoencoders',title:'Exploring the latent space',topics:['interpolation','decoding codes','morphing'],
 learn:[
  {p:'Every image has a point in latent space, and the decoder can turn <b>any</b> point back into an image. So you can walk from one image’s code to another’s and decode the points along the way: an <b>interpolation</b>, morphing one digit into another.'},
  {math:h`\mathbf{z}(\alpha) = (1 - \alpha)\,\mathbf{z}_1 + \alpha\,\mathbf{z}_2 \qquad \alpha = 0, \tfrac{1}{n-1}, \dots, 1`},
  {code:py`
alphas = np.linspace(0, 1, 8)                         # 8 evenly spaced values from 0 to 1
path = (1 - alphas[:, None]) * z1 + alphas[:, None] * z2   # (8, latent): one code per row`},
  {p:'With a plain autoencoder the results are mixed. Some in-between codes decode into sensible digits; others land in gaps of the latent space the decoder never saw in training, and come out as blobs. Nothing made the latent space smooth or filled in. That’s exactly what the next lessons fix.'},
  {tip:'<code>alphas[:, None]</code> makes a column, so it broadcasts against the codes.'}
 ],
 task:'<p>The autoencoder from last lesson is provided. Write two functions.</p><ul><li><code>interpolate(z1, z2, steps)</code> returns an array of shape <code>(steps, len(z1))</code>: evenly spaced points from <code>z1</code> to <code>z2</code>, both included.</li><li><code>decode_path(decoder, z1, z2, steps)</code> decodes those points (with <code>nn.no_grad()</code>) and returns images of shape <code>(steps, 16, 16)</code>.</li></ul><p>Train the autoencoder, encode two different digits, and show the morph.</p>',
 timeLimit:120,
 starter:py`
import numpy as np
from lab import nn, data
import lab
` + AE + `
` + TRAIN_AE + py`

def interpolate(z1, z2, steps):
    raise NotImplementedError


def decode_path(decoder, z1, z2, steps):
    raise NotImplementedError


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
# nn.manual_seed(0)
# encoder, decoder = build_autoencoder(8)
# train_autoencoder(encoder, decoder, X, 800, seed=0)
# with nn.no_grad():
#     codes = encoder(nn.Tensor(X[:2])).data
# lab.show_images(decode_path(decoder, codes[0], codes[1], 8), cols=8, title=f"{labels[0]} → {labels[1]}")
`,
 tests:py`
from lab import nn
t.check("interpolate([0, 0], [1, 2], 3)", lambda: interpolate(np.array([0.0, 0.0]), np.array([1.0, 2.0]), 3), np.array([[0.0, 0.0], [0.5, 1.0], [1.0, 2.0]]))
z1, z2 = np.random.default_rng(0).normal(size=8), np.random.default_rng(1).normal(size=8)
t.check("interpolate ends exactly at z2", lambda: interpolate(z1, z2, 7)[-1], z2)
nn.manual_seed(3)
enc, dec = build_autoencoder(8)
def _decoded(z):
    with nn.no_grad():
        return dec(nn.Tensor(z[None])).data.reshape(16, 16)
t.check("decode_path shape", lambda: decode_path(dec, z1, z2, 5).shape, (5, 16, 16), hidden=True)
t.check("the first image is the decoded z1", lambda: decode_path(dec, z1, z2, 5)[0], _decoded(z1), tol=1e-5, hidden=True)
t.check("the middle image is the decoded midpoint", lambda: decode_path(dec, z1, z2, 5)[2], _decoded((z1 + z2) / 2), tol=1e-5, hidden=True)`,
 hints:['<code>alphas = np.linspace(0, 1, steps)[:, None]</code>, then <code>(1 - alphas) * z1 + alphas * z2</code>.','<code>with nn.no_grad(): out = decoder(nn.Tensor(interpolate(z1, z2, steps))).data</code>, then <code>out.reshape(steps, 16, 16)</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab
` + AE + `
` + TRAIN_AE + py`

def interpolate(z1, z2, steps):
    alphas = np.linspace(0, 1, steps)[:, None]
    return (1 - alphas) * z1 + alphas * z2


def decode_path(decoder, z1, z2, steps):
    with nn.no_grad():
        out = decoder(nn.Tensor(interpolate(z1, z2, steps))).data
    return out.reshape(steps, 16, 16)


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
nn.manual_seed(0)
encoder, decoder = build_autoencoder(8)
train_autoencoder(encoder, decoder, X, 800, seed=0)
with nn.no_grad():
    codes = encoder(nn.Tensor(X[:2])).data
lab.show_images(decode_path(decoder, codes[0], codes[1], 8), cols=8, title=f"{labels[0]} → {labels[1]}")
`},

{id:'vae-maths',unit:'autoencoders',title:'Variational autoencoders: the two tricks',topics:['μ and log σ²','reparameterisation','KL divergence'],
 learn:[
  {p:'A <b>variational autoencoder</b> (VAE) makes the latent space smooth and filled-in, so that <b>any</b> point drawn from a standard normal distribution decodes into a believable image. That turns the decoder into a true generator.'},
  {p:h`<b>Change 1: encode to a distribution, not a point.</b> For each image the encoder outputs a mean $\boldsymbol{\mu}$ and a log-variance $\log\boldsymbol{\sigma}^2$, and the code is a random sample $\mathbf{z} \sim \mathcal{N}(\boldsymbol{\mu}, \boldsymbol{\sigma}^2)$. Nearby codes must all decode to similar images, which smooths the space out.`},
  {p:h`Sampling is random, so how can gradients flow through it? The <b>reparameterisation trick</b> moves the randomness into a separate input $\boldsymbol{\epsilon}$ drawn from $\mathcal{N}(0, 1)$:`},
  {math:h`\mathbf{z} = \boldsymbol{\mu} + \boldsymbol{\sigma}\odot\boldsymbol{\epsilon} \qquad \boldsymbol{\sigma} = e^{\frac{1}{2}\log\boldsymbol{\sigma}^2}`},
  {p:h`Now $\mathbf{z}$ is an ordinary differentiable function of $\boldsymbol{\mu}$ and $\boldsymbol{\sigma}$.`},
  {p:h`<b>Change 2: keep the codes near the standard normal.</b> Add a penalty to the loss: the <b>KL divergence</b> from each encoded distribution to $\mathcal{N}(0, 1)$. For normal distributions it has an exact formula, summed over the latent dimensions:`},
  {math:h`D_{\mathrm{KL}} = -\frac{1}{2}\sum_{j}\left(1 + \log\sigma_j^2 - \mu_j^2 - \sigma_j^2\right)`},
  {p:h`It’s 0 only when $\mu = 0$ and $\sigma = 1$. It stops the encoder from spreading codes far apart or shrinking them to points, so the region the decoder sees in training is the same region we sample from later.`},
  {tip:'Write these with <code>lab.nn</code> Tensor operations (<code>.exp()</code>, <code>*</code>, <code>.sum(axis=1)</code>, <code>.mean()</code>), so they work inside a model and gradients flow through them.'}
 ],
 task:h`<p>Write two functions that work on <code>lab.nn</code> Tensors of shape <code>(batch, latent)</code>.</p><ul><li><code>reparameterise(mu, logvar, eps)</code> returns $\boldsymbol{\mu} + e^{\frac{1}{2}\log\boldsymbol{\sigma}^2}\odot\boldsymbol{\epsilon}$.</li><li><code>kl_divergence(mu, logvar)</code> returns the KL divergence of each row (summed over the latent dimensions), <b>averaged over the batch</b>: a single-number Tensor.</li></ul>`,
 starter:py`
import numpy as np
from lab import nn


def reparameterise(mu, logvar, eps):
    raise NotImplementedError


def kl_divergence(mu, logvar):
    raise NotImplementedError
`,
 tests:py`
from lab import nn
mu = nn.Tensor([[0.5, -1.0]])
logvar = nn.Tensor([[0.0, np.log(4.0)]])
eps = nn.Tensor([[1.0, 0.5]])
t.check("reparameterise", lambda: reparameterise(mu, logvar, eps).data, np.array([[1.5, 0.0]]))
t.check("KL of the standard normal is 0", lambda: kl_divergence(nn.Tensor(np.zeros((3, 4))), nn.Tensor(np.zeros((3, 4)))).item(), 0.0)
ref = -0.5 * ((1 + 0.0 - 0.25 - 1.0) + (1 + np.log(4) - 1.0 - 4.0))
t.check("KL of the example", lambda: kl_divergence(mu, logvar).item(), ref, tol=1e-5)
rng = np.random.default_rng(0)
M, L = rng.normal(size=(5, 3)), rng.normal(size=(5, 3))
t.check("KL averages over the batch", lambda: kl_divergence(nn.Tensor(M), nn.Tensor(L)).item(), float((-0.5 * (1 + L - M ** 2 - np.exp(L)).sum(axis=1)).mean()), tol=1e-5, hidden=True)
def _gradient():
    m = nn.Tensor(M, requires_grad=True)
    kl_divergence(m, nn.Tensor(L)).backward()
    return m.grad
t.check("the KL gradient for mu is mu / batch", _gradient, M / 5, tol=1e-5, hidden=True)
def _flows():
    m = nn.Tensor(M, requires_grad=True)
    lv = nn.Tensor(L, requires_grad=True)
    reparameterise(m, lv, nn.Tensor(np.ones((5, 3)))).sum().backward()
    return m.grad is not None and lv.grad is not None
t.that("gradients flow through reparameterise", _flows, "mu and logvar both get gradients", hidden=True)`,
 hints:['<code>return mu + (logvar * 0.5).exp() * eps</code>','<code>(-0.5 * (1 + logvar - mu * mu - logvar.exp()).sum(axis=1)).mean()</code>'],
 solution:py`
import numpy as np
from lab import nn
` + VAE_PIECES},

{id:'train-vae',unit:'autoencoders',title:'Training a VAE to generate digits',topics:['ELBO','sampling new images','generative model'],
 learn:[
  {p:'The full VAE loss for each image adds the two parts:'},
  {math:h`L = \underbrace{\text{reconstruction error}}_{\text{rebuild the image}} + \underbrace{D_{\mathrm{KL}}}_{\text{keep codes near } \mathcal{N}(0, 1)}`},
  {p:'(Minimising this is the same as maximising the “evidence lower bound”, or ELBO, from the original paper.) For pixel values between 0 and 1, binary cross-entropy is a good reconstruction error. Because the KL is summed over the latent dimensions, sum the reconstruction error over the 256 pixels too, so the two parts are on the same scale: <code>nn.binary_cross_entropy(logits, x) * 256</code>.'},
  {p:h`The encoder outputs $2 \times$ latent numbers per image; the first half are $\boldsymbol{\mu}$ and the second half $\log\boldsymbol{\sigma}^2$. Slicing a Tensor works like NumPy: <code>h[:, :latent]</code> and <code>h[:, latent:]</code>.`},
  {p:h`Once trained, <b>throw the encoder away</b>. Draw $\mathbf{z}$ from a standard normal and decode it: a brand-new digit that was never in the training set.`},
  {code:py`
z = rng.normal(size=(16, latent))
with nn.no_grad():
    new_digits = model.decoder(nn.Tensor(z)).sigmoid().data.reshape(16, 16, 16)
lab.show_images(new_digits, title="Digits that never existed")`},
  {tip:'The decoder outputs <b>logits</b> (no sigmoid layer), because <code>nn.binary_cross_entropy</code> expects logits. Apply <code>.sigmoid()</code> yourself when you want pixel values.'}
 ],
 task:'<p><code>reparameterise</code> and <code>kl_divergence</code> are provided. Write:</p><ul><li><code>class VAE(nn.Module)</code> with <code>__init__(self, latent=8)</code> creating <code>self.encoder</code> (<code>Linear(256, 128)</code>, <code>ReLU</code>, <code>Linear(128, 2 * latent)</code>) and <code>self.decoder</code> (<code>Linear(latent, 128)</code>, <code>ReLU</code>, <code>Linear(128, 256)</code>), and <code>forward(x, eps)</code> returning <code>(logits, mu, logvar)</code>.</li><li><code>vae_loss(logits, x, mu, logvar)</code>: <code>nn.binary_cross_entropy(logits, x) * 256 + kl_divergence(mu, logvar)</code>.</li><li><code>train_vae(model, X, steps, seed)</code>: Adam (lr 0.002), batches of 64 rows from <code>rng.integers</code>, with <code>eps</code> drawn by <code>rng.normal(size=(64, model.latent))</code>. Return the losses.</li><li><code>sample(model, n, rng)</code>: <code>n</code> new images of shape <code>(n, 16, 16)</code>, pixel values between 0 and 1.</li></ul><p>The average loss over the last 100 of 1500 steps must be under 90 (it starts near 180).</p>',
 timeLimit:180,
 starter:py`
import numpy as np
from lab import nn, data
import lab
` + VAE_PIECES + py`

class VAE(nn.Module):
    def __init__(self, latent=8):
        raise NotImplementedError

    def forward(self, x, eps):
        raise NotImplementedError


def vae_loss(logits, x, mu, logvar):
    raise NotImplementedError


def train_vae(model, X, steps, seed):
    raise NotImplementedError


def sample(model, n, rng):
    raise NotImplementedError


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
# nn.manual_seed(0)
# model = VAE(8)
# losses = train_vae(model, X, 1500, seed=0)
# lab.plot(losses, title="VAE loss")
# lab.show_images(sample(model, 24, np.random.default_rng(1)), title="Digits that never existed")
`,
 tests:py`
from lab import nn, data
nn.manual_seed(0)
x = np.random.default_rng(0).uniform(0, 1, (4, 256))
eps = np.zeros((4, 8))
t.check("forward returns logits (4, 256), mu (4, 8), logvar (4, 8)", lambda: tuple(v.shape for v in VAE(8)(nn.Tensor(x), nn.Tensor(eps))), ((4, 256), (4, 8), (4, 8)))
def _loss_parts():
    m = VAE(8)
    logits, mu, logvar = m(nn.Tensor(x), nn.Tensor(eps))
    expected = nn.binary_cross_entropy(logits, x).item() * 256 + kl_divergence(mu, logvar).item()
    return vae_loss(logits, x, mu, logvar).item(), expected
t.that("vae_loss adds the two parts", lambda: (lambda pair: abs(pair[0] - pair[1]) < 1e-3)(_loss_parts()), "BCE × 256 + KL", hidden=True)
images, _ = data.digits(2000)
X = images.reshape(2000, -1)
model, losses = None, None
def _train():
    global model, losses
    nn.manual_seed(0)
    model = VAE(8)
    losses = train_vae(model, X, 1500, seed=0)
    return float(np.mean(losses[-100:]))
t.that("average loss over the last 100 steps under 90", lambda: _train() < 90, "< 90", lambda: np.mean(losses[-100:]), hidden=True)
t.check("sample shape", lambda: sample(model, 5, np.random.default_rng(1)).shape, (5, 16, 16), hidden=True)
t.that("samples are pixel values between 0 and 1", lambda: (lambda s: s.min() >= 0 and s.max() <= 1)(sample(model, 5, np.random.default_rng(1))), "between 0 and 1", hidden=True)`,
 hints:['In <code>forward</code>: <code>h = self.encoder(x)</code>, <code>mu, logvar = h[:, :self.latent], h[:, self.latent:]</code>, <code>z = reparameterise(mu, logvar, eps)</code>, return <code>self.decoder(z), mu, logvar</code>. Store <code>self.latent = latent</code> in <code>__init__</code>.','In <code>train_vae</code>, each step: draw the batch, then <code>eps = nn.Tensor(rng.normal(size=(64, model.latent)))</code>, forward, <code>vae_loss</code>, zero, backward, step.','<code>sample</code>: <code>z = rng.normal(size=(n, model.latent))</code>, decode with <code>nn.no_grad()</code>, <code>.sigmoid().data.reshape(n, 16, 16)</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab
` + VAE_PIECES + py`

class VAE(nn.Module):
    def __init__(self, latent=8):
        self.latent = latent
        self.encoder = nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 2 * latent))
        self.decoder = nn.Sequential(nn.Linear(latent, 128), nn.ReLU(), nn.Linear(128, 256))

    def forward(self, x, eps):
        h = self.encoder(x)
        mu, logvar = h[:, :self.latent], h[:, self.latent:]
        return self.decoder(reparameterise(mu, logvar, eps)), mu, logvar


def vae_loss(logits, x, mu, logvar):
    return nn.binary_cross_entropy(logits, x) * 256 + kl_divergence(mu, logvar)


def train_vae(model, X, steps, seed):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(model.parameters(), lr=0.002)
    losses = []
    for _ in range(steps):
        x = X[rng.integers(0, len(X), 64)]
        eps = nn.Tensor(rng.normal(size=(64, model.latent)))
        logits, mu, logvar = model(nn.Tensor(x), eps)
        loss = vae_loss(logits, x, mu, logvar)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
    return losses


def sample(model, n, rng):
    z = rng.normal(size=(n, model.latent))
    with nn.no_grad():
        return model.decoder(nn.Tensor(z)).sigmoid().data.reshape(n, 16, 16)


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
nn.manual_seed(0)
model = VAE(8)
losses = train_vae(model, X, 1500, seed=0)
lab.plot(losses, title="VAE loss")
lab.show_images(sample(model, 24, np.random.default_rng(1)), title="Digits that never existed")
`}
);
})();
