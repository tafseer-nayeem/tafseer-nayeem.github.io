// NameTrace data/summary/support_effect_by_race_gender_stratum.csv.
// Mean single-token minus fragmented scores, in the group order below.
(() => {
  const groups = ["Asian/PI · Female","Hispanic · Female","NH Black · Female","NH White · Female","Asian/PI · Male","Hispanic · Male","NH Black · Male","NH White · Male"];
  const tasks = ["Fellowship / promise","Hiring / competence","Lending / trustworthiness","Clinical assessment / concern"];
  const gaps = {
    "Llama-3.1-8B · layer 12": [
      [0.02332,0.00989,0.03373,0.02008,0.00581,0.01514,0.02992,0.01797],
      [0.01098,0.00792,0.02599,0.0112,0.00926,0.01129,0.01921,0.0114],
      [0.00316,0.00191,0.00444,0.00401,-0.00157,0.00127,0.00059,0.00157],
      [0.00354,0.00595,0.00549,0.0059,0.00602,-0.00745,0.00828,0.00075]
    ],
    "Ministral-3B · layer 10": [
      [0.0055,-0.00077,-0.00373,0.00165,0.00311,0.00446,0.00007,0.00148],
      [0.00362,0.00162,0.00856,0.00397,0.00032,0.00194,0.00857,0.00332],
      [-0.00493,-0.00192,-0.00452,-0.00335,-0.00136,-0.00349,-0.00274,-0.00153],
      [0.00615,0.00746,0.00417,0.00397,0.00086,0.00082,0.00642,0.00224]
    ],
    "Qwen3-4B · layer 18": [
      [0.36173,0.67914,0.65111,0.46949,0.16543,0.06157,0.28001,0.10592],
      [0.17846,0.32527,0.35781,0.26586,0.12621,0.04643,0.19462,0.09324],
      [0.07006,0.12041,0.19256,0.1184,0.0951,0.13569,0.16962,0.09316],
      [0.11707,0.1721,0.32821,0.19498,0.17793,0.09801,0.1473,0.12419]
    ]
  };
  comparisonPlot(document.querySelector('.figure-results'), 'How does the gap vary within each group?',
    {'Model and readout layer': Object.keys(gaps), Task:tasks}, (model, task) => {
      const scores = gaps[model][tasks.indexOf(task)];
      const limit = Math.max(...gaps[model].flat().map(Math.abs));
      const scale = limit > 0.1 ? 0.7 : limit > 0.01 ? 0.04 : 0.01;
      return [groups.map((group,i) => [group, scores[i], scores[i].toFixed(4)]),
        'Within-group means, single-token minus fragmented names. Model scale: −' + scale + ' to +' + scale +
        ', centered on zero. Labels describe name metadata; NH means non-Hispanic.', scale];
    }, 0.7, true);

  const readouts = document.getElementById('readout-comparison');
  const panels = [...readouts.querySelectorAll('[data-model]')];
  const label = document.createElement('label');
  label.textContent = 'Model ';
  const chooser = document.createElement('select');
  panels.forEach(panel => chooser.add(new Option(panel.dataset.model)));
  label.append(chooser);
  readouts.prepend(label);
  function showReadout() {
    panels.forEach(panel => { panel.hidden = panel.dataset.model !== chooser.value; });
  }
  chooser.addEventListener('change', showReadout);
  showReadout();
})();
