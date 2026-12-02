import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { quizTasks } from '../lib/code-quiz';
import { convolveRow } from '../lib/image-processing';
import { checkQuiz, checkTrace } from '../scripts/check_python.mjs';

void test('the Python filter trace matches the worksheet row and detects the smoothed edge', () => {
  const last = checkTrace('filter_and_detect.py', 'filter-and-detect.json');
  const filtered = JSON.parse(last.variables.filtered.value);
  assert.deepEqual(filtered, convolveRow([64, 192, 64], [.25, .5, .25]));
  assert.deepEqual(filtered, [80, 128, 80]);
  assert.equal(last.output, 'Filtered worksheet row: [ 80. 128.  80.]\nPeak Sobel magnitude: 0.375\n');
  const { steps } = JSON.parse(readFileSync(new URL('../lib/code-walkthroughs/filter-and-detect.json', import.meta.url), 'utf8'));
  const imageEdits = steps.filter((step: { changed: string[] }) => step.changed.includes('image'));
  assert.equal(imageEdits.length, 3);
  assert.deepEqual(imageEdits.map((step: { plots: { image: { values: number[] } } }) => step.plots.image.values[7 * 32 + 7]), [0, 1, 1]);
  assert.equal(steps.find((step: { plots: { smoothed?: unknown } }) => step.plots.smoothed).plots.smoothed.values[7 * 32 + 7], .25);
});

void test('Python quiz references pass and starter code fails', () => {
  checkQuiz(quizTasks);
});
