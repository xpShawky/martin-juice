// 7. Made for You. A drink is made in front of you, in a grey studio. The counter (../shared/counter) does the ordering; this file is the first page.
import { counter } from '../../shared/counter/counter.js'; import { Row } from '../../shared/ui/reels.js';
import { WORDS, SHAKE } from './words.js'; import { Pour } from './pour.js'; import { dress, top, begin } from './layers.js';
const L = (n) => new URL(`./${n}`, import.meta.url).href, POM = 's-choco-pom', MOCHA = 'iced-coffee-mocha-coconut-shake';
const steps = (l) => `<ol class="steps">${l.map((s, k) => `<li><i>${k + 1}</i>${s}</li>`).join('')}</ol>`, light = (el, k) => el?.querySelectorAll('li').forEach((x, n) => x.classList.toggle('on', n === k));
const control = (C) => `<button type="button" class="ct-round" aria-label="${C.w('pause')}">${C.ico.pause}${C.ico.play}</button>`;
/** a cup standing on the floor: its shadow and itself */
const stand = (C, i, px) => `<span class="stand"><img class="soft" src="${C.shop.pic(`soft/${i.sizes[0]?.pic || i.pic}`)}" alt="" loading="lazy"><img src="${C.shop.img(i, i.sizes[0]?.id, px)}" alt="" width="1100" height="1500" loading="lazy" decoding="async"></span>`;

let pour = null, rows = [], stop = null;
const home = {
  html(C) { const T = WORDS[C.shop.lang], big = C.wide.matches, p = C.shop.item(POM), m = C.shop.item(MOCHA), px = big ? 1100 : 640, fresh = C.shop.in('fresh').filter((i) => i.sizes.length), g = C.shop.groups.find((x) => x.id === 'fresh');
    return `<div class="home">
      <section class="hero"><i class="studio" aria-hidden="true"></i><div class="stage"><a class="pour" href="#/${p ? `drink/${POM}` : 'menu/season'}" aria-label="${T.pom}"><img class="soft" src="${C.shop.pic('soft/r_chocopom')}" alt=""><img class="empty" src="${L(`made/pom-empty-${px}.webp`)}" alt="" fetchpriority="high"><canvas></canvas><img class="done" src="${C.shop.pic(`r_chocopom-${px}`)}" alt="" decoding="async"></a></div>
        <div class="say"><h1>${T.what}</h1><p>${T.under}</p>${C.cta()}</div>
        <div class="order"><a class="name" href="#/${p ? `drink/${POM}` : 'menu/season'}">${T.pom}${C.ico.next}</a>${steps(T.pour)}</div></section>
      <section class="sec"><header class="hd"><h2>${T.groups}</h2></header>${C.cats()}</section>
      ${fresh.length ? `<section class="sec juices"><header class="hd"><h2>${C.esc(C.t(g.name))}</h2><p>${T.fresh}</p><span class="tools">${C.arrows}<a class="ct-link" href="#/menu/fresh">${T.see}</a></span></header>${C.rail(fresh)}</section>` : ''}
      <section class="macro"><div class="words"><h2>${T.made}</h2><p>${T.fruit}</p>${C.cta()}</div><div class="reel"><picture><source media="(max-width:899px)" srcset="${L('img/macro-tall.webp')}"><img src="${L('img/macro-wide.webp')}" alt="" loading="lazy" decoding="async"></picture>${control(C)}</div></section>
      ${m ? `<section class="sec making"><div class="words"><h2><a href="#/drink/${MOCHA}">${C.name(m)}</a></h2><p>${T.how}</p>${steps(T.shake)}${C.buy(m)}</div><div class="reel"><img src="${C.shop.file('making/one/shake.webp')}" alt="" loading="lazy" decoding="async">${control(C)}</div><a class="result" href="#/drink/${MOCHA}" tabindex="-1" aria-hidden="true">${stand(C, m, px)}</a></section>` : ''}
      <section class="sec where"><img src="${L('img/place.webp')}" alt="${T.bar}" width="720" height="1280" loading="lazy" decoding="async"><div><header class="hd"><h2>${T.branches}</h2></header>${C.places()}</div></section></div>`; },
  begin(el, { C }) {
    const $ = (q) => el.querySelector(q), off = new AbortController(), big = C.wide.matches; pour = new Pour($('.pour'), L(`film/pom-${big ? 'l' : 's'}.pack`), (k) => light($('.order'), k));
    const film = (box, src, tick) => { if (!box) return; const row = new Row(box, [{ el: box, src }]); rows.push(row); box.addEventListener('click', () => row.toggle(0), { signal: off.signal }); box.addEventListener('timeupdate', (e) => tick(e.target), { signal: off.signal, capture: true }); };
    // the close film goes back to its beginning through its own first picture, not with a jump
    film($('.macro .reel'), L(`made/macro_pom_${big ? 'wide' : 'tall'}.mp4`), (v) => v.classList.toggle('dim', v.duration - v.currentTime < .62));
    film($('.making .reel'), C.shop.file('making/one/shake.mp4'), (v) => light($('.making .words'), SHAKE.findLastIndex((s) => s <= v.currentTime + .05)));
    stop = () => off.abort(); },
  end() { stop?.(); pour?.end(); rows.forEach((r) => r.end()); rows = []; stop = pour = null; },
};
await counter({ look: 'grid', show: () => import('./show.js'), logo: [L('logo-w.svg'), L('logo.svg')], over: true, title: (C) => WORDS[C.shop.lang].title, home, dress, menu: { top, begin } });
