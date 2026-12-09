/* V. The Skating Pond — penguins skate right, reindeer skate left; snowbanks split the pond into lanes. */
import { el, svgRoot, html, rnd } from "../svg.js";
import { penguin as artPenguin, reindeer as artReindeer } from "../art.js";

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

const penguin = (x, y, s) => artPenguin(x, y + 2, s * 1.05);
const reindeer = (x, y, s) => artReindeer(x, y + 2, s * 1.05);

function render(state, ctx) {
  const giant = ctx.giant;
  const cw = giant ? 34 : 54, lh = giant ? 46 : 70;
  const maxN = Math.max(...state.lanes.map((s) => s.length), 4);
  const W = 60 + maxN * cw + 30, H = 20 + state.lanes.length * lh + 10;
  const svg = svgRoot(W, H, `${state.lanes.length} skating lanes`, "pond-board");
  if (!ctx.inScene) {
    svg.appendChild(el("rect", { x: 30, y: 6, width: W - 42, height: H - 12, rx: 34, fill: "#ffffff" }));
    svg.appendChild(el("rect", { x: 38, y: 12, width: W - 58, height: H - 24, rx: 28, fill: "#9fe0f2" }));
  }
  const sc = giant ? 0.6 : 0.95;
  state.lanes.forEach((s, li) => {
    const y = 20 + li * lh;
    svg.appendChild(el("circle", { cx: 22, cy: y + lh / 2, r: 15, fill: "#fff" }));
    svg.appendChild(el("text", { x: 22, y: y + lh / 2 + 6, class: "axis big", text: LANES[li] }));
    svg.appendChild(el("rect", { x: 46, y: y + 4, width: s.length * cw + 4, height: lh - 12, rx: 12, fill: "#d6f3fb" }));
    svg.appendChild(el("path", { d: `M ${56} ${y + 14} q ${s.length * cw * 0.3} -4 ${s.length * cw * 0.6} 2`, stroke: "#fff", "stroke-width": 3, fill: "none", "stroke-linecap": "round", opacity: 0.9 }));
    if (li < state.lanes.length - 1) svg.appendChild(el("path", { d: `M40 ${y + lh - 5} q ${s.length * cw / 4} -6 ${s.length * cw / 2} 0 q ${s.length * cw / 4} 6 ${s.length * cw / 2 + 16} 0`, stroke: "#fff", "stroke-width": 9, fill: "none", "stroke-linecap": "round" }));
    const lm = ctx.interactive ? new Map(laneMoves(s, "L").map(([i, t]) => [i, t])) : new Map();
    for (let i = 0; i < s.length; i++) {
      const cx = 48 + i * cw + cw / 2, cy = y + lh / 2;
      if (i) svg.appendChild(el("line", { x1: 48 + i * cw, y1: y + 10, x2: 48 + i * cw, y2: y + lh - 14, stroke: "#b5e3f1", "stroke-width": 1.5, "stroke-dasharray": "3 4" }));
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
