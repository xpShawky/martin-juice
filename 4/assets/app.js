import { shop } from '../../shared/shop.js'; import { route } from '../../shared/ui/route.js'; import { opening } from '../../shared/ui/opening.js'; import { warm } from '../../shared/ui/swap.js';
import { Arc, K, view, lit, shape, picOf, scaleOf, lightOf, cup, room, place, tipOf, light, spot, stand, esc } from './arc.js';
import { Wheel } from './wheel.js'; import { Row } from '../../shared/ui/reels.js'; import { w } from './words.js'; import { MADE } from './made.js';
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)');
const html = document.documentElement,  clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t), dir = () => (shop.dir === 'rtl' ? -1 : 1), idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
const mem = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const pages = ['home', 'drink', 'menu', 'order', 'status', 'branches'], els = Object.fromEntries(pages.map((p) => [p, $('#' + p)]));
const scene = $('#scene'), cupsEl = $('#cups'), under = $('#under'), dialEl = $('#dial');
let list = [], at = 0, arc = null, dial = null, geo = {}, arrive = 1, page = '';

/* small drawn parts */
const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', minus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>', arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 4.5Q15 9 15.5 12 15 15 9.5 19.5"/></svg>';
const CUP = '<svg viewBox="0 0 30 38" aria-hidden="true"><path class="str" d="M15.5 12 18 3.2 22 2.2"/><path class="bd" d="M5 12.5 7.6 34.4Q7.8 36.5 10 36.5H20Q22.2 36.5 22.4 34.4L25 12.5Z"/><path d="M3 12.5H27"/></svg>';
const tel = (cls = '') => `<a class="act ${cls}" href="tel:${shop.hotline}">${shop.w('ask')}</a>`;
const mini = (pic, s = 1) => `<img class="mini" src="${lit(pic, 's')}" alt="" draggable="false" ${s !== 1 ? `data-s="${s}"` : ''}>`;
const label = (it, z) => shop.t(z.label) || '';
/* outside the page of a drink: one price and one +. It adds the medium at once and turns into − n +, and n counts every size of this drink. With a size (z) it counts that size only */
const stepper = (it, z, word = false) => { const n = shop.of(it.id, z?.id), nm = esc([shop.t(it.name), z && label(it, z)].filter(Boolean).join(' ')); return `<span class="st${word ? ' wd' : ''}" data-i="${it.id}" ${z ? `data-z="${z.id}"` : ''} ${n ? '' : 'data-0'}><button type="button" data-by="-1" aria-label="${w('less')}: ${nm}">${minus}</button><b>${n || w('add')}</b><button type="button" data-by="1" aria-label="${w('add')}: ${nm}">${plus}</button></span>`; };
const price = (n) => `<span class="pr"><b>${n}</b> ${shop.w('egp')}</span>`;
const buy = (it, word) => `<div class="buy">${it.sizes.length ? price(it.sizes[0].price) + stepper(it, null, word) : tel()}</div>`;
const paintMini = (el) => $$('.mini[data-s]', el).forEach((m) => { m.style.transform = `scale(${m.dataset.s})`; });
const paintCup = (el) => $$('.cup', el).forEach((c) => c.style.setProperty('--f', c.dataset.f));

/* a tap on + goes to the cups with the note written on this page, a tap on − takes a plain cup first */
let noteNow = '';
function bump(id, size, by) {
  const it = shop.item(id), here = page === 'drink' && size && id === route.now.id; if (!it) return;
  if (by > 0) { const s = size || it.sizes[0].id; if (here && noteNow) { const l = shop.cart.find((x) => x.item === id && x.size === s && x.note === noteNow && !x.who); l ? shop.qty(l.key, Math.min(30, l.qty + 1)) : shop.add(id, s, 1, noteNow); } else shop.step(id, s, 1); return; }
  const mine = shop.cart.filter((x) => x.item === id && (!size || x.size === size)), l = mine.findLast((x) => !x.note && !x.who && x.size === it.sizes[0].id) || mine.findLast((x) => !x.note && !x.who) || mine.at(-1); if (l) shop.qty(l.key, l.qty - 1);
}
const undo = { l: null, t: 0 };
function gone(l) { undo.l = { ...l }; const t = $('#toast'); t.innerHTML = `<span>${w('gone')} ${esc(shop.t(l.it.name))} ${esc(label(l.it, l.sz))}</span><button type="button" data-undo>${w('undo')}</button>`; t.hidden = false; clearTimeout(undo.t); undo.t = setTimeout(() => { t.hidden = true; }, 6000); }

/* ---------- the top, the bar, the foot ---------- */
const pile = (max) => { const c = shop.cups, s = c.slice(-max); return `<span class="pile">${s.map((x) => mini(picOf(x.it, x.sz), scaleOf(x.it, x.it.sizes.indexOf(x.sz)))).join('')}</span>`; };
const langBtn = (cls = '') => `<button type="button" class="${cls}" data-lang="${shop.lang === 'ar' ? 'en' : 'ar'}" lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${w('lang')}</button>`;
function drawTop() {
  $('#top').innerHTML = `<button type="button" id="burger" aria-label="${w('nav')}" aria-expanded="false"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 11.5Q14 6.5 25 11.5M3 19.5Q14 14.5 25 19.5"/></svg></button><a class="logo" href="#/" aria-label="${w('home')}"><img src="assets/img/logo.webp" width="101" height="36" alt="Martin Juice"></a>
  <nav class="links"><a href="#/menu">${shop.w('menu')}</a><a href="#/branches">${shop.w('branches')}</a><a href="tel:${shop.hotline}" class="num">${shop.hotline}</a>${langBtn()}</nav><a id="mine" href="#/order"></a>`; dressTop(); drawMine();
}
/* the menu stands on a light ground: there the logo comes in Martin's plum */
const dressTop = () => { const m = page === 'menu', i = $('#top .logo img'), u = `assets/img/${m ? 'lockup.svg' : 'logo.webp'}`; if (i && i.getAttribute('src') !== u) i.src = u; $('meta[name=theme-color]').content = m ? '#f1e9ee' : '#130710'; };
function drawMine() { const n = shop.count, m = $('#mine'); m.classList.toggle('full', !!n); m.setAttribute('aria-label', n ? `${w('basket')}: ${shop.drinks(n)}، ${shop.money(shop.total)}` : w('basket')); m.innerHTML = `<span class="sm">${CUP}<b>${n || ''}</b></span><span class="lg">${n ? `${pile(6)}<span>${shop.drinks(n)}</span><b>${shop.money(shop.total)}</b><em>${w('go')}</em>` : `${CUP}${w('basket')}`}</span>`; paintMini(m); }
const lastOrder = () => { const o = shop.last; if (!o?.cart?.length) return null; const l = o.cart.filter((x) => shop.item(x.item)?.sizes.some((z) => z.id === x.size)); return l.length ? { ...o, l, n: l.reduce((t, x) => t + x.qty, 0), sum: l.reduce((t, x) => t + x.qty * shop.item(x.item).sizes.find((z) => z.id === x.size).price, 0) } : null; };
const usual = (cls = '') => { const o = lastOrder(); return o ? `<button type="button" class="usual ${cls}" data-usual><span class="pile">${o.l.slice(0, 4).map((x) => mini(picOf(shop.item(x.item), shop.item(x.item).sizes.find((z) => z.id === x.size)))).join('')}</span><span><b>${w('usual')}</b><i>${shop.drinks(o.n)}، ${shop.money(o.sum)}</i></span></button>` : ''; };
let formSeen = false; const full = () => draft && !Object.keys(shop.check(draft)).length; const formEye = new IntersectionObserver((e) => { const v = e.at(-1).isIntersecting; if (v !== formSeen) { formSeen = v; drawBar(); } }, { threshold: .6 });
function drawBar() {
  const b = $('#bar'), n = shop.count, on = ['home', 'menu', 'drink', 'branches'].includes(page) || (page === 'order' && n > 0 && !formSeen); b.hidden = !on || (!n && (page !== 'home' || !lastOrder())); b.classList.toggle('full', !!n); html.classList.toggle('has', !!n && on);
  if (b.hidden) return; const old = b.dataset.n | 0; b.dataset.n = n;
  b.innerHTML = n ? `<a href="#/order">${pile(page === 'order' || view().w < 380 ? 3 : 4)}<span class="sum"><b>${shop.money(shop.total)}</b><i>${shop.drinks(n)}</i></span><em>${w(page !== 'order' ? 'go' : full() ? 'place' : 'fill')}</em></a>` : usual(); paintMini(b);
  if (n > old && !still.matches) $('.pile .mini:last-child', b)?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
}
function drawFoot() { $('#foot').innerHTML = `<div class="in"><a class="logo" href="#/"><img src="assets/img/logo.webp" width="135" height="48" alt="Martin Juice" loading="lazy"></a><p>${w('what')}<br>${w('where')}</p><nav><a href="#/menu">${shop.w('menu')}</a><a href="#/branches">${shop.w('branches')}</a><a href="#/order">${w('basket')}</a></nav><a class="big num" href="tel:${shop.hotline}">${shop.hotline}</a>${langBtn('lang')}</div>`; }

