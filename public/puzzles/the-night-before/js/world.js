/* The village: one large panoramic world. Everything happens here. */
import { el } from "./svg.js";
import {
  C, fir, elf, penguin, reindeer, krampus, krampusling, bellIcon,
  hangar, townTree, cottage, houseRow, pondArt, forts, belfry, observatory,
  gableCap, flatCap, win, wreath, lampPost, stringLights, cloud, shadow
} from "./art.js";

const P = (d, fill, extra = {}) => el("path", { d, fill, ...extra });
const G = (x, y, kids, extra = {}) => el("g", { transform: `translate(${x} ${y})`, ...extra }, kids);
export const WORLD_W = 7200, WORLD_H = 1500;
export const VIEW_Y = 470, VIEW_H = 1030;
const GROUND = 1180;

let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ------------------------------------------------------------------ decorations */

function snowman(x, y, s = 1, scarf = C.red) {
  return G(x, y, [el("g", { transform: `scale(${s})` }, [
    shadow(0, 0, 34, 6),
    el("circle", { cx: 0, cy: -26, r: 28, fill: C.snow }), el("circle", { cx: 0, cy: -26, r: 28, fill: "none", stroke: C.snow2, "stroke-width": 2 }),
    el("circle", { cx: 0, cy: -70, r: 20, fill: C.snow }), el("circle", { cx: 0, cy: -70, r: 20, fill: "none", stroke: C.snow2, "stroke-width": 2 }),
    el("circle", { cx: 0, cy: -102, r: 15, fill: C.snow }), el("circle", { cx: 0, cy: -102, r: 15, fill: "none", stroke: C.snow2, "stroke-width": 2 }),
    P("M -14 -114 h 28 v -4 h -6 v -18 h -16 v 18 h -6 Z", C.ink),
    el("rect", { x: -8, y: -122, width: 16, height: 4, fill: C.red }),
    el("circle", { cx: -5, cy: -104, r: 2, fill: C.ink }), el("circle", { cx: 5, cy: -104, r: 2, fill: C.ink }),
    P("M 0 -100 l 14 3 -14 2 Z", C.orange),
    P("M -16 -88 Q 0 -80 16 -88 L 16 -82 Q 0 -74 -16 -82 Z", scarf), P("M 8 -84 l 6 22 -8 0 -2 -20 Z", scarf),
    el("circle", { cx: 0, cy: -66, r: 2.5, fill: C.ink }), el("circle", { cx: 0, cy: -56, r: 2.5, fill: C.ink }),
    P("M -20 -70 L -46 -86 M -40 -82 l -6 -8 M 20 -70 L 46 -90 M 40 -86 l 4 -9", "none", { stroke: C.wood3, "stroke-width": 3, "stroke-linecap": "round" })
  ])]);
}

function candyCane(x, y, h = 70) {
  return G(x, y, [
    el("path", { d: `M 0 0 V ${-h} q 0 -16 14 -16 q 14 0 14 14`, stroke: C.snow, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }),
    el("path", { d: `M 0 0 V ${-h} q 0 -16 14 -16 q 14 0 14 14`, stroke: C.red, "stroke-width": 9, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "7 7" })
  ]);
}

function fence(x, y, n, col = C.wood) {
  const kids = [el("rect", { x: 0, y: -26, width: n * 22, height: 6, rx: 3, fill: col }), el("rect", { x: 0, y: -12, width: n * 22, height: 6, rx: 3, fill: col })];
  for (let i = 0; i <= n; i++) kids.push(P(`M ${i * 22 - 4} 0 V -32 l 4 -6 4 6 V 0 Z`, col), el("ellipse", { cx: i * 22, cy: -38, rx: 6, ry: 3, fill: C.snow }));
  return G(x, y, kids);
}

function stall(x, y, roofA, roofB, goods) {
  const stripes = [];
  for (let i = 0; i < 8; i++) stripes.push(P(`M ${-80 + i * 20} -120 h 20 v 26 q -10 10 -20 0 Z`, i % 2 ? roofA : roofB));
  return G(x, y, [
    shadow(0, 0, 100, 10),
    el("rect", { x: -74, y: -96, width: 6, height: 96, fill: C.wood3 }), el("rect", { x: 68, y: -96, width: 6, height: 96, fill: C.wood3 }),
    el("rect", { x: -80, y: -44, width: 160, height: 44, rx: 4, fill: C.wood }), el("rect", { x: -80, y: -44, width: 160, height: 8, rx: 3, fill: C.wood2 }),
    ...goods,
    P("M -86 -120 L -70 -150 H 70 L 86 -120 Z", roofA), ...stripes,
    flatCap(-70, 70, -150, 8)
  ]);
}

