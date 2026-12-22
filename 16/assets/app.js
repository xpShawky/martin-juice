import { shop } from '../../shared/shop.js'; import { route } from '../../shared/ui/route.js'; import { opening } from '../../shared/ui/opening.js'; import { warm } from '../../shared/ui/swap.js'; import { Row } from '../../shared/ui/reels.js'; import { W } from './words.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], page = $('#page'), head = $('#head'), bar = $('#bar'), nav = $('#nav'), foot = $('#foot'), toast = $('#toast');
const w = (k) => W[shop.lang][k] ?? shop.w(k), t = shop.t, esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const I = (n) => new URL(`./img/${n}.webp`, import.meta.url).href, L = (n) => new URL(`./${n}`, import.meta.url).href, sh = (k, pic) => L(`shadow/${k}_${pic}.webp`), money = (n) => shop.money(n), wide = matchMedia('(min-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)');
const picOf = (i, s) => i.sizes.find((z) => z.id === s)?.pic || i.sizes[0]?.pic || i.pic; let making = null; const posters = { 'mango-1.webp': I('mango-1'), 'mango-blast-1.webp': I('mango-1') };   // their first frame is an empty jug
const ico = { burger: '<svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>', plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', arrow: '<svg viewBox="0 0 24 24" class="turn"><path d="M9 5l7 7-7 7"/></svg>', play: '<svg viewBox="0 0 24 24" class="fill"><path d="M8 5l11 7-11 7z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
  cup: '<svg viewBox="0 0 28 34" class="cupico"><path class="body" d="M5 9.5h18l-2.3 20.2a2 2 0 0 1-2 1.8H9.300a2 2 0 0 1-2-1.800z"/><path d="M3.300 8.500h21.400M15.500 8.500l1.800-7h3.600"/></svg>' };
const liveOrder = () => (['new', 'preparing', 'ready'].includes(shop.last?.status) ? shop.last : null);
const lastLines = () => (shop.last?.cart || []).map((l) => ({ ...l, it: shop.item(l.item), sz: shop.item(l.item)?.sizes.find((z) => z.id === l.size) })).filter((l) => l.sz);
const minis = (list, n) => { const seen = new Set(), a = []; for (const l of list) { const p = picOf(l.it, l.size); if (!seen.has(p)) { seen.add(p); a.push(`<img src="${shop.img(l.it, l.size, 320)}" alt="" width="22" height="30">`); } } return `<span class="minis">${a.slice(0, n).join('')}</span>`; };

/* ---------- the number beside every price: + adds, then it is − n + in the same place, at once ---------- */
const stIn = (n, name, f) => `${n ? `<button data-by="-1" data-f="${f}-" aria-label="${shop.w('less')}: ${name}">${ico.minus}</button><b aria-live="polite">${n}</b>` : ''}<button data-by="1" data-f="${f}+" aria-label="${n ? shop.w('more') : shop.w('add')}: ${name}">${ico.plus}</button>`;
const st = (i) => { const n = shop.of(i.id); return `<span class="st${n ? ' on' : ''}" data-st="${i.id}">${stIn(n, esc(t(i.name)), i.id)}</span>`; };
const price = (i) => (i.sizes.length ? `<span class="price">${money(i.sizes[0].price).replace(/[^\d]+/, (s) => `<i>${s}</i>`)}</span>` : '');
const cupImg = (i, size, { px = 320, sizes = '200px', lazy = true, hand = false } = {}) => { const p = picOf(i, size); return `<img class="sh" src="${sh('soft', p)}" alt="" loading="${lazy ? 'lazy' : 'eager'}"><img class="cup" ${hand ? `data-hand-id="${i.id}"` : ''} src="${shop.img(i, size, px)}" srcset="${shop.img(i, size, 320)} 320w, ${shop.img(i, size, 640)} 640w" sizes="${sizes}" alt="" width="1100" height="1500" loading="${lazy ? 'lazy' : 'eager'}" decoding="async" draggable="false">`; };
const buy = (i) => `<div class="buy">${i.sizes.length ? price(i) + st(i) : `<a class="ask" href="tel:${shop.hotline}">${shop.w('ask')}</a>`}</div>`;
const card = (i, o = {}) => `<article class="card" data-g="${i.group}" data-id="${i.id}"><a class="pic" href="#/drink/${i.id}" data-open="${i.id}" tabindex="-1" aria-hidden="true">${cupImg(i, null, { hand: true, ...o })}</a><h3><a href="#/drink/${i.id}" data-open="${i.id}">${esc(t(i.name))}</a></h3>${buy(i)}</article>`;
const usual = (cls = 'link') => { const l = lastLines(); if (!l.length || shop.count || liveOrder()) return ''; return `<button class="${cls}" data-usual>${shop.w('same')} <span>${money(l.reduce((s, x) => s + x.sz.price * x.qty, 0))}</span></button>`; };

// how high each thing stands in the common frame, so that a row of short cups does not leave a hole above it (measured from the pictures; an unknown one gets the whole frame)
const high = {'b_blend':0.92,'b_carob':0.92,'b_dates':0.92,'b_hibiscus':0.92,'b_sobia':0.92,'b_sobiaberry':0.92,'g_affogato':0.67,'g_cone':0.79,'g_softlotus':0.75,'h_choco':0.91,'h_latte':0.62,'h_marsh':0.75,'L_apple':0.87,'L_carrot':0.86,'L_kiwi':0.86,'L_mango':0.86,'L_mangoboba':0.86,'L_orange':0.86,'L_pink':0.86,'L_strawberry':0.86,'r_apple':0.66,'r_blast':0.75,'r_bobacoffee':0.66,'r_carrot':0.66,'r_chocoberry':0.73,'r_chocopom':0.59,'r_kiwi2':0.66,'r_macchiato':0.67,'r_mango':0.67,'r_mochacoconut':0.74,'r_orange':0.67,'r_shake':0.73,'r_strawberry':0.67}, rise = (list) => (1.5 * Math.max(...list.map((i) => high[picOf(i)] ?? 1)) + .05).toFixed(2);