/* ---------- the arc ---------- */
const inGroup = (it) => shop.in(it.group), firstOf = (g) => list.findIndex((i) => i.group === g), mainPic = (it) => picOf(it, it.sizes[0]);
const gi = () => shop.groups.findIndex((g) => g.id === list[at]?.group), groups = () => shop.groups.filter((g) => shop.in(g.id).length);
function measure() {
  const v = view(), { w: W, h, tall, small, k } = v, top = small ? 56 : 76, D = dir(), it = list[at], full1 = it && page === 'drink' ? 1 - Math.min(...(it.sizes.length ? it.sizes : [0]).map((_, i) => tipOf(it, i))) : .87, wide = Math.min(1.25, Math.max(1, .8 / full1)); let g;
  if (page === 'drink') g = tall ? (() => { const u = W, low = K[k].band * u + (small ? 168 : 250), ay = h - low - (small ? 60 : 0); return { u, cx: W / 2, ay, H: Math.min((ay - top - (small ? 66 : 120)) / full1, W * 1.14 * wide), k }; })() : (() => { const u = W * 1.35, ay = h - K[k].band * u - 44; return { u, cx: W / 2 + D * W * .11, ay, H: Math.min((ay - top - 22) / full1, W * .44 * wide), k }; })();
  else g = tall ? (() => { const u = W, low = K[k].band * u + (small ? 262 : 300), ay = h - low; return { u, cx: W / 2, ay, H: Math.min((ay - top - 4) / .87, W * (small ? 1.27 : .8)), k }; })() : (() => { const u = W, ay = h - K[k].band * u - (W < 1500 ? 234 : 262); return { u, cx: W / 2, ay, H: Math.min((ay - top - 2) / .87, W * .39), k }; })();
  geo = { ...v, ...g }; place(scene, geo);
  geo.step = tall ? (small ? 15 : 9.4) : 8.3;
}
/* each cup on the wheel: how far round, how large, how much of the light it gets */
function layout(d) {
  const { u, k, tall, small, step } = geo, m = Math.abs(d); if (page === 'drink') return behind(d);
  let a = tall ? d * step : Math.sign(d) * (m < 1 ? m * step : step + (m - 1) * 6.4); if (arrive < 1) { const t = clamp((arrive - .16 * Math.min(3, m)) / .52, 0, 1); a += (1 - (1 - Math.pow(1 - t, 3))) * 34 * (d < 0 ? -1 : 1); }
  const s = m < 1 ? lerp(1, tall ? .72 : .70, soft(m)) : lerp(tall ? .72 : .70, .48, Math.min(1, (m - 1) / 2)), p = spot(a, u, k);
  return { x: p.x, y: p.y, s, r: a, o: m > (tall ? 2.4 : 3.8) ? 0 : 1, z: 100 - Math.round(m * 10) };
}
/* on the page of one drink the others wait as a dim line at the back of the ledge */
function behind(d) {
  const { u, k, tall, w: W } = geo, m = Math.abs(d), none = { x: 0, y: 0, s: 1, r: 0, o: 0, z: 0 }; if (m < .5 || m > (tall ? 2.4 : d < 0 ? 0 : 4.4)) return none;
  const px = W * Math.sign(d) * (tall ? .33 + .13 * (m - 1) : .185 + .078 * (m - .5)), a = Math.asin(px / (K[k].R * u)) * 57.2958, p = spot(a, u, k);
  return { x: p.x, y: p.y - u * (tall ? .03 : .013), s: tall ? .3 : .34, r: a, o: .72 - m * .08, z: 50 - Math.round(m) }; }
const lightAt = (m) => (m <= 1 ? lerp(1, .17, soft(m)) : lerp(.17, .04, Math.min(1, m - 1)));
const near = (k, p = arc.p) => { const n = list.length; let d = (((k - p) % n) + n) % n; return d > n / 2 ? d - n : d; };
const slides = [];
function fill(k, bright) { const s = slides[k], it = list[k]; if (!s) return; const want = mainPic(it); if (s._pic !== want) { s._pic = want; s._lit = false; const [t, r] = shape(want); s.innerHTML = `${cup(want, { big: 0 })}<b class="n"></b>`; paintCup(s); $('.cup', s).style.transform = scaleOf(it, 0) !== 1 ? `scale(${scaleOf(it, 0)})` : ''; const n = $('.n', s); n.style.top = `calc(var(--H) * ${t})`; n.style.left = `${50 + r * 100}%`; tag(k); }
  if (bright && !s._lit) { s._lit = true; const i = new Image(); i.className = 'l'; i.alt = ''; i.draggable = false; i.dataset.handId = it.id; i.src = lit(want, geo.H * Math.min(2, devicePixelRatio) > 1000 ? 1100 : 640); i.decode().catch(() => {}).then(() => { if (s._pic !== want) return; i.style.opacity = page === 'drink' ? 0 : lightAt(Math.abs(near(k))); $('.cup', s).append(i); }); } }
let calmT = 0; const calm = (f) => { clearTimeout(calmT); calmT = setTimeout(function t() { arc?.on ? (calmT = setTimeout(t, 70)) : idle(f); }, 40); };
const tag = (k) => { const n = shop.of(list[k].id), b = $('.n', slides[k]); if (b && b.textContent !== String(n || '')) { b.textContent = n || ''; b.classList.toggle('on', !!n); } };
function moved(p) {
  if (!arc) return; const n = list.length, reach = (geo.tall ? 2.4 : 3.8) + .3, fast = !arc.held && Math.abs(arc.v) > 9;
  for (let k = 0; k < n; k++) { const m = Math.abs(near(k, p)); if (m > reach) continue; fill(k, m < 1.2 && !fast); const l = slides[k].querySelector('.l'), o = l && (page === 'drink' ? 0 : lightAt(m)).toFixed(2); if (l && l._o !== o) l.style.opacity = l._o = o; }
  if (arc.held && page === 'home') { const k = ((Math.round(p) % n) + n) % n; if (k !== at) { try { navigator.vibrate?.(6); } catch {} arc.i = k; setAt(k); } } }
