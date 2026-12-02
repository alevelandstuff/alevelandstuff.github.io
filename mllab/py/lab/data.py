"""Datasets for ML Lab. Everything is generated on the spot, so nothing needs downloading.

Numbers (X is an array with one row per example, y holds the labels or targets):
    line(n)             x, y for fitting a straight line
    houses(n)           X (size, bedrooms, age, distance), y = price in £1000s
    fruit(n)            X (width, height in cm), y = 0 apple, 1 lemon, 2 mandarin
    students(n)         X (hours revised, hours slept), y = 1 passed, 0 failed
    blobs(n, centers)   X, y: round clusters
    moons(n) / circles(n) / spirals(n) / xor(n)    X, y: harder 2D shapes

Images (arrays of shape (n, size, size) with values from 0 to 1):
    digits(n, size=16)  handwritten-style digits 0 to 9, and their labels
    shapes(n, size=16)  circles, squares, triangles and crosses, and their labels

Text:
    text("rhymes")      traditional nursery rhymes as one string
    stories(n)          short made-up stories that follow simple patterns
    names()             a list of first names
    spam()              (message, label) pairs: 1 = spam, 0 = not spam
    documents()         short articles for the search and retrieval lessons
"""
from functools import lru_cache

import numpy as np

FRUIT_NAMES = ["apple", "lemon", "mandarin"]
SHAPE_NAMES = ["circle", "square", "triangle", "cross"]
HOUSE_FEATURES = ["size (m²)", "bedrooms", "age (years)", "distance to centre (km)"]


def _rng(seed):
    return np.random.default_rng(seed)


# ---------------------------------------------------------------------------
# Tables of numbers
# ---------------------------------------------------------------------------
def line(n=50, slope=2.0, intercept=1.0, noise=1.0, seed=0):
    """Points scattered around the line y = slope * x + intercept, with x from 0 to 10."""
    rng = _rng(seed)
    x = rng.uniform(0, 10, n)
    y = slope * x + intercept + rng.normal(0, noise, n)
    return x, y


def houses(n=200, seed=0):
    """Made-up house prices. X columns: size (m²), bedrooms, age (years), distance to centre (km).
    y: price in thousands of pounds."""
    rng = _rng(seed)
    size = rng.uniform(40, 200, n)
    bedrooms = np.clip(np.round(size / 35 + rng.normal(0, 0.7, n)), 1, 6)
    age = rng.uniform(0, 100, n)
    distance = rng.uniform(0.5, 30, n)
    price = 50 + 2.2 * size + 12 * bedrooms - 0.6 * age - 3.5 * distance + rng.normal(0, 15, n)
    return np.column_stack([size, bedrooms, age, distance]), price


def fruit(n=90, seed=0):
    """Width and height (cm) of apples (0), lemons (1) and mandarins (2)."""
    rng = _rng(seed)
    y = np.arange(n) % 3
    rng.shuffle(y)
    means = np.array([[7.5, 7.0], [5.8, 8.2], [5.6, 4.8]])
    spread = np.array([[0.5, 0.5], [0.4, 0.6], [0.45, 0.4]])
    X = means[y] + rng.normal(0, 1, (n, 2)) * spread[y]
    return np.round(X, 2), y


def students(n=200, seed=0):
    """Hours revised and hours slept the night before, and whether each student passed (1) or not (0)."""
    rng = _rng(seed)
    revised = rng.uniform(0, 20, n)
    slept = rng.uniform(3, 10, n)
    chance = 1 / (1 + np.exp(-(0.45 * revised + 0.6 * (slept - 6) - 4)))
    passed = (rng.uniform(0, 1, n) < chance).astype(int)
    return np.round(np.column_stack([revised, slept]), 1), passed


