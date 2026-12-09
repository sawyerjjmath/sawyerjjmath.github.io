import { html, el } from "./svg.js";
import { pip, krampus, bellIcon } from "./art.js";
import { buildSprawl, decorate, lightUp } from "./world.js";
import { buildScene } from "./scenes.js";
import { Krampus } from "./krampus.js";
import { Music } from "./music.js";
import GIANT from "./positions.js";
import tree from "./games/tree.js";
import kitchen from "./games/kitchen.js";
import belfry from "./games/belfry.js";
import hangar from "./games/hangar.js";
import pond from "./games/pond.js";
import rooftops from "./games/rooftops.js";
import field from "./games/field.js";

const GAMES = [tree, kitchen, belfry, hangar, pond, rooftops, field];
const BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const MAIL = "sawyerjacobson@college.harvard.edu";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const music = new Music();

let sb = null, user = null, server = null, connected = false;
let worldScroll = 0;
let cleanup = null;

async function refresh() {
  if (!sb || !user) { server = null; return; }
  const { data, error } = await sb.rpc("nb_state");
  if (!error) server = data;
}
const sealedSet = () => new Set(GAMES.filter((g) => server && server.sealed && server.sealed[g.id] != null).map((g) => g.id));

/* ------------------------------------------------------------------ router */

function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  closeParchment();
  const id = (location.hash || "").replace(/^#\/?/, "");
  if (id === "observatory") return showObservatory();
  if (BY_ID[id]) return showScene(BY_ID[id]);
  showWorld();
}
window.addEventListener("hashchange", route);
const go = (id) => { location.hash = id ? "#" + id : "#village"; };

/* ------------------------------------------------------------------ the village */

const STORY = [
  "HELP! KRAMPUS STOLE OUR BELLS!",
  "Without its seven silver bells, Santa's",
  "sleigh can't fly tonight. Krampus hid one",
  "in each corner of the village. He'll play",
  "you at every game, as often as you like,",
  "and he never loses a position he can win.",
  "To win a bell back, name the winning move",
  "in his giant position before you play it.",
  "Bring all seven home and the Observatory",
  "opens for one last game.   — Pip"
];

/* the day draws on as the bells come home: dusk at four, night for the last stretch */
function timeOfDay(bells) {
  const forced = new URLSearchParams(location.search).get("time");
  if (["day", "dusk", "night"].includes(forced)) return forced;
  return bells >= 6 ? "night" : bells >= 4 ? "dusk" : "day";
}

function showWorld() {
  music.setTune("village");
  document.body.dataset.view = "world";
  const app = $("app");
  const sealed = sealedSet();
  const names = Object.fromEntries(GAMES.map((g) => [g.id, g.name]));
  names.observatory = "The Observatory";
  let portrait = null;
  const draw = (force) => {
    const p = window.innerHeight > window.innerWidth * 1.1;
    if (p === portrait && !force) return;
    portrait = p;
    const keepScroll = app.querySelector(".map")?.scrollLeft;
    app.querySelectorAll(".map").forEach((m) => m.remove());
    const phase = timeOfDay(sealed.size);
    const { svg, gramo } = buildSprawl({ names, sealed, bells: sealed.size, story: STORY, phase, afterStorm: blizzardSeen(), finished: isFinished(), onOpen: (id) => go(id), onMusic: toggleMusic });
    const box = html("div", { class: "map " + phase + (p ? " tall" : "") }, [svg]);
    app.prepend(box);
    decorate(svg);
    lightUp(svg, phase);
    // on a phone held upright the whole valley would be tiny, so it fills the height and can be panned sideways
    if (p) requestAnimationFrame(() => { box.scrollLeft = force && keepScroll != null ? keepScroll : (box.scrollWidth - box.clientWidth) * 0.35; });
    updateGramo(gramo);
    const crew = svg.querySelector(".crew-board");
    if (crew) { crew.addEventListener("click", openCrew); crew.addEventListener("keydown", (e) => { if (e.key === "Enter") openCrew(); }); }
    const pipG = svg.querySelector(".pip-world");
    if (pipG) { pipG.setAttribute("tabindex", 0); pipG.setAttribute("role", "button"); pipG.setAttribute("aria-label", "Pip: hear the story again"); pipG.addEventListener("click", showStory); }
    const ty = svg.querySelector(".town-yeti");
    if (ty) ty.addEventListener("click", () => { ty.classList.remove("waving"); void ty.getBBox(); ty.classList.add("waving"); music.chime(); });
  };
  app.innerHTML = "";
  draw();
  let seen = false;
  try { seen = localStorage.getItem("night-before:story") === "1"; } catch (e) {}
  if (!seen) showStory();
  window.addEventListener("resize", draw);
  const storm = scheduleBlizzard(sealed.size, () => draw(true));
  cleanup = () => { window.removeEventListener("resize", draw); storm.cancel(); };
  music.setBells(sealed.size);
}

