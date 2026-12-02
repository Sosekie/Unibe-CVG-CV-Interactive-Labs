/* global self */
const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let runtime;
let output = '';

function capture(text) {
  const remaining = 16000 - output.length;
  if (remaining > 0) output += (text + '\n').slice(0, remaining);
}

async function initialize() {
  const { loadPyodide } = await import(indexURL + 'pyodide.mjs');
  runtime = await loadPyodide({ indexURL });
  await runtime.loadPackage('numpy', { messageCallback: () => {}, errorCallback: () => {} });
  runtime.setStdout({ batched: capture });
  runtime.setStderr({ batched: capture });
}

self.onmessage = async ({ data }) => {
  if (data.type === 'load') {
    try {
      await initialize();
      self.postMessage({ type: 'ready' });
    } catch (error) {
      self.postMessage({ type: 'load-error', error: String(error) });
    }
    return;
  }

  output = '';
  const globals = runtime.runPython('dict(__name__="__main__")');
  const inputs = runtime.runPython('dict()');
  let stage = 'code';
  try {
    inputs.set('student_code', data.code);
    inputs.set('student_globals', globals);
    runtime.runPython('exec(compile(student_code, "<your code>", "exec"), student_globals)', { globals: inputs });
    if (data.check !== undefined) {
      stage = 'check';
      inputs.set('check_code', data.check);
      runtime.runPython('exec(compile(check_code, "<checks>", "exec"), student_globals)', { globals: inputs });
    }
    self.postMessage({ type: 'result', output });
  } catch (error) {
    self.postMessage({ type: 'result', output, error: stage === 'code' ? String(error) : '', failed: true });
  } finally {
    inputs.destroy();
    globals.destroy();
  }
};
