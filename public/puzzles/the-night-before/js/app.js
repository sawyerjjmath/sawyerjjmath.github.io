import { html, el } from "./svg.js";
import { village, scene, pip, krampus, bellIcon, PLACES, THEME } from "./art.js";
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
const NAMES = Object.fromEntries(GAMES.map((g) => [g.id, `${g.numeral} · ${g.name}`]));
NAMES.observatory = "The Observatory";
const MAIL = "mailto:sawyerjacobson@college.harvard.edu?subject=The%20Night%20Before";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const music = new Music();

let sb = null, user = null, server = null, connected = false;

/* ------------------------------------------------------------------ server */

async function refresh() {
  if (!sb || !user) { server = null; return; }
  const { data, error } = await sb.rpc("nb_state");
  if (!error) server = data;
}
const sealedCount = () => (server ? GAMES.filter((g) => server.sealed && server.sealed[g.id] != null).length : 0);

/* ------------------------------------------------------------------ router */

function route() {
  const id = (location.hash || "#/").replace(/^#\/?/, "");
  window.scrollTo(0, 0);
  if (!id) return showVillage();
  if (id === "observatory") return showObservatory();
  if (BY_ID[id]) return showSetting(BY_ID[id]);
  showVillage();
}
window.addEventListener("hashchange", route);

/* ------------------------------------------------------------------ village */

function showVillage() {
  music.setTune("village");
  document.body.dataset.theme = "village";
  const view = $("view");
  view.innerHTML = "";
  const n = sealedCount();
  const sealed = new Set(GAMES.filter((g) => server && server.sealed && server.sealed[g.id] != null).map((g) => g.id));
  const names = Object.fromEntries(PLACES.map((p) => [p.id, p.id === "observatory" ? "The Observatory" : BY_ID[p.id].name]));
  const { svg, groups } = village(names, (id) => (location.hash = "#/" + id), { sealed, bells: n });
  for (const id of sealed) groups[id].classList.add("lit");
  if (n === 7) groups.observatory.classList.add("lit", "open");
  if (server && server.finished_at) svg.classList.add("flown");
  const hero = html("section", { class: "hero village-hero" }, [
    html("div", { class: "map-wrap" }, [svg]),
    html("div", { class: "title-card" }, [
      html("p", { class: "kicker", text: "Puzzle 3 · December 2026" }),
      html("h1", { text: "The Night Before" }),
      html("p", { class: "tagline", text: "Krampus plays every game perfectly. He has never played them all at once." }),
      html("div", { class: "title-actions" }, [
        html("a", { href: "#/tree", class: "btn primary", text: n ? "Keep going" : "Start at the Town Square Tree" }),
        html("span", { class: "bell-count" }, [el("svg", { viewBox: "-16 -16 32 32", width: 22, height: 22, "aria-hidden": "true" }, [bellIcon(0, 0, 1, n > 0)]), `${n} of 7 bells home`])
      ])
    ])
  ]);
  view.appendChild(hero);
  const panel = html("div", { class: "panel" });
  panel.appendChild(html("section", { class: "story" }, [
    speech(["Krampus has stolen the seven silver bells from Santa's sleigh, and hidden one in each corner of the village. Without them, the sleigh won't rise tonight!",
      "In every place he'll play you at its game, as often as you like, and he never loses a position he can win. To take a bell back, you have to beat him in his own enormous position by naming the winning move <i>before</i> you play it.",
      "Bring all seven bells home and the Observatory opens. Krampus will be waiting there with one last table."], "pip")
  ]));
  const list = html("nav", { class: "place-list", "aria-label": "Places in the village" });
  for (const g of GAMES) {
    const done = sealed.has(g.id);
    const t = THEME[g.id];
    list.appendChild(html("a", { href: "#/" + g.id, class: "place-card" + (done ? " done" : ""), style: `--c1:${t.bg};--c2:${t.bg2}` }, [
      html("span", { class: "pc-num", text: g.numeral }),
      html("span", { class: "pc-name", text: g.name }),
      html("span", { class: "pc-bell" }, [el("svg", { viewBox: "-16 -16 32 32", width: 24, height: 24, "aria-hidden": "true" }, [bellIcon(0, 0, 1, done)])])
    ]));
  }
  const ot = THEME.observatory;
  list.appendChild(html("a", { href: "#/observatory", class: "place-card obs" + (n === 7 ? " done" : " locked"), style: `--c1:${ot.bg};--c2:${ot.bg2}` }, [
    html("span", { class: "pc-num", text: "★" }), html("span", { class: "pc-name", text: "The Observatory" }), html("span", { class: "pc-bell", text: n === 7 ? "open" : "locked" })
  ]));
  panel.appendChild(html("h2", { text: "The village" }));
  panel.appendChild(list);
  panel.appendChild(boardSection());
  view.appendChild(panel);
  music.setBells(n);
}

/* ------------------------------------------------------------------ a setting */

function showSetting(game) {
  music.setTune(game.id);
  document.body.dataset.theme = game.id;
  const view = $("view");
  view.innerHTML = "";
  const sealed = server && server.sealed && server.sealed[game.id];
  view.appendChild(sceneHero(game.id, game.numeral, game.name, sealed ? "Bell returned" : "Bell missing", !!sealed));
  const panel = html("div", { class: "panel" });
  panel.appendChild(speech(game.pip, "pip"));
  panel.appendChild(html("section", { class: "rules" }, [html("h2", { text: "How to play" }), html("div", { class: "statement", html: game.rules })]));
  panel.appendChild(playSection(game));
  panel.appendChild(wagerSection(game));
  view.appendChild(panel);
}

function sceneHero(id, numeral, name, status, done) {
  const t = THEME[id];
  return html("section", { class: "hero scene-hero", style: `--c1:${t.bg};--c2:${t.bg2}` }, [
    scene(id),
    html("a", { href: "#/", class: "back-btn", "aria-label": "Back to the village" }, ["‹ ", html("span", { text: "Village" })]),
    html("div", { class: "scene-title" }, [
      html("span", { class: "st-num", text: numeral }),
      html("div", {}, [html("h1", { text: name }), html("span", { class: "st-status" + (done ? " done" : ""), text: status })])
    ])
  ]);
}

function speech(lines, who) {
  const box = html("div", { class: "speech by-" + who });
  const face = el("svg", { viewBox: who === "pip" ? "-34 -50 68 104" : "-48 -64 96 160", class: "face", "aria-hidden": "true" }, [who === "pip" ? pip(1) : krampus(1)]);
  box.appendChild(face);
  box.appendChild(html("div", { class: "bubble" }, lines.map((l) => html("p", { html: l }))));
  return box;
}

function playSection(game) {
  const sec = html("section", { class: "play" }, [html("h2", {}, ["Play Krampus ", html("span", { class: "aside", text: "free, as often as you like" })])]);
  const k = new Krampus(game);
  let state = game.random(), history = [], turn = null, editing = false, busy = false;
  const status = html("p", { class: "status", "aria-live": "polite" });
  const boardBox = html("div", { class: "board-box" });
  const editBox = html("div", { class: "edit-box" });
  const say = (t, cls = "") => { status.className = "status " + cls; status.innerHTML = t; };

  const btnYou = html("button", { type: "button", class: "primary", text: "You move first" });
  const btnHim = html("button", { type: "button", text: "Krampus moves first" });
  const btnAsk = html("button", { type: "button", text: "Ask Krampus who wins" });
  const btnUndo = html("button", { type: "button", text: "Undo" });
  const btnEdit = html("button", { type: "button", text: "Set up a position" });
  const controls = html("div", { class: "controls" }, [btnYou, btnHim, btnAsk, btnUndo, btnEdit]);

  function draw() {
    boardBox.innerHTML = "";
    if (editing && game.editRender) boardBox.appendChild(game.editRender(state, (s) => { state = s; draw(); }));
    else boardBox.appendChild(game.render(state, { interactive: turn === "L" && !busy, onMove: yourMove, onNote: (t) => say(t) }));
    editBox.innerHTML = "";
    if (editing) editBox.appendChild(game.editor(state, (s) => { state = s; turn = null; history = []; draw(); say("New position set. Choose who moves first."); }));
    btnUndo.disabled = !history.length || busy;
    btnAsk.disabled = busy;
    btnEdit.textContent = editing ? "Done" : "Set up a position";
  }

  function start(who) {
    if (!game.cap(state)) { say("That position is too big for a friendly game. Krampus only plays big positions for a bell.", "no"); return; }
    editing = false;
    history = [];
    turn = who;
    draw();
    if (who === "R") krampusMove(); else checkStuck();
  }

  function checkStuck() {
    if (turn === "L" && !game.moves(state, "L").length) { turn = null; say("You have no move left. <b>Krampus wins.</b>", "no"); music.sting(); draw(); return true; }
    if (turn === "L") say("Your move.");
    return false;
  }

  function yourMove(next, label) {
    if (turn !== "L" || busy) return;
    history.push(state);
    state = next;
    turn = "R";
    draw();
    krampusMove(label);
  }

  function krampusMove(yourLabel) {
    busy = true;
    say((yourLabel ? `You played ${esc(yourLabel)}. ` : "") + "Krampus is thinking …");
    draw();
    setTimeout(() => {
      const m = k.choose(state);
      busy = false;
      if (!m) { turn = null; say((yourLabel ? `You played ${esc(yourLabel)}. ` : "") + "Krampus has no move left. <b>You win!</b>", "ok"); music.chime(); draw(); return; }
      state = m.next;
      turn = "L";
      draw();
      if (!checkStuck()) say(`Krampus played ${esc(m.move)}. Your move.`);
    }, 450 + Math.random() * 350);
  }

  btnYou.addEventListener("click", () => start("L"));
  btnHim.addEventListener("click", () => start("R"));
  btnAsk.addEventListener("click", () => {
    if (!game.cap(state)) { say("“Too big for me to bother with,” says Krampus.", "no"); return; }
    const o = k.outcome(state);
    const a = o.youFirst ? "you win" : "I win";
    const b = o.krampusFirst ? "I win" : "you win";
    say(`Krampus: “From here, if you move first, ${a}. If I move first, ${b}.”`);
  });
  btnUndo.addEventListener("click", () => { if (history.length) { state = history.pop(); turn = "L"; draw(); say("Taken back. Your move."); } });
  btnEdit.addEventListener("click", () => { editing = !editing; turn = null; draw(); say(editing ? "Change the position, then choose who moves first." : "Choose who moves first."); });

  sec.appendChild(controls);
  sec.appendChild(editBox);
  sec.appendChild(boardBox);
  sec.appendChild(status);
  draw();
  say("Choose who moves first, or set up a position of your own.");
  return sec;
}

function wagerSection(game) {
  const sec = html("section", { class: "wager" }, [html("h2", {}, ["Krampus's wager ", html("span", { class: "aside", text: "three seals" })])]);
  sec.appendChild(speech([game.wager], "krampus"));
  const giant = game.render(GIANT[game.id], { giant: true, interactive: false });
  const scroller = html("div", { class: "giant-scroll", tabindex: 0, "aria-label": "Krampus's position; scroll to see all of it" }, [giant]);
  sec.appendChild(scroller);
  if (game.id === "tree") requestAnimationFrame(() => { scroller.scrollTop = scroller.scrollHeight; });
  sec.appendChild(sealBox(game.id, game.answerHint, game.answerForm));
  return sec;
}

/* ------------------------------------------------------------------ seals */

function sealBox(id, hint, form) {
  const box = html("div", { class: "seal-box" });
  const verdict = html("div", { class: "verdict", "aria-live": "polite" });
  const draw = () => {
    box.innerHTML = "";
    if (!connected) { box.appendChild(html("p", { class: "fine", text: "The seals open soon. You can play Krampus as much as you like in the meantime." })); return; }
    if (!user) { box.appendChild(gate()); return; }
    const sealed = server && server.sealed && server.sealed[id];
    const left = server ? server.remaining[id] : 0, max = server ? server.limits[id] : 3;
    const pips = html("span", { class: "pips", "aria-label": `${left} of ${max} seals left` },
      Array.from({ length: max }, (_, j) => html("span", { class: "pip" + (j < left ? " full" : "") })).concat([html("span", { text: ` ${left} of ${max}` })]));
    if (sealed) {
      box.appendChild(html("p", { class: "verdict ok", html: `Sealed · <b>${esc(sealed)}</b>. The bell is home.` }));
      return;
    }
    if (left <= 0) {
      box.appendChild(html("p", { class: "verdict no", html: `Every seal is spent. The bell stays with Krampus, but your reasoning is welcome: <a href="${MAIL}">write in</a>.` }));
      return;
    }
    const inp = html("input", { autocomplete: "off", spellcheck: "false", placeholder: hint, "aria-label": "Your answer" });
    const btn = html("button", { type: "submit", class: "primary", text: "Seal" });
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
      if (data.result === "wrong") { music.sting(); draw(); verdict.className = "verdict no"; verdict.textContent = `Krampus grins. “No.” ${server.remaining[id]} ${server.remaining[id] === 1 ? "seal remains" : "seals remain"}.`; box.appendChild(verdict); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); return; }
      if (data.result === "malformed") { verdict.className = "verdict no"; verdict.textContent = "Krampus doesn't recognise that form."; return; }
      if (data.result === "locked") { verdict.className = "verdict no"; verdict.textContent = "Not yet: bring every bell home first."; return; }
      draw();
    });
    box.appendChild(html("div", { class: "seal-head" }, [html("span", { text: "Your answer" }), pips]));
    box.appendChild(f);
    box.appendChild(verdict);
  };
  draw();
  sealBoxes.push(draw);
  return box;
}
let sealBoxes = [];

