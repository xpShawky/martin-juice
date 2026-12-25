// 9. The Thread. One line leaves the cup and hands every part of the page to the next. The counter (../shared/counter) does the ordering; this file is the first page.
import { counter } from '../../shared/counter/counter.js'; import { Row } from '../../shared/ui/reels.js';
import { WORDS } from './words.js'; import { Hero } from './hero.js'; import { Road } from './road.js';
const L = (n) => new URL(`./${n}`, import.meta.url).href;
const FILM = (big) => L(`film/coffee${big ? '' : '-p'}.mp4`);      // wide for computers, 4:5 for phones

/** which drinks stand on a shelf, the first ones on a telephone; the rest of the group is one tap away */
const FIRST = { shakes: ['milk-shake-banana-salted-caramel', 'iced-coffee-mocha-coconut-shake'], coffee: ['coffee-latte', 'iced-coffee-iced-caramel-macchiato'], family: ['family-juices-martin-blend', 'ramadan-hibiscus'], season: ['s-hot-chocolate', 's-choco-pom', 's-choco-berry'] };
const MOST = { shakes: 3, coffee: 4, family: 6, gelato: 2, season: 5 };
const goods = (C, id) => { const f = FIRST[id] || [], at = (i) => { const k = f.indexOf(i.id); return k < 0 ? 9 : k; }; return C.shop.in(id).sort((a, b) => at(a) - at(b)).slice(0, MOST[id]); };
const film = (C) => `<div class="reel"><picture><source media="(max-width:599px)" srcset="${L('film/coffee-p.webp')}"><img src="${L('film/coffee.webp')}" alt="" loading="lazy" decoding="async"></picture><button type="button" class="ct-round" aria-label="${C.w('pause')}">${C.ico.pause}${C.ico.play}</button></div>`;
const scene = (C, T, id) => { const l = goods(C, id), g = C.shop.groups.find((x) => x.id === id); if (!l.length) return ''; const more = `<a class="ct-link" href="#/menu/${id}">${T.see}</a>`; return `<section class="scene s-${id}" data-scene="${id}"><header class="hd"><h2>${C.esc(C.t(g.name))}</h2><p>${T[id]}</p>${more}</header>${id === 'coffee' ? film(C) : ''}<div class="goods" style="--n:${l.length}">${l.map((i) => C.card(i)).join('')}</div></section>`; };

let hero = null, road = null, row = null, stop = null;
const home = {
  html(C) { const T = WORDS[C.shop.lang]; hero ??= new Hero(C);
    return `<div class="home"><svg class="thread back" aria-hidden="true"></svg>${hero.html(T)}
      <section class="scene s-all" data-scene="all"><header class="hd"><h2>${T.groups}</h2></header>${C.cats()}</section>
      ${Object.keys(MOST).map((id) => scene(C, T, id)).join('')}
      <section class="scene places" id="places"><div><header class="hd"><h2>${T.branches}</h2></header>${C.places()}</div><img class="room" src="${L('../../shared/making/place-3.webp')}" alt="${T.room}" width="720" height="1280" loading="lazy" decoding="async"></section>
      <section class="scene close"><h2>${T.made}</h2><p>${T.fruit}</p>${C.cta()}</section><svg class="thread front" aria-hidden="true"></svg></div>`; },
  begin(el, { first, C }) {
    const root = el.firstElementChild, off = new AbortController(), on = (t, n, f) => t.addEventListener(n, f, { passive: true, signal: off.signal }); let W = innerWidth, H = innerHeight, tall = 0, tk = 0, late = 0;
    hero.begin(root, WORDS[C.shop.lang]); road = new Road(root, hero, C); if (first) hero.moment();
    const all = () => { hero.measure(); hero.slider.draw(); hero.live(); road.lay(); };
    on(window, 'scroll', () => { tk ||= requestAnimationFrame(() => { tk = 0; road?.follow(); }); });
    on(window, 'resize', () => { clearTimeout(late); late = setTimeout(() => { if (innerWidth === W && (!C.wide.matches || innerHeight === H)) return; W = innerWidth; H = innerHeight; all(); }, 140); });      // the address bar of a telephone coming and going is not a new screen
    document.fonts.ready.then(() => { if (!off.signal.aborted) all(); });
    const eye = new ResizeObserver(() => { const h = root.offsetHeight; if (!h || Math.abs(h - tall) < 2) return; tall = h; clearTimeout(late); late = setTimeout(() => road?.lay(), 60); }); eye.observe(root);
    const box = root.querySelector('.reel'); if (box) { row = new Row(box, [{ el: box, src: FILM(innerWidth >= 600) }]); on(box, 'click', () => { row.toggle(0); box.lastElementChild.focus?.({ preventScroll: true }); }); }
    stop = () => { off.abort(); eye.disconnect(); clearTimeout(late); cancelAnimationFrame(tk); }; },
  end() { stop?.(); row?.end(); road?.end(); hero?.end(); stop = row = road = null; },
};
await counter({ look: 'grid', logo: [L('logo-w.svg'), L('logo.svg')], over: true, title: (C) => WORDS[C.shop.lang].title, home });