function buildArc() {
  list = groups().flatMap((g) => shop.in(g.id)); at = clamp(at, 0, list.length - 1); slides.length = 0; cupsEl.innerHTML = '';
  list.forEach((it) => { const b = document.createElement('div'); b.dataset.slide = ''; b.className = 'slide'; cupsEl.append(b); slides.push(b); });
  if (!arc) { arc = new Arc(cupsEl, { count: list.length, start: at, loop: true, layout, label: w('arc'), step: () => Math.sin((geo.step || 8) * Math.PI / 180) * K[geo.k || 'desk'].R * (geo.u || 1000), onMove: moved, onChange: setAt, onTap: (k) => page === 'home' && route.go('drink/' + list[k].id, slides[k].querySelector('.l')) }); }
  else arc.set(list.length, at); arc.loop = list.length > 7; arc.fit().draw();
}
function setAt(k) { const g0 = list[at]?.group, was = at; at = k; const it = list[k]; if (!it) return; if (page !== 'drink') light(scene, lightOf(it)); drawUnder(); if (it.group !== g0 || was === k) turnDial(); calm(() => { const n = list.length, R = geo.tall ? 2 : 4; for (let d = 1; d <= R; d++) [d, -d].forEach((e) => { const q = (((at + e) % n) + n) % n, pic = mainPic(list[q]); if (d < 2) { fill(q, true); } else fill(q, false); warm(lit(pic, 'd')); warm(lit(pic, 'r')); }); }); }
function drawUnder() {
  const it = list[at], g = inGroup(it), nm = shop.t(it.name);
  under.innerHTML = `<div class="nm"><button type="button" class="turn" data-turn="-1" aria-label="${w('prev')}">${arrow}</button><div><h1${nm.length > 17 ? ' class="long"' : ''}>${esc(nm)}</h1></div><button type="button" class="turn" data-turn="1" aria-label="${w('next')}">${arrow}</button></div>${buy(it, true)}<p class="of"><span>${g.indexOf(it) + 1} / ${g.length}</span><a href="#/menu/${it.group}">${w('all')}</a></p>`; $('#live').textContent = page === 'home' ? nm : '';
}
/* the smaller arc: the groups. On a computer all of them stand still and a light moves to the one you are in; on a phone they turn under the thumb */
function dialPos(d) { const { u, k, tall, w: W, small } = geo, gs = groups(), drop = -(K[k].band + (small ? 23 : 30) / u); let a; if (tall) a = d * (small ? (shop.lang === 'en' ? 13.2 : 10.9) : 7.4); else a = dialA[Math.round(d + dial.p)] || 0; const p = spot(a, u, k, drop), m = Math.abs(d); return { x: p.x, y: p.y, s: 1, r: a, o: tall ? clamp(1.9 - m * .55, 0, 1) : 1, z: 1 }; }
let dialNow = null, dialA = [];
function dialFit() { const g = $$('.g', dialEl).map((e) => e.offsetWidth), gap = geo.w < 1200 ? 6 : 22, all = g.reduce((t, x) => t + x + gap, -gap), R = K[geo.k].R * geo.u; let x = -all / 2; dialA = g.map((q) => { const c = x + q / 2; x += q + gap; return c / R * 57.2958; }); if (dial) dial.loop = geo.tall && g.length > 4; }
function buildDial() { const gs = groups(); dialEl.innerHTML = gs.map((g) => `<a class="g" data-slide href="#/" data-g="${g.id}" draggable="false">${esc(shop.t(g.name))}</a>`).join('') ; const s = Math.max(0, gs.findIndex((g) => g.id === list[at].group)); dialFit();
  if (!dial) dial = new Arc(dialEl, { count: gs.length, start: s, layout: (d) => (dial ? dialPos(d) : { x: 0, y: 0, s: 1, r: 0, o: 0, z: 0 }), label: w('gl'), step: () => geo.u * K[geo.k].R * .16, onChange: (k) => { const i = firstOf(groups()[k].id); if (i >= 0 && list[at].group !== groups()[k].id) arc.go(i); } }); else dial.set(gs.length, s); dialFit(); dial.fit().draw(); bead(); }
function turnDial() { if (!dial) return; const k = groups().findIndex((g) => g.id === list[at].group); if (k !== dial.i || dialNow === null) { if (geo.tall && dial.loop) dial.go(k); else dial.i = dial.to = k; geo.tall ? dial.wake() : ((dial.p = k), dial.fit().draw()); } bead(); }
function bead() { if (!dial) return; const gs = groups(), i = gs.findIndex((g) => g.id === list[at].group); $$('.g', dialEl).forEach((e, j) => j === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current')); dialNow = i; }
dialEl.addEventListener('click', (e) => { const g = e.target.closest('[data-g]'); if (g) { e.preventDefault(); if (list[at].group !== g.dataset.g) arc.go(firstOf(g.dataset.g)); } });

/* ---------- products in a row: on a computer they stand on their own shallow arc in the room, on a phone two by two on a line of light ---------- */
const ring = (items, sm) => `<div class="ring${sm ? ' two' : ''}" data-n="${items.length}">${sm ? '<svg class="ln" aria-hidden="true"><path/></svg>' : room(false)}${items.map((it) => `<a class="stander" href="#/drink/${it.id}" data-id="${it.id}" tabindex="-1" aria-hidden="true">${cup(picOf(it, it.sizes[0]), { big: 640, dark: false, lazy: true, hand: `data-hand-id="${it.id}"` })}</a><div class="foot"><a class="t" href="#/drink/${it.id}">${esc(shop.t(it.name))}</a>${buy(it)}</div>`).join('')}</div>`;
function setRing(el) {
  const { w: W } = view(), D = dir(), all = $$('.stander', el), n = all.length, its = all.map((s) => shop.item(s.dataset.id)), tip = Math.min(...its.map((it) => tipOf(it, 0))); let low = 0;
  if (el.classList.contains('two')) { const R = W * 2.6, col = (W - 32) / 2, H = Math.min(236, W * .6), ay = H * (1 - tip) + 10, q = (x) => R - Math.sqrt(R * R - x * x); el.style.setProperty('--cx', W / 2 + 'px'); el.style.setProperty('--ay', ay + 'px'); el.style.setProperty('--H', H + 'px');
    all.forEach((s, i) => { const it = its[i], x = (i - (n - 1) / 2) * col * D, f = s.nextElementSibling; s.style.transform = `translate(${x}px,${q(x).toFixed(1)}px) rotate(${(Math.asin(x / R) * 57.2958).toFixed(2)}deg)`; if (scaleOf(it, 0) !== 1) $('.cup', s).style.transform = `scale(${scaleOf(it, 0)})`; f.style.width = col - 10 + 'px'; f.style.transform = `translate(${x}px,24px)`; low = Math.max(low, ay + 24 + f.offsetHeight); });
    $('.ln path', el).setAttribute('d', `M0,${(ay + 3 + q(W / 2)).toFixed(1)}A${R},${R} 0 0 1 ${W},${(ay + 3 + q(W / 2)).toFixed(1)}`); el.style.height = low + 26 + 'px'; return; }
  const k = 'desk', u = W * 1.6, col = Math.min(n < 4 ? 340 : 270, (W - 120) / n), H = Math.min(col * 1.66, clamp(view().h * .355, 230, 380) / (1 - tip)), ay = H * (1 - tip) + 66; place(el, { u, cx: W / 2, ay, H, k });
  all.forEach((s, i) => { const it = its[i], x = (i - (n - 1) / 2) * col, a = Math.asin(x / (K[k].R * u)) * 57.2958, f = s.nextElementSibling, q = spot(a, u, k, -K[k].band * .86); stand(s, a, u, k, { dir: D }); f.style.width = col - 14 + 'px'; f.style.transform = `translate(${(q.x * D).toFixed(1)}px,${q.y.toFixed(1)}px)`; low = Math.max(low, ay + q.y + f.offsetHeight); if (scaleOf(it, 0) !== 1) $('.cup', s).style.transform = `scale(${scaleOf(it, 0)})`; }); el.style.height = low + 40 + 'px'; }
const shelf = (items) => { const { w: W, small } = view(), max = small ? 2 : Math.max(2, Math.floor((W - 120) / 210)), out = [], per = small ? 2 : Math.ceil(items.length / Math.ceil(items.length / max)); for (let i = 0; i < items.length; i += per) out.push(ring(items.slice(i, i + per), small)); return out.join(''); };
const dress = (el) => { paintCup(el); paintMini(el); $$('.ring', el).forEach(setRing); };

/* ---------- the menu: one wheel (wheel.js), and the same drinks as a plain list for whoever wants only that ---------- */
let disc = null, menuAt = (() => { try { return sessionStorage.getItem('mj4.menu'); } catch { return null; } })(), rolled = false;
const keepAt = (id) => { menuAt = id; try { sessionStorage.setItem('mj4.menu', id); } catch {} };
function drawMenu(id) {
  const gs = groups(), all = id === 'all', box = els.menu; let el = $('#wheel', box); box.dataset.v = all ? 'all' : 'wheel';
  if (!el || disc?.lang !== shop.lang) { disc?.stop(); disc = null; box.innerHTML = `<h1 class="sr">${shop.w('menu')}</h1><div id="wheel" class="scene"></div><div id="list" hidden></div>`; el = $('#wheel', box); }
  const list = $('#list', box); el.hidden = all; list.hidden = !all; if (all) return drawList(list, gs);
  const fresh = !disc; if (fresh) disc = new Wheel(el, { groups: gs, buy, arrow, onOpen: (it, from) => route.go('drink/' + it.id, from), onTurn: (it, nm) => { keepAt(it.id); $('#live').textContent = nm; const h = '#/menu/' + it.group; if (page === 'menu' && location.hash !== h) { history.replaceState(history.state, '', h); href = h; } } });
  const g = Math.max(0, gs.findIndex((x) => x.id === id)), was = disc.items.findIndex((it) => it.id === menuAt), k = was >= 0 && (!id || disc.gi[was] === g) ? was : disc.door(g); disc.i = k; disc.fit(); disc.arrive(k, fresh && !rolled && was < 0); rolled = true; disc.items.forEach((_, q) => disc.pic[q] && disc.count(q)); disc.warm();
}
/* the plain list */
function drawList(el, gs) { const row = (it) => `<li><a class="pic" href="#/drink/${it.id}" tabindex="-1" aria-hidden="true">${mini(mainPic(it), scaleOf(it, 0))}</a><a class="t" href="#/drink/${it.id}">${esc(shop.t(it.name))}</a>${buy(it)}</li>`; el.innerHTML = `<div class="lh"><h2>${w('all')}</h2><a class="txt" href="#/menu">${w('wheel')}</a></div><div class="lcols">${gs.map((g) => `<section><h3>${esc(shop.t(g.name))}</h3><ul>${shop.in(g.id).map(row).join('')}</ul></section>`).join('')}</div>`; paintMini(el); }
addEventListener('scroll', () => { html.classList.toggle('low', scrollY > 24); }, { passive: true });

/* ---------- how it is made: Martin's own films, in the true order. They run by themselves, in order ---------- */
const stepsOf = (id) => { const f = Object.values(MADE).find((x) => x.items.includes(id)); return f ? f.steps.slice(0, f.only?.[id] || 99) : []; };
const word = (st) => st[shop.lang === 'ar' ? 1 : 2], pic = (st) => `<span class="fr" data-film="${st[0]}"><img data-src="assets/made/${st[0]}.webp" width="400" height="711" alt="" decoding="async" draggable="false"><i class="go1"></i></span>`;
const strip = (st) => `<div class="steps" data-n="${st.length}">${st.map((x) => `<button type="button" class="step" aria-pressed="false">${pic(x)}<b>${esc(word(x))}</b></button>`).join('')}<svg class="rail" aria-hidden="true"></svg></div>`;
/* the pictures of the films come when their place is near, not with the first screen */
const soon = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { soon.unobserve(e.target); e.target.src = e.target.dataset.src; } }), { rootMargin: '120px 200px' }), fetchNear = (el) => $$('img[data-src]:not([src])', el).forEach((i) => soon.observe(i));
const wheel = (svg, arcs) => { svg.innerHTML = arcs.map(({ cx, y, R, e }) => { const q = (y + R - Math.sqrt(Math.max(0, R * R - e * e))).toFixed(1); return `<path d="M${cx - e},${q}A${R},${R} 0 0 1 ${cx + e},${q}"/>`; }).join(''); };
// the films run by themselves, one after the other, while their row stands in the middle of the screen; a press stops them or jumps
let rows = []; const halt = () => { rows = rows.filter((x) => x.box.isConnected || x.end()); };
const row = (box, o) => { halt(); if (box._row) return box._row; const x = new Row(box, $$('.fr', box).map((el) => ({ el, src: `../shared/making/${el.dataset.film}.mp4` })), o); rows.push(x); return (box._row = x); };
/* the pictures stand on one shallow arc of light; on a phone six of them make two */
function setSteps(el) { fetchNear(el); row(el); const st = $$('.step', el), n = st.length, W = el.clientWidth; if (!W) return; const sm = view().small, per = sm ? (n < 5 ? n : 3) : n, w0 = st[0].offsetWidth, R = sm ? W * 3 : Math.max(2300, W * 1.9), gap = parseFloat(getComputedStyle(el).columnGap) || 0, h = $('.fr', st[0]).offsetHeight, D = dir(), arcs = [];
  st.forEach((b, i) => { const row = Math.floor(i / per), c = Math.min(per, n - row * per), x = (i % per - (c - 1) / 2) * (w0 + gap), a = Math.asin(x / R), y = R * (1 - Math.cos(a)); b.style.transform = `translateY(${y.toFixed(1)}px)`; $('.fr', b).style.transform = `rotate(${(a * 57.2958 * D).toFixed(2)}deg)`; if (i % per === 0) arcs.push({ cx: W / 2, y: b.offsetTop + h + 5, R, e: W * (el.closest('.find') && !sm ? .5 : .56) }); }); wheel($('.rail', el), arcs); }