function celebrate(id) {
  const n = sealedCount();
  music.setBells(n);
  const toast = html("div", { class: "toast", role: "status" }, [
    el("svg", { viewBox: "-20 -20 40 40", width: 34, height: 34, "aria-hidden": "true" }, [bellIcon(0, 0, 1.3, true)]),
    html("span", { html: id === "table" ? "<b>The sleigh rises!</b> Sign the crew list on the village page." : id === "rematch" ? "<b>Crowned.</b> Krampus bows, very slightly." : `<b>A bell comes home.</b> ${n} of 7 back on the sleigh.` })
  ]);
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("go"), 3600);
  setTimeout(() => toast.remove(), 4400);
  updateLedger();
}

/* ------------------------------------------------------------------ sign-in */

let pendingEmail = "";
function gate() {
  const box = html("div", { class: "gate" });
  const msg = html("p", { class: "msg", "aria-live": "polite" });
  const email = html("input", { type: "email", autocomplete: "email", placeholder: "you@example.com", "aria-label": "Email", required: "" });
  const f1 = html("form", { class: "row" }, [email, html("button", { type: "submit", class: "primary", text: "Send code" })]);
  const code = html("input", { inputmode: "numeric", autocomplete: "one-time-code", placeholder: "code", "aria-label": "Code from email", maxlength: 10 });
  const f2 = html("form", { class: "row", hidden: "" }, [code, html("button", { type: "submit", class: "primary", text: "Enter" })]);
  box.appendChild(html("p", { html: "To seal an answer, sign in with your email. A one-time code is sent there; each email gets one set of seals." }));
  box.append(f1, f2, msg, html("p", { class: "fine", text: "Your email is only used to sign you in and is never shown. The crew list uses a name you choose." }));
  f1.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "Sending …";
    const { error } = await sb.auth.signInWithOtp({ email: email.value.trim(), options: { shouldCreateUser: true } });
    if (error) { msg.textContent = error.message || "Couldn't send a code."; return; }
    pendingEmail = email.value.trim();
    f1.hidden = true; f2.hidden = false; msg.textContent = `A code is on its way to ${pendingEmail}.`; code.focus();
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
    updateLedger();
    route();
  });
  return box;
}

