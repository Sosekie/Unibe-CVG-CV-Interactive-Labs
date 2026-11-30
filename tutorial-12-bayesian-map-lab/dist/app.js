const $=id=>document.getElementById(id),fmt=(v,n=2)=>Number(v).toFixed(n);
const S = {section: 'inverse', signalLambda: .45, showSquared: true};
const sections = [
  ['inverse', 'The inverse problem'], ['likelihood', 'Likelihood'],
  ['posterior', 'Prior and posterior'], ['map', 'MAP estimate'], ['signal', 'From pixel to signal'],
];
const headings = {
  inverse: ['One observation, several explanations', 'A noisy pixel provides evidence about the clean image, but it does not determine it by itself.'],
  likelihood: ['Likelihood of one or several measurements', 'Compare how well candidate clean intensities explain repeated observations of the same pixel.'],
  posterior: ['Update the prior with evidence', 'Bayes’ rule combines the likelihood of the selected measurements with a prior over the clean intensity.'],
  map: ['Derive the MAP estimate', 'Find the clean intensity at the peak of the posterior density.'],
  signal: ['From a pixel to a signal', 'Recover a whole row of pixels by modelling how neighbouring intensities relate.'],
};
function range(id,label,value,min,max,step,unit=''){return `<label><span>${label}<output id="${id}-out">${fmt(value,step<1?2:0)}${unit}</output></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`}
function bind(id,fn,unit='',dec=2){$(id).oninput=e=>{let v=+e.target.value;$(id+'-out').textContent=fmt(v,dec)+unit;fn(v)}}
function dropdown(id,label,items,value){return `<label><span>${label}</span><select id="${id}">${items.map(([v,l])=>`<option value="${v}" ${v===value?'selected':''}>${l}</option>`).join('')}</select></label>`}
function box(title,id,caption=''){return `<div class="plot-card"><h3>${title}</h3><svg id="${id}" class="plot" viewBox="0 0 500 260" role="img" aria-label="${title}"></svg><p>${caption}</p></div>`}
function vals(items){return `<div class="value-row">${items.map(([t,id])=>`<div><span>${t}</span><strong id="${id}">-</strong></div>`).join('')}</div>`}
function worked(title,body){return `<details class="solution"><summary>${title}</summary>${body}</details>`}
function header(id){let h=headings[id];return `<div class="section-head"><div><p class="eyebrow">TUTORIAL 12 · ${sections.find(([sectionId]) => sectionId === id)[1]}</p><h2>${h[0]}</h2><p>${h[1]}</p></div></div>`}
function section(id, controls, body, extras = '') {
  const lead = lessonLead(id);
  $('lab').innerHTML = `<div class="workspace">${header(id)}${lead}<div class="lab" id="experiment" data-experiment="${id}"><aside class="controls">${controls}</aside><div class="viz">${body}</div></div>${extras}</div>`;
}
function axes(x0=42,y0=220,w=430,h=185){return `<line class="axis" x1="${x0}" y1="${y0}" x2="${x0+w}" y2="${y0}"/><line class="axis" x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0-h}"/>`}
function path(fn,xmin,xmax,ymin,ymax,steps=160){let d='';for(let i=0;i<=steps;i++){let x=xmin+(xmax-xmin)*i/steps,y=fn(x);if(!Number.isFinite(y)){d+=' ';continue}let px=42+430*(x-xmin)/(xmax-xmin),py=220-185*(y-ymin)/(ymax-ymin);d+=(i?'L':'M')+fmt(px,1)+' '+fmt(py,1)+' '}return d}
function curve(d,color,width=3,dash=''){return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''}/>`}
const key=items=>`<div class="key">${items.map(([c,l])=>`<span style="--c:${c}">${l}</span>`).join('')}</div>`;
function nav() {
  $('nav').innerHTML = sections.map(([id, title], i) => `<button type="button" data-section="${id}" aria-current="${S.section === id ? 'step' : 'false'}"><small>0${i + 1}</small>${title}</button>`).join('');
  $('nav').querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      S.section = button.dataset.section;
      history.replaceState(null, '', '#' + S.section);
      render();
      $('lab').focus({preventScroll: true});
    };
  });
}
const truth=Array.from({length:32},(_,i)=>i<8?1:i<20?3:1.6),noiseValues=[.5,-.8,.3,-.5,.8,-.4,.6,-.8,.4,-.5,.7,-.4,.5,-.5,.3,-.4,.7,-.6,.2,-.6,.7,-.5,.4,-.6,.8,-.4,.4,-.6,.5,-.3,.5,-.5],observed=truth.map((x,i)=>x+noiseValues[i]);
function tvDenoise(data,lam){let n=data.length,u=data.slice(),old=u.slice(),bar=u.slice(),p=Array(n-1).fill(0),tau=.22,sigma=.22;for(let k=0;k<800;k++){for(let i=0;i<n-1;i++)p[i]=Math.max(-lam,Math.min(lam,p[i]+sigma*(bar[i+1]-bar[i])));for(let i=0;i<n;i++){let div=(i? p[i-1]:0)-(i<n-1?p[i]:0);u[i]=(u[i]-tau*div+tau*data[i])/(1+tau)}for(let i=0;i<n;i++){bar[i]=2*u[i]-old[i];old[i]=u[i]}}return u}
function squaredDenoise(data, weight) {
  // Solve (I + weight DᵀD)y = x, where D takes neighbouring differences.
  const rhs = data.slice();
  const diagonal = data.map((_, i) => 1 + weight * ((i > 0 ? 1 : 0) + (i < data.length - 1 ? 1 : 0)));
  for (let i = 1; i < data.length; i++) {
    const factor = -weight / diagonal[i - 1];
    diagonal[i] += factor * weight;
    rhs[i] -= factor * rhs[i - 1];
  }
  const estimate = Array(data.length);
  for (let i = data.length - 1; i >= 0; i--) {
    estimate[i] = (rhs[i] + weight * (estimate[i + 1] ?? 0)) / diagonal[i];
  }
  return estimate;
}

function signal() {
  section('signal', `<h3>Compare the regularisers</h3>
    ${range('lambda', 'Regularisation weight λ', S.signalLambda, 0, 2, .05)}
    <label class="check-label"><input id="show-squared" type="checkbox" ${S.showSquared ? 'checked' : ''}> Show squared smoothing</label>
    <p class="hint">Both curves use the same observations and slider value. Their penalties have different units, so the same numeric weight can produce different overall smoothing strength.</p>`, `
    <div class="info"><strong>Compare the edges.</strong> Increase λ slowly. Watch what happens within each flat region and around each jump in the clean reference.</div>
    ${box('Denoising a row of pixels', 'signal-plot', 'The clean reference shows where the two jumps really are. Compare the slopes and contrast near those jumps.')}
    <div id="signal-key"></div>
    <div class="math">Common data term &nbsp; ½ Σ<sub>i</sub>(y<sub>i</sub> − x<sub>i</sub>)²<br>
      TV penalty &nbsp; λ Σ<sub>i</sub> |y<sub>i+1</sub> − y<sub>i</sub>|<br>
      Squared penalty &nbsp; (λ/2) Σ<sub>i</sub> (y<sub>i+1</sub> − y<sub>i</sub>)²</div>
    ${vals([['TV fit: data cost', 'signal-data'], ['TV fit: weighted penalty', 'signal-tv'], ['TV fit: total', 'signal-total']])}
    <p class="insight">Strong TV can reduce the contrast of true edges and turn a gradual ramp into a series of flat regions. How much to regularise depends on the noise and the type of signal.</p>`);

  function draw() {
    const weight = S.signalLambda;
    const estimate = tvDenoise(observed, weight);
    const dataCost = .5 * estimate.reduce((sum, value, i) => sum + (value - observed[i]) ** 2, 0);
    const variation = estimate.slice(1).reduce((sum, value, i) => sum + Math.abs(value - estimate[i]), 0);
    const series = values => values.map((value, i) => `${i ? 'L' : 'M'}${fmt(42 + 430 * i / (values.length - 1), 1)} ${fmt(220 - 185 * (value + .4) / 4.5, 1)}`).join(' ');
    const legend = [['#a3b6c2','Observed'], ['#c77835','Clean reference'], ['#1688b3','TV']];
    let plot = axes() + curve(series(observed), '#a3b6c2', 2) + curve(series(truth), '#c77835', 2, '6 4');
    if (S.showSquared) {
      plot += curve(series(squaredDenoise(observed, weight)), '#8063a5', 3, '5 3');
      legend.push(['#8063a5', 'Squared smoothing']);
    }
    $('signal-plot').innerHTML = plot + curve(series(estimate), '#1688b3') +
      '<text x="47" y="23" font-size="12">intensity</text><text x="257" y="250" text-anchor="middle" font-size="12">pixel position</text>';
    $('signal-key').innerHTML = key(legend);
    $('signal-data').textContent = fmt(dataCost, 3);
    $('signal-tv').textContent = fmt(weight * variation, 3);
    $('signal-total').textContent = fmt(dataCost + weight * variation, 3);
  }
  bind('lambda', value => { S.signalLambda = value; draw(); });
  $('show-squared').onchange = event => { S.showSquared = event.target.checked; draw(); };
  draw();
}

// Tutorial 12: a single example followed from observation to an optimisation problem.
const pixelIndex = 3;
const sensorSigma = 0.5;
const workedMeasurements = [1, 1.5, 2];
S.measurements = [[0.2, -0.25, 0.15, 1.5, 1.2, 0.8, 1.1]];
S.sigma = sensorSigma;
S.tau = 1;
S.guess = 1;
S.reveal = false;
S.evidenceSource = 'worked';
S.evidenceScope = '1';
S.showLaplace = false;

function evidenceSeries() {
  return S.evidenceSource === 'worked' ? workedMeasurements : S.measurements.map(row => row[pixelIndex]);
}

function pixelEvidence() {
  const series = evidenceSeries();
  const selectedIndex = S.evidenceScope === 'all' ? null : Number(S.evidenceScope);
  const values = selectedIndex === null ? series : [series[selectedIndex]];
  const count = values.length;
  const sum = values.reduce((total, value) => total + value, 0);
  const mean = sum / count;
  const residualSum = candidate => values.reduce((total, value) => total + (value - candidate) ** 2, 0);
  const noiseVariance = S.sigma ** 2;
  const priorVariance = S.tau ** 2;
  const variance = 1 / (count / noiseVariance + 1 / priorVariance);
  return {
    series, selectedIndex, values, count, mean, residualSum,
    likelihoodWidth: S.sigma / Math.sqrt(count),
    posteriorMean: variance * sum / noiseVariance,
    posteriorVariance: variance,
  };
}

function evidenceControls(extra = '') {
  const series = evidenceSeries();
  const options = series.map((value, index) => [String(index), `Reading ${index + 1} (x = ${fmt(value, 2)})`]);
  if (series.length > 1) options.push(['all', `All ${series.length} readings`]);
  return `<h3>Evidence for one pixel</h3>
    ${dropdown('evidence-source', 'Measurement set', [['recorded', 'From the first experiment'], ['worked', 'Worked example (1, 1.5, 2)']], S.evidenceSource)}
    ${dropdown('evidence-scope', 'Readings to use', options, S.evidenceScope)}
    ${range('sigma', 'Noise standard deviation σ', S.sigma, .4, 3, .1)}${extra}
    <p class="hint">Your selection carries over to the next step. The simulation in the first experiment uses σ = 0.5.</p>
    <button type="button" class="secondary" id="reset-example">Load worked example</button>`;
}

function hookEvidence(draw) {
  $('evidence-source').onchange = event => {
    S.evidenceSource = event.target.value;
    S.evidenceScope = S.evidenceSource === 'worked' ? '1' : String(S.measurements.length - 1);
    render();
    $('evidence-source').focus();
  };
  $('evidence-scope').onchange = event => { S.evidenceScope = event.target.value; draw(); };
  bind('sigma', value => { S.sigma = value; draw(); });
  if ($('tau')) bind('tau', value => { S.tau = value; draw(); });
  function loadExample(scope) {
    S.evidenceSource = 'worked';
    S.evidenceScope = scope;
    S.sigma = sensorSigma;
    S.tau = 1;
    S.guess = 1;
    S.showLaplace = false;
    const openSolutions = [...document.querySelectorAll('.class-exercise details')].map(details => details.open);
    render();
    document.querySelectorAll('.class-exercise details').forEach((details, index) => { details.open = openSolutions[index]; });
  }
  $('reset-example').onclick = () => {
    loadExample('1');
    $('reset-example').focus();
  };
  document.querySelectorAll('[data-example-scope]').forEach(button => {
    button.onclick = () => {
      loadExample(button.dataset.exampleScope);
      $('pixel-evidence').focus();
    };
  });
  draw();
}

function showEvidence(evidence) {
  const shown = evidence.values.slice(-8).map(value => fmt(value, 2)).join(', ');
  const earlier = evidence.count > 8 ? `… (${evidence.count - 8} earlier), ` : '';
  $('pixel-evidence').textContent = evidence.selectedIndex === null
    ? `Using all ${evidence.count} readings from this pixel (${earlier}${shown}).`
    : `Using reading ${evidence.selectedIndex + 1} from this pixel (x = ${shown}).`;
}

function gaussianDensity(value, mean, standardDeviation) {
  const distance = (value - mean) / standardDeviation;
  return Math.exp(-0.5 * distance ** 2) / (Math.sqrt(2 * Math.PI) * standardDeviation);
}

function estimatorAxes(min, max, label) {
  let svg = axes() + `<text x="47" y="23" font-size="12">${label}</text>`;
  for (let i = 0; i <= 4; i++) {
    const offset = i / 4;
    const px = 42 + 430 * offset;
    svg += `<text x="${px}" y="239" text-anchor="middle" font-size="11">${fmt(min + offset * (max - min), 1)}</text>`;
  }
  return svg + '<text x="257" y="255" text-anchor="middle" font-size="12">candidate clean intensity y</text>';
}

const lessonModels = {
  inverse: `<h3>What are we trying to infer?</h3>
    <p>We observe one or more readings, denoted by <em>D</em>. The unknown <em>y</em> is the clean intensity of one pixel. The product rule factors the joint density in two ways. Dividing by p(D), when p(D) &gt; 0, gives Bayes’ rule.</p>
    <div class="math">p(D, y) = p(D | y)p(y) = p(y | D)p(D)<br>
      <strong>Bayes’ rule</strong> &nbsp; p(y | D) = p(D | y)p(y) / p(D)</div>
    <dl class="bayes-terms">
      <div><dt>Likelihood · p(D | y)</dt><dd>How does the sensor produce the readings if the clean intensity is y?</dd></div>
      <div><dt>Prior · p(y)</dt><dd>What can we assume about the clean intensity before using these readings?</dd></div>
      <div><dt>Posterior · p(y | D)</dt><dd>What does the model say about the clean intensity after observing the readings?</dd></div>
    </dl>`,
  likelihood: `<h3>Choose a model for the measurement errors</h3>
    <p>The likelihood in Bayes’ rule comes from a forward model. Given a clean pixel y, the sensor returns xᵢ = y + εᵢ. The density of xᵢ given y is therefore the noise density evaluated at the residual xᵢ − y.</p>
    <div class="math">p(x<sub>i</sub> | y) = f<sub>ε</sub>(x<sub>i</sub> − y), &nbsp; L(y) = p(D | y) = ∏<sub>i</sub> p(x<sub>i</sub> | y)</div>
    <p>The product assumes independent readings given y. The worked problems use Gaussian noise with standard deviation σ. For a sensor with more frequent large errors, a Laplace model is an alternative. The plot lets you compare both at the same standard deviation.</p>
    <div class="math">Gaussian &nbsp; f<sub>ε</sub>(r) = exp[−r²/(2σ²)] / (√(2π)σ)<br>
      Laplace &nbsp; f<sub>ε</sub>(r) = exp[−|r|/b] / (2b), &nbsp; b = σ/√2</div>`,
  posterior: `<h3>Choose a prior and combine it with the likelihood</h3>
    <p>The prior describes the unknown y before using these readings. In this example, intensities are measured relative to a zero baseline. We use a zero-mean Gaussian to express a preference for small departures from that baseline. A Laplace prior would also favour zero, with a sharper peak and heavier tails.</p>
    <h3>Recall Bayes’ rule</h3>
    <p>Write the joint density as likelihood times prior or as posterior times evidence. Equate the two expressions and divide by p(D).</p>
    <div class="math">p(D | y)p(y) = p(y | D)p(D)<br>
      <strong>Posterior</strong> &nbsp; p(y | D) = p(D | y)p(y) / p(D)<br>
      <strong>Evidence</strong> &nbsp; p(D) = ∫ p(D | t)p(t) dt</div>
    <p>Here D is the set of readings and p(D | y) = L(y) is their likelihood from the previous slide. The likelihood reweights the prior at each y. The evidence sums up that weight over all possible intensities and gives the posterior unit area.</p>
    <div class="math"><strong>Gaussian prior</strong> &nbsp; p(y) = exp[−y²/(2τ²)] / (√(2π)τ)</div>`,
  map: `<h3>Turn Bayes’ rule into an objective</h3>
    <p>MAP selects the value at the peak of the posterior. The evidence p(D) is constant as y varies. Taking the negative log of likelihood times prior gives a data cost plus a prior cost.</p>
    <div class="math">ŷ<sub>MAP</sub> = argmax<sub>y</sub> p(y | D) = argmin<sub>y</sub> [−log p(D | y) − log p(y)]</div>
    <p>The Gaussian likelihood gives squared residuals. A Gaussian prior gives a quadratic penalty on y, while a zero-centred Laplace prior gives a penalty proportional to |y|. Use the terms implied by the stated distributions.</p>`,
  signal: `<h3>Why penalise total variation?</h3>
    <p>In many images, neighbouring pixels have similar intensities within a region. At a boundary between regions, a large difference may be the edge we want to keep. Total variation (TV) measures the sum of absolute differences between neighbours.</p>
    <div class="math">TV(y) = Σ<sub>i</sub> |y<sub>i+1</sub> − y<sub>i</sub>|</div>
    <p>Compare a jump of 1 with a ramp that makes the same change in four steps of ¼. Both have TV of 1. The sum of squared differences is 1 for the jump and ¼ for the ramp. At fixed endpoints, spreading a monotone transition leaves its TV unchanged, while the squared penalty rewards spreading it. The data term can therefore help TV retain a sharp edge.</p>
    <p>TV enters the MAP objective as a prior penalty. Independent Gaussian errors still give a sum of squared measurement residuals. In a probabilistic model, an additional assumption on the overall intensity level makes the prior proper, since TV is unchanged by adding a constant.</p>`,
};

const lessonExercises = {
  inverse: [{
    title: '1. Identify the data and the unknown',
    problem: 'The same pixel gives readings 1, 1.5 and 2. Write a measurement model with a fixed unknown clean intensity. If the clean intensity is 1.5, what are the three errors? Can you recover the clean intensity exactly from these readings?',
    approach: 'Separate what was measured from what you want to infer. Write the forward equation before doing any calculations.',
    solution: `<li>The readings <em>xᵢ</em> are the data. One common clean intensity <em>y</em> is the unknown. Write xᵢ = y + εᵢ.</li>
      <li>Subtract the proposed y from each reading. At y = 1.5 the errors are −0.5, 0 and 0.5.</li>
      <li>Other choices of y can explain the same readings with different errors. With independent, zero-mean noise, averaging reduces the variance of the estimate, and a finite sample can still differ from y.</li>`,
  }],
  likelihood: [{
    title: '2. Compare two explanations for one reading',
    problem: 'A sensor returns x = 1.5. Its noise is Gaussian with σ = 0.5. Which candidate, y = 1 or y = 1.5, has higher likelihood, and by what factor?',
    approach: 'Fix the reading. For each candidate, write the residual and evaluate the same noise density. Form a likelihood ratio.',
    scope: '1', button: 'Use reading 2 in the plot',
    solution: `<li>The residuals x − y are 0.5 and 0. The Gaussian normalising factors cancel in the ratio.</li>
      <li>L(1)/L(1.5) = exp[−(0.5² − 0²)/(2·0.5²)] = exp(−0.5) ≈ 0.607.</li>
      <li>The reading has about 1.65 times the likelihood under y = 1.5. This answers the comparison under the stated sensor model.</li>`,
  }, {
    title: '3. Write a joint likelihood and find the ML estimate',
    problem: 'Three readings of the same pixel are x = (1, 1.5, 2). Assume xᵢ = y + εᵢ, where y is the unknown clean intensity and the errors εᵢ are independent draws from 𝒩(0, σ²) with σ = 0.5. Compare the likelihoods at y = 1 and y = 1.5, then derive the maximum likelihood estimate.',
    approach: 'Evaluate the Gaussian noise density at each residual xᵢ − y. Independence lets you multiply the densities. Take the negative log and minimise the terms that depend on y.',
    scope: 'all', button: 'Use all three readings in the plot',
    solution: `<li>Given y, the readings are independent. The residual xᵢ − y has Gaussian density f<sub>ε</sub>, so the joint likelihood is<div class="math">L(y) = ∏<sub>i=1</sub><sup>3</sup> f<sub>ε</sub>(x<sub>i</sub> − y) = (√(2π)σ)⁻³ exp[−Σ<sub>i</sub>(x<sub>i</sub> − y)² / (2σ²)].</div></li>
      <li>The squared residual sums are 1.25 at y = 1 and 0.5 at y = 1.5. Hence L(1)/L(1.5) = exp[−(1.25 − 0.5)/0.5] ≈ 0.223.</li>
      <li>The negative log likelihood is the squared residual sum divided by 2σ², plus a constant in y. The derivative of the squared residual sum is 2Σᵢ(y − xᵢ). Setting it to zero gives ŷ<sub>ML</sub> = x̄ = 1.5, the unique minimum of the quadratic.</li>
      <li>With Laplace noise the negative log uses Σᵢ|xᵢ − y|. A sample median minimises this sum. These three readings have the same mean and median, while the two likelihood curves have different shapes.</li>`,
  }],
  posterior: [{
    title: '4. Derive the posterior from Bayes’ rule',
    problem: 'The same pixel gives readings D = (1, 1.5, 2). Assume xᵢ = y + εᵢ with independent Gaussian errors εᵢ ∼ 𝒩(0, 0.5²) and prior Y ∼ 𝒩(0, 1). Find the posterior mean and variance. Explain the role of p(D).',
    approach: 'Multiply likelihood by prior. Collect the terms in y in the exponent and complete the square. Read off the mean and variance.',
    scope: 'all', button: 'Use all three readings in the plot',
    solution: `<li><strong>Write Bayes’ rule.</strong> Since p(D) is constant in y, the shape of p(y | D) follows from the product L(y)p(y). The Gaussian likelihood contributes exp[−Σᵢ(xᵢ − y)²/(2σ²)] and the prior contributes exp[−y²/2], up to factors constant in y.</li>
      <li><strong>Expand the squared residuals.</strong> The sum of the readings is 4.5, and the sum of their squares is 29/4.
        <div class="math">Σ<sub>i</sub>(x<sub>i</sub> − y)² = 3y² − 2(4.5)y + 29/4 = 3y² − 9y + 29/4.</div></li>
      <li><strong>Combine likelihood and prior.</strong> Since 1/(2σ²) = 2, the product has the form exp[−E(y)] up to a constant factor.
        <div class="math">E(y) = 2(3y² − 9y + 29/4) + y²/2 = (13/2)y² − 18y + 29/2.</div></li>
      <li><strong>Complete the square.</strong> Factoring out 13/2 leaves y² − 2(18/13)y. Adding and subtracting (18/13)² inside the bracket gives
        <div class="math">E(y) = (13/2)(y − 18/13)² + 53/26.</div></li>
      <li><strong>Read off the Gaussian parameters.</strong> Match the exponent to −(y − μ)²/(2v), with v the variance. Thus μ = 18/13 and v = 1/13. The additive constant in E(y) contributes the same factor at every y. Dividing the full likelihood times prior by p(D) normalises the density over y.</li>`,
  }],
  map: [{
    title: '5. Build the MAP objective and solve it',
    problem: 'For the same readings (1, 1.5, 2), σ = 0.5 and Y ∼ 𝒩(0, 1), derive a MAP estimate without first normalising the posterior. Compare it with the ML estimate.',
    approach: 'Take the negative log of the Bayes numerator. Keep every term that depends on y. Differentiate the resulting quadratic and check that it is convex.',
    scope: 'all', button: 'Use all three readings in the plot',
    solution: `<li>The likelihood supplies 2Σᵢ(xᵢ − y)². The prior adds y²/2. The evidence and Gaussian normalising factors are constant in y.</li>
      <li>The derivative is 4(3y − 4.5) + y = 13y − 18. The second derivative is 13, so the minimum is at ŷ<sub>MAP</sub> = 18/13 ≈ 1.385.</li>
      <li>The ML estimate is 1.5. The zero-mean prior pulls the MAP estimate towards zero. The posterior mean equals the mode here because the posterior is Gaussian.</li>`,
  }],
  signal: [{
    title: '6. Derive a reconstruction objective with TV',
    problem: 'Let x = (0, 2) with independent Gaussian noise of variance σ². Use a TV penalty of strength β in the negative log prior. Derive the objective. At the rescaled weight λ = 1, which candidate has lower energy, (0, 2) or (1, 1)?',
    approach: 'Write one squared residual per pixel and one TV term for the pair. Compare both the data and prior costs for each candidate.',
    solution: `<li>The negative log posterior gives Σᵢ(xᵢ − yᵢ)²/(2σ²) + β|y₂ − y₁| up to constants. Multiplying by σ² yields ½Σᵢ(xᵢ − yᵢ)² + λ|y₂ − y₁|, where λ = σ²β.</li>
      <li>At λ = 1, the first candidate has data cost 0 and TV cost 2. The second has data cost 1 and TV cost 0. The second has lower energy among the two candidates.</li>
      <li>TV penalises differences between neighbours. If the jump is a real edge, increasing λ can also reduce its contrast.</li>`,
  }],
};

function lessonLead(id) {
  const exercises = lessonExercises[id].map(exercise => `<article class="class-exercise">
    <h4>${exercise.title}</h4><p>${exercise.problem}</p>
    <p class="exercise-approach"><strong>How to start</strong> ${exercise.approach}</p>
    <details><summary>Show worked solution</summary><ol>${exercise.solution}</ol></details>
    ${exercise.scope ? `<button type="button" class="secondary exercise-plot" data-example-scope="${exercise.scope}">${exercise.button}</button>` : ''}
  </article>`).join('');
  return `<div class="lesson-model">${lessonModels[id]}</div><section class="class-exercises" aria-label="In-class worked exercises"><h3>Work through in class</h3>${exercises}</section>`;
}

function guided_inverse(){
  const clean = [0, 0, 0, 1, 1, 1, 1];
  section('inverse',`<h3>Measure the same signal</h3><button type="button" id="measure-again">Measure again</button><p class="hint">The initial measurement is a fixed teaching example. Each new draw adds independent Gaussian noise with σ = ${fmt(sensorSigma,2)} to every pixel. The likelihood experiment lets you explore other noise levels.</p><label class="check-label"><input id="reveal" type="checkbox" ${S.reveal?'checked':''}> Reveal the clean reference</label><p class="hint">This synthetic example has a known reference. Resetting restores the original worked example and clears earlier measurements.</p><button class="secondary" id="reset-example">Reset worked example</button>`,`<div class="info"><strong>Question.</strong> What changes when the same signal is measured again? Compare the observations and reveal the clean signal.</div>${box('Repeated measurements of a row of pixels','inverse-plot','The step stays fixed. The orange dots show the latest measurement; lighter dots show earlier measurements. On the likelihood slide, choose “From the first experiment” to use these readings of the highlighted pixel.')} ${key([['#c77835','Current observation'],['#e9c6a4','Earlier observations'],['#1688b3','Clean reference (when revealed)']])}${vals([['Measurements in series','measurement-count'],['Latest selected value','measurement-latest'],['Mean at selected pixel','measurement-mean']])}<div class="math">observation = clean intensity + noise &nbsp; · &nbsp; x = y + ε</div><p class="insight">A single measurement does not reveal its noise. Repeated independent measurements provide more evidence about the same clean intensity. The next experiment compares a single reading with the full set of readings from this pixel.</p>`);
  function draw(){
    const samples=S.measurements, current=samples[samples.length-1], nums=samples.flat().concat(clean), lo=Math.floor(Math.min(-.5,...nums)*2)/2, hi=Math.ceil(Math.max(2,...nums)*2)/2;
    const x=i=>70+i*61, y=v=>210-(v-lo)/(hi-lo)*170;
    let svg=axes()+`<rect x="${x(3)-20}" y="35" width="40" height="185" fill="#e1f0f8"/><line x1="42" x2="472" y1="${y(0)}" y2="${y(0)}" stroke="#c1d2dc"/>`;
    for(let i=0;i<=4;i++){let tick=lo+(hi-lo)*i/4;svg+=`<text x="36" y="${y(tick)+4}" text-anchor="end" font-size="10">${fmt(tick,1)}</text>`}
    if(S.reveal)svg+=`<path d="M ${x(0)} ${y(0)} H ${(x(2)+x(3))/2} V ${y(1)} H ${x(6)}" fill="none" stroke="#1688b3" stroke-width="3"/>`;
    samples.slice(0,-1).forEach(arr=>arr.forEach((v,i)=>{svg+=`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#c77835" fill-opacity="0.22"/>`}));
    current.forEach((v,i)=>{svg+=`<line x1="${x(i)}" y1="${y(0)}" x2="${x(i)}" y2="${y(v)}" stroke="#c77835" stroke-width="4"/><circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#c77835"/>`;if(S.reveal)svg+=`<circle cx="${x(i)}" cy="${y(clean[i])}" r="5" fill="#1688b3" stroke="white" stroke-width="2"/>`;svg+=`<text x="${x(i)}" y="234" font-size="10" text-anchor="middle">${i+1}</text>`});
    svg+=`<text x="210" y="255" font-size="12">pixel position</text><text x="14" y="130" font-size="12" text-anchor="middle" transform="rotate(-90 14 130)">intensity</text>`;
    $('inverse-plot').innerHTML=svg;
    $('measurement-count').textContent=samples.length;$('measurement-latest').textContent=fmt(current[pixelIndex],2);$('measurement-mean').textContent=fmt(samples.reduce((sum,row)=>sum+row[pixelIndex],0)/samples.length,2);
  }
  $('measure-again').onclick=()=>{
    const gaussian=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
    const next = clean.map(value => value + sensorSigma * gaussian());
    S.measurements.push(next);
    S.evidenceSource = 'recorded';
    S.evidenceScope = 'all';
    draw();
  };
  $('reveal').onchange=e=>{S.reveal=e.target.checked;draw()};
  $('reset-example').onclick = () => {
    S.measurements = [S.measurements[0]];
    S.evidenceSource = 'recorded';
    S.evidenceScope = '0';
    S.sigma = sensorSigma;
    S.tau = 1;
    S.guess = 1;
    render();
    $('reset-example').focus();
  };
  draw();
  positionNoiseExtension();
}
function positionNoiseExtension(){
  const workspace=$('lab').querySelector('.workspace');
  workspace.insertAdjacentHTML('beforeend',`<details class="solution position-extension"><summary>Optional extension: what if the position is noisy too?</summary>
    <p>The pixel model above treats position as known. In another problem, the coordinates of a measured point may both be uncertain. Consider a straight line through a known origin and one further observation, <strong>(u, v) = (2, 2)</strong>. What underlying line could have produced it?</p>
    <div class="lab"><aside class="controls"><h3>Try a possible explanation</h3>
      ${range('latent-u','Possible true position t',1,3,.1)}
      ${range('latent-v','Possible true value z',2.5,1,3,.1)}
      <button id="position-reset" class="secondary" type="button">Reset example</button>
      <p class="hint">The sliders propose a latent point. They do not fit a model to data or calculate probabilities.</p>
    </aside><div class="viz"><div class="info"><strong>Observation model:</strong> u = t + δ and v = z + ε, with z = a t. The observed point stays fixed as you try possible true points and slopes.</div>
      ${box('One observation, several possible lines','position-plot','The known origin is exact in this example. The arrows show how the possible true point differs from the measurement.')}
      ${key([['#c77835','Measured point (u, v)'],['#1688b3','Possible true point (t, z) and line']])}
      ${vals([['Possible slope a = z / t','position-slope'],['Position error δ = u - t','position-du'],['Value error ε = v - z','position-dv']])}
    </div></div>
    <div class="position-explanation"><h3>Compare the assumptions</h3>
      <p><strong>Known positions:</strong> If t = u = 2 and the line passes through the known origin, least squares using this one point gives a = v/u = 1. With a fixed, correctly specified design and suitable zero-mean errors, ordinary or weighted least squares can be BLUE. Unbiasedness alone is not enough; the noise covariance matters.</p>
      <p><strong>Uncertain positions:</strong> If the true position is t = 1 and true value is z = 2.5, the same observation is explained by a = 2.5, δ = 1 and ε = -0.5. This is a possible explanation, not a fitted or necessarily probable one. Treating u as exact when it is noisy generally invalidates the usual BLUE argument.</p>
      <p>With many points, an errors-in-variables model treats the true positions as unknown and requires assumptions about the noise in both coordinates. For independent Gaussian errors with known standard deviations, a fitting objective can include both residuals:</p>
      <div class="math">min<sub>a, t₁, …, tₙ</sub> Σᵢ [(uᵢ - tᵢ)²/(2σ<sub>u</sub>²) + (vᵢ - a tᵢ)²/(2σ<sub>v</sub>²)]</div>
      <p>This example has too little information to identify a unique line from the observation alone. Noise models, additional observations or prior information are needed to compare explanations.</p>
      <details class="solution"><summary>Worked question</summary><p><strong>Question:</strong> The observation is (2, 2). Compare a line through the origin if its true point is (2, 2) with one whose true point is (1, 2.5). Which slope is correct?</p><p><strong>Solution:</strong> The first explanation gives a = 2/2 = 1 with no coordinate error. The second gives a = 2.5/1 = 2.5 with position error 1 and value error -0.5. Both produce the observed point; the observation by itself does not decide which line is correct.</p></details>
    </div></details>`);
  let u=1,v=2.5;
  function draw(){
    const px=t=>60+90*t, py=z=>220-45*z, ux=px(u),vy=py(v), ox=px(2),oy=py(2), scale=3.5/Math.max(u,v);
    $('position-plot').innerHTML=`${axes(60,220,360,180)}<path d="M ${px(0)} ${py(0)} L ${px(u*scale)} ${py(v*scale)}" stroke="#1688b3" stroke-width="3" fill="none"/><path d="M ${ux} ${vy} H ${ox} V ${oy}" stroke="#c77835" stroke-dasharray="5 4" stroke-width="2" fill="none"/><circle cx="${ux}" cy="${vy}" r="6" fill="#1688b3"/><circle cx="${ox}" cy="${oy}" r="6" fill="#c77835"/><circle cx="${px(0)}" cy="${py(0)}" r="4" fill="#16354f"/><text x="${Math.min(ux+9,400)}" y="${vy-9}" font-size="12">possible true point</text><text x="${ox+9}" y="${oy+18}" font-size="12">observed (2, 2)</text><text x="195" y="251" font-size="12">position</text><text x="15" y="130" font-size="12" transform="rotate(-90 15 130)" text-anchor="middle">value</text><text x="55" y="237" font-size="11">0</text><text x="${ox-4}" y="237" font-size="11">2</text><text x="43" y="${oy+4}" font-size="11">2</text>`;
    $('position-slope').textContent=fmt(v/u,2);$('position-du').textContent=fmt(2-u,2);$('position-dv').textContent=fmt(2-v,2);
  }
  bind('latent-u',x=>{u=x;draw()});bind('latent-v',x=>{v=x;draw()});
  $('position-reset').onclick=()=>{u=1;v=2.5;$('latent-u').value=u;$('latent-v').value=v;$('latent-u-out').textContent=fmt(u,2);$('latent-v-out').textContent=fmt(v,2);draw()};draw();
}

