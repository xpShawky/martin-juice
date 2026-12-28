// Site 4, Arc. The counter (../shared/counter) brings the menu, the cart and everything around them; this file is the first page.
import { counter } from '../../shared/counter/counter.js';
import { WORDS } from './words.js';
import { Arc } from './arc.js';
const L = (n) => new URL(`./${n}`, import.meta.url).href;
let arc = null;
await counter({
  look: 'grid', show: () => import('./show.js'), dark: true, over: true, logo: [L('logo-w.svg'), L('logo.svg')], title: (C) => WORDS[C.shop.lang].title,
  home: {
    html(C) {
      const w = WORDS[C.shop.lang], shakes = C.shop.in('shakes').filter((i) => i.sizes.length).slice(0, 3);
      return `<section class="arc">
        <div class="room" aria-hidden="true"><i class="plate"></i><i class="glow"></i><i class="glow"></i><svg class="ray"><path pathLength="1"/></svg></div>
        <div class="say"><h1>${w.what}</h1><p>${w.how}</p>${C.cta()}</div>
        <div class="cups" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${w.drinks}"></div>
        <div class="front"><button type="button" class="ct-round" data-turn="-1" aria-label="${C.w('prev')}">${C.ico.prev}</button><div class="mid"><h2 aria-live="polite"></h2><div></div></div><button type="button" class="ct-round" data-turn="1" aria-label="${C.w('next')}">${C.ico.next}</button></div>
        <nav class="pills" aria-label="${C.w('cats')}">${C.groups().map((g) => `<a href="#/menu/${g.id}" data-g="${g.id}">${C.esc(C.t(g.name))}</a>`).join('')}</nav>
      </section>
      <section class="part"><header><h2>${w.menu}</h2><a class="ct-link" href="#/menu">${w.see}</a></header>${C.cats()}</section>
      <section class="part made ct-how">
        <header><h2>${w.fresh}</h2><p>${w.freshP}</p></header>
        <div class="ct-film" data-film="shake.mp4"><img src="${C.shop.file('making/one/shake.webp')}" alt="" loading="lazy" width="720" height="1280"><button type="button" class="ct-round" data-play></button></div>
        <div class="with"><header><h3>${w.shakes}</h3><a class="ct-link" href="#/menu/shakes">${w.see}</a></header>${C.rail(shakes)}</div>
      </section>
      <section class="part where"><h2>${w.places}</h2><img class="shop" src="${L('img/shop.webp')}" alt="${w.shop}" width="720" height="960" loading="lazy">${C.places()}</section>`;
    },
    begin(el, { first, C }) { arc = new Arc(el.querySelector('.arc'), C, { first }); },
    end() { arc?.end(); arc = null; },
  },
});
