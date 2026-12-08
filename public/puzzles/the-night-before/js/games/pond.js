/* V. The Skating Pond — penguins skate right, reindeer skate left; snowbanks split the pond into lanes. */
import { el, svgRoot, html, rnd } from "../svg.js";

const LANES = "ABCDEFGHIJKLMNOP";

/* state: { lanes: ["T..F.", ...] }  T = penguin (yours), F = reindeer (Krampus's), . = ice */

function laneMoves(s, player) {
  const out = [];
  const n = s.length;
  for (let i = 0; i < n; i++) {
    if (player === "L" && s[i] === "T") {
      if (s[i + 1] === ".") out.push([i, s.slice(0, i) + ".T" + s.slice(i + 2)]);
      else if (s[i + 1] === "F" && s[i + 2] === ".") out.push([i, s.slice(0, i) + ".FT" + s.slice(i + 3)]);
    }
    if (player === "R" && s[i] === "F") {
      if (i >= 1 && s[i - 1] === ".") out.push([i, s.slice(0, i - 1) + "F." + s.slice(i + 1)]);
      else if (i >= 2 && s[i - 1] === "T" && s[i - 2] === ".") out.push([i, s.slice(0, i - 2) + "FT." + s.slice(i + 1)]);
    }
  }
  return out;
}

function moves(state, player) {
  const out = [];
  state.lanes.forEach((s, li) => {
    for (const [i, t] of laneMoves(s, player)) {
      const lanes = state.lanes.slice();
      lanes[li] = t;
      out.push({ move: LANES[li] + (i + 1), next: { lanes } });
    }
  });
  return out;
}

/* dead skaters at the edges never move again, so they don't change the position */
const trim = (s) => s.replace(/^F+/, "").replace(/T+$/, "");
const key = (st) => st.lanes.map(trim).filter((s) => /T/.test(s) || /F/.test(s)).sort().join("|");

function random() {
  const m = 1 + rnd(3);
  const lanes = [];
  for (let i = 0; i < m; i++) {
    const n = 5 + rnd(4);
    const s = Array(n).fill(".");
    const k = 2 + rnd(3);
    for (let j = 0; j < k; j++) {
      const p = rnd(n);
      s[p] = Math.random() < (1 - p / n) * 0.9 + 0.05 ? "T" : "F";
    }
    lanes.push(s.join(""));
  }
  return { lanes };
}

function penguin(x, y, s) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("ellipse", { cx: 0, cy: 4, rx: 12, ry: 15, fill: "#1f2b38" }),
    el("ellipse", { cx: 2, cy: 7, rx: 8, ry: 11, fill: "#f4f7fa" }),
    el("circle", { cx: 4, cy: -6, r: 2, fill: "#1f2b38" }),
    el("path", { d: "M9 -3 L 16 -1 L 9 1 Z", fill: "#e6b84a" }),
    el("path", { d: "M-9 -12 Q 0 -24 9 -12 Z", fill: "#2f7a55" }),
    el("circle", { cx: 0, cy: -21, r: 3, fill: "#f4f7fa" })
  ]);
}

function reindeer(x, y, s) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("ellipse", { cx: 0, cy: 6, rx: 13, ry: 12, fill: "#8a5a3c" }),
    el("circle", { cx: -6, cy: -6, r: 8, fill: "#8a5a3c" }),
    el("circle", { cx: -13, cy: -4, r: 3.2, fill: "#c8463d" }),
    el("circle", { cx: -6, cy: -8, r: 1.6, fill: "#1f1a14" }),
    el("path", { d: "M-3 -13 L 2 -24 M 0 -19 L 6 -21 M -8 -13 L -10 -24 M -9 -19 L -14 -21", stroke: "#5b3d23", "stroke-width": 2.2, "stroke-linecap": "round", fill: "none" }),
    el("path", { d: "M-6 -2 Q 0 4 6 -2", stroke: "#c8463d", "stroke-width": 3, fill: "none" })
  ]);
}

