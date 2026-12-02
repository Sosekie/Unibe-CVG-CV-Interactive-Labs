'use client';

import { useEffect, useRef, useState } from 'react';

export type QuizTask = {
  title: string;
  instructions: string;
  startingCode: string;
  startingLine: string;
  solution: string;
  check: string;
  hint: string;
};

type Pending = { index: number; mode: 'Run' | 'Check'; code: string; check?: string };
type Result = { mode: Pending['mode']; output: string; error?: string; failed?: boolean };
type WorkerMessage = { type: 'ready' } | { type: 'load-error'; error: string } |
  ({ type: 'result' } & Omit<Result, 'mode'>);
const workerUrl = (process.env.LABS_BASE_PATH ?? '').replace(/\/$/, '') + '/python-quiz-worker.js';

export function CodeQuiz({ tasks }: { tasks: readonly QuizTask[] }) {
  const [code, setCode] = useState(() => tasks.map((task) => task.startingCode));
  const [solutions, setSolutions] = useState<Record<number, boolean>>({});
  const [results, setResults] = useState<Record<number, Result>>({});
  const [running, setRunning] = useState<{ index: number; label: string }>();
  const worker = useRef<Worker | null>(null);
  const pending = useRef<Pending | null>(null);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    window.clearTimeout(timeout.current);
    worker.current?.terminate();
    pending.current = null;
    worker.current = null;
  }, []);

  function finish(result: Omit<Result, 'mode'>) {
    window.clearTimeout(timeout.current);
    const request = pending.current;
    if (!request) return;
    pending.current = null;
    setResults((previous) => ({ ...previous, [request.index]: { ...result, mode: request.mode } }));
    setRunning(undefined);
  }

  function stop(error: string) {
    worker.current?.terminate();
    worker.current = null;
    finish({ output: '', error, failed: true });
  }

  function execute(active: Worker) {
    const request = pending.current;
    if (!request) return;
    window.clearTimeout(timeout.current);
    setRunning({ index: request.index, label: request.mode === 'Run' ? 'Running Python…' : 'Checking your code…' });
    timeout.current = window.setTimeout(() => stop('Python stopped after 10 seconds.'), 10000);
    active.postMessage({ type: 'run', code: request.code, check: request.check });
  }

  function submit(index: number, mode: Pending['mode']) {
    if (pending.current) return;
    pending.current = { index, mode, code: code[index], check: mode === 'Check' ? tasks[index].check : undefined };
    setResults((previous) => {
      const next = { ...previous };
      delete next[index];
      return next;
    });
    if (worker.current) {
      execute(worker.current);
      return;
    }
    setRunning({ index, label: 'Loading Python and NumPy…' });
    try {
      const active = new Worker(workerUrl, { type: 'module' });
      worker.current = active;
      active.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
        if (worker.current !== active) return;
        if (data.type === 'ready') execute(active);
        if (data.type === 'result') finish(data);
        if (data.type === 'load-error') stop('Could not load Python and NumPy. ' + data.error);
      };
      active.onerror = (event) => {
        event.preventDefault();
        if (worker.current === active) stop('The Python worker stopped. ' + (event.message || 'Try again.'));
      };
      timeout.current = window.setTimeout(() => stop('Python took too long to load. Try again.'), 60000);
      active.postMessage({ type: 'load' });
    } catch (error) {
      stop(String(error));
    }
  }

  return (
    <section className="python-quiz" aria-label="Python coding quiz">
      <div className="code-heading">
        <h3>Python coding quiz</h3>
        <p>Edit the code, then use Run to see its output or Check to test your answer.</p>
      </div>
      {tasks.map((task, index) => {
        const result = results[index];
        const busy = running?.index === index;
        return (
          <article className="python-quiz-task" key={task.title} aria-label={task.title}>
            <h4>{task.title}</h4>
            <p>{task.instructions}</p>
            <textarea
              aria-label={task.title + ' code'}
              value={code[index]}
              rows={Math.max(5, Math.min(12, task.startingCode.split('\n').length + 1))}
              onChange={(event) => {
                const edited = event.target.value;
                setCode((previous) => previous.map((item, position) => position === index ? edited : item));
                setResults((previous) => {
                  const next = { ...previous };
                  delete next[index];
                  return next;
                });
              }}
              readOnly={busy}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap="off"
            />
            <div className="python-actions">
              <button type="button" disabled={!!running} onClick={() => submit(index, 'Run')}>Run</button>
              <button type="button" className="python-primary" disabled={!!running} onClick={() => submit(index, 'Check')}>Check</button>
              <button type="button" aria-expanded={!!solutions[index]} onClick={() => setSolutions((previous) => ({ ...previous, [index]: !previous[index] }))}>
                {solutions[index] ? 'Hide solution' : 'Show solution'}
              </button>
            </div>
            {solutions[index] && <pre className="python-reference"><code>{task.solution}</code></pre>}
            <div className="python-feedback" aria-live="polite">
              {busy && <p>{running.label}</p>}
              {result?.mode === 'Check' && (
                <p className={result.failed ? 'python-fail' : 'python-pass'}>
                  <strong>{result.failed ? 'Check failed.' : 'Check passed.'}</strong>{result.failed && ' ' + task.hint}
                </p>
              )}
              {result && <pre className={result.error ? 'python-fail' : ''}>{[result.output.trimEnd(), result.error].filter(Boolean).join('\n') || 'No output.'}</pre>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
