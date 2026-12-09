/* IV. The Sleigh Hangar — you stand parcels upright, Krampus lays them flat. */
import { el, svgRoot, html, ROWS, rnd } from "../svg.js";

/* state: { h, w, free: [ "r,c", ... ] , mask?: ["r,c"...], seats?: [cols] }  r = 0 is the floor (row a) */

const K = (r, c) => r + "," + c;
const P = (s) => s.split(",").map(Number);

function moves(state, player) {
  const free = new Set(state.free);
  const out = [];
  for (const s of state.free) {
    const [r, c] = P(s);
    const other = player === "L" ? K(r + 1, c) : K(r, c + 1);
    if (free.has(other)) {
      const next = { ...state, free: state.free.filter((x) => x !== s && x !== other) };
      const [r2, c2] = P(other);
      out.push({ move: `${ROWS[r]}${c + 1}-${ROWS[r2]}${c2 + 1}`, next });
    }
  }
  return out;
}

const key = (s) => s.free.slice().sort().join(";");

function random() {
  const h = 3 + rnd(2), w = 4 + rnd(3);
  const free = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (Math.random() < 0.7) free.push(K(r, c));
  return { h, w, free };
}

function render(state, ctx) {
  const giant = ctx.giant;
  const cs = giant ? 30 : 52;
  const { h, w } = state;
  const ox = 40, oy = giant ? 70 : 20;
  const W = ox + w * cs + (giant ? 90 : 30), H = oy + h * cs + 46;
  const svg = svgRoot(W, H, giant ? "The cargo hold of the great sleigh" : `A hold of ${h} by ${w}`, "hangar-board");
  const free = new Set(state.free);
  const mask = state.mask ? new Set(state.mask) : null;
  const X = (c) => ox + c * cs, Y = (r) => oy + (h - 1 - r) * cs;
  if (giant) {
    // sleigh body around the hold
    const body = `M ${X(0) - 26} ${Y(h - 1) - 10} L ${X(0) - 10} ${Y(0) + cs + 10} L ${X(w) + 10} ${Y(0) + cs + 10} Q ${X(w) + 70} ${Y(0) + cs} ${X(w) + 60} ${Y(h - 1) - 30} Q ${X(w) + 52} ${Y(h - 1) - 60} ${X(w) + 22} ${Y(h - 1) - 40}`;
    svg.appendChild(el("path", { d: body, fill: "#ef4b3f", stroke: "#c8342d", "stroke-width": 6, "stroke-linejoin": "round" }));
    svg.appendChild(el("path", { d: `M ${X(0) - 18} ${Y(h - 1) - 4} L ${X(0) - 4} ${Y(0) + cs + 4} L ${X(w) + 6} ${Y(0) + cs + 4}`, fill: "none", stroke: "#ffd23f", "stroke-width": 4, "stroke-dasharray": "2 10", "stroke-linecap": "round" }));
    svg.appendChild(el("path", { d: `M ${X(0) - 30} ${Y(0) + cs + 32} L ${X(w) + 40} ${Y(0) + cs + 32} Q ${X(w) + 80} ${Y(0) + cs + 30} ${X(w) + 74} ${Y(0) + cs + 2}`, fill: "none", stroke: "#f6b82e", "stroke-width": 7, "stroke-linecap": "round" }));
    svg.appendChild(el("line", { x1: X(4), y1: Y(0) + cs + 12, x2: X(4), y2: Y(0) + cs + 32, stroke: "#f6b82e", "stroke-width": 6 }));
    svg.appendChild(el("line", { x1: X(w - 6), y1: Y(0) + cs + 12, x2: X(w - 6), y2: Y(0) + cs + 32, stroke: "#f6b82e", "stroke-width": 6 }));
  }
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const k = K(r, c);
    const inHold = mask ? mask.has(k) : true;
    const seat = state.seats && state.seats.includes(c);
    if (!inHold && !seat) continue;
    if (seat) {
      svg.appendChild(el("rect", { x: X(c) + 4, y: Y(r) - (r === h - 1 ? 8 : 0), width: cs - 8, height: cs + (r === h - 1 ? 8 : 0), rx: r === h - 1 ? 6 : 0, fill: "#9a5a2c" }));
      svg.appendChild(el("rect", { x: X(c) + cs - 12, y: Y(r), width: 8, height: cs, fill: "#6e3d1d" }));
      continue;
    }
    const isFree = free.has(k);
    if (isFree) {
      svg.appendChild(el("rect", { x: X(c) + 1, y: Y(r) + 1, width: cs - 2, height: cs - 2, rx: 4, class: "hold-cell", fill: "#f7e3c2" }));
      svg.appendChild(el("line", { x1: X(c) + 4, y1: Y(r) + cs * 0.5, x2: X(c) + cs - 4, y2: Y(r) + cs * 0.5, stroke: "#e9cfa4", "stroke-width": 2 }));
    } else {
      const pal = [["#7b5ce0", "#ffd23f"], ["#3f7fe0", "#fff"], ["#ff7ea6", "#fff"], ["#25ab8e", "#ef4b3f"], ["#ffd23f", "#ef4b3f"]][(r * 5 + c * 3) % 5];
      const x = X(c) + 2, y = Y(r) + 2, z = cs - 4;
      svg.appendChild(el("rect", { x, y, width: z, height: z, rx: 5, fill: pal[0] }));
      svg.appendChild(el("rect", { x, y: y + z * 0.78, width: z, height: z * 0.22, rx: 4, fill: "#000", opacity: 0.12 }));
      svg.appendChild(el("rect", { x: x + z / 2 - z * 0.09, y, width: z * 0.18, height: z, fill: pal[1] }));
      svg.appendChild(el("rect", { x, y: y + z / 2 - z * 0.09, width: z, height: z * 0.18, fill: pal[1] }));
      if (!giant) svg.appendChild(el("path", { d: `M ${x + z / 2} ${y + z / 2} q -12 -12 -14 -3 q 4 7 14 3 q 12 -12 14 -3 q -4 7 -14 3`, fill: pal[1] }));
    }
  }
  // labels
  for (let r = 0; r < h; r++) svg.appendChild(el("text", { x: ox - 14, y: Y(r) + cs / 2 + 4, class: "axis", text: ROWS[r] }));
  for (let c = 0; c < w; c++) if (!giant || (c + 1) % 2 === 1 || c === w - 1) svg.appendChild(el("text", { x: X(c) + cs / 2, y: Y(0) + cs + (giant ? 52 : 20), class: "axis mid small", text: c + 1 }));
  // parcels already placed (for free play, drawn from state.placed)
  for (const p of state.placed || []) {
    const [[r1, c1], [r2, c2]] = p.cells;
    const x = X(Math.min(c1, c2)) + 4, y = Y(Math.max(r1, r2)) + 4;
    const vw = (Math.abs(c2 - c1) + 1) * cs - 8, vh = (Math.abs(r2 - r1) + 1) * cs - 8;
    svg.appendChild(el("rect", { x, y, width: vw, height: vh, rx: 8, fill: p.who === "L" ? "#25ab8e" : "#ef4b3f", class: "parcel" }));
    svg.appendChild(el("path", { d: `M${x + vw / 2} ${y} V ${y + vh} M ${x} ${y + vh / 2} H ${x + vw}`, stroke: "#ffd23f", "stroke-width": 6 }));
    svg.appendChild(el("path", { d: `M ${x + vw / 2} ${y + vh / 2} q -14 -14 -16 -3 q 5 8 16 3 q 14 -14 16 -3 q -5 8 -16 3`, fill: "#ffd23f" }));
  }
  if (ctx.interactive) {
    const ghost = el("rect", { class: "ghost", fill: "#25ab8e", opacity: 0, rx: 8, "pointer-events": "none" });
    for (const s of state.free) {
      const [r, c] = P(s);
      const up = free.has(K(r + 1, c)) ? [r, r + 1] : free.has(K(r - 1, c)) ? [r - 1, r] : null;
      if (!up) continue;
      const hit = el("rect", { x: X(c), y: Y(r), width: cs, height: cs, fill: "transparent", class: "can", tabindex: 0, "aria-label": `stand a parcel on ${ROWS[up[0]]}${c + 1} and ${ROWS[up[1]]}${c + 1}` });
      const show = () => { ghost.setAttribute("x", X(c) + 4); ghost.setAttribute("y", Y(up[1]) + 4); ghost.setAttribute("width", cs - 8); ghost.setAttribute("height", 2 * cs - 8); ghost.setAttribute("opacity", 0.45); };
      const go = () => {
        const a = K(up[0], c), b = K(up[1], c);
        const next = { ...state, free: state.free.filter((x) => x !== a && x !== b), placed: (state.placed || []).concat([{ who: "L", cells: [[up[0], c], [up[1], c]] }]) };
        ctx.onMove(next, `${ROWS[up[0]]}${c + 1}-${ROWS[up[1]]}${c + 1}`);
      };
      hit.addEventListener("mouseenter", show);
      hit.addEventListener("focus", show);
      hit.addEventListener("mouseleave", () => ghost.setAttribute("opacity", 0));
      hit.addEventListener("click", go);
      hit.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      svg.appendChild(hit);
    }
    svg.appendChild(ghost);
  }
  return svg;
}