/* the large card that opens a section: the drink itself in the room of the drink page, the wall in a colour that suits it */
const BEST = { fresh: ['fresh-juices-mango', 'lilac'], shakes: ['iced-coffee-mocha-coconut-shake', ''], coffee: ['iced-coffee-iced-caramel-macchiato', 'taupe'], family: ['ramadan-hibiscus', 'lilac'], gelato: ['coffee-affogato', ''], season: ['s-hot-chocolate', 'night'] };
const bestFirst = (g) => { const a = shop.in(g), i = a.find((x) => x.id === BEST[g]?.[0]); return i ? [i, ...a.filter((x) => x !== i)] : a; };
const best = (i, g, lazy) => { const p = picOf(i), l = lazy ? 'lazy' : 'eager'; return `<article class="card best" data-g="${i.group}" data-id="${i.id}"><a class="pic stage ${BEST[g]?.[1] || ''}" style="--k:${(1.03 / (high[p] ?? 1)).toFixed(3)}" href="#/drink/${i.id}" data-open="${i.id}" tabindex="-1" aria-hidden="true"><span class="room"></span><span class="stand"><img class="day" src="${sh('day', p)}" alt="" loading="${l}"><img class="cup" data-hand-id="${i.id}" src="${shop.img(i, null, 640)}" alt="" width="1100" height="1500" loading="${l}" decoding="async" draggable="false"></span></a><h3><a href="#/drink/${i.id}" data-open="${i.id}">${esc(t(i.name))}</a></h3>${buy(i)}</article>`; };
const arrows = `<button class="round" data-rail="-1">${ico.arrow.replace('turn', 'turn bk')}</button><button class="round" data-rail="1">${ico.arrow}</button>`;

