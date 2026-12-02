/* ML Lab — Unit 10: Convolutional networks. */
(function(){
const {py,h}=window.MLContent;

const CONV=py`
def convolve2d(image, kernel):
    k = kernel.shape[0]
    out_h, out_w = image.shape[0] - k + 1, image.shape[1] - k + 1
    out = np.zeros((out_h, out_w))
    for i in range(out_h):
        for j in range(out_w):
            out[i, j] = (image[i:i + k, j:j + k] * kernel).sum()
    return out
`;

window.ML_LESSONS.push(
{id:'images-arrays',unit:'cnn',title:'Images are arrays',topics:['pixels','greyscale','RGB channels'],
 learn:[
  {p:'To a computer an image is a grid of numbers. A <b>greyscale</b> image is a 2D array: one brightness value per pixel, here from 0 (black) to 1 (white). A <b>colour</b> image has three numbers per pixel, for red, green and blue, so it’s a 3D array of shape <code>(height, width, 3)</code>. Each of those three layers is called a <b>channel</b>.'},
  {code:py`
import lab
from lab import data

images, labels = data.digits(8)
print(images.shape)              # (8, 16, 16)
print(images[0][5])              # one row of pixels
lab.show_image(images[0], title=f"a {labels[0]}")

rgb = np.zeros((16, 16, 3))
rgb[:, :8, 0] = 1                # left half red
rgb[:8, :, 2] = 1                # top half blue (top-left becomes magenta)
lab.show_image(rgb)`},
  {p:'Simple maths on the array is image editing: <code>1 - image</code> inverts it, <code>image * 0.5</code> darkens it, and slicing crops it.'},
  {p:'To turn colour into grey, take a <b>weighted</b> average of the channels. Our eyes are most sensitive to green and least to blue, so the standard weights are:'},
  {math:h`\text{grey} = 0.299R + 0.587G + 0.114B`},
  {tip:'<code>rgb @ np.array([0.299, 0.587, 0.114])</code> does the weighted sum for every pixel at once, because <code>@</code> works along the last axis.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>invert(image)</code> for values between 0 and 1.</li><li><code>to_greyscale(rgb)</code> turns <code>(h, w, 3)</code> into <code>(h, w)</code> with the weights above.</li><li><code>crop_centre(image, size)</code> returns the <code>size</code> × <code>size</code> square from the middle of a 2D image. When the space left over is odd, the extra pixel goes on the bottom and right (use <code>(height - size) // 2</code> as the top).</li></ul>',
 starter:py`
import numpy as np
import lab
from lab import data


def invert(image):
    raise NotImplementedError


def to_greyscale(rgb):
    raise NotImplementedError


def crop_centre(image, size):
    raise NotImplementedError


images, labels = data.digits(8)
lab.show_images(images, titles=labels)
`,
 tests:py`
t.check("invert([[0, 0.25], [1, 0.5]])", lambda: invert(np.array([[0.0, 0.25], [1.0, 0.5]])), np.array([[1.0, 0.75], [0.0, 0.5]]))
rgb = np.zeros((2, 2, 3))
rgb[0, 0] = [1, 0, 0]
rgb[1, 1] = [1, 1, 1]
t.check("to_greyscale of red, black and white pixels", lambda: to_greyscale(rgb), np.array([[0.299, 0.0], [0.0, 1.0]]))
grid = np.arange(36).reshape(6, 6)
t.check("crop_centre(6x6, 2)", lambda: crop_centre(grid, 2), np.array([[14, 15], [20, 21]]))
t.check("crop_centre(6x6, 3): extra pixel bottom-right", lambda: crop_centre(grid, 3), grid[1:4, 1:4], hidden=True)
R = np.random.default_rng(0).uniform(0, 1, (5, 7, 3))
t.check("to_greyscale on random colours", lambda: to_greyscale(R), R @ np.array([0.299, 0.587, 0.114]), hidden=True)
t.check("crop_centre of a non-square image", lambda: crop_centre(np.arange(40).reshape(5, 8), 3), np.arange(40).reshape(5, 8)[1:4, 2:5], hidden=True)`,
 hints:['<code>invert</code> is <code>1 - image</code>.','<code>rgb @ np.array([0.299, 0.587, 0.114])</code>','<code>top = (image.shape[0] - size) // 2</code>, <code>left = (image.shape[1] - size) // 2</code>, then slice.'],
 solution:py`
import numpy as np
import lab
from lab import data


def invert(image):
    return 1 - image


def to_greyscale(rgb):
    return rgb @ np.array([0.299, 0.587, 0.114])


def crop_centre(image, size):
    top = (image.shape[0] - size) // 2
    left = (image.shape[1] - size) // 2
    return image[top:top + size, left:left + size]


images, labels = data.digits(8)
lab.show_images(images, titles=labels)
lab.show_images([invert(images[0]), crop_centre(images[0], 8)], titles=["inverted", "cropped"])
`},

{id:'convolution',unit:'cnn',title:'Convolution',topics:['kernel','sliding window','edge detection'],
 learn:[
  {p:'An MLP treats an image as one long list of pixels: it has no idea that neighbouring pixels belong together, and a pattern learned in one corner means nothing in another. <b>Convolution</b> fixes both problems.'},
  {p:'Take a small grid of weights called a <b>kernel</b> (or filter), say 3 × 3. Slide it over the image; at each position multiply the overlapping numbers and add them up. The results form a new image, the <b>feature map</b>:'},
  {math:h`\text{out}[i, j] = \sum_{a=0}^{k-1}\sum_{b=0}^{k-1} \text{image}[i + a,\, j + b]\;\text{kernel}[a, b]`},
  {p:'A k × k kernel fits in $(H - k + 1)$ × $(W - k + 1)$ positions, so the output is a little smaller. This is “valid” convolution.'},
  {p:'Different kernels detect different things. This one responds to a change from dark (left) to bright (right), a vertical edge:'},
  {code:py`
vertical_edges = np.array([[-1, 0, 1],
                           [-2, 0, 2],
                           [-1, 0, 1]])     # the Sobel filter`},
  {p:'The key idea of a <b>convolutional neural network</b> (CNN) is that the kernels aren’t designed by hand: they’re <b>learned</b> by gradient descent, and the same few weights are used at every position (<b>weight sharing</b>). A 3 × 3 kernel has just 9 weights, however big the image.'},
  {tip:'Strictly, this is <b>cross-correlation</b>; mathematical convolution flips the kernel first. Deep-learning libraries all use this version and still call it convolution.'}
 ],
 task:'<p>Write <code>convolve2d(image, kernel)</code> for a 2D image and a square kernel, returning the valid output of shape <code>(H − k + 1, W − k + 1)</code>. Loops over the output positions are fine. Then try the edge filter on a digit.</p>',
 starter:py`
import numpy as np
import lab
from lab import data


def convolve2d(image, kernel):
    raise NotImplementedError


images, labels = data.digits(4)
vertical_edges = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
# lab.show_images([images[0], convolve2d(images[0], vertical_edges), convolve2d(images[0], vertical_edges.T)],
#                 titles=["digit", "vertical edges", "horizontal edges"])
`,
 tests:py`
image = np.arange(16.0).reshape(4, 4)
t.check("convolve2d(4x4, ones 2x2)", lambda: convolve2d(image, np.ones((2, 2))), np.array([[10.0, 14.0, 18.0], [26.0, 30.0, 34.0], [42.0, 46.0, 50.0]]))
step = np.zeros((5, 6))
step[:, 3:] = 1
sobel = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
t.check("the Sobel filter finds a vertical edge", lambda: convolve2d(step, sobel), np.array([[0.0, 4.0, 4.0, 0.0]] * 3))
def _reference(img, ker):
    k = ker.shape[0]
    return np.array([[(img[i:i + k, j:j + k] * ker).sum() for j in range(img.shape[1] - k + 1)] for i in range(img.shape[0] - k + 1)])
R = np.random.default_rng(0).normal(size=(9, 7))
K = np.random.default_rng(1).normal(size=(3, 3))
t.check("random 9x7 image, random kernel", lambda: convolve2d(R, K), _reference(R, K), hidden=True)
t.check("a 1x1 kernel just scales", lambda: convolve2d(R, np.array([[2.0]])), 2 * R, hidden=True)
t.check("output shape for a 5x5 kernel on 16x16", lambda: convolve2d(np.zeros((16, 16)), np.ones((5, 5))).shape, (12, 12), hidden=True)`,
 hints:['<code>out = np.zeros((H - k + 1, W - k + 1))</code>, then two loops over <code>i</code> and <code>j</code>.','<code>out[i, j] = (image[i:i + k, j:j + k] * kernel).sum()</code>'],
 solution:py`
import numpy as np
import lab
from lab import data
` + CONV + py`

images, labels = data.digits(4)
vertical_edges = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
lab.show_images([images[0], convolve2d(images[0], vertical_edges), convolve2d(images[0], vertical_edges.T)],
                titles=["digit", "vertical edges", "horizontal edges"])
`},

{id:'padding-stride',unit:'cnn',title:'Padding and stride',topics:['output size','zero padding','stride'],
 learn:[
  {p:'Two settings control the size of a convolution’s output.'},
  {list:['<b>Padding</b> $p$ adds a border of zeros around the image first. With a 3 × 3 kernel and $p = 1$ the output is the same size as the input (“same” padding), and pixels at the edges get as much attention as those in the middle.','<b>Stride</b> $s$ moves the kernel $s$ pixels at a time instead of 1. Stride 2 roughly halves the width and height, a cheap way to shrink feature maps.']},
  {p:'For an input of size $n$, kernel $k$, padding $p$ and stride $s$, the output size is:'},
  {math:h`\left\lfloor \frac{n + 2p - k}{s} \right\rfloor + 1`},
  {p:h`Check: $n = 16$, $k = 3$, $p = 1$, $s = 1$ gives $16$; with $s = 2$ it gives $\lfloor 15/2 \rfloor + 1 = 8$.`},
  {code:py`
padded = np.pad(image, 1)      # a border of zeros, 1 pixel wide
# with stride s, output position (i, j) starts at (i * s, j * s) in the padded image`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>output_size(n, k, padding, stride)</code> using the formula.</li><li><code>convolve2d(image, kernel, padding=0, stride=1)</code>: pad with zeros, then take the kernel’s sum at every <code>stride</code>-th position.</li></ul>',
 starter:py`
import numpy as np


def output_size(n, k, padding, stride):
    raise NotImplementedError


def convolve2d(image, kernel, padding=0, stride=1):
    raise NotImplementedError
`,
 tests:py`
t.check("output_size(16, 3, 1, 1)", lambda: output_size(16, 3, 1, 1), 16)
t.check("output_size(16, 3, 1, 2)", lambda: output_size(16, 3, 1, 2), 8)
image = np.arange(16.0).reshape(4, 4)
t.check("same padding keeps the size", lambda: convolve2d(image, np.ones((3, 3)), padding=1).shape, (4, 4))
t.check("corner value with padding 1", lambda: convolve2d(image, np.ones((3, 3)), padding=1)[0, 0], 0.0 + 1 + 4 + 5)
def _reference(img, ker, p, s):
    img = np.pad(img, p)
    k = ker.shape[0]
    n_h, n_w = (img.shape[0] - k) // s + 1, (img.shape[1] - k) // s + 1
    return np.array([[(img[i * s:i * s + k, j * s:j * s + k] * ker).sum() for j in range(n_w)] for i in range(n_h)])
R = np.random.default_rng(0).normal(size=(9, 9))
K = np.random.default_rng(1).normal(size=(3, 3))
for p, s in [(0, 1), (1, 2), (2, 3), (0, 2)]:
    t.check(f"padding {p}, stride {s}", lambda p=p, s=s: convolve2d(R, K, p, s), _reference(R, K, p, s), hidden=True)
t.check("output_size(7, 3, 0, 2)", lambda: output_size(7, 3, 0, 2), 3, hidden=True)`,
 hints:['<code>output_size</code>: <code>(n + 2 * padding - k) // stride + 1</code>.','Pad first with <code>np.pad(image, padding)</code>; the output has <code>output_size(...)</code> rows and columns.','Output <code>[i, j]</code> uses the patch <code>padded[i * stride:i * stride + k, j * stride:j * stride + k]</code>.'],
 solution:py`
import numpy as np


def output_size(n, k, padding, stride):
    return (n + 2 * padding - k) // stride + 1


def convolve2d(image, kernel, padding=0, stride=1):
    padded = np.pad(image, padding)
    k = kernel.shape[0]
    out_h = output_size(image.shape[0], k, padding, stride)
    out_w = output_size(image.shape[1], k, padding, stride)
    out = np.zeros((out_h, out_w))
    for i in range(out_h):
        for j in range(out_w):
            patch = padded[i * stride:i * stride + k, j * stride:j * stride + k]
            out[i, j] = (patch * kernel).sum()
    return out
`},

{id:'pooling',unit:'cnn',title:'Pooling',topics:['max pooling','average pooling','reshape trick'],
 learn:[
  {p:'<b>Pooling</b> shrinks a feature map by summarising each small block. <b>Max pooling</b> with size 2 keeps the largest value in every 2 × 2 block, halving the width and height.'},
  {code:py`
# 4 x 4 feature map           2 x 2 after max pooling
# [[1, 3, | 2, 0],
#  [4, 2, | 1, 1],     →      [[4, 2],
#  [0, 1, | 5, 6],             [1, 8]]
#  [1, 0, | 7, 8]]`},
  {p:'Why? It keeps the strongest response (“there’s an edge somewhere in here”) while throwing away its exact position, which makes the network more tolerant of small shifts. It also cuts the amount of computation for the layers that follow.'},
  {p:'A neat NumPy trick does it without loops. Reshape <code>(H, W)</code> into <code>(H/s, s, W/s, s)</code>: axes 1 and 3 then run along each block. Take the max over both:'},
  {code:py`
blocks = image.reshape(H // s, s, W // s, s)
pooled = blocks.max(axis=(1, 3))`},
  {tip:'If the size doesn’t divide exactly, crop the leftover rows and columns first: <code>image[:H // s * s, :W // s * s]</code>.'}
 ],
 task:'<p>Write <code>max_pool(image, size)</code> and <code>average_pool(image, size)</code> for a 2D image, cropping any leftover rows and columns at the bottom and right first.</p>',
 starter:py`
import numpy as np


def max_pool(image, size):
    raise NotImplementedError


def average_pool(image, size):
    raise NotImplementedError
`,
 tests:py`
fm = np.array([[1, 3, 2, 0], [4, 2, 1, 1], [0, 1, 5, 6], [1, 0, 7, 8]])
t.check("max_pool(example, 2)", lambda: max_pool(fm, 2), np.array([[4, 2], [1, 8]]))
t.check("average_pool(example, 2)", lambda: average_pool(fm, 2), np.array([[2.5, 1.0], [0.5, 6.5]]))
R = np.random.default_rng(0).normal(size=(7, 9))
ref = np.array([[R[i * 3:i * 3 + 3, j * 3:j * 3 + 3].max() for j in range(3)] for i in range(2)])
t.check("max_pool with leftovers (7x9, size 3)", lambda: max_pool(R, 3), ref, hidden=True)
t.check("average_pool(16x16, 4) shape", lambda: average_pool(np.ones((16, 16)), 4).shape, (4, 4), hidden=True)
t.check("average_pool on random data", lambda: average_pool(R, 2), R[:6, :8].reshape(3, 2, 4, 2).mean(axis=(1, 3)), hidden=True)`,
 hints:['Crop first: <code>h, w = image.shape[0] // size, image.shape[1] // size</code> and <code>image = image[:h * size, :w * size]</code>.','<code>image.reshape(h, size, w, size).max(axis=(1, 3))</code>; use <code>.mean</code> for average pooling.'],
 solution:py`
import numpy as np


def _blocks(image, size):
    h, w = image.shape[0] // size, image.shape[1] // size
    return image[:h * size, :w * size].reshape(h, size, w, size)


def max_pool(image, size):
    return _blocks(image, size).max(axis=(1, 3))


def average_pool(image, size):
    return _blocks(image, size).mean(axis=(1, 3))
`},

{id:'channels-filters',unit:'cnn',title:'Channels and many filters',topics:['input channels','output channels','conv layer'],
 learn:[
  {p:'A real convolutional layer has many kernels, each producing its own feature map. Those maps are stacked into the <b>channels</b> of the output, and the next layer’s kernels look through <b>all</b> of them at once.'},
  {p:h`So in general a kernel is 3D: it spans every input channel. For input $x$ of shape $(C_{\text{in}}, H, W)$ and weights of shape $(C_{\text{out}}, C_{\text{in}}, k, k)$, output channel $o$ is:`},
  {math:h`\text{out}[o, i, j] = b_o + \sum_{c=0}^{C_{\text{in}}-1}\sum_{a,b} x[c,\, i + a,\, j + b]\;w[o, c, a, b]`},
  {p:h`That’s the single-channel convolution for each input channel, added up, plus a bias. Number of parameters: $C_{\text{out}} \times C_{\text{in}} \times k \times k + C_{\text{out}}$. A layer from 8 to 16 channels with 3 × 3 kernels has $16 \times 8 \times 9 + 16 = 1168$.`},
  {p:'In a trained CNN, the first layer’s kernels detect simple things like edges and spots; later layers combine those into strokes, corners and loops; the last layers respond to whole digits or objects.'},
  {tip:'<code>(x[:, i:i + k, j:j + k] * w[o]).sum()</code> does the sum over channels and kernel positions in one go.'}
 ],
 task:'<p>Write <code>conv_layer(x, weights, bias)</code>: <code>x</code> is <code>(C_in, H, W)</code>, <code>weights</code> is <code>(C_out, C_in, k, k)</code> and <code>bias</code> is <code>(C_out,)</code>. Return the valid convolution (no padding, stride 1) of shape <code>(C_out, H − k + 1, W − k + 1)</code>. Also write <code>count_parameters(c_in, c_out, k)</code>.</p>',
 starter:py`
import numpy as np


def conv_layer(x, weights, bias):
    raise NotImplementedError


def count_parameters(c_in, c_out, k):
    raise NotImplementedError
`,
 tests:py`
t.check("count_parameters(8, 16, 3)", lambda: count_parameters(8, 16, 3), 1168)
x = np.ones((2, 3, 3))
w = np.ones((1, 2, 2, 2))
t.check("2 channels of ones, a 2x2x2 kernel of ones", lambda: conv_layer(x, w, np.array([0.5])), np.full((1, 2, 2), 8.5))
rng = np.random.default_rng(0)
X, W, B = rng.normal(size=(3, 7, 6)), rng.normal(size=(4, 3, 3, 3)), rng.normal(size=4)
def _reference():
    out = np.zeros((4, 5, 4))
    for o in range(4):
        for i in range(5):
            for j in range(4):
                out[o, i, j] = B[o] + (X[:, i:i + 3, j:j + 3] * W[o]).sum()
    return out
t.check("random 3-channel input, 4 filters", lambda: conv_layer(X, W, B), _reference(), hidden=True)
t.check("count_parameters(1, 8, 5)", lambda: count_parameters(1, 8, 5), 208, hidden=True)`,
 hints:['Output shape: <code>(weights.shape[0], H - k + 1, W - k + 1)</code>.','Three loops (output channel, row, column), each computing <code>bias[o] + (x[:, i:i + k, j:j + k] * weights[o]).sum()</code>.'],
 solution:py`
import numpy as np


def conv_layer(x, weights, bias):
    c_out, _, k, _ = weights.shape
    out_h, out_w = x.shape[1] - k + 1, x.shape[2] - k + 1
    out = np.zeros((c_out, out_h, out_w))
    for o in range(c_out):
        for i in range(out_h):
            for j in range(out_w):
                out[o, i, j] = bias[o] + (x[:, i:i + k, j:j + k] * weights[o]).sum()
    return out


def count_parameters(c_in, c_out, k):
    return c_out * c_in * k * k + c_out
`},

{id:'im2col',unit:'cnn',title:'Fast convolution with im2col',topics:['im2col','convolution as matmul','speed'],
 learn:[
  {p:'Python loops over every output position are slow. Real libraries turn convolution into one big <b>matrix multiplication</b>, which is extremely fast. The trick is called <b>im2col</b> (“image to columns”):'},
  {steps:['Cut out every k × k patch the kernel would visit and flatten it into a row of $k^2$ numbers.',h`Stack those rows: a matrix of shape $(\text{positions}, k^2)$.`,'Flatten each kernel to $k^2$ numbers too. Now every kernel–patch pair is a dot product, so all of them together are one matrix product.']},
  {math:h`\underbrace{\text{patches}}_{(P,\;k^2)} \;@\; \underbrace{\text{kernels}^{\mathsf{T}}}_{(k^2,\;F)} = \underbrace{\text{outputs}}_{(P,\;F)}`},
  {p:h`Reshape the result to $(F, H', W')$ and you have every feature map. It uses more memory (overlapping patches are copied), but speed wins. <code>lab.nn.Conv2d</code> works this way.`},
  {code:py`
import time
start = time.time()
convolve2d(image, kernel)
print(f"{(time.time() - start) * 1000:.1f} ms")`}
 ],
 task:'<p>Write two functions for a single-channel 2D image (valid convolution, stride 1).</p><ul><li><code>im2col(image, k)</code> returns an array of shape <code>((H − k + 1) × (W − k + 1), k × k)</code>: one flattened patch per row, going along each row of positions first (row 0: columns 0, 1, 2, …, then row 1, …).</li><li><code>conv_via_matmul(image, kernels)</code>: <code>kernels</code> has shape <code>(F, k, k)</code>. Return the <code>F</code> feature maps, shape <code>(F, H − k + 1, W − k + 1)</code>, using one matrix multiplication.</li></ul>',
 starter:py`
import numpy as np


def im2col(image, k):
    raise NotImplementedError


def conv_via_matmul(image, kernels):
    raise NotImplementedError
`,
 tests:py`
image = np.arange(9.0).reshape(3, 3)
t.check("im2col(3x3, 2)", lambda: im2col(image, 2), np.array([[0, 1, 3, 4], [1, 2, 4, 5], [3, 4, 6, 7], [4, 5, 7, 8]], dtype=float))
def _conv(img, ker):
    k = ker.shape[0]
    return np.array([[(img[i:i + k, j:j + k] * ker).sum() for j in range(img.shape[1] - k + 1)] for i in range(img.shape[0] - k + 1)])
rng = np.random.default_rng(0)
R, K = rng.normal(size=(10, 8)), rng.normal(size=(5, 3, 3))
t.check("conv_via_matmul matches a slow convolution", lambda: conv_via_matmul(R, K), np.stack([_conv(R, k) for k in K]))
t.check("im2col shape for 16x16 and k=3", lambda: im2col(np.zeros((16, 16)), 3).shape, (196, 9), hidden=True)
t.check("one 4x4 kernel on a 7x6 image", lambda: conv_via_matmul(R[:7, :6], K[:1, :3, :3]), _conv(R[:7, :6], K[0])[None], hidden=True)`,
 hints:['<code>im2col</code>: loop over <code>i</code> and <code>j</code> and append <code>image[i:i + k, j:j + k].ravel()</code>; then <code>np.array(rows)</code>.','<code>conv_via_matmul</code>: <code>(im2col(image, k) @ kernels.reshape(F, -1).T).T.reshape(F, out_h, out_w)</code>.'],
 solution:py`
import numpy as np


def im2col(image, k):
    out_h, out_w = image.shape[0] - k + 1, image.shape[1] - k + 1
    return np.array([image[i:i + k, j:j + k].ravel() for i in range(out_h) for j in range(out_w)])


def conv_via_matmul(image, kernels):
    f, k, _ = kernels.shape
    out_h, out_w = image.shape[0] - k + 1, image.shape[1] - k + 1
    return (im2col(image, k) @ kernels.reshape(f, -1).T).T.reshape(f, out_h, out_w)
`},

{id:'train-cnn',unit:'cnn',title:'Training a CNN',topics:['Conv2d','MaxPool2d','feature maps'],
 learn:[
  {p:'Now build a real CNN with <code>lab.nn</code>. The classic shape: a few <b>convolution → ReLU → pooling</b> blocks that turn the image into a stack of small feature maps, then flatten and finish with a dense layer.'},
  {code:py`
model = nn.Sequential(
    nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),    # (1, 16, 16) → (8, 8, 8)
    nn.Conv2d(8, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),   # → (16, 4, 4)
    nn.Flatten(),                                                 # → 256
    nn.Linear(256, 10),
)`},
  {p:'Convolution layers expect images as <code>(batch, channels, height, width)</code>, so give the digits a channel axis: <code>images[:, None]</code> turns <code>(n, 16, 16)</code> into <code>(n, 1, 16, 16)</code>.'},
  {p:'This network has only about 3,800 parameters, around a ninth of the MLP you trained, yet it should do better, because the convolutions build in what we know about images: nearby pixels matter together, and a stroke is a stroke wherever it appears.'},
  {code:py`
filters = model.layers[0].weight.data          # (8, 1, 3, 3)
lab.show_images(filters[:, 0], cols=8, title="Learned first-layer filters")`},
  {tip:'Training a CNN takes more computation than an MLP. Expect this one to take several seconds.'}
 ],
 task:'<p>Write <code>build_cnn()</code> (the model above), <code>train(model, images, labels, steps, seed)</code> (Adam with lr 0.003, random batches of 64 from <code>np.random.default_rng(seed).integers</code>; return the losses), and <code>accuracy(model, images, labels)</code>. Images arrive as <code>(n, 16, 16)</code>. The tests train for 300 steps on 1500 digits and need over 95% on 500 unseen ones.</p>',
 timeLimit:240,
 starter:py`
import numpy as np
from lab import nn, data
import lab


def build_cnn():
    raise NotImplementedError


def train(model, images, labels, steps, seed):
    raise NotImplementedError


def accuracy(model, images, labels):
    raise NotImplementedError


images, labels = data.digits(2000)
nn.manual_seed(0)
# model = build_cnn()
# losses = train(model, images[:1500], labels[:1500], 300, seed=0)
# print("test accuracy:", accuracy(model, images[1500:], labels[1500:]))
# lab.show_images(model.layers[0].weight.data[:, 0], cols=8, title="Learned filters")
`,
 tests:py`
from lab import nn, data
t.check("build_cnn has 3,818 parameters", lambda: build_cnn().num_parameters(), 8 * 9 + 8 + 16 * 8 * 9 + 16 + 256 * 10 + 10)
t.check("output for 3 images has shape (3, 10)", lambda: build_cnn()(nn.Tensor(np.zeros((3, 1, 16, 16)))).shape, (3, 10))
images, labels = data.digits(2000)
model = None
def _accuracy():
    global model
    nn.manual_seed(0)
    model = build_cnn()
    train(model, images[:1500], labels[:1500], 300, seed=0)
    return accuracy(model, images[1500:], labels[1500:])
t.that("over 95% on 500 unseen digits", lambda: _accuracy() > 0.95, "> 0.95", lambda: accuracy(model, images[1500:], labels[1500:]), hidden=True)`,
 hints:['Add the channel axis when you make each batch: <code>nn.Tensor(images[batch][:, None])</code>.','The loop is the same as in “Meet lab.nn”, with <code>nn.cross_entropy</code> and <code>nn.Adam(model.parameters(), lr=0.003)</code>.','<code>accuracy</code>: inside <code>with nn.no_grad():</code>, compare <code>model(nn.Tensor(images[:, None])).data.argmax(axis=1)</code> with the labels.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab


def build_cnn():
    return nn.Sequential(
        nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Conv2d(8, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Flatten(),
        nn.Linear(256, 10),
    )


def train(model, images, labels, steps, seed):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(model.parameters(), lr=0.003)
    losses = []
    for _ in range(steps):
        batch = rng.integers(0, len(images), 64)
        loss = nn.cross_entropy(model(nn.Tensor(images[batch][:, None])), labels[batch])
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
    return losses


def accuracy(model, images, labels):
    with nn.no_grad():
        logits = model(nn.Tensor(images[:, None]))
    return (logits.data.argmax(axis=1) == labels).mean()


images, labels = data.digits(2000)
nn.manual_seed(0)
model = build_cnn()
losses = train(model, images[:1500], labels[:1500], 300, seed=0)
print("test accuracy:", accuracy(model, images[1500:], labels[1500:]))
lab.plot(losses, title="Loss")
lab.show_images(model.layers[0].weight.data[:, 0], cols=8, title="Learned first-layer filters")
`}
);
})();
