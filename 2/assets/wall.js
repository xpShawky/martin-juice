// The wall of coolers. The cabinets are rendered pictures; every cup stands in them by the same camera, so the row behind
// a cup is really behind it. All lengths are metres; --m is how many pixels a metre is on this screen.
import { shop } from '../../shared/shop.js'; import { swap, warm } from '../../shared/ui/swap.js'; import { t } from './words.js';
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const C = .21, ST = .025, D = 2.2, ROW = .105, FRAME = .18504 * .955, ASPECT = 1100 / 1500, Z1 = .835;
export const isHot = (i) => /^h_/.test(i.pic || ''), zone = (i) => (isHot(i) ? 'hot' : i.group === 'gelato' ? 'gelato' : 'cold');
const f4 = (n) => n.toFixed(4), rtl = () => shop.dir === 'rtl';
/** the smaller of two sizes that share one picture is drawn smaller: the picture says which is which */
export const grow = (i, z) => { const k = i.sizes.indexOf(z); return k >= 0 && k < i.sizes.length - 1 && i.sizes[k + 1].pic === z.pic ? .885 : 1; };
export const full = (i, z) => `${shop.t(i.name)}${z && shop.t(z.label) ? ' ' + shop.t(z.label) : ''}`;

/* ---------- outside a drink has one picture, one price and one plus: the size is asked on its own page ---------- */
const pick = new Map();   // drink id -> the size chosen on its page
export const sizeOf = (i) => i.sizes.find((z) => z.id === pick.get(i.id)) || i.sizes.find((z) => shop.of(i.id, z.id)) || i.sizes[0] || null;
const price = (z) => `<span class="pr"><b>${z.price}</b> ${shop.w('egp')}</span>`;
const step = (i, z, cls, word) => { const nm = cls ? shop.t(i.name) : full(i, z); return `<div class="row ${cls}" data-i="${i.id}" data-z="${z.id}"><button type="button" class="add" aria-label="${esc(`${shop.w('add')}: ${nm}, ${shop.money(z.price)}`)}">${word}<i class="plus"></i></button><button type="button" class="less" aria-label="${esc(`${shop.w('less')}: ${nm}`)}" hidden></button><output class="n" hidden></output></div>`; };
export const ask = () => `<a class="ask" href="tel:${shop.hotline}">${shop.w('ask')}</a>`;
export const row = (i) => (i.sizes.length ? step(i, i.sizes[0], 'out', price(i.sizes[0])) : ask());
export const tag = (i, h = 3) => `<div class="tag"><h${h} class="nm${shop.t(i.name).length > 17 ? ' long' : ''}"><a href="#/drink/${i.id}" tabindex="-1">${esc(shop.t(i.name))}</a></h${h}>${row(i)}</div>`;
/** on the page of a drink: which size, then how many */
export const ctl = (i) => { const z = sizeOf(i); if (!z) return `<div class="ctl">${ask()}</div>`; const two = i.sizes.length > 1; return `<div class="ctl" data-i="${i.id}">${two ? `<div class="seg" role="group" aria-label="${esc(`${shop.w('size')}: ${shop.t(i.name)}`)}">${i.sizes.map((s) => `<button type="button" class="z" data-size="${s.id}" aria-pressed="${s === z}"><span class="sz">${esc(shop.t(s.label))}</span>${price(s)}<em hidden></em></button>`).join('')}</div>` : `<p class="only">${price(z)}</p>`}${step(i, z, two ? '' : 'lone', `<span class="word">${shop.w('add')}</span>`)}</div>`; };
/** one picture of a drink, standing on the bottom edge of its frame */
export const shot = (i, { px = 320, cls = '', lazy = false, sizes = '', hand = `data-hand-id="${i.id}"`, style = '', alt = '', z = i.sizes[0] } = {}) => `<span class="shot ${cls}" ${hand} data-px="${px}" data-sizes="${sizes}" style="--g:${cls && z ? grow(i, z) : 1};${style}"><img alt="${esc(alt)}" draggable="false" decoding="async" ${lazy ? 'data-' : ''}src="${shop.img(i, z?.id, px)}"${sizes ? ` srcset="${shop.srcset(i, z?.id)}" sizes="${sizes}"` : ''}></span>`;
/** the cup itself becomes the larger or the smaller one, from its foot, in a fifth of a second; the price changes in the same moment */
export function choose(id, size, root) {
  const i = shop.item(id), z = i.sizes.find((s) => s.id === size), was = sizeOf(i); if (!z || z === was) return; pick.set(id, size); const up = i.sizes.indexOf(z) > i.sizes.indexOf(was);
  const c = root.querySelector('.ctl'), r = c.querySelector('.row'); c.querySelectorAll('.z').forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === size)); r.dataset.z = size; r.querySelector('.add').setAttribute('aria-label', `${shop.w('add')}: ${full(i, z)}, ${shop.money(z.price)}`); r.querySelector('.less').setAttribute('aria-label', `${shop.w('less')}: ${full(i, z)}`);
  for (const s of root.querySelectorAll('.cup .shot')) { s.style.setProperty('--g', grow(i, z)); const m = s.querySelector('img:last-of-type'); if (was.pic !== z.pic) swap(s, shop.img(i, size, s.dataset.px), { ...(s.dataset.sizes ? { srcset: shop.srcset(i, size), sizes: s.dataset.sizes } : {}), alt: m.alt, ms: 200, grow: up ? .8 : 1.22 }); }
  count(root);
}
/* ---------- numbers: one look at the basket, written wherever a price stands ---------- */
export function count(root = document) {
  for (const r of root.querySelectorAll('.row')) { const n = r.classList.contains('out') ? shop.of(r.dataset.i) : shop.of(r.dataset.i, r.dataset.z), o = r.querySelector('.n'), l = r.querySelector('.less'); if (o.textContent === String(n)) continue; o.textContent = n; o.hidden = l.hidden = !n; r.classList.toggle('has', !!n); }
  for (const b of root.querySelectorAll('.z')) { const id = b.closest('.ctl').dataset.i, n = shop.of(id, b.dataset.size), e = b.querySelector('em'); e.textContent = n; e.hidden = !n || (b.getAttribute('aria-pressed') === 'true' && n === shop.of(id)); }
}
/** the next cup steps up to the front of the shelf */
const still = matchMedia('(prefers-reduced-motion: reduce)');
export const stepUp = (r) => { const s = r.closest('.it')?.querySelector('.shot'); if (s && !still.matches) s.animate([{ transform: 'scale(.93)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' }); };

/* ---------- a cabinet ---------- */
// every medium stands one step nearer to the glass than the tall cups and the bottles, so it is seen larger
export const near1 = (i) => (/^[rg]_/.test(i.sizes[0]?.pic || i.pic || '') ? 1.17 : 1);
function shelf(list, { W, ch, cls = '', style = '', plate = '' }) {
  const s = D / (D + ROW), dir = rtl() ? -1 : 1, k = list.length;
  return `<ul class="shelf ${cls}" style="${style}">${plate}${list.map((i, n) => { const x = (n - (k - 1) / 2) * C * dir, h = FRAME / .955 * s * near1(i), w = h * ASPECT; return `<li class="it" data-id="${i.id}"><a class="cups" href="#/drink/${i.id}" aria-label="${esc(shop.t(i.name))}">${shot(i, { lazy: true, style: `width:calc(var(--m)*var(--k)*${f4(w)});height:calc(var(--m)*var(--k)*${f4(h)});left:calc(var(--m)*(${f4(C / 2 + x * (s - 1))} - var(--k)*${f4(w / 2)}));bottom:calc(var(--m)*${f4(ch * (1 - s))})` })}</a>${tag(i)}</li>`; }).join('')}</ul>`;
}
const halves = (l, cols) => (l.length > cols || l.length > 2 ? [l.slice(0, Math.ceil(l.length / 2)), l.slice(Math.ceil(l.length / 2))] : l.length === 2 && cols === 2 ? [l, []] : [l, []]);
export const wide = matchMedia('(min-width:700px)');
/** the stops along the wall, from the catalogue as it is today */
export function stations(match = () => true, found = '') {
  const S = [], items = shop.items.filter(match);
  if (found) { const l = items.filter((i) => zone(i) === 'cold'); if (l.length) S.push({ id: 'found', name: found, zone: 'cold', items: l }); const g = items.filter((i) => zone(i) === 'gelato'); if (g.length) S.push({ id: 'gelato', name: shop.t(shop.groups.find((x) => x.id === 'gelato')?.name), zone: 'gelato', items: g }); } else
  for (const g of shop.groups) { const l = items.filter((i) => i.group === g.id && !isHot(i)); if (l.length) S.push({ id: g.id, name: shop.t(g.name), zone: g.id === 'gelato' ? 'gelato' : 'cold', items: l, warm: shop.items.some((i) => i.group === g.id && isHot(i)) }); }
  const cold = S.filter((s) => s.zone === 'cold'), gel = S.filter((s) => s.zone === 'gelato'), h = items.filter(isHot);
  if (h.length) gel.push({ id: 'hot', name: t('hot'), zone: 'hot', items: h }); return [...cold, ...gel];
}
const pic = (n, c = 'plate') => `<img class="${c}" alt="" draggable="false" decoding="async" data-src="assets/${n}.webp">`;
const signOf = (s) => `<div class="sign${s.zone === 'hot' ? ' warm' : ''}"><div><h2>${esc(s.name)}</h2></div>${s.warm ? `<a href="#/at/hot">${t('hotHere')}</a>` : ''}</div>`;
const leaf = `<div class="leaf" aria-hidden="true"><canvas class="mist"></canvas><i class="glass"></i><i class="frame"></i><i class="handle"></i><i class="edge"></i></div>`;
export function mod(s, part, k) {
  const big = wide.matches, n = s.zone === 'hot' ? 3 : s.zone === 'gelato' ? 2 : part.length > 4 ? 3 : 2, W = (big ? n : 2) * C + 2 * ST; let inside = '';
  if (big) {
    const rows = s.zone === 'cold' ? halves(part, n) : [part], zs = s.zone === 'cold' ? [.499, .161] : [.44];
    const src = s.zone !== 'cold' ? s.zone : n === 2 && (s.id === 'found' || part.length < 3) ? 'none2' : s.id === 'found' ? 'fresh' : n === 3 ? (/family/.test(s.id) ? 'family' : 'fresh') : /(shakes|coffee|season)$/.exec(s.id)?.[1] || 'shakes';
    inside = pic('door-' + src) + signOf(s) + rows.map((r, j) => (r.length ? shelf(r, { W, ch: .66 - zs[j], style: `top:calc(var(--m)*${f4(Z1 - zs[j])})` }) : '')).join('');
  } else {
    const bays = []; let l = [...part]; if (s.zone === 'hot' && l.length % 2) bays.push(l.splice(0, 1)); while (l.length) bays.push(l.splice(0, 2));
    inside = pic(s.zone === 'hot' ? 'top-hot' : 'top', 'cap') + signOf(s) + `<div class="body">` + bays.map((r, j) => shelf(r, { W, ch: s.zone === 'gelato' ? .22 : .30, cls: 'bay', plate: pic(s.zone === 'gelato' ? 'bay-gelato' : s.zone === 'hot' ? (j ? 'bay-hot2' : 'bay-hot') : 'bay') })).join('') + (s.zone === 'cold' ? leaf : '') + `</div>` + pic(s.zone === 'cold' ? 'foot' : 'foot-' + s.zone, 'foot');
  }
  return `<section class="mod ${s.zone}" data-s="${s.id}" data-k="${k}" aria-label="${esc(s.name)}" style="--w:${f4(W)}">${inside}${big && s.zone === 'cold' ? leaf : ''}<i class="dark" aria-hidden="true"></i></section>`;
}
export function wall(root, S) {
  const mods = []; let k = 0;
  for (const s of S) { const cap = s.zone === 'cold' ? 6 : 3, l = [...s.items]; const each = wide.matches ? Math.ceil(l.length / Math.ceil(l.length / cap)) : 99; while (l.length) mods.push(mod(s, l.splice(0, each), k++)); }
  root.innerHTML = mods.join('');
  count(root); near(root); root.querySelectorAll('.mod').forEach((m) => { if (S.find((s) => s.id === m.dataset.s)?.off) { m.classList.add('off'); m.inert = true; } });
}
/** one shelf on its own: the neighbours on the page of a drink */
export function oneShelf(root, list) { const per = wide.matches ? 2 : 2, W = 2 * C + 2 * ST; let h = ''; for (let a = 0; a < list.length; a += per) { const warm = zone(list[a]); h += `<div class="alone ${warm}">${shelf(list.slice(a, a + per), { W, ch: .30, cls: 'bay', plate: pic(warm === 'hot' ? 'bay-hot2' : 'bay') })}</div>`; } root.innerHTML = h; count(root); near(root); }
// pictures are fetched when their cabinet is close, not before: the first visit stays light
let io; const load = (el) => el.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
export function near(root) { io ??= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); e.target.dispatchEvent(new Event('near')); } }), { rootMargin: wide.matches ? '300px 900px' : '260px 0px' }); root.querySelectorAll('.mod,.alone,[data-near]').forEach((m) => io.observe(m)); }

