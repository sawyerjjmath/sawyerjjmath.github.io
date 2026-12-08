/* Full-screen places. Each returns the landscape around a game, sized to the screen,
   and the slot where the game itself sits inside the landscape. */
import { el } from "./svg.js";
import { C, fir, elf, penguin, reindeer, houseRow, cloud, lampPost, flatCap, gableCap, win, wreath, stringLights, shadow, observatory, krampusling } from "./art.js";

const P = (d, fill, extra = {}) => el("path", { d, fill, ...extra });
const G = (x, y, kids, extra = {}) => el("g", { transform: `translate(${x} ${y})`, ...extra }, kids);
let seed = 3;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function sky(W, H, a, b, id) {
  return [el("defs", {}, [el("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": a }), el("stop", { offset: 1, "stop-color": b })])]),
    el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${id})` })];
}
function flakes(W, H, n, op = 0.7) {
  const g = el("g", { class: "scene-snow" });
  for (let i = 0; i < n; i++) g.appendChild(el("circle", { cx: rand() * W, cy: rand() * H, r: 1.2 + rand() * 3, fill: "#fff", opacity: op * (0.4 + rand() * 0.6), style: `animation-delay:${(-rand() * 14).toFixed(2)}s;animation-duration:${(9 + rand() * 9).toFixed(2)}s` }));
  return g;
}
function snowGround(W, H, y, col = C.snow) {
  return [P(`M 0 ${y} Q ${W * 0.25} ${y - 30} ${W * 0.5} ${y - 10} Q ${W * 0.75} ${y + 10} ${W} ${y - 24} V ${H} H 0 Z`, C.snow1),
    P(`M 0 ${y + 24} Q ${W * 0.3} ${y} ${W * 0.6} ${y + 18} Q ${W * 0.85} ${y + 30} ${W} ${y + 12} V ${H} H 0 Z`, col)];
}
function hills(W, y, col) {
  let d = `M 0 ${y}`;
  for (let x = 0; x <= W; x += W / 6) d += ` Q ${x + W / 12} ${y - 60 - rand() * 50} ${x + W / 6} ${y - rand() * 20}`;
  return P(d + ` V ${y + 400} H 0 Z`, col);
}
function mountains(W, y, col) {
  let d = `M -20 ${y + 300} L -20 ${y}`, caps = "";
  for (let x = 0; x <= W; x += 260) { const p = y - 120 - rand() * 120; d += ` L ${x + 130} ${p} L ${x + 260} ${y - rand() * 40}`; caps += `M ${x + 130} ${p} l -28 32 q 14 -8 28 6 q 14 -14 28 -6 Z `; }
  return [P(d + ` L ${W + 20} ${y + 300} Z`, col), P(caps, C.snow)];
}

/* a soft two-tone evergreen to hang the town's tinsel on */
function bigFir(cx, base, w, h) {
  const g = el("g", {});
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const tw = w * (1 - i * 0.16) / 2, top = base - h * (i + 1) / tiers - h * 0.12, bot = base - h * i / tiers + 10;
    g.appendChild(P(`M ${cx} ${top} Q ${cx - 6} ${top + 6} ${cx - tw} ${bot - 8} Q ${cx - tw} ${bot + 6} ${cx - tw + 16} ${bot + 6} L ${cx} ${bot + 6} Z`, C.firB));
    g.appendChild(P(`M ${cx} ${top} Q ${cx + 6} ${top + 6} ${cx + tw} ${bot - 8} Q ${cx + tw} ${bot + 6} ${cx + tw - 16} ${bot + 6} L ${cx} ${bot + 6} Z`, C.firA));
  }
  g.appendChild(P(`M ${cx} ${base - h * 1.14 - 30} l 11 23 25 3 -19 17 6 25 -23 -13 -23 13 6 -25 -19 -17 25 -3 Z`, C.yellow, { stroke: C.gold2, "stroke-width": 3 }));
  return g;
}

function slotFor(W, H, portrait, opts = {}) {
  if (portrait) return { x: W * 0.04, y: H * 0.13, w: W * 0.92, h: H * 0.45 };
  return { x: W * (opts.left ?? 0.17), y: H * (opts.top ?? 0.17), w: W * (opts.w ?? 0.66), h: H * (opts.h ?? 0.58) };
}

/* ------------------------------------------------------------------ the places */

export const SCENES = {
  tree(W, H, portrait) {
    const ground = H * (portrait ? 0.7 : 0.78);
    const slot = slotFor(W, H, portrait, { top: portrait ? 0.2 : 0.15, h: portrait ? ground / H - 0.2 : ground / H - 0.15 });
    const kids = [...sky(W, H, "#33b6e3", "#c9f0fa", "sk-tree"), cloud(W * 0.18, H * 0.12, 1), cloud(W * 0.8, H * 0.18, 0.8)];
    kids.push(...mountains(W, ground - H * 0.22, "#bfe8f6"));
    // the square's houses along the back
    for (let i = 0; i < Math.ceil(W / 420) + 1; i++) kids.push(G(i * 420 - 60, ground - 6, [el("g", { transform: "scale(1.05)", opacity: 0.92 }, [houseRow(0, 0)])]));
    kids.push(...snowGround(W, H, ground));
    kids.push(el("ellipse", { cx: W / 2, cy: ground + 30, rx: Math.min(W * 0.4, 520), ry: 44, fill: C.snow1 }));
    kids.push(bigFir(W / 2, slot.y + slot.h, Math.min(slot.w * 0.7, slot.h * 0.95), slot.h * 0.8));
    kids.push(lampPost(W * 0.12, ground + 40), lampPost(W * 0.88, ground + 40));
    kids.push(fir(W * 0.04, ground + 70, 1.4), fir(W * 0.96, ground + 60, 1.3));
    kids.push(flakes(W, H, 70));
    return { kids, slot, fit: "xMidYMax meet" };
  },

  kitchen(W, H, portrait) {
    const counter = H * (portrait ? 0.68 : 0.76);
    const kids = [el("rect", { x: 0, y: 0, width: W, height: H, fill: "#ffe7c4" })];
    for (let x = 0; x < W; x += 60) kids.push(el("rect", { x, y: 0, width: 30, height: counter, fill: "#ffdcae" }));
    // window with the snowy village outside
    const wx = W * (portrait ? 0.56 : 0.62), wy = H * 0.08, ww = W * (portrait ? 0.36 : 0.22), wh = H * 0.28;
    kids.push(el("rect", { x: wx - 12, y: wy - 12, width: ww + 24, height: wh + 24, rx: 12, fill: C.wood }));
    kids.push(el("rect", { x: wx, y: wy, width: ww, height: wh, fill: "#8fdcf3" }));
    kids.push(P(`M ${wx} ${wy + wh * 0.7} Q ${wx + ww / 2} ${wy + wh * 0.5} ${wx + ww} ${wy + wh * 0.72} V ${wy + wh} H ${wx} Z`, C.snow));
    kids.push(fir(wx + ww * 0.25, wy + wh * 0.8, 0.6), fir(wx + ww * 0.7, wy + wh * 0.78, 0.5));
    kids.push(el("rect", { x: wx + ww / 2 - 5, y: wy, width: 10, height: wh, fill: C.wood }), el("rect", { x: wx, y: wy + wh / 2 - 5, width: ww, height: 10, fill: C.wood }));
    kids.push(flatCap(wx - 12, wx + ww + 12, wy + wh + 12, 7));
    // garland along the top
    kids.push(P(`M 0 30 Q ${W / 4} 90 ${W / 2} 30 Q ${3 * W / 4} 90 ${W} 30`, "none", { stroke: C.firA, "stroke-width": 16, "stroke-linecap": "round" }));
    for (let i = 1; i < 8; i++) kids.push(el("circle", { cx: (W * i) / 8, cy: 30 + 46 * Math.sin((Math.PI * ((i * 2) % 8)) / 8), r: 9, fill: i % 2 ? C.red : C.yellow }));
    // shelf with jars
    const sx = W * (portrait ? 0.05 : 0.06), sy = H * 0.24;
    kids.push(el("rect", { x: sx, y: sy, width: W * (portrait ? 0.42 : 0.22), height: 12, rx: 4, fill: C.wood2 }));
    [[0.02, C.red], [0.07, C.firB], [0.12, C.yellow], [0.17, C.blue]].forEach(([dx, c], i) => {
      const jx = sx + W * dx * (portrait ? 1.8 : 1);
      kids.push(el("rect", { x: jx, y: sy - 50 + (i % 2) * 10, width: 34, height: 50 - (i % 2) * 10, rx: 6, fill: "#e8f6fb", stroke: "#bfe3ef", "stroke-width": 2 }), el("rect", { x: jx + 4, y: sy - 24, width: 26, height: 22, rx: 4, fill: c }), el("rect", { x: jx - 2, y: sy - 56 + (i % 2) * 10, width: 38, height: 8, rx: 3, fill: C.wood }));
    });
    // the stove, glowing
    const ox = W * (portrait ? 0.03 : 0.05), ow = W * (portrait ? 0.26 : 0.13), oy = counter - H * 0.34;
    kids.push(el("rect", { x: ox, y: oy, width: ow, height: counter - oy + 20, rx: 18, fill: C.red }));
    kids.push(el("rect", { x: ox + ow - 18, y: oy, width: 18, height: counter - oy + 20, rx: 8, fill: C.red2 }));
    kids.push(el("rect", { x: ox + 14, y: oy + (counter - oy) * 0.3, width: ow - 28, height: (counter - oy) * 0.55, rx: 14, fill: C.ink }));
    kids.push(el("rect", { x: ox + 22, y: oy + (counter - oy) * 0.34, width: ow - 44, height: (counter - oy) * 0.47, rx: 10, fill: C.orange, class: "glow" }));
    kids.push(P(`M ${ox + ow / 2 - 16} ${counter - 20} q 6 -30 16 -44 q 6 20 16 6 q 4 22 -2 38 Z`, C.yellow, { class: "glow" }));
    kids.push(el("rect", { x: ox + ow / 2 - 14, y: oy - H * 0.5, width: 28, height: H * 0.5, fill: "#b9c7d4" }));
    for (let i = 0; i < 3; i++) kids.push(el("circle", { cx: ox + 24 + i * (ow - 48) / 2, cy: oy + 16, r: 7, fill: C.yellow }));
    // the counter
    kids.push(el("rect", { x: 0, y: counter, width: W, height: H - counter, fill: C.wood }));
    kids.push(el("rect", { x: 0, y: counter, width: W, height: 18, fill: C.wood2 }));
    for (let x = 40; x < W; x += 180) kids.push(el("rect", { x, y: counter + 40, width: 120, height: H - counter - 60, rx: 10, fill: C.wood2, opacity: 0.4 }));
    kids.push(G(W * (portrait ? 0.85 : 0.9), counter, [el("rect", { x: -26, y: -40, width: 52, height: 40, rx: 8, fill: C.snow }), el("rect", { x: -30, y: -46, width: 60, height: 10, rx: 4, fill: C.red }), el("text", { x: 0, y: -14, class: "world-label small dark", text: "SUGAR" })]));
    const slot = portrait ? { x: W * 0.04, y: H * 0.2, w: W * 0.92, h: counter - H * 0.2 } : { x: W * 0.2, y: H * 0.34, w: W * 0.66, h: counter - H * 0.34 + 10 };
    return { kids, slot, fit: "xMidYMax meet" };
  },

  belfry(W, H, portrait) {
    const kids = [el("rect", { x: 0, y: 0, width: W, height: H, fill: C.purple2 })];
    for (let y = 0, r = 0; y < H; y += 46, r++) for (let x = (r % 2) * -40; x < W; x += 80) kids.push(el("rect", { x: x + 3, y: y + 3, width: 74, height: 40, rx: 6, fill: C.purple, opacity: 0.55 }));
    const aw = W * (portrait ? 0.7 : 0.34), ax = W / 2 - aw / 2, ay = H * 0.06, ah = H * 0.5;
    kids.push(P(`M ${ax - 18} ${ay + ah + 18} V ${ay + aw / 2} A ${aw / 2 + 18} ${aw / 2 + 18} 0 0 1 ${ax + aw + 18} ${ay + aw / 2} V ${ay + ah + 18} Z`, C.purple3));
    kids.push(P(`M ${ax} ${ay + ah} V ${ay + aw / 2} A ${aw / 2} ${aw / 2} 0 0 1 ${ax + aw} ${ay + aw / 2} V ${ay + ah} Z`, "#7fd4f0"));
    kids.push(...[cloud(ax + aw * 0.3, ay + ah * 0.45, 0.7)]);
    kids.push(P(`M ${ax} ${ay + ah * 0.8} Q ${ax + aw / 2} ${ay + ah * 0.66} ${ax + aw} ${ay + ah * 0.8} V ${ay + ah} H ${ax} Z`, C.snow));
    kids.push(fir(ax + aw * 0.2, ay + ah * 0.86, 0.7), fir(ax + aw * 0.78, ay + ah * 0.84, 0.6));
    kids.push(flakes(W, H * 0.6, 30, 0.6));
    // the great beam across the top and its ropes
    kids.push(el("rect", { x: 0, y: H * 0.1, width: W, height: 34, fill: C.wood2 }), el("rect", { x: 0, y: H * 0.1 + 26, width: W, height: 8, fill: C.wood3 }));
    kids.push(el("rect", { x: 0, y: H * 0.88, width: W, height: H * 0.12, fill: C.wood2 }));
    for (let x = 0; x < W; x += 70) kids.push(el("rect", { x, y: H * 0.88, width: 4, height: H * 0.12, fill: C.wood3 }));
    kids.push(P(`M ${W * 0.08} ${H * 0.1 + 34} V ${H * 0.88} M ${W * 0.92} ${H * 0.1 + 34} V ${H * 0.88}`, "none", { stroke: "#d9c49a", "stroke-width": 5, "stroke-dasharray": "10 4" }));
    const slot = slotFor(W, H, portrait, { top: portrait ? 0.22 : 0.2, h: portrait ? 0.5 : 0.64 });
    return { kids, slot, fit: "xMidYMid meet" };
  },

  hangar(W, H, portrait) {
    const floor = H * 0.82;
    const kids = [el("rect", { x: 0, y: 0, width: W, height: H, fill: C.red2 })];
    for (let x = 0; x < W; x += 54) kids.push(el("rect", { x, y: 0, width: 4, height: floor, fill: C.red3, opacity: 0.6 }));
    // rafters
    kids.push(P(`M 0 ${H * 0.16} L ${W / 2} 0 L ${W} ${H * 0.16}`, "none", { stroke: C.wood3, "stroke-width": 26 }));
    kids.push(el("rect", { x: 0, y: H * 0.16, width: W, height: 20, fill: C.wood3 }));
    // the big doors open on the snow
    const dw = W * (portrait ? 0.5 : 0.3), dx = W / 2 - dw / 2;
    kids.push(el("rect", { x: dx - 14, y: H * 0.22, width: dw + 28, height: floor - H * 0.22, fill: C.wood3 }));
    kids.push(el("rect", { x: dx, y: H * 0.24, width: dw, height: floor - H * 0.24, fill: "#7fd4f0" }));
    kids.push(P(`M ${dx} ${floor - H * 0.12} Q ${dx + dw / 2} ${floor - H * 0.18} ${dx + dw} ${floor - H * 0.1} V ${floor} H ${dx} Z`, C.snow));
    kids.push(fir(dx + dw * 0.2, floor - H * 0.1, 0.8), fir(dx + dw * 0.8, floor - H * 0.09, 0.7));
    kids.push(flakes(W, H, 25, 0.5));
    // lanterns, a wreath, hay bales and tools
    for (const lx of [W * 0.12, W * 0.88]) kids.push(G(lx, H * 0.2, [el("line", { x1: 0, y1: 0, x2: 0, y2: 40, stroke: C.ink, "stroke-width": 2 }), el("rect", { x: -14, y: 40, width: 28, height: 34, rx: 6, fill: C.ink }), el("rect", { x: -9, y: 45, width: 18, height: 24, rx: 4, fill: C.winOn, class: "glow" })]));
    kids.push(wreath(W / 2, H * 0.2, 26));
    const bale = (x, y, s) => G(x, y, [el("rect", { x: -60 * s, y: -44 * s, width: 120 * s, height: 44 * s, rx: 8, fill: "#f2cf6a" }), P(`M ${-60 * s} ${-30 * s} H ${60 * s} M ${-60 * s} ${-14 * s} H ${60 * s}`, "none", { stroke: "#d9b14a", "stroke-width": 3 })]);
    kids.push(bale(W * 0.08, floor + 4, 1.2), bale(W * 0.13, floor - 50, 1), bale(W * 0.93, floor + 4, 1.2));
    kids.push(el("rect", { x: 0, y: floor, width: W, height: H - floor, fill: "#e0b46b" }));
    for (let x = 0; x < W; x += 90) kids.push(el("rect", { x, y: floor, width: 3, height: H - floor, fill: "#c99a52" }));
    const slot = slotFor(W, H, portrait, { top: portrait ? 0.26 : 0.26, h: portrait ? 0.46 : 0.56 });
    return { kids, slot, fit: "xMidYMax meet" };
  },

  pond(W, H, portrait) {
    const kids = [...sky(W, H, "#2aa8dc", "#c9f0fa", "sk-pond"), cloud(W * 0.25, H * 0.1, 0.9), cloud(W * 0.75, H * 0.14, 1.1)];
    kids.push(...mountains(W, H * 0.3, "#bfe8f6"));
    kids.push(hills(W, H * 0.3, C.snow1));
    for (let x = 30; x < W; x += 110 + rand() * 60) kids.push(fir(x, H * 0.27 + rand() * 20, 0.6 + rand() * 0.3));
    kids.push(el("rect", { x: 0, y: H * 0.26, width: W, height: H, fill: C.snow }));
    const slot = slotFor(W, H, portrait, { left: 0.1, w: 0.8, top: portrait ? 0.24 : 0.24, h: portrait ? 0.5 : 0.6 });
    kids.push(el("ellipse", { cx: W / 2, cy: slot.y + slot.h / 2 + 10, rx: slot.w * 0.62, ry: slot.h * 0.66, fill: C.snow2 }));
    kids.push(el("ellipse", { cx: W / 2, cy: slot.y + slot.h / 2, rx: slot.w * 0.6, ry: slot.h * 0.64, fill: "#9fe0f2" }));
    kids.push(el("ellipse", { cx: W / 2 - 10, cy: slot.y + slot.h / 2 - 8, rx: slot.w * 0.56, ry: slot.h * 0.58, fill: "#bfeaf6" }));
    kids.push(fir(W * 0.05, H * 0.9, 1.3), fir(W * 0.95, H * 0.92, 1.4), fir(W * 0.08, H * 0.4, 0.9), fir(W * 0.93, H * 0.42, 0.9));
    kids.push(flakes(W, H, 60));
    return { kids, slot, fit: "xMidYMid meet" };
  },

  rooftops(W, H, portrait) {
    const kids = [...sky(W, H, "#1b2350", "#4a59ad", "sk-roof")];
    for (let i = 0; i < 120; i++) kids.push(el("circle", { cx: rand() * W, cy: rand() * H * 0.5, r: 0.8 + rand() * 1.8, fill: "#fff", opacity: 0.4 + rand() * 0.6, class: i % 6 ? null : "twinkle" }));
    kids.push(el("circle", { cx: W * 0.85, cy: H * 0.14, r: 60, fill: "#fbf6dc" }), el("circle", { cx: W * 0.85 + 22, cy: H * 0.14 - 14, r: 52, fill: "#253468" }));
    kids.push(hills(W, H * 0.72, "#3a4a94"));
    for (let i = 0; i < Math.ceil(W / 420) + 1; i++) kids.push(G(i * 420 - 80, H * 0.74, [el("g", { transform: "scale(0.7)", opacity: 0.5 }, [houseRow(0, 0)])]));
    kids.push(P(`M 0 ${H * 0.84} Q ${W / 2} ${H * 0.8} ${W} ${H * 0.85} V ${H} H 0 Z`, "#dfe9ff"));
    kids.push(P(`M 0 ${H * 0.88} Q ${W / 2} ${H * 0.85} ${W} ${H * 0.9} V ${H} H 0 Z`, C.snow));
    kids.push(flakes(W, H, 70, 0.8));
    const slot = slotFor(W, H, portrait, { left: 0.08, w: 0.84, top: portrait ? 0.2 : 0.18, h: portrait ? 0.56 : 0.68 });
    return { kids, slot, fit: "xMidYMax meet" };
  },

  field(W, H, portrait) {
    const kids = [...sky(W, H, "#3a8fe6", "#d6ecff", "sk-field"), cloud(W * 0.3, H * 0.12, 1), cloud(W * 0.7, H * 0.08, 0.8)];
    kids.push(...mountains(W, H * 0.34, "#c6e0fb"));
    kids.push(hills(W, H * 0.36, C.snow1));
    kids.push(el("rect", { x: 0, y: H * 0.34, width: W, height: H, fill: C.snow }));
    for (let x = 40; x < W; x += 150 + rand() * 80) kids.push(fir(x, H * 0.36, 0.7 + rand() * 0.3));
    const fort = (x, y, w, h, flag) => G(x, y, [shadow(w / 2, 4, w * 0.6, 8), P(`M 0 0 V ${-h} h ${w / 7} v -16 h ${w / 7} v 16 h ${w / 7} v -16 h ${w / 7} v 16 h ${w / 7} v -16 h ${w / 7} v 16 h ${w / 7} V 0 Z`, C.snow, { stroke: C.snow2, "stroke-width": 3 }), el("path", { d: `M ${w * 0.8} ${-h - 16} V ${-h - 70} l 30 10 -30 10`, stroke: C.wood3, "stroke-width": 3, fill: flag })]);
    kids.push(fort(W * 0.03, H * 0.5, W * 0.14, 70, C.firB), fort(W * 0.83, H * 0.5, W * 0.14, 70, C.red));
    kids.push(G(W * 0.1, H * 0.5, [elf(0, 0, 0.8, C.red)]), G(W * 0.9, H * 0.5, [krampusling(0, 0, 0.8)]));
    kids.push(flakes(W, H, 60));
    const slot = slotFor(W, H, portrait, { left: 0.08, w: 0.84, top: portrait ? 0.3 : 0.3, h: portrait ? 0.42 : 0.5 });
    return { kids, slot, fit: "xMidYMid meet" };
  },

  observatory(W, H, portrait) {
    const kids = [...sky(W, H, "#121a3a", "#2c3a7a", "sk-obs")];
    for (let i = 0; i < 160; i++) kids.push(el("circle", { cx: rand() * W, cy: rand() * H * 0.7, r: 0.8 + rand() * 2, fill: "#fff", opacity: 0.3 + rand() * 0.7, class: i % 5 ? null : "twinkle" }));
    kids.push(P(`M 0 ${H * 0.3} Q ${W * 0.3} ${H * 0.1} ${W * 0.6} ${H * 0.25} Q ${W * 0.8} ${H * 0.35} ${W} ${H * 0.2} L ${W} ${H * 0.3} Q ${W * 0.8} ${H * 0.45} ${W * 0.6} ${H * 0.35} Q ${W * 0.3} ${H * 0.2} 0 ${H * 0.42} Z`, "#7ff0c8", { opacity: 0.3, class: "aurora" }));
    // dome ribs
    for (let i = 1; i < 6; i++) kids.push(P(`M ${(W * i) / 6} ${H} Q ${(W * i) / 6} 0 ${W / 2} -40`, "none", { stroke: "#2a356e", "stroke-width": 10, opacity: 0.6 }));
    kids.push(el("rect", { x: 0, y: H * 0.86, width: W, height: H * 0.14, fill: "#3a2a4e" }));
    kids.push(G(W * (portrait ? 0.86 : 0.93), H * 0.86, [el("rect", { x: -16, y: -120, width: 32, height: 120, fill: C.navy }), P("M -10 -110 L 90 -230 L 104 -218 L 4 -98 Z", C.gold2), el("circle", { cx: 98, cy: -226, r: 10, fill: C.yellow })]));
    const slot = slotFor(W, H, portrait, { left: 0.06, w: 0.88, top: portrait ? 0.18 : 0.15, h: portrait ? 0.58 : 0.66 });
    return { kids, slot, fit: "xMidYMid meet" };
  }
};

export function buildScene(id, W, H, portrait) {
  seed = id.length * 31 + 5;
  const { kids, slot, fit } = SCENES[id](W, H, portrait);
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "scene-svg", "aria-hidden": "false" }, kids);
  return { svg, slot, fit };
}
