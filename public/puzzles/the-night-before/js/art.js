/* Original illustrations for The Night Before, drawn in a bright, flat, rounded style:
   two-tone fir trees, chunky buildings with dripping snow, big-headed elves. */
import { el } from "./svg.js";

export const C = {
  sky0: "#3dbde6", sky1: "#8fdcf3", sky2: "#d3f3fa",
  snow: "#ffffff", snow1: "#e4f4fa", snow2: "#c9e6f2", snow3: "#a9d3e6",
  firA: "#168170", firB: "#25ab8e", firC: "#3cc7a2", trunk: "#8a4f2e",
  red: "#ef4b3f", red2: "#c8342d", red3: "#9f2622", orange: "#ff9b3d", orange2: "#e47a22",
  yellow: "#ffd23f", gold: "#f6b82e", gold2: "#d9951a", cream: "#fff6e3",
  teal: "#19a7a0", teal2: "#11807c", purple: "#7b5ce0", purple2: "#5a3fbe", purple3: "#40299a",
  pink: "#ff7ea6", blue: "#3f7fe0", blue2: "#2b5fb8", navy: "#24305e",
  wood: "#c27c43", wood2: "#9a5a2c", wood3: "#6e3d1d",
  winOff: "#33407a", winOn: "#ffe27a", skin: "#ffd0ab", skin2: "#f5b48e", cheek: "#ff9c8f",
  ink: "#2a2140"
};

const P = (d, fill, extra = {}) => el("path", { d, fill, ...extra });

/* ------------------------------------------------------------------ building blocks */

/* a snow cap that sits on a gable roof and drips over its edges */
function gableCap(x0, yE, xm, yP, x1, t = 12) {
  const pts = [];
  const seg = (ax, ay, bx, by, n) => {
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      pts.push([x, y + t * (i % 2 ? 1.25 : 0.55)]);
    }
  };
  seg(x1 + 6, yE + 2, xm, yP, 6);
  seg(xm, yP, x0 - 6, yE + 2, 6);
  let d = `M ${x0 - 8} ${yE + 4} L ${xm} ${yP - 6} L ${x1 + 8} ${yE + 4} `;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    d += `Q ${ax} ${ay + 4} ${(ax + bx) / 2} ${(ay + by) / 2} `;
  }
  return P(d + "Z", C.snow, { class: "cap" });
}

/* a snow cap with round drips along a flat top from x0 to x1 */
function flatCap(x0, x1, y, t = 10) {
  const n = Math.max(3, Math.round((x1 - x0) / 22));
  let d = `M ${x0 - 6} ${y + 4} Q ${x0 - 6} ${y - t} ${x0 + 10} ${y - t} L ${x1 - 10} ${y - t} Q ${x1 + 6} ${y - t} ${x1 + 6} ${y + 4} `;
  for (let i = n; i > 0; i--) {
    const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i - 1)) / n;
    d += `Q ${(a + b) / 2} ${y + (i % 2 ? t * 1.2 : t * 0.5)} ${b} ${y + 4} `;
  }
  return P(d + "Z", C.snow, { class: "cap" });
}

function shadow(x, y, rx, ry = rx * 0.18) { return el("ellipse", { cx: x, cy: y, rx, ry, fill: C.snow2, opacity: 0.85 }); }

function win(x, y, w, h, round = false) {
  return el("g", {}, [
    el("rect", { x: x - 3, y: y - 3, width: w + 6, height: h + 6, rx: round ? w / 2 + 3 : 4, fill: C.cream }),
    el("rect", { x, y, width: w, height: h, rx: round ? w / 2 : 2, class: "win", fill: C.winOff }),
    el("path", { d: `M${x + w / 2} ${y} V ${y + h} M ${x} ${y + h / 2} H ${x + w}`, stroke: C.cream, "stroke-width": 3 })
  ]);
}

function wreath(x, y, r = 11) {
  return el("g", {}, [
    el("circle", { cx: x, cy: y, r, fill: "none", stroke: C.firA, "stroke-width": r * 0.55 }),
    el("circle", { cx: x, cy: y, r, fill: "none", stroke: C.firB, "stroke-width": r * 0.25, "stroke-dasharray": "3 4" }),
    el("path", { d: `M${x - 4} ${y + r} l 4 -4 4 4 -4 3 Z`, fill: C.red }),
    el("circle", { cx: x - r * 0.6, cy: y - r * 0.5, r: 2, fill: C.red }), el("circle", { cx: x + r * 0.7, cy: y - r * 0.2, r: 2, fill: C.red })
  ]);
}

/* a two-tone fir tree: light left half, dark right half */
export function fir(x, y, s = 1, snowy = true) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${s})` });
  g.appendChild(shadow(0, 0, 34, 7));
  g.appendChild(el("rect", { x: -6, y: -22, width: 12, height: 24, rx: 3, fill: C.trunk }));
  for (const [ty, w, h] of [[-20, 46, 40], [-52, 38, 36], [-80, 28, 32]]) {
    g.appendChild(P(`M 0 ${ty - h} Q -4 ${ty - h + 2} ${-w} ${ty - 4} Q ${-w} ${ty + 4} ${-w + 8} ${ty + 4} L 0 ${ty + 4} Z`, C.firB));
    g.appendChild(P(`M 0 ${ty - h} Q 4 ${ty - h + 2} ${w} ${ty - 4} Q ${w} ${ty + 4} ${w - 8} ${ty + 4} L 0 ${ty + 4} Z`, C.firA));
    if (snowy) g.appendChild(P(`M ${-w * 0.25} ${ty - h * 0.72} Q 0 ${ty - h - 4} ${w * 0.25} ${ty - h * 0.72} Q ${w * 0.12} ${ty - h * 0.6} 0 ${ty - h * 0.68} Q ${-w * 0.12} ${ty - h * 0.56} ${-w * 0.25} ${ty - h * 0.72} Z`, C.snow));
  }
  return g;
}

function cloud(x, y, s) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})`, class: "cloud" }, [
    P("M -60 20 Q -64 -4 -40 -6 Q -34 -32 -6 -26 Q 10 -46 34 -28 Q 62 -32 62 -4 Q 80 0 74 20 Z", C.snow, { opacity: 0.95 }),
    P("M -60 20 Q -40 10 -10 16 Q 30 8 74 20 Z", C.snow1)
  ]);
}