let reel = null;
function drawMore() {
  const it = ['iced-coffee-mocha-coconut-shake', 'iced-coffee-iced-caramel-macchiato', 's-mango-blast', 'fresh-juices-mango'].map((i) => shop.item(i)).find((i) => i && stepsOf(i.id).length > 2), st = it ? stepsOf(it.id) : []; reel = null; halt();
  $('#more').innerHTML = `${it ? `<section class="made"><h2>${w('start')(esc(shop.t(it.name)))}</h2><div class="reel">${st.map((x) => `<div data-slide>${pic(x)}</div>`).join('')}<svg class="rail" aria-hidden="true"></svg></div><div class="cap"><p><span></span><b></b></p>${buy(it, true)}</div></section>` : ''}<section class="find">${find()}</section>`; $$('.steps', $('#more')).forEach(setSteps);
  const el = $('.reel'); if (!el) return; const fr = $$('.fr', el), say = (k) => { $('.cap span').textContent = `${k + 1} / ${st.length}`; $('.cap b').textContent = word(st[k]); };
  const lay = (b) => (b.w < 700 ? { t: 17.5, R: b.w * 2.05 } : { t: 9.4, R: b.w * 1.28 }), rail = () => { const W = el.clientWidth; if (!W) return; const { R } = lay({ w: W }), top = $('[data-slide]', el).offsetHeight + 8, sm = W < 700; wheel($('.rail', el), [{ cx: W / 2, y: top, R, e: W * .52 }]); };
  reel = new Arc(el, { count: st.length, start: 0, label: w('start')(shop.t(it.name)), step: () => { const l = lay({ w: el.clientWidth }); return Math.sin(l.t / 57.3) * l.R; }, onChange: (k) => { say(k); el._row?.to(k); }, onTap: (k) => el._row.toggle(k), layout: (d, b) => { const { t, R } = lay(b), a = d * t, m = Math.abs(d); return { x: Math.sin(a / 57.3) * R, y: (1 - Math.cos(a / 57.3)) * R, r: a, s: m < 1 ? lerp(1, .8, soft(m)) : lerp(.8, .68, Math.min(1, m - 1)), o: m > 3.5 ? 0 : 1, z: 50 - Math.round(m * 5) }; } });
  rail(); new ResizeObserver(rail).observe(el); say(reel.i); fetchNear(el); reel.fit().draw(); row(el, { move: (k) => reel.go(k) });
}

/* ---------- branches ---------- */
const find = () => `${strip(['place-3', 'place-2', 'place-8'].map((f) => MADE.place.steps.find((x) => x[0] === f)))}<div class="where"><h2>${w('find')}</h2><ul>${shop.branches.map((b) => { const a = shop.t(b.address); return `<li><h3>${esc(shop.t(b.name))}</h3>${a ? `<p>${esc(a)}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Martin Juice ' + (b.address.en || '') + ' ' + (b.name.en || ''))}" target="_blank" rel="noopener">${w('map')}</a>` : `<p>${w('noAddr')}</p>`}</li>`; }).join('')}</ul><a class="big num" href="tel:${shop.hotline}">${shop.hotline}</a></div>`;
const drawBranches = () => { els.branches.innerHTML = `<h1 class="sr">${shop.w('branches')}</h1><section class="find">${find()}</section>`; $$('.steps', els.branches).forEach(setSteps); };

