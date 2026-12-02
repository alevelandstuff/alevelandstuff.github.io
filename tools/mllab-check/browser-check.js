/* Runs every ML Lab lesson and challenge solution through the real page (Pyodide in Chromium).
   Usage: serve the site root on http://127.0.0.1:8765, then: node tools/mllab-check/browser-check.js [id ...] */
const { chromium } = require('playwright');
const only = new Set(process.argv.slice(2));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => sessionStorage.setItem('alevelandstuff-demo', '1'));
  await page.goto('http://127.0.0.1:8765/mllab/#/playground');
  await page.waitForFunction(() => window.MLLab && document.querySelector('#compiler-status')?.classList.contains('ready'), null, { timeout: 120000 });
  const items = await page.evaluate(() => [...window.MLLab.LESSONS.map(l => ({ kind: 'lesson', ...l })), ...window.MLLab.CHALLENGES.map(c => ({ kind: 'challenge', ...c }))]
    .map(({ kind, id, solution, tests, mode, timeLimit }) => ({ kind, id, solution, tests, mode, timeLimit })));
  let problems = 0;
  for (const item of items) {
    if (only.size && !only.has(item.id)) continue;
    const started = Date.now();
    const outcome = await page.evaluate(item => window.MLLab.Python.run({ code: item.solution, tests: item.tests, mode: item.mode === 'program' ? 'program' : 'tests', stdin: '', visibleOnly: false, timeLimit: item.timeLimit || 30 }, {}), item);
    const seconds = (Date.now() - started) / 1000;
    const tests = outcome.result?.tests || [];
    const failed = tests.filter(t => !t.passed);
    const ok = outcome.result && !outcome.result.error && tests.length && !failed.length;
    if (!ok) problems++;
    const limit = item.timeLimit || 30;
    const detail = outcome.timedOut ? 'TIMED OUT' : outcome.fatal ? 'FATAL ' + outcome.fatal : outcome.result?.error ? 'ERROR ' + JSON.stringify(outcome.result.error).slice(0, 200) : failed.length ? 'FAIL ' + failed.map(f => f.label + ' | ' + (f.error || '') + ' expected ' + f.expected + ' got ' + f.actual).join(' ; ').slice(0, 300) : 'PASS ' + tests.length;
    console.log((ok ? 'ok ' : 'BAD') + ' ' + item.kind.padEnd(9) + ' ' + item.id.padEnd(28) + ' ' + seconds.toFixed(1).padStart(6) + 's / ' + limit + 's' + (seconds > limit * 0.6 ? '  (close to the limit)' : '') + '  ' + detail);
  }
  console.log(problems + ' problem(s)');
  await browser.close();
})();
