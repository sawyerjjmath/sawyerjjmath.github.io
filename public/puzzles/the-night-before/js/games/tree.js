/* I. The Town Square Tree — red and green tinsel; whatever loses touch with the ground falls. */
import { el, svgRoot, html, pick, rnd } from "../svg.js";

const GREEN = "#25ab8e", GREEN2 = "#147a68", RED = "#ef4b3f", RED2 = "#b8302a";

/* state: { edges: [[id, parent, colour]] } with colour "g" (yours) or "r" (Krampus's); parent 0 = the ground */

function childrenOf(edges) {
  const ch = new Map();
  for (const [id, par] of edges) {
    if (!ch.has(par)) ch.set(par, []);
    ch.get(par).push(id);
  }
  for (const a of ch.values()) a.sort((x, y) => x - y);
  return ch;
}

function cut(state, id) {
  const ch = childrenOf(state.edges);
  const gone = new Set([id]);
  const stack = [id];
  while (stack.length) for (const w of ch.get(stack.pop()) || []) { gone.add(w); stack.push(w); }
  return { edges: state.edges.filter(([v]) => !gone.has(v)) };
}

function key(state) {
  const ch = childrenOf(state.edges);
  const col = new Map(state.edges.map(([v, , c]) => [v, c]));
  const enc = (v) => col.get(v) + "(" + (ch.get(v) || []).map(enc).sort().join("") + ")";
  return (ch.get(0) || []).map(enc).sort().join("");
}

function moves(state, player) {
  const want = player === "L" ? "g" : "r";
  return state.edges.filter(([, , c]) => c === want).map(([v]) => ({ move: String(v), next: cut(state, v) }));
}

function random(tiers = 2 + rnd(2)) {
  const edges = [];
  let id = 1;
  const add = (par) => { const v = id++; edges.push([v, par, pick("gr")]); return v; };
  let prev = 0;
  for (let t = 0; t < tiers; t++) {
    prev = add(prev);
    for (let s = 0; s < 2; s++) {
      if (Math.random() < 0.25) continue;
      const L = Math.max(1, tiers - t + rnd(2) - (t ? 1 : 0));
      let b = prev;
      for (let i = 0; i < L; i++) {
        b = add(b);
        if (Math.random() < 0.3) add(b);
      }
    }
  }
  if (Math.random() < 0.7) add(prev);
  // sometimes a second little tree on the square
  if (Math.random() < 0.35) { let p = add(0); if (Math.random() < 0.6) p = add(p); }
  return { edges };
}

/* Fir-tree layout: the largest-numbered child continues the current direction (trunk or branch);
   other children of a trunk vertex become branches, alternating left and right; others become twigs. */
function layout(state, giant) {
  const ch = childrenOf(state.edges);
  const pos = new Map();
  const seg = giant ? { trunk: 40, branch: 30, twig: 18 } : { trunk: 46, branch: 38, twig: 26 };
  const roots = ch.get(0) || [];
  const deg = (a) => (a * Math.PI) / 180;
  function place(v, from, angle, kind, side) {
    const len = seg[kind];
    const p = [from[0] + len * Math.cos(deg(angle)), from[1] + len * Math.sin(deg(angle))];
    pos.set(v, { from, to: p });
    const kids = ch.get(v) || [];
    if (!kids.length) return;
    const cont = kids[kids.length - 1];
    const others = kids.slice(0, -1);
    if (kind === "trunk") {
      place(cont, p, 90, "trunk");
      others.forEach((w, i) => {
        const left = i % 2 === 0;
        place(w, p, left ? 168 : 12, "branch", left ? -1 : 1);
      });
    } else {
      place(cont, p, angle + (kind === "branch" ? (side < 0 ? -4 : 4) : 0), kind === "twig" ? "twig" : "branch", side);
      others.forEach((w, i) => place(w, p, side < 0 ? 120 - 25 * i : 60 + 25 * i, "twig", side));
    }
  }
  // place each tree at 0, then slide it right of the previous one
  let cursor = 0;
  for (const r of roots) {
    const before = new Set(pos.keys());
    // a bare pole (no branching) is drawn with short segments
    let isPole = true, v = r;
    while (v !== undefined) { const k = ch.get(v) || []; if (k.length > 1) { isPole = false; break; } v = k[0]; }
    const saved = seg.trunk;
    if (isPole && giant) seg.trunk = 16;
    place(r, [0, 0], 90, "trunk");
    seg.trunk = saved;
    const mine = [...pos.keys()].filter((v) => !before.has(v));
    let lo = Infinity, hi = -Infinity;
    for (const v of mine) for (const q of [pos.get(v).from, pos.get(v).to]) { lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); }
    const shift = cursor - lo + (cursor ? (giant ? 40 : 60) : 0);
    for (const v of mine) { const e = pos.get(v); e.from = [e.from[0] + shift, e.from[1]]; e.to = [e.to[0] + shift, e.to[1]]; }
    cursor = hi + shift;
  }
  let x0 = Infinity, x1 = -Infinity, y1 = 0;
  for (const { from, to } of pos.values()) for (const q of [from, to]) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
  if (!pos.size) { x0 = -100; x1 = 100; y1 = 100; }
  return { pos, x0: x0 - 30, x1: x1 + 30, y1: y1 + 40 };
}