/* ------------------------------------------------------------------ the Observatory */

function showObservatory() {
  music.setTune("observatory");
  document.body.dataset.theme = "observatory";
  const outer = $("view");
  outer.innerHTML = "";
  const n = sealedCount();
  outer.appendChild(sceneHero("observatory", "★", "The Observatory", n === 7 ? "Christmas Eve" : `${n} of 7 bells`, n === 7));
  const view = html("div", { class: "panel" });
  outer.appendChild(view);
  view.appendChild(speech(["From up here you can see the whole village at once. That's the point.", "Krampus has set out the Last Table: one position from every place, all played together."], "pip"));
  if (n < 7 || !server || !server.table) {
    view.appendChild(html("div", { class: "statement locked-note", html: `<b>The Observatory is locked.</b> ${n} of 7 bells are back on the sleigh. Bring them all home and Mrs. Claus will open the door.` }));
    return;
  }
  view.appendChild(html("section", { class: "rules" }, [html("h2", { text: "The Last Table" }), html("div", { class: "statement", html:
    "<p>All seven positions below are played at once. On your turn you make one move in <b>any one</b> of them, by that place's rules; Krampus does the same. Whoever cannot move anywhere loses.</p><p>It is your move. Name the move that makes you sure of winning: the place's numeral and the move, for example <i>II b5</i>.</p>" })]));
  view.appendChild(tableView(server.table));
  view.appendChild(sealBox("table", "a numeral and a move, like II b5", (s) => /^\s*(i|ii|iii|iv|v|vi|vii)\s+\S+/i.test(s)));
  if (server.sealed && server.sealed.table && server.rematch) {
    view.appendChild(html("section", { class: "rules" }, [html("h2", { text: "The Rematch, for the crown" }), html("div", { class: "statement", html:
      "<p>The sleigh has risen. Krampus, sulking, sets out a second, larger table on the same terms. Win it and you are crowned.</p>" })]));
    view.appendChild(tableView(server.rematch));
    view.appendChild(sealBox("rematch", "a numeral and a move, like II b5", (s) => /^\s*(i|ii|iii|iv|v|vi|vii)\s+\S+/i.test(s)));
  }
}