def blobs(n=200, centers=2, spread=1.0, seed=0, dim=2):
    """Round clusters of points, one per class."""
    rng = _rng(seed)
    angles = 2 * np.pi * np.arange(centers) / centers + 0.4
    centres = np.zeros((centers, dim))
    centres[:, 0], centres[:, 1] = 4 * np.cos(angles), 4 * np.sin(angles)
    y = np.arange(n) % centers
    rng.shuffle(y)
    X = centres[y] + rng.normal(0, spread, (n, dim))
    return X, y


def moons(n=200, noise=0.1, seed=0):
    """Two interlocking half-moons."""
    rng = _rng(seed)
    y = np.arange(n) % 2
    rng.shuffle(y)
    angle = rng.uniform(0, np.pi, n)
    X = np.where(y[:, None] == 0,
                 np.column_stack([np.cos(angle), np.sin(angle)]),
                 np.column_stack([1 - np.cos(angle), 0.5 - np.sin(angle)]))
    return X + rng.normal(0, noise, (n, 2)), y


def circles(n=200, noise=0.05, factor=0.5, seed=0):
    """A small circle (class 1) inside a big one (class 0)."""
    rng = _rng(seed)
    y = np.arange(n) % 2
    rng.shuffle(y)
    angle = rng.uniform(0, 2 * np.pi, n)
    radius = np.where(y == 1, factor, 1.0)
    X = np.column_stack([radius * np.cos(angle), radius * np.sin(angle)])
    return X + rng.normal(0, noise, (n, 2)), y


def spirals(n=300, classes=3, noise=0.2, seed=0):
    """Spiral arms, one per class. Linear models can't separate these."""
    rng = _rng(seed)
    y = np.arange(n) % classes
    rng.shuffle(y)
    r = rng.uniform(0.05, 1, n)
    theta = y * 2 * np.pi / classes + r * 4 + rng.normal(0, noise, n)
    return np.column_stack([r * np.sin(theta), r * np.cos(theta)]), y


def xor(n=200, noise=0.25, seed=0):
    """Four clusters: class 1 when exactly one coordinate is positive."""
    rng = _rng(seed)
    corners = np.array([[1, 1], [-1, -1], [1, -1], [-1, 1]], dtype=float)
    pick = np.arange(n) % 4
    rng.shuffle(pick)
    X = corners[pick] + rng.normal(0, noise, (n, 2))
    return X, (pick >= 2).astype(int)


# ---------------------------------------------------------------------------
# Images
# ---------------------------------------------------------------------------
def _arc(cx, cy, rx, ry, start, end, steps=14):
    t = np.radians(np.linspace(start, end, steps))
    return np.column_stack([cx + rx * np.cos(t), cy + ry * np.sin(t)])


# Each digit is drawn with strokes (lists of points) in a unit square; y points down.
_DIGIT_STROKES = {
    0: [_arc(.5, .5, .27, .39, 0, 360, 22)],
    1: [np.array([(.33, .26), (.54, .1), (.54, .9)])],
    2: [np.vstack([_arc(.5, .32, .27, .22, 190, 395), [(.22, .9), (.8, .9)]])],
    3: [_arc(.48, .3, .26, .2, 200, 450), _arc(.48, .7, .29, .2, 270, 520)],
    4: [np.array([(.66, .9), (.66, .1), (.16, .64), (.84, .64)])],
    5: [np.vstack([[(.76, .1), (.3, .1), (.27, .45)], _arc(.48, .65, .29, .24, 226, 510)])],
    6: [np.vstack([[(.68, .1), (.45, .24), (.31, .45)], _arc(.5, .66, .22, .22, 190, 550, 20)])],
    7: [np.array([(.2, .1), (.8, .1), (.42, .9)])],
    8: [_arc(.5, .3, .21, .19, 0, 360, 18), _arc(.5, .7, .26, .21, 0, 360, 18)],
    9: [_arc(.5, .34, .23, .22, 0, 360, 18), np.array([(.73, .34), (.62, .9)])],
}
_DIGIT_SEGMENTS = {d: np.concatenate([np.stack([s[:-1], s[1:]], axis=1) for s in strokes]) for d, strokes in _DIGIT_STROKES.items()}


