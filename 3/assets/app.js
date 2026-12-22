import { shop } from '../../shared/shop.js';
import { route } from '../../shared/ui/route.js';
import { opening } from '../../shared/ui/opening.js';
import { Row } from '../../shared/ui/reels.js';
import { warm } from '../../shared/ui/swap.js';
import { Scene, RATIO } from './scene.js';
import { Rail } from './rail.js';
import { Line, become } from './line.js';
import { round } from './round.js';
import { ink, onInk } from './ink.js';
import { T, ROUNDS } from './words.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const L = (k, ...a) => { const v = T[shop.lang][k]; return typeof v === 'function' ? v(...a) : v; }, w = shop.w, nm = (i) => shop.t(i.name), lb = (z) => shop.t(z?.label);
const put = (el, html) => { if (el._html !== html || !el.firstChild) { el._html = html; el.innerHTML = html; } }; // redraw only what changed: a button must not be replaced under the finger
const wide = () => innerWidth >= 900, rtl = () => shop.dir === 'rtl', tel = () => `tel:${shop.hotline}`, egp = (n) => `<span class="egp"><b>${n}</b> ${w('egp')}</span>`;
const say = (t) => { $('#say').textContent = ''; requestAnimationFrame(() => ($('#say').textContent = t)); };
const IC = { // drawn for this site: one round line, the weight of the marker
  menu: '<path d="M4 7.5h16M4 12.5h16M4 17.5h10"/>', cup: '<path d="M5.2 6.2h13.6l-1.5 13.1a1.6 1.6 0 0 1-1.6 1.4H8.3a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M13 6 14.7 2.4"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', go: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>', plus: '<path d="M12 5.5v13M5.5 12h13"/>', minus: '<path d="M5.5 12h13"/>', play: '<path d="M8.5 5.8v12.4L18.6 12z" fill="currentColor"/>',
  tel: '<path d="M6.4 3.8h2.9l1.5 4-2 1.6a12 12 0 0 0 5.8 5.8l1.6-2 4 1.5v2.9a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.4 6a2 2 0 0 1 2-2.2z"/>', pen: '<path d="M5 19l1-4L16.3 4.7a1.6 1.6 0 0 1 2.3 0l.7.7a1.6 1.6 0 0 1 0 2.3L9 18z"/>',
};
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- a drink as it stands ---------- */
// foot: half the width of the base; tall: how much of the frame it fills; who: where a name can be written without touching the print (x, y, width, height, radius of the cup there, lean)
const KIND = {
  L: { foot: .25, tall: .86, who: { x: .60, y: .256, w: .42, h: .15, r: .35, tilt: -.07 } },
  r: { foot: .20, tall: .66, who: { x: .5, y: .886, w: .375, h: .165, r: .25, tilt: -.05 } },
  R: { foot: .20, tall: .73, who: { x: .635, y: .575, w: .27, h: .115, r: .29, tilt: -.06 } },
  h: { foot: .20, tall: .61, who: { x: .5, y: .872, w: .335, h: .18, r: .225, tilt: -.06 } },
  b: { foot: .27, tall: .92, who: { x: .5, y: .42, w: .48, h: .14, r: .29, tilt: -.04 } },
  g: { foot: .22, tall: .66, who: { x: .5, y: .66, w: .4, h: .1, r: .27, tilt: -.05 } },
};
const TALL = { g_softlotus: 0.75, h_choco: 0.91, h_marsh: 0.75, r_blast: 0.75, r_chocoberry: 0.73, r_chocopom: 0.59, r_mochacoconut: 0.75, r_shake: 0.73 }; // measured: pictures that are not as tall as their kind
const PALE = new Set(['b_sobia', 'b_sobiaberry']), BOBA = { ...KIND.r, who: { x: .5, y: .447, w: .44, h: .105, r: .29, tilt: -.04 }, white: true };
const kind = (pic) => (pic === 'r_bobacoffee' ? BOBA : KIND[/^r_(shake|mocha|blast|choco)/.test(pic) ? 'R' : pic[0]] || KIND.r);
const twins = (it) => it.sizes.length === 2 && it.sizes[0].pic === it.sizes[1].pic; // one photograph for two sizes: the smaller is drawn smaller
const scaleOf = (it, z) => (twins(it) && z === it.sizes[0] ? .88 : 1), picOf = (it, z) => z?.pic || it.pic, tallPic = (p) => TALL[p] || kind(p).tall, tallOf = (it, z) => tallPic(picOf(it, z)) * scaleOf(it, z);
const shadeOf = (it, z) => { const c = z?.color || it.color || [.5, .3, .3]; return /^[hg]/.test(picOf(it, z)) ? [.34, .30, .31] : c.map((v) => Math.min(.9, .2 + v * v * .6)); }; // what is left of the light behind it
const url = (it, z, p = 320) => shop.img(it, z?.id, p);
const fit = (css) => { const n = css * Math.min(3, devicePixelRatio || 1); return n <= 350 ? 320 : n <= 800 ? 640 : 1100; }; // the smallest file that is still sharp
const pic = (it, z, p, extra = '') => `<img class="pic" src="${url(it, z, p)}" alt="" width="1100" height="1500" draggable="false" decoding="async" style="--s:${scaleOf(it, z)}" ${extra}>`;
const named = (it, z, who, css) => { const p = picOf(it, z), k = kind(p), t = String(who || '').trim(), s = t.length > 12 && t.includes(' ') ? t.split(' ')[0] : t; return s ? ink(s.length > 13 ? s.slice(0, 12) + '…' : s, k.who, k.white || (p[0] === 'b' && !PALE.has(p)), css * Math.min(2, devicePixelRatio || 1)) : ''; };
/** the cup with its name on it, as one body that can grow or shrink from its foot */
const body = (it, z, p, who, css, extra = '') => { const s = scaleOf(it, z); return `<span class="body" style="--s:${s}">${pic(it, z, p, extra).replace(/ style="--s:[^"]*"/, '')}${named(it, z, who, css * s)}</span>`; };
const main = (it) => it.sizes[0] || null; // outside its own page a drink is one cup with one price
const stepper = (it) => { const n = shop.of(it.id); return `<span class="st" data-i="${it.id}"><button type="button" class="mi" data-by="-1" aria-label="${w('less')}: ${esc(nm(it))}" ${n ? '' : 'hidden'}>${ic('minus')}</button><b aria-hidden="${!n}">${n || ''}</b><button type="button" class="pl" data-by="1" aria-label="${w('more')}: ${esc(nm(it))}">${ic('plus')}</button></span>`; };
/** one drink anywhere outside its page: one picture, the name, one price, one plus */
const card = (it, p, { lazy = false, held = false } = {}) => `<div class="card" data-slide data-item="${it.id}"${held ? ' data-held' : ''}><span class="cup" data-open="${it.id}"${held ? ` style="--fit:${Math.min(1, .72 / tallOf(it, main(it))).toFixed(3)}"` : ''}>${held ? '' : pic(it, main(it), p, `data-hand-id="${it.id}" ${lazy ? 'loading="lazy"' : ''}`)}</span><div class="tick"><a class="nm" href="#/drink/${it.id}">${esc(nm(it))}</a>${it.sizes.length ? `<div class="rw">${egp(main(it).price)}${stepper(it)}</div>` : `<a class="askb" href="${tel()}">${w('ask')}</a>`}</div></div>`;

