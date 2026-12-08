/* III. The Belfry — bells hung along beams. Ringing a group lifts it off; a gap splits a beam in two.
   (Octal game 0.3357: groups of 1 or 2 from an end; 3 as a whole beam or from the middle; 4 anywhere.) */
import { el, svgRoot, html, rnd } from "../svg.js";

const LETTERS = "ABCDEFGH";

/* state: { beams: [n1, n2, ...] } — lengths; a beam of 0 bells is gone */

/* may the group [i, i+k) be rung from a beam of n bells? (i is 0-based) */
export function legal(n, i, k) {
  if (k < 1 || k > 4 || i < 0 || i + k > n) return false;
  const left = i, right = n - i - k;
  const whole = left === 0 && right === 0;
  const end = (left === 0) !== (right === 0);
  const middle = left > 0 && right > 0;
  if (k === 1 || k === 2) return whole || end;
  if (k === 3) return whole || middle;
  return true; // k === 4
}

function ring(state, b, i, k) {
  const n = state.beams[b];
  const parts = [i, n - i - k].filter((x) => x > 0);
  const beams = state.beams.slice(0, b).concat(parts, state.beams.slice(b + 1));
  return { beams };
}

function moves(state) {
  const out = [];
  const seen = new Set();
  state.beams.forEach((n, b) => {
    for (let k = 1; k <= 4; k++) for (let i = 0; i + k <= n; i++) {
      if (!legal(n, i, k)) continue;
      const next = ring(state, b, i, k);
      const kk = key(next);
      if (seen.has(kk)) continue;   // same result, same move for the search
      seen.add(kk);
      out.push({ move: `${LETTERS[b]}${i + 1}-${i + k}`, next });
    }
  });
  return out;
}

const key = (s) => s.beams.filter((n) => n > 0).slice().sort((a, b) => a - b).join(",");

function random() {
  const m = 1 + rnd(3);
  return { beams: Array.from({ length: m }, () => 2 + rnd(13)) };
}

function bellPath(x, y, s) {
  return `M${x - 0.5 * s} ${y + 0.9 * s} Q ${x - 0.5 * s} ${y + 0.1 * s} ${x} ${y} Q ${x + 0.5 * s} ${y + 0.1 * s} ${x + 0.5 * s} ${y + 0.9 * s} L ${x + 0.62 * s} ${y + 1.05 * s} L ${x - 0.62 * s} ${y + 1.05 * s} Z`;
}

function render(state, ctx) {
  if (ctx.giant || state.beams.some((n) => n > 60)) return renderGiant(state);
  const bs = 34, rowH = 84;
  const maxN = Math.max(4, ...state.beams);
  const W = 80 + maxN * bs + 30, H = 30 + state.beams.length * rowH;
  const svg = svgRoot(W, H, "Beams of bells: " + state.beams.join(", "), "belfry-board");
  let sel = null; // {b, i}
  const groups = [];
  state.beams.forEach((n, b) => {
    const y = 20 + b * rowH;
    svg.appendChild(el("text", { x: 14, y: y + 40, class: "axis big", text: LETTERS[b] }));
    svg.appendChild(el("rect", { x: 44, y: y + 4, width: n * bs + 16, height: 14, rx: 6, fill: "#9a5a2c" }));
    svg.appendChild(el("rect", { x: 44, y: y + 13, width: n * bs + 16, height: 5, rx: 2.5, fill: "#6e3d1d" }));
    for (const bx of [50, 44 + n * bs + 4]) svg.appendChild(el("rect", { x: bx, y: y - 6, width: 8, height: 12, rx: 3, fill: "#6e3d1d" }));
    for (let i = 0; i < n; i++) {
      const cx = 60 + i * bs + bs / 2 - 8;
      const g = el("g", { class: "bell" + (ctx.interactive ? " can" : ""), tabindex: ctx.interactive ? 0 : null, "aria-label": `bell ${i + 1} on beam ${LETTERS[b]}` });
      g.appendChild(el("line", { x1: cx, y1: y + 16, x2: cx, y2: y + 24, stroke: "#6e3d1d", "stroke-width": 3 }));
      g.appendChild(el("path", { d: bellPath(cx, y + 24, 28), fill: "#ffd23f", stroke: "#d9951a", "stroke-width": 2, class: "bell-body" }));
      g.appendChild(el("path", { d: `M ${cx + 4} ${y + 30} Q ${cx + 13} ${y + 34} ${cx + 13} ${y + 50} L ${cx + 17} ${y + 53} H ${cx + 6} Z`, fill: "#d9951a", opacity: 0.35, "pointer-events": "none" }));
      g.appendChild(el("path", { d: `M ${cx - 8} ${y + 46} Q ${cx - 8} ${y + 34} ${cx - 3} ${y + 30}`, stroke: "#fff", "stroke-width": 2.5, fill: "none", "stroke-linecap": "round", opacity: 0.8 }));
      g.appendChild(el("circle", { cx, cy: y + 56, r: 4, fill: "#d9951a" }));
      g.appendChild(el("text", { x: cx, y: y + 72, class: "axis mid small", text: i + 1 }));
      g.appendChild(el("title", { text: `${LETTERS[b]}${i + 1}` }));
      groups.push({ b, i, g });
      if (ctx.interactive) {
        const go = () => {
          if (sel && sel.b === b) {
            const lo = Math.min(sel.i, i), hi = Math.max(sel.i, i), k = hi - lo + 1;
            clear();
            if (legal(n, lo, k)) ctx.onMove(ring(state, b, lo, k), `${LETTERS[b]}${lo + 1}-${hi + 1}`);
            else ctx.onNote && ctx.onNote("Those bells can't be rung together. Check the rules for groups of " + k + ".");
            return;
          }
          clear();
          sel = { b, i };
          g.classList.add("sel");
          ctx.onNote && ctx.onNote("Now pick the last bell of the group (or the same bell again to ring it alone).");
        };
        g.addEventListener("click", go);
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      }
      svg.appendChild(g);
    }
  });
  function clear() { sel = null; groups.forEach((x) => x.g.classList.remove("sel")); }
  return svg;
}

