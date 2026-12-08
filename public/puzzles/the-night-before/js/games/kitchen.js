/* II. Mrs. Claus's Kitchen — a scored gingerbread slab cooling by the oven.
   The slab is softest near the oven, so a piece breaks away with everything farther from the oven. */
import { el, svgRoot, html, ROWS, rnd } from "../svg.js";

/* state: { rows: [a, b, c] } lengths of rows a (bottom, holding the burnt corner a1), b, c; a >= b >= c */

function bite(rows, r, k) {
  return rows.map((len, i) => (i >= r ? Math.min(len, k) : len));
}

function moves(state) {
  const out = [];
  const R = state.rows;
  R.forEach((len, r) => {
    for (let k = r === 0 ? 1 : 0; k < len; k++) out.push({ move: ROWS[r] + (k + 1), next: { rows: bite(R, r, k) } });
  });
  return out;
}

const key = (s) => s.rows.join(",");

function random() {
  const a = 3 + rnd(7), b = rnd(a + 1), c = rnd(b + 1);
  return { rows: [a, b, c] };
}

function render(state, ctx) {
  const R = state.rows;
  const giant = ctx.giant;
  const cs = giant ? 18 : 46, gap = giant ? 1 : 3;
  const ovenW = giant ? 70 : 110;
  const W = ovenW + 20 + R[0] * (cs + gap) + 30, H = 3 * (cs + gap) + (giant ? 70 : 90);
  const svg = svgRoot(W, H, `A gingerbread slab with rows of ${R.join(", ")} pieces`, "kitchen-board");
  // the oven: a little red stove with a glowing door
  const oy = H - 40 - 3 * (cs + gap) - 30, oh = H - oy - 30;
  svg.appendChild(el("rect", { x: 6, y: oy, width: ovenW - 10, height: oh, rx: 12, fill: "#ef4b3f" }));
  svg.appendChild(el("rect", { x: ovenW - 18, y: oy, width: 14, height: oh, rx: 6, fill: "#c8342d" }));
  svg.appendChild(el("rect", { x: 6, y: oy, width: ovenW - 10, height: oh * 0.16, rx: 10, fill: "#2a2140" }));
  for (let i = 0; i < 3; i++) svg.appendChild(el("circle", { cx: 18 + i * (ovenW - 34) / 2, cy: oy + oh * 0.08, r: giant ? 3 : 5, fill: "#ffd23f" }));
  svg.appendChild(el("rect", { x: 16, y: oy + oh * 0.26, width: ovenW - 32, height: oh * 0.56, rx: 10, fill: "#2a2140" }));
  svg.appendChild(el("rect", { x: 22, y: oy + oh * 0.3, width: ovenW - 44, height: oh * 0.48, rx: 8, fill: "#ff9b3d", class: "glow" }));
  svg.appendChild(el("path", { d: `M ${ovenW / 2 - 10} ${oy + oh * 0.74} q 4 -18 10 -26 q 4 12 10 4 q 2 12 -2 22 Z`, fill: "#ffd23f", class: "glow" }));
  svg.appendChild(el("rect", { x: 16, y: oy + oh * 0.86, width: ovenW - 32, height: 5, rx: 2.5, fill: "#ffd23f" }));
  // the baking tray
  const x0 = ovenW + 14, yBase = H - 40;
  svg.appendChild(el("rect", { x: x0 - 10, y: yBase - 3 * (cs + gap) - 10, width: R[0] * (cs + gap) + 18, height: 3 * (cs + gap) + 20, rx: 10, fill: "#b9c7d4" }));
  svg.appendChild(el("rect", { x: x0 - 6, y: yBase - 3 * (cs + gap) - 6, width: R[0] * (cs + gap) + 10, height: 3 * (cs + gap) + 12, rx: 8, fill: "#dbe5ee" }));
  let hoverGroup = [];
  const cells = [];
  R.forEach((len, r) => {
    for (let k = 0; k < len; k++) {
      const burnt = r === 0 && k === 0;
      const x = x0 + k * (cs + gap), y = yBase - (r + 1) * (cs + gap);
      const sq = el("rect", { x, y, width: cs, height: cs, rx: giant ? 3 : 9, class: "ginger" + (burnt ? " burnt" : ""), fill: burnt ? "#3a2416" : "#c9773a" });
      const g = el("g", { class: "piece" + (ctx.interactive && !burnt ? " can" : ""), "data-r": r, "data-k": k }, [sq]);
      g.appendChild(el("rect", { x, y: y + cs * 0.78, width: cs, height: cs * 0.22, rx: giant ? 2 : 6, fill: burnt ? "#24150c" : "#a85e2a" }));
      if (!giant && !burnt) {
        g.appendChild(el("rect", { x: x + 5, y: y + 5, width: cs - 10, height: cs - 12, rx: 6, fill: "none", stroke: "#fff", "stroke-width": 2.5, "stroke-dasharray": "5 4" }));
        const deco = (r * 7 + k * 3) % 4;
        if (deco === 0) g.appendChild(el("circle", { cx: x + cs / 2, cy: y + cs / 2 - 2, r: 5, fill: "#ef4b3f" }));
        else if (deco === 1) g.appendChild(el("path", { d: `M ${x + cs / 2 - 7} ${y + cs / 2 - 2} q 7 -9 14 0 q -7 9 -14 0`, fill: "#25ab8e" }));
        else if (deco === 2) g.appendChild(el("circle", { cx: x + cs / 2, cy: y + cs / 2 - 2, r: 4, fill: "#ffd23f" }));
      }
      if (burnt && !giant) g.appendChild(el("text", { x: x + cs / 2, y: y + cs / 2 + 4, class: "axis mid", fill: "#fff", style: "fill:#8d6a55", text: "burnt" }));
      g.appendChild(el("title", { text: burnt ? "a1, the burnt corner (nobody may take it)" : `${ROWS[r]}${k + 1}` }));
      cells.push({ r, k, g });
      if (ctx.interactive && !burnt) {
        const go = () => ctx.onMove({ rows: bite(R, r, k) }, ROWS[r] + (k + 1));
        g.setAttribute("tabindex", 0);
        g.addEventListener("click", go);
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
        g.addEventListener("mouseenter", () => { hoverGroup = cells.filter((c) => c.r >= r && c.k >= k); hoverGroup.forEach((c) => c.g.classList.add("lift")); });
        g.addEventListener("mouseleave", () => { hoverGroup.forEach((c) => c.g.classList.remove("lift")); hoverGroup = []; });
      }
      svg.appendChild(g);
    }
  });
  // labels
  for (let r = 0; r < 3; r++) svg.appendChild(el("text", { x: x0 - 14, y: yBase - (r + 0.5) * (cs + gap) + 4, class: "axis", text: ROWS[r] }));
  const step = giant ? 10 : 1;
  for (let k = 0; k < R[0]; k++) if ((k + 1) % step === 0 || k === 0) svg.appendChild(el("text", { x: x0 + k * (cs + gap) + cs / 2, y: yBase + 18, class: "axis mid", text: k + 1 }));
  return svg;
}

