/* ML Lab — Unit 17: Reinforcement learning. */
(function(){
const {py,h}=window.MLContent;

const GRID=py`
PIT, GOAL = 5, 15
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]      # 0 up, 1 right, 2 down, 3 left


def step(state, action):
    row, col = divmod(state, 4)
    d_row, d_col = MOVES[action]
    row = min(max(row + d_row, 0), 3)
    col = min(max(col + d_col, 0), 3)
    next_state = row * 4 + col
    if next_state == GOAL:
        return next_state, 1.0, True
    if next_state == PIT:
        return next_state, -1.0, True
    return next_state, 0.0, False
`;
const GRID_SVG='<svg viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif" font-size="12">'+Array.from({length:16},(_,i)=>{const r=Math.floor(i/4),c=i%4,x=5+c*40,y=5+r*40,fill=i===5?'#f3d6d3':i===15?'#d8efd9':i===0?'#e1f2f3':'#fff';return '<rect x="'+x+'" y="'+y+'" width="40" height="40" fill="'+fill+'" stroke="#9db3b6"/><text x="'+(x+20)+'" y="'+(y+18)+'" text-anchor="middle" fill="#5f7579">'+i+'</text><text x="'+(x+20)+'" y="'+(y+33)+'" text-anchor="middle" font-weight="700">'+(i===0?'start':i===5?'pit':i===15?'goal':'')+'</text>';}).join('')+'</svg>';

window.ML_LESSONS.push(
{id:'bandits',unit:'rl',title:'Learning from rewards: bandits',topics:['exploration','exploitation','ε-greedy'],
 learn:[
  {p:'In <b>reinforcement learning</b> (RL) nobody gives the right answers. An <b>agent</b> takes <b>actions</b> and receives <b>rewards</b>, and has to learn by trial and error which actions pay off. Game-playing systems like AlphaGo were trained this way, and so is the final polishing stage of chatbots.'},
  {p:'The simplest RL problem is the <b>multi-armed bandit</b>: a row of slot machines, each paying out a random reward with a different hidden average. Which should you play? It’s the core dilemma of RL:'},
  {list:['<b>Exploit</b>: play the machine that has paid best so far.','<b>Explore</b>: try others, in case one is better than it has looked.']},
  {p:h`<b>ε-greedy</b> balances the two: with probability $\varepsilon$ (eg 0.1) pick a random machine, otherwise pick the best-looking one.`},
  {p:'Keep an estimate $Q(a)$ of each machine’s average reward, updated after every play with an <b>incremental mean</b>, so you never need to store the past rewards. With $N(a)$ the number of times $a$ has been played (including this time):'},
  {math:h`Q(a) \leftarrow Q(a) + \frac{1}{N(a)}\big(r - Q(a)\big)`},
  {p:'“Nudge the estimate towards the new reward, by a step that shrinks as evidence builds up.” Almost every RL update has this shape: estimate ← estimate + step size × (target − estimate).'}
 ],
 task:'<p>Write three functions.</p><ul><li><code>choose_action(q, epsilon, rng)</code>: if <code>rng.random() < epsilon</code>, return <code>rng.integers(len(q))</code>; otherwise return <code>int(np.argmax(q))</code>.</li><li><code>update_estimate(q, counts, action, reward)</code>: add 1 to <code>counts[action]</code> and apply the incremental mean to <code>q[action]</code>, changing the arrays in place.</li><li><code>run_bandit(true_means, steps, epsilon, seed)</code>: start <code>q</code> and <code>counts</code> at zero, and each step choose an action, draw <code>reward = rng.normal(true_means[action], 1)</code> and update. Return <code>(q, total_reward)</code>.</li></ul>',
 starter:py`
import numpy as np


def choose_action(q, epsilon, rng):
    raise NotImplementedError


def update_estimate(q, counts, action, reward):
    raise NotImplementedError


def run_bandit(true_means, steps, epsilon, seed):
    raise NotImplementedError


true_means = np.array([0.2, 1.0, 0.5, 1.5, 0.8])
# for epsilon in [0.0, 0.1, 0.5]:
#     q, total = run_bandit(true_means, 1000, epsilon, seed=0)
#     print(epsilon, "average reward", round(total / 1000, 3), "estimates", q.round(2))
`,
 tests:py`
q, counts = np.array([0.0, 2.0]), np.array([0, 3])
update_target = None
def _update():
    a, c = np.array([0.0, 2.0]), np.array([0, 3])
    update_estimate(a, c, 1, 6.0)
    return a, c
t.check("update_estimate: 4th reward of 6 when the mean was 2", _update, (np.array([0.0, 3.0]), np.array([0, 4])))
t.check("choose_action with epsilon 0 picks the best", lambda: choose_action(np.array([0.1, 0.9, 0.3]), 0.0, np.random.default_rng(0)), 1)
true_means = np.array([0.2, 1.0, 0.5, 1.5, 0.8])
def _reference(steps, eps, seed):
    rng = np.random.default_rng(seed)
    q, n, total = np.zeros(5), np.zeros(5), 0.0
    for _ in range(steps):
        a = rng.integers(5) if rng.random() < eps else int(np.argmax(q))
        r = rng.normal(true_means[a], 1)
        n[a] += 1
        q[a] += (r - q[a]) / n[a]
        total += r
    return q, total
t.check("run_bandit(300 steps, ε = 0.1, seed 1)", lambda: run_bandit(true_means, 300, 0.1, 1), _reference(300, 0.1, 1), hidden=True)
t.that("with ε = 0.1 it finds the best machine", lambda: int(np.argmax(run_bandit(true_means, 2000, 0.1, 2)[0])) == 3, "machine 3", hidden=True)
t.that("ε = 0.1 earns more than pure exploration (ε = 1)", lambda: run_bandit(true_means, 2000, 0.1, 3)[1] > run_bandit(true_means, 2000, 1.0, 3)[1], "more total reward", hidden=True)`,
 hints:['<code>choose_action</code> is an <code>if</code> on <code>rng.random() < epsilon</code>. Call <code>rng.random()</code> exactly once per choice so the random numbers line up with the tests.','<code>counts[action] += 1</code>, then <code>q[action] += (reward - q[action]) / counts[action]</code>.','In <code>run_bandit</code>, use <code>q = np.zeros(len(true_means))</code> and <code>counts = np.zeros(len(true_means))</code>, and add each reward to a running total.'],
 solution:py`
import numpy as np


def choose_action(q, epsilon, rng):
    if rng.random() < epsilon:
        return int(rng.integers(len(q)))
    return int(np.argmax(q))


def update_estimate(q, counts, action, reward):
    counts[action] += 1
    q[action] += (reward - q[action]) / counts[action]


def run_bandit(true_means, steps, epsilon, seed):
    rng = np.random.default_rng(seed)
    q = np.zeros(len(true_means))
    counts = np.zeros(len(true_means))
    total = 0.0
    for _ in range(steps):
        action = choose_action(q, epsilon, rng)
        reward = rng.normal(true_means[action], 1)
        update_estimate(q, counts, action, reward)
        total += reward
    return q, total


true_means = np.array([0.2, 1.0, 0.5, 1.5, 0.8])
for epsilon in [0.0, 0.1, 0.5]:
    q, total = run_bandit(true_means, 1000, epsilon, seed=0)
    print(epsilon, "average reward", round(total / 1000, 3), "estimates", q.round(2))
`},

{id:'grid-world',unit:'rl',title:'Environments, states and returns',topics:['MDP','episodes','discounting'],
 learn:[
  {p:h`Most RL problems have <b>states</b>: what the agent does now changes the situation it faces next. The standard framework is a <b>Markov decision process</b>. At each step the agent sees a state $s$, takes an action $a$, and the environment returns a reward $r$ and the next state $s'$. A run from start to finish is an <b>episode</b>.`},
  {p:'Our environment is a 4 × 4 grid. The agent starts in the top-left corner (state 0) and can move up, right, down or left; moving into a wall leaves it where it is. Reaching the goal (state 15) earns +1, and falling into the pit (state 5) costs −1. Both end the episode.'},
  {svg:GRID_SVG,caption:'States are numbered row × 4 + column.'},
  {p:h`The agent cares about total future reward, but a reward now is worth more than the same reward later. The <b>discounted return</b> from time $t$ uses a <b>discount factor</b> $\gamma$ between 0 and 1:`},
  {math:h`G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \dots`},
  {p:h`With $\gamma = 0.9$, reaching the goal in 6 moves is worth $0.9^5 \approx 0.59$ and in 10 moves only $0.9^9 \approx 0.39$, so the agent prefers short routes, even though no step has a cost of its own.`},
  {tip:h`Working backwards is neat: $G_t = r_t + \gamma G_{t+1}$.`}
 ],
 task:'<p>Write two functions.</p><ul><li><code>step(state, action)</code> returns <code>(next_state, reward, done)</code> for the grid above. Actions: 0 up, 1 right, 2 down, 3 left.</li><li><code>discounted_return(rewards, gamma)</code>: the return from the start of a list of rewards.</li></ul>',
 starter:py`
PIT, GOAL = 5, 15
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]      # 0 up, 1 right, 2 down, 3 left


def step(state, action):
    raise NotImplementedError


def discounted_return(rewards, gamma):
    raise NotImplementedError
`,
 tests:py`
t.check("step(0, right)", lambda: step(0, 1), (1, 0.0, False))
t.check("step(0, up) bumps into the wall", lambda: step(0, 0), (0, 0.0, False))
t.check("step(14, right) reaches the goal", lambda: step(14, 1), (15, 1.0, True))
t.check("discounted_return([0, 0, 1], 0.9)", lambda: discounted_return([0.0, 0.0, 1.0], 0.9), 0.81)
t.check("step(1, down) falls in the pit", lambda: step(1, 2), (5, -1.0, True), hidden=True)
t.check("step(12, left) bumps into the wall", lambda: step(12, 3), (12, 0.0, False), hidden=True)
t.check("step(10, down)", lambda: step(10, 2), (14, 0.0, False), hidden=True)
t.check("discounted_return of an empty list", lambda: discounted_return([], 0.9), 0.0, hidden=True)
t.check("discounted_return with gamma 1", lambda: discounted_return([1.0, 2.0, 3.0], 1.0), 6.0, hidden=True)`,
 hints:['<code>row, col = divmod(state, 4)</code>; add the move and clamp each with <code>min(max(value, 0), 3)</code>.','Check for the goal and the pit after moving.','<code>sum(r * gamma ** i for i, r in enumerate(rewards))</code>'],
 solution:GRID+py`

def discounted_return(rewards, gamma):
    return float(sum(r * gamma ** i for i, r in enumerate(rewards)))
`},

{id:'q-learning',unit:'rl',title:'Q-learning',topics:['Q-table','temporal difference','greedy policy'],
 learn:[
  {p:'<b>Q-learning</b> learns how good every action is in every state: $Q(s, a)$ is the expected discounted return from taking action $a$ in state $s$ and acting well afterwards. Store it as a table with one row per state and one column per action.'},
  {p:h`After each step $(s, a, r, s')$, nudge $Q(s, a)$ towards a <b>target</b>: the reward you just got plus the discounted value of the best action from the next state:`},
  {math:h`Q(s, a) \leftarrow Q(s, a) + \alpha\Big(\underbrace{r + \gamma\max_{a'}Q(s', a')}_{\text{target}} - Q(s, a)\Big)`},
  {p:h`If the episode has just ended there is no future, so the target is just $r$. $\alpha$ is the learning rate. This is the bandit’s “estimate ← estimate + step × (target − estimate)” again, but the target uses the table’s own estimate of the future. Learning from your own guesses like this is called <b>temporal-difference learning</b>.`},
  {p:'During training, choose actions ε-greedily so the agent keeps exploring. Afterwards, the learned <b>policy</b> is just “in each state, take the action with the highest $Q$”. Values from the goal’s +1 spread backwards through the grid, one step at a time, episode after episode.'},
  {warn:h`Exploration matters here. At the start every $Q$ is 0, so the “best” action is just the first one (up), which bumps into the wall. With little exploration the agent can spend whole episodes stuck in the corner and never find the goal. Try $\varepsilon = 0.2$ and then $0.5$.`},
  {tip:'DeepMind’s 2013–15 Atari players used exactly this update, with a neural network standing in for the table: “deep Q-learning”.'}
 ],
 task:'<p>The grid <code>step</code> function is provided. Write:</p><ul><li><code>q_update(Q, s, a, r, s_next, done, alpha, gamma)</code>, changing <code>Q</code> in place.</li><li><code>train_q(episodes, alpha, gamma, epsilon, seed)</code>: <code>Q = np.zeros((16, 4))</code>; each episode starts at state 0 and runs for at most 50 steps. Choose each action with <code>rng.integers(4)</code> if <code>rng.random() < epsilon</code>, else <code>int(np.argmax(Q[s]))</code>. Return <code>Q</code>.</li><li><code>greedy_path(Q)</code>: from state 0, follow the best action until the episode ends (or 20 moves), returning the list of states visited, starting with 0.</li></ul><p>After 500 episodes the greedy path should reach the goal in 6 moves without touching the pit.</p>',
 starter:py`
import numpy as np
` + GRID + py`

def q_update(Q, s, a, r, s_next, done, alpha, gamma):
    raise NotImplementedError


def train_q(episodes, alpha, gamma, epsilon, seed):
    raise NotImplementedError


def greedy_path(Q):
    raise NotImplementedError


# Q = train_q(500, 0.5, 0.9, 0.5, seed=0)
# print(greedy_path(Q))
# import lab
# lab.heatmap(Q.max(axis=1).reshape(4, 4), title="Best Q value in each state")
`,
 tests:py`
def _update(done):
    Q = np.zeros((16, 4))
    Q[1] = [0.0, 0.5, 0.2, 0.0]
    q_update(Q, 0, 1, 0.0, 1, done, 0.5, 0.9)
    return Q[0, 1]
t.check("q_update looks ahead to the best next action", lambda: _update(False), 0.5 * 0.9 * 0.5)
t.check("q_update ignores the future when the episode is over", lambda: _update(True), 0.0)
def _goal_update():
    Q = np.zeros((16, 4))
    q_update(Q, 14, 1, 1.0, 15, True, 0.5, 0.9)
    return Q[14, 1]
t.check("reaching the goal", _goal_update, 0.5, hidden=True)
path = []
def _path():
    path.extend(greedy_path(train_q(500, 0.5, 0.9, 0.5, seed=0)))
    return path[-1]
t.check("the greedy path ends at the goal", _path, 15, hidden=True)
t.that("it never touches the pit", lambda: 5 not in path, "state 5 avoided", hidden=True)
t.check("it takes the shortest route (6 moves)", lambda: len(path), 7, hidden=True)`,
 hints:['<code>target = r if done else r + gamma * Q[s_next].max()</code>, then <code>Q[s, a] += alpha * (target - Q[s, a])</code>.','In <code>train_q</code>: <code>for _ in range(episodes):</code> set <code>s = 0</code>, then up to 50 times choose an action, <code>s_next, r, done = step(s, a)</code>, update, move on, and <code>break</code> when done.','<code>greedy_path</code>: start with <code>[0]</code>; repeatedly take <code>int(np.argmax(Q[s]))</code>, call <code>step</code>, append the new state, and stop when done.'],
 solution:py`
import numpy as np
` + GRID + py`

def q_update(Q, s, a, r, s_next, done, alpha, gamma):
    target = r if done else r + gamma * Q[s_next].max()
    Q[s, a] += alpha * (target - Q[s, a])


def train_q(episodes, alpha, gamma, epsilon, seed):
    rng = np.random.default_rng(seed)
    Q = np.zeros((16, 4))
    for _ in range(episodes):
        s = 0
        for _ in range(50):
            a = int(rng.integers(4)) if rng.random() < epsilon else int(np.argmax(Q[s]))
            s_next, r, done = step(s, a)
            q_update(Q, s, a, r, s_next, done, alpha, gamma)
            s = s_next
            if done:
                break
    return Q


def greedy_path(Q):
    s, path = 0, [0]
    for _ in range(20):
        s, r, done = step(s, int(np.argmax(Q[s])))
        path.append(s)
        if done:
            break
    return path


Q = train_q(500, 0.5, 0.9, 0.5, seed=0)
print(greedy_path(Q))
import lab
lab.heatmap(Q.max(axis=1).reshape(4, 4), title="Best Q value in each state")
`},

{id:'policy-gradient',unit:'rl',title:'Policy gradients',topics:['softmax policy','REINFORCE','baseline','RLHF'],
 learn:[
  {p:h`Q-learning learns values and derives a policy from them. <b>Policy-gradient</b> methods learn the policy directly: a set of parameters $\boldsymbol{\theta}$ gives a probability for each action, $\pi = \text{softmax}(\boldsymbol{\theta})$, and we adjust $\boldsymbol{\theta}$ by gradient ascent to make high-reward actions more likely.`},
  {p:h`The <b>REINFORCE</b> rule: after sampling action $a$ and getting reward $r$, step in the direction of $\nabla_{\boldsymbol\theta}\log\pi(a)$, scaled by how good the reward was. For a softmax policy that gradient is a familiar shape, “one-hot minus probabilities”:`},
  {math:h`\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} + \eta\,(r - b)\big(\text{onehot}(a) - \boldsymbol{\pi}\big)`},
  {p:'$b$ is a <b>baseline</b>, such as the average reward so far. Rewards above it make the chosen action more likely; rewards below it make it less likely. Without a baseline every positive reward pushes up whatever was chosen, and learning is much noisier.'},
  {p:'This is how language models are tuned to be helpful. In <b>RLHF</b> (reinforcement learning from human feedback) the “action” is a whole generated answer, the reward comes from a model trained on human preferences, and the policy gradient raises the probability of the tokens in well-rated answers. The policy is the LLM itself.'},
  {tip:'Sample the action with <code>rng.choice(len(pi), p=pi)</code>, exactly like sampling the next token.'}
 ],
 task:'<p>Write two functions.</p><ul><li><code>policy_gradient_step(theta, action, reward, baseline, learning_rate)</code> returns the new <code>theta</code> (don’t change the input).</li><li><code>train_policy(true_means, steps, learning_rate, seed)</code>: start with <code>theta</code> all zeros and <code>baseline = 0.0</code>. Each step: <code>pi = softmax(theta)</code>, <code>action = rng.choice(len(pi), p=pi)</code>, <code>reward = rng.normal(true_means[action], 1)</code>, update <code>theta</code>, then move the baseline towards the reward with <code>baseline += 0.05 * (reward - baseline)</code>. Return <code>softmax(theta)</code>.</li></ul><p>After 2000 steps the policy should put most of its probability on the best machine.</p>',
 starter:py`
import numpy as np
import lab


def softmax(z):
    z = z - z.max()
    e = np.exp(z)
    return e / e.sum()


def policy_gradient_step(theta, action, reward, baseline, learning_rate):
    raise NotImplementedError


def train_policy(true_means, steps, learning_rate, seed):
    raise NotImplementedError


true_means = np.array([0.2, 1.0, 0.5, 1.5, 0.8])
# pi = train_policy(true_means, 2000, 0.1, seed=0)
# lab.bar(pi, labels=[f"machine {i}" for i in range(5)], title="Learned policy")
`,
 tests:py`
theta = np.zeros(3)
t.check("one step: reward 2 above a baseline of 0, action 1", lambda: policy_gradient_step(theta, 1, 2.0, 0.0, 0.5), 0.5 * 2.0 * (np.array([0.0, 1.0, 0.0]) - np.ones(3) / 3))
t.check("a reward below the baseline makes the action less likely", lambda: policy_gradient_step(theta, 0, -1.0, 0.0, 1.0)[0] < 0, True)
t.that("policy_gradient_step doesn't change its input", lambda: (policy_gradient_step(theta, 2, 5.0, 0.0, 1.0), theta)[1].tolist() == [0.0, 0.0, 0.0], "theta unchanged", hidden=True)
true_means = np.array([0.2, 1.0, 0.5, 1.5, 0.8])
def _reference(steps, lr, seed):
    rng = np.random.default_rng(seed)
    th, base = np.zeros(5), 0.0
    for _ in range(steps):
        z = np.exp(th - th.max())
        p = z / z.sum()
        a = rng.choice(5, p=p)
        r = rng.normal(true_means[a], 1)
        th = th + lr * (r - base) * (np.eye(5)[a] - p)
        base += 0.05 * (r - base)
    z = np.exp(th - th.max())
    return z / z.sum()
t.check("train_policy(200 steps, seed 4)", lambda: train_policy(true_means, 200, 0.1, 4), _reference(200, 0.1, 4), hidden=True)
t.that("after 2000 steps, over 80% on the best machine", lambda: train_policy(true_means, 2000, 0.1, 0)[3] > 0.8, "> 0.8 on machine 3", lambda: train_policy(true_means, 2000, 0.1, 0), hidden=True)`,
 hints:['<code>pi = softmax(theta)</code>, then <code>return theta + learning_rate * (reward - baseline) * (np.eye(len(theta))[action] - pi)</code>.','In the loop, draw the action and then the reward, update <code>theta</code>, then the baseline.'],
 solution:py`
import numpy as np
import lab


def softmax(z):
    z = z - z.max()
    e = np.exp(z)
    return e / e.sum()


def policy_gradient_step(theta, action, reward, baseline, learning_rate):
    pi = softmax(theta)
    return theta + learning_rate * (reward - baseline) * (np.eye(len(theta))[action] - pi)


def train_policy(true_means, steps, learning_rate, seed):
    rng = np.random.default_rng(seed)
    theta = np.zeros(len(true_means))
    baseline = 0.0
    for _ in range(steps):
        pi = softmax(theta)
        action = rng.choice(len(pi), p=pi)
        reward = rng.normal(true_means[action], 1)
        theta = policy_gradient_step(theta, action, reward, baseline, learning_rate)
        baseline += 0.05 * (reward - baseline)
    return softmax(theta)


true_means = np.array([0.2, 1.0, 0.5, 1.5, 0.8])
pi = train_policy(true_means, 2000, 0.1, seed=0)
lab.bar(pi, labels=[f"machine {i}" for i in range(5)], title="Learned policy")
`}
);
})();
