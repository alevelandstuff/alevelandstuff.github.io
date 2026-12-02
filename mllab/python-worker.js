/*
 * ML Lab — Python worker.
 * Runs Python (Pyodide, self-hosted in ./runtime) with NumPy and the course's own `lab` package off the
 * main thread, so the page stays responsive and a runaway program can be stopped by terminating this worker.
 *
 * Messages in:  {type:'load'} | {type:'run', id, code, tests, mode:'program'|'tests', stdin, visibleOnly}
 * Messages out: {type:'status', text} | {type:'ready'} | {type:'fatal', id?, message}
 *               {type:'started', id} | {type:'stdout', id, text, kind} | {type:'media', id, media}
 *               {type:'done', id, result:{error, tests, printed}}
 */
const RUNTIME = new URL('./runtime/', import.meta.url).href;
const PY_BASE = new URL('./py/lab/', import.meta.url).href;
const LAB_FILES = ['__init__.py', '_io.py', '_runner.py', 'testkit.py', 'show.py', 'data.py', 'nn.py'];
const VERSION = '1';

/* The WebAssembly file is stored gzipped; unpack it as it downloads. */
const realFetch = self.fetch.bind(self);
self.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (url.endsWith('pyodide.asm.wasm')) {
    const response = await realFetch(url + '.gz');
    if (!response.ok) throw new Error('Could not download Python (' + response.status + ')');
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': 'application/wasm' } });
  }
  return realFetch(input, init);
};

let currentJob = null;
let runnerPromise = null;

function loadRunner() {
  runnerPromise ||= (async () => {
    postMessage({ type: 'status', text: 'Downloading Python…' });
    const { loadPyodide } = await import('./runtime/pyodide.mjs');
    const pyodide = await loadPyodide({ indexURL: RUNTIME, stdout: () => {}, stderr: () => {} });
    postMessage({ type: 'status', text: 'Loading NumPy…' });
    await pyodide.loadPackage('numpy', { messageCallback: () => {}, errorCallback: () => {} });
    pyodide.registerJsModule('lab_js', {
      write: (text, kind) => postMessage({ type: 'stdout', id: currentJob, text, kind }),
      media: json => postMessage({ type: 'media', id: currentJob, media: JSON.parse(json) })
    });
    postMessage({ type: 'status', text: 'Preparing the lab…' });
    pyodide.FS.mkdirTree('/home/pyodide/lab');
    await Promise.all(LAB_FILES.map(async name => {
      const response = await realFetch(PY_BASE + name + '?v=' + VERSION);
      if (!response.ok) throw new Error('Could not download ' + name);
      pyodide.FS.writeFile('/home/pyodide/lab/' + name, await response.text());
    }));
    pyodide.runPython("import sys\nif '/home/pyodide' not in sys.path: sys.path.insert(0, '/home/pyodide')\nimport numpy, lab, lab._runner");
    return pyodide.pyimport('lab._runner');
  })();
  return runnerPromise;
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      await loadRunner();
      postMessage({ type: 'ready' });
      return;
    }
    if (data.type === 'run') {
      const runner = await loadRunner();
      currentJob = data.id;
      postMessage({ type: 'started', id: data.id });
      // undefined becomes None in Python (null would become pyodide's jsnull).
      const json = runner.run(data.code, data.tests || undefined, data.mode, data.stdin || '', !!data.visibleOnly);
      const result = JSON.parse(json);
      if (result.fatal) postMessage({ type: 'fatal', id: data.id, message: result.fatal });
      else postMessage({ type: 'done', id: data.id, result });
    }
  } catch (error) {
    postMessage({ type: 'fatal', id: data.id, message: String(error && error.message || error) });
  }
};
