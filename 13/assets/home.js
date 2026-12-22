import { shop } from '../../shared/shop.js'; import { T } from './words.js';
import { $, $$, ask, cup, esc, films, from, money, shine, st } from './parts.js';
/* The cup never leaves the middle and the wall stays white. Each world is an ordinary stretch of page that clips one fixed picture, so at
   the edge between two worlds the drink, its light on the wall and its name change exactly as fast as the scroll. Nothing plays. */
const FIRST = 'fresh-juices-mango', ACTS = [['fresh-juices-strawberry', 'strawberry'], ['iced-coffee-iced-caramel-macchiato', 'macchiato'], ['s-hot-chocolate', 'choco']];
const BIG = '(min-width:900px) 48vh, 60vw';
const world = (it, key) => { const n = esc(shop.t(it.name)), z = it.sizes[0]; return `<section class="world" data-act="${key}"><div class="fix"><div class="ground"></div>
  <a class="pin" href="#/drink/${it.id}" data-go="${it.id}" aria-label="${n}" tabindex="-1">${cup(it, z?.id, { px: 640, sizes: '(min-width:900px) 48vh, 200px', handId: it.id, eager: 'low', light: shine(it), full: true })}</a>
  <div class="say"><div class="w-name"><h2 data-l="${n.length > 14 ? 'l' : n.length > 9 ? 'm' : 's'}"><a href="#/drink/${it.id}" data-go="${it.id}">${n}</a></h2><p>${esc(T(key))}</p></div>
  <div class="w-buy">${z ? money(z.price) + st(it, z) : ask()}</div></div></div></section>`; };
/* six cups on one counter, one for each part of the menu */
const FACE = { fresh: 'fresh-juices-orange', shakes: 'iced-coffee-mocha-coconut-shake', coffee: 'coffee-latte', family: 'ramadan-hibiscus', gelato: 'coffee-affogato', season: 's-choco-berry' };
const face = (g) => { const l = shop.in(g.id); return l.find((i) => i.id === FACE[g.id]) || l[0]; };
const group = (g) => { const i = face(g); if (!i) return ''; const p = from(shop.in(g.id)); return `<a class="card" href="#/menu/${g.id}"><span class="card-pic">${cup(i, i.sizes[0]?.id, { px: 640, sizes: '(min-width:900px) 220px, 46vw', full: true })}</span><h3>${esc(shop.t(g.name))}</h3><p>${esc(p ? T('from', p) : T('season'))}</p></a>`; };
const story = () => { const it = shop.item('coffee-latte'); return it ? `<section class="made wrap"><div class="made-top"><h2>${esc(T('latte'))}</h2><a class="word" href="#/drink/${it.id}" data-go="${it.id}">${esc(T('latteGo'))}</a></div>${films(it.id)}</section>` : ''; };
export const home = (v) => { const last = shop.last, m = shop.item(FIRST) || shop.items[0];
  v.innerHTML = `<div class="worlds"><section class="world hero"><div class="fix"><div class="ground"></div>
    <a class="pin" href="#/drink/${m.id}" data-go="${m.id}" aria-label="${esc(shop.t(m.name))}">${cup(m, null, { px: 640, sizes: BIG, eager: true, cls: 'first', handId: m.id, light: '#FF9E08' })}</a>
    <div class="say"><h1><span>${esc(T('h1a'))}</span> <span>${esc(T('h1b'))}</span></h1>
    <div class="say-go"><p>${esc(T('lead'))}</p><div class="cta"><a class="btn" href="#/menu">${esc(T('now'))}</a>${last ? `<button type="button" class="word" data-usual>${esc(T('usual'))} <b>${shop.money(last.total)}</b></button>` : `<a class="word" href="#/branches">${esc(shop.w('branches'))}</a>`}</div></div></div></div></section>
    ${ACTS.map(([id, k]) => { const it = shop.item(id); return it ? world(it, k) : ''; }).join('')}</div>
  <section class="store"><div class="wrap"><h2>${esc(T('pick'))}</h2></div><div class="grid" data-n="${shop.groups.length}">${shop.groups.map(group).join('')}</div></section>
  ${story()}
  ${places()}`; };