/* ---------- one drink ---------- */
let size = 0;                                                             // the size that stands on the page
const choice = (it) => { const n = it.sizes.map((z) => shop.of(it.id, z.id)), both = n.filter(Boolean).length > 1; return it.sizes.length > 1 ? `<div class="sizes" role="radiogroup" aria-label="${shop.w('size')}">${it.sizes.map((z, k) => `<button type="button" role="radio" data-size="${k}" aria-checked="${k === size}" tabindex="${k === size ? 0 : -1}"><i>${esc(label(it, z))}</i><b>${z.price}</b>${both ? `<u>${n[k]}</u>` : ''}</button>`).join('')}</div>` : price(it.sizes[0].price); };
const control = (it) => (it.sizes.length ? choice(it) + stepper(it, it.sizes[size], true) : `<p class="why">${w('askWhy')}</p>${tel()}`);
function drawDrink(id) {
  const it = shop.item(id); noteNow = ''; if (!it) { els.drink.innerHTML = `<div class="empty"><h1>${w('none')}</h1><a class="act" href="#/menu">${w('choose')}</a></div>`; return; }
  const g = shop.groups.find((x) => x.id === it.group), nm = shop.t(it.name), rest = shop.in(it.group).filter((x) => x.id !== id), sug = shop.suggest()?.item, more = [...new Set([...(sug && sug.id !== id ? [sug] : []), ...rest])].slice(0, view().small ? 4 : 5), st = stepsOf(id), noted = shop.cart.find((l) => l.item === id && l.note)?.note || ''; noteNow = noted;
  size = Math.max(0, it.sizes.findIndex((z) => shop.of(id, z.id)));
  els.drink.innerHTML = `<div class="hero"><div class="pair"><div class="one">${big(it, nm)}</div></div>
    <div class="say"><div class="ttl"><a class="up" href="#/menu/${it.group}">${esc(shop.t(g?.name))}</a><h1${nm.length > (shop.lang === 'ar' ? 9 : 12) ? ' class="long"' : ''}>${esc(nm)}</h1>${shop.lang === 'ar' ? `<p class="brush${it.name.en.length > 20 ? ' long' : ''}" lang="en" dir="ltr">${esc(it.name.en)}</p>` : ''}</div><div class="ctl">${control(it)}</div>${it.sizes.length ? `<label class="note"><span>${w('noteFor')}</span><input type="text" maxlength="60" value="${esc(noted)}" placeholder="${w('noteEg')}" enterkeyhint="done"></label>` : ''}</div></div>
    <div class="below">${st.length ? `<section class="how"><h2>${w('here')}</h2>${strip(st)}</section>` : ''}${more.length ? `<section class="withit"><h2>${sug && more[0] === sug ? w('with') : w('beside')}</h2>${shelf(more)}</section>` : ''}</div>`;
  $('.hero', els.drink).prepend(scene); at = Math.max(0, list.findIndex((x) => x.id === id)); arc.p = arc.to = arc.i = at; arc.v = arc.skip = 0; measure(); light(scene, lightOf(it), true); dress(els.drink); setBig(it); arc.fit().draw(); $$('.steps', els.drink).forEach(setSteps); calm(() => it.sizes.forEach((z, i) => { if (i !== size && picOf(it, z) !== picOf(it, it.sizes[size])) els.drink._next = Object.assign(new Image(), { sizes: BIG, srcset: `${lit(picOf(it, z), 640)} 640w, ${lit(picOf(it, z), 1100)} 1100w` }); }));
  const inp = $('.note input', els.drink); if (inp) inp.onchange = () => { const v = inp.value.trim().slice(0, 60); shop.cart.filter((l) => l.item === id && !l.who).forEach((l) => shop.edit(l.key, { note: v })); noteNow = v; };
}
const BIG = '(max-width:700px) 80vw, 34vw', big = (it, nm) => cup(picOf(it, it.sizes[size]), { big: 'set', sizes: BIG, dark: false, hand: 'data-hand', alt: nm });
function setBig(it) { const h = $('.hero', els.drink); if (!h || !it) return; const { u, k, ay, H, small, tall } = geo, o = $('.one', h), c = $('.cup:last-child', o); place(h, geo); stand(o, 0, u, k); if (c) c.style.transform = `scale(${it.sizes.length ? scaleOf(it, size) : 1})`;
  if (tall) { const tip = Math.min(...(it.sizes.length ? it.sizes : [0]).map((_, i) => tipOf(it, i))), free = ay - H * (1 - tip) - (small ? 56 : 78) - $('.ttl', h).offsetHeight; $('.ttl', h).style.top = Math.max(0, free * .5) + 'px'; } }
