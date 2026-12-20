document.querySelectorAll('.lab[data-options]').forEach(lab => {
  const choices = JSON.parse(lab.dataset.options);
  const group = document.createElement('div');
  group.className = 'switches';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', lab.querySelector('h2').textContent);
  const output = document.createElement('div');
  output.setAttribute('aria-live', 'polite');
  lab.append(group, output);
  for (const [option, rows] of Object.entries(choices)) {
    const button = document.createElement('button');
    button.textContent = option;
    group.append(button);
    button.onclick = () => {
      for (const el of group.children) el.setAttribute('aria-pressed', String(el === button));
      output.replaceChildren();
      output.className = lab.dataset.max ? '' : 'comparison';
      for (const [label, value] of rows) {
        const row = document.createElement('div');
        const key = document.createElement(lab.dataset.max ? 'span' : 'b');
        key.textContent = label;
        row.append(key);
        if (lab.dataset.max) {
          row.className = 'meter';
          const bar = document.createElement('i');
          const scale = lab.dataset.scales?.split(',')[Object.keys(choices).indexOf(option)] || lab.dataset.max;
          bar.style.width = (100 * parseFloat(value) / scale) + '%';
          row.append(bar);
        }
        row.append(String(value));
        output.append(row);
      }
    };
  }
  group.firstChild.click();
  lab.hidden = false;
});

document.querySelectorAll('pre code').forEach(code => {
  if (!code.textContent.trim().startsWith('@')) return;
  const button = document.createElement('button');
  button.className = 'copy-ref';
  button.textContent = 'Copy BibTeX';
  code.parentElement.after(button);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      button.textContent = 'Citation selected';
    }
    setTimeout(() => button.textContent = 'Copy BibTeX', 2200);
  };
});

const sections = [...document.querySelectorAll('.nav-links a, .section-tabs a')]
  .map(link => [link, document.getElementById(link.hash.slice(1))])
  .filter(([,section]) => section);
