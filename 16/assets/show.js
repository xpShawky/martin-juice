// The menu as a photographer's set: the row of cups stays, and with every group the room behind it changes its colour. The light of the same window falls on all of them.
const ROOMS = ['fresh', 'shakes', 'coffee', 'family', 'gelato', 'season'], at = (g) => new URL(`./img/room-${ROOMS.includes(g) ? g : 'fresh'}.webp`, import.meta.url).href;
export default {
  cls: 'rooms', room: (C) => C.groups().map((g) => `<i data-room="${g.id}"></i>`).join(''),
  geo(g) { g.foot = Math.round(g.h * .065); g.F = (g.h - g.foot) / .9; g.far = g.big ? 5 : 2.4; }, step: (g) => (g.big ? Math.min(g.W * .16, g.F * .62) : g.W * .48),
  layout(d, g) { const k = Math.min(1, Math.abs(d)), e = k * k * (3 - 2 * k); return { x: d * g.step + Math.sign(d) * e * g.step * .12, y: 0, s: 1 - .36 * e, r: 0, o: Math.max(0, Math.min(1, (g.big ? 4.4 : 2.3) - Math.abs(d))), z: 100 - Math.round(Math.abs(d) * 10) }; },
  change(i, s) { s.el.querySelectorAll('[data-room]').forEach((e) => { const on = e.dataset.room === i.group; if (on && !e.style.backgroundImage) e.style.backgroundImage = `url(${at(i.group)})`; e.classList.toggle('on', on); }); clearTimeout(this.t); this.t = setTimeout(() => s.el.querySelectorAll('[data-room]').forEach((e) => { e.style.backgroundImage ||= `url(${at(e.dataset.room)})`; }), 1200); },
  end() { clearTimeout(this.t); },
};
