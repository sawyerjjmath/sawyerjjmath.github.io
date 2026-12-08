/* VII. The Snow-Fort Field — elves and Krampuslings; a snowball knocks out an adjacent opponent and takes its spot. */
import { el, svgRoot, html, ROWS, rnd } from "../svg.js";

/* state: { rows, cols, forts: [c...], board: { "r,c": "x" | "o" } }  x = elf (yours), o = Krampusling */

const K = (r, c) => r + "," + c;
const P = (s) => s.split(",").map(Number);
const NB = (r, c) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]];

function moves(state, player) {
  const me = player === "L" ? "x" : "o", them = me === "x" ? "o" : "x";
  const out = [];
  for (const [k, v] of Object.entries(state.board)) {
    if (v !== me) continue;
    const [r, c] = P(k);
    for (const [r2, c2] of NB(r, c)) {
      if (state.board[K(r2, c2)] !== them) continue;
      const board = { ...state.board };
      delete board[k];
      board[K(r2, c2)] = me;
      out.push({ move: `${ROWS[r]}${c + 1}-${ROWS[r2]}${c2 + 1}`, next: { ...state, board } });
    }
  }
  return out;
}

const key = (s) => Object.entries(s.board).map(([k, v]) => k + v).sort().join(";");

function random() {
  const cols = 4 + rnd(4);
  const board = {};
  for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) {
    const x = Math.random();
    if (x < 0.12) continue;
    board[K(r, c)] = x < 0.56 ? "x" : "o";
  }
  return { rows: 2, cols, forts: [], board };
}

function elf(x, y, s) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("circle", { cx: 0, cy: 2, r: 11, fill: "#f2c9a0" }),
    el("path", { d: "M-12 -3 Q 0 -10 12 -3 L 4 -26 Z", fill: "#2f7a55" }),
    el("circle", { cx: 4, cy: -26, r: 3, fill: "#f4f7fa" }),
    el("rect", { x: -12, y: -5, width: 24, height: 4, rx: 2, fill: "#f4f7fa" }),
    el("circle", { cx: -4, cy: 3, r: 1.5, fill: "#1f1a14" }), el("circle", { cx: 4, cy: 3, r: 1.5, fill: "#1f1a14" }),
    el("path", { d: "M-3 8 Q 0 10 3 8", stroke: "#1f1a14", "stroke-width": 1.2, fill: "none" }),
    el("path", { d: "M-11 2 L -16 -4 L -10 -2 Z M 11 2 L 16 -4 L 10 -2 Z", fill: "#f2c9a0" })
  ]);
}

function krampusling(x, y, s) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("circle", { cx: 0, cy: 2, r: 11, fill: "#7a3b2e" }),
    el("path", { d: "M-8 -6 Q -14 -18 -6 -22 Q -8 -14 -3 -8 Z M 8 -6 Q 14 -18 6 -22 Q 8 -14 3 -8 Z", fill: "#e8dcc6" }),
    el("circle", { cx: -4, cy: 1, r: 2.2, fill: "#f3d27a" }), el("circle", { cx: 4, cy: 1, r: 2.2, fill: "#f3d27a" }),
    el("path", { d: "M-4 8 L -2 6 L 0 8 L 2 6 L 4 8", stroke: "#f4f7fa", "stroke-width": 1.2, fill: "none" }),
    el("path", { d: "M-10 10 Q 0 16 10 10", stroke: "#c8463d", "stroke-width": 3, fill: "none" })
  ]);
}

