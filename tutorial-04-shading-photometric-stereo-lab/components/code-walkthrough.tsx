'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Plot = { values: (number | null)[] } & (
  { kind: 'line' } | { kind: 'image' | 'rgb'; width: number; height: number; channel?: number }
);
type Variable = { value: string; type: string };
type PlotOptions = {
  title: string;
  range?: readonly [number, number];
  xy?: {
    xLabel: string;
    yLabel: string;
    yDown?: boolean;
    series: readonly { label: string; column: number; mode: 'points' | 'line' }[];
  };
};

export type CodeTrace = {
  source: string[];
  steps: {
    line: number;
    variables: Record<string, Variable>;
    changed: string[];
    plots: Record<string, Plot>;
    output: string;
  }[];
};

export type WalkthroughExample = {
  label: string;
  description: string;
  fileName: string;
  trace: CodeTrace;
  plots?: Readonly<Record<string, PlotOptions>>;
};

function PlotImage({ plot, range, label }: {
  plot: Exclude<Plot, { kind: 'line' }>;
  range?: PlotOptions['range'];
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const image = context.createImageData(plot.width, plot.height);
    const rgb = plot.kind === 'rgb';
    const finite = plot.values.filter((value): value is number => value !== null);
    const low = range?.[0] ?? (rgb ? Math.min(0, ...finite) : Math.min(...finite));
    const high = range?.[1] ?? (rgb ? Math.max(1, ...finite) : Math.max(...finite));
    for (let pixel = 0; pixel < plot.width * plot.height; pixel += 1) {
      const index = pixel * (rgb ? 3 : 1);
      for (let channel = 0; channel < 3; channel += 1) {
        const value = plot.values[index + (rgb ? channel : 0)];
        image.data[4 * pixel + channel] = value === null ? 0 : 255 * (value - low) / (high - low || 1);
      }
      image.data[4 * pixel + 3] = 255;
    }
    context.putImageData(image, 0, 0);
  }, [plot, range]);
  return <canvas ref={canvas} width={plot.width} height={plot.height} aria-label={label} />;
}

const plotColors = ['#16799f', '#a85318', '#44854d'];
const shortNumber = (value: number) => Number(value.toPrecision(3)).toString();

function PlotGraph({ plot, xy, label }: { plot: Plot; xy?: PlotOptions['xy']; label: string }) {
  const width = plot.kind === 'line' ? 1 : plot.width;
  const count = plot.kind === 'line' ? plot.values.length : plot.height;
  const series = (xy?.series ?? [{ label: 'Array values', column: 0, mode: 'line' }]).map((item) => ({
    ...item,
    points: Array.from({ length: count }, (_, row) => ({
      x: xy ? plot.values[row * width] : row,
      y: plot.values[row * width + item.column],
    })),
  }));
  const points = series.flatMap((item) => item.points);
  const xs = points.flatMap(({ x }) => x === null ? [] : [x]);
  const ys = points.flatMap(({ y }) => y === null ? [] : [y]);
  if (!xs.length || !ys.length) return <p>No finite points to plot.</p>;
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const fraction = (value: number, min: number, max: number) => max === min ? 0.5 : (value - min) / (max - min);
  const xAt = (x: number) => 44 + 250 * fraction(x, xMin, xMax);
  const yAt = (y: number) => 13 + 104 * (xy?.yDown ? fraction(y, yMin, yMax) : 1 - fraction(y, yMin, yMax));

  return (
    <>
      <svg viewBox="0 0 310 153" aria-label={label}>
        <path d="M44 13V117H294M44 65H294M44 13H294" className="python-axes" />
        <text x="39" y="17" textAnchor="end">{shortNumber(xy?.yDown ? yMin : yMax)}</text>
        <text x="39" y="119" textAnchor="end">{shortNumber(xy?.yDown ? yMax : yMin)}</text>
        <text x="44" y="132" textAnchor="start">{shortNumber(xMin)}</text>
        <text x="294" y="132" textAnchor="end">{shortNumber(xMax)}</text>
        <text x="169" y="149" textAnchor="middle">{xy?.xLabel ?? 'Sample index'}</text>
        {xy && <text x="11" y="65" transform="rotate(-90 11 65)" textAnchor="middle">{xy.yLabel}</text>}
        {series.map((item, index) => {
          const color = plotColors[index % plotColors.length];
          if (item.mode === 'points') return item.points.map(({ x, y }, row) =>
            x === null || y === null ? null : <circle key={item.label + row} cx={xAt(x)} cy={yAt(y)} r="3" fill={color} />);
          let path = '';
          let start = true;
          for (const { x, y } of item.points) {
            if (x === null || y === null) {
              start = true;
              continue;
            }
            path += (start ? 'M' : 'L') + xAt(x) + ' ' + yAt(y);
            start = false;
          }
          return <path key={item.label} d={path} fill="none" stroke={color} strokeWidth="2" />;
        })}
      </svg>
      {series.length > 1 && (
        <ul className="python-legend">
          {series.map((item, index) => <li key={item.label}><i style={{ background: plotColors[index % plotColors.length] }} />{item.label}</li>)}
        </ul>
      )}
    </>
  );
}

