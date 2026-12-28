// Site 6, After Dark. The counter (../shared/counter) brings the menu, the cart and everything around them; this file is the first page.
import { counter } from '../../shared/counter/counter.js';
import { WORDS } from './words.js';
import { Trio } from './trio.js';
const L = (n) => new URL(`./${n}`, import.meta.url).href;
let trio = null;
await counter({
  look: 'grid', show: () => import('./show.js'), dark: true, over: true, logo: [L('logo-w.svg'), L('logo.svg')], title: (C) => WORDS[C.shop.lang].title,
  dress(C) { document.querySelectorAll('#page .ct-card[data-id]').forEach((e) => e.classList.toggle('has', C.shop.of(e.dataset.id) > 0)); },
  home: {
    html(C) {
      const w = WORDS[C.shop.lang], orange = C.shop.item('fresh-juices-orange');
      return `<section class="dark">
        <i class="lamp" aria-hidden="true"></i>
        <div class="say"><h1>${w.what}</h1><p>${w.how}</p>${C.cta()}</div>
        <div class="stand">
          <div class="cups" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${w.drinks}"></div>
          <div class="front"><button type="button" class="ct-round" data-turn="-1" aria-label="${C.w('prev')}">${C.ico.prev}</button><div class="mid"><h2></h2><div></div></div><button type="button" class="ct-round" data-turn="1" aria-label="${C.w('next')}">${C.ico.next}</button></div>
          <button type="button" class="hold" data-hold></button>
        </div>
      </section>
      <section class="part"><header><h2>${w.menu}</h2><a class="ct-link" href="#/menu">${w.see}</a></header>${C.cats()}</section>
      <section class="part made ct-how">
        <div class="ct-film" data-film="orange.mp4"><img src="${C.shop.file('making/one/orange.webp')}" alt="" loading="lazy" width="720" height="1280"><button type="button" class="ct-round" data-play></button></div>
        <header><h2>${w.fresh}</h2><p>${w.freshP}</p></header>
        ${orange ? `<div class="press"><a class="ct-tile" href="#/drink/${orange.id}" tabindex="-1" aria-hidden="true">${C.cup(orange)}</a><div><h3><a href="#/drink/${orange.id}">${C.name(orange)}</a></h3>${C.buy(orange)}</div></div>` : ''}
      </section>
      <section class="part where"><img class="shop" src="${L('img/shop.webp')}" alt="${w.shop}" width="720" height="1040" loading="lazy"><h2>${w.places}</h2>${C.places()}</section>`;
    },
    begin(el, { first, C }) { trio = new Trio(el.querySelector('.dark'), C, { first, words: WORDS }); },
    end() { trio?.end(); trio = null; },
  },
});
