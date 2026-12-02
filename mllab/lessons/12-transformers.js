/* ML Lab — Unit 12: Transformers and GPT. */
(function(){
const {py,h}=window.MLContent;

const SOFTMAX=py`
def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)
`;
const ATTENTION=py`
def attention(Q, K, V):
    scores = Q @ np.swapaxes(K, -1, -2) / np.sqrt(Q.shape[-1])
    weights = softmax(scores)
    return weights @ V, weights
`;
const MASKED=py`
def causal_mask(T):
    return np.triu(np.ones((T, T), dtype=bool), k=1)


def masked_attention(Q, K, V):
    scores = Q @ np.swapaxes(K, -1, -2) / np.sqrt(Q.shape[-1])
    scores = np.where(causal_mask(Q.shape[-2]), -np.inf, scores)
    weights = softmax(scores)
    return weights @ V, weights
`;
const MULTIHEAD=py`
def split_heads(x, n_heads):
    T, C = x.shape
    return x.reshape(T, n_heads, C // n_heads).transpose(1, 0, 2)


def merge_heads(x):
    n_heads, T, head_size = x.shape
    return x.transpose(1, 0, 2).reshape(T, n_heads * head_size)


def multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads):
    Q, K, V = (split_heads(X @ W, n_heads) for W in (Wq, Wk, Wv))
    out, _ = masked_attention(Q, K, V)
    return merge_heads(out) @ Wo
`;
const LAYER_NORM=py`
def layer_norm(x, gamma, beta, eps=1e-5):
    mean = x.mean(axis=-1, keepdims=True)
    var = x.var(axis=-1, keepdims=True)
    return gamma * (x - mean) / np.sqrt(var + eps) + beta
`;
const GPT_CLASSES=py`
class CausalSelfAttention(nn.Module):
    def __init__(self, dim, n_heads, block_size):
        self.n_heads = n_heads
        self.query = nn.Linear(dim, dim)
        self.key = nn.Linear(dim, dim)
        self.value = nn.Linear(dim, dim)
        self.proj = nn.Linear(dim, dim)
        self.mask = np.triu(np.ones((block_size, block_size), dtype=bool), k=1)

    def forward(self, x):
        B, T, C = x.shape
        head_size = C // self.n_heads

        def heads(t):                       # (B, T, C) → (B, heads, T, head_size)
            return t.reshape(B, T, self.n_heads, head_size).transpose(1, 2)

        q, k, v = heads(self.query(x)), heads(self.key(x)), heads(self.value(x))
        scores = (q @ k.transpose(-2, -1)) * (1.0 / np.sqrt(head_size))
        weights = nn.softmax(scores.masked_fill(self.mask[:T, :T], float("-inf")), axis=-1)
        out = (weights @ v).transpose(1, 2).reshape(B, T, C)
        return self.proj(out)


class Block(nn.Module):
    def __init__(self, dim, n_heads, block_size):
        self.ln1 = nn.LayerNorm(dim)
        self.attn = CausalSelfAttention(dim, n_heads, block_size)
        self.ln2 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(nn.Linear(dim, 4 * dim), nn.GELU(), nn.Linear(4 * dim, dim))

    def forward(self, x):
        x = x + self.attn(self.ln1(x))
        return x + self.mlp(self.ln2(x))


class GPT(nn.Module):
    def __init__(self, vocab_size, block_size, dim=32, n_heads=4, n_layers=2):
        self.block_size = block_size
        self.token_embedding = nn.Embedding(vocab_size, dim)
        self.position_embedding = nn.Embedding(block_size, dim)
        self.blocks = [Block(dim, n_heads, block_size) for _ in range(n_layers)]
        self.ln_f = nn.LayerNorm(dim)
        self.head = nn.Linear(dim, vocab_size)

    def forward(self, idx):
        B, T = idx.shape
        x = self.token_embedding(idx) + self.position_embedding(np.arange(T))
        for block in self.blocks:
            x = block(x)
        return self.head(self.ln_f(x))
`;
const STORY_DATA=py`
text = data.stories(600)
itos = sorted(set(text))
stoi = {ch: i for i, ch in enumerate(itos)}
ids = np.array([stoi[ch] for ch in text])
split = int(len(ids) * 0.9)
train_ids, val_ids = ids[:split], ids[split:]
`;
const TRANSFORMER_SVG='<svg viewBox="0 0 300 260" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="11.5"><defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#5f7579"/></marker></defs><g stroke="#5f7579" fill="none" marker-end="url(#arr)"><path d="M120 250 L120 222"/><path d="M120 196 L120 176"/><path d="M120 150 L120 130"/><path d="M120 104 L120 84"/><path d="M120 58 L120 38"/></g><g stroke="#86286f" fill="none" stroke-dasharray="4 3"><path d="M120 214 L240 214 L240 139 L158 139"/><path d="M120 120 L250 120 L250 45 L158 45"/></g><g fill="#e1f2f3" stroke="#0e7480"><rect x="60" y="196" width="120" height="26" rx="7"/><rect x="60" y="150" width="120" height="26" rx="7"/><rect x="60" y="104" width="120" height="26" rx="7"/><rect x="60" y="58" width="120" height="26" rx="7"/></g><g fill="#fff8e8" stroke="#d9822b"><circle cx="145" cy="139" r="9"/><circle cx="145" cy="45" r="9"/></g><g text-anchor="middle"><text x="120" y="213">layer norm</text><text x="120" y="167">masked self-attention</text><text x="120" y="121">layer norm</text><text x="120" y="75">MLP (4× wide, GELU)</text><text x="145" y="143">+</text><text x="145" y="49">+</text><text x="120" y="20" fill="#5f7579">to the next block</text></g><text x="258" y="180" fill="#86286f">residual</text></svg>';

window.ML_LESSONS.push(
{id:'attention-idea',unit:'transformers',title:'Attention: a soft lookup',topics:['query','keys','values','weighted average'],
 learn:[
  {p:'Transformers, the architecture behind GPT and every modern LLM, are built around one operation: <b>attention</b>. It lets each position in a sequence gather information from other positions, choosing for itself which ones matter.'},
  {p:h`Think of a dictionary lookup, but fuzzy. A <b>query</b> $\mathbf{q}$ is compared with a list of <b>keys</b> $\mathbf{k}_1, \dots, \mathbf{k}_T$. Instead of returning the single matching value, attention returns a <b>weighted average of all the values</b>, with more weight on values whose keys match the query best:`},
  {steps:[h`<b>Scores</b>: how well does each key match the query? Use the dot product, scaled: $s_t = \dfrac{\mathbf{q}\cdot\mathbf{k}_t}{\sqrt{d}}$, where $d$ is the length of the vectors.`,h`<b>Weights</b>: $\mathbf{a} = \text{softmax}(\mathbf{s})$. All positive, adding up to 1.`,h`<b>Output</b>: $\sum_t a_t \mathbf{v}_t$, a blend of the values.`]},
  {p:'In a language model, the query might mean “I’m a pronoun; who am I referring to?”, and the keys say what each earlier word is. The best matches get most of the attention.'},
  {code:py`
q = np.array([1.0, 0.0])
K = np.array([[1.0, 0.0],      # matches the query
              [0.0, 1.0],      # doesn't
              [0.9, 0.1]])     # nearly matches
V = np.array([[10.0], [20.0], [30.0]])
# output ≈ a weighted average of 10, 20 and 30, leaning towards 10 and 30`},
  {tip:'Everything here is differentiable, so the model can <b>learn</b> what queries, keys and values to produce. That’s what makes attention so powerful.'}
 ],
 task:'<p><code>softmax</code> is provided. Write <code>attend(q, K, V)</code> for one query vector <code>q</code> (length <i>d</i>), keys <code>K</code> (shape <code>(T, d)</code>) and values <code>V</code> (shape <code>(T, d_v)</code>). Return <code>(output, weights)</code>: the output vector (length <i>d_v</i>) and the <i>T</i> attention weights.</p>',
 starter:py`
import numpy as np
import lab
` + SOFTMAX + py`

def attend(q, K, V):
    raise NotImplementedError


q = np.array([1.0, 0.0])
K = np.array([[1.0, 0.0], [0.0, 1.0], [0.9, 0.1]])
V = np.array([[10.0], [20.0], [30.0]])
# output, weights = attend(q, K, V)
# lab.bar(weights, labels=["key 1", "key 2", "key 3"], title="Attention weights")
`,
 tests:py`
q = np.array([1.0, 0.0])
K = np.array([[1.0, 0.0], [0.0, 1.0], [0.9, 0.1]])
V = np.array([[10.0], [20.0], [30.0]])
s = K @ q / np.sqrt(2)
w = np.exp(s) / np.exp(s).sum()
t.check("weights for the example", lambda: attend(q, K, V)[1], w)
t.check("output for the example", lambda: attend(q, K, V)[0], w @ V)
rng = np.random.default_rng(0)
q2, K2, V2 = rng.normal(size=8), rng.normal(size=(5, 8)), rng.normal(size=(5, 3))
s2 = K2 @ q2 / np.sqrt(8)
w2 = np.exp(s2 - s2.max()) / np.exp(s2 - s2.max()).sum()
t.check("random query, 5 keys, 3D values", lambda: attend(q2, K2, V2), (w2 @ V2, w2), hidden=True)
t.check("weights sum to 1", lambda: attend(q2, K2, V2)[1].sum(), 1.0, hidden=True)
t.check("a key matching very strongly takes all the attention", lambda: attend(np.array([1000.0, 0.0]), K, V)[0], np.array([10.0]), tol=1e-3, hidden=True)`,
 hints:['<code>scores = K @ q / np.sqrt(len(q))</code>','<code>weights = softmax(scores)</code> and <code>output = weights @ V</code>.'],
 solution:py`
import numpy as np
import lab
` + SOFTMAX + py`

def attend(q, K, V):
    weights = softmax(K @ q / np.sqrt(len(q)))
    return weights @ V, weights


q = np.array([1.0, 0.0])
K = np.array([[1.0, 0.0], [0.0, 1.0], [0.9, 0.1]])
V = np.array([[10.0], [20.0], [30.0]])
output, weights = attend(q, K, V)
print(output)
lab.bar(weights, labels=["key 1", "key 2", "key 3"], title="Attention weights")
`},

{id:'scaled-dot-product',unit:'transformers',title:'Scaled dot-product attention',topics:['QKᵀ','√d scaling','batches'],
 learn:[
  {p:'In a transformer every position makes its own query, so do them all at once with matrices. Stack the queries as the rows of $Q$, the keys as $K$ and the values as $V$:'},
  {math:h`\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^{\mathsf{T}}}{\sqrt{d}}\right)V`},
  {p:h`$QK^{\mathsf{T}}$ is a $T \times T$ table of scores: row $i$ holds query $i$’s score against every key. Softmax goes along each row, so every query gets its own set of weights, and multiplying by $V$ blends the values for every query at once.`},
  {p:h`<b>Why divide by $\sqrt{d}$?</b> A dot product of two random vectors of length $d$ has a spread that grows like $\sqrt{d}$. With big vectors the scores get large, softmax becomes almost one-hot, and its gradients nearly vanish. Dividing by $\sqrt{d}$ keeps the scores at a sensible size.`},
  {p:'Real models process a <b>batch</b> of sequences, and several heads, at once, so the arrays have extra leading dimensions such as <code>(batch, T, d)</code>. Write the code so it works for any number of leading dimensions:'},
  {code:py`
np.swapaxes(K, -1, -2)     # transpose just the last two axes: (..., T, d) → (..., d, T)
Q @ np.swapaxes(K, -1, -2) # @ multiplies matching leading dimensions in pairs`}
 ],
 task:'<p><code>softmax</code> (along the last axis) is provided. Write <code>attention(Q, K, V)</code> returning <code>(output, weights)</code>. <code>Q</code> has shape <code>(..., T_q, d)</code>, <code>K</code> is <code>(..., T_k, d)</code> and <code>V</code> is <code>(..., T_k, d_v)</code>; the weights have shape <code>(..., T_q, T_k)</code>.</p>',
 starter:py`
import numpy as np
` + SOFTMAX + py`

def attention(Q, K, V):
    raise NotImplementedError
`,
 tests:py`
rng = np.random.default_rng(0)
Q, K, V = rng.normal(size=(3, 4)), rng.normal(size=(5, 4)), rng.normal(size=(5, 2))
def _reference(Q, K, V):
    s = Q @ np.swapaxes(K, -1, -2) / np.sqrt(Q.shape[-1])
    w = np.exp(s - s.max(-1, keepdims=True))
    w = w / w.sum(-1, keepdims=True)
    return w @ V, w
t.check("3 queries, 5 keys", lambda: attention(Q, K, V), _reference(Q, K, V))
t.check("weights shape", lambda: attention(Q, K, V)[1].shape, (3, 5))
Qb, Kb, Vb = rng.normal(size=(2, 4, 6, 8)), rng.normal(size=(2, 4, 6, 8)), rng.normal(size=(2, 4, 6, 8))
t.check("a batch of 2 × 4 heads", lambda: attention(Qb, Kb, Vb), _reference(Qb, Kb, Vb), hidden=True)
t.check("each row of weights sums to 1", lambda: attention(Qb, Kb, Vb)[1].sum(axis=-1), np.ones((2, 4, 6)), hidden=True)
big = rng.normal(size=(1, 512)) * 3
t.that("scaling keeps big vectors from saturating softmax", lambda: attention(big, rng.normal(size=(4, 512)), np.eye(4))[1].max() < 0.9999999, "weights not completely one-hot", hidden=True)`,
 hints:['<code>scores = Q @ np.swapaxes(K, -1, -2) / np.sqrt(Q.shape[-1])</code>','<code>weights = softmax(scores)</code>; <code>return weights @ V, weights</code>.'],
 solution:py`
import numpy as np
` + SOFTMAX + `
` + ATTENTION},

{id:'causal-mask',unit:'transformers',title:'Masking the future',topics:['causal mask','-inf','autoregressive'],
 learn:[
  {p:'A language model is trained to predict the next token at <b>every</b> position of a sequence at once: position 1 predicts token 2, position 2 predicts token 3, and so on. That’s efficient, but there’s a catch. If position 2 could attend to token 3, it would simply copy the answer.'},
  {p:h`So each position may only look at itself and <b>earlier</b> positions. Before the softmax, set every score for a future position to $-\infty$; then $e^{-\infty} = 0$ and those positions get exactly zero weight. This is a <b>causal mask</b>.`},
  {code:py`
mask = np.triu(np.ones((4, 4), dtype=bool), k=1)    # True above the diagonal = the future
# [[F T T T]
#  [F F T T]
#  [F F F T]
#  [F F F F]]
scores = np.where(mask, -np.inf, scores)`},
  {p:'After the softmax the weights form a lower-triangular pattern: row 1 can only attend to position 1, row 4 to positions 1–4. Models trained like this are <b>autoregressive</b>: they generate text left to right, each token depending only on the ones before.'},
  {tip:'<code>lab.heatmap(weights)</code> is a great way to see attention patterns.'}
 ],
 task:'<p><code>softmax</code> is provided. Write two functions.</p><ul><li><code>causal_mask(T)</code>: a <code>(T, T)</code> boolean array, <code>True</code> wherever the column (key) is later than the row (query).</li><li><code>masked_attention(Q, K, V)</code>: scaled dot-product attention with the causal mask applied (for <code>(…, T, d)</code> inputs where queries and keys have the same length). Return <code>(output, weights)</code>.</li></ul>',
 starter:py`
import numpy as np
import lab
` + SOFTMAX + py`

def causal_mask(T):
    raise NotImplementedError


def masked_attention(Q, K, V):
    raise NotImplementedError


rng = np.random.default_rng(0)
X = rng.normal(size=(6, 8))
# out, weights = masked_attention(X, X, X)
# lab.heatmap(weights, title="Causal attention weights")
`,
 tests:py`
t.check("causal_mask(3)", lambda: causal_mask(3), np.array([[False, True, True], [False, False, True], [False, False, False]]))
rng = np.random.default_rng(1)
Q, K, V = rng.normal(size=(4, 8)), rng.normal(size=(4, 8)), rng.normal(size=(4, 3))
def _reference(Q, K, V):
    T = Q.shape[-2]
    s = Q @ np.swapaxes(K, -1, -2) / np.sqrt(Q.shape[-1])
    s = np.where(np.triu(np.ones((T, T), dtype=bool), 1), -np.inf, s)
    w = np.exp(s - s.max(-1, keepdims=True))
    w = w / w.sum(-1, keepdims=True)
    return w @ V, w
t.check("masked attention on 4 positions", lambda: masked_attention(Q, K, V), _reference(Q, K, V))
t.check("the first position only attends to itself", lambda: masked_attention(Q, K, V)[1][0], np.array([1.0, 0.0, 0.0, 0.0]), hidden=True)
changed = V.copy()
changed[3] += 10
t.check("changing the last value doesn't affect earlier outputs", lambda: masked_attention(Q, K, changed)[0][:3], masked_attention(Q, K, V)[0][:3], hidden=True)
Qb = rng.normal(size=(2, 3, 5, 4))
t.check("works with batch and head dimensions", lambda: masked_attention(Qb, Qb, Qb), _reference(Qb, Qb, Qb), hidden=True)`,
 hints:['<code>np.triu(np.ones((T, T), dtype=bool), k=1)</code>','Compute the scores as before, then <code>scores = np.where(causal_mask(Q.shape[-2]), -np.inf, scores)</code> before the softmax.'],
 solution:py`
import numpy as np
import lab
` + SOFTMAX + `
` + MASKED + py`

rng = np.random.default_rng(0)
X = rng.normal(size=(6, 8))
out, weights = masked_attention(X, X, X)
lab.heatmap(weights, title="Causal attention weights")
`},

{id:'self-attention',unit:'transformers',title:'Self-attention',topics:['Wq, Wk, Wv','learned projections'],
 learn:[
  {p:h`In <b>self-attention</b> the queries, keys and values all come from the same sequence. Each token’s vector $\mathbf{x}_t$ is turned into all three by multiplying with three learned weight matrices:`},
  {math:h`Q = XW_Q \qquad K = XW_K \qquad V = XW_V`},
  {p:'Each plays a different role:'},
  {list:['<b>Query</b>: what this token is looking for (“I need the subject of this sentence”).','<b>Key</b>: what this token offers, to be matched against queries (“I’m a name”).','<b>Value</b>: what this token passes on if it’s attended to.']},
  {p:'Because $W_Q$, $W_K$ and $W_V$ are learned, the model decides for itself what to look for and what to advertise. Then it’s causal attention as before. The output for each position is a new vector that mixes in information from relevant earlier tokens.'},
  {tip:'$X$ has shape <code>(T, C)</code>: one row per token, each a vector of $C$ numbers (the token’s embedding, plus position information as you’ll see).'}
 ],
 task:'<p><code>softmax</code> and <code>masked_attention</code> are provided. Write <code>self_attention(X, Wq, Wk, Wv)</code> returning the causal self-attention output for a sequence <code>X</code> of shape <code>(T, C)</code>.</p>',
 starter:py`
import numpy as np
` + SOFTMAX + `
` + MASKED + py`

def self_attention(X, Wq, Wk, Wv):
    raise NotImplementedError
`,
 tests:py`
rng = np.random.default_rng(0)
X = rng.normal(size=(5, 8))
Wq, Wk, Wv = rng.normal(size=(8, 4)), rng.normal(size=(8, 4)), rng.normal(size=(8, 6))
t.check("self-attention output", lambda: self_attention(X, Wq, Wk, Wv), masked_attention(X @ Wq, X @ Wk, X @ Wv)[0])
t.check("output shape (T, value size)", lambda: self_attention(X, Wq, Wk, Wv).shape, (5, 6))
I = np.eye(8)
t.check("with Wv = identity, position 0's output is its own input", lambda: self_attention(X, Wq, Wk, I)[0], X[0], hidden=True)`,
 hints:['Compute <code>X @ Wq</code>, <code>X @ Wk</code> and <code>X @ Wv</code>.','Pass them to <code>masked_attention</code> and return just the output (the first thing it returns).'],
 solution:py`
import numpy as np
` + SOFTMAX + `
` + MASKED + py`

def self_attention(X, Wq, Wk, Wv):
    return masked_attention(X @ Wq, X @ Wk, X @ Wv)[0]
`},

{id:'multi-head',unit:'transformers',title:'Multi-head attention',topics:['heads','split and merge','output projection'],
 learn:[
  {p:'One attention pattern per token is limiting: a word might need to look back for its subject <i>and</i> for the previous adjective at the same time. <b>Multi-head attention</b> runs several attentions (“heads”) side by side, each in a smaller space, then joins the results.'},
  {steps:['Project to $Q$, $K$, $V$ of width $C$ as usual.','<b>Split</b> each into $H$ heads of size $C/H$: shape <code>(T, C)</code> → <code>(H, T, C/H)</code>.','Run causal attention in every head at once (the head axis is just another leading dimension).','<b>Merge</b> the heads back: <code>(H, T, C/H)</code> → <code>(T, C)</code>.','Mix them with an output projection $W_O$.']},
  {code:py`
x.reshape(T, H, C // H)          # cut each row into H pieces
 .transpose(1, 0, 2)              # → (H, T, C // H): one slice per head`},
  {p:'The total amount of computation is about the same as one big head, but the model gets $H$ independent attention patterns. GPT-2 small has 12 heads in each of its 12 layers.'},
  {warn:'Merging must undo splitting exactly: transpose back to <code>(T, H, C/H)</code> before reshaping to <code>(T, C)</code>. Reshaping without transposing scrambles the numbers.'}
 ],
 task:'<p><code>softmax</code> and <code>masked_attention</code> are provided. Write three functions.</p><ul><li><code>split_heads(x, n_heads)</code>: <code>(T, C)</code> → <code>(n_heads, T, C // n_heads)</code>.</li><li><code>merge_heads(x)</code>: the exact inverse.</li><li><code>multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads)</code>: all five steps above, returning <code>(T, C)</code>.</li></ul>',
 starter:py`
import numpy as np
` + SOFTMAX + `
` + MASKED + py`

def split_heads(x, n_heads):
    raise NotImplementedError


def merge_heads(x):
    raise NotImplementedError


def multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads):
    raise NotImplementedError
`,
 tests:py`
x = np.arange(12.0).reshape(3, 4)
t.check("split_heads((3, 4), 2)", lambda: split_heads(x, 2), np.array([[[0.0, 1.0], [4.0, 5.0], [8.0, 9.0]], [[2.0, 3.0], [6.0, 7.0], [10.0, 11.0]]]))
t.check("merge_heads undoes split_heads", lambda: merge_heads(split_heads(x, 2)), x)
rng = np.random.default_rng(0)
X = rng.normal(size=(6, 8))
Wq, Wk, Wv, Wo = (rng.normal(size=(8, 8)) for _ in range(4))
def _reference(X, n):
    outs = []
    for h in range(n):
        cols = slice(h * 8 // n, (h + 1) * 8 // n)
        outs.append(masked_attention((X @ Wq)[:, cols], (X @ Wk)[:, cols], (X @ Wv)[:, cols])[0])
    return np.concatenate(outs, axis=1) @ Wo
t.check("4-head attention matches running each head separately", lambda: multi_head_attention(X, Wq, Wk, Wv, Wo, 4), _reference(X, 4), hidden=True)
t.check("1 head is ordinary attention", lambda: multi_head_attention(X, Wq, Wk, Wv, Wo, 1), masked_attention(X @ Wq, X @ Wk, X @ Wv)[0] @ Wo, hidden=True)
R = rng.normal(size=(5, 12))
t.check("merge_heads(split_heads(x, 3)) on random data", lambda: merge_heads(split_heads(R, 3)), R, hidden=True)`,
 hints:['<code>split_heads</code>: <code>x.reshape(T, n_heads, C // n_heads).transpose(1, 0, 2)</code>.','<code>merge_heads</code>: <code>x.transpose(1, 0, 2).reshape(T, n_heads * head_size)</code>.','<code>multi_head_attention</code>: split <code>X @ Wq</code>, <code>X @ Wk</code>, <code>X @ Wv</code>, call <code>masked_attention</code>, merge, then <code>@ Wo</code>.'],
 solution:py`
import numpy as np
` + SOFTMAX + `
` + MASKED + `
` + MULTIHEAD},

{id:'positions',unit:'transformers',title:'Positions',topics:['order blindness','positional encoding','sinusoids'],
 learn:[
  {p:'Attention has a surprising blind spot: it ignores <b>order</b>. Shuffle the tokens and each one gets exactly the same output as before (just in a different place), because a weighted average doesn’t care where its inputs sit. Without help, “dog bites man” and “man bites dog” look the same.'},
  {p:'The fix is to add a <b>position vector</b> to each token’s embedding before the first block, so the same token at different positions looks different. There are two common choices:'},
  {list:['<b>Learned</b> position embeddings: an <code>nn.Embedding(block_size, C)</code> table, trained like everything else. GPT-2 does this, and so will your GPT.','<b>Sinusoidal</b> encodings from the original 2017 transformer paper: fixed waves of different frequencies.']},
  {math:h`PE_{\text{pos},\,2i} = \sin\!\left(\frac{\text{pos}}{10000^{2i/d}}\right) \qquad PE_{\text{pos},\,2i+1} = \cos\!\left(\frac{\text{pos}}{10000^{2i/d}}\right)`},
  {p:'Each pair of columns is a sine and cosine wave; early columns wiggle fast and later ones slowly, like the hands of a clock. Together they give every position a unique pattern, and nearby positions get similar ones.'},
  {code:py`
import lab
lab.heatmap(sinusoidal_positions(20, 16), title="Positional encodings: one row per position")`}
 ],
 task:h`<p>Write <code>sinusoidal_positions(T, d)</code> returning a <code>(T, d)</code> array using the formula ($d$ is even; column $2i$ is a sine and column $2i + 1$ the matching cosine). Then see the problem it solves: write <code>shuffle_test(X, order)</code> returning <code>True</code> if plain (non-causal) self-attention with $Q = K = V = X$ gives the same outputs, reordered, when the rows of <code>X</code> are reordered, ie <code>attention(X[order])[0]</code> equals <code>attention(X)[0][order]</code>.</p>`,
 starter:py`
import numpy as np
import lab
` + SOFTMAX + `
` + ATTENTION + py`

def sinusoidal_positions(T, d):
    raise NotImplementedError


def shuffle_test(X, order):
    raise NotImplementedError
`,
 tests:py`
def _reference(T, d):
    pos = np.arange(T)[:, None]
    i = np.arange(d // 2)[None, :]
    angle = pos / 10000 ** (2 * i / d)
    pe = np.zeros((T, d))
    pe[:, 0::2], pe[:, 1::2] = np.sin(angle), np.cos(angle)
    return pe
t.check("sinusoidal_positions(3, 4)", lambda: sinusoidal_positions(3, 4), _reference(3, 4))
rng = np.random.default_rng(0)
X = rng.normal(size=(5, 6))
order = np.array([3, 0, 4, 1, 2])
t.check("attention without positions is blind to order", lambda: shuffle_test(X, order), True)
t.check("sinusoidal_positions(50, 32)", lambda: sinusoidal_positions(50, 32), _reference(50, 32), hidden=True)
def _positions_matter():
    P = sinusoidal_positions(5, 6)
    before = attention(X + P, X + P, X + P)[0]
    Y = X[order] + P                      # shuffle the tokens, but positions stay in their slots
    after = attention(Y, Y, Y)[0][np.argsort(order)]
    return not np.allclose(before, after)
t.that("with positions added, shuffling the tokens changes their outputs", _positions_matter, "different outputs", hidden=True)
t.check("position 0 is [0, 1, 0, 1, ...]", lambda: sinusoidal_positions(1, 6)[0], np.array([0.0, 1.0, 0.0, 1.0, 0.0, 1.0]), hidden=True)`,
 hints:['<code>pos = np.arange(T)[:, None]</code>, <code>i = np.arange(d // 2)[None, :]</code>, <code>angle = pos / 10000 ** (2 * i / d)</code>.','Make <code>pe = np.zeros((T, d))</code>, then <code>pe[:, 0::2] = np.sin(angle)</code> and <code>pe[:, 1::2] = np.cos(angle)</code>.','<code>shuffle_test</code>: <code>np.allclose(attention(X[order], X[order], X[order])[0], attention(X, X, X)[0][order])</code>.'],
 solution:py`
import numpy as np
import lab
` + SOFTMAX + `
` + ATTENTION + py`

def sinusoidal_positions(T, d):
    pos = np.arange(T)[:, None]
    i = np.arange(d // 2)[None, :]
    angle = pos / 10000 ** (2 * i / d)
    pe = np.zeros((T, d))
    pe[:, 0::2] = np.sin(angle)
    pe[:, 1::2] = np.cos(angle)
    return pe


def shuffle_test(X, order):
    shuffled = attention(X[order], X[order], X[order])[0]
    return bool(np.allclose(shuffled, attention(X, X, X)[0][order]))


lab.heatmap(sinusoidal_positions(20, 16), title="Positional encodings: one row per position")
`},

{id:'transformer-block',unit:'transformers',title:'The transformer block',topics:['residual connections','layer norm','MLP','GELU'],
 learn:[
  {p:'A transformer is a stack of identical <b>blocks</b>. Each block lets tokens talk to each other (attention), then lets each token think on its own (an MLP). GPT-style models use the “pre-norm” arrangement:'},
  {svg:TRANSFORMER_SVG,caption:'One block. The dashed lines are residual connections: the input is added back after each part.'},
  {math:h`\begin{aligned} \mathbf{x} &\leftarrow \mathbf{x} + \text{MultiHeadAttention}(\text{LayerNorm}_1(\mathbf{x})) \\ \mathbf{x} &\leftarrow \mathbf{x} + \text{MLP}(\text{LayerNorm}_2(\mathbf{x})) \end{aligned}`},
  {list:[h`<b>Residual connections</b> (the “$\mathbf{x} +$”): each part only adds a correction to the running vector instead of replacing it. Gradients flow straight back through the additions, which is what makes stacks of dozens of blocks trainable.`,'<b>Layer norm</b> keeps the inputs to each part well scaled.',h`The <b>MLP</b> widens each token’s vector 4×, applies GELU, and narrows it back: $\text{GELU}(\mathbf{x}W_1 + \mathbf{b}_1)W_2 + \mathbf{b}_2$.`]},
  {p:'<b>GELU</b> is a smooth cousin of ReLU used in GPT models. The common approximation:'},
  {math:h`\text{GELU}(x) = \tfrac{1}{2}x\left(1 + \tanh\!\left[\sqrt{2/\pi}\,\big(x + 0.044715x^3\big)\right]\right)`}
 ],
 task:'<p><code>softmax</code>, <code>layer_norm</code> and <code>multi_head_attention</code> are provided. Write:</p><ul><li><code>gelu(x)</code> with the formula above.</li><li><code>mlp(x, W1, b1, W2, b2)</code>.</li><li><code>block(x, p, n_heads)</code> for a sequence <code>x</code> of shape <code>(T, C)</code>, where <code>p</code> is a dictionary with keys <code>ln1_g, ln1_b, Wq, Wk, Wv, Wo, ln2_g, ln2_b, W1, b1, W2, b2</code>.</li></ul>',
 starter:py`
import numpy as np
` + SOFTMAX + `
` + LAYER_NORM + `
` + MASKED + `
` + MULTIHEAD + py`

def gelu(x):
    raise NotImplementedError


def mlp(x, W1, b1, W2, b2):
    raise NotImplementedError


def block(x, p, n_heads):
    raise NotImplementedError
`,
 tests:py`
z = np.array([-3.0, -1.0, 0.0, 1.0, 3.0])
t.check("gelu", lambda: gelu(z), 0.5 * z * (1 + np.tanh(np.sqrt(2 / np.pi) * (z + 0.044715 * z ** 3))))
rng = np.random.default_rng(0)
C, T = 8, 5
p = {"ln1_g": rng.normal(1, 0.1, C), "ln1_b": rng.normal(0, 0.1, C), "Wq": rng.normal(0, 0.3, (C, C)), "Wk": rng.normal(0, 0.3, (C, C)), "Wv": rng.normal(0, 0.3, (C, C)), "Wo": rng.normal(0, 0.3, (C, C)),
     "ln2_g": rng.normal(1, 0.1, C), "ln2_b": rng.normal(0, 0.1, C), "W1": rng.normal(0, 0.3, (C, 4 * C)), "b1": rng.normal(0, 0.1, 4 * C), "W2": rng.normal(0, 0.3, (4 * C, C)), "b2": rng.normal(0, 0.1, C)}
x = rng.normal(size=(T, C))
g = lambda v: 0.5 * v * (1 + np.tanh(np.sqrt(2 / np.pi) * (v + 0.044715 * v ** 3)))
t.check("mlp", lambda: mlp(x, p["W1"], p["b1"], p["W2"], p["b2"]), g(x @ p["W1"] + p["b1"]) @ p["W2"] + p["b2"])
def _reference(x):
    x = x + multi_head_attention(layer_norm(x, p["ln1_g"], p["ln1_b"]), p["Wq"], p["Wk"], p["Wv"], p["Wo"], 2)
    return x + g(layer_norm(x, p["ln2_g"], p["ln2_b"]) @ p["W1"] + p["b1"]) @ p["W2"] + p["b2"]
t.check("a whole block with 2 heads", lambda: block(x, p, 2), _reference(x), hidden=True)
t.check("the block keeps the shape", lambda: block(x, p, 4).shape, (T, C), hidden=True)
changed = x.copy()
changed[-1] += 5
t.check("still causal: changing the last token leaves earlier outputs alone", lambda: block(changed, p, 2)[:-1], block(x, p, 2)[:-1], hidden=True)`,
 hints:['<code>gelu</code>: <code>0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x ** 3)))</code>.','<code>mlp</code>: <code>gelu(x @ W1 + b1) @ W2 + b2</code>.','<code>block</code>: two lines, exactly like the maths: <code>x = x + multi_head_attention(layer_norm(x, p["ln1_g"], p["ln1_b"]), p["Wq"], p["Wk"], p["Wv"], p["Wo"], n_heads)</code>, then the same with the MLP.'],
 solution:py`
import numpy as np
` + SOFTMAX + `
` + LAYER_NORM + `
` + MASKED + `
` + MULTIHEAD + py`

def gelu(x):
    return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x ** 3)))


def mlp(x, W1, b1, W2, b2):
    return gelu(x @ W1 + b1) @ W2 + b2


def block(x, p, n_heads):
    x = x + multi_head_attention(layer_norm(x, p["ln1_g"], p["ln1_b"]), p["Wq"], p["Wk"], p["Wv"], p["Wo"], n_heads)
    return x + mlp(layer_norm(x, p["ln2_g"], p["ln2_b"]), p["W1"], p["b1"], p["W2"], p["b2"])
`},

{id:'gpt-model',unit:'transformers',title:'Building a GPT',topics:['GPT','lab.nn','batches of sequences'],
 learn:[
  {p:'Now build a complete, trainable GPT with <code>lab.nn</code>, so that autograd handles all the gradients. It’s the same architecture as GPT-2, just much smaller:'},
  {steps:['<b>Token embedding</b> + <b>position embedding</b>: <code>(B, T)</code> token ids → <code>(B, T, C)</code> vectors.','A stack of <b>blocks</b> (masked multi-head attention and MLP, with residuals and layer norm).','A final <b>layer norm</b>.','A <b>head</b>: a linear layer from $C$ to the vocabulary size, giving logits for the next token at every position: <code>(B, T, V)</code>.']},
  {p:'With batches the attention arrays get one more dimension: <code>(B, T, C)</code> → <code>(B, H, T, C/H)</code>. In <code>lab.nn</code>, <code>t.transpose(1, 2)</code> swaps two axes and <code>t.masked_fill(mask, value)</code> replaces masked entries.'},
  {code:py`
q = self.query(x).reshape(B, T, H, C // H).transpose(1, 2)     # (B, H, T, C/H)
scores = (q @ k.transpose(-2, -1)) * (1.0 / np.sqrt(C // H))     # (B, H, T, T)
weights = nn.softmax(scores.masked_fill(mask[:T, :T], float("-inf")), axis=-1)`},
  {p:h`A freshly created model should be clueless: every next token equally likely, so its loss should start near $\ln V$. If it starts much higher, something is wrong.`},
  {tip:'<code>self.position_embedding(np.arange(T))</code> has shape <code>(T, C)</code>; adding it to <code>(B, T, C)</code> broadcasts over the batch.'}
 ],
 task:'<p>The complete <code>CausalSelfAttention</code> class is provided to read. Write two classes:</p><ul><li><code>Block(dim, n_heads, block_size)</code> with attributes <code>ln1</code>, <code>attn</code>, <code>ln2</code> and <code>mlp</code> (an <code>nn.Sequential</code> of <code>Linear(dim, 4·dim)</code>, <code>GELU()</code>, <code>Linear(4·dim, dim)</code>) and a pre-norm <code>forward</code>.</li><li><code>GPT(vocab_size, block_size, dim=32, n_heads=4, n_layers=2)</code> with <code>token_embedding</code>, <code>position_embedding</code>, a list <code>blocks</code>, <code>ln_f</code> and <code>head</code>. <code>forward(idx)</code> takes a <code>(B, T)</code> integer array and returns <code>(B, T, vocab_size)</code> logits.</li></ul>',
 starter:py`
import numpy as np
from lab import nn


class CausalSelfAttention(nn.Module):
    def __init__(self, dim, n_heads, block_size):
        self.n_heads = n_heads
        self.query = nn.Linear(dim, dim)
        self.key = nn.Linear(dim, dim)
        self.value = nn.Linear(dim, dim)
        self.proj = nn.Linear(dim, dim)
        self.mask = np.triu(np.ones((block_size, block_size), dtype=bool), k=1)

    def forward(self, x):
        B, T, C = x.shape
        head_size = C // self.n_heads

        def heads(t):                       # (B, T, C) → (B, heads, T, head_size)
            return t.reshape(B, T, self.n_heads, head_size).transpose(1, 2)

        q, k, v = heads(self.query(x)), heads(self.key(x)), heads(self.value(x))
        scores = (q @ k.transpose(-2, -1)) * (1.0 / np.sqrt(head_size))
        weights = nn.softmax(scores.masked_fill(self.mask[:T, :T], float("-inf")), axis=-1)
        out = (weights @ v).transpose(1, 2).reshape(B, T, C)
        return self.proj(out)


class Block(nn.Module):
    def __init__(self, dim, n_heads, block_size):
        raise NotImplementedError

    def forward(self, x):
        raise NotImplementedError


class GPT(nn.Module):
    def __init__(self, vocab_size, block_size, dim=32, n_heads=4, n_layers=2):
        raise NotImplementedError

    def forward(self, idx):
        raise NotImplementedError


# nn.manual_seed(0)
# model = GPT(vocab_size=30, block_size=16)
# print(model.num_parameters(), "parameters")
# idx = np.random.default_rng(0).integers(0, 30, (2, 16))
# print(nn.cross_entropy(model(idx), idx).item(), "should be near", np.log(30))
`,
 tests:py`
from lab import nn
nn.manual_seed(0)
idx = np.random.default_rng(0).integers(0, 30, (2, 16))
t.check("GPT output shape", lambda: GPT(30, 16)(idx).shape, (2, 16, 30))
t.that("a new model's loss is near ln(V)", lambda: abs(nn.cross_entropy(GPT(30, 16)(idx), idx).item() - np.log(30)) < 0.5, f"about {np.log(30):.2f}", lambda: nn.cross_entropy(GPT(30, 16)(idx), idx).item())
dim = 32
per_block = 2 * 2 * dim + 4 * (dim * dim + dim) + (dim * 4 * dim + 4 * dim) + (4 * dim * dim + dim)
t.check("parameter count", lambda: GPT(30, 16).num_parameters(), 30 * dim + 16 * dim + 2 * per_block + 2 * dim + dim * 30 + 30, hidden=True)
def _causal():
    nn.manual_seed(1)
    m = GPT(30, 16)
    a = idx.copy()
    b = idx.copy()
    b[:, -1] = (b[:, -1] + 1) % 30
    with nn.no_grad():
        return np.allclose(m(a).data[:, :-1], m(b).data[:, :-1], atol=1e-5)
t.that("changing the last token doesn't change earlier predictions", _causal, "causal", hidden=True)
def _grads():
    nn.manual_seed(2)
    m = GPT(30, 16)
    nn.cross_entropy(m(idx), idx).backward()
    return all(p.grad is not None for p in m.parameters())
t.that("every parameter gets a gradient", _grads, "no missing gradients", hidden=True)
t.check("works on shorter sequences than block_size", lambda: GPT(30, 16)(idx[:, :5]).shape, (2, 5, 30), hidden=True)`,
 hints:['<code>Block.forward</code>: <code>x = x + self.attn(self.ln1(x))</code> then <code>return x + self.mlp(self.ln2(x))</code>.','In <code>GPT.__init__</code>: <code>self.blocks = [Block(dim, n_heads, block_size) for _ in range(n_layers)]</code>; <code>lab.nn</code> finds parameters inside lists.','<code>GPT.forward</code>: <code>B, T = idx.shape</code>, <code>x = self.token_embedding(idx) + self.position_embedding(np.arange(T))</code>, loop over blocks, then <code>self.head(self.ln_f(x))</code>.'],
 solution:py`
import numpy as np
from lab import nn
` + GPT_CLASSES + py`

nn.manual_seed(0)
model = GPT(vocab_size=30, block_size=16)
print(model.num_parameters(), "parameters")
idx = np.random.default_rng(0).integers(0, 30, (2, 16))
print(nn.cross_entropy(model(idx), idx).item(), "should be near", np.log(30))
`},

{id:'train-gpt',unit:'transformers',title:'Training your GPT',topics:['get_batch','next-token prediction','generation'],
 learn:[
  {p:'Training a GPT is next-token prediction at every position. Take a random chunk of <code>block_size + 1</code> tokens from the text: the first <code>block_size</code> are the input, and the same chunk shifted one place left is the target. Position $t$ learns to predict token $t + 1$.'},
  {code:py`
# text chunk:  T o m   h a d
# input  x:    T o m   h a
# target y:    o m   h a d`},
  {p:'<code>nn.cross_entropy</code> accepts logits of shape <code>(B, T, V)</code> with targets <code>(B, T)</code>, averaging over every position of every sequence.'},
  {p:'To <b>generate</b>, start from some context, run the model, take the logits at the <b>last</b> position, sample a token, append it, and repeat. Keep only the last <code>block_size</code> tokens as input, since that’s all the position embedding covers.'},
  {p:'With a few hundred training steps your model learns spelling, names, the story patterns and which object a sentence is about. A real LLM is this exact recipe with billions of parameters, trillions of tokens of text, and thousands of GPUs.'},
  {tip:'Training takes a little while in the browser. Print the loss every 100 steps to watch it fall.'}
 ],
 task:'<p>The finished GPT classes and the encoded stories are provided. Write:</p><ul><li><code>get_batch(data, block_size, batch_size, rng)</code>: pick <code>batch_size</code> random start positions with <code>rng.integers(0, len(data) - block_size, batch_size)</code> and return <code>(x, y)</code>, each <code>(batch_size, block_size)</code>.</li><li><code>train(model, data, steps, seed)</code>: Adam (lr 0.003), batches of 16 sequences of <code>model.block_size</code> from <code>np.random.default_rng(seed)</code>; return the losses.</li><li><code>generate(model, context, n_tokens, rng, temperature=1.0)</code>: <code>context</code> is a list of ids; return the list with <code>n_tokens</code> new ids sampled one at a time (use <code>nn.no_grad()</code>).</li></ul><p>After 500 steps, the loss on validation text must be under 0.9 (a fresh model scores about 3.6).</p><p class="small">Submit trains its own model, so comment out your own training run before submitting to save time.</p>',
 timeLimit:360,
 starter:py`
import numpy as np
from lab import nn, data
import lab
` + GPT_CLASSES + `
` + STORY_DATA + py`

def get_batch(data, block_size, batch_size, rng):
    raise NotImplementedError


def train(model, data, steps, seed):
    raise NotImplementedError


def generate(model, context, n_tokens, rng, temperature=1.0):
    raise NotImplementedError


# nn.manual_seed(0)
# model = GPT(len(itos), block_size=32)
# losses = train(model, train_ids, 500, seed=0)
# lab.plot(losses, title="Training loss")
# out = generate(model, [stoi[c] for c in "Mia "], 300, np.random.default_rng(1))
# print("".join(itos[i] for i in out))
`,
 tests:py`
d = np.arange(20)
starts = np.random.default_rng(0).integers(0, 16, 3)
t.check("get_batch inputs", lambda: get_batch(d, 4, 3, np.random.default_rng(0))[0], np.stack([d[s:s + 4] for s in starts]))
t.check("targets are the inputs shifted by one", lambda: get_batch(d, 4, 3, np.random.default_rng(0))[1], np.stack([d[s + 1:s + 5] for s in starts]))
from lab import nn
nn.manual_seed(0)
model = None
def _val_loss():
    global model
    nn.manual_seed(0)
    model = GPT(len(itos), block_size=32)
    train(model, train_ids, 500, seed=0)
    xv, yv = get_batch(val_ids, 32, 64, np.random.default_rng(1))
    with nn.no_grad():
        return nn.cross_entropy(model(xv), yv).item()
result = []
t.that("validation loss under 0.9 after 500 steps", lambda: result.append(_val_loss()) or result[-1] < 0.9, "< 0.9", lambda: result[-1], hidden=True)
t.check("generate adds n_tokens", lambda: len(generate(model, [0, 1, 2], 10, np.random.default_rng(2))), 13, hidden=True)
t.that("generate keeps the context at the start", lambda: generate(model, [5, 6], 3, np.random.default_rng(3))[:2] == [5, 6], "context first", hidden=True)
t.that("generate works past block_size", lambda: len(generate(model, list(range(30)), 10, np.random.default_rng(4))) == 40, "40 tokens", hidden=True)`,
 hints:['<code>get_batch</code>: <code>starts = rng.integers(0, len(data) - block_size, batch_size)</code>; <code>x = np.stack([data[s:s + block_size] for s in starts])</code> and <code>y</code> the same with <code>s + 1</code>.','<code>train</code>: the usual loop with <code>nn.cross_entropy(model(x), y)</code>.','<code>generate</code>: in a loop, <code>logits = model(np.array([ids[-model.block_size:]])).data[0, -1] / temperature</code>, softmax them, then <code>ids.append(int(rng.choice(len(p), p=p)))</code>.'],
 solution:py`
import numpy as np
from lab import nn, data
import lab
` + GPT_CLASSES + `
` + STORY_DATA + py`

def get_batch(data, block_size, batch_size, rng):
    starts = rng.integers(0, len(data) - block_size, batch_size)
    x = np.stack([data[s:s + block_size] for s in starts])
    y = np.stack([data[s + 1:s + block_size + 1] for s in starts])
    return x, y


def train(model, data, steps, seed):
    rng = np.random.default_rng(seed)
    optimiser = nn.Adam(model.parameters(), lr=0.003)
    losses = []
    for step in range(steps):
        x, y = get_batch(data, model.block_size, 16, rng)
        loss = nn.cross_entropy(model(x), y)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        losses.append(loss.item())
        if step % 100 == 0:
            print(f"step {step}: loss {loss.item():.3f}")
    return losses


def generate(model, context, n_tokens, rng, temperature=1.0):
    ids = list(context)
    for _ in range(n_tokens):
        with nn.no_grad():
            logits = model(np.array([ids[-model.block_size:]])).data[0, -1] / temperature
        p = np.exp(logits - logits.max())
        p = p / p.sum()
        ids.append(int(rng.choice(len(p), p=p)))
    return ids


nn.manual_seed(0)
model = GPT(len(itos), block_size=32)
losses = train(model, train_ids, 500, seed=0)
lab.plot(losses, title="Training loss")
out = generate(model, [stoi[c] for c in "Mia "], 300, np.random.default_rng(1))
print("".join(itos[i] for i in out))
`}
);
})();
