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
  for (let i = 0; i < 24; i++) spokes.appendChild(el("circle", { cx: r * Math.cos(i * Math.PI / 12), cy: r * Math.sin(i * Math.PI / 12), r: 5, fill: [C.yellow, C.red, C.firC, C.blue][i % 4], class: "bulb rim" }));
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

/* ------------------------------------------------------------------ one big map that fits the screen */
/* Each entry: a builder and its spot in the landscape layout (2400 x 1350) and the portrait layout (1200 x 2160):
   [x, y, scale]. Places also carry a sign. */

const PLACE_DRAW = {
  hangar, tree: townTree, kitchen: cottage,
  pond: (x, y) => G(x, y, [el("g", { transform: "scale(1.5)" }, [pondArt(0, 0)])]),
  rooftops: (x, y) => G(x, y, [el("g", { transform: "scale(1.15)" }, [houseRow(0, 0)])]),
  field: (x, y) => G(x, y, [el("g", { transform: "scale(1.25)" }, [forts(0, 0)])]),
  belfry,
  observatory: (x, y) => G(x, y, [el("g", { transform: "scale(1.2)" }, [observatory(0, 0)])])
};
const PLACE_META = {
  hangar: { num: "IV", col: C.red, sign: [0, 40] }, tree: { num: "I", col: C.firA, sign: [0, 46] }, kitchen: { num: "II", col: C.orange2, sign: [0, 40] },
  pond: { num: "V", col: C.teal2, sign: [0, 96] }, rooftops: { num: "VI", col: C.blue2, sign: [230, 44] }, field: { num: "VII", col: C.navy, sign: [0, 44] },
  belfry: { num: "III", col: C.purple2, sign: [0, 40] }, observatory: { num: "★", col: C.gold2, sign: [0, 40] }
};

const LAYOUT = {
  land: {
    W: 2400, H: 1350, sign: 1,
    rows: [600, 880, 1230],
    places: {
      observatory: [2235, 500, 0.6], belfry: [1950, 600, 0.6],
      kitchen: [560, 880, 0.72], pond: [960, 845, 0.72], rooftops: [1250, 885, 0.72],
      hangar: [790, 1230, 0.9], tree: [1185, 1215, 0.9], field: [1830, 1225, 0.88]
    },
    deco: [
      ["skiHill", 90, 600, 0.55], ["workshop", 830, 600, 0.55], ["ferris", 1240, 497, 0.55], ["cottages", 1430, 610, 0.55],
      ["stable", 170, 880, 0.72], ["reindeer", 70, 885, 0.8], ["reindeer", 300, 895, 0.75], ["flight", 1960, 905, 0.68],
      ["board", 30, 1205, 0.88], ["stall", 1440, 1240, 0.85], ["post", 2210, 1225, 0.85], ["snowman", 1560, 1265, 0.8], ["snowman", 2060, 900, 0.6],
      ["candy", 470, 905, 0.7], ["candy", 650, 905, 0.7], ["ginger", 610, 915, 1], ["lamp", 990, 1260, 0.85], ["lamp", 1390, 1250, 0.85], ["lamp", 1115, 900, 0.7],
      ["hut", 1080, 850, 0.6], ["sled", 1720, 620, 0.55]
    ],
    sleigh: [400, 1265, 0.85], pip: [345, 1300, 1.05], gramo: [985, 1300, 0.8], krampus: [2090, 1170, 0.75],
    path: "M 300 1290 Q 1300 1305 2330 1290 Q 2390 1100 2250 935 Q 1200 950 110 930 Q 30 790 140 650 Q 1100 665 1870 650 Q 2060 630 2190 540",
    track: 1338
  },
  port: {
    W: 1200, H: 2160, sign: 1.3,
    rows: [520, 790, 1080, 1410, 1760, 2060],
    places: {
      observatory: [1010, 360, 0.5], belfry: [830, 520, 0.5],
      kitchen: [230, 1080, 0.62], pond: [800, 1050, 0.62],
      rooftops: [330, 1410, 0.66], field: [960, 1405, 0.7],
      hangar: [250, 1760, 0.8], tree: [710, 1745, 0.8]
    },
    deco: [
      ["skiHill", 20, 520, 0.42], ["ferris", 540, 430, 0.45],
      ["workshop", 250, 790, 0.5], ["cottages", 560, 800, 0.48],
      ["flight", 1020, 815, 0.4], ["stable", 120, 1410, 0.6],
      ["post", 1040, 1760, 0.7],
      ["board", 20, 2080, 0.78], ["stall", 1010, 2075, 0.75], ["snowman", 880, 2090, 0.7], ["lamp", 470, 1780, 0.8], ["lamp", 820, 1780, 0.8]
    ],
    sleigh: [420, 2085, 0.8], pip: [360, 2120, 0.95], gramo: [720, 2120, 0.8], krampus: [1110, 1340, 0.6],
    path: "M 120 2135 Q 600 2150 1130 2130 Q 1180 1980 1060 1810 Q 600 1830 80 1800 Q 20 1620 120 1460 Q 600 1475 1110 1450 Q 1180 1290 1050 1130 Q 600 1140 80 1120 Q 20 960 120 830 Q 600 840 1100 820 Q 1180 700 1060 570 Q 900 560 880 540",
    track: 2150
  }
};

function decoBuild(kind, story) {
  switch (kind) {
    case "skiHill": return skiHill(0, 0);
    case "workshop": return workshop(0, 0);
    case "ferris": return ferrisWheel(0, 0);
    case "cottages": return cottageRow(0, 0);
    case "stable": return stable(0, 0);
    case "reindeer": return reindeer(0, 0, 1);
    case "flight": return flightSchool(0, 0);
    case "board": return noticeBoard(0, 0, story);
    case "stall": return stall(0, 0, C.red, C.snow, [mug(-50, -44, C.red), mug(-20, -44, C.snow), mug(10, -44, C.yellow), mug(40, -44, C.firB), el("text", { x: 0, y: -16, class: "world-label small", text: "COCOA" })]);
    case "post": return postOffice(0, 0);
    case "snowman": return snowman(0, 0, 1);
    case "candy": return candyCane(0, 0);
    case "ginger": return gingerMan(0, 0, 1.3);
    case "lamp": return lampPost(0, 0);
    case "hut": return iceHut(0, 0);
    case "sled": return sledders(0, 0);
    case "gingerHouse": return gingerHouse();
    case "carolers": return carolers();
    case "gifts": return giftPile();
    case "nutcracker": return nutcracker();
    case "snowfamily": return el("g", {}, [snowman(-30, 0, 1, C.red), snowman(34, 6, 0.62, C.firB), snowman(66, 8, 0.45, C.blue)]);
    case "skaters": return el("g", {}, [el("g", { class: "skate-a" }, [penguin(0, 0, 1)]), el("g", { class: "skate-b" }, [penguin(70, 14, 0.8)])]);
    case "bunting": return bunting();
    case "cane": return candyCane(0, 0, 60);
    case "lightDeer": return lightDeer();
    case "globe": return snowGlobe();
    case "ice": return iceSculpture();
    case "mailbox": return santaMailbox();
    case "arch": return caneArch();
    case "baubles": return marketStall("ornaments");
    case "gingerStall": return marketStall("ginger");
  }
  return el("g");
}

function gingerHouse() {
  const w = 120, h = 70, brown = "#c27a43", dark = "#8c4f26";
  const gum = [C.red, C.firC, C.yellow, C.pink, C.blue];
  const kids = [shadow(0, 2, 80, 9),
    el("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 4, fill: brown }),
    P(`M ${-w / 2 - 14} ${-h + 6} L 0 ${-h - 56} L ${w / 2 + 14} ${-h + 6} Z`, dark),
    P(`M ${-w / 2 - 14} ${-h + 6} L 0 ${-h - 56} L ${w / 2 + 14} ${-h + 6}`, "none", { stroke: "#fff", "stroke-width": 8, "stroke-linejoin": "round", "stroke-linecap": "round" }),
    P(`M ${-w / 2} ${-h + 2} ` + Array.from({ length: 8 }, () => `q ${w / 16} 12 ${w / 8} 0`).join(" "), "none", { stroke: "#fff", "stroke-width": 5, "stroke-linecap": "round" }),
    win(-46, -h + 18, 18, 18), win(28, -h + 18, 18, 18),
    P("M -14 0 V -34 Q 0 -48 14 -34 V 0 Z", "#6b3a1c"), el("circle", { cx: 0, cy: -52, r: 8, fill: "#fff" }),
    P("M 0 -52 L 0 -60 A 8 8 0 0 1 7 -56 Z M 0 -52 L -7 -48 A 8 8 0 0 1 -7 -56 Z M 0 -52 L 7 -48 A 8 8 0 0 1 0 -44 Z", C.red),
    candyCane(-w / 2 - 8, 0, 50), el("g", { transform: "scale(-1 1)" }, [candyCane(-w / 2 - 8, 0, 50)])];
  for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, x = -w / 2 - 14 + (w + 28) * t, y = -h + 6 - (1 - Math.abs(t - 0.5) * 2) * 62 + 10; kids.push(el("circle", { cx: x, cy: y, r: 5.5, fill: gum[i % 5] })); }
  for (let i = 0; i < 6; i++) kids.push(el("circle", { cx: -w / 2 + 10 + i * 20, cy: -6, r: 3.5, fill: gum[(i + 2) % 5] }));
  return el("g", {}, kids);
}

function carolers() {
  const kids = [shadow(30, 2, 90, 8)];
  [[0, C.red], [36, C.firB], [70, C.purple]].forEach(([x, hat]) => kids.push(elf(x, 0, 0.9, hat, true)));
  kids.push(el("rect", { x: 22, y: -44, width: 26, height: 18, rx: 2, fill: C.red2, transform: "rotate(-8 35 -35)" }), el("rect", { x: 25, y: -41, width: 20, height: 12, fill: "#fff", transform: "rotate(-8 35 -35)" }));
  kids.push(P("M 94 0 V -84", "none", { stroke: C.wood3, "stroke-width": 4 }), P("M 94 -84 h 12", "none", { stroke: C.wood3, "stroke-width": 3 }),
    el("rect", { x: 100, y: -84, width: 12, height: 16, rx: 3, fill: C.ink }), el("rect", { x: 102, y: -81, width: 8, height: 10, rx: 2, class: "win", fill: C.winOn }));
  ["♪", "♫", "♪"].forEach((n, i) => kids.push(el("text", { x: 10 + i * 30, y: -86 - i * 6, class: "note carol-note", style: `animation-delay:${i * 0.9}s`, text: n })));
  return el("g", {}, kids);
}

function giftPile() {
  return el("g", {}, [shadow(0, 2, 70, 8), giftBox(-40, 0, 34, 30, C.red, C.yellow), giftBox(-4, 0, 30, 40, C.firB, C.red), giftBox(30, 0, 30, 24, C.blue, C.snow), giftBox(56, 0, 22, 18, C.yellow, C.purple),
    giftBox(-22, -30, 24, 20, C.purple, C.snow), giftBox(12, -40, 22, 22, C.pink, C.firB), giftBox(-6, -60, 16, 14, C.yellow, C.red)]);
}

