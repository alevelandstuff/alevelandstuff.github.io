"""lab.nn — a small deep-learning library built on NumPy, with automatic differentiation.

It works like a tiny PyTorch. You build models from layers, compute a loss, call
loss.backward() to fill in every parameter's .grad, then let an optimiser update them.

    from lab import nn
    model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))
    optimiser = nn.Adam(model.parameters(), lr=0.01)
    for step in range(200):
        loss = nn.cross_entropy(model(nn.Tensor(X)), y)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()

Tensors:  Tensor(data, requires_grad=False); .data (a NumPy array), .grad, .shape, .T, .item(), .backward()
Maths:    + - * / ** @, .sum(axis), .mean(axis), .var(axis), .exp(), .log(), .sqrt(), .tanh(), .relu(), .sigmoid(),
          .reshape(...), .transpose(...), .max(axis), indexing with [ ], .masked_fill(mask, value)
Functions: relu, tanh, sigmoid, gelu, softmax, log_softmax, cross_entropy, mse, binary_cross_entropy,
          concat, stack, dropout, layer_norm, conv2d, max_pool2d, no_grad, manual_seed
Layers:   Linear, Embedding, LayerNorm, Dropout, Conv2d, MaxPool2d, Flatten, ReLU, Tanh, GELU, Sigmoid, Sequential, Module
Optimisers: SGD(params, lr, momentum=0.0, weight_decay=0.0), Adam(params, lr=0.001, betas=(0.9, 0.999), weight_decay=0.0)
"""
import numpy as np

DTYPE = np.float32
_generator = np.random.default_rng(0)
_grad_enabled = [True]


def manual_seed(seed):
    """Makes weight initialisation and dropout repeatable."""
    global _generator
    _generator = np.random.default_rng(seed)


def rng():
    """The random generator lab.nn uses (seeded with manual_seed)."""
    return _generator


class no_grad:
    """with nn.no_grad(): ... runs without building a graph (faster; for evaluation and sampling)."""

    def __enter__(self):
        _grad_enabled.append(False)

    def __exit__(self, *exc):
        _grad_enabled.pop()
        return False


def _unbroadcast(grad, shape):
    """Sums a gradient back down to the shape of the tensor it belongs to (undoing broadcasting)."""
    while grad.ndim > len(shape):
        grad = grad.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and grad.shape[axis] != 1:
            grad = grad.sum(axis=axis, keepdims=True)
    return grad.reshape(shape)


def _as_tensor(value):
    return value if isinstance(value, Tensor) else Tensor(value)


