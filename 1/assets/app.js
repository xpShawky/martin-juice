// Daylight: one sheet of satin glass, one cup in front of it. The catalogue, the order and the status live in ../shared/shop.js.
import { shop } from '../../shared/shop.js'; import { Slider } from '../../shared/ui/slider.js'; import { route } from '../../shared/ui/route.js'; import { warm, swap } from '../../shared/ui/swap.js'; import { opening } from '../../shared/ui/opening.js'; import { Row } from '../../shared/ui/reels.js'; import { t } from './words.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const big = () => innerWidth >= 900, dirn = () => (shop.dir === 'rtl' ? -1 : 1), clamp = (a, x, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const k = clamp(0, (x - a) / (b - a), 1); return k * k * (3 - 2 * k); }, still = matchMedia('(prefers-reduced-motion: reduce)');
await shop.ready; const A = (f) => new URL(f, import.meta.url).href, sep = () => (shop.lang === 'ar' ? '، ' : ', '), rgb = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;

/* ---------- small things ---------- */
const svg = (w, h, d, s = 2.4) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const I = { burger: svg(28, 28, 'M4 10h20M4 18h20'), x: svg(28, 28, 'M7 7l14 14M21 7L7 21'), plus: svg(20, 20, 'M10 3.500v13M3.500 10h13', 2.6), minus: svg(20, 20, 'M3.500 10h13', 2.6), back: svg(20, 20, 'M12.500 4.500L7 10l5.500 5.500').replace('<svg', '<svg class="flip"'), cup: svg(36, 40, 'M4 9.500h28M6.300 9.500l2 23a5 5 0 0 0 5 4.600h9.400a5 5 0 0 0 5-4.600l2-23'), next: svg(20, 20, 'M7.500 4.500L13 10l-5.500 5.500').replace('<svg', '<svg class="flip"'), play: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.200v13.600l11-6.800z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>' };
/** two sizes that share one picture (bottles, paper cups) still differ by their true size */
const scaleOf = (i, z) => { const k = i.sizes.findIndex((s) => s.id === z); return i.sizes.length > 1 && k < i.sizes.length - 1 && new Set(i.sizes.map((s) => s.pic)).size === 1 ? .9 : 1; };
/** how much of the common 1100x1500 frame each cup fills (height, width), measured on the pictures; a new picture gets the usual cup */
const TALL = { r_shake: .734, r_mochacoconut: .745, r_chocoberry: .727, r_chocopom: .594, r_blast: .755, g_softlotus: .755, h_latte: .622, h_choco: .913, h_marsh: .748 }, KIND = { L: [.86, .73], b: [.92, .6], r: [.667, .63], g: [.667, .58], h: [.75, .6] };
const dim = (i, z) => { const p = i.sizes.find((s) => s.id === z)?.pic || i.sizes[0]?.pic || i.pic || '', [h, w] = KIND[p[0]] || KIND.L, s = scaleOf(i, z); return [(TALL[p] || h) * s, w * s]; };
/** outside a drink's own page everybody sees one cup, the first size; the page of the drink (own) asks which size */
const pick = new Map(), first = (i) => i.sizes[0]?.id, own = (i) => (i.sizes.some((z) => z.id === pick.get(i.id)) ? pick.get(i.id) : first(i));
const soft = (i, kind) => A(`soft/${i.sizes[0]?.pic || i.pic}-${kind}.webp`), sharp = (i, px, z = first(i)) => shop.img(i, z, px);
/** a name is as large as its place allows: five steps, never more than two lines */
const fits = new Map(), STEP = [1, .8, .66, .54, .44, .36];
function fit(b) {
  const h = $('.nm', b), br = $('.br', b), key = h.textContent + b.clientWidth + innerHeight, set = (k) => { h.style.setProperty('--f', Math.abs(k)); if (br) br.hidden = k < 0; }; let k = fits.get(key); if (k) return set(k);
  const max = parseFloat(getComputedStyle(b).maxHeight) || 1e4, ok = () => h.scrollWidth <= h.clientWidth + 1 && (!br || br.hidden || br.offsetWidth + 12 <= b.clientWidth) && h.offsetHeight < parseFloat(getComputedStyle(h).lineHeight) * 2.4 && [...b.children].reduce((t, x) => (x.hidden ? t : Math.max(t, x.offsetTop + x.offsetHeight + (x === br ? x.offsetWidth * .1 : 0))), 0) - Math.min(...[...b.children].map((x) => x.offsetTop)) <= max + 1;
  for (k of [...STEP.slice(0, 4), ...STEP.map((x) => -x)]) { set(k); if (ok()) break; } fits.set(key, k); // a minus: this name needs the place of the brush too; the tenth is what its tilt takes
}
/** the Arabic name, and once beside it the English one as Martin brushes it on the bottles */
const name = (i) => { const e = i.name?.en || ''; return `<div class="nmb"><h1 class="nm">${shop.t(i.name)}</h1>${shop.lang === 'ar' && e ? `<p class="br ${e.length > 15 ? 'long' : ''}" lang="en" dir="ltr" aria-hidden="true">${esc(e)}</p>` : ''}</div>`; };

/* ---------- one price and one stepper; on the drink's page the choice of size before it ---------- */
let noteOf = {};
const st = (n, less, more, a) => `<div class="st" data-n="${n}"><button class="less" ${a}="-1" aria-label="${less}">${I.minus}</button><output>${n}</output><button class="more" ${a}="1" aria-label="${more}">${I.plus}</button></div>`;
const buy = (i, cls = '') => {
  if (!i.sizes.length) return `<div class="buy ${cls}"><a class="ask" href="tel:${shop.hotline}">${shop.w('ask')}</a></div>`;
  const nm = esc(shop.t(i.name)), all = cls === 'own' && i.sizes.length > 1;
  return `<div class="buy ${cls}" data-i="${i.id}">${all ? `<div class="szs" role="group" aria-label="${shop.w('size')}">${i.sizes.map((s) => `<button data-size="${s.id}"><span>${shop.t(s.label)}</span> <b>${s.price}</b><em hidden></em></button>`).join('<i class="bar"></i>')}<i class="cur">${shop.w('egp')}</i></div>` : `<p class="one"><b>${i.sizes[0].price}</b> ${shop.w('egp')}</p>`}${st(0, `${shop.w('less')}: ${nm}`, `${shop.w('more')}: ${nm}`, 'data-by')}</div>`;
};
function sync(e) { const i = shop.item(e.dataset.i); if (!i) return; const o = e.classList.contains('own'), z = own(i), n = shop.of(i.id, o ? z : undefined), s = $('.st', e); s.dataset.n = n; $('output', s).textContent = n; $$('[data-size]', e).forEach((b) => { const c = shop.of(i.id, b.dataset.size), m = $('em', b); b.setAttribute('aria-pressed', b.dataset.size === z); m.textContent = c || ''; m.hidden = !c || c === shop.of(i.id) && b.dataset.size === z; // the stepper already says it when only this size is in the order
   }); }
const syncAll = (r = document) => $$('.buy[data-i]', r).forEach(sync);
/** outside, + adds the first size and - takes that one first; a note written on the drink's page goes with the cups added there */
function step(id, by, o) {
  const i = shop.item(id), z = o ? own(i) : first(i), note = o ? noteOf[id] || '' : '';
  if (by > 0 && note) { const l = shop.cart.find((x) => x.item === id && x.size === z && x.note === note && !x.who); return l ? shop.qty(l.key, Math.min(30, l.qty + 1)) : shop.add(id, z, 1, note); }
  if (by < 0 && !shop.of(id, z)) { const l = shop.cart.findLast((x) => x.item === id); return l && shop.qty(l.key, l.qty - 1); } shop.step(id, z, by);
}
const got = new Set(), load = (u) => warm(u).then(() => got.add(u));
/** the picture of a cup in its box: at once from what is here, sharper as soon as it is there */
function show(box, i, px, z = first(i)) { const hi = sharp(i, px, z), id = (box._id = Symbol()); box.style.setProperty('--s', scaleOf(i, z)); if (got.has(hi) || px <= 320) return swap(box, hi, { ms: 0 }); const at = swap(box, sharp(i, 320, z), { ms: 0 }); load(hi).then(() => box._id === id && swap(box, hi, { ms: 0 })); return at; }
/** another size: the cup itself becomes the other one from its foot upwards in 0.2 s. Both pictures keep one outline on the way, so it is one cup that grows */
async function choose(id, z) {
  const i = shop.item(id), was = own(i); if (z === was) return; pick.set(id, z); syncAll(); const b = $('.close .sharp'); if (!b) return;
  const hi = sharp(i, +b.dataset.px, z), here = got.has(hi), n = new Image(), tok = (b._id = Symbol()); n.alt = ''; n.draggable = false; n.src = here ? hi : sharp(i, 320, z); n.style.setProperty('--s', scaleOf(i, z)); try { await n.decode(); } catch {} if (b._id !== tok) return;
  b._swap = Symbol(); const o = b.lastElementChild; [...b.children].forEach((x) => x !== o && x.remove()); const [h0, w0] = dim(i, was), [h1, w1] = dim(i, z), T = { duration: 200, easing: 'cubic-bezier(.3,.1,.2,1)' };
  if (o) { o.getAnimations().forEach((x) => x.cancel()); o.style.setProperty('--s', scaleOf(i, was)); } b.append(n); b.style.setProperty('--s', scaleOf(i, z));
  if (o && !still.matches) { n.animate([{ opacity: 0, transform: `scale(${w0 / w1},${h0 / h1})` }, { opacity: 1, offset: .6 }, { opacity: 1, transform: 'none' }], T); await o.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, offset: .5 }, { opacity: 0, transform: `scale(${w1 / w0},${h1 / h0})` }], { ...T, fill: 'forwards' }).finished.catch(() => {}); } o?.remove();
  if (!here) load(hi).then(() => b._id === tok && swap(b, hi, { ms: 90 }));
}

