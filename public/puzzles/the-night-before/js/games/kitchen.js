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
  // the oven
  const oy = H - 40 - 3 * (cs + gap) - 30;
  svg.appendChild(el("rect", { x: 6, y: oy, width: ovenW - 10, height: H - oy - 30, rx: 8, fill: "#5b4636" }));
  svg.appendChild(el("rect", { x: 16, y: oy + 18, width: ovenW - 30, height: (H - oy - 30) * 0.5, rx: 5, fill: "#2a1d15" }));
  svg.appendChild(el("rect", { x: 22, y: oy + 24, width: ovenW - 42, height: (H - oy - 30) * 0.5 - 12, rx: 4, fill: "#e0793a", opacity: 0.85, class: "glow" }));
  // tray
  const x0 = ovenW + 14, yBase = H - 40;
  svg.appendChild(el("rect", { x: x0 - 8, y: yBase - 3 * (cs + gap) - 8, width: R[0] * (cs + gap) + 14, height: 3 * (cs + gap) + 16, rx: 6, fill: "#c9cdd2" }));
  let hoverGroup = [];
  const cells = [];
  R.forEach((len, r) => {
    for (let k = 0; k < len; k++) {
      const burnt = r === 0 && k === 0;
      const x = x0 + k * (cs + gap), y = yBase - (r + 1) * (cs + gap);
      const sq = el("rect", { x, y, width: cs, height: cs, rx: giant ? 2 : 6, class: "ginger" + (burnt ? " burnt" : ""), fill: burnt ? "#3a2416" : "#b86b35" });
      const g = el("g", { class: "piece" + (ctx.interactive && !burnt ? " can" : ""), "data-r": r, "data-k": k }, [sq]);
      if (!giant && !burnt) {
        g.appendChild(el("path", { d: `M${x + 8} ${y + 10} q ${cs / 2 - 8} 6 ${cs - 16} 0`, stroke: "#f6e7d2", "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }));
      }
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
