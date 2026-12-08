/* VII. The Snow-Fort Field — elves and Krampuslings; a snowball knocks out an adjacent opponent and takes its spot. */
import { el, svgRoot, html, ROWS, rnd } from "../svg.js";
import { elf as artElf, krampusling as artKl } from "../art.js";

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

const elf = (x, y, s) => artElf(x, y + 22 * s, s * 0.62, "#ef4b3f", true);
const krampusling = (x, y, s) => artKl(x, y + 22 * s, s * 0.62);

function render(state, ctx) {
  const giant = ctx.giant;
  const cs = giant ? 38 : 64;
  const W = 40 + state.cols * cs + 20, H = 30 + state.rows * cs + 30;
  const svg = svgRoot(W, H, `A snow-fort field, ${state.rows} rows by ${state.cols} columns`, "field-board");
  const X = (c) => 34 + c * cs, Y = (r) => 16 + (state.rows - 1 - r) * cs;
  if (!ctx.inScene) svg.appendChild(el("rect", { x: 26, y: 8, width: state.cols * cs + 16, height: state.rows * cs + 16, rx: 18, fill: "#ffffff" }));
  for (let r = 0; r < state.rows; r++) for (let c = 0; c < state.cols; c++) svg.appendChild(el("rect", { x: X(c) + 3, y: Y(r) + 3, width: cs - 6, height: cs - 6, rx: 12, fill: (r + c) % 2 ? "#eaf6fb" : "#f5fbfe" }));
  let sel = null;
  const pieces = [];
  for (let r = 0; r < state.rows; r++) svg.appendChild(el("text", { x: 12, y: Y(r) + cs / 2 + 4, class: "axis", text: ROWS[r] }));
  for (let c = 0; c < state.cols; c++) {
    svg.appendChild(el("text", { x: X(c) + cs / 2, y: Y(0) + cs + 18, class: "axis mid small", text: c + 1 }));
    if ((state.forts || []).includes(c)) {
      const x = X(c), y = Y(state.rows - 1);
      svg.appendChild(el("path", { d: `M${x + 4} ${y + state.rows * cs + 6} V ${y + 12} h ${(cs - 8) / 5} v -9 h ${(cs - 8) / 5} v 9 h ${(cs - 8) / 5} v -9 h ${(cs - 8) / 5} v 9 h ${(cs - 8) / 5} V ${y + state.rows * cs + 6} Z`, fill: "#ffffff", stroke: "#a9d3e6", "stroke-width": 2.5, "stroke-linejoin": "round" }));
      for (let q = 1; q < state.rows * 2; q++) svg.appendChild(el("line", { x1: x + 8, y1: y + 12 + q * cs / 2, x2: x + cs - 8, y2: y + 12 + q * cs / 2, stroke: "#c9e6f2", "stroke-width": 2 }));
      svg.appendChild(el("path", { d: `M ${x + cs / 2} ${y + 3} V ${y - 22} l 14 5 -14 5`, stroke: "#6e3d1d", "stroke-width": 2.5, fill: "#ef4b3f" }));
      continue;
    }
    for (let r = 0; r < state.rows; r++) {
      const v = state.board[K(r, c)];
      const cx = X(c) + cs / 2, cy = Y(r) + cs / 2;
      svg.appendChild(el("ellipse", { cx, cy: cy + cs * 0.3, rx: cs * 0.3, ry: cs * 0.07, fill: "#c9e6f2" }));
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