/* ---------- the frame ---------- */
const lastLines = () => (shop.last?.cart || []).filter((l) => shop.item(l.item)?.sizes.some((z) => z.id === l.size));
const usual = () => { const l = lastLines(); return l.length ? { n: l.reduce((a, x) => a + x.qty, 0), sum: l.reduce((a, x) => a + x.qty * shop.item(x.item).sizes.find((z) => z.id === x.size).price, 0) } : null; };
const live = () => shop.last && ['new', 'preparing', 'ready'].includes(shop.last.status) && Date.now() - shop.last.at < 3 * 36e5 && shop.last;
const cupRow = (n) => `<span class="cups">${shop.cups.slice(-n).map((x) => `<img src="${shop.img(x.it, x.sz.id, 320)}" alt="" style="--s:${scaleOf(x.it, x.sz.id)}">`).join('')}</span>`;
function next(n) {
  const o = live(), u = usual();
  if (shop.count) return `<a class="go" href="#/order">${cupRow(n)}<b>${shop.drinks(shop.count)}</b><i>${shop.money(shop.total)}</i></a>`;
  if (o) return `<a class="go q" href="#/status"><b>${o.code}</b><i>${t(o.status)}</i></a>`;
  return u ? `<button class="go q" data-do="usual"><b>${t('usual')}</b><i>${shop.drinks(u.n)}${sep()}${shop.money(u.sum)}</i></button>` : '';
}
const langBtn = () => `<button data-do="lang" lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${t('other')}</button>`;
function frame() {
  const p = route.now.page, L = (h) => `<a href="#/${h}" ${p === h ? 'aria-current="page"' : ''}>${t(h)}</a>`, quiet = p === 'order' || p === 'status';
  $('#top').innerHTML = `<button class="ib only-s" data-do="burger" aria-label="${t('openMenu')}">${I.burger}</button><a class="logo" href="#/" aria-label="Martin Juice"><img src="${A('logo.webp')}" alt="Martin Juice" width="493" height="176"></a><nav class="only-b" aria-label="${t('menu')}">${L('menu')}${L('branches')}<a href="tel:${shop.hotline}" dir="ltr">${shop.hotline}</a>${langBtn()}</nav><div class="hord only-b">${quiet ? '' : next(5)}</div><a class="ib only-s co" href="#/order" aria-label="${t('order')}: ${shop.drinks(shop.count)}">${I.cup}${shop.count ? `<b>${shop.count}</b>` : ''}</a>`;
  const d = $('#dock'), h = quiet ? '' : next(4); d.innerHTML = h; d.hidden = !h; document.title = t('title'); document.body.dataset.page = p;
}
const groups = () => shop.groups.filter((g) => shop.in(g.id).length), face = (g) => shop.in(g.id).find((i) => i.id === 'family-juices-martin-blend') || shop.in(g.id)[0]; // the white bottle is the first of its group and disappears on a light page
function burger() {
  const d = $('#burger'), u = usual(); d.setAttribute('aria-label', t('menu'));
  d.innerHTML = `<div class="btop"><button class="ib" data-do="close" aria-label="${shop.w('close')}">${I.x}</button><img src="${A('logo.webp')}" alt="Martin Juice" width="493" height="176"></div><nav class="blist" aria-label="${t('menu')}">${groups().map((g) => `<a href="#/menu/${g.id}"><b>${shop.t(g.name)}</b><img src="${shop.img(face(g), null, 320)}" alt="" style="--k:${full(face(g))}"></a>`).join('')}</nav><div class="brows">${u && !shop.count ? `<button data-do="usual">${t('usual')}</button>` : ''}${live() ? `<a href="#/status">${t('order')} ${live().code}</a>` : ''}<a href="#/branches">${t('branches')}</a><a href="tel:${shop.hotline}">${t('call')}</a>${langBtn()}</div>`;
  d.showModal(); d.scrollTop = 0;
}