def _pixel_centres(size):
    c = (np.arange(size) + 0.5) / size
    gx, gy = np.meshgrid(c, c)
    return np.column_stack([gx.ravel(), gy.ravel()])


def _draw_segments(segments, size, thickness):
    points = _pixel_centres(size)
    a, b = segments[:, 0], segments[:, 1]
    ab = b - a
    length2 = np.maximum((ab ** 2).sum(1), 1e-9)
    t = np.clip(((points[:, None, :] - a[None]) * ab[None]).sum(2) / length2[None], 0, 1)
    closest = a[None] + t[..., None] * ab[None]
    distance = np.sqrt(((points[:, None, :] - closest) ** 2).sum(2)).min(1)
    return np.clip((thickness - distance) * size + 0.5, 0, 1).reshape(size, size)


@lru_cache(maxsize=8)
def _digits(n, size, seed):
    rng = _rng(seed)
    labels = np.arange(n) % 10
    rng.shuffle(labels)
    images = np.zeros((n, size, size), dtype=np.float32)
    for i, label in enumerate(labels):
        angle = rng.uniform(-0.3, 0.3)
        shear = rng.uniform(-0.35, 0.35)
        scale = rng.uniform(0.7, 1.02, 2)
        matrix = np.array([[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]]) @ np.array([[1, shear], [0, 1]]) @ np.diag(scale)
        segments = _DIGIT_SEGMENTS[label].copy()
        wobble, phase = rng.normal(0, 0.04, 2), rng.uniform(0, 2 * np.pi, 2)  # a hand that isn't steady
        segments = segments + np.stack([wobble[0] * np.sin(segments[..., 1] * 6 + phase[0]),
                                        wobble[1] * np.sin(segments[..., 0] * 6 + phase[1])], axis=-1)
        segments = (segments - 0.5) @ matrix.T + 0.5 + rng.uniform(-0.12, 0.12, 2)
        images[i] = _draw_segments(segments, size, rng.uniform(0.045, 0.1))
    return images, labels


def digits(n=1000, size=16, seed=0):
    """Handwritten-style digits. Returns (images, labels): images has shape (n, size, size), values 0 to 1."""
    images, labels = _digits(int(n), int(size), seed)
    return images.copy(), labels.copy()


def _shape_distance(kind, points, centre, radius, angle):
    q = points - centre
    c, s = np.cos(angle), np.sin(angle)
    q = q @ np.array([[c, -s], [s, c]])
    if kind == "circle":
        return np.sqrt((q ** 2).sum(1)) - radius
    if kind == "square":
        return np.abs(q).max(1) - radius * 0.8
    if kind == "triangle":
        normals = np.array([[np.cos(a), np.sin(a)] for a in (np.pi / 2, np.pi / 2 + 2 * np.pi / 3, np.pi / 2 + 4 * np.pi / 3)])
        return (q @ normals.T).max(1) - radius * 0.55
    if kind == "cross":
        arm, width = radius, radius * 0.3
        horizontal = np.maximum(np.abs(q[:, 0]) - arm, np.abs(q[:, 1]) - width)
        vertical = np.maximum(np.abs(q[:, 0]) - width, np.abs(q[:, 1]) - arm)
        return np.minimum(horizontal, vertical)
    raise ValueError("unknown shape " + repr(kind))


@lru_cache(maxsize=8)
def _shapes(n, size, seed, kinds):
    rng = _rng(seed)
    labels = np.arange(n) % len(kinds)
    rng.shuffle(labels)
    points = _pixel_centres(size)
    images = np.zeros((n, size, size), dtype=np.float32)
    for i, label in enumerate(labels):
        radius = rng.uniform(0.2, 0.33)
        centre = rng.uniform(0.5 - (0.45 - radius) * 0.9, 0.5 + (0.45 - radius) * 0.9, 2)
        distance = _shape_distance(kinds[label], points, centre, radius, rng.uniform(0, 2 * np.pi))
        images[i] = np.clip(0.5 - distance * size, 0, 1).reshape(size, size)
    return images, labels


