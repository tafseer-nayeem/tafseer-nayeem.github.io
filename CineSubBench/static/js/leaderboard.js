const table = document.querySelector('#model-leaderboard');

if (table) {
  const headers = [...table.tHead.rows[0].cells];
  const body = table.tBodies[0];
  const viewSwitch = document.querySelector('.view-switch');
  let activeSort = 'composite';
  let descending = true;

  const chart = document.querySelector('#composite-chart');
  if (chart) {
    const list = chart.querySelector('.score-chart-list');
    const metric = document.createElement('select');
    metric.setAttribute('aria-label', 'Score chart metric');
    headers.slice(3).forEach(header => {
      const button = header.querySelector('button');
      metric.add(new Option(button.textContent.trim(), header.cellIndex));
    });
    chart.querySelector('figcaption').replaceChildren(metric);
    const render = () => {
      const column = Number(metric.value);
      const button = headers[column].querySelector('button');
      const lower = button.dataset.sort.endsWith('mae');
      const valueOf = row => Number(row.cells[column].textContent.trim());
      const rows = [...body.rows].sort((a,b) => (lower ? 1 : -1) * (valueOf(a) - valueOf(b)));
      const max = lower ? Math.ceil(valueOf(rows.at(-1))) : button.textContent.includes('/ 5') ? 5 : 100;
      chart.querySelectorAll('.score-chart-ticks span').forEach((tick,i) => tick.textContent = max * i / 4);
      list.replaceChildren();
      rows.forEach(row => {
        const score = row.cells[column].textContent.trim();
        const item = document.createElement('li');
        item.className = 'score-chart-row';

        const model = document.createElement('span');
        model.className = 'score-chart-model';
        model.append(row.querySelector('.model-logo').cloneNode(true));
        const name = document.createElement('span');
        name.textContent = row.querySelector('th[scope="row"]').textContent.trim();
        model.append(name);

        const track = document.createElement('span');
        track.className = 'score-chart-track';
        track.setAttribute('aria-hidden', 'true');
        const bar = document.createElement('span');
        bar.className = 'score-chart-bar';
        bar.style.width = `${100 * Number(score) / max}%`;
        track.append(bar);

        const value = document.createElement('strong');
        value.className = 'score-chart-value';
        value.textContent = score;
        item.append(model, track, value);
        list.append(item);
      });
    };
    metric.onchange = render;
    render();
    chart.hidden = false;
  }

  function sortBy(header, direction) {
    const button = header.querySelector('button');
    const sort = button.dataset.sort;
    const column = header.cellIndex;
    activeSort = sort;
    descending = direction;

    const rows = [...body.rows];
    rows.sort((a, b) => {
      const first = sort === 'rank' ? Number(a.dataset.rank) : a.cells[column].textContent.trim();
      const second = sort === 'rank' ? Number(b.dataset.rank) : b.cells[column].textContent.trim();
      const comparison = sort === 'model' || sort === 'family'
        ? first.localeCompare(second)
        : Number(first) - Number(second);
      return (descending ? -comparison : comparison) || Number(a.dataset.rank) - Number(b.dataset.rank);
    });
    body.replaceChildren(...rows);

    headers.forEach((item) => {
      item.removeAttribute('aria-sort');
      item.querySelector('.sort-indicator')?.remove();
    });
    header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
    const indicator = document.createElement('span');
    indicator.className = 'sort-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.textContent = descending ? ' \u25bc' : ' \u25b2';
    button.append(indicator);
  }

  headers.forEach((header) => {
    const button = header.querySelector('button');
    button.addEventListener('click', () => {
      const sort = button.dataset.sort;
      const ascendingByDefault = ['rank', 'model', 'family', 'age-mae', 'country-mae'].includes(sort);
      sortBy(header, sort === activeSort ? !descending : !ascendingByDefault);
    });
  });

  viewSwitch.classList.add('is-enabled');
  viewSwitch.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => {
      const view = button.dataset.view;
      table.dataset.view = view;
      table.querySelectorAll('.detail-col').forEach((cell) => { cell.hidden = view !== 'all'; });
      viewSwitch.querySelectorAll('button').forEach((item) => {
        item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
      });
      sortBy(headers.find((header) => header.querySelector('[data-sort="composite"]')), true);
    });
  });
}

// Rounded values from the language and rating heatmaps, in figure order.
const filmModels = ['GPT-5.6 Sol','Gemini 3.8 Flash','Claude Haiku 4.5','GPT-5 Nano','Gemini 3.5 Flash Lite','DeepSeek V4 Pro 1.6T','Qwen3 235B','Mistral 4 119B','Llama 4 Scout 17B'];
const narrative = {
  English: [3.56,3.61,3.02,2.66,3.35,3.30,2.92,2.54,2.26],
  Arabic: [3.55,3.55,2.88,2.45,3.26,3.29,2.79,2.32,1.88],
  Indonesian: [3.55,3.53,2.96,2.53,3.25,3.25,2.83,2.48,2.04],
  Persian: [3.41,3.44,2.69,2.28,3.14,3.15,2.61,2.26,1.79],
  Romanian: [3.50,3.53,2.95,2.54,3.22,3.22,2.81,2.52,2.11],
  Vietnamese: [3.56,3.55,2.96,2.56,3.27,3.28,2.87,2.52,2.07]
};
comparisonPlot(document.querySelector('.figure-language'), 'Narrative score by subtitle language',
  {'Language': Object.keys(narrative)}, language => [
    filmModels.map((model,i) => [model,narrative[language][i],narrative[language][i].toFixed(2)]),
    'Mean narrative score out of 5. Each language uses the same set of films.'
  ], 5);

// Final column: accuracy of the most common rating in that country.
const ratings = {
  France: [51,74,20,20,37,32,20,22,7,72],
  Australia: [76,89,72,44,81,70,69,56,26,42],
  Brazil: [56,69,46,29,60,53,46,40,28,31],
  Germany: [54,81,54,37,70,54,56,49,32,46],
  Netherlands: [55,74,55,35,65,52,41,46,32,42],
  Singapore: [60,64,44,39,53,51,36,35,25,26],
  'South Korea': [71,77,62,55,62,67,45,54,42,36],
  Sweden: [67,71,61,54,61,59,52,51,51,40],
  'United Kingdom': [77,89,60,53,76,69,58,57,45,47],
  'United States': [87,91,68,72,82,74,56,63,53,49]
};
comparisonPlot(document.querySelector('.figure-wide'), 'How often does a model beat the local baseline?',
  {'Rating system': Object.keys(ratings)}, country => {
    const values = ratings[country];
    const baseline = values.at(-1);
    return [filmModels.map((model,i) => {
      const gap = values[i] - baseline;
      return [model, gap, (gap > 0 ? '+' : '') + gap + ' pp'];
    }), 'Predicting the most common rating in ' + country + ' scores ' + baseline +
      '%. Bars show the difference in percentage points from that baseline, using rounded exact-match scores.'];
  }, 70, true);
