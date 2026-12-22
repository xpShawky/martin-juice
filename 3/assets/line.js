// Cups standing side by side on the counter. They are set down in a fifth of a second, move closer when a new one comes,
// become the larger or the smaller one in place, can be tapped open and pulled off. The scene draws the shadow of each from the same numbers.
import { RATIO } from './scene.js';
const still = matchMedia('(prefers-reduced-motion: reduce)'), out = (q) => 1 - Math.pow(1 - q, 3);
/** one cup becomes the other: the new one grows out of the old one from its foot, in a fifth of a second. k: height of the old one against the new one */
export function become(el, html, k) {
  el.querySelectorAll('.old').forEach((o) => o.remove()); const old = document.createElement('span'); old.className = 'old'; old.append(...el.childNodes); el.innerHTML = html; if (still.matches) return; el.append(old);
  const t = { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }; for (const m of el.children) if (m !== old) m.animate([{ transform: `scale(${k})`, opacity: .0 }, { opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], { ...t, fill: 'none' });
  old.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .4 }, { transform: `scale(${1 / k})`, opacity: 0 }], t).finished.then(() => old.remove(), () => {});
}
export class Line {
  /** o: { html(cup) -> inside of the button, label(cup), onTap(cup, el), onPull(cup), paint(), max } */
  constructor(el, o) { Object.assign(this, { el, o, m: new Map(), g: null }); el.addEventListener('pointerdown', (e) => this.down(e)); el.addEventListener('click', (e) => { const b = e.target.closest('.c'); if (!b || this.moved) { this.moved = false; return; } const u = this.m.get(b.dataset.id); if (u && !u.gone) o.onTap?.(u.c, b); }); el.addEventListener('dragstart', (e) => e.preventDefault()); }
  /** g: { x0, x1, y, w, gap } where the cups may stand, their foot, the width of a picture frame, the widest step */
  set(cups, g, { quiet = false } = {}) {
    this.g = g || this.g; if (!this.g) return; const { x0, x1, y, w } = this.g, now = performance.now(), n = cups.length, ww = n < 2 ? w : Math.max(w * .56, Math.min(w, (x1 - x0) / ((n - 1) * .67 + .70))), body = ww * .70, rtl = getComputedStyle(this.el).direction === 'rtl'; this.n = n;
    const room = x1 - x0 - body, step = n > 1 ? Math.min((this.g.gap ?? w * .82) * ww / w, room / (n - 1)) : 0, start = (x0 + x1) / 2 - (step * (n - 1)) / 2, keep = new Set();
    cups.forEach((c, i) => {
      const id = String(c.id); keep.add(id); let u = this.m.get(id); const k = rtl ? n - 1 - i : i, tx = this.g.lead ? (rtl ? x1 - body / 2 - step * i : x0 + body / 2 + step * i) : start + step * k, back = step < ww * .6 && i % 2, ty = y - (back ? Math.min(ww * .13, this.g.deep ?? 99) : 0), html = this.o.html(c), fresh = !u || u.gone;
      if (fresh) { u?.el.remove(); const b = document.createElement('button'); b.type = 'button'; b.className = 'c'; b.dataset.id = id; this.el.append(b); u = { el: b, x: tx, y: ty, lift: 0, a: 1, w: ww * (c.scale || 1) }; this.m.set(id, u); if (!quiet && !still.matches) { u.lift = w * .16; u.a = 0; } }
      u.c = c; u.gone = false; if (u.html !== html) { const was = u.pic; u.html = html; u.pic = this.o.pic?.(c); if (fresh || quiet || !was || was === u.pic) u.el.innerHTML = html; else become(u.el, html, this.o.tall(was) / this.o.tall(u.pic)); } u.el.setAttribute('aria-label', this.o.label(c)); u.el.style.zIndex = 20 + (back ? 0 : 20) + i;
      this.go(u, { x: tx, y: ty, lift: 0, a: 1, w: ww * (c.scale || 1) }, quiet ? 0 : 200, now); if (this.el.children[i] !== u.el) this.el.insertBefore(u.el, this.el.children[i] || null);
    });
    for (const [id, u] of this.m) if (!keep.has(id) && !u.gone) { u.gone = true; u.el.inert = true; if (quiet || still.matches) this.kill(id); else this.go(u, { x: u.x, y: u.y, lift: u.lift + w * .2, a: 0, w: u.w }, 140, now); }
    this.run();
  }
  kill(id) { const u = this.m.get(id); u?.el.remove(); this.m.delete(id); }
  go(u, to, ms, now = performance.now()) { u.from = { x: u.x, y: u.y, lift: u.lift, a: u.a, w: u.w }; u.to = to; u.t0 = now; u.ms = still.matches ? 0 : ms; if (!u.ms) Object.assign(u, to), (u.to = null); }
  run() { this.place(); if (this.on) return; this.on = true; const f = (t) => { let more = false; for (const [id, u] of this.m) { if (!u.to) { if (u.gone) this.kill(id); continue; } const q = Math.min(1, Math.max(0, (t - u.t0) / u.ms)), e = out(q); for (const k of ['x', 'y', 'lift', 'a', 'w']) u[k] = u.from[k] + (u.to[k] - u.from[k]) * e; if (q >= 1) { u.to = null; if (u.gone) this.kill(id); } else more = true; } this.place(); if (more) requestAnimationFrame(f); else this.on = false; }; requestAnimationFrame(f); }
  place() { for (const u of this.m.values()) { if (u.ew !== u.w) { u.ew = u.w; u.el.style.width = u.w.toFixed(1) + 'px'; } u.el.style.transform = `translate3d(${(u.x - u.w / 2).toFixed(2)}px,${(u.y - u.w * RATIO - u.lift).toFixed(2)}px,0)`; u.el.style.opacity = u.a.toFixed(3); } this.o.paint?.(); }
  units() { return [...this.m.values()]; }
  down(e) {
    const b = e.target.closest('.c'); this.moved = false; if (!b || e.button || this.held || !this.o.onPull) return; const u = this.m.get(b.dataset.id); if (!u || u.gone || u.c.offer) return; const x0 = e.clientX, y0 = e.clientY; let on = false; this.held = true;
    const move = (v) => { if (v.pointerId !== e.pointerId) return; const dx = v.clientX - x0, dy = v.clientY - y0; if (!on && Math.hypot(dx, dy) < 9) return; if (!on) { on = true; this.moved = true; try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('held'); u.to = null; u.hx = u.x; } u.x = u.hx + dx; u.lift = Math.max(-6, -dy); b.classList.toggle('off', u.lift > this.g.w * .42 || Math.abs(dx) > this.g.w * 1.6); this.place(); };
    const up = (v) => { if (v.pointerId !== e.pointerId) return; this.held = false; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!on) return; b.classList.remove('held'); setTimeout(() => (this.moved = false), 60); if (b.classList.contains('off') && v.type === 'pointerup') this.o.onPull(u.c); else { b.classList.remove('off'); this.go(u, { x: u.hx, y: u.y, lift: 0, a: 1, w: u.w }, 180); this.run(); } };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
}