/* ---------- the first screen: soft behind the glass, sharp in front of it ---------- */
let list = [], at = 0, S = null, G = {}, haze = 0; const ring = (d) => { const n = list.length; d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
/** where the glass ends, where the cup stands, how large everything is; on a drink's page its largest size fills the height */
function lay(e, closer, i) {
  const w = e.clientWidth, h = e.clientHeight, pn = $('.panel', e), d = i ? (i.sizes.length ? i.sizes.map((z) => dim(i, z.id)) : [dim(i)]) : [[.865, .73]], tall = Math.max(...d.map((x) => x[0])), wide = Math.max(...d.map((x) => x[1])); let F, T, top;
  if (big()) { F = Math.round(clamp(176, h * (closer ? .212 : .225), 280)); T = Math.round(h * (closer ? .09 : .105)); top = closer ? 90 : 98; } else { F = pn.offsetHeight; T = clamp(38, h * (closer ? .062 : .075), 66); top = closer ? (h < 720 ? 88 : 100) : 62; }
  const gb = h - F - T, base = h - F - Math.round(T * .60), fh = Math.min((base - top) / tall, big() ? w : closer ? w * .78 / (wide * .7333) : w * 1.36), g = { w, h, gb, base, fh, fx: w / 2, x1: big() ? w * .285 : w * .5, x2: big() ? w * .2 : w * .4 };
  for (const [k, v] of Object.entries({ gb, base, fh, fx: g.fx, face: F })) e.style.setProperty('--' + k, v + 'px'); return g;
}
/** alone in front, every cup fills the same height, as far as that looks true */
const alone = (i) => clamp(1, .865 / dim(i, first(i))[0], big() ? 1.3 : 1.18);
const place = (d) => { const a = Math.abs(d), n = 1 - Math.min(1, a); return { x: Math.sign(d) * (a <= 1 ? a * G.x1 : G.x1 + (a - 1) * G.x2), y: n * n * (3 - 2 * n) * (G.base - G.gb - 6), s: 1 - .16 * Math.min(1, a) - .10 * clamp(0, a - 1, 1), r: 0, o: a > 2.7 ? 0 : 1, z: 100 - Math.round(a * 10) }; };
const front = new Map(), shade = (c) => `<i class="shade" style="--c:${rgb(c)}"></i>`;
function cupAt(k) { let e = front.get(k); if (e) return e; const i = list[k], el = document.createElement('div'); el.className = 'cup'; el.innerHTML = `${shade(i.color)}<img class="mid" alt=""><div class="sharp" data-pic="${i.id}" data-px="${big() && G.fh * .7333 * alone(i) * Math.min(2, devicePixelRatio || 1) > 720 ? 1100 : 640}"></div>`; $('#fore').append(el); e = { el, shade: el.children[0], mid: el.children[1], box: el.children[2] }; front.set(k, e); const u = soft(i, 'mid'); load(u).then(() => { e.mid.decoding = 'sync'; e.mid.src = u; e.soft = true; paint(); }); show(e.box, i, +e.box.dataset.px).then(() => { e.clear = true; paint(); }); return e; }
function paint() {
  if (route.now.page !== 'home' || !S || !G.w) return; const g = dirn(), s = $$('#track [data-slide]');
  // The next cups stand ready before they are needed: painted, with nothing to be seen of them. What is behind the glass goes only when what is in front of it is there, so the light never blinks between two cups.
  list.forEach((i, k) => { const d = ring(k - S.p), a = Math.abs(d), f = Math.max(a, k === at ? haze : 0), c = a < 2.6 ? cupAt(k) : front.get(k); // f: how far out of focus
    if (a < 2.7) { const m = s[k].firstElementChild, u = soft(i, 'far'); if (m.getAttribute('src') !== u) m.src = u; m.style.opacity = ((c?.soft ? sm(.34, .62, f) : 1) * (a < 1 ? .50 : .50 - .26 * Math.min(1, a - 1)) * (1 - sm(2.05, 2.6, a))).toFixed(3); }
    if (a < 2.6) { const p = place(d), dim = (x) => Math.max(.004, x).toFixed(3); c.el.hidden = false; c.el.style.transform = `translate3d(${(p.x * g).toFixed(1)}px,${(p.y - (G.base - G.gb - 6)).toFixed(1)}px,0) scale(${(p.s * alone(i)).toFixed(4)})`; const o = 1 - sm(.05, .44, f); c.box.style.opacity = dim(o); c.shade.style.opacity = o.toFixed(3); c.mid.style.opacity = dim((c.clear ? sm(0, .12, f) : 1) * (1 - sm(.46, .9, f))); c.box.toggleAttribute('data-hand', k === at); } else if (c) { c.el.hidden = true; if (a > 4) { c.el.remove(); front.delete(k); } }
  });
}
function words(quiet) {
  const i = list[at], p = $('#hpanel'), nb = $('.nmb', p); if (p.lang !== shop.lang || !nb) { p.lang = shop.lang; p.innerHTML = `${name(i)}${buy(i)}<div class="cnt"><button class="only-b" data-turn="-1" aria-label="${t('prev')}">${I.back}</button><bdi></bdi><button class="only-b" data-turn="1" aria-label="${t('nextOne')}">${I.next}</button><a class="only-s" href="#/menu">${t('menu')}</a></div>`; } else { nb.outerHTML = name(i); $('.buy', p).outerHTML = buy(i); }
  $('.cnt bdi', p).textContent = `${at + 1} / ${list.length}`; fit($('.nmb', p)); syncAll(p); $$('#track [data-slide]').forEach((e, k) => e.toggleAttribute('data-front', k === at)); if (!quiet) $('#say').textContent = shop.t(i.name);
}
function ready(k) { const i = list[((k % list.length) + list.length) % list.length]; load(sharp(i, 320)); load(soft(i, 'mid')); }
function arrange() { const a = shop.items.slice(), k = a.findIndex((i) => i.id === 'fresh-juices-mango'); if (k >= 0 && a.length > 4) { const [m] = a.splice(k, 1); a.splice(2, 0, m); return [a, 2]; } return [a, Math.min(2, a.length - 1)]; }
const grown = () => $$('#track [data-slide] img').forEach((m, k) => (m.style.transform = `scale(${alone(list[k]).toFixed(3)})`));
function home() {
  const e = $('#swipe'); // the words and buttons stand outside it: the slider keeps the first tap after a swipe for itself
  if (home.lang !== shop.lang) { home.lang = shop.lang; const [l, s] = arrange(); if (!list.length) at = s; list = l; at = Math.min(at, list.length - 1); $('#track').innerHTML = list.map((i) => `<button data-slide data-hand-id="${i.id}" aria-label="${esc(shop.t(i.name))}" tabindex="-1"><img alt="" draggable="false"></button>`).join(''); rest(); }
  words(true); G = lay($('#hstage')); grown();
  if (!S) { S = new Slider(e, { count: list.length, start: at, loop: list.length > 5, label: t('drinks'), step: () => G.x1 || 300, layout: place, onChange: (k) => { if (k !== at) { at = k; words(); paint(); } }, onTap: () => route.go('drink/' + list[at].id, front.get(at)?.box), onMove: (p) => { if (S?.held) { const k = ((Math.round(p) % list.length) + list.length) % list.length; if (k !== at) { S.i = at = k; words(); } } paint(); } });
    const go = S.go.bind(S); S.go = (i, thrown) => go(S.loop ? i + S.n * Math.round((S.p - i) / S.n) : i, thrown); // the short way round
    e.addEventListener('pointerdown', () => { ready(at - 1); ready(at + 1); haze = 0; }, { passive: true }); e.addEventListener('pointerover', () => { ready(at - 1); ready(at + 1); }, { once: true, passive: true }); }
  S.draw(); paint();
}

/* ---------- how it is made: Martin's own films. They run by themselves, in order, while they stand in the middle of the screen; a press jumps to a step or stops the running one ---------- */
let rows = []; const along = (box, el) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); }; // the strip moves with the running step, never the page
let films = null; const making = () => (films ??= fetch(new URL('../../shared/making/making.json', import.meta.url)).then((r) => r.json()).catch(() => ({})));
async function make(box, id, title) {
  const m = await making(), k = Object.keys(m).find((x) => m[x].items?.includes(id)); if (!box?.isConnected) return; if (!k) return box.remove(); let s = m[k].steps; if (k === 'shake' && id !== 'iced-coffee-mocha-coconut-shake') s = s.slice(0, 4); // the film of the cream is the chocolate one
  box.classList.toggle('few', s.length < 4); box.innerHTML = `<h2>${title}</h2><ol class="steps n${s.length}">${s.map((x) => `<li><button class="film" data-film="../shared/making/${x.film}" aria-label="${t('play')}: ${esc(x[shop.lang])}"><img src="${A('step/' + x.film.replace('.mp4', '.webp'))}" alt="" loading="lazy" width="320" height="569"><span>${I.play}</span></button><p>${x[shop.lang]}</p></li>`).join('')}</ol>`;
  const ol = $('.steps', box), el = $$('.film', ol); rows = rows.filter((x) => x.box.isConnected || x.end()); rows.push(ol._row = new Row(ol, el.map((b) => ({ el: b, src: b.dataset.film })), { change: (n) => along(ol, el[n]) }));
}

