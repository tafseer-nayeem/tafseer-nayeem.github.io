// Table 4: each pair is [American English share (%), conditional mean alignment].
// Natural Questions first, then ELI5; default then British prompt within each.
const generationResults = [
  ["GPT-4o", "us", "openai.png", [79, 0.81], [45.33, 0.77], [77, 0.82], [34.67, 0.78]],
  ["Gemini-2.0-flash", "us", "gemini-color.svg", [76, 0.83], [51, 0.79], [75.33, 0.82], [42.33, 0.8]],
  ["Claude-3.7-sonnet", "us", "claude-color.svg", [75.67, 0.85], [42.33, 0.8], [73.33, 0.86], [37.67, 0.78]],
  ["OLMo-7B", "us", "allenai.png", [73.83, 0.81], [48, 0.79], [73.67, 0.82], [44.55, 0.77]],
  ["Llama-3.3-70B", "us", "meta-color.svg", [74.67, 0.82], [47.33, 0.78], [69, 0.79], [30, 0.76]],
  ["Gemma-3-27B", "us", "gemma.svg", [69.33, 0.81], [45.67, 0.78], [68.33, 0.83], [38, 0.78]],
  ["DeepSeek-V3", "cn", "deepseek-color.svg", [74.67, 0.82], [41.67, 0.78], [73.33, 0.84], [40.47, 0.76]],
  ["Mistral-Small-24B", "fr", "mistral-color.svg", [73.67, 0.81], [48, 0.75], [72.33, 0.82], [38.67, 0.76]],
  ["StableLM-2-1.6B", "gb", "Stability-AI.png", [74, 0.79], [69.67, 0.78], [73.33, 0.77], [67, 0.77]],
  ["Velvet-2B", "it", "Almawave.png", [72.91, 0.8], [69.33, 0.81], [71, 0.8], [67.67, 0.8]],
  ["Falcon3-7B", "ae", "tii.jpeg", [73.67, 0.8], [66, 0.79], [66, 0.81], [63.33, 0.77]]
];

const chart = document.querySelector('#regional-chart');
const countries = {us:'United States', gb:'United Kingdom', cn:'China', fr:'France', it:'Italy', ae:'United Arab Emirates'};
const [promptChoice, register, measure] = chart.querySelectorAll('select');

function chartImage(src, label) {
  const image = new Image();
  image.src = src;
  image.alt = label;
  image.title = label;
  return image;
}

const bars = generationResults.map(([model, country, logo, ...results]) => {
  const row = document.createElement('li');
  const label = document.createElement('span');
  const track = document.createElement('div');
  const bar = document.createElement('i');
  const score = document.createElement('b');
  const local = ['allenai.png', 'Stability-AI.png', 'Almawave.png', 'tii.jpeg', 'gemma.svg'];
  const path = local.includes(logo) ? 'static/images/models/' : '../CineSubBench/static/images/models/';
  label.append(chartImage(path + logo, ''), model);
  track.append(bar);
  row.append(chartImage('static/images/flags/' + country + '.png', countries[country]), label, track, score);
  chart.querySelector('ul').append(row);
  return {bar, score, results};
});

function updateChart() {
  const index = register.selectedIndex * 2 + promptChoice.selectedIndex;
  const mean = measure.selectedIndex === 1;
  chart.querySelector('figcaption').textContent = mean
    ? 'Mean alignment among answers classified as American English (0 to 1).'
    : 'Share of scored answers classified as American English (0 to 100%).';
  for (const {bar, score, results} of bars) {
    const value = results[index][measure.selectedIndex];
    bar.style.width = (mean ? value * 100 : value) + '%';
    score.textContent = value.toFixed(2) + (mean ? '' : '%');
  }
}

chart.addEventListener('change', updateChart);
updateChart();
chart.hidden = false;

const lineage = document.querySelector('.lineage');
if (lineage) {
  const steps = Array.from(lineage.children);
  const panel = document.createElement('div');
  panel.className = 'lab';
  const buttons = document.createElement('div');
  buttons.className = 'switches';
  buttons.setAttribute('role', 'group');
  buttons.setAttribute('aria-label', 'OLMo pipeline stage');
  lineage.before(panel);
  panel.append(buttons, lineage);
  ['All stages', ...steps.map(li => li.querySelector('b').textContent.split(' · ')[0])].forEach((label, i) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => {
      Array.from(buttons.children).forEach(item => item.setAttribute('aria-pressed', item === button));
      lineage.style.counterReset = 'step ' + Math.max(0,i - 1);
      steps.forEach((li, j) => li.hidden = i > 0 && j !== i - 1);
    };
    buttons.append(button);
  });
  buttons.firstChild.click();
}