function lampPost(x, y) {
  return el("g", { transform: `translate(${x} ${y})` }, [
    shadow(0, 0, 14, 4),
    el("rect", { x: -3, y: -78, width: 6, height: 78, rx: 2, fill: C.navy }),
    el("rect", { x: -9, y: -92, width: 18, height: 16, rx: 4, fill: C.navy }),
    el("rect", { x: -6, y: -89, width: 12, height: 10, rx: 2, class: "win", fill: C.winOff }),
    el("path", { d: "M-11 -92 L 0 -102 L 11 -92 Z", fill: C.navy }),
    el("path", { d: "M-4 -60 q 4 4 8 0 q -1 8 -4 10 q -3 -2 -4 -10 Z", fill: C.red }),
    el("path", { d: "M -3 -50 l 6 -6 M -3 -38 l 6 -6 M -3 -26 l 6 -6 M -3 -14 l 6 -6", stroke: C.red, "stroke-width": 3 }),
    el("circle", { cx: 0, cy: -68, r: 7, fill: "none", stroke: C.firA, "stroke-width": 4 }), el("circle", { cx: 0, cy: -61, r: 2.4, fill: C.red })
  ]);
}

function stringLights(points, n) {
  const g = el("g", {});
  g.appendChild(el("path", { d: "M " + points.map((p) => p.join(" ")).join(" L "), stroke: C.ink, "stroke-width": 1.5, fill: "none", opacity: 0.7 }));
  const cols = [C.red, C.yellow, C.firC, C.blue, C.pink];
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    const L = Math.hypot(bx - ax, by - ay); segs.push([ax, ay, bx, by, L]); total += L;
  }
  for (let k = 0; k < n; k++) {
    let s = (k + 0.5) * total / n;
    for (const [ax, ay, bx, by, L] of segs) {
      if (s <= L) {
        const u = s / L;
        g.appendChild(el("ellipse", { cx: ax + (bx - ax) * u, cy: ay + (by - ay) * u + 4, rx: 3.2, ry: 4.6, fill: cols[k % cols.length], class: "light" }));
        break;
      }
      s -= L;
    }
  }
  return g;
}

/* ------------------------------------------------------------------ the places */

function hangar(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  g.appendChild(shadow(0, 2, 170, 16));
  g.appendChild(P("M 120 0 V -150 L 150 -136 V -6 Z", C.red3));
  g.appendChild(el("rect", { x: -130, y: -150, width: 250, height: 150, fill: C.red }));
  g.appendChild(P("M -130 -150 H 120 V -138 H -130 Z", C.red2));
  for (let i = -110; i < 120; i += 28) g.appendChild(el("rect", { x: i, y: -136, width: 3, height: 136, fill: C.red2, opacity: 0.6 }));
  g.appendChild(P("M -150 -144 L -5 -232 L 140 -144 L 128 -138 L -5 -218 L -138 -138 Z", C.wood3));
  g.appendChild(gableCap(-150, -144, -5, -232, 140, 13));
  g.appendChild(win(-19, -196, 28, 28, true));
  g.appendChild(P("M -80 0 V -100 Q -5 -136 70 -100 V 0 Z", "#3a2440"));
  g.appendChild(P("M -64 -6 Q -40 -48 4 -44 L 40 -44 Q 62 -44 56 -24 L 50 -6 Z", C.red));
  g.appendChild(P("M -70 0 H 64 Q 80 0 76 -14", "none", { stroke: C.gold, "stroke-width": 6, "stroke-linecap": "round" }));
  g.appendChild(P("M -96 0 V -104 L -80 -100 V 0 Z", C.wood));
  g.appendChild(P("M 86 0 V -104 L 70 -100 V 0 Z", C.wood));
  g.appendChild(P("M -96 -104 L -80 0 M -80 -100 L -96 0 M 70 -100 L 86 0 M 86 -104 L 70 0", "none", { stroke: C.wood3, "stroke-width": 3 }));
  g.appendChild(wreath(-5, -116, 12));
  g.appendChild(win(-120, -96, 26, 30));
  g.appendChild(win(94, -96, 18, 30));
  for (const px of [-160, 150]) {
    g.appendChild(el("path", { d: `M ${px} 0 V -60 q 0 -16 14 -16 q 14 0 14 14`, stroke: C.snow, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }));
    g.appendChild(el("path", { d: `M ${px} 0 V -60 q 0 -16 14 -16 q 14 0 14 14`, stroke: C.red, "stroke-width": 9, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "7 7" }));
  }
  g.appendChild(P("M -175 2 Q -100 -10 0 -2 Q 100 -12 180 4 Q 100 14 0 10 Q -100 16 -175 2 Z", C.snow));
  return g;
}

