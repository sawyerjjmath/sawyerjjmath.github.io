/* Original illustrations for The Night Before: the village map and small scene vignettes. */
import { el } from "./svg.js";

const C = {
  sky0: "#16304d", sky1: "#2b5577", sky2: "#5f88a6", snow: "#f4f7fa", snow2: "#dfe9f1", shade: "#c5d6e4",
  red: "#c8463d", red2: "#a8322c", green: "#2f7a55", green2: "#245f43", gold: "#e6b84a", wood: "#8a5a3c", wood2: "#5b3d23",
  win: "#f3d27a", dark: "#2a3a4c", stone: "#9aa7b4"
};

function windowEl(x, y, w, h) {
  return el("rect", { x, y, width: w, height: h, rx: 2, class: "win", fill: C.dark });
}

function snowRoof(d) { return el("path", { d, fill: C.snow, stroke: C.snow2, "stroke-width": 2 }); }

/* ------------------------------------------------------------------ buildings */

function hangar(x, y) {
  return el("g", { transform: `translate(${x} ${y})` }, [
    el("path", { d: "M0 120 V 40 L 90 0 L 180 40 V 120 Z", fill: C.red2 }),
    snowRoof("M-12 46 L 90 -8 L 192 46 L 182 52 L 90 6 L -2 52 Z"),
    el("path", { d: "M45 120 V 62 Q 90 40 135 62 V 120 Z", fill: "#3b2a20" }),
    el("path", { d: "M58 112 Q 70 92 104 96 L 128 96 Q 140 96 136 108 Z", fill: C.red }),
    el("path", { d: "M54 118 H 138 Q 146 118 144 110", stroke: C.gold, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }),
    windowEl(14, 66, 20, 22), windowEl(146, 66, 20, 22),
    el("path", { d: "M-6 120 H 186 Q 200 128 186 132 H -6 Z", fill: C.snow })
  ]);
}

function townTree(x, y) {
  const tiers = [[0, 150, 70], [30, 120, 56], [60, 90, 42], [88, 60, 28]];
  const kids = [el("rect", { x: -8, y: 140, width: 16, height: 22, fill: C.wood2 })];
  tiers.forEach(([dy, h, w]) => kids.push(el("path", { d: `M0 ${dy - 10} L ${w} ${dy + 60} H ${-w} Z`, fill: C.green, transform: `translate(0 ${150 - h})` })));
  // tinsel and baubles
  kids.push(el("path", { d: "M-48 132 Q 0 150 52 118 M -38 98 Q 0 112 40 86 M -26 64 Q 0 74 28 52", stroke: C.red, "stroke-width": 3, fill: "none", class: "tinsel-deco" }));
  kids.push(el("path", { d: "M-56 150 Q 0 162 60 140 M -44 116 Q 4 128 46 104", stroke: "#8fd0a8", "stroke-width": 3, fill: "none", class: "tinsel-deco" }));
  [[-30, 120], [24, 132], [-12, 92], [18, 78], [-6, 56], [36, 146], [-40, 146]].forEach(([bx, by], i) =>
    kids.push(el("circle", { cx: bx, cy: by, r: 4, fill: i % 2 ? C.gold : "#e0574b", class: "light" })));
  kids.push(el("path", { d: "M0 -20 l 5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 Z", fill: C.gold, class: "star" }));
  kids.push(el("ellipse", { cx: 0, cy: 164, rx: 90, ry: 10, fill: C.snow2 }));
  return el("g", { transform: `translate(${x} ${y})` }, kids);
}

