'use client';

import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, FastForward, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Replays a Python example recorded by scripts/trace_python.py: each step is a
// line that ran, the variables after it and the output printed so far.
export type CodeTrace = {
  source: string[];
  steps: { line: number; variables: Record<string, { value: string; type: string }>; output: string }[];
};

export function CodeWalkthrough({ trace, fileName }: { trace: CodeTrace; fileName: string }) {
  const [step, setStep] = useState(-1);
  const [copied, setCopied] = useState(false);
  const current = step >= 0 ? trace.steps[step] : null;
  const previous = step > 0 ? trace.steps[step - 1].variables : {};
  const variables = Object.entries(current?.variables ?? {});
  const last = trace.steps.length - 1;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(trace.source.join('\n') + '\n');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="code-walkthrough">
      <div className="code-pane glass-panel">
        <div className="diagram-toolbar"><span>{fileName}</span><button type="button" className="code-copy" onClick={copy}>{copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy code</>}</button></div>
        <ol className="code-lines" aria-label="Python code">
          {trace.source.map((text, index) => {
            const number = index + 1;
            const active = current?.line === number;
            return <li key={number} className={active ? 'active' : ''} aria-current={active ? 'step' : undefined}><span className="code-number">{number}</span><code>{text || ' '}</code></li>;
          })}
        </ol>
        <div className="code-controls">
          <Button type="button" variant="outline" onClick={() => setStep(-1)} disabled={step < 0}><RotateCcw size={14} /> Restart</Button>
          <Button type="button" variant="outline" onClick={() => setStep(step - 1)} disabled={step < 0}><ChevronLeft size={14} /> Back</Button>
          <Button type="button" onClick={() => setStep(step + 1)} disabled={step >= last}>Next line <ChevronRight size={14} /></Button>
          <Button type="button" variant="outline" onClick={() => setStep(last)} disabled={step >= last}><FastForward size={14} /> Run to end</Button>
          <output className="code-progress" aria-live="polite">{current ? `Step ${step + 1} of ${trace.steps.length} · line ${current.line} ran` : 'Press Next line to run the first line.'}</output>
        </div>
      </div>
      <div className="code-state glass-panel">
        <div className="diagram-toolbar"><span>VARIABLES AFTER THIS LINE</span><span>{variables.length} defined</span></div>
        {variables.length ? (
          <table className="code-variables">
            <thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>
            <tbody>{variables.map(([name, entry]) => {
              const changed = previous[name]?.value !== entry.value;
              return <tr key={name} className={changed ? 'changed' : ''}><th scope="row">{name}<small>{entry.type}</small></th><td><pre>{entry.value}</pre>{changed ? <span className="code-badge">{previous[name] ? 'changed' : 'new'}</span> : null}</td></tr>;
            })}</tbody>
          </table>
        ) : <p className="code-empty">No variables yet.</p>}
        <div className="diagram-toolbar code-output-title"><span>OUTPUT</span></div>
        <pre className="code-output">{current?.output || '(nothing printed yet)'}</pre>
      </div>
    </div>
  );
}