function townTree(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  g.appendChild(el("ellipse", { cx: 0, cy: 0, rx: 150, ry: 30, fill: C.snow1 }));
  g.appendChild(el("ellipse", { cx: 0, cy: -2, rx: 120, ry: 22, fill: C.snow }));
  g.appendChild(el("rect", { x: -14, y: -40, width: 28, height: 40, rx: 4, fill: C.trunk }));
  for (const [ty, w, h] of [[-34, 118, 80], [-96, 96, 74], [-152, 74, 66], [-200, 50, 56]]) {
    g.appendChild(P(`M 0 ${ty - h} Q -6 ${ty - h + 4} ${-w} ${ty - 6} Q ${-w} ${ty + 6} ${-w + 12} ${ty + 6} L 0 ${ty + 6} Z`, C.firB));
    g.appendChild(P(`M 0 ${ty - h} Q 6 ${ty - h + 4} ${w} ${ty - 6} Q ${w} ${ty + 6} ${w - 12} ${ty + 6} L 0 ${ty + 6} Z`, C.firA));
    g.appendChild(P(`M ${-w + 8} ${ty + 2} Q ${-w * 0.5} ${ty + 14} 0 ${ty + 4} Q ${w * 0.5} ${ty + 14} ${w - 8} ${ty + 2} Q ${w * 0.5} ${ty + 6} 0 ${ty} Q ${-w * 0.5} ${ty + 6} ${-w + 8} ${ty + 2} Z`, C.snow, { opacity: 0.9 }));
  }
  g.appendChild(P("M -100 -60 Q 0 -30 96 -76", "none", { stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }));
  g.appendChild(P("M -80 -124 Q 6 -96 78 -140", "none", { stroke: C.yellow, "stroke-width": 5, "stroke-linecap": "round" }));
  g.appendChild(P("M -58 -176 Q 0 -156 52 -188", "none", { stroke: C.red, "stroke-width": 5, "stroke-linecap": "round" }));
  [[-100, -60, 0, -30, 96, -76], [-80, -124, 6, -96, 78, -140], [-58, -176, 0, -156, 52, -188]].forEach(([ax, ay, cx, cy, bx, by], j) => {
    for (let k = 1; k < 10; k++) { const t = k / 10, u = 1 - t; g.appendChild(el("circle", { cx: u * u * ax + 2 * u * t * cx + t * t * bx, cy: u * u * ay + 2 * u * t * cy + t * t * by + 4, r: 3.6, fill: ["#fff6c0", C.pink, "#9ff0ff"][(k + j) % 3], class: "bulb" })); }
  });
  for (const [bx, by, c] of [[-70, -52, C.red], [40, -48, C.blue], [-30, -110, C.yellow], [56, -116, C.red], [-46, -160, C.blue], [26, -172, C.yellow], [-6, -214, C.red], [90, -44, C.yellow], [-96, -40, C.blue]]) {
    g.appendChild(el("circle", { cx: bx, cy: by, r: 8, fill: c, class: "light" }));
    g.appendChild(el("circle", { cx: bx - 2.5, cy: by - 2.5, r: 2.4, fill: "#fff", opacity: 0.7 }));
  }
  g.appendChild(P("M 0 -292 l 9 19 21 2 -16 14 5 21 -19 -11 -19 11 5 -21 -16 -14 21 -2 Z", C.yellow, { class: "star", stroke: C.gold2, "stroke-width": 3, "stroke-linejoin": "round" }));
  const present = (px, w, h, c, r) => el("g", {}, [
    el("rect", { x: px, y: -h, width: w, height: h, rx: 3, fill: c }),
    el("rect", { x: px + w / 2 - 3, y: -h, width: 6, height: h, fill: r }),
    el("path", { d: `M ${px + w / 2} ${-h} q -10 -10 -12 -2 q 4 6 12 2 q 10 -10 12 -2 q -4 6 -12 2`, fill: r })
  ]);
  g.appendChild(present(-74, 30, 24, C.purple, C.yellow));
  g.appendChild(present(-40, 22, 18, C.yellow, C.red));
  g.appendChild(present(32, 34, 26, C.blue, C.snow));
  g.appendChild(present(70, 20, 16, C.pink, C.firA));
  g.appendChild(lampPost(-140, 4));
  g.appendChild(lampPost(140, 4));
  return g;
}

function cottage(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  g.appendChild(shadow(0, 2, 130, 14));
  g.appendChild(el("rect", { x: 60, y: -232, width: 26, height: 70, fill: C.red2 }));
  g.appendChild(flatCap(60, 86, -232, 8));
  g.appendChild(el("g", { class: "smoke" }, [
    el("circle", { cx: 73, cy: -250, r: 10, fill: C.snow, opacity: 0.85 }),
    el("circle", { cx: 84, cy: -272, r: 13, fill: C.snow, opacity: 0.6 }),
    el("circle", { cx: 72, cy: -298, r: 16, fill: C.snow, opacity: 0.4 })
  ]));
  g.appendChild(P("M 100 0 V -116 L 124 -104 V -8 Z", C.orange2));
  g.appendChild(el("rect", { x: -100, y: -122, width: 200, height: 122, fill: C.orange }));
  g.appendChild(P("M -100 -122 h 200", "none", { stroke: C.snow, "stroke-width": 7, "stroke-dasharray": "12 6", "stroke-linecap": "round" }));
  g.appendChild(P("M -100 -4 h 200", "none", { stroke: C.snow, "stroke-width": 5, "stroke-dasharray": "2 9", "stroke-linecap": "round" }));
  g.appendChild(P("M -122 -112 L 0 -210 L 122 -112 L 110 -104 L 0 -194 L -110 -104 Z", C.pink));
  g.appendChild(gableCap(-122, -112, 0, -210, 122, 12));
  [[-40, -140, C.red], [0, -164, C.firB], [40, -140, C.yellow]].forEach(([cx, cy, c]) => {
    g.appendChild(el("circle", { cx, cy, r: 9, fill: c })); g.appendChild(el("circle", { cx: cx - 3, cy: cy - 3, r: 3, fill: "#fff", opacity: 0.6 }));
  });
  g.appendChild(P("M -22 0 V -62 Q 0 -86 22 -62 V 0 Z", C.wood3));
  g.appendChild(el("circle", { cx: 12, cy: -30, r: 3, fill: C.gold }));
  g.appendChild(win(-80, -96, 40, 34));
  g.appendChild(win(42, -96, 40, 34));
  for (const wx of [-84, 38]) g.appendChild(el("rect", { x: wx, y: -58, width: 48, height: 8, rx: 3, fill: C.firA }));
  g.appendChild(P("M -130 2 Q -40 -8 30 -2 Q 100 -10 140 4 Q 60 12 -130 2 Z", C.snow));
  return g;
}

