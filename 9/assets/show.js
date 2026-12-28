// The menu as one long white shelf: the cups stand side by side, and the thread runs along its edge in the colour of the drink you have reached.
import { threadColor } from './shapes.js';
export default {
  cls: 'shelf9', room: () => '<i class="board"></i><i class="yarn"></i>',
  geo(g) { g.foot = Math.round(g.big ? 62 : 46); g.F = (g.h - g.foot) / .85; g.far = g.big ? 5 : 2.4; }, step: (g) => (g.big ? Math.min(g.W * .165, g.F * .66) : g.W * .5),
  layout(d, g) { const k = Math.min(1, Math.abs(d)), e = k * k * (3 - 2 * k); return { x: d * g.step + Math.sign(d) * e * g.step * .06, y: 0, s: 1 - .22 * e, r: 0, o: Math.max(0, Math.min(1, (g.big ? 4.6 : 2.2) - Math.abs(d))), z: 100 - Math.round(Math.abs(d) * 10) }; },
  fit(s) { s.el.style.setProperty('--st', s.g.step.toFixed(1) + 'px'); },
  /* the thread is one pattern a little wider than the screen; it moves by less than one cup */
  move(p, s) { const g = s.g, x = -(p * g.step) * (g.rtl ? -1 : 1); s.el.querySelector('.yarn').style.transform = `translate3d(${((x % g.step) + (g.W / 2 % g.step)).toFixed(1)}px,0,0)`; },
  change(i, s) { s.el.style.setProperty('--hc', threadColor(i)); },
};