function render(state, ctx) {
  const giant = ctx.giant;
  const cs = giant ? 38 : 64;
  const W = 40 + state.cols * cs + 20, H = 30 + state.rows * cs + 30;
  const svg = svgRoot(W, H, `A snow-fort field, ${state.rows} rows by ${state.cols} columns`, "field-board");
  const X = (c) => 34 + c * cs, Y = (r) => 16 + (state.rows - 1 - r) * cs;
  svg.appendChild(el("rect", { x: 26, y: 8, width: state.cols * cs + 16, height: state.rows * cs + 16, rx: 14, fill: "#f4f7fa" }));
  let sel = null;
  const pieces = [];
  for (let r = 0; r < state.rows; r++) svg.appendChild(el("text", { x: 12, y: Y(r) + cs / 2 + 4, class: "axis", text: ROWS[r] }));
  for (let c = 0; c < state.cols; c++) {
    svg.appendChild(el("text", { x: X(c) + cs / 2, y: Y(0) + cs + 18, class: "axis mid small", text: c + 1 }));
    if ((state.forts || []).includes(c)) {
      const x = X(c), y = Y(state.rows - 1);
      svg.appendChild(el("path", { d: `M${x + 4} ${y + state.rows * cs} V ${y + 10} h 8 v -8 h 8 v 8 h 8 v -8 h 8 v 8 h ${cs - 44} V ${y + state.rows * cs} Z`, fill: "#dfe9f1", stroke: "#b9cbd9", "stroke-width": 2 }));
      continue;
    }
    for (let r = 0; r < state.rows; r++) {
      const v = state.board[K(r, c)];
      const cx = X(c) + cs / 2, cy = Y(r) + cs / 2;
      svg.appendChild(el("ellipse", { cx, cy: cy + cs * 0.28, rx: cs * 0.32, ry: cs * 0.08, fill: "#dfe9f1" }));
      if (!v) continue;
      const g = el("g", { class: "fighter" }, [v === "x" ? elf(cx, cy, giant ? 0.8 : 1.3) : krampusling(cx, cy, giant ? 0.8 : 1.3)]);
      g.appendChild(el("title", { text: `${ROWS[r]}${c + 1}: ${v === "x" ? "elf" : "Krampusling"}` }));
      pieces.push({ r, c, v, g });
      svg.appendChild(g);
    }
  }
  if (ctx.interactive) {
    const mv = moves(state, "L");
    const from = new Set(mv.map((m) => m.move.split("-")[0]));
    const clear = () => { sel = null; pieces.forEach((p) => p.g.classList.remove("sel", "target")); };
    for (const p of pieces) {
      const name = ROWS[p.r] + (p.c + 1);
      if (p.v === "x" && from.has(name)) {
        p.g.classList.add("can");
        p.g.setAttribute("tabindex", 0);
        p.g.setAttribute("aria-label", "elf on " + name);
        const go = () => {
          clear(); sel = name; p.g.classList.add("sel");
          mv.filter((m) => m.move.startsWith(name + "-")).forEach((m) => {
            const t = m.move.split("-")[1];
            pieces.filter((q) => ROWS[q.r] + (q.c + 1) === t).forEach((q) => q.g.classList.add("target"));
          });
          ctx.onNote && ctx.onNote("Now pick the Krampusling to hit.");
        };
        p.g.addEventListener("click", go);
        p.g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      }
      if (p.v === "o") {
        const go = () => {
          if (!sel) return;
          const m = mv.find((m2) => m2.move === sel + "-" + name);
          clear();
          if (m) ctx.onMove(m.next, m.move);
        };
        p.g.addEventListener("click", go);
        p.g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
        p.g.setAttribute("tabindex", 0);
        p.g.setAttribute("aria-label", "Krampusling on " + name);
      }
    }
  }
  return svg;
}

function editRender(state, onChange) {
  const cs = 64;
  const svg = svgRoot(40 + state.cols * cs + 20, 30 + state.rows * cs + 30, "Edit the field", "field-board");
  for (let r = 0; r < state.rows; r++) for (let c = 0; c < state.cols; c++) {
    const k = K(r, c), v = state.board[k];
    const x = 34 + c * cs, y = 16 + (state.rows - 1 - r) * cs;
    const g = el("g", { class: "can", tabindex: 0 }, [el("rect", { x: x + 2, y: y + 2, width: cs - 4, height: cs - 4, rx: 8, fill: "#f4f7fa", stroke: "#d7e2ec" })]);
    if (v) g.appendChild(v === "x" ? elf(x + cs / 2, y + cs / 2, 1.2) : krampusling(x + cs / 2, y + cs / 2, 1.2));
    g.addEventListener("click", () => {
      const board = { ...state.board };
      if (!v) board[k] = "x"; else if (v === "x") board[k] = "o"; else delete board[k];
      onChange({ ...state, board });
    });
    svg.appendChild(g);
  }
  return svg;
}

function editor(state, onChange) {
  const s = html("select", { "aria-label": "columns" });
  for (let i = 2; i <= 8; i++) s.appendChild(html("option", { value: i, text: i, selected: i === state.cols ? "selected" : null }));
  s.addEventListener("change", () => {
    const cols = Number(s.value);
    const board = {};
    for (const [k, v] of Object.entries(state.board)) if (P(k)[1] < cols) board[k] = v;
    onChange({ ...state, cols, board });
  });
  return html("div", { class: "edit-row" }, [
    html("label", {}, ["columns ", s]),
    html("button", { type: "button", onclick: () => onChange(random()), text: "Random field" }),
    html("span", { class: "hint", text: "Edit mode: click a square to cycle elf, Krampusling, empty." })
  ]);
}

export default {
  id: "field", numeral: "VII", name: "The Snow-Fort Field", short: "Field",
  pip: [
    "Elves and Krampuslings are dug in between the snow forts. The forts are walls: no snowball gets past one.",
    "A snowball only reaches a neighbour. Whoever is hit goes home, and the thrower takes their spot."
  ],
  rules: `<p>On your turn, pick one of your <b>elves</b> next to a <b>Krampusling</b> (left, right, above or below)
    and throw: the Krampusling leaves the field and your elf moves into its square. Krampus does the same with a Krampusling and an elf.
    You may only throw at an opponent, never into an empty square or past a fort. Whoever cannot throw loses.</p>`,
  wager: "Krampus has filled the long trench between the forts. It is your move. Which throw makes you sure of winning?",
  answerHint: "from and to, like a7-b7",
  answerForm: (s) => /^[ab]\d{1,2}\s*-\s*[ab]\d{1,2}$/i.test(s.trim()),
  random, key, moves, render, editor, editRender,
  describe: (s) => `${Object.keys(s.board).length} snowballers`,
  cap: (s) => s.cols <= 8 && s.rows <= 2
};
