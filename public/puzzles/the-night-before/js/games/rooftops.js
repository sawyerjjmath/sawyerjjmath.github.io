/* VI. The Rooftops — red and green bulbs on the wires along the roofs; neighbours on a wire may not match. */
import { el, svgRoot, html, rnd } from "../svg.js";

/* state: { houses: [{ bulbs: [ids], wires: [[a,b]...], lit: {id: "g"|"r"} }] } */

function blocked(house, v, colour) {
  for (const [a, b] of house.wires) {
    const w = a === v ? b : b === v ? a : null;
    if (w !== null && house.lit[w] === colour) return true;
  }
  return false;
}

function moves(state, player) {
  const colour = player === "L" ? "g" : "r";
  const out = [];
  state.houses.forEach((h, hi) => {
    for (const v of h.bulbs) {
      if (h.lit[v] || blocked(h, v, colour)) continue;
      const houses = state.houses.slice();
      houses[hi] = { ...h, lit: { ...h.lit, [v]: colour } };
      out.push({ move: String(v), next: { houses } });
    }
  });
  return out;
}

function key(state) {
  return state.houses.map((h) => {
    const free = h.bulbs.filter((v) => !h.lit[v]);
    const tag = (v) => (blocked(h, v, "g") ? "1" : "0") + (blocked(h, v, "r") ? "1" : "0");
    const es = h.wires.filter(([a, b]) => !h.lit[a] && !h.lit[b]).map(([a, b]) => a + "-" + b).join(",");
    return free.map((v) => v + ":" + tag(v)).join(",") + "/" + es;
  }).join("|");
}

function houseGraph(base) {
  const n = 4 + rnd(4);
  const bulbs = Array.from({ length: n }, (_, i) => base + i);
  const wires = [];
  for (let i = 0; i < n - 1; i++) wires.push([bulbs[i], bulbs[i + 1]]);
  if (Math.random() < 0.4) wires.push([bulbs[0], bulbs[n - 1]]);
  if (Math.random() < 0.5) { const a = bulbs[rnd(n)]; const b = base + n; bulbs.push(b); wires.push([a, b]); }
  return { bulbs, wires, lit: {}, roof: n };
}

function random() {
  const m = 1 + rnd(2);
  const houses = [];
  let base = 1;
  for (let i = 0; i < m; i++) { const h = houseGraph(base); base = Math.max(...h.bulbs) + 1; houses.push(h); }
  return { houses };
}

/* Layout: the main wire runs along the gable (eave, up to the ridge, down to the far eave);
   a wire that closes the loop runs back along the gutter; any extra bulb hangs below its neighbour. */
function layoutHouse(h, x0, y0, w, hh) {
  const pos = new Map();
  const adj = new Map(h.bulbs.map((v) => [v, []]));
  for (const [a, b] of h.wires) { adj.get(a).push(b); adj.get(b).push(a); }
  // the chain: bulbs in order along consecutive ids
  let chain = [];
  if (h.roof) chain = h.bulbs.slice(0, h.roof);
  else {
    const inChain = new Set();
    let v = h.bulbs[0];
    chain.push(v); inChain.add(v);
    while (true) {
      const nx = adj.get(v).filter((w2) => !inChain.has(w2) && w2 === v + 1)[0];
      if (nx === undefined) break;
      chain.push(nx); inChain.add(nx); v = nx;
    }
  }
  const n = chain.length;
  chain.forEach((b, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x = x0 + 10 + t * (w - 20);
    const y = y0 + hh * 0.55 - (1 - Math.abs(2 * t - 1)) * hh * 0.5;
    pos.set(b, [x, y]);
  });
  let drop = 0;
  for (const b of h.bulbs) if (!pos.has(b)) {
    const nb = adj.get(b).find((w2) => pos.has(w2));
    const [x, y] = nb !== undefined ? pos.get(nb) : [x0 + w / 2, y0 + hh];
    pos.set(b, [x + (drop % 2 ? 10 : -10), y + 46 + 6 * drop]);
    drop++;
  }
  return pos;
}