/* ---------- the room: one canvas, moved to the page that needs it ---------- */
const cv = document.createElement('canvas'); cv.id = 'gl'; cv.setAttribute('aria-hidden', 'true');
const scene = new Scene(cv), FRONT = [0xf4, 0xee, 0xed].map((v) => v / 255); let room = null, rail = null, line = null, geo = null, state = 1, lineCups = [];
const roomHTML = (onWall, onFront) => `<div class="room"><div class="back"></div><div class="wall">${onWall}</div><div class="line"></div><div class="front">${onFront}</div></div>`;
/** the patch of window light: from xl to xr on the wall, its middle at height z above the counter, h high */
const SUN = (W, xl, xr, z, h, c = .5) => { const a = .95, x = W * 1.15, d = (x - xr) / a, pw = (xr - xl) / a; return { to: { a, c, x, d, z: z - h / 2 + c * (d + pw / 2), pw, ph: h, e: wide() ? 44 : 24 }, from: { d: d - pw * 1.7, z: z - h / 2 + c * (d + pw / 2) - c * pw * 1.2 } }; };
function enter(page, g) { // g: { W, H, tile, counter: { y, d }, line, sun }
  room = $('.room', page); geo = g; if (cv.parentElement !== $('.back', room)) $('.back', room).append(cv); room.classList.toggle('nogl', !scene.ok); room.style.height = g.H + 'px';
  for (const [k, v] of Object.entries({ cy: g.counter.y, cd: g.counter.d, ff: g.H - g.counter.y - g.counter.d, tile: g.tile })) room.style.setProperty('--' + k, v + 'px');
  scene.cups = []; scene.layout({ w: g.W, h: g.H, tile: g.tile, tx: rtl() ? g.W : 0, counter: g.counter, front: FRONT, sun: g.sun });
}
const paint = () => { scene.cups = lineCups; scene.wake(); };
const lineOpts = {
  html: (c) => body(c.it, c.sz, fit(geo.line.w), c.who, geo.line.w), pic: (c) => picOf(c.it, c.sz) + scaleOf(c.it, c.sz), tall: (k) => { const [, p, s] = /^(.*?)([\d.]+)$/.exec(k); return tallPic(p) * Number(s); },
  label: (c) => L('cupIs', nm(c.it), c.who), onTap: (c, el) => (c.offer ? (takeOffer(), openCup(round.list[c.at]?.id)) : openCup(c.id, el)), onPull: (c) => drop(c.id),
  paint: () => { if (!line) return; lineCups = line.units().map((u) => ({ x: u.x, y: u.y, w: u.w * scaleOf(u.c.it, u.c.sz), lift: u.lift, a: u.a, pic: url(u.c.it, u.c.sz), col: shadeOf(u.c.it, u.c.sz), foot: kind(picOf(u.c.it, u.c.sz)).foot })); paint(); },
};
const lit = () => scene.wake();

/* ---------- what stands on the counter ---------- */
const MAX = () => 10; let pick = null; // pick: which ready round is shown while the order is empty
const okCup = (i, z) => { const it = shop.item(i), s = it?.sizes.find((q) => q.id === z) || (z === undefined && it?.sizes[0]); return s ? { it, sz: s } : null; };
const offers = () => {
  const o = ROUNDS.map((r) => ({ id: r.id, name: L('rounds')[r.id], cups: r.cups.map(([i, ar, en]) => { const k = okCup(i); return k && { ...k, who: shop.lang === 'ar' ? ar : en }; }) })).filter((r) => r.cups.every(Boolean)), last = shop.last;
  if (last && !['new', 'preparing'].includes(last.status)) { const c = last.cart.flatMap((l) => { const k = okCup(l.item, l.size); return k ? Array.from({ length: l.qty }, () => ({ ...k, who: l.who, note: l.note })) : []; }); if (c.length) o.unshift({ id: 'last', name: L('usual'), cups: c, last: true }); }
  return o.map((r) => ({ ...r, sum: r.cups.reduce((t, c) => t + c.sz.price, 0) }));
};
const offer = () => { const o = offers(); return o.find((r) => r.id === pick) || o[0]; };
const takeOffer = (id) => { const o = offers().find((r) => r.id === id) || offer(); if (!o) return; round.fill(o.cups); shop.tick(); say(`${shop.drinks(shop.count)}${L('and')}${shop.money(shop.total)}`); };
const onCounter = () => { if (round.list.length) return round.list.slice(-MAX()); const o = offer(); return o ? o.cups.slice(0, MAX()).map((c, i) => ({ id: `o-${o.id}-${i}`, at: i, offer: true, who: '', ...c })) : []; };
/** total and one button, at the end of the counter */
const end = () => `<div class="end"><p class="tot" aria-live="off"></p><button type="button" class="key" data-key></button></div>`;

