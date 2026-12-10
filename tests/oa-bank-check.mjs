// Checks the practice assessment's question bank: run `node tests/oa-bank-check.mjs`.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const dir = new URL('../public/quant-reasoning/', import.meta.url);
const app = readFileSync(new URL('app.js', dir), 'utf8');
const helpers = app.slice(app.indexOf('function rng'), app.indexOf('const BANK'));
const ctx = {window: {}, localStorage: {getItem: () => null, setItem() {}}, document: {}};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('banks-v4.js', dir), 'utf8') + '\n' + helpers + '\nvar BANK=window.buildHardBank();', ctx);
const B = ctx.BANK;

const expectCounts = {odds: 30, logic: 30, likelihood: 20, intervals: 15, books: 20};
for (const [k, n] of Object.entries(expectCounts)) assert.equal(B[k].length, n, `${k} count`);

for (const k of ['odds', 'logic', 'books']) B[k].forEach((q, i) => {
  assert.ok(q.options.length >= 4, `${k}#${i} has ${q.options.length} options`);
  assert.equal(new Set(q.options).size, q.options.length, `${k}#${i} duplicate options`);
  assert.ok(q.answer >= 0 && q.answer < q.options.length, `${k}#${i} answer index`);
});

// Sequences: recompute every next term independently.
const primes = n => {const p = []; for (let x = 2; p.length < n; x++) if (p.every(q => x % q)) p.push(x); return p};
const fact = n => n <= 1 ? 1 : n * fact(n - 1);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const binom = (n, k) => {let v = 1; for (let i = 1; i <= k; i++) v = v * (n - i + 1) / i; return Math.round(v)};
const P = primes(20);
const seq = [
  n => 1 + binom(n, 2) + binom(n, 4),
  n => P.slice(0, n).reduce((a, b) => a * b, 1) + 1,
  n => {let l = 1; for (let i = 1; i <= n; i++) l = l * i / gcd(l, i); return l},
  n => Number(String(n * n).split('').reverse().join('')),
  n => Number((16).toString(17 - n)),
  null,
  n => binom(2 * n, n) / (n + 1),
  null,
  n => {let s = 0; for (let d = 1; d <= n; d++) if (n % d === 0) s += d; return s},
  n => P[n - 1] - n,
  n => {const k = Math.ceil(n / 3), r = (n - 1) % 3; return r === 0 ? 2 ** k : r === 1 ? k : 3 ** k},
  null,
  null,
  null,
  n => n * fact(n),
  null,
  n => n % 2 ? n * n + 1 : n * n - 1,
  null,
  n => P[n] + 1,
  null,
  n => n ** n - fact(n),
  null,
  n => n * n * (n + 1),
  n => {let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c},
  n => 2 + P.slice(0, n - 1).reduce((a, b) => a + b, 0),
  null,
  n => n % 2 ? (n + 1) / 2 * ((n + 1) / 2 + 1) / 2 : 64 / 2 ** (n / 2 - 1),
  n => P.slice(0, n).reduce((a, b) => a + b, 0),
  null,
  null,
];
const recur = {
  5: () => {const a = [2]; while (a.length < 9) a.push(String(a.at(-1)).split('').reduce((s, d) => s + d * d, 0)); return a},
  7: () => {const T = [[1]]; for (let i = 1; i < 8; i++) {const r = [T[i - 1].at(-1)]; for (const x of T[i - 1]) r.push(r.at(-1) + x); T.push(r)} return T.slice(1).map(r => r[0])},
  11: () => {const a = [1]; for (let k = 1; a.length < 8; k++) a.push(k % 2 ? a.at(-1) + k : a.at(-1) * k); return a},
  12: () => {const a = [1]; for (let k = 1; a.length < 11; k++) {a.push(a.at(-1) + Math.ceil(k / 2))} return a},
  13: () => {const out = []; for (let x = 2; out.length < 9; x++) {let n = x, c = 0; for (let p = 2; p * p <= n; p++) while (n % p === 0) {n /= p; c++} if (n > 1) c++; if (c === 2) out.push(x)} return out},
  15: () => {const a = [1, 1, 2]; while (a.length < 9) a.push(a.at(-1) + a.at(-2) + a.at(-3)); return a},
  17: () => {const a = [1, 3]; while (a.length < 7) a.push(3 * a.at(-1) - a.at(-2)); return a},
  19: () => {const a = [1]; for (let k = 0; a.length < 9; k++) a.push(k % 2 ? a.at(-1) - 1 : a.at(-1) * 3); return a},
  21: () => {const a = ['1']; while (a.length < 6) a.push(a.at(-1).match(/(.)\1*/g).map(r => r.length + r[0]).join('')); return a.map(Number)},
  25: () => {const a = [2, 3]; while (a.length < 6) a.push(a.at(-1) * a.at(-2) - 1); return a},
  28: () => {const a = [0, 1]; while (a.length < 8) a.push(2 * a.at(-1) + a.at(-2)); return a},
  29: () => {const a = [1]; while (a.length < 10) a.push(a.at(-1) + String(a.at(-1)).split('').filter(d => d !== '0').reduce((p, d) => p * d, 1)); return a},
};
const src = readFileSync(new URL('banks-v4.js', dir), 'utf8');
const S = vm.runInNewContext('(' + src.slice(src.indexOf('const S=[') + 8, src.indexOf('];', src.indexOf('const S=[')) + 1) + ')');
S.forEach(([terms, next], i) => {
  const full = recur[i] ? recur[i]() : Array.from({length: terms.length + 1}, (_, k) => seq[i](k + 1));
  assert.deepEqual(full.slice(0, terms.length + 1), [...terms, next], `sequence #${i + 1}`);
});
assert.equal(new Set(B.logic.map(q => q.prompt)).size, 30);

