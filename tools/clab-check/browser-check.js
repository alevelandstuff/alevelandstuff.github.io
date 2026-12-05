/* Runs every C Lab lesson and challenge solution through the real page (the compiler in a Web Worker in Chromium),
   then opens each main page and reports any console errors.
   Usage: serve the site root on http://127.0.0.1:8765, then: node tools/clab-check/browser-check.js [id ...]
   Add SCREENSHOTS=folder to save a screenshot of each page. */
const { chromium } = require('playwright');
const path = require('path');
const only = new Set(process.argv.slice(2));
const screenshotFolder = process.env.SCREENSHOTS;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const consoleErrors = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => consoleErrors.push(error.message));
  await page.addInitScript(() => sessionStorage.setItem('alevelandstuff-demo', '1'));
  await page.goto('http://127.0.0.1:8765/clab/#/playground');
  await page.waitForFunction(() => window.CLabApp && document.querySelector('#compiler-status')?.classList.contains('ready'), null, { timeout: 60000 });
  const items = await page.evaluate(() => [...window.CLabApp.LESSONS.map(l => ({ kind: 'lesson', ...l })), ...window.CLabApp.CHALLENGES.map(c => ({ kind: 'challenge', ...c }))]
    .map(({ kind, id, solution, tests, mode }) => ({ kind, id, solution, tests, mode })));
  let problems = 0;
  for (const item of items) {
    if (only.size && !only.has(item.id)) continue;
    const started = Date.now();
    const outcome = await page.evaluate(item => {
      const programMode = item.mode === 'program';
      return window.CLabApp.Compiler.run({
        code: item.solution,
        mode: programMode ? 'programTests' : 'tests',
        tests: programMode ? item.tests : window.CLabApp.wrapTests(item.tests),
        stdin: '',
        visibleOnly: false
      });
    }, item);
    const seconds = (Date.now() - started) / 1000;
    const tests = outcome.result?.tests || [];
    const failed = tests.filter(test => !test.passed);
    const compiled = outcome.compile?.success;
    const ok = compiled && outcome.result && !outcome.result.exception && tests.length && !failed.length;
    if (!ok) problems++;
    const detail = outcome.timedOut ? 'TIMED OUT' : outcome.fatal ? 'FATAL ' + outcome.fatal
      : !compiled ? 'COMPILE ' + JSON.stringify(outcome.compile?.diagnostics || []).slice(0, 200)
      : outcome.result?.exception ? 'CRASH ' + outcome.result.exception.message
      : failed.length ? 'FAIL ' + failed.map(f => f.label + ' | ' + (f.error || '') + ' expected ' + f.expected + ' got ' + f.actual).join(' ; ').slice(0, 300)
      : 'PASS ' + tests.length;
    console.log((ok ? 'ok ' : 'BAD') + ' ' + item.kind.padEnd(9) + ' ' + item.id.padEnd(22) + ' ' + seconds.toFixed(2).padStart(6) + 's  ' + detail);
  }
  if (!only.size) {
    const pages = [
      ['lessons', '#/lessons', '.lesson-card, .unit, a[href^="#/lesson/"]'],
      ['lesson', '#/lesson/pointers', '.editor, textarea'],
      ['challenges', '#/challenges', 'a[href^="#/challenge/"]'],
      ['challenge', '#/challenge/regex-matcher', '.editor, textarea'],
      ['playground', '#/playground', '.editor, textarea'],
      ['progress', '#/progress', 'main, body']
    ];
    for (const [name, hash, selector] of pages) {
      await page.goto('http://127.0.0.1:8765/clab/' + hash);
      const found = await page.waitForSelector(selector, { timeout: 10000 }).then(() => true, () => false);
      if (!found) { problems++; console.log('BAD page      ' + name + ': nothing matching ' + selector); }
      else console.log('ok  page      ' + name);
      if (screenshotFolder) await page.screenshot({ path: path.join(screenshotFolder, 'clab-' + name + '.png'), fullPage: false });
    }
    await page.goto('http://127.0.0.1:8765/clab/#/playground');
    await page.waitForFunction(() => document.querySelector('#compiler-status')?.classList.contains('ready'), null, { timeout: 60000 });
    await page.click('[data-action="run"]');
    await page.waitForFunction(() => /Hello|Ada/.test(document.querySelector('.output')?.textContent || ''), null, { timeout: 20000 }).then(
      () => console.log('ok  playground run'),
      async () => { problems++; console.log('BAD playground run: ' + (await page.textContent('.output').catch(() => '?'))); });
    if (screenshotFolder) await page.screenshot({ path: path.join(screenshotFolder, 'clab-playground-run.png') });
  }
  for (const error of consoleErrors) { problems++; console.log('BAD console: ' + error); }
  console.log(problems + ' problem(s)');
  await browser.close();
})();
