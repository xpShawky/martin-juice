// After Dark. The visitor holds the lamp; the shop itself (basket, order, languages) is ../shared/shop.js.
import { shop } from '../../shared/shop.js';
import { route } from '../../shared/ui/route.js';
import { opening } from '../../shared/ui/opening.js';
import { Slider } from '../../shared/ui/slider.js';
import { swap } from '../../shared/ui/swap.js';
import { Row } from '../../shared/ui/reels.js';
import { load, light, shapeOf, tintOf, picOf, has, imgOf } from './light.js';
import { Scene, mix, soft, still } from './scene.js';
import { W, LINE } from './words.js';
import { MADE } from './making.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const w = (k, ...a) => { const v = W[shop.lang][k] ?? shop.w(k); return typeof v === 'function' ? v(...a) : v; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wide = matchMedia('(min-width: 1000px)'), rtl = () => shop.lang === 'ar', T = (v) => esc(shop.t(v));
const one = (arr) => esc(arr?.[rtl() ? 0 : 1] || '');
await shop.ready;
const order = shop.groups.map((g) => g.id), ITEMS = [...shop.items].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
const groupsOn = shop.groups.filter((g) => ITEMS.some((i) => i.group === g.id)), of = (g) => ITEMS.filter((i) => i.group === g);
const N = ITEMS.length, wrap = (d) => { d = ((d % N) + N) % N; return d; };

/* ------------------------------------------------------------------ small drawn things */
const I = {
  cup: '<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M3.2 4.6h17.6M5 4.8l1.5 14.6c.2 2.5 1.6 3.8 3.9 3.8h3.2c2.3 0 3.7-1.3 3.9-3.8L19 4.8"/></svg>',
  arr: '<svg viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7h31M26 1l6 6-6 6"/></svg>',
  x: '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 3l16 16M19 3L3 19"/></svg>',
  plus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v13M3.5 10h13"/></svg>', minus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10h13"/></svg>',
  play: '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M3 2.5v17l15-8.5z"/></svg>' };

/* ------------------------------------------------------------------ how many
   Outside a drink's own page there are no sizes: one cup, one price (the medium's), one +. The size is asked on the page and in the order. */
const draft = {}; // the note being written on a drink's own page
const name = (i, z) => shop.t(i.name) + (z && shop.t(z.label) ? ' ' + shop.t(z.label) : '');
function change(id, size, by) {
  const i = shop.item(id), first = i.sizes[0].id;
  if (!size) { if (by > 0) shop.step(id, first, 1); else { const ls = shop.cart.filter((l) => l.item === id), l = ls.find((x) => x.size === first && !x.note && !x.who) || ls.at(-1); if (l) shop.qty(l.key, l.qty - 1); } if (by > 0) shop.tick(); return; }
  const note = draft[id]?.trim() || ''; if (by > 0) { note ? shop.add(id, size, 1, note) : shop.step(id, size, 1); shop.tick(); return; }
  const ls = shop.cart.filter((l) => l.item === id && l.size === size), l = ls.find((x) => x.note === note && !x.who) || ls.find((x) => !x.note && !x.who) || ls.at(-1); if (l) shop.qty(l.key, l.qty - 1);
}
/** round: only a + until there is something; pill: the word "add" on yellow until there is something */
const stepper = (i, size = '', pill = false) => `<div class="st${pill ? ' pill' : ''}" data-i="${i.id}" data-z="${size}" role="group" aria-label="${T(i.name)}"><button type="button" class="less" data-by="-1" aria-label="${esc(shop.w('less') + ': ' + shop.t(i.name))}">${I.minus}</button><b class="n" aria-live="polite"></b><button type="button" class="more" data-by="1" aria-label="${esc(shop.w('add') + ': ' + shop.t(i.name))}">${pill ? `<span>${esc(shop.w('add'))}</span>` : ''}${I.plus}</button></div>`;
const money = (n) => `<span class="pr"><b>${n}</b> <small>${rtl() ? 'جنيه' : 'EGP'}</small></span>`;
const askBtn = () => `<a class="btn line ask" href="tel:${shop.hotline}">${esc(shop.w('ask'))}</a>`;
/** real sizes are drawn real: where both sizes share one picture the smaller one stands a little lower */
const scaleOf = (i, z) => (i.sizes.length > 1 && new Set(i.sizes.map((s) => s.pic)).size === 1 && z?.id === i.sizes[0].id ? .89 : 1);
const buy = (i, pill = false) => (i.sizes.length ? `<div class="buy">${money(i.sizes[0].price)}${stepper(i, '', pill)}</div>` : `<div class="buy">${askBtn()}</div>`);
function syncSteppers(r = document) { for (const s of $$('.st[data-i]', r)) { const n = shop.of(s.dataset.i, s.dataset.z || undefined), b = $('.n', s); if (b.textContent !== String(n || '')) b.textContent = n || ''; s.classList.toggle('on', n > 0); } }

/* ------------------------------------------------------------------ the frame: header, order bar, drawer */
const cupsRow = (max) => { const c = shop.cups; return c.slice(0, c.length > max ? max - 1 : max).map((x) => `<img src="${shop.img(x.it, x.sz.id, 320)}" alt="" width="25" height="34" style="--k:${scaleOf(x.it, x.sz)}">`).join('') + (c.length > max ? `<i>+${c.length - max + 1}</i>` : ''); };
const live = () => { const l = shop.last; return l && ['new', 'preparing', 'ready'].includes(l.status) && Date.now() - l.at < 4 * 36e5 ? l : null; };
const usual = () => { const l = shop.last; const c = l?.cart?.filter((x) => shop.item(x.item)?.sizes.some((z) => z.id === x.size)); if (!c?.length) return null; return { n: c.reduce((t, x) => t + x.qty, 0), total: c.reduce((t, x) => t + x.qty * shop.item(x.item).sizes.find((z) => z.id === x.size).price, 0), c }; };
function top() {
  const l = live(), u = usual(); $('.skip').textContent = w('skip');
  $('#top').innerHTML = `<button type="button" class="burger" aria-label="${w('open')}"><i></i><i></i></button>
    <a class="logo" href="#/" aria-label="Martin Juice"><img src="./assets/logo.svg" alt="Martin Juice" width="771" height="275"></a>
    <nav class="links" aria-label="${w('menu')}"><a href="#/menu" data-p="menu">${w('menu')}</a><a href="#/branches" data-p="branches">${w('branches')}</a>${l ? `<a href="#/status" data-p="status">${w('status')} <bdi>${esc(l.code)}</bdi></a>` : u ? `<button type="button" data-usual>${w('usual')}</button>` : ''}</nav>
    <div class="ends"><button type="button" class="lang" lang="${rtl() ? 'en' : 'ar'}" data-lang>${w('other')}</button><a class="tel" href="tel:${shop.hotline}"><bdi>${shop.hotline}</bdi></a><a class="mine" href="#/order"></a></div>`;
  mine(); here();
}
function mine() { const n = shop.count, a = $('#top .mine'); if (!a) return; a.classList.toggle('on', n > 0); a.setAttribute('aria-label', `${w('order')}: ${shop.drinks(n)}${n ? ', ' + shop.money(shop.total) : ''}`);
  a.innerHTML = `<span class="ico">${I.cup}<b>${n || ''}</b></span><span class="full">${n ? `<span class="cups">${cupsRow(5)}</span><span class="sum">${shop.drinks(n)}<b>${shop.money(shop.total)}</b></span><span class="go">${w('go')}</span>` : `<span class="sum">${w('order')}</span>`}</span>`; }
