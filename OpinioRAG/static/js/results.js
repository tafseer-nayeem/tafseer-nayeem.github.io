(() => {
  const create = (tag, text = "") => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  for (const host of document.querySelectorAll("[data-group]")) {
    const switches = create("div");
    switches.className = "switches";
    switches.setAttribute("role", "group");
    switches.setAttribute("aria-label", host.dataset.group);
    const panels = [...host.children];
    panels.forEach(panel => {
      const button = create("button", panel.dataset.label);
      button.onclick = () => {
        for (const item of switches.children) item.setAttribute("aria-pressed", item === button);
        for (const item of panels) item.hidden = item !== panel;
      };
      switches.append(button);
    });
    host.prepend(switches);
    switches.firstChild.click();
  }

  // Tables 4, 5, 3/9 and 2/8, in the order of the metric groups below.
  // Each model has two rows: BM25 followed by dense retrieval.
  const models = ["GPT-4o mini", "Gemini 2.0 Flash", "Claude 3.5 Haiku", "Gemma 2 9B", "Mistral 7B", "Llama 3.1 8B"];
  const scores = {
    5: [
      [[75.3,88.63,76.75,83.75,52.98,3.11,3.68,2.85,2.81,3.06,35.74,7.73,25.56,64.78,30.29,6.91,24.14,64.1],[73.91,88.76,77.55,87.13,54.35,3.2,3.8,3,2.9,3.16,35.37,7.57,25.52,65.45,29.79,6.64,23.79,64.31]],
      [[79.24,87.9,80.13,80.04,54.57,3.22,3.53,2.88,2.89,3.12,34.02,6.77,24.14,62.45,29.76,6.42,23.21,62.68],[77.18,87.87,80.52,82.52,56.49,3.32,3.54,3.06,2.98,3.22,33.99,6.48,24.22,63.55,29.14,6.01,22.45,63.06]],
      [[76.43,88.4,71.79,82.88,53.86,3.2,3.83,2.95,2.88,3.16,35.19,8.19,26.1,66.2,29.02,6.43,23.6,63.98],[75.31,86.91,71.98,84.81,55.45,3.3,3.88,3.08,2.94,3.23,34.63,7.62,25.68,66.88,27.71,5.22,22.41,63.67]],
      [[76.78,88.46,78.42,86.5,52.87,3.06,3.85,2.9,2.83,3.03,34.43,7.38,26.6,65,33.34,8.58,27.91,65.74],[75.83,88.03,79.32,88.28,54.24,3.18,3.74,3.01,2.88,3.12,33.74,6.51,25.8,65.03,32.19,7.99,26.91,65.71]],
      [[75.89,86.3,78.65,89.71,45.32,3.18,3.87,2.99,2.87,3.13,35.97,8.3,26.86,66.46,32.89,7.89,26.69,64.55],[74.65,86.68,78.46,92.12,47.18,3.36,3.94,3.19,2.94,3.3,35.81,8.21,26.83,67.3,31.73,7.21,25.64,64.62]],
      [[77.65,87.45,78.34,86.04,53.15,3.16,3.89,2.9,2.81,3.11,37.11,8.77,27.38,66.44,33.56,8.27,26.73,65.31],[73.99,87.21,79.8,88.02,54.73,3.25,3.95,3.06,2.88,3.19,36.46,8.09,26.63,66.79,32.43,7.62,25.73,65.16]]
    ],
    10: [
      [[76.62,89.16,78.2,84.86,54.46,3.17,3.57,2.9,2.86,3.12,35.92,7.98,25.94,64.84,30.59,6.9,24.42,64.26],[74.71,89.75,79.65,87.61,55.34,3.31,3.69,3.1,2.96,3.25,35.69,7.66,25.96,65.55,29.48,6.7,23.52,64.19]],
      [[78.98,86.93,82.5,79.44,58.02,3.29,3.46,2.93,2.91,3.18,33.95,6.65,24.01,62.54,29.45,6.38,22.67,62.71],[78.3,87.91,82.75,81.97,57.14,3.42,3.45,3.15,3.02,3.32,33.97,6.58,24.16,63.42,28.74,5.9,22.23,62.94]],
      [[77.22,86.82,74.22,82.38,55.12,3.24,3.7,3.04,2.92,3.19,35.89,8.52,26.65,66.53,29.08,6.12,23.48,63.66],[75.49,87.58,74.8,83.97,56.27,3.38,3.81,3.14,2.99,3.31,35.27,8.05,26.19,66.76,27.52,5.18,22.37,63.58]],
      [[77.89,87.71,81.47,86.45,54.3,3.14,3.81,2.93,2.88,3.11,34.77,7.18,26.45,64.75,33.05,8.08,27.34,65.62],[77.15,89.32,82.14,88.36,55.99,3.25,3.6,3.14,2.96,3.18,34.45,6.56,25.86,65.14,32.31,8.32,26.84,65.81]],
      [[77.31,87.04,80.76,90.79,44.94,3.25,3.72,3.08,2.9,3.19,36.3,8.43,27.07,66.28,32.47,7.4,26.17,64.38],[74.14,87.52,81.15,92.48,46.41,3.39,3.81,3.28,2.98,3.33,36.33,8.2,26.97,67.19,31.38,7.09,24.94,64.24]],
      [[78.82,87.4,81.11,88.55,51.61,3.26,3.85,2.98,2.86,3.19,37.51,9.13,27.41,66.62,32.61,8.06,25.79,64.79],[74.28,88.91,82.35,90.04,52.27,3.32,3.89,3.13,2.95,3.25,36.86,8.49,26.85,66.88,31.56,6.97,24.54,64.5]]
    ]
  };
  const similarity = ["ROUGE-1", "ROUGE-2", "ROUGE-L", "BERTScore"];
  const groups = [
    ["Guest evidence", ["Aspect relevance", "Sentiment factuality", "Opinion faithfulness"], 4],
    ["Sentiment", ["Pros (true positive rate)", "Cons (true negative rate)"], 5],
    ["GPT-4o judge", ["Aspect relevance", "Non-redundancy", "Sentiment agreement", "Opinion faithfulness", "Overall usefulness"], 3, 9],
    ["Expert overlap · Pros", similarity, 2, 8],
    ["Expert overlap · Cons", similarity, 2, 8]
  ];
  const group = document.querySelector("#evaluation");
  const metric = document.querySelector("#metric");
  const depth = document.querySelector("#depth");
  const chart = document.querySelector("#chart");
  let index = 0;
  for (const [name, labels] of groups) {
    group.add(new Option(name, index));
    index += labels.length;
  }

  function draw() {
    const g = group.selectedIndex;
    const column = Number(group.value) + metric.selectedIndex;
    const max = g === 2 ? 5 : 100;
    const unit = g < 2 ? "%" : "";
    const source = groups[g][depth.value === "5" ? 3 : 2] || groups[g][2];
    const heading = create("h4", metric.value + (unit ? " (%)" : " / " + max));
    const legend = create("div");
    legend.className = "legend";
    legend.append(create("span", "BM25"), create("span", "Dense"), create("small", "Table " + source));
    chart.replaceChildren(heading, legend);
    scores[depth.value].forEach((pair, i) => {
      const row = create("div");
      row.className = "model-row";
      const logo = new Image(18,18);
      const icons = ["openai.png","gemini-color.svg","claude-color.svg","gemma.svg","mistral-color.svg","meta-color.svg"];
      logo.src = "../" + (icons[i] === "gemma.svg" ? "LLM-structural-bias" : "CineSubBench") + "/static/images/models/" + icons[i];
      logo.alt = "";
      const model = create("b", models[i]);
      model.prepend(logo);
      row.append(model);
      pair.forEach((values, j) => {
        const bar = create("span");
        bar.style.setProperty("--score", 100 * values[column] / max + "%");
        const score = create("span", values[column].toFixed(2) + unit);
        score.prepend(Object.assign(create("span", j ? "Dense: " : "BM25: "), {className:"is-sr-only"}));
        row.append(bar, score);
      });
      chart.append(row);
    });
  }

  group.onchange = () => {
    metric.replaceChildren(...groups[group.selectedIndex][1].map(label => new Option(label, label)));
    draw();
  };
  metric.onchange = depth.onchange = draw;
  group.onchange();
  document.querySelector("#scores").hidden = false;
})();
