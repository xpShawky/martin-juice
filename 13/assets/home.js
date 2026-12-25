import { WORDS } from './words.js'; import { lit, shine } from './light.js';
/* The first screen: one cup that never leaves its place. Every 3.5 seconds an edge crosses the picture and behind it the drink, and the light it throws on the
   wall, are another one. Two boxes that slide against each other make the edge, so a telephone moves two layers and paints nothing. */
const DRINKS = ['fresh-juices-mango', 'fresh-juices-strawberry', 'iced-coffee-iced-caramel-macchiato', 'coffee-latte'], FRESH = ['fresh-juices-orange', 'fresh-juices-kiwi', 'fresh-juices-red-apple-pure'];
const STAY = 3500, REST = 9000, $ = (q, e) => e.querySelector(q), $$ = (q, e) => [...e.querySelectorAll(q)];
const here = (C, l) => l.map((id) => C.shop.item(id)).filter((i) => i?.sizes.length);
const FILM = 'latte.mp4';

export const html = (C) => { const W = WORDS[C.shop.lang], l = here(C, DRINKS), f = here(C, FRESH), latte = C.shop.item('coffee-latte');
  return `<section class="hero">
    <div class="stage" aria-hidden="true">${l.map((i, k) => `<div class="wd" ${k ? 'hidden' : ''}><div class="wi">${lit(C, i, !k)}</div></div>`).join('')}</div>
    <div class="say"><h1>${W.what}</h1><p>${W.how}</p>${C.cta({ more: `<a class="ct-link more" href="#/branches">${C.w('branches')}</a>` })}</div>
    <div class="shown" role="group" aria-label="${W.show}"><div class="tags">${l.map((i, k) => `<a href="#/drink/${i.id}" ${k ? 'hidden' : ''}><b>${C.name(i)}</b><span>${C.shop.money(i.sizes[0].price)}</span></a>`).join('')}</div>
      <div class="dots">${l.map((i, k) => `<button type="button" data-dot="${k}" aria-label="${C.name(i)}" aria-pressed="${!k}"><i></i></button>`).join('')}</div></div>
  </section>
  <section class="part groups"><h2>${W.menu}</h2>${C.cats()}</section>
  <section class="part fresh"><header><h2>${W.fresh}</h2><p>${W.freshP}</p></header><div class="three">${f.map((i) => `<div style="--shine:${shine(i)}">${C.card(i, { px: 640 })}</div>`).join('')}</div><p class="go"><a class="ct-link" href="#/menu/fresh">${W.see}</a></p></section>
  <section class="part coffee"><div class="film"><img src="${C.shop.file('making/one/' + FILM.replace('.mp4', '.webp'))}" width="720" height="1280" alt="" loading="lazy"><button type="button" class="ct-round" data-film-play aria-label="${C.w('pause')}">${C.ico.pause}</button></div>
    <div class="by"><h2>${W.coffee}</h2><p>${W.coffeeP}</p>${latte?.sizes.length ? `<div class="latte">${C.card(latte)}</div>` : ''}<a class="ct-link" href="#/menu/coffee">${W.see}</a></div></section>
  <section class="part where"><h2>${W.where}</h2><div class="w-in"><img src="${C.shop.file('making/place-2.webp')}" width="720" height="1280" alt="" loading="lazy">${C.places()}</div></section>`; };