function bar() {
  const n = shop.count, p = route.now.page, el = $('#bar'), u = usual(); if (['order', 'status'].includes(p)) { el.innerHTML = ''; el.className = 'off'; return; }
  el.className = n ? 'full' : 'idle'; el.innerHTML = n ? `<a href="#/order"><span class="cups">${cupsRow(innerWidth < 380 ? 4 : 5)}</span><span class="sum">${shop.drinks(n)}<b>${shop.money(shop.total)}</b></span><span class="btn">${w('go')}</span></a>` : u && p === 'home' ? `<button type="button" data-usual><span class="cups">${u.c.slice(0, 3).map((x) => `<img src="${shop.img(x.item, x.size, 320)}" alt="" width="22" height="30">`).join('')}</span><span class="sum">${w('usualT')}<b>${shop.drinks(u.n)}، ${shop.money(u.total)}</b></span><span class="btn line">${w('usualGo')}</span></button>`.replace('،', rtl() ? '،' : ',') : '';
  if (!el.innerHTML) el.className = 'off';
}
const here = () => { const p = route.now.page; $$('#top [data-p]').forEach((a) => (a.dataset.p === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); };
let drawerScene = null;
function drawer() {
  const d = $('#drawer'), l = live(), u = usual(), it = ITEMS[at] || ITEMS[0]; d.setAttribute('aria-label', w('menu'));
  d.innerHTML = `<div class="in" tabindex="-1" autofocus><div class="dh"><button type="button" class="shut" aria-label="${w('close')}">${I.x}</button><img src="./assets/logo.svg" alt="Martin Juice" width="771" height="275"></div><div class="cupbox"></div>
    <nav><a href="#/">${w('home')}</a><a href="#/menu">${w('menu')}</a>${l ? `<a href="#/status">${w('status')} <bdi>${esc(l.code)}</bdi></a>` : ''}${u ? `<button type="button" data-usual>${w('usual')}<small>${shop.drinks(u.n)}</small></button>` : ''}<a href="#/branches">${w('branches')}</a></nav>
    <div class="df"><a class="big" href="tel:${shop.hotline}"><small>${w('hot')}</small><bdi>${shop.hotline}</bdi></a><button type="button" class="lang" lang="${rtl() ? 'en' : 'ar'}" data-lang>${w('other')}</button></div></div>`;
  d.showModal(); const pic = picOf(it); load(pic, 640).then(() => drawerScene?.kick());
  drawerScene = new Scene($('.in', d), { hold: $('nav', d), compose: (W0, H) => { const F = Math.min(H * .46, W0 * .84), x = rtl() ? F * .27 + 4 : W0 - F * .27 - 4, y = H - 128, s = shapeOf(pic), ch = F * (1 - (s?.top || .3)); return { cups: [{ pic, x, y, h: F, fill: .05, edge: .42, alpha: 1 }], floor: y, horizon: y - F * .16, unit: F * 1.25, group: it.group, rest: { x: x + (rtl() ? 1 : -1) * F * .06, y: y - ch * .42 }, room: .9 }; } });
}
const shut = () => { const d = $('#drawer'); if (d.open) d.close(); };
$('#drawer').addEventListener('close', () => { drawerScene?.gone(); drawerScene = null; $('#drawer').innerHTML = ''; });
let toastT; function toast(msg, undo) { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button">${w('undo')}</button>` : ''}`; t.classList.add('in'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('in'), 6000); if (undo) $('button', t).onclick = () => { undo(); t.classList.remove('in'); }; }

/* ------------------------------------------------------------------ pages */
let page = null, at = 0; // at: the drink that stands in the light at home
const main = $('#main'); const scenes = new Set(); const addScene = (h, o) => { const s = new Scene(h, o); scenes.add(s); return s; };
const leave = () => { scenes.forEach((s) => s.gone()); scenes.clear(); page?.off?.(); page = null; rowIO?.disconnect(); rowIO = null; RW.clear(); reading = null; };

/* one frame height for a thing standing alone: every cup fills the stage, a tall one still stands higher than a round one */
const alone = (pic, H) => { const cup = 1 - (shapeOf(pic)?.top ?? .336); return (H / .664) * Math.pow(.664 / cup, .84); };
const typeCol = (W0) => Math.min(470, Math.max(300, W0 * .3)); const padX = (W0) => Math.max(40, Math.min(110, W0 * .052));

/** the drink's English name as the brush writes it on Martin's bottles, in the colour of the drink; only where the title is Arabic */
const brush = (i) => { if (!rtl()) return ''; const en = i.name.en || '', paper = picOf(i)[0] === 'h'; let c = paper || !i.color ? [1, 1, 1] : i.color.map((v) => v / Math.max(...i.color)); const L = (v) => .2126 * v[0] ** 2.2 + .7152 * v[1] ** 2.2 + .0722 * v[2] ** 2.2; while (L(c) < .3) c = c.map((v) => v + (1 - v) * .1); return `<span lang="en" dir="ltr" aria-hidden="true" class="${en.length > 18 ? 'l' : en.length > 11 ? 'm' : ''}" style="color:rgb(${c.map((v) => Math.round(v * 255)).join(' ')})">${esc(en)}</span>`; };
const len = (t) => (t.length > 13 ? 'l' : t.length > 7 ? 'm' : 's');
function home() {
  const u = usual(); main.innerHTML = `<section class="hero" aria-label="${w('row')}"><div class="stage"><div class="slides"></div><button type="button" class="hold"></button><p class="who" aria-hidden="true"></p></div>
    <div class="tabs" role="group" aria-label="${w('groups')}">${groupsOn.map((g) => `<button type="button" data-g="${g.id}">${T(g.name)}</button>`).join('')}</div>
    <div class="strip"></div>
    <div class="say"><h1></h1><p class="bn"></p><p class="line"></p><div class="pay"></div><p class="count"><button type="button" class="prev" aria-label="${w('prev')}">${I.arr}</button><span></span><button type="button" class="next" aria-label="${w('next')}">${I.arr}</button><a href="#/menu">${w('all0')}</a></p>
    ${u ? `<button type="button" class="again" data-usual><span class="cups">${u.c.slice(0, 4).map((x) => `<img src="${shop.img(x.item, x.size, 320)}" alt="" width="25" height="34">`).join('')}</span><span>${w('usualT')}<small>${shop.drinks(u.n)} · ${shop.money(u.total)}</small></span><b>${w('usualGo')}</b></button>` : ''}</div></section>
    ${doors()}${press()}${where()}${foot()}`;
  const hero = $('.hero', main), slides = $('.slides', main), strip = $('.strip', main), say = $('.say', main), h1 = $('h1', say), hold = $('.hold', main), who = $('.who', main); let big = wide.matches, s = null, near1 = null;
  const slideList = (cls) => ITEMS.map((i) => `<button type="button" data-slide tabindex="-1" class="${cls}" aria-label="${T(i.name)}"></button>`).join('');
  const warm = () => { // what may be seen next is fetched first; the rest waits until the page is quiet
    const cur = ITEMS[at]; const jobs = [load(picOf(cur), 640)]; if (big) { for (let d = 1; d <= 6; d++) jobs.push(load(picOf(ITEMS[wrap(at + d)]), d < 3 ? 640 : 320)); jobs.push(load(picOf(ITEMS[wrap(at - 1)]), 320)); } else for (let d = -3; d <= 3; d++) if (d) jobs.push(load(picOf(ITEMS[wrap(at + d)]), 320));
    jobs.forEach((j) => j.then(() => { scene.kick(); strips(); })); const a = at; setTimeout(() => { if (page?.k !== 'home' || a !== at) return; if (big || devicePixelRatio > 2.2) load(picOf(cur), big ? 1100 : 640).then(() => scene.kick()); if (!big) for (const d of [1, -1]) load(picOf(ITEMS[wrap(at + d)]), 640).then(() => scene.kick()); }, big ? 60 : 420); return jobs; };
  /* the file of cups: one line that walks away into the dark. d = 0 stands in the light, 1, 2, 3… behind it, less than 0 has walked past the lamp */
  const file = (W0, H, d, pic) => { const g = rtl() ? 1 : -1, X = (x) => (g > 0 ? x : W0 - x), fl = H * .872, hz = fl - H * .235, edge = W0 - padX(W0) - typeCol(W0), F = alone(pic, H * .765), half = H * .765 * .352, cx = edge - half - W0 * .028, z = d >= 0 ? 1 + 1.45 * d : 1 / (1 - d * .9), s1 = 1 / 2.45, x1 = cx - half * (1 + s1) - W0 * .012, x = d < 0 ? cx - d * W0 * .34 : d < 1 ? cx - (cx - x1) * d : x1 * Math.pow(.63, d - 1); return { x: X(x), y: hz + (fl - hz) / z, h: F / z, fl, hz, cx: X(cx), edge: X(edge) }; };
  /* the name of a waiting cup, at its foot: always the next one, or the one the hand points at */
  const label = (W0, H, p) => { const k = near1 ?? wrap(at + 1); let d = k - p; d = ((d % N) + N) % N; if (d > N / 2) d -= N; const f = file(W0, H, d, picOf(ITEMS[k])), t = shop.t(ITEMS[k].name); if (who.textContent !== t) who.textContent = t; who.style.opacity = d > .45 && d < 5.6 ? 1 : 0; who.style.transform = `translate(${f.x.toFixed(1)}px,${(f.y + 12).toFixed(1)}px) translateX(-50%)`; };
  const scene = addScene(hero, { hold, bounds: (W0, H) => { if (!big) return [8, 60, W0 - 8, H - 6]; const f = file(W0, H, 0, 'r_mango'); return rtl() ? [8, 20, f.edge + 10, H - 30] : [f.edge - 10, 20, W0 - 8, H - 30]; },
    compose: (W0, H, sc) => { const p = s?.p ?? at, k = Math.round(p), cups = [], it = ITEMS[wrap(k)], tr = sc.t; const reveal = tr === undefined ? 1 : tr;
      if (big) { label(W0, H, p); for (let j = Math.floor(p) - 0; j < p + 6.6; j++) { const i = ITEMS[wrap(j)], d = j - p; if (d < -.98) continue; const pic = picOf(i), f = file(W0, H, d, pic), on = Math.max(0, 1 - Math.abs(d)), a = d < 0 ? Math.max(0, 1 + d * 1.7) : soft((6.6 - d) / 1.2), near = sc.x == null ? 0 : Math.max(0, 1 - Math.abs(sc.x - f.x) / (f.h * .34)); const seen = tr === undefined ? 1 : soft((tr * 1.34 - (1 - d / 6)) * 5 + .5);
          // a waiting cup keeps a trace of its own colour, less the further back it stands
          const own = (1 - on) * (.085 / (1 + Math.max(0, d - 1) * .16)) * seen; cups.push({ pic, x: f.x, y: f.y, h: f.h, fill: .05 * on * soft(reveal * 3 - 2) + own, edge: mix(.8 / (1 + Math.max(0, d) * .12), .4, on) * (d ? seen : soft(reveal * 3 - 2)), alpha: a, get: mix(.02 + .98 * soft(near * 1.6), tr === undefined ? 1 : .015 + .985 * soft((tr - .62) / .36), on) }); }
        cups.sort((a, b) => a.h - b.h); const f = file(W0, H, 0, picOf(it)), ch = f.h * (1 - (shapeOf(picOf(it))?.top ?? .33)), g = rtl() ? 1 : -1, paper = picOf(it)[0] === 'h'; return { cups, floor: f.fl, horizon: f.hz, unit: H, group: it.group, spill: paper ? null : { x: f.x, r: f.h * .34, color: it.color || [1, .9, .8], k: tr === undefined ? 1 : soft((tr - .62) / .36) }, rest: paper ? { x: f.x - g * f.h * .30, y: f.y - ch * .8 } : { x: f.x + g * f.h * .10, y: f.y - ch * .60 } }; }
      const fl = H - Math.max(26, H * .085), Hc = Math.min(H - 118 - (H - fl), W0 * 1.02); let rx = W0 / 2, ry = fl - Hc * .42; const g = rtl() ? -1 : 1;
      for (let j = Math.floor(p); j <= Math.ceil(p); j++) { const i = ITEMS[wrap(j)], d = j - p, pic = picOf(i), on = Math.max(0, 1 - Math.abs(d) * 1.4), F = alone(pic, Hc); cups.push({ pic, x: W0 / 2 + g * d * W0 * .82, y: fl, h: F, fill: .06 * on * soft(reveal * 3 - 2), edge: .5 * soft(reveal * 3 - 1.4), alpha: 1, get: (.15 + .85 * on) * (tr === undefined ? 1 : .012 + .988 * soft((tr - .5) / .45)) }); }
      const f0 = alone(picOf(it), Hc), paper = picOf(it)[0] === 'h'; rx += g * (paper ? .27 : -.09) * f0; ry = fl - Hc * (paper ? .8 : .58); return { cups, floor: fl, horizon: fl - Hc * .13, unit: Hc * 1.25, group: it.group, spill: paper ? null : { x: W0 / 2, r: f0 * .24, color: it.color || [1, .9, .8], k: tr === undefined ? 1 : soft((tr - .62) / .36) }, rest: { x: rx, y: ry }, room: .8 }; } });
  /* the small row under the cup on a phone: the other drinks in the dark, each with a trace of its colour, the middle one lit */
  const strips = () => { if (big) return; for (const [k, b] of $$('[data-slide]', strip).entries()) { const pic = picOf(ITEMS[k]); if (b._done || !has(pic) || !b.checkVisibility({ visibilityProperty: true })) continue; b._done = 1; b.innerHTML = '<canvas></canvas><canvas class="lit"></canvas>'; $$('canvas', b).forEach((c, q) => { const cw = 62, h = 76, F = 72, y = 70, sh = shapeOf(pic); light(c, { cups: [{ pic, x: cw / 2, y, h: F, fill: q ? .10 : .085, edge: q ? .4 : .7, alpha: 1, lamp: { x: cw / 2 - (pic[0] === 'h' ? 24 : 4), y: y - F * (1 - sh.top) * (pic[0] === 'h' ? .8 : .42), on: q ? 1 : 0, tint: tintOf(ITEMS[k].group) } }], floor: y, horizon: y - 6, unit: 200, room: 0, lamp: { x: 0, y: 0, on: 0, tint: tintOf(ITEMS[k].group) } }); }); if (s) s.draw(); } };
  const text = () => { const i = ITEMS[at], g = of(i.group), t = shop.t(i.name); near1 = null; h1.textContent = t; h1.dataset.len = len(t); $('.bn', say).innerHTML = brush(i); $('.line', say).textContent = LINE[i.id]?.[rtl() ? 0 : 1] || ''; $('.count span', say).innerHTML = `<bdi>${g.indexOf(i) + 1} / ${g.length}</bdi>`; $('.pay', say).innerHTML = buy(i, true).replace(/<\/div>$/, `<a class="see" href="#/drink/${i.id}">${w('see')}</a></div>`); hold.setAttribute('aria-label', `${t}. ${w('see')}`);
    $$('.tabs button', main).forEach((b) => { const on = b.dataset.g === i.group; if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); if (on) { const t = b.parentElement; t.scrollTo({ left: b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' }); } } }); syncSteppers(say); };
  const open = () => route.go('drink/' + ITEMS[at].id, hold);
  const build = () => { big = wide.matches; slides.innerHTML = big ? slideList('ghost') : ''; strip.innerHTML = big ? '' : slideList('small'); const el = big ? slides : strip; hold.hidden = false;
    s = new Slider(el, { count: N, start: at, loop: true, label: w('row'), step: () => (big ? innerWidth * .2 : 66), onTap: open, onChange: (k) => { at = k; text(); warm(); }, onMove: (p, b) => { scene?.kick(); if (!big) for (const c of $$('.lit', strip)) { const k = +c.parentElement.dataset.k; let d = Math.abs(((k - p) % N + N) % N); d = Math.min(d, N - d); c.style.opacity = Math.max(0, 1 - d).toFixed(2); } },
      layout: big ? (d, b) => { if (d < -.9 || d > 6.2) return { x: 0, y: 0, s: 1, r: 0, o: 0, z: 0 }; const W0 = hero.clientWidth, H = hero.clientHeight, f = file(W0, H, d, 'r_mango'), g = rtl() ? -1 : 1; return { x: (f.x - W0 / 2) * g, y: f.y - H, s: f.h / (H * .765 / .664), r: 0, o: 1, z: 100 - Math.round(d * 10) }; } : (d) => ({ x: d * 66, y: 0, s: 1 - .1 * Math.min(1, Math.abs(d)), r: 0, o: Math.max(0, Math.min(1, 4.4 - Math.abs(d))), z: 50 }) });
    if (still.matches) s.p = at; $$('[data-slide]', el).forEach((b, k) => { b.dataset.k = k; }); strips(); };
  slides.onpointerover = (e) => { const b = e.target.closest('.ghost'), k = b && +b.dataset.k; near1 = b && k !== at ? k : null; scene.kick(); }; slides.onpointerleave = () => { near1 = null; scene.kick(); };
  const jump = (k) => { let d = wrap(k - at); if (d > N / 2) d -= N; if (!d) return; const to = s.to + d; if (Math.abs(d) > 1) { s.p = to - Math.sign(d) * .55; s.v = 0; } s.go(to); };
  build(); text(); const need = warm();
  $('.tabs', main).onclick = (e) => { const b = e.target.closest('[data-g]'); if (b) jump(ITEMS.findIndex((i) => i.group === b.dataset.g)); }; $('.next', say).onclick = () => s.next(); $('.prev', say).onclick = () => s.prev(); hold.onclick = open;
  const rs = () => { if (wide.matches !== big) { build(); text(); warm(); } else s.draw(); }; addEventListener('resize', rs);
  page = { k: 'home', off: () => removeEventListener('resize', rs), scene, need, slider: s, jump, hero,
    lamp(id) { if (id !== ITEMS[at].id) return; const r = scene.c.getBoundingClientRect(), f = big ? file(r.width, r.height, 0, picOf(ITEMS[at])) : { x: r.width / 2, y: r.height * .86, h: r.height * .8 }; scene.answer(f.x, f.y - f.h * .3); } }; page.box = { file, get big() { return big; } };
  wireRows(main); wireFilms(main); return page;
}
/* the first visit: a match is struck at the far end of the row, the light runs along it and stops behind the first drink */
async function firstLight(p) {
  const key = 'mj.lamp.' + location.pathname; let first = true; try { first = !sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch {} if (!first || still.matches) return; const { hero, scene } = p; hero.classList.add('dark');
  const end = () => { if (scene.travel) scene.finish(); hero.classList.remove('dark'); }; const any = () => end(); const ev = ['pointerdown', 'keydown', 'wheel']; ev.forEach((e) => addEventListener(e, any, { once: true, passive: true }));
  const far = (W0, H) => { const x = p.box.big ? p.box.file(W0, H, 5.6, 'r_mango') : { x: rtl() ? -W0 * .1 : W0 * 1.1, y: H * .8, h: H * .4 }; return { x: x.x, y: x.y - x.h * .45 }; };
  // the match waits, burning low, for as long as the pictures need; then it runs
  let ready = false; scene.travel = { path: (t, s, W0, H) => { const a = far(W0, H); return { ...a, on: .5 + .08 * Math.sin(performance.now() / 70) }; }, ms: 1e9, t0: 0, ok() {} }; scene.t = 0; scene.kick();
  await opening(null, { need: p.need, key: 'after-dark', cap: 6000 }); ready = true; if (!hero.classList.contains('dark') || page !== p) return end(); scene.travel = null; setTimeout(() => hero.classList.remove('dark'), 900);
  if (!p.box.big) for (const [k, b] of $$('.strip [data-slide]').entries()) { const d = wrap(k - at); if (d < 4) $('.lit', b)?.animate(d ? [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: 60 + (3 - d) * 250, easing: 'ease-out', fill: 'backwards' }); }
  await scene.run((t, s, W0, H) => { const a = far(W0, H), e = t < .1 ? 0 : soft((t - .1) / .9), k = Math.pow(e, 1.5); return { x: mix(a.x, s.rest.x, k), y: mix(a.y, s.rest.y, k) - Math.sin(e * Math.PI) * H * .05, on: Math.min(1, t * 9) * mix(.8, 1, e) }; }, 1600); end();
}

/* ------------------------------------------------------------------ rows: drinks standing side by side on one wet floor, under one lamp
   One canvas for the whole row, so the floor, the light and the reflections are the same for all of them. */
const RW = new Map(); let rowIO = null, reading = null;
/** how many stand in each row: as equal as can be, so that no cup is left over alone */
const share = (n, max) => { const k = Math.ceil(n / max), out = []; for (let i = 0, left = n; i < k; i++) { const t = Math.ceil(left / (k - i)); out.push(t); left -= t; } return out; };
const most = (n, g) => (wide.matches ? (g === 'family' && innerWidth >= 1180 ? 6 : n === 4 ? 4 : n === 6 && !g ? 6 : 3) : innerWidth >= 620 ? 3 : 2);
const rowsOf = (list, g = '', one = cell) => { let k = 0; return share(list.length, most(list.length, g)).map((n) => `<div class="rw n${n}" data-g="${g}" style="--n:${n}"><canvas aria-hidden="true"></canvas>${list.slice(k, (k += n)).map(one).join('')}</div>`).join(''); };
const cell = (i) => `<article class="cell" data-id="${i.id}"><a class="pic" href="#/drink/${i.id}" tabindex="-1" aria-hidden="true"></a><h3><a href="#/drink/${i.id}">${T(i.name)}</a></h3>${buy(i)}</article>`;
const door = (i) => `<a class="cell" data-id="${i.id}" href="#/menu/${i.group}"><i class="pic"></i><b>${T(shop.groups.find((g) => g.id === i.group).name)}</b></a>`;
function rowBox(r) { // where each cup of this row stands
  const W0 = r.cv.clientWidth, H = r.cv.clientHeight, one = r.cells[0], tall = r.pics.some((p) => /^[Lb]|h_choco/.test(p)), fl = one.firstElementChild.offsetHeight - 6, F = Math.min((fl - 6) / (tall ? .9 : .74), one.offsetWidth * 1.72), x0 = r.cv.offsetLeft; return { W0, H, fl, F, xs: r.cells.map((c) => c.offsetLeft + c.offsetWidth / 2 - x0) };
}
function drawRow(r, px, py) {
  const { W0, H, fl, F, xs } = rowBox(r); if (!W0) return; const tint = tintOf(shop.item(r.cells[0].dataset.id).group), free = px !== undefined, lv = r.lv;
  const cups = r.pics.map((pic, k) => { const X = xs[k], sh = shapeOf(pic), ch = F * (1 - (sh?.top ?? .33)), paper = pic[0] === 'h', q = free ? soft(1.5 - Math.abs(px - X) / (F * .3)) * soft(1.6 - Math.abs(py - (fl - ch / 2)) / (ch * .55)) : 0; return { pic, x: X, y: fl, h: F, fill: .045 + .04 * lv, edge: .4, alpha: 1, lamp: { x: mix(X + (paper ? -.34 : -.05) * F, px ?? 0, q), y: mix(fl - ch * (paper ? .8 : .42), py ?? 0, q), on: ((paper ? .95 : .8) + .25 * q) * lv, tint } }; });
  light(r.cv, { cups, floor: fl, horizon: fl - F * .2, unit: Math.max(F * 1.5, W0 * .45), cell: true, bulb: 0, wide: true, room: .8, lamp: { x: W0 / 2, y: fl - F * .55, on: 1.25 * lv, tint } }); r.warm = free;
}
function wireRows(root) {
  rowIO ??= new IntersectionObserver((es) => es.forEach((e) => { const r = RW.get(e.target); if (!r) return; r.seen = e.isIntersecting; if (r.seen && !r.asked) { r.asked = true; const px = rowBox(r).F * Math.min(2, devicePixelRatio) > 400 ? 640 : 320; Promise.all(r.pics.map((p) => load(p, px))).then(() => { r.ready = true; drawRow(r); }); } else if (r.seen && r.ready) drawRow(r); }), { rootMargin: '260px 0px' });
  for (const el of $$('.rw', root)) { if (RW.has(el)) continue; const cs = $$('.cell', el); RW.set(el, { el, g: el.dataset.g, cv: $('canvas', el), cells: cs, pics: cs.map((c) => picOf(c.dataset.id)), lv: 1 }); rowIO.observe(el); }
}
/** the lamp stays with the group that is being read; the others stand a little further in the dark */
let readRaf = 0; function read(g) { if (reading === g) return; reading = g; const step = () => { readRaf = 0; let more = false; for (const r of RW.values()) { const to = !r.g || r.g === reading ? 1 : .5; if (r.lv === to) continue; r.lv = still.matches || !r.seen || Math.abs(to - r.lv) < .02 ? to : r.lv + (to - r.lv) * .22; if (r.lv !== to) more = true; if (r.ready && r.seen) drawRow(r); } if (more) readRaf = requestAnimationFrame(step); }; readRaf ||= requestAnimationFrame(step); }
/* the cup itself goes from the list to its page: its bright picture is put in its place for the moment of the change */
document.addEventListener('click', (e) => { const a = e.target.closest('.cell a[href^="#/drink/"]'); if (!a || e.ctrlKey || e.metaKey) return; const c = a.closest('.cell'), r = RW.get(c.parentElement), i = r?.ready && imgOf(picOf(c.dataset.id)); if (!i) return; const { F, fl } = rowBox(r), p = $('.pic', c); i.className = 'fly'; i.alt = ''; i.dataset.hand = ''; i.style.cssText = `height:${F}px;width:${F * 11 / 15}px;margin-inline-start:${-F * 11 / 30}px;top:${fl - F}px`; $$('.fly', p).forEach((x) => x.remove()); p.append(i); setTimeout(() => i.remove(), 700); });
{ // on a computer the hand carries the lamp over the row, and it passes from drink to drink
  let raf = 0, mx = 0, my = 0, off = true; const go = () => { raf = 0; for (const r of RW.values()) { if (!r.ready || !r.seen) continue; const b = r.cv.getBoundingClientRect(); if (!off && mx > b.left && mx < b.right && my > b.top - 20 && my < b.bottom + 20) drawRow(r, mx - b.left, my - b.top); else if (r.warm) drawRow(r); } };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || !RW.size) return; mx = e.clientX; my = e.clientY; off = false; raf ||= requestAnimationFrame(go); }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { off = true; raf ||= requestAnimationFrame(go); });
  let was = 0; addEventListener('resize', () => { const m = [wide.matches, innerWidth >= 620, innerWidth >= 1180].join(); if (was && was !== m && ['menu', 'drink'].includes(page?.k)) { was = m; return draw(); } was = m; for (const r of RW.values()) if (r.ready) drawRow(r); }); was = [wide.matches, innerWidth >= 620, innerWidth >= 1180].join(); addEventListener('relight', () => { for (const r of RW.values()) if (r.ready) drawRow(r); }); }

/* ------------------------------------------------------------------ how it is made: Martin's own films, small, in the same dark. They run by themselves, in order, while they stand in the middle of the screen; a press jumps to a step or stops the running one */
const films = (id) => `<ul class="films f${MADE[id].length}">${MADE[id].map(([ar, en, f]) => `<li><button type="button" class="film" data-f="${f}" aria-label="${w('watch')}: ${esc(rtl() ? ar : en)}"><img src="./assets/making/${f}.webp" alt="" width="360" height="640" loading="lazy">${I.play}</button><span>${esc(rtl() ? ar : en)}</span></li>`).join('')}</ul>`;
let row = null; const endFilms = () => { row?.end(); row = null; };
function wireFilms(root) {
  endFilms(); const box = $('.films', root); if (!box) return; const all = $$('.film', box);
  const along = (k) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = all[k].getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); }; // the strip moves with the running step, never the page
  const mine = row = new Row(box, all.map((b) => ({ el: b, src: `./assets/making/${b.dataset.f}.mp4` })), { change: along }); all.forEach((b, k) => { b.onclick = () => mine.toggle(k); });
}

/* ------------------------------------------------------------------ the rest of the home page */
const face = { fresh: 'fresh-juices-orange-carrots', shakes: 'milk-shake-banana-salted-caramel', coffee: 'iced-coffee-iced-caramel-macchiato', family: 'ramadan-hibiscus', gelato: 'coffee-affogato', season: 's-choco-pom' };
const doors = () => `<section class="doors"><h2>${w('doors')}</h2><p>${w('offer')}</p>${rowsOf(groupsOn.map((g) => of(g.id).find((x) => x.id === face[g.id]) || of(g.id)[0]), '', door)}</section>`;
const press = () => { const i = shop.item('fresh-juices-orange'); if (!i || !MADE[i.id]) return ''; return `<section class="made side3"><div class="tx"><h2>${w('pressT')}</h2><p>${w('pressP')}</p><div class="sell"><h3><a href="#/drink/${i.id}">${T(i.name)}</a></h3>${buy(i, true)}</div></div>${films(i.id)}</section>`; };
const maps = (b) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Martin Juice ' + (b.address?.en || b.name.en));
const where = (full) => `<section class="where"><img src="./assets/night.webp" alt="" width="720" height="1280" loading="lazy"><div>${full ? `<h1>${w('branchN', shop.branches.length)}</h1>` : `<h2>${w('branchN', shop.branches.length)}</h2>`}<ul>${shop.branches.map((b) => `<li><b>${T(b.name)}</b>${shop.t(b.address) ? `<span>${T(b.address)}</span>` : ''}<a href="${esc(maps(b))}" target="_blank" rel="noopener">${w('map')}</a></li>`).join('')}</ul><a class="hot" href="tel:${shop.hotline}"><small>${w('hot')}</small><bdi>${shop.hotline}</bdi></a></div></section>`;
const foot = () => `<footer><img src="./assets/logo.svg" alt="Martin Juice" width="771" height="275" loading="lazy"><nav><a href="#/menu">${w('menu')}</a><a href="#/branches">${w('branches')}</a><a href="tel:${shop.hotline}"><bdi>${shop.hotline}</bdi></a></nav><button type="button" class="lang" lang="${rtl() ? 'en' : 'ar'}" data-lang>${w('other')}</button></footer>`;

/* ------------------------------------------------------------------ the menu */
function menu(g) {
  main.innerHTML = `<div class="list"><div class="lh"><h1>${w('menu')}</h1><nav class="tabs" aria-label="${w('groups')}">${groupsOn.map((x) => `<a href="#/menu/${x.id}" data-g="${x.id}">${T(x.name)}</a>`).join('')}</nav></div>${groupsOn.map((x) => `<section class="shelf" id="g-${x.id}" data-g="${x.id}"><h2>${T(x.name)}</h2>${rowsOf(of(x.id), x.id)}</section>`).join('')}</div>${foot()}`;
  const tabs = $('.tabs', main), mark = (id) => { read(id); $$('a', tabs).forEach((a) => { const on = a.dataset.g === id; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) tabs.scrollTo({ left: a.offsetLeft - (tabs.clientWidth - a.offsetWidth) / 2 }); } }); };
  const to = (id, sm) => { const s = $('#g-' + CSS.escape(id)); if (s) scrollTo({ top: s.getBoundingClientRect().top + scrollY - $('.lh', main).offsetHeight - (parseFloat(getComputedStyle($('.lh', main)).top) || 0) + 1, behavior: sm && !still.matches ? 'smooth' : 'auto' }); mark(id); };
  tabs.onclick = (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); to(a.dataset.g); };
  const spy = () => { const y = $('.lh', main).getBoundingClientRect().bottom + innerHeight * .34; let id = groupsOn[0].id; for (const s of $$('.shelf', main)) if (s.getBoundingClientRect().top < y) id = s.dataset.g; mark(id); }; addEventListener('scroll', spy, { passive: true });
  reading = null; wireRows(main); page = { k: 'menu', off: () => removeEventListener('scroll', spy), start: () => { g && $('#g-' + CSS.escape(g)) ? to(g) : mark(groupsOn[0].id); } };
}
const lineStepper = (l) => `<div class="st on" role="group" aria-label="${esc(name(l.it, l.sz))}"><button type="button" class="less" data-line="-1" aria-label="${esc(shop.w('less') + ': ' + name(l.it, l.sz))}">${I.minus}</button><b class="n" aria-live="polite">${l.qty}</b><button type="button" class="more" data-line="1" aria-label="${esc(shop.w('more') + ': ' + name(l.it, l.sz))}">${I.plus}</button></div>`;
function lineStep(b) { const l = shop.cart.find((x) => x.key === +b.closest('[data-key]').dataset.key); if (!l) return; const n = l.qty + +b.dataset.line; if (n > 30) return; if (n) return shop.qty(l.key, n);
  shop.qty(l.key, 0); toast(w('removed', name(l.it, l.sz)), () => { shop.add(l.item, l.size, l.qty, l.note || ''); if (l.who) { const k = shop.cart.findLast((x) => x.item === l.item && x.size === l.size && (x.note || '') === (l.note || '') && !x.who); if (k) shop.edit(k.key, { who: l.who }); } }); }