/* ---------- the crate: every cup of the order stands in it ---------- */
const CR = { W: .60, z0: -.03, z1: .17, cam: .62, d: 1.6 };
export function crate(cups, { px = 320, label = '', up = .155 } = {}) {
  const u = px / CR.W, n = cups.length, cols = n <= 15 ? 5 : n <= 28 ? 7 : 9, k = Math.min(1, .108 * 5 / cols / .108), rows = Math.max(3, Math.ceil(n / cols)), list = [...cups], out = [], dir = rtl() ? -1 : 1;
  const tall = (c) => (/^(L_|b_)/.test(c.sz.pic) ? 1 : 0); if (n > cols) list.sort((a, b) => tall(a) - tall(b));
  list.forEach((c, j) => { const r = Math.floor(j / cols), inRow = Math.min(cols, n - r * cols), e = j % cols, y = .055 + (r * .235) / Math.max(2, rows - 1), s = CR.d / (CR.d + y), h = FRAME * k * grow(c.it, c.sz), w = h * ASPECT, x = (e - (inRow - 1) / 2) * (.54 / cols) * dir * s, z = CR.cam + (.006 - CR.cam) * s;
    out.push(`<img alt="" src="${shop.img(c.it, c.sz.id, 320)}" draggable="false" style="width:${(w * s * u).toFixed(1)}px;height:${(h * s * u).toFixed(1)}px;left:${(px / 2 + (x - (w * s) / 2) * u).toFixed(1)}px;bottom:${((z - CR.z0) * u).toFixed(1)}px;z-index:${20 - r}">`); });
  return `<div class="crate" role="img" aria-label="${esc(label || `${t('cups')}: ${n ? shop.drinks(n) : t('free')}`)}" style="width:${px}px;height:${((CR.z1 - CR.z0) * u + (n ? up * u * (rows > 3 ? 1 : .92) : 0)).toFixed(0)}px"><img class="b" src="assets/crate-back.webp" alt="">${out.join('')}<img class="f" src="assets/crate-front.webp" alt=""></div>`;
}
/** one of this drink goes back, whichever size: the plain medium first */
export const putBackAny = (i) => { const l = shop.cart.filter((x) => x.item === i), f = shop.item(i).sizes[0].id, hit = l.find((x) => x.size === f && !x.note && !x.who) || l.find((x) => x.size === f) || l.at(-1); if (hit) shop.qty(hit.key, hit.qty - 1); };
/** taking and putting back, from anywhere. A noted cup goes back when no plain one is left */
export const take = (i, z, note = '') => (note ? shop.add(i, z, 1, note) : shop.step(i, z, 1));
export function putBack(i, z, note = '') { const l = shop.cart.filter((x) => x.item === i && x.size === z), hit = l.find((x) => (x.note || '') === note && !x.who) || l.at(-1); if (hit) shop.qty(hit.key, hit.qty - 1); }