function editor(state, onChange) {
  const wrap = html("div", { class: "edit-row" });
  ["a", "b", "c"].forEach((name, i) => {
    const inp = html("input", { type: "number", min: i === 0 ? 1 : 0, max: 12, value: state.rows[i], "aria-label": `length of row ${name}`, class: "num" });
    inp.addEventListener("change", () => {
      const v = state.rows.slice();
      v[i] = Math.max(i === 0 ? 1 : 0, Math.min(12, Math.floor(Number(inp.value) || 0)));
      for (let j = 1; j < 3; j++) v[j] = Math.min(v[j], v[j - 1]);
      onChange({ rows: v });
    });
    wrap.appendChild(html("label", {}, [`row ${name} `, inp]));
  });
  wrap.appendChild(html("button", { type: "button", onclick: () => onChange(random()), text: "Fresh slab" }));
  return wrap;
}

export default {
  id: "kitchen", numeral: "II", name: "Mrs. Claus's Kitchen", short: "Kitchen",
  pip: [
    "Mrs. Claus's gingerbread is cooling by the oven. The corner nearest the oven, a1, is burnt; nobody wants it.",
    "The slab is scored, and still soft near the oven: when you break off a piece, everything farther from the oven comes with it."
  ],
  rules: `<p>On your turn, take any piece except the burnt corner a1. Taking a piece also takes every piece in its row and the rows
    above it that is at least as far from the oven (same column or farther right). Both players may take any piece.
    If the only piece left is the burnt corner, the player to move loses.</p>`,
  wager: "Krampus brings out his own slab, already nibbled. It is your move. Which piece do you take to be sure of winning?",
  answerHint: "a piece, like b17",
  answerForm: (s) => /^[abc]\d{1,3}$/i.test(s.trim()),
  random, key, moves: (s) => moves(s), render, editor,
  describe: (s) => `rows of ${s.rows.join(", ")}`,
  cap: (s) => s.rows[0] <= 12
};