/* ---------------------------------------------------------------- the great blizzard
   Once, somewhere around the halfway mark (three bells home), a blizzard rolls over the village at a
   random moment. Something huge walks through the whiteout, and when it clears the yeti from the
   mountain has been blown down into town, where he stays for the rest of the night. */
const BLIZZ_KEY = "night-before:blizzard";
function isFinished() {
  if (server && server.finished_at) return true;
  if (new URLSearchParams(location.search).get("finished") === "1") return true;
  try { return sessionStorage.getItem("nb-finished") === "1"; } catch (e) { return false; }
}
function blizzardSeen() { try { return localStorage.getItem(BLIZZ_KEY) === "1"; } catch (e) { return false; } }
function blizzardForced() {
  if (new URLSearchParams(location.search).get("blizzard") === "now") return true;
  try { return sessionStorage.getItem("nb-blizzard") === "now"; } catch (e) { return false; }
}
function scheduleBlizzard(bells, redraw) {
  const timers = [];
  let overlay = null, raf = 0, stopped = false;
  const cancel = () => { stopped = true; timers.forEach(clearTimeout); cancelAnimationFrame(raf); overlay && overlay.remove(); music.wind(false); };
  const forced = blizzardForced();
  if (!forced && (blizzardSeen() || bells < 3 || bells >= 7)) return { cancel };
  const later = (ms, f) => timers.push(setTimeout(() => { if (!stopped) f(); }, ms));
  const begin = () => {
    // wait for Pip's opening story or any open dialog to close first
    if (document.querySelector(".story, .parchment-wrap, .crew-wrap")) return later(2000, begin);
    try { sessionStorage.removeItem("nb-blizzard"); } catch (e) {}
    run();
  };
  later(forced ? 1500 : 3000 + Math.random() * 7000, begin);

  function run() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = html("canvas", { class: "blizz-snow" });
    const fog = html("div", { class: "blizz-fog" });
    const walker = html("div", { class: "blizz-walker", "aria-hidden": "true", html: YETI_SHADOW });
    const shout = html("div", { class: "blizz-shout bubble pop", role: "status" });
    overlay = html("div", { class: "blizzard" }, [canvas, fog, walker, shout]);
    $("app").appendChild(overlay);
    const map = document.querySelector(".map");
    map && map.classList.add("storm");
    music.wind(true);
    const ctx = canvas.getContext("2d");
    const fit = () => { canvas.width = overlay.clientWidth * devicePixelRatio; canvas.height = overlay.clientHeight * devicePixelRatio; };
    fit();
    const flakes = Array.from({ length: 1400 }, () => ({ x: Math.random(), y: Math.random(), v: 0.5 + Math.random(), r: 0.6 + Math.random() * 2.4 }));
    let level = 0, target = 0.45, fogLevel = 0, fogTarget = 0, last = performance.now();
    const say = (t) => { shout.textContent = t; shout.classList.remove("pop"); void shout.offsetWidth; shout.classList.add("pop"); shout.style.display = t ? "" : "none"; };
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      level += (target - level) * Math.min(1, dt * 0.9);
      fogLevel += (fogTarget - fogLevel) * Math.min(1, dt * 1.1);
      fog.style.opacity = fogLevel.toFixed(3);
      const W = canvas.width, H = canvas.height, s = devicePixelRatio;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = `rgba(225,238,248,${(level * 0.35).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
      const n = Math.floor(flakes.length * level);
      const gust = 1 + Math.sin(now / 700) * 0.35;
      for (let i = 0; i < n; i++) {
        const f = flakes[i];
        const vx = (0.5 + level * 1.6) * f.v * gust, vy = 0.18 * f.v;
        f.x += vx * dt; f.y += vy * dt + Math.sin(now / 300 + i) * 0.0008;
        if (f.x > 1.05) { f.x = -0.05; f.y = Math.random(); }
        if (f.y > 1.02) f.y = -0.02;
        ctx.globalAlpha = 0.5 + 0.5 * (f.r / 3);
        ctx.lineWidth = f.r * s;
        ctx.beginPath(); ctx.moveTo(f.x * W, f.y * H); ctx.lineTo(f.x * W - vx * 0.03 * W * (reduce ? 0.2 : 1), f.y * H - vy * 0.03 * H); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", fit);

    say("Brrr… the wind's picking up!");
    later(3200, () => { target = 1; fogTarget = 0.55; say("BLIZZARD! Hold on to your hats!"); });
    later(6200, () => { fogTarget = 0.97; say(""); });
    later(7600, () => {
      // behind the whiteout the village changes
      try { localStorage.setItem(BLIZZ_KEY, "1"); } catch (e) {}
      redraw();
      const m = document.querySelector(".map"); m && m.classList.add("storm");
      fogTarget = 0.86;
      walker.classList.add("go");
      music.stomp();
    });
    later(8600, () => music.stomp());
    later(9600, () => music.stomp());
    later(10600, () => music.stomp());
    later(11800, () => { fogTarget = 0; target = 0.25; });
    later(14200, () => { target = 0; });
    later(15400, () => {
      cancelAnimationFrame(raf); window.removeEventListener("resize", fit);
      overlay.remove(); overlay = null; music.wind(false);
      document.querySelector(".map")?.classList.remove("storm");
      afterBlizzard(bells);
    });
  }
  return { cancel };
}

const YETI_SHADOW = `<svg viewBox="-160 -330 320 340"><g fill="#7f93a8"><path d="M -120 0 Q -150 -120 -120 -200 Q -150 -280 -60 -300 L -40 -326 L -24 -298 Q 0 -306 24 -298 L 40 -326 L 60 -300 Q 150 -280 120 -200 Q 150 -120 120 0 Z"/><path d="M -120 -190 Q -175 -130 -150 -40 L -128 -44 Q -140 -120 -100 -160 Z"/><path d="M 120 -190 Q 175 -130 150 -40 L 128 -44 Q 140 -120 100 -160 Z"/><rect x="-90" y="-20" width="60" height="30" rx="14"/><rect x="30" y="-20" width="60" height="30" rx="14"/></g><circle cx="-34" cy="-236" r="9" fill="#dfe9f3"/><circle cx="34" cy="-236" r="9" fill="#dfe9f3"/></svg>`;

function afterBlizzard(bells) {
  document.querySelectorAll(".story").forEach((x) => x.remove());
  const left = 7 - bells;
  const ok = html("button", { class: "wood green", type: "button" }, ["Welcome to the village, Yeti!"]);
  const box = html("div", { class: "story", role: "dialog", "aria-label": "Pip" }, [
    el("svg", { viewBox: "-36 -52 72 106", class: "char-svg", "aria-hidden": "true" }, [pip(1)]),
    html("div", { class: "bubble pop" }, [
      html("p", { html: "<b>Phew!</b> That was the biggest blizzard the North Pole has had in a hundred years." }),
      html("p", { text: "Wait… something enormous just stomped past the cocoa stall. Is that… the YETI from the mountain?!" }),
      html("p", { text: "The storm must have blown him all the way down into the village. He looks friendly. And very, very cold." }),
      html("p", { text: `Somebody get him a cocoa. Then back to work — Krampus still has ${left} of our bells!` }),
      ok
    ])
  ]);
  ok.addEventListener("click", () => box.remove());
  $("app").appendChild(box);
  music.chime();
}

function showStory() {
  document.querySelectorAll(".story").forEach((x) => x.remove());
  const ok = html("button", { class: "wood green", type: "button" }, ["Let's go!"]);
  const box = html("div", { class: "story", role: "dialog", "aria-label": "Pip's story" }, [
    el("svg", { viewBox: "-36 -52 72 106", class: "char-svg", "aria-hidden": "true" }, [pip(1)]),
    html("div", { class: "bubble pop" }, [
      html("p", { html: "<b>Help! Krampus stole our bells!</b> Without its seven silver bells, Santa's sleigh can't fly tonight." }),
      html("p", { text: "He hid one in each corner of the village. He'll play you at every game, as often as you like, and he never loses a position he can win." }),
      html("p", { html: "To win a bell back, you have to name the winning move in his <b>giant</b> position before you play it. Bring all seven home and the Observatory opens for one last game." }),
      html("p", { class: "fine", text: "Tap any place to visit it. Tap me if you want to hear this again." }),
      ok
    ])
  ]);
  ok.addEventListener("click", () => { box.remove(); try { localStorage.setItem("night-before:story", "1"); } catch (e) {} });
  $("app").appendChild(box);
}

function toggleMusic() {
  music.toggle();
  document.querySelectorAll(".gramophone").forEach(updateGramo);
  document.querySelectorAll(".music-sign").forEach((b) => b.classList.toggle("on", music.on));
}
function updateGramo(g) {
  if (!g) return;
  g.classList.toggle("on", music.on);
  const t = g.querySelector(".gramo-text");
  if (t) t.textContent = music.on ? "music on" : "music off";
}

/* ------------------------------------------------------------------ a place */

function charSvg(who) {
  return el("svg", { viewBox: who === "pip" ? "-36 -52 72 106" : "-50 -66 100 162", class: "char-svg", "aria-hidden": "true" }, [who === "pip" ? pip(1) : krampus(1)]);
}

function sceneShell(title) {
  const shell = html("div", { class: "scene" });
  const stage = html("div", { class: "stage" });
  shell.appendChild(stage);
  const back = html("button", { class: "wood back", type: "button", "aria-label": "Back to the village" }, ["‹ Village"]);
  back.addEventListener("click", () => go(""));
  const msign = html("button", { class: "wood round music-sign", type: "button", "aria-label": "Music on or off", title: "Music" }, ["♪"]);
  msign.addEventListener("click", toggleMusic);
  const plank = html("div", { class: "title-plank" }, [title]);
  const pipBox = html("div", { class: "char by-pip" }, [charSvg("pip"), html("div", { class: "bubble", role: "status", "aria-live": "polite" })]);
  const krBox = html("div", { class: "char by-krampus" }, [html("div", { class: "bubble", role: "status", "aria-live": "polite" }), charSvg("krampus")]);
  const signs = html("div", { class: "signs" });
  const planks = html("div", { class: "planks" });
  const talk = html("div", { class: "talk" }, [pipBox, krBox]);
  shell.append(back, msign, plank, signs, talk, planks);
  $("app").innerHTML = "";
  $("app").appendChild(shell);
  msign.classList.toggle("on", music.on);
  const say = (who, text) => {
    const b = (who === "pip" ? pipBox : krBox).querySelector(".bubble");
    b.innerHTML = text;
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  };
  return { shell, stage, signs, planks, say };
}

function placeBoard(sceneSvg, slot, board, fit) {
  board.setAttribute("x", slot.x); board.setAttribute("y", slot.y);
  board.setAttribute("width", slot.w); board.setAttribute("height", slot.h);
  board.setAttribute("preserveAspectRatio", fit);
  board.classList.add("in-scene");
  sceneSvg.appendChild(board);
}

/* keep the board clear of the title plank and signs at the top and of the talk and buttons at the bottom */
function safeSlot(slot, W) {
  const vw = window.innerWidth, vh = window.innerHeight, u = W / vw;
  let top = 0;
  document.querySelectorAll(".scene .title-plank, .scene .signs, .scene .back").forEach((e) => { const r = e.getBoundingClientRect(); if (r.height) top = Math.max(top, r.bottom); });
  const talk = document.querySelector(".scene .talk");
  const bottom = talk ? talk.getBoundingClientRect().top : vh;
  const y0 = Math.max(slot.y, (top + 8) * u), y1 = Math.min(slot.y + slot.h, (bottom - 8) * u);
  if (y1 - y0 < slot.h * 0.3) return slot;
  return { x: slot.x, y: y0, w: slot.w, h: y1 - y0 };
}

function dims() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const portrait = vh > vw * 1.05;
  const W = portrait ? 900 : 1600;
  return { W, H: Math.round((W * vh) / vw), portrait };
}

function showScene(game) {
  music.setTune(game.id);
  document.body.dataset.view = game.id;
  const sealed = server && server.sealed && server.sealed[game.id];
  const ui = sceneShell(`${game.numeral} · ${game.name}`);
  const k = new Krampus(game);
  let mode = "practice", state = game.random(), history = [], turn = null, editing = false, busy = false;
  let view = null;

  const tabP = html("button", { class: "wood tab", type: "button" }, ["Practice"]);
  const tabW = html("button", { class: "wood tab", type: "button" }, ["Krampus's wager"]);
  const help = html("button", { class: "wood round", type: "button", "aria-label": "How to play", title: "How to play" }, ["?"]);
  ui.signs.append(tabP, tabW, help);
  tabP.addEventListener("click", () => setMode("practice"));
  tabW.addEventListener("click", () => setMode("wager"));
  help.addEventListener("click", () => openParchment(`<h2>How to play</h2>${game.rules}<p class="fine">${game.pip.join(" ")}</p>`));

  function draw() {
    const { W, H, portrait } = dims();
    const scene = buildScene(game.id, W, H, portrait);
    scene.slot = safeSlot(scene.slot, W);
    ui.stage.innerHTML = "";
    ui.stage.appendChild(scene.svg);
    let board;
    if (mode === "wager") {
      board = game.render(GIANT[game.id], { giant: true, interactive: false, inScene: true });
      if (board.tagName.toLowerCase() !== "svg") {
        const fo = el("foreignObject", { x: scene.slot.x, y: scene.slot.y + scene.slot.h * 0.2, width: scene.slot.w, height: scene.slot.h * 0.6 });
        fo.appendChild(board);
        scene.svg.appendChild(fo);
        view = null;
      } else {
        placeBoard(scene.svg, scene.slot, board, "xMidYMid meet");
        view = panZoom(board, scene.slot.w / scene.slot.h);
      }
    } else if (editing && game.editRender) {
      board = game.editRender(state, (s) => { state = s; draw(); });
      placeBoard(scene.svg, scene.slot, board, scene.fit);
    } else {
      board = game.render(state, { interactive: turn === "L" && !busy, inScene: true, onMove: yourMove, onNote: (t) => ui.say("pip", t) });
      placeBoard(scene.svg, scene.slot, board, scene.fit);
    }
    drawPlanks();
  }

  function drawPlanks() {
    ui.planks.innerHTML = "";
    tabP.classList.toggle("on", mode === "practice");
    tabW.classList.toggle("on", mode === "wager");
    if (mode === "wager") {
      const plus = html("button", { class: "wood small", type: "button", "aria-label": "Zoom in" }, ["+"]);
      const minus = html("button", { class: "wood small", type: "button", "aria-label": "Zoom out" }, ["−"]);
      const fit = html("button", { class: "wood small", type: "button" }, ["Fit"]);
      const seal = html("button", { class: "wood red", type: "button" }, [sealed ? "Bell returned ✓" : "Seal your answer"]);
      plus.addEventListener("click", () => view && view.zoom(1.4));
      minus.addEventListener("click", () => view && view.zoom(1 / 1.4));
      fit.addEventListener("click", () => view && view.reset());
      seal.addEventListener("click", () => openSeal(game.id, game.answerHint, game.answerForm, game.wager));
      if (game.id !== "belfry") ui.planks.append(minus, plus, fit);
      ui.planks.append(seal);
      return;
    }
    if (editing) {
      const ed = game.editor(state, (s) => { state = s; turn = null; history = []; draw(); ui.say("pip", "New position set. Who goes first?"); });
      ed.classList.add("wood-panel");
      const done = html("button", { class: "wood", type: "button" }, ["Done"]);
      done.addEventListener("click", () => { editing = false; draw(); ui.say("pip", "Who goes first?"); });
      ui.planks.append(ed, done);
      return;
    }
    const b1 = html("button", { class: "wood green", type: "button" }, ["You go first"]);
    const b2 = html("button", { class: "wood", type: "button" }, ["Krampus first"]);
    const b3 = html("button", { class: "wood", type: "button" }, ["Who wins?"]);
    const b4 = html("button", { class: "wood", type: "button", disabled: !history.length || busy ? "" : null }, ["Undo"]);
    const b5 = html("button", { class: "wood", type: "button" }, ["Set up"]);
    b1.addEventListener("click", () => start("L"));
    b2.addEventListener("click", () => start("R"));
    b3.addEventListener("click", ask);
    b4.addEventListener("click", () => { if (history.length) { state = history.pop(); turn = "L"; draw(); ui.say("krampus", "Fine. Take it back."); } });
    b5.addEventListener("click", () => { editing = true; turn = null; draw(); ui.say("pip", game.editRender ? "Tap the board to change it, or use the controls below." : "Change the position below."); });
    ui.planks.append(b1, b2, b3, b4, b5);
  }

  function setMode(m) {
    mode = m; editing = false; turn = null;
    if (m === "wager") {
      ui.say("krampus", game.wager);
      ui.say("pip", sealed ? `You won this bell back with <b>${esc(sealed)}</b>!` : game.id === "belfry" ? "Far too many bells to draw! Work out what each beam is worth, then seal your answer." : "This is the big one. Drag to look around and zoom in to read the numbers. Seal your answer when you're sure.");
    } else {
      ui.say("pip", game.pip[0] + " " + game.pip[1]);
      ui.say("krampus", "Practise all you like. I play perfectly.");
    }
    draw();
  }

  function start(who) {
    if (!game.cap(state)) { ui.say("krampus", "Too big for a friendly game. I only play big positions for a bell."); return; }
    editing = false; history = []; turn = who; draw();
    if (who === "R") krampusMove(); else if (!stuck()) ui.say("krampus", "Your move.");
  }
  function stuck() {
    if (turn === "L" && !game.moves(state, "L").length) { turn = null; ui.say("krampus", "You have no move left. <b>I win!</b> Again?"); music.sting(); draw(); return true; }
    return false;
  }
  function yourMove(next, label) {
    if (turn !== "L" || busy) return;
    history.push(state); state = next; turn = "R"; draw(); krampusMove(label);
  }
  function krampusMove(label) {
    busy = true;
    ui.say("krampus", (label ? `You played ${esc(label)}. ` : "") + "Hmm …");
    draw();
    setTimeout(() => {
      const m = k.choose(state);
      busy = false;
      if (!m) { turn = null; ui.say("krampus", "I have no move left. <b>You win</b> … this time."); music.chime(); draw(); return; }
      state = m.next; turn = "L"; draw();
      if (!stuck()) ui.say("krampus", `I play ${esc(m.move)}. Your move.`);
    }, 500 + Math.random() * 400);
  }
  function ask() {
    if (!game.cap(state)) { ui.say("krampus", "Too big for me to bother with."); return; }
    const o = k.outcome(state);
    ui.say("krampus", `From here: if you move first, ${o.youFirst ? "you win" : "I win"}. If I move first, ${o.krampusFirst ? "I win" : "you win"}.`);
  }

  setMode("practice");
  let t = null;
  const onResize = () => { clearTimeout(t); t = setTimeout(draw, 120); };
  window.addEventListener("resize", onResize);
  cleanup = () => window.removeEventListener("resize", onResize);
}

/* pan and zoom a board inside its slot by changing its viewBox */
function panZoom(svg, slotAspect = 1.6) {
  const vb0 = svg.getAttribute("viewBox").split(/\s+/).map(Number);
  let [x, y, w, h] = vb0;
  const apply = () => svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  const start = () => {
    [x, y, w, h] = vb0;
    // a very wide board starts zoomed in on its left end, so it is readable at once
    if (vb0[2] / vb0[3] > slotAspect * 2.5) { h = Math.max(vb0[3], 1); w = h * slotAspect * 1.6; }
    apply();
  };
  const zoom = (f, cx = x + w / 2, cy = y + h / 2) => {
    const nw = Math.min(vb0[2] * 1.2, Math.max(vb0[2] / 40, w / f)), nh = (nw * h) / w;
    x = cx - ((cx - x) * nw) / w; y = cy - ((cy - y) * nh) / h; w = nw; h = nh; apply();
  };
  let drag = null;
  svg.addEventListener("pointerdown", (e) => { drag = { px: e.clientX, py: e.clientY, x, y }; svg.setPointerCapture(e.pointerId); svg.classList.add("grabbing"); });
  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const r = svg.getBoundingClientRect();
    const s = Math.max(w / r.width, h / r.height);
    x = drag.x - (e.clientX - drag.px) * s; y = drag.y - (e.clientY - drag.py) * s; apply();
  });
  svg.addEventListener("pointerup", () => { drag = null; svg.classList.remove("grabbing"); });
  svg.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    const s = Math.max(w / r.width, h / r.height);
    const cx = x + (e.clientX - r.left - (r.width - w / s) / 2) * s, cy = y + (e.clientY - r.top - (r.height - h / s) / 2) * s;
    zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, cx, cy);
  }, { passive: false });
  start();
  return { zoom, reset: () => { [x, y, w, h] = vb0; apply(); } };
}

/* ------------------------------------------------------------------ parchment (seals, rules, sign-in) */

function openParchment(inner, onBuild) {
  closeParchment();
  const close = html("button", { class: "wood round close", type: "button", "aria-label": "Close" }, ["×"]);
  const body = html("div", { class: "parch-body", html: typeof inner === "string" ? inner : "" });
  const p = html("div", { class: "parchment-wrap", role: "dialog", "aria-modal": "true" }, [html("div", { class: "parchment" }, [close, body])]);
  close.addEventListener("click", closeParchment);
  p.addEventListener("click", (e) => { if (e.target === p) closeParchment(); });
  document.body.appendChild(p);
  if (onBuild) onBuild(body);
  setTimeout(() => (body.querySelector("input") || close).focus(), 50);
}
function closeParchment() { document.querySelectorAll(".parchment-wrap").forEach((x) => x.remove()); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeParchment(); });

function openSeal(id, hint, form, wager) {
  openParchment("", (body) => {
    body.appendChild(html("h2", { text: id === "table" ? "The Last Table" : id === "rematch" ? "The Rematch" : "Krampus's wager" }));
    body.appendChild(html("p", { html: wager }));
    body.appendChild(sealBox(id, hint, form));
  });
}

function sealBox(id, hint, form) {
  const box = html("div", { class: "seal-box" });
  const verdict = html("div", { class: "verdict", "aria-live": "polite" });
  const draw = () => {
    box.innerHTML = "";
    if (!connected) { box.appendChild(html("p", { class: "fine", text: "Krampus isn't taking seals just yet. They open soon; practise as much as you like in the meantime." })); return; }
    if (!user) { box.appendChild(gate(draw)); return; }
    const done = server && server.sealed && server.sealed[id];
    const left = server ? server.remaining[id] : 0, max = server ? server.limits[id] : 3;
    if (done) { box.appendChild(html("p", { class: "verdict ok", html: `Sealed · <b>${esc(done)}</b>. ${id === "table" ? "The sleigh rises!" : "The bell is home."}` })); return; }
    if (left <= 0) { box.appendChild(html("p", { class: "verdict no", html: `Every seal is spent. Your reasoning is still welcome: write to ${MAIL}.` })); return; }
    const pips = html("span", { class: "pips", "aria-label": `${left} of ${max} seals left` }, Array.from({ length: max }, (_, j) => html("span", { class: "pip" + (j < left ? " full" : "") })).concat([html("span", { text: ` ${left} of ${max} seals left` })]));
    const inp = html("input", { autocomplete: "off", spellcheck: "false", placeholder: hint, "aria-label": "Your answer" });
    const btn = html("button", { type: "submit", class: "wood red" }, ["Seal"]);
    let confirm = null;
    const f = html("form", { class: "row" }, [inp, btn]);
    inp.addEventListener("input", () => { if (confirm !== null) { confirm = null; btn.textContent = "Seal"; verdict.textContent = ""; } });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const g = inp.value.trim();
      if (!g) return inp.focus();
      if (!form(g)) { verdict.className = "verdict no"; verdict.textContent = "Krampus doesn't recognise that form. Try " + hint + "."; return; }
      if (left === 1 && confirm !== g) { confirm = g; btn.textContent = "Seal for good"; verdict.className = "verdict"; verdict.textContent = `This is your last seal. Press again to seal “${g}”.`; return; }
      btn.disabled = true; verdict.className = "verdict"; verdict.textContent = "Krampus is checking …";
      const { data, error } = await sb.rpc("nb_seal", { p_setting: id, p_guess: g });
      btn.disabled = false;
      if (error || !data) { verdict.className = "verdict no"; verdict.textContent = "Couldn't reach Krampus. Try again."; return; }
      server = data.state || server;
      if (data.result === "sealed") { music.chime(); celebrate(id); draw(); return; }
      if (data.result === "wrong") { music.sting(); draw(); verdict.className = "verdict no"; verdict.textContent = `Krampus grins. “No.” ${server.remaining[id]} ${server.remaining[id] === 1 ? "seal remains" : "seals remain"}.`; box.appendChild(verdict); return; }
      verdict.className = "verdict no"; verdict.textContent = data.result === "locked" ? "Not yet: bring every bell home first." : "Krampus doesn't recognise that form.";
    });
    box.append(html("div", { class: "seal-head" }, [html("span", { text: "Your answer" }), pips]), f, verdict);
  };
  draw();
  return box;
}

function celebrate(id) {
  const n = sealedSet().size;
  music.setBells(n);
  const toast = html("div", { class: "toast", role: "status" }, [
    el("svg", { viewBox: "-20 -20 40 40", width: 40, height: 40, "aria-hidden": "true" }, [bellIcon(0, 0, 1.4, true)]),
    html("span", { html: id === "table" ? "<b>The sleigh rises!</b> Sign the crew list at the post office." : id === "rematch" ? "<b>Crowned.</b> Krampus bows, very slightly." : `<b>A bell comes home!</b> ${n} of 7 on the sleigh.` })
  ]);
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("go"), 3600);
  setTimeout(() => toast.remove(), 4400);
}

let pendingEmail = "";
function gate(after) {
  const box = html("div", { class: "gate" });
  const msg = html("p", { class: "msg", "aria-live": "polite" });
  const email = html("input", { type: "email", autocomplete: "email", placeholder: "you@example.com", "aria-label": "Email", required: "" });
  const f1 = html("form", { class: "row" }, [email, html("button", { type: "submit", class: "wood green" }, ["Send code"])]);
  const code = html("input", { inputmode: "numeric", autocomplete: "one-time-code", placeholder: "code", "aria-label": "Code from email", maxlength: 10 });
  const f2 = html("form", { class: "row", hidden: "" }, [code, html("button", { type: "submit", class: "wood green" }, ["Enter"])]);
  box.appendChild(html("p", { html: "Krampus wants to know who you are. Sign in with your email: a one-time code is sent there, and each email gets one set of seals." }));
  box.append(f1, f2, msg, html("p", { class: "fine", text: "Your email is only used to sign you in and is never shown. The crew list uses a name you choose." }));
  f1.addEventListener("submit", async (e) => {
    e.preventDefault(); msg.textContent = "Sending …";
    const { error } = await sb.auth.signInWithOtp({ email: email.value.trim(), options: { shouldCreateUser: true } });
    if (error) { msg.textContent = error.message || "Couldn't send a code."; return; }
    pendingEmail = email.value.trim(); f1.hidden = true; f2.hidden = false; msg.textContent = `A code is on its way to ${pendingEmail}.`; code.focus();
  });
  f2.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = code.value.replace(/\D/g, "");
    if (token.length < 6) { msg.textContent = "The code is at least six digits."; return; }
    msg.textContent = "Checking …";
    const { data, error } = await sb.auth.verifyOtp({ email: pendingEmail, token, type: "email" });
    if (error) { msg.textContent = "That code didn't work. Check it, or send a new one."; return; }
    user = data.user || (data.session && data.session.user);
    await refresh();
    after();
  });
  return box;
}

/* ------------------------------------------------------------------ the crew list (at the post office) */

function openCrew() {
  openParchment("", async (body) => {
    body.appendChild(html("h2", { text: "The sleigh crew" }));
    body.appendChild(html("p", { text: "Everyone who has won the Last Table and flown the sleigh, in order." }));
    const ol = html("ol", { class: "board-list" });
    const empty = html("p", { class: "board-empty", text: connected ? "Nobody has flown the sleigh yet." : "The crew list opens with the seals." });
    body.append(ol, empty);
    if (server && server.finished_at) {
      const inp = html("input", { maxlength: 24, placeholder: "your name for the crew list", value: server.display_name || "" });
      const m = html("p", { class: "msg" });
      const f = html("form", { class: "row" }, [inp, html("button", { type: "submit", class: "wood green" }, ["Sign"])]);
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nm = inp.value.trim();
        if (!/^[\p{L}\p{N} ._'-]{1,24}$/u.test(nm)) { m.textContent = "Use 1–24 letters, numbers, spaces or . _ ' -"; return; }
        const { data, error } = await sb.rpc("nb_set_name", { p_name: nm });
        if (error) { m.textContent = error.message || "Couldn't sign."; return; }
        server = data; m.textContent = `Signed as “${data.display_name}”.`;
      });
      body.append(f, m);
    }
    if (!connected) return;
    const { data } = await sb.rpc("nb_leaderboard");
    if (!data) return;
    for (const r of data.board) ol.appendChild(html("li", {}, [html("span", { class: "n", text: r.name }), r.crowned ? html("span", { class: "crown", text: " ♛" }) : null]));
    empty.hidden = data.board.length > 0;
  });
}

/* ------------------------------------------------------------------ the Observatory */

function showObservatory() {
  music.setTune("observatory");
  document.body.dataset.view = "observatory";
  const n = sealedSet().size;
  const ui = sceneShell("★ · The Observatory");
  const open = n === 7 && server && server.table;
  let which = "table";
  const tabs = [];
  if (open) {
    const t1 = html("button", { class: "wood tab on", type: "button" }, ["The Last Table"]);
    t1.addEventListener("click", () => { which = "table"; draw(); });
    tabs.push(t1);
    if (server.sealed && server.sealed.table && server.rematch) {
      const t2 = html("button", { class: "wood tab", type: "button" }, ["The Rematch"]);
      t2.addEventListener("click", () => { which = "rematch"; draw(); });
      tabs.push(t2);
    }
    ui.signs.append(...tabs);
  }
  function draw() {
    const { W, H, portrait } = dims();
    const sc = buildScene("observatory", W, H, portrait);
    sc.slot = safeSlot(sc.slot, W);
    ui.stage.innerHTML = "";
    ui.stage.appendChild(sc.svg);
    ui.planks.innerHTML = "";
    if (!open) {
      ui.say("pip", `The Observatory is locked. ${n} of 7 bells are back on the sleigh. Bring them all home and Mrs. Claus will open the door.`);
      ui.say("krampus", "Come back with all seven. If you can.");
      return;
    }
    tabs.forEach((t, i) => t.classList.toggle("on", (i === 0) === (which === "table")));
    const t = server[which];
    const items = GAMES.map((g) => { const key = Object.keys(t).find((kk) => t[kk].kind === g.id); return key && { key, g, item: t[key] }; }).filter(Boolean);
    const cols = portrait ? 2 : 4, rows = Math.ceil(items.length / cols);
    const cw = sc.slot.w / cols, ch = sc.slot.h / rows;
    items.forEach(({ key, g, item }, i) => {
      const cx = sc.slot.x + (i % cols) * cw, cy = sc.slot.y + Math.floor(i / cols) * ch;
      sc.svg.appendChild(el("rect", { x: cx + 6, y: cy + 6, width: cw - 12, height: ch - 12, rx: 18, fill: "#fff", opacity: 0.92 }));
      sc.svg.appendChild(el("text", { x: cx + 22, y: cy + 34, class: "frame-label", text: `${key} · ${g.name}` }));
      const b = g.render(item.state, { giant: false, interactive: false, inScene: true });
      if (b.tagName.toLowerCase() === "svg") placeBoard(sc.svg, { x: cx + 14, y: cy + 44, w: cw - 28, h: ch - 58 }, b, "xMidYMid meet");
      else { const fo = el("foreignObject", { x: cx + 14, y: cy + 44, width: cw - 28, height: ch - 58 }); fo.appendChild(b); sc.svg.appendChild(fo); }
    });
    ui.say("pip", "All seven games are on the table at once. On your turn you move in any one of them, by its own rules. Whoever can't move anywhere loses.");
    ui.say("krampus", which === "table" ? "Your move. Name it: the numeral and the move, like <i>II b5</i>." : "A bigger table. Win this and I'll bow.");
    const seal = html("button", { class: "wood red", type: "button" }, ["Seal your answer"]);
    seal.addEventListener("click", () => openSeal(which, "a numeral and a move, like II b5", (s) => /^\s*(i|ii|iii|iv|v|vi|vii)\s+\S+/i.test(s), "It is your move on the table. Which move makes you sure of winning? Give the place's numeral and the move, like <i>II b5</i>."));
    ui.planks.append(seal);
  }
  draw();
  let t = null;
  const onResize = () => { clearTimeout(t); t = setTimeout(draw, 120); };
  window.addEventListener("resize", onResize);
  cleanup = () => window.removeEventListener("resize", onResize);
}

/* ------------------------------------------------------------------ start */

async function main() {
  const cfg = window.NB_CONFIG || {};
  if (cfg.url && cfg.key) {
    try {
      const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      sb = createClient(cfg.url, cfg.key, { auth: { persistSession: true, detectSessionInUrl: false } });
      const probe = await sb.rpc("nb_leaderboard");
      connected = !probe.error;
      const { data } = await sb.auth.getSession();
      if (data && data.session) { user = data.session.user; await refresh(); }
    } catch (e) { connected = false; }
  }
  route();
}
route();
main();
