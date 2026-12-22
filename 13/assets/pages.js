import { shop } from '../../shared/shop.js'; import { swap, warm } from '../../shared/ui/swap.js'; import { T } from './words.js'; import { places } from './home.js';
import { $, $$, I, ask, card, cup, draft, esc, full, lines, making, money, shine, sizeName, sizeOf, st, sync } from './parts.js';
/* ---- one drink: one cup on the white wall, its size, one button ---- */
let now = null, size = '';
const faqs = (it) => [!it.sizes.length ? 'ask' : it.group === 'fresh' ? 'fresh' : /affogato/.test(it.id) ? 'affo' : 'pay', 'del', 'allergy'];
const big = (it, id) => cup(it, id, { px: 640, sizes: '(min-width:900px) 50vw, 70vw', hand: '1', eager: true, alt: full(it, sizeOf(it, id)), light: shine(it, id) });
const act = () => { $('.act').innerHTML = st(now, sizeOf(now, size), true); sync($('.act')); };
export const drink = (v, id, want) => { const it = shop.item(id); if (!it) return false; now = it; if (draft.item !== id) { const l = lines(id).at(-1); Object.assign(draft, { item: id, note: l?.note || '', who: l?.who || '' }); }
  const had = [...lines(id)].sort((a, b) => b.qty - a.qty)[0]?.size; size = it.sizes.some((z) => z.id === want) ? want : had || it.sizes[0]?.id || ''; const n = esc(shop.t(it.name)), g = shop.groups.find((x) => x.id === it.group), two = it.sizes.length > 1, note = draft.note || draft.who;
  const s = shop.suggest(), near = [s?.item, ...shop.in(it.group), ...shop.items.filter((x) => x.sizes.length)].filter((x, k, a) => x && x.id !== id && a.findIndex((y) => y?.id === x.id) === k).slice(0, 4), fld = (k, w) => `<input data-d="${k}" maxlength="60" placeholder="${esc(T(w))}" aria-label="${esc(T(w))}" value="${esc(draft[k])}" autocomplete="off" enterkeyhint="done">`;
  v.innerHTML = `<div class="dp"><div class="dp-stage"><div class="ground"></div><div class="dp-cup">${big(it, size)}</div></div>
    <div class="dp-panel"><p class="crumb"><a href="#/menu/${it.group}">${esc(shop.t(g?.name))}</a></p><div class="dp-name" data-l="${n.length > 12 ? 'l' : 's'}"><h1>${n}</h1>${shop.lang === 'ar' && it.name.en ? `<p class="brush" lang="en" dir="ltr" aria-hidden="true">${esc(it.name.en)}</p>` : ''}</div>
    ${it.sizes.length ? `${two ? `<div class="pick" role="group" aria-label="${esc(shop.w('size'))}">${it.sizes.map((q) => `<button type="button" data-size="${q.id}"><span>${esc(sizeName(it, q))}</span> ${money(q.price)}<i class="pick-n"></i></button>`).join('')}</div>` : `<p class="price">${money(it.sizes[0].price)}</p>`}
    <div class="act"></div><button type="button" class="word nw" data-nw aria-expanded="${!!note}" ${note ? 'hidden' : ''}>${esc(T('nw'))}</button><div class="nw-in" ${note ? '' : 'hidden'}>${fld('note', 'noteP')}${fld('who', 'whoP')}</div>` : `<p class="season">${esc(T('faq').ask[1])}</p><div>${ask()}</div>`}</div></div>
  ${making(it)}
  <section class="next"><div class="wrap"><h2>${esc(T('next'))}</h2></div><div class="grid" data-n="4">${near.map((i) => card(i)).join('')}</div></section>
  <section class="wrap faq"><h2>${esc(T('qs'))}</h2><div>${faqs(it).map((k) => T('faq')[k]).map(([q, a]) => `<details><summary>${esc(q)}<i>${I.plus}</i></summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
  it.sizes.forEach((q) => warm(shop.img(it, q.id, 640))); if (it.sizes.length) act(); drinkSync(); return true; };
/* medium becomes large: the cup itself grows from its foot in 0.2 s, with its own light. A new tap takes over at once */
export const pick = (id) => { if (!now || !id || size === id) return; const up = now.sizes.findIndex((z) => z.id === id) > now.sizes.findIndex((z) => z.id === size); size = id; const c = $('.dp-cup'), old = c.lastElementChild, t = document.createElement('div'); t.innerHTML = big(now, id); const n = t.firstChild; [...c.children].forEach((x) => x !== old && x.remove());
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !n.animate) c.replaceChildren(n); else { old.removeAttribute('data-hand'); old.classList.add('off'); c.append(n); const o = { duration: 200, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }, a = up ? .82 : 1.16; n.animate([{ opacity: 0, transform: `scale(${a})` }, { opacity: 1, offset: .6 }, { opacity: 1, transform: 'none' }], o).finished.then((x) => x.cancel(), () => {}); old.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, offset: .35 }, { opacity: 0, transform: `scale(${1 / a})` }], o); setTimeout(() => old.remove(), 200); }
  act(); drinkSync(); };
export const drinkSync = () => { if (!now || !$('.dp')) return; $$('.pick button').forEach((b) => { const k = shop.of(now.id, b.dataset.size); b.setAttribute('aria-pressed', b.dataset.size === size); $('.pick-n', b).textContent = k || ''; }); };
/* a note or a name typed here belongs to the cups of this drink that carried the old one */
export const setDraft = (k, val) => { val = val.trim().slice(0, 60); const was = { note: draft.note, who: draft.who }; draft[k] = val; for (const l of lines(draft.item)) if ((l.note || '') === was.note && (l.who || '') === was.who) shop.edit(l.key, { note: draft.note, who: draft.who }); };
export const branches = (v) => { v.innerHTML = `<div class="branches">${places(1)}</div>`; };
export const lost = (v) => { v.innerHTML = `<section class="wrap blank"><h1>${esc(T('lost'))}</h1><a class="btn" href="#/menu">${esc(T('toMenu'))}</a></section>`; };
