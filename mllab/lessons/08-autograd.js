/* ML Lab — Unit 8: Automatic differentiation. */
(function(){
const {py,h}=window.MLContent;

const VAR_FORWARD=py`
class Var:
    def __init__(self, value, parents=(), op=""):
        self.value = value
        self.grad = 0.0
        self.parents = parents
        self.op = op
        self._backward = lambda: None

    def __repr__(self):
        return f"Var(value={self.value:.4g}, grad={self.grad:.4g})"
`;
const VAR_ADD_MUL=py`
    def __add__(self, other):
        other = other if isinstance(other, Var) else Var(other)
        out = Var(self.value + other.value, (self, other), "+")

        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Var) else Var(other)
        out = Var(self.value * other.value, (self, other), "*")

        def _backward():
            self.grad += other.value * out.grad
            other.grad += self.value * out.grad
        out._backward = _backward
        return out
`;
const VAR_BACKWARD=py`
    def backward(self):
        order, visited = [], set()

        def visit(node):
            if id(node) not in visited:
                visited.add(id(node))
                for parent in node.parents:
                    visit(parent)
                order.append(node)
        visit(self)
        self.grad = 1.0
        for node in reversed(order):
            node._backward()
`;
const VAR_MORE=py`
    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return (-self) + other

    def __radd__(self, other):
        return self + other

    def __rmul__(self, other):
        return self * other

    def __pow__(self, power):
        out = Var(self.value ** power, (self,), f"**{power}")

        def _backward():
            self.grad += power * self.value ** (power - 1) * out.grad
        out._backward = _backward
        return out

    def __truediv__(self, other):
        return self * other ** -1

    def __rtruediv__(self, other):
        return other * self ** -1

    def exp(self):
        out = Var(math.exp(self.value), (self,), "exp")

        def _backward():
            self.grad += out.value * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        t = math.tanh(self.value)
        out = Var(t, (self,), "tanh")

        def _backward():
            self.grad += (1 - t * t) * out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Var(max(0.0, self.value), (self,), "relu")

        def _backward():
            self.grad += (self.value > 0) * out.grad
        out._backward = _backward
        return out
`;
const VAR_FULL=VAR_FORWARD+VAR_ADD_MUL+VAR_BACKWARD+VAR_MORE;
const NETWORK=py`
class Neuron:
    def __init__(self, n_inputs, rng, nonlinear=True):
        self.weights = [Var(rng.uniform(-1, 1)) for _ in range(n_inputs)]
        self.bias = Var(0.0)
        self.nonlinear = nonlinear

    def __call__(self, x):
        total = self.bias
        for w, xi in zip(self.weights, x):
            total = total + w * xi
        return total.tanh() if self.nonlinear else total

    def parameters(self):
        return self.weights + [self.bias]


class Layer:
    def __init__(self, n_inputs, n_outputs, rng, nonlinear=True):
        self.neurons = [Neuron(n_inputs, rng, nonlinear) for _ in range(n_outputs)]

    def __call__(self, x):
        return [neuron(x) for neuron in self.neurons]

    def parameters(self):
        return [p for neuron in self.neurons for p in neuron.parameters()]


class MLP:
    def __init__(self, n_inputs, sizes, rng):
        widths = [n_inputs] + sizes
        self.layers = [Layer(widths[i], widths[i + 1], rng, nonlinear=(i < len(sizes) - 1)) for i in range(len(sizes))]

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x[0] if len(x) == 1 else x

    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
`;
const NUMERIC_CHECK=py`
def _numeric(f, xs, i, h=1e-6):
    up, down = list(xs), list(xs)
    up[i] += h
    down[i] -= h
    return (f(*up) - f(*down)) / (2 * h)
def _autograd(build, xs):
    vs = [Var(x) for x in xs]
    build(*vs).backward()
    return [v.grad for v in vs]
`;

window.ML_LESSONS.push(
{id:'computation-graph',unit:'autograd',title:'Numbers that remember their history',topics:['computational graph','operator overloading','__add__ / __mul__'],
 learn:[
  {p:'Writing out backpropagation by hand for every new model is slow and easy to get wrong. <b>Automatic differentiation</b> (“autograd”) does it for us. It’s the engine inside every deep-learning library, and in this unit you’ll build one.'},
  {p:'The trick: every number remembers <b>how it was made</b>. When you calculate <code>c = a * b</code>, the result knows its parents (<code>a</code> and <code>b</code>) and the operation (<code>*</code>). A whole calculation then forms a <b>computational graph</b> that can be walked backwards later.'},
  {svg:'<svg viewBox="0 0 340 120" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="12"><g fill="#e1f2f3" stroke="#0e7480"><rect x="10" y="10" width="70" height="30" rx="8"/><rect x="10" y="80" width="70" height="30" rx="8"/><rect x="130" y="45" width="70" height="30" rx="8"/><rect x="250" y="45" width="80" height="30" rx="8"/></g><g text-anchor="middle"><text x="45" y="30">a = 2</text><text x="45" y="100">b = −3</text><text x="165" y="65">c = a·b</text><text x="290" y="65">d = c + 10</text></g><g stroke="#5f7579" fill="none"><path d="M80 25 L130 55"/><path d="M80 95 L130 65"/><path d="M200 60 L250 60"/></g><text x="215" y="52" fill="#5f7579">+10</text></svg>',caption:'d = a·b + 10 as a graph. Every box is a Var that knows its parents.'},
  {p:'Python lets a class define what operators do. Writing <code>__add__</code> makes <code>a + b</code> call <code>a.__add__(b)</code>, and <code>__mul__</code> handles <code>*</code>.'},
  {code:py`
class Money:
    def __init__(self, pence):
        self.pence = pence

    def __add__(self, other):
        return Money(self.pence + other.pence)

total = Money(150) + Money(99)
print(total.pence)          # 249`},
  {tip:'To allow <code>a + 3</code> as well as <code>a + b</code>, wrap a plain number in a <code>Var</code> first: <code>other = other if isinstance(other, Var) else Var(other)</code>.'}
 ],
 task:'<p>The start of a class <code>Var</code> is provided: it stores a <code>value</code>, a <code>grad</code> (for later), its <code>parents</code> (a tuple) and the <code>op</code> that made it. Add two methods.</p><ul><li><code>__add__(self, other)</code> returns a new <code>Var</code> whose value is the sum, with <code>parents=(self, other)</code> and <code>op="+"</code>.</li><li><code>__mul__(self, other)</code> does the same for multiplication, with <code>op="*"</code>.</li></ul><p>Both must accept a plain number as <code>other</code>, wrapping it in a <code>Var</code> first.</p>',
 starter:VAR_FORWARD+py`
    # Write __add__ and __mul__ here (indented inside the class).


a = Var(2.0)
b = Var(-3.0)
# d = a * b + 10
# print(d, d.op, d.parents)
`,
 tests:py`
t.check("(Var(2) + Var(3)).value", lambda: (Var(2.0) + Var(3.0)).value, 5.0)
t.check("(Var(2) * Var(-3)).value", lambda: (Var(2.0) * Var(-3.0)).value, -6.0)
a, b = Var(2.0), Var(-3.0)
t.that("c = a * b remembers its parents and op", lambda: (lambda c: c.parents[0] is a and c.parents[1] is b and c.op == "*")(a * b), "parents (a, b) and op '*'")
t.check("Var(4) + 1", lambda: (Var(4.0) + 1).value, 5.0, hidden=True)
t.check("Var(4) * 2.5", lambda: (Var(4.0) * 2.5).value, 10.0, hidden=True)
t.that("a number added to a Var is wrapped in a Var", lambda: isinstance((Var(1.0) + 2).parents[1], Var), "the parent is a Var", hidden=True)
t.check("a * b + 10", lambda: (a * b + 10).value, 4.0, hidden=True)
t.check("the op of a sum", lambda: (a + b).op, "+", hidden=True)`,
 hints:['Inside the class: <code>def __add__(self, other):</code> then <code>other = other if isinstance(other, Var) else Var(other)</code>.','<code>return Var(self.value + other.value, (self, other), "+")</code>'],
 solution:VAR_FORWARD+py`
    def __add__(self, other):
        other = other if isinstance(other, Var) else Var(other)
        return Var(self.value + other.value, (self, other), "+")

    def __mul__(self, other):
        other = other if isinstance(other, Var) else Var(other)
        return Var(self.value * other.value, (self, other), "*")


a = Var(2.0)
b = Var(-3.0)
d = a * b + 10
print(d, d.op, d.parents)
`},

{id:'local-gradients',unit:'autograd',title:'Local gradients',topics:['_backward','chain rule','closures'],
 learn:[
  {p:'Each operation only needs to know its own <b>local</b> derivative. The chain rule says: the gradient arriving at a node (<code>out.grad</code>) times the local derivative gives the gradient for each parent.'},
  {table:[['Operation','Local derivatives','So each parent gets'],['$c = a + b$',h`$\frac{\partial c}{\partial a} = 1,\; \frac{\partial c}{\partial b} = 1$`,'<code>out.grad</code>, unchanged'],[h`$c = a \cdot b$`,h`$\frac{\partial c}{\partial a} = b,\; \frac{\partial c}{\partial b} = a$`,'the <b>other</b> value × <code>out.grad</code>']]},
  {p:'Addition passes the gradient straight through, like a splitter. Multiplication swaps the values over.'},
  {p:'Each new <code>Var</code> stores a small function, <code>_backward</code>, that does this for its parents. It’s defined <b>inside</b> <code>__add__</code> or <code>__mul__</code>, so it can see <code>self</code>, <code>other</code> and <code>out</code>. A function that remembers the variables around it like this is a <b>closure</b>.'},
  {code:py`
def __add__(self, other):
    other = other if isinstance(other, Var) else Var(other)
    out = Var(self.value + other.value, (self, other), "+")

    def _backward():
        self.grad += out.grad
        other.grad += out.grad
    out._backward = _backward
    return out`},
  {warn:'Use <code>+=</code>, not <code>=</code>. A value used in several places (like <code>a</code> in <code>a * a</code>) receives gradient from each use, and those contributions must add up.'}
 ],
 task:'<p>The <code>Var</code> class with your <code>__add__</code> is shown above. Rewrite <code>__add__</code> and <code>__mul__</code> so that each sets <code>out._backward</code> as described. The tests build small graphs and call the <code>_backward</code> functions by hand, from the end back to the start.</p>',
 starter:VAR_FORWARD+py`
    def __add__(self, other):
        other = other if isinstance(other, Var) else Var(other)
        out = Var(self.value + other.value, (self, other), "+")
        # Add a _backward function here.
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Var) else Var(other)
        out = Var(self.value * other.value, (self, other), "*")
        # Add a _backward function here.
        return out
`,
 tests:py`
def _manual_add():
    a, b = Var(2.0), Var(5.0)
    c = a + b
    c.grad = 1.0
    c._backward()
    return a.grad, b.grad
t.check("c = a + b: gradients of a and b", _manual_add, (1.0, 1.0))
def _manual_mul():
    a, b = Var(2.0), Var(5.0)
    c = a * b
    c.grad = 1.0
    c._backward()
    return a.grad, b.grad
t.check("c = a * b: gradients of a and b", _manual_mul, (5.0, 2.0))
def _manual_chain():
    a, b, c = Var(2.0), Var(-3.0), Var(10.0)
    e = a * b
    d = e + c
    d.grad = 1.0
    d._backward()
    e._backward()
    return a.grad, b.grad, c.grad
t.check("d = a * b + c, backwards by hand", _manual_chain, (-3.0, 2.0, 1.0), hidden=True)
def _accumulates():
    a = Var(3.0)
    c = a * a
    c.grad = 1.0
    c._backward()
    return a.grad
t.check("a * a gives a gradient of 2a (contributions add up)", _accumulates, 6.0, hidden=True)
def _scaled():
    a, b = Var(4.0), Var(0.5)
    c = a * b
    c.grad = 3.0
    c._backward()
    return a.grad, b.grad
t.check("an incoming gradient of 3 is multiplied through", _scaled, (1.5, 12.0), hidden=True)`,
 hints:['In <code>__mul__</code>: <code>self.grad += other.value * out.grad</code> and <code>other.grad += self.value * out.grad</code>.','Don’t forget <code>out._backward = _backward</code> before returning.'],
 solution:VAR_FORWARD+VAR_ADD_MUL},

{id:'backward',unit:'autograd',title:'Backward through the whole graph',topics:['topological order','backward()','reused values'],
 learn:[
  {p:'Calling every <code>_backward</code> by hand doesn’t scale. A <code>backward()</code> method should do it automatically, in the right order: a node’s gradient must be complete (every contribution added) before it passes gradient on to its parents.'},
  {p:'A <b>topological order</b> lists the nodes so that every node comes after all of its parents. Build it with a depth-first search: visit the parents first, then add the node itself. Then go through the list <b>backwards</b>, from the output to the inputs.'},
  {code:py`
def backward(self):
    order, visited = [], set()

    def visit(node):
        if id(node) not in visited:
            visited.add(id(node))
            for parent in node.parents:
                visit(parent)
            order.append(node)      # added only after all its parents

    visit(self)
    self.grad = 1.0                 # dL/dL = 1
    for node in reversed(order):
        node._backward()`},
  {p:'The <code>visited</code> set stops a node that’s used twice from being added twice. (It stores <code>id(node)</code>, a number unique to each object.)'},
  {tip:'This is reverse-mode automatic differentiation. However many inputs there are, one backward pass gets the gradient for all of them. That’s why it’s used to train networks with billions of parameters.'}
 ],
 task:h`<p>Add a <code>backward()</code> method to <code>Var</code> (the class with <code>__add__</code> and <code>__mul__</code> from last lesson is provided). After <code>out.backward()</code>, every <code>Var</code> that <code>out</code> depends on should have its <code>grad</code> set to $\frac{\partial\,\text{out}}{\partial\,\text{var}}$.</p>`,
 starter:VAR_FORWARD+VAR_ADD_MUL+py`
    # Write backward(self) here.
`,
 tests:py`
def _grads(build, *values):
    vs = [Var(v) for v in values]
    build(*vs).backward()
    return tuple(v.grad for v in vs)
t.check("d = a * b + c", lambda: _grads(lambda a, b, c: a * b + c, 2.0, -3.0, 10.0), (-3.0, 2.0, 1.0))
t.check("a * a + a at a = 3 (gradient 2a + 1)", lambda: _grads(lambda a: a * a + a, 3.0), (7.0,))
t.check("(a + b) * (a + 1)", lambda: _grads(lambda a, b: (a + b) * (a + 1), 2.0, 5.0), (2.0 + 1 + 2.0 + 5.0, 3.0), hidden=True)
def _deep(a):
    x = a
    for _ in range(30):
        x = x * 1.1 + a
    return x
t.check("a long chain that reuses a", lambda: _grads(_deep, 1.0), (sum(1.1 ** k for k in range(31)),), hidden=True, tol=1e-9)
def _output_grad():
    a = Var(2.0)
    out = a * 4
    out.backward()
    return out.grad
t.check("the output's own grad is 1", _output_grad, 1.0, hidden=True)`,
 hints:['Copy the method from “The idea”, indented inside the class.','If the tests give gradients that are too big, check that each node is only added to <code>order</code> once.'],
 solution:VAR_FORWARD+VAR_ADD_MUL+VAR_BACKWARD},

{id:'more-operations',unit:'autograd',title:'More operations',topics:['pow','exp','tanh','relu','division'],
 learn:[
  {p:'A neural network needs more than + and ×. Each new operation just needs a forward calculation and its local derivative:'},
  {table:[['Operation','Forward','Local derivative'],['power (a number $k$)','$a^k$',h`$k\,a^{k-1}$`],['exp','$e^a$','$e^a$ (the output itself)'],['tanh',h`$t = \tanh a$`,'$1 - t^2$'],['relu',h`$\max(0, a)$`,'1 if $a > 0$, else 0']]},
  {p:'Others can be built from the ones you have, and then their gradients come for free:'},
  {list:[h`$-a = a \times (-1)$`,'$a - b = a + (-b)$',h`$a / b = a \times b^{-1}$`]},
  {p:'Python also needs the “reflected” versions for when a plain number comes first: <code>2 + a</code> calls <code>a.__radd__(2)</code>, <code>2 * a</code> calls <code>a.__rmul__(2)</code>, and so on.'},
  {code:py`
def __pow__(self, power):          # power is a plain number
    out = Var(self.value ** power, (self,), f"**{power}")

    def _backward():
        self.grad += power * self.value ** (power - 1) * out.grad
    out._backward = _backward
    return out`},
  {tip:'<code>import math</code> for <code>math.exp</code> and <code>math.tanh</code>.'}
 ],
 task:'<p>Add these methods to <code>Var</code>: <code>__neg__</code>, <code>__sub__</code>, <code>__rsub__</code>, <code>__radd__</code>, <code>__rmul__</code>, <code>__pow__</code> (power is a plain number), <code>__truediv__</code>, <code>__rtruediv__</code>, <code>exp()</code>, <code>tanh()</code> and <code>relu()</code>. The tests compare your gradients with numerical ones.</p>',
 starter:py`
import math
` + VAR_FORWARD+VAR_ADD_MUL+VAR_BACKWARD+py`
    # Add the new methods here.
`,
 tests:NUMERIC_CHECK+py`
import math
t.check("-a + 2 * a - a / 4 at a = 3", lambda: _autograd(lambda a: -a + 2 * a - a / 4, [3.0]), [0.75])
t.check("a ** 3 at a = 2", lambda: _autograd(lambda a: a ** 3, [2.0]), [12.0])
t.check("tanh(a) at a = 0.5", lambda: _autograd(lambda a: a.tanh(), [0.5]), [1 - math.tanh(0.5) ** 2])
t.check("exp(a) * b", lambda: _autograd(lambda a, b: a.exp() * b, [0.3, -2.0]), [_numeric(lambda a, b: math.exp(a) * b, [0.3, -2.0], i) for i in range(2)], tol=1e-6, hidden=True)
t.check("relu at 2 and -2", lambda: _autograd(lambda a, b: a.relu() + b.relu(), [2.0, -2.0]), [1.0, 0.0], hidden=True)
t.check("1 / a and 5 - a", lambda: _autograd(lambda a: 1 / a + (5 - a), [4.0]), [-1 / 16 - 1], hidden=True)
f = lambda a, b, c: ((a * b - c) ** 2 / (1 + a ** 2)).tanh()
fn = lambda a, b, c: math.tanh((a * b - c) ** 2 / (1 + a ** 2))
t.check("a messy expression", lambda: _autograd(f, [0.5, -1.2, 0.3]), [_numeric(fn, [0.5, -1.2, 0.3], i) for i in range(3)], tol=1e-6, hidden=True)
t.check("values are right too", lambda: (Var(2.0) ** 2 / 8 - 1).value, -0.5, hidden=True)`,
 hints:['Build the simple ones from others: <code>def __neg__(self): return self * -1</code>, <code>def __sub__(self, other): return self + (-other)</code>, <code>def __truediv__(self, other): return self * other ** -1</code>.','For <code>__rsub__</code> (number − Var): <code>return (-self) + other</code>. For <code>__rtruediv__</code>: <code>return other * self ** -1</code>.','<code>tanh</code>: compute <code>t = math.tanh(self.value)</code>, then <code>self.grad += (1 - t * t) * out.grad</code>.'],
 solution:py`
import math
` + VAR_FULL},

{id:'value-network',unit:'autograd',title:'A neural network made of Vars',topics:['Neuron','Layer','MLP','parameters()'],
 learn:[
  {p:'With <code>Var</code> doing the calculus, a neural network is just ordinary code. A neuron is a weighted sum plus a bias, through tanh:'},
  {code:py`
class Neuron:
    def __init__(self, n_inputs, rng, nonlinear=True):
        self.weights = [Var(rng.uniform(-1, 1)) for _ in range(n_inputs)]
        self.bias = Var(0.0)
        self.nonlinear = nonlinear

    def __call__(self, x):                 # lets you write neuron(x)
        total = self.bias
        for w, xi in zip(self.weights, x):
            total = total + w * xi
        return total.tanh() if self.nonlinear else total`},
  {p:'<code>__call__</code> makes an object callable like a function, which reads naturally: <code>output = neuron(inputs)</code>.'},
  {list:['A <b>Layer</b> is a list of neurons that all see the same inputs; calling it returns a list of their outputs.','An <b>MLP</b> is a list of layers, each one feeding the next. The last layer has no tanh (<code>nonlinear=False</code>), so the network can output any number.','Every class has a <code>parameters()</code> method returning a flat list of all its weight and bias <code>Var</code>s, so training can update them all.']},
  {tip:'A list comprehension with two <code>for</code>s flattens a list of lists: <code>[p for neuron in self.neurons for p in neuron.parameters()]</code>.'}
 ],
 task:'<p>The full <code>Var</code> class and <code>Neuron</code> are provided. Write two classes.</p><ul><li><code>Layer(n_inputs, n_outputs, rng, nonlinear=True)</code>: a list of <code>n_outputs</code> neurons in <code>self.neurons</code>; calling it returns a list of their outputs; <code>parameters()</code>.</li><li><code>MLP(n_inputs, sizes, rng)</code>: <code>sizes</code> lists the layer widths, eg <code>[4, 4, 1]</code>. Store the layers in <code>self.layers</code>; every layer except the last is nonlinear. Calling it feeds the input through each layer and returns the final list, or the single <code>Var</code> if the last layer has one neuron. <code>parameters()</code> returns every parameter.</li></ul>',
 starter:py`
import math
import numpy as np
` + VAR_FULL + py`

class Neuron:
    def __init__(self, n_inputs, rng, nonlinear=True):
        self.weights = [Var(rng.uniform(-1, 1)) for _ in range(n_inputs)]
        self.bias = Var(0.0)
        self.nonlinear = nonlinear

    def __call__(self, x):
        total = self.bias
        for w, xi in zip(self.weights, x):
            total = total + w * xi
        return total.tanh() if self.nonlinear else total

    def parameters(self):
        return self.weights + [self.bias]


class Layer:
    def __init__(self, n_inputs, n_outputs, rng, nonlinear=True):
        raise NotImplementedError

    def __call__(self, x):
        raise NotImplementedError

    def parameters(self):
        raise NotImplementedError


class MLP:
    def __init__(self, n_inputs, sizes, rng):
        raise NotImplementedError

    def __call__(self, x):
        raise NotImplementedError

    def parameters(self):
        raise NotImplementedError
`,
 tests:py`
rng = np.random.default_rng(0)
t.check("MLP(3, [4, 4, 1]) has 41 parameters", lambda: len(MLP(3, [4, 4, 1], np.random.default_rng(0)).parameters()), 41)
t.check("Layer(2, 3) returns 3 outputs", lambda: len(Layer(2, 3, np.random.default_rng(0))([1.0, 2.0])), 3)
def _matches_numpy():
    net = MLP(3, [4, 2], np.random.default_rng(1))
    x = [0.5, -1.0, 2.0]
    out = [v.value for v in net(x)]
    h = np.array(x)
    for i, layer in enumerate(net.layers):
        W = np.array([[w.value for w in n.weights] for n in layer.neurons])
        b = np.array([n.bias.value for n in layer.neurons])
        h = W @ h + b
        if i < len(net.layers) - 1:
            h = np.tanh(h)
    return out, h.tolist()
t.that("MLP output matches the same maths in NumPy", lambda: np.allclose(*_matches_numpy()), "equal outputs", hidden=True)
t.that("a single output neuron gives a single Var", lambda: isinstance(MLP(2, [3, 1], np.random.default_rng(2))([1.0, 1.0]), Var), "a Var", hidden=True)
t.that("the last layer is linear", lambda: not MLP(2, [3, 1], np.random.default_rng(2)).layers[-1].neurons[0].nonlinear, "nonlinear=False on the last layer", hidden=True)
t.check("parameters() of a Layer(3, 2)", lambda: len(Layer(3, 2, np.random.default_rng(3)).parameters()), 8, hidden=True)
def _gradients_flow():
    net = MLP(2, [3, 1], np.random.default_rng(4))
    net([0.5, -0.5]).backward()
    return sum(1 for p in net.parameters() if p.grad != 0)
t.that("backward() reaches the parameters", lambda: _gradients_flow() > 5, "most parameters get a gradient", hidden=True)`,
 hints:['<code>Layer.__init__</code>: <code>self.neurons = [Neuron(n_inputs, rng, nonlinear) for _ in range(n_outputs)]</code>.','<code>MLP.__init__</code>: with <code>widths = [n_inputs] + sizes</code>, layer <code>i</code> goes from <code>widths[i]</code> to <code>widths[i + 1]</code> and is nonlinear when <code>i < len(sizes) - 1</code>.','<code>MLP.__call__</code>: <code>for layer in self.layers: x = layer(x)</code>, then <code>return x[0] if len(x) == 1 else x</code>.'],
 solution:py`
import math
import numpy as np
` + VAR_FULL + `
` + NETWORK},

{id:'train-value-network',unit:'autograd',title:'Training with your own autograd',topics:['zero_grad','update','loss curve'],
 learn:[
  {p:'Training with autograd is the same loop as always, but the gradients appear by themselves:'},
  {steps:['<b>Forward</b>: run every example through the network and build the loss (a single <code>Var</code>).','<b>Zero the gradients</b>: set every parameter’s <code>grad</code> to 0. Gradients <i>accumulate</i> with <code>+=</code>, so leftovers from the last step would add on.','<b>Backward</b>: <code>loss.backward()</code>.','<b>Update</b>: <code>p.value -= learning_rate * p.grad</code> for every parameter.']},
  {warn:'Forgetting to zero the gradients is one of the most common training bugs, in every library. The loss behaves strangely or blows up.'},
  {p:'Our <code>Var</code> network is slow: every single multiplication is a Python object. Real libraries do the same thing with whole arrays at once, which is where the next lesson heads. But conceptually, this <b>is</b> how they work.'}
 ],
 task:'<p>The <code>Var</code> class and <code>MLP</code> are provided. Write <code>train(model, xs, ys, steps, learning_rate)</code>. Each step, compute the <b>mean squared error</b> over all examples, zero the gradients, backpropagate and update. Return the list of loss values (plain floats, one per step).</p><p>The tests train a <code>MLP(3, [4, 4, 1])</code> on four examples and need the loss under 0.05.</p>',
 starter:py`
import math
import numpy as np
import lab
` + VAR_FULL + `
` + NETWORK + py`

def train(model, xs, ys, steps, learning_rate):
    raise NotImplementedError


xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]
model = MLP(3, [4, 4, 1], np.random.default_rng(0))
# losses = train(model, xs, ys, 100, 0.1)
# lab.plot(losses, title="Training loss")
# print([round(model(x).value, 2) for x in xs])
`,
 tests:py`
xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]
losses = None
def _final_loss():
    global losses
    losses = train(MLP(3, [4, 4, 1], np.random.default_rng(0)), xs, ys, 100, 0.1)
    return losses[-1]
t.that("loss under 0.05 after 100 steps", lambda: _final_loss() < 0.05, "< 0.05", lambda: losses[-1])
t.check("one loss per step", lambda: len(losses), 100)
def _first_loss():
    m = MLP(3, [4, 4, 1], np.random.default_rng(0))
    expected = sum((m(x).value - y) ** 2 for x, y in zip(xs, ys)) / 4
    return train(m, xs, ys, 1, 0.1)[0], expected
t.that("the first loss is the mean squared error before training", lambda: abs(_first_loss()[0] - _first_loss()[1]) < 1e-9, "equal", hidden=True)
t.that("losses are plain numbers", lambda: isinstance(losses[0], float), "floats, eg loss.value", hidden=True)
def _zeroing_matters():
    m = MLP(3, [4, 4, 1], np.random.default_rng(0))
    train(m, xs, ys, 1, 0.0)
    before = [p.grad for p in m.parameters()]
    train(m, xs, ys, 1, 0.0)
    after = [p.grad for p in m.parameters()]
    return np.allclose(before, after)
t.that("gradients are reset every step", _zeroing_matters, "the same gradients when nothing changes", hidden=True)`,
 hints:['Loss: <code>loss = sum((model(x) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)</code>. <code>sum</code> starts from 0, which works thanks to <code>__radd__</code>.','<code>for p in model.parameters(): p.grad = 0.0</code>, then <code>loss.backward()</code>, then <code>p.value -= learning_rate * p.grad</code>.','Append <code>loss.value</code> (a float), not the <code>Var</code>.'],
 solution:py`
import math
import numpy as np
import lab
` + VAR_FULL + `
` + NETWORK + py`

def train(model, xs, ys, steps, learning_rate):
    losses = []
    for _ in range(steps):
        loss = sum((model(x) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)
        for p in model.parameters():
            p.grad = 0.0
        loss.backward()
        for p in model.parameters():
            p.value -= learning_rate * p.grad
        losses.append(loss.value)
    return losses


xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]
model = MLP(3, [4, 4, 1], np.random.default_rng(0))
losses = train(model, xs, ys, 100, 0.1)
lab.plot(losses, title="Training loss")
print([round(model(x).value, 2) for x in xs])
`},

{id:'tensor-autograd',unit:'autograd',title:'From numbers to tensors',topics:['tensor','matmul backward','unbroadcast'],
 learn:[
  {p:'Real libraries put autograd on whole <b>arrays</b> (tensors) rather than single numbers. The graph has far fewer nodes, and each one does a big, fast NumPy operation. The rules are the matrix versions of what you already know:'},
  {table:[['Operation','Gradient for the inputs'],['$C = A + B$','$dA = dC$, $dB = dC$, then <b>unbroadcast</b>'],['$C = AB$ (matrix)',h`$dA = dC\,B^{\mathsf{T}}$, $\;dB = A^{\mathsf{T}}dC$`],[h`$C = \text{relu}(A)$`,h`$dA = dC \odot \mathbb{1}[A > 0]$`],[h`$s = \sum A$`,'$dA$ = an array of $ds$, the shape of $A$']]},
  {p:'<b>Unbroadcasting.</b> If a bias of shape <code>(3,)</code> was broadcast across 5 rows to make a <code>(5, 3)</code> result, it was effectively used 5 times, so its gradient is the <b>sum</b> over those rows. In general: sum away extra leading dimensions, then sum (keeping dims) over any axis where the original size was 1.'},
  {code:py`
def unbroadcast(grad, shape):
    while grad.ndim > len(shape):
        grad = grad.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and grad.shape[axis] != 1:
            grad = grad.sum(axis=axis, keepdims=True)
    return grad`},
  {p:'After this lesson you’ll switch to <code>lab.nn</code>, a complete version of this library with many more operations, layers and optimisers. You now know exactly what it does inside.'}
 ],
 task:'<p>A small <code>Tensor</code> class is provided with <code>backward()</code>, <code>sum()</code> and the <code>unbroadcast</code> helper. Add three methods, each setting <code>out._backward</code>:</p><ul><li><code>__add__(self, other)</code> with broadcasting (unbroadcast both gradients to their tensor’s shape),</li><li><code>__matmul__(self, other)</code> for 2D tensors,</li><li><code>relu(self)</code>.</li></ul><p>Use <code>+=</code> on <code>.grad</code>, which starts as an array of zeros.</p>',
 starter:py`
import numpy as np


def unbroadcast(grad, shape):
    while grad.ndim > len(shape):
        grad = grad.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and grad.shape[axis] != 1:
            grad = grad.sum(axis=axis, keepdims=True)
    return grad


class Tensor:
    def __init__(self, data, parents=()):
        self.data = np.asarray(data, dtype=float)
        self.grad = np.zeros_like(self.data)
        self.parents = parents
        self._backward = lambda: None

    def sum(self):
        out = Tensor(self.data.sum(), (self,))

        def _backward():
            self.grad += np.ones_like(self.data) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        order, visited = [], set()

        def visit(node):
            if id(node) not in visited:
                visited.add(id(node))
                for parent in node.parents:
                    visit(parent)
                order.append(node)
        visit(self)
        self.grad = np.ones_like(self.data)
        for node in reversed(order):
            node._backward()

    # Write __add__, __matmul__ and relu here.
`,
 tests:py`
def _numerical(f, arrays, k):
    grad = np.zeros_like(arrays[k])
    for i in np.ndindex(grad.shape):
        up = [a.copy() for a in arrays]
        down = [a.copy() for a in arrays]
        up[k][i] += 1e-6
        down[k][i] -= 1e-6
        grad[i] = (f(*up) - f(*down)) / 2e-6
    return grad
rng = np.random.default_rng(0)
X, W, b = rng.normal(size=(5, 3)), rng.normal(size=(3, 4)), rng.normal(size=4)
def _grads():
    tx, tw, tb = Tensor(X), Tensor(W), Tensor(b)
    (tx @ tw + tb).relu().sum().backward()
    return tx, tw, tb
f = lambda X_, W_, b_: np.maximum(X_ @ W_ + b_, 0).sum()
t.check("matmul forward", lambda: (Tensor(X) @ Tensor(W)).data, X @ W)
t.check("gradient for W in relu(X @ W + b).sum()", lambda: _grads()[1].grad, _numerical(f, [X, W, b], 1), tol=1e-5)
t.check("gradient for the broadcast bias b", lambda: _grads()[2].grad, _numerical(f, [X, W, b], 2), tol=1e-5, hidden=True)
t.check("gradient for X", lambda: _grads()[0].grad, _numerical(f, [X, W, b], 0), tol=1e-5, hidden=True)
def _reuse():
    a = Tensor(np.array([[1.0, -2.0], [3.0, 4.0]]))
    (a @ a + a).sum().backward()
    return a.grad
A = np.array([[1.0, -2.0], [3.0, 4.0]])
t.check("a tensor used three times", _reuse, _numerical(lambda A_: (A_ @ A_ + A_).sum(), [A], 0), tol=1e-5, hidden=True)`,
 hints:['<code>__add__</code>: <code>out = Tensor(self.data + other.data, (self, other))</code>; in <code>_backward</code>, <code>self.grad += unbroadcast(out.grad, self.data.shape)</code> and the same for <code>other</code>. Wrap a non-Tensor <code>other</code> first.','<code>__matmul__</code>: <code>self.grad += out.grad @ other.data.T</code> and <code>other.grad += self.data.T @ out.grad</code>.','<code>relu</code>: <code>self.grad += out.grad * (self.data > 0)</code>.'],
 solution:py`
import numpy as np


def unbroadcast(grad, shape):
    while grad.ndim > len(shape):
        grad = grad.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and grad.shape[axis] != 1:
            grad = grad.sum(axis=axis, keepdims=True)
    return grad


class Tensor:
    def __init__(self, data, parents=()):
        self.data = np.asarray(data, dtype=float)
        self.grad = np.zeros_like(self.data)
        self.parents = parents
        self._backward = lambda: None

    def sum(self):
        out = Tensor(self.data.sum(), (self,))

        def _backward():
            self.grad += np.ones_like(self.data) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        order, visited = [], set()

        def visit(node):
            if id(node) not in visited:
                visited.add(id(node))
                for parent in node.parents:
                    visit(parent)
                order.append(node)
        visit(self)
        self.grad = np.ones_like(self.data)
        for node in reversed(order):
            node._backward()

    def __add__(self, other):
        other = other if isinstance(other, Tensor) else Tensor(other)
        out = Tensor(self.data + other.data, (self, other))

        def _backward():
            self.grad += unbroadcast(out.grad, self.data.shape)
            other.grad += unbroadcast(out.grad, other.data.shape)
        out._backward = _backward
        return out

    def __matmul__(self, other):
        out = Tensor(self.data @ other.data, (self, other))

        def _backward():
            self.grad += out.grad @ other.data.T
            other.grad += self.data.T @ out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Tensor(np.maximum(self.data, 0), (self,))

        def _backward():
            self.grad += out.grad * (self.data > 0)
        out._backward = _backward
        return out
`},

{id:'lab-nn',unit:'autograd',title:'Meet lab.nn',topics:['lab.nn','Sequential','Adam','cross_entropy'],
 learn:[
  {p:'<code>lab.nn</code> is a complete version of the library you’ve just built: tensors with automatic gradients, plus ready-made layers, losses and optimisers. It deliberately looks like <b>PyTorch</b>, the library most researchers use, so everything you learn here transfers.'},
  {code:py`
from lab import nn

nn.manual_seed(0)                       # repeatable starting weights
model = nn.Sequential(
    nn.Linear(256, 128), nn.ReLU(),
    nn.Linear(128, 10),
)
optimiser = nn.Adam(model.parameters(), lr=0.003)

for step in range(500):
    batch = rng.integers(0, len(X), 64)
    logits = model(nn.Tensor(X[batch]))         # forward
    loss = nn.cross_entropy(logits, y[batch])   # loss (a 1-element Tensor)
    optimiser.zero_grad()                       # clear old gradients
    loss.backward()                             # autograd fills every .grad
    optimiser.step()                            # update every parameter`},
  {list:['<code>nn.Tensor(array)</code> wraps a NumPy array; <code>.data</code> gets it back out.','<code>model.parameters()</code> lists every weight that needs training; <code>model.num_parameters()</code> counts them.','<code>nn.Adam</code> is an improved gradient-descent optimiser (you’ll build it in the next unit).','<code>with nn.no_grad():</code> runs without building a graph, which is faster for testing.']},
  {tip:'Use <code>lab.nn</code> freely from now on. When a lesson asks you to build something new, it will be built from these pieces.'}
 ],
 task:'<p>Write three functions using <code>lab.nn</code>.</p><ul><li><code>build_model()</code> returns an <code>nn.Sequential</code> MLP for 256 inputs and 10 classes, with a hidden layer of 128 ReLU units.</li><li><code>train(model, X, y, steps, seed)</code> trains it with Adam (lr 0.003) on random mini-batches of 64 drawn with <code>np.random.default_rng(seed).integers</code>, and returns the list of losses (floats).</li><li><code>accuracy(model, X, y)</code> returns the fraction of rows classified correctly.</li></ul><p>The tests need over 93% on unseen digits after 600 steps.</p>',
 timeLimit:120,
 starter:py`
import numpy as np
from lab import nn, data
import lab


def build_model():
    raise NotImplementedError


def train(model, X, y, steps, seed):
    raise NotImplementedError


def accuracy(model, X, y):
    raise NotImplementedError


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
nn.manual_seed(0)
# model = build_model()
# losses = train(model, X[:1500], labels[:1500], 600, seed=0)
# lab.plot(losses, title="Loss")
# print("test accuracy:", accuracy(model, X[1500:], labels[1500:]))
`,
 tests:py`
from lab import nn, data
t.check("build_model has 256*128 + 128 + 128*10 + 10 parameters", lambda: build_model().num_parameters(), 256 * 128 + 128 + 128 * 10 + 10)
t.check("its output for 5 digits has shape (5, 10)", lambda: build_model()(nn.Tensor(np.zeros((5, 256)))).shape, (5, 10))
images, labels = data.digits(2000)
X = images.reshape(2000, -1)
model = losses = None
def _accuracy():
    global model, losses
    nn.manual_seed(0)
    model = build_model()
    losses = train(model, X[:1500], labels[:1500], 600, seed=0)
    return accuracy(model, X[1500:], labels[1500:])
t.that("over 93% on 500 unseen digits", lambda: _accuracy() > 0.93, "> 0.93", lambda: accuracy(model, X[1500:], labels[1500:]), hidden=True)
t.check("one loss per step", lambda: len(losses), 600, hidden=True)
t.that("losses are floats", lambda: isinstance(losses[0], float), "eg loss.item()", hidden=True)`,
 hints:['<code>nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 10))</code>','Copy the loop from “The idea”; record <code>loss.item()</code>.','<code>accuracy</code>: <code>with nn.no_grad(): logits = model(nn.Tensor(X))</code>, then compare <code>logits.data.argmax(axis=1)</code> with <code>y</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab


def build_model():
    return nn.Sequential(nn.Linear(256, 128), nn.ReLU(), nn.Linear(128, 10))


def train(model, X, y, steps, seed):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(model.parameters(), lr=0.003)
    losses = []
    for _ in range(steps):
        batch = rng.integers(0, len(X), 64)
        loss = nn.cross_entropy(model(nn.Tensor(X[batch])), y[batch])
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
    return losses


def accuracy(model, X, y):
    with nn.no_grad():
        logits = model(nn.Tensor(X))
    return (logits.data.argmax(axis=1) == y).mean()


images, labels = data.digits(2000)
X = images.reshape(len(images), -1)
nn.manual_seed(0)
model = build_model()
losses = train(model, X[:1500], labels[:1500], 600, seed=0)
lab.plot(losses, title="Loss")
print("test accuracy:", accuracy(model, X[1500:], labels[1500:]))
`}
);
})();