class Tensor:
    __array_priority__ = 1000  # so numpy_array * tensor uses Tensor.__rmul__

    def __init__(self, data, requires_grad=False, _parents=(), _backward=None):
        if isinstance(data, Tensor):
            data = data.data
        array = np.asarray(data)
        self.data = array.astype(DTYPE) if array.dtype != DTYPE else array
        self.grad = None
        self.requires_grad = bool(requires_grad)
        self._parents = _parents
        self._backward = _backward

    # ----- basics -----
    shape = property(lambda self: self.data.shape)
    ndim = property(lambda self: self.data.ndim)
    size = property(lambda self: self.data.size)
    T = property(lambda self: self.transpose())

    def __len__(self):
        return len(self.data)

    def __repr__(self):
        body = np.array2string(self.data, precision=4, threshold=20, edgeitems=2, separator=", ")
        return "Tensor(" + body + (", requires_grad=True" if self.requires_grad else "") + ")"

    def item(self):
        return float(self.data.reshape(-1)[0]) if self.data.size == 1 else self.data.item()

    def numpy(self):
        return self.data

    def detach(self):
        return Tensor(self.data.copy())

    def zero_grad(self):
        self.grad = None

    # ----- graph building -----
    @staticmethod
    def _make(data, parents, backward):
        parents = tuple(p for p in parents if isinstance(p, Tensor))
        needs = _grad_enabled[-1] and any(p.requires_grad for p in parents)
        out = Tensor(data, requires_grad=needs)
        if needs:
            out._parents = parents
            out._backward = backward
        return out

    def _add_grad(self, grad):
        if not self.requires_grad:
            return
        grad = _unbroadcast(np.asarray(grad, dtype=DTYPE), self.data.shape)
        self.grad = grad.copy() if self.grad is None else self.grad + grad

    def backward(self, grad=None):
        """Fills in .grad for every tensor that this one was calculated from."""
        if grad is None:
            if self.data.size != 1:
                raise ValueError("backward() needs a single number (like a loss). This tensor has shape %s." % (self.data.shape,))
            grad = np.ones_like(self.data)
        order, seen = [], set()

        def visit(node):
            stack = [(node, False)]
            while stack:
                current, expanded = stack.pop()
                if expanded:
                    order.append(current)
                    continue
                if id(current) in seen:
                    continue
                seen.add(id(current))
                stack.append((current, True))
                for parent in current._parents:
                    if id(parent) not in seen:
                        stack.append((parent, False))

        visit(self)
        self.grad = np.asarray(grad, dtype=DTYPE) + (0 if self.grad is None else self.grad)
        for node in reversed(order):
            if node._backward is not None and node.grad is not None:
                node._backward(node.grad)

    # ----- arithmetic -----
    def __add__(self, other):
        other = _as_tensor(other)
        out = Tensor._make(self.data + other.data, (self, other), lambda g: (self._add_grad(g), other._add_grad(g)))
        return out

    __radd__ = __add__

    def __neg__(self):
        return Tensor._make(-self.data, (self,), lambda g: self._add_grad(-g))

    def __sub__(self, other):
        return self + (-_as_tensor(other))

    def __rsub__(self, other):
        return _as_tensor(other) + (-self)

    def __mul__(self, other):
        other = _as_tensor(other)
        return Tensor._make(self.data * other.data, (self, other),
                            lambda g: (self._add_grad(g * other.data), other._add_grad(g * self.data)))

    __rmul__ = __mul__

    def __truediv__(self, other):
        other = _as_tensor(other)
        return Tensor._make(self.data / other.data, (self, other),
                            lambda g: (self._add_grad(g / other.data), other._add_grad(-g * self.data / other.data ** 2)))

    def __rtruediv__(self, other):
        return _as_tensor(other) / self

    def __pow__(self, power):
        if isinstance(power, Tensor):
            raise TypeError("lab.nn only supports raising a tensor to a plain number, like x ** 2")
        return Tensor._make(self.data ** power, (self,), lambda g: self._add_grad(g * power * self.data ** (power - 1)))

    def __matmul__(self, other):
        other = _as_tensor(other)
        if self.ndim < 2 or other.ndim < 2:
            raise ValueError("@ in lab.nn needs tensors with at least 2 dimensions (got shapes %s and %s)" % (self.shape, other.shape))

        def backward(g):
            self._add_grad(g @ np.swapaxes(other.data, -1, -2))
            other._add_grad(np.swapaxes(self.data, -1, -2) @ g)

        return Tensor._make(self.data @ other.data, (self, other), backward)

    def __rmatmul__(self, other):
        return _as_tensor(other) @ self

    # ----- comparisons give plain NumPy arrays (no gradient) -----
    def __gt__(self, other):
        return self.data > _as_tensor(other).data

    def __lt__(self, other):
        return self.data < _as_tensor(other).data

    # ----- reductions -----
    def sum(self, axis=None, keepdims=False):
        def backward(g):
            if axis is not None and not keepdims:
                g = np.expand_dims(g, axis)
            self._add_grad(np.broadcast_to(g, self.data.shape))

        return Tensor._make(self.data.sum(axis=axis, keepdims=keepdims), (self,), backward)

    def mean(self, axis=None, keepdims=False):
        count = self.data.size if axis is None else np.prod([self.data.shape[a] for a in np.atleast_1d(axis)])
        return self.sum(axis=axis, keepdims=keepdims) * (1.0 / count)

    def var(self, axis=None, keepdims=False):
        centred = self - self.mean(axis=axis, keepdims=True)
        return (centred * centred).mean(axis=axis, keepdims=keepdims)

    def max(self, axis=None, keepdims=False):
        result = self.data.max(axis=axis, keepdims=True)

        def backward(g):
            if axis is not None and not keepdims:
                g = np.expand_dims(g, axis)
            mask = (self.data == result)
            mask = mask / mask.sum(axis=axis, keepdims=True)
            self._add_grad(mask * g)

        return Tensor._make(result if keepdims else (result.reshape(()) if axis is None else np.squeeze(result, axis)), (self,), backward)

    # ----- element-wise functions -----
    def exp(self):
        e = np.exp(self.data)
        return Tensor._make(e, (self,), lambda g: self._add_grad(g * e))

    def log(self):
        return Tensor._make(np.log(self.data), (self,), lambda g: self._add_grad(g / self.data))

    def sqrt(self):
        r = np.sqrt(self.data)
        return Tensor._make(r, (self,), lambda g: self._add_grad(g * 0.5 / r))

    def tanh(self):
        t = np.tanh(self.data)
        return Tensor._make(t, (self,), lambda g: self._add_grad(g * (1 - t * t)))

    def relu(self):
        return Tensor._make(np.maximum(self.data, 0), (self,), lambda g: self._add_grad(g * (self.data > 0)))

    def sigmoid(self):
        s = 1 / (1 + np.exp(-np.clip(self.data, -60, 60)))
        return Tensor._make(s, (self,), lambda g: self._add_grad(g * s * (1 - s)))

    def abs(self):
        return Tensor._make(np.abs(self.data), (self,), lambda g: self._add_grad(g * np.sign(self.data)))

    # ----- shape -----
    def reshape(self, *shape):
        if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
            shape = tuple(shape[0])
        return Tensor._make(self.data.reshape(shape), (self,), lambda g: self._add_grad(g.reshape(self.data.shape)))

    def transpose(self, *axes):
        if len(axes) == 1 and isinstance(axes[0], (tuple, list)):
            axes = tuple(axes[0])
        if not axes:
            axes = tuple(range(self.ndim))[::-1]
        if len(axes) == 2 and self.ndim > 2:  # swap two axes, like torch.transpose(a, b)
            order = list(range(self.ndim))
            order[axes[0]], order[axes[1]] = order[axes[1]], order[axes[0]]
            axes = tuple(order)
        inverse = np.argsort(axes)
        return Tensor._make(np.transpose(self.data, axes), (self,), lambda g: self._add_grad(np.transpose(g, inverse)))

    def __getitem__(self, index):
        if isinstance(index, Tensor):
            index = index.data.astype(int)
        elif isinstance(index, tuple):
            index = tuple(i.data.astype(int) if isinstance(i, Tensor) else i for i in index)

        def backward(g):
            full = np.zeros_like(self.data)
            np.add.at(full, index, g)
            self._add_grad(full)

        return Tensor._make(self.data[index], (self,), backward)

    def masked_fill(self, mask, value):
        """Replaces the entries where mask is True with value (eg -inf before a softmax)."""
        mask = np.asarray(mask.data if isinstance(mask, Tensor) else mask, dtype=bool)
        return Tensor._make(np.where(mask, DTYPE(value), self.data), (self,), lambda g: self._add_grad(np.where(mask, 0, g)))