/* ---------- plain pages ---------- */
const cellPx = () => (big() && devicePixelRatio > 1.4 ? 640 : 320);
const full = (i) => (scaleOf(i, first(i)) / dim(i)[0]).toFixed(3); // one cup alone: its picture fills the height
const tallest = (l) => Math.min(...l.map(full)); // outside nobody sees sizes: every cup at the full size of its picture
const cell = (i) => `<article class="it"><a class="pic" href="#/drink/${i.id}" data-hand-id="${i.id}" data-pic="${i.id}" data-px="${cellPx()}" aria-label="${esc(shop.t(i.name))}"><img src="${sharp(i, cellPx())}" alt="" loading="lazy" draggable="false"></a><h3><a href="#/drink/${i.id}">${shop.t(i.name)}</a></h3>${buy(i, 'sm')}</article>`;
const foot = () => `<footer class="foot"><img src="${A('logo.webp')}" alt="Martin Juice" width="493" height="176" loading="lazy"><p>${t('foot')}</p><nav><a href="#/menu">${t('menu')}</a><a href="#/branches">${t('branches')}</a><a href="tel:${shop.hotline}"><bdi>${shop.hotline}</bdi></a>${langBtn()}</nav></footer>`;
const where = () => `<section class="where"><img data-src="${A('step/place-2.webp')}" alt="" width="720" height="1280"><div><h2>${t('where')}</h2><ul>${shop.branches.map((b) => `<li><b>${shop.t(b.name)}</b><span>${shop.t(b.address) || `<a href="tel:${shop.hotline}">${t('askWhere')}</a>`}</span></li>`).join('')}</ul><a class="btn" href="tel:${shop.hotline}">${t('call')}</a></div></section>`;
function rest() { $('#rest').innerHTML = `<section class="gr"><h2>${t('menu')}</h2><div class="grow">${groups().map((g) => `<a href="#/menu/${g.id}"><img data-src="${shop.img(face(g), null, 320)}" alt="" width="1100" height="1500" style="--k:${full(face(g))}"><b>${shop.t(g.name)}</b></a>`).join('')}</div></section><section class="make" id="hmake"></section>${where()}${foot()}`; const box = $('#hmake'); if (!shop.item('coffee-latte')) return box.remove(); const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { o.disconnect(); make(box, 'coffee-latte', t('latte')); } }, { rootMargin: '500px' }); o.observe(box); }
let jump = null;
function menu(id) {
  const el = $('#menu'), gs = groups();
  if (menu.lang !== shop.lang) { menu.lang = shop.lang; el.innerHTML = `<nav class="tabs" aria-label="${t('menu')}"><div>${gs.map((g) => `<a href="#/menu/${g.id}" data-g="${g.id}">${shop.t(g.name)}</a>`).join('')}</div></nav>${gs.map((g) => { const n = shop.in(g.id); return `<section class="shelf c${n.length}" id="g-${g.id}" data-g="${g.id}"><h2>${shop.t(g.name)}</h2><div class="cells" style="--k:${tallest(n)}">${n.map(cell).join('')}</div></section>`; }).join('')}${foot()}`; menu.io?.disconnect(); menu.io = new IntersectionObserver(() => route.now.page === 'menu' && tab(), { threshold: [0, .1, .5, 1], rootMargin: '-120px 0px -40% 0px' }); $$('.shelf', el).forEach((s) => menu.io.observe(s)); }
  syncAll(el);
  if (id) { const s = $('#g-' + CSS.escape(id)); if (s) jump = () => scrollTo(0, s.getBoundingClientRect().top + scrollY - (big() ? 140 : 110)); } tab(id);
}
const center = (a) => { if (!a) return; const b = a.parentElement, c = a.getBoundingClientRect(), p = b.getBoundingClientRect(); b.scrollBy({ left: c.left + c.width / 2 - p.left - p.width / 2, behavior: 'instant' }); };
function tab(id) { const s = $$('#menu .shelf').findLast((x) => x.getBoundingClientRect().top < innerHeight * .42)?.dataset.g || $('#menu .shelf')?.dataset.g; $$('#menu .tabs a').forEach((a) => { const on = a.dataset.g === (id || s); if (on && !a.hasAttribute('aria-current')) { a.setAttribute('aria-current', 'true'); center(a); } else if (!on) a.removeAttribute('aria-current'); }); }