/* Krampus's moves also record where his parcel went, for drawing */
function withPlaced(state, player) {
  return moves(state, player).map((m) => {
    const [a, b] = m.move.split("-");
    const cell = (n) => [ROWS.indexOf(n[0]), Number(n.slice(1)) - 1];
    return { move: m.move, next: { ...m.next, placed: (state.placed || []).concat([{ who: player, cells: [cell(a), cell(b)] }]) } };
  });
}

function editor(state, onChange) {
  const wrap = html("div", { class: "edit-row" });
  const sel = (label, val, lo, hi, f) => {
    const s = html("select", { "aria-label": label });
    for (let i = lo; i <= hi; i++) s.appendChild(html("option", { value: i, text: i, selected: i === val ? "selected" : null }));
    s.addEventListener("change", () => f(Number(s.value)));
    return html("label", {}, [label + " ", s]);
  };
  const full = (h, w) => { const free = []; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) free.push(K(r, c)); return { h, w, free }; };
  wrap.appendChild(sel("rows", state.h, 1, 5, (h) => onChange(full(h, state.w))));
  wrap.appendChild(sel("columns", state.w, 1, 7, (w) => onChange(full(state.h, w))));
  wrap.appendChild(html("button", { type: "button", onclick: () => onChange(random()), text: "Random hold" }));
  wrap.appendChild(html("span", { class: "hint", text: "Edit mode: click squares to add or remove cargo." }));
  return wrap;
}

