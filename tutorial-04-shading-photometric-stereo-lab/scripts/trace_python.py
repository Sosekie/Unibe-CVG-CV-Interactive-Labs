"""Run a short Python example and record each executed line for the code walkthrough.

    python scripts/trace_python.py python/photometric_stereo.py lib/code-walkthroughs/photometric-stereo.json

Each step holds the line that was just executed, the variables after it, and the
output printed so far. The page only replays this file, so rerun the script after
changing the example.
"""
import contextlib
import io
import json
import sys
import types
from pathlib import Path

import numpy as np


def number(x):
    text = f'{x:.3f}'.rstrip('0').rstrip('.')
    return '0' if text == '-0' else text


def describe(value):
    if isinstance(value, np.ndarray):
        text = np.array2string(value, separator=', ', formatter={'float_kind': number})
        return {'value': text, 'type': f'array {value.shape}'}
    if isinstance(value, (float, np.floating)):
        return {'value': number(float(value)), 'type': 'float'}
    return {'value': repr(value), 'type': type(value).__name__}


def snapshot(frame_locals):
    return {name: describe(value) for name, value in frame_locals.items()
            if not name.startswith('__') and not isinstance(value, types.ModuleType)}


def trace(source_path: Path):
    source = source_path.read_text(encoding='utf-8')
    code = compile(source, '<example>', 'exec')
    output = io.StringIO()
    events = []  # (line about to run, variables before it, output before it)
    scope = {'__name__': '__main__'}

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<example>':
            return None
        if event == 'line':
            events.append((frame.f_lineno, snapshot(frame.f_locals), output.getvalue()))
        return tracer

    with contextlib.redirect_stdout(output):
        sys.settrace(tracer)
        try:
            exec(code, scope)
        finally:
            sys.settrace(None)
    final = (snapshot(scope), output.getvalue())
    steps = []
    for index, (line, _, _) in enumerate(events):
        variables, printed = (events[index + 1][1], events[index + 1][2]) if index + 1 < len(events) else final
        steps.append({'line': line, 'variables': variables, 'output': printed})
    return {'source': source.rstrip('\n').split('\n'), 'steps': steps}


if __name__ == '__main__':
    result = trace(Path(sys.argv[1]))
    Path(sys.argv[2]).write_text(json.dumps(result, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(result["steps"])} steps written to {sys.argv[2]}')