/* nothing ordered yet: one of Martin's own cups, empty, with the lamp behind it */
const empty = (cv, pic) => load(pic, 640).then(() => { if (!cv.isConnected) return; const W0 = cv.clientWidth, H = cv.clientHeight, fl = H * .88, F = Math.min(H * 1.12, W0 * 1.25); light(cv, { cups: [{ pic, x: W0 / 2, y: fl, h: F, fill: .05, edge: .8, alpha: 1 }], floor: fl, horizon: fl - F * .14, unit: F, cell: true, bulb: 0, lamp: { x: W0 / 2 + F * .05, y: fl - F * .27, on: .9, tint: tintOf('fresh') } }); });

/* ------------------------------------------------------------------ a drink: one large cup, and here the size is asked */
function drink(id) {
  const i = shop.item(id); if (!i) return route.go('menu'); const k = ITEMS.indexOf(i); at = k; const list = (i.sizes.length ? i.sizes : [null]).map((z) => ({ z, pic: picOf(i, z?.id), k: z ? scaleOf(i, z) : 1 })), two = list.length > 1;
  const g = of(i.group), me = g.indexOf(i), nx = ITEMS[wrap(k + 1)], pv = ITEMS[wrap(k - 1)], pair = shop.suggest(), near = [...new Set([pair?.item, ...[1, 2, 3, 4].map((d) => g[(me + d) % g.length]), ...ITEMS.filter((x) => x.group !== i.group && x.sizes.length)])].filter((x) => x && x !== i).slice(0, 4);
  const noted = shop.cart.find((l) => l.item === id && l.note && !l.who), t = shop.t(i.name); draft[id] ??= noted?.note || '';
  let sel = Math.max(0, list.findIndex((x) => x.z && shop.of(id, x.z.id))), sw = null; // the size already in the order, else the first
  main.innerHTML = `<section class="hero one ${two ? '' : i.sizes.length ? 'single' : 'asks'}"><div class="stage"><div class="hold"></div></div><i class="land" data-hand></i>
    <div class="say"><p class="path"><a href="#/menu/${i.group}">${T(shop.groups.find((x) => x.id === i.group)?.name)}</a></p><h1 data-len="${len(t)}">${esc(t)}</h1><p class="bn">${brush(i)}</p>${LINE[id] ? `<p class="line">${one(LINE[id])}</p>` : ''}
    <div class="pay">${two ? `<div class="pick" role="radiogroup" aria-label="${esc(shop.w('size'))}">${list.map((x) => `<button type="button" role="radio" data-pick="${x.z.id}"><span>${T(x.z.label)}</span>${money(x.z.price)}<i></i></button>`).join('')}</div>` : i.sizes.length ? money(i.sizes[0].price) : ''}${i.sizes.length ? stepper(i, list[sel].z.id, true) : askBtn()}</div>
    ${i.sizes.length ? `<label class="note"><span>${w('note')}</span><input type="text" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${w(wide.matches ? 'notePh' : 'notePs')}" value="${esc(draft[id])}"></label>` : ''}</div>
    <a class="turn prev" href="#/drink/${pv.id}" aria-label="${w('prev')}: ${T(pv.name)}">${I.arr}<span>${T(pv.name)}</span></a><a class="turn next" href="#/drink/${nx.id}" aria-label="${w('next')}: ${T(nx.name)}"><span>${T(nx.name)}</span>${I.arr}</a></section>
    ${MADE[id] ? `<section class="made ${MADE[id].length < 4 ? 'side3' : ''}"><div class="tx"><h2>${w('made')}</h2></div>${films(id)}</section>` : ''}
    <section class="near"><h2>${w('withit')}</h2>${rowsOf(near)}</section>${foot()}`;
  const hero = $('.hero', main), land = $('.land', main), pay = $('.pay', main);
  /* both sizes in one measure: the large cup fills the stage, the medium stands at its true height on the same spot */
  const lay = (W0, H) => { const big = wide.matches, gg = rtl() ? 1 : -1, share = Math.max(...list.map((x) => x.k * (1 - (shapeOf(x.pic)?.top ?? (/^[Lb]/.test(x.pic) ? .1 : .33))))); let fl, X, F;
    if (big) { const a = padX(W0) * .5, room = W0 - padX(W0) - typeCol(W0) - a; fl = H * .87; X = a + room * .5; X = gg > 0 ? X : W0 - X; F = two ? Math.min((fl - 88) / share, room * 1.5) : alone(list[0].pic, H * .765); }
    else { fl = H - Math.max(20, H * .075); X = W0 / 2; F = two ? Math.min((fl - 62) / share, W0 * 1.35) : Math.min(alone(list[0].pic, fl - 66), W0 * 1.35); } return { X, fl, F }; };
  const put = (W0, H) => { const { X, fl, F } = lay(W0, H), h = F * list[sel].k; land.style.cssText = `left:${X - h * 11 / 30}px;top:${fl - h}px;width:${h * 11 / 15}px;height:${h}px`; };
  const scene = addScene(hero, { hold: $('.hold', main), bounds: (W0, H) => { if (!wide.matches) return [8, 60, W0 - 8, H - 6]; const e = padX(W0) + typeCol(W0) + 10; return rtl() ? [8, 20, W0 - e, H - 30] : [e, 20, W0 - 8, H - 30]; },
    compose: (W0, H) => { const { X, fl, F } = lay(W0, H), c = list[sel], a = sw ? Math.min(1, (performance.now() - sw.t) / 200) : 1, e = 1 - Math.pow(1 - a, 3), cup = (x, h, alpha) => ({ pic: x.pic, x: X, y: fl, h, fill: .075, edge: .42, alpha }); let cups = [cup(c, F * c.k, 1)];
      if (a < 1) { const o = list[sw.from], up = sel > sw.from; cups = o.pic === c.pic ? [cup(c, F * mix(o.k, c.k, e), 1)] : [cup(o, F * o.k * mix(1, up ? 1.1 : .92, e), 1 - soft((a - .25) / .75)), cup(c, F * c.k * mix(up ? .9 : 1.08, 1, e), soft(a / .7))]; } else sw = null;
      const h = F * c.k, ch = h * (1 - (shapeOf(c.pic)?.top ?? .3)), paper = c.pic[0] === 'h', gg = rtl() ? 1 : -1; put(W0, H);
      return { cups, more: !!sw, floor: fl, horizon: fl - (wide.matches ? H * .235 : F * .12), unit: wide.matches ? H : F * 1.15, group: i.group, spill: paper ? null : { x: X, r: h * .34, color: i.color || [1, .9, .8] }, rest: paper ? { x: X - gg * h * .3, y: fl - ch * .8 } : { x: X + gg * h * .10, y: fl - ch * .58 }, room: wide.matches ? 1 : .8 }; } });
  put(scene.c.clientWidth, scene.c.clientHeight);
  list.slice().sort((a, b) => (b === list[sel]) - (a === list[sel])).forEach((x) => load(x.pic, 640).then(() => { scene.kick(); if (wide.matches || devicePixelRatio > 2.2) load(x.pic, 1100).then(() => scene.kick()); }));
  const sizes = () => { if (!two) return; const n = list.map((x) => shop.of(id, x.z.id)), other = n.some((v, q) => v && q !== sel); $$('[data-pick]', pay).forEach((b, q) => { b.setAttribute('aria-checked', q === sel); b.tabIndex = q === sel ? 0 : -1; $('i', b).textContent = other && n[q] ? n[q] : ''; }); };
  const pick = (z) => { const q = list.findIndex((x) => x.z?.id === z); if (q < 0 || q === sel) return; sw = still.matches ? null : { from: sel, t: performance.now() }; sel = q; $('.st', pay).dataset.z = z; sizes(); syncSteppers(pay); scene.kick(); };
  pay.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) pick(b.dataset.pick); }); pay.addEventListener('keydown', (e) => { if (!e.target.closest('[data-pick]') || !/^Arrow/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); const b = $$('[data-pick]', pay)[(sel + 1) % list.length]; pick(b.dataset.pick); b.focus(); }); sizes();
  const inp = $('.note input', main); if (inp) { let was = draft[id]; inp.oninput = () => { draft[id] = inp.value; }; inp.onchange = () => { const v = inp.value.trim(); for (const l of shop.cart) if (l.item === id && !l.who && (l.note || '') === was.trim()) shop.edit(l.key, { note: v }); was = v; draft[id] = v; }; inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); }; }
  const keys = (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.altKey || e.metaKey || e.ctrlKey) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) location.replace('#/drink/' + (d * (rtl() ? -1 : 1) > 0 ? nx : pv).id); }; addEventListener('keydown', keys); $$('.turn', main).forEach((a) => (a.onclick = (e) => { e.preventDefault(); location.replace(a.getAttribute('href')); }));
  wireRows(main); wireFilms(main); page = { k: 'drink', off: () => removeEventListener('keydown', keys), scene, sync: sizes, lamp(x) { if (x !== id) return; const r = scene.c.getBoundingClientRect(), { X, fl, F } = lay(r.width, r.height); scene.answer(X, fl - F * .3); } };
}

/* ------------------------------------------------------------------ the round of drinks, standing together */
function round(host, cups, o = {}) {
  const max = () => (wide.matches ? 9 : host.clientWidth < 700 ? 6 : 8); const show = () => cups().slice(0, max());
  return addScene(host, { hold: host, compose: (W0, H, sc) => { const c = show(), n = Math.max(1, c.length), [x0, x1] = o.area?.(W0) || [0, W0], WA = x1 - x0, fl = H * (wide.matches ? .86 : .81), tall = c.some((x) => /^[Lb]|h_choco/.test(picOf(x.it, x.sz.id))), F = Math.min((fl - (o.top ?? 26)) / (tall ? .9 : .76), ((WA - 24) / n) / .54), gap = Math.min(F * .62, (WA - 12) / n), g = rtl() ? -1 : 1, lv = o.level?.() ?? 1; const out = c.map((x, k) => { const pic = picOf(x.it, x.sz.id); return { pic, x: (x0 + x1) / 2 + g * (k - (n - 1) / 2) * gap, y: fl + (k % 2 ? 0 : H * .012), h: F * scaleOf(x.it, x.sz), fill: .05 + .04 * lv, edge: .42, alpha: 1 }; });
      for (const x of out) { const ch = x.h * (1 - (shapeOf(x.pic)?.top ?? .33)), paper = x.pic[0] === 'h'; const own = { x: x.x + (paper ? -.33 : -.04) * x.h, y: x.y - ch * (paper ? .8 : .42), on: .85 * lv, tint: sc.tint ?? tintOf('fresh') }; if (!sc.held) x.lamp = own; } o.onLay?.(out, c, W0, H);
      return { cups: out, floor: fl, horizon: fl - F * .14, unit: F * 1.1, group: o.group?.() || 'fresh', rest: { x: W0 / 2, y: fl - F * .3 }, on: sc.held ? 1 : 0, room: .9 }; } });
}
const warmCups = (s, cs) => { for (const c of new Set(cs.map((x) => picOf(x.it, x.sz.id)))) load(c, 640).then(() => s.kick()); };

function orderPage() {
  const me = shop.me; if (!shop.count) { main.innerHTML = `<section class="void"><div class="mt"><canvas></canvas></div><h1>${w('emptyT')}</h1><a class="btn" href="#/menu">${w('emptyL')}</a>${usual() ? `<button type="button" class="btn line" data-usual>${w('usualGo')}</button>` : ''}</section>${foot()}`; empty($('.mt canvas', main), 'r_emptyw'); page = { k: 'order', sync: () => shop.count && draw() }; return; }
  main.innerHTML = `<section class="round"><h1>${w('order')}</h1><div class="names" aria-hidden="true"></div></section><div class="desk"><div class="lines"></div><form novalidate><h2>${w('details')}</h2>
    <fieldset class="two"><legend>${w('how')}</legend>${['pickup', 'delivery'].map((t) => `<label><input type="radio" name="type" value="${t}" ${(me.type || 'pickup') === t ? 'checked' : ''}><span>${esc(shop.w(t))}</span></label>`).join('')}</fieldset>
    <fieldset class="br"><legend>${esc(shop.w('branch'))}</legend>${shop.branches.map((b, k) => `<label><input type="radio" name="branch" value="${b.id}" ${(me.branch ? me.branch === b.id : !k) ? 'checked' : ''}><span>${T(b.name)}</span></label>`).join('')}</fieldset>
    <label class="f"><span>${esc(shop.w('name'))}</span><input name="name" autocomplete="name" value="${esc(me.name)}" enterkeyhint="next"><em></em></label><label class="f"><span>${esc(shop.w('phone'))}</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" value="${esc(me.phone)}" enterkeyhint="done"><em></em></label>
    <label class="f adr"><span>${esc(shop.w('address'))}</span><input name="address" autocomplete="street-address" value="${esc(me.address)}"><em></em></label><label class="f"><span>${esc(shop.w('note'))}</span><input name="notes" maxlength="120"><em></em></label>
    <p class="fee"></p><div class="pl"><p><span></span><b></b></p><button class="btn" type="submit">${w('place')}</button></div><p class="err" role="alert"></p></form></div>`;
  const f = $('form', main), names = $('.names', main), lines = $('.lines', main); let sig = '';
  const sc = round($('.round', main), () => shop.cups, { top: wide.matches ? 14 : 62, area: (W0) => (wide.matches ? (rtl() ? [padX(W0) * .5, W0 * .84] : [W0 * .16, W0 - padX(W0) * .5]) : [0, W0]), group: () => shop.cart.at(-1)?.it.group, onLay: (out, c) => { const t = c.map((x) => x.who).join('|'); if (names._t !== t) { names._t = t; names.innerHTML = c.map((x) => `<span>${esc(x.who)}</span>`).join(''); } [...names.children].forEach((e, k) => out[k] && (e.style.transform = `translate(${out[k].x.toFixed(0)}px,${(out[k].y + (wide.matches ? 14 : 8)).toFixed(0)}px) translateX(-50%)`)); } });
  const sizeSw = (l) => (l.it.sizes.length > 1 ? `<div class="sw" role="radiogroup" aria-label="${esc(shop.w('size'))}">${l.it.sizes.map((z) => `<button type="button" role="radio" data-size="${z.id}">${T(z.label)}</button>`).join('')}</div>` : '');
  const put = () => { const c = shop.cart, now = c.map((l) => l.item).join('|'); if (now !== sig) { sig = now; lines.innerHTML = `<ul>${c.map((l) => `<li data-key="${l.key}" class="${l.who || l.note ? 'open' : ''}"><a class="lpic" href="#/drink/${l.item}" tabindex="-1" aria-hidden="true" style="--k:${scaleOf(l.it, l.sz)}"><img src="${shop.img(l.it, l.sz.id, 320)}" alt="" width="73" height="100"></a><div class="ln"><b>${T(l.it.name)}</b><small></small></div>${lineStepper(l)}<span class="sm"></span><div class="sub">${sizeSw(l)}<button type="button" class="exb">${w('lineNote')}</button><div class="ex"><label><span>${esc(shop.w('who'))}</span><input data-k="who" maxlength="60" value="${esc(l.who)}" autocomplete="off"></label><label><span>${w('note')}</span><input data-k="note" maxlength="60" value="${esc(l.note)}" autocomplete="off"></label></div></div></li>`).join('')}</ul><a class="addmore" href="#/menu">${I.plus}${w('addMore')}</a>${sug()}`; }
    for (const li of $$('li[data-key]', lines)) { const l = c.find((x) => x.key === +li.dataset.key); if (!l) continue; $('.n', li).textContent = l.qty; $('.sm', li).textContent = shop.money(l.sum); $('.ln small', li).textContent = shop.money(l.sz.price); for (const b of $$('[data-size]', li)) b.setAttribute('aria-checked', b.dataset.size === l.size); const p = $('.lpic', li); p.style.setProperty('--k', scaleOf(l.it, l.sz)); swap(p, shop.img(l.it, l.sz.id, 320), { ms: 180, grow: .9 }); for (const n of $$('input', li)) if (n !== document.activeElement) n.value = l[n.dataset.k] || ''; }
    $('.pl span', f).textContent = shop.drinks(shop.count); $('.pl b', f).textContent = shop.money(shop.total); syncSteppers(lines); sc.kick(); };
  const sug = () => { const s = shop.suggest(); return s ? `<div class="sug"><a href="#/drink/${s.item.id}" tabindex="-1" aria-hidden="true"><img src="${shop.img(s.item, null, 320)}" alt="" width="73" height="100" loading="lazy"></a><div><p>${esc(s.why)}</p><h3><a href="#/drink/${s.item.id}">${T(s.item.name)}</a></h3></div>${buy(s.item)}</div>` : ''; };
  lines.onclick = (e) => { const x = e.target.closest('.exb'); if (x) { const li = x.closest('li'); li.classList.add('open'); $('input', li).focus(); return; } };
  lines.onchange = (e) => { const t = e.target; if (t.dataset.k) shop.edit(+t.closest('li').dataset.key, { [t.dataset.k]: t.value }); };
  const type = () => { const d = f.elements.type.value === 'delivery'; f.classList.toggle('dl', d); $('.fee', f).textContent = d ? shop.w('fee') : shop.w('cash'); };
  const val = () => ({ type: f.elements.type.value, branch: f.elements.branch.value, name: f.elements.name.value, phone: f.elements.phone.value, address: f.elements.address.value, notes: f.elements.notes.value });
  f.onchange = (e) => { if (e.target.name === 'type') type(); const v = val(); shop.me = { type: v.type, branch: v.branch, name: v.name, address: v.address, ...(shop.check({ ...v, type: 'pickup' }).phone ? {} : { phone: v.phone }) }; };
  f.oninput = (e) => { const l = e.target.closest('.f'); if (l) { l.classList.remove('bad'); $('em', l).textContent = ''; } };
  f.onsubmit = async (e) => { e.preventDefault(); const v = val(), bad = shop.check(v), btn = $('.pl .btn', f); for (const n of ['name', 'phone', 'address']) { const l = f.elements[n].closest('.f'); l.classList.toggle('bad', !!bad[n]); $('em', l).textContent = bad[n] || ''; f.elements[n].setAttribute('aria-invalid', bad[n] ? 'true' : 'false'); } const k = Object.keys(bad)[0]; if (k) { f.elements[k].focus(); f.elements[k].scrollIntoView({ block: 'center' }); return; } if (!shop.count || btn.disabled) return; btn.disabled = true; btn.textContent = w('wait'); try { await shop.place(v); for (const d in draft) delete draft[d]; route.go('status'); } catch (x) { btn.disabled = false; btn.textContent = w('place'); $('.err', f).textContent = x.fields ? x.message : w('err'); } };
  type(); put(); warmCups(sc, shop.cups); page = { k: 'order', sync: () => { if (!shop.count) { if (!$('button:disabled', f)) draw(); return; } put(); warmCups(sc, shop.cups); } };
}

/* the light comes up as the order gets ready */
function status() {
  const l = shop.last; if (!l) { main.innerHTML = `<section class="void"><h1>${w('none')}</h1><a class="btn" href="#/menu">${w('emptyL')}</a></section>${foot()}`; page = { k: 'status' }; return; }
  const b = shop.branches.find((x) => x.id === l.branch), cups = () => l.cart.flatMap((x) => { const it = shop.item(x.item), sz = it?.sizes.find((z) => z.id === x.size); return sz ? Array.from({ length: x.qty }, () => ({ it, sz, who: x.who })) : []; }), n = l.cart.reduce((t, x) => t + x.qty, 0);
  main.innerHTML = `<section class="round st8"><div class="tx"><p class="cd"><small>${w('code')}</small><bdi>${esc(l.code)}</bdi></p><h1></h1><p class="hint">${w('show')}</p></div></section><section class="track"><ol>${shop.steps.slice(0, 3).map((s) => `<li data-s="${s}">${esc(shop.w(s))}</li>`).join('')}</ol>
    <dl><div><dt>${esc(shop.w('total'))}</dt><dd>${shop.drinks(n)} · ${shop.money(l.total)}</dd></div><div><dt>${esc(shop.w('branch'))}</dt><dd>${T(b?.name)}${shop.t(b?.address) ? `<small>${T(b.address)}</small>` : ''}</dd></div><div><dt>${w('cups')}</dt><dd>${l.cart.map((x) => { const it = shop.item(x.item); return it ? `<span>${x.qty} × ${esc(name(it, it.sizes.find((z) => z.id === x.size)))}${x.who ? `<small>${esc(x.who)}</small>` : ''}</span>` : ''; }).join('')}</dd></div></dl>
    <div class="acts"><a class="btn line" href="tel:${shop.hotline}">${w('call')}</a><button type="button" class="btn" data-usual>${esc(shop.w('again'))}</button></div>${shop.demo ? `<p class="demo">${esc(shop.w('demo'))}</p>` : ''}</section>${foot()}`;
  let lv = 0; const goal = () => ({ new: .34, preparing: .66, ready: 1.12, done: 1.12 })[shop.last?.status] ?? .3; lv = goal(); const sc = round($('.round', main), cups, { top: wide.matches ? 250 : 236, group: () => (shop.last?.status === 'preparing' ? 'coffee' : 'fresh'), level: () => lv });
  const put = () => { const s = shop.last?.status || 'new', k = shop.steps.indexOf(s); $('h1', main).textContent = shop.w(s); $$('.track li', main).forEach((e, q) => { e.classList.toggle('did', k >= q); e.classList.toggle('now', k === q); k === q ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'); }); const a = lv, z = goal(), t0 = performance.now(); if (a !== z) { const f = (t) => { const q = still.matches ? 1 : Math.min(1, (t - t0) / 700); lv = mix(a, z, soft(q)); sc.kick(); if (q < 1 && !sc.dead) requestAnimationFrame(f); }; requestAnimationFrame(f); } };
  put(); warmCups(sc, cups()); page = { k: 'status', status: put };
}
const branches = () => { main.innerHTML = where(true) + foot(); page = { k: 'branches' }; };

/* ------------------------------------------------------------------ one hand for all taps */
const again = () => { if (shop.repeat()) { shut(); shop.tick(); route.now.page === 'order' ? draw() : route.go('order'); } };
document.addEventListener('click', (e) => {
  const st = e.target.closest('[data-by]'); if (st) { const d = st.parentElement.dataset; change(d.i, d.z, +st.dataset.by); page?.lamp?.(d.i); return; }
  const rz = e.target.closest('[data-size]'); if (rz) return shop.resize(+rz.closest('[data-key]').dataset.key, rz.dataset.size);
  const ln = e.target.closest('[data-line]'); if (ln) return lineStep(ln);
  if (e.target.closest('[data-usual]')) return again(); if (e.target.closest('[data-lang]')) { shop.setLang(rtl() ? 'en' : 'ar'); shut(); return; } if (e.target.closest('.burger')) return drawer(); if (e.target.closest('.shut')) return shut(); if (e.target.closest('#drawer a[href^="#"]')) shut();
});
const solid = () => $('#top').classList.toggle('solid', scrollY > 24); addEventListener('scroll', solid, { passive: true });
const pos = new Map(); let lastHash = null; history.scrollRestoration = 'manual'; addEventListener('scroll', () => lastHash !== null && pos.set(lastHash, scrollY), { passive: true }); let popped = false; addEventListener('popstate', () => { popped = true; });
const TITLE = { home: () => 'Martin Juice', menu: () => w('menu'), drink: (r) => shop.t(shop.item(r.id)?.name), order: () => w('order'), status: () => w('status'), branches: () => w('branches') };
function draw() {
  const r = route.now, p = TITLE[r.page] ? r.page : 'home'; endFilms(); shut(); leave(); document.body.dataset.page = p; ({ home, menu: () => menu(r.id), drink: () => drink(r.id), order: orderPage, status, branches })[p](); syncSteppers(); top(); bar(); const t = TITLE[p](r); document.title = p === 'home' ? 'Martin Juice' : `${t} · Martin Juice`;
  const h = location.hash; const back = popped && h !== lastHash && pos.has(h) && r.from && !clicked; lastHash = null; scrollTo(0, back ? pos.get(h) : 0); if (!back) page?.start?.(); lastHash = h; popped = false; clicked = false;
}
let clicked = false; document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"],button')) clicked = true; }, true); addEventListener('pageshow', (e) => e.persisted && draw());
route.on(draw); shop.on('change', () => { syncSteppers(); mine(); bar(); page?.sync?.(); }); shop.on('status', () => { page?.status?.(); top(); }); let lg = shop.lang; shop.on('lang', () => { if (lg !== shop.lang) { lg = shop.lang; draw(); } });
route.start(); if (page?.k === 'home') firstLight(page);
Object.assign(window, { shop, route });
