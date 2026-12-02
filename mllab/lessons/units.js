/*
 * ML Lab — units, and helpers shared by the lesson files (lessons/01-python.js … 17-rl.js).
 * Each lesson: id, unit, title, topics, learn (blocks), task (HTML), starter, tests (Python run with `t`, see
 * py/lab/testkit.py), hints, solution, and optionally mode ('program' or the default 'tests'), sampleInput, timeLimit (seconds).
 * Learn blocks: {p}, {h}, {list}, {steps}, {tip}, {warn}, {code, caption, output}, {table}, {math} (LaTeX), {svg, caption}.
 * Inline maths in any HTML: $...$ (rendered with KaTeX). Use the h`` tag so backslashes survive.
 */
(function(){
window.ML_UNITS=[
 {id:'python',title:'Python for machine learning',level:'Beginner',summary:'The Python you need for this course, fast: variables, lists, loops, functions, dictionaries, classes and randomness.'},
 {id:'numpy',title:'NumPy: thinking in arrays',level:'Beginner',summary:'Arrays, shapes, slicing, broadcasting, axes and matrix multiplication: the language every model is written in.'},
 {id:'first-models',title:'Data and your first model',level:'Beginner',summary:'Features and labels, training and test sets, a nearest-neighbour classifier, accuracy and feature scaling.'},
 {id:'regression',title:'Linear regression and gradient descent',level:'Beginner',summary:'Fit lines and planes to data, measure error, and learn the idea behind all of deep learning: gradient descent.'},
 {id:'classification',title:'Classification',level:'Intermediate',summary:'Sigmoid, logistic regression, cross-entropy, softmax and decision boundaries. Predict categories, not numbers.'},
 {id:'classic',title:'More classic models',level:'Intermediate',summary:'Naive Bayes spam filters, decision trees, k-means clustering and PCA.'},
 {id:'neural',title:'Neural networks from scratch',level:'Intermediate',summary:'Neurons, layers, activations, forward passes and backpropagation, written by hand in NumPy.'},
 {id:'autograd',title:'Automatic differentiation',level:'Intermediate',summary:'Build an engine that works out every gradient for you, then train a network with it.'},
 {id:'training',title:'Training deep networks well',level:'Intermediate',summary:'Initialisation, momentum, Adam, regularisation, normalisation and learning-rate schedules.'},
 {id:'cnn',title:'Convolutional networks',level:'Advanced',summary:'Images as arrays, convolution, padding, pooling and a CNN that recognises digits.'},
 {id:'language',title:'Language models',level:'Advanced',summary:'Tokenisers, bigram models, sampling, perplexity, embeddings and recurrent networks.'},
 {id:'transformers',title:'Transformers and GPT',level:'Advanced',summary:'Attention, masking, multi-head attention, positions and transformer blocks. Build and train a tiny GPT.'},
 {id:'llm-practice',title:'Making LLMs useful',level:'Advanced',summary:'Top-k and top-p sampling, the KV cache, chat formats, fine-tuning and retrieval with embeddings.'},
 {id:'autoencoders',title:'Autoencoders and VAEs',level:'Advanced',summary:'Compress images into a latent code, rebuild them, and generate new ones with a variational autoencoder.'},
 {id:'gans',title:'Generative adversarial networks',level:'Advanced',summary:'A generator and a discriminator, trained against each other until the fakes look real.'},
 {id:'diffusion',title:'Diffusion models',level:'Advanced',summary:'Add noise, learn to remove it, and generate images from pure noise. Then steer it with labels.'},
 {id:'rl',title:'Reinforcement learning',level:'Advanced',summary:'Learning from rewards: bandits, exploration, Q-learning and policy gradients.'}
];
window.ML_LESSONS=[];
window.MLContent={
 /* Python code: keeps backslashes and drops the first newline. */
 py:(strings,...values)=>String.raw(strings,...values).replace(/^\n/,''),
 /* HTML that may contain LaTeX: keeps backslashes. */
 h:String.raw
};
})();
