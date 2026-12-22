// The small parts every page is made of: words, prices, steppers, the cup on Martin's own counter.
import { shop } from '../../shared/shop.js'; import { warm } from '../../shared/ui/swap.js';
export const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const here = new URL('.', import.meta.url); export const url = (p) => new URL(p, here).href;
export const data = await (await fetch(url('data.json'))).json();
const T = {
  ar: { full: 'كل المنيو', call: 'كلّمنا على 16507', made: 'بتتعمل إزاي', noteOne: 'ملاحظة على المشروب', extra: 'ملاحظة أو اسم', undo: 'رجّعه', gone: 'شيلنا', where: 'هتستلم منين؟', near: 'أقرب فرع ليك', code: 'كود الطلب', open: 'افتح المنيو', shut: 'اقفل المنيو', next: 'اللي بعده', prev: 'اللي قبله', scrub: 'خطوات التحضير', spot: 'مارتن في طنطا وبنها', mineNow: 'طلبي فين؟', other: 'English', moreAll: 'كمان من المنيو', go: 'اختار مشروبك', noOrder: 'مفيش طلب دلوقتي', askAddr: 'اسألنا عن العنوان', newOrder: 'اطلب تاني', wait: 'ثانية واحدة', title: 'مارتن جوس', jump: 'اختار مشروب', play: 'شغّل' },
  en: { full: 'Full menu', call: 'Call 16507', made: 'How it’s made', noteOne: 'A note for this drink', extra: 'Note or name', undo: 'Put it back', gone: 'Removed', where: 'Where will you pick it up?', near: 'Your nearest branch', code: 'Order code', open: 'Open the menu', shut: 'Close the menu', next: 'Next', prev: 'Previous', scrub: 'Steps of the making', spot: 'Find Martin in Tanta and Banha', mineNow: 'Track order', other: 'العربية', moreAll: 'More from the menu', go: 'Choose a drink', noOrder: 'No order right now', askAddr: 'Ask us for the address', newOrder: 'Order again', wait: 'One second', title: 'Martin Juice', jump: 'Pick a drink', play: 'Play' },
};
export const w = (k) => T[shop.lang][k] ?? shop.w(k);
export const name = (i) => esc(shop.t(i.name));

/* which of Martin's own films shows which drink. A drink that is not here has no film and stands on the counter instead */
const FILM = { 'fresh-juices-mango': 'mango', 'fresh-juices-orange': 'orange', 'fresh-juices-orange-carrots': 'carrot', 'fresh-juices-strawberry': 'strawberry', 'fresh-juices-kiwi': 'kiwi', 'fresh-juices-red-apple-pure': 'apple', 'milk-shake-banana-salted-caramel': 'caramel', 'iced-coffee-mocha-coconut-shake': 'mocha', 'iced-coffee-iced-caramel-macchiato': 'macchiato', 'boba-coffee-iced-latte': 'boba-latte', 'boba-drink-mango-smothie': 'mango-boba', 'coffee-latte': 'latte', 'coffee-affogato': 'affogato', 's-hot-chocolate': 'hot-chocolate', 's-marshmallow': 'marshmallow', 's-choco-berry': 'choco-berry', 's-choco-pom': 'choco-pom', 's-mango-blast': 'mango-blast' };
export const film = (i) => { const f = FILM[i.id]; return f && data.films[f] ? { id: f, src: url(`film/${f}.mp4`), poster: url(`film/${f}.webp`), large: url(`film/${f}-l.webp`), small: url(`film/${f}-s.webp`), pack: url(`pack/${f}.pack`), ...data.films[f] } : null; };

