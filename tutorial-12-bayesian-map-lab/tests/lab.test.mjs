import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('standalone Bayesian lesson and denoising comparison', () => {
  const elements = new Map();
  const context = {assert, console, document: {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {focus() {}, querySelectorAll: () => [], querySelector: () => ({insertAdjacentHTML() {}})});
      return elements.get(id);
    }, querySelectorAll: () => [],
  }, location: {hash: ''}, window: {addEventListener() {}}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8') + `
  assert.equal($('measurement-count').textContent, 1);
  $('measure-again').onclick();
  assert.equal($('measurement-count').textContent, 2);
  assert.equal(sections.length, 5);
  location.hash = '#mm'; assert.equal(selectSectionFromHash(), false);
  for (const id of ['likelihood','posterior','map','signal']) {
    location.hash = '#' + id; assert.ok(selectSectionFromHash()); render();
    if (id === 'likelihood') {
      $('reset-example').onclick();
      $('evidence-scope').onchange({target:{value:'all'}});
      assert.equal($('read-ratio').textContent, '0.223');
    }
    if (id === 'posterior') assert.equal($('plot-posterior-variance').textContent,'0.077');
    if (id === 'map') assert.equal($('read-map').textContent, '1.385');
  }
  assert.match($('signal-key').innerHTML, /Squared smoothing/);
  $('show-squared').onchange({target:{checked:false}});
  assert.doesNotMatch($('signal-key').innerHTML, /Squared smoothing/);
  $('lambda').oninput({target:{value:'0'}});
  assert.equal($('signal-total').textContent,'0.000');
  const tv = tvDenoise([0,2],1), l2 = squaredDenoise([0,2],1);
  assert.ok(Math.abs(tv[0]-1) < 1e-6 && Math.abs(tv[1]-1)< 1e-6);
  assert.ok(Math.abs(l2[0]-2/3) < 1e-6 && Math.abs(l2[1]-4/3)< 1e-6);
  const weight=.45, estimate=squaredDenoise(observed,weight);
  for (let i=0;i<estimate.length;i++) {
    const left = i>0 ? estimate[i]-estimate[i-1] : 0;
    const right = i<estimate.length-1 ? estimate[i]-estimate[i+1] : 0;
    assert.ok(Math.abs(estimate[i]+weight*(left+right)-observed[i])<1e-10);
  }
  `, context);
});