function renderGiant(state) {
  const box = html("div", { class: "giant-beams" });
  state.beams.forEach((n, b) => {
    box.appendChild(html("div", { class: "giant-beam" }, [
      html("span", { class: "beam-name", text: "Beam " + LETTERS[b] }),
      html("span", { class: "beam-bar", "aria-hidden": "true" }),
      html("span", { class: "beam-count", text: n.toLocaleString("en-US") + " bells" })
    ]));
  });
  return box;
}

function editor(state, onChange) {
  const inp = html("input", { type: "text", value: state.beams.join(", "), "aria-label": "beam lengths, separated by commas", class: "wide" });
  const apply = () => {
    const v = inp.value.split(/[ ,]+/).map(Number).filter((x) => Number.isInteger(x) && x > 0).slice(0, 4).map((x) => Math.min(x, 40));
    if (v.length) onChange({ beams: v });
  };
  inp.addEventListener("change", apply);
  return html("div", { class: "edit-row" }, [
    html("label", {}, ["beams ", inp]),
    html("button", { type: "button", onclick: apply, text: "Hang" }),
    html("button", { type: "button", onclick: () => onChange(random()), text: "Random beams" }),
    html("span", { class: "hint", text: "Up to four beams of up to 40 bells." })
  ]);
}

export default {
  id: "belfry", numeral: "III", name: "The Belfry", short: "Belfry",
  pip: [
    "The bells hang along wooden beams. Striking one sets its neighbours swinging, so bells are always rung in small groups.",
    "A rung group is lifted down, and if that leaves a gap, the beam is sawn into two shorter beams."
  ],
  rules: `<p>On your turn, ring a group of 1 to 4 neighbouring bells on one beam, and lift them off.</p>
    <ul>
      <li>A group of <b>1 or 2</b> must come from an <b>end</b> of its beam (or be the whole beam).</li>
      <li>A group of <b>3</b> must be a <b>whole</b> beam, or come from the <b>middle</b>, with bells left on both sides.</li>
      <li>A group of <b>4</b> may come from anywhere.</li>
    </ul>
    <p>Both players may ring any bells. Whoever cannot ring loses.</p>`,
  wager: "Krampus's belfry has three beams of over a billion bells each. A short beam <i>balances</i> a long one if the two together, with nothing else, are a loss for whoever rings first. For each of his beams, give the shortest beam that balances it (0 if it needs no partner).",
  answerHint: "three lengths, one per beam, like 4 0 11",
  answerForm: (s) => /^\s*\d{1,3}[\s,]+\d{1,3}[\s,]+\d{1,3}\s*$/.test(s),
  random, key, moves: (s) => moves(s), render, editor,
  describe: (s) => `beams of ${s.beams.join(", ")} bells`,
  cap: (s) => s.beams.length <= 4 && s.beams.every((n) => n <= 40)
};