# ---------------------------------------------------------------------------
# Functions
# ---------------------------------------------------------------------------
def tensor(data, requires_grad=False):
    return Tensor(data, requires_grad=requires_grad)


def relu(x):
    return _as_tensor(x).relu()


def tanh(x):
    return _as_tensor(x).tanh()


def sigmoid(x):
    return _as_tensor(x).sigmoid()


def gelu(x):
    x = _as_tensor(x)
    inner = np.sqrt(2 / np.pi) * (x.data + 0.044715 * x.data ** 3)
    t = np.tanh(inner)
    out = 0.5 * x.data * (1 + t)

    def backward(g):
        d_inner = np.sqrt(2 / np.pi) * (1 + 3 * 0.044715 * x.data ** 2)
        x._add_grad(g * (0.5 * (1 + t) + 0.5 * x.data * (1 - t * t) * d_inner))

    return Tensor._make(out, (x,), backward)


def softmax(x, axis=-1):
    x = _as_tensor(x)
    shifted = x.data - x.data.max(axis=axis, keepdims=True)
    e = np.exp(shifted)
    s = e / e.sum(axis=axis, keepdims=True)
    return Tensor._make(s, (x,), lambda g: x._add_grad(s * (g - (g * s).sum(axis=axis, keepdims=True))))