function nextPlots(previous: Record<string, Plot>, current: CodeTrace['steps'][number]) {
  const visible: Record<string, Plot> = { ...current.plots };
  for (const [name, plot] of Object.entries(previous)) {
    if (name in current.variables && !current.changed.includes(name)) visible[name] = plot;
  }
  return visible;
}

export function CodeWalkthrough({ example }: { example: WalkthroughExample }) {
  const { trace, fileName, plots: options } = example;
  const [step, setStep] = useState(-1);
  const [copied, setCopied] = useState(false);
  const current = trace.steps[step];
  const previous = trace.steps[step - 1]?.variables ?? {};
  const variables = Object.entries(current?.variables ?? {});
  const last = trace.steps.length - 1;
  const plots = useMemo(() => {
    const history: Record<string, Plot>[] = [];
    for (const state of trace.steps) history.push(nextPlots(history.at(-1) ?? {}, state));
    return history;
  }, [trace.steps]);
  const visiblePlots = Object.entries(plots[step] ?? {}).filter(([name, plot]) =>
    options?.[name] || plot.kind === 'line' || plot.values.length >= 20);
  const featured = visiblePlots.filter(([name]) => options?.[name]);
  const extra = visiblePlots.filter(([name]) => !options?.[name]);
  const primary = featured.length ? [...featured, ...extra.filter(([name]) => current?.changed.includes(name))] : extra;
  const secondary = featured.length ? extra.filter(([name]) => !current?.changed.includes(name)) : [];

  async function copy() {
    try {
      await navigator.clipboard.writeText(trace.source.join('\n') + '\n');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  function renderPlot([name, plot]: [string, Plot]) {
    const settings = options?.[name];
    const title = settings?.title ?? name + (plot.kind !== 'line' && plot.channel !== undefined ? ' (channel 0)' : '');
    return (
      <figure key={name} className={plot.kind === 'line' || settings?.xy ? 'python-plot python-graph' : 'python-plot'}>
        <figcaption>{title} {settings && <code>{name}</code>}</figcaption>
        {plot.kind === 'line' || settings?.xy
          ? <PlotGraph plot={plot} xy={settings?.xy} label={title} />
          : <PlotImage plot={plot} range={settings?.range} label={title} />}
      </figure>
    );
  }

  return (
    <div className="code-walkthrough">
      <div className="code-pane">
        <div className="python-toolbar"><span>{fileName}</span><button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button></div>
        <ol className="code-lines" aria-label="Python code">
          {trace.source.map((line, index) => {
            const active = current?.line === index + 1;
            return (
              <li key={index} className={active ? 'active' : ''} aria-current={active ? 'step' : undefined}>
                <span className="code-number" aria-hidden="true">{index + 1}</span><code>{line || ' '}</code>
              </li>
            );
          })}
        </ol>
        <div className="code-controls">
          <button type="button" onClick={() => setStep(-1)} disabled={step < 0}>Restart</button>
          <button type="button" onClick={() => setStep(step - 1)} disabled={step < 0}>Back</button>
          <button type="button" className="python-primary" onClick={() => setStep(step + 1)} disabled={step >= last}>Next line</button>
          <button type="button" onClick={() => setStep(last)} disabled={step >= last}>Run to end</button>
          <output className="code-progress" aria-live="polite">
            {current ? 'Step ' + (step + 1) + ' of ' + trace.steps.length + ' · line ' + current.line + ' ran' : 'Press Next line to start.'}
          </output>
        </div>
        <div className="python-toolbar"><span>Printed output</span></div>
        <pre className="code-output">{current?.output || '(nothing printed yet)'}</pre>
      </div>
      <div className="code-state">
        <div className="python-toolbar"><span>Variables after this line</span><span>{variables.length} defined</span></div>
        {primary.length > 0 && <div className="python-plots" aria-label="Variable plots">{primary.map(renderPlot)}</div>}
        {secondary.length > 0 && (
          <details className="python-more-plots">
            <summary>Other array plots ({secondary.length})</summary>
            <div className="python-plots">{secondary.map(renderPlot)}</div>
          </details>
        )}
        {variables.length ? (
          <table className="code-variables">
            <thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead>
            <tbody>{variables.map(([name, entry]) => {
              const changed = current.changed.includes(name);
              return (
                <tr key={name} className={changed ? 'changed' : ''}>
                  <th scope="row">{name}<small>{entry.type}</small></th>
                  <td><pre>{entry.value}</pre>{changed && <span className="code-badge">{previous[name] ? 'changed' : 'new'}</span>}</td>
                </tr>
              );
            })}</tbody>
          </table>
        ) : <p className="code-empty">No variables yet.</p>}
      </div>
    </div>
  );
}

export function PythonWalkthroughs({ examples }: { examples: readonly WalkthroughExample[] }) {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  return (
    <section className="code-section" aria-label="Python walkthrough">
      <div className="code-heading"><h3>Python walkthrough</h3></div>
      {examples.length > 1 && (
        <fieldset className="python-actions python-examples" aria-label="Choose a Python example">
          {examples.map((item, index) => (
            <button type="button" key={item.fileName} aria-pressed={index === selected} onClick={() => setSelected(index)}>
              {item.label}
            </button>
          ))}
        </fieldset>
      )}
      <p className="python-description">{example.description}</p>
      <CodeWalkthrough key={example.fileName} example={example} />
    </section>
  );
}