/* ---------- pages ---------- */
const pic = (name, small, alt, { lazy = true, sizes = 'max(100vw,150vh)', big = 1960 } = {}) => `<picture>${small}<img src="${I(name + '-1440')}" srcset="${I(name + '-1440')} 1440w, ${I(`${name}-${big}`)} ${big}w" sizes="${sizes}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></picture>`;
const P = {
  home() {
    const l = shop.lang, live = liveOrder(), order = shop.groups.flatMap((g) => shop.in(g.id)), pom = shop.item('s-choco-pom');
    return `<section class="hero full"><div class="shot">${pic('winter-' + l, `<source media="(max-width:760px)" srcset="${I('winter-p-760')} 760w, ${I('winter-p-1024')} 1024w" sizes="70vh">`, w('heroAlt'), { lazy: false, big: 2000 })}</div>
      <div class="words"><h1><a href="#/drink/s-hot-chocolate" data-open="s-hot-chocolate">${w('heroT')}</a></h1><p>${w('heroP')}</p></div><div class="act"><button class="btn" data-go="pick">${w('start')}</button>${live ? `<a class="link" href="#/status">${shop.w(live.status)}</a>` : usual()}</div></section>
    <section class="pick" id="pick" aria-labelledby="pickT"><div class="wrap row"><h2 id="pickT">${w('pickT')}</h2><span class="tools"><span class="nth" aria-hidden="true"></span>${arrows}<a class="link" href="#/menu">${w('menuAll')}</a></span></div>
      ${tabs('rail')}<div class="rail" tabindex="0" role="group" aria-label="${w('pickT')}">${order.map((i, k) => card(i, { lazy: k > (wide.matches ? 6 : 2), sizes: '(min-width:900px) 260px, 160px' })).join('')}</div></section>
    ${pom ? `<section class="half dark"><div class="film" id="pour"><span class="reel"><picture><source media="(max-width:760px)" srcset="${I('pom-tall-860')}"><img src="${I('pom-wide-1600')}" alt="${w('pomAlt')}" loading="lazy"></picture></span><button class="round" data-film><span class="a">${ico.play}</span><span class="b">${ico.pause}</span></button></div><div class="words"><h2>${esc(t(pom.name))}</h2><p>${w('pomP')}</p><a class="btn" href="#/drink/${pom.id}">${w('pomB')}</a></div></section>` : ''}
    <section class="full juice"><div class="shot">${pic('juice-' + l, `<source media="(max-width:760px)" srcset="${I('juice-p-860')}">`, w('juiAlt'))}</div><div class="words"><h2>${w('juiT')}</h2><p>${w('juiP')}</p><a class="btn" href="#/menu/fresh">${w('juiB')}</a></div></section>
    <section class="full family"><div class="shot">${pic('family', `<source media="(max-width:760px)" srcset="${I('family-p-860')}">`, w('famAlt'), { big: 2400 })}</div><div class="words"><h2>${w('famT')}</h2><p>${w('famP')}</p><a class="btn" href="#/menu/family">${w('famB')}</a></div></section>
    <section class="half branch"><div class="film"><img src="${I('front-1276')}" alt="${w('braAlt')}" loading="lazy"></div><div class="words"><h2>${w('braT')}</h2><ul class="plain">${shop.branches.map((b) => `<li>${esc(t(b.name))}</li>`).join('')}</ul><a class="btn" href="#/branches">${w('braB')}</a></div></section>`;
  },
  // every section is a rail: its best drink first, large, in Martin's room, then the others. On a computer a short section gives the room to the large one, so both edges of the page stay straight
  menu() { return `<div class="rails"><div class="side"><h1 tabindex="-1">${shop.w('menu')}</h1>${tabs('menu')}</div>${shop.groups.map((g, n) => { const a = bestFirst(g.id), name = esc(t(g.name)); return a.length ? `<section id="g-${g.id}" data-sec="${g.id}"><div class="row"><h2>${name}</h2><span class="tools"><span class="nth" aria-hidden="true"></span>${arrows}<a class="link" href="#/menu/${g.id}/all" aria-label="${esc(w('ofSec')(t(g.name)))}">${w('secAll')}</a></span></div><div class="rail" tabindex="0" role="group" aria-label="${name}">${a.map((i, k) => (k ? card(i, { lazy: n > 0, sizes: '(min-width:900px) 17vw, 158px' }) : best(i, g.id, n > 0))).join('')}</div></section>` : ''; }).join('')}</div>`; },
  all(id) { const g = shop.groups.find((x) => x.id === id) || shop.groups[0], a = shop.in(g.id); return `<div class="menu"><aside class="side">${tabs('all', g.id)}</aside><div class="lists"><section><div class="row"><h1 tabindex="-1">${esc(t(g.name))}</h1><a class="link" href="#/menu/${g.id}">${w('menuAll')}</a></div><div class="grid" style="--h:${rise(a)}">${a.map((i, k) => card(i, { lazy: k > 5, sizes: '(min-width:900px) 17vw, 160px' })).join('')}</div></section></div></div>`; },
  drink(id) {
    const i = shop.item(id); if (!i) return P.menu(); const z = sizeOf(i), m = Object.values(making || {}).find((x) => x.items?.includes(id)), steps = (m?.steps || []).slice(0, id === 'milk-shake-banana-salted-caramel' ? 4 : 9);
    const s = shop.suggest()?.item, near = shop.in(i.group).filter((x) => x.id !== id), rest = shop.items.filter((x) => x.group !== i.group && x.sizes.length), beside = [...new Set([...(s && s.id !== id ? [s] : []), ...near, ...rest])].slice(0, 5);
    return `<div class="drink" data-drink="${id}"><div class="stage"><div class="room"></div><div class="stand" data-hand><img class="day" src="${sh('day', picOf(i, z?.id))}" alt=""><div class="big" data-swap><img src="${shop.img(i, z?.id, 640)}" srcset="${shop.srcset(i, z?.id)}" sizes="(min-width:900px) 48vh, 60vw" alt="${esc(t(i.name))}" draggable="false"></div></div><a class="back round" href="#/menu/${i.group}" data-back aria-label="${shop.w('back')}">${ico.arrow.replace('turn', 'turn bk')}</a></div>
      <div class="panel${i.sizes.length > 1 ? '' : ' one'}"><p class="grp"><a href="#/menu/${i.group}">${esc(t(shop.groups.find((g) => g.id === i.group)?.name))}</a></p><div class="nm"><h1 tabindex="-1">${esc(t(i.name))}</h1>${shop.lang === 'ar' && i.name.en ? `<span class="brush" lang="en" dir="ltr" aria-hidden="true">${esc(i.name.en)}</span>` : ''}</div>
      ${i.sizes.length ? `<p class="cost" aria-live="polite">${money(z.price)}</p>${i.sizes.length > 1 ? `<fieldset class="sizes"><legend>${w('sizeQ')}</legend>${i.sizes.map((x) => `<label><input type="radio" name="size" value="${x.id}" ${x.id === z.id ? 'checked' : ''}><span>${esc(t(x.label))} <b>${x.price}</b><i data-n="${x.id}" hidden></i></span></label>`).join('')}</fieldset>` : ''}<div class="put"></div><label class="note"><span>${w('noteQ')}</span><input id="note" maxlength="60" placeholder="${esc(w('notePh'))}" autocomplete="off" enterkeyhint="done"></label>` : `<p class="lead">${w('askT')}</p><a class="btn wide" href="tel:${shop.hotline}">${shop.w('ask')}</a>`}</div></div>
      ${steps.length ? `<section class="how"><h2>${w('how')}</h2><ol class="steps n${steps.length}">${steps.map((x, n) => `<li><button data-step="${x.film}" aria-label="${w('play')}: ${esc(t(x))}"><img src="${posters[x.poster] || '../shared/making/' + x.poster}" alt="" loading="lazy"><span class="pl">${ico.play}</span></button><span>${steps.length > 1 ? `<b>${n + 1}</b> ` : ''}${esc(t(x))}</span></li>`).join('')}</ol></section>` : ''}
      <section class="beside"><h2>${w('beside')}</h2><div class="grid five" style="--h:${rise(beside)}">${beside.map((x) => card(x, { sizes: '(min-width:900px) 17vw, 160px' })).join('')}</div></section>`;
  },
  order() {
    if (!shop.count) return empty(); const me = shop.me, f = me.type === 'delivery';
    return `<div class="order"><section class="lines"><h1 tabindex="-1">${shop.w('basket')}</h1><div id="lines"></div><a class="link more" href="#/menu">${w('addMore')}</a></section>
      <form class="pay" novalidate><h2>${w('details')}</h2><div class="sizes two"><label><input type="radio" name="type" value="pickup" ${f ? '' : 'checked'}><span>${shop.w('pickup')}</span></label><label><input type="radio" name="type" value="delivery" ${f ? 'checked' : ''}><span>${shop.w('delivery')}</span></label></div>
      <label class="fld"><span>${shop.w('branch')}</span><select name="branch">${shop.branches.map((b) => `<option value="${b.id}" ${b.id === me.branch ? 'selected' : ''}>${esc(t(b.name))}</option>`).join('')}</select></label>
      ${field('name', shop.w('name'), me.name, 'autocomplete="name" enterkeyhint="next"')}${field('phone', shop.w('phone'), me.phone, `type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="${w('phonePh')}"`)}<div class="only" ${f ? '' : 'hidden'}>${field('address', shop.w('address'), me.address, `autocomplete="street-address" placeholder="${esc(w('addrPh'))}"`)}</div>${field('notes', shop.w('note'), '', 'maxlength="120"')}
      <div class="sum"><p class="tot"><span>${shop.w('total')}</span><b id="total"></b></p><p class="small" id="fee"></p><button class="btn wide" type="submit">${shop.w('place')}</button></div></form></div>`;
  },
  status() {
    const o = shop.last; if (!o) return empty(w('noOrder')); const l = lastLines(), b = shop.branches.find((x) => x.id === o.branch), off = !shop.steps.includes(o.status);
    const cups = l.flatMap((x) => Array.from({ length: x.qty }, (_, n) => ({ ...x, n }))).sort((a, b) => a.n - b.n).slice(0, wide.matches ? 8 : 5);   // one of each first, then the second ones
    return `<div class="status"><div class="stage" style="--n:${Math.max(cups.length, 2)}"><div class="room"></div><div class="round-up">${cups.map((x) => `<span class="stand"><img class="day" src="${sh('day', picOf(x.it, x.size))}" alt=""><img class="cup" src="${shop.img(x.it, x.size, 640)}" alt="${esc(t(x.it.name))}"></span>`).join('')}</div></div>
      <div class="panel"><h1 tabindex="-1" id="stT">${shop.w(o.status)}</h1>${off ? '' : `<ol class="track">${['new', 'preparing', 'ready'].map((s) => `<li data-s="${s}">${shop.w(s)}</li>`).join('')}</ol>`}
      <dl><div><dt>${w('code')}</dt><dd class="code" dir="ltr">${esc(o.code)}</dd></div><div><dt>${shop.w('total')}</dt><dd>${money(o.total)}</dd></div>${b ? `<div class="w"><dt>${w('from')}</dt><dd>${esc(t(b.name))}</dd></div>` : ''}<div class="w"><dt>${w('cups')}</dt><dd>${l.map((x) => `${x.qty} × ${esc(t(x.it.name))}${x.sz.label && t(x.sz.label) ? ` ${esc(t(x.sz.label))}` : ''}`).join('<br>')}</dd></div></dl>
      ${shop.demo ? `<p class="small">${shop.w('demo')}</p>` : ''}<div class="act"><a class="link" href="tel:${shop.hotline}">${w('call')}</a><button class="link" data-again>${shop.w('again')}</button></div></div></div>`;
  },
  branches() { return `<div class="places"><div class="film"><img src="${I('front-1276')}" alt="${w('braAlt')}"></div><div class="body"><h1 tabindex="-1">${w('branchT')}</h1><ul>${shop.branches.map((b) => `<li><h2>${esc(t(b.name))}</h2><p>${t(b.address) ? esc(t(b.address)) : w('noAddr')}</p><p class="do"><button class="link" data-branch="${b.id}">${w('here')}</button>${t(b.address) ? `<a class="link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Martin Juice ' + b.name.en + ' ' + b.address.en)}">${w('map')}</a>` : ''}</p></li>`).join('')}</ul><a class="btn" href="tel:${shop.hotline}">${w('call')}</a></div></div>`; },
  about() { return `<section class="full cof"><div class="shot">${pic('coffee-' + shop.lang, '', '', { lazy: false, big: 1440 }).replace(/, [^,]*1440w"/, '"')}</div><div class="words"><h1 tabindex="-1">${w('aboutT')}</h1><p>${w('aboutP')}</p></div></section><figure class="quote"><blockquote>${w('quote')}</blockquote><figcaption>${w('quoteBy')}</figcaption></figure>
      <section class="inside"><h2>${w('place')}</h2><div class="three">${[2, 3, 7].map((n) => { const s = making?.place?.steps[n - 1]; return `<figure><img src="../shared/making/place-${n}.webp" alt="" loading="lazy"><figcaption>${esc(t(s || ''))}</figcaption></figure>`; }).join('')}</div><a class="btn" href="#/branches">${w('braB')}</a></section>`; },
  help() { return `<div class="help"><h1 tabindex="-1">${w('helpT')}</h1><div>${w('faq').map(([a, b]) => `<details><summary>${a}<i>${ico.plus}</i></summary><p>${b}</p></details>`).join('')}<a class="btn" href="tel:${shop.hotline}">${w('call')}</a></div></div>`; } };
