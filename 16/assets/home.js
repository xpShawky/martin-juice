import { WORDS } from './words.js';
/* The first page of a brand: one cream ground from the header to the branches, the real cups on one line, the film as the only dark piece. A large row to buy from, then a
   smaller one that slides, then a quiet line of bottles: size and distance make the rhythm, never a colour. Nothing moves but the first picture, which settles once, and the film. */
const at = (n) => new URL(`./${n}`, import.meta.url).href, $ = (q, e = document) => e.querySelector(q);
const FIRST = ['L_strawberry', 'r_macchiato', 'g_softlotus'], JUICE = ['fresh-juices-mango', 'fresh-juices-orange', 'fresh-juices-strawberry', 'fresh-juices-kiwi', 'fresh-juices-red-apple-pure'], COFFEE = ['coffee-latte', 'iced-coffee-iced-caramel-macchiato', 'boba-coffee-iced-latte', 'boba-drink-mango-smothie'], FAMILY = ['ramadan-sobia', 'ramadan-hibiscus', 'ramadan-dates-with-hazelnut', 'family-juices-martin-blend', 'ramadan-carob', 'ramadan-sobia-strawberry'];
const here = (C, ids) => ids.map((id) => C.shop.item(id)).filter((i) => i?.sizes.length);
/** how much of the photograph's frame is empty on each side of the thing */
const side = (p) => ({ L: .134, r: .185, b: .2 })[p[0]] ?? .214;
/** one cup with its shadow. Every photograph has the same frame (11 by 15) and stands on its lower edge, so the sizes are the true ones; the frame's free sides are taken off by css */
const cup = (C, pic, sizes, first) => { const u = (px) => C.shop.pic(`${pic}-${px}`); return `<span class="cup" style="--in:${side(pic)}"><img class="sh" src="${C.shop.pic('soft/' + pic)}" alt="" ${first ? '' : 'loading="lazy"'}><img src="${u(640)}" srcset="${u(320)} 320w, ${u(640)} 640w, ${u(1100)} 1100w" sizes="${sizes}" width="1100" height="1500" alt="" draggable="false" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`; };
/** the first price; where one picture stands for two bottles, the size is named with it */
const price = (C, i) => { const z = i.sizes[0], l = i.sizes.length > 1 ? C.t(z.label) : ''; return `${l ? `${C.esc(l)}${C.shop.lang === 'ar' ? '،' : ','} ` : ''}${C.shop.money(z.price)}`; };
const bottles = (C) => `<ul class="shelf">${here(C, FAMILY).map((i) => `<li><a href="#/drink/${i.id}">${i.photo ? `<span class="cup own"><img src="${i.photo}" alt="" loading="lazy"></span>` : cup(C, i.sizes[0].pic || i.pic, '(min-width:900px) 18vw, 46vw')}<b>${C.name(i)}</b><small>${price(C, i)}</small></a></li>`).join('')}</ul>`;
const words = (W, h, p, to, big) => `<div class="words"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}<a class="${big ? 'ct-btn' : 'ct-link'}" href="${to}">${W.see}</a></div>`;
const tall = matchMedia('(max-width:899px)');

export const html = (C) => { const W = WORDS[C.shop.lang];
  return `<section class="part hero"><div class="words"><h1>${W.what.map((x) => `<span>${x}</span>`).join(' ')}</h1><p>${W.how}</p>${C.cta({ more: `<a class="ct-link" href="#/branches">${C.w('branches')}</a>` })}</div><div class="shelf" aria-hidden="true">${FIRST.map((p) => cup(C, p, '(min-width:900px) 30vw, 45vw', true)).join('')}</div></section>
  <section class="part groups"><h2>${W.menu}</h2>${C.cats()}</section>
  <section class="pom"><div class="film"><picture><source media="(max-width:899px)" srcset="${at('img/pom-tall-860.webp')}"><img src="${at('img/pom-wide-1600.webp')}" alt="${W.pomAlt}" loading="lazy"></picture><button type="button" class="ct-round" data-film-play aria-label="${C.w('pause')}">${C.ico.pause}</button></div>${words(W, W.pom, '', '#/menu/season', true)}</section>
  <section class="part juice">${words(W, W.juice, W.juiceP, '#/menu/fresh')}<div class="row">${here(C, JUICE).map((i) => C.card(i, { px: 640 })).join('')}</div></section>
  <section class="part coffee">${words(W, W.coffee, W.coffeeP, '#/menu/coffee')}${C.rail(here(C, COFFEE))}</section>
  <section class="part family">${words(W, W.family, W.familyP, '#/menu/family', true)}${bottles(C)}</section>
  <section class="part where"><img src="${at('img/front-1276.webp')}" width="1276" height="718" alt="${W.front}" loading="lazy"><h2>${W.where}</h2>${C.places()}</section>`; };

/** the name comes first: the logo on the dark ground while the first picture is unpacked, then the page. On every load, for a second and never longer than seven */
async function loading(need) {
  const o = $('#open'); if (!o) return; let n = 0, cap = 0; const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), step = () => o.style.setProperty('--p', ((++n + 1) / (need.length + 2)).toFixed(2)); step();
  await Promise.race([Promise.all([document.fonts.ready, ...need].map((p) => p.catch(() => {}).then(step))), new Promise((r) => { cap = setTimeout(r, 7000); })]); clearTimeout(cap);
  const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches; await wait(quiet ? 0 : Math.max(0, 1150 - performance.now())); $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--ct-bg').trim(); if (quiet) return o.remove();
  await wait(120); o.classList.add('out'); $('.hero')?.classList.add('settle'); await wait(420); o.remove();
}

let off = null;
export function begin(el, { first, C }) {
  const stop = new AbortController(); let dead = false; if (first) loading([...el.querySelectorAll('.hero .cup img')].map((i) => i.decode()));
  /* the film: the picture stands first, the film starts when it is seen and runs on; a press stops it */
  const box = $('.film', el), b = $('[data-film-play]', box); let v = null, held = C.still.matches; const mark = () => { const run = v && !v.paused; b.innerHTML = run ? C.ico.pause : C.ico.play; b.setAttribute('aria-label', C.w(run ? 'pause' : 'play')); };
  const make = () => { if (v) return v; v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = v.loop = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = at(tall.matches ? 'pom-tall.mp4' : 'pom-wide.mp4'); v.onplaying = () => { box.classList.add('up'); mark(); }; v.onpause = mark; box.insertBefore(v, b); return v; };
  const run = () => { if (!held && !dead) make().play().catch(mark); }; mark(); const eye = new IntersectionObserver((l) => (l.at(-1).isIntersecting ? run() : v?.pause()), { threshold: .2 }); eye.observe(box);
  box.addEventListener('click', () => { if (v && !v.paused) { held = true; v.pause(); } else { held = false; run(); } }, { signal: stop.signal });
  off = () => { dead = true; stop.abort(); eye.disconnect(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } };
}
export const end = () => { off?.(); off = null; };
