// A row of things that is held, not played: it follows the finger 1:1, keeps the speed of the throw, settles on a spring and can be caught again at any moment.
// It goes round without an end. It knows nothing about pictures: draw(p, resting) places them. stop() takes every listener away.
const still = matchMedia('(prefers-reduced-motion:reduce)');
export const wrap = (x, n) => { x = ((x % n) + n) % n; return x > n / 2 ? x - n : x; };
export class Turn {
  constructor(el, { n, at = 0, sign, step, draw, change, tap, hold }) {
    Object.assign(this, { el, n, sign, step, draw, change, tap, i: at, p: at, to: at, v: 0, held: false, on: false, skip: 0 }); this.ac = new AbortController(); const o = { signal: this.ac.signal };
    let id = null, x0 = 0, p0 = 0, moved = 0, caught = false, trail = [], thrown = -1e9, down = null, given = null;
    el.addEventListener('pointerdown', (e) => { if (e.button || id !== null) return; hold?.(); id = e.pointerId; x0 = e.clientX; p0 = this.p; moved = 0; caught = this.on && Math.abs(this.to - this.p) > .12; trail = [[e.timeStamp, x0]]; this.held = true; this.calm = false; this.skip = 0; this.v = 0; this.wake(); }, o);
    addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); if (moved > 6 && !el.hasPointerCapture(id)) try { el.setPointerCapture(id); } catch {} trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift(); this.p = p0 - (dx / this.step()) * this.sign(); this.pick(Math.round(this.p)); this.wake(); }, o);
    const up = (e) => { if (e.pointerId !== id) return; id = null; this.held = false; const a = trail[0], b = trail.at(-1), v = b[0] > a[0] && e.timeStamp - b[0] < 80 ? (-(b[1] - a[1]) / (b[0] - a[0]) / this.step()) * this.sign() * 1000 : 0;
      if (moved < 7) { this.to = Math.round(this.p); this.pick(this.to); this.wake(); if (e.type === 'pointerup' && !caught) this.tap?.(e.clientX, e.clientY); return; }
      thrown = performance.now(); this.v = Math.max(-22, Math.min(22, v)); this.to = Math.round(this.p + Math.max(-2.4, Math.min(2.4, v * .16))); this.pick(this.to); this.wake(); };
    addEventListener('pointerup', up, o); addEventListener('pointercancel', up, o); el.addEventListener('dragstart', (e) => e.preventDefault(), o);
    // right after a throw a phone may take the first tap for "stop the fling" and send no click: if none follows a clean tap, the tap is given back once
    addEventListener('pointerdown', (e) => { given = null; down = e.pointerType === 'touch' && e.isPrimary && performance.now() - thrown < 1600 && !el.contains(e.target) ? { id: e.pointerId, el: e.target, x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, { capture: true, ...o });
    addEventListener('click', (e) => { if (down) down.done = true; if (given && e.isTrusted && performance.now() - given.t < 350 && given.el === e.target) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true, ...o });
    addEventListener('pointerup', (e) => { const q = down; if (!q || q.id !== e.pointerId || e.timeStamp - q.t > 500 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 9) return; setTimeout(() => { if (q.done || !q.el.isConnected) return; q.done = true; given = { el: q.el, t: performance.now() }; q.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: q.x, clientY: q.y, view: window })); }, 40); }, { capture: true, ...o });
    let wx = 0, wt = 0; el.addEventListener('wheel', (e) => { const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0; if (!dx) return; e.preventDefault(); hold?.(); if (e.timeStamp - wt > 180) wx = 0; wt = e.timeStamp; wx += dx; if (Math.abs(wx) > 46) { this.by(Math.sign(wx) * this.sign()); wx = 0; } }, { passive: false, ...o });
    el.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); hold?.(); this.by(k * this.sign()); } else if (e.key === 'Enter' && e.target === el) this.tap?.(); }, o);
  }
  /** the one in front has changed: said once, at the moment it passes the middle or is chosen */
  pick(x) { const k = ((x % this.n) + this.n) % this.n; if (k === this.i) return; this.i = k; try { if (this.held) navigator.vibrate?.(6); } catch {} this.change?.(k); }
  by(e, calm) { this.goto(Math.round(this.to) + e, calm); }
  /** a certain one, the short way round */
  go(k) { this.goto(Math.round(this.to) + wrap(k - Math.round(this.to), this.n)); }
  goto(x, calm) { this.calm = calm; this.to = x; this.pick(x); if (still.matches) { this.p = x; this.v = 0; return this.rest(); } const D = x - this.p; this.skip = Math.abs(D) > 5 ? Math.trunc(D) - Math.sign(D) * 4 : 0; this.from = this.p; this.wake(); }   // a far one: the middle of the way is left out at full speed
  rest() { const f = Math.floor(this.to / this.n) * this.n; this.p = this.to = this.to - f; this.v = 0; this.on = false; this.draw(this.p, true); }
  wake() { if (this.on) return; this.on = true; let t0 = 0; const f = (t) => { if (this.ac.signal.aborted) { this.on = false; return; } const dt = t0 ? Math.min(.032, (t - t0) / 1000) : .016; t0 = t;
      if (!this.held) { for (let q = 0; q < 2; q++) { this.v += ((this.to - this.p) * (this.calm ? 46 : 210) - this.v * (this.calm ? 12.8 : 27)) * dt / 2; this.p += this.v * dt / 2; } if (this.skip && Math.abs(this.p - this.from) > 1.3) { this.p += this.skip; this.skip = 0; } if (Math.abs(this.to - this.p) < .0012 && Math.abs(this.v) < .01) return this.rest(); }
      this.draw(this.p, false); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  stop() { this.ac.abort(); this.on = false; }
}
/** the button under the finger was drawn anew between press and release, so the browser sends no click for it: this gives the press to the new one, once */
export function owed(box, was) {
  const q = was.matches('[data-add]') ? '[data-add]' : was.dataset.size ? `[data-size="${was.dataset.size}"]` : 'h2 a', ac = new AbortController(), o = { capture: true, signal: ac.signal }, over = () => setTimeout(() => ac.abort(), 80);
  addEventListener('click', (e) => { if (e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); } }, o); addEventListener('pointerup', () => { box.querySelector(q)?.click(); over(); }, o); addEventListener('pointercancel', over, o);
}