function cottage(x, y) {
  return el("g", { transform: `translate(${x} ${y})` }, [
    el("rect", { x: 92, y: -6, width: 18, height: 40, fill: C.stone }),
    el("g", { class: "smoke" }, [el("circle", { cx: 101, cy: -16, r: 7, fill: "#e8eef3", opacity: 0.7 }), el("circle", { cx: 108, cy: -32, r: 9, fill: "#e8eef3", opacity: 0.5 }), el("circle", { cx: 100, cy: -52, r: 11, fill: "#e8eef3", opacity: 0.35 })]),
    el("rect", { x: 0, y: 50, width: 150, height: 80, fill: "#d9a066" }),
    el("path", { d: "M-14 56 L 75 0 L 164 56 Z", fill: C.red }),
    snowRoof("M-18 58 L 75 -4 L 168 58 L 160 60 L 75 8 L -10 60 Z"),
    el("path", { d: "M60 130 V 92 Q 75 80 90 92 V 130 Z", fill: C.wood2 }),
    windowEl(16, 78, 30, 26), windowEl(104, 78, 30, 26),
    el("path", { d: "M10 76 H 52 M 98 76 H 140", stroke: C.snow, "stroke-width": 5, "stroke-linecap": "round" }),
    el("circle", { cx: 75, cy: 38, r: 10, fill: C.green2, stroke: C.gold, "stroke-width": 2 }),
    el("path", { d: "M-10 130 H 160 Q 170 136 160 140 H -10 Z", fill: C.snow })
  ]);
}

function rooftops(x, y) {
  const house = (dx, w, h, col) => el("g", { transform: `translate(${dx} ${-h})` }, [
    el("rect", { x: 0, y: 30, width: w, height: h - 30 + 60, fill: col }),
    el("path", { d: `M-8 34 L ${w / 2} 0 L ${w + 8} 34 Z`, fill: C.snow, stroke: C.snow2 }),
    windowEl(10, 48, 16, 16), windowEl(w - 26, 48, 16, 16)
  ]);
  const bulbs = [];
  for (let i = 0; i < 14; i++) {
    const bx = 6 + i * 22, by = -36 + (i % 4 === 1 || i % 4 === 2 ? -16 : 0) + Math.sin(i) * 4;
    bulbs.push(el("ellipse", { cx: bx, cy: by, rx: 3.5, ry: 5, fill: i % 2 ? "#e0574b" : "#3fae74", class: "light" }));
  }
  return el("g", { transform: `translate(${x} ${y})` }, [
    house(0, 80, 70, "#7c8fb0"), house(92, 70, 90, "#b07c6b"), house(176, 70, 64, "#8fae8a"), house(256, 64, 84, "#c09a5b"),
    el("path", { d: "M0 -36 Q 40 -20 80 -52 Q 120 -26 160 -66 Q 200 -30 240 -46 Q 280 -24 320 -60", stroke: "#1f2b38", "stroke-width": 1.5, fill: "none" }),
    ...bulbs,
    el("path", { d: "M-12 60 H 334 Q 344 66 334 70 H -12 Z", fill: C.snow })
  ]);
}

function pond(x, y) {
  return el("g", { transform: `translate(${x} ${y})` }, [
    el("ellipse", { cx: 0, cy: 0, rx: 150, ry: 44, fill: "#bcd9ec", stroke: C.snow, "stroke-width": 8 }),
    el("path", { d: "M-110 -6 Q -40 -16 40 -4 Q 90 4 120 -2", stroke: "#e8f3fa", "stroke-width": 3, fill: "none" }),
    el("path", { d: "M-100 14 Q -20 20 60 12", stroke: "#e8f3fa", "stroke-width": 2, fill: "none" }),
    el("g", { transform: "translate(-60 -4) scale(0.9)" }, [el("ellipse", { cx: 0, cy: 0, rx: 9, ry: 12, fill: "#1f2b38" }), el("ellipse", { cx: 2, cy: 3, rx: 6, ry: 8, fill: C.snow }), el("path", { d: "M-6 -9 Q 0 -18 6 -9 Z", fill: C.green })]),
    el("g", { transform: "translate(50 2) scale(0.9)" }, [el("ellipse", { cx: 0, cy: 2, rx: 11, ry: 9, fill: C.wood }), el("circle", { cx: -6, cy: -8, r: 6, fill: C.wood }), el("circle", { cx: -11, cy: -7, r: 2.4, fill: C.red }), el("path", { d: "M-4 -13 l 4 -8 M -9 -13 l -3 -8", stroke: C.wood2, "stroke-width": 2 })]),
    el("path", { d: "M-150 30 Q -60 60 40 44 Q 120 40 150 26", stroke: C.snow, "stroke-width": 10, fill: "none" })
  ]);
}