function render(state, ctx) {
  const { pos, x0, x1, y1 } = layout(state, ctx.giant);
  const pad = ctx.inScene ? 4 : 40;
  const W = x1 - x0, H = y1 + pad;
  const svg = svgRoot(W, H, ctx.giant ? "Krampus's great town tree, " + state.edges.length + " strands of tinsel" : "A small tree with " + state.edges.length + " strands of tinsel", "tree-board");
  const X = (x) => x - x0, Y = (y) => H - pad - y;
  // snowy ground with soft drifts
  if (!ctx.inScene) svg.appendChild(el("path", { d: `M0 ${H - 34} Q ${W * 0.25} ${H - 50} ${W / 2} ${H - 40} Q ${W * 0.75} ${H - 30} ${W} ${H - 44} L ${W} ${H} L 0 ${H} Z`, fill: "#e4f4fa" }));
  if (!ctx.inScene) svg.appendChild(el("path", { d: `M0 ${H - 26} Q ${W * 0.3} ${H - 44} ${W * 0.6} ${H - 36} Q ${W * 0.85} ${H - 30} ${W} ${H - 34} L ${W} ${H} L 0 ${H} Z`, fill: "#ffffff" }));
  const col = new Map(state.edges.map(([v, , c]) => [v, c]));
  const showNums = ctx.giant;
  for (const [v] of state.edges) {
    const { from, to } = pos.get(v);
    const c = col.get(v);
    const mine = c === "g";
    const g = el("g", { class: "tinsel " + (mine ? "mine" : "theirs") + (ctx.interactive && mine ? " can" : ""), tabindex: ctx.interactive && mine ? 0 : null, "aria-label": `${mine ? "green" : "red"} tinsel ${v}` });
    const L = { x1: X(from[0]), y1: Y(from[1]), x2: X(to[0]), y2: Y(to[1]), "stroke-linecap": "round" };
    const wdt = ctx.giant ? 6 : 11;
    g.appendChild(el("line", { ...L, stroke: mine ? GREEN : RED, "stroke-width": wdt }));
    g.appendChild(el("line", { ...L, stroke: mine ? GREEN2 : RED2, "stroke-width": wdt * 0.45, "stroke-dasharray": `${wdt * 0.5} ${wdt * 0.9}`, opacity: 0.55 }));
    g.appendChild(el("line", { ...L, stroke: "#fff", "stroke-opacity": 0.75, "stroke-width": wdt * 0.22, "stroke-dasharray": `1 ${wdt * 1.1}` }));
    g.appendChild(el("line", { x1: X(from[0]), y1: Y(from[1]), x2: X(to[0]), y2: Y(to[1]), stroke: "transparent", "stroke-width": 16, class: "hit" }));
    g.appendChild(el("title", { text: `Tinsel ${v} (${mine ? "green, yours" : "red, Krampus's"})` }));
    if (showNums) {
      const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
      g.appendChild(el("text", { x: X(mx), y: Y(my) - 4, class: "edge-num", text: v }));
    }
    if (ctx.interactive && mine) {
      const go = () => ctx.onMove(cut(state, v), String(v));
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    svg.appendChild(g);
  }
  // baubles at the tips
  const ch = childrenOf(state.edges);
  const cols = ["#ffd23f", "#3f7fe0", "#ff7ea6", "#ffd23f", "#7b5ce0"];
  for (const [v] of state.edges) if (!(ch.get(v) || []).length) {
    const { to } = pos.get(v);
    const r = ctx.giant ? 4 : 8;
    svg.appendChild(el("circle", { cx: X(to[0]), cy: Y(to[1]), r, fill: cols[v % cols.length], class: "bauble", "pointer-events": "none" }));
    svg.appendChild(el("circle", { cx: X(to[0]) - r * 0.35, cy: Y(to[1]) - r * 0.35, r: r * 0.3, fill: "#fff", opacity: 0.7, "pointer-events": "none" }));
  }
  return svg;
}

function editor(state, onChange) {
  return html("div", { class: "edit-row" }, [
    html("button", { type: "button", onclick: () => onChange(random(2)), text: "Small tree" }),
    html("button", { type: "button", onclick: () => onChange(random(3)), text: "Bigger tree" }),
    html("span", { class: "hint", text: "Tip: you can only snip green tinsel; Krampus snips red." })
  ]);
}

export default {
  id: "tree", numeral: "I", name: "The Town Square Tree", short: "Tree",
  pip: [
    "The town tree is strung with tinsel: green strands are yours, red ones are Krampus's.",
    "Snip one of your strands on your turn. Anything no longer joined to the snowy ground through the trunk falls off."
  ],
  rules: `<p>Players take turns. On your turn, snip one <b>green</b> strand; Krampus snips one <b>red</b> strand.
    A snipped strand is removed, and so is every strand that is no longer connected to the ground.
    If it is your turn and no green strand is left, you lose; the same for Krampus with red.</p>`,
  wager: "Krampus's great tree stands in the square. It is your move. Which strand do you snip to be sure of winning?",
  answerHint: "a strand number, like 42",
  answerForm: (s) => /^\d{1,4}$/.test(s.trim()),
  random, key, moves, render, editor,
  describe: (s) => `${s.edges.filter((e) => e[2] === "g").length} green and ${s.edges.filter((e) => e[2] === "r").length} red strands`,
  cap: (s) => s.edges.length <= 26
};
