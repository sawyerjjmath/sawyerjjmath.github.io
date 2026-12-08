export const NS = "http://www.w3.org/2000/svg";

export function el(tag, attrs = {}, kids = []) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of [].concat(kids)) if (c) e.appendChild(c);
  return e;
}

export function svgRoot(w, h, label, cls = "") {
  return el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": label, class: "board " + cls });
}

export function html(tag, attrs = {}, kids = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "text") e.textContent = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of [].concat(kids)) if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  return e;
}

export const ROWS = "abcdefghijklmnopqrstuvwxyz";
export const cellName = (r, c) => ROWS[r] + (c + 1);
export const rnd = (n) => Math.floor(Math.random() * n);
export const pick = (a) => a[rnd(a.length)];