const field = (n, label, v, more = '') => `<label class="fld" data-n="${n}"><span>${label}</span><input name="${n}" value="${esc(v)}" ${more}><em role="alert"></em></label>`;
const empty = (h = shop.w('empty')) => `<div class="empty"><h1 tabindex="-1">${h}</h1><p>${w('emptyP')}</p><div class="act"><a class="btn" href="#/menu">${shop.w('menu')}</a>${usual()}</div></div>`;
const tabs = (k, on = '') => `<nav class="tabs" data-tabs="${k}" aria-label="${shop.w('menu')}">${shop.groups.filter((g) => shop.in(g.id).length).map((g, n) => `<a href="#/menu/${g.id}${k === 'all' ? '/all' : ''}" data-tab="${g.id}" ${(on ? g.id === on : !n) ? 'aria-current="true"' : ''}>${esc(t(g.name))}</a>`).join('')}</nav>`;
const mark = (box, id) => { for (const a of $$('[data-tab]', box)) { const on = a.dataset.tab === id; if (on === a.hasAttribute('aria-current')) continue; a.toggleAttribute('aria-current', on); if (on) { a.setAttribute('aria-current', 'true'); if (box.scrollWidth > box.clientWidth) { const r = a.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollBy({ left: r.left + r.width / 2 - b.left - b.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); } } } };

/* ---------- the frame: header, footer, bar, burger ---------- */
const links = () => [['menu', shop.w('menu')], ['branches', shop.w('branches')], ['about', w('about')], ['help', w('help')]];
function frame() {
  $('.skip').textContent = w('skip'); document.title = w('site');
  head.innerHTML = `<button class="bur" data-nav aria-label="${w('open')}">${ico.burger}</button><a class="logo" href="#/" aria-label="${w('site')}"><img class="p" src="${L('logo.svg')}" alt="" width="118" height="42"><img class="wh" src="${L('logo-w.svg')}" alt="" width="118" height="42"></a><nav aria-label="${w('site')}">${links().map(([h, n]) => `<a href="#/${h}" data-l="${h}">${n}</a>`).join('')}</nav><button class="lang" data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${w('other')}</button><a class="tel" href="tel:${shop.hotline}" dir="ltr">${shop.hotline}</a><a class="ord" href="#/order"></a>`;
  foot.innerHTML = `<div class="wrap"><div><img src="${L('logo-w.svg')}" alt="${w('site')}" width="168" height="60" loading="lazy"><p>${w('foot')}</p></div><nav>${links().map(([h, n]) => `<a href="#/${h}">${n}</a>`).join('')}</nav><nav><a href="tel:${shop.hotline}">${w('call')}</a><a href="https://www.instagram.com/martinjuice.eg" target="_blank" rel="noopener" lang="en">Instagram</a><a href="https://www.facebook.com/martinjuice.eg" target="_blank" rel="noopener" lang="en">Facebook</a><button data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${w('other')}</button></nav></div>`;
}
function navOpen() {
  const live = liveOrder(), l = lastLines(), u = l.length && !live;
  nav.setAttribute('aria-label', shop.w('menu')); nav.innerHTML = `<div class="top"><button data-close aria-label="${shop.w('close')}">${ico.x}</button><img src="${L('logo-w.svg')}" alt="" width="118" height="42"><button class="lang" data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${w('other')}</button></div><ul>${links().map(([h, n]) => `<li><a href="#/${h}">${n}</a></li>`).join('')}</ul>
    <div class="low">${live ? `<a class="us" href="#/status">${minis(l, 4)}<span>${shop.w(live.status)}</span><b dir="ltr">${esc(live.code)}</b></a>` : u ? `<button class="us" data-usual>${minis(l, 4)}<span>${shop.w('same')}</span><b>${money(l.reduce((s, x) => s + x.sz.price * x.qty, 0))}</b></button>` : ''}<a class="us" href="tel:${shop.hotline}"><span>${w('call')}</span></a></div><div class="cof"><img src="${I('coffee-' + shop.lang + '-1440')}" alt=""></div>`;
  nav.showModal();
}
function counts() {
  const n = shop.count, live = liveOrder(), o = $('.ord', head), r = route.now.page;
  o.href = !n && live ? '#/status' : '#/order'; o.classList.toggle('on', n > 0); o.setAttribute('aria-label', n ? `${w('order')}: ${shop.drinks(n)}, ${money(shop.total)}` : w('order'));
  o.innerHTML = n ? `<span class="only-p">${ico.cup}<b>${n}</b></span><span class="only-d">${minis(shop.cart, 3)}<b>${n}</b><span>${money(shop.total)}</span></span>` : `<span class="only-p">${ico.cup}</span><span class="only-d">${ico.cup}<span>${live ? shop.w(live.status) : w('order')}</span></span>`;
  const show = n > 0 && ['home', 'menu', 'drink', 'about', 'branches', 'help'].includes(r); bar.hidden = !show; document.body.classList.toggle('has-bar', show); if (show) bar.innerHTML = `<a href="#/order" data-f="bar">${minis(shop.cart, 4)}<span class="tx"><b>${shop.drinks(n)}</b><span>${money(shop.total)}</span></span><span class="go">${w('seeOrder')}</span></a>`;
}

/* ---------- one drink ---------- */
const chosen = new Map(), sizeOf = (i) => i.sizes.find((z) => z.id === chosen.get(i.id)) || i.sizes.find((z) => shop.of(i.id, z.id)) || i.sizes[0];
const lineOf = (i, z) => shop.cart.findLast((l) => l.item === i.id && l.size === z.id);
function drinkDraw(first) {
  const d = $('[data-drink]'); if (!d) return; const i = shop.item(d.dataset.drink); if (!i?.sizes.length) return; const z = sizeOf(i), n = shop.of(i.id, z.id), name = esc(t(i.name));
  for (const b of $$('[data-n]', d)) { const k = shop.of(i.id, b.dataset.n); b.hidden = !k; b.textContent = k || ''; }
  $('.cost', d).textContent = money(z.price); const same = i.sizes.length > 1 && i.sizes.every((x) => x.pic === z.pic); $('.stand', d).style.setProperty('--s', same && z !== i.sizes.at(-1) ? .89 : 1);
  $('.put', d).innerHTML = n ? `<span class="st big on" data-put>${stIn(n, name, 'put')}</span>` : `<button class="btn wide" data-put data-by="1" data-f="put+">${w('put')}</button>`;
  const note = $('#note', d); if (first || document.activeElement !== note) { const l = lineOf(i, z); if (l) note.value = l.note || ''; }
  if (!first) { const s = $('.day', d), u = sh('day', picOf(i, z.id)); if (s.src !== u) s.src = u; grow($('.big', d), i, z); }
  if (first) for (const x of i.sizes) if (x !== z) warm(bigPic(i, x));
}
// one cup that becomes the other size from its foot up: both pictures keep the same height on the way, so the eye sees one cup, for 0.2 s; a newer choice wins
const bigPic = (i, z) => shop.img(i, z.id, wide.matches ? 1100 : 640); let turn = 0;
async function grow(box, i, z) {
  const my = ++turn, old = $$('img', box), was = old.at(-1), to = bigPic(i, z); if (was.dataset.pic === z.pic || (!was.dataset.pic && was.currentSrc.includes(`/${z.pic}-`))) return; const n = new Image(); n.src = to; n.alt = t(i.name); n.draggable = false; n.dataset.pic = z.pic; try { await n.decode(); } catch {} if (my !== turn) return;
  const pic0 = was.dataset.pic || was.currentSrc.match(/([^/]+)-\d+\.webp/)?.[1], r = (high[pic0] ?? 1) / (high[z.pic] ?? 1); box.append(n); old.slice(0, -1).forEach((o) => o.remove()); if (still.matches) return was.remove();
  const o = { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }; n.animate([{ transform: `scale(${r})` }, { transform: 'none' }], o); n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90 }); const f = was.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, offset: .55 }, { transform: `scale(${1 / r})`, opacity: 0 }], { ...o, fill: 'forwards' }); f.finished.then(() => was.remove(), () => {});
}
function put(by) { const i = shop.item($('[data-drink]').dataset.drink), z = sizeOf(i), note = $('#note').value.trim(); chosen.set(i.id, z.id); if (by > 0 && note) shop.add(i.id, z.id, 1, note); else shop.step(i.id, z.id, by); }