function render(state, ctx) {
  const giant = ctx.giant;
  const cw = giant ? 34 : 54, lh = giant ? 46 : 70;
  const maxN = Math.max(...state.lanes.map((s) => s.length), 4);
  const W = 60 + maxN * cw + 30, H = 20 + state.lanes.length * lh + 10;
  const svg = svgRoot(W, H, `${state.lanes.length} skating lanes`, "pond-board");
  svg.appendChild(el("rect", { x: 30, y: 8, width: W - 46, height: H - 16, rx: 30, fill: "#dcecf6" }));
  const sc = giant ? 0.85 : 1.25;
  state.lanes.forEach((s, li) => {
    const y = 20 + li * lh;
    svg.appendChild(el("text", { x: 12, y: y + lh / 2 + 5, class: "axis big", text: LANES[li] }));
    svg.appendChild(el("rect", { x: 46, y: y + 4, width: s.length * cw + 4, height: lh - 12, rx: 8, fill: "#eef6fb", stroke: "#b9d3e6" }));
    if (li < state.lanes.length - 1) svg.appendChild(el("path", { d: `M40 ${y + lh - 4} q ${s.length * cw / 2} 8 ${s.length * cw + 16} 0`, stroke: "#fff", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }));
    const lm = ctx.interactive ? new Map(laneMoves(s, "L").map(([i, t]) => [i, t])) : new Map();
    for (let i = 0; i < s.length; i++) {
      const cx = 48 + i * cw + cw / 2, cy = y + lh / 2;
      svg.appendChild(el("line", { x1: 48 + i * cw, y1: y + 8, x2: 48 + i * cw, y2: y + lh - 12, stroke: "#cfe2ef", "stroke-width": 1 }));
      if (giant || i % 1 === 0) svg.appendChild(el("text", { x: cx, y: y + lh - 12, class: "axis mid tiny", text: i + 1 }));
      if (s[i] === ".") continue;
      const g = el("g", { class: "skater" + (lm.has(i) ? " can" : "") }, [s[i] === "T" ? penguin(cx, cy - 4, sc) : reindeer(cx, cy - 2, sc)]);
      g.appendChild(el("title", { text: `${LANES[li]}${i + 1}: ${s[i] === "T" ? "penguin" : "reindeer"}` }));
      if (lm.has(i)) {
        g.setAttribute("tabindex", 0);
        g.setAttribute("aria-label", `move the penguin on ${LANES[li]}${i + 1}`);
        const go = () => { const lanes = state.lanes.slice(); lanes[li] = lm.get(i); ctx.onMove({ lanes }, LANES[li] + (i + 1)); };
        g.addEventListener("click", go);
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      }
      svg.appendChild(g);
    }
  });
  return svg;
}

function editor(state, onChange) {
  const inp = html("input", { type: "text", value: state.lanes.join(" "), class: "wide", "aria-label": "lanes, written with P for penguin, R for reindeer and . for ice" });
  const apply = () => {
    const lanes = inp.value.toUpperCase().split(/[\s,|]+/).filter(Boolean).slice(0, 4)
      .map((s) => s.replace(/P/g, "T").replace(/R/g, "F").replace(/[^TF.]/g, ".").slice(0, 10));
    if (lanes.length) onChange({ lanes });
  };
  inp.value = state.lanes.map((s) => s.replace(/T/g, "P").replace(/F/g, "R")).join(" ");
  inp.addEventListener("change", apply);
  return html("div", { class: "edit-row" }, [
    html("label", {}, ["lanes ", inp]),
    html("button", { type: "button", onclick: apply, text: "Set" }),
    html("button", { type: "button", onclick: () => onChange(random()), text: "Random pond" }),
    html("span", { class: "hint", text: "P = penguin, R = reindeer, . = ice; up to four lanes of ten." })
  ]);
}

export default {
  id: "pond", numeral: "V", name: "The Skating Pond", short: "Pond",
  pip: [
    "Penguins skate to the right and reindeer skate to the left. Nobody on this ice can turn round.",
    "Snowbanks divide the pond into lanes, and nobody can cross from one lane to another."
  ],
  rules: `<p>On your turn, move one <b>penguin</b> one square to the right onto empty ice, or let it hop over a single reindeer
    directly in front of it onto the empty square beyond. Krampus does the same with a <b>reindeer</b>, to the left.
    Whoever cannot move loses.</p>`,
  wager: "Krampus has filled the whole pond. It is your move. Which penguin do you move to be sure of winning?",
  answerHint: "a lane and a square, like D5",
  answerForm: (s) => /^[a-p]\d{1,2}$/i.test(s.trim()),
  random, key, moves, render, editor,
  describe: (s) => `${s.lanes.length} lanes`,
  cap: (s) => s.lanes.length <= 4 && s.lanes.every((l) => l.length <= 10)
};
