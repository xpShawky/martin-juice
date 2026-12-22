import { shop } from '../../shared/shop.js'; import { route } from '../../shared/ui/route.js'; import { opening } from '../../shared/ui/opening.js'; import { T } from './words.js';
import { $, $$, I, bump, cup, draft, esc, money, nav, pressFilm, runFilms, sync } from './parts.js';
import { home, ink, light } from './home.js'; import { branches, drink, drinkSync, lost, pick, setDraft } from './pages.js'; import { menu, toGroup } from './menu.js';
import { leave, order, orderClick, orderInput, orderSync, setBranch, status, statusSync, submit } from './order.js';
const v = $('#view'), head = $('#head'), bar = $('#bar'), sheet = $('#sheet'); let page = '', at = {}, key = ''; history.scrollRestoration = 'manual';
const parts = (r) => { const [id = '', sub = ''] = r.id ? decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').slice(1) : []; return { id, sub }; };

/* ---- header: on the phone burger, logo, order; on a computer everything has room ---- */
const logo = () => `<a class="logo" href="#/" aria-label="${esc(T('home'))}"><i class="sym"></i><i class="wm"></i></a>`;
const drawHead = () => { head.innerHTML = `<button type="button" class="ic burger" data-sheet aria-label="${esc(T('open'))}" aria-haspopup="dialog">${I.burger}</button>${logo()}<nav aria-label="${esc(T('nav'))}"><a href="#/menu" data-p="menu">${esc(shop.w('menu'))}</a><a href="#/branches" data-p="branches">${esc(shop.w('branches'))}</a>${shop.last ? `<a href="#/status" data-p="status">${esc(T('usualP'))}</a>` : ''}</nav><div class="h-end"><a class="tel" href="tel:${shop.hotline}" dir="ltr">${shop.hotline}</a><button type="button" class="lang" data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${T('lang')}</button><a class="ic mine" href="#/order"><span class="mine-t">${esc(T('order'))}</span>${I.cup}<b class="mine-n"></b></a></div>`; headSync(); };
const headSync = () => { const n = shop.count, m = $('.mine', head); m.setAttribute('aria-label', `${T('cart')}: ${n ? shop.drinks(n) : T('empty')}`); $('.mine-n', head).textContent = n || ''; m.toggleAttribute('data-full', n > 0); $$('nav a', head).forEach((a) => a.dataset.p === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); };

/* ---- the summary bar: the real cups, the number, the total. It has its own place at the foot of every page ---- */
let shown = '';
const drawBar = () => { const n = shop.count, on = n > 0 && !['order', 'status'].includes(page); document.documentElement.toggleAttribute('data-bar', on); if (bar.hidden === on) bar.hidden = !on; if (!on) return; const c = shop.cups, s = c.map((x) => x.it.id + x.sz.id).join() + shop.lang;
  if (!bar.firstChild || bar.dataset.l !== shop.lang) { bar.dataset.l = shop.lang; bar.innerHTML = `<a class="wrap" href="#/order"><span class="b-cups" aria-hidden="true"></span><span class="b-t"></span><span class="btn">${esc(T('go'))}</span></a>`; }
  if (s !== shown) { shown = s; $('.b-cups', bar).innerHTML = c.slice(0, 7).map((x) => cup(x.it, x.sz.id, { eager: true })).join(''); $('.b-cups', bar).dataset.x = c.length; }
  $('.b-t', bar).innerHTML = `<b>${esc(shop.drinks(n))}</b> ${money(shop.total)}`; };

/* ---- the phone's menu ---- */
const drawSheet = () => { const l = shop.last; sheet.setAttribute('aria-label', T('nav')); sheet.innerHTML = `<div class="sh-top"><button type="button" class="ic" data-close aria-label="${esc(T('close'))}">${I.close}</button>${logo()}<button type="button" class="lang" data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${T('lang')}</button></div>
  <nav>${shop.groups.map((g) => { return shop.in(g.id).length ? `<a href="#/menu/${g.id}">${esc(shop.t(g.name))}</a>` : ''; }).join('')}</nav>
  <div class="sh-cup" aria-hidden="true">${((i) => cup(i, null, { px: 640, sizes: '200px', light: '#FF9E08', full: true }))(shop.item('fresh-juices-mango') || shop.items[0])}</div><div class="sh-foot">${l ? `<button type="button" class="word" data-usual>${esc(T('usual'))} <b>${shop.money(l.total)}</b></button><a class="word" href="#/status">${esc(T('usualP'))}</a>` : ''}<a class="word" href="#/branches">${esc(shop.w('branches'))}</a><a class="word tel" href="tel:${shop.hotline}">${esc(T('call'))}</a></div>`; };
let slide = null; const fast = matchMedia('(prefers-reduced-motion: reduce)');
const openSheet = () => { drawSheet(); if (!sheet.open) { sheet.showModal(); sheet.tabIndex = -1; sheet.focus({ preventScroll: true }); } slide?.cancel(); if (!fast.matches) slide = sheet.animate([{ transform: `translate3d(${shop.dir === 'rtl' ? 100 : -100}%,0,0)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
const closeSheet = () => { if (sheet.open) sheet.close(); };

const foot = () => `<footer class="foot"><div class="wrap"><div class="f-a">${logo()}<p>${esc(T('foot'))}</p></div><nav aria-label="${esc(shop.w('menu'))}">${shop.groups.map((g) => `<a href="#/menu/${g.id}">${esc(shop.t(g.name))}</a>`).join('')}</nav><nav aria-label="Martin"><a href="#/branches">${esc(shop.w('branches'))}</a><a href="#/order">${esc(T('order'))}</a><a href="tel:${shop.hotline}">${esc(T('call'))}</a><button type="button" class="lang" data-lang lang="${shop.lang === 'ar' ? 'en' : 'ar'}">${T('lang')}</button></nav></div></footer>`;
const paint = (r) => { const { id, sub } = parts(r); document.title = T('title'); $('#skip').textContent = T('skip'); page = ['home', 'menu', 'drink', 'order', 'status', 'branches'].includes(r.page) ? r.page : 'home'; document.body.dataset.page = page; if (page !== 'order') leave();
  if (page === 'menu') menu(v, id, r.from, popped && !nav.pushed); else if (page === 'drink') { if (!drink(v, id, sub)) lost(v); else document.title = `${shop.t(shop.item(id).name)} · ${T('title')}`; } else if (page === 'order') order(v); else if (page === 'status') status(v); else if (page === 'branches') branches(v); else home(v);
  if (page !== 'menu') v.insertAdjacentHTML('beforeend', foot()); // the wheel of the menu is one screen: nothing lies under it
  sync(v); runFilms(v); drawHead(); drawBar(); };
const draw = (r) => { closeSheet(); const same = r.page === 'menu' && page === 'menu' && $('.menu'); if (same) { key = location.hash; return toGroup(parts(r).id || shop.groups[0].id, true); } key = location.hash; paint(r); const y = popped && !nav.pushed ? at[key] : 0; popped = nav.pushed = false; scrollTo({ top: page !== 'menu' && y > 0 ? y : 0, behavior: 'instant' }); headInk(); if (r.from) v.focus({ preventScroll: true }); };
let popped = false; addEventListener('popstate', () => { popped = true; }); const go = (p, el) => { nav.pushed = true; route.go(p, el); };
const headInk = () => { if (page === 'home') ink(); else head.dataset.on = page === 'drink' && scrollY < 12 ? 'clear' : 'solid'; };
let tick = 0; addEventListener('scroll', () => { at[key] = scrollY; if (!tick) tick = requestAnimationFrame(() => { tick = 0; headInk(); }); }, { passive: true });

/* ---- one listener for every tap ---- */
addEventListener('click', (e) => { const t = e.target.closest('a,button'); if (!t) return; const d = t.dataset;
  if (d.by) { const s = t.parentElement; return bump(s.dataset.i, s.dataset.z, +d.by, 'own' in s.dataset); }
  if (page === 'order' && orderClick(e)) return;
  if (d.size) return pick(d.size); if ('nw' in d) { t.hidden = true; const x = t.nextElementSibling; x.hidden = false; return x.firstElementChild.focus(); }
  if ('sheet' in d) return openSheet(); if ('close' in d) return closeSheet();
  if ('lang' in d) { const y = scrollY; closeSheet(); shop.setLang(shop.lang === 'ar' ? 'en' : 'ar'); paint(route.now); headInk(); scrollTo({ top: y, behavior: 'instant' }); return; }
  if (d.film || 'room' in d) return pressFilm(t);
  if (d.branch) { setBranch(d.branch); $$('[data-branch]').forEach((b) => { const on = b.dataset.branch === d.branch; b.setAttribute('aria-pressed', on); b.textContent = T(on ? 'chosen' : 'pickHere'); }); return; }
  if ('usual' in d) { if (!shop.count) shop.repeat(); else for (const l of shop.last?.cart || []) shop.add(l.item, l.size, l.qty, l.note); return go('order'); }
  const h = t.getAttribute('href'); if (h?.startsWith('#/')) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (h === location.hash || (h === '#/' && page === 'home')) { closeSheet(); const g = h.split('/')[2]; if (page === 'menu' && g) toGroup(g, true); else scrollTo({ top: 0 }); return; } const pic = d.go && ($(`[data-hand-id="${CSS.escape(d.go)}"]`, t.closest('.card,.world,section') || document)); go(h.slice(2), pic || null); } });
$('#skip').addEventListener('click', (e) => { e.preventDefault(); v.focus(); });
addEventListener('input', (e) => { if (e.target.dataset.d) setDraft(e.target.dataset.d, e.target.value); else orderInput(e); });
addEventListener('submit', submit); sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
shop.on('change', () => { if (!page) return; sync(); headSync(); drawBar(); if (page === 'drink') drinkSync(); if (page === 'order') orderSync(); });
shop.on('added', ({ item }) => { $('#say').textContent = `${shop.t(item.name)}, ${shop.drinks(shop.count)}`; }); shop.on('status', statusSync);

await shop.ready; route.on(draw); route.start();
const big = $('.hero .first img'), need = [new URL('./img/light.webp', import.meta.url).href]; if (big) need.push(big.decode().catch(() => {}));
// once in a session: opening.js by itself would come again after a slow reload
let been = false; try { been = !!sessionStorage.getItem('mj.seen'); sessionStorage.setItem('mj.seen', '1'); } catch {}
if (been) $('#open').remove(); else await opening($('#open'), { need }); await big?.decode().catch(() => {}); light();
