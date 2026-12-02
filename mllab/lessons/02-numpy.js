/* ML Lab — Unit 2: NumPy. */
(function(){
const {py,h}=window.MLContent;

window.ML_LESSONS.push(
{id:'arrays',unit:'numpy',title:'Arrays',topics:['np.array','shape','dtype','element-wise maths'],
 learn:[
  {p:'<b>NumPy</b> gives Python fast arrays of numbers. Every model in this course stores its data and its parameters in NumPy arrays, because a single NumPy operation can process millions of numbers in compiled code instead of a slow Python loop.'},
  {code:py`
import numpy as np

temps = np.array([12.0, 15.5, 9.0, 21.0])
print(temps * 2)          # maths happens to every element
print(temps + temps)
print(temps.mean(), temps.max())
print(temps.shape, temps.dtype, temps.ndim)`,output:'[24. 31. 18. 42.]\n[24. 31. 18. 42.]\n14.375 21.0\n(4,) float64 1'},
  {p:'Compare that with a list: <code>[1, 2] * 2</code> gives <code>[1, 2, 1, 2]</code>, but <code>np.array([1, 2]) * 2</code> gives <code>[2, 4]</code>. Operators on arrays work <b>element-wise</b>.'},
  {list:['<code>shape</code> is a tuple of the size along each dimension. <code>(4,)</code> means 4 numbers in a row; <code>(3, 2)</code> means 3 rows of 2.','<code>dtype</code> is the type of every element, such as <code>float64</code> or <code>int64</code>. An array holds one type only.','<code>np.zeros(5)</code>, <code>np.ones((2, 3))</code>, <code>np.arange(10)</code> and <code>np.linspace(0, 1, 5)</code> make arrays without typing every value.']},
  {code:py`
print(np.arange(5))            # [0 1 2 3 4]
print(np.linspace(0, 1, 5))    # [0.   0.25 0.5  0.75 1.  ]
print(np.zeros((2, 3)))`},
  {p:'Maths functions such as <code>np.sqrt</code>, <code>np.exp</code>, <code>np.log</code> and <code>np.abs</code> also work on whole arrays at once.'}
 ],
 task:h`<p>Write two functions. Both take a NumPy array and return a new NumPy array. Use whole-array maths, not loops.</p><ul><li><code>to_fahrenheit(celsius)</code> converts temperatures with $F = \frac{9}{5}C + 32$.</li><li><code>scale_to_unit(values)</code> rescales the values so the smallest becomes 0 and the largest becomes 1: $x' = \dfrac{x - \min}{\max - \min}$.</li></ul><pre>to_fahrenheit(np.array([0, 100, -40]))   → array([ 32., 212., -40.])\nscale_to_unit(np.array([10, 20, 15, 30])) → array([0.  , 0.5 , 0.25, 1.  ])</pre>`,
 starter:py`
import numpy as np


def to_fahrenheit(celsius):
    raise NotImplementedError


def scale_to_unit(values):
    raise NotImplementedError
`,
 tests:py`
t.check("to_fahrenheit([0, 100, -40])", lambda: to_fahrenheit(np.array([0, 100, -40])), np.array([32.0, 212.0, -40.0]))
t.check("scale_to_unit([10, 20, 15, 30])", lambda: scale_to_unit(np.array([10, 20, 15, 30])), np.array([0, 0.5, 0.25, 1.0]))
t.that("to_fahrenheit returns a NumPy array", lambda: isinstance(to_fahrenheit(np.array([1.0, 2.0])), np.ndarray), "an np.ndarray", hidden=True)
t.check("to_fahrenheit([37.5])", lambda: to_fahrenheit(np.array([37.5])), np.array([99.5]), hidden=True)
t.check("scale_to_unit([-5, 5])", lambda: scale_to_unit(np.array([-5.0, 5.0])), np.array([0.0, 1.0]), hidden=True)
data = np.random.default_rng(1).normal(50, 10, 1000)
t.check("scale_to_unit on 1000 random values: smallest", lambda: scale_to_unit(data).min(), 0.0, hidden=True)
t.check("scale_to_unit on 1000 random values: largest", lambda: scale_to_unit(data).max(), 1.0, hidden=True)`,
 hints:['<code>return celsius * 9 / 5 + 32</code> works on the whole array.','<code>(values - values.min()) / (values.max() - values.min())</code>'],
 solution:py`
import numpy as np


def to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32


def scale_to_unit(values):
    return (values - values.min()) / (values.max() - values.min())
`},

{id:'indexing',unit:'numpy',title:'Indexing, slicing and masks',topics:['a[r, c]','slices','boolean masks'],
 learn:[
  {p:'A 2D array is a grid. In machine learning a dataset is usually a 2D array <code>X</code> with <b>one row per example</b> and <b>one column per feature</b>. Index it with <code>[row, column]</code>, and use <code>:</code> to mean “everything along this dimension”.'},
  {code:py`
X = np.array([[1, 2, 3],
              [4, 5, 6],
              [7, 8, 9]])
print(X[1, 2])        # row 1, column 2 → 6
print(X[0])           # the whole first row → [1 2 3]
print(X[:, 1])        # the whole second column → [2 5 8]
print(X[:2, 1:])      # rows 0-1, columns 1-2 → [[2 3] [5 6]]`},
  {p:'A <b>boolean mask</b> is an array of <code>True</code>/<code>False</code> values of the same length. Indexing with it keeps only the <code>True</code> positions. This is how you filter data without a loop.'},
  {code:py`
scores = np.array([55, 81, 47, 92])
passed = scores >= 50            # array([ True,  True, False,  True])
print(scores[passed])            # [55 81 92]
print(scores[scores > 80])       # [81 92]

labels = np.array([0, 1, 0, 1])
print(X[[0, 2]])                 # a list of indexes picks those rows`},
  {warn:'A slice is a <b>view</b> of the same memory, so changing it changes the original array. Use <code>.copy()</code> when you want an independent array.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>corner(grid, n)</code> returns the top-left <code>n</code> × <code>n</code> block of a 2D array.</li><li><code>replace_negatives(a)</code> returns a <b>copy</b> of <code>a</code> with every negative value replaced by 0. Don’t change <code>a</code> itself.</li><li><code>select_rows(X, y, label)</code> returns the rows of <code>X</code> whose label in <code>y</code> equals <code>label</code>.</li></ul><pre>replace_negatives(np.array([3, -1, 0, -7])) → array([3, 0, 0, 0])\nselect_rows(np.array([[1, 1], [2, 2], [3, 3]]), np.array([0, 1, 0]), 0)\n    → array([[1, 1], [3, 3]])</pre>',
 starter:py`
import numpy as np


def corner(grid, n):
    raise NotImplementedError


def replace_negatives(a):
    raise NotImplementedError


def select_rows(X, y, label):
    raise NotImplementedError
`,
 tests:py`
grid = np.arange(16).reshape(4, 4)
t.check("corner(4x4 grid of 0-15, 2)", lambda: corner(grid, 2), np.array([[0, 1], [4, 5]]))
t.check("replace_negatives([3, -1, 0, -7])", lambda: replace_negatives(np.array([3, -1, 0, -7])), np.array([3, 0, 0, 0]))
t.check("select_rows(..., label 0)", lambda: select_rows(np.array([[1, 1], [2, 2], [3, 3]]), np.array([0, 1, 0]), 0), np.array([[1, 1], [3, 3]]))
t.check("corner(grid, 3)", lambda: corner(grid, 3), grid[:3, :3], hidden=True)
original = np.array([-2.5, 4.0, -0.1])
t.that("replace_negatives leaves its input unchanged", lambda: (replace_negatives(original), original)[1].tolist() == [-2.5, 4.0, -0.1], "the original array is unchanged", hidden=True)
t.check("replace_negatives on a 2D array", lambda: replace_negatives(np.array([[-1, 2], [3, -4]])), np.array([[0, 2], [3, 0]]), hidden=True)
X = np.arange(20).reshape(10, 2)
y = np.array([0, 1, 2, 1, 0, 2, 2, 1, 0, 0])
t.check("select_rows(10 rows, label 2)", lambda: select_rows(X, y, 2), X[[2, 5, 6]], hidden=True)
t.check("select_rows with a label that isn't there", lambda: select_rows(X, y, 7).shape, (0, 2), hidden=True)`,
 hints:['<code>grid[:n, :n]</code>','For the copy: <code>result = a.copy()</code>, then <code>result[result < 0] = 0</code>.','<code>X[y == label]</code>'],
 solution:py`
import numpy as np


def corner(grid, n):
    return grid[:n, :n]


def replace_negatives(a):
    result = a.copy()
    result[result < 0] = 0
    return result


def select_rows(X, y, label):
    return X[y == label]
`},

{id:'broadcasting',unit:'numpy',title:'Broadcasting',topics:['shapes','(n, 1)','None / newaxis'],
 learn:[
  {p:'What happens when you add arrays of different shapes? NumPy <b>broadcasts</b>: it stretches dimensions of size 1 (without copying) so the shapes match. Line the shapes up from the right; each pair of sizes must be equal, or one of them must be 1.'},
  {table:[['Shapes','Result','Why'],['<code>(3, 4) + (4,)</code>','<code>(3, 4)</code>','the row is added to every row'],['<code>(3, 4) + (3, 1)</code>','<code>(3, 4)</code>','the column is added to every column'],['<code>(3, 1) + (1, 4)</code>','<code>(3, 4)</code>','both stretch: every pair'],['<code>(3, 4) + (3,)</code>','error','4 and 3 don’t match']]},
  {code:py`
X = np.array([[1.0, 200.0],
              [3.0, 400.0],
              [5.0, 600.0]])
means = X.mean(axis=0)          # [3. 400.], one mean per column
print(X - means)                # every row has the means subtracted`,output:'[[  -2. -200.]\n [   0.    0.]\n [   2.  200.]]'},
  {p:'To turn a 1D array into a column, give it an extra dimension: <code>a[:, None]</code> (or <code>a.reshape(-1, 1)</code>) has shape <code>(n, 1)</code>, and <code>a[None, :]</code> has shape <code>(1, n)</code>. Combining a column with a row gives a whole table of results in one line.'},
  {code:py`
a = np.array([1, 2, 3])
print(a[:, None] * a[None, :])   # a multiplication table`,output:'[[1 2 3]\n [2 4 6]\n [3 6 9]]'},
  {tip:'When shapes go wrong, <code>print(x.shape)</code> is the fastest way to find out why. You’ll do it a lot.'}
 ],
 task:'<p>Write two functions without loops.</p><ul><li><code>centre_columns(X)</code> subtracts each column’s mean from that column, so every column of the result has mean 0.</li><li><code>outer_sum(a, b)</code> takes 1D arrays of lengths <i>n</i> and <i>m</i> and returns an <i>n</i> × <i>m</i> array whose entry <code>[i, j]</code> is <code>a[i] + b[j]</code>.</li></ul><pre>outer_sum(np.array([0, 10]), np.array([1, 2, 3]))\n    → array([[ 1,  2,  3],\n             [11, 12, 13]])</pre>',
 starter:py`
import numpy as np


def centre_columns(X):
    raise NotImplementedError


def outer_sum(a, b):
    raise NotImplementedError
`,
 tests:py`
X = np.array([[1.0, 200.0], [3.0, 400.0], [5.0, 600.0]])
t.check("centre_columns(3x2 example)", lambda: centre_columns(X), np.array([[-2.0, -200.0], [0.0, 0.0], [2.0, 200.0]]))
t.check("outer_sum([0, 10], [1, 2, 3])", lambda: outer_sum(np.array([0, 10]), np.array([1, 2, 3])), np.array([[1, 2, 3], [11, 12, 13]]))
R = np.random.default_rng(2).normal(5, 3, (50, 4))
t.check("centre_columns: every column mean is 0", lambda: centre_columns(R).mean(axis=0), np.zeros(4), hidden=True, tol=1e-9)
t.check("centre_columns keeps the shape", lambda: centre_columns(R).shape, (50, 4), hidden=True)
t.check("outer_sum shape for lengths 4 and 7", lambda: outer_sum(np.arange(4), np.arange(7)).shape, (4, 7), hidden=True)
a, b = np.array([0.5, -1.0, 2.0]), np.array([10.0, 20.0])
t.check("outer_sum([0.5, -1, 2], [10, 20])", lambda: outer_sum(a, b), np.array([[10.5, 20.5], [9.0, 19.0], [12.0, 22.0]]), hidden=True)`,
 hints:['<code>X - X.mean(axis=0)</code> broadcasts the row of means over every row.','<code>a[:, None] + b[None, :]</code>'],
 solution:py`
import numpy as np


def centre_columns(X):
    return X - X.mean(axis=0)


def outer_sum(a, b):
    return a[:, None] + b[None, :]
`},

{id:'axes',unit:'numpy',title:'Sums, means and axes',topics:['axis=0','axis=1','argmax','keepdims'],
 learn:[
  {p:'Functions like <code>sum</code>, <code>mean</code>, <code>max</code> and <code>argmax</code> can work on the whole array or along one <b>axis</b>. The axis you name is the one that gets <b>collapsed</b>.'},
  {code:py`
scores = np.array([[2.0, 9.0, 1.0],
                   [7.0, 3.0, 5.0]])
print(scores.sum())            # 27.0, everything
print(scores.sum(axis=0))      # [ 9. 12.  6.], down each column
print(scores.sum(axis=1))      # [12. 15.], along each row
print(scores.argmax(axis=1))   # [1 0], position of each row's biggest value`},
  {p:'<code>argmax</code> along the rows is how a classifier turns a row of scores, one per class, into its prediction.'},
  {p:'Summing along an axis removes that dimension, which can break broadcasting. <code>keepdims=True</code> keeps it with size 1 so the result lines up with the original.'},
  {code:py`
totals = scores.sum(axis=1, keepdims=True)   # shape (2, 1), not (2,)
print(scores / totals)                       # each row now sums to 1`,output:'[[0.16666667 0.75       0.08333333]\n [0.46666667 0.2        0.33333333]]'},
  {tip:'Dividing each row by its total turns positive scores into <b>probabilities</b>. You’ll see this again in the softmax function.'}
 ],
 task:'<p>Write three functions without loops.</p><ul><li><code>rows_to_probabilities(M)</code> divides each row of a 2D array of positive numbers by that row’s sum.</li><li><code>predicted_classes(scores)</code> returns, for each row, the column index of its biggest score.</li><li><code>column_ranges(X)</code> returns each column’s largest value minus its smallest.</li></ul><pre>predicted_classes(np.array([[2, 9, 1], [7, 3, 5]])) → array([1, 0])\ncolumn_ranges(np.array([[1, 5], [4, 2], [3, 9]]))   → array([3, 7])</pre>',
 starter:py`
import numpy as np


def rows_to_probabilities(M):
    raise NotImplementedError


def predicted_classes(scores):
    raise NotImplementedError


def column_ranges(X):
    raise NotImplementedError
`,
 tests:py`
M = np.array([[2.0, 9.0, 1.0], [7.0, 3.0, 5.0]])
t.check("rows_to_probabilities(example)", lambda: rows_to_probabilities(M), M / M.sum(axis=1, keepdims=True))
t.check("predicted_classes(example)", lambda: predicted_classes(np.array([[2, 9, 1], [7, 3, 5]])), np.array([1, 0]))
t.check("column_ranges(example)", lambda: column_ranges(np.array([[1, 5], [4, 2], [3, 9]])), np.array([3, 7]))
P = np.random.default_rng(4).uniform(0.1, 5, (20, 6))
t.check("every row of rows_to_probabilities sums to 1", lambda: rows_to_probabilities(P).sum(axis=1), np.ones(20), hidden=True)
t.check("rows_to_probabilities keeps the shape", lambda: rows_to_probabilities(P).shape, (20, 6), hidden=True)
t.check("predicted_classes on 20 random rows", lambda: predicted_classes(P), P.argmax(axis=1), hidden=True)
t.check("column_ranges on random data", lambda: column_ranges(P), P.max(axis=0) - P.min(axis=0), hidden=True)`,
 hints:['<code>M / M.sum(axis=1, keepdims=True)</code>','<code>scores.argmax(axis=1)</code>','<code>X.max(axis=0) - X.min(axis=0)</code>'],
 solution:py`
import numpy as np


def rows_to_probabilities(M):
    return M / M.sum(axis=1, keepdims=True)


def predicted_classes(scores):
    return scores.argmax(axis=1)


def column_ranges(X):
    return X.max(axis=0) - X.min(axis=0)
`},

{id:'matmul',unit:'numpy',title:'Matrix multiplication',topics:['dot product','@','(n, k) @ (k, m)'],
 learn:[
  {p:'The <b>dot product</b> of two vectors multiplies matching elements and adds the results:'},
  {math:h`\mathbf{a}\cdot\mathbf{b} = \sum_i a_i b_i = a_1b_1 + a_2b_2 + \dots + a_nb_n`},
  {p:h`That’s a <b>weighted sum</b>, the basic calculation of almost every model. If $\mathbf{x}$ holds a house’s features and $\mathbf{w}$ holds a weight for each one, then $\mathbf{w}\cdot\mathbf{x}$ is a price estimate.`},
  {p:'<b>Matrix multiplication</b> does lots of dot products at once. In $C = AB$, entry $C_{ij}$ is the dot product of row $i$ of $A$ with column $j$ of $B$. In NumPy it’s the <code>@</code> operator.'},
  {math:h`C_{ij} = \sum_{k} A_{ik}\,B_{kj}`},
  {code:py`
X = np.array([[50, 2],        # 3 houses: size, bedrooms
              [80, 3],
              [120, 4]])
w = np.array([2.0, 10.0])     # a weight for each feature
print(X @ w)                  # one weighted sum per house`,output:'[120. 190. 280.]'},
  {p:'The shapes must line up: <code>(n, k) @ (k, m)</code> gives <code>(n, m)</code>. The inner sizes (both <i>k</i>) must match, and they disappear. A <code>(3, 2)</code> data matrix times a <code>(2,)</code> weight vector gives <code>(3,)</code>: one answer per row.'},
  {warn:'<code>A * B</code> multiplies element by element. <code>A @ B</code> is matrix multiplication. Mixing them up is one of the most common bugs in ML code.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>dot(a, b)</code>: the dot product of two 1D arrays, without using <code>@</code> or <code>np.dot</code>.</li><li><code>matmul(A, B)</code>: the matrix product of two 2D arrays using loops and your <code>dot</code> (no <code>@</code>). This is to see exactly what <code>@</code> does.</li><li><code>predict_all(X, w, b)</code>: returns <code>X @ w + b</code>, one prediction per row of <code>X</code>.</li></ul>',
 starter:py`
import numpy as np


def dot(a, b):
    raise NotImplementedError


def matmul(A, B):
    # The result has A.shape[0] rows and B.shape[1] columns.
    raise NotImplementedError


def predict_all(X, w, b):
    raise NotImplementedError
`,
 tests:py`
t.check("dot([1, 2, 3], [4, 5, 6])", lambda: dot(np.array([1, 2, 3]), np.array([4, 5, 6])), 32)
A = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
B = np.array([[1.0, 0.0, 2.0], [0.5, -1.0, 1.0]])
t.check("matmul(3x2, 2x3)", lambda: matmul(A, B), A @ B)
t.check("predict_all(houses, w=[2, 10], b=5)", lambda: predict_all(np.array([[50, 2], [80, 3], [120, 4]]), np.array([2.0, 10.0]), 5), np.array([125.0, 195.0, 285.0]))
rng = np.random.default_rng(0)
P, Q = rng.normal(size=(4, 5)), rng.normal(size=(5, 2))
t.check("matmul(4x5, 5x2) matches @", lambda: matmul(P, Q), P @ Q, hidden=True)
t.check("matmul result shape (4, 2)", lambda: np.asarray(matmul(P, Q)).shape, (4, 2), hidden=True)
t.check("dot of random vectors", lambda: dot(P[0], P[1]), float(P[0] @ P[1]), hidden=True)
Xr, wr = rng.normal(size=(30, 3)), rng.normal(size=3)
t.check("predict_all on 30 rows", lambda: predict_all(Xr, wr, -1.5), Xr @ wr - 1.5, hidden=True)`,
 hints:['<code>dot</code>: <code>(a * b).sum()</code>, or a loop that adds <code>a[i] * b[i]</code>.','For <code>matmul</code>, make <code>C = np.zeros((A.shape[0], B.shape[1]))</code>, then for every <code>i</code> and <code>j</code> set <code>C[i, j] = dot(A[i, :], B[:, j])</code>.'],
 solution:py`
import numpy as np


def dot(a, b):
    return (a * b).sum()


def matmul(A, B):
    C = np.zeros((A.shape[0], B.shape[1]))
    for i in range(A.shape[0]):
        for j in range(B.shape[1]):
            C[i, j] = dot(A[i, :], B[:, j])
    return C


def predict_all(X, w, b):
    return X @ w + b
`},

{id:'reshape',unit:'numpy',title:'Reshape, transpose and stack',topics:['reshape','.T','concatenate','stack'],
 learn:[
  {p:'<code>reshape</code> rearranges the same numbers into a new shape. The total number of elements can’t change, and <code>-1</code> means “work this size out for me”.'},
  {code:py`
a = np.arange(6)            # [0 1 2 3 4 5]
print(a.reshape(2, 3))      # [[0 1 2] [3 4 5]]
print(a.reshape(3, -1))     # [[0 1] [2 3] [4 5]]

images = np.zeros((100, 16, 16))    # 100 images, 16 x 16 pixels
flat = images.reshape(100, -1)      # (100, 256): one row per image
print(flat.shape)`},
  {p:'Simple models need each example as one row of numbers, so images are often <b>flattened</b> like this. Reshaping back recovers the pictures.'},
  {p:'<code>.T</code> <b>transposes</b>: rows become columns. To join arrays, <code>np.concatenate</code> glues them along an existing axis and <code>np.stack</code> makes a new axis.'},
  {code:py`
X = np.array([[1, 2], [3, 4]])
print(X.T)                                   # [[1 3] [2 4]]
print(np.concatenate([X, X], axis=0).shape)  # (4, 2): more rows
print(np.concatenate([X, X], axis=1).shape)  # (2, 4): more columns
print(np.stack([X, X]).shape)                # (2, 2, 2): a new first axis`},
  {tip:'Adding a column of ones to <code>X</code> lets the bias be learned as just another weight. It’s called the <b>bias trick</b>.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>flatten_images(images)</code> turns an array of shape <code>(n, h, w)</code> into <code>(n, h*w)</code>.</li><li><code>unflatten(flat, size)</code> turns <code>(n, size*size)</code> back into <code>(n, size, size)</code>.</li><li><code>add_ones_column(X)</code> returns <code>X</code> with an extra column of ones on the <b>right</b>.</li></ul><pre>add_ones_column(np.array([[2, 3], [4, 5]])) → array([[2., 3., 1.], [4., 5., 1.]])</pre>',
 starter:py`
import numpy as np


def flatten_images(images):
    raise NotImplementedError


def unflatten(flat, size):
    raise NotImplementedError


def add_ones_column(X):
    raise NotImplementedError
`,
 tests:py`
imgs = np.arange(2 * 3 * 3).reshape(2, 3, 3)
t.check("flatten_images: shape (2, 3, 3) → (2, 9)", lambda: flatten_images(imgs).shape, (2, 9))
t.check("add_ones_column([[2, 3], [4, 5]])", lambda: add_ones_column(np.array([[2, 3], [4, 5]])), np.array([[2.0, 3.0, 1.0], [4.0, 5.0, 1.0]]))
t.check("flatten_images keeps each image's pixels in order", lambda: flatten_images(imgs)[1], np.arange(9, 18), hidden=True)
from lab import data
digits, _ = data.digits(10, size=16)
t.check("unflatten(flatten_images(digits), 16) gives the digits back", lambda: unflatten(flatten_images(digits), 16), digits, hidden=True)
t.check("unflatten shape", lambda: unflatten(np.zeros((5, 64)), 8).shape, (5, 8, 8), hidden=True)
R = np.random.default_rng(3).normal(size=(7, 4))
t.check("add_ones_column on a 7x4 array: shape", lambda: add_ones_column(R).shape, (7, 5), hidden=True)
t.check("add_ones_column: last column is all ones", lambda: add_ones_column(R)[:, -1], np.ones(7), hidden=True)
t.check("add_ones_column: the rest is unchanged", lambda: add_ones_column(R)[:, :4], R, hidden=True)`,
 hints:['<code>images.reshape(images.shape[0], -1)</code>','<code>flat.reshape(-1, size, size)</code>','<code>np.concatenate([X, np.ones((X.shape[0], 1))], axis=1)</code> (or <code>np.hstack</code>).'],
 solution:py`
import numpy as np


def flatten_images(images):
    return images.reshape(images.shape[0], -1)


def unflatten(flat, size):
    return flat.reshape(-1, size, size)


def add_ones_column(X):
    return np.concatenate([X, np.ones((X.shape[0], 1))], axis=1)
`},

{id:'random-arrays',unit:'numpy',title:'Random arrays and shuffling',topics:['default_rng','normal','permutation'],
 learn:[
  {p:'NumPy’s random numbers come from a <b>generator</b>. Make one with a seed so your results can be repeated, then ask it for whole arrays at once.'},
  {code:py`
rng = np.random.default_rng(42)
print(rng.normal(0, 1, size=(2, 3)))    # bell-curve values: mean 0, spread 1
print(rng.uniform(-1, 1, size=4))       # evenly spread between -1 and 1
print(rng.integers(0, 10, size=5))      # whole numbers 0 to 9
print(rng.permutation(5))               # 0 to 4 in a random order
print(rng.choice(3, p=[0.7, 0.2, 0.1])) # 0, 1 or 2 with these probabilities`},
  {p:'Training usually goes through the data in a fresh random order each pass (an <b>epoch</b>), in small groups called <b>mini-batches</b>. Shuffling <code>X</code> and <code>y</code> separately would break the link between each example and its label, so shuffle the <b>indexes</b> once and use them for both.'},
  {code:py`
order = rng.permutation(len(X))
X_shuffled, y_shuffled = X[order], y[order]`},
  {tip:'Pass the generator <code>rng</code> into functions that need randomness, rather than creating new ones everywhere. One seed then controls the whole experiment.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>shuffle_together(X, y, seed)</code> returns <code>X</code> and <code>y</code> shuffled into the same random order, using <code>np.random.default_rng(seed)</code>.</li><li><code>batch_indexes(n, batch_size, rng)</code> returns a list of arrays of indexes: a random order of <code>0</code> to <code>n − 1</code> cut into pieces of <code>batch_size</code> (the last piece can be smaller).</li></ul><pre>batch_indexes(5, 2, rng) → eg [array([3, 0]), array([4, 1]), array([2])]</pre>',
 starter:py`
import numpy as np


def shuffle_together(X, y, seed):
    raise NotImplementedError


def batch_indexes(n, batch_size, rng):
    raise NotImplementedError
`,
 tests:py`
X = np.arange(20).reshape(10, 2)
y = np.arange(10) * 10
Xs, ys = shuffle_together(X, y, seed=0)
t.that("each row keeps its label after shuffling", lambda: np.array_equal(Xs[:, 0] * 5, ys), "X[i] and y[i] still belong together")
batches = batch_indexes(5, 2, np.random.default_rng(1))
t.check("batch_indexes(5, 2): batch sizes", lambda: [len(b) for b in batches], [2, 2, 1])
t.that("shuffle_together actually changes the order", lambda: not np.array_equal(Xs, X), "a different order", hidden=True)
t.that("the same seed gives the same order", lambda: np.array_equal(shuffle_together(X, y, seed=3)[0], shuffle_together(X, y, seed=3)[0]), "identical results", hidden=True)
t.check("shuffle_together keeps every row", lambda: sorted(Xs[:, 0].tolist()), list(range(0, 20, 2)), hidden=True)
big = batch_indexes(103, 10, np.random.default_rng(2))
t.check("batch_indexes(103, 10): number of batches", lambda: len(big), 11, hidden=True)
t.check("batch_indexes uses every index exactly once", lambda: sorted(np.concatenate(big).tolist()), list(range(103)), hidden=True)
t.that("batch_indexes is shuffled", lambda: not np.array_equal(np.concatenate(big), np.arange(103)), "not in order 0, 1, 2, ...", hidden=True)`,
 hints:['<code>order = np.random.default_rng(seed).permutation(len(X))</code>, then <code>return X[order], y[order]</code>.','<code>order = rng.permutation(n)</code>, then <code>[order[i:i + batch_size] for i in range(0, n, batch_size)]</code>.'],
 solution:py`
import numpy as np


def shuffle_together(X, y, seed):
    order = np.random.default_rng(seed).permutation(len(X))
    return X[order], y[order]


def batch_indexes(n, batch_size, rng):
    order = rng.permutation(n)
    return [order[i:i + batch_size] for i in range(0, n, batch_size)]
`},

{id:'vectorising',unit:'numpy',title:'Vectorising: no loops needed',topics:['np.where','np.maximum','distances'],
 learn:[
  {p:'Replacing a Python loop with whole-array operations is called <b>vectorising</b>. It’s often 100 times faster, and once you’re used to it, shorter and clearer. A few tools do most of the work:'},
  {table:[['Tool','Does','Example'],['<code>np.maximum(a, b)</code>','element-wise larger value','<code>np.maximum(x, 0)</code> zeroes negatives'],['<code>np.where(cond, a, b)</code>','pick from <code>a</code> where true, <code>b</code> where false','<code>np.where(x > 0, 1, -1)</code>'],['<code>np.clip(x, lo, hi)</code>','limit to a range','<code>np.clip(p, 1e-9, 1)</code>'],['<code>(mask).sum()</code>','count the <code>True</code> values','<code>(x > 5).sum()</code>']]},
  {p:h`Distances are everywhere in ML. The straight-line (Euclidean) distance between two points is $\sqrt{\sum_i (a_i - b_i)^2}$. With broadcasting you can find the distance from <b>every</b> row of a dataset to one point at once:`},
  {code:py`
points = np.array([[0.0, 0.0], [3.0, 4.0], [6.0, 8.0]])
centre = np.array([0.0, 0.0])
differences = points - centre                    # (3, 2) - (2,) broadcasts
print(np.sqrt((differences ** 2).sum(axis=1)))   # [ 0.  5. 10.]`},
  {tip:'<code>np.linalg.norm(points - centre, axis=1)</code> does the same thing in one call.'}
 ],
 task:'<p>Write three functions with no Python loops.</p><ul><li><code>relu(x)</code> returns <code>x</code> with every negative value replaced by 0.</li><li><code>count_between(a, low, high)</code> counts the values with <code>low ≤ value ≤ high</code>.</li><li><code>distances_to(points, centre)</code> returns the Euclidean distance from each row of <code>points</code> to <code>centre</code>.</li></ul>',
 starter:py`
import numpy as np


def relu(x):
    raise NotImplementedError


def count_between(a, low, high):
    raise NotImplementedError


def distances_to(points, centre):
    raise NotImplementedError
`,
 tests:py`
t.check("relu([-2, 0, 3.5])", lambda: relu(np.array([-2.0, 0.0, 3.5])), np.array([0.0, 0.0, 3.5]))
t.check("count_between([1, 5, 7, 10, 12], 5, 10)", lambda: count_between(np.array([1, 5, 7, 10, 12]), 5, 10), 3)
t.check("distances_to(3 points, origin)", lambda: distances_to(np.array([[0.0, 0.0], [3.0, 4.0], [6.0, 8.0]]), np.array([0.0, 0.0])), np.array([0.0, 5.0, 10.0]))
rng = np.random.default_rng(5)
M = rng.normal(size=(6, 5))
t.check("relu on a 2D array", lambda: relu(M), np.maximum(M, 0), hidden=True)
big = rng.integers(0, 100, 100000)
t.check("count_between on 100,000 values", lambda: count_between(big, 20, 29), int(((big >= 20) & (big <= 29)).sum()), hidden=True)
P = rng.normal(size=(50, 3))
c = np.array([1.0, -2.0, 0.5])
t.check("distances_to in 3D", lambda: distances_to(P, c), np.sqrt(((P - c) ** 2).sum(axis=1)), hidden=True)`,
 hints:['<code>np.maximum(x, 0)</code>','<code>((a >= low) & (a <= high)).sum()</code>. Use <code>&</code> (not <code>and</code>) to combine masks, and keep the brackets.','<code>np.sqrt(((points - centre) ** 2).sum(axis=1))</code>'],
 solution:py`
import numpy as np


def relu(x):
    return np.maximum(x, 0)


def count_between(a, low, high):
    return int(((a >= low) & (a <= high)).sum())


def distances_to(points, centre):
    return np.sqrt(((points - centre) ** 2).sum(axis=1))
`}
);
})();