/* ---------- home ---------- */
const gi = (i) => shop.groups.findIndex((g) => g.id === i.group), all = () => shop.items.filter((i) => i.sizes.length).concat(shop.items.filter((i) => !i.sizes.length)).sort((a, b) => gi(a) - gi(b));
let shelf = [], railAt = 0, kept = null; // the home page is built once per language and kept, so coming back is instant
function homeGeo() {
  const W = document.documentElement.clientWidth, vh = innerHeight, R = rtl();
  if (wide()) {
    const top = 72, V = Math.max(650, Math.min(1200, vh)) - top, u = V / 828, fw = Math.round(182 * Math.min(1.15, Math.max(.74, u))), f = u < .8 ? 70 : 84, H = Math.round(V - fw * 1.02 - (u < .8 ? 100 : 112)), d = Math.round(98 * u), cy = H - f - d, foot = cy + d * .62, pad = Math.max(32, W * .04), n = Math.max(4, Math.min(7, Math.round(W / 232)));
    const side = Math.min(470, W * .3), xl = R ? W * .08 : W * .42, xr = R ? W * .56 : W * .90;
    return { W, H, u, pad, side, tile: Math.round(178 * Math.max(.85, u)), counter: { y: cy, d }, n, step: W / (n + .56), lead: (W - n * W / (n + .56)) / 2 - Math.max(0, pad - (W / (n + .56) - fw * .62) / 2), fw, line: { w: Math.min(W * .30, (foot - 26) / 1.17), y: foot, deep: d * .4 }, sun: SUN(W, xl, xr, cy * .42, cy * 1.15) };
  }
  const tab = W >= 600, bar = 72, V = Math.max(536, vh - 56 - bar), tiny = V < 590, H = Math.round(V * (tiny ? .51 : .56)), f = 52, d = Math.round(H * .125), cy = H - f - d, foot = cy + d * .62, low = V - H;
  return { W, H, pad: 16, side: 0, tile: tab ? 128 : 92, counter: { y: cy, d }, n: tab ? 3 : 1, step: tab ? W / 3.42 : W * .5, fw: Math.round(Math.min(230, (low - (tiny ? 98 : 142)) / 1.02)), line: { w: Math.min(tab ? 300 : 220, (foot - 62) / 1.0), y: foot, deep: d * .4 }, sun: SUN(W, W * .12, W * .94, cy * .40, cy * 1.0) };
}
function home() {
  const p = $('#p-home'); if (kept?.lang === shop.lang) { rail = kept.rail; line = kept.line; syncSteps(); return sizeHome(true); } shelf = all(); const star = shop.items.find((i) => i.id === 'fresh-juices-orange') || shelf[0], m = madeOf(star.id);
  p.innerHTML = roomHTML(`<h1>${L('h1')}</h1>`, `<div class="rounds"></div>${end()}`) +
    `<section class="row" aria-label="${w('menu')}"><div class="rail" id="rail">${shelf.map((i) => card(i, 320, { held: true })).join('')}</div><button type="button" class="ar pre" data-go="-1" aria-label="${L('prev')}">${ic('go', 'fl')}</button><button type="button" class="ar nxt" data-go="1" aria-label="${L('next')}">${ic('go')}</button><p class="cnt"><span class="at" dir="ltr"></span><a class="tx" href="#/menu">${L('all')}</a></p></section>` +
    (m ? `<section class="made solo"><div class="hd"><h2>${star.id === 'fresh-juices-orange' ? L('howOrange') : esc(nm(star))}</h2><div class="rw">${egp(main(star).price)}${stepper(star)}</div></div>${steps(m)}</section>` : '') + branchHTML('h2');
  runSteps(p);
  rail = new Rail($('#rail'), { label: w('menu'), start: railAt, onChange: railMoved, paint: (s) => { const near = $$('.card', $('#rail')); if (!s.length) return; for (let k = Math.max(0, s[0].k - 1); k <= Math.min(near.length - 1, s.at(-1).k + 1); k++) if ('held' in near[k].dataset) { delete near[k].dataset.held; $('.cup', near[k]).innerHTML = pic(shelf[k], main(shelf[k]), wide() ? fit(geo.fw) : 320, `data-hand-id="${shelf[k].id}"`); } } });
  line = new Line($('.line', p), lineOpts); kept = { lang: shop.lang, rail, line }; sizeHome(true);
}
// on sharp screens the drink in front gets a sharper picture once the row rests and nobody is waiting for anything
let sharpT = 0; const sharpen = () => { clearTimeout(sharpT); if (geo?.n !== 1 || fit(geo.fw) < 640) return; sharpT = setTimeout(() => { const it = shelf[rail?.i], m = it && $('.pic', $$('#rail .card')[rail.i]), u = it && url(it, main(it), 640); if (!m || m.src === u || route.now.page !== 'home') return; const i = new Image(); i.src = u; i.decode().then(() => { m.src = u; }, () => {}); }, 900); };
function sizeHome(quiet) { const p = $('#p-home'); enter(p, homeGeo()); p.style.setProperty('--fw', geo.fw + 'px'); p.style.setProperty('--step', geo.step + 'px'); p.style.setProperty('--pad', geo.pad + 'px'); drawHome(quiet); rail.size(geo.step, geo.n, geo.W, geo.lead); railMoved(rail.i); }
function drawHome(quiet) {
  const p = $('#p-home'), n = round.list.length, o = n ? null : offer(), g = geo, cups = onCounter(); p.classList.toggle('has', !!n);
  const side = cups.length > 4 ? 0 : g.side; line.set(cups, { x0: g.pad + (rtl() ? 0 : side), x1: g.W - g.pad - (rtl() ? side : 0), y: g.line.y, w: g.line.w, deep: g.line.deep, gap: g.line.w * (g.side ? .80 : .74) }, { quiet });
  $('h1', p).classList.toggle('off', cups.length > 4 && !!g.side);
  put($('.rounds', p), n ? `<p>${L('hint')}</p>` : `<div role="group" aria-label="${L('start')}">${offers().map((r) => `<button type="button" data-round="${r.id}" aria-pressed="${r.id === o?.id}">${esc(r.name)}</button>`).join('')}</div>`); till(p, o);
}
function till(p, o) { const n = shop.count, v = $('.tot', p), b = $('.end .key', p); if (!v) return; v.innerHTML = n ? egp(shop.total) : o ? egp(o.sum) : ''; b.textContent = n ? w('checkout') : o?.last ? L('usualGo') : o ? L('take', o.cups.length) : L('go'); b.dataset.key = n ? 'order' : 'take'; }
function railMoved(k) { railAt = k; sharpen(); const p = $('#p-home'), n = geo?.n || 1; $('.at', p).textContent = n > 1 ? `${k + 1}–${Math.min(shelf.length, k + n)} / ${shelf.length}` : `${k + 1} / ${shelf.length}`; $('[data-go="-1"]', p).disabled = k <= 0; $('[data-go="1"]', p).disabled = k >= shelf.length - n; }