function render(state, ctx) {
  const giant = ctx.giant;
  const hw = giant ? 170 : 230, hh = giant ? 130 : 170, gap = 18;
  const perRow = giant ? 5 : 3;
  const rows = Math.ceil(state.houses.length / perRow);
  const W = Math.min(state.houses.length, perRow) * (hw + gap) + gap, H = rows * (hh + 150) + 10;
  const svg = svgRoot(W, H, `${state.houses.length} houses strung with lights`, "roof-board");
  const r = giant ? 9 : 13;
  state.houses.forEach((h, hi) => {
    const x0 = gap + (hi % perRow) * (hw + gap), y0 = 20 + Math.floor(hi / perRow) * (hh + 150);
    // the house
    const walls = ["#3f7fe0", "#ffd23f", "#19a7a0", "#ff7ea6", "#ff9b3d", "#7b5ce0"], roofs = ["#24305e", "#c8342d", "#5a3fbe", "#24305e", "#c8342d", "#24305e"];
    const wall = walls[hi % walls.length], roof = roofs[hi % roofs.length];
    svg.appendChild(el("rect", { x: x0 + 14, y: y0 + hh * 0.55, width: hw - 28, height: hh * 0.75, fill: wall }));
    svg.appendChild(el("rect", { x: x0 + hw - 26, y: y0 + hh * 0.55, width: 12, height: hh * 0.75, fill: "#000", opacity: 0.12 }));
    svg.appendChild(el("path", { d: `M${x0} ${y0 + hh * 0.58} L ${x0 + hw / 2} ${y0 + 4} L ${x0 + hw} ${y0 + hh * 0.58} L ${x0 + hw - 12} ${y0 + hh * 0.62} L ${x0 + hw / 2} ${y0 + 22} L ${x0 + 12} ${y0 + hh * 0.62} Z`, fill: roof }));
    svg.appendChild(el("path", { d: `M${x0 + 2} ${y0 + hh * 0.56} L ${x0 + hw / 2} ${y0 + 2} L ${x0 + hw - 2} ${y0 + hh * 0.56} L ${x0 + hw * 0.8} ${y0 + hh * 0.42} L ${x0 + hw * 0.7} ${y0 + hh * 0.36} L ${x0 + hw / 2} ${y0 + 18} L ${x0 + hw * 0.3} ${y0 + hh * 0.34} L ${x0 + hw * 0.18} ${y0 + hh * 0.45} Z`, fill: "#fff", opacity: 0.95 }));
    svg.appendChild(el("path", { d: `M ${x0 + hw / 2 - 14} ${y0 + hh * 1.3} V ${y0 + hh * 0.98} Q ${x0 + hw / 2} ${y0 + hh * 0.88} ${x0 + hw / 2 + 14} ${y0 + hh * 0.98} V ${y0 + hh * 1.3} Z`, fill: "#6e3d1d" }));
    for (const wx of [x0 + 26, x0 + hw - 52]) {
      svg.appendChild(el("rect", { x: wx - 3, y: y0 + hh * 0.7 - 3, width: 32, height: 28, rx: 4, fill: "#fff6e3" }));
      svg.appendChild(el("rect", { x: wx, y: y0 + hh * 0.7, width: 26, height: 22, rx: 2, fill: "#ffe27a" }));
    }
    const pos = layoutHouse(h, x0, y0, hw, hh);
    for (const [a, b] of h.wires) {
      const [x1, y1] = pos.get(a), [x2, y2] = pos.get(b);
      const curve = Math.abs(a - b) !== 1 && pos.get(a) && pos.get(b);
      const d = curve && Math.abs(y1 - y2) < 30 && Math.abs(x1 - x2) > 60
        ? `M${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + 40} ${x2} ${y2}`
        : `M${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + 8} ${x2} ${y2}`;
      svg.appendChild(el("path", { d, stroke: "#1a1530", "stroke-width": 2.5, fill: "none" }));
    }
    for (const v of h.bulbs) {
      const [x, y] = pos.get(v);
      const c = h.lit[v];
      const canL = ctx.interactive && !c && !blocked(h, v, "g");
      const g = el("g", { class: "bulb" + (canL ? " can" : "") + (c ? " lit-" + c : ""), tabindex: canL ? 0 : null, "aria-label": `bulb ${v}` + (c ? (c === "g" ? ", green" : ", red") : ", unlit") });
      if (c) g.appendChild(el("ellipse", { cx: x, cy: y + 2, rx: r * 1.9, ry: r * 2.1, fill: c === "g" ? "#3cc7a2" : "#ff6a5c", opacity: 0.28 }));
      g.appendChild(el("rect", { x: x - 4, y: y - r - 4, width: 8, height: 7, rx: 2, fill: "#5b6b8a" }));
      g.appendChild(el("ellipse", { cx: x, cy: y + 2, rx: r * 0.78, ry: r, class: "bulb-glass", fill: c === "g" ? "#3cc7a2" : c === "r" ? "#ff5a4c" : "#e9eef6", stroke: c ? "none" : "#aab6cc", "stroke-width": 1.5 }));
      g.appendChild(el("ellipse", { cx: x - r * 0.28, cy: y - r * 0.2, rx: r * 0.18, ry: r * 0.32, fill: "#fff", opacity: 0.75 }));
      const noG = !c && blocked(h, v, "g"), noR = !c && blocked(h, v, "r");
      if (noG || noR) g.appendChild(el("text", { x, y: y + 6, class: "axis mid tiny", text: noG && noR ? "×" : noG ? "r" : "g" }));
      g.appendChild(el("text", { x, y: y - r - 7, class: "axis mid tiny", text: v }));
      g.appendChild(el("title", { text: `Bulb ${v}` + (noG ? " (green would blow a fuse)" : "") + (noR ? " (red would blow a fuse)" : "") }));
      if (canL) {
        const go = () => { const houses = state.houses.slice(); houses[hi] = { ...h, lit: { ...h.lit, [v]: "g" } }; ctx.onMove({ houses }, String(v)); };
        g.addEventListener("click", go);
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      }
      svg.appendChild(g);
    }
  });
  return svg;
}