/* ---------- a drink: the first screen again, closer ---------- */
const PAIR = [['fresh', 'milk-shake-banana-salted-caramel'], ['shakes', 'fresh-juices-orange'], ['coffee', 'coffee-affogato'], ['family', 'fresh-juices-mango']];
function drink(id) {
  const el = $('#drink'), i = shop.item(id); if (!i) { el.innerHTML = `<div class="void"><h1>${t('missing')}</h1><a class="btn" href="#/menu">${t('menu')}</a></div>`; return; }
  const g = shop.groups.find((x) => x.id === i.group), sg = (shop.of(id) && shop.suggest()?.item) || shop.item(PAIR.find((x) => x[0] === i.group)?.[1]), others = [sg, ...shop.in(i.group)].filter((x, k, a) => x && x.id !== id && a.indexOf(x) === k).slice(0, 3);
  el.innerHTML = `<div class="stage close"><div class="glass"></div><div class="sill"></div><a class="bk" href="#/menu/${i.group}" data-do="back">${I.back}<span>${shop.t(g?.name)}</span></a><div class="fore"><div class="cup">${shade(i.color)}<div class="sharp" data-hand data-pic="${id}" data-px="${big() && innerHeight * Math.min(2, devicePixelRatio || 1) > 1000 ? 1100 : 640}"></div></div></div><div class="panel">${name(i)}${buy(i, 'own')}${i.sizes.length ? `<label class="note"><span>${t('note')}</span><input id="dnote" maxlength="60" autocomplete="off" placeholder="${t('noteEg')}" value="${esc(noteOf[id] || '')}"></label>` : ''}</div></div><section class="make" id="dmake"></section>${others.length ? `<section class="shelf c${others.length}"><h2>${t(sg ? 'with' : 'more')}</h2><div class="cells" style="--k:${tallest(others)}">${others.map(cell).join('')}</div></section>` : ''}${foot()}`;
  fit($('.nmb', el)); lay($('.stage', el), true, i); const b = $('.sharp', el), px = +b.dataset.px; show(b, i, px, own(i)); syncAll(el); load(sharp(i, px, own(i))).then(() => i.sizes.forEach((z) => load(sharp(i, px, z.id)))); make($('#dmake'), id, t('make'));
}