def log_softmax(x, axis=-1):
    x = _as_tensor(x)
    shifted = x.data - x.data.max(axis=axis, keepdims=True)
    log_sum = np.log(np.exp(shifted).sum(axis=axis, keepdims=True))
    out = shifted - log_sum
    s = np.exp(out)
    return Tensor._make(out, (x,), lambda g: x._add_grad(g - s * g.sum(axis=axis, keepdims=True)))


def cross_entropy(logits, targets):
    """Average cross-entropy between logits (..., classes) and integer class targets (...)."""
    logits = _as_tensor(logits)
    targets = np.asarray(targets.data if isinstance(targets, Tensor) else targets).astype(int)
    classes = logits.shape[-1]
    flat = logits.data.reshape(-1, classes)
    flat_targets = targets.reshape(-1)
    if flat.shape[0] != flat_targets.shape[0]:
        raise ValueError("cross_entropy got %d sets of scores but %d targets" % (flat.shape[0], flat_targets.shape[0]))
    shifted = flat - flat.max(axis=1, keepdims=True)
    log_probs = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    count = flat.shape[0]
    loss = -log_probs[np.arange(count), flat_targets].mean()

    def backward(g):
        grad = np.exp(log_probs)
        grad[np.arange(count), flat_targets] -= 1
        logits._add_grad((grad * (g / count)).reshape(logits.shape))

    return Tensor._make(np.asarray(loss), (logits,), backward)


def mse(prediction, target):
    """Mean squared error."""
    difference = _as_tensor(prediction) - _as_tensor(target)
    return (difference * difference).mean()


def binary_cross_entropy(logits, targets):
    """Binary cross-entropy for raw scores (logits) and 0/1 targets. Numerically stable."""
    logits = _as_tensor(logits)
    y = np.asarray(targets.data if isinstance(targets, Tensor) else targets, dtype=DTYPE)
    z = logits.data
    loss = (np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))).mean()
    count = z.size

    def backward(g):
        p = 1 / (1 + np.exp(-np.clip(z, -60, 60)))
        logits._add_grad((p - y) * (g / count))

    return Tensor._make(np.asarray(loss), (logits,), backward)


def concat(tensors, axis=-1):
    tensors = [_as_tensor(t) for t in tensors]
    sizes = [t.shape[axis] for t in tensors]
    splits = np.cumsum(sizes)[:-1]

    def backward(g):
        for t, piece in zip(tensors, np.split(g, splits, axis=axis)):
            t._add_grad(piece)

    return Tensor._make(np.concatenate([t.data for t in tensors], axis=axis), tuple(tensors), backward)


def stack(tensors, axis=0):
    tensors = [_as_tensor(t) for t in tensors]

    def backward(g):
        for i, t in enumerate(tensors):
            t._add_grad(np.take(g, i, axis=axis))

    return Tensor._make(np.stack([t.data for t in tensors], axis=axis), tuple(tensors), backward)


def dropout(x, p=0.1, training=True):
    x = _as_tensor(x)
    if not training or p == 0:
        return x
    keep = (_generator.random(x.shape) >= p).astype(DTYPE) / (1 - p)
    return x * keep


def layer_norm(x, weight=None, bias=None, eps=1e-5):
    x = _as_tensor(x)
    mean = x.data.mean(axis=-1, keepdims=True)
    variance = x.data.var(axis=-1, keepdims=True)
    inv = 1 / np.sqrt(variance + eps)
    normed = (x.data - mean) * inv
    n = x.shape[-1]

    def backward(g):
        x._add_grad(inv / n * (n * g - g.sum(-1, keepdims=True) - normed * (g * normed).sum(-1, keepdims=True)))

    out = Tensor._make(normed, (x,), backward)
    if weight is not None:
        out = out * weight
    if bias is not None:
        out = out + bias
    return out


def _im2col(images, k, stride, padding):
    n, c, h, w = images.shape
    if padding:
        images = np.pad(images, ((0, 0), (0, 0), (padding, padding), (padding, padding)))
    out_h, out_w = (h + 2 * padding - k) // stride + 1, (w + 2 * padding - k) // stride + 1
    columns = np.empty((n, c, k, k, out_h, out_w), dtype=images.dtype)
    for dy in range(k):
        for dx in range(k):
            columns[:, :, dy, dx] = images[:, :, dy:dy + stride * out_h:stride, dx:dx + stride * out_w:stride]
    return columns.transpose(0, 4, 5, 1, 2, 3).reshape(n * out_h * out_w, c * k * k), out_h, out_w