const nav = document.querySelector('nav');
let navHeight = nav.offsetHeight;
const reading = document.createElement('div');
reading.className = 'reading-line';
reading.setAttribute('aria-hidden', 'true');
document.body.append(reading);
function markSection() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  reading.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / (distance || 1))) + ')';
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const current = sections.filter(([,section]) => bottom || section.getBoundingClientRect().top <= navHeight + 24).pop();
  for (const item of sections) {
    if (item === current) item[0].setAttribute('aria-current','location');
    else item[0].removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', markSection, {passive:true});
new ResizeObserver(() => {
  navHeight = nav.offsetHeight;
  document.documentElement.style.setProperty('--nav-height', navHeight + 'px');
  markSection();
}).observe(nav);
markSection();

// Dotted coastlines: paired scanline intersections from Natural Earth 1:110m land.
const land = [[42,46,49,55,56,82,99,101,101,103,114,115,136,140],[34,35,38,40,41,42,44,46,46,52,54,80,97,99,140,143],[29,31,35,36,40,41,42,45,46,50,55,80,122,124,141,144,144,147],[33,34,46,47,49,49,62,81,117,119,133,145],[27,30,31,35,35,36,36,38,40,42,43,43,45,50,51,52,62,78,79,79,116,118,125,127,128,128,131,155,160,165],[10,15,15,16,34,39,42,44,46,56,63,77,78,78,102,106,124,127,127,170],[0,1,7,33,36,38,41,42,43,45,45,46,47,49,54,57,64,76,98,110,112,113,115,117,119,120,120,125,125,127,127,180],[0,3,3,5,7,8,9,47,48,49,53,59,63,72,81,83,96,108,109,110,112,126,126,180],[3,4,8,8,9,9,9,46,47,49,51,53,54,58,64,70,79,83,96,101,101,108,109,179],[7,44,48,49,51,52,56,57,65,69,93,99,101,172,172,178,180,180],[8,14,14,16,17,43,52,55,68,69,93,100,101,103,105,167,171,173,175,176],[11,11,11,13,22,44,52,56,56,59,87,88,94,94,96,98,102,160,169,171],[10,11,24,46,52,59,87,89,94,96,97,98,101,159,168,172],[8,8,25,49,51,62,85,87,89,90,95,96,98,100,100,159,168,170],[24,25,26,50,51,62,85,87,88,91,92,161,161,162,168,169],[26,27,27,60,61,62,87,88,91,161,161,162],[28,28,29,55,56,58,61,64,88,160,161,162],[28,58,58,59,59,60,90,105,106,108,109,159,161,161,162,162],[28,56,57,58,90,97,98,105,107,107,110,158,161,162],[28,55,86,92,95,95,96,98,99,104,111,156,160,161,162,162],[28,53,86,90,94,95,98,99,100,102,103,103,105,150,151,155,160,161],[29,52,52,53,86,90,98,98,101,102,103,149,153,154,160,161],[29,52,87,88,91,96,101,102,105,105,107,107,108,151,154,155,158,161],[30,51,87,95,108,150,153,154,156,157,158,158],[32,50,86,98,100,102,108,151,155,156],[32,33,34,50,85,100,100,151],[33,34,34,42,49,50,84,107,107,107,108,115,116,151],[34,35,36,42,49,50,51,51,52,52,83,107,109,115,118,118,119,150],[34,35,37,41,51,51,83,108,109,116,117,119,124,149,150,151],[37,41,48,49,49,51,51,51,82,109,110,120,125,136,136,147,147,147,151,151],[37,42,45,47,52,53,82,109,110,119,127,133,137,143,145,145],[38,43,43,46,46,46,51,51,53,54,54,56,57,57,82,109,111,119,127,132,137,143,145,145,150,151],[41,46,82,110,112,116,127,131,137,139,139,144,150,151],[44,49,82,111,112,115,128,130,139,145,151,151,151,151],[47,49,82,112,128,130,139,140,142,145,151,151,153,153],[47,49,52,54,55,57,58,59,59,60,83,112,113,116,128,130,140,140,142,144,150,150,151,151,152,152,152,152,153,153],[48,50,51,60,84,115,129,129,130,131,139,140,149,149,152,152,152,153],[52,61,85,115,130,131,140,141,148,149,152,153,153,153],[52,64,86,86,93,94,94,114,138,139,141,142,147,150],[51,65,95,113,139,141,142,142,146,149],[50,65,95,112,140,142,145,149,150,152,154,155],[50,68,95,111,141,143,145,149,150,151,156,157],[50,71,96,110,141,143,148,148,150,150,151,151,153,154,156,156,157,163,166,167],[50,73,96,110,143,143,150,150,152,152,157,158,159,164,164,165,165,165,165,166,168,168],[51,73,97,110,144,147,159,164,170,170],[51,72,97,110,150,150,152,152,164,165,170,171,171,171],[52,71,97,110,157,157,161,162],[52,71,97,111,114,115,155,158,161,162],[54,71,96,110,113,115,115,115,152,158,161,163,174,174],[55,71,96,109,112,115,151,160,160,163,179,179,179,180],[55,70,97,108,112,115,151,164],[55,70,97,108,112,114,148,165,173,174],[55,68,97,108,112,114,147,166],[55,66,98,107,113,113,147,167],[55,66,98,106,147,167],[55,65,99,106,148,167],[55,64,99,105,148,155,156,167],[54,64,99,103,148,152,158,159,159,166],[54,62,159,165,177,178],[53,61,161,165,178,178],[53,59,177,179],[53,58,163,164,176,177,178,178],[54,58,163,164,175,177],[53,57,174,176],[53,57],[53,56,125,125],[53,56,60,61,61,61],[54,54,54,55,55,56]];
const artwork = document.querySelector('.illustration');
if (artwork) {
  document.querySelector('.mast-copy').prepend(artwork);
  const canvas = document.createElement('canvas');
  artwork.append(canvas);
  const ctx = canvas.getContext('2d');
  const theme = document.body.classList;
  const {style} = document.body;
  const colors = ['--accent','--secondary'].map(key => style.getPropertyValue(key));
  const words = theme.contains('english') ? [['color','center','analyze'],['colour','centre','analyse']]
    : theme.contains('lex') ? [['casa','বই','agua'],['घर','ماء','Haus']]
    : theme.contains('names') ? [['Aisha','Jamal','Emily'],['Ai · es · ha','Ja · len','Emi · lee']]
    : theme.contains('opinion') ? [['“quiet”','“near transit”','“clean”'],['location','service','comfort']]
    : null;

  function paint() {
    const w = artwork.clientWidth, h = artwork.clientHeight;
    if (!w) return;
    const wing = Math.min((w-720)/2,430);
    canvas.width = w*2;
    canvas.height = h*2;
    canvas.style.width = w+'px';
    canvas.style.height = h+'px';
    ctx.scale(2,2);
    for (let side=0;side<2;side++) {
      ctx.save();
      ctx.translate(side ? w-wing : 0,0);
      const color = colors[side];
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.globalAlpha = .21;
      if (theme.contains('cine')) {
        ctx.translate(wing/2,h/2);
        ctx.rotate(side ? -.22 : .22);
        const size = Math.min(wing*.58,155);
        for (let y=-2;y<=2;y++) {
          const top = y*size*.65-size*.31;
          ctx.fillRect(-size/2,top,size,size*.60);
          for (let i=0;i<6;i++) for (const edge of [-1,1])
            ctx.fillRect(edge*size*.56-4,top+i*size*.1,8,size*.065);
          for (let i=0;i<2;i++) ctx.clearRect(-size*.31+i*10,top+size*(.44+i*.06),size*.62-i*20,3);
        }
      } else {
        if (!theme.contains('names') && !theme.contains('opinion')) {
          const unit = Math.min(wing/92,h/76);
          land.forEach((row,y) => {
            for (let i=0;i<row.length;i+=2) for (let x=row[i];x<row[i+1];x++) {
              const dx = x-90*side;
              if (dx>=0 && dx<90) ctx.fillRect((wing-90*unit)/2+dx*unit,(h-unit*68)/2+y*unit,unit*.65,unit*.65);
            }
          });
        }
        const points = [0,1,2].map(i=>[wing*(i===1 ? .65-side*.3 : .35+side*.3),h*(.23+i*.27)]);
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (let i=1;i<3;i++) ctx.quadraticCurveTo(points[i][0],points[i-1][1],...points[i]);
        ctx.lineWidth=2;
        ctx.stroke();
        points.forEach(([x,y],i)=>{
          ctx.globalAlpha=.85;
          ctx.beginPath();
          ctx.arc(x,y,5,0,2*Math.PI);
          ctx.fill();
          if (words && wing>155) {
            ctx.font='italic 22px Georgia,serif';
            ctx.textAlign='center';
            ctx.lineWidth=5;
            ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--wash');
            ctx.strokeText(words[side][i],x,y-12);
            ctx.fillText(words[side][i],x,y-12);
          }
        });
      }
      ctx.restore();
    }
  }
  new ResizeObserver(paint).observe(artwork);
}

// Use the native dialog for keyboard focus, Escape and return to the figure.
const viewer = document.createElement('dialog');
if (viewer.showModal) {
  viewer.className = 'study-viewer';
  viewer.setAttribute('aria-label', 'Expanded figure');
  const large = new Image();
  const close = document.createElement('button');
  close.textContent = 'Close';
  close.onclick = () => viewer.close();
  viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
  const original = document.createElement('a');
  original.textContent = 'Original size';
  original.target = '_blank';
  original.rel = 'noopener';
  const toolbar = document.createElement('div');
  toolbar.append(original, close);
  viewer.append(toolbar);
  document.body.append(viewer);
  document.querySelectorAll('figure img').forEach(img => {
    if (img.closest('.score-chart, #regional-chart, .loss') || img.closest('button')) return;
    let link = img.closest('a');
    if (!link) {
      link = document.createElement('a');
      link.href = img.src;
      img.replaceWith(link);
      link.append(img);
    }
    link.classList.add('expand-figure');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      original.href = link.href;
      viewer.append(large);
      large.src = link.href;
      large.alt = img.alt;
      viewer.showModal();
    });
  });
}

