function picker(panel, title, options, initial = 0) {
  const label = document.createElement('label');
  const select = document.createElement('select');
  options.forEach(name => select.add(new Option(name)));
  select.selectedIndex = initial;
  label.append(title, select);
  panel.querySelector('.pickers').append(label);
  panel.hidden = false;
  return select;
}

function draw(panel, rows, scale, format, note) {
  const plot = panel.querySelector('.plot') || panel;
  plot.replaceChildren();
  for (const [name, value] of rows) {
    const row = document.createElement('div');
    if (name.startsWith('LIFT-')) row.className = 'injected';
    const track = document.createElement('span');
    const bar = document.createElement('i');
    const score = document.createElement('b');
    bar.style.width = (100 * value / scale) + '%';
    track.append(bar);
    score.textContent = format(value);
    row.append(modelIcons[name] ? modelLabel(name) : name, track, score);
    plot.append(row);
  }
  if (note) panel.querySelector('small').textContent = note;
}

const wordPanel = document.querySelector('#words');
const wordChoices = wordPanel.querySelector('.switches');
const columns = ['Bengali','Arabic','French','Hindi'].map((name,i) =>
  picker(wordPanel, 'Language ' + (i+1), Object.keys(vocabulary), Object.keys(vocabulary).indexOf(name))
);

function translateWord() {
  const index = [...wordChoices.children].findIndex(btn => btn.getAttribute('aria-pressed') === 'true');
  wordPanel.querySelector('.translations').replaceChildren(...columns.map(select => {
    const term = document.createElement('bdi');
    term.dataset.name = select.value;
    term.textContent = vocabulary[select.value][index];
    return term;
  }));
}

learnerWords.forEach(word => {
  const button = document.createElement('button');
  button.textContent = word;
  button.onclick = () => {
    for (const item of wordChoices.children) item.setAttribute('aria-pressed', item === button);
    translateWord();
  };
  wordChoices.append(button);
});
wordPanel.onchange = translateWord;
wordChoices.firstChild.click();

const rank = document.querySelector('#ranking');
const breakdown = picker(rank, 'Compare', ['Overall retention','Resource level','Language family','Script','Words split','Vocabulary size','Tokenizer efficiency']);
const groups = [
  [], ['High','Middle','Low'], ['Indo-European','Niger-Congo','Austronesian','Dravidian','Other families'],
  ['Latin','Arabic','Cyrillic','Other scripts']
];
const group = picker(rank, 'Group', []);
function rankModels() {
  const i = breakdown.selectedIndex;
  const index = [1,3,6,11,1,0,2][i] + Math.max(group.selectedIndex,0);
  const rows = Object.entries(tokenizerStats).map(([name, values]) =>
    [name, i === 4 ? 100 - values[index] : values[index]]
  ).sort((a,b) => i === 4 ? a[1]-b[1] : b[1]-a[1]);
  const unit = i === 5 ? 'Number of entries in the tokenizer vocabulary.'
    : i === 6 ? 'Retention adjusted for vocabulary size. Higher scores indicate more efficient use of vocabulary space.'
    : i === 4 ? 'Percentage of learner words split into multiple tokens. Lower is better.'
    : 'Mean single-token retention across languages in this selection.';
  draw(rank, rows, i === 5 ? 300000 : i === 6 ? 4 : 100,
    value => i === 5 ? value.toLocaleString('en-US') : value.toFixed(2) + (i === 6 ? '' : '%'), 'Table 1 · ' + unit);
}
breakdown.onchange = () => {
  const names = groups[breakdown.selectedIndex] || [];
  group.replaceChildren(...names.map(name => new Option(name)));
  group.parentElement.hidden = !names.length;
  rankModels();
};
group.onchange = rankModels;
breakdown.onchange();