function tableView(t) {
  const grid = html("div", { class: "table-grid" });
  for (const g of GAMES) {
    const item = Object.values(t).find((x) => x.kind === g.id);
    const key = Object.keys(t).find((k) => t[k] === item);
    if (!item) continue;
    const card = html("div", { class: "table-card" }, [html("h3", { text: `${key} · ${g.name}` })]);
    const board = g.render(item.state, { giant: false, interactive: false });
    card.appendChild(html("div", { class: "giant-scroll small" }, [board]));
    grid.appendChild(card);
  }
  return grid;
}

/* ------------------------------------------------------------------ the Ledger and the crew list */

function updateLedger() {
  const box = $("ledger-body");
  if (!box) return;
  box.innerHTML = "";
  for (const g of GAMES) {
    const s = server && server.sealed && server.sealed[g.id];
    const left = server ? server.remaining[g.id] : null;
    box.appendChild(html("a", { href: "#/" + g.id, class: "ledger-row" + (s ? " done" : "") }, [
      el("svg", { viewBox: "-16 -16 32 32", width: 22, height: 22, "aria-hidden": "true" }, [bellIcon(0, 0, 1, !!s)]),
      html("span", { class: "ln", text: `${g.numeral} · ${g.name}` }),
      html("span", { class: "lv", text: s ? "home" : left == null ? "" : `${left} seals` })
    ]));
  }
  const n = sealedCount();
  box.appendChild(html("a", { href: "#/observatory", class: "ledger-row obs" + (n === 7 ? "" : " off") }, [html("span", { class: "ln", text: n === 7 ? "The Observatory is open" : `The Observatory opens at 7 bells (${n} so far)` })]));
  $("ledger-count").textContent = `${n}/7`;
  sealBoxes = sealBoxes.filter((d) => { try { d(); return true; } catch (e) { return false; } });
}