function forts(x, y) {
  const fort = (dx, w) => el("path", { d: `M${dx} 40 V 6 h 10 v -10 h 10 v 10 h 10 v -10 h 10 v 10 h ${w - 40} V 40 Z`, fill: C.snow, stroke: C.shade, "stroke-width": 2 });
  return el("g", { transform: `translate(${x} ${y})` }, [
    fort(0, 70), fort(150, 70),
    el("circle", { cx: 104, cy: 18, r: 7, fill: C.snow, stroke: C.shade, class: "snowball" }),
    el("g", { transform: "translate(84 22) scale(0.8)" }, [el("circle", { r: 9, fill: "#f2c9a0" }), el("path", { d: "M-10 -3 Q 0 -9 10 -3 L 3 -22 Z", fill: C.green })]),
    el("g", { transform: "translate(128 24) scale(0.8)" }, [el("circle", { r: 9, fill: "#7a3b2e" }), el("path", { d: "M-6 -6 Q -11 -16 -5 -19 M 6 -6 Q 11 -16 5 -19", stroke: "#e8dcc6", "stroke-width": 3, fill: "none" })]),
    el("path", { d: "M-12 40 H 236 Q 246 46 236 50 H -12 Z", fill: C.snow })
  ]);
}

function belfry(x, y) {
  return el("g", { transform: `translate(${x} ${y})` }, [
    el("rect", { x: 0, y: 60, width: 70, height: 170, fill: "#b9b2a6" }),
    el("path", { d: "M-10 66 L 35 -10 L 80 66 Z", fill: C.green2 }),
    snowRoof("M-14 68 L 35 -14 L 84 68 L 76 70 L 35 0 L -6 70 Z"),
    el("path", { d: "M35 -14 V -44", stroke: C.gold, "stroke-width": 3 }), el("path", { d: "M35 -50 l 4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z", fill: C.gold }),
    el("rect", { x: 12, y: 80, width: 46, height: 52, rx: 20, fill: C.dark, class: "win" }),
    el("path", { d: "M24 118 Q 24 96 35 94 Q 46 96 46 118 Z", fill: C.gold, class: "bell-swing" }),
    windowEl(24, 160, 22, 30),
    el("path", { d: "M-12 230 H 82 Q 92 236 82 240 H -12 Z", fill: C.snow })
  ]);
}

function observatory(x, y) {
  return el("g", { transform: `translate(${x} ${y})` }, [
    el("rect", { x: 0, y: 50, width: 110, height: 70, fill: "#9db0c4" }),
    el("path", { d: "M-6 52 A 61 52 0 0 1 116 52 Z", fill: "#dfe7ee", stroke: C.snow, "stroke-width": 3 }),
    el("path", { d: "M58 2 L 72 2 L 70 50 L 60 50 Z", fill: C.dark }),
    el("path", { d: "M62 30 L 120 -14 L 126 -6 L 70 38 Z", fill: "#5d6e80" }),
    windowEl(16, 72, 20, 24), windowEl(74, 72, 20, 24),
    el("path", { d: "M-14 120 H 124 Q 134 126 124 130 H -14 Z", fill: C.snow })
  ]);
}

function sleighShed(x, y) { return hangar(x, y); }

/* ------------------------------------------------------------------ characters */