def _col2im(columns, shape, k, stride, padding, out_h, out_w):
    n, c, h, w = shape
    columns = columns.reshape(n, out_h, out_w, c, k, k).transpose(0, 3, 4, 5, 1, 2)
    images = np.zeros((n, c, h + 2 * padding, w + 2 * padding), dtype=columns.dtype)
    for dy in range(k):
        for dx in range(k):
            images[:, :, dy:dy + stride * out_h:stride, dx:dx + stride * out_w:stride] += columns[:, :, dy, dx]
    return images[:, :, padding:padding + h, padding:padding + w] if padding else images


def conv2d(x, weight, bias=None, stride=1, padding=0):
    """x: (batch, in_channels, height, width); weight: (out_channels, in_channels, k, k)."""
    x, weight = _as_tensor(x), _as_tensor(weight)
    out_channels, _, k, _ = weight.shape
    columns, out_h, out_w = _im2col(x.data, k, stride, padding)
    flat_weight = weight.data.reshape(out_channels, -1)
    out = (columns @ flat_weight.T).reshape(x.shape[0], out_h, out_w, out_channels).transpose(0, 3, 1, 2)

    def backward(g):
        g_flat = g.transpose(0, 2, 3, 1).reshape(-1, out_channels)
        weight._add_grad((g_flat.T @ columns).reshape(weight.shape))
        x._add_grad(_col2im(g_flat @ flat_weight, x.shape, k, stride, padding, out_h, out_w))

    result = Tensor._make(np.ascontiguousarray(out), (x, weight), backward)
    if bias is not None:
        result = result + bias.reshape(1, out_channels, 1, 1)
    return result


def max_pool2d(x, size=2):
    """Keeps the largest value in each size x size block. x: (batch, channels, height, width)."""
    x = _as_tensor(x)
    n, c, h, w = x.shape
    rows, cols = h // size, w // size
    blocks = x.data[:, :, :rows * size, :cols * size].reshape(n, c, rows, size, cols, size)
    out = blocks.max(axis=(3, 5))
    mask = blocks == out[:, :, :, None, :, None]
    mask = mask / mask.sum(axis=(3, 5), keepdims=True)

    def backward(g):
        grad = np.zeros_like(x.data)
        grad[:, :, :rows * size, :cols * size] = (mask * g[:, :, :, None, :, None]).reshape(n, c, rows * size, cols * size)
        x._add_grad(grad)

    return Tensor._make(out, (x,), backward)


# ---------------------------------------------------------------------------
# Layers
# ---------------------------------------------------------------------------
class Module:
    """Base class for layers and models. Subclasses set attributes in __init__ and write forward()."""

    training = True

    def __call__(self, *args, **kwargs):
        return self.forward(*args, **kwargs)

    def forward(self, *args, **kwargs):
        raise NotImplementedError

    def parameters(self):
        found, seen = [], set()

        def collect(value):
            if isinstance(value, Tensor):
                if value.requires_grad and id(value) not in seen:
                    seen.add(id(value))
                    found.append(value)
            elif isinstance(value, Module):
                for item in vars(value).values():
                    collect(item)
            elif isinstance(value, (list, tuple)):
                for item in value:
                    collect(item)
            elif isinstance(value, dict):
                for item in value.values():
                    collect(item)

        for item in vars(self).values():
            collect(item)
        return found

    def num_parameters(self):
        return int(sum(p.size for p in self.parameters()))

    def zero_grad(self):
        for p in self.parameters():
            p.grad = None

    def modules(self):
        found = [self]
        for value in vars(self).values():
            items = value if isinstance(value, (list, tuple)) else [value]
            for item in items:
                if isinstance(item, Module):
                    found.extend(item.modules())
        return found

    def train(self, mode=True):
        for m in self.modules():
            m.training = mode
        return self

    def eval(self):
        return self.train(False)


def parameter(data):
    return Tensor(data, requires_grad=True)


class Linear(Module):
    def __init__(self, in_features, out_features, bias=True):
        limit = 1 / np.sqrt(in_features)
        self.weight = parameter(_generator.uniform(-limit, limit, (in_features, out_features)))
        self.bias = parameter(np.zeros(out_features)) if bias else None

    def forward(self, x):
        out = _as_tensor(x) @ self.weight
        return out + self.bias if self.bias is not None else out


