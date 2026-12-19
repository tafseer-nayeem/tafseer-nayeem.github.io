// Table 14. Columns follow the language order of the two original panels.
const languages = ["Arabic","Basque","Bengali","Burmese","Cebuano","Chichewa","Danish","Dutch","Filipino","Finnish","French","German","Greek","Gujarati","Haitian","Hausa","Hindi","Hungarian","Igbo","Indonesian","Irish","Italian","Japanese","Javanese","Kannada","Korean","Kyrgyz","Lithuanian","Malayalam","Marathi","Persian","Polish","Portuguese","Punjabi","Russian","Serbian","Shona","Sindhi","Sinhala","Somali","Spanish","Sundanese","Swedish","Tamil","Telugu","Thai","Turkish","Ukrainian","Urdu","Vietnamese","Xhosa","Yoruba","Zulu"];
const retention = {
  "GPT-4": [0.9,17.2,0,0.3,3.4,3.7,21.8,21.2,14.2,7,27,22.8,1,0,18.5,28.9,0.2,10.7,20.7,14.2,9.9,15.1,8.2,17.2,0,7.6,2.5,4.4,0.6,0,0.5,9.7,16,0.5,3.1,3.2,5.8,0.7,0.4,11.2,16.4,9.9,22,0,0,0.1,11.3,1.5,1.1,8.9,3.5,23.9,6.6],
  "GPT-5": [15.9,19.9,5.6,3.3,10.6,6.6,32.3,41.2,18.2,10.5,32.1,42.8,4.1,5.5,23.8,34.1,9.2,15.1,32.8,20.9,13.9,19.2,26.3,21.8,2,23.8,12.1,6.6,1.8,5.8,18,12.4,22.6,2.4,10.7,11.3,9.1,14.7,1.5,14.6,21.8,14.7,30.5,1.3,1.7,23.2,15.6,9.7,16.7,10,6.9,35.8,9.6],
  "gpt-oss-120b": [15.9,19.9,5.6,3.3,10.6,6.6,32.3,41.2,18.2,10.5,32.1,42.8,4.1,5.5,23.8,34.1,9.2,15.1,32.8,20.9,13.9,19.2,26.3,21.8,2,23.8,12.1,6.6,1.8,5.8,18,12.4,22.6,2.4,10.7,11.3,9.1,14.7,1.5,14.6,21.8,14.7,30.5,1.3,1.7,23.2,15.6,9.7,16.7,10,6.9,35.8,9.6],
  "aya-expanse-32b": [14.4,21.4,0,0.4,14,5.6,30.5,42.4,17.8,10.6,48.4,42.9,7.4,0,25.1,35.8,4.5,14.5,29.1,26.8,15.9,28.4,58.5,25,0,36.2,9.8,7.4,0.6,1.8,25.9,15.5,29,0.5,15.1,14,10.2,13.2,0.4,15.1,25.4,17.8,29.3,0.1,0,0.1,18.9,13.9,14.2,21.7,5.1,30,7.4],
  "Ministral-3-14B": [19.5,17.9,1.3,1.4,11.4,4.2,25.1,25.4,14.4,8.4,29,34.1,3.5,0.8,19.9,29.5,4.7,18.2,23.4,16.2,11.5,16.6,28.3,16.8,0.9,23.1,7.3,5.8,0.7,3.1,17.2,10.8,17.6,1.1,9.6,10.6,6.8,13.2,0.4,11.5,17,11.2,25.2,0.4,1,8.3,13.5,9,13.3,11.2,3.8,26,5.9],
  "Llama-3.1-70B": [9.3,17.4,0,0.3,8.1,4.4,22.3,21.5,14.3,7.6,27,23,4.7,0,19.8,29.4,2.7,11.7,23.3,14.9,10.8,15.2,28.8,18.1,0,23,5.2,4.9,0.6,0.8,14.8,10.2,16.3,0.5,8.2,8.6,6.1,10.1,0.4,11.2,16.6,10.5,22.5,0,0,11.4,14.8,9.2,9.2,9.7,3.7,25,6.7],
  "Qwen3-32B": [28.2,17.2,0.1,0.9,9.8,3.7,21.8,21.2,14.3,7,28.8,23.9,1,0.4,18.6,28.9,0.3,11.3,20.7,14.2,10.8,15.3,43,17.2,0.5,23.7,5.6,4.7,0.8,0,13.6,10.7,16.5,1,10.1,9.2,5.9,13.9,0.9,11.2,16.6,10,22.1,0.2,0.5,18,12.9,7.3,10.8,11.5,3.5,24.2,6.6],
  "gemma-3-27b": [14.2,22,28.8,9.5,13.9,5.7,33.1,34.9,19,10.4,43.8,44,4.4,6,25.6,35.2,34.1,17.1,29.3,27.8,14.4,27.1,66,24.9,2.2,30.4,9.6,7.9,3.2,22.4,20.2,14.1,27.6,1.9,14.6,13.1,9.3,13.2,2.5,15.3,26.9,18.1,32.2,10.1,3.5,40.9,17.1,11.9,19.2,18,5.6,29.9,7.7],
  "Olmo-3-1125-32B": [0.9,17.2,0,0.3,3.4,3.7,21.8,21.2,14.2,7,27,22.8,1,0,18.5,28.9,0.2,10.6,20.7,14.2,9.9,15.1,8.2,17.2,0,7.6,2.5,4.4,0.6,0,0.5,9.7,16,0.5,3.1,3.2,5.8,0.7,0.4,11.2,16.4,9.9,22,0,0,0.1,11.3,1.5,1.1,8.9,3.5,23.9,6.6],
  "DeepSeek-V3.2": [9.5,17.7,1.9,0.9,9.9,3.8,23.3,23.9,13.5,7.2,27.6,25.9,3.1,0.3,19.2,30,1.2,12.8,23.3,16.2,10.9,14.6,35.2,17.2,0.3,15.6,4.5,5.2,0.5,1,12,10.6,14,0.5,8.9,8.8,5.7,8.6,0.9,11.3,13.1,10.4,23.2,0.3,0.2,32.6,11.2,7.6,6.9,9.7,3.5,25.1,5.7]
};

