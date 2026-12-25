import { counter } from '../../shared/counter/counter.js';
import { WORDS } from './words.js'; import { html, begin, end } from './home.js';
const at = (n) => new URL(`./${n}`, import.meta.url).href;
await counter({ look: 'grid', logo: [at('logo-w.svg'), at('logo.svg')], over: true, title: (C) => WORDS[C.shop.lang].title, foot: (C) => WORDS[C.shop.lang].foot, home: { html, begin, end } });
if (document.body.dataset.page !== 'home') { document.getElementById('open')?.remove(); document.querySelector('meta[name=theme-color]').content = '#fbf4e6'; }