function rooftops(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  const houses = [
    { dx: 0, w: 92, h: 96, wall: C.blue, side: C.blue2, roof: C.navy },
    { dx: 104, w: 84, h: 128, wall: C.yellow, side: C.gold2, roof: C.red2 },
    { dx: 200, w: 96, h: 88, wall: C.teal, side: C.teal2, roof: C.purple2 },
    { dx: 308, w: 80, h: 116, wall: C.pink, side: "#e05a85", roof: C.navy }
  ];
  g.appendChild(shadow(194, 2, 230, 14));
  const lightPts = [];
  for (const h of houses) {
    const x0 = h.dx, x1 = h.dx + h.w, top = -h.h, peak = top - h.w * 0.5;
    g.appendChild(el("rect", { x: x0, y: top, width: h.w, height: h.h, fill: h.wall }));
    g.appendChild(el("rect", { x: x1 - 10, y: top, width: 10, height: h.h, fill: h.side }));
    g.appendChild(P(`M ${x0 - 10} ${top + 6} L ${(x0 + x1) / 2} ${peak} L ${x1 + 10} ${top + 6} L ${x1} ${top + 12} L ${(x0 + x1) / 2} ${peak + 14} L ${x0} ${top + 12} Z`, h.roof));
    g.appendChild(gableCap(x0 - 10, top + 6, (x0 + x1) / 2, peak, x1 + 10, 9));
    g.appendChild(win(x0 + 14, top + 22, 22, 24));
    g.appendChild(win(x1 - 38, top + 22, 22, 24));
    if (h.h > 100) g.appendChild(win(x0 + h.w / 2 - 11, top + 58, 22, 24));
    g.appendChild(P(`M ${x0 + h.w / 2 - 12} 0 V -30 Q ${x0 + h.w / 2} -42 ${x0 + h.w / 2 + 12} -30 V 0 Z`, C.wood3));
    lightPts.push([x0 - 8, top + 10], [(x0 + x1) / 2, peak + 4], [x1 + 8, top + 10]);
  }
  g.appendChild(stringLights(lightPts, 30));
  g.appendChild(P("M -20 2 Q 100 -8 200 -2 Q 300 -10 410 4 Q 200 14 -20 2 Z", C.snow));
  return g;
}

function pond(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  g.appendChild(el("ellipse", { cx: 0, cy: 6, rx: 176, ry: 54, fill: C.snow2 }));
  g.appendChild(el("ellipse", { cx: 0, cy: 0, rx: 168, ry: 48, fill: "#9fe0f2" }));
  g.appendChild(el("ellipse", { cx: -6, cy: -4, rx: 150, ry: 38, fill: "#c4eef8" }));
  g.appendChild(P("M -120 -10 Q -60 -24 10 -12 Q 70 -2 120 -14", "none", { stroke: "#fff", "stroke-width": 3, opacity: 0.8 }));
  g.appendChild(P("M -90 16 Q -10 24 80 10", "none", { stroke: "#fff", "stroke-width": 2, opacity: 0.8 }));
  g.appendChild(P("M -176 8 Q -150 -46 -60 -52 Q 60 -60 150 -40 Q 186 -20 176 10 Q 190 -30 140 -54 Q 40 -74 -70 -64 Q -180 -50 -176 8 Z", C.snow));
  g.appendChild(el("g", { class: "skate-a" }, [penguin(-60, -8, 0.9)]));
  g.appendChild(el("g", { class: "skate-b" }, [reindeer(54, -4, 0.9)]));
  g.appendChild(fir(-190, 10, 0.55)); g.appendChild(fir(196, 18, 0.65));
  return g;
}

function forts(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  const fort = (dx, w, h) => el("g", {}, [
    shadow(dx + w / 2, 2, w * 0.6, 6),
    P(`M ${dx} 0 V ${-h} h 12 v -12 h 14 v 12 h 14 v -12 h 14 v 12 h ${w - 54} V 0 Z`, C.snow, { stroke: C.snow2, "stroke-width": 2 }),
    P(`M ${dx + 6} ${-h * 0.4} h ${w - 12} M ${dx + 6} ${-h * 0.75} h ${w - 12}`, "none", { stroke: C.snow2, "stroke-width": 2 }),
    el("path", { d: `M ${dx + w - 18} ${-h - 12} V ${-h - 52}`, stroke: C.wood3, "stroke-width": 3 })
  ]);
  g.appendChild(fort(-140, 100, 46));
  g.appendChild(P("M -58 -110 l 26 8 -26 8 Z", C.firB));
  g.appendChild(fort(60, 100, 46));
  g.appendChild(P("M 142 -110 l 26 8 -26 8 Z", C.red));
  g.appendChild(elf(-14, -2, 0.75, C.red));
  g.appendChild(krampusling(30, -2, 0.75));
  g.appendChild(el("circle", { cx: 8, cy: -60, r: 7, fill: C.snow, stroke: C.snow2, "stroke-width": 2, class: "snowball" }));
  [[70, -4], [78, -4], [74, -11]].forEach(([sx, sy]) => g.appendChild(el("circle", { cx: sx, cy: sy, r: 5, fill: C.snow, stroke: C.snow2 })));
  g.appendChild(P("M -160 2 Q -40 -8 40 -2 Q 120 -8 180 4 Q 40 12 -160 2 Z", C.snow));
  return g;
}