let off = null;
export function begin(el, { first, C }) {
  const stop = new AbortController(), on = { signal: stop.signal }, hero = $('.hero', el), wd = $$('.wd', hero), tags = $$('.tags a', hero), dots = $$('[data-dot]', hero), still = C.still.matches;
  let k = 0, timer = 0, busy = null, want = null, seen = true, dead = false; const eyes = [];

  /* ---- one drink after the other ---- */
  const ready = Promise.all(wd.map((w) => $('img', w).decode().catch(() => {})));
  const wait = (ms = STAY) => { clearTimeout(timer); if (!still && !dead && seen && !document.hidden && wd.length > 1) timer = setTimeout(() => show((k + 1) % wd.length, C.shop.dir === 'rtl' ? 1 : -1), ms); };
  const label = (n) => { dots.forEach((d, x) => d.setAttribute('aria-pressed', x === n)); };
  const swap = (a, b) => { if (still) { a.hidden = true; b.hidden = false; return; } a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.then((m) => { a.hidden = true; m.cancel(); if (dead) return; b.hidden = false; b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }, () => {}); };
  /** side 1: the edge comes from the right, side -1: from the left. A tap while the picture changes is kept and follows at once */
  async function show(n, side, ms = STAY) {
    if (busy) { want = [n, side, ms]; return; } if (n === k || dead) return; clearTimeout(timer); busy = true; await ready; if (dead) return; const a = wd[k], b = wd[n], was = k; k = n; label(n); swap(tags[was], tags[n]);
    if (still) { a.hidden = true; b.hidden = false; busy = null; want = null; return; }
    const i = b.firstElementChild, from = `translate3d(${side * 100}%,0,0)`, back = `translate3d(${side * -100}%,0,0)`; b.style.transform = from; i.style.transform = back; b.style.zIndex = 2; b.hidden = false; // the next picture is laid ready outside its window first, then it moves
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); if (dead) return; const o = { duration: C.wide.matches ? 1100 : 850, easing: 'cubic-bezier(.62,.02,.2,1)', fill: 'forwards' }, zero = 'translate3d(0,0,0)';
    const m = [b.animate([{ transform: from }, { transform: zero }], o), i.animate([{ transform: back }, { transform: zero }], o)];
    try { await Promise.all(m.map((x) => x.finished)); } catch { return; } if (dead) return; a.hidden = true; b.style.cssText = ''; i.style.transform = ''; m.forEach((x) => x.cancel()); busy = null; const w = want; want = null; if (w && w[0] !== k) return void show(...w); wait((w ? w[2] : ms) - o.duration);
  }
  hero.addEventListener('click', (e) => { const d = e.target.closest('[data-dot]'); if (!d) return; const n = +d.dataset.dot; show(n, (n > k ? -1 : 1) * (C.shop.dir === 'rtl' ? -1 : 1), REST); }, on);
  let x0 = null, y0 = 0; hero.addEventListener('pointerdown', (e) => { x0 = e.isPrimary && !e.target.closest('a,button') ? e.clientX : null; y0 = e.clientY; }, on);
  addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.3) return; const next = (dx > 0) === (C.shop.dir === 'rtl'); show((k + (next ? 1 : -1) + wd.length) % wd.length, dx > 0 ? -1 : 1, REST); }, on);
  addEventListener('pointercancel', () => { x0 = null; }, on);
  const watch = (e, f, o) => { const w = new IntersectionObserver((l) => f(l.at(-1).isIntersecting), o); w.observe(e); eyes.push(w); };
  watch(hero, (v) => { seen = v; v ? !busy && wait() : clearTimeout(timer); }, { threshold: .35 }); document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(timer) : !busy && wait()), on);

  /* ---- on every load the lamp goes on: its reflection crosses the plastic once and the juice lights the wall ---- */
  if (first && !still && wd[0]) { const cup = $('.cup', hero), wall = $('.wall', cup), way = C.shop.dir === 'rtl' ? 1 : -1; wall.animate([{ opacity: 0, translate: `${9 * way}% 0` }, { opacity: 1, translate: '0 0' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards', delay: 120 });
    const s = document.createElement('i'); s.className = 'gleam'; s.style.setProperty('--cup', `url("${C.shop.img(here(C, DRINKS)[0], null, 320)}")`); s.innerHTML = '<b></b>'; cup.append(s); const N = 20, band = Array.from({ length: N + 1 }, (_, q) => { const t = q / N, a = (-86 + 172 * t * t * (3 - 2 * t)) * Math.PI / 180; return { transform: `translate3d(${(-way * Math.sin(a) * 124).toFixed(1)}%,0,0) scaleX(${Math.max(.06, Math.cos(a)).toFixed(3)})`, opacity: Math.min(1, Math.cos(a) * 2.2).toFixed(3) }; });
    s.firstChild.animate(band, { duration: 1500, easing: 'linear', fill: 'both' }).finished.then(() => s.remove(), () => {}); }

  /* ---- the one film: starts when it is seen, runs on, stops on a press ---- */
  const box = $('.film', el), b = $('[data-film-play]', box); let v = null, held = still; const mark = () => { const run = v && !v.paused; b.innerHTML = run ? C.ico.pause : C.ico.play; b.setAttribute('aria-label', C.w(run ? 'pause' : 'play')); };
  const make = () => { if (v) return v; v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = v.loop = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = C.shop.file('making/one/' + FILM); v.onplaying = () => { box.classList.add('up'); mark(); }; v.onpause = mark; box.insertBefore(v, b); return v; };
  const run = () => { if (!held && !dead) make().play().catch(mark); }; mark(); watch(box, (s) => (s ? run() : v?.pause()), { threshold: .2 });
  box.addEventListener('click', () => { if (v && !v.paused) { held = true; v.pause(); } else { held = false; run(); } }, on);

  wait(STAY + 700);
  off = () => { dead = true; clearTimeout(timer); stop.abort(); eyes.forEach((w) => w.disconnect()); for (const e of hero.querySelectorAll('*')) e.getAnimations().forEach((a) => a.cancel()); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } };
}
export const end = () => { off?.(); off = null; };
