import { shop } from '../../shared/shop.js'; import { Row } from '../../shared/ui/reels.js'; import { T } from './words.js';
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const nav = { pushed: false };
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const svg = (d, v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true" focusable="false">${d}</svg>`;
export const I = {
  plus: svg('<path d="M12 5v14M5 12h14"/>'), minus: svg('<path d="M5 12h14"/>'), go: svg('<path class="arrow" d="M5 12h13M13 6.5 18.5 12 13 17.5"/>'), close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  burger: svg('<path d="M3.5 8.5h17M3.5 15.5h11"/>'), cup: svg('<path d="M4.6 5h14.8M5.8 5l1 11.2c.2 2.4 1.7 3.8 3.8 3.8h2.8c2.1 0 3.600-1.400 3.800-3.800L18.200 5"/>'), play: svg('<path class="f" d="M8 5.200v13.600L19 12z"/>'), pause: svg('<path class="f" d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z"/>'),
};
const css = (c) => `rgb(${c.map((v) => Math.round(v)).join(' ')})`, mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
export const clear = (pic) => /^[rL]_/.test(pic) && !/choco|empty|shake|coco|macchiato|bobacoffee/.test(pic); // light goes through a cup of juice and takes its colour to the wall
/** the light a drink lets through on the white wall: juice glows in its own colour, milk and paper only give a soft warm shade */
export const shine = (it, id) => { const z = it.sizes.find((q) => q.id === id) || it.sizes[0], pic = z?.pic || it.pic, c = z?.color || it.color, m = Math.max(...c, .01); if (clear(pic)) return css(c.map((v) => Math.pow(v / m, 1.12) * 255 * Math.max(.94, m))); return /^[hg]_/.test(pic) ? 'rgb(206 197 199)' : css(mix([190, 177, 176], c.map((v) => v * 255), .08)); };
/* the one light passes through the cup and lands on the wall behind it: rendered once per shape, coloured by the drink */
const OWN = ['r_shake', 'r_mochacoconut', 'r_blast', 'r_chocoberry', 'r_chocopom', 'h_latte', 'h_choco', 'h_marsh', 'g_affogato', 'g_softlotus'], shape = (p) => (OWN.includes(p) ? p : /^L_/.test(p) ? 'L' : /^b_/.test(p) ? 'b_blend' : 'r');
/* the lamp stands on the side where reading starts, so in Arabic it stands on the right. The clear cups carry letters and have a render for each side; the rest can be turned over */
const wall = (pic, col) => { const s = shape(pic), own = s === 'r' || s === 'L', ar = shop.dir === 'rtl', x = own && ar ? '-rtl' : '', u = (n) => `url(${new URL(`img/${n}.webp`, import.meta.url).href})`; return `<i class="wall ${ar ? (own ? 'own' : 'over') : ''}" style="--near:${u('wall-' + s + x)};${s === 'r' || s === 'h_choco' ? `--far:${u('far-' + s + x)};` : ''}--shine:${col}"></i>`; };
const kind = (pic) => (/^[Lb]_/.test(pic) ? 'tall' : /^g_/.test(pic) ? 'low' : 'round');
/* on the drink's own page and in the order, two sizes that share one picture are told apart by scale: bottles by the cube root of their volumes, the rest one step */
export const scaleOf = (it, z) => { const same = it.sizes.length > 1 && it.sizes.every((s) => s.pic === it.sizes[0].pic); if (!same || !z) return 1; const ml = (s) => parseInt(s.label.en) || 0, top = it.sizes.at(-1), a = ml(z), b = ml(top); return z === top ? 1 : a && b ? Math.cbrt(a / b) : .88; };
export const sizeOf = (it, id) => it.sizes.find((z) => z.id === id) || it.sizes[0];
/** the cup and its shadow. Every picture stands in one 11 by 15 frame, so sizes compare anywhere; `light` is the colour it throws on the wall, `full` leaves the size out */
export const cup = (it, id, { px = 320, sizes = '', cls = '', hand = '', handId = '', eager = false, alt = '', light = '', full = false } = {}) => {
  const z = sizeOf(it, id), pic = z?.pic || it.pic, c = (z?.color || it.color).map((v) => v * 255), shade = clear(pic) ? mix(c, [70, 14, 40], .16) : [74, 60, 72];
  return `<span class="cup ${cls}" data-k="${kind(pic)}" ${hand ? 'data-hand' : ''} ${handId ? `data-hand-id="${handId}"` : ''} style="--k:${full ? 1 : scaleOf(it, z).toFixed(3)};--shade:${css(shade)}">${light ? wall(pic, light) : '<i class="cast"></i>'}<i class="core"></i><img src="${shop.img(it, z?.id, px)}" ${sizes ? `srcset="${shop.srcset(it, z?.id)}" sizes="${sizes}"` : ''} width="1100" height="1500" alt="${esc(alt)}" draggable="false" ${eager === 'low' ? 'fetchpriority="low"' : eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="${eager === true ? 'sync' : 'async'}"></span>`;
};
export const sizeName = (it, z) => shop.t(z.label) || (it.sizes.length === 1 ? T('one') : '');
export const full = (it, z) => [shop.t(it.name), shop.t(z?.label)].filter(Boolean).join(shop.lang === 'ar' ? '، ' : ', ');
export const from = (list) => { const p = list.flatMap((i) => i.sizes.map((z) => z.price)); return p.length ? Math.min(...p) : 0; };
export const money = (n) => `<span class="mo"><b>${n}</b> <small>${shop.w('egp')}</small></span>`;

/* ---- the stepper: + at first, − n + after. The number changes in the frame of the tap ---- */
export const draft = { item: '', note: '', who: '' };
/* on the drink's own page the empty stepper is the whole button: "add", and the same spot goes on adding */
export const st = (it, z, own = false) => `<div class="st ${own ? 'wide' : ''}" data-i="${it.id}" data-z="${z.id}" ${own ? 'data-own' : ''}><button type="button" data-by="-1" aria-label="${esc(shop.w('less'))}: ${esc(full(it, z))}">${I.minus}</button><output aria-live="off"></output><button type="button" data-by="1" aria-label="${esc(shop.w('more'))}: ${esc(full(it, z))}">${own ? `<span class="st-add">${esc(T('addTo'))}</span>` : ''}${I.plus}</button></div>`;
export const lines = (i, z) => shop.cart.filter((l) => l.item === i && (!z || l.size === z));
export function put(i, z, qty, note = '', who = '') { const f = lines(i, z).find((l) => (l.note || '') === note && (l.who || '') === who); if (f) return shop.qty(f.key, Math.min(30, f.qty + qty)); shop.add(i, z, qty, '\u2063'); shop.edit(shop.cart.at(-1).key, { note, who }); }
export function bump(i, z, by, own) {
  const note = own ? draft.note : '', who = own ? draft.who : '';
  if (by > 0) return put(i, z, 1, note, who);
  const all = lines(i, z), l = all.find((x) => (x.note || '') === note && (x.who || '') === who) || all.at(-1); if (l) shop.qty(l.key, l.qty - 1);
}
export const sync = (r = document) => { for (const s of $$('.st[data-i]', r)) { const n = shop.of(s.dataset.i, s.dataset.z); if (s.dataset.n === String(n)) continue; const had = s.contains(document.activeElement); s.dataset.n = n; s.children[1].textContent = n || ''; s.children[0].disabled = !n; if (had && !n) s.children[2].focus({ preventScroll: true }); } };
export const ask = (cls = 'btn') => `<a class="ask ${cls}" href="tel:${shop.hotline}">${esc(shop.w('ask'))}</a>`;

/* ---- one drink in a list: one cup, its name, one price, one + ---- */
export const card = (it) => { const n = esc(shop.t(it.name)), url = `#/drink/${it.id}`, z = it.sizes[0];
  return `<article class="card"><a class="card-pic" href="${url}" data-go="${it.id}" aria-label="${n}" tabindex="-1">${cup(it, z?.id, { px: 640, sizes: '(min-width:900px) 260px, 46vw', handId: it.id, full: true })}</a><h3><a href="${url}" data-go="${it.id}">${n}</a></h3><div class="buy">${z ? money(z.price) + st(it, z) : ask('word')}</div></article>`; };

/** a row of plain juices has nothing on top: its cups stand larger */
export const low = (l) => (l.every((i) => /^r_/.test(i.sizes[0]?.pic || i.pic) && clear(i.sizes[0]?.pic || i.pic)) ? 'data-low' : '');

/* ---- how it is made: Martin's own films in the true order. A drink without a film shows none.
   They run by themselves, in order, while they stand in the middle of the screen; a press jumps to a step or stops the running one ---- */
const M = {
  latte: [['latte-1', 'البن', 'Beans'], ['latte-2', 'الطحن', 'Ground'], ['latte-3', 'الإسبريسو', 'Espresso'], ['latte-4', 'اللبن', 'Steamed milk'], ['latte-5', 'الرسمة', 'The pour'], ['latte-6', 'جاهز', 'Ready']],
  iced: [['iced-latte-1', 'الإسبريسو', 'Espresso'], ['iced-latte-2', 'التلج', 'Ice'], ['iced-latte-3', 'اللبن', 'Milk'], ['iced-latte-4', 'على اللبن', 'Over the milk'], ['iced-latte-5', 'نازل بالراحة', 'Marbling'], ['iced-latte-6', 'جاهز', 'Ready']],
  shake: [['shake-1', 'الجيلاتو', 'Gelato'], ['shake-2', 'الخلاط', 'Blended'], ['shake-3', 'في الكوباية', 'Into the cup'], ['shake-4', 'لحد فوق', 'To the top'], ['shake-5', 'الكريمة', 'Cream'], ['shake-6', 'الشوكولاتة', 'Chocolate']],
  hot: [['hot-chocolate-1', 'الشوكولاتة', 'Chocolate'], ['hot-chocolate-2', 'في الكوباية', 'Into the cup']],
  mango: [['mango-1', 'مانجو', 'Mango'], ['mango-2', 'الخلاط', 'Blended'], ['mango-3', 'في الكوباية', 'Into the cup']],
};
const FILMS = {
  'coffee-latte': M.latte, 'iced-coffee-iced-caramel-macchiato': M.iced, 'boba-coffee-iced-latte': M.iced.slice(0, 5), 'iced-coffee-mocha-coconut-shake': M.shake, 'milk-shake-banana-salted-caramel': M.shake.slice(0, 4),
  's-hot-chocolate': [...M.hot, ['hot-chocolate-3', 'الكريمة', 'Cream'], ['hot-chocolate-4', 'رشة شوكولاتة', 'Chocolate flakes']], 's-marshmallow': [...M.hot, ['marshmallow-3', 'المارشميلو', 'Marshmallow'], ['marshmallow-4', 'بيتحمّص', 'Toasted']],
  's-choco-pom': [['choco-pomegranate-1', 'الرمان', 'Pomegranate'], ['choco-pomegranate-2', 'الشوكولاتة', 'Chocolate'], ['choco-pomegranate-3', 'رمان تاني', 'More of it'], ['choco-pomegranate-4', 'آخر طبقة', 'Last layer'], ['choco-pomegranate-5', 'أول معلقة', 'First spoon']],
  's-choco-berry': [['choco-strawberry-1', 'الفراولة', 'Strawberry'], ['choco-strawberry-2', 'الشوكولاتة', 'Chocolate'], ['choco-strawberry-3', 'فراولة تاني', 'More of it'], ['choco-strawberry-4', 'لحد فوق', 'To the top'], ['choco-strawberry-5', 'أول قطعة', 'First bite']],
  'coffee-affogato': [['affogato-1', 'الآيس كريم', 'Soft serve'], ['affogato-2', 'الإسبريسو', 'Espresso'], ['affogato-3', 'سخن عليه', 'Poured hot']],
  's-mango-blast': [M.mango[0], ['mango-blast-2', 'الخلاط', 'Blended'], ['mango-blast-3', 'أول طبقة', 'First layer'], ['mango-blast-4', 'تاني طبقة', 'Second layer'], ['mango-blast-5', 'المكعبات', 'Mango cubes'], ['mango-blast-6', 'أول معلقة', 'First spoon']],
  'fresh-juices-orange': [['orange-1', 'البرتقال', 'Oranges'], ['orange-2', 'العصّارة', 'The press'], ['orange-3', 'في الكوباية', 'Into the cup']], 'fresh-juices-mango': M.mango, 'fresh-juices-strawberry': [['strawberry-1', 'في الكوباية', 'Into the cup']],
  'fresh-juices-kiwi': [['kiwi-1', 'كيوي وتلج', 'Kiwi and ice']], 'fresh-juices-red-apple-pure': [['apple-1', 'من العصّارة', 'From the juicer']], 'boba-drink-mango-smothie': [['mango-boba-1', 'فوق البوبا', 'Over the boba'], ['mango-boba-2', 'جاهز', 'Ready']],
};
const at = (p) => new URL(p, import.meta.url).href;
export const films = (id, max = 6) => { const l = FILMS[id]; return !l ? '' : `<ol class="films" style="--c:${Math.min(l.length, max)}">${l.slice(0, max).map(([f, ar, en]) => { const n = shop.lang === 'ar' ? ar : en; return `<li><button type="button" class="film" data-film="${f}" aria-label="${esc(T('play'))}: ${esc(n)}"><img src="${at(`making/${f}.webp`)}" width="360" height="640" alt="" loading="lazy" decoding="async"><span class="tri">${I.play}</span></button><p>${esc(n)}</p></li>`; }).join('')}</ol>`; };
export const making = (it) => (FILMS[it?.id] ? `<section class="made wrap" ${FILMS[it.id].length < 4 ? 'data-few' : ''}><h2>${esc(T('made'))}</h2>${films(it.id)}</section>` : '');
/** the place in one frame: the counter, the gelato, the front of the house, one shot after the other */
export const room = () => `<button type="button" class="film" data-room aria-label="${esc(T('place'))}"><img src="${at('making/place-2.webp')}" width="360" height="640" alt="" loading="lazy" decoding="async">${['place-2', 'place-3', 'place-7'].map((f) => `<i data-film="${f}"></i>`).join('')}<span class="tri">${I.play}</span></button>`;
let rows = []; const calm = matchMedia('(prefers-reduced-motion: reduce)');
const along = (box, el) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }; // the strip moves with the running step, never the page
export const runFilms = (root) => { rows.forEach((r) => r.end()); rows = $$('.films,[data-room]', root).map((box) => { const el = $$('[data-film]', box); return new Row(box, el.map((x) => ({ el: x, src: at(`../../shared/making/${x.dataset.film}.mp4`) })), { change: (k) => along(box, el[k]) }); }); };
export const pressFilm = (b) => { const r = rows.find((x) => x.box.contains(b)); r?.toggle(r.box === b ? r.k : r.films.findIndex((f) => f.el === b)); };