/* ---------- the order ---------- */
const sw = (l) => (l.it.sizes.length > 1 ? `<span class="sizes mini" role="group" aria-label="${shop.w('size')}">${l.it.sizes.map((z) => `<button data-size="${z.id}" data-k="${l.key}" data-f="z${l.key}${z.id}" aria-pressed="${z.id === l.size}">${esc(t(z.label))}</button>`).join('')}</span>` : ''); const opened = new Set();
function linesDraw() {
  const box = $('#lines'); if (!box) return; if (!shop.count) return draw(true);
  box.innerHTML = shop.cart.map((l) => { const name = esc(t(l.it.name)), op = l.note || l.who || opened.has(l.item + l.size); return `<article class="line"><a class="pic" href="#/drink/${l.item}" data-open="${l.item}" tabindex="-1" aria-hidden="true">${cupImg(l.it, l.size, { sizes: '96px', lazy: false })}</a><div><h2>${name}</h2>${sw(l)}${op ? `<div class="ex"><input data-e="who" data-k="${l.key}" data-f="w${l.key}" value="${esc(l.who)}" placeholder="${esc(w('whoPh'))}" aria-label="${shop.w('who')} ${name}" maxlength="60"><input data-e="note" data-k="${l.key}" data-f="n${l.key}" value="${esc(l.note)}" placeholder="${esc(w('notePh'))}" aria-label="${w('noteQ')} ${name}" maxlength="60"></div>` : `<button class="tiny" data-ex="${l.item + l.size}" data-f="x${l.key}">${w('lineMore')}</button>`}</div><div class="end"><b>${money(l.sum)}</b><span class="st on" data-line="${l.key}">${stIn(l.qty, name, 'l' + l.key)}</span></div></article>`; }).join('');
  $('#total').textContent = money(shop.total); fee();
}
const fee = () => { const f = $('.pay'); if (f) $('#fee').textContent = f.type.value === 'delivery' ? shop.w('fee') : shop.w('cash'); };
let undo = null, tt = 0; function lineQty(key, n) { const l = shop.cart[key]; if (!l) return; if (n < 1) { undo = { ...l }; say(`${w('gone')(esc(t(l.it.name)))} <button data-undo>${w('undo')}</button>`); } shop.qty(key, n); }
function say(html) { toast.innerHTML = html; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; undo = null; }, 6000); }

