/* ML Lab — Unit 13: Making LLMs useful. */
(function(){
const {py,h}=window.MLContent;

const SOFTMAX=py`
def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)
`;
const TOKENS=py`
def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower())
`;

window.ML_LESSONS.push(
{id:'top-k-top-p',unit:'llm-practice',title:'Better sampling: top-k and top-p',topics:['top-k','nucleus sampling','the long tail'],
 learn:[
  {p:'A big language model gives some probability to every token in a vocabulary of 50,000 or more. Most are absurd, but together that long tail of tiny probabilities adds up, and sampling from it now and then produces nonsense. Two simple filters cut the tail off before sampling.'},
  {list:[h`<b>Top-k</b>: keep only the $k$ highest-scoring tokens; set every other logit to $-\infty$ so softmax gives them probability 0.`,'<b>Top-p</b> (nucleus sampling): sort the tokens from most to least likely and keep the smallest set whose probabilities add up to at least $p$ (eg 0.9). Then renormalise.']},
  {p:'Top-p adapts to the situation: when the model is confident, the nucleus is just one or two tokens; when many continuations are reasonable, it keeps lots of them. Chatbots typically combine a temperature with top-p.'},
  {code:py`
probs = np.array([0.5, 0.2, 0.15, 0.1, 0.05])
# top-p with p = 0.8: 0.5 + 0.2 = 0.7 isn't enough; 0.5 + 0.2 + 0.15 = 0.85 is.
# keep the first three, renormalise: [0.588, 0.235, 0.176, 0, 0]`},
  {tip:'<code>np.argsort(-probs)</code> lists the tokens from most to least likely, and <code>np.cumsum</code> gives running totals.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>top_k_filter(logits, k)</code> returns a copy of the logits with all but the <code>k</code> largest set to <code>-np.inf</code>.</li><li><code>top_p_filter(probs, p)</code> returns new probabilities keeping the smallest set of most likely tokens whose total is at least <code>p</code>, renormalised to sum to 1. (Sort with <code>np.argsort(-probs, kind="stable")</code> so ties keep their order.)</li></ul>',
 starter:py`
import numpy as np


def top_k_filter(logits, k):
    raise NotImplementedError


def top_p_filter(probs, p):
    raise NotImplementedError
`,
 tests:py`
logits = np.array([1.0, 3.0, 2.0, 0.5])
t.check("top_k_filter(k=2)", lambda: top_k_filter(logits, 2), np.array([-np.inf, 3.0, 2.0, -np.inf]))
probs = np.array([0.5, 0.2, 0.15, 0.1, 0.05])
t.check("top_p_filter(p=0.8)", lambda: top_p_filter(probs, 0.8), np.array([0.5, 0.2, 0.15, 0.0, 0.0]) / 0.85)
t.check("top_p_filter(p=0.5) keeps just the top token", lambda: top_p_filter(probs, 0.5), np.array([1.0, 0.0, 0.0, 0.0, 0.0]), hidden=True)
t.check("top_p_filter(p=1) keeps everything", lambda: top_p_filter(probs, 1.0), probs, hidden=True)
shuffled = np.array([0.05, 0.3, 0.1, 0.4, 0.15])
t.check("top_p_filter on unsorted probabilities", lambda: top_p_filter(shuffled, 0.75), np.array([0.0, 0.3, 0.0, 0.4, 0.15]) / 0.85, hidden=True)
t.that("top_k_filter doesn't change its input", lambda: (top_k_filter(logits, 1), logits)[1][0] == 1.0, "input unchanged", hidden=True)
t.check("top_k_filter with k = everything", lambda: top_k_filter(logits, 4), logits, hidden=True)`,
 hints:['Top-k: <code>out = np.full_like(logits, -np.inf)</code>; <code>keep = np.argsort(-logits)[:k]</code>; <code>out[keep] = logits[keep]</code>.','Top-p: <code>order = np.argsort(-probs, kind="stable")</code>, <code>totals = np.cumsum(probs[order])</code>, and the number to keep is <code>np.searchsorted(totals, p) + 1</code> (or loop until the total reaches <code>p</code>).','Then zero everything except <code>order[:count]</code> and divide by the new sum.'],
 solution:py`
import numpy as np


def top_k_filter(logits, k):
    out = np.full_like(logits, -np.inf, dtype=float)
    keep = np.argsort(-logits)[:k]
    out[keep] = logits[keep]
    return out


def top_p_filter(probs, p):
    order = np.argsort(-probs, kind="stable")
    total, count = 0.0, 0
    for index in order:
        total += probs[index]
        count += 1
        if total >= p - 1e-12:
            break
    out = np.zeros_like(probs, dtype=float)
    keep = order[:count]
    out[keep] = probs[keep]
    return out / out.sum()
`},

{id:'kv-cache',unit:'llm-practice',title:'Fast generation: the KV cache',topics:['generation cost','caching keys and values'],
 learn:[
  {p:'Your <code>generate</code> function ran the whole sequence through the model for every new token. For token 1000, that recomputes the queries, keys and values for all 999 earlier tokens, which haven’t changed. Generating $n$ tokens that way costs roughly $n^2$ work.'},
  {p:'Because of the causal mask, an earlier token’s key and value never depend on later tokens. So <b>cache</b> them. Each new step only has to:'},
  {steps:['compute the query, key and value for the <b>one new token</b>,','append its key and value to the cache,','attend from its query to <b>every</b> cached key and value (all of them are in the past or present, so no mask is needed).']},
  {p:'The output is exactly the same as the full calculation, but each step now costs work proportional to the length so far instead of its square. Every production LLM uses a KV cache; it’s why the first token of an answer takes longest and the rest stream out quickly.'},
  {p:'The catch is memory: the cache holds a key and a value vector for every token, in every head, in every layer. For long conversations it can be bigger than the model itself.'}
 ],
 task:'<p><code>softmax</code> is provided. Write a class <code>KVCache</code> with <code>keys</code> and <code>values</code> lists, <code>append(k, v)</code>, and <code>attend(q)</code> returning the attention output of one query over everything cached so far (scaled dot product). Then write <code>cached_attention(Q, K, V)</code>, which processes the rows one at a time (append row <i>t</i>’s key and value, then attend with row <i>t</i>’s query) and returns all the outputs stacked. It must equal ordinary causal attention.</p>',
 starter:py`
import numpy as np
` + SOFTMAX + py`

class KVCache:
    def __init__(self):
        self.keys = []
        self.values = []

    def append(self, k, v):
        raise NotImplementedError

    def attend(self, q):
        raise NotImplementedError


def cached_attention(Q, K, V):
    raise NotImplementedError
`,
 tests:py`
def _causal(Q, K, V):
    T = len(Q)
    s = Q @ K.T / np.sqrt(Q.shape[-1])
    s = np.where(np.triu(np.ones((T, T), dtype=bool), 1), -np.inf, s)
    w = np.exp(s - s.max(-1, keepdims=True))
    return (w / w.sum(-1, keepdims=True)) @ V
def _one_step():
    cache = KVCache()
    cache.append(np.array([1.0, 0.0]), np.array([5.0]))
    return cache.attend(np.array([3.0, 1.0]))
t.check("with one cached token the output is its value", _one_step, np.array([5.0]))
rng = np.random.default_rng(0)
Q, K, V = rng.normal(size=(6, 4)), rng.normal(size=(6, 4)), rng.normal(size=(6, 3))
t.check("cached_attention equals causal attention", lambda: cached_attention(Q, K, V), _causal(Q, K, V))
Q2, K2, V2 = rng.normal(size=(20, 8)), rng.normal(size=(20, 8)), rng.normal(size=(20, 8))
t.check("20 tokens", lambda: cached_attention(Q2, K2, V2), _causal(Q2, K2, V2), hidden=True)
def _cache_grows():
    cache = KVCache()
    for i in range(5):
        cache.append(np.ones(2) * i, np.ones(2))
    return len(cache.keys), len(cache.values)
t.check("the cache keeps every key and value", _cache_grows, (5, 5), hidden=True)`,
 hints:['<code>append</code>: add <code>k</code> to <code>self.keys</code> and <code>v</code> to <code>self.values</code>.','<code>attend</code>: <code>K = np.array(self.keys)</code>, <code>V = np.array(self.values)</code>, <code>weights = softmax(K @ q / np.sqrt(len(q)))</code>, <code>return weights @ V</code>.','<code>cached_attention</code>: one <code>KVCache</code>; for each <code>t</code>, append <code>K[t], V[t]</code> then collect <code>cache.attend(Q[t])</code>.'],
 solution:py`
import numpy as np
` + SOFTMAX + py`

class KVCache:
    def __init__(self):
        self.keys = []
        self.values = []

    def append(self, k, v):
        self.keys.append(k)
        self.values.append(v)

    def attend(self, q):
        K, V = np.array(self.keys), np.array(self.values)
        weights = softmax(K @ q / np.sqrt(len(q)))
        return weights @ V


def cached_attention(Q, K, V):
    cache = KVCache()
    outputs = []
    for t in range(len(Q)):
        cache.append(K[t], V[t])
        outputs.append(cache.attend(Q[t]))
    return np.array(outputs)
`},

{id:'chat-format',unit:'llm-practice',title:'From text predictor to chatbot',topics:['chat templates','instruction tuning','loss masking'],
 learn:[
  {p:'A freshly trained (“pre-trained”) LLM only continues text. Ask it a question and it may well continue with more questions. Chatbots are made by <b>fine-tuning</b> it on many example conversations, written in a fixed format called a <b>chat template</b> with special marker tokens:'},
  {code:py`
<|user|>What is 2 + 2?<|end|><|assistant|>4<|end|>`},
  {p:'At chat time the app writes the conversation in this format and ends with <code>&lt;|assistant|&gt;</code>; the model’s most likely continuation is then an answer, followed by <code>&lt;|end|&gt;</code>, which tells the app to stop generating.'},
  {p:'When fine-tuning, we only want the model to learn to write the <b>assistant’s</b> parts, not to imitate the user. So the loss is <b>masked</b>: positions inside the assistant’s replies (including their closing marker, so it learns when to stop) count, and everything else is ignored:'},
  {math:h`L = \frac{\sum_t m_t\,\ell_t}{\sum_t m_t} \qquad m_t \in \{0, 1\}`},
  {tip:'After this <b>supervised fine-tuning</b>, many chatbots get a further round of training from human (or AI) feedback, which rewards answers people prefer.'}
 ],
 task:'<p>Write three functions (working with characters as tokens).</p><ul><li><code>format_chat(messages)</code>: <code>messages</code> is a list of <code>{"role": "user" or "assistant", "content": ...}</code>. Return one string, each message written as <code>&lt;|role|&gt;content&lt;|end|&gt;</code>.</li><li><code>assistant_mask(messages)</code> returns a list of 0s and 1s, one per character of <code>format_chat(messages)</code>: 1 for the characters of each assistant message’s content <b>and</b> its <code>&lt;|end|&gt;</code>, 0 everywhere else (including the <code>&lt;|assistant|&gt;</code> marker).</li><li><code>masked_mean_loss(losses, mask)</code> returns the average of the losses where the mask is 1.</li></ul>',
 starter:py`
import numpy as np


def format_chat(messages):
    raise NotImplementedError


def assistant_mask(messages):
    raise NotImplementedError


def masked_mean_loss(losses, mask):
    raise NotImplementedError


chat = [{"role": "user", "content": "Hi!"}, {"role": "assistant", "content": "Hello."}]
# print(format_chat(chat))
# print(assistant_mask(chat))
`,
 tests:py`
chat = [{"role": "user", "content": "Hi!"}, {"role": "assistant", "content": "Hello."}]
t.check("format_chat(example)", lambda: format_chat(chat), "<|user|>Hi!<|end|><|assistant|>Hello.<|end|>")
expected = [0] * len("<|user|>Hi!<|end|><|assistant|>") + [1] * len("Hello.<|end|>")
t.check("assistant_mask(example)", lambda: assistant_mask(chat), expected)
t.check("masked_mean_loss", lambda: masked_mean_loss(np.array([5.0, 1.0, 2.0, 9.0]), np.array([0, 1, 1, 0])), 1.5)
long_chat = chat + [{"role": "user", "content": "2+2?"}, {"role": "assistant", "content": "4"}]
def _reference(msgs):
    out = []
    for m in msgs:
        head = "<|" + m["role"] + "|>"
        out += [0] * len(head) + [1 if m["role"] == "assistant" else 0] * len(m["content"] + "<|end|>")
    return out
t.check("a longer conversation", lambda: assistant_mask(long_chat), _reference(long_chat), hidden=True)
t.that("mask length matches the text", lambda: len(assistant_mask(long_chat)) == len(format_chat(long_chat)), "one mask value per character", hidden=True)
t.check("a conversation with no assistant has an all-zero mask", lambda: sum(assistant_mask([{"role": "user", "content": "hello"}])), 0, hidden=True)`,
 hints:['<code>"".join("<|" + m["role"] + "|>" + m["content"] + "<|end|>" for m in messages)</code>','For the mask, build it message by message: zeros for the length of the role marker, then the length of <code>content + "<|end|>"</code> filled with 1 for the assistant, 0 for the user.','<code>masked_mean_loss</code>: <code>(losses * mask).sum() / mask.sum()</code>.'],
 solution:py`
import numpy as np


def format_chat(messages):
    return "".join("<|" + m["role"] + "|>" + m["content"] + "<|end|>" for m in messages)


def assistant_mask(messages):
    mask = []
    for m in messages:
        marker = "<|" + m["role"] + "|>"
        body = m["content"] + "<|end|>"
        mask += [0] * len(marker)
        mask += [1 if m["role"] == "assistant" else 0] * len(body)
    return mask


def masked_mean_loss(losses, mask):
    mask = np.asarray(mask, dtype=float)
    return float((np.asarray(losses) * mask).sum() / mask.sum())


chat = [{"role": "user", "content": "Hi!"}, {"role": "assistant", "content": "Hello."}]
print(format_chat(chat))
print(assistant_mask(chat))
`},

{id:'lora',unit:'llm-practice',title:'Cheap fine-tuning with LoRA',topics:['frozen weights','low-rank adapters','parameter count'],
 learn:[
  {p:'Fine-tuning every weight of a big model needs as much memory as training it, and a full copy of the model for every task. <b>LoRA</b> (low-rank adaptation) is a neat shortcut used everywhere: <b>freeze</b> the original weights and learn a small correction instead.'},
  {p:h`For a layer with weight matrix $W$ (shape $d_{\text{in}} \times d_{\text{out}}$), LoRA adds the product of two thin matrices: $A$ ($d_{\text{in}} \times r$) and $B$ ($r \times d_{\text{out}}$), with a small rank $r$ such as 4 or 8:`},
  {math:h`\mathbf{y} = \mathbf{x}W + \frac{\alpha}{r}\,\mathbf{x}AB`},
  {list:[h`Only $A$ and $B$ are trained: $r(d_{\text{in}} + d_{\text{out}})$ numbers instead of $d_{\text{in}}\,d_{\text{out}}$. For a 4096 × 4096 layer with $r = 8$, that’s 65,536 instead of 16.8 million.`,'$B$ starts at <b>zero</b>, so at first the model behaves exactly like the original. $A$ starts small and random.','The idea rests on an observation: the change needed to adapt a model to a new task tends to be “low rank”, describable by a few directions.']},
  {p:h`With mean squared error $L = \text{mean}\big((\mathbf{y} - \mathbf{t})^2\big)$ over all $N$ numbers in the output, write $G = \frac{2}{N}(Y - T)$ and $s = \alpha/r$. Then:`},
  {math:h`\nabla_B L = s\,(XA)^{\mathsf{T}}G \qquad \nabla_A L = s\,X^{\mathsf{T}}(G B^{\mathsf{T}})`}
 ],
 task:h`<p>Write three functions.</p><ul><li><code>lora_forward(X, W, A, B, alpha)</code> using $s = \alpha / r$ where $r$ is <code>A.shape[1]</code>.</li><li><code>lora_parameter_count(d_in, d_out, r)</code>.</li><li><code>train_lora(X, T, W, r, alpha, steps, learning_rate, seed)</code>: with <code>rng = np.random.default_rng(seed)</code>, start <code>A = rng.normal(0, 0.01, (d_in, r))</code> and <code>B</code> as zeros. Run gradient descent on <b>only</b> A and B to minimise the mean squared error between <code>lora_forward(X, W, A, B, alpha)</code> and <code>T</code>. Return <code>(A, B, losses)</code>.</li></ul><p>The tests check the loss falls a long way while <code>W</code> never changes.</p>`,
 starter:py`
import numpy as np


def lora_forward(X, W, A, B, alpha):
    raise NotImplementedError


def lora_parameter_count(d_in, d_out, r):
    raise NotImplementedError


def train_lora(X, T, W, r, alpha, steps, learning_rate, seed):
    raise NotImplementedError
`,
 tests:py`
t.check("lora_parameter_count(4096, 4096, 8)", lambda: lora_parameter_count(4096, 4096, 8), 65536)
rng = np.random.default_rng(0)
X, W = rng.normal(size=(5, 6)), rng.normal(size=(6, 4))
A, B = rng.normal(size=(6, 2)), rng.normal(size=(2, 4))
t.check("lora_forward", lambda: lora_forward(X, W, A, B, 4.0), X @ W + 2.0 * X @ A @ B)
t.check("with B = 0 it's just the original layer", lambda: lora_forward(X, W, A, np.zeros((2, 4)), 4.0), X @ W, hidden=True)
data_rng = np.random.default_rng(1)
Xd = data_rng.normal(size=(200, 16))
W0 = data_rng.normal(size=(16, 8))
delta = data_rng.normal(size=(16, 2)) @ data_rng.normal(size=(2, 8)) * 0.5     # a rank-2 change
Td = Xd @ (W0 + delta)
W_copy = W0.copy()
result = None
def _train():
    global result
    result = train_lora(Xd, Td, W0, 2, 2.0, 1500, 0.05, seed=0)
    return result[2][-1] / result[2][0]
t.that("the loss drops below 1% of where it started", lambda: _train() < 0.01, "< 0.01 of the first loss", lambda: result[2][-1] / result[2][0], hidden=True)
t.that("the frozen weights W never change", lambda: np.array_equal(W0, W_copy), "W unchanged", hidden=True)
t.check("A and B have the right shapes", lambda: (result[0].shape, result[1].shape), ((16, 2), (2, 8)), hidden=True)`,
 hints:['<code>lora_forward</code>: <code>X @ W + (alpha / A.shape[1]) * X @ A @ B</code>.','Each step: <code>Y = lora_forward(...)</code>, <code>G = 2 * (Y - T) / Y.size</code>, then <code>dB = s * (X @ A).T @ G</code> and <code>dA = s * X.T @ (G @ B.T)</code>.','Record <code>((Y - T) ** 2).mean()</code> before updating <code>A</code> and <code>B</code>.'],
 solution:py`
import numpy as np


def lora_forward(X, W, A, B, alpha):
    return X @ W + (alpha / A.shape[1]) * X @ A @ B


def lora_parameter_count(d_in, d_out, r):
    return r * (d_in + d_out)


def train_lora(X, T, W, r, alpha, steps, learning_rate, seed):
    rng = np.random.default_rng(seed)
    A = rng.normal(0, 0.01, (W.shape[0], r))
    B = np.zeros((r, W.shape[1]))
    s = alpha / r
    losses = []
    for _ in range(steps):
        Y = lora_forward(X, W, A, B, alpha)
        losses.append(float(((Y - T) ** 2).mean()))
        G = 2 * (Y - T) / Y.size
        dB = s * (X @ A).T @ G
        dA = s * X.T @ (G @ B.T)
        A = A - learning_rate * dA
        B = B - learning_rate * dB
    return A, B, losses
`},

{id:'retrieval',unit:'llm-practice',title:'Retrieval: giving a model your documents',topics:['RAG','TF-IDF','cosine search','prompts'],
 learn:[
  {p:'An LLM only knows what was in its training data, and it can confidently make things up. <b>Retrieval-augmented generation</b> (RAG) helps: before answering, <b>search</b> your own documents for passages relevant to the question and paste them into the prompt, so the model can answer from them.'},
  {p:'Search needs a way to turn text into vectors that are close when the texts are related. Modern systems use neural embedding models; a classic, very effective method is <b>TF-IDF</b>:'},
  {math:h`\text{tf-idf}(w, d) = \underbrace{\frac{\text{count of } w \text{ in } d}{\text{words in } d}}_{\text{term frequency}} \times \underbrace{\ln\frac{N}{\text{number of documents containing } w}}_{\text{inverse document frequency}}`},
  {p:'Words that are frequent in one document but rare overall (like “convolution”) score highly; words in every document (like “the”) score 0. Each document becomes a vector with one number per vocabulary word. Do the same to the query, using the same IDF numbers, and rank the documents by cosine similarity.'},
  {code:py`
from lab import data
docs = data.documents()        # [(title, text), ...]
print(docs[6])`},
  {tip:'Words in the query that never appear in any document don’t exist in the vocabulary. Just ignore them.'}
 ],
 task:h`<p>A <code>tokens(text)</code> function is provided. Write:</p><ul><li><code>build_index(texts)</code> returning <code>(vocab, idf, matrix)</code>: <code>vocab</code> a sorted list of every token; <code>idf</code> an array with $\ln(N / \text{df})$ for each vocab word; <code>matrix</code> the <code>(N, V)</code> TF-IDF array.</li><li><code>search(query, vocab, idf, matrix, k)</code> returning the indexes of the <code>k</code> documents with the highest cosine similarity to the query’s TF-IDF vector, best first (an all-zero query vector gives similarity 0).</li><li><code>build_prompt(question, passages)</code> returning <code>"Use these notes to answer.

" + "

".join(passages) + "

Question: " + question + "
Answer:"</code>.</li></ul>`,
 starter:py`
import re
import numpy as np
from lab import data
` + TOKENS + py`

def build_index(texts):
    raise NotImplementedError


def search(query, vocab, idf, matrix, k):
    raise NotImplementedError


def build_prompt(question, passages):
    raise NotImplementedError


docs = data.documents()
texts = [text for title, text in docs]
# vocab, idf, matrix = build_index(texts)
# best = search("why does training loss go down but validation loss go up?", vocab, idf, matrix, 2)
# print([docs[i][0] for i in best])
# print(build_prompt("What is overfitting?", [texts[i] for i in best]))
`,
 tests:py`
texts_small = ["the cat sat", "the dog sat", "a cat and a cat"]
index = None
def _vocab():
    global index
    index = build_index(texts_small)
    return index[0]
t.check("vocab", _vocab, ["a", "and", "cat", "dog", "sat", "the"])
t.check("idf", lambda: index[1], np.log(3 / np.array([1, 1, 2, 1, 2, 2])))
t.check("search('dog')", lambda: list(search("dog", *index, 1)), [1])
from lab import data
docs = data.documents()
texts = [x for _, x in docs]
titles = [x for x, _ in docs]
big = []
def _index():
    if not big:
        big.append(build_index(texts))
    return big[0]
for question, title in [("how do convolutional layers detect edges in images", "Convolution"), ("what does the temperature setting do when sampling tokens", "Temperature"),
                        ("training loss keeps falling but validation loss rises", "Overfitting"), ("queries keys and values", "Attention")]:
    t.check(f"search: {question}", lambda q=question: titles[search(q, *_index(), 1)[0]], title, hidden=True)
t.check("build_prompt", lambda: build_prompt("Why?", ["A.", "B."]), "Use these notes to answer.\n\nA.\n\nB.\n\nQuestion: Why?\nAnswer:", hidden=True)
t.check("a query of unknown words doesn't crash", lambda: len(search("zzz qqq", *_index(), 3)), 3, hidden=True)`,
 hints:['<code>vocab = sorted({w for text in texts for w in tokens(text)})</code>; make <code>position = {w: i for i, w in enumerate(vocab)}</code>.','Fill a counts matrix, then <code>tf = counts / counts.sum(axis=1, keepdims=True)</code>, <code>df = (counts > 0).sum(axis=0)</code>, <code>idf = np.log(len(texts) / df)</code>, <code>matrix = tf * idf</code>.','For the query, build its TF vector over the vocab the same way (skip unknown words), multiply by <code>idf</code>, then cosine similarity with each row; guard against dividing by 0.'],
 solution:py`
import re
import numpy as np
from lab import data
` + TOKENS + py`

def _counts(text, position):
    row = np.zeros(len(position))
    for word in tokens(text):
        if word in position:
            row[position[word]] += 1
    return row


def build_index(texts):
    vocab = sorted({word for text in texts for word in tokens(text)})
    position = {word: i for i, word in enumerate(vocab)}
    counts = np.array([_counts(text, position) for text in texts])
    tf = counts / counts.sum(axis=1, keepdims=True)
    idf = np.log(len(texts) / (counts > 0).sum(axis=0))
    return vocab, idf, tf * idf


def search(query, vocab, idf, matrix, k):
    position = {word: i for i, word in enumerate(vocab)}
    counts = _counts(query, position)
    q = (counts / max(counts.sum(), 1)) * idf
    norms = np.linalg.norm(matrix, axis=1) * np.linalg.norm(q)
    scores = np.where(norms > 0, matrix @ q / np.where(norms > 0, norms, 1), 0.0)
    return list(np.argsort(-scores, kind="stable")[:k])


def build_prompt(question, passages):
    return "Use these notes to answer.\n\n" + "\n\n".join(passages) + "\n\nQuestion: " + question + "\nAnswer:"


docs = data.documents()
texts = [text for title, text in docs]
vocab, idf, matrix = build_index(texts)
best = search("why does training loss go down but validation loss go up?", vocab, idf, matrix, 2)
print([docs[i][0] for i in best])
print(build_prompt("What is overfitting?", [texts[i] for i in best]))
`},

{id:'evaluating-llms',unit:'llm-practice',title:'Evaluating answers',topics:['exact match','token F1','normalisation'],
 learn:[
  {p:'How do you score a model’s answers automatically? For questions with short, factual answers, two standard measures come from reading-comprehension benchmarks:'},
  {list:['<b>Exact match</b> (EM): 1 if the answer is exactly right after tidying, else 0.','<b>Token F1</b>: partial credit for overlapping words. Precision is the fraction of the predicted words that are in the true answer; recall is the fraction of the true words that were predicted; F1 is their harmonic mean.']},
  {math:h`F_1 = \frac{2PR}{P + R}`},
  {p:'Both first <b>normalise</b> the text, so that “The Eiffel Tower.” matches “eiffel tower”: lower-case it, remove punctuation, remove the articles <i>a</i>, <i>an</i> and <i>the</i>, and squash repeated spaces.'},
  {p:'Shared words are counted with repeats: if the truth has “cat” once and the prediction has it twice, only one counts. A <code>collections.Counter</code> handles this neatly: <code>(Counter(a) & Counter(b))</code> keeps the minimum count of each word.'},
  {tip:'For open-ended answers (essays, code, advice) these simple measures fall short. Labs use human ratings, or another strong model as a judge, alongside tests of specific skills.'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>normalise(text)</code>: lower-case, remove every character that isn’t a letter, digit or space, remove the words <i>a</i>, <i>an</i>, <i>the</i>, and join the remaining words with single spaces.</li><li><code>exact_match(prediction, truth)</code>: 1.0 or 0.0, comparing normalised strings.</li><li><code>f1_score(prediction, truth)</code>: token F1 on the normalised words. If either has no words, return 1.0 if both are empty, else 0.0.</li></ul>',
 starter:py`
import re
from collections import Counter


def normalise(text):
    raise NotImplementedError


def exact_match(prediction, truth):
    raise NotImplementedError


def f1_score(prediction, truth):
    raise NotImplementedError
`,
 tests:py`
t.check("normalise('The Eiffel Tower!')", lambda: normalise("The Eiffel Tower!"), "eiffel tower")
t.check("exact_match", lambda: exact_match("the Eiffel tower.", "Eiffel Tower"), 1.0)
t.check("f1_score with partial overlap", lambda: f1_score("in Paris, France", "Paris"), 2 * (1 / 3) * 1 / (1 / 3 + 1))
t.check("exact_match of different answers", lambda: exact_match("London", "Paris"), 0.0, hidden=True)
t.check("f1 with repeated words", lambda: f1_score("cat cat cat", "the cat sat"), 2 * (1 / 3) * (1 / 2) / (1 / 3 + 1 / 2), hidden=True)
t.check("f1 with no overlap", lambda: f1_score("blue", "red"), 0.0, hidden=True)
t.check("both empty after normalising", lambda: f1_score("the", "a"), 1.0, hidden=True)
t.check("normalise squashes spaces and punctuation", lambda: normalise("  An  apple,   a day... "), "apple day", hidden=True)`,
 hints:['<code>text = re.sub(r"[^a-z0-9 ]", "", text.lower())</code>, then keep <code>[w for w in text.split() if w not in ("a", "an", "the")]</code>.','F1: <code>common = sum((Counter(p) & Counter(t)).values())</code>; if it’s 0 return 0.0; otherwise <code>precision = common / len(p)</code> and <code>recall = common / len(t)</code>.'],
 solution:py`
import re
from collections import Counter


def normalise(text):
    text = re.sub(r"[^a-z0-9 ]", "", text.lower())
    return " ".join(word for word in text.split() if word not in ("a", "an", "the"))


def exact_match(prediction, truth):
    return 1.0 if normalise(prediction) == normalise(truth) else 0.0


def f1_score(prediction, truth):
    p, t = normalise(prediction).split(), normalise(truth).split()
    if not p or not t:
        return 1.0 if p == t else 0.0
    common = sum((Counter(p) & Counter(t)).values())
    if common == 0:
        return 0.0
    precision, recall = common / len(p), common / len(t)
    return 2 * precision * recall / (precision + recall)
`}
);
})();
