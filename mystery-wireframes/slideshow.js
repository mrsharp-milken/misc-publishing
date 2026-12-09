// Add a level by making a new folder and adding it here.
const LEVELS = [
  "img-text-justify-end",
  "img-text-justify-center",
  "img-text-flex-default",
  "img-text-no-flex",
  "img-text-column-center",
  "img-text-space-around",
  "only-img-flex-center",
  "img-p-flex-default",
  "p-img-column-end",
  "h1-and-p-split-flex-end",
  "h1-split-img-p-center",
  "img-beside-heading-text",
  "imgs-row-end",
  "h1-imgs-p-space-between",
  "imgs-row-center",
  "imgs-stack-center",
  "img-text-img-row-space-around",
  "img-text-rows-gap",
  "text-img-groups-space-between",
  "two-cards-row",
  "img-heading-text-alternating",
  "two-cards-footer",
];

const stage = document.getElementById("stage");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const toggleBtn = document.getElementById("toggle");
const themeBtn = document.getElementById("theme");

// ---------- light / dark theme (remembered between visits) ----------
function applyTheme(light) {
  document.body.classList.toggle("light", light);
  themeBtn.setAttribute("aria-checked", light);
  try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
}
themeBtn.onclick = () => applyTheme(!document.body.classList.contains("light"));
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
applyTheme(savedTheme === "light");

// ---------- syntax highlighting (Monokai-ish) ----------
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function span(cls, s) {
  return '<span class="' + cls + '">' + esc(s) + "</span>";
}

function highlightHTML(src) {
  const re = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[a-zA-Z][^>]*>/gi;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    last = re.lastIndex;
    const tag = m[0];
    if (tag.startsWith("<!--")) {
      out += span("t-dim", tag);
    } else if (/^<!doctype/i.test(tag)) {
      out += span("t-dim", tag);
    } else {
      const head = /^<\/?[a-zA-Z0-9-]+/.exec(tag)[0];
      const rest = tag.slice(head.length);
      out += esc(head.startsWith("</") ? "</" : "<") +
             span("t-tag", head.replace(/^<\/?/, ""));
      out += rest.replace(/([\w:-]+)(=)("[^"]*"|'[^']*')?|([^\s\w][^\s]*|\s+|\w+)/g,
        (all, name, eq, val, other) => {
          if (name) return span("t-attr", name) + esc(eq) + (val ? span("t-str", val) : "");
          return esc(other);
        });
    }
  }
  return out + esc(src.slice(last));
}

function highlightValue(v) {
  return v.replace(/(-?\d*\.?\d+)(px|%|em|rem|vh|vw)?|([a-zA-Z-]+)|([^\w\s-]+|\s+)/g,
    (all, num, unit, word, other) => {
      if (num !== undefined) return span("t-num", num + (unit || ""));
      if (word) return span("t-kw", word);
      return esc(other);
    });
}

function highlightCSS(src) {
  const re = /(\/\*[\s\S]*?\*\/)|([^{}]*)\{([^{}]*)\}/g;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    last = re.lastIndex;
    if (m[1]) { out += span("t-dim", m[1]); continue; }
    const sel = m[2];
    const lead = /^\s*/.exec(sel)[0];
    out += esc(lead) + span("t-sel", sel.slice(lead.length)) + "{";
    out += m[3].replace(/(\/\*[\s\S]*?\*\/)|([\w-]+)(\s*:\s*)([^;]*)(;?)/g,
      (all, cm, p, colon, v, semi) => cm ? span("t-dim", cm)
        : span("t-prop", p) + esc(colon) + highlightValue(v) + esc(semi));
    out += "}";
  }
  return out + esc(src.slice(last));
}

function toLines(html) {
  const text = html.replace(/\n$/, "");
  return text.split("\n").map(l => {
    // hanging indent: wrapped text lines up with the line's own indent (plus 2)
    const lead = /^[ \t]*/.exec(l)[0].replace(/\t/g, "  ").length;
    const body = l.replace(/^[ \t]*/, "");
    const isBody = body.indexOf('<span class="t-tag">body</span>') !== -1 && body.indexOf("&lt;/") !== 0;
    return '<div class="line"' + (isBody ? ' id="body-line"' : "") + '><span class="ln"></span>' +
           '<span class="txt" style="--ind:' + lead + '">' + " ".repeat(lead) + body + "</span></div>";
  }).join("");
}

function pane(name, body) {
  return '<section class="pane"><div class="tabs"><div class="tab">' + name +
         '</div></div><pre class="code">' + body + "</pre></section>";
}