function nutcracker() {
  return el("g", {}, [shadow(0, 2, 40, 7),
    el("rect", { x: -26, y: -16, width: 52, height: 16, rx: 3, fill: C.navy }), el("rect", { x: -26, y: -16, width: 52, height: 4, fill: C.gold2 }),
    el("rect", { x: -14, y: -60, width: 11, height: 44, fill: C.snow }), el("rect", { x: 3, y: -60, width: 11, height: 44, fill: C.snow }),
    el("rect", { x: -15, y: -30, width: 13, height: 14, fill: C.ink }), el("rect", { x: 2, y: -30, width: 13, height: 14, fill: C.ink }),
    el("rect", { x: -18, y: -112, width: 36, height: 54, rx: 5, fill: C.red }), el("rect", { x: -18, y: -66, width: 36, height: 8, fill: C.ink }), el("rect", { x: -4, y: -67, width: 8, height: 10, fill: C.gold2 }),
    ...[-100, -88, -76].map((y) => el("circle", { cx: 0, cy: y, r: 2.5, fill: C.gold2 })),
    el("rect", { x: -26, y: -110, width: 8, height: 40, rx: 4, fill: C.red2 }), el("rect", { x: 18, y: -110, width: 8, height: 40, rx: 4, fill: C.red2 }),
    el("rect", { x: -13, y: -138, width: 26, height: 28, rx: 4, fill: C.skin }), el("rect", { x: -13, y: -122, width: 26, height: 12, fill: "#fff" }),
    el("circle", { cx: -5, cy: -128, r: 2, fill: C.ink }), el("circle", { cx: 5, cy: -128, r: 2, fill: C.ink }), el("circle", { cx: -8, cy: -122, r: 3, fill: C.cheek }), el("circle", { cx: 8, cy: -122, r: 3, fill: C.cheek }),
    el("rect", { x: -15, y: -176, width: 30, height: 40, rx: 4, fill: C.ink }), el("rect", { x: -15, y: -146, width: 30, height: 6, fill: C.gold2 }), P("M 0 -176 l 0 -12", "none", { stroke: C.gold2, "stroke-width": 5, "stroke-linecap": "round" })]);
}

function bunting() {
  const span = 200, kids = [];
  const cols = [C.red, C.firB, C.yellow, C.snow];
  kids.push(el("rect", { x: -span / 2 - 4, y: -120, width: 8, height: 120, fill: C.wood3 }), el("rect", { x: span / 2 - 4, y: -120, width: 8, height: 120, fill: C.wood3 }));
  kids.push(el("circle", { cx: -span / 2, cy: -124, r: 7, fill: C.gold2 }), el("circle", { cx: span / 2, cy: -124, r: 7, fill: C.gold2 }));
  kids.push(P(`M ${-span / 2} -112 Q 0 -70 ${span / 2} -112`, "none", { stroke: C.ink, "stroke-width": 2 }));
  for (let i = 1; i < 12; i++) {
    const t = i / 12, x = -span / 2 + span * t, y = -112 + 4 * t * (1 - t) * 21 * 2;
    kids.push(P(`M ${x - 7} ${y} L ${x + 7} ${y} L ${x} ${y + 18} Z`, cols[i % 4]));
    if (i % 2) kids.push(el("circle", { cx: x, cy: y - 1, r: 3, fill: C.yellow, class: "bulb" }));
  }
  return el("g", {}, kids);
}

/* the night sky: stars above the peaks, a big moon, the northern lights and shooting stars */
const FAR = [[-40, 420], [140, 250], [330, 380], [520, 200], [760, 360], [930, 230], [1150, 380], [1340, 180], [1560, 340], [1720, 220], [1900, 330], [2130, 160], [2400, 330], [2500, 300]];
function farY(x) {
  if (x <= FAR[0][0] || x >= FAR[FAR.length - 1][0]) return 300;
  for (let i = 0; i < FAR.length - 1; i++) { const [ax, ay] = FAR[i], [bx, by] = FAR[i + 1]; if (x <= bx) return ay + (by - ay) * (x - ax) / (bx - ax); }
  return 300;
}
function nightSky(W, H) {
  const g = el("g", { class: "night-sky", "aria-hidden": "true" });
  g.appendChild(at(-200, -40, 1.6, [aurora(0, 0, 1700)], { class: "aurora-night" }));
  for (let i = 0; i < 300; i++) {
    const x = -600 + rand() * (W + 1200), top = Math.min(farY(x) - 24, 360), y = -400 + rand() * (top + 400);
    g.appendChild(el("circle", { cx: x, cy: y, r: 0.8 + rand() * rand() * 3, fill: "#fff", opacity: 0.45 + rand() * 0.55, class: i % 4 ? null : "twinkle", style: i % 4 ? null : `animation-delay:${(-rand() * 3).toFixed(2)}s` }));
  }
  g.appendChild(el("circle", { cx: 1560, cy: 120, r: 170, fill: "url(#moonglow)" }));
  g.appendChild(el("circle", { cx: 1560, cy: 120, r: 58, fill: "#fdf8e4" }));
  [[-18, -14, 10], [16, 10, 14], [8, -22, 6], [-20, 20, 7]].forEach(([dx, dy, r]) => g.appendChild(el("circle", { cx: 1560 + dx, cy: 120 + dy, r, fill: "#ece4c4", opacity: 0.7 })));
  [[300, 60, 0], [1100, 30, 4.5], [2000, 90, 9], [700, 140, 13.5]].forEach(([x, y, d]) =>
    g.appendChild(el("g", { transform: `translate(${x} ${y}) rotate(20)` }, [el("g", { class: "shooting", style: `animation-delay:${d}s` }, [el("rect", { x: -160, y: -1.5, width: 160, height: 3, rx: 1.5, fill: "url(#shoot)" }), el("circle", { r: 3, fill: "#fff" })])])));
  return g;
}

/* Santa's sleigh and eight... well, four reindeer, flying across the moon */
function flyingDeer(x, rudolph) {
  const body = "#a87046", ant = "#e8cf9c";
  return el("g", { transform: `translate(${x} 0)` }, [
    P("M -16 6 l -12 8 M -11 6 l -8 12 M 14 6 l 12 4 M 10 7 l 9 11", "none", { stroke: body, "stroke-width": 4, "stroke-linecap": "round" }),
    el("ellipse", { cx: 0, cy: 0, rx: 22, ry: 10, fill: body }),
    P("M 14 -4 L 24 -18 L 34 -19 L 37 -14 L 27 -9 Z", body),
    P("M 25 -18 l -5 -11 m 2 5 l -6 -3 M 29 -19 l 2 -11 m -1 5 l 6 -3", "none", { stroke: ant, "stroke-width": 2.5, "stroke-linecap": "round" }),
    P("M -21 -3 l -7 -4", "none", { stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round" }),
    el("circle", { cx: 37, cy: -15, r: rudolph ? 4 : 2.5, fill: rudolph ? "#ff3b3b" : "#3a2414" }),
    rudolph ? el("circle", { cx: 37, cy: -15, r: 14, fill: "#ff3b3b", opacity: 0.35, class: "nose" }) : null,
    el("path", { d: "M -12 -8 h 22", stroke: C.red, "stroke-width": 3 })
  ]);
}
function santaFlight() {
  const kids = [];
  for (let i = 0; i < 16; i++) kids.push(el("circle", { cx: -90 - i * 20, cy: 6 + Math.sin(i) * 8 + i * 2, r: Math.max(0.8, 3.2 - i * 0.16), fill: "#fff3b0", class: "twinkle", style: `animation-delay:${(-i * 0.2).toFixed(1)}s` }));
  kids.push(P("M 36 -40 Q 150 -64 330 -46", "none", { stroke: "#f1dca0", "stroke-width": 2 }));
  [100, 162, 224, 290].forEach((x, k) => kids.push(el("g", { transform: `translate(0 ${-42 + (k % 2) * -6})` }, [flyingDeer(x, k === 3)])));
  kids.push(
    P("M -60 -60 Q -82 -104 -42 -108 Q -16 -100 -26 -60 Z", "#8a5a30"), giftBox(-56, -78, 14, 12, C.firC, C.yellow), giftBox(-38, -84, 12, 14, C.blue, C.snow),
    el("circle", { cx: 0, cy: -72, r: 18, fill: C.red }), el("rect", { x: -16, y: -70, width: 32, height: 6, fill: C.ink }),
    el("circle", { cx: 6, cy: -96, r: 10, fill: C.skin }), P("M -2 -94 Q 6 -76 16 -92 Q 10 -86 6 -88 Q 2 -86 -2 -94 Z", "#fff"),
    P("M -4 -102 Q 6 -124 22 -110 Q 26 -102 14 -104 Z", C.red), el("circle", { cx: 24, cy: -108, r: 4, fill: "#fff" }), el("rect", { x: -4, y: -106, width: 20, height: 6, rx: 3, fill: "#fff" }),
    P("M 12 -72 L 36 -44", "none", { stroke: C.red, "stroke-width": 7, "stroke-linecap": "round" }),
    P("M -76 -22 Q -84 -62 -44 -60 L 30 -60 Q 52 -60 48 -38 L 42 -10 H -64 Z", C.red),
    P("M -66 -36 H 42", "none", { stroke: C.gold, "stroke-width": 4, "stroke-linecap": "round" }),
    P("M -88 6 H 44 Q 64 6 60 -16", "none", { stroke: C.gold2, "stroke-width": 5, "stroke-linecap": "round" }),
    P("M -40 -10 V 6 M 20 -10 V 6", "none", { stroke: C.gold2, "stroke-width": 4 }));
  const g = el("g", { class: "santa", "aria-hidden": "true" }, [el("g", { transform: "scale(0.5)" }, kids)]);
  g.appendChild(el("animateMotion", { dur: "36s", repeatCount: "indefinite", begin: "2s", keyPoints: "0;1;1", keyTimes: "0;0.62;1", calcMode: "linear", rotate: "auto" }, [el("mpath", { href: "#santapath" })]));
  return g;
}

/* garlands for the bigger buildings, and a glow for every window and bulb once it is dark */
const GARLAND = { kitchen: 0.5, hangar: 0.3, rooftops: 0.5, belfry: 0.62, observatory: 0.5, workshop: 0.36, post: 0.4, stable: 0.36, stall: 0.18, flight: 0.2, gingerHouse: 0.62, hut: 0.5 };
function garland(x0, x1, y, n) {
  const cols = [C.red, C.yellow, C.firC, C.blue, C.pink];
  const g = el("g", { class: "garland" });
  const sw = (x1 - x0) / n, sag = Math.min(12, sw * 0.18);
  let d = `M ${x0} ${y}`;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * sw, b = a + sw;
    d += ` Q ${a + sw / 2} ${y + sag * 2} ${b} ${y}`;
  }
  g.appendChild(P(d, "none", { stroke: C.ink, "stroke-width": 1.2, opacity: 0.55 }));
  let k = 0;
  for (let i = 0; i < n; i++) for (const t of [0.2, 0.5, 0.8]) {
    const a = x0 + i * sw, bx = a + sw * t, by = y + 2 * t * (1 - t) * sag * 2 + 3;
    g.appendChild(el("circle", { cx: bx, cy: by, r: 3.2, fill: cols[k++ % 5], class: "bulb" }));
  }
  return g;
}
export function decorate(svg) {
  const land = svg.querySelector(".land");
  if (!land || land.dataset.dressed) return;
  land.dataset.dressed = 1;
  const add = (host, f) => {
    const b = host.getBBox();
    if (!b.width) return;
    const x0 = b.x + b.width * 0.08, x1 = b.x + b.width * 0.92;
    host.appendChild(garland(x0, x1, b.y + b.height * f, Math.max(2, Math.round((x1 - x0) / 34))));
  };
  land.querySelectorAll(".place").forEach((p) => { const f = GARLAND[p.dataset.id]; if (f) add(p.querySelector(".lift"), f); });
  land.querySelectorAll(".deco").forEach((d) => { const f = GARLAND[d.dataset.kind]; if (f) add(d, f); });
}
export function lightUp(svg, phase) {
  const lights = svg.querySelector(".lights"), land = svg.querySelector(".land");
  if (!lights || phase === "day") return;
  lights.innerHTML = "";
  const night = phase === "night";
  const base = land.getCTM();
  if (!base) return;
  const inv = base.inverse();
  const mat = (e) => inv.multiply(e.getCTM());
  const halos = el("g", { class: "halos" }), cores = el("g", { class: "cores" });
  lights.append(halos, cores);
  const mirrors = {};
  const layer = (e, which) => {
    const p = e.closest(".place");
    if (!p) return which;
    const id = p.dataset.id;
    if (!mirrors[id]) {
      mirrors[id] = [el("g", { class: "mirror" }), el("g", { class: "mirror" })];
      halos.appendChild(mirrors[id][0]); cores.appendChild(mirrors[id][1]);
      const on = () => mirrors[id].forEach((m) => m.classList.add("hover")), off = () => mirrors[id].forEach((m) => m.classList.remove("hover"));
      p.addEventListener("mouseenter", on); p.addEventListener("mouseleave", off); p.addEventListener("focus", on); p.addEventListener("blur", off);
    }
    return mirrors[id][which === halos ? 0 : 1];
  };
  const skip = ".ferris, .walker, .train, .krampus-peek, .smoke, .sleigh, .cab, .yeti";
  const grads = {};
  const gradFor = (col) => {
    if (grads[col]) return grads[col];
    const id = "g" + col.replace(/[^0-9a-z]/gi, "");
    svg.querySelector("defs").appendChild(el("radialGradient", { id }, [el("stop", { offset: 0, "stop-color": col, "stop-opacity": 0.7 }), el("stop", { offset: 1, "stop-color": col, "stop-opacity": 0 })]));
    return (grads[col] = `url(#${id})`);
  };
  land.querySelectorAll(".win").forEach((w) => {
    if (w.closest(skip)) return;
    const m = mat(w), b = w.getBBox(), sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    const c = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(m);
    layer(w, halos).appendChild(el("circle", { cx: c.x, cy: c.y, r: Math.max(b.width, b.height) * sc * 2.2 + (night ? 10 : 4), fill: "url(#halo)", opacity: night ? 1 : 0.6 }));
    layer(w, cores).appendChild(el("rect", { x: b.x, y: b.y, width: b.width, height: b.height, rx: w.getAttribute("rx") || 0, fill: "#ffe48a", opacity: night ? 0.95 : 0.7, transform: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})` }));
  });
  let n = 0;
  land.querySelectorAll(".bulb, .light").forEach((e) => {
    if (e.closest(skip)) return;
    const m = mat(e), b = e.getBBox(), sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    const c = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(m);
    const col = e.getAttribute("fill") || C.yellow, r = Math.max(1.6, (Math.max(b.width, b.height) / 2) * sc);
    layer(e, halos).appendChild(el("circle", { cx: c.x, cy: c.y, r: night ? r * 5 + 4 : r * 3 + 2, fill: gradFor(col), opacity: night ? 1 : 0.6 }));
    layer(e, cores).appendChild(el("circle", { cx: c.x, cy: c.y, r: r * 1.05, fill: col, class: n++ % 3 ? "core" : "core tw", style: `animation-delay:${(-(n * 0.37) % 2).toFixed(2)}s` }));
  });
  if (!night) return;
  // the Ferris wheel keeps turning, so its ring of lights turns with it
  land.querySelectorAll(".ferris").forEach((sp) => {
    const rim = [...sp.querySelectorAll(".rim")];
    if (!rim.length) return;
    const m = mat(sp.parentNode);
    const ring = el("g", { class: "ferris" });
    rim.forEach((r, i) => { const col = r.getAttribute("fill"); ring.append(el("circle", { cx: r.getAttribute("cx"), cy: r.getAttribute("cy"), r: 20, fill: gradFor(col) }), el("circle", { cx: r.getAttribute("cx"), cy: r.getAttribute("cy"), r: 5.5, fill: col, class: i % 2 ? "core tw" : "core" })); });
    cores.appendChild(el("g", { transform: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})` }, [ring]));
  });
}

