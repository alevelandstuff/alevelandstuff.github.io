/* Checks C Lab content with the real compiler in Node:
 *  - every model solution compiles without warnings and passes all its tests (hidden ones too);
 *  - every starter compiles (function tasks: together with the tests) and does NOT pass;
 *  - a program task's sample input runs without crashing;
 *  - complete example programs in the notes (code blocks with a main) compile, and print their stated output.
 * Usage: node tools/clab-check/check.js [id ...]
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const CLab = require('./load.js');
const root = path.join(__dirname, '..', '..', 'clab');
const context = { window: {} };
vm.createContext(context);
for (const file of ['lessons.js', 'challenges.js']) {
  const fullPath = path.join(root, file);
  if (fs.existsSync(fullPath)) vm.runInContext(fs.readFileSync(fullPath, 'utf8'), context, { filename: file });
}
const { C_UNITS = [], C_LESSONS = [], C_CHALLENGES = [] } = context.window;
const only = new Set(process.argv.slice(2));
const wrapTests = body => 'void __lab_tests(void) {\n' + body + '\n}\n';
const tidy = s => (s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '');

function evaluate(item, code) {
  const program = item.mode === 'program';
  const compiled = CLab.compile(code, { mode: program ? 'program' : 'tests', tests: program ? '' : wrapTests(item.tests) });
  if (!compiled.success) return { compiled, tests: [] };
  const started = Date.now();
  const result = CLab.run(compiled.program, program ? { mode: 'programTests', tests: item.tests, timeLimitMs: 8000 } : { mode: 'tests', timeLimitMs: 6000 });
  return { compiled, result, tests: result.tests || [], ms: Date.now() - started };
}
const describeDiagnostics = list => list.map(d => d.file + ':' + d.line + ':' + d.column + ' ' + d.severity + ': ' + d.message).join('\n      ');

let problems = 0, checked = 0;
const ids = new Set();
function problem(item, text) { problems++; console.log('BAD ' + item.id + ': ' + text); }

for (const [kind, list] of [['lesson', C_LESSONS], ['challenge', C_CHALLENGES]]) {
  for (const item of list) {
    if (ids.has(item.id)) problem(item, 'duplicate id');
    ids.add(item.id);
    if (only.size && !only.has(item.id)) continue;
    checked++;
    for (const field of ['id', 'title', 'task', 'starter', 'tests', 'solution']) if (!item[field]) problem(item, 'missing ' + field);
    if (kind === 'lesson' && !C_UNITS.some(u => u.id === item.unit)) problem(item, 'unknown unit ' + item.unit);
    if (kind === 'challenge' && !(item.difficulty >= 1 && item.difficulty <= 10)) problem(item, 'bad difficulty');
    if (item.mode === 'program' && !Array.isArray(item.tests)) problem(item, 'program tasks need a list of tests');
    if (item.mode !== 'program' && typeof item.tests !== 'string') problem(item, 'function tasks need C test code');

    // Model solution: no warnings, every test passes.
    const solved = evaluate(item, item.solution || '');
    if (!solved.compiled.success) { problem(item, 'solution does not compile:\n      ' + describeDiagnostics(solved.compiled.diagnostics)); continue; }
    const warnings = solved.compiled.diagnostics.filter(d => d.severity === 'warning');
    if (warnings.length) problem(item, 'solution has warnings:\n      ' + describeDiagnostics(warnings));
    if (solved.result.exception) problem(item, 'solution crashed the tests: ' + JSON.stringify(solved.result.exception));
    const failed = solved.tests.filter(t => !t.passed);
    if (!solved.tests.length) problem(item, 'no tests ran');
    if (failed.length) problem(item, 'solution fails: ' + failed.map(t => t.label + ' | ' + (t.error || '') + ' expected ' + t.expected + ' got ' + t.actual).join(' ; '));
    if (!solved.tests.some(t => !t.hidden)) problem(item, 'no visible tests');
    if (!solved.tests.some(t => t.hidden)) problem(item, 'no hidden tests');
    if ((solved.result.warnings || []).length) problem(item, 'runtime warnings: ' + solved.result.warnings.join(' | '));
    if (solved.ms > 2500) problem(item, 'tests are slow: ' + solved.ms + ' ms');

    // Starter: compiles, but doesn't pass.
    const started = evaluate(item, item.starter || '');
    if (!started.compiled.success) {
      if (item.mode !== 'program' || item.starterMayFail !== true) problem(item, 'starter does not compile:\n      ' + describeDiagnostics(started.compiled.diagnostics));
    } else if (started.tests.length && started.tests.every(t => t.passed) && !started.result.exception) problem(item, 'starter already passes every test');

    // Sample input runs.
    if (item.mode === 'program' && item.sampleInput !== undefined) {
      const compiled = CLab.compile(item.solution);
      const run = CLab.run(compiled.program, { mode: 'program', stdin: item.sampleInput, files: item.files });
      if (run.exception) problem(item, 'solution crashes on the sample input: ' + run.exception.message);
    }

    // Example programs in the notes.
    for (const block of item.learn || []) {
      if (!block || !block.code || !/\bint\s+main\s*\(/.test(block.code)) continue;
      const compiled = CLab.compile(block.code);
      if (!compiled.success) { if (!block.fails) problem(item, 'example does not compile:\n      ' + describeDiagnostics(compiled.diagnostics) + '\n' + block.code); continue; }
      if (block.fails) { problem(item, 'example marked fails compiles'); continue; }
      const exampleWarnings = compiled.diagnostics.filter(d => d.severity === 'warning');
      if (exampleWarnings.length && !block.warns) problem(item, 'example has warnings:\n      ' + describeDiagnostics(exampleWarnings));
      const run = CLab.run(compiled.program, { mode: 'program', stdin: block.input || '' });
      if (run.exception && !block.crashes) problem(item, 'example crashes: ' + run.exception.message);
      if (block.output !== undefined && tidy(block.crashes ? run.output : run.stdout) !== tidy(block.output)) problem(item, 'example output differs.\n      expected: ' + JSON.stringify(block.output) + '\n      got:      ' + JSON.stringify(block.crashes ? run.output : run.stdout));
    }
  }
}
console.log(checked + ' item(s) checked, ' + problems + ' problem(s).');
process.exitCode = problems ? 1 : 0;