def shapes(n=400, size=16, seed=0, kinds=("circle", "square", "triangle", "cross")):
    """Filled shapes at random positions, sizes and angles. Returns (images, labels).
    labels index into kinds, eg with the default kinds 0 = circle, 1 = square, 2 = triangle, 3 = cross."""
    images, labels = _shapes(int(n), int(size), seed, tuple(kinds))
    return images.copy(), labels.copy()


# ---------------------------------------------------------------------------
# Text
# ---------------------------------------------------------------------------
RHYMES = """Twinkle, twinkle, little star,
How I wonder what you are!
Up above the world so high,
Like a diamond in the sky.
Twinkle, twinkle, little star,
How I wonder what you are!

Humpty Dumpty sat on a wall,
Humpty Dumpty had a great fall.
All the king's horses and all the king's men
Couldn't put Humpty together again.

Jack and Jill went up the hill
To fetch a pail of water.
Jack fell down and broke his crown,
And Jill came tumbling after.

Hey diddle diddle,
The cat and the fiddle,
The cow jumped over the moon.
The little dog laughed
To see such sport,
And the dish ran away with the spoon.

Mary had a little lamb,
Its fleece was white as snow;
And everywhere that Mary went,
The lamb was sure to go.

Baa, baa, black sheep,
Have you any wool?
Yes sir, yes sir,
Three bags full.
One for the master,
One for the dame,
And one for the little boy
Who lives down the lane.

Hickory, dickory, dock,
The mouse ran up the clock.
The clock struck one,
The mouse ran down,
Hickory, dickory, dock.

Little Bo-Peep has lost her sheep,
And doesn't know where to find them.
Leave them alone, and they'll come home,
Wagging their tails behind them.

Old King Cole was a merry old soul,
And a merry old soul was he.
He called for his pipe, and he called for his bowl,
And he called for his fiddlers three.

Little Miss Muffet
Sat on a tuffet,
Eating her curds and whey.
Along came a spider,
Who sat down beside her,
And frightened Miss Muffet away.

Row, row, row your boat,
Gently down the stream.
Merrily, merrily, merrily, merrily,
Life is but a dream.

Hot cross buns!
Hot cross buns!
One a penny, two a penny,
Hot cross buns!

Sing a song of sixpence,
A pocket full of rye.
Four and twenty blackbirds,
Baked in a pie.
When the pie was opened,
The birds began to sing;
Wasn't that a dainty dish,
To set before the king?

Pat-a-cake, pat-a-cake, baker's man,
Bake me a cake as fast as you can;
Pat it and prick it, and mark it with B,
And put it in the oven for baby and me.

Little Boy Blue,
Come blow your horn,
The sheep's in the meadow,
The cow's in the corn.

Rain, rain, go away,
Come again another day.

One, two, buckle my shoe;
Three, four, knock at the door;
Five, six, pick up sticks;
Seven, eight, lay them straight;
Nine, ten, a big fat hen.

The grand old Duke of York,
He had ten thousand men;
He marched them up to the top of the hill,
And he marched them down again.
And when they were up, they were up,
And when they were down, they were down,
And when they were only half-way up,
They were neither up nor down.
"""


def text(name="rhymes"):
    """A built-in piece of text. Only "rhymes" for now."""
    if name != "rhymes":
        raise ValueError('lab.data.text only knows "rhymes"')
    return RHYMES


