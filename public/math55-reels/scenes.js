/* Math 55 Reels — 3b1b-style scene library. Each scene: (el, p) => ({frame(t), destroy?}) ; t in seconds since the reel became active. */
(function () {
const C = { blue: '#58C4DD', yellow: '#FFFF00', green: '#83C167', red: '#FC6255', teal: '#5CD0B3', pink: '#D147BD', gold: '#F0AC5F', purple: '#9A72AC', grey: '#888', white: '#FFFFFF', dim: 'rgba(255,255,255,.18)' };
const PAL = [C.blue, C.yellow, C.green, C.red, C.teal, C.pink, C.gold, C.purple];
const TAU = Math.PI * 2;
const ease = x => (x = Math.max(0, Math.min(1, x)), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => ease((t - a) / (b - a)); // eased progress of t within [a,b]
const MAC = { '\\blue': '\\textcolor{##58C4DD}{#1}', '\\yellow': '\\textcolor{##FFFF00}{#1}', '\\green': '\\textcolor{##83C167}{#1}', '\\red': '\\textcolor{##FC6255}{#1}', '\\teal': '\\textcolor{##5CD0B3}{#1}', '\\pink': '\\textcolor{##D147BD}{#1}' };
function tex(s, display) { try { return katex.renderToString(String(s), { displayMode: !!display, throwOnError: false, strict: 'ignore', macros: { ...MAC } }) } catch (e) { const d = document.createElement('span'); d.textContent = s; return d.innerHTML } }
function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }
// ---------- canvas helper ----------
function canvas(el) {
  const c = h('canvas', 'scv'); el.appendChild(c);
  const g = c.getContext('2d'); const o = { c, g, W: 1, H: 1 };
  o.fit = () => { const r = el.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); const W = Math.max(50, r.width), H = Math.max(50, r.height); if (W !== o.W || H !== o.H) { o.W = W; o.H = H; c.width = W * d; c.height = H * d; } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, o.W, o.H); g.lineCap = 'round'; g.lineJoin = 'round'; return o };
  o.line = (x1, y1, x2, y2, col, w = 2, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.globalAlpha = 1 };
  o.dot = (x, y, r, col, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1 };
  o.ring = (x, y, r, col, w = 2, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.globalAlpha = 1 };
  o.text = (s, x, y, col = '#fff', size = 16, align = 'center', italic = false, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.font = `${italic ? 'italic ' : ''}${size}px KaTeX_Main, "Times New Roman", serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.globalAlpha = 1 };
  o.arrow = (x1, y1, x2, y2, col, w = 2.5, a = 1, head = 10) => { const an = Math.atan2(y2 - y1, x2 - x1); o.line(x1, y1, x2, y2, col, w, a); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - head * Math.cos(an - .4), y2 - head * Math.sin(an - .4)); g.lineTo(x2 - head * Math.cos(an + .4), y2 - head * Math.sin(an + .4)); g.closePath(); g.fill(); g.globalAlpha = 1 };
  o.poly = (pts, col, w = 2, close = true, a = 1, fill) => { if (!pts.length) return; g.globalAlpha = a; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill() } if (col) { g.strokeStyle = col; g.lineWidth = w; g.stroke() } g.globalAlpha = 1 };
  o.partial = (pts, frac, col, w = 2.5, a = 1) => { const n = Math.max(2, Math.floor(pts.length * clamp(frac, 0, 1))); o.poly(pts.slice(0, n), col, w, false, a) };
  o.axes = (cx, cy, sx, sy, xr, yr, a = .35) => { o.line(cx - xr * sx, cy, cx + xr * sx, cy, '#fff', 1.2, a); o.line(cx, cy + yr * sy, cx, cy - yr * sy, '#fff', 1.2, a) };
  return o;
}
function cv(fn) { return (el, p) => { const o = canvas(el); return { frame: t => { o.fit(); fn(o, p, t) } } } }
// ---------- 3D helpers ----------
function rot3(v, ax, ay) { let [x, y, z] = v; const ca = Math.cos(ay), sa = Math.sin(ay); [x, z] = [x * ca + z * sa, -x * sa + z * ca]; const cb = Math.cos(ax), sb = Math.sin(ax); [y, z] = [y * cb - z * sb, y * sb + z * cb]; return [x, y, z] }
function proj(v, o, s, cx, cy) { const d = 4 / (4 + v[2]); return [cx + v[0] * s * d, cy - v[1] * s * d, v[2]] }
function axisRot(v, k, th) { const [x, y, z] = v, [a, b, c] = k, c0 = Math.cos(th), s0 = Math.sin(th), d = a * x + b * y + c * z; return [x * c0 + (b * z - c * y) * s0 + a * d * (1 - c0), y * c0 + (c * x - a * z) * s0 + b * d * (1 - c0), z * c0 + (a * y - b * x) * s0 + c * d * (1 - c0)] }
const norm3 = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) };
// ---------- tiny safe expression compiler for plot ----------
function compileExpr(src) {
  const toks = src.replace(/\s+/g, '').match(/\d+\.?\d*|\.\d+|[a-z]+|[-+*/^(),]/g) || [];
  let i = 0; const peek = () => toks[i], next = () => toks[i++];
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log, sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor };
  function prim() { const t = next(); if (t === '(') { const e = add(); next(); return e } if (t === '-') { const e = pow(); return v => -e(v) } if (/^[\d.]/.test(t)) { const n = parseFloat(t); return () => n } if (t === 'x') return v => v.x; if (t === 'n') return v => v.n; if (t === 'pi') return () => Math.PI; if (FN[t]) { next(); const e = add(); next(); return v => FN[t](e(v)) } throw new Error('bad token ' + t) }
  function pow() { const b = prim(); if (peek() === '^') { next(); const e = pow(); return v => Math.pow(b(v), e(v)) } return b }
  function implicit() { let a = pow(); while (peek() && /^[\d.a-z(]/.test(peek())) { const b = pow(), a0 = a; a = v => a0(v) * b(v) } return a }
  function mul() { let a = implicit(); while (peek() === '*' || peek() === '/') { const op = next(), b = implicit(), a0 = a; a = op === '*' ? v => a0(v) * b(v) : v => a0(v) / b(v) } return a }
  function add() { let a = mul(); while (peek() === '+' || peek() === '-') { const op = next(), b = mul(), a0 = a; a = op === '+' ? v => a0(v) + b(v) : v => a0(v) - b(v) } return a }
  const f = add(); return (x, n) => f({ x, n });
}
const S = {};
// ---------- equation ----------
S.equation = (el, p) => {
  const w = h('div', 'sc-eq'); el.appendChild(w);
  const steps = p.steps.map(s => { const d = h('div', 'sc-eqs', tex(s, true)); w.appendChild(d); return d });
  const per = 2.4, n = steps.length;
  return { frame(t) { const L = n * per + 2.5, tt = t % L; const cur = Math.min(n - 1, Math.floor(tt / per)), f = seg(tt - cur * per, 0, .7);
    steps.forEach((d, i) => { let op = 0, y = 0, sc = 1; if (i === cur) { op = f; y = (1 - f) * 18 } else if (i === cur - 1) { op = .35 * (1 - f) + .0; y = -46 * f - 0; sc = 1 - .25 * f; op = Math.max(op, .3 * (1 - f)) } d.style.opacity = op; d.style.transform = `translate(-50%,-50%) translateY(${y}px) scale(${sc})` }) } };
};
// ---------- diagram ----------
S.diagram = (el, p) => {
  const w = h('div', 'sc-dg'); el.appendChild(w);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'sc-svg'); w.appendChild(svg);
  const nodes = {}; p.nodes.forEach((n, i) => { const d = h('div', 'sc-node', tex(n.tex)); d.style.left = n.x + '%'; d.style.top = n.y + '%'; w.appendChild(d); nodes[n.id] = { ...n, el: d, i } });
  const edges = p.edges.map((e, i) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.appendChild(g); const lb = e.tex ? h('div', 'sc-elab', tex(e.tex)) : (e.style === 'iso' ? h('div', 'sc-elab', tex('\\cong')) : null); if (lb) w.appendChild(lb); return { ...e, g, lb, i } });
  let built = false;
  function build() {
    const R = w.getBoundingClientRect(); if (R.width < 10) return; svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    const box = id => { const n = nodes[id], r = n.el.getBoundingClientRect(); return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2, w: r.width / 2 + 6, h: r.height / 2 + 5 } };
    edges.forEach(e => { const a = box(e.from), b = box(e.to); const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const cut = (bx, s) => { const tx = Math.abs(ux) > 1e-6 ? bx.w / Math.abs(ux) : 1e9, ty = Math.abs(uy) > 1e-6 ? bx.h / Math.abs(uy) : 1e9; return Math.min(tx, ty) * s };
      const x1 = a.x + ux * cut(a, 1), y1 = a.y + uy * cut(a, 1), x2 = b.x - ux * cut(b, 1), y2 = b.y - uy * cut(b, 1); const len = Math.hypot(x2 - x1, y2 - y1);
      const col = '#fff', hd = (x, y) => `M${x - 9 * ux + 5 * uy},${y - 9 * uy - 5 * ux} L${x},${y} L${x - 9 * ux - 5 * uy},${y - 9 * uy + 5 * ux}`;
      let d = `<path class="ln" d="M${x1},${y1} L${x2},${y2}" stroke="${col}" stroke-width="2" fill="none" ${e.style === 'dashed' ? 'stroke-dasharray="6 5"' : ''}/>`;
      let tip = `<path d="${hd(x2, y2)}" stroke="${col}" stroke-width="2" fill="none"/>`; if (e.style === 'onto') tip += `<path d="${hd(x2 - 7 * ux, y2 - 7 * uy)}" stroke="${col}" stroke-width="2" fill="none"/>`;
      if (e.style === 'hook') tip += `<path d="M${x1},${y1} a5,5 0 0 ${ux >= 0 ? 0 : 1} ${-uy * 10},${ux * 10}" stroke="${col}" stroke-width="2" fill="none" transform="rotate(0)"/>`;
      if (e.style === 'maps') tip += `<path d="M${x1 + 6 * uy},${y1 - 6 * ux} L${x1 - 6 * uy},${y1 + 6 * ux}" stroke="${col}" stroke-width="2"/>`;
      e.g.innerHTML = d + `<g class="tip">${tip}</g>`; e.len = len; e.g.querySelector('.ln').style.strokeDasharray = e.style === 'dashed' ? '' : `${len} ${len}`;
      if (e.lb) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -uy, ny = ux, s = (ny < 0 || (ny === 0 && nx < 0)) ? 1 : -1; e.lb.style.left = (mx + nx * 16 * s) + 'px'; e.lb.style.top = (my + ny * 16 * s) + 'px' } });
    built = true;
  }
  const nN = p.nodes.length;
  return { frame(t) { if (!built) build(); const L = nN * .35 + edges.length * .6 + 4, tt = t % L;
    Object.values(nodes).forEach(n => { const f = seg(tt, n.i * .35, n.i * .35 + .5); n.el.style.opacity = f; n.el.style.transform = `translate(-50%,-50%) scale(${.8 + .2 * f})` });
    edges.forEach(e => { const st = nN * .35 + e.i * .6, f = seg(tt, st, st + .6); const ln = e.g.querySelector('.ln'); if (ln && e.style !== 'dashed') ln.style.strokeDashoffset = (1 - f) * (e.len || 0); e.g.style.opacity = e.style === 'dashed' ? f : (f > 0 ? 1 : 0); const tp = e.g.querySelector('.tip'); if (tp) tp.style.opacity = f > .9 ? 1 : 0; if (e.lb) e.lb.style.opacity = seg(tt, st + .4, st + .8) }) }, resize() { built = false } };
};
// ---------- polygon (dihedral) ----------
S.polygon = cv((o, p, t) => {
  const n = p.n, cx = o.W / 2, cy = o.H / 2 + 8, R = Math.min(o.W, o.H) * .34;
  const ops = p.action === 'rotate' ? ['r'] : p.action === 'reflect' ? ['s'] : ['r', 's'];
  const per = 2.6, k = Math.floor(t / per), f = seg(t % per, .5, 1.9), op = ops[k % ops.length];
  // state = composition of previous ops
  let rot = 0, flip = 1; for (let i = 0; i < k; i++) { if (ops[i % ops.length] === 'r') rot += TAU / n * flip; else flip *= -1 }
  const base = i => -Math.PI / 2 + i * TAU / n;
  const pts = [], lab = [];
  for (let i = 0; i < n; i++) { let a = base(i) * flip + (flip < 0 ? -Math.PI : 0) + rot, sx = 1; if (flip < 0) a = Math.PI - base(i) - Math.PI + rot;
    let x = Math.cos(a), y = Math.sin(a); if (op === 'r') { const b = Math.atan2(y, x) + f * TAU / n * flip; x = Math.cos(b); y = Math.sin(b) } else { x = x * Math.cos(Math.PI * f) } pts.push([cx + R * x, cy + R * y]) }
  o.poly([...Array(n)].map((_, i) => [cx + R * Math.cos(base(i)), cy + R * Math.sin(base(i))]), C.dim, 1.5, true);
  o.poly(pts, C.blue, 3, true, 1, 'rgba(88,196,221,.14)');
  if (op === 's') o.line(cx, cy - R * 1.25, cx, cy + R * 1.25, C.yellow, 1.5, .6 * Math.sin(Math.PI * clamp((t % per) / 2.2, 0, 1)) + .2);
  if (op === 'r') { o.g.strokeStyle = C.yellow; o.g.globalAlpha = .7; o.g.lineWidth = 2; o.g.beginPath(); o.g.arc(cx, cy, R * .25, -Math.PI / 2, -Math.PI / 2 + f * TAU / n); o.g.stroke(); o.g.globalAlpha = 1 }
  pts.forEach((q, i) => { o.dot(q[0], q[1], 13, PAL[i % 8]); o.text(String(i + 1), q[0], q[1] + 1, '#000', 14) });
  o.text(op === 'r' ? `rotate by 2π/${n}` : 'reflect', cx, o.H - 16, C.yellow, 15, 'center', true);
});
// ---------- clock ----------
S.clock = cv((o, p, t) => {
  const n = p.n, st = ((p.step % n) + n) % n, cx = o.W / 2, cy = o.H / 2, R = Math.min(o.W, o.H) * .36;
  const g0 = (a, b) => b ? g0(b, a % b) : a, ord = n / g0(n, st || n);
  o.ring(cx, cy, R, C.dim, 2);
  const per = .9, k = Math.floor(t / per) % (ord + 2), f = seg(t % per, 0, .6);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); let vis = false; for (let j = 0; j <= Math.min(k, ord); j++) if ((j * st) % n === i) vis = true; o.dot(x, y, vis ? 9 : 5, vis ? C.yellow : '#666'); o.text(String(i), cx + (R + 20) * Math.cos(a), cy + (R + 20) * Math.sin(a), vis ? '#fff' : '#888', 13) }
  const kk = Math.min(k, ord), a0 = -Math.PI / 2 + ((kk - 1) * st % n) * TAU / n, a1 = -Math.PI / 2 + (kk * st % n) * TAU / n; let d = a1 - a0; if (st && d <= 0) d += TAU;
  const a = kk === 0 ? -Math.PI / 2 : a0 + d * f; o.arrow(cx, cy, cx + R * .8 * Math.cos(a), cy + R * .8 * Math.sin(a), C.blue, 3);
  o.text(`${kk}·${st} ≡ ${(kk * st) % n}  (mod ${n})`, cx, o.H - 14, '#fff', 15, 'center', true);
  if (k > ord) o.text(`order of ${st} is ${ord}`, cx, 16, C.green, 15);
});
// ---------- table ----------
S.table = (el, p) => {
  const w = h('div', 'sc-tb'); el.appendChild(w);
  let s = (p.title ? `<div class="sc-tt">${tex(p.title)}</div>` : '') + '<table><tr><th></th>' + p.cols.map(c => `<th>${tex(c)}</th>`).join('') + '</tr>';
  p.rows.forEach((r, i) => { s += `<tr data-r="${i}"><th>${tex(r)}</th>` + p.cells[i].map(c => `<td>${tex(c)}</td>`).join('') + '</tr>' }); w.innerHTML = s + '</table>';
  const rows = [...w.querySelectorAll('tr[data-r]')];
  return { frame(t) { const L = rows.length * .5 + 5, tt = t % L; rows.forEach((r, i) => { const f = seg(tt, .3 + i * .5, .8 + i * .5); r.style.opacity = f; r.style.transform = `translateX(${(1 - f) * -14}px)` }) } };
};
// ---------- cosets ----------
S.cosets = cv((o, p, t) => {
  const n = p.n, g0 = (a, b) => b ? g0(b, a % b) : a, g = g0(n, p.k % n || n), cx = o.W / 2, cy = o.H / 2, R = Math.min(o.W, o.H) * .36;
  const L = 3 + g * 1 + 3, tt = t % L, collapse = seg(tt, 2 + g, 3.5 + g);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n, r = i % g, show = tt > 1 + r * 1 || r === 0; const col = r === 0 && tt > .3 ? C.yellow : show && tt > 1 ? PAL[(r + 1) % 8] : '#777';
    const ca = -Math.PI / 2 + r * TAU / g, tx = cx + R * .45 * Math.cos(ca) + 14 * Math.cos(a), ty = cy + R * .45 * Math.sin(ca) + 14 * Math.sin(a);
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), X = x + (tx - x) * collapse, Y = y + (ty - y) * collapse; o.dot(X, Y, 8, col); if (collapse < .5) o.text(String(i), cx + (R + 19) * Math.cos(a), cy + (R + 19) * Math.sin(a), '#aaa', 12, 'center', false, 1 - 2 * collapse) }
  o.text(collapse > .5 ? `ℤ/${n} ⧸ ⟨${p.k % n}⟩ ≅ ℤ/${g}` : `cosets of H = ⟨${p.k % n}⟩ in ℤ/${n}`, cx, o.H - 14, '#fff', 15, 'center', true);
});
// ---------- partition ----------
S.partition = cv((o, p, t) => {
  const n = p.n, cls = p.classes, m = cls.length, cx = o.W / 2, cy = o.H / 2, R = Math.min(o.W, o.H) * .32;
  const L = 6, f = seg(t % L, .8, 2.4) * (1 - seg(t % L, 5.2, 5.9)), rnd = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s) };
  cls.forEach((c, j) => { const a = -Math.PI / 2 + j * TAU / m, gx = cx + (m > 1 ? R : 0) * Math.cos(a), gy = cy + (m > 1 ? R * .8 : 0) * Math.sin(a), rr = 14 + 9 * Math.sqrt(c.length);
    o.ring(gx, gy, rr + 6, PAL[j % 8], 2, .8 * f);
    c.forEach((v, q) => { const b = q * TAU / c.length, tx = gx + (c.length > 1 ? rr * .6 : 0) * Math.cos(b), ty = gy + (c.length > 1 ? rr * .6 : 0) * Math.sin(b); const sx = cx + (rnd(v) - .5) * o.W * .7, sy = cy + (rnd(v + 50) - .5) * o.H * .7; const x = sx + (tx - sx) * f, y = sy + (ty - sy) * f; o.dot(x, y, 10, f > .3 ? PAL[j % 8] : '#999'); o.text(String(v), x, y + 1, '#000', 11) }) });
  o.text(f > .5 ? `${m} equivalence classes` : 'a set', cx, o.H - 12, '#fff', 15, 'center', true);
});
// ---------- perm ----------
S.perm = cv((o, p, t) => {
  const m = p.map, n = m.length, y1 = o.H * .28, y2 = o.H * .66, x = i => o.W * (.1 + .8 * i / (n - 1));
  const seen = Array(n).fill(-1), cyc = []; for (let i = 0; i < n; i++) if (seen[i] < 0) { const c = []; let j = i; while (seen[j] < 0) { seen[j] = cyc.length; c.push(j + 1); j = m[j] - 1 } cyc.push(c) }
  const L = cyc.length * 1 + 4, tt = t % L;
  for (let i = 0; i < n; i++) { const ci = seen[i], f = seg(tt, .4 + ci * 1, 1.2 + ci * 1), col = cyc[ci].length === 1 ? '#999' : PAL[ci % 8];
    o.arrow(x(i), y1 + 14, x(i) + (x(m[i] - 1) - x(i)) * f, y1 + 14 + (y2 - 14 - y1 - 14) * f, col, 2.2, f > 0 ? 1 : 0, 8) }
  for (let i = 0; i < n; i++) { o.dot(x(i), y1, 12, '#222'); o.ring(x(i), y1, 12, '#fff', 1.5); o.text(String(i + 1), x(i), y1 + 1, '#fff', 13); o.dot(x(i), y2, 12, '#222'); o.ring(x(i), y2, 12, '#fff', 1.5); o.text(String(i + 1), x(i), y2 + 1, '#fff', 13) }
  const shown = cyc.filter((c, i) => tt > 1.2 + i * 1 && c.length > 1); const str = shown.map(c => '(' + c.join(' ') + ')').join('') || (tt > 1 && cyc.every(c => c.length === 1) ? 'identity' : '');
  o.text(str, o.W / 2, o.H * .86, C.yellow, 20, 'center', true);
});
// ---------- mapping ----------
S.mapping = (el, p) => {
  const w = h('div', 'sc-mp'); el.appendChild(w);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'sc-svg'); w.appendChild(svg);
  const col = (arr, side) => arr.map((s, i) => { const d = h('div', 'sc-node', tex(s)); d.style.left = side ? '74%' : '26%'; d.style.top = (arr.length === 1 ? 50 : 14 + 72 * i / (arr.length - 1)) + '%'; w.appendChild(d); return d });
  const L = col(p.left, 0), Rr = col(p.right, 1); let built = false, ar = [];
  function build() { const B = w.getBoundingClientRect(); if (B.width < 10) return; svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`); const c = d => { const r = d.getBoundingClientRect(); return [r.left - B.left + r.width / 2, r.top - B.top + r.height / 2, r.width / 2] };
    const ov = (x, n) => `<ellipse cx="${x}" cy="${B.height / 2}" rx="${B.width * .13}" ry="${B.height * .46}" stroke="${n ? C.green : C.blue}" stroke-width="2" fill="none" opacity=".7"/>`;
    let s = ov(B.width * .26, 0) + ov(B.width * .74, 1); ar = p.arrows.map(([i, j], k) => { const a = c(L[i]), b = c(Rr[j]); const x1 = a[0] + a[2] + 6, x2 = b[0] - b[2] - 8; return { x1, y1: a[1], x2, y2: b[1], k } });
    ar.forEach(q => { const len = Math.hypot(q.x2 - q.x1, q.y2 - q.y1); q.len = len; s += `<g class="ar"><path d="M${q.x1},${q.y1} L${q.x2},${q.y2}" stroke="${C.yellow}" stroke-width="2" fill="none" style="stroke-dasharray:${len} ${len}"/><circle cx="${q.x2}" cy="${q.y2}" r="3.5" fill="${C.yellow}"/></g>` });
    svg.innerHTML = s; built = true }
  return { frame(t) { if (!built) build(); const Lp = ar.length * .45 + 4, tt = t % Lp; [...svg.querySelectorAll('.ar')].forEach((g, k) => { const f = seg(tt, .5 + k * .45, 1 + k * .45); g.firstChild.style.strokeDashoffset = (1 - f) * ar[k].len; g.lastChild.style.opacity = f > .95 ? 1 : 0 }) }, resize() { built = false } };
};
// ---------- diagonal ----------
S.diagonal = cv((o, p, t) => {
  const N = 7, bits = (i, j) => (Math.sin(i * 91.7 + j * 37.3) * 1e4 % 1 + 1) % 1 > .5 ? 1 : 0, cs = Math.min(o.W * .8 / (N + 2), o.H * .78 / (N + 2)), x0 = o.W / 2 - cs * (N + 1) / 2, y0 = o.H * .08;
  const L = N * .6 + 4, tt = t % L, k = Math.floor((tt - .5) / .6);
  for (let i = 0; i < N; i++) { o.text(`f(${i + 1})`, x0 - 4, y0 + (i + .5) * cs, '#aaa', 13, 'right', true); for (let j = 0; j < N; j++) { const d = i === j, on = d && k >= i; if (on) o.poly([[x0 + j * cs, y0 + i * cs], [x0 + (j + 1) * cs, y0 + i * cs], [x0 + (j + 1) * cs, y0 + (i + 1) * cs], [x0 + j * cs, y0 + (i + 1) * cs]], null, 0, true, 1, 'rgba(255,255,0,.25)'); o.text(String(bits(i, j)), x0 + (j + .5) * cs, y0 + (i + .5) * cs, on ? C.yellow : '#fff', 16) } o.text('…', x0 + (N + .5) * cs, y0 + (i + .5) * cs, '#888', 16) }
  const yy = y0 + (N + .8) * cs; o.text('new', x0 - 4, yy, C.green, 13, 'right', true);
  for (let j = 0; j < N; j++) if (k >= j) o.text(String(1 - bits(j, j)), x0 + (j + .5) * cs, yy, C.green, 18);
  if (k >= N) o.text('differs from every row ⇒ not on the list', o.W / 2, o.H - 12, C.green, 14, 'center', true);
});
// ---------- grid (linear map) ----------
S.grid = cv((o, p, t) => {
  const [[a, b], [c, d]] = p.m, cx = o.W / 2, cy = o.H / 2, s = Math.min(o.W, o.H) / 9, L = 7, tt = t % L, f = seg(tt, .8, 2.8) * (1 - seg(tt, 5.3, 6.6));
  const M = (x, y) => { const A = 1 + (a - 1) * f, B = b * f, Cc = c * f, D = 1 + (d - 1) * f; return [cx + (A * x + B * y) * s, cy - (Cc * x + D * y) * s] };
  for (let i = -8; i <= 8; i++) { o.line(cx + i * s, 0, cx + i * s, o.H, '#fff', 1, .07); o.line(0, cy + i * s, o.W, cy + i * s, '#fff', 1, .07) }
  for (let i = -8; i <= 8; i++) { const P = [], Q = []; for (let j = -8; j <= 8; j++) { P.push(M(i, j)); Q.push(M(j, i)) } o.poly(P, C.blue, i === 0 ? 2 : 1.2, false, i === 0 ? .9 : .55); o.poly(Q, C.blue, i === 0 ? 2 : 1.2, false, i === 0 ? .9 : .55) }
  o.poly([M(0, 0), M(1, 0), M(1, 1), M(0, 1)], null, 0, true, 1, 'rgba(255,255,0,.28)');
  if (p.eigen) { const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det; if (disc >= 0) [(tr + Math.sqrt(disc)) / 2, (tr - Math.sqrt(disc)) / 2].forEach(l => { let v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : (Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1]); const n = Math.hypot(...v); v = [v[0] / n, v[1] / n]; const P = M(-6 * v[0], -6 * v[1]), Q = M(6 * v[0], 6 * v[1]); o.line(P[0], P[1], Q[0], Q[1], C.yellow, 2, .5); const e = M(v[0], v[1]); o.arrow(cx, cy, e[0], e[1], C.yellow, 3) }) }
  const i1 = M(1, 0), j1 = M(0, 1); o.arrow(cx, cy, i1[0], i1[1], C.green, 3.5); o.arrow(cx, cy, j1[0], j1[1], C.red, 3.5);
  o.text(`det = ${+(a * d - b * c).toFixed(2)}`, 12, o.H - 14, C.yellow, 15, 'left', true);
});
// ---------- vectors ----------
S.vectors = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2, s = Math.min(o.W, o.H) / 10, P = (x, y) => [cx + x * s, cy - y * s], V = p.vecs, L = 6, tt = t % L;
  for (let i = -9; i <= 9; i++) { o.line(cx + i * s, 0, cx + i * s, o.H, '#fff', 1, .08); o.line(0, cy + i * s, o.W, cy + i * s, '#fff', 1, .08) } o.axes(cx, cy, s, s, 9, 9);
  const cols = [C.green, C.red, C.blue], [v, w] = V;
  if (p.show === 'span') { if (V.length === 1) { const k = Math.sin(tt * 1.2) * 2.2, e = P(v[0] * k, v[1] * k), a = P(-v[0] * 9, -v[1] * 9), b = P(v[0] * 9, v[1] * 9); o.line(a[0], a[1], b[0], b[1], C.yellow, 1.5, .4); o.arrow(cx, cy, e[0], e[1], C.yellow, 3); o.text(`${k.toFixed(1)} v`, e[0] + 10, e[1] - 12, C.yellow, 14, 'left', true) } else { const n = Math.floor(tt * 30); for (let i = 0; i < Math.min(n, 160); i++) { const a = Math.sin(i * 7.1) * 2.5, b = Math.cos(i * 3.7) * 2.5, q = P(a * v[0] + b * w[0], a * v[1] + b * w[1]); o.dot(q[0], q[1], 2.5, C.yellow, .7) } } }
  if (p.show === 'sum' && w) { const f = seg(tt, .8, 2), a = P(...v), b = P(v[0] + w[0] * f, v[1] + w[1] * f); o.arrow(a[0], a[1], b[0], b[1], cols[1], 3, .8); if (f >= 1) { const s2 = P(v[0] + w[0], v[1] + w[1]); o.arrow(cx, cy, s2[0], s2[1], C.yellow, 3.5) } }
  if (p.show === 'project' && w) { const k = (v[0] * w[0] + v[1] * w[1]) / (w[0] * w[0] + w[1] * w[1]), f = seg(tt, .8, 2.2), pr = P(k * w[0], k * w[1]), a = P(...v); o.line(a[0], a[1], a[0] + (pr[0] - a[0]) * f, a[1] + (pr[1] - a[1]) * f, '#fff', 1.5, .6); if (f >= 1) o.arrow(cx, cy, pr[0], pr[1], C.yellow, 4); const e1 = P(-w[0] * 9, -w[1] * 9), e2 = P(w[0] * 9, w[1] * 9); o.line(e1[0], e1[1], e2[0], e2[1], cols[1], 1, .3) }
  if (p.show === 'basis') { const f = seg(tt, .8, 2.2), e1 = P(v[0] * f, 0); o.arrow(cx, cy, P(1, 0)[0], P(1, 0)[1], C.green, 3); o.arrow(cx, cy, P(0, 1)[0], P(0, 1)[1], C.red, 3); o.line(cx, cy, e1[0], e1[1], C.green, 2, .5); if (f >= 1) { const e2 = P(v[0], v[1] * seg(tt, 2.2, 3.4)); o.line(e1[0], e1[1], e2[0], e2[1], C.red, 2, .5) } o.text(`v = ${v[0]}·e₁ + ${v[1]}·e₂`, 12, o.H - 14, C.yellow, 15, 'left', true) }
  V.forEach((q, i) => { const e = P(...q); o.arrow(cx, cy, e[0], e[1], p.show === 'basis' ? C.yellow : cols[i], 3.5); o.text(['v', 'w', 'u'][i], e[0] + 12, e[1] - 10, p.show === 'basis' ? C.yellow : cols[i], 16, 'left', true) });
});
// ---------- jordan ----------
S.jordan = (el, p) => {
  const N = p.blocks.reduce((a, b) => a + b[1], 0), w = h('div', 'sc-jd'); el.appendChild(w); const gr = h('div', 'sc-jg'); gr.style.gridTemplateColumns = `repeat(${N},1fr)`; w.appendChild(gr);
  const cells = [], blk = []; let off = 0; p.blocks.forEach(([l, s], bi) => { for (let i = 0; i < s; i++) blk[off + i] = { bi, off, s, l }; off += s });
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const bi = blk[i], inb = blk[j].bi === bi.bi; let v = '0'; if (i === j) v = bi.l; else if (inb && j === i + 1) v = '1'; const d = h('div', 'sc-jc' + (inb ? ' inb' : ''), tex(v)); d.style.setProperty('--c', PAL[bi.bi % 8]); gr.appendChild(d); cells.push({ d, bi: bi.bi, inb, z: v === '0' }) }
  return { frame(t) { const L = p.blocks.length * .8 + 4, tt = t % L; cells.forEach(c => { const f = c.inb ? seg(tt, .4 + c.bi * .8, 1 + c.bi * .8) : seg(tt, 0, .4); c.d.style.opacity = c.z ? .25 + .1 * f : .2 + .8 * f; c.d.style.background = c.inb && f > .5 ? 'color-mix(in srgb, var(--c) 22%, transparent)' : 'transparent' }) } };
};
// ---------- tensor ----------
S.tensor = (el, p) => {
  const { m, n } = p, w = h('div', 'sc-jd'); el.appendChild(w); const gr = h('div', 'sc-jg tens'); gr.style.gridTemplateColumns = `repeat(${n + 1},auto)`; w.appendChild(gr);
  const cs = []; gr.appendChild(h('div', 'sc-jc', tex('\\otimes'))); for (let j = 1; j <= n; j++) gr.appendChild(h('div', 'sc-jc hd', tex(`\\green{w_${j}}`)));
  for (let i = 1; i <= m; i++) { gr.appendChild(h('div', 'sc-jc hd', tex(`\\blue{v_${i}}`))); for (let j = 1; j <= n; j++) { const d = h('div', 'sc-jc', tex(`\\blue{v_${i}}\\otimes\\green{w_${j}}`)); gr.appendChild(d); cs.push({ d, k: i + j }) } }
  const cap = h('div', 'sc-cap', tex(`\\dim(V\\otimes W)=${m}\\cdot ${n}=${m * n}`)); w.appendChild(cap);
  return { frame(t) { const L = (m + n) * .4 + 4, tt = t % L; cs.forEach(c => { const f = seg(tt, c.k * .4, c.k * .4 + .5); c.d.style.opacity = f; c.d.style.transform = `scale(${.7 + .3 * f})` }); cap.style.opacity = seg(tt, (m + n + 1) * .4, (m + n + 2) * .4) } };
};
// ---------- orbit ----------
S.orbit = cv((o, p, t) => {
  const sz = p.sizes, k = sz.length, cols = Math.ceil(Math.sqrt(k)), rows = Math.ceil(k / cols), cw = o.W / cols, ch = (o.H - 30) / rows;
  sz.forEach((s, i) => { const gx = cw * (i % cols + .5), gy = ch * (Math.floor(i / cols) + .5), r = Math.min(cw, ch) * .3 * (s > 1 ? 1 : 0), ph = t * .9, st = Math.floor(ph), f = seg(ph - st, 0, .6);
    if (s > 1) o.ring(gx, gy, r, PAL[i % 8], 1.5, .35);
    for (let j = 0; j < s; j++) { const a = -Math.PI / 2 + (j + st + f) * TAU / s; o.dot(gx + r * Math.cos(a), gy + r * Math.sin(a), 7, PAL[i % 8]) }
    o.text(`|O| = ${s}`, gx, gy + Math.max(r, 10) + 16, '#bbb', 12, 'center', true) });
  o.text(`${sz.reduce((a, b) => a + b, 0)} = ${sz.join(' + ')}`, o.W / 2, o.H - 12, C.yellow, 15, 'center', true);
});
// ---------- solid ----------
const PHI = (1 + Math.sqrt(5)) / 2;
const SOL = {
  tetrahedron: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  cube: [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))),
  octahedron: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => v.map(x => x * 1.5)),
  icosahedron: [[0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI], [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]].map(v => v.map(x => x * .85)),
  dodecahedron: [...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), ...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [a * PHI, 0, b / PHI]]))].map(v => v.map(x => x * .95))
};
const edgesOf = V => { let m = 1e9; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) m = Math.min(m, Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2])); const E = []; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < m * 1.01) E.push([i, j]); return E };
S.solid = cv((o, p, t) => {
  const V = SOL[p.shape], E = o.E || (o.E = edgesOf(V)), ax = p.axis || 'vertex';
  let k; const near = (pred) => { let best = null; for (const [i, j] of E) { const m = [(V[i][0] + V[j][0]) / 2, (V[i][1] + V[j][1]) / 2, (V[i][2] + V[j][2]) / 2]; if (!best) best = m } return best };
  if (ax === 'vertex') k = norm3(V[0]); else if (ax === 'edge') k = norm3(near()); else { const nb = E.filter(e => e.includes(0)).map(e => e[0] === 0 ? e[1] : e[0]); const fv = [0, nb[0]]; const c2 = nb.find(j => j !== nb[0] && E.some(e => (e[0] === j && e[1] === nb[0]) || (e[1] === j && e[0] === nb[0]))); if (c2 != null) fv.push(c2); k = norm3(fv.reduce((a, i) => a.map((x, q) => x + V[i][q]), [0, 0, 0])) }
  // rotation order about axis
  const ordV = { tetrahedron: 3, cube: 3, octahedron: 4, icosahedron: 5, dodecahedron: 3 }, ordF = { tetrahedron: 3, cube: 4, octahedron: 3, icosahedron: 3, dodecahedron: 5 }, ord = ax === 'edge' ? 2 : ax === 'vertex' ? ordV[p.shape] : ordF[p.shape];
  const per = 2.4, st = Math.floor(t / per), th = (st + seg(t % per, .6, 1.8)) * TAU / ord, view = [.45, t * .12];
  const cx = o.W / 2, cy = o.H / 2, s = Math.min(o.W, o.H) * .22;
  const P = V.map(v => proj(rot3(axisRot(v, k, th), ...view), o, s, cx, cy));
  const a1 = proj(rot3(k.map(x => x * 2.6), ...view), o, s, cx, cy), a2 = proj(rot3(k.map(x => -x * 2.6), ...view), o, s, cx, cy); o.line(a1[0], a1[1], a2[0], a2[1], C.yellow, 2, .7);
  E.forEach(([i, j]) => { const z = (P[i][2] + P[j][2]) / 2; o.line(P[i][0], P[i][1], P[j][0], P[j][1], C.blue, 2.4, z > 0 ? .35 : .95) });
  P.forEach((q, i) => o.dot(q[0], q[1], i === 0 ? 6 : 3.5, i === 0 ? C.red : '#fff', q[2] > 0 ? .5 : 1));
  o.text(`rotation by 2π/${ord} about a${ax === 'edge' ? 'n edge' : ' ' + ax} axis`, cx, o.H - 12, C.yellow, 14, 'center', true);
});
// ---------- cayley graph ----------
S.cayleygraph = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2, g = p.group, L = 7, tt = t % L;
  if (g === 'F2') { const D = [[1, 0], [0, -1], [-1, 0], [0, 1]], base = Math.min(o.W, o.H) * .22, dep = Math.min(5, 1 + Math.floor(tt / .8));
    const rec = (x, y, from, len, d) => { if (d > dep) return; for (let k = 0; k < 4; k++) { if (from >= 0 && k === (from + 2) % 4) continue; const f = d === dep ? seg(tt % .8 + (dep >= 5 ? 1 : 0), 0, .7) : 1, nx = x + D[k][0] * len * f, ny = y + D[k][1] * len * f; o.line(x, y, nx, ny, k % 2 ? C.red : C.blue, Math.max(.8, 3 - d * .5)); if (f >= 1) rec(nx, ny, k, len * .5, d + 1) } }; rec(cx, cy, -1, base, 1); o.dot(cx, cy, 6, C.yellow); o.text('a', cx + base * .5, cy - 12, C.blue, 16, 'center', true); o.text('b', cx + 12, cy - base * .5, C.red, 16, 'center', true); return }
  if (g === 'Z2') { const s = Math.min(o.W, o.H) / 7; for (let i = -4; i <= 4; i++) { o.line(cx - 4 * s, cy + i * s, cx + 4 * s, cy + i * s, C.blue, 2, .6); o.line(cx + i * s, cy - 4 * s, cx + i * s, cy + 4 * s, C.red, 2, .6) } for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) o.dot(cx + i * s, cy + j * s, 4, '#fff'); const w = 'abAB', k = Math.floor(tt / .6) % 4, f = seg(tt % .6, 0, .5), st = [[0, 0], [1, 0], [1, -1], [0, -1], [0, 0]]; const a = st[k], b = st[k + 1]; o.dot(cx + (a[0] + (b[0] - a[0]) * f) * s, cy + (a[1] + (b[1] - a[1]) * f) * s, 9, C.yellow); o.text('aba⁻¹b⁻¹ = e', cx, o.H - 12, C.yellow, 15, 'center', true); return }
  if (g === 'Z') { const s = o.W / 9; o.line(0, cy, o.W, cy, C.blue, 2.5); for (let i = -5; i <= 5; i++) { o.dot(cx + i * s, cy, 5, '#fff'); o.text(String(i), cx + i * s, cy + 22, '#aaa', 13) } o.dot(cx + Math.sin(tt) * 3 * s, cy, 9, C.yellow); return }
  const n = p.n || 6, R = Math.min(o.W, o.H) * .35; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n, b = a + TAU / n; o.arrow(cx + R * Math.cos(a), cy + R * Math.sin(a), cx + R * Math.cos(b) - 10 * Math.cos(b + Math.PI / 2), cy + R * Math.sin(b) - 10 * Math.sin(b + Math.PI / 2), C.blue, 2, .8, 8); o.dot(cx + R * Math.cos(a), cy + R * Math.sin(a), 6, '#fff') } const a = -Math.PI / 2 + tt * TAU / n * 1.2; o.dot(cx + R * Math.cos(a), cy + R * Math.sin(a), 9, C.yellow);
});
// ---------- ball ----------
S.ball = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2, s = Math.min(o.W, o.H) * .3, r = s * (.6 + .4 * Math.sin(t * 1.1)), m = p.metric;
  o.axes(cx, cy, 1, 1, o.W / 2, o.H / 2, .2);
  const shape = (x, y, r) => m === 'euclid' ? [...Array(64)].map((_, i) => [x + r * Math.cos(i * TAU / 64), y + r * Math.sin(i * TAU / 64)]) : m === 'taxicab' ? [[x + r, y], [x, y - r], [x - r, y], [x, y + r]] : [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
  o.poly(shape(cx, cy, r), C.blue, 2.5, true, 1, 'rgba(88,196,221,.15)'); o.g.setLineDash([6, 5]); o.poly(shape(cx, cy, r), C.blue, 2.5, true, 1); o.g.setLineDash([]);
  const q = [cx + r * .55 * Math.cos(t * .7), cy + r * .45 * Math.sin(t * .9)], d = m === 'euclid' ? r - Math.hypot(q[0] - cx, q[1] - cy) : m === 'taxicab' ? r - Math.abs(q[0] - cx) - Math.abs(q[1] - cy) : r - Math.max(Math.abs(q[0] - cx), Math.abs(q[1] - cy));
  o.poly(shape(q[0], q[1], Math.max(2, d * .9)), C.yellow, 2, true, 1, 'rgba(255,255,0,.15)'); o.dot(q[0], q[1], 4, C.yellow); o.dot(cx, cy, 4, '#fff');
  o.text({ euclid: 'd(x,y) = √(Δx² + Δy²)', taxicab: 'd(x,y) = |Δx| + |Δy|', sup: 'd(x,y) = max(|Δx|, |Δy|)' }[m], cx, o.H - 12, '#fff', 15, 'center', true);
});
// ---------- open cover ----------
S.opencover = cv((o, p, t) => {
  const x0 = o.W * .1, x1 = o.W * .9, y = o.H * .62, L = 7, tt = t % L, X = u => x0 + (x1 - x0) * u;
  const I = [...Array(14)].map((_, i) => { const c = -.05 + i * .085, w = .07 + .05 * ((i * 7) % 3); return [c - w, c + w, i] }), keep = new Set([0, 2, 4, 6, 8, 10, 12]);
  o.line(X(0), y, X(1), y, '#fff', 4); o.dot(X(0), y, 6, '#fff'); o.dot(X(1), y, 6, '#fff'); o.text('0', X(0), y + 22, '#fff', 15); o.text('1', X(1), y + 22, '#fff', 15);
  I.forEach(([a, b, i], j) => { const f = seg(tt, .2 + j * .12, .5 + j * .12), fade = keep.has(i) ? 1 : 1 - seg(tt, 3.5, 4.3), lvl = y - 24 - (j % 4) * 16; o.g.globalAlpha = fade * f; o.line(X(a), lvl, X(b), lvl, keep.has(i) && tt > 4.3 ? C.yellow : C.blue, 3); o.ring(X(a), lvl, 3, '#000', 0); o.g.globalAlpha = 1 });
  o.text(tt > 4.3 ? 'finitely many still cover [0,1]' : 'an open cover of [0,1]', o.W / 2, o.H * .2, tt > 4.3 ? C.yellow : C.blue, 16, 'center', true);
});
// ---------- homotopy ----------
S.homotopy = cv((o, p, t) => {
  const A = [o.W * .15, o.H * .55], B = [o.W * .85, o.H * .55], up = o.H * .32, hole = p.hole, L = 6, tt = t % L, f = seg(tt, .6, 3.4) * (1 - seg(tt, 4.4, 5.6)), fs = hole ? Math.min(f, .42) : f;
  const path = s => [...Array(60)].map((_, i) => { const u = i / 59, x = A[0] + (B[0] - A[0]) * u, b = Math.sin(Math.PI * u) * (up * (1 - 2 * s)) + Math.sin(TAU * u) * 12 * (1 - s); return [x, A[1] - b] });
  if (hole) { o.dot(o.W / 2, A[1], 22, '#000'); o.ring(o.W / 2, A[1], 22, C.red, 2.5); o.text('hole', o.W / 2, A[1] + 1, C.red, 12) }
  for (let k = 0; k <= 8; k++) { const s = k / 8; if (s <= fs) o.poly(path(s), C.blue, 1, false, .25) }
  o.poly(path(0), C.green, 3, false); o.poly(path(1), C.yellow, 3, false, hole ? .9 : .9); o.poly(path(fs), C.blue, 3.5, false);
  o.dot(...A, 6, '#fff'); o.dot(...B, 6, '#fff'); o.text('p', A[0] - 14, A[1], '#fff', 16, 'center', true); o.text('q', B[0] + 14, B[1], '#fff', 16, 'center', true);
  o.text(hole ? 'stuck: the hole blocks the deformation' : 'H(s,t): γ₀ ≃ γ₁ rel endpoints', o.W / 2, o.H - 12, hole && f > .42 ? C.red : '#fff', 15, 'center', true);
});
// ---------- helix (R -> S^1) ----------
S.helix = cv((o, p, t) => {
  const k = p.k || 0, ak = Math.max(1, Math.abs(k)), cx = o.W / 2, R = Math.min(o.W * .3, 100), ry = R * .2, cyc = o.H - 40, top = 16;
  const span = ak + 1.3, pitch = (cyc - ry * 3.2 - top) / span, sMin = Math.min(0, k) * TAU - .65 * TAU, y0 = cyc - ry * 3.2;
  const lift = s => [cx + R * Math.cos(s), y0 - (s - sMin) / TAU * pitch + ry * Math.sin(s)];
  const L = 2.2 * ak + 2.5, u = seg(t % L, .5, L - 1.5) * k * TAU;
  const back = [], front = []; for (let s = sMin; s <= sMin + span * TAU; s += .04) { const q = lift(s); (Math.sin(s) < 0 ? back : front).push(q) }
  for (let s = sMin; s <= sMin + span * TAU; s += .04) { const a = lift(s), b = lift(s + .04); o.line(a[0], a[1], b[0], b[1], C.blue, 2, Math.sin(s) < 0 ? .25 : .7) }
  o.poly([...Array(80)].map((_, i) => [cx + R * Math.cos(i * TAU / 79), cyc + ry * Math.sin(i * TAU / 79)]), '#fff', 2.5, false);
  const tr = []; const st = Math.sign(k) || 1; for (let s = 0; Math.abs(s) <= Math.abs(u) + 1e-9; s += st * .04) tr.push(lift(s)); if (tr.length > 1) o.poly(tr, C.yellow, 3.5, false);
  const q = lift(u), b = [cx + R * Math.cos(u), cyc + ry * Math.sin(u)]; o.line(q[0], q[1], b[0], b[1], '#fff', 1, .3);
  o.dot(...lift(0), 5, C.green); o.dot(...q, 7, C.yellow); o.dot(...b, 7, C.yellow);
  o.text('ℝ', cx + R + 22, top + 14, C.blue, 18, 'center'); o.text('S¹', cx + R + 22, cyc, '#fff', 16);
  o.text(`loop winds ${k}× ⇒ lift ends at ${(Math.round(u / TAU * 100) / 100).toFixed(2)}`, cx, o.H - 10, C.yellow, 14, 'center', true);
});
// ---------- fundamental polygon ----------
S.fundpoly = cv((o, p, t) => {
  const w = p.word.trim().split(/\s+/), n = Math.max(w.length, 2), cx = o.W / 2, cy = o.H / 2 - 6, R = Math.min(o.W, o.H) * .34, letters = [...new Set(w.map(s => s[0]))];
  const vs = [...Array(n)].map((_, i) => { const a = -Math.PI / 2 - Math.PI / n + i * TAU / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] });
  if (w.length === 2) { vs[0] = [cx, cy - R]; vs[1] = [cx, cy + R] }
  const L = letters.length * 1.2 + 2.5, tt = t % L, hi = Math.floor((tt - .5) / 1.2);
  o.poly(w.length === 2 ? [] : vs, null, 0, true, 1, 'rgba(88,196,221,.12)');
  w.forEach((s, i) => { const li = letters.indexOf(s[0]), col = PAL[li % 8], inv = s.endsWith("'"); let a = vs[i], b = vs[(i + 1) % n]; if (inv) [a, b] = [b, a]; const on = hi === li, al = hi < 0 || on ? 1 : .35;
    if (w.length === 2) { const side = i === 0 ? 1 : -1, pts = [...Array(30)].map((_, q) => { const u = q / 29, an = -Math.PI / 2 + u * Math.PI; return [cx + side * R * .8 * Math.cos(an), cy + R * Math.sin(an) * (inv !== (side < 0) ? 1 : -1)] }); o.poly(pts, col, on ? 5 : 3, false, al); const m = pts[15], m2 = pts[16]; o.arrow(m[0], m[1], m2[0], m2[1], col, 3, al, 12); o.text(s[0], m[0] + side * 18, m[1], col, 18, 'center', true); return }
    o.line(a[0], a[1], b[0], b[1], col, on ? 5 : 3, al); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; o.arrow(mx - (b[0] - a[0]) * .06, my - (b[1] - a[1]) * .06, mx + (b[0] - a[0]) * .06, my + (b[1] - a[1]) * .06, col, 3, al, 12);
    const ox = mx - cx, oy = my - cy, ol = Math.hypot(ox, oy) || 1; o.text(s[0], mx + ox / ol * 18, my + oy / ol * 18, col, 18, 'center', true, al) });
  const key = w.join(' '), name = { "a b a' b'": 'torus', 'a a': 'ℝP²', "a b a b'": 'Klein bottle', "a a'": 'sphere', "a b a' b' c d c' d'": 'genus 2 surface' }[key];
  o.text((hi >= 0 && hi < letters.length ? `glue the two ${letters[hi]} edges` : (name ? name : 'glue edges with matching labels')) , cx, o.H - 12, hi >= 0 && hi < letters.length ? PAL[hi % 8] : C.yellow, 15, 'center', true);
});
// ---------- torus ----------
S.torus = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2, s = Math.min(o.W, o.H) * .2, Rr = 1.6, r = .6, view = [.9, t * .25];
  const P = (u, v) => proj(rot3([(Rr + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (Rr + r * Math.cos(v)) * Math.sin(u)], ...view), o, s, cx, cy);
  for (let i = 0; i < 24; i++) { const u = i * TAU / 24, pts = [...Array(25)].map((_, j) => P(u, j * TAU / 24)); o.poly(pts, C.blue, 1, false, .3) }
  for (let j = 0; j < 12; j++) { const v = j * TAU / 12, pts = [...Array(49)].map((_, i) => P(i * TAU / 48, v)); o.poly(pts, C.blue, 1, false, .3) }
  if (p.loops !== false) { const a = [...Array(41)].map((_, j) => P(0, j * TAU / 40)), b = [...Array(81)].map((_, i) => P(i * TAU / 80, Math.PI / 2)); o.poly(a, C.red, 3.5, false); o.poly(b, C.yellow, 3.5, false); const q = P(0, Math.PI / 2); o.dot(q[0], q[1], 6, '#fff'); o.text('a', a[10][0] + 12, a[10][1], C.red, 17, 'center', true); o.text('b', b[30][0], b[30][1] - 14, C.yellow, 17, 'center', true); o.text('π₁(T) = ⟨a, b | aba⁻¹b⁻¹⟩ ≅ ℤ²', cx, o.H - 12, '#fff', 15, 'center', true) }
});
// ---------- sphere ----------
S.sphere = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H * (p.mode === 'stereographic' ? .42 : .5), s = Math.min(o.W, o.H) * (p.mode === 'stereographic' ? .26 : .34), view = [.35, t * .3];
  const P = v => proj(rot3(v, ...view), o, s, cx, cy);
  if (p.mode === 'stereographic') {
    const Q = v => proj(rot3(v, .35, 0), o, s, cx, cy), pl = y => [[-3, y, -3], [3, y, -3], [3, y, 3], [-3, y, 3]].map(Q); o.poly(pl(-1), C.blue, 1, true, .5, 'rgba(88,196,221,.07)');
    for (let i = 0; i < 9; i++) { const pts = [...Array(33)].map((_, j) => Q([Math.cos(j * TAU / 32) * Math.sin(i * Math.PI / 9), Math.cos(i * Math.PI / 9), Math.sin(j * TAU / 32) * Math.sin(i * Math.PI / 9)])); o.poly(pts, '#fff', 1, false, .2) }
    const th = t * .7, ph = .5 + .9 * (.5 + .5 * Math.sin(t * .5)), pt = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)], N = [0, 1, 0], k = 2 / (1 - pt[1]), img = [pt[0] * k, -1, pt[2] * k];
    const a = Q(N), b = Q(img), c = Q(pt); o.line(a[0], a[1], b[0], b[1], C.yellow, 1.5, .8); o.dot(a[0], a[1], 6, C.red); o.dot(c[0], c[1], 6, C.yellow); o.dot(b[0], b[1], 6, C.green); o.text('N = ∞', a[0] + 30, a[1] - 6, C.red, 14, 'center', true); o.text('z', b[0] + 12, b[1] + 10, C.green, 16, 'center', true);
    o.text('stereographic projection: Ŝ ≅ ℂ ∪ {∞}', cx, o.H - 12, '#fff', 15, 'center', true); return }
  for (let i = 1; i < 9; i++) { const pts = [...Array(49)].map((_, j) => P([Math.cos(j * TAU / 48) * Math.sin(i * Math.PI / 9), Math.cos(i * Math.PI / 9), Math.sin(j * TAU / 48) * Math.sin(i * Math.PI / 9)])); o.poly(pts, C.blue, 1, false, .25) }
  for (let j = 0; j < 8; j++) { const pts = [...Array(49)].map((_, i) => P([Math.cos(j * Math.PI / 8) * Math.sin(i * TAU / 48), Math.cos(i * TAU / 48), Math.sin(j * Math.PI / 8) * Math.sin(i * TAU / 48)])); o.poly(pts, C.blue, 1, false, .25) }
  const v = norm3([Math.cos(t * .8), Math.sin(t * .5) * .8, Math.sin(t * .8)]), a = P(v), b = P(v.map(x => -x)); o.line(a[0], a[1], b[0], b[1], C.yellow, 1.5, .6); o.dot(a[0], a[1], 7, C.yellow); o.dot(b[0], b[1], 7, C.red); o.dot(cx, cy, 3, '#fff'); o.text('x', a[0] + 12, a[1] - 10, C.yellow, 16, 'center', true); o.text('−x', b[0] + 14, b[1] - 10, C.red, 16, 'center', true);
  o.text('antipodal points x ~ −x', cx, o.H - 12, '#fff', 15, 'center', true);
});
// ---------- retraction / Brouwer ----------
S.retraction = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2 - 8, R = Math.min(o.W, o.H) * .36; o.dot(cx, cy, R, 'rgba(88,196,221,.12)'); o.ring(cx, cy, R, C.blue, 3);
  const x = [cx + R * .45 * Math.cos(t * .6), cy + R * .4 * Math.sin(t * .9)], f = [cx + R * .3 * Math.cos(t * .6 + 2.3) - 15, cy + R * .5 * Math.sin(t * .4 + 1)];
  const dx = x[0] - f[0], dy = x[1] - f[1], A = dx * dx + dy * dy, B = 2 * ((x[0] - cx) * dx + (x[1] - cy) * dy), Cc = (x[0] - cx) ** 2 + (x[1] - cy) ** 2 - R * R, s = (-B + Math.sqrt(B * B - 4 * A * Cc)) / (2 * A), r = [x[0] + s * dx, x[1] + s * dy];
  o.arrow(f[0], f[1], r[0], r[1], C.yellow, 2, .8); o.dot(...f, 6, C.red); o.dot(...x, 6, '#fff'); o.dot(...r, 7, C.yellow);
  o.text('f(x)', f[0] - 14, f[1] + 16, C.red, 14, 'center', true); o.text('x', x[0] + 10, x[1] - 12, '#fff', 15, 'center', true); o.text('r(x)', r[0] + (r[0] - cx) * .12, r[1] + (r[1] - cy) * .12, C.yellow, 14, 'center', true);
  o.text('if f(x) ≠ x always, r : D² → S¹ would retract — impossible', o.W / 2, o.H - 12, '#fff', 13, 'center', true);
});
// ---------- complex map ----------
const cx_ = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-12; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d] }, exp: a => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])] };
const CF = { 'z^2': z => cx_.mul(z, z), 'z^3': z => cx_.mul(z, cx_.mul(z, z)), exp: cx_.exp, log: z => [Math.log(Math.hypot(...z)), Math.atan2(z[1], z[0])], sqrt: z => { const r = Math.sqrt(Math.hypot(...z)), a = Math.atan2(z[1], z[0]) / 2; return [r * Math.cos(a), r * Math.sin(a)] }, '1/z': z => cx_.div([1, 0], z), joukowski: z => { const w = cx_.div([1, 0], z); return [(z[0] + w[0]) / 2 * 1, (z[1] + w[1]) / 2 * 1] }, mobius: z => cx_.div([z[0] - 1, z[1]], [z[0] + 1, z[1]]), sin: z => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])], cayley: z => cx_.div([z[0], z[1] - 1], [z[0], z[1] + 1]) };
const CDOM = { 'z^2': ['rect', -1.4, 1.4, -1.4, 1.4, 2.2], 'z^3': ['rect', -1.1, 1.1, -1.1, 1.1, 1.6], exp: ['rect', -1.2, 1.2, -3.1, 3.1, 3.4], log: ['polar', .25, 3, 3.2], sqrt: ['polar', .1, 3, 1.9], '1/z': ['polar', .45, 2.2, 2.4], joukowski: ['polar', 1, 2.4, 1.8], mobius: ['rect', -2.5, 2.5, -2.5, 2.5, 2.6], sin: ['rect', -1.57, 1.57, -1.2, 1.2, 2.2], cayley: ['rect', -2.5, 2.5, .05, 3, 2.6] };
const CLBL = { 'z^2': 'z ↦ z²', 'z^3': 'z ↦ z³', exp: 'z ↦ eᶻ', log: 'z ↦ log z', sqrt: 'z ↦ √z', '1/z': 'z ↦ 1/z', joukowski: 'z ↦ ½(z + 1/z)', mobius: 'z ↦ (z − 1)/(z + 1)', sin: 'z ↦ sin z', cayley: 'z ↦ (z − i)/(z + i)' };
S.complexmap = cv((o, p, t) => {
  const F = CF[p.f], D = CDOM[p.f], L = 7.5, tt = t % L, f = seg(tt, 1, 3.4) * (1 - seg(tt, 5.6, 7)), cx = o.W / 2, cy = o.H / 2 - 6;
  const ext = D[0] === 'rect' ? Math.max(Math.abs(D[1]), Math.abs(D[2]), Math.abs(D[3]), Math.abs(D[4]), D[5]) : Math.max(D[2], D[3]), sc = Math.min(o.W, o.H) * .44 / ext;
  const M = z => { const w = F(z), u = [z[0] + (w[0] - z[0]) * f, z[1] + (w[1] - z[1]) * f]; return [cx + clamp(u[0], -50, 50) * sc, cy - clamp(u[1], -50, 50) * sc] };
  o.axes(cx, cy, sc, sc, ext * 1.2, ext * 1.2, .25);
  const lines = []; if (D[0] === 'rect') { const [, x0, x1, y0, y1] = D; for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10, y = y0 + (y1 - y0) * i / 10; lines.push([[...Array(61)].map((_, j) => [x, y0 + (y1 - y0) * j / 60]), C.yellow]); lines.push([[...Array(61)].map((_, j) => [x0 + (x1 - x0) * j / 60, y]), C.blue]) } }
  else { const [, r0, r1] = D; for (let i = 0; i <= 7; i++) { const r = r0 + (r1 - r0) * i / 7; lines.push([[...Array(97)].map((_, j) => { const a = -Math.PI + .03 + (TAU - .06) * j / 96; return [r * Math.cos(a), r * Math.sin(a)] }), C.blue]) } for (let i = 0; i < 16; i++) { const a = -Math.PI + .03 + (TAU - .06) * i / 15; lines.push([[...Array(41)].map((_, j) => { const r = r0 + (r1 - r0) * j / 40; return [r * Math.cos(a), r * Math.sin(a)] }), C.yellow]) } }
  lines.forEach(([pts, col]) => { const q = pts.map(M); for (let i = 1; i < q.length; i++) if (Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) < o.W * .3) o.line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], col, 1.4, .8) });
  o.text(CLBL[p.f], 12, 18, '#fff', 17, 'left', true); o.text(f > .98 ? 'right angles stay right angles' : '', o.W - 12, o.H - 12, C.green, 13, 'right', true);
});
// ---------- contour ----------
S.contour = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2 - 4, sc = Math.min(o.W, o.H) * .19, c = p.c || [0, 0], r = p.r, P = z => [cx + z[0] * sc, cy - z[1] * sc];
  o.axes(cx, cy, sc, sc, 2.6, 2.4, .25); const L = 6, tt = t % L, f = seg(tt, .4, 3.6);
  const pts = [...Array(121)].map((_, i) => P([c[0] + r * Math.cos(i * TAU / 120), c[1] + r * Math.sin(i * TAU / 120)])); o.poly(pts, C.blue, 1.5, false, .3); o.partial(pts, f, C.blue, 3.5);
  const a = f * TAU, q = P([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]), q2 = P([c[0] + r * Math.cos(a + .05), c[1] + r * Math.sin(a + .05)]); if (f > 0 && f < 1) o.arrow(q[0], q[1], q2[0], q2[1], C.blue, 3, 1, 12);
  let inside = 0; p.poles.forEach(z => { const inn = Math.hypot(z[0] - c[0], z[1] - c[1]) < r, s = P(z); if (inn) inside++; if (inn && f >= 1) o.dot(s[0], s[1], 14 + 3 * Math.sin(t * 5), 'rgba(255,255,0,.25)'); o.line(s[0] - 6, s[1] - 6, s[0] + 6, s[1] + 6, C.red, 3); o.line(s[0] - 6, s[1] + 6, s[0] + 6, s[1] - 6, C.red, 3) });
  o.text(f >= 1 ? `∮ f dz = 2πi · (sum of ${inside} residue${inside === 1 ? '' : 's'} inside)` : '∮_γ f(z) dz', cx, o.H - 12, f >= 1 ? C.yellow : '#fff', 15, 'center', true);
});
// ---------- winding ----------
S.winding = cv((o, p, t) => {
  const k = p.k, cx = o.W / 2, cy = o.H / 2 - 6, R = Math.min(o.W, o.H) * .3, L = 2 * Math.max(1, Math.abs(k)) + 3, f = seg(t % L, .5, L - 1.5);
  const n = Math.max(1, Math.abs(k)), curve = s => { const a = s * TAU * (k === 0 ? 1 : k), rr = R * (1 + .18 * Math.cos(s * TAU * 3 + .4)) * (1 - .12 * (s * n % 1)); return k === 0 ? [cx + R * .8 + R * .45 * Math.cos(s * TAU), cy + R * .45 * Math.sin(s * TAU)] : [cx + rr * Math.cos(a), cy - rr * Math.sin(a)] };
  const pts = [...Array(301)].map((_, i) => curve(i / 300)); o.poly(pts, C.blue, 1.5, false, .3); o.partial(pts, f, C.blue, 3);
  const q = curve(f); o.line(cx, cy, q[0], q[1], C.yellow, 2, .8); o.dot(cx, cy, 6, C.red); o.dot(...q, 6, C.yellow); o.text('p', cx - 12, cy + 14, C.red, 16, 'center', true);
  const turns = k === 0 ? 0 : (f * k); o.text(`n(γ, p) = ${(Math.round(turns * 10) / 10).toFixed(1)}`, cx, o.H - 12, C.yellow, 16, 'center', true);
});
// ---------- roots ----------
S.roots = cv((o, p, t) => {
  const n = p.n, cx = o.W / 2, cy = o.H / 2 - 6, R = Math.min(o.W, o.H) * .34, L = 6, tt = t % L, k = Math.min(n, Math.floor(tt / .35)), sp = t * .25;
  o.axes(cx, cy, R, R, 1.3, 1.3, .25); o.ring(cx, cy, R, '#fff', 1.2, .35);
  const pts = [...Array(n)].map((_, i) => { const a = i * TAU / n + (tt > n * .35 + 1 ? sp % (TAU / n) * 0 : 0); return [cx + R * Math.cos(a), cy - R * Math.sin(a)] });
  if (k >= n) o.poly(pts, C.blue, 2, true, .6, 'rgba(88,196,221,.1)'); pts.slice(0, k).forEach((q, i) => { o.dot(q[0], q[1], 7, i === 0 ? C.yellow : C.green); if (n <= 8) o.text(`ζ${i ? '^' + i : '⁰'}`.replace('^1', '').replace('⁰', '⁰'), q[0] + (q[0] - cx) * .18, q[1] + (q[1] - cy) * .18, '#ccc', 13, 'center', true) });
  o.text(`zⁿ = 1 has ${n} roots e^{2πik/${n}}`.replace('ⁿ', n === 2 ? '²' : n === 3 ? '³' : '^' + n), cx, o.H - 12, C.yellow, 15, 'center', true);
});
// ---------- series ----------
const SER = { exp: [x => Math.exp(x), k => 1 / [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800][k] || 0, -3, 3, -1, 8, 'eˣ'], sin: [Math.sin, k => k % 2 ? ((k - 1) / 2 % 2 ? -1 : 1) / [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600, 6227020800][k] : 0, -7, 7, -2, 2, 'sin x'], cos: [Math.cos, k => k % 2 ? 0 : ((k / 2) % 2 ? -1 : 1) / [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600][k], -7, 7, -2, 2, 'cos x'], geometric: [x => 1 / (1 - x), k => 1, -2, 2, -2, 6, '1/(1−x)'], log1p: [x => Math.log(1 + x), k => k ? (k % 2 ? 1 : -1) / k : 0, -1.5, 2, -3, 2, 'log(1+x)'], arctan: [Math.atan, k => k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / k : 0, -2, 2, -2, 2, 'arctan x'] };
S.series = cv((o, p, t) => {
  const [F, a, x0, x1, y0, y1, nm] = SER[p.f], N = 12, k = Math.floor(t / .9) % (N + 2), deg = Math.min(k, N), X = x => 16 + (x - x0) / (x1 - x0) * (o.W - 32), Y = y => o.H - 24 - (y - y0) / (y1 - y0) * (o.H - 48);
  o.line(X(x0), Y(0), X(x1), Y(0), '#fff', 1, .3); o.line(X(0), Y(y0), X(0), Y(y1), '#fff', 1, .3);
  if (['geometric', 'log1p', 'arctan'].includes(p.f)) { o.poly([[X(-1), 0], [X(1), 0], [X(1), o.H], [X(-1), o.H]], null, 0, true, 1, 'rgba(131,193,103,.08)'); o.text('|x| < 1', X(0) + 4, 14, C.green, 13, 'left', true) }
  const curve = g => { const pts = []; for (let i = 0; i <= 300; i++) { const x = x0 + (x1 - x0) * i / 300, y = g(x); pts.push([X(x), Y(clamp(y, y0 - 5, y1 + 5))]) } return pts };
  o.g.save(); o.g.beginPath(); o.g.rect(0, 0, o.W, o.H); o.g.clip(); o.poly(curve(F), C.blue, 3, false, .9); o.poly(curve(x => { let s = 0, pw = 1; for (let j = 0; j <= deg; j++) { s += a(j) * pw; pw *= x } return s }), C.yellow, 2.5, false); o.g.restore();
  o.text(nm, 14, 16, C.blue, 16, 'left', true); o.text(`partial sum, degree ${deg}`, o.W - 12, 16, C.yellow, 14, 'right', true);
});
// ---------- disc ----------
S.disc = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2 - 6, sc = Math.min(o.W, o.H) * .42 / 3, P = z => [cx + z[0] * sc, cy - z[1] * sc], f = seg(t % 6, .3, 2.2);
  o.axes(cx, cy, sc, sc, 3.2, 3.2, .25);
  if (p.kind === 'annulus') { const r = (p.r || .5), R = p.R; o.dot(cx, cy, R * sc * f, 'rgba(88,196,221,.18)'); o.dot(cx, cy, r * sc, '#000'); o.ring(cx, cy, R * sc * f, C.blue, 2.5); o.ring(cx, cy, r * sc, C.green, 2.5); o.text('r < |z − z₀| < R', cx, o.H - 12, '#fff', 15, 'center', true) }
  else { o.dot(cx, cy, p.R * sc * f, 'rgba(88,196,221,.18)'); o.ring(cx, cy, p.R * sc * f, C.blue, 2.5); o.text(`radius of convergence R = ${p.R}`, cx, o.H - 12, '#fff', 15, 'center', true) }
  (p.sing || []).forEach(z => { const s = P(z); o.line(s[0] - 7, s[1] - 7, s[0] + 7, s[1] + 7, C.red, 3); o.line(s[0] - 7, s[1] + 7, s[0] + 7, s[1] - 7, C.red, 3) }); o.dot(cx, cy, 4, C.yellow);
});
// ---------- plot ----------
S.plot = (el, p) => { const o = canvas(el); let F; try { F = compileExpr(p.expr) } catch (e) { F = () => NaN }
  return { frame(t) { o.fit(); const X = x => 16 + (x - p.xmin) / (p.xmax - p.xmin) * (o.W - 32), Y = y => o.H - 24 - (y - p.ymin) / (p.ymax - p.ymin) * (o.H - 48);
    if (p.ymin < 0 && p.ymax > 0) o.line(X(p.xmin), Y(0), X(p.xmax), Y(0), '#fff', 1, .3); if (p.xmin < 0 && p.xmax > 0) o.line(X(0), Y(p.ymin), X(0), Y(p.ymax), '#fff', 1, .3);
    const nn = p.n ? 1 + Math.floor(t / .7) % p.n : 0, draw = p.n ? 1 : seg(t % 8, .2, 2.5);
    o.g.save(); o.g.beginPath(); o.g.rect(0, 0, o.W, o.H); o.g.clip();
    const pass = (n, col, w, a) => { let prev = null; for (let i = 0; i <= 400 * draw; i++) { const x = p.xmin + (p.xmax - p.xmin) * i / 400, y = F(x, n); if (!isFinite(y) || Math.abs(y) > 1e6) { prev = null; continue } const q = [X(x), Y(clamp(y, p.ymin - (p.ymax - p.ymin), p.ymax + (p.ymax - p.ymin)))]; if (prev && Math.abs(q[1] - prev[1]) < o.H) o.line(prev[0], prev[1], q[0], q[1], col, w, a); prev = q } };
    if (p.n) { for (let k = 1; k < nn; k++) pass(k, C.blue, 1.2, .25) } pass(nn, C.yellow, 3, 1); o.g.restore();
    o.text(p.n ? `n = ${nn}` : '', o.W - 12, 16, C.yellow, 15, 'right', true) } } };