/* ---------- status ---------- */
function statusDraw() { const o = shop.last, h = $('#stT'); if (!o || !h) return; h.textContent = shop.w(o.status); const at = ['new', 'preparing', 'ready'].indexOf(o.status === 'done' ? 'ready' : o.status); $$('.track li').forEach((x, k) => { x.classList.toggle('on', k <= at); x.toggleAttribute('aria-current', k === at); }); }

/* ---------- drawing ---------- */
const keep = (f) => { const k = document.activeElement?.dataset?.f; f(); if (k) { const e = $(`[data-f="${CSS.escape(k)}"]`) || $(`[data-f="${CSS.escape(k.slice(0, -1) + '+')}"]`); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); } };
function change() { keep(() => { counts(); for (const e of $$('[data-st]')) { const i = shop.item(e.dataset.st), n = shop.of(i.id), was = Number($('b', e)?.textContent || 0); if (n === was) continue; if (n && was) $('b', e).textContent = n; else { e.classList.toggle('on', n > 0); e.innerHTML = stIn(n, esc(t(i.name)), i.id); } } const r = route.now.page; if (r === 'drink') drinkDraw(); if (r === 'order') linesDraw(); }); }
const at = new Map(), stack = []; history.scrollRestoration = 'manual'; let shown = null;
function draw(stay) {
  const r = route.now, key = location.hash || '#/', name = r.page === 'menu' && /^#\/menu\/[^/]+\/all$/.test(key) ? 'all' : !P[r.page] ? 'home' : r.page === 'drink' && !shop.item(r.id) ? 'menu' : r.page; if (nav.open) nav.close();
  if (stay !== true && name === 'menu' && shown === 'menu' && $('.rails')) { jump(r.id || shop.groups[0].id); stack.push(key); return; }
  const back = stay !== true && stack.length > 1 && stack.at(-2) === key; if (back) stack.pop(); else if (stay !== true && stack.at(-1) !== key) stack.push(key);
  rows.forEach((x) => x.end()); rows = [];
  shown = name; document.body.dataset.page = name; page.innerHTML = P[name](r.id); foot.hidden = name === 'order' && shop.count > 0; counts();
  $$('[data-l]', head).forEach((a) => a.toggleAttribute('aria-current', a.dataset.l === (name === 'all' ? 'menu' : name))); const h = $('h1', page); document.title = name === 'home' ? w('site') : `${h?.textContent || ''} | ${w('site')}`;
  if (name === 'home') home(); if (name === 'menu') menu(r.id, back); if (name === 'all') { const b = $('[data-tabs=all]'), r = $('[aria-current]', b).getBoundingClientRect(), o = b.getBoundingClientRect(); b.scrollLeft += r.left + r.width / 2 - o.left - o.width / 2; } if (name === 'drink') { drinkDraw(true); reel($('.steps'), $$('[data-step]'), (el) => '../shared/making/' + el.dataset.step); } if (name === 'order') linesDraw(); if (name === 'status') statusDraw();
  if (stay === true) return; if (back) scrollTo(0, at.get(key) || 0); else if (!(name === 'menu' && r.id)) scrollTo(0, 0); over(); if (stack.length > 1) h?.focus({ preventScroll: true });
}
addEventListener('scroll', () => { at.set(location.hash || '#/', scrollY); over(); }, { passive: true });
const over = () => head.classList.toggle('over', (shown === 'home' || shown === 'about') && scrollY < 40);
/* films run by themselves, one after the other, while they stand in the middle of the screen; a press jumps to a step or stops the running one.
   On the phone the strip moves along with the running step, never the page. */