/* a faint ski resort on the far peak above the workshop */
function skiResort() {
  const g = el("g", { class: "resort", opacity: 0.55 });
  const runs = ["M 516 214 Q 470 262 498 312 Q 526 356 470 402", "M 528 214 Q 600 274 566 326 Q 538 366 604 408", "M 506 222 Q 420 280 410 330 Q 400 370 380 392"];
  g.appendChild(el("defs", {}, runs.map((d, i) => el("path", { id: "run" + i, d }))));
  // trees speckling the slope, kept off the runs
  for (let i = 0; i < 70; i++) {
    const x = 360 + rand() * 330, y = 250 + rand() * 160;
    const edge = Math.abs(x - 520) * 0.95 + 200;
    if (y < edge + 10) continue;
    if (Math.abs(x - (498 - (y - 312) * 0.3)) < 18 || Math.abs(x - 566) < 16 || Math.abs(x - 410) < 16) continue;
    g.appendChild(P(`M ${x} ${y - 9} L ${x - 4} ${y} L ${x + 4} ${y} Z`, "#6fa9c2"));
  }
  runs.forEach((d) => { g.appendChild(P(d, "none", { stroke: "#ffffff", "stroke-width": 11, "stroke-linecap": "round" })); g.appendChild(P(d, "none", { stroke: "#cfe7f2", "stroke-width": 2, "stroke-dasharray": "2 8" })); });
  // run lights, for the night skiing
  runs.forEach((d, i) => {
    const pts = { 0: [[505, 240], [482, 275], [500, 312], [515, 350], [488, 385]], 1: [[548, 240], [574, 280], [565, 320], [553, 355], [585, 392]], 2: [[470, 245], [432, 285], [410, 330], [398, 366]] }[i];
    pts.forEach(([x, y]) => g.appendChild(el("circle", { cx: x + 9, cy: y, r: 1.8, fill: "#fff3b0", class: "bulb" })));
  });
  // chairlift
  g.appendChild(el("path", { id: "lift", d: "M 590 404 L 532 222", stroke: "#5b6f8f", "stroke-width": 1.4, fill: "none" }));
  g.appendChild(P("M 594 404 L 536 222", "none", { stroke: "#5b6f8f", "stroke-width": 1 }));
  [[578, 368], [562, 318], [547, 270]].forEach(([x, y]) => g.appendChild(P(`M ${x} ${y} v 14`, "none", { stroke: "#5b6f8f", "stroke-width": 2 })));
  for (let i = 0; i < 5; i++) {
    const c = el("g", {}, [P("M 0 0 v 5 h -4 v 3 h 8", "none", { stroke: "#46587a", "stroke-width": 1.4 })]);
    c.appendChild(el("animateMotion", { dur: "20s", begin: `${-i * 4}s`, repeatCount: "indefinite" }, [el("mpath", { href: "#lift" })]));
    g.appendChild(c);
  }
  // top station and the lodge at the bottom
  g.appendChild(el("rect", { x: 524, y: 212, width: 16, height: 12, fill: "#a85c5c" }), P("M 522 212 L 532 204 L 542 212 Z", "#fff"));
  g.appendChild(el("g", { transform: "translate(600 412)" }, [
    el("rect", { x: -26, y: -16, width: 52, height: 16, fill: "#b5764f" }), P("M -32 -14 L 0 -40 L 32 -14 Z", "#7d4a3a"), P("M -32 -14 L 0 -40 L 32 -14", "none", { stroke: "#fff", "stroke-width": 3 }),
    el("rect", { x: -20, y: -12, width: 8, height: 7, class: "win", fill: C.winOff }), el("rect", { x: -4, y: -12, width: 8, height: 7, class: "win", fill: C.winOff }), el("rect", { x: 12, y: -12, width: 8, height: 7, class: "win", fill: C.winOff }),
    el("rect", { x: -3, y: -32, width: 6, height: 6, rx: 3, class: "win", fill: C.winOff })]));
  g.appendChild(el("text", { x: 600, y: 365, class: "world-label", style: "font-size:9px;fill:#4a6b8a", text: "" }));
  // skiers
  [[0, 0, C.red], [1, -3, C.blue], [2, -6, C.purple], [0, -8, C.firB], [1, -10, C.yellow]].forEach(([r, begin, col]) => {
    const s = el("g", {}, [el("circle", { cx: 0, cy: -4, r: 2.4, fill: col }), P("M -3 0 h 6", "none", { stroke: "#334", "stroke-width": 1 })]);
    s.appendChild(el("animateMotion", { dur: "12s", begin: begin + "s", repeatCount: "indefinite" }, [el("mpath", { href: "#run" + r })]));
    g.appendChild(s);
  });
  return g;
}

/* a huge yeti who now and then peeks over the ridge behind the village */
function yeti() {
  const fur = "#f4fbff", fur2 = "#d5e8f3", face = "#9fc3dc";
  let shag = "M -120 140 ";
  for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI, r = 120 + (i % 2 ? 14 : 0); shag += `L ${Math.cos(a) * r * 1.05} ${40 + Math.sin(a) * r} `; }
  shag += "L 150 130 Q 170 170 176 240 L -176 240 Q -170 170 -150 130 Z";
  const paw = (x, y, flip) => el("g", { transform: `translate(${x} ${y}) scale(${flip} 1)` }, [
    P("M -40 40 Q -46 -6 -10 -14 Q 26 -18 30 6 L 36 40 Z", fur), P("M -40 40 Q -46 -6 -10 -14", "none", { stroke: fur2, "stroke-width": 4 }),
    P("M -16 -12 l 4 -9 M -2 -14 l 3 -10 M 12 -12 l 4 -9", "none", { stroke: "#5f7f99", "stroke-width": 4, "stroke-linecap": "round" })]);
  const body = el("g", { class: "yeti-body" }, [
    P(shag, fur), P("M -110 70 Q -60 0 0 -6 Q 60 0 110 70", "none", { stroke: fur2, "stroke-width": 6, opacity: 0.8 }),
    P("M -26 -78 Q -40 -118 -14 -126 Q -18 -100 -6 -82 Z", "#e7d9b8"), P("M 26 -78 Q 40 -118 14 -126 Q 18 -100 6 -82 Z", "#e7d9b8"),
    P("M -78 20 Q -80 -50 0 -52 Q 80 -50 78 20 Q 70 80 0 84 Q -70 80 -78 20 Z", face),
    P("M -60 -40 Q -36 -54 -12 -40 M 12 -40 Q 36 -54 60 -40", "none", { stroke: fur, "stroke-width": 10, "stroke-linecap": "round" }),
    el("g", { class: "yeti-eyes" }, [el("ellipse", { cx: -34, cy: -12, rx: 11, ry: 14, fill: "#1d2a44" }), el("ellipse", { cx: 34, cy: -12, rx: 11, ry: 14, fill: "#1d2a44" }),
      el("circle", { cx: -30, cy: -17, r: 4, fill: "#fff" }), el("circle", { cx: 38, cy: -17, r: 4, fill: "#fff" })]),
    el("ellipse", { cx: 0, cy: 14, rx: 12, ry: 8, fill: "#5f7f99" }),
    P("M -34 36 Q 0 62 34 36 Q 0 48 -34 36 Z", "#3b4d6e"), P("M -20 41 l 5 9 5 -7 Z M 20 41 l -5 9 -5 -7 Z", "#fff"),
    el("circle", { cx: -56, cy: 28, r: 9, fill: "#ffb4c0", opacity: 0.6 }), el("circle", { cx: 56, cy: 28, r: 9, fill: "#ffb4c0", opacity: 0.6 })
  ]);
  const wave = el("g", { class: "yeti-wave" }, [paw(0, 0, -1)]);
  return el("g", { transform: "translate(1560 440) scale(1.3)", "aria-hidden": "true" }, [el("g", { class: "yeti" }, [
    body, el("g", { transform: "translate(-104 62)" }, [paw(0, 0, 1)]), el("g", { transform: "translate(100 54)" }, [wave])])]);
}

