/*
 * C Lab — compiler worker.
 * Compiles C to JavaScript with C Lab's own compiler (./compiler) and runs it off the main thread,
 * so the page stays responsive and a runaway program can be stopped by terminating this worker.
 *
 * Messages in:  {type:'load'} | {type:'run', id, code, tests, mode:'program'|'tests'|'programTests', stdin, visibleOnly}
 * Messages out: {type:'status', text} | {type:'ready'} | {type:'fatal', id?, message}
 *               {type:'compiled', id, result:{success, diagnostics}} | {type:'done', id, result}
 */
const VERSION = '1';
importScripts(...['lexer', 'parser', 'codegen', 'runtime'].map(name => './compiler/' + name + '.js?v=' + VERSION));

const LIMITS = { program: 5000, tests: 6000, programTests: 8000 };

self.onmessage = ({ data }) => {
  try {
    if (data.type === 'load') { postMessage({ type: 'ready' }); return; }
    if (data.type !== 'run') return;
    const testsMode = data.mode === 'tests';
    const compiled = CLab.compile(data.code, { mode: testsMode ? 'tests' : 'program', tests: testsMode ? data.tests : '' });
    postMessage({ type: 'compiled', id: data.id, result: { success: compiled.success, diagnostics: compiled.diagnostics } });
    if (!compiled.success) return;
    const result = CLab.run(compiled.program, {
      mode: data.mode,
      stdin: data.stdin || '',
      tests: data.mode === 'programTests' ? data.tests : undefined,
      files: data.files,
      visibleOnly: !!data.visibleOnly,
      timeLimitMs: LIMITS[data.mode] || 5000
    });
    postMessage({ type: 'done', id: data.id, result });
  } catch (error) {
    postMessage({ type: 'fatal', id: data.id, message: String(error && error.message || error) });
  }
};
