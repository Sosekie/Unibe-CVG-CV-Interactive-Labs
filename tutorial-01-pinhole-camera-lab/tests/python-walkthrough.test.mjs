import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCameraModel, intrinsicMatrix } from '../lib/pinhole-geometry.ts';
import { quizTasks } from '../lib/code-quiz.ts';
import { checkQuiz, checkTrace } from '../scripts/check_python.mjs';

test('the Python camera trace matches the lab intrinsics and worksheet Q5 depth scaling', () => {
  const last = checkTrace('project_cube.py', 'project-cube.json');
  const config = { focalLength: 35, sensorWidth: 36, sensorHeight: 24, objectDistance: 900, objectHeight: 170, cx: 0, cy: 0 };
  const camera = computeCameraModel(config);
  const expectedK = intrinsicMatrix({ ...config, fx: camera.fx, fy: camera.fy });
  JSON.parse(last.variables.K.value).flat().forEach((value, index) => {
    assert.ok(Math.abs(value - expectedK.flat()[index]) < .001);
  });
  const heights = JSON.parse(last.variables.heights.value);
  assert.ok(Math.abs(heights[0] - camera.imageHeight * 800 / 24) < .001);
  assert.ok(Math.abs(heights[1] - camera.fy * config.objectHeight / 1070) < .001);
  assert.equal(last.output, 'Near and far edge heights in px: [220.37 185.36]\n');
});

test('Python quiz references pass and starter code fails', () => {
  checkQuiz(quizTasks);
});