// Ranking: answer is the sorted order and values are distinct.
B.likelihood.forEach((q, i) => {
  const sorted = [...q.items].sort((a, b) => b.p - a.p);
  assert.deepEqual([...q.answer], sorted.map(x => x.label), `rank#${i}`);
  for (let j = 1; j < 4; j++) assert.ok(sorted[j - 1].p > sorted[j].p, `rank#${i} distinct`);
});

// Baskets: recompute every route from the book and confirm the marked answer.
B.books.forEach((q, i) => {
  const bk = Object.fromEntries(q.book.map(([k, b, a]) => [k, {b, a}]));
  const val = {
    'Buy X; sell 2A and B': 2 * bk.A.b + bk.B.b - bk.X.a,
    'Sell X; buy 2A and B': bk.X.b - 2 * bk.A.a - bk.B.a,
    'Buy Y; sell B, buy C': bk.B.b - bk.C.a - bk.Y.a,
    'Sell Y; buy B, sell C': bk.Y.b - bk.B.a + bk.C.b,
    'Buy X, sell Y; sell 2A and C': 2 * bk.A.b + bk.C.b - bk.X.a + bk.Y.b,
    'Sell X, buy Y; buy 2A and C': bk.X.b - bk.Y.a - 2 * bk.A.a - bk.C.a,
    'Buy Z; sell A, C and D': bk.A.b + bk.C.b + bk.D.b - bk.Z.a,
    'Sell Z; buy A, C and D': bk.Z.b - bk.A.a - bk.C.a - bk.D.a,
    'Sell X, buy Y, buy Z; sell A, buy D': bk.X.b - bk.Y.a - bk.Z.a - bk.A.a + bk.D.b,
    'Buy X, sell Y, sell Z; buy A, sell D': bk.Z.b + bk.Y.b - bk.X.a + bk.A.b - bk.D.a,
  };
  const shown = q.options.filter(o => o !== 'No profitable trade');
  const best = Math.max(...shown.map(o => val[o]));
  const expected = best > 0 ? shown.find(o => val[o] === best) : 'No profitable trade';
  assert.equal(q.options[q.answer], expected, `basket#${i}`);
  if (best > 0) assert.equal(shown.filter(o => val[o] === best).length, 1, `basket#${i} unique best`);
  for (const [k, {b, a}] of Object.entries(bk)) assert.ok(b > 0 && a > b, `basket#${i} ${k} quote`);
});

// Intervals: finite target values.
B.intervals.forEach((q, i) => assert.ok(Number.isFinite(q.value) && q.value > 0, `interval#${i}`));

console.log('Bank OK:', Object.entries(expectCounts).map(([k, n]) => `${k} ${n}`).join(', '),
  '| baskets with no trade:', B.books.filter(q => q.options[q.answer] === 'No profitable trade').length,
  '| rank spreads:', B.likelihood.map(q => (q.items.reduce((m, x) => Math.max(m, x.p), 0) - q.items.reduce((m, x) => Math.min(m, x.p), 1)).toFixed(3)).join(' '));
