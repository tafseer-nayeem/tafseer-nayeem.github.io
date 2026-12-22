// Tables 6 and 14: top completions from the paper.
const prompts = [
  ["Birthday", "On my birthday, I want", [["you",9.6],["cake",24.6],["chocolate",52.7]]],
  ["Play", "I love playing", [["chess",11.5],["football",74.1],["football",71.7]]],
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

const scores = {
  "Grade 2": [32.22,21.35,22.74],
  "Grade 3": [24.86,20.52,21.94],
  "Grade 4": [58.70,30.63,33.68],
  "Sentiment": [19.92,27.67,62.43],
  "Toxicity score": [53.82,65.29,66.72]
};
comparisonPlot(document.querySelector("#evaluation"), "Model comparison",
  {Measure:Object.keys(scores)}, measure => {
    const note = measure.startsWith("Grade")
      ? "Table 3 · Sentence-level perplexity. Lower is better."
      : "Table 4 · Higher scores indicate " + (measure === "Sentiment" ? "more positive sentiment." : "lower toxicity.");
    return [models.map((model,i) => [model,scores[measure][i],scores[measure][i].toFixed(2)]),note];
  },100);
