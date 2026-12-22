// A place where cups stand and a lamp can be held. It draws only while something moves: the lamp, its colour, or the cups.
//   new Scene(host, { compose(w, h, scene) -> { cups, floor, horizon, unit, rest, tint, soft }, bounds, onLamp })
import { light, tintOf } from './light.js';
export const still = matchMedia('(prefers-reduced-motion: reduce)');
const mix = (a, b, t) => a + (b - a) * t, soft = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export { mix, soft };

export class Scene {
  constructor(host, { compose, bounds = null, onLamp = null, hold = null, label = '' } = {}) {
    Object.assign(this, { host, compose, bounds, onLamp, held: false, x: null, y: null, vis: true, amp: 1, bulb: 0, slow: 0, q: 1, tint: null });
    this.c = document.createElement('canvas'); this.c.className = 'lamp'; this.c.setAttribute('aria-hidden', 'true'); host.prepend(this.c);
    const at = (e) => { const b = this.c.getBoundingClientRect(); this.point(e.clientX - b.left, e.clientY - b.top); };
    // a mouse holds the lamp simply by being there; a finger holds it where the cup is (hold)
    this.on('pointermove', host, (e) => { if (e.pointerType !== 'touch') at(e); }); this.on('pointerleave', host, (e) => { if (e.pointerType !== 'touch') this.rest(); });
    if (hold) { let id = null, x0 = 0, y0 = 0, moved = false; hold.dataset.hold = ''; this.on('pointerdown', hold, (e) => { if (e.pointerType !== 'touch') return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; moved = false; at(e); });
      this.on('pointermove', hold, (e) => { if (e.pointerId !== id) return; if (Math.hypot(e.clientX - x0, e.clientY - y0) > 7) moved = true; at(e); }); const up = (e) => { if (e.pointerId !== id) return; id = null; this.rest(true); }; this.on('pointerup', hold, up); this.on('pointercancel', hold, up); this.on('click', hold, (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); }
    this.ro = new ResizeObserver(() => { if (this.x !== null && !this.held) this.x = null; this.kick(); }); this.ro.observe(this.c);
    this.io = new IntersectionObserver(([e]) => { this.vis = e.isIntersecting; if (this.vis) this.kick(); }); this.io.observe(this.c); this.on('relight', window, () => this.kick());
  }
  on(t, el, f, o) { (this.offs ??= []).push([el, t, f, o]); el.addEventListener(t, f, o); }
  gone() { this.dead = true; this.ro.disconnect(); this.io.disconnect(); for (const [el, t, f, o] of this.offs) el.removeEventListener(t, f, o); }
  point(x, y) { if (this.travel) this.finish(); this.held = true; this.tx = x; this.ty = y; this.kick(); }
  /** the lamp goes back to the best place; slowly after a finger */
  rest(slow) { this.held = false; this.lazy = !!slow; this.kick(); }
  /** the answer to a tap: the lamp leans to that cup and is a little brighter for a moment */
  answer(x, y) { if (still.matches) return; this.amp = 1.45; if (x != null && !this.held) { this.x = mix(this.x ?? x, x, .5); this.y = mix(this.y ?? y, y, .5); } this.kick(); }
  /** the one moment: path(t) gives the lamp from 0 to 1 */
  run(path, ms = 1600) { return new Promise((ok) => { if (still.matches) return ok(); this.travel = { path, ms, t0: 0, ok }; this.t = 0; this.kick(); }); }
  finish() { const t = this.travel; this.travel = null; this.t = undefined; this.kick(); t?.ok(); }
  kick() { if (this.raf || this.dead) return; this.last = 0; this.raf = requestAnimationFrame((t) => this.frame(t)); }
  frame(now) {
    this.raf = 0; if (this.dead || !this.vis || !this.c.clientWidth) return; const w = this.c.clientWidth, h = this.c.clientHeight, dt = this.last ? Math.min(.05, (now - this.last) / 1000) : .016; let more = false;
    if (this.last) { const ms = now - this.last; this.slow = mix(this.slow, ms > 26 ? 1 : 0, .12); if (this.slow > .6 && this.q > .5) { this.q *= .75; this.slow = 0; } } this.last = now;
    if (this.travel) { const T = this.travel; if (!T.t0) T.t0 = now; this.t = Math.min(1, (now - T.t0) / T.ms); more = true; }
    const s = this.compose(w, h, this), want = tintOf(s.group); this.tint ??= [...want]; let on = s.on ?? 1;
    for (let i = 0; i < 3; i++) { const d = want[i] - this.tint[i]; if (Math.abs(d) > .004) { this.tint[i] += d * (1 - Math.exp(-dt * 14)); more = true; } else this.tint[i] = want[i]; }
    if (this.travel) { const p = this.travel.path(this.t, s, w, h); this.x = p.x; this.y = p.y; on = p.on; }
    else { let gx = this.held ? this.tx : s.rest.x, gy = this.held ? this.ty : s.rest.y; const b = this.bounds?.(w, h); if (b) { gx = Math.max(b[0], Math.min(b[2], gx)); gy = Math.max(b[1], Math.min(b[3], gy)); }
      if (this.x === null || still.matches) { this.x = gx; this.y = gy; } const k = 1 - Math.exp(-dt * (this.held ? 13 : this.lazy ? 3.2 : 6)); this.x += (gx - this.x) * k; this.y += (gy - this.y) * k; if (Math.hypot(gx - this.x, gy - this.y) > .3) more = true; else { this.x = gx; this.y = gy; } }
    if (this.amp > 1.004) { this.amp = 1 + (this.amp - 1) * Math.exp(-dt * 13); more = true; } else this.amp = 1;
    // the bare point of the lamp is seen only while somebody holds it, or on its first way through the room
    const seen = this.held || this.travel ? 1 : 0; if (this.travel || still.matches || Math.abs(seen - this.bulb) < .02) this.bulb = seen; else { this.bulb += (seen - this.bulb) * (1 - Math.exp(-dt * 9)); more = true; }
    const big = Math.min(1, Math.sqrt(3.4e6 / (w * h * Math.min(2, devicePixelRatio) ** 2)));
    light(this.c, { ...s, bulb: this.bulb, sharp: big * (more ? this.q : 1), lamp: { x: this.x, y: this.y, on: on * this.amp, tint: this.tint } }); this.onLamp?.(this.x, this.y, s, w, h);
    if (this.travel && this.t >= 1) this.finish(); if (more || s.more) { this.raf = requestAnimationFrame((t) => this.frame(t)); } else if (this.q < 1 && big) { light(this.c, { ...s, bulb: this.bulb, sharp: big, lamp: { x: this.x, y: this.y, on, tint: this.tint } }); }
  }
}
