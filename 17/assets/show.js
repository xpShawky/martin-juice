// The menu outdoors: the cups stand in a row in the snow (in the sand for the rest of the year), and the sky behind them goes on through the evening from group to group.
const SKY = { fresh: 0, shakes: 0, coffee: 3, family: 3, gelato: 4, season: 4 }, kind = () => document.documentElement.dataset.when || 'snow', at = (k) => new URL(`./img/wd-${kind()}-${k}-rest.webp`, import.meta.url).href;
export default {
  cls: 'outside', room: () => `${[0, 3, 4].map((k) => `<i data-sky="${k}"></i>`).join('')}${kind() === 'snow' ? '<b class="falls"></b>' : ''}`,
  geo(g) { g.foot = Math.round(g.h * (g.big ? .2 : .17)); g.F = (g.h - g.foot) / .92; g.far = g.big ? 5 : 2.4; }, step: (g) => (g.big ? Math.min(g.W * .16, g.F * .64) : g.W * .48),
  layout(d, g) { const k = Math.min(1, Math.abs(d)), e = k * k * (3 - 2 * k), a = Math.abs(d); return { x: d * g.step, y: -Math.min(2, a) * g.h * .012, s: 1 - .32 * e - .03 * Math.max(0, a - 1), r: 0, o: Math.max(0, Math.min(1, (g.big ? 4.4 : 2.3) - a)), z: 100 - Math.round(a * 10) }; },
  change(i, s) { const k = SKY[i.group] ?? 0; s.el.querySelectorAll('[data-sky]').forEach((e) => { const on = +e.dataset.sky === k; if (on && !e.style.backgroundImage) e.style.backgroundImage = `url(${at(e.dataset.sky)})`; e.classList.toggle('on', on); }); },
};