/* ---------- the order ---------- */
let form = null, sig = '', openLines = new Set(), hold = false; const lineSig = () => shop.cart.map((l) => l.item + l.size).join() + shop.lang;
const line = (l) => { const x = l.note || l.who || openLines.has(l.key), nm = esc(shop.t(l.it.name)); return `<li class="ln" data-key="${l.key}"><h3><a href="#/drink/${l.item}">${shop.t(l.it.name)}</a></h3><div class="lz">${l.it.sizes.length > 1 ? `<span role="group" aria-label="${shop.w('size')}">${l.it.sizes.map((z) => `<button data-re="${z.id}" aria-pressed="${z.id === l.size}">${shop.t(z.label)}</button>`).join('<i class="bar"></i>')}</span>` : ''}${x ? '' : `<button class="mo" data-mo>${t('add')}</button>`}</div>${st(l.qty, `${shop.w('less')}: ${nm}`, `${shop.w('more')}: ${nm}`, 'data-q')}<p class="ls">${shop.money(l.sum)}</p>${x ? `<div class="lx"><input data-e="who" maxlength="30" placeholder="${t('who')}" aria-label="${t('who')}" value="${esc(l.who)}" autocomplete="off"><input data-e="note" maxlength="60" placeholder="${t('note')}" aria-label="${t('note')}" value="${esc(l.note)}" autocomplete="off"></div>` : ''}</li>`; };
/** the cups that were taken, one after another on one line, each at its true size */
function row() { const e = $('#taken'); if (!e) return; const all = shop.cups, w = e.clientWidth, h = e.clientHeight, max = big() ? 12 : 7, c = all.slice(0, all.length > max ? max - 1 : max), n = c.length + (all.length > max ? .7 : 0), fh = Math.min(h / .98, w / Math.max(n, 1) / .60), sp = fh * .60, g = dirn(), x0 = g > 0 ? 0 : w; e.innerHTML = c.map((x, k) => `<span data-k="${x.key}" style="left:${x0 + g * (k + .47) * sp}px;--fh:${fh}px"><img src="${shop.img(x.it, x.sz.id, fh * .73 * Math.min(2, devicePixelRatio || 1) > 330 ? 640 : 320)}" alt="" style="--s:${scaleOf(x.it, x.sz.id)}">${x.who ? `<em>${esc(x.who)}</em>` : ''}</span>`).join('') + (all.length > max ? `<b style="left:${x0 + g * (c.length + .3) * sp}px">${t('plus', all.length - c.length)}</b>` : ''); }
function order() {
  const el = $('#order'); if (!shop.count) { sig = ''; const u = usual(); el.innerHTML = `<div class="void"><h1>${t('empty')}</h1><a class="btn" href="#/menu">${t('menu')}</a>${u ? `<button class="tx" data-do="usual">${t('usual')}${sep()}${shop.money(u.sum)}</button>` : ''}</div>`; return; }
  const m = shop.me; form ??= { type: m.type || 'pickup', branch: shop.branches.some((b) => b.id === m.branch) ? m.branch : '', name: m.name, phone: m.phone, address: m.address, notes: '' }; sig = lineSig(); const f = form, sg = shop.suggest()?.item;
  const radio = (n, v, l) => `<label><input type="radio" name="${n}" value="${v}" ${f[n] === v ? 'checked' : ''}><span>${l}</span></label>`, fd = (n, l, x = '') => `<label class="fd" data-f="${n}"><span>${l}</span><input name="${n}" value="${esc(f[n])}" ${x}><em class="er" data-er="${n}"></em></label>`;
  el.innerHTML = `<div class="oh"><h1>${t('order')}</h1><div class="taken" id="taken"></div></div><div class="ob"><div class="ol"><ul id="lines">${shop.cart.map(line).join('')}</ul><p class="oa"><a href="#/menu">${t('another')}</a><button data-do="clear">${t('clear')}</button></p>${sg ? `<div class="sug"><img src="${shop.img(sg, null, 320)}" alt=""><h3><a href="#/drink/${sg.id}">${shop.t(sg.name)}</a></h3>${buy(sg, 'sm')}</div>` : ''}</div>
  <form class="of" id="of" novalidate><fieldset><legend>${t('how')}</legend><div class="seg">${['pickup', 'delivery'].map((k) => radio('type', k, shop.w(k))).join('')}</div></fieldset><fieldset><legend id="lgb"></legend><div class="seg">${shop.branches.map((b) => radio('branch', b.id, shop.t(b.name))).join('')}</div><em class="er" data-er="branch"></em></fieldset><fieldset><legend class="sr">${t('you')}</legend><div class="duo">${fd('name', shop.w('name'), 'autocomplete="name" enterkeyhint="next"')}${fd('phone', shop.w('phone'), 'type="tel" inputmode="tel" autocomplete="tel" dir="ltr" enterkeyhint="done"')}</div>${fd('address', shop.w('address'), 'autocomplete="street-address"')}${fd('notes', shop.w('note'), 'maxlength="120" autocomplete="off"')}</fieldset><div class="pay"><p><b id="ototal">${shop.money(shop.total)}</b><i id="opay"></i></p><button class="btn" type="submit">${shop.w('place')}</button><em class="er" data-er="all"></em></div></form></div>`;
  how(); row(); syncAll(el);
}
const how = () => { const d = form.type === 'delivery'; $('[data-f=address]').hidden = !d; $('#lgb').textContent = t(d ? 'near' : 'which'); $('#opay').textContent = d ? `${t('cashD')}. ${shop.w('fee')}` : t('cash'); };
const plain = () => shop.cart.map(({ item, size, qty, note, who }) => ({ item, size, qty, note, who })), undo = {};
/** shop.js can take a line out but not put it back in its place: write the whole order again, in order */
function rebuild(lines) { hold = true; shop.clear(); for (const l of lines) { shop.add(l.item, l.size, l.qty, l.note || ''); if (l.who) shop.edit(shop.cart.length - 1, { who: l.who }); } hold = false; changed(); }
/** one line to another size: two lines that become the same are one line, and the cups of this line grow or settle from their foot */
function resize(k, z) {
  const l = shop.cart[k]; if (!l || l.size === z) return; const [h0] = dim(l.it, l.size), [h1] = dim(l.it, z), like = (x) => x.item === l.item && x.size === z && (x.note || '') === (l.note || '') && (x.who || '') === (l.who || '');
  if (shop.cart.some((x) => like(x))) openLines.clear(); shop.resize(k, z); const n = shop.cart.find(like)?.key; if (n == null) return;
  $(`#lines [data-key="${n}"] [data-re="${CSS.escape(z)}"]`)?.focus({ preventScroll: true }); if (!still.matches) $$(`#taken [data-k="${n}"] img`).forEach((m) => m.animate([{ transform: `translateX(-50%) scale(${(h0 / h1).toFixed(3)})` }, { transform: 'translateX(-50%)' }], { duration: 200, easing: 'cubic-bezier(.3,.1,.2,1)' }));
}
function toast(msg, fn) { const e = $('#toast'); clearTimeout(undo.t); e.innerHTML = `<span>${msg}</span><button data-do="undo">${t('undo')}</button>`; e.hidden = false; undo.fn = fn; undo.t = setTimeout(() => { e.hidden = true; undo.fn = null; }, 6000); }
function remove(k) { const was = plain(), l = shop.cart[k]; if (!l) return; openLines.clear(); shop.qty(k, 0); toast(t('gone', esc(shop.t(l.it.name))), () => rebuild(was)); }

