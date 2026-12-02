import assert from 'node:assert/strict';
import test from 'node:test';
import { quizTasks } from '../lib/code-quiz';
import { ordinaryLeastSquares } from '../lib/fitting';
import { checkQuiz, checkTrace } from '../scripts/check_python.mjs';

void test('the worksheet Python trace reproduces y = 3x - 7 and zero residuals', () => {
  const last = checkTrace('worksheet_line.py', 'worksheet-line.json');
  const fit = ordinaryLeastSquares([{ x: 0, y: -7 }, { x: 2, y: -1 }, { x: 4, y: 5 }]);
  assert.deepEqual(JSON.parse(last.variables.normal_matrix.value), [[20, 6], [6, 3]]);
  assert.deepEqual(JSON.parse(last.variables.right_hand_side.value), [18, -3]);
  assert.equal(Number(last.variables.slope.value), fit.slope);
  assert.equal(Number(last.variables.intercept.value), fit.intercept);
  assert.equal(last.output, 'y = 3x -7\nSquared residual sum: 0.0\n');
});

void test('the noisy Python trace agrees with the lab least-squares solver', () => {
  const last = checkTrace('noisy_line.py', 'noisy-line.json');
  const fit = ordinaryLeastSquares(Array.from({ length: 25 }, (_, index) => {
    const x = index / 6;
    return { x, y: 3 * x - 7 + .25 * Math.sin(3 * x) + (index === 3 ? 7 : index === 20 ? 5 : 0) };
  }));
  assert.ok(Math.abs(Number(last.variables.slope.value) - fit.slope) < .001);
  assert.ok(Math.abs(Number(last.variables.intercept.value) - fit.intercept) < .001);
  assert.equal(last.output, 'Fitted slope = ' + fit.slope.toFixed(3) + ', intercept = ' + fit.intercept.toFixed(3) + '\n');
});

void test('Python quiz references pass and starter code fails', () => {
  checkQuiz(quizTasks);
});