export function pip(scale = 1) {
  return el("g", { transform: `scale(${scale})` }, [
    el("ellipse", { cx: 0, cy: 46, rx: 22, ry: 26, fill: C.green }),
    el("rect", { x: -22, y: 40, width: 44, height: 7, fill: C.gold }),
    el("circle", { cx: 0, cy: 6, r: 20, fill: "#f2c9a0" }),
    el("path", { d: "M-22 -2 L -36 -14 L -20 -8 Z M 22 -2 L 36 -14 L 20 -8 Z", fill: "#f2c9a0" }),
    el("path", { d: "M-22 -2 Q 0 -16 22 -2 L 10 -44 Z", fill: C.red }),
    el("rect", { x: -23, y: -6, width: 46, height: 7, rx: 3, fill: C.snow }),
    el("circle", { cx: 10, cy: -46, r: 5, fill: C.snow }),
    el("circle", { cx: -7, cy: 6, r: 2.4, fill: "#1f1a14" }), el("circle", { cx: 7, cy: 6, r: 2.4, fill: "#1f1a14" }),
    el("path", { d: "M-6 15 Q 0 20 6 15", stroke: "#1f1a14", "stroke-width": 2, fill: "none", "stroke-linecap": "round" }),
    el("circle", { cx: -13, cy: 12, r: 3, fill: "#f0a08a", opacity: 0.7 }), el("circle", { cx: 13, cy: 12, r: 3, fill: "#f0a08a", opacity: 0.7 })
  ]);
}

export function krampus(scale = 1) {
  return el("g", { transform: `scale(${scale})` }, [
    el("path", { d: "M-30 90 Q -34 30 0 24 Q 34 30 30 90 Z", fill: "#4a2a22" }),
    el("path", { d: "M-30 90 Q -20 60 0 60 Q 20 60 30 90 Z", fill: "#6b3a2e" }),
    el("circle", { cx: 0, cy: 6, r: 22, fill: "#7a3b2e" }),
    el("path", { d: "M-14 -10 Q -34 -30 -22 -50 Q -24 -30 -8 -16 Z M 14 -10 Q 34 -30 22 -50 Q 24 -30 8 -16 Z", fill: "#e8dcc6" }),
    el("circle", { cx: -8, cy: 2, r: 4, fill: C.gold }), el("circle", { cx: 8, cy: 2, r: 4, fill: C.gold }),
    el("circle", { cx: -8, cy: 2, r: 1.5, fill: "#1f1a14" }), el("circle", { cx: 8, cy: 2, r: 1.5, fill: "#1f1a14" }),
    el("path", { d: "M-10 14 Q 0 22 10 14", stroke: "#1f1a14", "stroke-width": 2, fill: "none" }),
    el("path", { d: "M-2 16 L 0 34 L 4 18", fill: "#c8463d" }),
    el("path", { d: "M-18 26 Q 0 40 18 26 L 10 46 Q 0 52 -10 46 Z", fill: "#3a2018" })
  ]);
}

export function bellIcon(x, y, s = 1, lit = true) {
  return el("g", { transform: `translate(${x} ${y}) scale(${s})`, class: "bell-icon" + (lit ? " lit" : "") }, [
    el("path", { d: "M-10 10 Q -10 -6 0 -8 Q 10 -6 10 10 L 13 13 H -13 Z", fill: lit ? C.gold : "none", stroke: lit ? "#b88a2a" : "#9fb3c6", "stroke-width": 1.8, "stroke-dasharray": lit ? null : "3 3" }),
    el("circle", { cx: 0, cy: 15, r: 2.6, fill: lit ? "#b88a2a" : "#9fb3c6" })
  ]);
}

/* ------------------------------------------------------------------ the village */

export const PLACES = [
  { id: "hangar", x: 60, y: 520, w: 200, h: 140, draw: hangar, sign: [160, 690] },
  { id: "tree", x: 420, y: 420, w: 180, h: 200, draw: townTree, sign: [420, 640], anchor: "center" },
  { id: "kitchen", x: 600, y: 470, w: 170, h: 150, draw: cottage, sign: [680, 640] },
  { id: "rooftops", x: 830, y: 560, w: 330, h: 150, draw: rooftops, sign: [990, 660] },
  { id: "pond", x: 1050, y: 380, w: 300, h: 100, draw: pond, sign: [1050, 455], anchor: "center" },
  { id: "field", x: 1210, y: 540, w: 240, h: 60, draw: forts, sign: [1330, 630] },
  { id: "belfry", x: 1290, y: 170, w: 90, h: 240, draw: belfry, sign: [1330, 430] },
  { id: "observatory", x: 1430, y: 100, w: 130, h: 130, draw: observatory, sign: [1490, 250] }
];

