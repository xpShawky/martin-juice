// The third way to see the menu: a stage. The drinks with a photograph stand in one row that is turned by the finger, the arrows or the keys; the one in the middle can be ordered at once,
// with its sizes and the same button as everywhere. How the row bends and what stands behind it belongs to the design: assets/show.js of a site gives
//   { cls, room: (C) => '…', geo(g), step(g), layout(d, g), begin(show), move(p, show), change(item, show), end(), foot: (C, show) => '…' }
// geo may change g before it is used: W, h (the stage), F (height of a photograph's frame; a cup fills about two thirds of it), foot (the floor, from below), big, rtl.
import { shop } from '../shop.js'; import { Slider } from '../ui/slider.js'; import { $, $$, esc, w, t, name, ico, cup, buy, sizeOf, fill } from './parts.js';
const still = matchMedia('(prefers-reduced-motion:reduce)'); let stood = null;
const soft = (k) => k * k * (3 - 2 * k);
/** a plain row, the middle one larger; what a design does not say is taken from here */
const ROW = { cls: 'row', room: () => '', step: (g) => (g.big ? Math.min(g.W * .17, g.F * .62) : g.W * .5), layout: (d, g) => { const k = Math.min(1, Math.abs(d)); return { x: d * g.step, y: 0, s: 1 - .34 * soft(k), r: 0, o: Math.max(0, Math.min(1, (g.big ? 4.4 : 2.4) - Math.abs(d))), z: 100 - Math.round(Math.abs(d) * 10) }; } };
export const frame = (all) => `<div class="ct-turn"></div><div class="ct-front"><button type="button" class="ct-round" data-turn="-1" aria-label="${w('prev')}">${ico.prev}</button><div class="ct-mid"><h2 aria-live="polite"></h2><div class="b"></div></div><button type="button" class="ct-round" data-turn="1" aria-label="${w('next')}">${ico.next}</button></div><p class="ct-of"><span dir="ltr"></span><button type="button" class="ct-link" data-view="grid">${w('showAll')} (${all})</button></p>`, SHY = .8;      // how much of its frame a cup in the middle may fill: bottles and large cups stand a little back, the order of the sizes stays
export class Show {
  /** el: the empty stage; o.id: the drink or the group to begin with; o.onGroup(id): the row has come to another group */
  constructor(el, C, skin, o = {}) {
    Object.assign(this, { el, C, o, skin: { ...ROW, ...skin } }); el.classList.add('s-' + this.skin.cls); el.innerHTML = `<div class="ct-room" aria-hidden="true">${this.skin.room(C) || ''}</div>${frame(shop.every.length)}`; $('.ct-of', el).insertAdjacentHTML('beforebegin', this.skin.foot?.(C, this) || '');
    this.turn = $('.ct-turn', el); this.mid = $('.ct-mid', el); this.all = C.groups().flatMap((g) => g.items.filter((i) => !i.plain || i.photo)); this.ac = new AbortController(); const on = { signal: this.ac.signal };
    const k = this.all.findIndex((i) => i.id === o.id), g = this.all.findIndex((i) => i.group === o.id), was = this.all.findIndex((i) => i.id === stood); this.list(this.all, k >= 0 ? k : g >= 0 ? g : was >= 0 ? was : 0, true);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-turn]'), j = e.target.closest('[data-to]'); if (b) this.s.go(this.s.to + Number(b.dataset.turn)); if (j) this.to(j.dataset.to); }, on);
    let W = innerWidth, H = innerHeight; addEventListener('resize', () => { if (innerWidth === W && (!C.wide.matches || innerHeight === H)) return; W = innerWidth; H = innerHeight; this.measure(); this.s.draw(); }, on); this.skin.begin?.(this); this.s.draw(); }
  /** which drinks stand in the row: all of them, or the few a design puts together */
  list(items, at = 0, first) {
    this.items = items; this.loop = items.length > (this.C.wide.matches ? 9 : 5); this.turn.innerHTML = items.map((i) => `<div data-slide data-id="${i.id}" role="button" aria-label="${name(i)}"></div>`).join(''); this.els = $$('[data-slide]', this.turn); this.measure(); this.i = -1;
    if (!this.s) this.s = new Slider(this.turn, { start: at, loop: this.loop, count: items.length, layout: (d) => this.skin.layout(d, this.g), step: () => this.g.step, onChange: (k) => this.now(k), onMove: (p) => { this.wake(p); this.skin.move?.(p, this); }, onTap: () => this.C.go('drink/' + this.item.id), label: w('menu') }); else { this.s.loop = this.loop; this.s.set(items.length, at); }
    this.now(at); if (!still.matches && items.length > 1) { this.s.p = at + (at > 0 || this.loop ? -1.3 : 1.3); this.s.to = at; this.s.v = 0; this.s.wake(); } if (!first) this.s.draw(); }
  /** how far a drink stands from the middle; the row is round where there are enough of them */
  off(k, p) { const n = this.items.length; let d = k - p; if (this.loop) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; } return d; }
  get item() { return this.items[Math.max(0, this.i)]; }
  /** only the cups that can be seen, and the next one on each side, are fetched */
  wake(p) { let fresh = false; const far = this.g?.far ?? (this.g?.big ? 5 : 2.6); this.els.forEach((e, k) => { if (!e.firstChild && Math.abs(this.off(k, p)) <= far) { const i = this.items[k]; e.style.setProperty('--k', Math.min(1, SHY * fill(i)).toFixed(3)); e.innerHTML = cup(i, sizeOf(i)?.id, { px: 640, lazy: false }); fresh = true; } }); if (fresh) this.C.dress(); }
  measure() {
    const top = this.turn.getBoundingClientRect().top + scrollY, big = this.C.wide.matches, W = this.el.clientWidth, vh = innerHeight, below = big ? 158 : 64 + 168, h = Math.round(Math.max(big ? 340 : 262, Math.min(big ? 680 : 520, vh - Math.min(top, big ? 260 : 190) - below))), g = this.g = { W, h, big, rtl: shop.dir === 'rtl', foot: Math.round(h * .1), F: h / .92, n: this.items?.length || 0 };
    this.skin.geo?.(g); g.step = this.skin.step(g); for (const [k, v] of Object.entries(g.css || {})) this.el.style.setProperty(k, v); this.el.style.setProperty('--h', g.h.toFixed(0) + 'px'); this.el.style.setProperty('--F', g.F.toFixed(1) + 'px'); this.el.style.setProperty('--foot', g.foot.toFixed(1) + 'px'); this.skin.fit?.(this); }
  now(k) {
    if (k === this.i) return; this.i = k; const i = this.items[k]; stood = i.id; $('h2', this.mid).innerHTML = `<a href="#/drink/${i.id}">${name(i)}</a>${shop.lang === 'ar' && i.name.en ? `<small lang="en" dir="ltr">${esc(i.name.en)}</small>` : ''}`; $('.b', this.mid).innerHTML = buy(i); $('.ct-of span', this.el).textContent = `${k + 1} / ${this.items.length}`; $$('[data-turn]', this.el).forEach((b) => b.setAttribute('aria-disabled', !this.loop && (b.dataset.turn < 0 ? k === 0 : k === this.items.length - 1)));
    if (this.items === this.all) this.o.onGroup?.(i.group); this.skin.change?.(i, this); }
  /** to a drink, or to the first of a group */
  to(id) { if (this.items !== this.all && !this.items.some((i) => i.id === id)) this.list(this.all, Math.max(0, this.all.findIndex((i) => i.id === id || i.group === id))); const k = this.items.findIndex((i) => i.id === id), g = k >= 0 ? k : this.items.findIndex((i) => i.group === id); if (g < 0) return; const d = this.off(g, this.s.p); if (Math.abs(d) > 4 && !still.matches) this.s.p = g - Math.sign(d) * 2.2; this.s.go(g); this.now(g); }
  end() { this.ac.abort(); this.s?.ro?.disconnect(); this.skin.end?.(this); }
}