const modelIcons = {
  'GPT-4': 'openai.png', 'GPT-5': 'openai.png', 'gpt-oss-120b': 'openai.png',
  'aya-expanse-32b': 'cohere.svg', 'Ministral-3-14B': 'mistral-color.svg',
  'Llama-3.1-70B': 'meta-color.svg', 'Qwen3-32B': 'qwen-color.svg',
  'gemma-3-27b': 'gemma.svg', 'Olmo-3-1125-32B': 'allenai.png', 'DeepSeek-V3.2': 'deepseek-color.svg'
};

function modelLabel(model) {
  const label = document.createElement('strong');
  const image = new Image(18, 18);
  const icon = modelIcons[model];
  const path = icon === 'cohere.svg' ? '' : ['gemma.svg','allenai.png'].includes(icon)
    ? '../LLM-structural-bias/static/images/models/' : '../CineSubBench/static/images/models/';
  image.src = path + icon;
  image.alt = '';
  label.append(image, model);
  return label;
}

const matrix = document.querySelector('#retention');
const selectors = [...matrix.querySelectorAll('select')];
const results = matrix.querySelector('[aria-live]');
function compare() {
  results.replaceChildren();
  const [a,b] = selectors.map(s => languages.indexOf(s.value));
  for (const [model, scores] of Object.entries(retention)) {
    const row = document.createElement('div');
    row.className = 'token-row';
    row.append(modelLabel(model));
    for (const i of [a,b]) {
      const cell = document.createElement('span');
      cell.style.setProperty('--score', scores[i] + '%');
      cell.textContent = scores[i].toFixed(1) + '%';
      row.append(cell);
    }
    results.append(row);
  }
}
selectors.forEach((select,i) => {
  languages.forEach(lang => select.add(new Option(lang,lang)));
  select.value = i ? 'Japanese' : 'Bengali';
  select.onchange = compare;
});
compare();
matrix.hidden = false;

document.querySelector('.all-scores').addEventListener('toggle', event => {
  const table = document.createElement('table');
  table.setAttribute('aria-label','Single-token retention (%)');
  const header = table.createTHead().insertRow();
  const body = table.createTBody();
  function label(row, value, scope) {
    const th = document.createElement('th');
    th.scope = scope;
    th.textContent = value;
    row.append(th);
  }
  label(header,'Language','col');
  Object.keys(retention).forEach(model => label(header,model,'col'));
  languages.forEach((language,i) => {
    const row = body.insertRow();
    label(row,language,'row');
    for (const [model,scores] of Object.entries(retention)) {
      const cell = row.insertCell();
      cell.textContent = scores[i].toFixed(1)+'%';
      cell.title = language+' / '+model+': '+cell.textContent;
      cell.style.background = 'rgba(0, 140, 139, '+scores[i]/160+')';
    }
  });
  event.target.querySelector('.heat-scroll').append(table);
}, {once:true});
