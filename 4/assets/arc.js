// The arc: one wheel of lacquer, the same numbers here and in src/room.py. Everything that stands on it, stands on its real circle.
import { shop } from '../../shared/shop.js'; import { Slider, arc } from '../../shared/ui/slider.js'; import { CUPS } from './cups.js';
const at = (f) => new URL(f, import.meta.url).href, rad = Math.PI / 180;
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// K: per plate, radius of the circle under the cups, height of the plate over the top of the arc, line: how far the line of light lies under the cups, band: the same with the light around it (all in plate widths)
export const K = { desk: { R: 1.3, up: .64, line: .0810, band: .094 }, phone: { R: 2, up: 1.02 / .65, line: .1246, band: .144 } };
export const view = () => { const W = document.documentElement.clientWidth, h = document.getElementById('svh').offsetHeight || innerHeight, tall = W / h < .9; return { w: W, h, tall, small: W < 700, k: tall ? 'phone' : 'desk' }; };
/** a picture in the light of the room: s small, d waiting in the dark, 640 / 1100 lit, r reflection. A picture the room has not lit yet falls back to the shared one */
export const lit = (pic, k) => (CUPS[pic] ? at(`cups/${pic}-${k}.webp`) : new URL(`../../shared/img/${pic}-${k === 1100 ? 1100 : k === 640 ? 640 : 320}.webp`, import.meta.url).href);
export const shape = (pic) => CUPS[pic] || [.33, .31, .2];
export const picOf = (it, z) => z?.pic || it.pic;
/** two sizes that share one picture (850 and 1200 ml) are still drawn to scale */
export const scaleOf = (it, k) => { const z = it.sizes; if (z.length < 2 || k === z.length - 1 || z.some((a, i) => i && a.pic !== z[0].pic)) return 1; const ml = z.map((q) => parseFloat(q.id)); return ml[k] > 50 && ml.at(-1) > 50 ? Math.cbrt(ml[k] / ml.at(-1)) : .9; };
/** where a drink begins in its frame, its own scale counted in */
export const tipOf = (it, k) => 1 - (it.sizes.length ? scaleOf(it, k) : 1) * (1 - shape(picOf(it, it.sizes[k]))[0]);
/** the little warmth a drink leaves on the wall behind it: its own hue, low in colour */
export const lightOf = (it) => { const [r, g, b] = it.sizes[0]?.color || it.color || [.8, .5, .3], M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (M < .01 || d / M < .15) return 'hsl(24 22% 62% / .13)'; let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; if (h > 95 && h < 330) return 'hsl(24 22% 62% / .13)'; return `hsl(${Math.round(h)} 42% 52% / .17)`; };
/** one product standing: shadow, reflection, the cup in the dark and the cup in the light over it */
export const cup = (pic, { big = 640, dark = true, hand = '', alt = '', lazy = false, sizes = '' } = {}) => { const [, , f] = shape(pic), l = lazy ? ' loading="lazy"' : '', set = big === 'set' ? ` srcset="${lit(pic, 640)} 640w, ${lit(pic, 1100)} 1100w" sizes="${sizes}"` : '';
  return `<span class="cup" data-f="${f}"><i class="sh"></i>${CUPS[pic] ? `<img class="r" src="${lit(pic, 'r')}" alt="" draggable="false" decoding="async"${l}>` : ''}${dark ? `<img class="d" src="${lit(pic, 'd')}" alt="" draggable="false" decoding="async"${l}>` : ''}${big ? `<img class="l" src="${lit(pic, big === 'set' ? 640 : big)}"${set} alt="${esc(alt)}" draggable="false" ${hand}${l}>` : ''}</span>`; };
