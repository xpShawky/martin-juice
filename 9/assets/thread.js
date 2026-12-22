// The engine of the one line (geometry, two layers, drawn with the scroll). home.js says where it goes.
// One line for the whole site. It leaves the print on the cup, runs along the shelves, round the cups, through Martin's own drawings,
// round the window, along the road to the branches, and ends as the name. Everything here is geometry read from the page itself.
import { DRAW } from './drawings.js';
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
const pen = el('path'); let gid0 = 0;
export const still = matchMedia('(prefers-reduced-motion: reduce)');

/** points of an SVG path, evenly spaced */
export function sample(d, n) { pen.setAttribute('d', d); const L = pen.getTotalLength(); return Array.from({ length: n + 1 }, (_, i) => { const p = pen.getPointAtLength((L * i) / n); return [p.x, p.y]; }); }

/** a smooth curve through the points: tangents follow the neighbours, handles never overshoot */
export function curve(P) {
  const tan = P.map((p, i) => { if (p.sharp) return [0, 0]; const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; });
  return P.slice(1).map((b, i) => { const a = P[i], h = Math.hypot(b.x - a.x, b.y - a.y) * .36; return `C${(a.x + tan[i][0] * h).toFixed(1)} ${(a.y + tan[i][1] * h).toFixed(1)} ${(b.x - tan[i + 1][0] * h).toFixed(1)} ${(b.y - tan[i + 1][1] * h).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; });
}
/** thread: shadow on the wall (the light comes from the left), body, and the lit side */
export function strokes(g, d, color, w = 3.4) {
  if (color === 'transparent') return el('path', { d, stroke: 'none' }, g);
  if (matchMedia('(max-width:899px)').matches) return el('path', { d, style: `stroke:${color}`, 'stroke-width': w }, g); // light on phones: one stroke
  el('path', { d, stroke: '#4a3a4c', 'stroke-opacity': .07, 'stroke-width': w * 2.5, 'stroke-linecap': 'butt', transform: 'translate(5 4.5)' }, g);
  el('path', { d, stroke: '#4a3a4c', 'stroke-opacity': .13, 'stroke-width': w * 1.25, 'stroke-linecap': 'butt', transform: 'translate(4 3.6)' }, g);
  const body = el('path', { d, style: `stroke:${color}`, 'stroke-width': w }, g);
  el('path', { d, stroke: '#fff', 'stroke-opacity': .42, 'stroke-width': w * .26, transform: 'translate(-.7 -.8)' }, g);
  return body;
}
export class Line {
  constructor() { this.p = []; this.c = '#e68f02'; this.f = false; this.marks = []; }
  color(c) { this.c = c; return this; } front(v = true) { this.f = v; return this; }
  to(...xy) { for (let i = 0; i < xy.length; i += 2) this.p.push({ x: xy[i], y: xy[i + 1], c: this.c, f: this.f }); return this; }
  corner(x, y) { this.p.push({ x, y, c: this.c, f: this.f, sharp: true }); return this; }
  mark(m) { this.marks.push({ i: this.p.length - 1, ...m }); return this; }
  loop(x, y, r, turn = 1, from = Math.PI / 2, ry = r, part = 1, grow = 0) { for (let i = 0; i <= 12 * part; i++) { const a = from + turn * (i / 12) * Math.PI * 2, o = 1 + grow * (i / 12) ** 2; this.to(x + Math.cos(a) * r * o, y + Math.sin(a) * ry * o); } return this; }
  /** the tip, both barbs and back to the tip without lifting */
  arrow(x, y, a, s = 15) { const b = (o) => [x + Math.cos(a + o) * s, y + Math.sin(a + o) * s]; return this.corner(x, y).corner(...b(2.55)).corner(x, y).corner(...b(-2.55)).corner(x, y); }
  /** round a standing cup: across its front, behind it, and across the front again */
  coil(x, y, u, r, s) { const f = this.f; this.front(false).to(x - s * (r + .09) * u, y - .012 * u).front().to(x - s * r * u, y - .075 * u, x - s * r * .5 * u, y - .047 * u, x + s * r * .5 * u, y - .052 * u).front(false).to(x + s * r * 1.01 * u, y - .10 * u, x, y - .165 * u).front().to(x - s * r * 1.015 * u, y - .135 * u, x - s * r * .5 * u, y - .098 * u, x + s * r * .5 * u, y - .104 * u).front(false).to(x + s * r * 1.02 * u, y - .135 * u, x + s * (r + .07) * u, y - .04 * u); this.f = f; return this; }
  /** any path, fitted by a function that places a point */
  trace(d, n, f) { for (const [x, y] of sample(d, n)) this.to(...f(x, y)); return this; }
  /** caught: n loops round a standing cup, with loose ends lying on the shelf. r is half its width near the foot, s the direction */
  caught(x, y, u, r, n = 1, s = 1, tail = .1) { const q = (a, b) => this.to(x + s * a * u, y - b * u); this.front(false); if (tail) q(-(r + tail), -.004); q(-(r + .045), .022); for (let i = 0; i < n; i++) { const k = i * .05, w = r * (1 + i * .02) + .012; this.front(); q(-w, .062 + k); q(-w * .55, .032 + k); q(0, .024 + k); q(w * .55, .034 + k); this.front(false); q(w, .078 + k); q(w * .3, .128 + k); q(-w * .6, .122 + k); } this.front(); const k = (n - 1) * .05, w = r * (1 + n * .02) + .012; q(-w, .108 + k); q(-w * .5, .078 + k); q(w * .2, .068 + k); q(w * .75, .078 + k); this.front(false); q(w + .03, .05 + k * .6); if (tail) { q(r + .075, .012); q(r + tail + .03, -.004); } return this; }
  /** one of the drawings from the cup, fitted in a box; the page line goes through its own thread */
  drawing(name, box) { const D = DRAW[name], [bx, by, bw, bh] = D.box, k = Math.min(box.w / bw, box.h / bh), ox = box.x + (box.w - bw * k) / 2 - bx * k, oy = box.y + (box.h - bh * k) / 2 - by * k; const s = sample(D.inn, 90), i0 = this.p.length; for (const [x, y] of s) this.to(ox + x * k, oy + y * k); this.marks.push({ i: i0 + Math.round(90 * D.at), draw: name, k, ox, oy, c: this.c }); return this; }
}
/** draws a finished Line into the two layers and keeps it in step with the scroll */
export class Thread {
  constructor(back, front) { this.back = back; this.front = front; this.cur = 0; this.max = 0; this.tick = this.tick.bind(this); }
  set(line, base) {
    const P = line.p, C = curve(P); this.back.replaceChildren(); this.front.replaceChildren(); this.parts = []; this.marks = []; this.own = []; const at = [0]; let i = 0, len = 0; const defs = el('defs', {}, this.back);
    while (i < C.length) { let j = i, d = `M${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)}`, span = 0; const f = P[i].f, tr = (k) => P[k].c === 'transparent' || P[k + 1]?.c === 'transparent', T = tr(i); while (j < C.length && P[j].f === f && span < 520 && tr(j) === T) { d += C[j]; span += Math.hypot(P[j + 1].x - P[j].x, P[j + 1].y - P[j].y); j++; }
      const a = P[i], b = P[j]; let color = a.c; if (T) color = 'transparent'; else if (a.c !== b.c) { const gid = `t${gid0++}`, gr = el('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse', x1: a.x, y1: a.y, x2: b.x === a.x ? b.x + .1 : b.x, y2: b.y }, defs); el('stop', { offset: 0, style: `stop-color:${a.c}` }, gr); el('stop', { offset: 1, style: `stop-color:${b.c}` }, gr); color = `url(#${gid})`; }
      const g = el('g', {}, f ? this.front : this.back), body = strokes(g, d, color, innerWidth < 900 ? 2.6 : 3), L = body.getTotalLength(); g.style.strokeDasharray = `${L + 1} ${L + 9}`; g.style.strokeDashoffset = L + 2; g.style.visibility = 'hidden'; this.parts.push({ g, L, s: len, o: null }); for (let k = i + 1, far = 0; k <= j; k++) { far += Math.hypot(P[k].x - P[k - 1].x, P[k].y - P[k - 1].y); at[k] = len + (L * far) / (span || 1); } if (i < (line.heroEnd || 0)) { this.own.push(g); if (color.startsWith('url')) this.own.push(defs.lastChild); } len += L; i = j; }
    this.total = len; let top = -1e9; this.keys = P.map((p, k) => { top = Math.max(top, p.y); return [top * .86 + (at[k] / len) * base * .14, at[k]]; });
    for (const m of line.marks) { const s = at[m.i]; if (m.draw) { const g = el('g', { transform: `translate(${m.ox} ${m.oy}) scale(${m.k})`, stroke: m.c, 'stroke-width': (m.draw === 'hand' ? 1.9 : 2.4) / m.k, fill: '#f4f5f7', class: 'det' }); g.innerHTML = DRAW[m.draw].lines; [...g.children].forEach((c, n) => { c.style.setProperty('--i', n); if (m.draw === 'hand' || !/^(circle)$/.test(c.tagName) && !/Z/.test(c.getAttribute('d') || '')) c.setAttribute('fill', 'none'); }); const dots = el('g', { transform: g.getAttribute('transform'), fill: m.c, class: 'dots' }); dots.innerHTML = DRAW[m.draw].dots; this.back.prepend(g, dots); this.marks.push({ s, run: () => { g.classList.add('on'); dots.classList.add('on'); } }); } else this.marks.push({ s, run: m.run }); }
    if (still.matches) this.cur = this.max = this.total; else this.cur = Math.min(this.cur, this.total); this.paint(true);
  }
  want(y) { let k0 = 0, r = 0; for (const [k, s] of this.keys) { if (k > y) return k > k0 && r ? r + ((s - r) * (y - k0)) / (k - k0) : r; k0 = k; r = s; } return r; }
  aim(y) { if (!this.keys) return; this.max = Math.max(this.max, this.want(y)); if (!this.live && this.max > this.cur + .5) { this.live = true; this.t = 0; requestAnimationFrame(this.tick); } }
  tick(t) { const dt = Math.min(.12, (t - (this.t || t - 16)) / 1000); this.t = t; if (this.max - this.cur > 2600) this.cur = this.max - 1500; /* a jump down the page does not wait for a line nobody saw */ const gap = this.max - this.cur; this.v = (this.v || 0) + (Math.min(gap * 4.2, 1500 + gap * 2.2) - (this.v || 0)) * Math.min(1, dt * 9); this.cur = Math.min(this.max, this.cur + Math.max(12, this.v) * dt); if (this.max - this.cur < .6) this.cur = this.max; this.paint(); if (this.cur < this.max - .5) requestAnimationFrame(this.tick); else { this.live = false; this.v = 0; } }
  paint(all) { for (const p of this.parts) { const v = Math.max(0, Math.min(p.L, this.cur - p.s)); if (!all && v === p.o) continue; p.o = v; p.g.style.visibility = v > 0 ? 'visible' : 'hidden'; p.g.style.strokeDashoffset = v >= p.L ? 0 : p.L - v + 1; if (v >= p.L) p.g.style.strokeDasharray = 'none'; } this.marks = this.marks.filter((m) => m.s > this.cur || (m.run(), false)); }
}
/** a short thread inside a sheet, drawn once */
export function plain(svg, line, w = 2.4) { const P = line.p, C = curve(P), [B, F] = svg; B.replaceChildren(); F.replaceChildren(); let i = 0; while (i < C.length) { let j = i, d = `M${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)}`; while (j < C.length && P[j].f === P[i].f && P[j].c === P[i].c) d += C[j++]; strokes(P[i].f ? F : B, d, P[i].c, w); i = j; } }
export function strand(svg, line, { w = 3, ms = 900, upto = 1 } = {}) { svg.replaceChildren(); const P = line.p; if (P.length < 2) return; const d = `M${P[0].x} ${P[0].y}` + curve(P).join(''); const g = el('g', {}, svg); const L = strokes(g, d, line.c, w).getTotalLength(); if (still.matches) { g.style.strokeDasharray = `${L * upto} ${L + 9}`; return; } g.style.strokeDasharray = `${L * upto + .1} ${L + 9}`; g.animate([{ strokeDasharray: `0.1 ${L + 9}` }, { strokeDasharray: `${L * upto + .1} ${L + 9}` }], { duration: ms, easing: 'cubic-bezier(.4,.1,.3,1)' }); return { L, g }; }
