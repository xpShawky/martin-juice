import { WORDS } from './words.js';
/* The first page of a brand: white from the header to the branches, and every group of drinks has its own photograph with an empty side for the words. The same photographs open the
   groups in the menu. Nothing moves but the first picture, which settles once, and the film. */
const at = (n) => new URL(`./${n}`, import.meta.url).href, $ = (q, e = document) => e.querySelector(q);
const JUICE = ['fresh-juices-mango', 'fresh-juices-orange', 'fresh-juices-strawberry', 'fresh-juices-kiwi', 'fresh-juices-red-apple-pure'], COFFEE = ['coffee-latte', 'iced-coffee-iced-caramel-macchiato', 'boba-coffee-iced-latte', 'boba-drink-mango-smothie'], LIGHT = new Set(['fresh', 'gelato']), OWN = new Set(['fresh', 'shakes', 'coffee', 'family', 'gelato', 'season']);
const here = (C, ids) => ids.map((id) => C.shop.item(id)).filter((i) => i?.sizes.length);
const lang = (C) => C.shop.lang;
/** the photograph of a group: 3 to 1, the cups on the outer side */
const strip = (C, id, first) => { const u = (x) => at(`img/b-${id}-${lang(C)}${x}.webp`); return `<img class="ph" src="${u('-s')}" srcset="${u('-s')} 1170w, ${u('')} 1950w" sizes="(min-width:900px) 1080px, 520px" alt="" width="1950" height="650" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`; };
/** a group of the menu opens with its photograph, and its name stands on the empty side */
export const head = (C, g, usual) => (OWN.has(g.id) ? `<div class="ban ${LIGHT.has(g.id) ? 'day' : 'night'}">${strip(C, g.id, g.id === C.groups()[0]?.id)}${usual}</div>` : usual);
const doors = (C) => `<nav class="doors" aria-label="${C.w('cats')}">${C.groups().map((g) => `<a href="#/menu/${g.id}"><span class="${OWN.has(g.id) ? 'pic' : 'ct-tile'}">${OWN.has(g.id) ? strip(C, g.id) : C.cup(g.items[0])}</span><b>${C.esc(C.t(g.name))}</b><small>${C.w('items', g.items.length + C.shop.rest(g.id).length)}</small></a>`).join('')}</nav>`;
/** a large photograph with the words on its empty side; telephones get the tall one where there is one */
const scene = (C, cls, wide, tall, inner, big) => `<section class="scene ${cls}"><picture>${tall ? `<source media="(max-width:899px)" srcset="${at(`img/${tall}.webp`)}">` : ''}<img src="${at(`img/${wide[0]}.webp`)}" srcset="${wide.map((n) => `${at(`img/${n}.webp`)} ${n.match(/\d+$/)[0]}w`).join(', ')}" sizes="100vw" alt="" ${big ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>${inner}</section>`;
const words = (W, h, p, to, big) => `<div class="words"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}<a class="${big ? 'ct-btn' : 'ct-link'}" href="${to}">${W.see}</a></div>`;
const tall = matchMedia('(max-width:899px)');

export const html = (C) => { const W = WORDS[C.shop.lang];
  const l = lang(C); return `<section class="scene hero"><picture><source media="(max-width:899px)" srcset="${at('img/winter-p-760.webp')} 760w, ${at('img/winter-p-1024.webp')} 1024w" sizes="100vw"><img src="${at(`img/winter-${l}-1440.webp`)}" srcset="${at(`img/winter-${l}-1440.webp`)} 1440w, ${at(`img/winter-${l}-2000.webp`)} 2000w" sizes="100vw" alt="" fetchpriority="high" decoding="async"></picture><div class="words"><span class="who">${W.who}</span><h1>${W.what}</h1><p>${W.how}</p>${C.cta({ more: `<a class="ct-link" href="#/branches">${C.w('branches')}</a>` })}</div></section>
  <section class="part groups"><h2>${W.menu}</h2>${doors(C)}</section>
  <section class="pom"><div class="film"><picture><source media="(max-width:899px)" srcset="${at('img/pom-tall-860.webp')}"><img src="${at('img/pom-wide-1600.webp')}" alt="${W.pomAlt}" loading="lazy"></picture><button type="button" class="ct-round" data-film-play aria-label="${C.w('pause')}">${C.ico.pause}</button></div>${words(W, W.pom, '', '#/menu/season', true)}</section>
  ${scene(C, 'day', [`juice-${l}-1440`, `juice-${l}-1960`], 'juice-p-860', words(W, W.juice, W.juiceP, '#/menu/fresh', true))}
  <section class="part juice"><div class="row">${here(C, JUICE).map((i) => C.card(i, { px: 640 })).join('')}</div></section>
  ${scene(C, 'night cof', [`coffee-${l}-2200`], `coffee-${l}-1440`, words(W, W.coffee, W.coffeeP, '#/menu/coffee', true))}
  <section class="part coffee">${C.rail(here(C, COFFEE))}</section>
  ${scene(C, 'night fam', ['family-1440', 'family-2400'], 'family-p-860', words(W, W.family, W.familyP, '#/menu/family', true))}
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
  const stop = new AbortController(); let dead = false; if (first) loading([...el.querySelectorAll('.hero img')].map((i) => i.decode())); document.getElementById('head').classList.add('lit');
  /* the film: the picture stands first, the film starts when it is seen and runs on; a press stops it */
  const box = $('.film', el), b = $('[data-film-play]', box); let v = null, held = C.still.matches; const mark = () => { const run = v && !v.paused; b.innerHTML = run ? C.ico.pause : C.ico.play; b.setAttribute('aria-label', C.w(run ? 'pause' : 'play')); };
  const make = () => { if (v) return v; v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = v.loop = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = at(tall.matches ? 'pom-tall.mp4' : 'pom-wide.mp4'); v.onplaying = () => { box.classList.add('up'); mark(); }; v.onpause = mark; box.insertBefore(v, b); return v; };
  const run = () => { if (!held && !dead) make().play().catch(mark); }; mark(); const eye = new IntersectionObserver((l) => (l.at(-1).isIntersecting ? run() : v?.pause()), { threshold: .2 }); eye.observe(box);
  box.addEventListener('click', () => { if (v && !v.paused) { held = true; v.pause(); } else { held = false; run(); } }, { signal: stop.signal });
  off = () => { document.getElementById('head').classList.remove('lit'); dead = true; stop.abort(); eye.disconnect(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } };
}
export const end = () => { off?.(); off = null; };
