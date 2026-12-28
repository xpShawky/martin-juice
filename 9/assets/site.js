// 9. The Thread. One line leaves the cup and hands every part of the page to the next. The counter (../shared/counter) does the ordering; this file is the first page.
import { counter } from '../../shared/counter/counter.js';
import { SIGN } from './sign.js'; import { WORDS } from './words.js'; import { Hero } from './hero.js'; import { Road } from './road.js'; import { Order } from './tied.js';
const L = (n) => new URL(`./${n}`, import.meta.url).href;

/** which drinks stand on a shelf, the first ones on a telephone; the rest of the group is one tap away */
const FIRST = { shakes: ['milk-shake-banana-salted-caramel', 'iced-coffee-mocha-coconut-shake'], coffee: ['coffee-latte', 'iced-coffee-iced-caramel-macchiato'], family: ['family-juices-martin-blend', 'ramadan-hibiscus'], season: ['s-hot-chocolate', 's-choco-pom', 's-choco-berry'] };
const MOST = { shakes: 3, coffee: 4, family: 6, gelato: 2, season: 5 };
const goods = (C, id) => { const f = FIRST[id] || [], at = (i) => { const k = f.indexOf(i.id); return k < 0 ? 9 : k; }; return C.shop.in(id).sort((a, b) => at(a) - at(b)).slice(0, MOST[id]); };
const scene = (C, T, id) => { const l = goods(C, id), g = C.shop.groups.find((x) => x.id === id); if (!l.length) return ''; const more = `<a class="ct-link" href="#/menu/${id}">${T.see}</a>`; return `<section class="scene s-${id}" data-scene="${id}"><header class="hd"><h2>${C.esc(C.t(g.name))}</h2><p>${T[id]}</p>${C.shop.in(id).length > l.length ? more : ''}</header><div class="goods" style="--n:${l.length}">${l.map((i) => C.card(i, { px: 640 })).join('')}</div></section>`; };

/** the name written by the thread: the pen keeps one speed, so a letter takes as long as its line is long; the whole name in WRITE seconds */
const WRITE = 1.05, NS = 'http://www.w3.org/2000/svg';
const sign = () => { const e = document.createElementNS(NS, 'path'), l = SIGN.guides.map((d) => { e.setAttribute('d', d); return e.getTotalLength() || 1; }), all = l.reduce((x, y) => x + y, 0); let w = 0; const G = SIGN.guides.map((d, k) => { const t = (l[k] / all) * WRITE, p = `<path class="g" pathLength="1" style="--t:${(t * 1.12).toFixed(3)}s;--w:${w.toFixed(3)}s" d="${d}"/>`; w += t; return p; }).join('');
  return `<div class="sign" role="img" aria-label="Martin Juice"><svg viewBox="0 36 480 204"><mask id="sg" maskUnits="userSpaceOnUse" x="-10" y="20" width="500" height="240">${G}</mask><g mask="url(#sg)">${SIGN.ink.map((d) => `<path d="${d}"/>`).join('')}</g></svg></div>`; };

let hero = null, road = null, stop = null, order = null;
const home = {
  html(C) { const T = WORDS[C.shop.lang]; hero ??= new Hero(C);
    return `<div class="home"><svg class="thread back" aria-hidden="true"></svg>${hero.html(T)}
      ${Object.keys(MOST).map((id) => scene(C, T, id)).join('')}
      <section class="scene places" id="places"><div><header class="hd"><h2>${T.branches}</h2><p>${T.near}</p></header>${C.places()}</div><img class="room" src="${L('../../shared/making/place-3.webp')}" alt="${T.room}" width="720" height="1280" loading="lazy" decoding="async"></section>
      <section class="end">${sign()}<a class="hot" href="tel:${C.shop.hotline}" dir="ltr">${C.shop.hotline}</a></section><svg class="thread front" aria-hidden="true"></svg></div>`; },
  begin(el, { first, C }) {
    const root = el.firstElementChild, off = new AbortController(), on = (t, n, f) => t.addEventListener(n, f, { passive: true, signal: off.signal }); let W = innerWidth, H = innerHeight, tall = 0, tk = 0, late = 0;
    hero.begin(root, WORDS[C.shop.lang]); road = new Road(root, hero, C); if (first) hero.moment();
    const all = () => { hero.measure(); hero.slider.draw(); hero.live(); road.lay(); };
    on(window, 'scroll', () => { tk ||= requestAnimationFrame(() => { tk = 0; road?.follow(); }); });
    on(window, 'resize', () => { clearTimeout(late); late = setTimeout(() => { if (innerWidth === W && (!C.wide.matches || innerHeight === H)) return; W = innerWidth; H = innerHeight; all(); }, 140); });      // the address bar of a telephone coming and going is not a new screen
    document.fonts.ready.then(() => { if (!off.signal.aborted) all(); });
    const eye = new ResizeObserver(() => { const h = root.offsetHeight; if (!h || Math.abs(h - tall) < 2) return; tall = h; clearTimeout(late); late = setTimeout(() => road?.lay(), 60); }); eye.observe(root);
    stop = () => { off.abort(); eye.disconnect(); clearTimeout(late); cancelAnimationFrame(tk); }; },
  end() { stop?.(); road?.end(); hero?.end(); stop = road = null; },
};
await counter({ look: 'grid', show: () => import('./show.js'), logo: [L('logo.svg'), L('logo.svg')], over: true, title: (C) => WORDS[C.shop.lang].title, home,
  dress(C, { page }) { (order ??= new Order(C)).dress(page); if (page === 'home') hero?.tie(); }, added: (C, { item, size }) => order.added(item, size) });