/* the other size: the cup itself becomes the larger one, from its foot upwards. A second tap in the middle of it wins */
function resize1(k) { const it = shop.item(route.now.id), o = $('.pair .one', els.drink); if (!it || !o || k === size || !it.sizes[k]) return; const h0 = 1 - tipOf(it, size), a = scaleOf(it, size); size = k; drawCtl(it); const h1 = 1 - tipOf(it, k), b = scaleOf(it, k), old = $$('.cup', o); old.slice(0, -1).forEach((c) => c.remove()); const was = old.at(-1); was.getAnimations().forEach((x) => x.finish());
  o.insertAdjacentHTML('beforeend', big(it, shop.t(it.name))); paintCup(o); const now = o.lastElementChild; now.style.transform = `scale(${b})`; const T = { duration: still.matches ? 1 : 200, easing: 'cubic-bezier(.3,.7,.2,1)' }, up = [{ transform: `scale(${(b * h0) / h1})` }, { transform: `scale(${b})` }];
  now.style.opacity = 0; $('.l', now).decode().catch(() => {}).then(() => { if (!now.isConnected) return; now.style.opacity = ''; now.animate(up, T); now.animate([{ opacity: 0 }, { opacity: 1, offset: .55 }, { opacity: 1 }], T); was.animate([{ transform: `scale(${a})` }, { transform: `scale(${(a * h1) / h0})` }], T); was.animate([{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], T).finished.then(() => was.remove(), () => was.remove()); }); }
const drawCtl = (it) => { const c = $('.ctl', els.drink); if (!c) return; const f = c.contains(document.activeElement) && document.activeElement.dataset.size; c.innerHTML = control(it); if (f) $(`[data-size="${size}"]`, c)?.focus({ preventScroll: true }); };

/* ---------- the order: the cups you took, on their own arc ---------- */
const lineSig = () => shop.cart.map((l) => l.item + l.size).join('|');
let sig = '', draft = null;
function drawOrder() {
  const n = shop.count, me = shop.me; sig = lineSig(); draft ||= { type: me.type || 'pickup', branch: shop.branches.some((b) => b.id === me.branch) ? me.branch : shop.branches[0]?.id, name: me.name, phone: me.phone, address: me.address, notes: '' };
  if (!n) { els.order.innerHTML = `<div class="scene taken">${room(false)}</div><div class="empty"><h1>${w('empty')}</h1><a class="act" href="#/menu">${w('choose')}</a>${usual()}</div>`; paintMini(els.order); setTook(); return; }
  els.order.innerHTML = `<div class="scene taken">${room(false)}<div class="took"></div></div><div class="cols"><div class="lines"></div>
    <form class="give" novalidate><h2>${w('yours')}</h2><div class="f two"><label class="in"><span>${shop.w('name')}</span><input name="name" autocomplete="name" value="${esc(draft.name)}" enterkeyhint="next"><em></em></label><label class="in"><span>${shop.w('phone')}</span><input name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" value="${esc(draft.phone)}" enterkeyhint="done"><em></em></label></div>
    <fieldset class="seg"><legend>${w('how')}</legend>${['pickup', 'delivery'].map((t) => `<label><input type="radio" name="type" value="${t}" ${draft.type === t ? 'checked' : ''}><span>${shop.w(t)}</span></label>`).join('')}</fieldset>
    <label class="in addr" ${draft.type === 'delivery' ? '' : 'hidden'}><span>${shop.w('address')}</span><input name="address" autocomplete="street-address" value="${esc(draft.address)}"><em></em></label>
    <fieldset class="seg br"><legend>${shop.w('branch')}</legend>${shop.branches.map((b) => `<label><input type="radio" name="branch" value="${b.id}" ${draft.branch === b.id ? 'checked' : ''}><span>${esc(shop.t(b.name))}</span></label>`).join('')}</fieldset>
    <label class="in"><span>${shop.w('note')}</span><input name="notes" maxlength="120" value="${esc(draft.notes)}"></label>
    <div class="pay"><p class="tot"><span>${shop.w('total')}</span><b></b></p><p class="fee"></p><button class="act" type="submit"><span>${shop.w('place')}</span><b></b></button><p class="err" role="alert"></p></div></form></div>`; drawLines(); setTook(); sums();
  const f = $('form', els.order); formEye.disconnect(); formSeen = false; formEye.observe($('.pay .act', f)); f.oninput = (e) => { draft[e.target.name] = e.target.value; $('.addr', f).hidden = draft.type !== 'delivery'; e.target.closest('.in')?.classList.remove('bad'); const em = e.target.closest('.in')?.querySelector('em'); if (em) em.textContent = ''; sums(); const b = $('#bar em'); if (b) b.textContent = w(full() ? 'place' : 'fill'); };
  f.onsubmit = async (e) => { e.preventDefault(); const b = $('.act', f), err = $('.err', f); if (b.disabled) return; const bad = shop.check(draft); $$('.in', f).forEach((l) => { const k = $('input', l).name; l.classList.toggle('bad', !!bad[k]); const em = $('em', l); if (em) em.textContent = bad[k] || ''; }); const k = Object.keys(bad)[0]; if (k) { const i = f.elements[k]; i.focus(); i.scrollIntoView({ block: 'center' }); return; } b.disabled = true; err.textContent = ''; try { await shop.place(draft); draft = null; route.go('status'); } catch (x) { err.textContent = x.message || shop.w('ask'); } b.disabled = false; };
}
function drawLines() { sig = lineSig(); const s = shop.suggest(), b = $('.lines', els.order), open = $$('.ex.open', b).map((x) => x.closest('li').dataset.line); b.innerHTML = `<h1>${w('basket')}</h1><ul>${shop.cart.map(line).join('')}</ul>${s ? `<div class="sug"><p>${esc(s.why)}</p><div class="sugl"><a href="#/drink/${s.item.id}">${mini(picOf(s.item, s.item.sizes[0]), scaleOf(s.item, 0))}</a><b>${esc(shop.t(s.item.name))}</b>${buy(s.item)}</div></div>` : ''}`; open.forEach((k) => $(`[data-line="${k}"] .ex`, b)?.classList.add('open')); paintMini(b); }
const sizer = (l) => (l.it.sizes.length > 1 ? `<div class="sw" role="group" aria-label="${shop.w('size')}">${l.it.sizes.map((z) => `<button type="button" data-re="${l.key}|${z.id}" aria-pressed="${z.id === l.size}">${esc(label(l.it, z))}</button>`).join('')}</div>` : ''), said = (l) => [l.who, l.note].filter(Boolean).join(shop.lang === 'ar' ? '، ' : ', ');
const line = (l) => { const nm = esc(shop.t(l.it.name)); return `<li data-line="${l.key}"><a class="pic" href="#/drink/${l.item}" tabindex="-1" aria-hidden="true">${mini(picOf(l.it, l.sz), scaleOf(l.it, l.it.sizes.indexOf(l.sz)))}</a><b class="what">${nm}</b><b class="lsum">${shop.money(l.sum)}</b><div class="opt">${sizer(l)}<button type="button" class="add" data-ex aria-expanded="false">${esc(said(l)) || w('whoNote')}</button></div><span class="st" data-q="${l.key}"><button type="button" data-by="-1" aria-label="${w('less')}: ${nm}">${minus}</button><b>${l.qty}</b><button type="button" data-by="1" aria-label="${w('more')}: ${nm}">${plus}</button></span><div class="ex"><label><span>${w('addWho')}</span><input data-ed="who" maxlength="24" value="${esc(l.who || '')}"></label><label><span>${w('addNote')}</span><input data-ed="note" maxlength="60" value="${esc(l.note || '')}"></label></div></li>`; };
function sums() { const f = $('form', els.order); if (!f) return; $('.tot b', f).textContent = shop.money(shop.total); $('.act b', f).textContent = shop.money(shop.total); $('.fee', f).textContent = draft.type === 'delivery' ? `${w('cashD')}. ${shop.w('fee')}` : shop.w('cash'); $$('[data-line]', els.order).forEach((li) => { const l = shop.cart.find((x) => x.key === +li.dataset.line); if (l) { $('.st b', li).textContent = l.qty; $('.lsum', li).textContent = shop.money(l.sum); } }); }
function setTook() {
  const s = $('.scene.taken', els.order); if (!s) return; const v = view(), all = shop.cups, max = v.small ? 9 : 14, c = all.slice(0, max), n = c.length, S = v.small ? 206 : v.tall ? 330 : clamp(v.h * .46, 330, 460), W = v.w, k = v.k, u = v.small ? W * 1.1 : W, ay = S - (v.small ? K[k].band * u + 14 : K[k].band * u + 30), fw = Math.min((ay - (v.small ? 60 : 78)) / .9 * 1100 / 1500, n ? (W * (v.small ? .94 : .8)) / (n * .8) : 400), H = fw * 1500 / 1100;
  s.style.height = S + 'px'; place(s, { u, cx: W / 2, ay, H, k }); const t = $('.took', s); if (!t) return;
  t.innerHTML = c.map((x) => `<div class="one">${cup(picOf(x.it, x.sz), { big: 640, dark: false })}</div>`).join('') + c.map((x) => (x.who ? `<span class="who">${esc(x.who)}</span>` : '')).join('') + (all.length > max ? `<span class="rest">+${all.length - max}</span>` : ''); paintCup(t); const D = dir(), gap = fw * .84, ang = (i) => Math.asin(((i - (n - 1) / 2) * gap) / (K[k].R * u)) * 57.2958; $$('.one', t).forEach((o, i) => stand(o, ang(i), u, k, { dir: D, s: scaleOf(c[i].it, c[i].it.sizes.indexOf(c[i].sz)) })); let q = 0; c.forEach((x, i) => { if (x.who) stand($$('.who', t)[q++], ang(i), u, k, { r: -K[k].band * .5, dir: D }); }); const r = $('.rest', t); if (r) stand(r, ang(n - .2), u, k, { r: .05, dir: D });
}

/* ---------- after the order: the same line of light, now it shows how far it is ---------- */
function drawStatus() {
  const o = shop.last; if (!o) { els.status.innerHTML = `<div class="empty"><h1>${w('noLast')}</h1><a class="act" href="#/menu">${w('choose')}</a></div>`; return; }
  const c = o.cart.flatMap((l) => { const it = shop.item(l.item), z = it?.sizes.find((q) => q.id === l.size); return z ? Array.from({ length: l.qty }, () => ({ it, z })) : []; }), br = shop.branches.find((b) => b.id === o.branch), off = !shop.steps.includes(o.status);
  els.status.innerHTML = `<div class="scene go">${room(false)}<svg class="wire" aria-hidden="true"><path class="a"/><path class="b" pathLength="1"/></svg><div class="ride">${c.slice(0, view().small ? 2 : 3).map((x) => `<div class="one">${cup(picOf(x.it, x.z), { big: 640, dark: false })}</div>`).join('')}</div>${shop.steps.map((s) => `<span class="stop" data-s="${s}">${esc(w('st')[s] || shop.w(s))}</span>`).join('')}</div>
    <div class="told"><div class="code"><p>${w('code')}</p><b dir="ltr">${esc(o.code)}</b>${shop.me.type === 'delivery' ? '' : `<p>${w('say')}</p>`}</div><div class="sum2"><h1 class="now" aria-live="polite">${esc(shop.w(o.status))}</h1>${shop.demo ? `<p class="demo">${shop.w('demo')}</p>` : ''}<h2>${w('sent')}</h2><ul>${o.cart.map((l) => { const it = shop.item(l.item), z = it?.sizes.find((q) => q.id === l.size); return z ? `<li>${mini(picOf(it, z))}<span>${l.qty} × ${esc(shop.t(it.name))}${label(it, z) || l.who ? `<i>${esc([label(it, z), l.who].filter(Boolean).join(shop.lang === 'ar' ? '، ' : ', '))}</i>` : ''}</span><b>${shop.money(l.qty * z.price)}</b></li>` : ''; }).join('')}</ul><p class="tot"><span>${shop.w('total')}</span><b>${shop.money(o.total)}</b></p>${br ? `<p class="at">${esc(shop.t(br.name))}${shop.t(br.address) ? `<br><i>${esc(shop.t(br.address))}</i>` : ''}</p>` : ''}<p class="ways"><a class="act" href="#/">${shop.w('again')}</a><a class="txt" href="tel:${shop.hotline}">${w('call')}</a></p></div></div>`;
  paintMini(els.status); paintCup(els.status); els.status.classList.toggle('off', off); setRide(true);
}
function setRide(now) {
  const s = $('.scene.go', els.status), o = shop.last; if (!s || !o) return; const v = view(), W = v.w, k = v.k, u = v.small ? W * 1.25 : W, S = v.small ? 330 : clamp(v.h * .62, 440, 620), ay = S - K[k].band * u - (v.small ? 92 : 70 + W * .055), H = Math.min((ay - (v.small ? 64 : 84)) / .9, v.small ? 210 : 340), D = dir(), i = shop.stepOf(o.status), ends = v.small ? .345 * W : .36 * W, A = (j) => Math.asin((-ends + (2 * ends * j) / 3) / (K[k].R * u)) * 57.2958;
  s.style.height = S + 'px'; place(s, { u, cx: W / 2, ay, H, k });
  const ride = $('.ride', s), one = $$('.one', ride), n = one.length, gap = Math.min(H * .5, v.small ? 60 : 999) ; ride.classList.toggle('still', !!now); stand(ride, A(i), u, k, { dir: D }); one.forEach((q, j) => { q.style.transform = `translateX(${(j - (n - 1) / 2) * gap * D}px) scale(${n > 1 && v.small ? .62 : n > 2 ? .82 : .9})`; });
  $$('.stop', s).forEach((e, j) => { stand(e, A(j), u, k, { r: -K[k].band - 26 / u, dir: D, turn: .6 }); e.dataset.on = j < i ? 'was' : j === i ? 'now' : 'next'; });
  const P = (a) => { const p = spot(a, u, k, -K[k].line); return `${(W / 2 + p.x * D).toFixed(1)},${(ay + p.y).toFixed(1)}`; }, arcTo = (a, b) => { const q = []; for (let t = 0; t <= 24; t++) q.push(P(a + ((b - a) * t) / 24)); return 'M' + q.join('L'); }, e = Math.asin((.56 * W) / (K[k].R * u)) * 57.2958; $('.wire .a', s).setAttribute('d', arcTo(-e, e)); const b = $('.wire .b', s); b.classList.toggle('still', !!now); b.setAttribute('d', arcTo(-e, e)); b.style.strokeDashoffset = 1 - clamp((A(i) + e) / (2 * e), 0, 1);
}

/* ---------- the menu behind the burger ---------- */
function openNav() {
  const n = $('#nav'), o = shop.last, live = o && ['new', 'preparing', 'ready'].includes(o.status), a = [['#/', w('home')], ['#/menu', shop.w('menu')], ['#/order', w('basket')], ...(live ? [['#/status', w('track')]] : []), ['#/branches', shop.w('branches')]];
  n.innerHTML = `<i class="wheel"></i><div class="nt"><button type="button" class="x" aria-label="${shop.w('close')}"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 6Q14 12 22 22M22 6Q14 12 6 22"/></svg></button><img src="assets/img/logo.webp" width="101" height="36" alt=""></div><ul>${a.map(([h, t], i) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>${usual()}<div class="nb"><a class="big num" href="tel:${shop.hotline}">${shop.hotline}</a>${langBtn('lang')}</div>`; paintMini(n);
  const li = $$('li', n), m = (li.length - 1) / 2; li.forEach((l, i) => { const d = i - m; l.style.transform = `translateX(${(-dir() * d * d * 5.5).toFixed(1)}px) rotate(${(dir() * d * 3.1).toFixed(2)}deg)`; });
  n.hidden = false; $('#burger').setAttribute('aria-expanded', 'true'); html.classList.add('locked'); $('.x', n).focus({ preventScroll: true }); ['main', 'top', 'bar', 'foot'].forEach((q) => { $('#' + q).inert = true; });
}
function closeNav() { const n = $('#nav'); if (n.hidden) return; n.hidden = true; html.classList.remove('locked'); ['main', 'top', 'bar', 'foot'].forEach((q) => { $('#' + q).inert = false; }); const b = $('#burger'); b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true }); }

