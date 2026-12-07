import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = (path, encoding) => readFileSync(new URL(path, import.meta.url), encoding);

test('the four lab panels render and the MAP exercises match their worked answers', () => {
  const nodes = new Map();
  const document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, { addEventListener() {}, setAttribute() {} });
      return nodes.get(id);
    },
    querySelectorAll() { return []; },
  };
  const context = { assert, document, location: { hash: '' }, window: { addEventListener() {} } };
  const checks = [
    "assert.equal(find('map').textContent, '1.385');",
    "location.hash = '#reliability'; render();",
    "assert.equal(find('map').textContent, '1.889');",
    "assert.match(find('lab').innerHTML, /Derive the posterior to maximise[\\s\\S]*Turn Bayes’ rule into a cost/);",
    "location.hash = '#sensor'; render();",
    "assert.equal(find('map').textContent, '2.4');",
    "assert.equal(find('change').textContent, '4.8');",
    "location.hash = '#tv'; render();",
    "assert.equal(find('squared-ramp').textContent, '0.25');",
  ].join('\n');
  runInNewContext(read('../dist/app.js', 'utf8') + '\n' + checks, context);
});

test('the lab links to both PDF files prepared for the export', () => {
  const html = read('../dist/index.html', 'utf8');
  for (const name of ['tutorial_13.pdf', 'tutorial_13_solution.pdf']) {
    assert.ok(html.includes('href="materials/' + name + '"'));
    assert.equal(read('../materials/' + name).subarray(0, 5).toString(), '%PDF-');
  }
});