export function village(names, onOpen) {
  const W = 1600, H = 760;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "village", role: "group", "aria-label": "Map of the North Pole village" });
  const defs = el("defs", {}, [
    el("linearGradient", { id: "sky", x1: 0, y1: 0, x2: 0, y2: 1 }, [
      el("stop", { offset: "0", "stop-color": C.sky0 }), el("stop", { offset: "0.55", "stop-color": C.sky1 }), el("stop", { offset: "1", "stop-color": C.sky2 })
    ]),
    el("radialGradient", { id: "moonglow" }, [el("stop", { offset: "0", "stop-color": "#fff6d6", "stop-opacity": 0.55 }), el("stop", { offset: "1", "stop-color": "#fff6d6", "stop-opacity": 0 })]),
    el("radialGradient", { id: "lamp" }, [el("stop", { offset: "0", "stop-color": "#f3d27a", "stop-opacity": 0.75 }), el("stop", { offset: "1", "stop-color": "#f3d27a", "stop-opacity": 0 })])
  ]);
  svg.appendChild(defs);
  svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#sky)" }));
  // stars (fixed pattern, so the picture is the same for everyone)
  let s = 7;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) svg.appendChild(el("circle", { cx: rand() * W, cy: rand() * 300, r: rand() * 1.4 + 0.4, fill: "#fff", opacity: 0.3 + rand() * 0.6, class: i % 7 === 0 ? "twinkle" : null }));
  svg.appendChild(el("circle", { cx: 1180, cy: 110, r: 90, fill: "url(#moonglow)" }));
  svg.appendChild(el("circle", { cx: 1180, cy: 110, r: 34, fill: "#fbf3d5" }));
  svg.appendChild(el("circle", { cx: 1194, cy: 100, r: 30, fill: C.sky0, opacity: 0.0 }));
  // mountains and hills
  svg.appendChild(el("path", { d: "M0 330 L 140 220 L 260 300 L 420 180 L 560 290 L 700 210 L 880 320 L 1040 230 L 1200 300 L 1340 150 L 1600 300 V 760 H 0 Z", fill: "#7d9bb5", opacity: 0.6 }));
  svg.appendChild(el("path", { d: "M380 202 L 420 180 L 452 206 L 430 200 Z M 1300 180 L 1340 150 L 1380 182 L 1350 172 Z", fill: C.snow, opacity: 0.8 }));
  svg.appendChild(el("path", { d: "M0 420 Q 200 340 420 400 Q 640 450 860 380 Q 1080 320 1260 300 Q 1420 250 1600 200 V 760 H 0 Z", fill: C.snow2 }));
  svg.appendChild(el("path", { d: "M0 520 Q 300 460 600 520 Q 900 580 1200 500 Q 1400 450 1600 470 V 760 H 0 Z", fill: C.snow }));
  // the winding path
  svg.appendChild(el("path", { d: "M150 700 Q 300 640 420 640 Q 560 640 690 650 Q 820 660 990 700 Q 1150 720 1250 640 Q 1320 590 1200 470 Q 1120 420 1250 430 Q 1330 440 1335 420 Q 1380 330 1460 250", stroke: "#e7d9c0", "stroke-width": 18, fill: "none", "stroke-linecap": "round", opacity: 0.85 }));
  svg.appendChild(el("path", { d: "M150 700 Q 300 640 420 640 Q 560 640 690 650 Q 820 660 990 700 Q 1150 720 1250 640 Q 1320 590 1200 470 Q 1120 420 1250 430 Q 1330 440 1335 420 Q 1380 330 1460 250", stroke: "#cdb894", "stroke-width": 2, "stroke-dasharray": "2 14", fill: "none", "stroke-linecap": "round" }));
  // little fir trees for depth
  const fir = (x, y, k) => el("path", { d: `M${x} ${y - 40 * k} L ${x + 16 * k} ${y} H ${x - 16 * k} Z`, fill: C.green2, opacity: 0.9 });
  [[40, 440, 1], [90, 450, 0.8], [300, 420, 0.9], [760, 420, 0.8], [800, 430, 1], [1500, 420, 1], [1560, 440, 0.8], [1120, 330, 0.7], [1420, 330, 0.8], [560, 700, 1.2], [1540, 720, 1.3]].forEach(([x, y, k]) => svg.appendChild(fir(x, y, k)));

  const groups = {};
  for (const p of PLACES) {
    const inner = p.draw(p.anchor === "center" ? p.x : p.x, p.y);
    const g = el("g", { class: "place", "data-id": p.id, tabindex: 0, role: "link", "aria-label": names[p.id] }, [
      el("ellipse", { cx: p.anchor === "center" ? p.x : p.x + p.w / 2, cy: p.y + p.h / 2, rx: p.w * 0.7, ry: p.h * 0.7, fill: "url(#lamp)", class: "halo" }),
      inner
    ]);
    // signpost
    const [sx, sy] = p.sign;
    g.appendChild(el("g", { class: "sign" }, [
      el("rect", { x: sx - 3, y: sy - 4, width: 6, height: 26, fill: C.wood2 }),
      el("rect", { x: sx - 78, y: sy - 30, width: 156, height: 28, rx: 6, fill: "#fffdf9", stroke: C.wood, "stroke-width": 2 }),
      el("text", { x: sx, y: sy - 11, class: "sign-text", text: names[p.id] })
    ]));
    g.appendChild(el("g", { class: "place-bell" }, [bellIcon(p.sign[0] + 92, p.sign[1] - 16, 1.1, false)]));
    g.addEventListener("click", () => onOpen(p.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(p.id); } });
    groups[p.id] = g;
    svg.appendChild(g);
  }
  // Pip by the hangar, Krampus lurking behind the belfry
  svg.appendChild(el("g", { transform: "translate(300 640)", class: "pip-map" }, [pip(0.8)]));
  svg.appendChild(el("g", { transform: "translate(1240 330)", class: "krampus-map" }, [krampus(0.7)]));
  // the sleigh (rises at the end)
  svg.appendChild(el("g", { class: "sleigh-map", transform: "translate(120 640)" }, [
    el("path", { d: "M0 0 Q 10 -26 44 -24 L 70 -24 Q 84 -24 80 -8 L 76 0 Z", fill: C.red }),
    el("path", { d: "M-4 8 H 82 Q 94 8 92 -4", stroke: C.gold, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }),
    el("g", { class: "sleigh-bells" }, Array.from({ length: 7 }, (_, i) => bellIcon(8 + i * 10, -30, 0.45, false)))
  ]));
  // falling snow
  const snowG = el("g", { class: "snowfall", "aria-hidden": "true" });
  for (let i = 0; i < 70; i++) snowG.appendChild(el("circle", { cx: rand() * W, cy: rand() * H, r: rand() * 2.2 + 0.8, fill: "#fff", opacity: 0.8, style: `animation-delay:${(-rand() * 12).toFixed(2)}s;animation-duration:${(8 + rand() * 8).toFixed(2)}s` }));
  svg.appendChild(snowG);
  return { svg, groups };
}

/* small vignettes for each setting's header */
export function vignette(id) {
  const p = PLACES.find((q) => q.id === id);
  const svg = el("svg", { viewBox: "0 0 360 200", class: "vignette", "aria-hidden": "true" });
  svg.appendChild(el("rect", { x: 0, y: 0, width: 360, height: 200, rx: 14, fill: "url(#vsky)" }));
  svg.appendChild(el("defs", {}, [el("linearGradient", { id: "vsky", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": C.sky0 }), el("stop", { offset: 1, "stop-color": C.sky2 })])]));
  svg.appendChild(el("path", { d: "M0 160 Q 180 130 360 160 V 200 H 0 Z", fill: C.snow }));
  const fit = { hangar: [80, 40, 1], tree: [180, 20, 0.95], kitchen: [100, 50, 0.95], rooftops: [20, 130, 0.95], pond: [180, 140, 1], field: [60, 120, 1.1], belfry: [145, 10, 0.72], observatory: [120, 50, 1] }[id];
  const g = el("g", { transform: `translate(${fit[0]} ${fit[1]}) scale(${fit[2]})` }, [p.draw(0, 0)]);
  svg.appendChild(g);
  return svg;
}