/* ---------- on its way: the cups are behind the glass while they are made, and stand in front of it when they are ready ---------- */
function status() {
  const el = $('#status'), o = shop.last; if (!o) { el.innerHTML = `<div class="void"><h1>${t('none')}</h1><a class="btn" href="#/menu">${t('menu')}</a></div>`; return; }
  const k = shop.stepOf(o.status), bad = ['rejected', 'cancelled', 'missed'].includes(o.status), del = shop.me.type === 'delivery', br = shop.branches.find((b) => b.id === o.branch), foc = bad ? 'far' : ['far', 'mid', 'sharp', 'sharp'][k], fr = foc === 'sharp';
  el.innerHTML = `<div class="stage close stat"><div class="glass"></div><div class="track" id="sback"></div><div class="sill"></div><div class="fore" id="sfore"></div><div class="panel"><div class="sc"><i>${t('code')}</i><b dir="ltr">${o.code}</b></div><div class="ss"><h1 aria-live="polite">${shop.w(o.status)}</h1><ol>${['new', 'preparing', 'ready'].map((s, j) => `<li ${!bad && j <= k ? 'data-on' : ''}>${t(s)}</li>`).join('')}</ol><p>${t(del ? 'to' : 'at')} ${shop.t(br?.name)}${sep()}${shop.money(o.total)}</p>${shop.demo ? `<p>${shop.w('demo')}</p>` : ''}</div><a class="btn" href="#/menu">${t('again')}</a></div></div>`;
  const e = $('.stage', el), g = lay(e, true), all = o.cart.flatMap((l) => { const i = shop.item(l.item), z = i?.sizes.find((q) => q.id === l.size); return z ? Array.from({ length: l.qty }, () => [i, z]) : []; }), c = all.slice(0, big() ? 9 : 5), n = c.length, fh = Math.min(g.fh * .86, (g.w - (big() ? 160 : 20)) / Math.max(1, n) / .56), sp = fh * .56;
  $(fr ? '#sfore' : '#sback').innerHTML = c.map(([i, z], j) => `<div class="cup one" style="left:${g.fx + dirn() * (j - (n - 1) / 2) * sp}px;top:${fr ? g.base : g.gb + 6}px;--fh:${fh * scaleOf(i, z.id)}px">${fr ? `${shade(z.color || i.color)}<div class="sharp"><img src="${shop.img(i, z.id, 640)}" alt=""></div>` : `<img class="mid" src="${A(`soft/${z.pic}-${foc}.webp`)}" alt="">`}</div>`).join('');
}
const branches = () => { $('#branches').innerHTML = where() + foot(); reveal(); };
/** pictures under the first screen are asked for when somebody goes there, not before */
const reveal = (r = document) => $$('img[data-src]', r).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });

/* ---------- what happens ---------- */
const marks = new Map(); let here = '', popped = false; history.scrollRestoration = 'manual';
const top = () => { const on = scrollY > 12; $('#top').toggleAttribute('data-solid', on); $('#dock').toggleAttribute('data-solid', on || route.now.page === 'menu'); if (scrollY > 2) reveal(); };
function draw(r) {
  if (here) marks.set(here, scrollY); const key = location.hash || '#/', back = r.from && popped && marks.has(key) ? marks.get(key) : null; jump = null; const all = { home, menu: () => menu(r.id), drink: () => drink(r.id), order, status, branches }, p = all[r.page] ? r.page : 'home';
  $$('main > .page').forEach((s) => (s.hidden = s.id !== p)); frame(); if ($('#burger').open) $('#burger').close(); all[p](); back != null ? scrollTo(0, back) : (jump || (() => scrollTo(0, 0)))(); jump = null; here = key; popped = false; draw.n = (draw.n || 0) + 1; top();
}
addEventListener('popstate', () => { popped = true; }, true); document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) queueMicrotask(() => { popped = false; }); }, true); addEventListener('scroll', top, { passive: true });
function changed() { if (hold) return; frame(); syncAll(); if (route.now.page !== 'order') return; if (!shop.count || sig !== lineSig() || !$('#lines')) { const y = scrollY; order(); scrollTo(0, y); } else { shop.cart.forEach((l) => { const e = $(`#lines [data-key="${l.key}"]`); $('output', e).textContent = l.qty; $('.st', e).dataset.n = l.qty; $('.ls', e).textContent = shop.money(l.sum); }); $('#ototal').textContent = shop.money(shop.total); row(); } }
shop.on('change', changed); shop.on('added', () => shop.tick()); shop.on('status', () => { frame(); if (route.now.page === 'status') status(); }); shop.on('lang', () => { home.lang = menu.lang = ''; front.forEach((c) => c.el.remove()); front.clear(); });
const DO = {
  burger, close: () => $('#burger').close(), usual: () => { shop.repeat(); route.go('order'); }, undo: () => { $('#toast').hidden = true; undo.fn?.(); undo.fn = null; }, back: (e) => { if (draw.n > 1) { e.preventDefault(); history.back(); } },
  lang: () => { const y = scrollY, o = $('#burger').open; $('#toast').hidden = true; shop.setLang(shop.lang === 'ar' ? 'en' : 'ar'); if (S) { S.p = S.to = at; S.v = 0; S.el.setAttribute('aria-label', t('drinks')); } draw(route.now); scrollTo(0, y); if (o) burger(); },
  clear: () => { const was = plain(), n = shop.count; shop.clear(); toast(t('gone', shop.drinks(n)), () => rebuild(was)); },
};
document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s); let b;
  if ((b = q('[data-do]'))) return DO[b.dataset.do]?.(e); if ((b = q('[data-size]'))) return choose(b.closest('[data-i]').dataset.i, b.dataset.size); if ((b = q('[data-re]'))) return resize(+q('[data-key]').dataset.key, b.dataset.re); if ((b = q('[data-by]'))) { const e = b.closest('[data-i]'); return step(e.dataset.i, +b.dataset.by, e.classList.contains('own')); } if ((b = q('[data-turn]'))) return S?.[+b.dataset.turn > 0 ? 'next' : 'prev'](); if ((b = q('[data-film]'))) { const ol = q('.steps'); return ol._row.toggle($$('.film', ol).indexOf(b)); }
  const k = +q('[data-key]')?.dataset.key; if ((b = q('[data-q]'))) { const l = shop.cart[k], n = l ? l.qty + +b.dataset.q : 0; return l && (n < 1 ? remove(k) : shop.qty(k, Math.min(30, n))); } if (q('[data-mo]')) { openLines.add(k); q('li').outerHTML = line(shop.cart[k]); $(`#lines [data-key="${k}"] input`)?.focus(); }
});
document.addEventListener('input', (e) => { const x = e.target; if (x.id === 'dnote') { const id = route.now.id, was = noteOf[id] || '', now = x.value.trim().slice(0, 60); hold = true; shop.cart.filter((l) => l.item === id && (l.note || '') === was && !l.who).forEach((l) => shop.edit(l.key, { note: now })); hold = false; noteOf[id] = now; } if (x.dataset.e) { hold = true; shop.edit(+x.closest('[data-key]').dataset.key, { [x.dataset.e]: x.value }); hold = false; if (x.dataset.e === 'who') row(); } if (form && x.form?.id === 'of') { form[x.name] = x.value; const er = $(`[data-er="${x.name}"]`); if (er) er.textContent = ''; if (x.name === 'type') how(); } });
document.addEventListener('submit', async (e) => { if (e.target.id !== 'of') return; e.preventDefault(); const b = $('[type=submit]', e.target), er = shop.check(form); if (!form.branch) er.branch = t('pick'); $$('.er', e.target).forEach((x) => (x.textContent = er[x.dataset.er] || '')); const bad = ['branch', 'name', 'phone', 'address'].find((k) => er[k]); if (bad) { const f = e.target.elements[bad]; return (f.length ? f[0] : f).focus(); } if (b.disabled) return; b.disabled = true; try { await shop.place(form); form = null; noteOf = {}; openLines.clear(); route.go('status'); } catch (x) { $('[data-er=all]').textContent = x.message; } b.disabled = false; });
let rz = 0; const relay = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { const p = route.now.page; if (p === 'home' && S) { fit($('#hpanel .nmb')); G = lay($('#hstage')); grown(); S.draw(); paint(); } if (p === 'drink' && $('#drink .stage')) { fit($('#drink .nmb')); lay($('#drink .stage'), true, shop.item(route.now.id)); } if (p === 'menu') center($('#menu .tabs [aria-current]')); if (p === 'order') row(); if (p === 'status') status(); }); }; addEventListener('resize', relay); document.fonts.ready.then(() => { fits.clear(); relay(); });

/* ---------- the one moment, on every load of the first screen: the light comes up like a morning and the first cup comes into focus ---------- */
const night = $('#night'); const dawn = !still.matches && ['home', ''].includes(route.now.page);
if (dawn) { night.hidden = false; haze = .5; }
route.on(draw); route.start();
if (dawn) opening(night, { need: [load(sharp(list[at], 640)), load(soft(list[at], 'mid'))], always: true, hold: 0 }).then(() => { const t0 = performance.now(), f = (n) => { const q = clamp(0, (n - t0) / 1200, 1); if (haze) haze = .5 * (1 - q * q * (3 - 2 * q)); paint(); if (haze && q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); else night.remove();
Object.assign(window, { shop, route });