function belfry(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  g.appendChild(shadow(0, 2, 70, 10));
  g.appendChild(P("M 46 0 V -220 L 60 -212 V -6 Z", C.purple3));
  g.appendChild(el("rect", { x: -46, y: -220, width: 92, height: 220, fill: C.purple }));
  for (let yy = -200; yy < 0; yy += 22) g.appendChild(el("rect", { x: -46, y: yy, width: 92, height: 2, fill: C.purple2, opacity: 0.5 }));
  g.appendChild(el("rect", { x: -54, y: -306, width: 108, height: 90, fill: C.purple2 }));
  g.appendChild(P("M -36 -224 V -276 Q 0 -310 36 -276 V -224 Z", C.navy));
  g.appendChild(el("g", { class: "bell-swing" }, [
    el("line", { x1: 0, y1: -290, x2: 0, y2: -278, stroke: C.wood3, "stroke-width": 3 }),
    P("M -20 -236 Q -20 -276 0 -280 Q 20 -276 20 -236 L 26 -230 H -26 Z", C.yellow, { stroke: C.gold2, "stroke-width": 2 }),
    el("circle", { cx: 0, cy: -226, r: 5, fill: C.gold2 }),
    P("M -12 -262 Q -10 -272 -4 -274", "none", { stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round", opacity: 0.7 })
  ]));
  g.appendChild(P("M -64 -300 L 0 -380 L 64 -300 Z", C.red));
  g.appendChild(P("M 0 -380 L 64 -300 L 52 -300 Z", C.red2));
  g.appendChild(gableCap(-64, -300, 0, -380, 64, 11));
  g.appendChild(el("line", { x1: 0, y1: -380, x2: 0, y2: -410, stroke: C.gold2, "stroke-width": 3 }));
  g.appendChild(P("M 0 -428 l 5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1 Z", C.yellow));
  g.appendChild(win(-14, -190, 28, 40, true));
  g.appendChild(win(-14, -110, 28, 40, true));
  g.appendChild(P("M -18 0 V -44 Q 0 -60 18 -44 V 0 Z", C.wood3));
  g.appendChild(P("M -80 2 Q 0 -8 80 4 Q 0 12 -80 2 Z", C.snow));
  return g;
}

function observatory(x, y) {
  const g = el("g", { transform: `translate(${x} ${y})` });
  g.appendChild(shadow(0, 2, 90, 10));
  g.appendChild(P("M 70 0 V -84 L 84 -78 V -6 Z", C.blue2));
  g.appendChild(el("rect", { x: -70, y: -84, width: 140, height: 84, fill: C.blue }));
  g.appendChild(P("M -80 -82 A 80 74 0 0 1 80 -82 Z", "#e9f3fb"));
  g.appendChild(P("M 20 -152 A 80 74 0 0 1 80 -82 L 64 -82 A 66 62 0 0 0 18 -138 Z", C.snow2));
  g.appendChild(P("M -8 -154 L 10 -154 L 14 -82 L -12 -82 Z", C.navy));
  g.appendChild(el("g", { class: "scope" }, [P("M -2 -120 L 70 -176 L 80 -164 L 8 -108 Z", C.gold2), el("circle", { cx: 76, cy: -172, r: 7, fill: C.yellow })]));
  g.appendChild(win(-52, -60, 24, 30));
  g.appendChild(win(28, -60, 24, 30));
  g.appendChild(P("M -14 0 V -40 Q 0 -52 14 -40 V 0 Z", C.wood3));
  g.appendChild(el("g", { class: "obs-stars" }, [[-60, -190], [50, -220], [100, -150], [-110, -140]].map(([sx, sy]) => P(`M ${sx} ${sy - 7} L ${sx + 2} ${sy - 2} L ${sx + 7} ${sy} L ${sx + 2} ${sy + 2} L ${sx} ${sy + 7} L ${sx - 2} ${sy + 2} L ${sx - 7} ${sy} L ${sx - 2} ${sy - 2} Z`, C.yellow))));
  g.appendChild(P("M -100 2 Q 0 -8 100 4 Q 0 12 -100 2 Z", C.snow));
  return g;
}

/* ------------------------------------------------------------------ characters (shared with the games) */

export function elf(x, y, s = 1, hat = C.red, noShadow = false) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    noShadow ? null : el("ellipse", { cx: 0, cy: 0, rx: 16, ry: 4, fill: C.snow2 }),
    el("rect", { x: -9, y: -14, width: 7, height: 14, rx: 3, fill: C.ink }), el("rect", { x: 2, y: -14, width: 7, height: 14, rx: 3, fill: C.ink }),
    P("M -14 -12 Q -15 -38 0 -40 Q 15 -38 14 -12 Z", hat === C.red ? C.firB : C.red),
    el("rect", { x: -14, y: -20, width: 28, height: 5, fill: C.ink }), el("rect", { x: -3, y: -21, width: 6, height: 7, rx: 1, fill: C.yellow }),
    el("circle", { cx: 0, cy: -52, r: 17, fill: C.skin }),
    P("M -16 -54 L -27 -62 L -15 -46 Z M 16 -54 L 27 -62 L 15 -46 Z", C.skin2),
    P("M -18 -56 Q -16 -76 2 -78 L 26 -96 Q 18 -74 18 -56 Z", hat),
    el("circle", { cx: 26, cy: -96, r: 5, fill: C.snow }),
    el("rect", { x: -19, y: -60, width: 38, height: 8, rx: 4, fill: C.snow }),
    el("circle", { cx: -6, cy: -48, r: 2.3, fill: C.ink }), el("circle", { cx: 6, cy: -48, r: 2.3, fill: C.ink }),
    el("circle", { cx: -10, cy: -43, r: 3, fill: C.cheek, opacity: 0.7 }), el("circle", { cx: 10, cy: -43, r: 3, fill: C.cheek, opacity: 0.7 }),
    P("M -4 -41 Q 0 -37 4 -41", "none", { stroke: C.ink, "stroke-width": 1.8, "stroke-linecap": "round" })
  ]);
}

export function penguin(x, y, s = 1) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("ellipse", { cx: 0, cy: 18, rx: 14, ry: 3.5, fill: C.snow3, opacity: 0.6 }),
    P("M -15 8 Q -18 -26 0 -28 Q 18 -26 15 8 Q 12 18 0 18 Q -12 18 -15 8 Z", "#2c3450"),
    P("M -9 8 Q -11 -14 0 -16 Q 11 -14 9 8 Q 7 15 0 15 Q -7 15 -9 8 Z", C.snow),
    P("M -15 -4 Q -24 4 -20 12 Q -14 4 -13 -2 Z", "#2c3450"), P("M 15 -4 Q 24 4 20 12 Q 14 4 13 -2 Z", "#2c3450"),
    el("circle", { cx: -5, cy: -18, r: 2.2, fill: C.ink }), el("circle", { cx: 5, cy: -18, r: 2.2, fill: C.ink }),
    el("circle", { cx: -4.3, cy: -18.8, r: 0.8, fill: "#fff" }), el("circle", { cx: 5.7, cy: -18.8, r: 0.8, fill: "#fff" }),
    P("M -4 -13 L 0 -9 L 4 -13 Z", C.orange),
    P("M -10 17 h 8 l -2 3 h -6 Z M 2 17 h 8 l -2 3 h -6 Z", C.orange),
    P("M -14 -24 Q -12 -42 6 -40 L 20 -48 Q 16 -34 14 -24 Z", C.firB), el("circle", { cx: 20, cy: -48, r: 3.5, fill: C.snow }),
    el("rect", { x: -15, y: -27, width: 30, height: 6, rx: 3, fill: C.snow }),
    P("M -12 -6 Q 0 0 12 -6 L 12 -2 Q 0 4 -12 -2 Z", C.red)
  ]);
}

