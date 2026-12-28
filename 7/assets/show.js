// The menu as a portrait in the studio: one drink stands in front, its relatives stand behind it on the same grey floor. The fruit under it calls the family of a taste together.
import { tastes, of } from './layers.js';
const mix = (a, b, t) => a + (b - a) * t, soft = (k) => k * k * (3 - 2 * k);
export default {
  cls: 'studio7', room: () => '',
  geo(g) { g.h = Math.max(g.big ? 330 : 246, g.h - (g.big ? 96 : 84)); g.foot = Math.round(g.h * (g.big ? .17 : .16)); g.F = (g.h - g.foot) / .88; g.far = g.big ? 4 : 3; const W = g.W; g.P = g.big ? [[0, 0, 1], [Math.min(W * .19, g.F * .62), .085, .72], [Math.min(W * .33, g.F * 1.06), .15, .58], [Math.min(W * .44, g.F * 1.42), .185, .5], [Math.min(W * .56, g.F * 1.8), .2, .46]] : [[0, 0, 1], [W * .335, .1, .64], [W * .5, .165, .5], [W * .66, .19, .44]]; },
  step: (g) => (g.big ? g.P[1][0] : g.W * .42),
  layout(d, g) { const P = g.P, k = Math.min(P.length - 1, Math.abs(d)), i = Math.min(P.length - 2, Math.floor(k)), t = soft(k - i), a = P[i], b = P[i + 1]; return { x: Math.sign(d) * mix(a[0], b[0], t), y: -mix(a[1], b[1], t) * g.h, s: mix(a[2], b[2], t), r: 0, o: Math.max(0, Math.min(1, P.length - .9 - Math.abs(d))), z: 100 - Math.round(Math.abs(d) * 10) }; },
  foot: (C) => tastes(C),
  begin(s) { const C = s.C, row = s.el.querySelector('.tastes'), mark = (id) => row.querySelectorAll('[data-taste]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.taste === id))); this.mark = mark;
    row.addEventListener('click', (e) => { const b = e.target.closest('[data-taste]'); if (!b) return; const on = b.getAttribute('aria-pressed') === 'true', l = on ? s.all : of(C, b.dataset.taste).filter((i) => !i.plain || i.photo); mark(on ? '' : b.dataset.taste); s.list(l, on ? Math.max(0, s.all.indexOf(s.item)) : Math.floor((l.length - 1) / 2)); }); },
  change(i, s) { if (s.items === s.all) this.mark?.(''); },
};