/* a reindeer drawn in little white lights, like the ones on front lawns */
function lightDeer() {
  const g = el("g", {});
  const outline = [[-30, 0], [-28, -28], [-30, -42], [-10, -46], [14, -46], [24, -60], [30, -78], [40, -74], [34, -56], [26, -44], [22, -26], [24, 0]];
  g.appendChild(P("M " + outline.map((p) => p.join(" ")).join(" L "), "none", { stroke: "#c8d2e0", "stroke-width": 1.5 }));
  g.appendChild(P("M 30 -78 l -8 -18 m 4 8 l -10 -2 M 34 -78 l 6 -16 m -3 7 l 8 -4", "none", { stroke: "#c8d2e0", "stroke-width": 1.5 }));
  outline.forEach(([x, y]) => g.appendChild(el("circle", { cx: x, cy: y, r: 2.6, fill: "#fffbe2", class: "bulb" })));
  [[22, -96], [16, -86], [40, -94], [45, -90]].forEach(([x, y]) => g.appendChild(el("circle", { cx: x, cy: y, r: 2.4, fill: "#fffbe2", class: "bulb" })));
  return g;
}

function snowGlobe() {
  return el("g", {}, [shadow(0, 2, 60, 8),
    el("circle", { cx: 0, cy: -70, r: 56, fill: "#dff4ff", opacity: 0.55 }),
    P("M -50 -46 Q 0 -30 50 -46 L 46 -30 Q 0 -20 -46 -30 Z", "#fff"),
    fir(-20, -38, 0.42), fir(22, -36, 0.32),
    el("rect", { x: -6, y: -54, width: 14, height: 12, fill: C.red }), P("M -9 -54 L 1 -62 L 11 -54 Z", "#fff"),
    ...Array.from({ length: 14 }, (_, i) => el("circle", { cx: -38 + ((i * 37) % 76), cy: -110 + ((i * 23) % 60), r: 2, fill: "#fff", class: "globe-flake", style: `animation-delay:${(-i * 0.4).toFixed(1)}s` })),
    el("circle", { cx: 0, cy: -70, r: 56, fill: "none", stroke: "#fff", "stroke-width": 3, opacity: 0.9 }),
    P("M -30 -110 Q -44 -96 -46 -78", "none", { stroke: "#fff", "stroke-width": 6, "stroke-linecap": "round", opacity: 0.8 }),
    P("M -46 -22 L 46 -22 L 56 0 L -56 0 Z", "#8c4f26"), el("rect", { x: -56, y: -6, width: 112, height: 6, fill: C.gold2 })]);
}

function iceSculpture() {
  return el("g", { opacity: 0.85 }, [shadow(0, 2, 50, 7),
    el("rect", { x: -34, y: -18, width: 68, height: 18, rx: 3, fill: "#bfe6f6" }),
    P("M -26 -18 Q -30 -60 -6 -66 Q 16 -70 18 -50 Q 34 -54 30 -34 Q 26 -18 10 -18 Z", "#d8f3ff"),
    P("M -6 -66 Q -14 -92 2 -110 Q 8 -96 4 -86 Q 18 -96 12 -76", "#d8f3ff", { stroke: "#a9d9ee", "stroke-width": 2 }),
    P("M -20 -40 Q -4 -54 12 -36", "none", { stroke: "#ffffff", "stroke-width": 4, "stroke-linecap": "round" }),
    P("M -26 -18 Q -30 -60 -6 -66 Q 16 -70 18 -50 Q 34 -54 30 -34 Q 26 -18 10 -18", "none", { stroke: "#a9d9ee", "stroke-width": 2 })]);
}

function santaMailbox() {
  return el("g", {}, [shadow(0, 2, 30, 6), el("rect", { x: -4, y: -50, width: 8, height: 50, fill: C.navy }),
    P("M -22 -50 V -76 Q -22 -92 0 -92 Q 22 -92 22 -76 V -50 Z", C.red), el("rect", { x: -12, y: -80, width: 24, height: 4, rx: 2, fill: C.ink }),
    P("M -22 -76 Q -22 -92 0 -92 Q 22 -92 22 -76", "none", { stroke: "#fff", "stroke-width": 5 }),
    el("text", { x: 0, y: -58, class: "world-label small", style: "font-size:7px", text: "TO SANTA" }),
    el("rect", { x: 14, y: -100, width: 18, height: 12, fill: "#fff", transform: "rotate(18 23 -94)" }), P("M 14 -100 l 9 7 9 -3", "none", { stroke: C.red, "stroke-width": 1.4, transform: "rotate(18 23 -94)" })]);
}

function caneArch() {
  const kids = [candyCane(-80, 0, 130), el("g", { transform: "scale(-1 1)" }, [candyCane(-80, 0, 130)])];
  kids.push(P("M -70 -150 Q 0 -196 70 -150", "none", { stroke: C.firA, "stroke-width": 14, "stroke-linecap": "round" }));
  kids.push(P("M -70 -150 Q 0 -196 70 -150", "none", { stroke: C.firB, "stroke-width": 6, "stroke-dasharray": "4 6" }));
  for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t; kids.push(el("circle", { cx: -70 * u * u + 70 * t * t, cy: -150 * u * u - 2 * 196 * u * t / 1 * 0.5 * 2 + (-150) * t * t + 0, r: 4, fill: [C.red, C.yellow, C.blue][i % 3], class: "bulb" })); }
  kids.push(el("rect", { x: -54, y: -172, width: 108, height: 22, rx: 6, fill: C.red2 }), el("text", { x: 0, y: -156, class: "world-label", style: "font-size:11px", text: "MERRY CHRISTMAS" }));
  kids.push(wreath(0, -186, 10));
  return el("g", {}, kids);
}

function marketStall(kind) {
  const goods = kind === "ornaments"
    ? [C.red, C.blue, C.yellow, C.pink, C.firC].map((c, i) => el("circle", { cx: -48 + i * 24, cy: -48, r: 8, fill: c }))
    : [-48, -24, 0, 24, 48].map((x) => gingerMan(x, -30, 0.5));
  return stall(0, 0, kind === "ornaments" ? C.firB : C.purple, C.snow, [...goods, el("text", { x: 0, y: -16, class: "world-label small", text: kind === "ornaments" ? "BAUBLES" : "GINGERBREAD" })]);
}

/* the yeti once he has come down to live in town: sitting in the snow with a scarf and a cocoa */
function townYeti() {
  const fur = "#f4fbff", fur2 = "#d5e8f3", face = "#9fc3dc";
  let shag = "M -110 -10 ";
  for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI, r = i % 2 ? 112 : 100; shag += `L ${Math.cos(a) * r} ${-110 + Math.sin(a) * r * 1.05} `; }
  shag += "L 112 -10 Q 0 6 -110 -10 Z";
  return el("g", {}, [
    shadow(0, 2, 150, 14),
    el("ellipse", { cx: -56, cy: -10, rx: 40, ry: 22, fill: fur }), el("ellipse", { cx: 56, cy: -10, rx: 40, ry: 22, fill: fur }),
    P(shag, fur), P("M -90 -60 Q 0 -10 90 -60", "none", { stroke: fur2, "stroke-width": 6 }),
    el("ellipse", { cx: -64, cy: -8, rx: 22, ry: 12, fill: "#9fb6c8" }), el("ellipse", { cx: 64, cy: -8, rx: 22, ry: 12, fill: "#9fb6c8" }),
    P("M -26 -196 Q -40 -236 -14 -244 Q -18 -218 -6 -200 Z", "#e7d9b8"), P("M 26 -196 Q 40 -236 14 -244 Q 18 -218 6 -200 Z", "#e7d9b8"),
    P("M -60 -150 Q -62 -204 0 -206 Q 62 -204 60 -150 Q 54 -104 0 -102 Q -54 -104 -60 -150 Z", face),
    el("g", { class: "yeti-eyes" }, [el("ellipse", { cx: -26, cy: -166, rx: 8, ry: 10, fill: "#1d2a44" }), el("ellipse", { cx: 26, cy: -166, rx: 8, ry: 10, fill: "#1d2a44" }), el("circle", { cx: -23, cy: -170, r: 3, fill: "#fff" }), el("circle", { cx: 29, cy: -170, r: 3, fill: "#fff" })]),
    el("ellipse", { cx: 0, cy: -148, rx: 9, ry: 6, fill: "#5f7f99" }),
    P("M -24 -130 Q 0 -112 24 -130 Q 0 -122 -24 -130 Z", "#3b4d6e"), P("M -14 -127 l 4 7 4 -5 Z M 14 -127 l -4 7 -4 -5 Z", "#fff"),
    el("circle", { cx: -44, cy: -136, r: 7, fill: "#ffb4c0", opacity: 0.6 }), el("circle", { cx: 44, cy: -136, r: 7, fill: "#ffb4c0", opacity: 0.6 }),
    P("M -70 -100 Q 0 -80 70 -100 L 70 -86 Q 0 -66 -70 -86 Z", C.red), P("M -50 -96 l 0 14 M -30 -92 l 0 14 M -10 -90 l 0 14 M 10 -90 l 0 14 M 30 -92 l 0 14 M 50 -96 l 0 14", "none", { stroke: "#fff", "stroke-width": 5 }),
    P("M 36 -88 l 10 50 -18 4 -6 -50 Z", C.red), P("M 30 -60 h 16 M 32 -48 h 16", "none", { stroke: "#fff", "stroke-width": 4 }),
    el("g", { class: "ty-arm" }, [P("M -92 -90 Q -130 -60 -104 -40 Q -80 -30 -70 -60 Z", fur)]),
    el("g", {}, [P("M 88 -92 Q 120 -70 96 -50 Q 70 -46 66 -70 Z", fur),
      el("rect", { x: 84, y: -82, width: 26, height: 30, rx: 4, fill: C.red2 }), el("rect", { x: 84, y: -74, width: 26, height: 5, fill: "#fff" }),
      P("M 110 -76 q 12 2 0 16", "none", { stroke: C.red2, "stroke-width": 4 }), el("ellipse", { cx: 97, cy: -82, rx: 13, ry: 3, fill: "#6b3a1c" }),
      el("g", { class: "smoke" }, [el("circle", { cx: 94, cy: -96, r: 5, fill: "#fff", opacity: 0.8 }), el("circle", { cx: 100, cy: -110, r: 7, fill: "#fff", opacity: 0.5 })])])
  ]);
}

const at = (x, y, s, kids, extra = {}) => el("g", { transform: `translate(${x} ${y}) scale(${s})`, ...extra }, kids);

