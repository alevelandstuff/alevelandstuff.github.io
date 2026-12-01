/*
 * C# Lab — compiler worker.
 * Runs the .NET WebAssembly runtime and the Roslyn C# compiler off the main thread,
 * so the page stays responsive and a runaway program can be stopped by terminating this worker.
 *
 * Messages in:  {type:'load'} | {type:'run', id, code, tests, mode:'program'|'tests', stdin}
 * Messages out: {type:'status', text} | {type:'ready'} | {type:'fatal', message}
 *               {type:'compiled', id, result:{success, diagnostics}} | {type:'done', id, result:{output, exception, tests}}
 */
import { dotnet } from './runtime/_framework/dotnet.js';

const runtimeBase = new URL('./runtime/', import.meta.url);
const REFERENCE_ASSEMBLIES = [
  'System.Runtime', 'System.Console', 'System.Collections', 'System.Collections.Concurrent', 'System.Linq',
  'System.Text.RegularExpressions', 'System.Runtime.Numerics', 'System.Memory', 'System.Threading',
  'System.Threading.Tasks', 'System.Runtime.Extensions'
];

/* The big runtime files are stored gzipped; the browser unpacks them as they download. */
async function gunzipped(url, contentType) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not download ' + url + ' (' + response.status + ')');
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': contentType } });
}

let runnerPromise = null;
function loadRunner() {
  runnerPromise ||= (async () => {
    postMessage({ type: 'status', text: 'Downloading the C# compiler…' });
    const runtime = await dotnet
      .withConfig({ disableIntegrityCheck: true })
      .withResourceLoader((type, name, defaultUri) => {
        if (type === 'dotnetwasm') return gunzipped(defaultUri + '.gz', 'application/wasm');
        if (type === 'assembly' || type === 'pdb') return gunzipped(defaultUri + '.gz', 'application/octet-stream');
        return defaultUri;
      })
      .create();
    const exports = await runtime.getAssemblyExports(runtime.getConfig().mainAssemblyName);
    postMessage({ type: 'status', text: 'Preparing the compiler…' });
    await Promise.all(REFERENCE_ASSEMBLIES.map(async name => {
      const response = await gunzipped(new URL('refs/' + name + '.dll.gz', runtimeBase), 'application/octet-stream');
      exports.Runner.AddReference(name + '.dll', new Uint8Array(await response.arrayBuffer()));
    }));
    // Warm up Roslyn so the learner's first real compile is quicker.
    exports.Runner.Compile('System.Console.WriteLine(1);', '', 'program');
    return exports.Runner;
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
      const compiled = JSON.parse(runner.Compile(data.code, data.tests || '', data.mode));
      postMessage({ type: 'compiled', id: data.id, result: compiled });
      if (!compiled.success) return;
      const result = JSON.parse(await runner.Execute(data.stdin || '', !!data.visibleOnly));
      postMessage({ type: 'done', id: data.id, result });
    }
  } catch (error) {
    postMessage({ type: 'fatal', id: data.id, message: String(error && error.message || error) });
  }
};