_STORY_PARTS = {
    "name": ["Tom", "Mia", "Sam", "Ava", "Leo", "Zoe", "Ben", "Ella", "Max", "Ruby"],
    "colour": ["red", "blue", "green", "yellow", "purple", "orange"],
    "toy": ["ball", "kite", "car", "drum", "boat", "hat"],
    "place": ["park", "beach", "garden", "forest", "shop", "farm"],
    "animal": ["dog", "cat", "duck", "fox", "frog", "horse"],
    "size": ["big", "small", "tiny", "huge"],
    "good": ["happy", "glad", "excited", "pleased"],
    "bad": ["sad", "cross", "upset", "tired"],
}
_STORY_TEMPLATES = [
    "{a} had a {colour} {toy}. {a} gave the {toy} to {b}. {b} was {good}.",
    "{a} and {b} went to the {place}. At the {place} they saw a {animal}. The {animal} was {size}.",
    "{a} found a {colour} {toy} at the {place}. {a} showed the {toy} to {b}. {b} was {good}.",
    "One day {a} saw a {animal} at the {place}. The {animal} ran away. {a} was {bad}.",
    "{a} lost a {colour} {toy}. {b} looked at the {place}. {b} found the {toy} and {a} was {good}.",
    "{a} wanted a {animal}. {b} had a {size} {animal}. {a} and {b} played with the {animal}.",
]


def stories(n=300, seed=0):
    """n short stories (one per line) built from simple patterns. Good for training tiny language models."""
    rng = _rng(seed)
    lines = []
    for _ in range(n):
        template = _STORY_TEMPLATES[rng.integers(len(_STORY_TEMPLATES))]
        a, b = rng.choice(_STORY_PARTS["name"], 2, replace=False)
        pick = {k: v[rng.integers(len(v))] for k, v in _STORY_PARTS.items()}
        lines.append(template.format(a=a, b=b, **pick))
    return "\n".join(lines) + "\n"


_NAMES = """amelia olivia isla ava mia ivy lily isabella rosie sophia grace willow freya florence emily ella poppy evie
elsie charlotte evelyn sienna sofia daisy phoebe sophie alice harper matilda ruby emilia maya millie esme
violet aria luna maisie hallie eva imogen erin lucy thea zara layla iris jessica orla ellie molly lottie
bella harry oliver george noah jack leo arthur oscar charlie muhammad freddie theo alfie henry thomas jacob
archie joshua james william isaac lucas edward max teddy finley logan alexander ethan reggie harrison
sebastian arlo albert rory hugo tommy daniel jaxon elijah ronnie mason riley louie benjamin joseph samuel
adam frankie jude toby reuben dylan ezra caleb hunter ollie bobby jenson stanley eli felix ralph elliot david
luca ryan nathan aaron owen callum kai ben sam tom liam niamh anna chloe hannah megan holly amy lauren beth
katie rebecca laura sarah emma zoe jade abigail leah naomi eleanor harriet georgia heidi nancy mabel penelope
aisha amira ana anya april arabella ariana astrid aurora autumn ayla beatrice bonnie bridget brooke camila
caroline cassidy cecilia celeste clara claudia cora daphne darcy delilah diana dorothy edith eliza elodie
esther eve fatima felicity fern fiona frances gemma genevieve gracie hazel helena hope imani india isabel
jasmine jenna joanna josephine julia june kara kate kayla keira lara leila lena lilah lillian lola lorena
louisa lucia lydia madeline maeve margaret maria marley martha mary melody mila miriam nadia natalie nina
nora olive paige paula pearl piper priya quinn rachel rhea rose rosalind sadie safa sara savannah scarlett
selena serena sky stella summer susanna tabitha tara tessa tilly una valentina vanessa vera victoria wren
yasmin yara zainab zoey abel ahmed aiden ajay alan alfred ali andre andrew angus anton archer arjun asher
austin barnaby basil bertie blake brandon brody bruno cameron carl carter cassius cecil charles christian
christopher cillian clark cole colin connor conrad cyrus damian dante darius declan dennis dexter dominic
douglas duncan eddie edwin elias emmett enzo eric ernest evan ewan ezekiel fabian fergus finn francis frank
fraser frederick gabriel gareth gavin gideon gordon graham gregory gus hamza hari harvey hector henri hugh
ibrahim idris ivan jasper jay jensen jesse joel jonah jonathan jordan josiah julian justin kabir karl keith
kenneth kevin kian kieran lachlan lawrence leon leonard levi lewis lincoln lionel lorenzo louis luke magnus
malcolm marcus mario mark martin matthew maurice maxwell michael miles milo mohammed morgan murray myles neil
nelson nicholas nico niall noel norman omar orlando oskar otis patrick paul percy peter philip quentin rafael
raphael ravi raymond reece remy richard robert robin roman ronan ross rowan rufus rupert russell ryder sami
santiago scott sean seth shaun simon solomon spencer stefan stephen sunny tariq terry tobias trevor tristan
tyler victor vincent wade walter warren wesley wilfred winston xavier yusuf zach zane adele agnes alexa alma
amber amelie anika annie arya bethany bianca briony calla carmen chantal cleo connie dina eden effie elena
elise elsa emery ester etta faith freda gwen hattie honor ingrid isadora jada jemima jodie kirsty lacey leona
lexi liza lorna mae mina mira nell nia odette ophelia patsy petra polly rana remi rita romy rosa ruth saskia
selma simone tamsin thalia tia wanda
""".split()