export function buildMap({ names, sealed, bells, onOpen, onMusic, story, portrait }) {
  seed = 11;
  const L = portrait ? LAYOUT.port : LAYOUT.land;
  const { W, H } = L;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "map-svg", preserveAspectRatio: "xMidYMid meet", role: "group", "aria-label": "The North Pole village" });
  svg.appendChild(el("defs", {}, [
    el("linearGradient", { id: "msky", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#2aa8dc" }), el("stop", { offset: (2000 / (2000 + (portrait ? 620 : 640))).toFixed(4), "stop-color": "#2aa8dc" }), el("stop", { offset: 1, "stop-color": "#bfeefa" })]),
    el("linearGradient", { id: "mnight", x1: 0, y1: 0, x2: 1, y2: 0 }, [el("stop", { offset: 0, "stop-color": "#2a3f8f", "stop-opacity": 0 }), el("stop", { offset: 1, "stop-color": "#1e2852", "stop-opacity": 0.9 })]),
    el("path", { id: "wpath", d: L.path }),
    el("path", { id: "wtrack", d: `M -300 ${L.track} H ${W + 300}` })
  ]));
  const skyH = portrait ? 620 : 640;
  svg.appendChild(el("rect", { x: -2000, y: -2000, width: W + 4000, height: skyH + 2000, fill: "url(#msky)" }));
  svg.appendChild(el("rect", { x: W * 0.55, y: 0, width: W * 0.45, height: skyH * 0.75, fill: "url(#mnight)" }));
  for (let i = 0; i < 70; i++) { const x = W * 0.6 + rand() * W * 0.4, y = rand() * skyH * 0.55; svg.appendChild(el("circle", { cx: x, cy: y, r: 1 + rand() * 2, fill: "#fff", opacity: 0.25 + 0.7 * (x - W * 0.6) / (W * 0.4), class: i % 5 ? null : "twinkle" })); }
  svg.appendChild(at(W * 0.55, portrait ? 60 : 40, portrait ? 0.5 : 0.9, [aurora(0, 0, 1000)]));
  svg.appendChild(el("circle", { cx: W * 0.86, cy: 90, r: 34, fill: "#fbf6dc" }), el("circle", { cx: W * 0.86 + 15, cy: 80, r: 30, fill: "#253468", opacity: 0.9 }));
  svg.appendChild(el("circle", { cx: W * 0.12, cy: 100, r: 100, fill: "#fff8d6", opacity: 0.3 }), el("circle", { cx: W * 0.12, cy: 100, r: 48, fill: "#fff6c4" }));
  for (const [fx, fy, s] of portrait ? [[0.35, 120, 0.7], [0.62, 220, 0.6], [0.2, 300, 0.5]] : [[0.3, 90, 0.8], [0.5, 160, 0.7], [0.68, 80, 0.6], [0.2, 260, 0.5]]) svg.appendChild(cloud(W * fx, fy, s));
  svg.appendChild(at(W * (portrait ? 0.5 : 0.42), portrait ? 260 : 230, portrait ? 0.5 : 0.6, [balloon(0, 0)], { class: "balloon-wrap" }));
  // mountains
  let d = `M -20 ${skyH + 40} L -20 ${skyH - 200}`, caps = "";
  for (let x = 0; x <= W; x += 240) { const pk = skyH - 260 - rand() * 150; d += ` L ${x + 120} ${pk} L ${x + 240} ${skyH - 180 - rand() * 50}`; caps += `M ${x + 120} ${pk} l -26 30 q 13 -8 26 6 q 13 -14 26 -6 Z `; }
  svg.appendChild(P(`M -2000 ${skyH + 40} V ${skyH - 200} H -20 ` + d.slice(d.indexOf("L", 2)) + ` L ${W + 20} ${skyH - 200} H ${W + 2000} V ${skyH + 40} Z`, "#a9dff2"));
  svg.appendChild(P(caps, C.snow));
  // terraces of snow, back to front
  const rows = L.rows;
  const edge = (y, col, rise = 0) => P(`M -2000 ${H + 2000} V ${y - 70} L -20 ${y - 70} Q ${W * 0.3} ${y - 110} ${W * 0.6} ${y - 80} Q ${W * 0.85} ${y - 60 - rise} ${W + 20} ${y - 120 - rise} L ${W + 2000} ${y - 120 - rise} V ${H + 2000} Z`, col);
  rows.forEach((y, i) => {
    const col = i % 2 ? C.snow : C.snow1;
    svg.appendChild(edge(y, col, i === 0 ? (portrait ? 140 : 160) : 0));
    svg.appendChild(P(`M -20 ${y - 70} Q ${W * 0.3} ${y - 110} ${W * 0.6} ${y - 80} Q ${W * 0.85} ${y - 60 - (i === 0 ? (portrait ? 140 : 160) : 0)} ${W + 20} ${y - 120 - (i === 0 ? (portrait ? 140 : 160) : 0)}`, "none", { stroke: C.snow2, "stroke-width": 4, opacity: 0.6 }));
  });
  // a hill under the belfry and the observatory
  const hillX = portrait ? 700 : 1800;
  svg.appendChild(P(`M ${hillX} ${rows[0] + 10} Q ${hillX + 160} ${rows[0] - 120} ${hillX + 300} ${rows[0] - 130} Q ${W - 80} ${rows[0] - 240} ${W + 20} ${rows[0] - 260} V ${rows[0] + 20} Z`, C.snow1));
  // the path
  svg.appendChild(el("use", { href: "#wpath", stroke: C.snow2, "stroke-width": 34, fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(el("use", { href: "#wpath", stroke: "#eef8fc", "stroke-width": 24, fill: "none", "stroke-linecap": "round" }));
  svg.appendChild(el("use", { href: "#wpath", stroke: C.snow2, "stroke-width": 4, fill: "none", "stroke-dasharray": "3 16" }));
  // trees along each terrace, behind its buildings
  rows.forEach((y, i) => {
    const s = portrait ? 0.35 + i * 0.08 : 0.45 + i * 0.16;
    for (let x = 20 + rand() * 60; x < W; x += (portrait ? 110 : 150) + rand() * 120) svg.appendChild(fir(x, y - (portrait ? 70 : 90) - rand() * 20, s * (0.8 + rand() * 0.4)));
  });

  // everything else, sorted back to front by its baseline
  const items = [];
  for (const [kind, x, y, s] of L.deco) items.push({ y, g: at(x, y, s, [decoBuild(kind, story)]) });
  const places = {};
  for (const [id, [x, y, s]] of Object.entries(L.places)) {
    const g = el("g", { class: "place", "data-id": id, tabindex: 0, role: "link", "aria-label": names[id] }, [el("g", { class: "lift" }, [at(x, y, s, [PLACE_DRAW[id](0, 0)])])]);
    places[id] = g;
    items.push({ y, g });
  }
  const [sx0, sy0, ss] = L.sleigh;
  const sleigh = at(sx0, sy0, ss, [
    shadow(60, 30, 100, 10),
    P("M 0 0 Q 8 -58 76 -56 L 126 -56 Q 160 -56 150 -20 L 142 10 H 10 Z", C.red),
    P("M 26 -32 H 130", "none", { stroke: C.gold, "stroke-width": 6, "stroke-linecap": "round" }),
    P("M -10 26 H 150 Q 176 26 170 -6", "none", { stroke: C.gold2, "stroke-width": 7, "stroke-linecap": "round" }),
    P("M 40 10 V 26 M 116 10 V 26", "none", { stroke: C.gold2, "stroke-width": 6 }),
    P("M 60 -56 Q 46 -92 80 -98 Q 110 -92 98 -56 Z", C.purple),
    el("rect", { x: 4, y: -82, width: 160, height: 5, rx: 2.5, fill: C.wood3 }),
    ...Array.from({ length: 7 }, (_, i) => bellIcon(14 + i * 23, -66, 0.85, i < bells)),
    el("rect", { x: 10, y: 40, width: 140, height: 30, rx: 15, fill: "#fff", stroke: C.snow2, "stroke-width": 2 }),
    el("text", { x: 80, y: 61, class: "gramo-text", text: `${bells} of 7 bells home` })
  ], { class: "sleigh" + (bells === 7 ? " ready" : "") });
  items.push({ y: sy0, g: sleigh });
  const gramo = at(L.gramo[0], L.gramo[1], L.gramo[2], [gramophone(0, 0)]);
  items.push({ y: L.gramo[1], g: gramo });
  items.push({ y: L.pip[1], g: at(L.pip[0], L.pip[1], L.pip[2], [elf(0, 0, 1.3, C.red)], { class: "pip-world" }) });
  items.push({ y: L.krampus[1], g: at(L.krampus[0], L.krampus[1], L.krampus[2], [el("g", { class: "krampus-peek" }, [krampus(1)])]) });
  items.sort((a, b) => a.y - b.y).forEach(({ g }) => svg.appendChild(g));

  // walkers along the path
  [[0, C.red, 70], [-20, C.firB, 80], [-45, C.purple, 75], [-60, C.blue, 90]].forEach(([begin, hat, dur]) => {
    const w = el("g", { class: "walker" }, [el("g", { transform: `translate(0 6) scale(${portrait ? 0.5 : 0.55})` }, [elf(0, 0, 1, hat)])]);
    w.appendChild(el("animateMotion", { dur: dur + "s", repeatCount: "indefinite", begin: begin + "s" }, [el("mpath", { href: "#wpath" })]));
    svg.appendChild(w);
  });
  // the toy train along the bottom
  svg.appendChild(el("rect", { x: -2000, y: L.track - 4, width: W + 4000, height: 6, fill: C.wood2, opacity: 0.5 }));
  const train = el("g", { class: "train" }, [el("g", { transform: `scale(${portrait ? 0.6 : 0.7})` }, [
    el("rect", { x: -60, y: -40, width: 70, height: 40, rx: 6, fill: C.red }), el("rect", { x: -30, y: -70, width: 40, height: 34, rx: 4, fill: C.red2 }),
    el("rect", { x: -22, y: -62, width: 22, height: 16, rx: 2, fill: C.winOn }), el("rect", { x: -70, y: -60, width: 18, height: 22, fill: C.ink }),
    el("circle", { cx: -40, cy: 2, r: 10, fill: C.ink }), el("circle", { cx: -6, cy: 2, r: 10, fill: C.ink }),
    el("rect", { x: -150, y: -30, width: 80, height: 30, rx: 5, fill: C.firB }), giftBox(-128, -30, 22, 20, C.yellow, C.red), giftBox(-96, -30, 20, 26, C.purple, C.snow),
    el("circle", { cx: -136, cy: 2, r: 8, fill: C.ink }), el("circle", { cx: -84, cy: 2, r: 8, fill: C.ink }),
    el("rect", { x: -240, y: -30, width: 80, height: 30, rx: 5, fill: C.blue }), elf(-200, -28, 0.45, C.red, true),
    el("circle", { cx: -226, cy: 2, r: 8, fill: C.ink }), el("circle", { cx: -174, cy: 2, r: 8, fill: C.ink })
  ])]);
  train.appendChild(el("animateMotion", { dur: "40s", repeatCount: "indefinite" }, [el("mpath", { href: "#wtrack" })]));
  svg.appendChild(train);

  // signs, on top of everything
  const k = L.sign;
  for (const [id, [x, y, s]] of Object.entries(L.places)) {
    const m = PLACE_META[id];
    const label = names[id];
    const fs = 26 * k, ph = 50 * k, w = (label.length * 13.5 + 86) * k;
    const room = w / 2 + (id === "observatory" ? 44 : 50) * k;
    const sx = Math.max(room - 10 * k, Math.min(W - room, x + m.sign[0] * s)), sy = y + m.sign[1] * s;
    const done = sealed.has(id);
    const sign = el("g", { class: "sign place-sign", "data-id": id }, [
      el("rect", { x: sx - w / 2, y: sy - ph / 2 + 5, width: w, height: ph, rx: ph / 2, fill: "#000", opacity: 0.14 }),
      el("rect", { x: sx - w / 2, y: sy - ph / 2, width: w, height: ph, rx: ph / 2, fill: "#fff", class: "sign-pill" }),
      el("circle", { cx: sx - w / 2 + ph / 2, cy: sy, r: ph * 0.38, fill: m.col }),
      el("text", { x: sx - w / 2 + ph / 2, y: sy + 6 * k, class: "sign-num", style: `font-size:${17 * k}px`, text: m.num }),
      el("text", { x: sx - w / 2 + ph + 4 * k, y: sy + 8 * k, class: "sign-text", style: `font-size:${fs}px`, text: label })
    ]);
    if (id !== "observatory") sign.appendChild(bellIcon(sx + w / 2 + 20 * k, sy - 2 * k, 1.5 * k, done));
    else sign.appendChild(at(sx + w / 2 + 8 * k, sy - 12 * k, k, [el("rect", { x: 0, y: 0, width: 26, height: 22, rx: 5, fill: bells === 7 ? C.gold2 : C.navy }), el("path", { d: bells === 7 ? "M 6 0 v -6 a 7 7 0 0 1 14 0" : "M 6 0 v -6 a 7 7 0 0 1 14 0 v 6", stroke: bells === 7 ? C.gold2 : C.navy, "stroke-width": 3.5, fill: "none" })]));
    sign.addEventListener("click", () => onOpen(id));
    sign.addEventListener("mouseenter", () => places[id].classList.add("hover"));
    sign.addEventListener("mouseleave", () => places[id].classList.remove("hover"));
    svg.appendChild(sign);
    const g = places[id];
    if (done || (id === "observatory" && bells === 7)) g.classList.add("lit");
    g.addEventListener("click", () => onOpen(id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(id); } });
  }
  // falling snow
  const snowG = el("g", { class: "snowfall", "aria-hidden": "true" });
  for (let i = 0; i < 160; i++) snowG.appendChild(el("circle", { cx: rand() * W, cy: rand() * H, r: rand() * 3 + 1, fill: "#fff", opacity: 0.9, style: `animation-delay:${(-rand() * 16).toFixed(2)}s;animation-duration:${(10 + rand() * 10).toFixed(2)}s` }));
  svg.appendChild(snowG);
  const gEl = svg.querySelector(".gramophone");
  gEl.addEventListener("click", onMusic);
  gEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onMusic(); } });
  return { svg, places, gramo: gEl };
}