addEventListener('error', (e) => { const i = e.target; if (i.tagName !== 'IMG' || i.dataset.b) return; i.dataset.b = 1; const m = /cups\/(.+)-(\w+)\.webp/.exec(i.src); if (!m || m[2] === 'r') return i.remove(); i.removeAttribute('srcset'); i.src = new URL(`../../shared/img/${m[1]}-640.webp`, import.meta.url).href; }, true);
/** the room itself behind any scene. Where one drink stands in the middle, two faint lights take turns, so a change is only a change of opacity */
export const room = (lamp = true) => `<div class="room" aria-hidden="true"><i class="plate"></i><svg class="ray"><path/></svg>${lamp ? '<i class="glow"></i><i class="glow"></i>' : ''}</div>`;
export const place = (el, { u, cx, ay, H, k }) => { const s = el.style; s.setProperty('--u', u + 'px'); s.setProperty('--cx', cx + 'px'); s.setProperty('--ay', ay + 'px'); if (H) s.setProperty('--H', H + 'px'); s.setProperty('--up', K[k].up); s.setProperty('--band', K[k].band); s.setProperty('--line', K[k].line); el.dataset.k = k; const e = Math.asin(Math.min(.9, (.56 * view().w) / (K[k].R * u))) / rad, [a, b] = [-e, e].map((d) => { const p = spot(d, u, k, -K[k].line); return `${(cx + p.x).toFixed(1)},${(ay + p.y).toFixed(1)}`; }), r = ((K[k].R + .113 * K[k].line) * u).toFixed(1); el.querySelector('.ray path')?.setAttribute('d', `M${a}A${r},${r} 0 0 1 ${b}`); };
export const light = (el, c, now) => { const [a, b] = el.querySelectorAll('.glow'); if (!a || el._c === c) return; el._c = c; const on = el._on === a ? b : a, off = on === a ? b : a; if (now) el.classList.add('still'); on.style.color = c; on.style.opacity = 1; off.style.opacity = 0; el._on = on; if (now) { void el.offsetWidth; el.classList.remove('still'); } };
/** where a thing stands on the circle: a in degrees, r is the distance from the circle of the cups (in plate widths) */
export const spot = (a, u, k, r = 0) => { const q = (K[k].R + (r < 0 ? -.113 : 1) * r) * u; return { x: Math.sin(a * rad) * q, y: -r * u + (1 - Math.cos(a * rad)) * q }; };
export const stand = (el, a, u, k, { s = 1, r = 0, dir = 1, turn = 1 } = {}) => { const p = spot(a, u, k, r); el.style.transform = `translate3d(${(p.x * dir).toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${(a * dir * turn).toFixed(3)}deg) scale(${s.toFixed(3)})`; };
/** the shared slider, with what this arc needs of it: a row that goes round always takes the short way and keeps its numbers inside the row; a far jump
 *  leaves out the cups in the middle while it is at full speed; and a frame reads nothing from the page and writes only what changed */
export class Arc extends Slider {
  constructor(el, o) { super(el, o); this.ro.disconnect(); this.ro = new ResizeObserver(() => this.fit().draw()); this.ro.observe(el);
    // a hand on a moving arc only stops it: letting go rests on the nearest one, it never opens a page
    const tap = this.onTap; let x = 0, id = null; this.onTap = (k) => { if (!this.quiet) tap?.(k); };
    el.addEventListener('pointerdown', (e) => { if (this.on && (Math.abs(this.v) > 1.2 || Math.abs(this.to - this.p) > .12)) { id = e.pointerId; x = e.clientX; } }, true);
    addEventListener('pointerup', (e) => { if (e.pointerId !== id) return; id = null; if (Math.abs(e.clientX - x) < 7) { this.quiet = true; setTimeout(() => { this.quiet = false; this.go(Math.round(this.p)); }); } }, true); }
  get sign() { return shop.dir === 'rtl' ? -1 : 1; }
  fit() { const e = this.el; this.kids = [...e.querySelectorAll('[data-slide]')]; this.bx = { w: e.clientWidth, h: e.clientHeight, step: this.stepOf(), n: this.n }; return this; }
  set(...a) { this.kids = null; this.skip = 0; super.set(...a); }
  go(i, thrown) {
    if (this.quiet) return;
    this.skip = 0; if (!this.loop) return super.go(i, thrown); const n = this.n; let d = (((i - this.p) % n) + n) % n; if (d > n / 2) d -= n; super.go(Math.round(this.p + d), thrown);
    const f = Math.floor(this.to / n) * n; if (f) { this.p -= f; this.to -= f; } const D = this.to - this.p; if (Math.abs(D) > 6 && this.on) { this.from = this.p; this.skip = Math.trunc(D) - Math.sign(D) * 5; } if (f && !this.on) this.draw(); }
  draw() {
    if (!this.kids) this.fit(); if (this.skip) { if (this.held) this.skip = 0; else if (Math.abs(this.p - this.from) > 1.3) { this.p += this.skip; this.skip = 0; } }
    const n = this.n, g = this.sign, b = this.bx; this.kids.forEach((c, k) => { let d = k - this.p; if (this.loop) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; } const o = this.layout(d, b), q = (c._q ||= {}), put = (key, v, f) => { if (q[key] !== v) { q[key] = v; f(v); } };
      const off = o.o <= .01; put('v', off ? 'hidden' : '', (v) => { c.style.visibility = v; }); if (off) return;
      put('t', `translate3d(${(o.x * g).toFixed(2)}px,${o.y.toFixed(2)}px,0) rotate(${(o.r * g).toFixed(3)}deg) scale(${o.s.toFixed(4)})`, (v) => { c.style.transform = v; }); put('o', o.o.toFixed(2), (v) => { c.style.opacity = v; }); put('z', o.z, (v) => { c.style.zIndex = v; });
      put('on', k === this.i, (v) => c.toggleAttribute('data-on', v)); put('h', Math.abs(d) > 2.6, (v) => c.setAttribute('aria-hidden', v)); }); this.onMove?.(this.p, b); }
}
export { arc };
