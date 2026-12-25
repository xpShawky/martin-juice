import { counter } from '../../shared/counter/counter.js';
import { WORDS } from './words.js'; import { html, begin, end } from './home.js'; import { shine } from './light.js';
const at = (n) => new URL(`./${n}`, import.meta.url).href;
const C = await counter({ look: 'tabs', logo: [at('logo-w.svg'), at('logo.svg')], over: true, title: (C) => WORDS[C.shop.lang].title, foot: (C) => WORDS[C.shop.lang].what, home: { html, begin, end } });
/* on a drink's own page the wall behind the cup takes the light of that drink (the shape of it is in site.css) */
const wall = () => { const i = C.shop.item(/^#\/drink\/([^/]+)/.exec(decodeURIComponent(location.hash))?.[1] || ''); if (i) document.documentElement.style.setProperty('--shine', shine(i)); };
addEventListener('hashchange', wall); wall();
