import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const python = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
const env = { ...process.env, PYTHONUTF8: '1' };
let initialized = false;

function runPython(args, input) {
  if (!initialized) {
    const numpy = spawnSync(python, ['-c', 'import numpy'], { cwd, env, encoding: 'utf8' });
    if (numpy.status !== 0) {
      if (numpy.error) throw numpy.error;
      if (process.env.GITHUB_ACTIONS !== 'true') {
        assert.fail('NumPy is required for the Python walkthrough tests. ' + numpy.stderr);
      }
      // The Pages job runs npm test on a clean runner. Keep its Python packages
      // in a temporary directory and use the developer's NumPy locally.
      const packages = mkdtempSync(join(tmpdir(), 'cv-tutorial-numpy-'));
      process.once('exit', () => rmSync(packages, { recursive: true, force: true }));
      execFileSync(python, ['-m', 'pip', 'install', '--target', packages, 'numpy>=1.26,<3'], {
        cwd, env, stdio: 'ignore', timeout: 120000,
      });
      env.PYTHONPATH = [packages, env.PYTHONPATH].filter(Boolean).join(delimiter);
    }
    initialized = true;
  }
  return execFileSync(python, args, { cwd, env, input, encoding: 'utf8', timeout: 10000 });
}

export function checkTrace(pythonFile, traceFile) {
  const sourceTrace = readFileSync(new URL('../lib/code-walkthroughs/' + traceFile, import.meta.url), 'utf8');
  assert.ok(Buffer.byteLength(sourceTrace) < 300000, 'Walkthrough trace exceeds 300 kB');
  const expected = JSON.parse(sourceTrace);
  const recorded = JSON.parse(runPython(['scripts/trace_python.py', 'python/' + pythonFile, '-']));
  assert.deepEqual(recorded, expected, 'Regenerate the recorded walkthrough after editing the Python example');
  return expected.steps.at(-1);
}

export function checkQuiz(tasks) {
  assert.equal(tasks.length, 3);
  assert.ok(tasks.every((task) => task.startingCode.split('\n').filter((line) => line === task.startingLine).length === 1));
  runPython(['-c', [
    'import contextlib, io, json, sys',
    '',
    'def execute(code, checks):',
    '    scope = {"__name__": "__main__"}',
    '    with contextlib.redirect_stdout(io.StringIO()):',
    '        exec(code, scope)',
    '        exec(checks, scope)',
    '',
    'for task in json.load(sys.stdin):',
    '    starter = task["startingCode"]',
    '    reference = starter.replace(task["startingLine"], task["solution"], 1)',
    '    try:',
    '        execute(reference, task["check"])',
    '    except Exception as error:',
    '        raise AssertionError("Reference failed: " + task["title"]) from error',
    '    try:',
    '        execute(starter, task["check"])',
    '    except Exception:',
    '        continue',
    '    raise AssertionError("Starter passed: " + task["title"])',
  ].join('\n')], JSON.stringify(tasks));
}