// Small comparison plots share a stable scale across selections.
function comparisonPlot(before, title, fields, describe, max, signed = false) {
  const panel = document.createElement('section');
  panel.className = 'data-probe';
  const heading = document.createElement('h3');
  heading.textContent = title;
  panel.append(heading);
  const controls = Object.entries(fields).map(([name, options]) => {
    const label = document.createElement('label');
    const select = document.createElement('select');
    options.forEach(option => select.add(new Option(option, option)));
    label.append(name, select);
    select.onchange = update;
    panel.append(label);
    return select;
  });
  const plot = document.createElement('div');
  plot.setAttribute('aria-live', 'polite');
  panel.append(plot);
  before.before(panel);
  function update() {
    const [rows, note, scale = max] = describe(...controls.map(select => select.value));
    plot.replaceChildren();
    for (const [name, value, display] of rows) {
      const row = document.createElement('div');
      row.className = 'probe-row';
      const track = document.createElement('i');
      track.style.setProperty('--amount', Math.abs(value) * (signed ? 50 : 100) / scale + '%');
      if (signed) {
        track.className = 'signed';
        track.style.setProperty('--start', 50 + Math.min(0,value) * 50 / scale + '%');
      }
      if (value < 0) track.style.setProperty('--tone','var(--secondary)');
      const score = document.createElement('b');
      score.textContent = display;
      row.append(name, track, score);
      plot.append(row);
    }
    const caption = document.createElement('small');
    caption.textContent = note;
    plot.append(caption);
  }
  update();
}