/* ------------------------------------------------------------------ a village sprawling over a mountain valley */

function smallHouse(x, y, s, wall, roof, smoke = false) {
  const w = 70, h = 52;
  return at(x, y, s, [
    shadow(0, 2, 50, 7),
    el("rect", { x: -w / 2, y: -h, width: w, height: h, fill: wall }),
    el("rect", { x: w / 2 - 10, y: -h, width: 10, height: h, fill: "#000", opacity: 0.12 }),
    P(`M ${-w / 2 - 8} ${-h + 4} L 0 ${-h - 40} L ${w / 2 + 8} ${-h + 4} Z`, roof),
    gableCap(-w / 2 - 8, -h + 4, 0, -h - 40, w / 2 + 8, 7),
    el("rect", { x: 14, y: -h - 50, width: 10, height: 22, fill: C.red2 }),
    smoke ? el("g", { class: "smoke" }, [el("circle", { cx: 19, cy: -h - 60, r: 6, fill: "#fff", opacity: 0.8 }), el("circle", { cx: 24, cy: -h - 76, r: 8, fill: "#fff", opacity: 0.5 })]) : null,
    win(-24, -h + 14, 14, 14), win(8, -h + 14, 14, 14),
    P(`M ${-w / 2} ${-h} ` + Array.from({ length: 9 }, (_, i) => `l ${w / 18} ${i % 2 ? 4 : 9} l ${w / 18} ${i % 2 ? -4 : -9}`).join(" ") + " Z", "#eaf8ff"),
    P("M -7 0 V -18 Q 0 -24 7 -18 V 0 Z", C.wood3),
    wreath(0, -30, 6),
    ...roofBulbs(w, h)
  ]);
}
function roofBulbs(w, h) {
  const cols = [C.red, C.yellow, C.firC, C.blue, C.pink], out = [];
  const pts = [[-w / 2 - 4, -h + 2], [0, -h - 37], [w / 2 + 4, -h + 2]];
  out.push(P(`M ${pts[0].join(" ")} L ${pts[1].join(" ")} L ${pts[2].join(" ")}`, "none", { stroke: C.ink, "stroke-width": 1, opacity: 0.5 }));
  for (let k = 0; k < 10; k++) {
    const t = (k + 0.5) / 10, seg = t < 0.5 ? 0 : 1, u = (t - seg * 0.5) * 2;
    const [ax, ay] = pts[seg], [bx, by] = pts[seg + 1];
    out.push(el("circle", { cx: ax + (bx - ax) * u, cy: ay + (by - ay) * u + 3, r: 2.6, fill: cols[k % 5], class: "bulb" }));
  }
  return out;
}

function hill(d, top = C.snow, side = C.snow1) {
  return el("g", {}, [P(d, top), P(d, "none", { stroke: C.snow2, "stroke-width": 3, opacity: 0.7 })]);
}

function forest(cx, cy, n, spread, s0, s1) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * spread;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.45;
    const g = fir(x, y, s0 + (s1 - s0) * ((y - (cy - spread * 0.45)) / (spread * 0.9)) * (0.8 + rand() * 0.4));
    if (rand() < 0.4) {
      const cols = [C.red, C.yellow, C.blue, C.pink, "#ffffff"];
      [[-24, -26], [20, -30], [-4, -40], [-14, -58], [16, -60], [2, -86], [-8, -72]].forEach(([bx, by], k) => g.appendChild(el("circle", { cx: bx, cy: by, r: 4, fill: cols[(k + i) % 5], class: "bulb" })));
      g.appendChild(P("M 0 -126 l 4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z", C.yellow, { class: "light" }));
    }
    out.push({ y, g });
  }
  return out;
}

const SPRAWL = {
  W: 2400, H: 1350,
  places: {
    observatory: [2140, 452, 0.42], belfry: [1890, 575, 0.46],
    kitchen: [500, 860, 0.62], pond: [1075, 790, 0.5], rooftops: [1330, 955, 0.6],
    hangar: [640, 1190, 0.8], tree: [1190, 1170, 0.8], field: [1850, 1180, 0.74]
  },
  signs: {
    observatory: [2130, 498], belfry: [1890, 616], kitchen: [500, 902], pond: [1075, 855], rooftops: [1470, 1002],
    hangar: [640, 1232], tree: [1190, 1218], field: [1850, 1236]
  },
  deco: [
    ["skiHill", 150, 650, 0.42], ["workshop", 760, 640, 0.42], ["ferris", 1460, 560, 0.42],
    ["stable", 170, 985, 0.62], ["reindeer", 60, 1000, 0.7], ["reindeer", 285, 1010, 0.66],
    ["flight", 1960, 905, 0.5], ["post", 2210, 1030, 0.64], ["stall", 1450, 1235, 0.8], ["snowman", 1580, 1265, 0.75],
    ["snowman", 380, 905, 0.55], ["candy", 600, 885, 0.6], ["ginger", 420, 895, 0.9], ["hut", 1205, 790, 0.45],
    ["lamp", 960, 1225, 0.8], ["lamp", 1380, 1170, 0.75], ["lamp", 1660, 1180, 0.75], ["lamp", 820, 950, 0.6], ["lamp", 1600, 920, 0.6],
    ["sled", 330, 690, 0.42],
    ["gingerHouse", 410, 1060, 0.62], ["carolers", 700, 985, 0.7], ["gifts", 1330, 1262, 0.8], ["nutcracker", 1700, 1262, 0.55], ["nutcracker", 2030, 1262, 0.55],
    ["snowfamily", 2150, 1275, 0.7], ["skaters", 1035, 1125, 0.55], ["bunting", 830, 915, 0.7], ["carolers", 1600, 860, 0.5],
    ["cane", 1965, 860, 0.5], ["cane", 1935, 800, 0.46], ["cane", 1900, 735, 0.44], ["cane", 1880, 690, 0.42],
    ["cane", 1010, 905, 0.5], ["gifts", 560, 920, 0.5],
    ["lightDeer", 2235, 925, 0.8], ["lightDeer", 2300, 945, 0.65], ["lightDeer", 820, 1060, 0.7], ["globe", 2275, 1290, 0.6], ["ice", 925, 815, 0.6], ["mailbox", 2120, 1070, 0.7],
    ["arch", 845, 1262, 0.7], ["baubles", 290, 1150, 0.55], ["gingerStall", 1505, 1150, 0.55], ["lightDeer", 1240, 760, 0.5]
  ],
  houses: [
    [880, 1010, 0.6, C.yellow, C.red2, true], [1160, 1080, 0.62, C.blue, C.navy], [1300, 1100, 0.64, C.pink, C.navy, true], [1560, 1040, 0.6, C.teal, C.purple2],
    [800, 1120, 0.68, C.orange, C.red2], [1620, 1120, 0.68, C.purple, C.red2, true],
    [360, 820, 0.52, C.teal, C.red2, true], [640, 800, 0.5, C.pink, C.purple2], [700, 830, 0.54, C.yellow, C.navy],
    [930, 700, 0.42, C.blue, C.red2, true], [1000, 690, 0.4, C.red, C.navy], [1260, 700, 0.42, C.yellow, C.purple2],
    [2060, 990, 0.58, C.yellow, C.red2], [2310, 980, 0.56, C.red, C.navy, true], [2140, 1080, 0.64, C.teal, C.navy],
    [1720, 760, 0.46, C.orange, C.navy, true], [1790, 790, 0.48, C.pink, C.red2], [1640, 980, 0.56, C.blue, C.purple2],
    [560, 700, 0.42, C.purple, C.red2], [2000, 1100, 0.66, C.orange, C.purple2, true]
  ],
  forests: [[120, 760, 16, 140, 0.35, 0.5], [2320, 820, 14, 140, 0.4, 0.55], [1600, 660, 10, 110, 0.32, 0.42], [820, 560, 9, 120, 0.28, 0.36],
    [40, 1250, 8, 120, 0.7, 0.95], [2360, 1240, 8, 110, 0.7, 0.95], [1060, 600, 8, 90, 0.28, 0.34], [2200, 640, 9, 120, 0.3, 0.4], [1720, 1000, 5, 60, 0.5, 0.6]],
  sleigh: [290, 1245, 0.8], pip: [235, 1290, 1.0], gramo: [930, 1290, 0.78], krampus: [2010, 625, 0.42],
  paths: [
    "M 1190 1235 Q 900 1270 640 1240 Q 450 1220 300 1290",
    "M 1190 1235 Q 1500 1270 1850 1245 Q 2050 1230 2200 1060",
    "M 1190 1235 Q 1250 1080 1350 1000 Q 1250 900 1090 860 Q 900 800 760 680 Q 600 600 330 700",
    "M 1350 1000 Q 1650 960 1950 935 Q 1980 820 1900 760 Q 1830 690 1890 620 Q 2000 560 2050 520 Q 2100 480 2140 470",
    "M 1090 860 Q 800 900 500 900 Q 300 900 170 1000",
    "M 760 680 Q 1100 640 1460 610"
  ],
  bridge: [985, 1005, 0.55]
};

