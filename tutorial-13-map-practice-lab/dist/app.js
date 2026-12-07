const find = id => document.getElementById(id);
const fmt = value => Number(value.toFixed(3)).toString();
const colours = {data: '#c17736', prior: '#8063a5', total: '#1688b3', ink: '#274963'};

const cases = {
  readings: {
    title: 'Estimate a pixel from repeated readings',
    intro: 'Use the worked example from Tutorial 12 to rehearse the calculation.',
    problem: 'A pixel with unknown clean intensity y is measured three times, giving 1, 1.5 and 2. Assume independent Gaussian errors with standard deviation 0.5 and prior Y ∼ 𝒩(0, 1). Derive the MAP estimate and compare it with the ML estimate.',
    hint: 'Write one residual xᵢ − y for each reading. Convert the variance in each Gaussian to a weight in the negative log.',
    steps: [
      `<p>The unknown is one clean intensity y. Given y, each Xᵢ is Gaussian with mean y and variance 0.5² = 0.25. Independence lets us multiply their densities. The prior is Y ∼ 𝒩(0, 1).</p>
        <div class="math">p(D | y) ∝ exp[−Σᵢ(xᵢ − y)²/(2 · 0.25)] &nbsp; · &nbsp; p(y) ∝ exp[−y²/2]</div>`,
      `<p>Take the negative log of the likelihood and the prior. Since 1/(2 · 0.25) = 2, each squared residual is multiplied by 2. Keep the prior term y²/2.</p>
        <div class="math">E(y) = 2[(1 − y)² + (1.5 − y)² + (2 − y)²] + y²/2</div>`,
      `<p>Each term 2(xᵢ − y)² has derivative 4(y − xᵢ). The three readings sum to 4.5.</p>
        <div class="math">E′(y) = 4(3y − 4.5) + y = 13y − 18<br>13y − 18 = 0 &nbsp; ⇒ &nbsp; ŷ<sub>MAP</sub> = 18/13 ≈ 1.385</div>`,
      `<p>The curvature E″(y) = 13 is positive, so the stationary point is the unique minimum. The data-only minimum is the sample mean, ŷ<sub>ML</sub> = 1.5. The zero-centred prior pulls MAP towards zero.</p>`,
    ],
    control: {label: 'Prior variance τ²', min: .2, max: 5, step: .1, initial: 1, tone: 'prior'},
    prompt: 'Predict how increasing the prior variance changes the MAP estimate. Check your prediction after revealing the estimates.',
    model: value => ({readings: [1, 1.5, 2], variances: [.25, .25, .25], gain: 1, mean: 0, priorVariance: value}),
    bounds: [-1, 3],
  },
  reliability: {
    title: 'Weight two readings by their reliability',
    intro: 'Both readings refer to the same unknown, but the sensors have different noise variances.',
    problem: 'Two independent sensors report x₁ = 2 and x₂ = 5 for the same clean intensity y. Their additive Gaussian noise variances are σ₁² = 1 and σ₂² = 4. The prior is Y ∼ 𝒩(1, 1). Derive the MAP estimate.',
    hint: 'Write the two likelihood terms separately. Ask which measurement gets the larger weight before you calculate.',
    steps: [
      `<p>Given y, the sensors give independent X₁ ∼ 𝒩(y, 1) and X₂ ∼ 𝒩(y, 4). Multiply the two densities for the likelihood. The prior Y ∼ 𝒩(1, 1) favours intensities near 1.</p>`,
      `<p>Take −log of the posterior expression above. The logarithm turns the product into a sum. Drop −log C because it is constant in y.</p>
        <div class="math">E(y) = (2 − y)²/2 + (5 − y)²/8 + (y − 1)²/2</div>
        <p>The first squared residual carries four times the weight of the second because its noise variance is one quarter as large.</p>`,
      `<p>Differentiate each squared residual and collect the terms in y.</p>
        <div class="math">E′(y) = (y − 2) + (y − 5)/4 + (y − 1) = (9/4)y − 17/4<br>E′(y) = 0 &nbsp; ⇒ &nbsp; ŷ<sub>MAP</sub> = 17/9 ≈ 1.889</div>`,
      `<p>The curvature E″(y) = 9/4 is positive. As a check, 17/9 is the weighted average (1 · 2 + ¼ · 5 + 1 · 1)/(1 + ¼ + 1). The data-only average uses the first two weights and gives ŷ<sub>ML</sub> = 2.6.</p>`,
    ],
    posteriorStep: `<p>Evaluate each Gaussian at its reading. With D = (2, 5), its two likelihood factors and the prior are</p>
      <div class="math">
        <div class="data-text">p(x₁ = 2 | y) = [1/√(2π)] exp[−(2 − y)²/(2 · 1)]</div>
        <div class="data-text">p(x₂ = 5 | y) = [1/(2√(2π))] exp[−(5 − y)²/(2 · 4)]</div>
        <div class="prior-text">p(y) = [1/√(2π)] exp[−(y − 1)²/2]</div>
      </div>
      <p>Conditional independence lets us multiply the two reading densities. Bayes’ rule multiplies that likelihood by the prior and divides by the evidence p(D). Combining the exponents gives</p>
      <div class="math">
        <div>p(y | D) = p(x₁ = 2 | y)p(x₂ = 5 | y)p(y) / p(D)</div>
        <div>p(y | D) = C exp[−((2 − y)²/2 + (5 − y)²/8 + (y − 1)²/2)]</div>
      </div>
      <p>The Gaussian prefactors and p(D) combine into a positive constant C independent of y. MAP asks which y maximises this expression.</p>`,
    control: {label: 'Second sensor variance σ₂²', min: .5, max: 8, step: .5, initial: 4, tone: 'data'},
    prompt: 'Lower the second sensor’s variance to 1. What changes in the likelihood weights, and where does the estimate move?',
    model: value => ({readings: [2, 5], variances: [1, value], gain: 1, mean: 1, priorVariance: 1}),
    bounds: [-.5, 5.5],
  },
  sensor: {
    title: 'Put the sensor model inside the residual',
    intro: 'The sensor scales the clean intensity before adding noise. The data term must compare quantities measured in the same units.',
    problem: 'A calibrated sensor produces x = 2y + ε. You observe x = 6. Assume ε ∼ 𝒩(0, 1) and Y ∼ 𝒩(0, 1). Find the MAP estimate of y, then compute the reading the noiseless sensor would predict at that estimate.',
    hint: 'Start with p(x | y) = 𝒩(2y, 1). A candidate y predicts the measurement 2y, so the residual is x − 2y.',
    steps: [
      `<p>Given y, the sensor reading X has mean 2y and variance 1. Evaluate that Gaussian at the observed x = 6. The prior is Y ∼ 𝒩(0, 1).</p>
        <div class="math">p(x = 6 | y) ∝ exp[−(6 − 2y)²/2] &nbsp; · &nbsp; p(y) ∝ exp[−y²/2]</div>`,
      `<p>The residual compares a measured reading with a predicted reading. Here the prediction is 2y.</p>
        <div class="math">E(y) = (6 − 2y)²/2 + y²/2</div>`,
      `<p>The chain rule multiplies the data residual by the derivative of (6 − 2y), which is −2.</p>
        <div class="math">E′(y) = −2(6 − 2y) + y = 5y − 12<br>E′(y) = 0 &nbsp; ⇒ &nbsp; ŷ<sub>MAP</sub> = 12/5 = 2.4</div>`,
      `<p>The curvature E″(y) = 5 is positive. At MAP the noiseless sensor predicts 2 · 2.4 = 4.8. At ML, y = 3 predicts the observed 6 exactly. A smaller y reduces the prior cost at the expense of a larger residual.</p>`,
    ],
    control: {label: 'Sensor gain a', min: 1, max: 3.5, step: .1, initial: 2, tone: 'data'},
    prompt: 'Change the gain a while the measured x = 6 stays fixed. Compare the object-space estimate with the predicted sensor reading.',
    model: value => ({readings: [6], variances: [1], gain: value, mean: 0, priorVariance: 1}),
    bounds: [-.5, 6.5],
  },
};

