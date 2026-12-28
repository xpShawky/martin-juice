// The cart of this site is a cup: every drink that is added pours in as one more layer, the way the pomegranate cup is built. And the menu can be asked by taste.
import { still } from './pour.js';
const NS = 'http://www.w3.org/2000/svg', css = (c) => `rgb(${(c || [.75, .23, .23]).map((v) => Math.round(v * 255)).join(' ')})`, TOP = 8, FOOT = 60, FULL = 7;
let ids = 0, last = 0;
/** the cup with its layers, oldest at the bottom. One drink is one layer; from the seventh on the cup is full and the layers move closer */
export function glass(C, cls, fresh) {
  const L = C.shop.cups.map((c) => css(c.sz.color || c.it.color)), n = L.length, h = Math.min((FOOT - TOP - 4) / FULL, (FOOT - TOP - 4) / Math.max(1, n)), id = `gl${ids++}`, s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 48 64'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<clipPath id="${id}"><path d="M6.5 ${TOP} H41.5 L36.6 57 Q36.2 ${FOOT} 33 ${FOOT} H15 Q11.8 ${FOOT} 11.4 57 Z"/></clipPath><g clip-path="url(#${id})">${L.map((c, k) => `<rect x="4" width="40" y="${(FOOT - h * (k + 1)).toFixed(2)}" height="${(h + .4).toFixed(2)}" fill="${c}"/>`).join('')}</g><path class="o" d="M3.5 ${TOP} H44.5 M6.5 ${TOP} L11.4 57 Q11.8 ${FOOT} 15 ${FOOT} H33 Q36.2 ${FOOT} 36.6 57 L41.5 ${TOP}"/>`;
  if (fresh && !still.matches) { const r = [...s.querySelectorAll('rect')].at(-1); r?.animate([{ transform: `translateY(${-(FOOT)}px)` }, { transform: 'translateY(1.5px)', offset: .8 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)' }); }
  return s;
}
/** after a page was drawn or the cart changed: the cup takes the place of the cart's sign, and stands large beside the cart itself */
export function dress(C) {
  const n = C.shop.count, more = n > last; last = n; if (!n) { document.querySelector('.stackup')?.remove(); return; }
  const a = document.querySelector('.ct-cart>svg'); if (a && !a.classList.contains('gl')) a.replaceWith(glass(C, 'gl', more));
  for (const [q, cls] of [['.ct-side h2', 'gl big'], ['.ct-basket header.top', 'gl big']]) { const h = document.querySelector(q); if (!h) continue; h.querySelector('.gl')?.remove(); h.append(glass(C, cls, more)); }
}

/* ---------- by taste ---------- */
const TASTES = [
  ['mango', 'مانجو', 'Mango', /مانجو|mango/i], ['berry', 'فراولة وتوت', 'Berries', /فراولة|توت|berr/i], ['orange', 'برتقال', 'Orange', /برتقال|orange/i], ['chocolate', 'شوكولاتة', 'Chocolate', /شوكولات|شوكليت|موكا|نوتيلا|choco|mocha|nutella/i],
  ['beans', 'قهوة', 'Coffee', /قهوة|لاتيه|ماكياتو|موكا|أفوجاتو|كابتشينو|إسبريسو|coffee|latte|macchiato|mocha|affogato|cappuccino|espresso/i], ['caramel', 'كراميل ومكسرات', 'Caramel and nuts', /كراميل|بندق|لوتس|فستق|caramel|nut\b|nuts|lotus|pistachio/i], ['green', 'كيوي وتفاح', 'Kiwi and apple', /كيوي|تفاح|kiwi|apple/i],
];
const AR = { ar: 'اختار بالطعم', en: 'Pick by taste' };
export const of = (C, re) => { if (typeof re === 'string') re = TASTES.find((x) => x[0] === re)[3]; const l = C.shop.every.filter((i) => re.test(`${i.name.ar} ${i.name.en}`)), seen = new Set(); return l.filter((i) => !seen.has(i.id) && seen.add(i.id)); };
export const tastes = (C) => { const k = C.shop.lang === 'ar' ? 1 : 2; return `<div class="tastes"><h2>${AR[C.shop.lang]}</h2><div class="row" role="group" aria-label="${AR[C.shop.lang]}">${TASTES.filter((x) => of(C, x[3]).length).map((x) => `<button type="button" data-taste="${x[0]}" aria-pressed="false"><img src="${new URL(`img/fam/${x[0]}.webp`, import.meta.url).href}" alt="" width="240" height="180" loading="lazy" decoding="async"><span>${x[k]}</span></button>`).join('')}</div></div>`; };
export const top = (C) => tastes(C);
export function begin(el, C) {
  const row = el.querySelector('.ct-list .tastes'); if (!row) return; const mark = (id) => row.querySelectorAll('[data-taste]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.taste === id)));
  row.addEventListener('click', (e) => { const b = e.target.closest('[data-taste]'); if (!b) return; const x = TASTES.find((q) => q[0] === b.dataset.taste), on = b.getAttribute('aria-pressed') === 'true'; mark(on ? '' : x[0]); C.show(on ? '' : x[C.shop.lang === 'ar' ? 1 : 2], on ? null : of(C, x[3])); });
  el.addEventListener('click', (e) => { if (e.target.closest('[data-cat]')) mark(''); }); el.addEventListener('input', () => mark(''));
}