/* ---------- the menu: every group on its own white shelf, its name standing at the beginning ---------- */
function menu(at) {
  const p = $('#p-menu'), px = fit(wide() ? 220 : 165); $('.tb', p)?.remove();
  p.innerHTML = `<div class="tabs" role="group" aria-label="${w('menu')}"><div class="tb">${shop.groups.map((g) => `<button type="button" data-g="${g.id}">${esc(shop.t(g.name))}</button>`).join('')}</div></div><h1 class="sr">${w('menu')}</h1>${shop.groups.map((g, i) => { const t = shop.in(g.id); return t.length ? `<section class="shelf" id="g-${g.id}" data-g="${g.id}" style="--n:${t.length}"><h2>${esc(shop.t(g.name))}</h2>${t.map((x) => card(x, px, { lazy: i > (wide() ? 1 : 0) })).join('')}</section>` : ''; }).join('')}`;
  const tb = $$('.tb button', p), mark = (g) => tb.forEach((b) => { const on = b.dataset.g === g; b.toggleAttribute('data-on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); if (on) { const t = b.parentElement, r = b.getBoundingClientRect(), q = t.getBoundingClientRect(); if (r.left < q.left || r.right > q.right) t.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2 }); } });
  menu.mark = () => { let g = shop.groups[0].id; for (const s of $$('.shelf', p)) if (s.getBoundingClientRect().top < 190) g = s.dataset.g; if (menu.want && performance.now() < menu.till) g = menu.want; if (g !== menu.g) { menu.g = g; mark(g); } }; menu.g = null; menu.mark(); if (at) requestAnimationFrame(() => toGroup(at, true));
}
const toGroup = (g, now) => { const s = $(`#g-${g}`); if (!s) return; menu.want = g; menu.till = performance.now() + 900; scrollTo({ top: Math.max(0, s.getBoundingClientRect().top + scrollY - (wide() ? 60 : 52)), behavior: now ? 'instant' : 'smooth' }); menu.mark(); };

/* ---------- how it is really made: Martin's own films, one step after the other. They run by themselves, in order, while they stand in the middle of the screen; a press jumps to a step or stops the running one ---------- */
let making = {}; const madeReady = fetch(new URL('../../shared/making/making.json', import.meta.url)).then((r) => r.json()).then((j) => { for (const [k, v] of Object.entries(j)) for (const i of v.items || []) making[i] = { ...v, k, steps: k === 'shake' && /caramel/.test(i) ? v.steps.slice(0, 4) : v.steps }; }, () => {});
const madeOf = (id) => making[id], STILL = { 'mango-1.webp': 'assets/mango-in.webp', 'mango-blast-1.webp': 'assets/mango-in.webp' }; // that film opens on an empty jar: its still is a moment later, when the fruit is in
const steps = (m) => `<ol class="steps3" style="--n:${m.steps.length}">${m.steps.map((s) => `<li><button type="button" data-film="../shared/making/${s.film}" aria-label="${L('play')}: ${esc(shop.t(s))}"><img src="${STILL[s.poster] || '../shared/making/' + s.poster}" alt="" width="720" height="1280" loading="lazy" decoding="async"><i>${ic('play')}</i></button><span>${esc(shop.t(s))}</span></li>`).join('')}</ol>`;
const along = (box, el) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; // the strip moves with the running step, never the page
let rows = []; const runSteps = (p) => { rows = rows.filter((x) => x.box.isConnected || x.end()); const ol = $('.steps3', p); if (!ol) return; const el = $$('[data-film]', ol); rows.push(ol._row = new Row(ol, el.map((b) => ({ el: b, src: b.dataset.film })), { change: (k) => along(ol, el[k]) })); };
const film = (b) => { const ol = b.closest('.steps3'); ol._row.toggle($$('[data-film]', ol).indexOf(b)); };

/* ---------- one drink: one cup, the size, whose it is ---------- */
let dr = null; // the drink being looked at: { it, z, last: the cup on the counter that the two fields describe }
const twoIn = (it) => it.sizes.length > 1 && it.sizes.every((z) => shop.of(it.id, z.id)); // each size shows its own number only when both are in the order
const sizeBtns = (it) => it.sizes.map((z) => `<button type="button" role="radio" data-size="${z.id}" aria-checked="${z === dr.z}"><span>${lb(z)}</span> <b>${z.price}</b>${twoIn(it) ? `<i>${shop.of(it.id, z.id)}</i>` : ''}</button>`).join('');
const addBtn = () => { const n = shop.of(dr.it.id, dr.z.id); return n ? `<span class="st big"><button type="button" class="mi" data-dr="-1" aria-label="${w('less')}">${ic('minus')}</button><b>${n}</b><button type="button" class="pl" data-dr="1" aria-label="${w('more')}">${ic('plus')}</button></span>` : `<button type="button" class="key" data-dr="1">${L('addIt')}</button>`; };
function drink(id) {
  const p = $('#p-drink'), it = shop.item(id); rail = line = null; lineCups = []; if (!it) { dr = null; p.innerHTML = `<div class="lost"><h1>${L('nf')}</h1><a class="key" href="#/menu">${L('all')}</a></div>`; return; }
  dr = { it, z: main(it), last: null }; const g = shop.groups.find((x) => x.id === it.group), sib = shop.in(it.group).filter((x) => x !== it), s = shop.suggest()?.item, next = [...new Set([...(s && s !== it ? [s] : []), ...sib, ...shop.items.filter((x) => x.sizes.length && x.group !== it.group)])].slice(0, wide() ? 5 : 4), m = madeOf(id), z = dr.z;
  p.innerHTML = roomHTML(`<a class="bk" href="#/menu/${it.group}" aria-label="${w('back')}: ${esc(shop.t(g?.name))}">${ic('go', 'fl')}</a><div class="title"><h1 class="${nm(it).length > 14 ? 'long' : nm(it).length > 7 ? 'mid' : ''}">${esc(nm(it))}</h1>${rtl() ? `<p class="brush" lang="en" dir="ltr">${esc(it.name.en)}</p>` : ''}</div><div class="one"><span class="cup"></span></div>`,
    it.sizes.length ? `<div class="buy">${it.sizes.length > 1 ? `<div class="seg sz" role="radiogroup" aria-label="${w('size')}"></div>` : `<p class="tot">${egp(z.price)}</p>`}<label class="fld"><span>${w('who')}</span><input id="dwho" class="hand" maxlength="18" autocomplete="off" enterkeyhint="done" placeholder="${wide() ? L('whoPh') : w('who')}"></label><label class="fld"><span>${L('note')}</span><input id="dnote" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${wide() ? L('notePh') : L('note')}"></label><div class="add"></div></div>` : `<div class="buy ask"><a class="key" href="${tel()}">${ic('tel')}${w('ask')}</a></div>`) +
    (m ? `<section class="made"><h2>${L('how')}</h2>${steps(m)}</section>` : '') + `<section class="shelf near" style="--n:${next.length}"><h2>${L('with')}</h2>${next.map((x) => card(x, fit(wide() ? 220 : 165), { lazy: true })).join('')}</section>`;
  runSteps(p);
  sizeDrink(); drawBuy(); for (const q of it.sizes) { warm(url(it, q, fit(geo.fw))); scene.pic(url(it, q)); }
}
function sizeDrink() {
  const p = $('#p-drink'); if (!dr || !$('.room', p)) return; const W = document.documentElement.clientWidth, w9 = wide(), top = w9 ? 72 : 56, bar = 72, V = innerHeight - top - bar, tall = RATIO * Math.max(.66, ...dr.it.sizes.map((z) => tallOf(dr.it, z)), tallPic(dr.it.pic)); let g; // the picture is as large as the largest size of this drink allows
  if (w9) { const H = Math.max(520, Math.min(1000, V)), f = 132, d = Math.round(H * .135), cy = H - f - d, foot = cy + d * .56, cx = rtl() ? W * .36 : W * .64; g = { W, H, tile: Math.round(178 * Math.max(.85, H / 756)), counter: { y: cy, d }, fw: Math.min(W * .40, (foot - 26) / tall), cx, foot, sun: SUN(W, cx - W * .26, cx + W * .20, cy * .44, cy * 1.1) }; }
  else { const f = dr.it.sizes.length ? 196 : 130, H = Math.max(500, Math.min(700, V)), d = Math.round((H - f) * .16), cy = H - f - d, foot = cy + d * .6; g = { W, H, tile: 92, counter: { y: cy, d }, fw: Math.min(W * .98, (foot - 70) / tall), cx: W / 2, foot, sun: SUN(W, W * .1, W * .9, cy * .42, cy) }; }
  g.line = { w: g.fw, y: g.foot }; enter(p, g); room.style.setProperty('--fw', g.fw + 'px'); room.style.setProperty('--cx', g.cx + 'px'); room.style.setProperty('--foot', g.foot + 'px'); drawCup();
}
/** the cup on its page; from: the size it was a moment ago, when the new one should grow out of it */
function drawCup(from) {
  const { it, z } = dr, el = $('#p-drink .one .cup'), html = body(it, z, fit(geo.fw), $('#dwho')?.value, geo.fw, 'data-hand fetchpriority="high"'); if (from) become(el, html, tallOf(it, from) / tallOf(it, z)); else el.innerHTML = html;
  scene.cups = [{ x: geo.cx, y: geo.foot, w: geo.fw * scaleOf(it, z), lift: 0, a: 1, pic: url(it, z), col: shadeOf(it, z), foot: kind(picOf(it, z)).foot }]; scene.wake();
}
function drawBuy() { if (!dr?.z) return; const p = $('#p-drink'), s = $('.sz', p), a = $('.add', p), f = p.contains(document.activeElement) ? document.activeElement.dataset : {}, k = f.size ? `[data-size="${f.size}"]` : f.dr ? `[data-dr="${f.dr}"]` : ''; if (s) put(s, sizeBtns(dr.it)); put(a, addBtn()); if (k) ($(k, p) || $('[data-dr="1"]', p))?.focus({ preventScroll: true }); }
const fields = () => ({ who: $('#dwho')?.value.trim() || '', note: $('#dnote')?.value.trim() || '' }), wipe = () => { $('#dwho').value = ''; $('#dnote').value = ''; dr.last = null; };
function pickSize(id) { const was = dr.z, z = dr.it.sizes.find((q) => q.id === id); if (!z || z === was) return; if (dr.last) wipe(); dr.z = z; drawCup(was); drawBuy(); shop.tick(); }
function stepDrink(by) {
  const { it, z } = dr; if (by > 0) { if (dr.last && round.find(dr.last)) wipe(); const f = fields(), c = round.add(it.id, z.id, f.who, f.note); dr.last = c?.id; drawCup(); say(`${nm(it)}. ${shop.drinks(shop.count)}`); } else { const c = [...round.list].reverse().find((x) => x.item === it.id && x.size === z.id); if (c) { if (c.id === dr.last) wipe(); round.remove(c.id); drawCup(); } } shop.tick(); }

/* ---------- the order and its details, on one page ---------- */
const form = { name: '', phone: '', address: '', branch: '', type: 'pickup', notes: '' }; let errs = {}, sending = false, fail = '';
const fld = (k, word, type, more = '') => `<label class="fld" data-f="${k}"><span>${word}</span><input name="${k}" type="${type}" value="${esc(form[k])}" ${more}><small role="alert"></small></label>`;
function order() {
  const p = $('#p-order'); rail = null; if (!shop.count) { p.innerHTML = roomHTML(`<h1>${L('none')}</h1>`, `<div class="end"><a class="key" href="#/">${L('go')}</a></div>`); p.dataset.empty = '1'; line = new Line($('.line', p), { ...lineOpts, onPull: null }); return sizeOrder(true); }
  delete p.dataset.empty; for (const [k, v] of Object.entries(shop.me)) form[k] = (k === 'type' ? form.touched && form.type : form[k]) || v; if (!shop.branches.some((b) => b.id === form.branch)) form.branch = shop.branches[0]?.id;
  p.innerHTML = roomHTML(`<h1>${w('basket')}</h1>`, `<div class="rounds"><p>${L('hint')}</p></div>`) +
    `<div class="sheet"><section class="lines"><h2 class="sr">${w('basket')}</h2><ul></ul><div class="sug"></div><a class="tx" href="#/">${L('change')}</a></section><form class="det" novalidate><h2>${L('whose')}</h2><div class="duo">${fld('name', w('name'), 'text', 'autocomplete="name"')}${fld('phone', w('phone'), 'tel', `inputmode="numeric" autocomplete="tel-national" dir="ltr" placeholder="${L('phPhone')}"`)}</div><h2>${L('details')}</h2><div class="seg" role="radiogroup" aria-label="${L('details')}">${['pickup', 'delivery'].map((t) => `<button type="button" role="radio" data-type="${t}" aria-checked="${form.type === t}">${w(t)}</button>`).join('')}</div><fieldset class="br"><legend>${w('branch')}</legend>${shop.branches.map((b) => `<label><input type="radio" name="branch" value="${b.id}" ${form.branch === b.id ? 'checked' : ''}><span>${esc(shop.t(b.name))}</span></label>`).join('')}</fieldset><div class="adr">${fld('address', w('address'), 'text', 'autocomplete="street-address"')}<p class="fee">${w('fee')}</p></div>${fld('notes', L('noteAll'), 'text', 'maxlength="140"')}<p class="err" role="alert"></p><button type="submit" class="sr" tabindex="-1" aria-hidden="true"></button><p class="cash">${w('cash')}</p></form></div>`;
  line = new Line($('.line', p), lineOpts); drawOrder(); sizeOrder(true); drawForm();
}
function sizeOrder(quiet) {
  const p = $('#p-order'), W = document.documentElement.clientWidth, w9 = wide(), e = !!p.dataset.empty, V = innerHeight - (w9 ? 72 : 56); let g;
  if (w9) { const H = e ? Math.max(480, V) : Math.max(420, Math.min(560, V * .60)), f = 84, d = Math.round(H * .15), cy = H - f - d, foot = cy + d * .6; g = { W, H, pad: Math.max(32, W * .04), side: Math.min(360, W * .24), tile: 150, counter: { y: cy, d }, line: { w: (foot - 22) / 1.17, y: foot, deep: d * .4 }, sun: SUN(W, rtl() ? W * .12 : W * .32, rtl() ? W * .68 : W * .88, cy * .42, cy * 1.1) }; }
  else { const H = e ? Math.max(420, V) : 232, f = e ? 96 : 40, d = e ? 60 : 34, cy = H - f - d, foot = cy + d * .62; g = { W, H, pad: 12, side: 0, tile: 92, counter: { y: cy, d }, line: { w: Math.min(150, (foot - 12) / 1.17), y: foot, deep: d * .4 }, sun: SUN(W, W * .1, W * .9, cy * .4, cy) }; }
  enter(p, g); orderLine(quiet);
}
function orderLine(quiet) { const g = geo, n = round.list.length, side = n > 4 ? 0 : g.side; $('#p-order h1')?.classList.toggle('off', n > 4 && !!g.side); line.set(round.list.slice(-MAX()), { x0: g.pad + (rtl() ? 0 : side), x1: g.W - g.pad - (rtl() ? side : 0), y: g.line.y, w: g.line.w, deep: g.line.deep, gap: g.line.w * .80 }, { quiet }); }
const keyOf = (l) => [l.item, l.who || '', l.note || ''].join('|'), cupOf = (l) => round.list.find((x) => x.item === l.item && x.size === l.size && x.who === (l.who || '') && x.note === (l.note || ''));
function drawOrder() {
  const p = $('#p-order'), ul = $('.lines ul', p); if (!ul) return; const act = document.activeElement?.closest?.('.lines li') ? document.activeElement : null, fk = act?.closest('li').dataset.k, fs = act && ['q', 're', 'cup'].filter((a) => a in act.dataset).map((a) => `[data-${a}="${act.dataset[a]}"]`)[0], was = new Map($$('li', ul).map((x) => [x.dataset.k, x.dataset.pic]));
  ul.innerHTML = shop.cart.map((l) => { const two = l.it.sizes.length > 1; return `<li data-k="${esc(keyOf(l))}" data-pic="${l.size}" data-key="${l.key}"><a class="im" href="#/drink/${l.item}" aria-label="${esc(nm(l.it))}">${pic(l.it, l.sz, 320)}</a><div class="tt"><strong>${esc(nm(l.it))}</strong><button type="button" class="tag" data-cup="">${ic('pen')}<span class="${l.who ? 'hand' : ''}" dir="auto">${esc(l.who || w('who'))}</span></button>${l.note ? `<em>${esc(l.note)}</em>` : ''}</div>${two ? `<div class="seg sm" role="radiogroup" aria-label="${w('size')}">${l.it.sizes.map((z) => `<button type="button" role="radio" data-re="${z.id}" aria-checked="${z.id === l.size}">${lb(z)}</button>`).join('')}</div>` : '<i></i>'}<span class="st"><button type="button" class="mi" data-q="-1" aria-label="${w('less')}">${ic('minus')}</button><b>${l.qty}</b><button type="button" class="pl" data-q="1" aria-label="${w('more')}">${ic('plus')}</button></span><span class="sum">${egp(l.sum)}</span></li>`; }).join('');
  if (fs) $$('li', ul).find((x) => x.dataset.k === fk)?.querySelector(fs)?.focus({ preventScroll: true });
  for (const x of $$('li', ul)) { const o = was.get(x.dataset.k); if (o && o !== x.dataset.pic) $('.pic', x).animate([{ transform: 'scale(.8)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  const s = shop.suggest(); $('.sug', p).innerHTML = s ? `<a class="im" href="#/drink/${s.item.id}" aria-label="${esc(nm(s.item))}">${pic(s.item, main(s.item), 320)}</a><div class="tt"><strong>${esc(nm(s.item))}</strong><span>${esc(s.why)}</span></div><div class="rw">${egp(main(s.item).price)}${stepper(s.item)}</div>` : '';
}
function drawForm() { const p = $('#p-order'), f = $('.det', p); if (!f) return; f.dataset.type = form.type; $$('[data-type]', f).forEach((b) => b.setAttribute('aria-checked', b.dataset.type === form.type)); $$('.fld', f).forEach((l) => { const e = errs[l.dataset.f]; l.classList.toggle('bad', !!e); $('small', l).textContent = e || ''; $('input', l).setAttribute('aria-invalid', !!e); }); $('.err', f).textContent = fail; if ($('#bar .key')) $('#bar .key').disabled = sending; }
async function place() {
  if (sending) return; errs = shop.check(form); fail = ''; drawForm(); const first = Object.keys(errs)[0]; if (first) { const i = $(`#p-order [name="${first}"]`); i?.focus({ preventScroll: true }); i?.closest('.fld').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  sending = true; drawForm(); try { await shop.place(form); form.notes = ''; sending = false; state = 0; route.go('status'); } catch (e) { sending = false; errs = e.fields || {}; fail = e.fields ? '' : L('failed'); drawForm(); }
}

/* ---------- after it: the same cups, and the light reaches them when they are ready ---------- */
const lastCups = () => (shop.last?.cart || []).flatMap((l, j) => { const k = okCup(l.item, l.size); return k ? Array.from({ length: l.qty }, (_, n) => ({ ...k, id: `s-${j}-${n}`, who: l.who || '', offer: true })) : []; });
const sunFor = (s) => ({ new: .30, preparing: .62, ready: 1, done: 1 }[s] ?? .3);
function status() {
  const p = $('#p-status'), o = shop.last; rail = null; if (!o) { p.innerHTML = `<div class="lost"><h1>${L('none')}</h1><a class="key" href="#/">${L('go')}</a></div>`; return; } const br = shop.branches.find((b) => b.id === o.branch), n = o.cart.reduce((t, l) => t + l.qty, 0);
  p.innerHTML = roomHTML(`<h1></h1>`, `<div class="after"><p class="code"><span>${L('code')}</span><b dir="ltr">${esc(o.code)}</b></p><ol class="way">${shop.steps.slice(0, 3).map((s) => `<li data-s="${s}">${w(s)}</li>`).join('')}</ol><p class="inf">${shop.drinks(n)}${L('and')}${shop.money(o.total)}${br ? `<br>${L('where')} ${esc(shop.t(br.name))}` : ''}</p><div class="acts"><a class="key" href="${tel()}">${ic('tel')}${L('call')}</a><button type="button" class="tx" data-again>${w('again')}</button></div>${shop.demo ? `<p class="demo">${w('demo')}</p>` : ''}</div>`);
  line = new Line($('.line', p), { ...lineOpts, onTap: null, onPull: null }); scene.t = state === 0 ? 0 : sunFor(o.status); sizeStatus(true); drawStatus(o.status, true);
}
function sizeStatus(quiet) {
  const W = document.documentElement.clientWidth, w9 = wide(), n = lastCups().length, H = Math.max(w9 ? 600 : 590, innerHeight - (w9 ? 72 : 56)), f = w9 ? 168 : 296, d = Math.round((H - f) * .15), cy = H - f - d, foot = cy + d * .6, side = w9 && n < 5 ? Math.min(460, W * .32) : 0, R = rtl(); $('#p-status h1').classList.toggle('up', w9 && n > 4);
  const g = { W, H, pad: w9 ? W * .04 : 12, tile: w9 ? 178 : 92, counter: { y: cy, d }, line: { w: w9 ? Math.min(W * .3, (foot - (n > 4 ? 110 : 26)) / 1.17) : Math.min(230, (foot - 62) / 1.05), y: foot, deep: d * .4 }, sun: SUN(W, w9 && !R ? W * .34 : W * .1, w9 && R ? W * .66 : W * .92, cy * .42, cy * 1.1) }; enter($('#p-status'), g);
  line.set(lastCups().slice(0, MAX()), { x0: g.pad + (R ? 0 : side), x1: W - g.pad - (R ? side : 0), y: g.line.y, w: g.line.w, deep: g.line.deep, gap: g.line.w * .80 }, { quiet });
}
function drawStatus(s, first) {
  const p = $('#p-status'), h = $('h1', p); if (!h) return; h.textContent = w(s); const at = shop.stepOf(s); $$('.way li', p).forEach((l, i) => { l.toggleAttribute('data-on', i <= at); i === at ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
  const to = sunFor(s), a = scene.t; state = 1; if (!first) say(w(s)); if (matchMedia('(prefers-reduced-motion: reduce)').matches || a === to) { scene.t = to; return lit(); }
  const t0 = performance.now(), id = (drawStatus.id = Symbol()), f = (t) => { if (drawStatus.id !== id || route.now.page !== 'status') return; const q = Math.min(1, (t - t0) / 1600); scene.t = a + (to - a) * (1 - Math.pow(1 - q, 3)); lit(); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}

/* ---------- branches ---------- */
const branchHTML = (h) => `<section class="branches"><${h}>${L('brH')}</${h}><ul>${shop.branches.map((b) => { const a = shop.t(b.address); return `<li><strong>${esc(shop.t(b.name))}</strong><p>${esc(a) || L('askBr')}</p>${a ? `<a class="tx" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Martin Juice ' + (b.name.en || '') + ' ' + (b.address?.en || ''))}" target="_blank" rel="noopener">${L('dir')}</a>` : `<a class="tx" href="${tel()}">${L('call')}</a>`}</li>`; }).join('')}</ul></section>`;

/* ---------- a cup in the hand: whose it is, size, note ---------- */
let open1 = null;
function openCup(id) {
  const c = round.find(id); if (!c) return; open1 = id; const d = $('#cup'), used = [...new Set([...round.list.map((x) => x.who), ...(shop.last?.cart || []).map((l) => l.who), shop.me.name].filter(Boolean))].filter((x) => x !== c.who).slice(0, 4);
  d.setAttribute('aria-label', nm(c.it)); d.innerHTML = `<form method="dialog"><div class="hold"><span class="cup"></span></div><div class="in"><h2>${esc(nm(c.it))}</h2><label class="fld"><span>${w('who')}</span><input name="who" class="hand" maxlength="18" autocomplete="off" enterkeyhint="done" placeholder="${L('whoPh')}" value="${esc(c.who)}"></label>${used.length ? `<div class="used" role="group" aria-label="${L('names')}">${used.map((u) => `<button type="button" class="hand" data-use="${esc(u)}" dir="auto">${esc(u)}</button>`).join('')}</div>` : ''}${c.it.sizes.length > 1 ? `<div class="seg sz" role="radiogroup" aria-label="${w('size')}">${c.it.sizes.map((z) => `<button type="button" role="radio" data-sz="${z.id}" aria-checked="${z.id === c.size}"><span>${lb(z)}</span> <b>${z.price}</b></button>`).join('')}</div>` : ''}<label class="fld"><span>${L('note')}</span><input name="note" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${L('notePh')}" value="${esc(c.note)}"></label><div class="acts"><button type="submit" class="key">${L('done')}</button><button type="button" class="tx" data-more>${L('another')}</button><button type="button" class="tx q" data-drop>${L('drop')}</button></div></div></form>`;
  holdCup(); d.showModal(); if (wide()) $('[name=who]', d).focus();
}
function holdCup(live, from) { const c = round.find(open1), el = $('#cup .hold .cup'); if (!c || !el) return; const html = body(c.it, c.sz, 640, live ?? c.who, 300); if (from) become(el, html, tallOf(c.it, from) / tallOf(c.it, c.sz)); else el.innerHTML = html; }
const saveCup = () => { const d = $('#cup'); if (!open1 || !d.open) return; round.edit(open1, { who: $('[name=who]', d).value, note: $('[name=note]', d).value }); };
let undo = null, toastT = 0;
function drop(id) { const c = round.find(id); if (!c) return; toast(L('gone', nm(c.it)), round.remove(id)); shop.tick(); }
function toast(t, back) { const e = $('#toast'); undo = back; e.innerHTML = `<span>${esc(t)}</span>${back ? `<button type="button" data-undo>${L('undo')}</button>` : ''}`; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 5200); }

/* ---------- top, foot, burger, the counter that follows ---------- */
const lockup = (lazy) => `<img src="assets/lockup.webp" width="420" height="150" alt="Martin Juice"${lazy ? ' loading="lazy"' : ''}>`, lang = () => `<button type="button" class="lng" data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${L('other')}</button>`;
const links = () => `<a href="#/menu">${w('menu')}</a><a href="#/branches">${w('branches')}</a><a href="${tel()}" dir="ltr">${shop.hotline}</a>${lang()}`;
function frame() {
  $('.skip').textContent = w('menu'); $('#top').innerHTML = `<button type="button" class="bg" data-nav aria-label="${L('open')}" aria-haspopup="dialog">${ic('menu')}</button><a class="logo" href="#/" aria-label="Martin Juice">${lockup()}</a><nav>${links()}</nav><a class="my" href="#/order" aria-label="${w('basket')}">${ic('cup')}<b hidden></b><span>${w('basket')}</span></a>`; $('#foot').innerHTML = `${lockup(true)}<nav>${links()}</nav>`; drawNav();
}
function drawNav() {
  const st = shop.last && ['new', 'preparing', 'ready'].includes(shop.last.status), face = /^(r_mango|r_shake|r_macchiato|b_blend|g_softlotus|h_choco)$/; $('#nav').setAttribute('aria-label', L('open'));
  $('#nav').innerHTML = `<div class="nt"><button type="button" class="bg" data-x aria-label="${w('close')}">${ic('x')}</button>${lockup()}</div><ul class="gr">${shop.groups.map((g) => { const i = shop.in(g.id).find((x) => face.test(x.pic)) || shop.in(g.id)[0]; return i ? `<li><a href="#/menu/${g.id}"><img src="${url(i, main(i))}" alt="" loading="lazy" width="1100" height="1500"><span>${esc(shop.t(g.name))}</span></a></li>` : ''; }).join('')}</ul><ul class="ls">${st ? `<li><a href="#/status">${L('code')} <b dir="ltr">${esc(shop.last.code)}</b></a></li>` : ''}${shop.last ? `<li><button type="button" data-usual>${w('same')}</button></li>` : ''}<li><a href="#/branches">${w('branches')}</a></li></ul><div class="nf"><a class="hot" href="${tel()}" dir="ltr">${shop.hotline}</a>${lang()}</div>`;
}
let roomSeen = true;
function bar() {
  const b = $('#bar'), r = route.now.page, n = shop.count, w9 = wide(), hm = r === 'home', o = !n && hm ? offer() : null, m = $('#top .my b'), was = b.dataset.n || 0; if (m) { m.hidden = !n; m.textContent = n; $('#top .my').setAttribute('aria-label', n ? `${w('basket')}: ${shop.drinks(n)}${L('and')}${shop.money(shop.total)}` : w('basket')); }
  const show = r === 'status' ? false : r === 'order' ? n : hm && roomSeen ? !w9 && (n || o) : n; b.hidden = !show; document.body.classList.toggle('barred', !!show); if (!show) return;
  const mini = n && r !== 'order' && !(hm && roomSeen), k = w9 ? 10 : n > 4 ? 3 : 4, cs = round.list.slice(-k); put(b, `${mini ? `<a class="cups" href="#/order" aria-label="${w('basket')}">${cs.map((c) => `<span>${pic(c.it, c.sz, 320)}</span>`).join('')}${n > k ? `<b dir="ltr">+${n - k}</b>` : ''}</a>` : ''}<p class="tot"><span>${n ? shop.drinks(n) : esc(o.name)}</span>${egp(n ? shop.total : o.sum)}</p>${r === 'order' ? `<button type="button" class="key" data-key="place" ${sending ? 'disabled' : ''}>${w('place')}</button>` : n ? `<a class="key" href="#/order">${w('checkout')}</a>` : `<button type="button" class="key" data-key="take">${o.last ? L('usualGo') : L('take', o.cups.length)}</button>`}`); b.dataset.n = n; if (was != n && mini && n > was) $('.cups span:last-of-type', b)?.classList.add('new');
}
const syncSteps = () => $$('.st[data-i]').forEach((s) => { const n = shop.of(s.dataset.i), b = $('b', s); if (b.textContent !== String(n || '')) { b.textContent = n || ''; b.setAttribute('aria-hidden', !n); $('.mi', s).hidden = !n; } });

/* ---------- pages ---------- */
let page = null; const pos = new Map();
function show(r) {
  const fresh = page !== r.page + r.id + shop.lang, was = page; page = r.page + r.id + shop.lang; if (!$(`#p-${r.page}`)) r = { page: 'home', id: '' }; for (const s of $$('.page')) s.hidden = s.id !== `p-${r.page}`; document.body.dataset.page = r.page; if ($('#nav').open) $('#nav').close(); if ($('#cup').open) $('#cup').close();
  if (r.page !== 'status') scene.t = 1; else if (!fresh) return;
  ({ home, menu: () => menu(r.id), drink: () => drink(r.id), order, status, branches: () => { $('#p-branches').innerHTML = branchHTML('h1'); } })[r.page]();
  $$('#top nav a').forEach((a) => (a.getAttribute('href') === '#/' + r.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); roomSeen = true; bar(); const it = r.page === 'drink' && shop.item(r.id); document.title = (it ? nm(it) + ' | ' : r.page === 'menu' ? w('menu') + ' | ' : r.page === 'order' ? w('basket') + ' | ' : '') + 'Martin Juice';
  if (was && fresh && !(r.page === 'menu' && r.id && !r.back)) scrollTo({ top: (r.back && pos.get(r.page + r.id)) || 0, behavior: 'instant' });
}
let popped = false; addEventListener('popstate', () => { popped = true; });
addEventListener('scroll', () => { const r = route.now; pos.set(r.page + r.id, scrollY); if (r.page === 'menu') menu.mark?.(); if (r.page === 'home' && geo) { const s = scrollY < geo.H * .6; if (s !== roomSeen) { roomSeen = s; bar(); } } }, { passive: true });
function changed() { const r = route.now.page; syncSteps(); if (r === 'home' && line) drawHome(); else if (r === 'drink') drawBuy(); else if (r === 'order') { const e = !!$('#p-order').dataset.empty; if (!!shop.count === e) { if (!sending) order(); } else if (shop.count) { drawOrder(); orderLine(); } } bar(); }

/* ---------- hands ---------- */
addEventListener('click', (e) => {
  const t = e.target.closest('button,a,[data-open]'); if (!t) return; const d = t.dataset, li = () => shop.cart.find((x) => x.key === Number(t.closest('li').dataset.key));
  if (d.open) { if (rail && t.closest('#rail') && !rail.may(t.closest('.card'))) return; return route.go('drink/' + d.open, $('.pic', t)); }
  if (d.by) { const i = t.parentElement.dataset.i, z = main(shop.item(i)).id; if (Number(d.by) > 0) { round.add(i, z); say(`${nm(shop.item(i))}. ${shop.drinks(shop.count)}`); } else { const f = document.activeElement === t; round.less(i, z); if (f && t.hidden) t.parentElement.querySelector('.pl').focus(); } return shop.tick(); }
  if (d.size) return pickSize(d.size); if (d.dr) return stepDrink(Number(d.dr));
  if (d.q) { const l = li(); if (!l) return; if (l.qty + Number(d.q) < 1) { const c = cupOf(l); return c && drop(c.id); } shop.qty(l.key, Math.min(30, l.qty + Number(d.q))); return shop.tick(); }
  if (d.re) { round.resize(li()?.key, d.re); return shop.tick(); }
  if ('cup' in d) { const l = li(), c = l && cupOf(l); return c && openCup(c.id); }
  if (d.g) return toGroup(d.g); if (d.go) return rail?.go(rail.to + Number(d.go) * Math.max(1, geo.n - 1)); if (d.film) return film(t);
  if (d.round) return takeOffer(d.round); if (d.key) return d.key === 'order' ? route.go('order') : d.key === 'place' ? place() : takeOffer();
  if ('lang' in d) return shop.setLang(shop.lang === 'ar' ? 'en' : 'ar');
  if ('nav' in d) { drawNav(); $('#nav').showModal(); return $('#nav').focus(); } if ('x' in d) return $('#nav').close();
  if ('usual' in d || 'again' in d) { shop.repeat(); $('#nav').close(); return route.go('again' in d ? '' : 'order'); }
  if ('undo' in d) { undo?.(); undo = null; return $('#toast').classList.remove('on'); }
  if (d.type && t.closest('.det')) { form.type = d.type; form.touched = true; return drawForm(); }
  if (t.closest('#nav') && t.getAttribute('href')?.startsWith('#')) $('#nav').close();
});
addEventListener('keydown', (e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && e.target.matches?.('.c')) { const c = line?.m.get(e.target.dataset.id)?.c; if (c && !c.offer) { e.preventDefault(); drop(c.id); } } });
$('#p-drink').addEventListener('input', (e) => { if (e.target.id === 'dwho') drawCup(); }); $('#p-drink').addEventListener('change', () => { if (dr?.last && round.find(dr.last)) round.edit(dr.last, fields()); });
$('#p-order').addEventListener('input', (e) => { const n = e.target.name; if (n in form) { form[n] = e.target.value; if (errs[n]) { delete errs[n]; drawForm(); } } }); $('#p-order').addEventListener('submit', (e) => { e.preventDefault(); place(); });
const cd = $('#cup'); cd.addEventListener('input', (e) => { if (e.target.name === 'who') holdCup(e.target.value); }); cd.addEventListener('submit', () => saveCup()); cd.addEventListener('close', () => { open1 = null; }); cd.addEventListener('cancel', () => saveCup());
cd.addEventListener('click', (e) => {
  const t = e.target.closest('button'), d = t?.dataset; if (e.target === cd) { saveCup(); return cd.close(); } if (!d) return; const who = $('[name=who]', cd);
  if ('use' in d) { who.value = d.use; holdCup(d.use); } else if (d.sz) { const c = round.find(open1), was = c?.sz; if (!c || c.size === d.sz) return; saveCup(); round.edit(open1, { size: d.sz }); $$('[data-sz]', cd).forEach((b) => b.setAttribute('aria-checked', b === t)); holdCup(who.value, was); } else if ('more' in d) { saveCup(); round.again(open1); cd.close(); } else if ('drop' in d) { const id = open1; cd.close(); drop(id); }
});
$('#nav').addEventListener('click', (e) => { if (e.target === $('#nav')) $('#nav').close(); });
const again = () => { const r = route.now.page; if (r === 'home' && line) drawHome(true); else if (r === 'drink' && dr) drawCup(); else if (r === 'order' && line) orderLine(true); else if (r === 'status' && line) sizeStatus(true); if (open1) holdCup($('#cup [name=who]')?.value); };
onInk(again);
let rt = 0, lastW = innerWidth, lastH = innerHeight; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const W = innerWidth, H = innerHeight; if (W === lastW && Math.abs(H - lastH) < 130 && !wide()) return; const cross = (lastW >= 900) !== wide(); lastW = W; lastH = H; const r = route.now.page; if (cross) { page = null; return show(route.now); } if (r === 'home') sizeHome(true); else if (r === 'drink') sizeDrink(); else if (r === 'order') sizeOrder(true); else if (r === 'status' && line) sizeStatus(true); bar(); }, 120); });

await Promise.all([shop.ready, madeReady]); document.body.classList.add('up'); round.start(); frame();
shop.on('lang', () => { frame(); page = null; show(route.now); }); round.on(changed); shop.on('status', (l) => { if (route.now.page === 'status') drawStatus(l.status); bar(); });
route.on((r) => { show({ ...r, back: popped }); popped = false; }); const first = (() => { try { const f = !sessionStorage.getItem('mj3.sun'); sessionStorage.setItem('mj3.sun', '1'); return f; } catch { return true; } })();
const isHome = route.now.page === 'home', mats = scene.load(); route.start(); if (first && isHome && scene.ok) { scene.t = 0; lit(); }
await opening($('#open'), { need: [mats, ...(isHome ? onCounter().map((c) => url(c.it, c.sz, fit(geo.line.w))) : [])] });
if (first && isHome && route.now.page === 'home') scene.rise(2000); cv.classList.add('on');