let rows = [];
function reel(box, els, src) {
  if (!box) return; const along = (k) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = els[k].getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); };
  const row = new Row(box, els.map((el) => ({ el, src: src(el) })), { change: along }); rows.push(row); return row;
}
const filmName = (row) => $('[data-film]').setAttribute('aria-label', w(row.held ? 'play' : 'pause'));
function home() {
  const box = $('[data-tabs=rail]'); shelf($('#pick'), (c) => mark(box, c.dataset.g));
  const film = reel($('#pour'), $$('#pour .reel'), () => L(matchMedia('(max-width:760px)').matches ? 'pom-tall.mp4' : 'pom-wide.mp4')); if (film) filmName(film);
}
/* a rail in its section: the counter, the arrows (only when there is more than the screen holds), and the pictures of the whole rail ready before a finger can reach them */
function shelf(sec, first) {
  const rail = $('.rail', sec), cards = $$('.card', rail), nth = $('.nth', sec), [bk, on] = $$('[data-rail]', sec); let q = 0;
  const near = () => { q = 0; const b = rail.getBoundingClientRect(), rtl = shop.dir === 'rtl', pad = parseFloat(getComputedStyle(rail).scrollPaddingInlineStart) || 0, x = Math.abs(rail.scrollLeft), end = x + rail.clientWidth >= rail.scrollWidth - 4; let k = cards.findIndex((c) => { const r = c.getBoundingClientRect(); return rtl ? r.right <= b.right - pad + r.width / 2 : r.left >= b.left + pad - r.width / 2; }); const last = cards.findLastIndex((c) => { const r = c.getBoundingClientRect(), half = first ? r.width / 2 : r.width - 4; return r.left < b.right - half && r.right > b.left + half; }); if (k < 0) k = 0; first?.(end ? cards.at(-1) : cards[k]); nth.textContent = `${(end ? cards.length : last + 1)} / ${cards.length}`; sec.toggleAttribute('data-more', rail.scrollWidth > rail.clientWidth + 8); if (!first) { bk.disabled = x < 4; on.disabled = end; } };
  bk.setAttribute('aria-label', w('prev')); on.setAttribute('aria-label', w('next')); rail.addEventListener('scroll', () => { q ||= requestAnimationFrame(near); }, { passive: true }); near(); hold(rail); const ro = new ResizeObserver(() => { rail.isConnected ? near() : ro.disconnect(); }); ro.observe(rail);
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); for (const i of $$('img', rail)) { i.loading = 'eager'; i.decode().catch(() => {}); } }, { rootMargin: '500px 0px' }); io.observe(sec); return near;
}
// the shelf scrolls as the phone itself scrolls (1:1, thrown, caught); a mouse can hold and throw it too
function hold(el) { let x = 0, s = 0, id = null, moved = 0, v = 0, lt = 0, lx = 0; el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button || e.target.closest('button')) return; id = e.pointerId; x = lx = e.clientX; s = el.scrollLeft; moved = 0; v = 0; lt = e.timeStamp; }); el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; moved = Math.max(moved, Math.abs(e.clientX - x)); if (moved < 5) return; if (!el.hasPointerCapture(id)) { el.setPointerCapture(id); el.classList.add('held'); } const dt = e.timeStamp - lt; if (dt > 0) v = .6 * v + .4 * ((e.clientX - lx) / dt); lt = e.timeStamp; lx = e.clientX; el.scrollLeft = s - (e.clientX - x); }); const up = (e) => { if (e.pointerId !== id) return; id = null; if (el.classList.contains('held')) { el.classList.remove('held'); if (e.timeStamp - lt < 60) el.scrollBy({ left: Math.max(-1, Math.min(1, (-v * 320) / (el.clientWidth * .8))) * el.clientWidth * .8, behavior: 'smooth' }); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true); el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k && e.target === el) { e.preventDefault(); el.scrollBy({ left: k * $('.card', el).offsetWidth, behavior: 'smooth' }); } }); }
let spy = null, quiet = 0; const left = new Map();   // how far each rail was turned: back from a drink finds it there
function menu(id, back) { spy?.disconnect(); const box = $('[data-tabs=menu]'), secs = $$('[data-sec]'); for (const s of secs) { const r = $('.rail', s), g = s.dataset.sec; const near = shelf(s); if (back && left.get(g)) { r.style.scrollSnapType = 'none'; r.scrollLeft = left.get(g) * (shop.dir === 'rtl' ? -1 : 1); r.style.scrollSnapType = ''; near(); } else left.delete(g); r.addEventListener('scroll', () => left.set(g, Math.abs(r.scrollLeft)), { passive: true }); }
  const f = () => { if (performance.now() < quiet) return; const y = innerHeight * .4; let k = secs.findLastIndex((s) => s.getBoundingClientRect().top < y); if (innerHeight + scrollY > page.offsetTop + page.offsetHeight - 8) k = secs.length - 1; mark(box, (secs[k] || secs[0]).dataset.sec); }; spy = { disconnect: () => removeEventListener('scroll', f) }; addEventListener('scroll', f, { passive: true }); if (id && !back) jump(id, true); }
function jump(id, now) { const s = document.getElementById('g-' + id); if (!s) return; quiet = performance.now() + (now ? 100 : 700); mark($('[data-tabs=menu]'), id); const y = id === shop.groups[0].id ? 0 : s.getBoundingClientRect().top + scrollY - head.offsetHeight - $('.rails .side').offsetHeight; scrollTo({ top: y, behavior: now || still.matches ? 'auto' : 'smooth' }); }
function railTo(id) { const rail = $('#pick .rail'), c = $(`[data-g="${id}"]`, rail), r = c.getBoundingClientRect(), b = rail.getBoundingClientRect(), pad = parseFloat(getComputedStyle(rail).scrollPaddingInlineStart) || 0; rail.scrollBy({ left: shop.dir === 'rtl' ? r.right - b.right + pad : r.left - b.left - pad, behavior: still.matches ? 'auto' : 'smooth' }); }