function guided_likelihood() {
  section('likelihood', evidenceControls(`<label class="check-label"><input id="compare-laplace" type="checkbox" ${S.showLaplace ? 'checked' : ''}> Compare Laplace noise</label>`), `
    <p id="pixel-evidence" class="step-state" aria-live="polite" tabindex="-1"></p>
    ${box('Likelihood of the selected measurements', 'likelihood-plot', 'The blue dots on the axis show the readings used to compute the curve. Each curve is divided by its peak so you can compare widths.')}
    <div id="likelihood-key"></div>
    <div class="table-wrap"><table class="likelihood-values"><caption>Compare two candidate intensities under Gaussian noise</caption>
      <thead><tr><th scope="col">Candidate y</th><th scope="col">Squared residual sum</th><th scope="col">Log likelihood</th></tr></thead>
      <tbody><tr><th scope="row">1</th><td id="residual-a"></td><td id="log-a"></td></tr><tr><th scope="row">1.5</th><td id="residual-b"></td><td id="log-b"></td></tr></tbody></table></div>
    ${vals([['Likelihood ratio L(1) / L(1.5)', 'read-ratio'], ['Gaussian ML estimate', 'read-ml'], ['Gaussian likelihood width σ / √n', 'read-width']])}`,
    worked('Derive the squared error term', `<p>Conditional independence lets us multiply the densities. Taking the negative log gives</p>
      <div class="math">−log L(y) = n log(√(2π)σ) + Σ<sub>i</sub>(x<sub>i</sub> − y)² / (2σ²).</div>
      <p>With σ fixed, the first term is constant in y. The derivative of the remaining term is Σ<sub>i</sub>(y − x<sub>i</sub>)/σ², which vanishes at the sample mean x̄. This is the running mean from the first experiment.</p>`));

  function draw() {
    const evidence = pixelEvidence();
    showEvidence(evidence);
    const min = evidence.series.reduce((low, value) => Math.min(low, value - 2 * S.sigma), -1);
    const max = evidence.series.reduce((high, value) => Math.max(high, value + 2 * S.sigma), 3);
    const relativeLikelihood = candidate => Math.exp(-0.5 * ((candidate - evidence.mean) / evidence.likelihoodWidth) ** 2);
    const markers = evidence.values.map(value => {
      const x = 42 + 430 * (value - min) / (max - min);
      return `<circle cx="${x}" cy="220" r="4" fill="#146a91" stroke="white" stroke-width="1" class="reading-dot"/>`;
    }).join('');
    let plot = estimatorAxes(min, max, 'relative likelihood (peak = 1)') +
      curve(path(relativeLikelihood, min, max, 0, 1.05, 400), '#c77835');
    const legend = [['#c77835', 'Gaussian noise']];
    if (S.showLaplace) {
      const sorted = evidence.values.slice().sort((left, right) => left - right);
      const median = sorted[Math.floor(sorted.length / 2)];
      const absoluteResidualSum = candidate => evidence.values.reduce((total, value) => total + Math.abs(value - candidate), 0);
      const minimum = absoluteResidualSum(median);
      const scale = S.sigma / Math.sqrt(2);
      const laplaceLikelihood = candidate => Math.exp(-(absoluteResidualSum(candidate) - minimum) / scale);
      plot += curve(path(laplaceLikelihood, min, max, 0, 1.05, 400), '#8063a5', 3, '5 3');
      legend.push(['#8063a5', 'Laplace noise']);
    }
    $('likelihood-plot').innerHTML = plot + markers;
    $('likelihood-key').innerHTML = key(legend);

    const squaredA = evidence.residualSum(1), squaredB = evidence.residualSum(1.5);
    const normalisation = evidence.count * Math.log(Math.sqrt(2 * Math.PI) * S.sigma);
    const factor = 1 / (2 * S.sigma ** 2);
    const logRatio = (squaredB - squaredA) * factor;
    $('residual-a').textContent = fmt(squaredA, 3);
    $('residual-b').textContent = fmt(squaredB, 3);
    $('log-a').textContent = fmt(-normalisation - squaredA * factor, 3);
    $('log-b').textContent = fmt(-normalisation - squaredB * factor, 3);
    $('read-ratio').textContent = Math.abs(logRatio) > 10 ? `exp(${fmt(logRatio, 2)})` : Math.exp(logRatio).toPrecision(3);
    $('read-ml').textContent = fmt(evidence.mean, 3);
    $('read-width').textContent = fmt(evidence.likelihoodWidth, 3);
  }
  $('compare-laplace').onchange = event => { S.showLaplace = event.target.checked; draw(); };
  hookEvidence(draw);
}