export function reindeer(x, y, s = 1) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("ellipse", { cx: 0, cy: 18, rx: 16, ry: 3.5, fill: C.snow3, opacity: 0.6 }),
    el("rect", { x: -10, y: 4, width: 6, height: 14, rx: 3, fill: "#8a5333" }), el("rect", { x: 4, y: 4, width: 6, height: 14, rx: 3, fill: "#8a5333" }),
    el("ellipse", { cx: 0, cy: 2, rx: 15, ry: 12, fill: "#b8734a" }),
    el("ellipse", { cx: 0, cy: 6, rx: 9, ry: 7, fill: "#e8c39e" }),
    P("M -8 -26 Q -16 -38 -12 -46 M -12 -38 L -20 -42 M 8 -26 Q 16 -38 12 -46 M 12 -38 L 20 -42", "none", { stroke: "#7a4728", "stroke-width": 3, "stroke-linecap": "round" }),
    el("ellipse", { cx: -13, cy: -22, rx: 5, ry: 3, fill: "#b8734a", transform: "rotate(-25 -13 -22)" }), el("ellipse", { cx: 13, cy: -22, rx: 5, ry: 3, fill: "#b8734a", transform: "rotate(25 13 -22)" }),
    el("ellipse", { cx: 0, cy: -16, rx: 11, ry: 12, fill: "#b8734a" }),
    el("ellipse", { cx: 0, cy: -9, rx: 7, ry: 5, fill: "#e8c39e" }),
    el("circle", { cx: 0, cy: -11, r: 4, fill: C.red }), el("circle", { cx: -1.2, cy: -12.2, r: 1.2, fill: "#fff", opacity: 0.8 }),
    el("circle", { cx: -5, cy: -19, r: 2, fill: C.ink }), el("circle", { cx: 5, cy: -19, r: 2, fill: C.ink }),
    P("M -10 -6 Q 0 0 10 -6", "none", { stroke: C.red, "stroke-width": 3.5, "stroke-linecap": "round" }),
    el("circle", { cx: 0, cy: -2, r: 3, fill: C.yellow, stroke: C.gold2 })
  ]);
}

export function krampusling(x, y, s = 1) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})` }, [
    el("ellipse", { cx: 0, cy: 0, rx: 15, ry: 4, fill: C.snow2 }),
    el("rect", { x: -9, y: -14, width: 7, height: 14, rx: 3, fill: "#3a2230" }), el("rect", { x: 2, y: -14, width: 7, height: 14, rx: 3, fill: "#3a2230" }),
    P("M -15 -10 Q -16 -38 0 -40 Q 16 -38 15 -10 Z", "#6a3550"),
    P("M -15 -14 l 4 6 4 -6 4 6 4 -6 4 6 4 -6 1 6 H -15 Z", "#4e2440"),
    el("circle", { cx: 0, cy: -52, r: 17, fill: "#8a4566" }),
    P("M -11 -64 Q -26 -74 -22 -90 Q -18 -76 -6 -68 Z", "#f1e3c8"), P("M 11 -64 Q 26 -74 22 -90 Q 18 -76 6 -68 Z", "#f1e3c8"),
    el("ellipse", { cx: -6, cy: -54, rx: 4, ry: 4.5, fill: C.yellow }), el("ellipse", { cx: 6, cy: -54, rx: 4, ry: 4.5, fill: C.yellow }),
    el("circle", { cx: -5.5, cy: -54, r: 1.8, fill: C.ink }), el("circle", { cx: 6.5, cy: -54, r: 1.8, fill: C.ink }),
    P("M -7 -44 Q 0 -38 7 -44 L 4 -42 L 2 -46 L 0 -42 L -2 -46 L -4 -42 Z", "#fff"),
    P("M -2 -40 Q 0 -30 4 -32 Q 2 -38 2 -40 Z", C.pink),
    el("circle", { cx: -12, cy: -46, r: 3, fill: C.pink, opacity: 0.6 }), el("circle", { cx: 12, cy: -46, r: 3, fill: C.pink, opacity: 0.6 })
  ]);
}

export function pip(scale = 1) {
  return el("g", { transform: `scale(${scale}) translate(0 50)` }, [elf(0, 0, 1, C.red, true)]);
}

export function krampus(scale = 1) {
  return el("g", { transform: `scale(${scale})` }, [
    P("M -34 92 Q -40 30 0 22 Q 40 30 34 92 Z", "#5a2c48"),
    P("M -34 92 l 6 -12 6 12 6 -12 6 12 6 -12 6 12 6 -12 6 12 6 -12 6 12 Z", "#41203a"),
    el("circle", { cx: 0, cy: 6, r: 26, fill: "#7d3d5f" }),
    P("M -16 -12 Q -46 -24 -38 -60 Q -30 -34 -8 -24 Z", "#f1e3c8"), P("M 16 -12 Q 46 -24 38 -60 Q 30 -34 8 -24 Z", "#f1e3c8"),
    P("M -40 -52 l 6 4 M -36 -40 l 6 3 M 40 -52 l -6 4 M 36 -40 l -6 3", "none", { stroke: "#d8c6a6", "stroke-width": 2 }),
    el("ellipse", { cx: -9, cy: 2, rx: 6, ry: 7, fill: C.yellow }), el("ellipse", { cx: 9, cy: 2, rx: 6, ry: 7, fill: C.yellow }),
    el("circle", { cx: -8, cy: 3, r: 2.6, fill: C.ink }), el("circle", { cx: 10, cy: 3, r: 2.6, fill: C.ink }),
    P("M -14 -6 l 10 4 M 14 -6 l -10 4", "none", { stroke: C.ink, "stroke-width": 2.5, "stroke-linecap": "round" }),
    P("M -12 14 Q 0 24 12 14 L 8 17 L 6 13 L 3 18 L 0 13 L -3 18 L -6 13 L -8 17 Z", "#fff"),
    P("M -3 20 Q -2 40 6 38 Q 4 28 4 20 Z", C.pink),
    el("circle", { cx: -18, cy: 14, r: 4, fill: C.pink, opacity: 0.5 }), el("circle", { cx: 18, cy: 14, r: 4, fill: C.pink, opacity: 0.5 })
  ]);
}

export function bellIcon(x, y, s = 1, lit = true) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})`, class: "bell-icon" + (lit ? " lit" : "") }, [
    P("M -10 9 Q -10 -7 0 -9 Q 10 -7 10 9 L 13 12 H -13 Z", lit ? C.yellow : "rgba(255,255,255,0.6)", { stroke: lit ? C.gold2 : "#7fb3cc", "stroke-width": 1.8, "stroke-dasharray": lit ? null : "3 2.5" }),
    el("circle", { cx: 0, cy: 14, r: 2.6, fill: lit ? C.gold2 : "#7fb3cc" }),
    lit ? P("M -5 -2 Q -4 -6 -1 -7", "none", { stroke: "#fff", "stroke-width": 2, "stroke-linecap": "round" }) : null
  ]);
}

