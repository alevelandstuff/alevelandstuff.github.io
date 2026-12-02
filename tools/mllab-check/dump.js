/* Loads the ML Lab content files the way the page does and prints them as JSON. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..', 'mllab');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="\/mllab\/((?:lessons\/[^"?]+|challenges)\.js)/g)].map(m => m[1]);
const context = { window: {} };
vm.createContext(context);
for (const file of files) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) { console.error('missing ' + file); continue; }
  vm.runInContext(fs.readFileSync(full, 'utf8'), context, { filename: file });
}
const w = context.window;
process.stdout.write(JSON.stringify({ units: w.ML_UNITS, lessons: w.ML_LESSONS, challenges: w.ML_CHALLENGES || [] }));