def names():
    """A list of first names in lower case."""
    return list(_NAMES)


_SPAM = [
    "WIN a brand new phone! Text WIN to 80080 now",
    "Congratulations! You have won a £1000 prize. Call now to claim",
    "URGENT: your account has been suspended. Click the link to verify",
    "Free entry to win cash prizes every week. Reply YES",
    "You have been selected for a free holiday. Call 0800 123 456 now",
    "Claim your free gift card now, limited time offer",
    "Cheap loans approved instantly, no credit check, apply today",
    "Your parcel is waiting. Pay the delivery fee at this link now",
    "Earn £500 a day working from home, click here",
    "FINAL NOTICE: you are owed a tax refund, claim now",
    "Get 50% off designer watches, free delivery, order now",
    "You won a free ticket! Text CLAIM to 85555",
    "Exclusive offer: double your money with this amazing scheme",
    "Act now! Free ringtones for every new customer",
    "Your mobile number has won our weekly cash draw",
    "Click here to claim your free voucher before midnight",
    "Congratulations you are our lucky winner, call to collect your prize",
    "Limited offer: free tablet for the first 100 people to reply",
    "Urgent! Your bank card has been blocked, call this number now",
    "Win a car! Enter the free prize draw today",
    "Reply WIN for free cash. Text STOP to opt out",
    "You have an unclaimed reward waiting, verify your details now",
    "Make money fast with no experience needed, apply now",
    "Special promotion: buy one get three free, today only",
    "Free cash bonus when you sign up today, click the link",
    "Your prize of £250 is waiting, call now to claim it",
    "Last chance to win a luxury cruise, reply YES now",
    "Get rich quick, guaranteed returns, invest today",
    "You are a winner! Claim your cash prize at our website",
    "Free entry into our £5000 draw, text WIN now",
    "Lowest prices guaranteed, order today and get a free gift",
    "Your account will be closed unless you verify now, click here",
]
_HAM = [
    "Are we still meeting for lunch tomorrow?",
    "Can you pick up some milk on your way home",
    "I'll be about ten minutes late, sorry",
    "Did you finish the maths homework?",
    "Happy birthday! Hope you have a great day",
    "What time does the film start tonight?",
    "Thanks for helping me move on Saturday",
    "Mum says dinner is at six",
    "Can I borrow your physics notes for the test",
    "The train is delayed again, I'll call you when I arrive",
    "Good luck in your exam today, you'll be fine",
    "Shall we go to the park after school?",
    "I left my coat at your house, can I get it tomorrow",
    "See you at football practice at four",
    "Have you seen my charger anywhere?",
    "The meeting has moved to room 12",
    "Let me know when you get home safely",
    "Do you want to revise together on Thursday",
    "I've sent you the photos from the trip",
    "Don't forget to bring your calculator",
    "Are you free to call later this evening?",
    "We need to buy a present for Grandad",
    "That was a really fun party, thanks for inviting me",
    "Can you send me the link to the homework",
    "I'm outside, come down when you're ready",
    "The bus was cancelled so I'm walking",
    "Which chapter are we reading for English?",
    "Dinner was lovely, thank you",
    "Remember to feed the cat before you leave",
    "Can you call me when you're free? It's about the trip",
    "I won the chess match today!",
    "Is the shop still open now?",
]