/* ---------- hands ---------- */
const again = () => { if (shop.repeat()) { shop.tick(); route.go('order'); } };
addEventListener('click', (e) => {
  const q = (s) => e.target.closest?.(s); let b;
  if ((b = q('[data-by]'))) { const by = Number(b.dataset.by), box = b.parentElement; shop.tick(); if (q('[data-put]')) return put(by); if (box.dataset.line) { const k = Number(box.dataset.line); return lineQty(k, shop.cart[k].qty + by); } const i = shop.item(box.dataset.st), z = shop.cart.findLast((l) => l.item === i.id)?.size; return void shop.step(i.id, by < 0 && z ? z : i.sizes[0].id, by); }
  if ((b = q('[data-open]')) && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); const c = b.closest('.card,.line'); return route.go('drink/' + b.dataset.open, c ? $('.cup', c) : null); }
  if ((b = q('[data-tab]')) && b.closest('[data-tabs=rail]')) { e.preventDefault(); return railTo(b.dataset.tab); }
  if ((b = q('[data-tab]'))) { e.preventDefault(); history.replaceState(null, '', b.getAttribute('href')); stack[stack.length - 1] = location.hash; if (shown !== 'all') return jump(b.dataset.tab); draw(true); return scrollTo(0, 0); }
  if ((b = q('[data-rail]'))) { const r = $('.rail', b.closest('section')); return r.scrollBy({ left: Number(b.dataset.rail) * (shop.dir === 'rtl' ? -1 : 1) * Math.round(r.clientWidth * .72), behavior: still.matches ? 'auto' : 'smooth' }); }
  if ((b = q('[data-go]'))) return document.getElementById(b.dataset.go).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  if (q('[data-lang]')) { const y = scrollY; shop.setLang(shop.lang === 'ar' ? 'en' : 'ar'); return scrollTo(0, y); }
  if (q('[data-nav]')) return navOpen(); if (q('[data-close]')) return nav.close(); if (nav.open && q('#nav a') ) nav.close();
  if (q('[data-usual]') || q('[data-again]')) return again();
  if (q('[data-back]') && stack.length > 1) { e.preventDefault(); return history.back(); }
  if ((b = q('[data-size]'))) { shop.tick(); return shop.resize(Number(b.dataset.k), b.dataset.size); }
  if ((b = q('[data-ex]'))) { opened.add(b.dataset.ex); const k = b.dataset.f.slice(1); linesDraw(); return $(`[data-f="w${k}"]`)?.focus(); }
  if (q('[data-undo]') && undo) { const l = undo; undo = null; toast.hidden = true; shop.add(l.item, l.size, l.qty, l.note || ''); if (l.who) shop.edit(shop.cart.length - 1, { who: l.who }); if (route.now.page === 'order' && !$('#lines')) draw(true); return; }
  if ((b = q('[data-branch]'))) { shop.me = { branch: b.dataset.branch }; return route.go(shop.count ? 'order' : 'menu'); }
  if (q('[data-film]')) { rows[0].toggle(0); return filmName(rows[0]); }
  if ((b = q('[data-step]'))) return rows[0].toggle($$('[data-step]').indexOf(b));
});
addEventListener('change', (e) => { const x = e.target; if (x.name === 'size') { const i = shop.item($('[data-drink]').dataset.drink); chosen.set(i.id, x.value); return drinkDraw(); }
  if (x.id === 'note') { const i = shop.item($('[data-drink]').dataset.drink), l = lineOf(i, sizeOf(i)); if (l) shop.edit(l.key, { note: x.value }); return; }
  if (x.dataset.e) { const l = shop.cart[Number(x.dataset.k)]; opened.add(l.item + l.size); return shop.edit(l.key, { [x.dataset.e]: x.value }); }
  if (x.name === 'type') { $('.only').hidden = x.value !== 'delivery'; shop.me = { type: x.value }; fee(); } if (x.name === 'branch') shop.me = { branch: x.value }; });
addEventListener('input', (e) => { const x = e.target; if (['name', 'phone', 'address'].includes(x.name)) { shop.me = { [x.name]: x.value }; const f = x.closest('.fld'); f.classList.remove('bad'); $('em', f).textContent = ''; } });
addEventListener('submit', async (e) => { if (!e.target.matches('.pay')) return; e.preventDefault(); const f = e.target, b = $('[type=submit]', f); if (b.disabled) return; const v = Object.fromEntries(new FormData(f)); $$('.fld', f).forEach((x) => { x.classList.remove('bad'); const m = $('em', x); if (m) m.textContent = ''; });
  b.disabled = true; try { await shop.place(v); undo = null; toast.hidden = true; opened.clear(); chosen.clear(); route.go('status'); } catch (x) { b.disabled = false; if (x.fields) { let first = null; for (const [k, m] of Object.entries(x.fields)) { const l = $(`[data-n="${k}"]`, f); l.classList.add('bad'); $('em', l).textContent = m; first ??= $('input', l); } first?.focus(); } else say(esc(x.message)); } });
nav.addEventListener('click', (e) => { if (e.target === nav) nav.close(); });

/* ---------- begin ---------- */
await shop.ready; const films = fetch('../shared/making/making.json').then((r) => r.json()).then((j) => { making = j; }, () => {}); if (['drink', 'about'].includes(route.now.page)) await films;
frame(); shop.on('change', change); shop.on('status', () => { counts(); if (route.now.page === 'status') statusDraw(); }); shop.on('lang', () => { frame(); draw(true); over(); });
route.on(draw); const first = !location.hash || location.hash === '#/';
if (first) document.body.classList.add('wait'); route.start();
const shot = first && $('.hero img'); const late = performance.now() > 420;   // on a slow line the page has shown the name already, so it stays its full time and never flashes
await opening($('#open'), { always: late, need: shot ? [shot.decode().catch(() => {}), warm(L('logo-w.svg'))] : [] }); if (first) { document.body.classList.replace('wait', 'settle'); }
Object.assign(window, { shop, route });
