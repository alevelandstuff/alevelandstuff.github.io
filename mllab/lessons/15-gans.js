/* ML Lab — Unit 15: Generative adversarial networks. */
(function(){
const {py,h}=window.MLContent;

window.ML_LESSONS.push(
{id:'gan-losses',unit:'gans',title:'The GAN game',topics:['generator','discriminator','non-saturating loss'],
 learn:[
  {p:'A <b>generative adversarial network</b> (GAN) trains two networks against each other:'},
  {list:[h`The <b>generator</b> $G$ turns random noise $\mathbf{z}$ into a fake example $G(\mathbf{z})$.`,'The <b>discriminator</b> $D$ looks at an example and outputs a logit: high for “real”, low for “fake”.']},
  {p:'$D$ is trained to tell real from fake; $G$ is trained to fool $D$. It’s like a forger and a detective: as the detective improves, the forger has to improve too, until (ideally) the fakes can’t be told apart from the real thing.'},
  {p:h`With $\sigma$ the sigmoid, the discriminator’s loss is ordinary binary cross-entropy, with real examples labelled 1 and fakes labelled 0:`},
  {math:h`L_D = -\log\sigma\big(D(\mathbf{x})\big) - \log\Big(1 - \sigma\big(D(G(\mathbf{z}))\big)\Big)`},
  {p:'The generator wants its fakes labelled “real”, so in practice it minimises the <b>non-saturating</b> loss:'},
  {math:h`L_G = -\log\sigma\big(D(G(\mathbf{z}))\big)`},
  {p:h`(The original paper had $G$ minimise $\log(1 - \sigma(D(G(\mathbf{z}))))$, but early in training, when $D$ easily spots fakes, that loss is flat and $G$ gets almost no gradient. The non-saturating version has the same goal and much stronger gradients.)`},
  {p:h`For logits, $-\log\sigma(z) = \text{softplus}(-z)$ and $-\log(1 - \sigma(z)) = \text{softplus}(z)$, where $\text{softplus}(z) = \log(1 + e^z)$. <code>np.logaddexp(0, z)</code> computes softplus without overflowing.`}
 ],
 task:'<p>Write three NumPy functions; each loss is averaged over the batch.</p><ul><li><code>softplus(z)</code>, stable for large positive and negative <i>z</i>.</li><li><code>discriminator_loss(real_logits, fake_logits)</code>: the mean of softplus(−real) plus the mean of softplus(fake).</li><li><code>generator_loss(fake_logits)</code>: the mean of softplus(−fake).</li></ul>',
 starter:py`
import numpy as np


def softplus(z):
    raise NotImplementedError


def discriminator_loss(real_logits, fake_logits):
    raise NotImplementedError


def generator_loss(fake_logits):
    raise NotImplementedError
`,
 tests:py`
t.check("softplus(0) = log 2", lambda: float(softplus(np.array(0.0))), np.log(2))
t.check("softplus(±1000) without overflow", lambda: softplus(np.array([-1000.0, 1000.0])), np.array([0.0, 1000.0]))
real, fake = np.array([2.0, 0.5]), np.array([-1.0, 1.0])
sp = lambda z: np.log1p(np.exp(z))
t.check("discriminator_loss", lambda: discriminator_loss(real, fake), sp(-real).mean() + sp(fake).mean())
t.check("generator_loss", lambda: generator_loss(fake), sp(-fake).mean(), hidden=True)
t.that("a perfect discriminator has a tiny loss", lambda: discriminator_loss(np.array([20.0]), np.array([-20.0])) < 1e-6, "close to 0", hidden=True)
t.that("the generator loss falls as the fakes look more real", lambda: generator_loss(np.array([3.0])) < generator_loss(np.array([0.0])) < generator_loss(np.array([-3.0])), "decreasing", hidden=True)`,
 hints:['<code>softplus</code>: <code>np.logaddexp(0, z)</code>.','<code>softplus(-real_logits).mean() + softplus(fake_logits).mean()</code>','<code>softplus(-fake_logits).mean()</code>'],
 solution:py`
import numpy as np


def softplus(z):
    return np.logaddexp(0, z)


def discriminator_loss(real_logits, fake_logits):
    return softplus(-real_logits).mean() + softplus(fake_logits).mean()


def generator_loss(fake_logits):
    return softplus(-fake_logits).mean()
`},

{id:'gan-1d',unit:'gans',title:'A GAN that learns a distribution',topics:['alternating updates','detach','mode collapse'],
 learn:[
  {p:h`Start small: real “data” is just numbers drawn from a normal distribution with mean 4 and standard deviation 1.25. The generator turns noise $z \sim \mathcal{N}(0, 1)$ into numbers, and has to learn to produce that distribution without ever being told its formula.`},
  {p:'Each training step alternates between the two players:'},
  {steps:['<b>Discriminator step</b>: real batch labelled 1, fake batch labelled 0. Use <code>fake.detach()</code> so this step’s gradients don’t flow into the generator.','<b>Generator step</b>: generate a batch, pass it through $D$, and compute the loss as if the fakes were labelled 1. Only update $G$’s parameters.']},
  {code:py`
d_loss = nn.binary_cross_entropy(D(real), ones) + nn.binary_cross_entropy(D(fake.detach()), zeros)
...
g_loss = nn.binary_cross_entropy(D(G(z)), ones)     # fool D
optimiser_G.zero_grad()
g_loss.backward()                                    # fills D's grads too, but only G is stepped
optimiser_G.step()`},
  {p:'Each player has its own optimiser over its own parameters. Remember to zero a player’s gradients before its own backward pass.'},
  {warn:'GANs are famously temperamental. A common failure is <b>mode collapse</b>: the generator finds one output that fools $D$ and produces little else, so its samples have far less variety than the real data. Try a few seeds and you’ll probably see it.'}
 ],
 task:'<p>Write <code>train_gan_1d(steps, seed)</code>. Set <code>nn.manual_seed(seed)</code> and <code>rng = np.random.default_rng(seed)</code>, then build</p><ul><li><code>G = nn.Sequential(nn.Linear(1, 16), nn.ReLU(), nn.Linear(16, 1))</code></li><li><code>D = nn.Sequential(nn.Linear(1, 32), nn.ReLU(), nn.Linear(32, 1))</code></li></ul><p>with an Adam optimiser each (lr 0.003). Each step: draw 64 real numbers with <code>rng.normal(4, 1.25, (64, 1))</code> and 64 noise values with <code>rng.normal(size=(64, 1))</code>, then do one discriminator step and one generator step (using the same noise). Return <code>G</code>.</p><p>After 1500 steps the generated numbers should have a mean near 4.</p>',
 timeLimit:120,
 starter:py`
import numpy as np
from lab import nn
import lab


def train_gan_1d(steps, seed):
    raise NotImplementedError


# G = train_gan_1d(1500, seed=1)
# with nn.no_grad():
#     samples = G(nn.Tensor(np.random.default_rng(9).normal(size=(2000, 1)))).data.ravel()
# print("mean", samples.mean().round(2), "std", samples.std().round(2), "(target 4 and 1.25)")
# counts, edges = np.histogram(samples, bins=20, range=(-1, 9))
# lab.bar(counts, labels=[f"{e:.1f}" for e in edges[:-1]], title="Generated numbers")
`,
 tests:py`
from lab import nn
G = None
def _samples():
    global G
    G = train_gan_1d(1500, seed=1)
    with nn.no_grad():
        return G(nn.Tensor(np.random.default_rng(9).normal(size=(2000, 1)))).data.ravel()
samples = []
t.that("generated mean within 0.6 of 4", lambda: samples.append(_samples()) or abs(samples[-1].mean() - 4) < 0.6, "about 4", lambda: samples[-1].mean())
t.that("the generator produces a spread of values, not one number", lambda: samples[-1].std() > 0.4, "std above 0.4", lambda: samples[-1].std(), hidden=True)
t.check("G maps 1 number to 1 number", lambda: G(nn.Tensor(np.zeros((3, 1)))).shape, (3, 1), hidden=True)`,
 hints:['Real and fake labels: <code>ones = np.ones((64, 1))</code>, <code>zeros = np.zeros((64, 1))</code>.','Discriminator step: <code>fake = G(nn.Tensor(z))</code>, then the <code>d_loss</code> line from “The idea”, <code>opt_D.zero_grad()</code>, backward, <code>opt_D.step()</code>.','Generator step: <code>g_loss = nn.binary_cross_entropy(D(G(nn.Tensor(z))), ones)</code>, then <code>opt_G.zero_grad()</code>, backward, <code>opt_G.step()</code>.'],
 solution:py`
import numpy as np
from lab import nn
import lab


def train_gan_1d(steps, seed):
    nn.manual_seed(seed)
    rng = np.random.default_rng(seed)
    G = nn.Sequential(nn.Linear(1, 16), nn.ReLU(), nn.Linear(16, 1))
    D = nn.Sequential(nn.Linear(1, 32), nn.ReLU(), nn.Linear(32, 1))
    opt_G = nn.Adam(G.parameters(), lr=0.003)
    opt_D = nn.Adam(D.parameters(), lr=0.003)
    ones, zeros = np.ones((64, 1)), np.zeros((64, 1))
    for _ in range(steps):
        real = nn.Tensor(rng.normal(4, 1.25, (64, 1)))
        z = nn.Tensor(rng.normal(size=(64, 1)))
        fake = G(z)
        d_loss = nn.binary_cross_entropy(D(real), ones) + nn.binary_cross_entropy(D(fake.detach()), zeros)
        opt_D.zero_grad()
        d_loss.backward()
        opt_D.step()
        g_loss = nn.binary_cross_entropy(D(G(z)), ones)
        opt_G.zero_grad()
        g_loss.backward()
        opt_G.step()
    return G


G = train_gan_1d(1500, seed=1)
with nn.no_grad():
    samples = G(nn.Tensor(np.random.default_rng(9).normal(size=(2000, 1)))).data.ravel()
print("mean", samples.mean().round(2), "std", samples.std().round(2), "(target 4 and 1.25)")
counts, edges = np.histogram(samples, bins=20, range=(-1, 9))
lab.bar(counts, labels=[f"{e:.1f}" for e in edges[:-1]], title="Generated numbers")
`},

{id:'gan-images',unit:'gans',title:'A GAN that draws',topics:['image GAN','Adam β₁ = 0.5','evaluating samples'],
 learn:[
  {p:'Now the generator draws pictures. It maps a 16-number noise vector to 256 pixel logits; a sigmoid turns them into pixel values. The discriminator takes 256 pixels and outputs one logit. The training loop is exactly the 1D one.'},
  {code:py`
G = nn.Sequential(nn.Linear(16, 128), nn.ReLU(), nn.Linear(128, 256))    # then .sigmoid()
D = nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 1))`},
  {p:h`Two tricks from experience make GANs train more reliably: a smaller learning rate (0.001), and Adam’s $\beta_1$ lowered from 0.9 to 0.5, so the optimisers’ momentum reacts faster as the opponent changes.`},
  {p:'How do you know if a GAN is any good? Its losses don’t tell you much, because each player’s loss depends on how good the other is. In practice people look at the samples and use statistics comparing generated images with real ones. Two simple checks:'},
  {list:['<b>Brightness</b>: the average pixel value should match the real images’.','<b>Diversity</b>: how much each pixel varies across samples. If it’s far below the real data’s, the generator has <b>mode-collapsed</b> into drawing nearly the same picture every time.']},
  {tip:'Famous image GANs (DCGAN, StyleGAN) use convolutional layers and many more tricks, and produced the first photo-realistic fake faces. Diffusion models (next unit) have since largely taken over, partly because they’re far more stable to train.'}
 ],
 task:'<p>The real images are 1000 circles. Write:</p><ul><li><code>train_image_gan(X, steps, seed)</code>: <code>nn.manual_seed(seed)</code>, <code>rng = np.random.default_rng(seed)</code>, <code>G</code> and <code>D</code> as above, Adam with <code>lr=0.001, betas=(0.5, 0.999)</code> for each. Each step: 64 real rows (<code>rng.integers</code>), noise <code>rng.normal(size=(64, 16))</code>, a discriminator step then a generator step. Return <code>G</code>.</li><li><code>generate(G, n, rng)</code> returns <code>n</code> images of shape <code>(n, 16, 16)</code> (sigmoid of the output).</li><li><code>diversity(images)</code>: the per-pixel standard deviation across the images, averaged over pixels.</li></ul>',
 timeLimit:240,
 starter:py`
import numpy as np
from lab import nn, data
import lab


def train_image_gan(X, steps, seed):
    raise NotImplementedError


def generate(G, n, rng):
    raise NotImplementedError


def diversity(images):
    raise NotImplementedError


images, _ = data.shapes(1000, 16, kinds=("circle",))
X = images.reshape(len(images), -1)
# G = train_image_gan(X, 1500, seed=0)
# fakes = generate(G, 24, np.random.default_rng(1))
# lab.show_images(fakes, title="Circles drawn by a GAN")
# print("diversity: real", diversity(images).round(3), "fake", diversity(fakes).round(3))
`,
 tests:py`
from lab import nn, data
t.check("diversity of two images", lambda: diversity(np.array([[[0.0, 1.0]], [[1.0, 1.0]]])), 0.25)
images, _ = data.shapes(1000, 16, kinds=("circle",))
X = images.reshape(1000, -1)
fakes = []
def _train():
    G = train_image_gan(X, 1500, seed=0)
    fakes.append(generate(G, 64, np.random.default_rng(9)))
    return fakes[-1].shape
t.check("generate shape", _train, (64, 16, 16), hidden=True)
t.that("fakes are about as bright as real circles", lambda: abs(fakes[-1].mean() - images.mean()) < 0.06, f"mean near {images.mean():.2f}", lambda: fakes[-1].mean(), hidden=True)
t.that("fakes aren't all the same (no mode collapse)", lambda: diversity(fakes[-1]) > 0.1, "diversity above 0.1", lambda: diversity(fakes[-1]), hidden=True)`,
 hints:['The loop is the same as in the 1D lesson. Make the fakes with <code>G(nn.Tensor(z)).sigmoid()</code> in both steps.','<code>generate</code>: <code>with nn.no_grad(): out = G(nn.Tensor(rng.normal(size=(n, 16)))).sigmoid().data</code>, then reshape.','<code>diversity</code>: <code>images.std(axis=0).mean()</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab


def train_image_gan(X, steps, seed):
    nn.manual_seed(seed)
    rng = np.random.default_rng(seed)
    G = nn.Sequential(nn.Linear(16, 128), nn.ReLU(), nn.Linear(128, 256))
    D = nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 1))
    opt_G = nn.Adam(G.parameters(), lr=0.001, betas=(0.5, 0.999))
    opt_D = nn.Adam(D.parameters(), lr=0.001, betas=(0.5, 0.999))
    ones, zeros = np.ones((64, 1)), np.zeros((64, 1))
    for _ in range(steps):
        real = nn.Tensor(X[rng.integers(0, len(X), 64)])
        z = nn.Tensor(rng.normal(size=(64, 16)))
        fake = G(z).sigmoid()
        d_loss = nn.binary_cross_entropy(D(real), ones) + nn.binary_cross_entropy(D(fake.detach()), zeros)
        opt_D.zero_grad()
        d_loss.backward()
        opt_D.step()
        g_loss = nn.binary_cross_entropy(D(G(z).sigmoid()), ones)
        opt_G.zero_grad()
        g_loss.backward()
        opt_G.step()
    return G


def generate(G, n, rng):
    with nn.no_grad():
        return G(nn.Tensor(rng.normal(size=(n, 16)))).sigmoid().data.reshape(n, 16, 16)


def diversity(images):
    return float(images.std(axis=0).mean())


images, _ = data.shapes(1000, 16, kinds=("circle",))
X = images.reshape(len(images), -1)
G = train_image_gan(X, 1500, seed=0)
fakes = generate(G, 24, np.random.default_rng(1))
lab.show_images(fakes, title="Circles drawn by a GAN")
print("diversity: real", round(diversity(images), 3), "fake", round(diversity(fakes), 3))
`}
);
})();
