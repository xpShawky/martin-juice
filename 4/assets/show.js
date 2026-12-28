// The menu as the wheel it used to be: every drink stands on one great disc of light and leans with it; the marks on its rim turn along.
const deg = 180 / Math.PI, soft = (k) => k * k * (3 - 2 * k), TICKS = 9;
export default {
  cls: 'wheel', room: () => '<i class="glow"></i><i class="disc"></i><svg class="tick"><path/></svg>',
  geo(g) { g.R = g.big ? Math.min(g.W * .6, 1150) : g.W * 1.16; g.foot = Math.round(g.h * (g.big ? .16 : .13)); g.F = (g.h - g.foot) / .83; g.a = (g.big ? 14.5 : 26) / deg; g.far = g.big ? 5 : 2.4; g.css = { '--R': g.R.toFixed(0) + 'px' }; },
  step: (g) => Math.sin(g.a) * g.R,
  layout(d, g) { const a = d * g.a, k = Math.min(1, Math.abs(d)); return { x: Math.sin(a) * g.R, y: (1 - Math.cos(a)) * g.R, s: 1 - .38 * soft(k), r: a * deg * .9, o: Math.max(0, Math.min(1, (g.big ? 5 : 2.6) - Math.abs(d))), z: 100 - Math.round(Math.abs(d) * 10) }; },
  /* the marks: one strip a little wider than the screen, turned by less than one mark */
  fit(s) { const g = s.g, svg = s.el.querySelector('.tick'), m = g.a / TICKS, e = Math.ceil(Math.asin(Math.min(.95, g.W * .54 / g.R)) / m) + 1; let d = ''; for (let k = -e; k <= e; k++) { const f = k * m, p = (r) => `${(g.W / 2 + Math.sin(f) * r).toFixed(1)},${(g.R - Math.cos(f) * r).toFixed(1)}`; d += `M${p(g.R - 9)}L${p(g.R - (g.big ? 19 : 16))}`; } svg.firstChild.setAttribute('d', d); svg.style.transformOrigin = `50% ${g.R}px`; this.m = m; this.a = g.a; },
  move(p, s) { const t = -p * this.a * (s.g.rtl ? -1 : 1); s.el.querySelector('.tick').style.transform = `rotate(${((t % this.m) * deg).toFixed(3)}deg)`; },
};