export function buildSprawl({ names, sealed, bells, onOpen, onMusic, story, phase = "day", afterStorm = false, finished = false }) {
  const night = phase === "night", dusk = phase === "dusk";
  seed = 23;
  const L = SPRAWL, { W, H } = L;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "map-svg", preserveAspectRatio: "xMidYMid meet", role: "group", "aria-label": "The North Pole village" });
  svg.appendChild(el("defs", {}, [
    el("linearGradient", { id: "msky", x1: 0, y1: 0, x2: 0, y2: 1 }, (night ? [["0", "#16246a"], ["0.74", "#2c4598"], ["1", "#7b8fd6"]] : dusk ? [["0", "#3c55b0"], ["0.7", "#8a74c0"], ["0.84", "#f19a9a"], ["1", "#ffcf8f"]] : [["0", "#2aa8dc"], ["0.77", "#2aa8dc"], ["1", "#c4effa"]]).map(([o, c]) => el("stop", { offset: o, "stop-color": c }))),
    el("radialGradient", { id: "halo" }, [el("stop", { offset: 0, "stop-color": "#ffe27a", "stop-opacity": 0.75 }), el("stop", { offset: 0.35, "stop-color": "#ffcf4a", "stop-opacity": 0.35 }), el("stop", { offset: 1, "stop-color": "#ffcf4a", "stop-opacity": 0 })]),
    el("radialGradient", { id: "moonglow" }, [el("stop", { offset: 0.3, "stop-color": "#fff8dc", "stop-opacity": 0.5 }), el("stop", { offset: 1, "stop-color": "#fff8dc", "stop-opacity": 0 })]),
    el("linearGradient", { id: "shoot", x1: 0, y1: 0, x2: 1, y2: 0 }, [el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": 0 }), el("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 1 })]),
    el("path", { id: "santapath", d: "M -500 360 C 300 120, 1000 300, 1560 130 S 2400 40, 3000 120" }),
    el("linearGradient", { id: "mnight", x1: 0, y1: 0, x2: 1, y2: 0 }, [el("stop", { offset: 0, "stop-color": "#2a3f8f", "stop-opacity": 0 }), el("stop", { offset: 1, "stop-color": "#1e2852", "stop-opacity": 0.9 })]),
    el("linearGradient", { id: "mriver", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#b9ebf8" }), el("stop", { offset: 1, "stop-color": "#8fdcf3" })]),
    el("linearGradient", { id: "mshade", x1: 0, y1: 0, x2: 1, y2: 0 }, [el("stop", { offset: 0, "stop-color": "#ffffff" }), el("stop", { offset: 1, "stop-color": "#d7ecf6" })]),
    ...L.paths.map((d, i) => el("path", { id: "mp" + i, d })),
    el("path", { id: "wtrack", d: `M -300 1338 H ${W + 300}` })
  ]));
  svg.appendChild(el("rect", { x: -2000, y: -2000, width: W + 4000, height: 2600, fill: "url(#msky)" }));
  if (phase === "day") {
    svg.appendChild(el("rect", { x: W * 0.55, y: -2000, width: W * 0.45 + 2000, height: 2420, fill: "url(#mnight)" }));
    for (let i = 0; i < 80; i++) { const x = W * 0.6 + rand() * W * 0.4, y = rand() * 330; svg.appendChild(el("circle", { cx: x, cy: y, r: 1 + rand() * 2, fill: "#fff", opacity: 0.25 + 0.7 * (x - W * 0.6) / (W * 0.4), class: i % 5 ? null : "twinkle" })); }
    svg.appendChild(at(W * 0.56, 30, 0.9, [aurora(0, 0, 1000)]));
    svg.appendChild(el("circle", { cx: 2250, cy: 110, r: 36, fill: "#fbf6dc" }), el("circle", { cx: 2266, cy: 98, r: 32, fill: "#253468", opacity: 0.9 }));
    svg.appendChild(el("circle", { cx: 260, cy: 120, r: 110, fill: "#fff8d6", opacity: 0.3 }), el("circle", { cx: 260, cy: 120, r: 52, fill: "#fff6c4" }));
    for (const [fx, fy, s] of [[0.27, 90, 0.8], [0.45, 170, 0.7], [0.63, 70, 0.6], [0.14, 300, 0.5], [0.8, 240, 0.5]]) svg.appendChild(cloud(W * fx, fy, s));
    svg.appendChild(at(1020, 250, 0.55, [balloon(0, 0)]));
  } else if (dusk) {
    // the sun going down behind the far peaks, the first stars on the other side
    svg.appendChild(el("circle", { cx: 430, cy: 300, r: 190, fill: "#ffd9a0", opacity: 0.35 }), el("circle", { cx: 430, cy: 300, r: 78, fill: "#ffb36b" }));
    for (let i = 0; i < 40; i++) { const x = W * 0.55 + rand() * W * 0.45, y = rand() * 160; svg.appendChild(el("circle", { cx: x, cy: y, r: 1 + rand() * 1.5, fill: "#fff", opacity: 0.6, class: i % 3 ? null : "twinkle" })); }
    svg.appendChild(el("circle", { cx: 2100, cy: 90, r: 30, fill: "#fbf6dc" }), el("circle", { cx: 2114, cy: 80, r: 27, fill: "#4a5fb8" }));
    for (const [fx, fy, s] of [[0.3, 110, 0.8], [0.5, 190, 0.7], [0.16, 230, 0.6], [0.72, 150, 0.5]]) svg.appendChild(el("g", { opacity: 0.85 }, [cloud(W * fx, fy, s)]));
  }

  const land = el("g", { class: "land" });
  svg.appendChild(land);
  // far range, then a near range with one tall peak whose shoulder holds the Observatory
  const peaks = (pts, col, capCol) => {
    let d = `M -2000 700 L -2000 ${pts[0][1]} `;
    pts.forEach(([x, y]) => (d += `L ${x} ${y} `));
    land.appendChild(P(d + `L ${W + 2000} ${pts[pts.length - 1][1]} L ${W + 2000} 700 Z`, col));
    let caps = "";
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [xa, ya] = pts[i - 1], [xb, yb] = pts[i + 1];
      if (y < ya && y < yb) {
        const t = 0.22;
        caps += `M ${x} ${y} L ${x + (xa - x) * t} ${y + (ya - y) * t} Q ${x + (xa - x) * t * 0.5} ${y + (ya - y) * t * 0.7} ${x} ${y + (ya - y) * t * 0.9} Q ${x + (xb - x) * t * 0.5} ${y + (yb - y) * t * 0.7} ${x + (xb - x) * t} ${y + (yb - y) * t} Z `;
      }
    }
    land.appendChild(P(caps, capCol));
  };
  peaks([[-40, 420], [140, 250], [330, 380], [520, 200], [760, 360], [930, 230], [1150, 380], [1340, 180], [1560, 340], [1720, 220], [1900, 330], [2130, 160], [2400, 330], [2500, 300]], "#bfe6f4", "#ffffff");
  land.appendChild(skiResort());
  if (!afterStorm) land.appendChild(yeti());
  peaks([[-40, 560], [200, 400], [420, 520], [620, 430], [860, 560], [1060, 470], [1300, 600], [1560, 470], [1780, 520], [2000, 380], [2160, 452], [2300, 420], [2450, 520]], "#9fd6ec", "#ffffff");
  // the Observatory's ledge on the near peak
  land.appendChild(P("M 2040 470 Q 2140 440 2250 462 L 2240 480 Q 2140 470 2050 488 Z", C.snow));

  // rolling foothills, all different heights
  land.appendChild(P(`M -2000 ${H + 2000} V 620 L -40 620 Q 150 520 420 600 Q 620 660 760 620 Q 900 580 1060 640 Q 1250 700 1420 600 Q 1600 520 1760 600 Q 1890 560 2000 600 Q 2200 660 2440 600 L ${W + 2000} 600 V ${H + 2000} Z`, C.snow1));
  land.appendChild(hill("M -60 760 Q 120 600 360 660 Q 560 720 640 780 Q 420 820 -60 820 Z"));
  land.appendChild(hill("M 1680 720 Q 1780 560 1900 560 Q 2040 560 2120 700 Q 1920 740 1680 720 Z"));
  land.appendChild(hill("M 640 720 Q 780 600 950 660 Q 1080 690 1160 720 Q 900 760 640 720 Z", "url(#mshade)"));
  land.appendChild(P(`M -2000 ${H + 2000} V 840 L -40 840 Q 300 760 700 830 Q 1000 880 1300 820 Q 1600 760 1900 840 Q 2150 900 2440 820 L ${W + 2000} 820 V ${H + 2000} Z`, C.snow));
  land.appendChild(P(`M -2000 ${H + 2000} V 1080 L -40 1080 Q 400 1020 800 1070 Q 1200 1120 1600 1060 Q 2000 1000 2440 1060 L ${W + 2000} 1060 V ${H + 2000} Z`, "#fbfeff"));
  // the frozen river, from the mountains to the bottom of the map
  land.appendChild(P("M 1296 600 Q 1250 650 1180 690 Q 1100 740 1120 800 Q 1140 860 1040 920 Q 960 970 1000 1060 Q 1040 1160 960 1260 Q 920 1310 940 1400 L 940 3400 L 1080 3400 L 1080 1400 Q 1060 1310 1100 1260 Q 1180 1160 1120 1060 Q 1090 980 1160 930 Q 1250 870 1220 800 Q 1200 750 1260 700 Q 1310 650 1316 600 Z", "url(#mriver)"));
  land.appendChild(P("M 1240 700 Q 1180 760 1180 820 M 1090 960 Q 1060 1020 1080 1100 M 1040 1230 Q 1000 1290 1010 1360", "none", { stroke: "#fff", "stroke-width": 4, opacity: 0.8, "stroke-linecap": "round" }));
  // paths, wide and soft
  L.paths.forEach((d, i) => {
    land.appendChild(el("use", { href: "#mp" + i, stroke: C.snow2, "stroke-width": 30, fill: "none", "stroke-linecap": "round" }));
  });
  L.paths.forEach((d, i) => {
    land.appendChild(el("use", { href: "#mp" + i, stroke: "#eef8fc", "stroke-width": 21, fill: "none", "stroke-linecap": "round" }));
    land.appendChild(el("use", { href: "#mp" + i, stroke: C.snow2, "stroke-width": 3.5, fill: "none", "stroke-dasharray": "3 15" }));
  });

  // everything that stands up, drawn back to front
  const items = [];
  for (const f of L.forests) items.push(...forest(...f));
  for (const [x, y, s, wall, roof, smoke] of L.houses) items.push({ y, g: smallHouse(x, y, s, wall, roof, smoke) });
  for (const [kind, x, y, s] of L.deco) if (!(afterStorm && kind === "snowman" && x === 1580)) items.push({ y, g: el("g", { class: "deco", "data-kind": kind }, [at(x, y, s, [decoBuild(kind, story)])]) });
  // a few mushroom cottages tucked here and there
  const mush = (x, y, s, cap) => at(x, y, s, [shadow(0, 0, 40, 6), el("rect", { x: -26, y: -40, width: 52, height: 40, rx: 8, fill: "#f1e3c8" }), P("M -40 -34 Q -40 -96 0 -98 Q 40 -96 40 -34 Q 0 -26 -40 -34 Z", cap), el("circle", { cx: -14, cy: -66, r: 5, fill: "#fff" }), el("circle", { cx: 12, cy: -78, r: 5, fill: "#fff" }), el("circle", { cx: 20, cy: -52, r: 5, fill: "#fff" }), P("M 4 0 V -22 Q 10 -28 16 -22 V 0 Z", C.wood3)]);
  [[1560, 640, 0.42, C.red], [1610, 655, 0.44, C.purple], [1365, 660, 0.4, C.teal],  [760, 1060, 0.6, C.pink]].forEach(([x, y, s, c]) => items.push({ y, g: mush(x, y, s, c) }));
  items.push({ y: L.bridge[1], g: at(L.bridge[0], L.bridge[1], L.bridge[2], [bridge(0, 0)]) });
  for (const [x1, y1, x2, y2] of [[960, 1151, 1078, 1099], [1302, 1099, 1380, 1101], [1380, 1101, 1660, 1111], [820, 895, 1000, 840]]) {
    const fest = el("g", {});
    const sag = Math.hypot(x2 - x1, y2 - y1) * 0.12, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2;
    fest.appendChild(P(`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`, "none", { stroke: C.ink, "stroke-width": 1.4, opacity: 0.6 }));
    const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 18);
    for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t; fest.appendChild(el("circle", { cx: u * u * x1 + 2 * u * t * cx + t * t * x2, cy: u * u * y1 + 2 * u * t * cy + t * t * y2 + 4, r: 3.4, fill: [C.red, C.yellow, C.firC, C.blue, C.pink][i % 5], class: "bulb" })); }
    items.push({ y: Math.max(y1, y2) + 80, g: fest });
  }
  items.push({ y: 841, g: at(1000, 841 + 92 * 0.6, 0.6, [lampPost(0, 0)]) });
  if (afterStorm) {
    // drifts left behind by the blizzard, and the yeti, who has moved into town
    for (const [x, y, w, h] of [[880, 1016, 46, 20], [1160, 1086, 44, 18], [1300, 1106, 50, 22], [1620, 1126, 52, 22], [800, 1126, 46, 20], [2140, 1086, 48, 20], [360, 826, 36, 16], [560, 1238, 70, 26], [1745, 1238, 64, 24], [2060, 1000, 40, 18], [220, 1200, 60, 22], [1460, 1068, 40, 16], [700, 838, 36, 14], [2330, 990, 40, 16]]) {
      items.push({ y: y + 1, g: el("g", {}, [P(`M ${x - w} ${y} Q ${x - w * 0.7} ${y - h} ${x - w * 0.1} ${y - h * 1.15} Q ${x + w * 0.5} ${y - h * 1.1} ${x + w} ${y} Z`, "#ffffff"), P(`M ${x - w} ${y} Q ${x} ${y + 6} ${x + w} ${y}`, "none", { stroke: C.snow2, "stroke-width": 3 })]) });
    }
    items.push({ y: 1300, g: at(1575, 1304, 0.8, [townYeti()], { class: "town-yeti", role: "img", "aria-label": "The yeti, enjoying a cocoa" }) });
  }
  const places = {};
  for (const [id, [x, y, s]] of Object.entries(L.places)) {
    const g = el("g", { class: "place", "data-id": id, tabindex: 0, role: "link", "aria-label": names[id] }, [el("g", { class: "lift" }, [at(x, y, s, [PLACE_DRAW[id](0, 0)])])]);
    places[id] = g;
    items.push({ y, g });
  }
  const [sx0, sy0, ss] = L.sleigh;
  if (!finished) items.push({ y: sy0, g: at(sx0, sy0, ss, [
    shadow(60, 30, 100, 10),
    P("M 0 0 Q 8 -58 76 -56 L 126 -56 Q 160 -56 150 -20 L 142 10 H 10 Z", C.red),
    P("M 26 -32 H 130", "none", { stroke: C.gold, "stroke-width": 6, "stroke-linecap": "round" }),
    P("M -10 26 H 150 Q 176 26 170 -6", "none", { stroke: C.gold2, "stroke-width": 7, "stroke-linecap": "round" }),
    P("M 40 10 V 26 M 116 10 V 26", "none", { stroke: C.gold2, "stroke-width": 6 }),
    P("M 60 -56 Q 46 -92 80 -98 Q 110 -92 98 -56 Z", C.purple),
    el("rect", { x: 4, y: -82, width: 160, height: 5, rx: 2.5, fill: C.wood3 }),
    ...Array.from({ length: 7 }, (_, i) => bellIcon(14 + i * 23, -66, 0.85, i < bells)),
    el("rect", { x: 10, y: 40, width: 140, height: 30, rx: 15, fill: "#fff", stroke: C.snow2, "stroke-width": 2 }),
    el("text", { x: 80, y: 61, class: "gramo-text", text: `${bells} of 7 bells home` })
  ], { class: "sleigh" + (bells === 7 ? " ready" : "") }) });
  items.push({ y: L.gramo[1], g: at(L.gramo[0], L.gramo[1], L.gramo[2], [gramophone(0, 0)]) });
  items.push({ y: L.pip[1], g: at(L.pip[0], L.pip[1], L.pip[2], [elf(0, 0, 1.3, C.red)], { class: "pip-world" }) });
  items.push({ y: 560, g: at(L.krampus[0], L.krampus[1], L.krampus[2], [el("g", { class: "krampus-peek" }, [krampus(1)])]) });
  items.sort((a, b) => a.y - b.y).forEach(({ g }) => land.appendChild(g));

  // elves wandering the paths
  [[0, 0, C.red, 40], [1, -10, C.firB, 50], [2, -5, C.purple, 46], [3, -20, C.blue, 60], [4, -8, C.red, 36], [2, -30, C.firB, 46]].forEach(([pi, begin, hat, dur]) => {
    const w = el("g", { class: "walker" }, [el("g", { transform: "translate(0 5) scale(0.42)" }, [elf(0, 0, 1, hat)])]);
    w.appendChild(el("animateMotion", { dur: dur + "s", repeatCount: "indefinite", begin: begin + "s", keyPoints: "0;1;0", keyTimes: "0;0.5;1", calcMode: "linear" }, [el("mpath", { href: "#mp" + pi })]));
    land.appendChild(w);
  });
  // the toy train along the bottom
  land.appendChild(el("rect", { x: -2000, y: 1334, width: W + 4000, height: 6, fill: C.wood2, opacity: 0.5 }));
  const train = el("g", { class: "train" }, [el("g", { transform: "scale(0.7)" }, [
    el("rect", { x: -60, y: -40, width: 70, height: 40, rx: 6, fill: C.red }), el("rect", { x: -30, y: -70, width: 40, height: 34, rx: 4, fill: C.red2 }),
    el("rect", { x: -22, y: -62, width: 22, height: 16, rx: 2, fill: C.winOn }), el("rect", { x: -70, y: -60, width: 18, height: 22, fill: C.ink }),
    el("circle", { cx: -40, cy: 2, r: 10, fill: C.ink }), el("circle", { cx: -6, cy: 2, r: 10, fill: C.ink }),
    el("rect", { x: -150, y: -30, width: 80, height: 30, rx: 5, fill: C.firB }), giftBox(-128, -30, 22, 20, C.yellow, C.red), giftBox(-96, -30, 20, 26, C.purple, C.snow),
    el("circle", { cx: -136, cy: 2, r: 8, fill: C.ink }), el("circle", { cx: -84, cy: 2, r: 8, fill: C.ink })
  ])]);
  train.appendChild(el("animateMotion", { dur: "40s", repeatCount: "indefinite" }, [el("mpath", { href: "#wtrack" })]));
  land.appendChild(train);

  // evening: multiply the whole valley darker, then put the night sky, Santa and all the lights above it
  if (phase !== "day") svg.appendChild(el("rect", { x: -2000, y: -2000, width: W + 4000, height: H + 4000, fill: night ? "#3e4e96" : "#e2bfd2", class: "dim" }));
  if (night) svg.appendChild(nightSky(W, H));
  const lights = el("g", { class: "lights", "aria-hidden": "true" });
  svg.appendChild(lights);
  // Santa only takes off once the whole puzzle is solved
  if (finished) svg.appendChild(santaFlight());
  // signs on top
  for (const [id, [x, y, s]] of Object.entries(L.places)) {
    const m = PLACE_META[id];
    const [sx, sy] = L.signs[id];
    const label = names[id];
    const k = 0.95, fs = 26 * k, ph = 50 * k, w = (label.length * 13.5 + 86) * k;
    const done = sealed.has(id);
    const sign = el("g", { class: "sign place-sign", "data-id": id }, [
      el("rect", { x: sx - w / 2, y: sy - ph / 2 + 5, width: w, height: ph, rx: ph / 2, fill: "#000", opacity: 0.14 }),
      el("rect", { x: sx - w / 2, y: sy - ph / 2, width: w, height: ph, rx: ph / 2, fill: "#fff", class: "sign-pill" }),
      el("circle", { cx: sx - w / 2 + ph / 2, cy: sy, r: ph * 0.38, fill: m.col }),
      el("text", { x: sx - w / 2 + ph / 2, y: sy + 6 * k, class: "sign-num", style: `font-size:${17 * k}px`, text: m.num }),
      el("text", { x: sx - w / 2 + ph + 4 * k, y: sy + 8 * k, class: "sign-text", style: `font-size:${fs}px`, text: label })
    ]);
    if (id !== "observatory") sign.appendChild(bellIcon(sx + w / 2 + 20 * k, sy - 2 * k, 1.5 * k, done));
    else sign.appendChild(at(sx + w / 2 + 8 * k, sy - 12 * k, k, [el("rect", { x: 0, y: 0, width: 26, height: 22, rx: 5, fill: bells === 7 ? C.gold2 : C.navy }), el("path", { d: bells === 7 ? "M 6 0 v -6 a 7 7 0 0 1 14 0" : "M 6 0 v -6 a 7 7 0 0 1 14 0 v 6", stroke: bells === 7 ? C.gold2 : C.navy, "stroke-width": 3.5, fill: "none" })]));
    sign.addEventListener("click", () => onOpen(id));
    sign.addEventListener("mouseenter", () => places[id].classList.add("hover"));
    sign.addEventListener("mouseleave", () => places[id].classList.remove("hover"));
    svg.appendChild(sign);
    const g = places[id];
    if (done || (id === "observatory" && bells === 7)) g.classList.add("lit");
    g.addEventListener("click", () => onOpen(id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(id); } });
  }
  const snowG = el("g", { class: "snowfall", "aria-hidden": "true" });
  for (let i = 0; i < 160; i++) snowG.appendChild(el("circle", { cx: rand() * W, cy: rand() * H, r: rand() * 3 + 1, fill: "#fff", opacity: 0.9, style: `animation-delay:${(-rand() * 16).toFixed(2)}s;animation-duration:${(10 + rand() * 10).toFixed(2)}s` }));
  svg.appendChild(snowG);
  const gEl = svg.querySelector(".gramophone");
  gEl.addEventListener("click", onMusic);
  gEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onMusic(); } });
  return { svg, places, gramo: gEl, lights };
}