def spam():
    """Short messages labelled 1 (spam) or 0 (not spam), in a fixed shuffled order."""
    pairs = [(m, 1) for m in _SPAM] + [(m, 0) for m in _HAM]
    order = _rng(7).permutation(len(pairs))
    return [pairs[i] for i in order]


_DOCUMENTS = [
    ("Gradient descent", "Gradient descent trains a model by repeatedly nudging every parameter a small step in the direction that lowers the loss. The size of the step is the learning rate. Too large and the loss bounces around or explodes; too small and training crawls."),
    ("Overfitting", "A model overfits when it learns the training examples so closely, noise included, that it does worse on new data. Signs are a training loss that keeps falling while the validation loss starts rising. More data, regularisation, dropout and early stopping all help."),
    ("Neurons", "An artificial neuron multiplies each input by a weight, adds them up with a bias, and passes the total through an activation function such as ReLU or tanh. Networks stack many neurons into layers."),
    ("Backpropagation", "Backpropagation works out the gradient of the loss with respect to every weight in a network. It applies the chain rule layer by layer, starting from the loss and moving backwards towards the inputs."),
    ("Convolution", "A convolutional layer slides a small grid of weights, called a kernel or filter, across an image. The same weights are used at every position, so a feature such as an edge is detected wherever it appears."),
    ("Tokenisers", "Language models cannot read text directly. A tokeniser splits text into tokens, such as characters, words or pieces of words, and gives each token a number. Byte pair encoding builds tokens by repeatedly merging the most common pair."),
    ("Attention", "Attention lets each position in a sequence look at every earlier position and decide how much each one matters. Each token makes a query, a key and a value; the weights come from comparing queries with keys."),
    ("Transformers", "A transformer is a stack of blocks. Each block has a self-attention layer and a small feed-forward network, both wrapped with residual connections and layer normalisation. GPT models are transformers that predict the next token."),
    ("Temperature", "When a language model samples the next token, the temperature controls how adventurous it is. Dividing the scores by a low temperature makes the most likely token even more likely; a high temperature flattens the choices."),
    ("Autoencoders", "An autoencoder squeezes its input through a small bottleneck and then tries to rebuild it. The bottleneck forces it to learn a compact summary, called a latent code, of what matters in the data."),
    ("Diffusion", "A diffusion model is trained to remove a little noise from a noisy image. To generate a new image it starts from pure noise and removes noise step by step until a clean picture appears."),
    ("GANs", "A generative adversarial network trains two networks against each other. The generator makes fake examples and the discriminator tries to tell them from real ones. As each improves, the fakes get more convincing."),
    ("Embeddings", "An embedding turns a token or a document into a list of numbers so that similar meanings end up close together. Cosine similarity measures how closely two embeddings point in the same direction."),
    ("Reinforcement learning", "In reinforcement learning an agent learns by trial and error. It takes actions in an environment, receives rewards, and learns which actions lead to the most reward over time. Q-learning keeps a table of how good each action is in each state."),
    ("K-means", "K-means clustering groups unlabelled points into k clusters. It repeats two steps: assign every point to its nearest centre, then move each centre to the mean of its points."),
    ("Decision trees", "A decision tree classifies an example by asking a series of yes or no questions about its features. Training chooses, at each step, the question that splits the data into the purest groups."),
]


def documents():
    """A list of (title, text) pairs: short articles about machine learning."""
    return list(_DOCUMENTS)