/* ---------- hands ---------- */
let lead = {};                                                          // the first tap may land on the word Add: quick taps after it still add
addEventListener('click', (e) => {
  const t = e.target; let b;
  if ((b = t.closest('.st b')) && (b.parentElement.hasAttribute('data-0') || (lead.s === b.parentElement && performance.now() - lead.t < 900))) { const s = b.parentElement; s.lastElementChild.click(); lead = { s, t: performance.now(), word: true }; return; }
  if ((b = t.closest('[data-by]'))) { const st = b.parentElement; if (st.hasAttribute('data-0')) lead = { s: st, t: performance.now() }; const by = +b.dataset.by * (+b.dataset.by < 0 && lead.word && lead.s === st && performance.now() - lead.t < 600 ? -1 : 1); if (st.dataset.q) { const l = shop.cart.find((x) => x.key === +st.dataset.q); if (!l) return; if (l.qty + by < 1) gone(l); shop.qty(l.key, Math.min(30, l.qty + by)); } else bump(st.dataset.i, st.dataset.z, by); if (by < 0 && st.hasAttribute('data-0')) st.lastElementChild.focus({ preventScroll: true }); shop.tick(); return; }
  if ((b = t.closest('[data-turn]'))) return void arc[b.dataset.turn > 0 ? 'next' : 'prev']();
  if ((b = t.closest('[data-size]'))) { resize1(+b.dataset.size); shop.tick(); return; }
  if ((b = t.closest('[data-re]'))) { const [k, z] = b.dataset.re.split('|'); shop.resize(+k, z); shop.tick(); $(`[data-line="${k}"] [data-re="${b.dataset.re}"]`, els.order)?.focus({ preventScroll: true }); return; }
  if ((b = t.closest('[data-lang]'))) { closeNav(); shop.setLang(b.dataset.lang); return; }
  if (page === 'order' && t.closest('#bar a')) { e.preventDefault(); const f = $('form', els.order); if (full()) return void f.requestSubmit(); const k = Object.keys(shop.check(draft))[0]; $('.give', els.order).scrollIntoView({ block: 'start' }); f.elements[k]?.focus({ preventScroll: true }); return; }
  if (t.closest('[data-usual]')) { closeNav(); shop.repeat(); route.go('order'); return; }
  if (t.closest('[data-undo]')) { const l = undo.l; $('#toast').hidden = true; if (l) { shop.add(l.item, l.size, l.qty, l.note || ''); if (l.who) shop.edit(shop.cart.at(-1).key, { who: l.who }); } return; }
  if ((b = t.closest('.step'))) { const s = b.closest('.steps'); s._row?.toggle($$('.step', s).indexOf(b)); return; }
  if ((b = t.closest('[data-ex]'))) { const x = $('.ex', b.closest('li')), on = x.classList.toggle('open'); b.setAttribute('aria-expanded', on); if (on) $('input', x).focus({ preventScroll: true }); return; }
  if (t.closest('#burger')) return openNav(); if (t.closest('.x')) return closeNav();
  if ((b = t.closest('#nav a[href^="#"]'))) closeNav();
  if ((b = t.closest('a[href^="#/drink/"]')) && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); const id = decodeURIComponent(b.getAttribute('href').slice(8)); route.go('drink/' + id, b.closest('.ring,.sug')?.querySelector(`[data-hand-id="${id}"]`)); }
});
addEventListener('change', (e) => { const i = e.target; if (i.dataset?.ed) { const k = +i.closest('[data-line]').dataset.line; shop.edit(k, { [i.dataset.ed]: i.value }); const l = shop.cart.find((x) => x.key === k), a = $('.add', i.closest('li')); if (a && l) a.textContent = said(l) || w('whoNote'); setTook(); } });
els.drink.addEventListener('keydown', (e) => { const b = e.target.closest('[data-size]'), k = { ArrowLeft: -dir(), ArrowRight: dir(), ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!b || !k) return; e.preventDefault(); const n = b.parentElement.children.length; resize1((size + k + n) % n); });
addEventListener('keydown', (e) => { const n = $('#nav'); if (n.hidden) return; if (e.key === 'Escape') return closeNav(); if (e.key === 'Tab') { const f = $$('a,button', n), a = document.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } } });

/* ---------- everything that shows a number ---------- */
function sync() {
  $$('.st[data-i]').forEach((s) => { const n = shop.of(s.dataset.i, s.dataset.z), b = s.children[1], v = String(n || w('add')); if (b.textContent !== v) b.textContent = v; s.toggleAttribute('data-0', !n); });
  if (page === 'drink' && $('.sizes', els.drink)) { const it = shop.item(route.now.id), f = document.activeElement?.dataset?.size; $('.sizes', els.drink).outerHTML = choice(it); if (f) $(`[data-size="${size}"]`, els.drink)?.focus({ preventScroll: true }); }
  slides.forEach((s, k) => s._pic && tag(k)); disc?.items.forEach((_, k) => disc.pic[k] && disc.count(k)); drawMine(); drawBar(); if (page === 'order') { if (!shop.count || !$('.lines', els.order)) drawOrder(); else { if (sig !== lineSig()) drawLines(); sums(); setTook(); } }
}
const title = (r) => { const m = shop.lang === 'ar' ? 'مارتن جوس' : 'Martin Juice', t = r.page === 'drink' ? shop.t(shop.item(r.id)?.name) : { menu: shop.w('menu'), order: w('basket'), status: w('track'), branches: shop.w('branches') }[r.page]; document.title = t ? `${t} | ${m}` : m; };
const spots = {}; let href = location.hash;
function show(r) {
  const was = page; if (was) spots[href] = scrollY; const back = show.pop; show.pop = false; href = location.hash; page = pages.includes(r.page) ? r.page : 'home'; html.dataset.page = page; dressTop(); closeNav();
  pages.forEach((p) => { els[p].hidden = p !== page; }); if (page !== 'order') $('#toast').hidden = true;
  if (page === 'drink') { drawDrink(r.id); if (shop.item(r.id)) keepAt(r.id); } else if (scene.parentElement !== els.home) els.home.prepend(scene);
  if (page !== 'drink') noteNow = '';
  if (page === 'home') { measure(); if (arc) { arc.fit().draw(); dialFit(); dial.fit().draw(); setAt(at); bead(); } } if (page === 'menu') drawMenu(r.id); if (page === 'order') drawOrder(); if (page === 'status') drawStatus(); if (page === 'branches') drawBranches();
  drawBar(); title(r); halt(); if (page === 'home') { reel?.fit().draw(); $$('#more .steps').forEach(setSteps); } scrollTo(0, back ? spots[href] || 0 : 0);
}
addEventListener('popstate', () => { show.pop = show.user !== location.hash; }); const go0 = route.go; route.go = (p, f) => { show.user = '#/' + p; go0(p, f); }; addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); if (a) show.user = a.getAttribute('href'); }, true);
history.scrollRestoration = 'manual';
function relang() { drawTop(); drawFoot(); measure(); buildDial(); drawUnder(); drawMore(); cupsEl.setAttribute('aria-label', w('arc')); if (page) { const y = scrollY; show(route.now); scrollTo(0, y); } arc.fit().draw(); }
let W0 = 0, H0 = 0; const resize = () => { const v = view(); if (v.w === W0 && Math.abs(v.h - H0) < 2) return; const cross = W0 && (W0 < 700) !== (v.w < 700); W0 = v.w; H0 = v.h; measure(); arc.fit().draw(); dialFit(); dial.fit().draw(); bead(); if (page === 'drink') { cross ? drawDrink(route.now.id) : (setBig(shop.item(route.now.id)), $$('.ring', els.drink).forEach(setRing), $$('.steps', els.drink).forEach(setSteps)); } if (page === 'home') $$('#more .steps').forEach(setSteps); if (page === 'branches') $$('.steps', els.branches).forEach(setSteps); if (page === 'menu' && !$('#wheel').hidden) disc.fit(); if (page === 'order') setTook(); if (page === 'status') setRide(true); };

/* ---------- the one moment: a dark room, a line of light, the cups come round to their places ---------- */
function curtain(drawn) {
  const T = 1300, t0 = performance.now() - (drawn ? 260 : 0); scene.classList.add('wake'); scene.classList.toggle('drawn', !!drawn); let end = false; const stop = () => { end = true; }; addEventListener('pointerdown', stop, { once: true, capture: true }); addEventListener('keydown', stop, { once: true });
  const f = (t) => { const q = end ? 1 : clamp((t - t0) / T, 0, 1); arrive = clamp((q - .2) / .8, 0, 1); if (q > .24) scene.classList.remove('night'); arc.draw(); if (q < 1) requestAnimationFrame(f); else { arrive = 1; arc.fit().draw(); scene.classList.remove('night', 'wake', 'drawn'); $('.thread', scene)?.remove(); } }; requestAnimationFrame(f);
}
const threadPath = () => { const { u, cx, ay, k, w: W } = geo, q = [], e = Math.asin((.52 * W) / (K[k].R * u)) * 57.2958; for (let t = 0; t <= 32; t++) { const p = spot(-e + (2 * e * t) / 32, u, k, -K[k].line); q.push(`${(cx + p.x * dir()).toFixed(1)},${(ay + p.y).toFixed(1)}`); } return 'M' + q.join('L'); };

await shop.ready; page = pages.includes(route.now.page) ? route.now.page : 'home'; const first = page === 'home' && !still.matches; const start = page; page = 'home';
scene.insertAdjacentHTML('afterbegin', room()); at = 0; measure(); W0 = geo.w; H0 = geo.h; drawTop(); drawFoot(); buildArc(); buildDial();
if (first) { scene.classList.add('night'); arrive = 0; scene.insertAdjacentHTML('beforeend', `<svg class="thread" aria-hidden="true"><path pathLength="1" d="${threadPath()}"/></svg>`); }
$('#open path').setAttribute('d', threadPath()); setAt(0); page = ''; route.on(show); route.start(); light(scene, lightOf(list[at]), true);
const need = start === 'home' ? [new URL(`img/room-${geo.k}.webp`, import.meta.url).href, ...[0, 1, -1].flatMap((d) => { const it = list[(d + list.length) % list.length]; return [lit(mainPic(it), 'd'), ...(d ? [] : [lit(mainPic(it), 640)])]; })] : [];
let slow = false; let op = $('#open'); if (start !== 'home') { op.remove(); op = null; }   // the opening belongs to the first screen; a link to a drink opens at once
if (op) new MutationObserver(() => { if (op.classList.contains('in')) slow = true; }).observe(op, { attributes: true }); const opened = opening(op, { need }); if (first) opened.then(() => (page === 'home' ? curtain(slow) : (scene.classList.remove('night'), (arrive = 1), $('.thread')?.remove())));
shop.on('change', sync); shop.on('lang', relang); opened.then(drawMore); shop.on('status', () => { if (page === 'status') { const o = shop.last, h = $('.now', els.status); if (h) h.textContent = shop.w(o.status); setRide(); } });
addEventListener('resize', resize); new ResizeObserver(resize).observe(html); document.fonts.ready.then(() => { if (dial && page === 'home') { dialFit(); dial.fit().draw(); } if (page === 'menu' && disc && !disc.el.hidden) disc.fit(); });   // the words of the arc keep their distance once their own letters are here