/* edit mode: clicking toggles cargo */
function editRender(state, onChange) {
  const cs = 52, ox = 40, oy = 20, { h, w } = state;
  const svg = svgRoot(ox + w * cs + 30, oy + h * cs + 46, "Edit the hold", "hangar-board");
  const free = new Set(state.free);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const k = K(r, c), isFree = free.has(k);
    const rect = el("rect", { x: ox + c * cs + 1, y: oy + (h - 1 - r) * cs + 1, width: cs - 2, height: cs - 2, rx: 5, fill: isFree ? "#f7e3c2" : "#7b5ce0", class: "can", tabindex: 0 });
    rect.addEventListener("click", () => onChange({ ...state, free: isFree ? state.free.filter((x) => x !== k) : state.free.concat([k]), placed: [] }));
    svg.appendChild(rect);
  }
  return svg;
}

export default {
  id: "hangar", numeral: "IV", name: "The Sleigh Hangar", short: "Hangar",
  pip: [
    "Every parcel takes up two squares of the hold. You stand yours upright; Krampus lays his flat.",
    "The seats and the cargo already aboard divide the hold into separate compartments."
  ],
  rules: `<p>On your turn, stand a parcel <b>upright</b> on two empty squares, one above the other. Krampus lays his parcels <b>flat</b>,
    on two empty squares side by side. Parcels may not overlap cargo, seats or other parcels.
    Whoever cannot load a parcel loses.</p>`,
  wager: "Krampus has half-loaded the great sleigh. It is your move. Where do you stand your parcel to be sure of winning?",
  answerHint: "two squares, like c7-d7",
  answerForm: (s) => /^[a-f]\d{1,2}\s*-\s*[a-f]\d{1,2}$/i.test(s.trim()),
  random, key, moves: withPlaced, render, editor, editRender,
  describe: (s) => `${s.free.length} empty squares`,
  cap: (s) => s.free.length <= 22
};