class Embedding(Module):
    def __init__(self, count, dim):
        self.weight = parameter(_generator.normal(0, 1.0, (count, dim)) * 0.3)

    def forward(self, indices):
        return self.weight[np.asarray(indices.data if isinstance(indices, Tensor) else indices).astype(int)]


class LayerNorm(Module):
    def __init__(self, dim, eps=1e-5):
        self.weight = parameter(np.ones(dim))
        self.bias = parameter(np.zeros(dim))
        self.eps = eps

    def forward(self, x):
        return layer_norm(x, self.weight, self.bias, self.eps)


class Dropout(Module):
    def __init__(self, p=0.1):
        self.p = p

    def forward(self, x):
        return dropout(x, self.p, self.training)


class Conv2d(Module):
    def __init__(self, in_channels, out_channels, kernel_size=3, stride=1, padding=0):
        fan_in = in_channels * kernel_size * kernel_size
        self.weight = parameter(_generator.normal(0, np.sqrt(2 / fan_in), (out_channels, in_channels, kernel_size, kernel_size)))
        self.bias = parameter(np.zeros(out_channels))
        self.stride, self.padding = stride, padding

    def forward(self, x):
        return conv2d(x, self.weight, self.bias, self.stride, self.padding)


class MaxPool2d(Module):
    def __init__(self, size=2):
        self.size = size

    def forward(self, x):
        return max_pool2d(x, self.size)


class Flatten(Module):
    def forward(self, x):
        return x.reshape(x.shape[0], -1)


class ReLU(Module):
    def forward(self, x):
        return relu(x)


class Tanh(Module):
    def forward(self, x):
        return tanh(x)


class GELU(Module):
    def forward(self, x):
        return gelu(x)


class Sigmoid(Module):
    def forward(self, x):
        return sigmoid(x)


class Sequential(Module):
    def __init__(self, *layers):
        self.layers = list(layers)

    def forward(self, x):
        for layer in self.layers:
            x = layer(x)
        return x


# ---------------------------------------------------------------------------
# Optimisers
# ---------------------------------------------------------------------------
class SGD:
    def __init__(self, parameters, lr=0.01, momentum=0.0, weight_decay=0.0):
        self.parameters = list(parameters)
        self.lr, self.momentum, self.weight_decay = lr, momentum, weight_decay
        self.velocity = [np.zeros_like(p.data) for p in self.parameters]

    def zero_grad(self):
        for p in self.parameters:
            p.grad = None

    def step(self):
        for p, v in zip(self.parameters, self.velocity):
            if p.grad is None:
                continue
            g = p.grad + self.weight_decay * p.data
            v *= self.momentum
            v += g
            p.data -= self.lr * v


class Adam:
    def __init__(self, parameters, lr=0.001, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.0):
        self.parameters = list(parameters)
        self.lr, self.betas, self.eps, self.weight_decay = lr, betas, eps, weight_decay
        self.m = [np.zeros_like(p.data) for p in self.parameters]
        self.v = [np.zeros_like(p.data) for p in self.parameters]
        self.t = 0

    def zero_grad(self):
        for p in self.parameters:
            p.grad = None

    def step(self):
        self.t += 1
        b1, b2 = self.betas
        for p, m, v in zip(self.parameters, self.m, self.v):
            if p.grad is None:
                continue
            if self.weight_decay:
                p.data -= self.lr * self.weight_decay * p.data
            m *= b1
            m += (1 - b1) * p.grad
            v *= b2
            v += (1 - b2) * p.grad * p.grad
            m_hat = m / (1 - b1 ** self.t)
            v_hat = v / (1 - b2 ** self.t)
            p.data -= (self.lr * m_hat / (np.sqrt(v_hat) + self.eps)).astype(DTYPE)


def clip_grad_norm(parameters, max_norm):
    """Scales gradients down so their combined size is at most max_norm. Returns the size before clipping."""
    parameters = [p for p in parameters if p.grad is not None]
    total = float(np.sqrt(sum(float((p.grad.astype(np.float64) ** 2).sum()) for p in parameters)))
    if total > max_norm:
        for p in parameters:
            p.grad = p.grad * (max_norm / (total + 1e-6))
    return total