function mug(x, y, c) { return G(x, y, [el("rect", { x: -7, y: -14, width: 14, height: 14, rx: 3, fill: c }), P("M 7 -11 q 7 0 7 5 q 0 5 -7 5", "none", { stroke: c, "stroke-width": 2.5 }), P("M -3 -18 q 3 -6 0 -10 M 3 -18 q 3 -6 0 -10", "none", { stroke: "#fff", "stroke-width": 2, opacity: 0.8, class: "steam" })]); }
function giftBox(x, y, w, h, c, r) { return G(x, y, [el("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 2, fill: c }), el("rect", { x: -2.5, y: -h, width: 5, height: h, fill: r }), P(`M 0 ${-h} q -8 -8 -10 -1 q 3 5 10 1 q 8 -8 10 -1 q -3 5 -10 1`, r)]); }

function stable(x, y) {
  return G(x, y, [
    shadow(0, 0, 150, 12),
    P("M 110 0 V -110 L 132 -98 V -6 Z", C.wood3),
    el("rect", { x: -110, y: -110, width: 220, height: 110, fill: C.wood }),
    ...Array.from({ length: 9 }, (_, i) => el("rect", { x: -104 + i * 24, y: -110, width: 3, height: 110, fill: C.wood2, opacity: 0.6 })),
    P("M -128 -104 L 0 -176 L 128 -104 L 116 -98 L 0 -162 L -116 -98 Z", C.red2),
    gableCap(-128, -104, 0, -176, 128, 11),
    el("rect", { x: -60, y: -78, width: 120, height: 78, fill: "#4a2c22" }),
    P("M -60 -78 L 60 0 M 60 -78 L -60 0", "none", { stroke: C.wood2, "stroke-width": 4 }),
    el("text", { x: 0, y: -126, class: "world-label", text: "STABLE" }),
    win(-98, -86, 24, 22), win(74, -86, 24, 22),
    P("M -140 2 Q 0 -10 140 4 Q 0 12 -140 2 Z", C.snow)
  ]);
}

function workshop(x, y) {
  const kids = [shadow(0, 0, 220, 16)];
  kids.push(el("rect", { x: 120, y: -330, width: 34, height: 140, fill: C.red2 }), flatCap(120, 154, -330, 9));
  kids.push(el("rect", { x: -150, y: -300, width: 30, height: 110, fill: C.red2 }), flatCap(-150, -120, -300, 9));
  kids.push(el("g", { class: "smoke" }, [el("circle", { cx: 137, cy: -350, r: 14, fill: "#fff", opacity: 0.8 }), el("circle", { cx: 150, cy: -380, r: 18, fill: "#fff", opacity: 0.55 }), el("circle", { cx: 136, cy: -416, r: 22, fill: "#fff", opacity: 0.35 })]));
  kids.push(el("g", { class: "smoke slow" }, [el("circle", { cx: -135, cy: -318, r: 11, fill: "#fff", opacity: 0.8 }), el("circle", { cx: -124, cy: -342, r: 15, fill: "#fff", opacity: 0.5 })]));
  kids.push(P("M 200 0 V -190 L 226 -176 V -8 Z", "#2f6f3f"));
  kids.push(el("rect", { x: -200, y: -190, width: 400, height: 190, fill: C.firB }));
  kids.push(P("M -224 -184 L -150 -260 L 150 -260 L 224 -184 Z", C.red));
  kids.push(flatCap(-150, 150, -260, 12));
  kids.push(P("M -224 -184 L -150 -260 L -150 -248 L -210 -184 Z M 224 -184 L 150 -260 L 150 -248 L 210 -184 Z", C.snow));
  // a big gear
  const gear = el("g", { class: "gear", transform: "translate(0 -222)" }, [
    el("circle", { r: 26, fill: C.yellow }), ...Array.from({ length: 8 }, (_, i) => el("rect", { x: -5, y: -34, width: 10, height: 12, rx: 2, fill: C.yellow, transform: `rotate(${i * 45})` })),
    el("circle", { r: 9, fill: C.gold2 })
  ]);
  kids.push(gear);
  kids.push(el("text", { x: 0, y: -160, class: "world-label big", text: "TOY WORKSHOP" }));
  for (let i = 0; i < 5; i++) kids.push(win(-176 + i * 76, -140, 44, 40));
  kids.push(P("M -40 0 V -70 Q 0 -100 40 -70 V 0 Z", C.wood3));
  // conveyor of presents out of a hatch
  kids.push(el("rect", { x: 200, y: -46, width: 160, height: 10, rx: 5, fill: C.navy }));
  kids.push(el("g", { class: "conveyor" }, [giftBox(230, -46, 20, 18, C.purple, C.yellow), giftBox(280, -46, 18, 22, C.red, C.snow), giftBox(330, -46, 22, 16, C.blue, C.yellow)]));
  kids.push(P("M -240 2 Q 0 -12 380 4 Q 0 14 -240 2 Z", C.snow));
  return G(x, y, kids);
}

function postOffice(x, y) {
  return G(x, y, [
    shadow(0, 0, 130, 12),
    P("M 110 0 V -140 L 130 -130 V -6 Z", C.blue2),
    el("rect", { x: -110, y: -140, width: 220, height: 140, fill: C.blue }),
    P("M -124 -134 L 0 -206 L 124 -134 Z", C.navy), gableCap(-124, -134, 0, -206, 124, 11),
    el("rect", { x: -86, y: -128, width: 172, height: 26, rx: 6, fill: C.snow }),
    el("text", { x: 0, y: -109, class: "world-label dark", text: "NORTH POLE POST" }),
    win(-90, -88, 34, 32), win(56, -88, 34, 32),
    P("M -22 0 V -60 Q 0 -80 22 -60 V 0 Z", C.wood3),
    G(-150, 0, [P("M -20 0 q -6 -30 6 -40 q 14 -6 26 0 q 12 10 8 40 Z", "#d9c49a"), P("M -6 -40 q 6 -10 12 0", "none", { stroke: C.wood3, "stroke-width": 3 })]),
    G(150, 0, [P("M -18 0 q -6 -26 6 -34 q 12 -6 22 0 q 10 8 6 34 Z", "#d9c49a")]),
    el("rect", { x: 128, y: -84, width: 24, height: 30, rx: 4, fill: C.red }), el("rect", { x: 138, y: -54, width: 4, height: 54, fill: C.ink }),
    P("M -150 2 Q 0 -10 170 4 Q 0 12 -150 2 Z", C.snow),
    el("rect", { x: -70, y: 16, width: 140, height: 30, rx: 15, fill: "#fff", class: "crew-pill" }),
    el("text", { x: 0, y: 36, class: "gramo-text", text: "sleigh crew list" })
  ], { class: "crew-board", tabindex: 0, role: "button", "aria-label": "The sleigh crew list" });
}

function iceHut(x, y) {
  return G(x, y, [
    P("M -40 0 A 40 40 0 0 1 40 0 Z", C.snow), P("M -40 0 A 40 40 0 0 1 40 0", "none", { stroke: C.snow2, "stroke-width": 2 }),
    P("M -28 -18 h 56 M -36 -6 h 72 M -18 -30 h 36", "none", { stroke: C.snow2, "stroke-width": 2 }),
    P("M -12 0 v -16 a 12 12 0 0 1 24 0 v 16 Z", "#2c3450"),
    penguin(60, -18, 0.8),
    el("path", { d: "M 70 -36 L 100 -70 L 104 -6", stroke: C.wood3, "stroke-width": 2, fill: "none" }),
    el("ellipse", { cx: 104, cy: -2, rx: 10, ry: 3, fill: "#2a5f7a" })
  ]);
}

function gramophone(x, y) {
  return G(x, y, [
    el("rect", { x: -24, y: -26, width: 48, height: 26, rx: 4, fill: C.wood2 }), el("rect", { x: -24, y: -26, width: 48, height: 6, rx: 3, fill: C.wood }),
    el("rect", { x: -3, y: -60, width: 6, height: 36, fill: C.gold2 }),
    P("M 0 -56 Q 20 -70 30 -110 Q 60 -100 58 -74 Q 30 -78 4 -52 Z", C.gold),
    P("M 30 -110 Q 60 -100 58 -74", "none", { stroke: C.gold2, "stroke-width": 3 }),
    el("g", { class: "notes" }, [
      el("text", { x: 50, y: -118, class: "note n1", text: "♪" }), el("text", { x: 70, y: -100, class: "note n2", text: "♫" })
    ]),
    el("rect", { x: -40, y: 6, width: 80, height: 22, rx: 11, fill: "#fff", class: "gramo-pill" }),
    el("text", { x: 0, y: 22, class: "gramo-text", text: "music off" })
  ], { class: "gramophone", tabindex: 0, role: "button", "aria-label": "Turn the music on or off" });
}

function noticeBoard(x, y, lines) {
  const h = 40 + lines.length * 24;
  const kids = [
    el("rect", { x: -6, y: -h - 40, width: 12, height: h + 40, fill: C.wood3 }), el("rect", { x: 344, y: -h - 40, width: 12, height: h + 40, fill: C.wood3 }),
    el("rect", { x: -16, y: -h - 70, width: 382, height: h + 14, rx: 10, fill: C.wood }),
    el("rect", { x: -6, y: -h - 60, width: 362, height: h - 6, rx: 6, fill: "#fff8e6" }),
    flatCap(-16, 366, -h - 70, 9)
  ];
  lines.forEach((t, i) => kids.push(el("text", { x: 8, y: -h - 30 + i * 24, class: "board-text" + (i === 0 ? " title" : ""), text: t })));
  return G(x, y, kids);
}

function bridge(x, y) {
  return G(x, y, [
    P("M -170 30 Q 0 -50 170 30", "none", { stroke: C.wood2, "stroke-width": 26, "stroke-linecap": "round" }),
    P("M -170 30 Q 0 -50 170 30", "none", { stroke: C.wood, "stroke-width": 18, "stroke-linecap": "round" }),
    P("M -160 -10 Q 0 -96 160 -10", "none", { stroke: C.red2, "stroke-width": 6 }),
    ...[-120, -60, 0, 60, 120].map((bx) => el("rect", { x: bx - 3, y: -60 + Math.abs(bx) * 0.35, width: 6, height: 54 - Math.abs(bx) * 0.12, fill: C.red2 })),
    ...[-120, -60, 0, 60, 120].map((bx) => el("ellipse", { cx: bx, cy: -62 + Math.abs(bx) * 0.35, rx: 7, ry: 4, fill: C.snow })),
    P("M -170 30 Q 0 -50 170 30 L 170 22 Q 0 -60 -170 22 Z", C.snow)
  ]);
}

function balloon(x, y) {
  return G(x, y, [
    P("M 0 -120 C -60 -120 -64 -40 -20 -10 L 20 -10 C 64 -40 60 -120 0 -120 Z", C.red),
    P("M 0 -120 C -24 -120 -26 -40 -8 -10 L 8 -10 C 26 -40 24 -120 0 -120 Z", C.yellow),
    P("M -20 -10 L -12 20 M 20 -10 L 12 20", "none", { stroke: C.wood3, "stroke-width": 2 }),
    el("rect", { x: -14, y: 18, width: 28, height: 20, rx: 4, fill: C.wood }),
    elf(0, 22, 0.4, C.firB, true)
  ], { class: "balloon" });
}

function aurora(x, y, w) {
  return G(x, y, [
    P(`M 0 60 Q ${w * 0.25} -20 ${w * 0.5} 40 Q ${w * 0.75} 100 ${w} 20 L ${w} 70 Q ${w * 0.75} 150 ${w * 0.5} 90 Q ${w * 0.25} 30 0 110 Z`, "#7ff0c8", { opacity: 0.35, class: "aurora" }),
    P(`M 0 20 Q ${w * 0.3} -50 ${w * 0.55} 10 Q ${w * 0.8} 60 ${w} -10 L ${w} 20 Q ${w * 0.8} 90 ${w * 0.55} 40 Q ${w * 0.3} -20 0 50 Z`, "#b59cff", { opacity: 0.3, class: "aurora a2" })
  ]);
}

function gingerMan(x, y, s = 1) {
  return G(x, y, [el("g", { transform: `scale(${s})` }, [
    P("M 0 -40 a 9 9 0 1 1 0.1 0 Z", "#c9773a"),
    P("M -10 -30 h 20 l 10 6 -2 6 -8 -3 v 10 l 6 11 -6 3 -8 -11 -8 11 -6 -3 6 -11 v -10 l -8 3 -2 -6 Z", "#c9773a"),
    el("circle", { cx: -3, cy: -42, r: 1.4, fill: C.ink }), el("circle", { cx: 3, cy: -42, r: 1.4, fill: C.ink }),
    el("circle", { cx: 0, cy: -24, r: 1.6, fill: C.red }), el("circle", { cx: 0, cy: -18, r: 1.6, fill: C.firB })
  ])]);
}

function skiHill(x, y) {
  const kids = [];
  kids.push(P(`M -60 0 Q 120 -20 260 -180 Q 360 -300 460 -330 Q 560 -320 640 -240 Q 700 -160 760 0 Z`, "#d8eef8", { stroke: C.snow2, "stroke-width": 4 }));
  kids.push(P(`M -60 0 Q 120 -20 260 -180 Q 360 -300 460 -330 L 470 -322 Q 370 -290 272 -172 Q 130 -6 -40 6 Z`, C.snow2, { opacity: 0.6 }));
  // ski lift: towers, cable and chairs
  kids.push(P("M 40 -10 V -80 M 250 -200 V -270 M 440 -330 V -400", "none", { stroke: C.navy, "stroke-width": 6 }));
  kids.push(el("path", { id: "liftline", d: "M 40 -80 L 250 -270 L 440 -400", stroke: C.ink, "stroke-width": 2, fill: "none" }));
  for (let i = 0; i < 4; i++) {
    const ch = el("g", {}, [P("M 0 0 V 18", "none", { stroke: C.ink, "stroke-width": 2 }), el("rect", { x: -12, y: 18, width: 24, height: 8, rx: 3, fill: C.red }), elf(0, 20, 0.35, [C.firB, C.purple, C.blue, C.red][i], true)]);
    ch.appendChild(el("animateMotion", { dur: "16s", begin: `${-i * 4}s`, repeatCount: "indefinite" }, [el("mpath", { href: "#liftline" })]));
    kids.push(ch);
  }
  // skiing elves zig-zag down
  kids.push(el("path", { id: "skirun", d: "M 460 -330 Q 560 -300 600 -220 Q 520 -180 640 -120 Q 700 -80 760 -4", fill: "none" }));
  for (let i = 0; i < 2; i++) {
    const sk = el("g", {}, [P("M -16 2 H 16", "none", { stroke: C.red, "stroke-width": 3, "stroke-linecap": "round" }), elf(0, 0, 0.5, i ? C.red : C.firB, true)]);
    sk.appendChild(el("animateMotion", { dur: "7s", begin: `${-i * 3.5}s`, repeatCount: "indefinite" }, [el("mpath", { href: "#skirun" })]));
    kids.push(sk);
  }
  // the lodge
  kids.push(G(120, -10, [
    P("M -70 0 V -70 H 70 V 0 Z", C.wood), P("M -86 -64 L 0 -124 L 86 -64 Z", C.red2), gableCap(-86, -64, 0, -124, 86, 9),
    win(-50, -54, 26, 24), win(24, -54, 26, 24), P("M -12 0 V -40 H 12 V 0 Z", C.wood3),
    el("rect", { x: 40, y: -150, width: 18, height: 50, fill: C.stone || "#9aa7b4" }),
    el("g", { class: "smoke" }, [el("circle", { cx: 49, cy: -164, r: 9, fill: "#fff", opacity: 0.8 }), el("circle", { cx: 58, cy: -186, r: 12, fill: "#fff", opacity: 0.5 })]),
    el("text", { x: 0, y: -8, class: "world-label small", text: "SKI LODGE" })
  ]));
  return G(x, y, kids);
}

function cottageRow(x, y) {
  const kids = [];
  const cols = [[C.red, C.snow], [C.purple, C.yellow], [C.teal, C.snow], [C.orange, C.red], [C.pink, C.snow]];
  for (let i = 0; i < 5; i++) {
    const cx = i * 120, [cap, dots] = cols[i];
    kids.push(G(cx, (i % 2) * 14, [
      shadow(0, 0, 54, 8),
      el("rect", { x: -34, y: -52, width: 68, height: 52, rx: 10, fill: "#f1e3c8" }),
      P("M -50 -46 Q -50 -120 0 -124 Q 50 -120 50 -46 Q 0 -36 -50 -46 Z", cap),
      ...[[-24, -84], [10, -100], [26, -66], [-6, -64]].map(([dx, dy]) => el("circle", { cx: dx, cy: dy, r: 6, fill: dots })),
      win(-22, -40, 16, 16, true), P("M 6 0 V -30 Q 14 -38 22 -30 V 0 Z", C.wood3)
    ]));
  }
  return G(x, y, kids);
}

function ferrisWheel(x, y) {
  const r = 150;
  const spokes = el("g", { class: "ferris" });
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    spokes.appendChild(el("line", { x1: 0, y1: 0, x2: r * Math.cos(a), y2: r * Math.sin(a), stroke: C.snow, "stroke-width": 4 }));
  }
  spokes.appendChild(el("circle", { r, fill: "none", stroke: C.red, "stroke-width": 8 }));
  spokes.appendChild(el("circle", { r: r - 18, fill: "none", stroke: C.yellow, "stroke-width": 3, "stroke-dasharray": "4 10" }));
  const cabs = el("g", { class: "ferris" });
  const cc = [C.red, C.firB, C.blue, C.yellow, C.purple];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    cabs.appendChild(el("g", { transform: `translate(${r * Math.cos(a)} ${r * Math.sin(a)})` }, [el("g", { class: "cab" }, [el("rect", { x: -16, y: 0, width: 32, height: 26, rx: 8, fill: cc[i % 5] }), el("rect", { x: -11, y: 4, width: 22, height: 10, rx: 3, fill: C.winOn })])]));
  }
  return G(x, y, [
    P(`M -90 ${r + 40} L 0 0 L 90 ${r + 40}`, "none", { stroke: C.navy, "stroke-width": 10 }),
    G(0, 0, [spokes, cabs]), el("circle", { r: 14, fill: C.yellow }),
    el("rect", { x: -110, y: r + 34, width: 220, height: 14, rx: 7, fill: C.navy })
  ]);
}

function flightSchool(x, y) {
  const kids = [];
  kids.push(el("ellipse", { cx: 0, cy: 0, rx: 280, ry: 60, fill: C.snow1 }));
  kids.push(el("ellipse", { cx: 0, cy: 0, rx: 280, ry: 60, fill: "none", stroke: C.wood, "stroke-width": 6, "stroke-dasharray": "16 10" }));
  for (const hx of [-150, 0, 150]) kids.push(G(hx, -6, [el("rect", { x: -30, y: -40, width: 6, height: 40, fill: C.wood3 }), el("rect", { x: 24, y: -40, width: 6, height: 40, fill: C.wood3 }), el("rect", { x: -34, y: -44, width: 68, height: 10, rx: 5, fill: C.red }), el("rect", { x: -34, y: -44, width: 68, height: 10, rx: 5, fill: "none", stroke: C.snow, "stroke-width": 3, "stroke-dasharray": "8 8" })]));
  kids.push(G(-200, -100, [el("rect", { x: -6, y: 0, width: 6, height: 100, fill: C.wood3 }), el("rect", { x: 300, y: 0, width: 6, height: 100, fill: C.wood3 }), el("rect", { x: -16, y: -6, width: 332, height: 44, rx: 10, fill: C.firB }), el("text", { x: 150, y: 24, class: "world-label", text: "REINDEER FLIGHT SCHOOL" })]));
  kids.push(el("path", { id: "flightpath", d: "M -260 -10 Q -150 -120 0 -40 Q 150 -160 260 -20 Q 120 30 0 10 Q -140 30 -260 -10", fill: "none" }));
  const flyer = el("g", {}, [reindeer(0, 0, 1.1)]);
  flyer.appendChild(el("animateMotion", { dur: "9s", repeatCount: "indefinite" }, [el("mpath", { href: "#flightpath" })]));
  kids.push(flyer);
  kids.push(reindeer(-240, 30, 0.9), elf(230, 40, 0.8, C.red));
  kids.push(G(200, 44, [P("M 0 0 l 22 -6 -2 10 Z", C.orange), P("M 22 -6 l 6 -6 M 22 -6 l 8 0", "none", { stroke: C.firB, "stroke-width": 2 })]));
  return G(x, y, kids);
}

function sledders(x, y) {
  const kids = [P("M -120 0 Q -40 -90 120 -100 Q 160 -60 180 0 Z", C.snow1)];
  kids.push(el("path", { id: "sledpath", d: "M 110 -96 Q 40 -80 -20 -40 Q -70 -10 -150 4", fill: "none" }));
  const sled = el("g", {}, [P("M -18 0 H 18 Q 26 0 24 -8", "none", { stroke: C.red, "stroke-width": 4, "stroke-linecap": "round" }), el("rect", { x: -16, y: -8, width: 30, height: 6, rx: 3, fill: C.wood }), elf(0, -6, 0.45, C.blue, true)]);
  sled.appendChild(el("animateMotion", { dur: "5s", repeatCount: "indefinite" }, [el("mpath", { href: "#sledpath" })]));
  kids.push(sled);
  return G(x, y, kids);
}

/* ------------------------------------------------------------------ places */

export const PLACES = [
  { id: "hangar", draw: hangar, at: [880, GROUND], sign: [880, GROUND + 56], num: "IV", col: C.red },
  { id: "tree", draw: townTree, at: [1340, GROUND - 30], sign: [1340, GROUND + 40], num: "I", col: C.firA },
  { id: "kitchen", draw: cottage, at: [2000, GROUND - 10], sign: [2000, GROUND + 46], num: "II", col: C.orange2 },
  { id: "pond", draw: (x, y) => G(x, y, [el("g", { transform: "scale(1.5)" }, [pondArt(0, 0)])]), at: [3020, GROUND - 120], sign: [3020, GROUND - 16], num: "V", col: C.teal2 },
  { id: "rooftops", draw: (x, y) => G(x, y, [el("g", { transform: "scale(1.15)" }, [houseRow(0, 0)])]), at: [3420, GROUND + 30], sign: [3650, GROUND + 76], num: "VI", col: C.blue2 },
  { id: "field", draw: (x, y) => G(x, y, [el("g", { transform: "scale(1.25)" }, [forts(0, 0)])]), at: [6200, GROUND - 10], sign: [6200, GROUND + 50], num: "VII", col: C.navy },
  { id: "belfry", draw: belfry, at: [6600, GROUND - 230], sign: [6600, GROUND - 180], num: "III", col: C.purple2 },
  { id: "observatory", draw: (x, y) => G(x, y, [el("g", { transform: "scale(1.2)" }, [observatory(0, 0)])]), at: [6970, GROUND - 470], sign: [6950, GROUND - 420], num: "★", col: C.gold2 }
];

const PATH = `M 120 ${GROUND + 70} Q 500 ${GROUND + 40} 760 ${GROUND + 60} Q 1000 ${GROUND + 80} 1340 ${GROUND + 70} Q 1700 ${GROUND + 60} 2000 ${GROUND + 76}
  Q 2300 ${GROUND + 90} 2560 ${GROUND + 70} Q 2800 ${GROUND + 50} 3020 ${GROUND + 60} Q 3400 ${GROUND + 80} 3700 ${GROUND + 110} Q 4100 ${GROUND + 130} 4500 ${GROUND + 110} Q 5000 ${GROUND + 80} 5500 ${GROUND + 100} Q 5900 ${GROUND + 110} 6200 ${GROUND + 80}
  Q 6500 ${GROUND + 40} 6520 ${GROUND - 80} Q 6540 ${GROUND - 160} 6600 ${GROUND - 160} Q 6780 ${GROUND - 200} 6820 ${GROUND - 320} Q 6860 ${GROUND - 410} 6950 ${GROUND - 400}`;

export function buildWorld({ names, sealed, bells, onOpen, onMusic, story }) {
  seed = 7;
  const W = WORLD_W, H = WORLD_H;
  const svg = el("svg", { viewBox: `0 ${VIEW_Y} ${W} ${VIEW_H}`, class: "world-svg", role: "group", "aria-label": "The North Pole village. Drag or scroll to explore." });
  svg.appendChild(el("defs", {}, [
    el("linearGradient", { id: "wsky", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#2aa8dc" }), el("stop", { offset: 0.55, "stop-color": "#7fd4f0" }), el("stop", { offset: 1, "stop-color": "#d6f4fb" })]),
    el("linearGradient", { id: "wnight", x1: 0, y1: 0, x2: 1, y2: 0 }, [el("stop", { offset: 0, "stop-color": "#2aa8dc", "stop-opacity": 0 }), el("stop", { offset: 0.6, "stop-color": "#2a3f8f", "stop-opacity": 0.6 }), el("stop", { offset: 1, "stop-color": "#1e2852", "stop-opacity": 0.95 })]),
    el("linearGradient", { id: "wriver", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#9fe0f2" }), el("stop", { offset: 1, "stop-color": "#c9f0fa" })]),
    el("path", { id: "wpath", d: PATH }),
    el("path", { id: "wtrack", d: `M -200 ${H - 52} H ${W + 200}` })
  ]));
  svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#wsky)" }));
  // the far east fades to night: the Observatory sits under the stars
  svg.appendChild(el("rect", { x: W * 0.7, y: 0, width: W * 0.3, height: H * 0.75, fill: "url(#wnight)" }));
  for (let i = 0; i < 80; i++) { const x = W * 0.8 + rand() * W * 0.2, y = 470 + rand() * 360; svg.appendChild(el("circle", { cx: x, cy: y, r: 1 + rand() * 2.2, fill: "#fff", opacity: 0.3 + 0.7 * (x - W * 0.8) / (W * 0.2), class: i % 5 ? null : "twinkle" })); }
  svg.appendChild(aurora(6000, 480, 1200));
  svg.appendChild(el("circle", { cx: 1100, cy: 600, r: 150, fill: "#fff8d6", opacity: 0.3 }));
  svg.appendChild(el("circle", { cx: 1100, cy: 600, r: 70, fill: "#fff6c4" }));
  svg.appendChild(el("circle", { cx: 6450, cy: 560, r: 46, fill: "#fbf6dc" }));
  svg.appendChild(el("circle", { cx: 6470, cy: 546, r: 40, fill: "#253468", opacity: 0.9 }));
  for (const [x, y, s] of [[300, 560, 1.2], [1600, 600, 0.9], [2100, 540, 1.3], [2900, 590, 1], [3500, 540, 1.1], [3950, 610, 0.8], [700, 640, 0.8], [4600, 560, 1.2], [5200, 620, 0.9], [5700, 550, 1.1]]) svg.appendChild(cloud(x, y, s));
  svg.appendChild(balloon(2420, 640));
  // mountains, three ranges
  const range = (y0, amp, col, cap, step) => {
    let d = `M -40 ${H} L -40 ${y0}`, caps = "";
    for (let x = 0; x <= W + 200; x += step) {
      const peak = y0 - amp * (0.5 + rand() * 0.5);
      d += ` L ${x + step / 2} ${peak} L ${x + step} ${y0 - amp * 0.2 * rand()}`;
      if (cap) caps += `M ${x + step / 2} ${peak} L ${x + step / 2 - 34} ${peak + 38} Q ${x + step / 2 - 14} ${peak + 28} ${x + step / 2} ${peak + 44} Q ${x + step / 2 + 14} ${peak + 28} ${x + step / 2 + 34} ${peak + 38} Z `;
    }
    svg.appendChild(P(d + ` L ${W + 200} ${H} Z`, col));
    if (cap) svg.appendChild(P(caps, C.snow, { opacity: 0.95 }));
  };
  range(720, 340, "#a9dff2", true, 380);
  range(860, 220, "#c6ebf7", true, 300);
  svg.appendChild(P(`M -40 ${H} V 960 Q 600 880 1200 940 Q 1900 1010 2600 920 Q 3300 840 4000 900 Q 5000 860 6300 880 Q 6500 760 6700 680 Q 6900 560 7240 500 V ${H} Z`, C.snow1));
  // distant trees along the hills
  for (let x = 40; x < W; x += 90 + rand() * 80) { const y = 960 + Math.sin(x / 400) * 40 - (x > 6200 ? (x - 6200) * 0.4 : 0); svg.appendChild(fir(x, y, 0.45 + rand() * 0.3)); }
  svg.appendChild(P(`M -40 ${H} V ${GROUND - 40} Q 800 ${GROUND - 90} 1600 ${GROUND - 50} Q 2400 ${GROUND - 10} 3200 ${GROUND - 60} Q 3900 ${GROUND - 90} 4400 ${GROUND - 40} Q 5300 ${GROUND - 70} 6200 ${GROUND - 40} Q 6400 ${GROUND - 60} 6500 ${GROUND - 170} Q 6700 ${GROUND - 300} 7240 ${GROUND - 420} V ${H} Z`, C.snow));
  // the frozen river and its bridge
  svg.appendChild(P(`M 2470 ${GROUND - 70} Q 2530 ${GROUND + 60} 2470 ${H} L 2650 ${H} Q 2700 ${GROUND + 60} 2650 ${GROUND - 70} Z`, "url(#wriver)"));
  svg.appendChild(P(`M 2500 ${GROUND + 40} q 30 40 10 120 M 2620 ${GROUND + 10} q -20 60 6 140`, "none", { stroke: "#fff", "stroke-width": 4, opacity: 0.8 }));
  // the path, with footprints
  svg.appendChild(el("use", { href: "#wpath", stroke: C.snow2, "stroke-width": 46, fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(el("use", { href: "#wpath", stroke: "#eef8fc", "stroke-width": 34, fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(el("use", { href: "#wpath", stroke: C.snow2, "stroke-width": 5, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "3 20" }));
  svg.appendChild(bridge(2560, GROUND + 50));

  // scenery that is not a game
  const deco = [];
  deco.push(stable(180, GROUND - 30));
  deco.push(fence(20, GROUND + 6, 10));
  deco.push(reindeer(70, GROUND - 4, 1.1), reindeer(200, GROUND + 8, 1.05), reindeer(300, GROUND - 2, 0.95));
  deco.push(noticeBoard(360, GROUND - 120, story));
  deco.push(stall(1640, GROUND + 40, C.red, C.snow, [mug(-50, -44, C.red), mug(-20, -44, C.snow), mug(10, -44, C.yellow), mug(40, -44, C.firB), el("text", { x: 0, y: -16, class: "world-label small", text: "COCOA" })]));

  deco.push(snowman(1790, GROUND + 80, 1.1), snowman(3920, GROUND + 90, 0.9, C.blue));
  deco.push(lampPost(1110, GROUND + 60), lampPost(2260, GROUND + 70), lampPost(3240, GROUND + 70), lampPost(4100, GROUND + 100));
  deco.push(candyCane(1830, GROUND + 50), candyCane(2170, GROUND + 50), candyCane(1860, GROUND + 60, 50));
  deco.push(gingerMan(1880, GROUND + 70, 1.4), gingerMan(2130, GROUND + 74, 1.2));
  deco.push(workshop(2280, GROUND - 120));
  deco.push(iceHut(2800, GROUND - 70));
  deco.push(postOffice(3980, GROUND - 60));
  deco.push(skiHill(4300, GROUND - 40));
  deco.push(ferrisWheel(5330, GROUND - 250), sledders(4960, GROUND - 40), cottageRow(5090, GROUND + 10));
  deco.push(flightSchool(5760, GROUND + 70));
  deco.push(snowman(4960, GROUND + 110, 0.8, C.firB), lampPost(5060, GROUND + 110));
  deco.push(G(5300, GROUND + 130, [elf(0, 0, 0.75, C.firB)]), G(5700, GROUND + 140, [elf(0, 0, 0.75, C.purple)]));
  deco.push(gramophone(690, GROUND + 190));
  const bench = (x, y) => G(x, y, [el("rect", { x: -40, y: -22, width: 80, height: 8, rx: 4, fill: C.wood }), el("rect", { x: -40, y: -40, width: 80, height: 8, rx: 4, fill: C.wood }), el("rect", { x: -34, y: -14, width: 5, height: 14, fill: C.ink }), el("rect", { x: 29, y: -14, width: 5, height: 14, fill: C.ink }), flatCap(-40, 40, -40, 5)]);
  deco.push(bench(1200, GROUND + 110), bench(3160, GROUND + 80));
  for (const [x, y, s] of [[40, GROUND + 230, 1.4], [560, GROUND + 300, 1.1], [1650, GROUND + 260, 1.3], [2380, GROUND + 250, 1.1], [2760, GROUND + 260, 1.4], [3500, GROUND + 270, 1.2], [4180, GROUND + 260, 1.3], [6420, GROUND + 230, 1.1], [7100, GROUND + 200, 1.3], [1100, GROUND - 70, 0.9], [1880, GROUND - 90, 0.8], [3230, GROUND - 90, 0.9], [6380, GROUND - 90, 0.9], [6760, GROUND - 300, 0.8], [7120, GROUND - 400, 0.9]]) deco.push(fir(x, y, s));
  deco.push(G(3130, GROUND + 100, [elf(0, 0, 0.8, C.purple)]), G(1450, GROUND + 110, [elf(0, 0, 0.75, C.firB)]), G(4160, GROUND + 120, [elf(0, 0, 0.75, C.red)]));
  const places = {};
  const items = [...deco.map((g) => ({ g, y: 0 }))];
  for (const p of PLACES) {
    const g = el("g", { class: "place", "data-id": p.id, tabindex: 0, role: "link", "aria-label": names[p.id] }, [el("g", { class: "lift" }, [p.draw(p.at[0], p.at[1])])]);
    places[p.id] = g;
  }
  // draw order: scenery first, then places (back to front by height on screen), then signs
  for (const { g } of items) svg.appendChild(g);
  for (const p of [...PLACES].sort((a, b) => a.at[1] - b.at[1])) svg.appendChild(places[p.id]);

  // walkers on the path
  [[0, C.red, 90], [-30, C.firB, 110], [-60, C.purple, 100], [-75, C.blue, 120]].forEach(([begin, hat, dur]) => {
    const w = el("g", { class: "walker" }, [el("g", { transform: "translate(0 8)" }, [elf(0, 0, 0.7, hat)])]);
    w.appendChild(el("animateMotion", { dur: dur + "s", repeatCount: "indefinite", begin: begin + "s" }, [el("mpath", { href: "#wpath" })]));
    svg.appendChild(w);
  });
  // the toy train along the bottom
  svg.appendChild(el("rect", { x: 0, y: H - 46, width: W, height: 8, fill: C.wood2, opacity: 0.6 }));
  for (let x = 0; x < W; x += 30) svg.appendChild(el("rect", { x, y: H - 44, width: 14, height: 14, rx: 2, fill: C.wood3, opacity: 0.4 }));
  const train = el("g", { class: "train" }, [
    el("g", { transform: "translate(0 -10)" }, [
      el("rect", { x: -60, y: -40, width: 70, height: 40, rx: 6, fill: C.red }), el("rect", { x: -30, y: -70, width: 40, height: 34, rx: 4, fill: C.red2 }),
      el("rect", { x: -22, y: -62, width: 22, height: 16, rx: 2, fill: C.winOn }), el("rect", { x: -70, y: -60, width: 18, height: 22, fill: C.ink }),
      el("circle", { cx: -40, cy: 2, r: 10, fill: C.ink }), el("circle", { cx: -6, cy: 2, r: 10, fill: C.ink }),
      el("rect", { x: -150, y: -30, width: 80, height: 30, rx: 5, fill: C.firB }), giftBox(-128, -30, 22, 20, C.yellow, C.red), giftBox(-96, -30, 20, 26, C.purple, C.snow),
      el("circle", { cx: -136, cy: 2, r: 8, fill: C.ink }), el("circle", { cx: -84, cy: 2, r: 8, fill: C.ink }),
      el("rect", { x: -240, y: -30, width: 80, height: 30, rx: 5, fill: C.blue }), elf(-200, -28, 0.45, C.red, true),
      el("circle", { cx: -226, cy: 2, r: 8, fill: C.ink }), el("circle", { cx: -174, cy: 2, r: 8, fill: C.ink })
    ])
  ]);
  train.appendChild(el("animateMotion", { dur: "70s", repeatCount: "indefinite" }, [el("mpath", { href: "#wtrack" })]));
  svg.appendChild(train);

  // the sleigh by the stable: it carries the bells you bring home
  const sleigh = G(420, GROUND + 90, [
    shadow(60, 30, 100, 10),
    P("M 0 0 Q 8 -58 76 -56 L 126 -56 Q 160 -56 150 -20 L 142 10 H 10 Z", C.red),
    P("M 26 -32 H 130", "none", { stroke: C.gold, "stroke-width": 6, "stroke-linecap": "round" }),
    P("M -10 26 H 150 Q 176 26 170 -6", "none", { stroke: C.gold2, "stroke-width": 7, "stroke-linecap": "round" }),
    P("M 40 10 V 26 M 116 10 V 26", "none", { stroke: C.gold2, "stroke-width": 6 }),
    P("M 60 -56 Q 46 -92 80 -98 Q 110 -92 98 -56 Z", C.purple),
    el("rect", { x: 4, y: -82, width: 160, height: 5, rx: 2.5, fill: C.wood3 }),
    ...Array.from({ length: 7 }, (_, i) => bellIcon(14 + i * 23, -66, 0.85, i < bells)),
    el("rect", { x: 20, y: 40, width: 120, height: 26, rx: 13, fill: "#fff" }),
    el("text", { x: 80, y: 58, class: "gramo-text", text: `${bells} of 7 bells home` })
  ], { class: "sleigh" + (bells === 7 ? " ready" : "") });
  svg.appendChild(sleigh);
  // Pip by the sleigh; Krampus peeking from behind the post office and over the belfry hill
  svg.appendChild(G(330, GROUND + 150, [elf(0, 0, 1.4, C.red)], { class: "pip-world" }));
  svg.appendChild(G(6400, GROUND - 120, [krampus(1)], { class: "krampus-world" }));

  // signs
  for (const p of PLACES) {
    const [sx, sy] = p.sign;
    const label = names[p.id];
    const w = Math.max(170, label.length * 11 + 80);
    const done = sealed.has(p.id);
    const sign = el("g", { class: "sign place-sign", "data-id": p.id }, [
      el("rect", { x: sx - w / 2, y: sy - 18, width: w, height: 46, rx: 23, fill: "#000", opacity: 0.12 }),
      el("rect", { x: sx - w / 2, y: sy - 23, width: w, height: 46, rx: 23, fill: "#fff", class: "sign-pill" }),
      el("circle", { cx: sx - w / 2 + 24, cy: sy, r: 17, fill: p.col }),
      el("text", { x: sx - w / 2 + 24, y: sy + 6, class: "sign-num", text: p.num }),
      el("text", { x: sx - w / 2 + 50, y: sy + 7, class: "sign-text", text: label })
    ]);
    if (p.id !== "observatory") sign.appendChild(bellIcon(sx + w / 2 + 22, sy - 2, 1.4, done));
    else sign.appendChild(G(sx + w / 2 + 10, sy - 10, [el("rect", { x: 0, y: 0, width: 26, height: 22, rx: 5, fill: bells === 7 ? C.gold2 : C.navy }), el("path", { d: bells === 7 ? "M 6 0 v -6 a 7 7 0 0 1 14 0" : "M 6 0 v -6 a 7 7 0 0 1 14 0 v 6", stroke: bells === 7 ? C.gold2 : C.navy, "stroke-width": 3.5, fill: "none" })]));
    sign.addEventListener("click", () => onOpen(p.id));
    sign.addEventListener("mouseenter", () => places[p.id].classList.add("hover"));
    sign.addEventListener("mouseleave", () => places[p.id].classList.remove("hover"));
    svg.appendChild(sign);
    const g = places[p.id];
    if (done) g.classList.add("lit");
    if (p.id === "observatory" && bells === 7) g.classList.add("lit");
    g.addEventListener("click", () => onOpen(p.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(p.id); } });
  }
  // "this way" arrow for first-time visitors
  svg.appendChild(G(1060, GROUND + 250, [
    el("rect", { x: -4, y: -60, width: 8, height: 60, fill: C.wood3 }),
    P("M -110 -96 H 100 L 126 -76 L 100 -56 H -110 Z", C.wood), flatCap(-110, 100, -96, 6),
    el("text", { x: -4, y: -70, class: "world-label", text: "DRAG TO EXPLORE" })
  ], { class: "arrow-sign" }));
  // falling snow over everything
  const snowG = el("g", { class: "snowfall", "aria-hidden": "true" });
  for (let i = 0; i < 260; i++) snowG.appendChild(el("circle", { cx: rand() * W, cy: rand() * H, r: rand() * 3.4 + 1.2, fill: "#fff", opacity: 0.9, style: `animation-delay:${(-rand() * 16).toFixed(2)}s;animation-duration:${(10 + rand() * 10).toFixed(2)}s` }));
  svg.appendChild(snowG);
  const gramo = svg.querySelector(".gramophone");
  gramo.addEventListener("click", onMusic);
  gramo.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onMusic(); } });
  return { svg, places, sleigh, gramo };
}