// Five Server injects a comment plus a script tag into served HTML. Hide it
// so students only see the real file.
function stripInjected(text) {
  const re = /([ \t]*)<!--\s*Code injected by Five-server\s*-->(?:\s*<script[\s\S]*?<\/script>)*(?:[ \t]*\r?\n)*/gi;
  return text
    .replace(re, (match, indent, offset, whole) => {
      // The indent in front of the comment may really belong to the next line
      // (for example </head>), so give it back unless that line has its own.
      const after = whole.slice(offset + match.length);
      return /^[ \t]/.test(after) ? "" : indent;
    })
    .replace(/\s+$/, "\n");
}

async function load(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  return stripInjected(await r.text());
}

// ---------- slides ----------
function parseHash() {
  const [n, view] = location.hash.replace("#", "").split("/");
  let level = parseInt(n, 10);
  if (!(level >= 1 && level <= LEVELS.length)) level = 1;
  return { level, solution: view === "solution" };
}

function go(level, solution) {
  location.hash = level + (solution ? "/solution" : "");
}

// ---------- draggable divider between the two editor panes ----------
let split = 50; // left pane width, as a percent; kept while moving between levels

function applySplit(editor) {
  editor.style.gridTemplateColumns =
    "minmax(0, " + split + "fr) 8px minmax(0, " + (100 - split) + "fr)";
}

function setupDivider() {
  const editor = stage.querySelector(".editor");
  const divider = stage.querySelector(".divider");
  if (!editor || !divider) return;
  applySplit(editor);

  divider.addEventListener("pointerdown", e => {
    e.preventDefault();
    divider.setPointerCapture(e.pointerId);
    document.body.classList.add("dragging");
    const move = ev => {
      const box = editor.getBoundingClientRect();
      split = Math.min(85, Math.max(15, ((ev.clientX - box.left) / box.width) * 100));
      applySplit(editor);
    };
    const up = () => {
      document.body.classList.remove("dragging");
      divider.removeEventListener("pointermove", move);
      divider.removeEventListener("pointerup", up);
      divider.removeEventListener("pointercancel", up);
    };
    divider.addEventListener("pointermove", move);
    divider.addEventListener("pointerup", up);
    divider.addEventListener("pointercancel", up);
  });

  divider.addEventListener("dblclick", () => { split = 50; applySplit(editor); });
}

let token = 0;
async function render() {
  const { level, solution } = parseHash();
  const folder = LEVELS[level - 1];
  const my = ++token;

  document.title = "Mystery Wireframe " + level;
  prevBtn.disabled = level === 1;
  nextBtn.disabled = level === LEVELS.length;
  toggleBtn.textContent = solution ? "Back to code" : "Show solution";

  const title = '<h1 class="title">Mystery Wireframe ' + level +
                ' <span>of ' + LEVELS.length + "</span></h1>";

  if (solution) {
    stage.innerHTML = title + '<iframe src="' + folder + '/index.html"></iframe>';
    return;
  }

  try {
    const [html, css] = await Promise.all([
      load(folder + "/index.html"),
      load(folder + "/style.css"),
    ]);
    if (my !== token) return;
    stage.innerHTML = title + '<div class="editor">' +
      pane("index.html", toLines(highlightHTML(html))) +
      '<div class="divider" title="Drag to resize (double-click to reset)"></div>' +
      pane("style.css", toLines(highlightCSS(css))) + "</div>";
    setupDivider();
    // long file: scroll so the <body> tag is at the top of the pane
    const code = stage.querySelector(".code");
    const bodyLine = document.getElementById("body-line");
    if (code && bodyLine) {
      // only autoscroll when the real code is taller than the pane (ignore the extra bottom space)
      const extra = parseFloat(getComputedStyle(code).paddingBottom);
      if (code.scrollHeight - extra > code.clientHeight) code.scrollTop = bodyLine.offsetTop - 10;
    }
  } catch (e) {
    stage.innerHTML = title +
      '<p class="err">Could not load the code. Run http-server in this folder and open the URL it prints.</p>';
  }
}

prevBtn.onclick = () => go(parseHash().level - 1, false);
nextBtn.onclick = () => go(parseHash().level + 1, false);
toggleBtn.onclick = () => { const s = parseHash(); go(s.level, !s.solution); };

document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" && !prevBtn.disabled) prevBtn.click();
  else if (e.key === "ArrowRight" && !nextBtn.disabled) nextBtn.click();
  else if (e.key === " ") { e.preventDefault(); toggleBtn.click(); }
});

window.addEventListener("hashchange", render);
if (!location.hash) location.hash = "1"; else render();