/* the order of the wall: groups side by side, the edge where shake meets coffee in the middle. What the catalogue adds later comes after */
const GROUPS = ['fresh', 'shakes', 'coffee', 'gelato', 'season', 'family'];
const WALL = ['fresh-juices-kiwi', 'fresh-juices-red-apple-pure', 'fresh-juices-orange-carrots', 'fresh-juices-mango', 'fresh-juices-strawberry', 'fresh-juices-orange', 'natural-smoothie-greek-yogurt-berries', 'milk-shake-banana-salted-caramel', 'iced-coffee-mocha-coconut-shake', 'iced-coffee-iced-caramel-macchiato', 'coffee-latte', 'boba-drink-mango-smothie', 'boba-coffee-iced-latte', 'coffee-affogato', 's-soft-lotus', 's-choco-berry', 's-hot-chocolate', 's-mango-blast', 's-choco-pom', 's-marshmallow'];
const FEED = ['fresh-juices-mango', 'iced-coffee-mocha-coconut-shake', 'iced-coffee-iced-caramel-macchiato', 'fresh-juices-orange', 'coffee-affogato', 'fresh-juices-strawberry', 'coffee-latte', 's-choco-berry', 'boba-drink-mango-smothie', 'milk-shake-banana-salted-caramel', 'fresh-juices-orange-carrots', 'boba-coffee-iced-latte', 's-mango-blast', 'fresh-juices-red-apple-pure', 's-hot-chocolate', 'fresh-juices-kiwi', 's-choco-pom', 's-marshmallow', 'natural-smoothie-greek-yogurt-berries', 's-soft-lotus'];
const at = (l, x) => { const k = l.indexOf(x); return k < 0 ? 999 : k; };
const sorted = (f) => shop.items.map((i, k) => [i, k]).sort((a, b) => f(a[0], b[0]) || a[1] - b[1]).map((x) => x[0]);
export const groups = () => [...shop.groups].sort((a, b) => at(GROUPS, a.id) - at(GROUPS, b.id)).filter((g) => shop.in(g.id).length);
export const wallList = () => sorted((a, b) => at(GROUPS, a.group) - at(GROUPS, b.group) || at(WALL, a.id) - at(WALL, b.id));
export const feedList = () => sorted((a, b) => at(FEED, a.id) - at(FEED, b.id));
export const inGroup = (g) => shop.in(g);

/* ---------- order: a drink with a note keeps its note; the stepper counts all of them */
export const notes = {};
export const put = (id, z) => { shop.tick(); shop.add(id, z, 1, notes[id] || ''); };
/** outside the drink page a drink has no sizes: + adds its first size, the number counts every cup of it, and − takes the first size first */
export const take = (id, z) => { shop.tick(); const n = notes[id] || '', all = shop.cart.filter((x) => x.item === id), l = all.filter((x) => x.size === z); const f = l.find((x) => (x.note || '') === n && !x.who) || l.at(-1) || all.at(-1); if (f) shop.qty(f.key, f.qty - 1); };
const egp = () => shop.w('egp');
const label = (i, z) => [shop.t(i.name), shop.t(z.label)].filter(Boolean).join(' ');
const many = (d) => (d.all ? shop.of(d.i) : shop.of(d.i, d.z));
export const stepper = (i, z, all = true) => { const n = all ? shop.of(i.id) : shop.of(i.id, z.id), what = esc(all ? shop.t(i.name) : label(i, z)); return `<span class="st${n ? ' on' : ''}" data-i="${i.id}" data-z="${z.id}"${all ? ' data-all="1"' : ''} role="group" aria-label="${what}"><button class="less" data-by="-1" aria-label="${w('less')} ${what}"${n ? '' : ' tabindex="-1"'}></button><output aria-live="polite">${n || ''}</output><button class="more" data-by="1" aria-label="${w('more')} ${what}"></button></span>`; };
const tag = (z) => `<p class="price"><b>${z.price}</b><i>${egp()}</i></p>`, askb = () => `<a class="askb" href="tel:${shop.hotline}">${shop.w('ask')}</a>`;
/** the way a drink is sold everywhere but on its own page: one price and one + */
export const buy = (i) => `<div class="buy">${i.sizes.length ? tag(i.sizes[0]) + stepper(i, i.sizes[0]) : askb()}</div>`;

/* the drink's own page: one cup, and the size that is chosen decides the cup, the price and what + adds */
const chosen = {};
export const sizeOf = (i) => i.sizes.find((z) => z.id === chosen[i.id]) || i.sizes[0];
export const choice = (i) => { if (!i.sizes.length) return `<div class="buy own">${askb()}</div>`; const c = sizeOf(i);
  return `<div class="buy own" data-buy="${i.id}">${i.sizes.length > 1 ? `<div class="sizes" role="radiogroup" aria-label="${shop.w('size')}">${i.sizes.map((z) => `<button role="radio" aria-checked="${z === c}" tabindex="${z === c ? 0 : -1}" data-pick="${z.id}"><span>${esc(shop.t(z.label))}</span><b>${z.price}<i>${egp()}</i></b><em data-n="${i.id}" data-nz="${z.id}" hidden></em></button>`).join('')}</div>` : tag(c)}${stepper(i, c, false)}</div>`; };