const state = Object.fromEntries(Object.entries(cases).map(([id, example]) => [id, {
  parameter: example.control.initial, candidate: 0, revealed: false,
}]));
let transition = 4;

function gaussianObjective({readings, variances, gain, mean, priorVariance}) {
  let dataPrecision = 0;
  let weightedReadings = 0;
  readings.forEach((reading, i) => {
    dataPrecision += gain ** 2 / variances[i];
    weightedReadings += gain * reading / variances[i];
  });
  const data = y => readings.reduce((sum, reading, i) => sum + (reading - gain * y) ** 2 / (2 * variances[i]), 0);
  const prior = y => (y - mean) ** 2 / (2 * priorVariance);
  return {
    data, prior, total: y => data(y) + prior(y),
    ml: weightedReadings / dataPrecision,
    map: (weightedReadings + mean / priorVariance) / (dataPrecision + 1 / priorVariance),
  };
}

function control(id, label, value, {min, max, step, tone = ''}) {
  return `<label class="${tone ? `${tone}-control` : ''}"><span>${label} <output id="${id}-value" for="${id}">${fmt(value)}</output></span>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
}

function bindControl(id, update) {
  find(id).addEventListener('input', event => {
    const value = Number(event.target.value);
    find(`${id}-value`).textContent = fmt(value);
    update(value);
  });
}

function plotFrame(title, caption) {
  return `<figure class="plot-card"><h3>${title}</h3><svg id="plot" viewBox="0 0 560 255" role="img" aria-label="${title}"></svg><figcaption>${caption}</figcaption></figure>`;
}

function key(items) {
  return `<div class="key">${items.map(([colour, label, dashed]) => `<span style="--c:${colour}" class="${dashed ? 'dashed' : ''}">${label}</span>`).join('')}</div>`;
}

function stats(items, id = '', hidden = false) {
  return `<div class="readout" ${id ? `id="${id}"` : ''} ${hidden ? 'hidden' : ''}>${items.map(([label, output]) => `<div><span>${label}</span><strong id="${output}"></strong></div>`).join('')}</div>`;
}

function geometry([min, max], top, xlabel, ylabel, ticks) {
  const x = value => 49 + 477 * (value - min) / (max - min);
  const y = value => 211 - 175 * value / top;
  let axes = `<text x="49" y="23">${ylabel}</text><text x="287" y="250" text-anchor="middle">${xlabel}</text>`;
  for (const tick of ticks) {
    axes += `<line x1="${x(tick)}" x2="${x(tick)}" y1="36" y2="211" stroke="#e1edf3"/>
      <text x="${x(tick)}" y="230" text-anchor="middle">${fmt(tick)}</text>`;
  }
  for (let i = 0; i <= 4; i++) {
    const value = top * i / 4;
    axes += `<line x1="49" x2="526" y1="${y(value)}" y2="${y(value)}" stroke="${i === 0 ? '#9ebacc' : '#e1edf3'}"/>
      <text x="42" y="${y(value) + 4}" text-anchor="end">${fmt(value)}</text>`;
  }
  return {x, y, axes};
}

function plotCost(objective, bounds, candidate, revealed) {
  const [min, max] = bounds;
  const top = Math.ceil(1.06 * Math.max(objective.total(min), objective.total(max)));
  const ticks = [min, min + (max - min) / 4, (min + max) / 2, max - (max - min) / 4, max];
  const {x, y, axes} = geometry(bounds, top, 'candidate clean intensity y', 'negative log cost', ticks);
  const curve = (fn, colour, dashed = false) => {
    const path = Array.from({length: 121}, (_, i) => {
      const value = min + (max - min) * i / 120;
      return `${i === 0 ? 'M' : 'L'}${x(value).toFixed(2)} ${y(fn(value)).toFixed(2)}`;
    }).join(' ');
    return `<path d="${path}" fill="none" stroke="${colour}" stroke-width="${dashed ? 2.2 : 3}" ${dashed ? 'stroke-dasharray="6 4"' : ''}/>`;
  };
  const mark = (value, fn, colour, filled) => `<circle cx="${x(value)}" cy="${y(fn(value))}" r="5" fill="${filled ? colour : 'white'}" stroke="${colour}" stroke-width="2"/>`;
  let content = axes + curve(objective.data, colours.data, true) + curve(objective.prior, colours.prior, true) + curve(objective.total, colours.total);
  content += mark(candidate, objective.total, colours.total, false);
  if (revealed) content += mark(objective.ml, objective.data, colours.data, true) + mark(objective.map, objective.total, colours.total, true);
  find('plot').innerHTML = content;
}

function readout(id, value) {
  find(id).textContent = fmt(value);
}

function derivation(example, openByDefault) {
  const [model, cost, solve, check] = example.steps;
  const bayesReminder = '<p>Bayes’ rule gives p(y | D) = p(D | y)p(y) / p(D). The denominator is constant in y, so use E(y) = −log p(D | y) − log p(y), dropping additive constants.</p>';
  const methodSteps = [
    ['Write the likelihood and the prior', model],
    ['Turn Bayes’ rule into a cost', (example.posteriorStep ? '' : bayesReminder) + cost],
    ['Differentiate and solve for y', solve],
    ['Check and interpret the minimum', check],
  ];
  if (example.posteriorStep) methodSteps.splice(1, 0, ['Derive the posterior to maximise', example.posteriorStep]);
  const steps = methodSteps.map(([title, body], i) => `<li><details ${openByDefault || i === 0 ? 'open' : ''}>
    <summary>${title}</summary>${body}
  </details></li>`).join('');
  return `<section class="derivation" aria-labelledby="derivation-heading">
    <h3 id="derivation-heading">How to find the MAP estimate</h3>
    <ol>${steps}</ol>
    <button id="plot-worked" class="secondary" type="button">Check the worked estimates on the plot</button>
  </section>`;
}

function renderProblem(id) {
  const example = cases[id];
  const current = state[id];
  const [min, max] = example.bounds;
  find('lab').innerHTML = `<div class="workspace">
    <div class="section-head"><div><h2>${example.title}</h2><p>${example.intro}</p></div></div>
    <article class="exercise">
      <h3>Problem</h3><p>${example.problem}</p>
      <p class="approach"><strong>How to start</strong> ${example.hint}</p>
    </article>
    ${derivation(example, id === 'readings')}
    <div class="lab" id="estimate-lab" tabindex="-1">
      <aside class="controls">
        <h3>Test a candidate</h3>
        ${control('candidate', 'Clean intensity y', current.candidate, {min, max, step: .05})}
        ${control('parameter', example.control.label, current.parameter, example.control)}
        <p class="hint">${example.prompt}</p>
        <button id="reveal" type="button" aria-controls="estimates" aria-expanded="${current.revealed}"></button>
        <button id="reset" class="secondary" type="button">Reset problem values</button>
      </aside>
      <div class="viz">
        <div class="math" id="live-equation" aria-label="Objective for the current settings"></div>
        <div id="model-readout"></div>
        ${plotFrame('Where is the minimum?', 'The open marker is your candidate on the total cost. Revealing estimates adds filled markers at the data-only and total-cost minima.')}
        ${key([[colours.data, 'Data term', true], [colours.prior, 'Prior term', true], [colours.total, 'Total cost']])}
        ${stats([['Data cost at candidate', 'data-cost'], ['Prior cost at candidate', 'prior-cost'], ['Total cost at candidate', 'total-cost']])}
        ${stats([['ML estimate', 'ml'], ['MAP estimate', 'map'], [id === 'sensor' ? 'Predicted reading at MAP' : 'Movement from ML to MAP', 'change']], 'estimates', !current.revealed)}
      </div>
    </div>
  </div>`;

  function draw() {
    const model = example.model(current.parameter);
    const objective = gaussianObjective(model);
    const residual = reading => `${fmt(reading)} − ${model.gain === 1 ? '' : `${fmt(model.gain)} · `}y`;
    const terms = model.readings.map((reading, i) => `(${residual(reading)})² / ${fmt(2 * model.variances[i])}`).join(' + ');
    const centre = model.mean === 0 ? 'y' : `(y − ${fmt(model.mean)})`;
    find('live-equation').innerHTML = `E(y) = <span class="data-text">${terms}</span> + <span class="prior-text">${centre}² / ${fmt(2 * model.priorVariance)}</span>`;
    if (id === 'reliability') {
      find('model-readout').innerHTML = `<table class="mini-table"><thead><tr><th scope="col">Contribution</th><th scope="col">Centre</th><th scope="col">Precision (1/variance)</th></tr></thead><tbody>
        <tr><th scope="row">First reading</th><td>2</td><td>1</td></tr>
        <tr><th scope="row">Second reading</th><td>5</td><td>${fmt(1 / model.variances[1])}</td></tr>
        <tr><th scope="row">Prior</th><td>1</td><td>1</td></tr></tbody></table>`;
    } else if (id === 'sensor') {
      find('model-readout').innerHTML = `<p>Measured reading <strong>6</strong> · Predicted reading at your candidate <strong>${fmt(model.gain * current.candidate)}</strong></p>`;
    }
    plotCost(objective, example.bounds, current.candidate, current.revealed);
    readout('data-cost', objective.data(current.candidate));
    readout('prior-cost', objective.prior(current.candidate));
    readout('total-cost', objective.total(current.candidate));
    readout('ml', objective.ml);
    readout('map', objective.map);
    readout('change', id === 'sensor' ? model.gain * objective.map : objective.map - objective.ml);
    find('reveal').textContent = current.revealed ? 'Hide ML and MAP estimates' : 'Reveal ML and MAP estimates';
    find('reveal').setAttribute('aria-expanded', String(current.revealed));
    find('estimates').hidden = !current.revealed;
  }
  bindControl('candidate', value => { current.candidate = value; draw(); });
  bindControl('parameter', value => { current.parameter = value; draw(); });
  find('reveal').addEventListener('click', () => { current.revealed = !current.revealed; draw(); });
  function loadWorkedSettings(revealed) {
    Object.assign(current, {candidate: 0, parameter: example.control.initial, revealed});
    for (const name of ['candidate', 'parameter']) {
      find(name).value = current[name];
      find(`${name}-value`).textContent = fmt(current[name]);
    }
    draw();
  }
  find('reset').addEventListener('click', () => loadWorkedSettings(false));
  find('plot-worked').addEventListener('click', () => {
    loadWorkedSettings(true);
    find('estimate-lab').focus();
  });
  draw();
}

function renderTV() {
  find('lab').innerHTML = `<div class="workspace">
    <div class="section-head"><div><h2>What changes when the unknown is a whole signal?</h2>
      <p>In an image, nearby pixels often have similar intensities. A prior on neighbouring differences can express this while allowing sharp transitions.</p>
      <p><a href="#readings">Start with the worked MAP calculation</a> before comparing these prior penalties.</p></div></div>
    <article class="exercise">
      <h3>Closing comparison</h3><p>Two profiles go from 0 to 1. One makes a single jump. The other spreads the same change equally over m steps. Which profile costs less under an absolute-difference penalty? Under a squared-difference penalty?</p>
      <details class="solution"><summary>Show the comparison</summary><p>Each step in the ramp has size 1/m. The absolute differences sum to m · (1/m) = 1, matching the jump. The squared differences sum to m · (1/m)² = 1/m. Squared smoothing therefore rewards spreading this transition; the data can favour a sharp edge when the TV costs tie.</p></details>
    </article>
    <div class="lab">
      <aside class="controls"><h3>Spread the transition</h3>${control('transition', 'Steps in the ramp m', transition, {min: 2, max: 8, step: 1})}
        <p class="hint">Both profiles start at 0 and end at 1. Compare their penalties as the ramp grows.</p></aside>
      <div class="viz">
        ${plotFrame('Same change in intensity', 'Compare the sharp jump with the ramp. Each plotted point is one pixel.')}
        ${key([[colours.total, 'Single jump'], [colours.prior, 'Ramp', true]])}
        <table class="mini-table"><thead><tr><th scope="col">Profile</th><th scope="col">Total variation Σ |Δy|</th><th scope="col">Squared differences Σ (Δy)²</th></tr></thead>
          <tbody><tr><th scope="row">Single jump</th><td>1</td><td>1</td></tr><tr><th scope="row">Ramp</th><td>1</td><td id="squared-ramp"></td></tr></tbody></table>
        <p>With Gaussian measurement errors, the MAP objective keeps the squared data residuals and adds a prior penalty λ Σ |yᵢ₊₁ − yᵢ|. This couples neighbouring unknowns.</p>
      </div>
    </div>
  </div>`;

  function draw() {
    const {x, y, axes} = geometry([0, 10], 1, 'pixel position', 'intensity', [0, 2, 4, 6, 8, 10]);
    const profile = (fn, colour, dashed = false) => {
      const coordinates = Array.from({length: 11}, (_, i) => [x(i), y(fn(i))]);
      const line = coordinates.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join(' ');
      const dots = coordinates.map(([px, py]) => `<circle cx="${px}" cy="${py}" r="3.2" fill="${colour}"/>`).join('');
      return `<path d="${line}" stroke="${colour}" stroke-width="3" fill="none" ${dashed ? 'stroke-dasharray="6 4"' : ''}/>` + dots;
    };
    find('plot').innerHTML = axes + profile(i => i > 2 ? 1 : 0, colours.total) +
      profile(i => Math.max(0, Math.min(1, (i - 2) / transition)), colours.prior, true);
    readout('squared-ramp', 1 / transition);
  }
  bindControl('transition', value => { transition = value; draw(); });
  draw();
}

function render() {
  const hash = location.hash.slice(1);
  const page = hash === 'tv' || Object.hasOwn(cases, hash) ? hash : 'readings';
  document.querySelectorAll('#nav a').forEach(link => {
    if (link.hash === `#${page}`) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  if (page === 'tv') renderTV();
  else renderProblem(page);
}

window.addEventListener('hashchange', render);
render();