function guided_posterior() {
  section('posterior', evidenceControls(range('tau', 'Prior standard deviation τ', S.tau, .4, 3, .1)), `
    <p id="pixel-evidence" class="step-state" aria-live="polite" tabindex="-1"></p>
    <div class="math" aria-label="Equations for the plotted curves">
      <div><strong class="param-prior">Prior</strong> &nbsp; 𝒩(0, <span class="param-prior">τ²</span>) = 𝒩(0, <span class="param-prior" id="plot-prior-variance"></span>)</div>
      <div><strong class="param-noise">Rescaled likelihood</strong> &nbsp; 𝒩(<span class="param-data">x̄</span>, <span class="param-noise">σ²</span>/<span class="param-data">n</span>) = 𝒩(<span class="param-data" id="plot-likelihood-mean"></span>, <span class="param-noise" id="plot-likelihood-variance"></span>)</div>
      <div><strong class="param-result">Posterior</strong> &nbsp; 𝒩(<span class="param-result">μ, v</span>) = 𝒩(<span class="param-result" id="plot-posterior-mean"></span>, <span class="param-result" id="plot-posterior-variance"></span>)</div>
      <div><span class="param-result">v</span> = 1/(<span class="param-data">n</span>/<span class="param-noise">σ²</span> + 1/<span class="param-prior">τ²</span>), &nbsp;
        <span class="param-result">μ</span> = <span class="param-result">v</span>(<span class="param-data">n</span>/<span class="param-noise">σ²</span>)<span class="param-data">x̄</span></div>
    </div>
    <p>Each 𝒩 lists its mean and variance. The noise slider changes <span class="param-noise">σ</span>, the prior slider changes <span class="param-prior">τ</span>, and the selected readings determine their count <span class="param-data">n</span> and mean <span class="param-data">x̄</span>.</p>
    ${box('Prior, likelihood and posterior', 'posterior-plot', 'All curves have unit area as functions of y. The likelihood is rescaled here to compare shapes. The posterior combines that likelihood with the prior.')}
    ${key([['#8063a5','Prior'],['#c77835','Rescaled likelihood'],['#1688b3','Posterior']])}
    ${vals([['ML estimate x̄','read-ml'],['Posterior mean','read-mu'],['Posterior variance','read-var']])}
    <p class="insight">Select reading 2 (x = 1.5) from the worked example, then select all three readings. Both selections have mean 1.5. The tighter likelihood from three observations gives the prior less influence.</p>`,
    worked('Derive the posterior mean and variance', `<p>Collect the terms involving y in the negative log of L(y)p(y). They are ½(n/σ² + 1/τ²)y² − (Σ<sub>i</sub>x<sub>i</sub>/σ²)y.</p>
      <p>Completing the square gives ½v⁻¹(y − μ)² plus a constant. The posterior is Gaussian with</p>
      <div class="math">v = (n/σ² + 1/τ²)⁻¹, &nbsp; μ = v Σ<sub>i</sub>x<sub>i</sub>/σ².</div>`));

  hookEvidence(() => {
    const evidence = pixelEvidence();
    showEvidence(evidence);
    const min = evidence.series.reduce((low, value) => Math.min(low, value - 2 * S.sigma), Math.min(-1, -2 * S.tau));
    const max = evidence.series.reduce((high, value) => Math.max(high, value + 2 * S.sigma), Math.max(3, 2 * S.tau));
    const posteriorWidth = Math.sqrt(evidence.posteriorVariance);
    const peak = 1 / (Math.sqrt(2 * Math.PI) * Math.min(evidence.likelihoodWidth, S.tau, posteriorWidth));
    const prior = y => gaussianDensity(y, 0, S.tau);
    const likelihood = y => gaussianDensity(y, evidence.mean, evidence.likelihoodWidth);
    const posterior = y => gaussianDensity(y, evidence.posteriorMean, posteriorWidth);
    $('posterior-plot').innerHTML = estimatorAxes(min, max, 'density in y') +
      curve(path(prior, min, max, 0, peak * 1.1, 400), '#8063a5', 3, '5 3') +
      curve(path(likelihood, min, max, 0, peak * 1.1, 400), '#c77835', 3, '5 3') +
      curve(path(posterior, min, max, 0, peak * 1.1, 400), '#1688b3');
    $('read-ml').textContent = fmt(evidence.mean, 3);
    $('plot-prior-variance').textContent = fmt(S.tau ** 2, 3);
    $('plot-likelihood-mean').textContent = fmt(evidence.mean, 3);
    $('plot-likelihood-variance').textContent = (evidence.likelihoodWidth ** 2).toPrecision(3);
    $('plot-posterior-mean').textContent = $('read-mu').textContent = fmt(evidence.posteriorMean, 3);
    $('plot-posterior-variance').textContent = $('read-var').textContent = fmt(evidence.posteriorVariance, 3);
  });

}

