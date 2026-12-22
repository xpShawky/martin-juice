import { shop } from '../../shared/shop.js'; import { route } from '../../shared/ui/route.js'; import { Row } from '../../shared/ui/reels.js'; import { t, MAKING } from './words.js';
import { wall, oneShelf, stations, count, near, crate, take, putBack, putBackAny, row, ctl, shot, choose, sizeOf, near1, stepUp, esc, full, zone, grow, wide } from './wall.js'; import { mist } from './mist.js';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.documentElement;
const till = matchMedia('(min-width:1000px)'), still = matchMedia('(prefers-reduced-motion: reduce)'), home = $('#home'), page = $('#page'); let rows = [];
const say = (s) => { $('#say').textContent = s; }, price = (n) => `<b>${n}</b> ${shop.w('egp')}`, dirSign = () => (shop.dir === 'rtl' ? -1 : 1);
const I = { crate: '<svg viewBox="0 0 26 22" aria-hidden="true"><path d="M5.2 9 6 2.4h5.2L11.900 9M14 9l.6-4.200h4.700L20 9"/><path d="M1.500 9h23v11h-23zM1.500 14.500h23M7.300 9v11M13 9v11M18.700 9v11"/></svg>', find: '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="9.500" cy="9.500" r="6.500"/><path d="m14.500 14.500 5.500 5.500"/></svg>', burger: '<svg viewBox="0 0 26 18" aria-hidden="true"><path d="M1 2h24M1 9h24M1 16h15"/></svg>', x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3 3 14 14M17 3 3 17"/></svg>', go: '<svg class="dir" viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8"/></svg>', play: '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M3 2v18l15-9z" fill="currentColor" stroke="none"/></svg>', phone: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M6.500 2H3.200C2 10.500 11.500 20 20 18.800v-3.300l-4.600-1.900-2 2C10.700 14.400 7.600 11.300 6.400 8.600l2-2z"/></svg>' };

/* ---------- top: on a computer everything is there; on a phone the logo stands in the middle ---------- */
let q = '';
const field = () => `<label class="find">${I.find}<input type="search" id="q" value="${esc(q)}" placeholder="${shop.w('search')}" aria-label="${shop.w('search')}" autocomplete="off" enterkeyhint="search"><button type="button" class="wipe" data-do="clear" aria-label="${t('clear')}" ${q ? '' : 'hidden'}>${I.x}</button></label>`;
function top() {
  const logo = `<a class="logo" href="#/" aria-label="Martin Juice"><img src="assets/${till.matches ? 'lockup' : 'wordmark'}.webp" width="${till.matches ? 420 : 360}" height="${till.matches ? 150 : 155}" alt="Martin Juice"></a>`;
  $('#top').innerHTML = till.matches ? `${logo}${field()}<nav class="links"><a href="#/menu">${t('prices')}</a><a href="#/branches">${shop.w('branches')}</a><a href="tel:${shop.hotline}" class="tel"><bdi>${shop.hotline}</bdi></a></nav><button type="button" class="lang" data-do="lang" lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${t('other')}</button>`
    : `<button type="button" class="ic" data-do="burger" aria-label="${t('open')}">${I.burger}</button>${logo}<a class="ic mine" href="#/order" aria-label="${shop.w('basket')}">${I.crate}<b hidden></b></a>`;
  const S = stations(); $('#groups').innerHTML = `<div class="strip"><button type="button" class="ic" data-do="find" aria-label="${shop.w('search')}">${I.find}</button><div class="chips">${S.map((s) => `<a href="#/at/${s.id}" data-g="${s.id}">${esc(s.name)}</a>`).join('')}</div></div><div class="seek" hidden>${till.matches ? '' : field()}<button type="button" class="ic" data-do="nofind" aria-label="${shop.w('close')}">${I.x}</button></div>`;
  $('#skip').textContent = t('skip');
}

/* ---------- home: the wall, then the street under it ---------- */
let S = [], keep = 0, lit = false;
const plain = (s) => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064b-\u0652]/g, '');
const match = (i) => { const g = shop.groups.find((g) => g.id === i.group); return plain(q).trim().split(/\s+/).every((w) => plain(`${i.name.ar} ${i.name.en} ${g?.name.ar} ${g?.name.en}`).includes(w)); };
function build() {
  home.innerHTML = `<h1 class="sr">${t('h1').join(' ')}. ${t('all')}</h1><div class="hello"><p>${t('h1').join(' ')}</p><div id="usual-here"></div></div><div class="walk"><div class="aisle" id="aisle" tabindex="0" role="region" aria-label="${t('coolers')}"></div><nav class="map" id="map" aria-label="${t('groups')}"></nav></div>${street()}`;
  films(home); fill(); near(home);
}
function fill() {
  const a = $('#aisle'); S = stations(q ? match : undefined, q.trim().slice(0, 18)); wall(a, q && S.length && across() ? [...S, ...stations().slice(0, 3).map((s) => ({ ...s, id: 'off-' + s.id, off: true, warm: false }))] : S);
  if (!S.length) a.innerHTML = `<div class="nothing"><h2>${t('none')}</h2><p>${t('noneTip')}</p><button type="button" class="ghost" data-do="clear">${t('clear')}</button><a class="ghost" href="tel:${shop.hotline}">${shop.w('ask')}</a></div>`;
  a.scrollLeft = 0; $('#map').innerHTML = S.length > 1 ? `<button type="button" class="step" data-walk="-1" aria-label="${t('prev')}">${I.go}</button>${S.map((s) => `<a href="#/at/${s.id}" data-g="${s.id}" class="${s.zone}" style="flex-grow:${s.zone === 'cold' && s.items.length <= 4 || s.zone === 'gelato' ? 2 : 3}">${esc(s.name)}</a>`).join('')}<button type="button" class="step" data-walk="1" aria-label="${t('fwd')}">${I.go}</button>` : '';
  $$('.mod:not(.off)', a).forEach((m) => { m.classList.toggle('lit', lit); m.addEventListener('near', () => setTimeout(() => mist(m), 60), { once: true }); }); marks();
}
const making = (id) => { const F = MAKING[id]; return F ? `<ol class="steps n${F.length}">${F.map(([f, ar, en]) => { const c = shop.lang === 'ar' ? ar : en; return `<li><button type="button" data-film="${f}" aria-label="${esc(`${t('play')}: ${c}`)}"><img alt="" loading="lazy" decoding="async" src="assets/steps/${f}.webp" width="360" height="640"></button><span>${esc(c)}</span></li>`; }).join('')}</ol>` : ''; };
const branchList = (cls = '') => `<ul class="places ${cls}">${shop.branches.map((b) => `<li><b>${esc(shop.t(b.name))}</b><span>${esc(shop.t(b.address)) || `<a href="tel:${shop.hotline}">${t('noAddr')}</a>`}</span></li>`).join('')}</ul>`;
const night = (h, list) => `<section class="front"><img alt="" loading="lazy" decoding="async" src="assets/night.webp" width="720" height="960"><div>${h}${list}<a class="big" href="tel:${shop.hotline}"><bdi>${shop.hotline}</bdi></a></div></section>`;
function street() { const i = shop.item('coffee-latte');
  return `<div class="street">${i ? `<section class="made"><div class="made-h"><h2><a href="#/drink/${i.id}">${t('latte')}</a></h2>${row(i)}</div>${making(i.id)}</section>` : ''}${night(`<h2>${t('all')}</h2>`, branchList())}${foot()}</div>`;
}
const foot = () => `<footer class="foot-end"><a href="#/menu">${t('prices')}</a><a href="#/branches">${shop.w('branches')}</a><a href="tel:${shop.hotline}"><bdi>${shop.hotline}</bdi></a><button type="button" data-do="lang" lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${t('other')}</button></footer>`;

