"""Record a top-level NumPy example for replay.

    python scripts/trace_python.py python/example.py lib/code-walkthroughs/example.json

Use "-" as the output path to print JSON instead.
"""
import contextlib
import hashlib
import io
import json
import sys
import types
from pathlib import Path

import numpy as np


def number(value):
    text = f'{value:.3f}'.rstrip('0').rstrip('.')
    return '0' if text == '-0' else text


def sample_indices(size, limit):
    return np.linspace(0, size - 1, min(size, limit), dtype=int)


def plot_data(value):
    if value.size == 0 or value.dtype.kind not in 'biuf':
        return None
    if value.ndim == 1 and value.size >= 20:
        pixels = value[sample_indices(value.size, 256)]
        plot = {'kind': 'line'}
    elif value.ndim in (2, 3):
        pixels = value[np.ix_(sample_indices(value.shape[0], 64),
                              sample_indices(value.shape[1], 64))]
        plot = {'kind': 'image', 'width': pixels.shape[1], 'height': pixels.shape[0]}
        if value.ndim == 3:
            if value.shape[2] == 3:
                plot['kind'] = 'rgb'
            else:
                pixels = pixels[..., 0]
                plot['channel'] = 0
    else:
        return None
    values = np.round(pixels.astype(float), 3).ravel().tolist()
    plot['values'] = [0.0 if item == 0 else item if np.isfinite(item) else None for item in values]
    return plot


def describe(value):
    if isinstance(value, np.ndarray):
        array_type = f'array {value.shape} · {value.dtype}'
        if value.ndim == 3 or value.size >= 20:
            finite = value[np.isfinite(value)] if value.dtype.kind in 'biuf' else []
            text = f'Min {number(finite.min())} · Max {number(finite.max())}' if len(finite) else 'No finite values'
        else:
            text = np.array2string(value, separator=', ', formatter={'float_kind': number})
        return {'value': text, 'type': array_type}
    if isinstance(value, (float, np.floating)):
        return {'value': number(value), 'type': 'float'}
    return {'value': repr(value), 'type': type(value).__name__}


def signature(value):
    if isinstance(value, np.ndarray) and not value.dtype.hasobject:
        return value.shape, value.dtype, hashlib.blake2b(value.tobytes(), digest_size=16).digest()
    return type(value), repr(value)


def trace(source_path):
    source = source_path.read_text(encoding='utf-8')
    code = compile(source, str(source_path), 'exec')
    output = io.StringIO()
    scope = {'__name__': '__main__'}
    steps = []
    previous = {}
    previous_line = None

    def record(line):
        variables, changed, plots, current = {}, [], {}, {}
        for name, value in scope.items():
            if name.startswith('__') or isinstance(value, types.ModuleType) or callable(value):
                continue
            current[name] = signature(value)
            if name in previous and current[name] == previous[name]:
                variables[name] = steps[-1]['variables'][name]
                continue
            changed.append(name)
            variables[name] = describe(value)
            if isinstance(value, np.ndarray):
                plot = plot_data(value)
                if plot is not None:
                    plots[name] = plot
        steps.append({'line': line, 'variables': variables, 'changed': changed,
                      'plots': plots, 'output': output.getvalue()})
        previous.clear()
        previous.update(current)

    def tracer(frame, event, arg):
        nonlocal previous_line
        if frame.f_code is not code:
            return None
        if event == 'line':
            if previous_line is not None:
                record(previous_line)
            previous_line = frame.f_lineno
        elif event == 'return' and previous_line is not None:
            record(previous_line)
        return tracer

    with contextlib.redirect_stdout(output):
        old_tracer = sys.gettrace()
        sys.settrace(tracer)
        try:
            exec(code, scope)
        finally:
            sys.settrace(old_tracer)
    return {'source': source.rstrip('\n').split('\n'), 'steps': steps}


if __name__ == '__main__':
    result = trace(Path(sys.argv[1]))
    encoded = json.dumps(result, ensure_ascii=True, separators=(',', ':'))
    if sys.argv[2] == '-':
        print(encoded)
    else:
        Path(sys.argv[2]).write_text(encoded + '\n', encoding='utf-8')
        print(f'{len(result["steps"])} steps written to {sys.argv[2]}')
