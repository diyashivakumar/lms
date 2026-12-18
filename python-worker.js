let runtime;

async function initialize() {
  if (!runtime) {
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
    runtime = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' });
  }
  return runtime;
}

self.onmessage = async ({ data }) => {
  try {
    const py = await initialize();
    self.postMessage({ type: 'ready' });
    const results = [];
    for (const test of data.tests) {
      py.globals.set('_lms_source', data.code);
      py.globals.set('_lms_input', String(test.input ?? '') + '\n');
      const result = await py.runPythonAsync(`
import sys, io, json, traceback, contextlib
_out = io.StringIO()
_oldin = sys.stdin
_err = None
try:
    sys.stdin = io.StringIO(_lms_input)
    with contextlib.redirect_stdout(_out):
        exec(compile(_lms_source, '/box/submission/file0.code', 'exec'), {'__name__': '__main__'})
except BaseException:
    _err = traceback.format_exc()
finally:
    sys.stdin = _oldin
json.dumps({'output': _out.getvalue(), 'error': _err})
`);
      results.push(JSON.parse(result));
    }
    self.postMessage({ type: 'result', results });
  } catch (error) {
    self.postMessage({ type: 'error', message: String(error) });
  }
};