/* ------------------------------------------------------------------ the village */

export const PLACES = [
  { id: "hangar", draw: hangar, at: [230, 790], sign: [230, 842], num: "IV", col: C.red },
  { id: "tree", draw: townTree, at: [545, 730], sign: [545, 786], num: "I", col: C.firA },
  { id: "kitchen", draw: cottage, at: [820, 745], sign: [820, 796], num: "II", col: C.orange2 },
  { id: "rooftops", draw: rooftops, at: [960, 835], sign: [1150, 878], num: "VI", col: C.blue2 },
  { id: "pond", draw: pond, at: [1120, 545], sign: [1120, 622], num: "V", col: C.teal2 },
  { id: "field", draw: forts, at: [1430, 690], sign: [1430, 742], num: "VII", col: C.navy },
  { id: "belfry", draw: belfry, at: [1320, 455], sign: [1320, 500], num: "III", col: C.purple2 },
  { id: "observatory", draw: observatory, at: [1505, 290], sign: [1468, 336], num: "★", col: C.gold2 }
];

const PATH = "M 300 860 Q 420 830 560 830 Q 720 830 870 845 Q 1000 860 1090 820 Q 1200 770 1300 760 Q 1400 760 1350 640 Q 1300 560 1180 560 Q 1150 520 1250 520 Q 1330 520 1380 470 Q 1440 400 1500 360";