/* ---------- walking: finger, drag, wheel, arrows, the map ---------- */
const across = () => wide.matches, pos = (a) => Math.abs(a.scrollLeft), end = (a) => a.scrollWidth - a.clientWidth;
let glide = 0; const slide = (a, to, ms = 380) => { cancelAnimationFrame(glide); const from = pos(a), d = Math.max(0, Math.min(end(a), to)) - from, t0 = performance.now(), s = dirSign(); if (still.matches) { a.scrollLeft = (from + d) * s; return; } const f = (n) => { const k = Math.min(1, (n - t0) / ms); a.scrollLeft = (from + d * (1 - (1 - k) ** 3)) * s; if (k < 1) glide = requestAnimationFrame(f); }; glide = requestAnimationFrame(f); };
const start = (m, a) => { const r = m.getBoundingClientRect(), b = a.getBoundingClientRect(); return pos(a) + (dirSign() > 0 ? r.left - b.left : b.right - r.right) - 28; };
function goTo(id, now) { const a = $('#aisle'), m = $(`.mod[data-s="${CSS.escape(id)}"]`, a); if (!m) return; if (across()) { scrollTo({ top: 0, behavior: 'instant' }); now ? (a.scrollLeft = start(m, a) * dirSign()) : slide(a, start(m, a)); } else scrollTo({ top: m.getBoundingClientRect().top + scrollY - 108, behavior: now || still.matches ? 'instant' : 'smooth' }); }
function walkBy(n) { const a = $('#aisle'), ms = $$('.mod', a), p = pos(a), at = ms.map((m) => start(m, a)); let k = n > 0 ? at.findIndex((x) => x > p + 30) : at.findLastIndex((x) => x < p - 30); if (k < 0) k = n > 0 ? ms.length - 1 : 0; slide(a, at[k]); }
/** the word of the group that stands in front lights up in the strip: in the coolers and in the list of prices */
const chips = (first) => $$('#groups .chips a').forEach((x) => { const on = x.dataset.g === first; if (on && !x.classList.contains('on')) { const c = x.parentElement, d = x.getBoundingClientRect(), e = c.getBoundingClientRect(); c.scrollBy({ left: d.left + d.width / 2 - e.left - e.width / 2, behavior: still.matches ? 'instant' : 'smooth' }); } x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
function marks() { const a = $('#aisle'); if (home.hidden) { const g = $$('.board section[id^="g-"]', page); if (g.length) chips((g.findLast((s) => s.getBoundingClientRect().top < 190) || g[0]).id.slice(2)); return; } if (!a) return; const free = across() ? [0, innerWidth - (till.matches ? 330 : 0)] : [120, innerHeight * .6], seen = new Set(); let first = null;
  for (const m of $$('.mod', a)) { const r = m.getBoundingClientRect(), lo = across() ? (shop.dir === 'rtl' ? innerWidth - r.right : r.left) : r.top, hi = lo + (across() ? r.width : r.height), v = Math.min(hi, free[1]) - Math.max(lo, free[0]); if (v > (across() ? r.width * .45 : 1)) seen.add(m.dataset.s); if (v > 30 && !first) first = m.dataset.s; }
  $$('#map a').forEach((x) => x.classList.toggle('on', seen.has(x.dataset.g))); chips(first);
  const s = $$('#map .step'); if (s.length) { s[0].disabled = pos(a) < 6; s[1].disabled = pos(a) > end(a) - 6; } }
let ticking = 0; const later = () => { if (!ticking) ticking = requestAnimationFrame(() => { ticking = 0; marks(); }); };
addEventListener('scroll', later, { passive: true }); document.addEventListener('scroll', later, { passive: true, capture: true }); addEventListener('resize', later);
home.addEventListener('wheel', (e) => { const a = e.target.closest?.('.walk') && $('#aisle'); if (!a || !across() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const d = e.deltaY * (e.deltaMode ? 32 : 1), p = pos(a); if (scrollY > 2 || (d > 0 && p >= end(a) - 1) || (d < 0 && p <= 0)) return; e.preventDefault(); cancelAnimationFrame(glide); a.scrollLeft = (p + d) * dirSign(); }, { passive: false });
{ let g = null, moved = 0; home.addEventListener('pointerdown', (e) => { const a = e.target.closest?.('#aisle'); if (!a || e.pointerType !== 'mouse' || e.button || !across()) return; cancelAnimationFrame(glide); moved = 0; g = { a, x: e.clientX, s: a.scrollLeft, trail: [[e.timeStamp, e.clientX]] }; });
  addEventListener('pointermove', (e) => { if (!g) return; const d = e.clientX - g.x; moved = Math.max(moved, Math.abs(d)); if (moved > 5) { g.a.classList.add('held'); g.a.scrollLeft = g.s - d; g.trail.push([e.timeStamp, e.clientX]); if (g.trail.length > 6) g.trail.shift(); } });
  addEventListener('pointerup', () => { if (!g) return; const { a, trail } = g, x = trail[0], y = trail.at(-1); g = null; a.classList.remove('held'); let v = y[0] > x[0] ? -(y[1] - x[1]) / (y[0] - x[0]) : 0; if (moved < 6 || Math.abs(v) < .15) return; let p = performance.now(); const f = (n) => { const dt = Math.min(32, n - p); p = n; a.scrollLeft += v * dt; v *= .994 ** dt; if (Math.abs(v) > .03) glide = requestAnimationFrame(f); }; glide = requestAnimationFrame(f); });
  home.addEventListener('click', (e) => { if (moved > 5 && e.detail) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true); home.addEventListener('dragstart', (e) => e.preventDefault()); }
addEventListener('keydown', (e) => { if (home.hidden || !across() || e.target.closest('input,textarea,dialog') || e.altKey || e.metaKey || e.ctrlKey) return; const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); walkBy(k * dirSign()); } });

/* ---------- every price: one look ---------- */
function list() {
  const G = stations(q ? match : undefined);
  page.className = 'page board'; page.innerHTML = `<div class="light"><h1 class="sr">${t('prices')}</h1>${G.length ? '' : `<p class="nil">${t('none')}. ${t('noneTip')}</p>`}<div class="cols">${G.map((s) => `<section id="g-${s.id}" data-near><h2>${esc(s.name)}</h2><ul>${s.items.map((i) => `<li class="ln"><a class="pic" href="#/drink/${i.id}" tabindex="-1" aria-hidden="true">${shot(i, { lazy: true, style: `--g:${near1(i)}` })}</a><h3><a href="#/drink/${i.id}">${esc(shop.t(i.name))}</a></h3>${row(i)}</li>`).join('')}</ul></section>`).join('')}</div></div>${foot()}`;
 near(page); requestAnimationFrame(marks);
}

/* ---------- a drink: it stands outside, in the light of the open cooler ---------- */
let note = '';
function drink(id) {
  const i = shop.item(id); if (!i) { page.className = 'page lost'; page.innerHTML = `<div class="nothing"><h1>${t('missing')}</h1><a class="ghost" href="#/">${t('coolers')}</a></div>`; return; }
  note = shop.cart.find((l) => l.item === id && l.note)?.note || ''; const zn = zone(i), near_ = stations().find((s) => s.items.some((x) => x.id === id)), others = []; for (const fit of [(x) => near_?.items.includes(x), (x) => x.group === i.group, (x) => zone(x) === zn, () => true]) for (const x of shop.items) if (x.id !== id && x.sizes.length && !others.includes(x) && fit(x)) others.push(x);
  const F = MAKING[id] || [];
  page.className = `page drink ${zn}`;
  page.innerHTML = `<section class="scene"><img class="bg" alt="" src="assets/stage-${zn}-${wide.matches ? 'd' : 'p'}.webp">
    <div class="stand"><div class="cup"><i class="rf">${shot(i, { px: 640, hand: '', z: sizeOf(i), cls: 'as' })}</i><i class="sh"></i>${shot(i, { px: 640, hand: 'data-hand', z: sizeOf(i), cls: 'as', sizes: '(min-width:700px) 34vw, 56vw', alt: shop.t(i.name) })}</div></div>
    <div class="what"><a class="back" href="#/" data-do="back">${I.go}<span>${shop.w('back')}</span></a><div class="title"><h1>${esc(shop.t(i.name))}</h1>${shop.lang === 'ar' && i.name.en ? `<span class="brush${i.name.en.length > 20 ? ' long' : ''}" lang="en" dir="ltr">${esc(i.name.en)}</span>` : ''}</div>${ctl(i)}${i.sizes.length ? `<input class="note" type="text" id="note" maxlength="60" value="${esc(note)}" placeholder="${t('cupNote')}" aria-label="${t('cupNote')}" autocomplete="off" enterkeyhint="done">` : ''}</div></section>
    <div class="below${F.length ? ' two-up' : ''}">${F.length ? `<section class="made"><h2>${t('how')}</h2>${making(id)}</section>` : ''}<section class="next"><h2>${t('next')}</h2><div class="shelves"></div></section></div>${foot()}`;
  films(page);
  oneShelf($('.shelves', page), others.slice(0, F.length && F.length < 4 && wide.matches ? 2 : wide.matches && innerWidth > 1500 && !F.length ? 6 : 4));
}

/* ---------- the order: crate, lines, details, one button ---------- */
let gone = null, goneT = 0;
const steps = (l) => `<div class="qt" data-key="${l.key}"><button type="button" class="less" data-by="-1" aria-label="${esc(`${shop.w('less')}: ${full(l.it, l.sz)}`)}"></button><output class="n">${l.qty}</output><button type="button" class="plus-b" data-by="1" aria-label="${esc(`${shop.w('more')}: ${full(l.it, l.sz)}`)}"></button></div>`;
const undo = () => (gone ? `<li class="undo"><span>${t('removed')}: ${esc(full(shop.item(gone.item), shop.item(gone.item).sizes.find((z) => z.id === gone.size)))}</span><button type="button" data-do="undo">${t('undo')}</button></li>` : '');
const lines = (deep) => `${shop.cart.map((l) => `<li data-key="${l.key}"><img alt="" src="${shop.img(l.it, l.sz.id, 320)}"><div class="nn"><b>${esc(shop.t(l.it.name))}</b>${l.it.sizes.length > 1 ? `<div class="sw" role="group" aria-label="${esc(`${shop.w('size')}: ${shop.t(l.it.name)}`)}">${l.it.sizes.map((z) => `<button type="button" data-to="${z.id}" aria-pressed="${z.id === l.size}">${esc(shop.t(z.label))}</button>`).join('')}</div>` : ''}${!deep && (l.who || l.note) ? `<span>${esc([l.who, l.note].filter(Boolean).join(shop.lang === 'ar' ? '، ' : ', '))}</span>` : ''}</div>${steps(l)}<span class="sum">${l.sum}</span>${deep ? `<details class="more" ${l.note || l.who ? 'open' : ''}><summary>${t('noteOn')}</summary><div><input type="text" data-edit="who" maxlength="60" value="${esc(l.who)}" placeholder="${shop.w('who')}" aria-label="${esc(`${shop.w('who')} ${full(l.it, l.sz)}`)}"><input type="text" data-edit="note" maxlength="60" value="${esc(l.note)}" placeholder="${shop.lang === 'ar' ? 'ملاحظة' : 'Note'}" aria-label="${esc(`${t('cupNote')} ${full(l.it, l.sz)}`)}"></div></details>` : ''}</li>`).join('')}${undo()}`;
const more = () => { const s = shop.suggest(); return s ? `<div class="sug"><img alt="" src="${shop.img(s.item, null, 320)}"><p><span>${esc(s.why)}</span><b>${esc(shop.t(s.item.name))}</b></p>${row(s.item)}</div>` : ''; };
const lastCups = () => (shop.last?.cart || []).flatMap((l) => { const it = shop.item(l.item), sz = it?.sizes.find((z) => z.id === l.size); return it && sz ? Array.from({ length: l.qty }, () => ({ it, sz })) : []; });
const usual = (cls = '') => { const c = lastCups(); if (!c.length || on()) return ''; const sum = c.reduce((a, x) => a + x.sz.price, 0); return `<button type="button" class="usual ${cls}" data-do="usual"><span class="u"><b>${shop.w('same')}</b><span>${shop.drinks(c.length)}، ${shop.money(sum)}</span></span><span class="uc">${c.slice(0, 5).map((x) => `<img alt="" src="${shop.img(x.it, x.sz.id, 320)}">`).join('')}${c.length > 5 ? `<em>+${c.length - 5}</em>` : ''}</span><i class="plus"></i></button>`.replace('،', shop.lang === 'ar' ? '،' : ','); };
const on = () => { const l = shop.last; return l && ['new', 'preparing', 'ready'].includes(l.status) && Date.now() - l.at < 4 * 36e5; };
const running = () => (on() ? `<a class="usual now" href="#/status"><span class="u"><b>${t('live')}</b><span>${shop.w(shop.last.status)}</span></span><bdi class="code">${shop.last.code}</bdi></a>` : '');
function order() {
  page.className = 'page order'; if (!shop.count && !gone) { page.innerHTML = `<div class="sheet empty"><h1>${shop.w('empty')}</h1><p>${t('tip')}</p>${running()}${usual()}<a class="go" href="#/">${t('doors')}</a></div><div class="there bare">${crate([], { px: Math.min(460, innerWidth - 40) })}</div>`; return; }
  const me = shop.me, br = shop.branches.some((b) => b.id === me.branch) ? me.branch : shop.branches[0]?.id;
  page.innerHTML = `<div class="there"></div><form class="sheet" novalidate><section class="what-in"><h1>${shop.w('basket')}</h1><ul class="lines"></ul><div class="extra"></div></section>
   <section class="who-to"><h2>${t('way')}</h2><div class="two" role="radiogroup" aria-label="${t('way')}">${['pickup', 'delivery'].map((k) => `<label><input type="radio" name="type" value="${k}" ${me.type === k || (k === 'pickup' && me.type !== 'delivery') ? 'checked' : ''}><span>${shop.w(k)}</span></label>`).join('')}</div>
   <fieldset class="brs"><legend>${shop.w('branch')}</legend>${shop.branches.map((b) => `<label><input type="radio" name="branch" value="${b.id}" ${b.id === br ? 'checked' : ''}><span>${esc(shop.t(b.name))}</span></label>`).join('')}</fieldset>
   <div class="fs"><label class="f"><span>${shop.w('name')}</span><input name="name" type="text" autocomplete="name" value="${esc(me.name)}"><em></em></label><label class="f"><span>${shop.w('phone')}</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel-national" dir="ltr" value="${esc(me.phone)}" placeholder="01"><em></em></label><label class="f ad"><span>${shop.w('address')}</span><input name="address" type="text" autocomplete="street-address" value="${esc(me.address)}"><em></em></label><label class="f nt"><span>${shop.w('note')}</span><input name="notes" type="text" maxlength="120"></label></div>
   <p class="pay"></p></section><div class="end"><p class="bad" role="alert"></p><button type="submit" class="go"><span>${shop.w('place')}</span><span class="tot"></span></button></div></form>`;
  way(); lineUp(true);
}
const way = () => { const f = $('form.sheet', page); if (!f) return; const d = f.elements.type.value === 'delivery'; f.classList.toggle('del', d); $('.pay', f).textContent = d ? shop.w('fee') : shop.w('cash'); };
const cratePx = () => (wide.matches ? Math.min(500, innerWidth * .36) : Math.min(270, innerWidth - 60));
function lineUp(first) { const ul = $('.lines', page); if (!ul) return; if (!shop.count && !gone) return order(); const f = focusOf(ul); ul.innerHTML = lines(true); f?.(); $('.extra', page).innerHTML = more(); count($('.extra', page)); $('.there', page).innerHTML = crate(shop.cups, { px: cratePx() }); $('.tot', page).innerHTML = shop.money(shop.total); $('.go', page).disabled = !shop.count; }
const focusOf = (r) => { const a = document.activeElement; if (!r.contains(a)) return null; const b = a.dataset.by, k = a.closest('[data-key]')?.dataset.key; const to = a.dataset.to; return (b || to) && (() => $(b ? `.qt[data-key="${k}"] [data-by="${b}"]` : `li[data-key="${k}"] [data-to="${to}"]`, r)?.focus({ preventScroll: true })); };

/* ---------- after it: four doors, one more lit with every step ---------- */
function status() {
  const l = shop.last; if (!l) return route.go(''); const b = shop.branches.find((x) => x.id === l.branch) || shop.branches[0], cups = lastCups(), bad = ['rejected', 'cancelled', 'missed'].includes(l.status), at = bad ? -1 : shop.stepOf(l.status), px = wide.matches ? Math.min(460, (Math.min(innerWidth, 1500) - 122) * .40 - 60) : (innerWidth - 43) * .474 - 14;
  page.className = 'page status'; page.innerHTML = `<div class="head"><p class="cd"><span>${t('code')}</span><bdi>${esc(l.code)}</bdi></p><div><h1 class="${shop.w(l.status) === t('short')[at] ? 'sr' : ''}">${shop.w(l.status)}</h1><p>${t(shop.me.type === 'delivery' ? 'to' : 'where')} <b>${esc(shop.me.type === 'delivery' ? shop.me.address : shop.t(b?.name))}</b></p>${shop.demo ? `<p class="demo">${shop.w('demo')}</p>` : ''}</div></div>
   <ol class="doors">${shop.steps.map((s, k) => `<li class="${k <= at ? 'on' : ''}${k === at ? ' at' : ''}${k === at && at >= 2 ? ' open' : ''}" ${k === at ? 'aria-current="step"' : ''}><h2>${t('short')[k]}</h2><div class="box"><img class="in" alt="" src="assets/box.webp">${k === at ? crate(cups, { px, up: .17 }) : ''}<div class="leaf" aria-hidden="true"><i class="glass"></i><i class="frame"></i><i class="handle"></i><i class="edge"></i></div><i class="dark"></i></div></li>`).join('')}</ol>
   <div class="under"><ul class="sumup">${l.cart.map((x) => { const i = shop.item(x.item), z = i?.sizes.find((y) => y.id === x.size); return i && z ? `<li><span>${x.qty} × ${esc(shop.t(i.name))} <small>${esc([shop.t(z.label), x.who, x.note].filter(Boolean).join(shop.lang === 'ar' ? '، ' : ', '))}</small></span><b>${z.price * x.qty}</b></li>` : ''; }).join('')}<li class="t"><span>${shop.w('total')}</span><b>${shop.money(l.total)}</b></li></ul><div class="acts"><p>${bad ? '' : at < 2 ? t('wait') : ''}</p><button type="button" class="${at >= 0 && at < 2 ? 'ghost' : 'go'}" data-do="again">${shop.w('again')}</button><a class="ghost" href="tel:${shop.hotline}">${t('call')}</a></div></div>`;
}

function branches() { page.className = 'page where'; const mine = shop.me.branch; page.innerHTML = `${night(`<h1>${shop.w('branches')}</h1>`, `<ul class="places">${shop.branches.map((b) => `<li><b>${esc(shop.t(b.name))}</b><span>${esc(shop.t(b.address)) || `<a href="tel:${shop.hotline}">${t('noAddr')}</a>`}</span><button type="button" class="ghost" data-branch="${b.id}" aria-pressed="${b.id === mine}">${b.id === mine ? t('chosen') : t('here')}</button></li>`).join('')}</ul>`)}${foot()}`; }

/* ---------- the till at the side (computer) and the bar (phone) ---------- */
function money() {
  const n = shop.count, T = $('#till'), r = route.now.page, busy = r === 'order' || r === 'status'; T.hidden = !till.matches || busy; root.classList.toggle('with-till', !T.hidden);
  if (!T.hidden) { const f = focusOf(T), y = $('.lines', T)?.scrollTop || 0; T.innerHTML = `<div class="slip ${n ? '' : 'blank'}">${n || gone ? `<h2>${shop.w('basket')}<span>${n ? shop.drinks(n) : ''}</span></h2><ul class="lines">${lines(false)}</ul>${more()}<div class="sumline"><span>${shop.w('total')}</span><b>${shop.money(shop.total)}</b></div><a class="go" href="#/order" ${n ? '' : 'aria-disabled="true"'}>${shop.w('checkout')}</a>` : r === 'drink' ? running() + usual() : `<p class="say">${t('h1').map((x) => `<span>${x}</span>`).join('')}</p><p class="tip">${t('tip')}</p>${running()}${usual()}`}</div>${n || r !== 'drink' ? crate(shop.cups, { px: 306 }) : ''}`; T.classList.toggle('clear', r === 'drink' && !n && !gone); const u = $('.lines', T); if (u) u.scrollTop = n > money.n ? 1e5 : y; f?.(); count(T); } money.n = n;
  const b = $('#bar'); b.hidden = till.matches || !n || busy; if (!b.hidden) { const c = shop.cups, k = innerWidth < 380 ? 4 : 5; b.innerHTML = `<span class="mini">${c.slice(-k).map((x) => `<img alt="" src="${shop.img(x.it, x.sz.id, 320)}" style="--k:${grow(x.it, x.sz)}">`).join('')}</span><span class="bt"><span>${shop.drinks(n)}</span><b>${shop.money(shop.total)}</b></span><span class="go">${shop.w('checkout')}</span>`; }
  root.classList.toggle('with-bar', !b.hidden); const m = $('.mine b'); if (m) { m.textContent = n; m.hidden = !n; }
  const u = $('#usual-here'); if (u) u.innerHTML = !till.matches && !n ? running() + usual() : '';
}
function burger() { const d = $('#burger'); d.innerHTML = `<div class="bh"><button type="button" class="ic" data-do="shut" aria-label="${t('shut')}">${I.x}</button><img src="assets/wordmark.webp" width="360" height="155" alt="Martin Juice"><button type="button" class="lang" data-do="lang" lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${t('other')}</button></div><div class="lamps"><a href="#/"><b>${t('coolers')}</b></a><a href="#/menu"><b>${t('prices')}</b></a><a href="#/branches"><b>${shop.w('branches')}</b></a></div>${running()}${usual()}${branchList('small')}<a class="big" href="tel:${shop.hotline}"><bdi>${shop.hotline}</bdi></a>`; d.showModal(); d.focus(); }

/* ---------- pages ---------- */
let was = '';
function draw(r) {
  const p = r.page === 'at' ? 'home' : r.page, H = p === 'home'; if (was === 'home' && !home.hidden) { keep = $('#aisle')?.scrollLeft || 0; keep = { x: keep, y: scrollY }; }
  document.body.dataset.page = p; home.hidden = !H; page.hidden = H; $('#burger').open && $('#burger').close();
  if (H) { page.innerHTML = ''; if (!home.firstChild) build(); else count(home); const a = $('#aisle'); if (r.page === 'at') { money(); goTo(r.id, was !== 'home'); history.replaceState(null, '', '#/'); } else if (was && was !== 'home' && keep) { a.scrollLeft = keep.x; scrollTo({ top: keep.y, behavior: 'instant' }); } requestAnimationFrame(marks); }
  else { ({ menu: list, drink: () => drink(r.id), order, status, branches }[p] || (() => route.go('')))(); scrollTo({ top: 0, behavior: 'instant' }); }
  if (was && was !== p) (H ? $('#aisle') : page).focus?.({ preventScroll: true });
  const i = p === 'drink' && shop.item(r.id), name = i ? shop.t(i.name) : { menu: t('prices'), order: shop.w('basket'), status: shop.last ? shop.w(shop.last.status) : '', branches: shop.w('branches') }[p]; document.title = `${name ? name + ' | ' : ''}${t('title')}`;
  was = p; count(); money();
}
const redraw = () => { top(); home.innerHTML = ''; draw({ ...route.now, page: route.now.page }); };

/* ---------- taps ---------- */
// the minus appears where a finger may still be tapping: quick taps on one spot go on adding
let spot = { id: '', t: 0, x: 0, y: 0 };
const changed = (k, by) => { const l = shop.cart[k]; if (!l) return; if (l.qty + by < 1) { gone = { item: l.item, size: l.size, qty: l.qty, note: l.note, who: l.who }; clearTimeout(goneT); goneT = setTimeout(() => { gone = null; refresh(); }, 6000); } shop.qty(l.key, l.qty + by); };
// a line of the order changes its size and keeps its place, its name and its note
function resize(key, size) {
  const l = shop.cart; if (!l[key] || l[key].size === size) return; if (shop.resize) return shop.resize(key, size);
  const all = l.map((x) => ({ item: x.item, size: x.key === l[key].key ? size : x.size, qty: x.qty, note: x.note || '', who: x.who || '' })); hush = true; shop.clear();
  for (const x of all) { const same = shop.cart.find((y) => y.item === x.item && y.size === x.size && (y.note || '') === x.note && (y.who || '') === x.who); if (same) { shop.qty(same.key, same.qty + x.qty); continue; } shop.add(x.item, x.size, x.qty, x.note); if (x.who) shop.edit(shop.cart.at(-1).key, { who: x.who }); }
  hush = false; count(); refresh();
}
const refresh = () => { money(); if (route.now.page === 'order') lineUp(); };
const acts = {
  lang() { shop.setLang(shop.lang === 'ar' ? 'en' : 'ar'); }, burger, shut: () => $('#burger').close(), back(e) { if (was && route.now.page === 'drink' && history.length > 1 && acts.in) { e.preventDefault(); history.back(); } },
  find() { $('#groups').classList.add('seeking'); $('.strip').hidden = true; $('.seek').hidden = false; $('#q').focus(); }, nofind() { $('#groups').classList.remove('seeking'); $('.strip').hidden = false; $('.seek').hidden = true; search(''); $('#q').value = ''; }, clear() { search(''); const f = $('#q'); if (f) { f.value = ''; f.focus({ preventScroll: true }); } },
  undo() { const g = gone; gone = null; if (!g) return; shop.add(g.item, g.size, g.qty, g.note); if (g.who) { const l = shop.cart.findLast((x) => x.item === g.item && x.size === g.size && (x.note || '') === (g.note || '')); l && shop.edit(l.key, { who: g.who }); } },
  usual() { shop.repeat(); $('#burger').open && $('#burger').close(); say(shop.drinks(shop.count)); }, again() { route.go(''); },
};
document.addEventListener('click', (e) => {
  const x = e.target.closest('button,a'); if (!x) return; const d = x.dataset;
  if (x.matches('.row .add,.row .less')) { const r = x.parentElement.dataset, p = page.contains(x) && route.now.page === 'drink' && x.closest('.scene') ? note : ''; const plus = x.classList.contains('add') || (e.detail && r.i + r.z === spot.id && performance.now() - spot.t < 900 && Math.hypot(e.clientX - spot.x, e.clientY - spot.y) < 36); if (plus) spot = { id: r.i + r.z, t: performance.now(), x: e.clientX, y: e.clientY }; const out = x.parentElement.classList.contains('out'); plus ? take(r.i, r.z, p) : out ? putBackAny(r.i) : putBack(r.i, r.z, p); const i = shop.item(r.i); say(out ? `${shop.t(i.name)}: ${shop.of(r.i)}` : `${full(i, i.sizes.find((z) => z.id === r.z))}: ${shop.of(r.i, r.z)}`); if (x.classList.contains('less') && x.hidden) x.previousElementSibling.focus({ preventScroll: true }); if (plus) stepUp(x.parentElement); shop.tick(); return; }
  if (d.size) { const i = shop.item(x.closest('.ctl').dataset.i); choose(i.id, d.size, page); say(full(i, sizeOf(i))); return; }
  if (d.to) return resize(+x.closest('[data-key]').dataset.key, d.to);
  if (d.by) return changed(+x.closest('[data-key]').dataset.key, +d.by); if (d.do) return acts[d.do]?.(e, x); if (d.walk) return walkBy(+d.walk);
  if (d.film) return press(x); if (d.branch) { shop.me = { branch: d.branch }; return branches(); }
  if (x.getAttribute('aria-disabled') === 'true') return e.preventDefault();
  const h = x.getAttribute('href') || ''; if (x.dataset.g && route.now.page === 'menu') { const s = document.getElementById('g-' + x.dataset.g); if (s) { e.preventDefault(); return scrollTo({ top: s.getBoundingClientRect().top + scrollY - 116, behavior: still.matches ? 'instant' : 'smooth' }); } } if (h.startsWith('#/drink/')) { e.preventDefault(); acts.in = true; const li = x.closest('li'); route.go(h.slice(2), li && $('.shot[data-hand-id]', li)); } else if (h.startsWith('#/at/') && route.now.page === 'home') { e.preventDefault(); goTo(h.slice(5)); } else if (h === '#/' && route.now.page === 'home') { e.preventDefault(); $('#burger').open && $('#burger').close(); across() ? slide($('#aisle'), 0) : scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'q') search(e.target.value); });
document.addEventListener('change', (e) => { const x = e.target; if (x.id === 'note') { const v = x.value.trim(), id = route.now.id; shop.cart.filter((l) => l.item === id && (l.note || '') === note).forEach((l) => shop.edit(l.key, { note: v })); note = v; } else if (x.dataset.edit) { hush = true; shop.edit(+x.closest('[data-key]').dataset.key, { [x.dataset.edit]: x.value }); hush = false; } else if (x.name === 'type') way(); });
document.addEventListener('submit', async (e) => { e.preventDefault(); const f = e.target; if (!f.matches('.sheet') || f.busy) return; const v = Object.fromEntries(new FormData(f)); $$('.f', f).forEach((l) => { l.classList.remove('no'); const m = $('em', l); if (m) m.textContent = ''; }); const bad = shop.check(v), k = Object.keys(bad)[0];
  if (k) { for (const n in bad) { const l = f.elements[n].closest('.f'); l.classList.add('no'); $('em', l).textContent = bad[n]; f.elements[n].setAttribute('aria-invalid', 'true'); } f.elements[k].focus({ preventScroll: true }); f.elements[k].scrollIntoView({ block: 'center', behavior: still.matches ? 'instant' : 'smooth' }); return; }
  f.busy = true; gone = null; hush = true; try { await shop.place(v); hush = false; route.go('status'); } catch { hush = false; f.busy = false; $('.bad', f).textContent = t('err'); } });
$('#burger').addEventListener('click', (e) => { if (e.target.closest('a')) $('#burger').close(); });
let hush = false, qt = 0;
function search(v) { q = v; $$('.find .wipe').forEach((b) => (b.hidden = !v)); cancelAnimationFrame(qt); qt = requestAnimationFrame(() => { if (route.now.page === 'menu') { list(); count(page); } else { if (!['home', 'at'].includes(route.now.page)) route.go(''); fill(); if (!across()) scrollTo({ top: 0, behavior: 'instant' }); } }); }
// the films of the making run by themselves, in order, while they stand in the middle of the screen; a press jumps to a step or stops the running one
function along(box, el) { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); } // the strip moves with the running step, never the page
function films(root) { rows = rows.filter((x) => x.box.isConnected || x.end()); const ol = $('.made .steps', root); if (!ol) return; const el = $$('[data-film]', ol); rows.push(ol._row = new Row(ol, el.map((b) => ({ el: b, src: `../shared/making/${b.dataset.film}.mp4` })), { change: (k) => along(ol, el[k]) })); }
function press(b) { const ol = b.closest('.steps'); ol._row.toggle($$('[data-film]', ol).indexOf(b)); }

/* ---------- the lights: on every load of the first screen. Taps work from the start ---------- */
async function lights() {
  const mods = $$('#aisle .mod'), see = mods.filter((m) => { const r = m.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.top < innerHeight; });
  if (still.matches || route.now.page !== 'home') { lit = true; mods.forEach((m) => m.classList.add('lit')); root.classList.add('day'); return; }
  const pics = see.slice(0, 2).flatMap((m) => $$('img:not([data-src])', m)).map((i) => i.decode().catch(() => {})); await Promise.race([Promise.all([document.fonts.ready, ...pics]), new Promise((r) => setTimeout(r, 2600))]);
  await new Promise((r) => setTimeout(r, 260)); lit = true; root.classList.add('day', 'first'); $$('#aisle .mod').forEach((m) => { const k = see.indexOf(m); m.style.setProperty('--d', `${k < 0 ? 0 : k * (wide.matches ? 210 : 420)}ms`); m.classList.add(k < 0 ? 'lit' : 'start', 'lit'); }); setTimeout(() => { root.classList.remove('first'); $$('.mod.start').forEach((m) => m.classList.remove('start')); }, 2600);
}

await shop.ready; top(); shop.on('change', () => { if (hush) return money(); count(); refresh(); }); shop.on('lang', redraw); shop.on('status', () => { if (route.now.page === 'status') status(); else money(); }); wide.addEventListener('change', redraw); till.addEventListener('change', redraw);
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (route.now.page === 'order' && $('.there', page) && shop.count) $('.there', page).innerHTML = crate(shop.cups, { px: cratePx() }); }, 150); });
if (route.now.page === 'home') history.scrollRestoration = 'manual'; route.on(draw); route.start(); lights();