const allocation = document.querySelector('#allocation');
const tokenizer = picker(allocation, 'Tokenizer', Object.keys(expansion));
const corpus = picker(allocation, 'Corpus', ['FLORES+', 'FineWeb2']);
const metrics = [
  'Corpus tokens (thousands)', 'Mean token premium', 'Fairness Gini', 'Maximum token premium',
  'Tokens per byte', 'Tokens per word', 'Fairness Gini', 'Share of words split',
  'New token share (%)', 'New vocabulary used (%)'
];
const metric = picker(allocation, 'Metric', []);
function compareBudgets() {
  const k = metric.selectedIndex;
  const web = corpus.selectedIndex;
  const index = k < 4 ? 4 * web + k : 4 + k + 2 * web;
  const rows = Object.entries(expansion[tokenizer.value])
    .filter(([,values]) => values[index] !== undefined)
    .map(([name, values]) => [name, values[index]]);
  const notes = [
    'Average token count per language. Lower means more compact text.',
    'Extra tokens relative to English, averaged across target languages.',
    'Lower values indicate a more even distribution of token costs across languages.',
    'The largest token premium over English among the languages in this comparison.',
    'Average number of tokens per byte of web text.',
    'Fewer pieces per word means less fragmentation.',
    'Lower values indicate more even token costs per byte across languages.',
    'Fraction of words represented by multiple tokens.',
    'Percentage of corpus tokens that come from the added vocabulary.',
    'Percentage of distinct new entries used at least once in the corpus.'
  ];
  const scale = k >= 4 ? 100 : Math.max(...rows.map(([,value]) => value));
  draw(allocation, rows, scale, v => k >= 4 ? v.toFixed(1) + '%' : v.toFixed(index === 0 ? 1 : 3),
    (k >= 4 ? 'Table 3' : 'Table 2') + ' · ' + notes[index < 8 ? index : k+4] + ' Greedy adds every eligible word.');
}
corpus.onchange = () => {
  const offset = corpus.selectedIndex * 4;
  metric.replaceChildren(...[...metrics.slice(offset, offset+4), ...metrics.slice(8)].map(name => new Option(name)));
  metric.selectedIndex = 2;
  compareBudgets();
};
tokenizer.onchange = metric.onchange = compareBudgets;
corpus.onchange();

draw(document.querySelector('#same-size'), [
  ['Standard BPE',7.32],['Continued BPE',7.08],['AdaptBPE',7],['ParityBPE',6.44],['25K BPE + 5K LexCore',55.61]
], 100, value => value.toFixed(2) + '%');

const training = document.querySelector('#training');
const measures = ['Information parity (%)','QA accuracy (%)','Translation from English (chrF)',
  'Translation into English (chrF)','Mean translation (chrF)','Tokens/s from English','Tokens/s into English','Words/s'];
const task = picker(training, 'Metric', measures);
const extended = training.querySelector('input');
training.onchange = () => {
  const k = task.selectedIndex;
  const rows = Object.entries(runs).slice(0, extended.checked ? 5 : 4).map(([name,scores]) => [name,scores[k]]);
  const description = k === 0 ? 'Information parity compares how readily the model predicts equivalent texts across languages relative to English.'
    : k === 1 ? 'Percentage of correct answers to multiple-choice questions.'
    : k < 5 ? 'chrF measures character sequence overlap with a reference translation.'
    : 'Decoding speed measured during translation.';
  draw(training, rows, [100,100,50,50,50,15,15,10][k], v => v.toFixed(k === 7 ? 2 : 1) + (k < 2 ? '%' : ''),
    'Table 5 · CPT = continued pretraining. ' + description);
};
training.onchange();

const downstream = document.querySelector('#downstream');
const languageMetric = picker(downstream, 'Metric', measures.slice(1,5));
downstream.onchange = () => {
  const k = languageMetric.selectedIndex;
  draw(downstream, Object.entries(byLanguage).map(([name,values]) => [name,values[k]]),
    k === 0 ? 100 : 50, v => v.toFixed(1) + (k === 0 ? '%' : ''));
};
downstream.onchange();

// Link the learner-list examples to the language-level audit (Table 14).
const exampleModel = picker(wordPanel, 'Tokenizer', Object.keys(retention));
wordPanel.querySelector('.translations').after(exampleModel.parentElement);
exampleModel.parentElement.style.display = 'block';
const exampleCoverage = document.createElement('p');
exampleCoverage.setAttribute('aria-live', 'polite');
wordPanel.append(exampleCoverage);
function showCoverage() {
  const rates = columns.map(select => {
    const i = languages.indexOf(select.value);
    return select.value + ': ' + (i < 0 ? 'not audited' : retention[exampleModel.value][i].toFixed(1) + '%');
  });
  exampleCoverage.textContent = 'Share of all learner words kept whole (Table 14): ' + rates.join(' · ');
}
columns.forEach(select => select.addEventListener('change', showCoverage));
exampleModel.onchange = showCoverage;
showCoverage();
