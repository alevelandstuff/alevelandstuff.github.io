/* Finds maths ($...$) in ML Lab content whose LaTeX commands lost their backslashes
   (in a plain JS string, '\hat' becomes 'hat' and '\frac' becomes a form feed + 'rac'). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..', 'mllab');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="\/mllab\/((?:lessons\/[^"?]+|challenges)\.js)/g)].map(m => m[1]);
const context = { window: {} };
vm.createContext(context);
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
const commands = 'frac dfrac tfrac sum prod sqrt alpha beta gamma delta epsilon varepsilon eta theta lambda mu pi sigma tau phi nabla partial hat bar vec mathbf boldsymbol mathcal mathsf mathrm mathbb text log exp cos sin tanh max min cdot odot times leftarrow rightarrow approx le ge neq infty lfloor rfloor left right begin end quad underbrace ldots dots'.split(' ');
let problems = 0;
function scan(where, text) {
  if (typeof text !== 'string') return;
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)) { console.log('CONTROL CHAR', where, JSON.stringify(text.slice(0, 80))); problems++; }
  const maths = [...text.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)].map(m => m[1] || m[2]);
  for (const m of maths) {
    for (const c of commands) {
      const re = new RegExp('(^|[^\\\\a-zA-Z])' + c + '(?![a-zA-Z])');
      if (re.test(m) && !(c === 'text' && /\\text/.test(m))) {
        // allow plain words that are genuinely variables, eg "max" inside \max is handled by the regex
        console.log('NO BACKSLASH', where, c, '→', m.slice(0, 70)); problems++; break;
      }
    }
  }
}
function walk(where, value) {
  if (typeof value === 'string') return scan(where, value);
  if (Array.isArray(value)) return value.forEach((v, i) => walk(where + '[' + i + ']', v));
  if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (!['starter', 'solution', 'tests', 'code'].includes(k)) walk(where + '.' + k, v);
}
for (const item of [...context.window.ML_LESSONS, ...(context.window.ML_CHALLENGES || [])]) walk(item.id, item);
console.log(problems + ' problem(s)');
