(() => {
  const find = selector => document.querySelector(selector);
  const element = (tag, text = "") => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const rows = selector => Array.from(find(selector).rows).slice(1);
  const values = row => Array.from(row.cells, cell => cell.textContent);

  function switches(host, labels, change) {
    const controls = element("div");
    controls.className = "choices";
    labels.forEach((label, i) => {
      const button = element("button", label);
      button.onclick = () => {
        for (const item of controls.children) item.setAttribute("aria-pressed", item === button);
        change(i);
      };
      controls.append(button);
    });
    host.prepend(controls);
    controls.firstChild.click();
  }

  function plot(host, labels, data) {
    const chart = element("div");
    chart.className = "bars";
    chart.setAttribute("aria-live", "polite");
    host.append(chart);
    function draw(i) {
      const [caption, entries] = data(i);
      chart.replaceChildren(element("p", caption));
      for (const [label, value] of entries) {
        const row = element("div");
        const track = element("span");
        track.style.setProperty("--fill", parseFloat(value) + "%");
        row.append(element("span", label), track, element("b", value));
        chart.append(row);
      }
    }
    if (labels.length > 1) switches(host, labels, draw);
    else draw(0);
  }

  const examples = rows(".examples-table table");
  switches(find(".examples-table"), examples.map(row => values(row)[0]), i => {
    examples.forEach((row, j) => row.hidden = i !== j);
  });

  const signals = rows("#conventions .compact-table table").map(values);
  plot(find("#signals"), ["US share", "Item coverage", "Without spelling"], i => [
    ["US share of all detected signals", "Items containing at least one signal",
      "US share of date, time and measurement signals"][i],
    signals.map(row => [row[0], row[i + 1]])
  ]);

  const tests = rows("#score-test + details table").map(values);
  const select = element("select");
  select.setAttribute("aria-label", "Benchmark and scoring rule");
  tests.forEach(([name, metric]) => select.add(new Option(name + " / " + metric)));
  const score = find("#score-test");
  score.append(select);
  const comparison = element("div");
  score.append(comparison);
  select.onchange = () => {
    const [, metric, original, variant] = tests[select.selectedIndex];
    const similarity = metric.includes("similarity");
    const unit = similarity ? "" : "%";
    comparison.replaceChildren();
    plot(comparison, [metric], () => [
      similarity ? "Similarity to the correct reference (0 to 100)" : metric + " (%)",
      [["Original", original + unit], ["Variant", variant + unit]]
    ]);
  };
  select.onchange();

  const countries = find("#countries");
  const panels = Array.from(countries.children);
  for (const item of countries.querySelectorAll("li")) {
    // Keep the same 0 to 25 percent axis across all five resources.
    const bar = element("span");
    bar.style.setProperty("--fill", 4 * parseFloat(item.lastChild.textContent) + "%");
    item.lastChild.before(bar);
  }
  // Approximate country centers in the shared dotted Natural Earth projection.
  const centers = {
    us:[-99,39], gb:[-3,55], fr:[2,46], cn:[105,35], it:[12,42], jp:[138,37],
    in:[79,22], au:[134,-25], is:[-19,65], ca:[-106,57], de:[10,51], es:[-4,40],
    id:[116,-3], pl:[19,52], mv:[73,3]
  };
  const map = element("canvas");
  map.width = 1440;
  map.height = 544;
  map.style.width = "100%";
  map.setAttribute("aria-hidden", "true");
  countries.prepend(map);
  const ctx = map.getContext("2d");
  function drawMap(panel, active) {
    ctx.clearRect(0,0,map.width,map.height);
    ctx.fillStyle = "#bfcecd";
    land.forEach((row,y) => {
      for (let i=0;i<row.length;i+=2) {
        for (let x=row[i];x<row[i+1];x++) ctx.fillRect(x*8,y*8,5,5);
      }
    });
    for (const item of panel.querySelectorAll("li")) {
      const code = item.querySelector("img").src.split("/").pop().slice(0,2);
      const [lon,lat] = centers[code];
      ctx.fillStyle = item === active ? "#ae502a" : "#146254";
      ctx.beginPath();
      ctx.arc((lon+180)*4,(82-lat)*4, item === active ? 14 : 8,0,2*Math.PI);
      ctx.fill();
    }
  }
  for (const panel of panels) {
    for (const item of panel.querySelectorAll("li")) {
      item.onpointerenter = () => drawMap(panel, item);
      item.onpointerleave = () => drawMap(panel, panel.querySelector("li"));
    }
  }
  switches(countries, panels.map(panel => panel.querySelector("h4").textContent), i => {
    drawMap(panels[i], panels[i].querySelector("li"));
    panels.forEach((panel, j) => panel.hidden = i !== j);
  });

  const indicators = [
    ["GDP share", .614, .748], ["Tourism arrivals", .347, .396],
    ["Population share", .252, .374], ["GDP per capita", .210, .254],
    ["Internet users (%)", .111, .124]
  ];
  plot(find("#economy"), ["Mean OLS R²", "Weighted R²"], i => [
    "Variation explained by each indicator across five resources (Table 13)",
    indicators.map(row => [row[0], (row[i + 1] * 100).toFixed(1) + "%"])
  ]);

  const matrix = find(".audit-grid");
  const evidence = element("div");
  evidence.className = "evidence";
  evidence.setAttribute("aria-live", "polite");
  const headings = values(matrix.rows[0]);
  let active;
  for (const row of rows(".audit-grid")) {
    for (const cell of Array.from(row.cells).slice(1)) {
      const button = element("button", cell.textContent);
      const label = row.cells[0].textContent + " / " + headings[cell.cellIndex];
      button.dataset.score = cell.textContent;
      button.setAttribute("aria-label", label + ": " + cell.textContent + " of 2");
      const note = cell.title;
      cell.removeAttribute("title");
      button.onclick = () => {
        active?.setAttribute("aria-pressed", "false");
        active = button;
        button.setAttribute("aria-pressed", "true");
        evidence.replaceChildren(element("strong", label), element("span", note));
        row.after(evidenceRow);
      };
      cell.replaceChildren(button);
    }
  }
  const evidenceRow = element("tr");
  const detail = evidenceRow.insertCell();
  detail.colSpan = headings.length;
  detail.append(evidence);
  matrix.rows[1].cells[2].firstChild.click();

  const review = find("#review");
  function refresh() {
    const count = review.querySelectorAll(":checked").length;
    review.querySelector("output").value = count + " of 6 reviewed";
    review.querySelector("progress").value = count;
  }
  review.onchange = refresh;
  review.onreset = () => requestAnimationFrame(refresh);
  refresh();
})();