export const places = (h = 2) => `<section class="where wrap"><div class="room">${films('place')}</div><div class="w-in"><h${h}>${esc(T('where'))}</h${h}><a class="num" href="tel:${shop.hotline}" aria-label="${esc(T('call'))}">${shop.hotline}</a><ul>${shop.branches.map((b) => { const on = shop.me.branch === b.id; return `<li><h3>${esc(shop.t(b.name))}</h3><p>${shop.t(b.address) ? esc(shop.t(b.address)) : `<a href="tel:${shop.hotline}">${esc(T('bAsk'))}</a>`}</p><button type="button" class="word" data-branch="${b.id}" aria-pressed="${on}">${esc(T(on ? 'chosen' : 'pickHere'))}</button></li>`; }).join('')}</ul></div></section>`;

/* the one moment: on the first visit the cup stands in half light, a softbox passes over the plastic once, and the juice lights the floor */
const still = matchMedia('(prefers-reduced-motion: reduce)');
export function light() { const c = $('.hero .first'); if (!c) return; let seen = true; try { seen = localStorage.getItem('mj.lit'); localStorage.setItem('mj.lit', '1'); } catch {} if (seen || still.matches || scrollY > 40 || !c.animate) return;
  const src = c.querySelector('img').currentSrc || c.querySelector('img').src, fix = c.closest('.fix'), T0 = 1900;
  const dusk = document.createElement('i'); dusk.className = 'dusk'; fix.insertBefore(dusk, fix.children[1]);
  const o = document.createElement('span'); o.className = 'lit'; o.style.setProperty('--cup', `url("${shop.img(shop.item(FIRST) || shop.items[0], null, 320)}")`); o.innerHTML = `<i class="dim"></i><img class="glow" src="${src}" alt=""><i class="sweep"><b></b></i>`; c.append(o);
  const run = (e, k, x = {}) => e.animate(k, { duration: T0, easing: 'linear', fill: 'both', ...x });
  // the reflection of a softbox on a cylinder: it moves with the sine of the angle and is thin at the edges
  const N = 24, way = shop.dir === 'rtl' ? -1 : 1, band = Array.from({ length: N + 1 }, (_, k) => { const t = k / N, e = t * t * (3 - 2 * t), a = (-86 + 172 * e) * Math.PI / 180; return { transform: `translate3d(${(way * Math.sin(a) * 124).toFixed(2)}%,0,0) scaleX(${Math.max(.06, Math.cos(a)).toFixed(3)})`, opacity: Math.min(1, Math.cos(a) * 2.2).toFixed(3) }; });
  const all = [run(dusk, [{ opacity: 1 }, { opacity: 1, offset: .12 }, { opacity: 0, offset: .82 }, { opacity: 0 }]), run(o.children[0], [{ opacity: 1 }, { opacity: 1, offset: .12 }, { opacity: 0, offset: .72 }, { opacity: 0 }]), run(o.children[1], [{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .72 }, { opacity: 0 }]), run(o.querySelector('b'), band), run(c.querySelector('.wall'), [{ opacity: 0, translate: `${-7 * way}% 0` }, { opacity: 0, translate: `${-7 * way}% 0`, offset: .26 }, { opacity: 1, translate: '0 0', offset: .9, easing: 'ease-out' }, { opacity: 1, translate: '0 0' }], { fill: 'backwards' })];
  Promise.allSettled(all.map((a) => a.finished)).then(() => { o.remove(); dusk.remove(); }); }
/* the header lies on the wall while a world stands behind it; a keyboard user who tabs into a hidden world is brought to it */
export function ink() { const w = $$('.world'); if (w.length) $('#head').dataset.on = w.at(-1).getBoundingClientRect().bottom > 28 ? 'clear' : 'solid'; }
addEventListener('focusin', (e) => { const s = e.target.closest?.('.world'); if (!s || !e.target.matches(':focus-visible')) return; const r = s.getBoundingClientRect(); if (r.top > innerHeight * .25 || r.bottom < innerHeight * .75) scrollTo(0, scrollY + r.top + 1); });