function editor(state, onChange) {
  return html("div", { class: "edit-row" }, [
    html("button", { type: "button", onclick: () => onChange(random()), text: "Another street" }),
    html("button", { type: "button", onclick: () => { const h = houseGraph(1); onChange({ houses: [h] }); }, text: "One house" }),
    html("span", { class: "hint", text: "An unlit bulb marked g can only take green; r, only red; × neither." })
  ]);
}

export default {
  id: "rooftops", numeral: "VI", name: "The Rooftops", short: "Rooftops",
  pip: [
    "The wires run along every roof in the village, and a bulb hangs at each joint.",
    "Two bulbs of the same colour side by side on one wire blow the fuse. Nobody wants to be the one who blows it."
  ],
  rules: `<p>On your turn, light one unlit bulb <b>green</b>; Krampus lights one <b>red</b>.
    You may not light a bulb green if a bulb joined to it by a wire is already green, and likewise for red.
    Whoever cannot light a bulb loses.</p>`,
  wager: "Krampus has strung up the whole street, and some bulbs are already lit. It is your move. Which bulb do you light to be sure of winning?",
  answerHint: "a bulb number, like 17",
  answerForm: (s) => /^\d{1,3}$/.test(s.trim()),
  random, key, moves, render, editor,
  describe: (s) => `${s.houses.length} houses`,
  cap: (s) => s.houses.reduce((t, h) => t + h.bulbs.length, 0) <= 18
};
