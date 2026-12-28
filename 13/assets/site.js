import { counter } from '../../shared/counter/counter.js';
import { WORDS } from './words.js'; import { html, begin, end } from './home.js'; import { shine } from './light.js';
const at = (n) => new URL(`./${n}`, import.meta.url).href;
const C = await counter({ look: 'tabs', show: () => import('./show.js'), logo: [at('logo-w.svg'), at('logo.svg')], over: true, title: (C) => WORDS[C.shop.lang].title, foot: (C) => WORDS[C.shop.lang].what, home: { html, begin, end },
  /* every cup on a white wall gets its lamp: the class gives the shape of the light (site.css), --shine its colour */
  dress(c) { for (const e of document.querySelectorAll('#page :is(.ct-tile,.ct-stage,[data-slide])>.ct-cup[data-cup]')) { const i = c.shop.item(e.dataset.cup); if (!i || i.photo) continue; if (!e.closest('.ct-lines,.look-rows,.ct-line,.ct-with')) { e.parentElement.classList.add('lamp'); e.style.setProperty('--shine', shine(i)); } e.closest('.ct-card')?.classList.toggle('has', c.shop.of(i.id) > 0); } } });
/* on a drink's own page the wall behind the cup takes the light of that drink (the shape of it is in site.css) */
const wall = () => { const i = C.shop.item(/^#\/drink\/([^/]+)/.exec(decodeURIComponent(location.hash))?.[1] || ''); if (i) document.documentElement.style.setProperty('--shine', shine(i)); };
addEventListener('hashchange', wall); wall();