/** where two sizes share one picture the smaller is drawn smaller */
export const scaleOf = (i, z) => { const s = i.sizes, k = s.indexOf(z); return s.length > 1 && s.every((x) => x.pic === s[0].pic) ? 1 - (s.length - 1 - k) * .12 : 1; };
const known = (p) => p in data.cuts;
export const cut = (i, z, px = 420) => { const p = z?.pic || i.pic; return known(p) ? url(`cut/${p}-${px}.webp`) : shop.img(i, z?.id, px < 200 ? 320 : px < 500 ? 640 : 1100); };
export const box = (i, z) => { const [h, b] = data.cuts[z?.pic || i.pic] || [.9, .5], k = z ? scaleOf(i, z) : 1; return { h: h * k, w: b * k, k }; };
const kind = (p) => ({ L: 'tall', b: 'bottle', h: 'hot', g: 'gelato' }[p?.[0]] || 'round');
const shade = (i, z) => url(`cut/sh-${kind(z?.pic || i.pic)}.webp`);

/** the cup of a drink on the counter, alone. x, y in % of the picture; h = the common frame in % of its height, w = at most so much of its width.
 *  bare: without a ground of its own, on a counter it shares with its neighbours */
export const one = (i, { x = 50, y = 20, h = 70, w: cap = 160, px = 420, tall = true, hand = false, bare = false, own = false } = {}) => { const z = i.sizes.length ? (own ? sizeOf(i) : i.sizes[0]) : null, cup = `<div class="one"${own ? ` data-one="${i.id}" data-px="${px}"` : ''} style="--x:${typeof x === 'number' ? `${x}%` : x};--y:${y}%;--h:${bare ? `calc(var(--H)*${h / 100})` : `min(${h}cqh,${cap}cqw)`};--k:${z ? scaleOf(i, z) : 1}"><span class="sh" style="background-image:url(${shade(i, z)})"></span><div class="cup" data-swap ${hand ? 'data-hand' : ''}><img src="${cut(i, z, px)}" alt="" draggable="false"${bare ? ' loading="lazy"' : ''}></div></div>`; return bare ? cup : `<div class="stand"><img class="bg" src="${url(`pic/counter-${tall ? 'tall' : 'wide'}.webp`)}" alt="" draggable="false">${cup}</div>`; };
/** another size: the cup itself becomes the other one, from its foot, in a fifth of a second. A newer choice always wins */
const calm = matchMedia('(prefers-reduced-motion: reduce)'), EASE = { duration: 200, easing: 'cubic-bezier(.3,.7,.2,1)' };
const become = async (cup, src, r) => { const id = (cup._id = Symbol()), all = $$('img', cup), old = all.find((x) => x === cup._now) || all.at(-1); all.forEach((x) => x !== old && x.remove()); old.getAnimations().forEach((a) => a.cancel());
  if (old.src === src) { if (!calm.matches && r !== 1) old.animate([{ transform: `scale(${r})` }, { transform: 'none' }], EASE); return; }
  const n = new Image(); n.alt = ''; n.draggable = false; n.src = src; await warm(src); try { await n.decode(); } catch {} if (cup._id !== id) return; if (calm.matches) return old.replaceWith(n);
  cup._now = n; const up = r < 1, from = { transform: `scale(${r})` }, to = { transform: 'none' }, gone = { transform: `scale(${1 / r})` }; up ? old.after(n) : old.before(n); n.animate(up ? [{ ...from, opacity: 0 }, { ...to, opacity: 1 }] : [from, to], EASE);
  await old.animate(up ? [to, gone] : [{ ...to, opacity: 1 }, { ...gone, opacity: 0 }], { ...EASE, fill: 'forwards' }).finished.catch(() => {}); if (n.isConnected) old.remove(); };
export const choose = (id, zid) => { const i = shop.item(id), z = i?.sizes.find((s) => s.id === zid), was = i && sizeOf(i); if (!z || z === was) return; chosen[id] = zid;
  for (const e of $$(`[data-buy="${CSS.escape(id)}"]`)) { for (const b of $$('[data-pick]', e)) { const on = b.dataset.pick === zid; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } const s = $('.st', e), what = label(i, z); s.dataset.z = zid; s.setAttribute('aria-label', what); s.firstElementChild.setAttribute('aria-label', `${w('less')} ${what}`); s.lastElementChild.setAttribute('aria-label', `${w('more')} ${what}`); }
  for (const e of $$(`[data-one="${CSS.escape(id)}"]`)) { e.style.setProperty('--k', scaleOf(i, z)); e.firstElementChild.style.backgroundImage = `url(${shade(i, z)})`; become(e.lastElementChild, cut(i, z, +e.dataset.px), box(i, was).h / box(i, z).h); } sync(); };
