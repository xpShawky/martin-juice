// The menu as one long black mirror: the cup in the middle has the lamp, the others wait in the half light, and under them all drinks lie as one strip of their colours.
const css = (c) => `rgb(${(c || [.7, .6, .5]).map((v) => Math.round(v * 255)).join(' ')})`;
export default {
  cls: 'mirror', room: () => '<i class="lamp"></i><i class="line"></i>',
  geo(g) { g.foot = Math.round(g.h * .2); g.F = (g.h - g.foot) / .84; g.far = g.big ? 5 : 2.4; }, step: (g) => (g.big ? Math.min(g.W * .14, g.F * .6) : g.W * .47),
  foot: (C, s) => { let was = ''; return `<div class="bars" role="group" aria-label="${C.w('menu')}">${C.groups().flatMap((g) => g.items.filter((i) => !i.plain || i.photo)).map((i) => { const b = `<button type="button" data-to="${i.id}" class="${was && was !== i.group ? 'gap' : ''}" style="--c:${css(i.sizes[0]?.color || i.color)}" aria-label="${C.name(i)}"><i></i></button>`; was = i.group; return b; }).join('')}</div>`; },
  change(i, s) { s.el.querySelectorAll('.bars button').forEach((b) => b.toggleAttribute('data-on', b.dataset.to === i.id)); },
};
