// One day at Martin. The first page is the day itself (day.js): the cups stand outside, the finger turns the hours. In December it lies under
// snow, the rest of the year in the sun (season.js). Catalogue, order and status live in ../shared/shop.js.
import { shop } from '../../shared/shop.js'; import { route } from '../../shared/ui/route.js'; import { Slider } from '../../shared/ui/slider.js'; import { warm } from '../../shared/ui/swap.js'; import { Row } from '../../shared/ui/reels.js';
import { W, WINTER, TASTE } from './words.js'; import { season } from './season.js'; import { Weather } from './snow.js'; import { Day } from './day.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], page = $('#page'), head = $('#head'), bar = $('#bar'), nav = $('#nav'), foot = $('#foot'), toast = $('#toast'), root = document.documentElement;
const w = (k) => W[shop.lang][k] ?? shop.w(k), t = shop.t, esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), money = (n) => shop.money(n);
const I = (n) => new URL(`./img/${n}`, import.meta.url).href, wide = matchMedia('(min-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (a, x, b) => Math.max(a, Math.min(b, x)), ease = (x, a, b) => { x = clamp(0, (x - a) / (b - a), 1); return x * x * (3 - 2 * x); };
const sky = new Weather($('#sky')); let making = null;
const S = (d, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${d.split('|').map((x) => `<path d="${x}"/>`).join('')}</svg>`;
const ico = { burger: S('M3 8h18|M3 16h18'), x: S('M5 5l14 14|M19 5L5 19'), plus: S('M12 5v14|M5 12h14'), minus: S('M5 12h14'), arrow: S('M9 5l7 7-7 7', 'turn'), play: S('M8 5l11 7-11 7z', 'fill'), flake: S('M12 2.500v19|M3.800 7.200l16.400 9.600|M20.200 7.200L3.800 16.800|M9.300 4.200L12 6.800l2.700-2.600|M9.300 19.800L12 17.200l2.700 2.600|M4 11l3.600-.9-1-3.500|M20 13l-3.600.9 1 3.500|M20 11l-3.600-.9 1-3.500|M4 13l3.600.9-1 3.500'), sun: S('M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z|M12 2v2.500|M12 19.500V22|M2 12h2.500|M19.500 12H22|M4.900 4.900l1.800 1.800|M17.300 17.300l1.800 1.800|M4.900 19.100l1.800-1.800|M17.300 6.700l1.800-1.800'),
  cup: '<svg viewBox="0 0 28 34" class="cupico" aria-hidden="true"><path class="body" d="M5 9.5h18l-2.300 20.200a2 2 0 0 1-2 1.800H9.300a2 2 0 0 1-2-1.800z"/><path d="M3.300 8.500h21.400"/></svg>' };
const live = () => (['new', 'preparing', 'ready'].includes(shop.last?.status) ? shop.last : null);
const lastLines = () => (shop.last?.cart || []).map((l) => ({ ...l, it: shop.item(l.item), sz: shop.item(l.item)?.sizes.find((z) => z.id === l.size) })).filter((l) => l.sz);
const minis = (list, n) => { const seen = new Set(), a = []; for (const l of list) { const p = l.sz?.pic || l.it.sizes[0].pic; if (!seen.has(p)) { seen.add(p); a.push(`<img src="${shop.img(l.it, l.size, 320)}" alt="" width="22" height="30">`); } } return `<span class="minis">${a.slice(0, n).join('')}</span>`; };
const HOT = new Set(['s-hot-chocolate', 's-marshmallow', 'coffee-latte']), first = (i) => i.sizes[0];
/** the clean hot chocolate: the drawn steam of the photograph is gone. In December its gingerbread man wears a hat */
const img = (i, z, px) => { const pic = i.sizes.find((s) => s.id === z)?.pic || first(i)?.pic || i.pic; return pic === 'h_choco' ? I(`h_choco${season.snow ? '_hat' : ''}-${px}.webp`) : shop.img(i, z, px); };

/* ---------- the number beside every price: + adds, then it is − n + in the same place, at once ---------- */
const stIn = (n, name, f) => `${n ? `<button data-by="-1" data-f="${f}-" aria-label="${shop.w('less')}: ${name}">${ico.minus}</button><b aria-live="polite">${n}</b>` : ''}<button data-by="1" data-f="${f}+" aria-label="${n ? shop.w('more') : shop.w('add')}: ${name}">${ico.plus}</button>`;
const st = (i) => { const n = shop.of(i.id); return `<span class="st${n ? ' on' : ''}" data-st="${i.id}">${stIn(n, esc(t(i.name)), i.id)}</span>`; };
const price = (i) => `<span class="price"><b>${first(i).price}</b> ${shop.w('egp')}</span>`;
const buy = (i) => (i.sizes.length ? price(i) + st(i) : `<a class="ask" href="tel:${shop.hotline}">${shop.w('ask')}</a>`);
const usual = () => { const l = lastLines(); if (!l.length || shop.count || live()) return ''; return `<button class="link" data-usual>${shop.w('same')} <span>${money(l.reduce((s, x) => s + x.sz.price * x.qty, 0))}</span></button>`; };

/* ---------- the wall: cups stand on it side by side and slide with the finger; the wall moves with them ---------- */
const wallHTML = (id, list, { h2 = '', tools = '' } = {}) => `<section class="wall" data-wall="${id}" ${list.length < 2 ? 'data-one' : ''}>${h2 ? `<div class="wrap wh"><h2>${h2}</h2>${tools}</div>` : ''}<div class="run"><div class="cups">${list.map((i) => `<button type="button" class="stand${HOT.has(i.id) ? ' warm' : ''}" data-slide data-id="${i.id}" data-hand-id="${i.id}" aria-label="${esc(t(i.name))}" tabindex="-1"><i class="melt"></i><img alt="" draggable="false" width="1100" height="1500"></button>`).join('')}</div><button class="round pv" data-turn="-1" aria-label="${w('prev')}">${ico.arrow}</button><button class="round nx" data-turn="1" aria-label="${w('next')}">${ico.arrow}</button></div><div class="tag"></div></section>`;
let walls = [];
function wall(el, { start = 0, onChange } = {}) {
  const list = $$('.stand', el).map((b) => shop.item(b.dataset.id)), run = $('.run', el), box = $('.cups', el), tag = $('.tag', el), step = () => (wide.matches ? clamp(170, box.clientWidth / 6.2, 270) : box.clientWidth * .47);
  const fill = (k) => $$('.stand', el).forEach((b, j) => { if (Math.abs(j - k) > (wide.matches ? 5 : 2)) return; const m = $('img', b); if (m.dataset.on) return; m.dataset.on = 1; const u = (px) => img(list[j], first(list[j])?.id, px); m.src = u(320); const big = new Image(); big.src = u(640); big.decode().then(() => { m.decoding = 'sync'; m.src = big.src; }, () => {}); });
  const say = (k) => { const i = list[k]; el.dataset.at = k; tag.innerHTML = `<h3><a href="#/drink/${i.id}" data-open="${i.id}">${esc(t(i.name))}</a></h3><div class="buy">${buy(i)}</div><span class="nth" dir="ltr">${k + 1} / ${list.length}</span>`; el.dataset.id = i.id; };
  const s = new Slider(box, { count: list.length, start, step, label: t(list[start].name), layout: (d, b) => { const k = Math.min(1, Math.abs(d)), e = k * k * (3 - 2 * k), side = wide.matches ? .84 : .80; return { x: d * b.step + Math.sign(d) * e * b.step * (wide.matches ? .10 : .04), y: -e * (wide.matches ? 12 : 9), s: 1 - (1 - side) * e, r: 0, o: Math.abs(d) > (wide.matches ? 4.6 : 2.2) ? 0 : 1, z: 100 - Math.round(k * 10) }; },
    onChange: (k) => { fill(k); say(k); onChange?.(k); }, onTap: (k) => route.go('drink/' + list[k].id, $$('.stand img', el)[k]) });
  fill(start); say(start); const o = { el, s, list, end: () => s.ro.disconnect(), say: () => say(s.i) }; el._wall = o; walls.push(o); return o;
}

/* ---------- pages ---------- */
const field = (n, label, v, attr = '') => `<label class="fld" data-n="${n}"><span>${label}</span><input name="${n}" value="${esc(v || '')}" ${attr}><em></em></label>`;
const empty = (h) => `<div class="empty inside"><h1 tabindex="-1">${h || shop.w('empty')}</h1><a class="btn" href="#/menu">${w('start')}</a>${usual()}</div>`;
const branch = (b) => { const a = t(b.address); return `<li><h3>${esc(t(b.name))}</h3><p>${a ? esc(a) : w('noAddr')}</p><div>${`<button class="link" data-branch="${b.id}">${w('fromHere')}</button>`}${a ? `<a class="link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Martin Juice ' + (b.address.en || a) + ' ' + (b.name.en || ''))}" target="_blank" rel="noopener">${w('map')}</a>` : `<a class="link" href="tel:${shop.hotline}">${w('call')}</a>`}</div></li>`; };
/** what stands outside, from morning to night */
const stops = () => (season.snow ? [['s-hot-chocolate', 's-marshmallow'], ['coffee-latte', 'iced-coffee-iced-caramel-macchiato', 'boba-coffee-iced-latte'], ['mango', 'orange', 'orange-carrots', 'strawberry', 'kiwi', 'red-apple-pure'].map((x) => 'fresh-juices-' + x), ['iced-coffee-mocha-coconut-shake', 'milk-shake-banana-salted-caramel', 'natural-smoothie-greek-yogurt-berries', 's-soft-lotus', 'coffee-affogato'], ['s-choco-pom', 's-choco-berry']]
  : [['fresh-juices-mango', 's-mango-blast'], ['coffee-latte', 'iced-coffee-iced-caramel-macchiato', 'boba-coffee-iced-latte'], ['orange', 'orange-carrots', 'strawberry', 'kiwi', 'red-apple-pure'].map((x) => 'fresh-juices-' + x), ['iced-coffee-mocha-coconut-shake', 'milk-shake-banana-salted-caramel', 'natural-smoothie-greek-yogurt-berries', 's-soft-lotus', 'coffee-affogato'], ['s-choco-pom', 's-choco-berry']]).map((l) => l.filter((id) => shop.item(id)));
const P = {
  home() {
    const S = stops(), word = (i, cls, a) => `<div class="word ${cls}" data-word="${i}">${a}</div>`, sec = (i, k) => word(i, i === 4 ? 'lit' : '', `<p class="hr">${w(k + 'H')}</p><h2>${w(k + 'T')}</h2>`);
    return `<section class="day${season.snow ? ' snowy' : ''}" data-day><div class="stick"><div class="plate"><img class="still" data-pic="${opens ? '*-open' : '*-$'}" alt="" fetchpriority="high"><canvas class="film"></canvas>${season.snow ? '<canvas class="openf"></canvas>' : ''}
        ${S.map((L, i) => `<div class="spot" data-spot="${i}">${i === 2 ? '<canvas class="juice" data-hand></canvas>' : L.map((id) => `<div class="cu" data-slide><img alt="${esc(t(shop.item(id).name))}" draggable="false"></div>`).join('')}${!i && season.snow ? `<img class="was" src="${shop.img(shop.item('fresh-juices-mango'), null, 640)}" alt="">` : ''}</div>`).join('')}</div>
      <div class="flakes"></div>
      <div class="pour"><img data-pic="pour-*" alt=""><canvas class="pourf"></canvas></div><div class="night"><img data-pic="shop-*" alt="" loading="lazy"><canvas class="shopf"></canvas><img class="ncup" src="${shop.img(shop.item('s-marshmallow') || shop.items[0], null, 640)}" alt="" loading="lazy"></div>
      ${word(0, 'first', `<h1>${opens ? `<span class="d" aria-hidden="true">${w('dayT')}</span>` : ''}<span class="n">${w(season.snow ? 'snowT' : 'dayT')}</span></h1><p>${w(season.snow ? 'snowP' : 'dayP')}</p>`)}${sec(1, 'cof')}${sec(2, 'jui')}${sec(3, 'sha')}${sec(4, 'cho')}${word(6, 'lit end', `<p class="hr">${w('nigH')}</p><h2>${w('nigT')}</h2>`)}
      <div class="info"><div class="tag"></div></div><button class="round pv" data-by-cup="-1" aria-label="${w('prev')}">${ico.arrow}</button><button class="round nx" data-by-cup="1" aria-label="${w('next')}">${ico.arrow}</button></div></section>
    <section class="where"><div class="wrap"><ul>${shop.branches.map(branch).join('')}</ul><a class="num" href="tel:${shop.hotline}" dir="ltr">${shop.hotline}</a><a class="btn" href="#/menu">${w('menuAll')}</a></div></section>`;
  },
  menu() {
    const order = (season.snow ? WINTER : shop.groups.map((g) => g.id)).map((id) => shop.groups.find((g) => g.id === id)).filter((g) => g && shop.in(g.id).length);
    return `<div class="menu"><h1 class="sr" tabindex="-1">${shop.w('menu')}</h1><nav class="tabs" aria-label="${shop.w('menu')}">${order.map((g) => `<a href="#/menu/${g.id}" data-tab="${g.id}">${esc(t(g.name))}</a>`).join('')}</nav>
      ${order.map((g) => { const l = shop.in(g.id); return `<div class="sec" id="g-${g.id}" data-sec="${g.id}">${wallHTML(g.id, l, { h2: esc(t(g.name)), tools: l.length > 2 ? `<button class="link" data-all="${g.id}" aria-expanded="false">${w('all')} <span>${l.length}</span></button>` : '' })}<ul class="listed" hidden></ul></div>`; }).join('')}</div>`;
  },
  drink(id) {
    const i = shop.item(id), many = i.sizes.length > 1, m = making && Object.values(making).find((x) => x.items?.includes(id)), beside = [...shop.items.filter((x) => x.group === i.group), ...shop.items].filter((x, k, a) => x.id !== id && a.indexOf(x) === k && x.sizes.length).slice(0, 7);
    return `<div class="drink" data-drink="${id}"><div class="look"><img class="big" data-hand src="${img(i, first(i)?.id, wide.matches ? 1100 : 640)}" alt="${esc(t(i.name))}" draggable="false"></div>
      <div class="panel"><a class="bk" href="#/menu/${i.group}" data-back>${ico.arrow}<span>${esc(t(shop.groups.find((g) => g.id === i.group).name))}</span></a><h1 tabindex="-1">${esc(t(i.name))}</h1>${shop.lang === 'ar' && i.name.en && i.name.en.length < 21 ? `<p class="brush" lang="en" dir="ltr">${esc(i.name.en)}</p>` : ''}
      ${i.sizes.length ? `<p class="cost"></p>${many ? `<div class="sizes" role="radiogroup" aria-label="${shop.w('size')}">${i.sizes.map((z) => `<label><input type="radio" name="size" value="${z.id}"><span>${esc(t(z.label))} <b>${z.price}</b><em data-n="${z.id}" hidden></em></span></label>`).join('')}</div>` : ''}<div class="put"></div><label class="note"><span class="sr">${w('noteQ')}</span><input id="note" maxlength="60" placeholder="${esc(w('noteEg'))}"></label>` : `<p class="why">${w('askWhy')}</p><a class="btn wide" href="tel:${shop.hotline}">${shop.w('ask')}</a>`}</div>
      ${m ? `<section class="how"><h2>${w('how')}</h2><ol class="steps n${m.steps.length}">${m.steps.map((x) => `<li><button data-step="${x.film}"><img src="../shared/making/${x.film.replace('.mp4', '.webp')}" alt="" loading="lazy" width="320" height="569"></button><p>${esc(t(x))}</p></li>`).join('')}</ol></section>` : ''}
      ${wallHTML('beside', beside, { h2: w('beside') })}</div>`;
  },
  order() {
    if (!shop.count) return empty(); const me = shop.me, f = me.type === 'delivery';
    return `<div class="order inside"><section class="lines"><h1 tabindex="-1">${shop.w('basket')}</h1><div id="lines"></div><a class="link more" href="#/menu">${w('addMore')}</a></section>
      <form class="pay" novalidate><h2>${w('details')}</h2><div class="sizes two"><label><input type="radio" name="type" value="pickup" ${f ? '' : 'checked'}><span>${shop.w('pickup')}</span></label><label><input type="radio" name="type" value="delivery" ${f ? 'checked' : ''}><span>${shop.w('delivery')}</span></label></div>
      <fieldset class="brs"><legend>${shop.w('branch')}</legend>${shop.branches.map((b, k) => `<label><input type="radio" name="branch" value="${b.id}" ${b.id === (me.branch || shop.branches[0].id) || (!me.branch && !k) ? 'checked' : ''}><span>${esc(t(b.name))}</span></label>`).join('')}</fieldset>
      ${field('name', shop.w('name'), me.name, 'autocomplete="name" enterkeyhint="next"')}${field('phone', shop.w('phone'), me.phone, `type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="${w('phonePh')}"`)}<div class="only" ${f ? '' : 'hidden'}>${field('address', shop.w('address'), me.address, `autocomplete="street-address" placeholder="${esc(w('addrPh'))}"`)}</div>${field('notes', shop.w('note'), '', 'maxlength="120"')}
      <div class="sum"><p class="tot"><span>${shop.w('total')}</span><b id="total"></b></p><p class="small" id="fee"></p><button class="btn wide" type="submit">${shop.w('place')}</button></div></form></div>`;
  },
  status() {
    const o = shop.last; if (!o) return empty(w('noOrder')); const l = lastLines(), b = shop.branches.find((x) => x.id === o.branch), off = !shop.steps.includes(o.status), cups = l.flatMap((x) => Array.from({ length: x.qty }, (_, n) => ({ ...x, n }))).sort((a, b) => a.n - b.n).slice(0, wide.matches ? 8 : 5);
    return `<div class="status inside"><div class="table" style="--n:${Math.max(cups.length, 3)}">${cups.map((x) => `<img src="${img(x.it, x.size, 640)}" alt="${esc(t(x.it.name))}">`).join('')}</div><div class="panel"><h1 tabindex="-1" id="stT">${shop.w(o.status)}</h1>${off ? '' : `<ol class="track">${['new', 'preparing', 'ready'].map((s) => `<li data-s="${s}">${shop.w(s)}</li>`).join('')}</ol>`}
      <dl><div><dt>${w('code')}</dt><dd class="code" dir="ltr">${esc(o.code)}</dd></div><div><dt>${shop.w('total')}</dt><dd>${money(o.total)}</dd></div>${b ? `<div class="w"><dt>${w('from')}</dt><dd>${esc(t(b.name))}</dd></div>` : ''}<div class="w"><dt>${w('cups')}</dt><dd>${l.map((x) => `${x.qty} × ${esc(t(x.it.name))}${x.sz.label && t(x.sz.label) ? ` ${esc(t(x.sz.label))}` : ''}`).join('<br>')}</dd></div></dl>
      ${shop.demo ? `<p class="small">${shop.w('demo')}</p>` : ''}<div class="ways"><button class="btn" data-again>${shop.w('again')}</button><a class="link" href="tel:${shop.hotline}">${w('call')}</a></div></div></div>`;
  },
  branches() { return `<section class="where solo"><div class="wrap"><h1 tabindex="-1">${w('branchesT')}</h1><p>${w('placeP')}</p><ul>${shop.branches.map(branch).join('')}</ul><a class="num" href="tel:${shop.hotline}" dir="ltr">${shop.hotline}</a></div></section>`; },
};

/* ---------- the frame ---------- */
const lang = () => `<button class="link" data-lang lang="${w('langCode')}">${w('lang')}</button>`;
const logo = () => `<a class="logo" href="#/" aria-label="Martin Juice"><img src="${I('lockup-w.svg')}" class="lw" alt="" width="132" height="48"><img src="${I('lockup.svg')}" class="ld" alt="" width="132" height="48"></a>`;
function frame() {
  $('.skip').textContent = w('skip'); head.innerHTML = `<button class="ib bur" data-nav aria-label="${w('openNav')}">${ico.burger}</button>${logo()}<nav class="only-d"><a href="#/menu" data-l="menu">${shop.w('menu')}</a><a href="#/branches" data-l="branches">${shop.w('branches')}</a><a href="tel:${shop.hotline}" dir="ltr">${shop.hotline}</a>${lang()}</nav><a class="ord" href="#/order"></a>`;
  foot.innerHTML = `<div class="wrap"><img src="${I('lockup-w.svg')}" alt="Martin Juice" width="150" height="54"><nav><a href="#/menu">${shop.w('menu')}</a><a href="#/branches">${shop.w('branches')}</a><a href="tel:${shop.hotline}">${w('call')}</a>${lang()}</nav></div>`; counts();
}
function counts() {
  const n = shop.count, l = live(), o = $('.ord', head), r = route.now.page; o.href = !n && l ? '#/status' : '#/order'; o.classList.toggle('on', n > 0); o.setAttribute('aria-label', n ? `${w('order')}: ${shop.drinks(n)}, ${money(shop.total)}` : w('order'));
  o.innerHTML = `${ico.cup}${n ? `<b>${n}</b>` : ''}<span class="only-d">${n ? money(shop.total) : l ? shop.w(l.status) : w('order')}</span>`; const show = n > 0 && ['home', 'menu', 'drink', 'branches'].includes(shown || r); bar.hidden = !show; document.body.classList.toggle('has-bar', show);
  if (show) { bar.innerHTML = `<a href="#/order" data-f="bar">${minis(shop.cart, 4)}<span class="tx"><b>${shop.drinks(n)}</b><span>${money(shop.total)}</span></span><span class="go">${w('seeOrder')}</span></a>`; }
}
function navOpen() { nav.innerHTML = `<div class="nt"><button class="ib" data-close aria-label="${w('close')}">${ico.x}</button><img src="${I('lockup.svg')}" alt="Martin Juice" width="132" height="48"><i></i></div><nav>${(season.snow ? WINTER : shop.groups.map((g) => g.id)).map((id) => shop.groups.find((g) => g.id === id)).map((g) => `<a href="#/menu/${g.id}"><img src="${img(shop.in(g.id)[0], null, 320)}" alt=""><b>${esc(t(g.name))}</b></a>`).join('')}</nav><div class="nb"><a class="link" href="#/branches">${shop.w('branches')}</a><button class="link" data-season>${w(season.snow ? 'toDay' : 'toSnow')}</button>${lang()}</div>`; nav.showModal(); }

/* ---------- one drink ---------- */
const chosen = new Map(), sizeOf = (i) => i.sizes.find((z) => z.id === chosen.get(i.id)) || i.sizes.find((z) => shop.of(i.id, z.id)) || i.sizes[0], lineOf = (i, z) => shop.cart.findLast((l) => l.item === i.id && l.size === z.id);
function drinkDraw(fresh) {
  const d = $('[data-drink]'), i = d && shop.item(d.dataset.drink); if (!i?.sizes.length) return; const z = sizeOf(i), n = shop.of(i.id, z.id), name = esc(t(i.name)); for (const r of $$('[name=size]', d)) r.checked = r.value === z.id; for (const b of $$('[data-n]', d)) { const k = shop.of(i.id, b.dataset.n); b.hidden = !k; b.textContent = k || ''; }
  $('.cost', d).innerHTML = `<b>${z.price}</b> ${shop.w('egp')}`; $('.put', d).innerHTML = n ? `<span class="st big on" data-put>${stIn(n, name, 'put')}</span>` : `<button class="btn wide" data-put data-by="1" data-f="put+">${w('put')}</button>`;
  const note = $('#note', d); if (fresh || document.activeElement !== note) { const l = lineOf(i, z); if (l) note.value = l.note || ''; } const b = $('.big', d), same = i.sizes.length > 1 && i.sizes.every((x) => x.pic === z.pic), k = same && z !== i.sizes.at(-1) ? .9 : 1; b.style.setProperty('--k', k);
  const to = img(i, z.id, wide.matches ? 1100 : 640); if (fresh) { b.src = to; for (const x of i.sizes) if (x !== z) warm(img(i, x.id, wide.matches ? 1100 : 640)); } else if (b.src !== to) grow(b, to, i.sizes.indexOf(z) > 0);
}
let turn = 0; async function grow(b, to, up) { const my = ++turn, n = b.cloneNode(); n.removeAttribute('data-hand'); n.src = to; n.classList.add('nw'); try { await n.decode(); } catch {} if (my !== turn) return; b.after(n); const o = { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }; const r = up ? .8 : 1.2; n.animate([{ scale: r, opacity: 0 }, { opacity: 1, offset: .5 }, { scale: 1, opacity: 1 }], o); await b.animate([{ scale: 1, opacity: 1 }, { opacity: 1, offset: .4 }, { scale: 1 / r, opacity: 0 }], o).finished.catch(() => {}); b.src = to; try { await b.decode(); } catch {} n.remove(); }
function put(by) { const i = shop.item($('[data-drink]').dataset.drink), z = sizeOf(i), note = $('#note').value.trim(); chosen.set(i.id, z.id); if (by > 0 && note) shop.add(i.id, z.id, 1, note); else shop.step(i.id, z.id, by); }

/* ---------- the order ---------- */
const sw = (l) => (l.it.sizes.length > 1 ? `<span class="sizes mini" role="group" aria-label="${shop.w('size')}">${l.it.sizes.map((z) => `<button data-size="${z.id}" data-k="${l.key}" data-f="z${l.key}${z.id}" aria-pressed="${z.id === l.size}">${esc(t(z.label))}</button>`).join('')}</span>` : ''), opened = new Set();
function linesDraw() { const box = $('#lines'); if (!box) return; if (!shop.count) return draw(true);
  box.innerHTML = shop.cart.map((l) => { const name = esc(t(l.it.name)), op = l.note || l.who || opened.has(l.item + l.size); return `<article class="line"><a class="pic" href="#/drink/${l.item}" data-open="${l.item}" tabindex="-1" aria-hidden="true"><img class="cup" src="${img(l.it, l.size, 320)}" alt=""></a><div><h2>${name}</h2>${sw(l)}${op ? `<div class="ex"><input data-e="who" data-k="${l.key}" data-f="w${l.key}" value="${esc(l.who)}" placeholder="${esc(w('whoPh'))}" aria-label="${shop.w('who')} ${name}" maxlength="60"><input data-e="note" data-k="${l.key}" data-f="n${l.key}" value="${esc(l.note)}" placeholder="${esc(w('notePh'))}" aria-label="${w('noteQ')} ${name}" maxlength="60"></div>` : `<button class="tiny" data-ex="${l.item + l.size}" data-f="x${l.key}">${w('lineMore')}</button>`}</div><div class="end"><b>${money(l.sum)}</b><span class="st on" data-line="${l.key}">${stIn(l.qty, name, 'l' + l.key)}</span></div></article>`; }).join(''); $('#total').textContent = money(shop.total); fee(); }
const fee = () => { const f = $('.pay'); if (f) $('#fee').textContent = f.type.value === 'delivery' ? shop.w('fee') : shop.w('cash'); };
let undo = null, tt = 0; function lineQty(key, n) { const l = shop.cart[key]; if (!l) return; if (n < 1) { undo = { ...l }; say(`${w('gone')(esc(t(l.it.name)))} <button data-undo>${w('undo')}</button>`); } shop.qty(key, n); }
function say(html) { toast.innerHTML = html; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; undo = null; }, 6000); }
function statusDraw() { const o = shop.last, h = $('#stT'); if (!o || !h) return; h.textContent = shop.w(o.status); const at = ['new', 'preparing', 'ready'].indexOf(o.status === 'done' ? 'ready' : o.status); $$('.track li').forEach((x, k) => { x.classList.toggle('on', k <= at); x.toggleAttribute('aria-current', k === at); }); }

/* ---------- the weather of each page ---------- */
let day = null, opens = false; const root_ = root.dataset;
/** the head and the words turn light when the sun has gone */
const hour = (h) => { const n = h > 2.55 ? 'night' : 'day'; if (root_.look !== n) root_.look = n; };
/** the cup under the finger: its name, its price, + */
const told = (i, id, k, n) => { const it = shop.item(id), box = $('.info .tag'); if (!it || !box) return; box.dataset.id = id; $('.stick').classList.toggle('many', n > 1); box.innerHTML = `<h3><a href="#/drink/${id}" data-open="${id}">${esc(t(it.name))}</a></h3><div class="buy">${buy(it)}</div>${n > 1 ? `<span class="nth" dir="ltr">${k + 1} / ${n}</span>` : ''}`; steam(); };
const steam = () => { const p = day?.place, b = day && (p === 0 || p === 1) && $(`.spot[data-spot="${p}"] [data-on] img`); sky.hot(b && HOT.has(stops()[p][day.at[p]]) ? { el: b, x: .14, y: p ? -.02 : -.16, w: .60, h: .40, k: .34 } : null); };
let stood = null; function dayEnd() { if (day) stood = day.at; day?.end(); day = null; sky.hot(null); sky.set(0, true); const c = $('#sky'); if (c && c.parentElement !== document.body) document.body.append(c); }
function dayBegin(load) { const el = $('[data-day]'); hour(0); if (season.snow) $('.flakes', el).append($('#sky')); const L = stops(), was = !load && stood?.length === L.length ? stood.map((k, i) => Math.min(k, L[i].length - 1)) : null; day = new Day(el, { snow: season.snow, stops: L, open: load, at: was, pic: (id, px) => img(shop.item(id), null, px), tap: (id, e) => route.go('drink/' + id, e), on: told, hour, opening: (k) => { if (k > .22) sky.set(.75); if (k > .46 && !el.dataset.g) { el.dataset.g = 1; sky.s = .5; sky.gust(.8); } }, come: () => { if (season.snow) sky.set(.62); steam(); }, air: (v) => { if (season.snow && day?.el.classList.contains('come') && sky.to !== v * .62) sky.set(v * .62); } }); }

/* ---------- drawing ---------- */
const keep = (f) => { const k = document.activeElement?.dataset?.f; f(); if (k) { const e = $(`[data-f="${CSS.escape(k)}"]`) || $(`[data-f="${CSS.escape(k.slice(0, -1) + '+')}"]`); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); } };
function change() { keep(() => { counts(); for (const e of $$('[data-st]')) { const i = shop.item(e.dataset.st), n = shop.of(i.id), was = Number($('b', e)?.textContent || 0); if (n === was) continue; if (n && was) $('b', e).textContent = n; else { e.classList.toggle('on', n > 0); e.innerHTML = stIn(n, esc(t(i.name)), i.id); } } if (shown === 'drink') drinkDraw(); if (shown === 'order') linesDraw(); }); }
const at = new Map(), stack = [], place = new Map(); history.scrollRestoration = 'manual'; let shown = null, rows = [];
function draw(stay) {
  const r = route.now, key = location.hash || '#/', name = !P[r.page] ? 'home' : r.page === 'drink' && !shop.item(r.id) ? 'menu' : r.page; if (nav.open) nav.close(); if (stay !== true && name === 'menu' && shown === 'menu') { jump(r.id || $('[data-sec]').dataset.sec); stack.push(key); return; }
  const back = stay !== true && stack.length > 1 && stack.at(-2) === key; if (back) stack.pop(); else if (stay !== true && stack.at(-1) !== key) stack.push(key); for (const x of walls) { place.set(shown + x.el.dataset.wall, x.s.i); x.end(); } walls = []; rows.forEach((x) => x.end()); rows = []; dayEnd();
  const load = shown === null; shown = name; document.body.dataset.page = name; root_.kind = season.snow ? 'snow' : 'day'; opens = load && season.snow && scrollY < 40; page.innerHTML = P[name](r.id); foot.hidden = name === 'order' && shop.count > 0; counts(); $$('[data-l]', head).forEach((a) => a.toggleAttribute('aria-current', a.dataset.l === name)); const h = $('h1', page); document.title = name === 'home' ? w('site') : `${h?.textContent || ''} | ${w('site')}`;
  $$('.wall', page).forEach((e) => { const k = e.dataset.wall, n = $$('.stand', e).length; wall(e, { start: Math.min(n - 1, back || stay === true ? place.get(name + k) || 0 : wide.matches ? Math.min(2, Math.floor((n - 1) / 2)) : k === 'beside' ? Math.min(1, n - 1) : 0) }); });
  if (name !== 'home') hour(0);
  if (name === 'menu') { menu(); if (r.id && !back) jump(r.id, true); } if (name === 'drink') { drinkDraw(true); film(); } if (name === 'order') linesDraw(); if (name === 'status') statusDraw();
  if (name === 'home') { if (stay === true) scrollTo(0, 0); dayBegin(load && stay !== true); } if (stay === true) return over(); if (back) scrollTo(0, at.get(key) || 0); else if (!(name === 'menu' && r.id)) scrollTo(0, 0); over(); if (stack.length > 1 && name !== 'home') h?.focus({ preventScroll: true });
}
function film() { const box = $('.steps'), els = $$('[data-step]'); if (!box) return; const along = (k) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = els[k].getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); }; rows.push(new Row(box, els.map((el) => ({ el, src: '../shared/making/' + el.dataset.step })), { change: along })); }
const over = () => { const e = shown === 'home' && $('[data-day]'); document.body.classList.toggle('in-day', !!e && e.getBoundingClientRect().bottom > innerHeight * .9); head.classList.toggle('over', e ? e.getBoundingClientRect().bottom > innerHeight * .9 : shown === 'drink' && scrollY < 24); if (e && e.getBoundingClientRect().bottom <= innerHeight) hour(4); };
addEventListener('scroll', () => { at.set(location.hash || '#/', scrollY); over(); if (shown === 'menu') spy(); }, { passive: true });
let quiet = 0; const mark = (id) => { const b = $('.tabs'); if (!b || b.dataset.k === id) return; b.dataset.k = id; $$('a', b).forEach((a) => { const on = a.dataset.tab === id; a.toggleAttribute('aria-current', on); if (on) { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); b.scrollBy({ left: x.left + x.width / 2 - y.left - y.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); } }); };
const spy = () => { if (performance.now() < quiet) return; const s = $$('[data-sec]'), y = innerHeight * .42; mark((innerHeight + scrollY > root.scrollHeight - 6 ? s.at(-1) : s.findLast((e) => e.getBoundingClientRect().top < y) || s[0]).dataset.sec); };
const menu = () => { $('.tabs').dataset.k = ''; spy(); };
function jump(id, now) { const s = document.getElementById('g-' + id); if (!s) return; quiet = performance.now() + (now ? 80 : 700); mark(id); scrollTo({ top: s.getBoundingClientRect().top + scrollY - (wide.matches ? 132 : 112), behavior: now || still.matches ? 'auto' : 'smooth' }); }

/* ---------- hands ---------- */
const again = () => { if (shop.repeat()) { shop.tick(); route.go('order'); } };
addEventListener('click', (e) => {
  const q = (s) => e.target.closest?.(s); let b;
  if ((b = q('[data-by]'))) { const by = Number(b.dataset.by), box = b.parentElement; shop.tick(); if (q('[data-put]')) return put(by); if (box.dataset.line) { const k = Number(box.dataset.line); return lineQty(k, shop.cart[k].qty + by); } const i = shop.item(box.dataset.st), z = shop.cart.findLast((l) => l.item === i.id)?.size; return void shop.step(i.id, by < 0 && z ? z : i.sizes[0].id, by); }
  if ((b = q('[data-open]')) && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); return route.go('drink/' + b.dataset.open, b.closest('.wall') ? $('.stand[data-on] img', b.closest('.wall')) : null); }
  if ((b = q('[data-turn]'))) return b.closest('.wall')._wall.s[Number(b.dataset.turn) > 0 ? 'next' : 'prev']();
  if ((b = q('[data-tab]'))) { e.preventDefault(); history.replaceState(null, '', '#/menu/' + b.dataset.tab); stack[stack.length - 1] = location.hash; return jump(b.dataset.tab); }
  if ((b = q('[data-all]'))) { const s = b.closest('.sec'), u = $('.listed', s), on = u.hidden; if (on && !u.firstChild) u.innerHTML = shop.in(b.dataset.all).map((i) => `<li><a href="#/drink/${i.id}" data-open="${i.id}"><img src="${img(i, null, 320)}" alt="" width="48" height="65" loading="lazy"><b>${esc(t(i.name))}</b></a><div class="buy">${buy(i)}</div></li>`).join(''); u.hidden = !on; b.setAttribute('aria-expanded', on); return; }
  if ((b = q('[data-by-cup]'))) return day?.turn(Number(b.dataset.byCup));
  if (q('[data-season]')) { season.set(season.snow ? 'day' : 'snow'); return; }
  if ((b = q('[data-go]'))) return document.getElementById(b.dataset.go).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  if (q('[data-lang]')) { const y = scrollY; shop.setLang(shop.lang === 'ar' ? 'en' : 'ar'); return scrollTo(0, y); }
  if (q('[data-nav]')) return navOpen(); if (q('[data-close]')) return nav.close(); if (nav.open && q('#nav a')) nav.close(); if (q('[data-usual]') || q('[data-again]')) return again(); if (q('[data-back]') && stack.length > 1) { e.preventDefault(); return history.back(); }
  if ((b = q('[data-size]'))) { shop.tick(); return shop.resize(Number(b.dataset.k), b.dataset.size); } if ((b = q('[data-ex]'))) { opened.add(b.dataset.ex); const k = b.dataset.f.slice(1); linesDraw(); return $(`[data-f="w${k}"]`)?.focus(); }
  if (q('[data-undo]') && undo) { const l = undo; undo = null; toast.hidden = true; shop.add(l.item, l.size, l.qty, l.note || ''); if (l.who) shop.edit(shop.cart.length - 1, { who: l.who }); if (shown === 'order' && !$('#lines')) draw(true); return; }
  if ((b = q('[data-branch]'))) { shop.me = { branch: b.dataset.branch }; return route.go(shop.count ? 'order' : 'menu'); } if ((b = q('[data-step]'))) return rows[0].toggle($$('[data-step]').indexOf(b));
});
addEventListener('change', (e) => { const x = e.target; if (x.name === 'size') { const i = shop.item($('[data-drink]').dataset.drink); chosen.set(i.id, x.value); return drinkDraw(); } if (x.id === 'note') { const i = shop.item($('[data-drink]').dataset.drink), l = lineOf(i, sizeOf(i)); if (l) shop.edit(l.key, { note: x.value }); return; } if (x.dataset.e) { const l = shop.cart[Number(x.dataset.k)]; opened.add(l.item + l.size); return shop.edit(l.key, { [x.dataset.e]: x.value }); } if (x.name === 'type') { $('.only').hidden = x.value !== 'delivery'; shop.me = { type: x.value }; fee(); } if (x.name === 'branch') shop.me = { branch: x.value }; });
addEventListener('input', (e) => { const x = e.target; if (['name', 'phone', 'address'].includes(x.name)) { shop.me = { [x.name]: x.value }; const f = x.closest('.fld'); f.classList.remove('bad'); $('em', f).textContent = ''; } });
addEventListener('submit', async (e) => { if (!e.target.matches('.pay')) return; e.preventDefault(); const f = e.target, b = $('[type=submit]', f); if (b.disabled) return; const v = Object.fromEntries(new FormData(f)); $$('.fld', f).forEach((x) => { x.classList.remove('bad'); $('em', x).textContent = ''; }); b.disabled = true; try { await shop.place(v); undo = null; toast.hidden = true; opened.clear(); chosen.clear(); route.go('status'); } catch (x) { b.disabled = false; if (x.fields) { let one = null; for (const [k, m] of Object.entries(x.fields)) { const l = $(`[data-n="${k}"]`, f); l.classList.add('bad'); $('em', l).textContent = m; one ??= $('input', l); } one?.focus(); } else say(esc(x.message)); } });
nav.addEventListener('click', (e) => { if (e.target === nav) nav.close(); });

/* ---------- begin ---------- */
await shop.ready; const films = fetch('../shared/making/making.json').then((r) => r.json()).then((j) => { making = j; }, () => {}); if (route.now.page === 'drink') await films;
frame(); shop.on('change', change); shop.on('status', () => { counts(); if (shown === 'status') statusDraw(); }); shop.on('lang', () => { frame(); draw(true); over(); });
/** somebody turns the season: the first page begins again */
season.on((v) => { scrollTo({ top: 0, behavior: 'instant' }); if (location.hash.length > 2) { shown = null; route.go(''); } else { shown = null; draw(); } });
route.on(draw); route.start(); addEventListener('resize', () => walls.forEach((x) => x.s.draw())); Object.assign(window, { shop, route, season, sky }); Object.defineProperty(window, 'day', { get: () => day });