/** the round that was taken, one real cup after another; cups never touch */
export const round = (cups, { W, H, y = 16, tall = false } = {}) => { if (W / H < 1 && cups.length > 3) y = 9; const list = cups.slice(0, 12), n = list.length, sg = shop.dir === 'rtl' ? -1 : 1, bg = `<img class="bg" src="${url(`pic/counter-${tall ? 'tall' : 'wide'}.webp`)}" alt="">`; if (!n) return `<div class="stand">${bg}</div>`; const rows = n <= (W / H < 1 ? 3 : 5) || W / H > 2.4 ? 1 : 2, per = Math.ceil(n / rows), wide = Math.max(...list.map((c) => box(c.it, c.sz).w)), h = Math.min(rows === 1 ? 86 : 38, (92 / per / (wide * 1.16)) * (W / H)), slot = Math.min(92 / per, wide * h * 1.5 * (H / W));
  const at = list.map((c, k) => { const r = Math.floor(k / per), m = Math.min(per, n - r * per); return { c, v: `--x:${50 + sg * ((k % per) - (m - 1) / 2) * slot}%;--y:${r ? y + h * .94 : y}%;--h:${r ? h * .88 : h}cqh;--k:${scaleOf(c.it, c.sz)}` }; }).reverse();
  return `<div class="stand">${bg}${at.map(({ c, v }) => `<span class="sh" style="${v};background-image:url(${shade(c.it, c.sz)})"></span>`).join('')}${at.map(({ c, v }) => `<div class="cup" style="${v}"><img src="${cut(c.it, c.sz, 420)}" alt=""></div>${c.who ? `<b class="who" style="${v}">${esc(c.who)}</b>` : ''}`).join('')}</div>`; };
/** the picture of a drink: its film, or the drink on the counter */
export const picture = (i, o = {}) => { const f = film(i); return f ? `<div class="film" data-film="${f.id}"><img src="${o.large ? f.large : f.poster}" alt="" draggable="false"></div>` : one(i, o); };
/** drinks standing on one long counter, one cup each, the name, the price and + under them. All cups of a shelf keep one scale */
export const shelf = (list, cols) => { const rows = [], h = Math.round(80 / Math.max(...list.map((i) => box(i, i.sizes[0]).h))); for (let k = 0; k < list.length; k += cols) rows.push(list.slice(k, k + cols)); return rows.map((r) => `<div class="shelf" style="--n:${rows.length > 1 ? cols : r.length}"><img class="band" src="${url('pic/counter-wide.webp')}" alt="" loading="lazy">${r.map((i) => `<article class="card"><a class="spot" href="#/drink/${i.id}" data-hand-id="${i.id}" tabindex="-1" aria-hidden="true">${one(i, { bare: true, y: 12, h })}</a><h3><a href="#/drink/${i.id}">${name(i)}</a></h3>${buy(i)}</article>`).join('')}</div>`).join(''); };
export const thumb = (i) => { const f = film(i); return f ? `<img src="${f.small}" alt="" loading="lazy" draggable="false">` : `<img class="c" src="${cut(i, i.sizes[0], 150)}" alt="" loading="lazy" draggable="false">`; };
export const wake = (e) => $$('img[data-src]', e).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });

/* numbers change in the same frame as the tap: nothing is drawn again, only the figure */
export const sync = (root = document) => { for (const s of $$('.st[data-i]', root)) { const n = many(s.dataset), o = s.children[1]; if (o.textContent !== String(n || '')) o.textContent = n || ''; s.classList.toggle('on', n > 0); s.children[0].tabIndex = n ? 0 : -1; } for (const t of $$('[data-n]', root)) { const n = shop.of(t.dataset.n, t.dataset.nz); t.textContent = n || ''; t.hidden = !n || (!!t.dataset.nz && n === shop.of(t.dataset.n) && t.parentElement.ariaChecked === 'true'); } };
addEventListener('click', (e) => { const p = e.target.closest?.('[data-pick]'); if (p) { e.preventDefault(); return choose(p.closest('[data-buy]').dataset.buy, p.dataset.pick); } const b = e.target.closest?.('.st [data-by]'); if (!b) return; e.preventDefault(); const s = b.parentElement.dataset; b.dataset.by > 0 ? put(s.i, s.z) : take(s.i, s.z); });
addEventListener('keydown', (e) => { const p = e.target.closest?.('[data-pick]'), d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!p || !d) return; e.preventDefault(); e.stopPropagation(); const l = [...p.parentElement.children], n = l[(l.indexOf(p) + (e.key.length > 9 ? d * (shop.dir === 'rtl' ? -1 : 1) : d) + l.length) % l.length]; choose(p.closest('[data-buy]').dataset.buy, n.dataset.pick); n.focus(); }, true);
export const minis = (n = 4) => shop.cups.slice(-n).map((c) => `<img src="${cut(c.it, c.sz, 150)}" alt="" style="--k:${scaleOf(c.it, c.sz)}">`).join('');