export function village(names, onOpen, opts = {}) {
  const sealed = opts.sealed || new Set(), bells = opts.bells || 0;
  const W = 1600, H = 960;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "village", role: "group", "aria-label": "Map of the North Pole village" });
  svg.appendChild(el("defs", {}, [
    el("linearGradient", { id: "vsky", x1: 0, y1: 0, x2: 0, y2: 1 }, [
      el("stop", { offset: 0, "stop-color": C.sky0 }), el("stop", { offset: 0.6, "stop-color": C.sky1 }), el("stop", { offset: 1, "stop-color": C.sky2 })
    ]),
    el("path", { id: "vpath", d: PATH })
  ]));
  svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#vsky)" }));
  svg.appendChild(el("circle", { cx: 220, cy: 150, r: 120, fill: "#fff8d6", opacity: 0.35 }));
  svg.appendChild(el("circle", { cx: 220, cy: 150, r: 58, fill: "#fff6c4" }));
  svg.appendChild(cloud(520, 120, 1.1)); svg.appendChild(cloud(980, 80, 0.8)); svg.appendChild(cloud(1300, 170, 1)); svg.appendChild(cloud(120, 330, 0.7));
  svg.appendChild(P("M -20 470 L 160 280 L 300 400 L 460 230 L 640 420 L 800 300 L 960 440 L 1120 270 L 1300 360 L 1460 210 L 1640 400 V 960 H -20 Z", "#bfe8f6"));
  svg.appendChild(P("M 460 230 L 420 272 Q 440 262 452 280 Q 468 262 490 270 Z M 1120 270 L 1084 308 Q 1100 300 1112 314 Q 1126 300 1150 304 Z M 1460 210 L 1420 252 Q 1440 244 1452 262 Q 1468 246 1494 250 Z M 160 280 L 128 314 Q 144 306 154 320 Q 168 306 190 312 Z M 800 300 L 770 332 Q 784 326 794 338 Q 808 326 830 330 Z", C.snow));
  svg.appendChild(P("M -20 560 Q 200 470 440 520 Q 700 580 940 500 Q 1180 420 1400 430 Q 1520 380 1640 330 V 960 H -20 Z", C.snow1));
  svg.appendChild(P("M -20 660 Q 300 600 620 650 Q 940 700 1220 620 Q 1440 560 1640 580 V 960 H -20 Z", C.snow));
  svg.appendChild(P("M -20 660 Q 300 600 620 650 Q 940 700 1220 620 Q 1440 560 1640 580 L 1640 596 Q 1440 576 1220 636 Q 940 716 620 666 Q 300 616 -20 676 Z", C.snow1));
  svg.appendChild(el("use", { href: "#vpath", stroke: C.snow2, "stroke-width": 34, fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(el("use", { href: "#vpath", stroke: "#eef8fc", "stroke-width": 24, fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(el("use", { href: "#vpath", stroke: C.snow2, "stroke-width": 4, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "3 16" }));
  [[60, 560, 0.9], [130, 590, 1.1], [360, 560, 0.8], [700, 610, 0.7], [740, 630, 0.9], [1180, 470, 0.6], [1580, 560, 1], [1500, 600, 0.8], [1570, 900, 1.2], [760, 900, 1.1], [430, 910, 1.1]].forEach(([x, y, s]) => svg.appendChild(fir(x, y, s)));

  const groups = {};
  for (const p of [...PLACES].sort((a, b) => a.at[1] - b.at[1])) {
    const g = el("g", { class: "place", "data-id": p.id, tabindex: 0, role: "link", "aria-label": names[p.id] });
    g.appendChild(el("g", { class: "lift" }, [p.draw(p.at[0], p.at[1])]));
    groups[p.id] = g;
    svg.appendChild(g);
  }
  // elves strolling along the path
  [[0, C.red, 38], [-13, C.firB, 46], [-27, C.purple, 52]].forEach(([begin, hat, dur]) => {
    const walker = el("g", { class: "walker" }, [el("g", { transform: "translate(0 6)" }, [elf(0, 0, 0.55, hat)])]);
    walker.appendChild(el("animateMotion", { dur: dur + "s", repeatCount: "indefinite", begin: begin + "s" }, [el("mpath", { href: "#vpath" })]));
    svg.appendChild(walker);
  });
  svg.appendChild(el("g", { transform: "translate(392 846)", class: "pip-map" }, [elf(0, 0, 1.1, C.red)]));
  svg.appendChild(el("g", { transform: "translate(1226 470)", class: "krampus-map" }, [krampus(0.8)]));
  svg.appendChild(fir(1220, 520, 0.9));
  // signs on top of everything, so no building hides one
  for (const p of PLACES) {
    const g = groups[p.id];
    const [sx, sy] = p.sign;
    const label = names[p.id];
    const w = Math.max(150, label.length * 9 + 66);
    const sign = el("g", { class: "sign" }, [
      el("rect", { x: sx - w / 2, y: sy - 15, width: w, height: 38, rx: 19, fill: "#000", opacity: 0.1 }),
      el("rect", { x: sx - w / 2, y: sy - 19, width: w, height: 38, rx: 19, fill: "#fff", class: "sign-pill" }),
      el("circle", { cx: sx - w / 2 + 20, cy: sy, r: 14, fill: p.col }),
      el("text", { x: sx - w / 2 + 20, y: sy + 5, class: "sign-num", text: p.num }),
      el("text", { x: sx - w / 2 + 42, y: sy + 6, class: "sign-text", text: label })
    ]);
    if (p.id !== "observatory") sign.appendChild(el("g", { class: "place-bell" }, [bellIcon(sx + w / 2 + 18, sy - 2, 1.15, sealed.has(p.id))]));
    else sign.appendChild(el("g", { class: "lock" }, [el("rect", { x: sx + w / 2 + 6, y: sy - 8, width: 22, height: 18, rx: 4, fill: C.navy }), el("path", { d: `M ${sx + w / 2 + 11} ${sy - 8} v -5 a 6 6 0 0 1 12 0 v 5`, stroke: C.navy, "stroke-width": 3, fill: "none" })]));
    const signWrap = el("g", { class: "place sign-only", "data-id": p.id, "aria-hidden": "true" }, [sign]);
    signWrap.addEventListener("mouseenter", () => g.classList.add("hover"));
    signWrap.addEventListener("mouseleave", () => g.classList.remove("hover"));
    signWrap.addEventListener("click", () => onOpen(p.id));
    g.addEventListener("click", () => onOpen(p.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(p.id); } });
    g.signEl = signWrap;
    svg.appendChild(signWrap);
  }
  svg.appendChild(el("g", { class: "sleigh-map", transform: "translate(30 872)" }, [
    shadow(50, 22, 60, 6),
    P("M 0 0 Q 6 -38 50 -36 L 82 -36 Q 104 -36 98 -12 L 92 6 H 8 Z", C.red),
    P("M 18 -20 H 84", "none", { stroke: C.gold, "stroke-width": 4, "stroke-linecap": "round" }),
    P("M -6 16 H 98 Q 116 16 112 -4", "none", { stroke: C.gold2, "stroke-width": 5, "stroke-linecap": "round" }),
    P("M 26 6 V 16 M 76 6 V 16", "none", { stroke: C.gold2, "stroke-width": 4 }),
    P("M 40 -36 Q 30 -60 52 -64 Q 72 -60 64 -36 Z", C.purple),
    el("g", { class: "sleigh-bells" }, Array.from({ length: 7 }, (_, i) => bellIcon(12 + i * 12, -46, 0.5, i < bells)))
  ]));
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const snowG = el("g", { class: "snowfall", "aria-hidden": "true" });
  for (let i = 0; i < 90; i++) snowG.appendChild(el("circle", { cx: rand() * W, cy: rand() * H, r: rand() * 3 + 1.2, fill: "#fff", opacity: 0.9, style: `animation-delay:${(-rand() * 14).toFixed(2)}s;animation-duration:${(9 + rand() * 9).toFixed(2)}s` }));
  svg.appendChild(snowG);
  return { svg, groups };
}

/* the scene at the top of each setting's page */
export const THEME = {
  tree: { bg: "#1f9f86", bg2: "#62d3b3" },
  kitchen: { bg: "#ff8a2a", bg2: "#ffcf86" },
  belfry: { bg: "#6a4fd6", bg2: "#a892f3" },
  hangar: { bg: "#e5443a", bg2: "#ff9677" },
  pond: { bg: "#1ea4d4", bg2: "#90e1f5" },
  rooftops: { bg: "#283676", bg2: "#5b6bc6" },
  field: { bg: "#3a7fe0", bg2: "#a3ccff" },
  observatory: { bg: "#1e2852", bg2: "#4b5aa8" }
};

export function scene(id) {
  const t = THEME[id];
  const W = 1200, H = 320;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "scene", preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true" });
  svg.appendChild(el("defs", {}, [el("linearGradient", { id: "sg-" + id, x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": t.bg }), el("stop", { offset: 1, "stop-color": t.bg2 })])]));
  svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#sg-${id})` }));
  let seed = id.length * 97 + 3;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) svg.appendChild(el("circle", { cx: rand() * W, cy: rand() * H * 0.8, r: 1.5 + rand() * 3, fill: "#fff", opacity: 0.25 + rand() * 0.4 }));
  svg.appendChild(P(`M 0 ${H - 64} Q ${W * 0.25} ${H - 100} ${W * 0.5} ${H - 74} Q ${W * 0.75} ${H - 48} ${W} ${H - 84} V ${H} H 0 Z`, C.snow1));
  svg.appendChild(P(`M 0 ${H - 34} Q ${W * 0.3} ${H - 64} ${W * 0.6} ${H - 38} Q ${W * 0.85} ${H - 20} ${W} ${H - 44} V ${H} H 0 Z`, C.snow));
  [[90, H - 40, 1.1], [180, H - 30, 0.8], [1040, H - 36, 1.2], [1130, H - 26, 0.9]].forEach(([x, y, s]) => svg.appendChild(fir(x, y, s)));
  const p = PLACES.find((q) => q.id === id);
  const fit = { hangar: [600, 296, 0.95], tree: [600, 298, 0.86], kitchen: [600, 302, 1.05], rooftops: [405, 304, 1.02], pond: [600, 282, 1.3], field: [600, 290, 1.35], belfry: [600, 306, 0.66], observatory: [600, 298, 1.2] }[id];
  svg.appendChild(el("g", { transform: `translate(${fit[0]} ${fit[1]}) scale(${fit[2]})` }, [p.draw(0, 0)]));
  if (id !== "observatory") svg.appendChild(el("g", { transform: "translate(830 300)" }, [elf(0, 0, 0.9, C.red)]));
  return svg;
}

export function vignette(id) { return scene(id); }

export { hangar, townTree, cottage, rooftops as houseRow, pond as pondArt, forts, belfry, observatory, gableCap, flatCap, win, wreath, lampPost, stringLights, cloud, shadow };