function boardSection() {
  const sec = html("section", { class: "crew" }, [html("h2", {}, ["The sleigh crew ", html("span", { class: "aside", id: "crew-count" })])]);
  const ol = html("ol", { class: "board-list" });
  const empty = html("p", { class: "board-empty", text: connected ? "Nobody has flown the sleigh yet." : "The crew list opens with the seals." });
  sec.append(ol, empty);
  if (server && server.finished_at) {
    const inp = html("input", { maxlength: 24, placeholder: "your name for the crew list", value: server.display_name || "" });
    const m = html("p", { class: "msg" });
    const f = html("form", { class: "row name-row" }, [inp, html("button", { type: "submit", class: "primary", text: "Sign" })]);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nm = inp.value.trim();
      if (!/^[\p{L}\p{N} ._'-]{1,24}$/u.test(nm)) { m.textContent = "Use 1–24 letters, numbers, spaces or . _ ' -"; return; }
      const { data, error } = await sb.rpc("nb_set_name", { p_name: nm });
      if (error) { m.textContent = error.message || "Couldn't sign."; return; }
      server = data; m.textContent = `Signed as “${data.display_name}”.`; loadBoard(ol, empty);
    });
    sec.append(f, m);
  }
  if (connected) loadBoard(ol, empty);
  return sec;
}

async function loadBoard(ol, empty) {
  const { data, error } = await sb.rpc("nb_leaderboard");
  if (error || !data) return;
  ol.innerHTML = "";
  for (const r of data.board) {
    const when = new Date(r.finished_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    ol.appendChild(html("li", {}, [html("span", { class: "n", text: r.name }), r.crowned ? html("span", { class: "crown", title: "Crowned", text: "♛" }) : null, html("span", { class: "when", text: when })]));
  }
  empty.hidden = data.board.length > 0;
  const c = document.getElementById("crew-count");
  if (c) c.textContent = data.solvers ? `${data.solvers} ${data.solvers === 1 ? "solver" : "solvers"}` : "";
}

/* ------------------------------------------------------------------ start */

async function main() {
  $("music").addEventListener("click", () => {
    const on = music.toggle();
    $("music").setAttribute("aria-pressed", on ? "true" : "false");
    $("music").querySelector("span").textContent = on ? "Music on" : "Music off";
  });
  $("music").querySelector("span").textContent = "Music off";
  if (music.on) { music.on = false; } // browsers need a click before sound; the toggle restores it
  $("ledger-toggle").addEventListener("click", () => {
    const open = $("ledger").classList.toggle("open");
    $("ledger-toggle").setAttribute("aria-expanded", open ? "true" : "false");
  });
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
  updateLedger();
  route();
}
main();