function guidedMap() {
  section('map', evidenceControls(range('tau', 'Prior standard deviation τ', S.tau, .4, 3, .1) +
    range('guess', 'Candidate estimate y', S.guess, -2, 4, .01)), `
    <p>For the Gaussian model, the energy in the plot is</p>
    <div class="math">E(y) = Σ<sub>i</sub>(x<sub>i</sub> − y)² / (2σ²) + y² / (2τ²)</div>
    <p id="pixel-evidence" class="step-state" aria-live="polite" tabindex="-1"></p>
    ${box('Data term, prior term and total energy', 'map-energy', 'The open marker is your candidate. The filled marker identifies the minimum of the total energy.')}
    ${key([['#c77835','Data term'],['#8063a5','Prior term'],['#1688b3','Total energy']])}
    ${vals([['Data cost at candidate','read-data'],['Prior cost at candidate','read-prior'],['Total cost at candidate','read-total']])}
    ${vals([['Maximum likelihood estimate','read-ml'],['MAP estimate','read-map']])}`,
    worked('Derive the minimiser', `<div class="math">E′(y) = Σ<sub>i</sub>(y − x<sub>i</sub>) / σ² + y / τ²<br>
      E′(ŷ<sub>MAP</sub>) = 0 &nbsp; ⇒ &nbsp; ŷ<sub>MAP</sub> = (Σ<sub>i</sub>x<sub>i</sub> / σ²) / (n / σ² + 1 / τ²).</div>
      <p>The second derivative n/σ² + 1/τ² is positive, so the stationary point is the unique minimum. Here the posterior is Gaussian, so its mean and mode coincide.</p>`));

  function draw() {
    const evidence = pixelEvidence();
    showEvidence(evidence);
    const dataCost = y => evidence.residualSum(y) / (2 * S.sigma ** 2);
    const priorCost = y => y ** 2 / (2 * S.tau ** 2);
    const totalCost = y => dataCost(y) + priorCost(y);
    const min = Math.min(-1, S.guess - 0.15, evidence.mean - 0.5);
    const max = Math.max(3, S.guess + 0.15, evidence.mean + 0.5);
    const ceiling = 1.08 * Math.max(totalCost(min), totalCost(max));
    const marker = (y, fill) => `<circle cx="${42 + 430 * (y - min) / (max - min)}" cy="${220 - 185 * totalCost(y) / ceiling}" r="5" fill="${fill}" stroke="#1688b3" stroke-width="2"/>`;
    $('map-energy').innerHTML = estimatorAxes(min, max, 'energy') +
      curve(path(dataCost, min, max, 0, ceiling), '#c77835', 2, '5 3') +
      curve(path(priorCost, min, max, 0, ceiling), '#8063a5', 2, '5 3') +
      curve(path(totalCost, min, max, 0, ceiling), '#1688b3') +
      marker(S.guess, '#fff') + marker(evidence.posteriorMean, '#1688b3');
    $('read-data').textContent = fmt(dataCost(S.guess), 3);
    $('read-prior').textContent = fmt(priorCost(S.guess), 3);
    $('read-total').textContent = fmt(totalCost(S.guess), 3);
    $('read-ml').textContent = fmt(evidence.mean, 3);
    $('read-map').textContent = fmt(evidence.posteriorMean, 3);
  }
  bind('guess', value => { S.guess = value; draw(); });
  hookEvidence(draw);

}

function render() {
  nav();
  ({inverse: guided_inverse, likelihood: guided_likelihood, posterior: guided_posterior,
    map: guidedMap, signal})[S.section]();
}

function selectSectionFromHash() {
  const hash = location.hash.slice(1);
  const id = hash === 'prior' ? 'posterior' : hash;
  if (!sections.some(([sectionId]) => sectionId === id)) return false;
  S.section = id;
  return true;
}
selectSectionFromHash();
window.addEventListener('hashchange', () => {
  if (selectSectionFromHash()) render();
});
render();
