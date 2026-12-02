import assert from 'node:assert/strict';
import test from 'node:test';
import { quizTasks } from '../lib/code-quiz';
import { lightDirections, WORKSHEET_ALBEDO } from '../lib/photometric';
import sphereTrace from '../lib/code-walkthroughs/sphere-stereo.json';
import { checkQuiz, checkTrace } from '../scripts/check_python.mjs';

void test('the recorded worksheet and sphere traces match their Python runs', () => {
  checkTrace('photometric_stereo.py', 'photometric-stereo.json');
  const last = checkTrace('sphere_stereo.py', 'sphere-stereo.json');
  assert.equal(last.output, 'Recovered albedos: [0.4 0.6]\n');
});

void test('the sphere trace recovers both albedos and unit normals from the worksheet lights', () => {
  const trace = checkTrace('sphere_stereo.py', 'sphere-stereo.json');
  assert.equal(trace.variables.S.value, '[[0, 0, 1],\n [0.707, 0, 0.707],\n [0, 0.707, 0.707]]');
  assert.equal(trace.variables.rho.value, 'Min 0.4 · Max ' + WORKSHEET_ALBEDO);
  const { steps } = sphereTrace as unknown as import('../components/code-walkthrough').CodeTrace;
  const plots = Object.assign({}, ...steps.map((step) => step.plots)) as import('../components/code-walkthrough').CodeTrace['steps'][number]['plots'];
  const lights = lightDirections('worksheet', 3, 0);
  const rgb = plots.normal_rgb.values;
  const pixel = 16 * 32 + 16;
  const normal = rgb.slice(pixel * 3, pixel * 3 + 3).map((value) => 2 * value! - 1);
  assert.ok(Math.abs(Math.hypot(...normal) - 1) < .002);
  lights.forEach((light, index) => {
    const intensity = .4 * light.reduce((sum, component, axis) => sum + component * normal[axis], 0);
    assert.ok(Math.abs(intensity - plots['I' + (index + 1)].values[pixel]!) < .002);
  });
  assert.ok(steps.every((step) => Object.keys(step.plots).every((name) => step.changed.includes(name))));
});

void test('Python quiz references pass and starter code fails', () => {
  checkQuiz(quizTasks);
});
