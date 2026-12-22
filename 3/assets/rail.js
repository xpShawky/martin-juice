// The row of drinks above the counter: the shared slider, with two differences that suit a shelf. On a computer the shelf is full
// from its first drink to its last (no half-empty shelf at the ends), and a tap on any visible cup takes that cup instead of moving the shelf.
import { Slider } from '../../shared/ui/slider.js';
export class Rail extends Slider {
  constructor(el, o) { let me = { slip: () => 0 }; const box = { step: 200, n: 1, w: 0, lead: 0, all: 1 }; super(el, { label: o.label, start: 0, onChange: o.onChange, step: () => box.step, layout: (d) => { const v = (d - (box.n - 1) / 2) * box.step - me.slip(), off = Math.abs(v) > box.w / 2 + box.step * .62; return { x: v, y: 0, s: 1, r: 0, o: off ? 0 : 1, z: 10 }; } });
    me = this; this.box = box; this.paint = o.paint; this.want = o.start || 0; addEventListener('pointerdown', () => { this.i0 = this.i; }, true); addEventListener('pointerup', (e) => { if (!el.isConnected || !el.contains(e.target)) return; this.tap = true; setTimeout(() => (this.tap = false), 0); }, true); }
  /** the row begins under the headline and ends at the other margin; between them it slips over */
  slip() { const m = Math.max(1, this.box.all - this.box.n); return this.box.lead * (1 - 2 * Math.max(0, Math.min(1, (this.p || 0) / m))); }
  size(step, n, w, lead = 0) { const all = this.el.querySelectorAll('[data-slide]').length; Object.assign(this.box, { step, n, w, lead, all }); this.all = all; this.set(Math.max(1, all - n + 1), Math.min(this.want ?? this.i, Math.max(0, all - n))); this.want = null; }
  may(s) { return this.box.n > 1 || [...this.el.querySelectorAll('[data-slide]')].indexOf(s) === (this.i0 ?? this.i); }
  go(i, thrown) { if (this.tap && !thrown && this.box?.n > 1) { this.to = this.i; this.wake(); return; } super.go(i, thrown); }
  draw() { super.draw(); if (!this.box?.w || !this.paint) return; const g = this.sign, seen = []; this.el.querySelectorAll('[data-slide]').forEach((el, k) => { const v = (k - this.p - (this.box.n - 1) / 2) * this.box.step - this.slip(), on = Math.abs(v) < this.box.w / 2 + this.box.step * .6, full = Math.abs(v) < this.box.w / 2 - this.box.step * .3; el.setAttribute('aria-hidden', full ? 'false' : 'true'); if (el.inert === full) el.inert = !full; if (on) seen.push({ el, k, x: this.box.w / 2 + v * g }); }); this.paint(seen); }
}
