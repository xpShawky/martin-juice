// The engine of the one line: its geometry, its two layers (behind and in front of things), and how it is drawn with the scroll. road.js says where it goes.
export const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)');
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
let ids = 0;

/** a smooth curve through the points: tangents follow the neighbours, handles never overshoot */
export function curve(P) {
  const tan = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; });
  return P.slice(1).map((b, i) => { const a = P[i], h = Math.hypot(b.x - a.x, b.y - a.y) * .36; return `C${(a.x + tan[i][0] * h).toFixed(1)} ${(a.y + tan[i][1] * h).toFixed(1)} ${(b.x - tan[i + 1][0] * h).toFixed(1)} ${(b.y - tan[i + 1][1] * h).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; });
}
/** thread: shadow on the wall (the light comes from the left), body, and the lit side. Phones get the body alone */
function strokes(g, d, color, w) {
  if (innerWidth < 900) return el('path', { d, style: `stroke:${color}`, 'stroke-width': w }, g);
  el('path', { d, stroke: '#5a4638', 'stroke-opacity': .07, 'stroke-width': w * 2.5, 'stroke-linecap': 'butt', transform: 'translate(5 4.5)' }, g);
  el('path', { d, stroke: '#5a4638', 'stroke-opacity': .13, 'stroke-width': w * 1.25, 'stroke-linecap': 'butt', transform: 'translate(4 3.6)' }, g);
  const body = el('path', { d, style: `stroke:${color}`, 'stroke-width': w }, g);
  el('path', { d, stroke: '#fff', 'stroke-opacity': .42, 'stroke-width': w * .26, transform: 'translate(-.7 -.8)' }, g);
  return body;
}
export class Line {
  constructor() { this.p = []; this.c = '#c0393b'; this.f = false; this.marks = []; }
  get last() { return this.p.at(-1); }
  color(c) { this.c = c; return this; } front(v = true) { this.f = v; return this; }
  to(...xy) { for (let i = 0; i < xy.length; i += 2) this.p.push({ x: xy[i], y: xy[i + 1], c: this.c, f: this.f }); return this; }
  /** what happens when the line has come this far */
  mark(run) { this.marks.push({ i: this.p.length - 1, run }); return this; }
  loop(x, y, r, turn = 1, from = Math.PI / 2, ry = r) { for (let i = 0; i <= 12; i++) { const a = from + turn * (i / 12) * Math.PI * 2; this.to(x + Math.cos(a) * r, y + Math.sin(a) * ry); } return this; }
  /** caught: n loops round a standing cup, with loose ends lying on the shelf. r is half its width near the foot, s the direction */
  caught(x, y, u, r, n = 1, s = 1, tail = .1) { const q = (a, b) => this.to(x + s * a * u, y - b * u); this.front(false); if (tail) q(-(r + tail), -.004); q(-(r + .045), .022); for (let i = 0; i < n; i++) { const k = i * .05, w = r * (1 + i * .02) + .012; this.front(); q(-w, .062 + k); q(-w * .55, .032 + k); q(0, .024 + k); q(w * .55, .034 + k); this.front(false); q(w, .078 + k); q(w * .3, .128 + k); q(-w * .6, .122 + k); } this.front(); const k = (n - 1) * .05, w = r * (1 + n * .02) + .012; q(-w, .108 + k); q(-w * .5, .078 + k); q(w * .2, .068 + k); q(w * .75, .078 + k); this.front(false); q(w + .03, .05 + k * .6); if (tail) { q(r + .075, .012); q(r + tail + .03, -.004); } return this; }
  /** a cup with its straw in one stroke: the line comes down as the straw, runs along the rim and round the cup, and leaves under it */
  glass(x, y, q = 1) { const t = y - 13, b = y + 17; return this.to(x, y - 40, x + q * 8, y - 31, x + q * 4, y - 20, x + q * 1, t - 1, x - q * 11, t, x - q * 14.5, t + 1, x - q * 14, t + 5, x - q * 11, b - 4, x - q * 9.5, b, x - q * 6, b + 1, x + q * 6, b + 1, x + q * 9.5, b, x + q * 11, b - 4, x + q * 14, t + 5, x + q * 14.5, t + 1, x + q * 11, t, x - q * 11, t, x - q * 14.5, t + 1, x - q * 14, t + 5, x - q * 11, b - 4, x - q * 9, b + .5, x - q * 2, b + 1.5, x, b + 6); }
  /** once round a button: it comes down on one side (d 1: the left one), goes under, up the far side, back over the top, and passes outside its own beginning */
  round(x, y, hw, hh, d, grow = 5) { const A = Math.PI, r = hh, s = Math.max(0, hw - hh), at = (cx, a, o = 0) => this.to(x + d * (cx + Math.cos(a) * (r + o)), y + Math.sin(a) * (r + o * .5));
    for (const a of [1, .83, .67]) at(-s, a * A); this.to(x - d * s * .4, y + r + .6, x + d * s * .35, y + r - .4); for (const a of [.4, .2, 0, -.2, -.4]) at(s, a * A); this.to(x + d * s * .3, y - r - .6, x - d * s * .45, y - r + .2); for (const [a, o] of [[-.62, .2], [-.82, .6], [-1, 1]]) at(-s, a * A, grow * o); return this; }
  /** the same from below: up one side, over the top, down the far side, back underneath and across its own beginning */
  over(x, y, hw, hh, d) { const A = Math.PI, r = hh, s = Math.max(0, hw - hh), at = (cx, a) => this.to(x + d * (cx + Math.cos(a) * r), y - Math.sin(a) * r);
    for (const a of [1, .83, .67]) at(-s, a * A); this.to(x - d * s * .4, y - r - .6, x + d * s * .35, y - r + .4); for (const a of [.4, .2, 0, -.2, -.4]) at(s, a * A); return this.to(x + d * s * .3, y + r + .8, x - d * s * .4, y + r + 2.5, x - d * (s + r * .35), y + r + 9); }
}
/** a short piece of the thread, drawn at once: svgs are the layer behind and the layer in front */
export function plain([B, F], line, w = 2.4) { const P = line.p, C = curve(P); B.replaceChildren(); F.replaceChildren(); let i = 0; while (i < C.length) { let j = i, d = `M${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)}`; while (j < C.length && P[j].f === P[i].f && P[j].c === P[i].c) d += C[j++]; strokes(P[i].f ? F : B, d, P[i].c, w); i = j; } }
/** draws a finished Line into the two layers and keeps it in step with the scroll */
export class Thread {
  constructor(back, front) { this.back = back; this.front = front; this.cur = this.max = 0; this.tick = this.tick.bind(this); }
  set(line, tall) {
    const P = line.p, C = curve(P), at = [0], defs = el('defs'); this.back.replaceChildren(defs); this.front.replaceChildren(); this.parts = []; let i = 0, len = 0;
    while (i < C.length) { let j = i, d = `M${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)}`, span = 0; const f = P[i].f; while (j < C.length && P[j].f === f && span < 520) { d += C[j]; span += Math.hypot(P[j + 1].x - P[j].x, P[j + 1].y - P[j].y); j++; }
      const a = P[i], b = P[j]; let color = a.c; if (a.c !== b.c) { const id = `th${ids++}`, gr = el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: a.x, y1: a.y, x2: b.x === a.x ? b.x + .1 : b.x, y2: b.y }, defs); el('stop', { offset: 0, style: `stop-color:${a.c}` }, gr); el('stop', { offset: 1, style: `stop-color:${b.c}` }, gr); color = `url(#${id})`; }
      const g = el('g', {}, f ? this.front : this.back), L = strokes(g, d, color, innerWidth < 900 ? 2.6 : 3).getTotalLength(); g.style.strokeDasharray = `${L + 1} ${L + 9}`; g.style.strokeDashoffset = L + 2; g.style.visibility = 'hidden'; this.parts.push({ g, L, s: len, o: null }); for (let k = i + 1, far = 0; k <= j; k++) { far += Math.hypot(P[k].x - P[k - 1].x, P[k].y - P[k - 1].y); at[k] = len + (L * far) / (span || 1); } len += L; i = j; }
    this.total = len; let top = -1e9; this.keys = P.map((p, k) => { top = Math.max(top, p.y); return [top * .86 + (at[k] / len) * tall * .14, at[k]]; });
    this.marks = line.marks.map((m) => ({ s: at[m.i], run: m.run })); if (still.matches) this.cur = this.max = this.total; else this.cur = Math.min(this.cur, this.total); this.paint(true);
  }
  want(y) { let k0 = 0, r = 0; for (const [k, s] of this.keys) { if (k > y) return k > k0 && r ? r + ((s - r) * (y - k0)) / (k - k0) : r; k0 = k; r = s; } return r; }
  aim(y) { if (!this.keys) return; this.max = Math.max(this.max, this.want(y)); if (!this.live && this.max > this.cur + .5) { this.live = true; this.t = 0; requestAnimationFrame(this.tick); } }
  tick(t) { if (!this.keys) return void (this.live = false); const dt = Math.min(.12, (t - (this.t || t - 16)) / 1000); this.t = t; if (this.max - this.cur > 2600) this.cur = this.max - 1500; /* a jump down the page does not wait for a line nobody saw */ const gap = this.max - this.cur; this.v = (this.v || 0) + (Math.min(gap * 4.2, 1500 + gap * 2.2) - (this.v || 0)) * Math.min(1, dt * 9); this.cur = Math.min(this.max, this.cur + Math.max(12, this.v) * dt); if (this.max - this.cur < .6) this.cur = this.max; this.paint(); if (this.cur < this.max - .5) requestAnimationFrame(this.tick); else { this.live = false; this.v = 0; } }
  paint(all) { for (const p of this.parts) { const v = Math.max(0, Math.min(p.L, this.cur - p.s)); if (!all && v === p.o) continue; p.o = v; p.g.style.visibility = v > 0 ? 'visible' : 'hidden'; p.g.style.strokeDashoffset = v >= p.L ? 0 : p.L - v + 1; if (v >= p.L) p.g.style.strokeDasharray = 'none'; } if (this.marks.length) this.marks = this.marks.filter((m) => m.s > this.cur + 1 || (m.run(), false)); }
  end() { this.keys = null; }
}
