/*
 * The official formula booklet, A Level Mathematics section only (pp. 5–8) and the statistical tables it names.
 * Source: Pearson Edexcel Level 3 Advanced Subsidiary and Advanced GCE in Mathematics and Further Mathematics,
 * Mathematical Formulae and Statistical Tables, Issue 1, July 2017.
 *
 * RULE: a question may show a formula only if it is listed in BOOKLET. Everything a student must recall
 * (quadratic formula, double-angle formulae, F = ma, …) is in MEMORISE instead and is never shown in questions.
 */
(function(){
'use strict';
const B=String.raw;
const BOOKLET={
 /* Pure Mathematics — p. 5 */
 sphere:{p:5,sec:'Mensuration',tex:B`\text{Surface area of sphere} = 4\pi r^2`},
 cone:{p:5,sec:'Mensuration',tex:B`\text{Area of curved surface of cone} = \pi r \times \text{slant height}`},
 arith:{p:5,sec:'Arithmetic series',tex:B`S_n = \tfrac{1}{2}n(a + l) = \tfrac{1}{2}n[2a + (n - 1)d]`},
 binomN:{p:5,sec:'Binomial series',tex:B`(a + b)^n = a^n + \binom{n}{1}a^{n-1}b + \binom{n}{2}a^{n-2}b^2 + \ldots + \binom{n}{r}a^{n-r}b^r + \ldots + b^n \quad (n \in \mathbb{N})`},
 nCr:{p:5,sec:'Binomial series',tex:B`\text{where } \binom{n}{r} = {}^n\mathrm{C}_r = \frac{n!}{r!(n - r)!}`},
 binomR:{p:5,sec:'Binomial series',tex:B`(1 + x)^n = 1 + nx + \frac{n(n - 1)}{1 \times 2}x^2 + \ldots + \frac{n(n - 1)\ldots(n - r + 1)}{1 \times 2 \times \ldots \times r}x^r + \ldots \quad (|x| < 1,\ n \in \mathbb{R})`},
 changeBase:{p:5,sec:'Logarithms and exponentials',tex:B`\log_a x = \frac{\log_b x}{\log_b a}`},
 expLn:{p:5,sec:'Logarithms and exponentials',tex:B`\mathrm{e}^{x \ln a} = a^x`},
 geoSum:{p:5,sec:'Geometric series',tex:B`S_n = \frac{a(1 - r^n)}{1 - r}`},
 geoInf:{p:5,sec:'Geometric series',tex:B`S_\infty = \frac{a}{1 - r} \ \text{ for } |r| < 1`},
 /* p. 6 */
 sinAB:{p:6,sec:'Trigonometric identities',tex:B`\sin(A \pm B) = \sin A \cos B \pm \cos A \sin B`},
 cosAB:{p:6,sec:'Trigonometric identities',tex:B`\cos(A \pm B) = \cos A \cos B \mp \sin A \sin B`},
 tanAB:{p:6,sec:'Trigonometric identities',tex:B`\tan(A \pm B) = \frac{\tan A \pm \tan B}{1 \mp \tan A \tan B} \quad (A \pm B \neq (k + \tfrac{1}{2})\pi)`},
 sinPlusSin:{p:6,sec:'Trigonometric identities',tex:B`\sin A + \sin B = 2\sin\frac{A + B}{2}\cos\frac{A - B}{2}`},
 sinMinusSin:{p:6,sec:'Trigonometric identities',tex:B`\sin A - \sin B = 2\cos\frac{A + B}{2}\sin\frac{A - B}{2}`},
 cosPlusCos:{p:6,sec:'Trigonometric identities',tex:B`\cos A + \cos B = 2\cos\frac{A + B}{2}\cos\frac{A - B}{2}`},
 cosMinusCos:{p:6,sec:'Trigonometric identities',tex:B`\cos A - \cos B = -2\sin\frac{A + B}{2}\sin\frac{A - B}{2}`},
 smallAngle:{p:6,sec:'Small angle approximations',tex:B`\sin\theta \approx \theta, \quad \cos\theta \approx 1 - \frac{\theta^2}{2}, \quad \tan\theta \approx \theta \quad \text{where } \theta \text{ is measured in radians}`},
 firstPrinciples:{p:6,sec:'Differentiation',tex:B`\mathrm{f}'(x) = \lim_{h \to 0} \frac{\mathrm{f}(x + h) - \mathrm{f}(x)}{h}`},
 dTan:{p:6,sec:'Differentiation',tex:B`\mathrm{f}(x) = \tan kx \ \Rightarrow\ \mathrm{f}'(x) = k\sec^2 kx`},
 dSec:{p:6,sec:'Differentiation',tex:B`\mathrm{f}(x) = \sec kx \ \Rightarrow\ \mathrm{f}'(x) = k\sec kx \tan kx`},
 dCot:{p:6,sec:'Differentiation',tex:B`\mathrm{f}(x) = \cot kx \ \Rightarrow\ \mathrm{f}'(x) = -k\operatorname{cosec}^2 kx`},
 dCosec:{p:6,sec:'Differentiation',tex:B`\mathrm{f}(x) = \operatorname{cosec} kx \ \Rightarrow\ \mathrm{f}'(x) = -k\operatorname{cosec} kx \cot kx`},
 quotient:{p:6,sec:'Differentiation',tex:B`\frac{\mathrm{f}(x)}{\mathrm{g}(x)} \ \text{ differentiates to } \ \frac{\mathrm{f}'(x)\mathrm{g}(x) - \mathrm{f}(x)\mathrm{g}'(x)}{(\mathrm{g}(x))^2}`},
 /* p. 7 */
 iSec2:{p:7,sec:'Integration (+ constant)',tex:B`\int \sec^2 kx \,\mathrm{d}x = \frac{1}{k}\tan kx`},
 iTan:{p:7,sec:'Integration (+ constant)',tex:B`\int \tan kx \,\mathrm{d}x = \frac{1}{k}\ln|\sec kx|`},
 iCot:{p:7,sec:'Integration (+ constant)',tex:B`\int \cot kx \,\mathrm{d}x = \frac{1}{k}\ln|\sin kx|`},
 iCosec:{p:7,sec:'Integration (+ constant)',tex:B`\int \operatorname{cosec} kx \,\mathrm{d}x = -\frac{1}{k}\ln|\operatorname{cosec} kx + \cot kx|, \quad \frac{1}{k}\ln|\tan(\tfrac{1}{2}kx)|`},
 iSec:{p:7,sec:'Integration (+ constant)',tex:B`\int \sec kx \,\mathrm{d}x = \frac{1}{k}\ln|\sec kx + \tan kx|, \quad \frac{1}{k}\ln|\tan(\tfrac{1}{2}kx + \tfrac{1}{4}\pi)|`},
 parts:{p:7,sec:'Integration (+ constant)',tex:B`\int u\frac{\mathrm{d}v}{\mathrm{d}x}\,\mathrm{d}x = uv - \int v\frac{\mathrm{d}u}{\mathrm{d}x}\,\mathrm{d}x`},
 trapezium:{p:7,sec:'Numerical methods',tex:B`\int_a^b y\,\mathrm{d}x \approx \tfrac{1}{2}h\{(y_0 + y_n) + 2(y_1 + y_2 + \ldots + y_{n-1})\}, \text{ where } h = \frac{b - a}{n}`},
 newton:{p:7,sec:'Numerical methods',tex:B`\text{Newton-Raphson for } \mathrm{f}(x) = 0: \quad x_{n+1} = x_n - \frac{\mathrm{f}(x_n)}{\mathrm{f}'(x_n)}`},
 pNot:{p:7,sec:'Probability',tex:B`\mathrm{P}(A') = 1 - \mathrm{P}(A)`},
 pUnion:{p:7,sec:'Probability',tex:B`\mathrm{P}(A \cup B) = \mathrm{P}(A) + \mathrm{P}(B) - \mathrm{P}(A \cap B)`},
 pAnd:{p:7,sec:'Probability',tex:B`\mathrm{P}(A \cap B) = \mathrm{P}(A)\mathrm{P}(B \mid A)`},
 bayes:{p:7,sec:'Probability',tex:B`\mathrm{P}(A \mid B) = \frac{\mathrm{P}(B \mid A)\mathrm{P}(A)}{\mathrm{P}(B \mid A)\mathrm{P}(A) + \mathrm{P}(B \mid A')\mathrm{P}(A')}`},
 indep:{p:7,sec:'Probability',tex:B`\text{Independent: } \mathrm{P}(B \mid A) = \mathrm{P}(B), \ \ \mathrm{P}(A \mid B) = \mathrm{P}(A), \ \ \mathrm{P}(A \cap B) = \mathrm{P}(A)\mathrm{P}(B)`},
 /* p. 8 */
 sdVar:{p:8,sec:'Standard deviation',tex:B`\text{Standard deviation} = \sqrt{\text{Variance}}`},
 iqr:{p:8,sec:'Standard deviation',tex:B`\text{Interquartile range} = \text{IQR} = \mathrm{Q}_3 - \mathrm{Q}_1`},
 sxx:{p:8,sec:'Standard deviation',tex:B`\mathrm{S}_{xx} = \Sigma(x_i - \bar{x})^2 = \Sigma x_i^2 - \frac{(\Sigma x_i)^2}{n}`},
 sd:{p:8,sec:'Standard deviation',tex:B`\text{Standard deviation} = \sqrt{\frac{\mathrm{S}_{xx}}{n}} \ \text{ or } \ \sqrt{\frac{\sum x^2}{n} - \bar{x}^2}`},
 binomDist:{p:8,sec:'Discrete distributions',tex:B`X \sim \mathrm{B}(n, p): \ \mathrm{P}(X = x) = \binom{n}{x}p^x(1 - p)^{n-x}, \ \ \text{mean } np, \ \ \text{variance } np(1 - p)`},
 sampleMean:{p:8,sec:'Sampling distributions',tex:B`\text{For a random sample of } n \text{ observations from } \mathrm{N}(\mu, \sigma^2): \ \frac{\bar{X} - \mu}{\sigma / \sqrt{n}} \sim \mathrm{N}(0, 1)`},
 suvat1:{p:8,sec:'Kinematics',tex:B`v = u + at`},
 suvat2:{p:8,sec:'Kinematics',tex:B`s = ut + \tfrac{1}{2}at^2`},
 suvat3:{p:8,sec:'Kinematics',tex:B`s = vt - \tfrac{1}{2}at^2`},
 suvat4:{p:8,sec:'Kinematics',tex:B`v^2 = u^2 + 2as`},
 suvat5:{p:8,sec:'Kinematics',tex:B`s = \tfrac{1}{2}(u + v)t`}
};
// Booklet order for the full booklet page.
const SECTIONS=[
 ['Pure Mathematics',['Mensuration','Arithmetic series','Binomial series','Logarithms and exponentials','Geometric series','Trigonometric identities','Small angle approximations','Differentiation','Integration (+ constant)','Numerical methods']],
 ['Statistics',['Probability','Standard deviation','Discrete distributions','Sampling distributions']],
 ['Mechanics',['Kinematics']]
];
const TABLES=[
 {name:'Binomial Cumulative Distribution Function',p:29},
 {name:'Percentage Points of The Normal Distribution',p:34},
 {name:'Critical Values for Correlation Coefficients: Product Moment Coefficient',p:37},
 {name:'Random Numbers',p:38}
];
// Percentage points of the normal distribution: P(Z > z) = p  (p. 34)
const NORMAL_POINTS=[[0.5,0],[0.4,0.2533],[0.3,0.5244],[0.2,0.8416],[0.15,1.0364],[0.1,1.2816],[0.05,1.6449],[0.025,1.96],[0.01,2.3263],[0.005,2.5758],[0.001,3.0902],[0.0005,3.2905]];
// Critical values of the PMCC for a one-tailed test at levels 0.10, 0.05, 0.025, 0.01, 0.005 (p. 37)
const PMCC_LEVELS=[0.10,0.05,0.025,0.01,0.005];
const PMCC={
 4:[0.8000,0.9000,0.9500,0.9800,0.9900],5:[0.6870,0.8054,0.8783,0.9343,0.9587],6:[0.6084,0.7293,0.8114,0.8822,0.9172],
 7:[0.5509,0.6694,0.7545,0.8329,0.8745],8:[0.5067,0.6215,0.7067,0.7887,0.8343],9:[0.4716,0.5822,0.6664,0.7498,0.7977],
 10:[0.4428,0.5494,0.6319,0.7155,0.7646],11:[0.4187,0.5214,0.6021,0.6851,0.7348],12:[0.3981,0.4973,0.5760,0.6581,0.7079],
 13:[0.3802,0.4762,0.5529,0.6339,0.6835],14:[0.3646,0.4575,0.5324,0.6120,0.6614],15:[0.3507,0.4409,0.5140,0.5923,0.6411],
 16:[0.3383,0.4259,0.4973,0.5742,0.6226],17:[0.3271,0.4124,0.4821,0.5577,0.6055],18:[0.3170,0.4000,0.4683,0.5425,0.5897],
 19:[0.3077,0.3887,0.4555,0.5285,0.5751],20:[0.2992,0.3783,0.4438,0.5155,0.5614],21:[0.2914,0.3687,0.4329,0.5034,0.5487],
 22:[0.2841,0.3598,0.4227,0.4921,0.5368],23:[0.2774,0.3515,0.4133,0.4815,0.5256],24:[0.2711,0.3438,0.4044,0.4716,0.5151],
 25:[0.2653,0.3365,0.3961,0.4622,0.5052],26:[0.2598,0.3297,0.3882,0.4534,0.4958],27:[0.2546,0.3233,0.3809,0.4451,0.4869],
 28:[0.2497,0.3172,0.3739,0.4372,0.4785],29:[0.2451,0.3115,0.3673,0.4297,0.4705],30:[0.2407,0.3061,0.3610,0.4226,0.4629],
 40:[0.2070,0.2638,0.3120,0.3665,0.4026],50:[0.1843,0.2353,0.2787,0.3281,0.3610],60:[0.1678,0.2144,0.2542,0.2997,0.3301],
 70:[0.1550,0.1982,0.2352,0.2776,0.3060],80:[0.1448,0.1852,0.2199,0.2597,0.2864],90:[0.1364,0.1745,0.2072,0.2449,0.2702],100:[0.1292,0.1654,0.1966,0.2324,0.2565]
};
// The binomial tables print these n and p values (pp. 29–33).
const BINOM_N=[5,6,7,8,9,10,12,15,20,25,30,40,50];
const BINOM_P=[0.05,0.10,0.15,0.20,0.25,0.30,0.35,0.40,0.45,0.50];

/* Formulae you must know that are NOT in the booklet (from the specification's "formulae to learn"). */
const MEMORISE=[
 {topic:'Algebra',name:'Quadratic formula',tex:B`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`},
 {topic:'Algebra',name:'Discriminant',tex:B`b^2 - 4ac`},
 {topic:'Algebra',name:'Laws of indices: multiply',tex:B`a^m \times a^n = a^{m+n}`},
 {topic:'Algebra',name:'Laws of indices: divide',tex:B`a^m \div a^n = a^{m-n}`},
 {topic:'Algebra',name:'Laws of indices: power of a power',tex:B`(a^m)^n = a^{mn}`},
 {topic:'Algebra',name:'Fractional index',tex:B`a^{\frac{m}{n}} = \sqrt[n]{a^m}`},
 {topic:'Algebra',name:'Negative index',tex:B`a^{-n} = \frac{1}{a^n}`},
 {topic:'Logs',name:'Log law: multiply',tex:B`\log_a x + \log_a y = \log_a (xy)`},
 {topic:'Logs',name:'Log law: divide',tex:B`\log_a x - \log_a y = \log_a \left(\frac{x}{y}\right)`},
 {topic:'Logs',name:'Log law: power',tex:B`k\log_a x = \log_a (x^k)`},
 {topic:'Logs',name:'Definition of a log',tex:B`a^x = n \iff x = \log_a n`},
 {topic:'Coordinate geometry',name:'Straight line through (x₁, y₁)',tex:B`y - y_1 = m(x - x_1)`},
 {topic:'Coordinate geometry',name:'Perpendicular gradients',tex:B`m_1 m_2 = -1`},
 {topic:'Coordinate geometry',name:'Circle, centre (a, b) radius r',tex:B`(x - a)^2 + (y - b)^2 = r^2`},
 {topic:'Coordinate geometry',name:'Distance between two points',tex:B`d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`},
 {topic:'Sequences',name:'nth term, arithmetic',tex:B`u_n = a + (n - 1)d`},
 {topic:'Sequences',name:'nth term, geometric',tex:B`u_n = ar^{n-1}`},
 {topic:'Trigonometry',name:'Sine rule',tex:B`\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}`},
 {topic:'Trigonometry',name:'Cosine rule',tex:B`a^2 = b^2 + c^2 - 2bc\cos A`},
 {topic:'Trigonometry',name:'Area of a triangle',tex:B`\tfrac{1}{2}ab\sin C`},
 {topic:'Trigonometry',name:'Pythagorean identity',tex:B`\cos^2 A + \sin^2 A \equiv 1`},
 {topic:'Trigonometry',name:'tan identity',tex:B`\tan A \equiv \frac{\sin A}{\cos A}`},
 {topic:'Trigonometry',name:'sec² identity',tex:B`\sec^2 A \equiv 1 + \tan^2 A`},
 {topic:'Trigonometry',name:'cosec² identity',tex:B`\operatorname{cosec}^2 A \equiv 1 + \cot^2 A`},
 {topic:'Trigonometry',name:'sin 2A',tex:B`\sin 2A \equiv 2\sin A\cos A`},
 {topic:'Trigonometry',name:'cos 2A',tex:B`\cos 2A \equiv \cos^2 A - \sin^2 A \equiv 2\cos^2 A - 1 \equiv 1 - 2\sin^2 A`},
 {topic:'Trigonometry',name:'tan 2A',tex:B`\tan 2A \equiv \frac{2\tan A}{1 - \tan^2 A}`},
 {topic:'Mensuration',name:'Arc length (radians)',tex:B`s = r\theta`},
 {topic:'Mensuration',name:'Sector area (radians)',tex:B`A = \tfrac{1}{2}r^2\theta`},
 {topic:'Mensuration',name:'Circumference of a circle',tex:B`C = 2\pi r = \pi d`},
 {topic:'Mensuration',name:'Area of a circle',tex:B`A = \pi r^2`},
 {topic:'Mensuration',name:'Area of a trapezium',tex:B`\tfrac{1}{2}(a + b)h`},
 {topic:'Calculus',name:'Differentiate xⁿ',tex:B`\frac{\mathrm{d}}{\mathrm{d}x}(x^n) = nx^{n-1}`},
 {topic:'Calculus',name:'Differentiate eᵏˣ',tex:B`\frac{\mathrm{d}}{\mathrm{d}x}(\mathrm{e}^{kx}) = k\mathrm{e}^{kx}`},
 {topic:'Calculus',name:'Differentiate sin kx',tex:B`\frac{\mathrm{d}}{\mathrm{d}x}(\sin kx) = k\cos kx`},
 {topic:'Calculus',name:'Differentiate cos kx',tex:B`\frac{\mathrm{d}}{\mathrm{d}x}(\cos kx) = -k\sin kx`},
 {topic:'Calculus',name:'Differentiate ln x',tex:B`\frac{\mathrm{d}}{\mathrm{d}x}(\ln x) = \frac{1}{x}`},
 {topic:'Calculus',name:'Product rule',tex:B`\frac{\mathrm{d}}{\mathrm{d}x}(uv) = u\frac{\mathrm{d}v}{\mathrm{d}x} + v\frac{\mathrm{d}u}{\mathrm{d}x}`},
 {topic:'Calculus',name:'Chain rule',tex:B`\frac{\mathrm{d}y}{\mathrm{d}x} = \frac{\mathrm{d}y}{\mathrm{d}u} \times \frac{\mathrm{d}u}{\mathrm{d}x}`},
 {topic:'Calculus',name:'Integrate xⁿ',tex:B`\int x^n\,\mathrm{d}x = \frac{x^{n+1}}{n+1} + c \quad (n \neq -1)`},
 {topic:'Calculus',name:'Integrate 1/x',tex:B`\int \frac{1}{x}\,\mathrm{d}x = \ln|x| + c`},
 {topic:'Calculus',name:'Integrate eᵏˣ',tex:B`\int \mathrm{e}^{kx}\,\mathrm{d}x = \frac{1}{k}\mathrm{e}^{kx} + c`},
 {topic:'Calculus',name:'Integrate cos kx',tex:B`\int \cos kx\,\mathrm{d}x = \frac{1}{k}\sin kx + c`},
 {topic:'Calculus',name:'Integrate sin kx',tex:B`\int \sin kx\,\mathrm{d}x = -\frac{1}{k}\cos kx + c`},
 {topic:'Vectors',name:'Magnitude of a vector',tex:B`|x\mathbf{i} + y\mathbf{j} + z\mathbf{k}| = \sqrt{x^2 + y^2 + z^2}`},
 {topic:'Statistics',name:'Mean of data',tex:B`\bar{x} = \frac{\sum x}{n} \ \text{ or } \ \frac{\sum fx}{\sum f}`},
 {topic:'Statistics',name:'Standardising a normal variable',tex:B`Z = \frac{X - \mu}{\sigma}`},
 {topic:'Mechanics',name:'Weight',tex:B`W = mg`},
 {topic:'Mechanics',name:'Friction (limiting)',tex:B`F \le \mu R`},
 {topic:'Mechanics',name:'Newton’s second law',tex:B`F = ma`},
 {topic:'Mechanics',name:'Moment of a force',tex:B`\text{moment} = \text{force} \times \text{perpendicular distance}`},
 {topic:'Mechanics',name:'Variable acceleration: velocity',tex:B`v = \frac{\mathrm{d}r}{\mathrm{d}t}, \quad r = \int v\,\mathrm{d}t`},
 {topic:'Mechanics',name:'Variable acceleration: acceleration',tex:B`a = \frac{\mathrm{d}v}{\mathrm{d}t} = \frac{\mathrm{d}^2 r}{\mathrm{d}t^2}, \quad v = \int a\,\mathrm{d}t`},
 {topic:'Mechanics',name:'Constant acceleration in vector form',tex:B`\mathbf{v} = \mathbf{u} + \mathbf{a}t, \quad \mathbf{r} = \mathbf{u}t + \tfrac{1}{2}\mathbf{a}t^2`}
];

window.MATHS_BOOKLET={BOOKLET,SECTIONS,TABLES,NORMAL_POINTS,PMCC,PMCC_LEVELS,BINOM_N,BINOM_P,MEMORISE,
 URL:'https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/mathematics-2017.html',
 NAME:'Mathematical Formulae and Statistical Tables (Issue 1, July 2017)'};
})();