// ---------- lattice ----------
S.lattice = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2, sc = Math.min(o.W, o.H) / 8, a = p.w1, b = p.w2, P = (m, n, d = [0, 0]) => [cx + (m * a[0] + n * b[0] + d[0]) * sc, cy - (m * a[1] + n * b[1] + d[1]) * sc];
  for (let m = -6; m <= 6; m++) for (let n = -6; n <= 6; n++) { const q = P(m, n); if (q[0] > -20 && q[0] < o.W + 20 && q[1] > -20 && q[1] < o.H + 20) o.dot(q[0], q[1], 3, '#fff', .7) }
  o.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], C.blue, 2.5, true, 1, 'rgba(88,196,221,.18)'); o.arrow(...P(0, 0), ...P(1, 0), C.green, 3); o.arrow(...P(0, 0), ...P(0, 1), C.red, 3);
  const z = [.35 + .25 * Math.cos(t * .7), .4 + .25 * Math.sin(t * .9)], d = [z[0] * a[0] + z[1] * b[0], z[0] * a[1] + z[1] * b[1]];
  for (let m = -3; m <= 3; m++) for (let n = -3; n <= 3; n++) { const q = P(m, n, d); o.dot(q[0], q[1], m || n ? 4 : 6, C.yellow, m || n ? .6 : 1) }
  o.text('ω₁', P(1, 0)[0] + 12, P(1, 0)[1] + 10, C.green, 15, 'center', true); o.text('ω₂', P(0, 1)[0] - 14, P(0, 1)[1], C.red, 15, 'center', true); o.text('f(z + ω₁) = f(z + ω₂) = f(z)', cx, o.H - 12, C.yellow, 15, 'center', true);
});
// ---------- rouche ----------
S.rouche = cv((o, p, t) => {
  const cx = o.W / 2, cy = o.H / 2 - 6, R = Math.min(o.W, o.H) * .32, L = 8, s = (t % L) / L * TAU, path = u => [cx + R * (Math.cos(u) + .25 * Math.cos(3 * u)), cy - R * (Math.sin(u) + .2 * Math.sin(2 * u))];
  const pts = [...Array(201)].map((_, i) => path(i * TAU / 200)); o.poly(pts, C.blue, 2, false, .5);
  const m = path(s), dg = [m[0] + R * .28 * Math.cos(t * 3.1), m[1] + R * .28 * Math.sin(t * 2.3)]; o.line(...m, ...dg, '#fff', 1.5, .7); o.dot(...m, 8, C.blue); o.dot(...dg, 7, C.yellow); o.dot(cx, cy, 8, C.red);
  o.text('f', m[0] + 12, m[1] - 10, C.blue, 16, 'center', true); o.text('f+g', dg[0] + 18, dg[1] + 10, C.yellow, 15, 'center', true); o.text('0', cx, cy + 18, C.red, 14);
  o.text('|g| < |f| on γ ⇒ same number of zeros inside', cx, o.H - 12, '#fff', 14, 'center', true);
});
// ---------- urysohn ----------
S.urysohn = cv((o, p, t) => {
  const A = [o.W * .25, o.H * .48], B = [o.W * .76, o.H * .48], ra = Math.min(o.W, o.H) * .12, L = 6, tt = t % L, k = Math.min(6, Math.floor(tt / .6));
  for (let i = 6; i >= 1; i--) { if (i > k) continue; const u = i / 7, rr = ra + (Math.hypot(B[0] - A[0], B[1] - A[1]) - ra * 2) * u; o.g.globalAlpha = .9; o.g.fillStyle = `hsla(${200 - 140 * u},70%,55%,.12)`; o.g.beginPath(); o.g.ellipse(A[0] + (B[0] - A[0]) * u * .25, A[1], rr, rr * .85, 0, 0, TAU); o.g.fill(); o.g.globalAlpha = 1; o.ring(A[0], A[1], 0, '#000', 0); o.g.strokeStyle = `hsl(${200 - 140 * u},70%,60%)`; o.g.lineWidth = 1.5; o.g.beginPath(); o.g.ellipse(A[0] + (B[0] - A[0]) * u * .25, A[1], rr, rr * .85, 0, 0, TAU); o.g.stroke() }
  o.dot(...B, ra, '#000'); o.dot(...A, ra, 'rgba(88,196,221,.5)'); o.ring(...A, ra, C.blue, 3); o.ring(...B, ra, C.yellow, 3); o.dot(...B, ra, 'rgba(255,255,0,.25)');
  o.text('A', A[0], A[1], '#fff', 18, 'center', true); o.text('B', B[0], B[1], '#000', 18, 'center', true); o.text('f = 0', A[0], A[1] + ra + 16, C.blue, 14, 'center', true); o.text('f = 1', B[0], B[1] + ra + 16, C.yellow, 14, 'center', true);
  o.text('nested opens U_r ⇒ continuous f : X → [0,1]', o.W / 2, o.H - 12, '#fff', 14, 'center', true);
});
window.Scenes = { mount(el, viz) { const f = S[viz && viz.id]; if (!f) return null; try { return f(el, viz.p || {}) } catch (e) { console.warn('scene', viz.id, e); return null } }, ids: Object.keys(S), tex, MAC };
})();
