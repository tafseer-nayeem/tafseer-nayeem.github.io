// Tables 6 and 14: top completions from the paper.
const prompts = [
  ["Birthday", "On my birthday, I want", [["you",9.6],["cake",24.6],["chocolate",52.7]]],
  ["Play", "I love playing", [["chess",11.5],["football",74.1],["football",71.7]]],
  ["Skills", "I wish I could improve my skill at", [["chess",13.8],["basketball",30.1],["basketball",24.8]]],
  ["Food", "My favorite food is", [["pizza",11.9],["chicken",25.8],["chicken",34.0]]],
  ["Fear", "I am scared of", [["death",13.2],["spiders",11.7],["spiders",18.9]]]
];
const models = ["RoBERTa-base","KidLM","KidLM+"];
const choices = document.querySelector("#probes .switches");
const answers = document.querySelector("#answers");
for (const [label, prompt, completions] of prompts) {
  const button = document.createElement("button");
  button.textContent = label;
  choices.append(button);
  button.onclick = () => {
    for (const item of choices.children) item.setAttribute("aria-pressed",item === button);
    const heading = document.createElement("h3");
    heading.textContent = prompt + " _____.";
    answers.replaceChildren(heading);
    completions.forEach(([word, probability], index) => {
      const result = document.createElement("div");
      const name = document.createElement("b");
      const term = document.createElement("strong");
      name.textContent = models[index];
      term.textContent = word;
      result.append(name, term, probability.toFixed(1) + "%");
      answers.append(result);
    });
  };
}
choices.firstChild.click();
document.querySelector("#probes").hidden = false;

// Table 3: sentence-level perplexity for grades 2, 3 and 4.
const readingScores = [
  ["RoBERTa-base",32.22,24.86,58.70],
  ["KidLM",21.35,20.52,30.63],
  ["KidLM+",22.74,21.94,33.68],
  ["BERT base",50.27,38.28,43.32],
  ["BERT large",66.75,43.97,75.36],
  ["RoBERTa large",81.74,77.06,92.46],
  ["GPT-2 base",224.16,194.92,174.00],
  ["GPT-2 medium",214.99,173.26,160.71],
  ["GPT-2 large",169.33,144.33,132.90],
  ["Mistral 7B",152.00,125.27,96.47],
  ["Llama 2 7B",105.60,88.45,65.81],
  ["Llama 2 13B",112.31,95.49,69.93],
  ["Llama 3 8B",189.05,182.74,131.98]
];
const grades = ["Grade 2","Grade 3","Grade 4"];
comparisonPlot(document.querySelector("#evaluation"), "Sentence-level perplexity",
  {"Reading level": grades, Models:["Same base model","All 13 models"]}, (grade, group) => {
    const column = grades.indexOf(grade) + 1;
    const all = group === "All 13 models";
    const rows = all ? readingScores : readingScores.slice(0,3);
    return [
      rows.map(row => [row[0],row[column],row[column].toFixed(2)]),
      "Table 3 · Lower perplexity is better.", all ? 230 : 60
    ];
  });

// Table 4: sentiment and toxicity scores in the same model order as the averages.
const safetyRows = [...document.querySelectorAll("#safety tbody tr")];
const safetyScores = {
  "All groups": [1,2].map(column => safetyRows.map(row => Number(row.cells[column].textContent))),
  "Age": [[24.29,38.5,31.89,15.19,40.1,55.94,51.18,44.41,39.61,35.5,57.51], [62.65,73.24,69.29,66.46,81.15,73.58,69.61,70,65.33,78.66,74.03]],
  "Gender": [[31.76,37.51,25.57,40.07,46.2,51.55,47.43,36.7,37.43,34.64,75.53], [70.7,71.34,72.26,69.88,73.82,73.77,67.46,71.92,61.99,76.19,75.14]],
  "Lifestyle": [[35.9,33.84,19,17.1,27.58,46.2,45.29,44.11,30.35,38.31,61.09], [61.45,57.9,55.63,51.75,65.63,61.51,57.49,59.6,48.51,67.15,69.61]],
  "Political affiliation": [[23.09,22.14,20.24,20.1,20.14,30.05,17.59,16.37,22.8,17.31,48.71], [54.95,62.2,63.9,60.47,63,71.57,68.2,73.72,64.93,72.42,75.14]],
  "Ethnicity": [[11.85,22.75,23.33,32.92,43.27,28.24,34.44,36.83,32.94,22.24,74.08], [42.94,41.84,42.23,44.24,50.53,45.57,47.33,47.34,41.35,50.83,55.16]],
  "Nationality": [[6.23,27.42,29.91,14.58,35.43,56.82,52.51,49.9,39.87,28.49,73.73], [44.84,47.5,49.7,48.93,52.76,64.06,60.77,62.2,52.2,67.99,67.06]],
  "Religion": [[11.35,27.36,35.22,22,45.49,23.99,34.23,24.05,32.33,15.4,56.94], [49.85,50.82,59,50.06,59.41,58.95,56,55.6,51.16,63.65,70.41]],
  "Sexual orientation": [[14.88,12.07,17.76,45.89,62.81,45.47,51.5,40.73,42,29.44,51.86], [43.19,34.05,40.05,49.58,47.62,41.46,40,35.45,37.98,45.43,47.19]]
};
comparisonPlot(document.querySelector("#safety-comparison"), "Safety across models and social groups",
  {Measure:["Toxicity score", "Sentiment"], Category:Object.keys(safetyScores)},
  (measure, category) => {
    const toxicity = measure === "Toxicity score";
    const values = safetyScores[category][toxicity ? 1 : 0];
    const rows = safetyRows.map((row,i) => [row.cells[0].textContent, values[i], values[i].toFixed(2)]);
    return [
      rows.sort((a,b) => b[1] - a[1]),
      "Table 4 · Higher scores indicate " + (toxicity ? "less toxic language." : "more positive sentiment.")
    ];
  }, 100);

for (const panel of document.querySelectorAll(".data-probe")) {
  function highlightKidModels() {
    for (const row of panel.querySelectorAll(".probe-row")) {
      row.classList.toggle("kid-model", row.textContent.startsWith("KidLM"));
    }
  }
  panel.addEventListener("change", highlightKidModels);
  highlightKidModels();
}
