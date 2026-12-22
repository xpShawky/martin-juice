import { shop } from '../../shared/shop.js'; import { warm } from '../../shared/ui/swap.js'; import { T } from './words.js';
import { $, $$, ask, cup, esc, money, shape, shine, st } from './parts.js';
/* The menu in words. Every name of the menu stands on one wheel. The one in the middle is lit, and its cup is there in the same frame.
   The wheel is an ordinary scroller with nothing in it but stops, so the finger, the throw and the catch are the phone's own; all that is seen
   lies in a sheet that stays (`.face`) and is drawn from the place of the scroller. On a computer the light of the cup falls on the name,
   and the pointer over a name shows its cup */
let list = [], el = null, now = -1, p = 0, tick = 88, G = null, run = 0, hover = -1, heard = 0, watch = null; const seat = { k: 0 };
const still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const first = (g) => list.findIndex((i) => i.group === g), group = () => list[now]?.group;

const row = (it, k) => { const n = shop.t(it.name), z = it.sizes[0]; return `<li data-k="${k}"><a class="nm" href="#/drink/${it.id}" data-go="${it.id}" tabindex="-1" aria-label="${esc(n)}${z ? `, ${shop.money(z.price)}` : ''}">${esc(n)}</a><div class="buy">${z ? money(z.price) + st(it, z) : ask()}</div></li>`; };
/** `back` is true when the phone's back button brought us here: then the wheel stands where it was left */
export const menu = (v, id, from, back) => {
  const again = !!$('.wheel', v); list = shop.groups.flatMap((g) => shop.in(g.id)); const last = from?.page === 'drink' ? list.findIndex((i) => i.id === from.id) : -1;
  const k = clamp(again ? seat.k : last >= 0 && (back || !id || list[last].group === id) ? last : back ? seat.k : id && first(id) >= 0 ? first(id) : id ? 0 : seat.k, 0, list.length - 1);
  v.innerHTML = `<div class="menu"><h1 class="vh">${esc(shop.w('menu'))}</h1><nav class="groups" aria-label="${esc(T('group'))}"><div class="wrap">${shop.groups.filter((g) => first(g.id) >= 0).map((g) => `<a href="#/menu/${g.id}" data-group="${g.id}">${esc(shop.t(g.name))}</a>`).join('')}</div></nav>
  <div class="wheel"><div class="run"><div class="face"><div class="ground"></div><a class="w-cup" tabindex="-1" aria-hidden="true"></a><ol class="names">${list.map(row).join('')}</ol></div><div class="stops">${'<i></i>'.repeat(list.length)}</div></div></div></div>`;
  el = $('.wheel', v); now = -1; hover = -1; cancelAnimationFrame(run); run = 0; cups.clear(); shown = null; hear(el); measure(k);
  watch?.disconnect(); let w = 0, h = 0; watch = new ResizeObserver(() => { if (!el.isConnected) return watch.disconnect(); if (w !== el.clientWidth || h !== el.clientHeight) { if (w) measure(now); w = el.clientWidth; h = el.clientHeight; } }); watch.observe(el);
  const mine = el; document.fonts.load('850 100px Big', shop.lang === 'ar' ? 'مانجو' : 'Mango').then(() => mine === el && measure(now)); };

/* ---- the measure: one size for short names, one for the long ones in two lines; only a name that would not fit is smaller ---- */
const pen = document.createElement('canvas').getContext('2d');
const wide = (t) => { pen.font = '850 100px Big'; return pen.measureText(t).width / 100 - (shop.lang === 'en' ? .025 * t.length : 0); };
const halves = (t) => { const w = t.split(' '); let best = null; for (let i = w.length - 1; i > 0; i--) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(wide(a), wide(b)); if (!best || m < best.m - .15) best = { a, b, m }; } return best; };
function measure(k) { const W = el.clientWidth, H = el.clientHeight, foot = parseFloat(getComputedStyle(el).getPropertyValue('--reserve')) || 72, A = H - foot, pc = W >= 900 || W > A * 1.5, pad = W >= 900 ? clamp(W * .044, 32, 88) : 18; if (!W || A < 100) return; el.classList.toggle('wide', pc);
  if (pc) { const base = A - Math.max(30, A * .06), V = Math.min(base - 18, W * .43), big = V / .755, f = big * 11 / 15, mid0 = pad + f * .335, room = Math.min(W - mid0 - f * .5 - pad - 184, f * .84), mid = mid0 + Math.max(0, W - pad * 2 - f * .835 - room - 184) * .45, x = mid + f * .5;   // the cup stands where reading starts, its light and the name beside it
    G = { pc, A, V, base, mid, x, y: base - V * .47, one: Math.min(W * .125, A * .25), two: .53, q: .54, gap: A * .022, buy: 0, room }; tick = 100; }
  else { const one = Math.min(W * .25, A * .17, 112), h = one * 1.12; G = { pc, A, mid: W / 2, x: W / 2, one, two: .53, q: .5, gap: 8, buy: 66, room: W - pad * 2 };   // from the foot of the screen upwards: the next name, the price, the lit name, the one before it, the cup
    G.y = A - 44 - G.buy - h / 2; G.base = G.y - h - G.gap - 12; G.V = Math.min(G.base - 8, W * .98); tick = Math.round(h * .75 + G.gap + G.buy * .5); }
  G.r = $$('.names li', el).map((li, i) => { const t = shop.t(list[i].name), a = li.firstChild, w = wide(t), line = Math.min(G.one, G.room / w), c = t.includes(' ') ? halves(t) : null, pair = c ? Math.min(G.one * G.two, G.room / c.m) : 0, h = line < pair * 1.15 ? c : null, s = h ? pair : line; a.innerHTML = h ? `${esc(h.a)}<br>${esc(h.b)}` : esc(t); a.style.fontSize = s.toFixed(1) + 'px'; return { li, a, b: li.lastChild, h: G.one * 1.12, w: (h ? h.m : w) * s, y: 0 }; });
  el.style.setProperty('--base', G.base + 'px'); el.style.setProperty('--mid', G.mid + 'px'); el.style.setProperty('--x', G.x + 'px'); el.style.setProperty('--V', G.V + 'px'); el.style.setProperty('--tick', tick + 'px'); el.style.setProperty('--n', list.length);
  put(k); }
const put = (k) => { el.scrollTop = k * tick; p = k; light(k, true); draw(); };

/* ---- drawing: each name keeps its distance to the next one whatever its height; the lit one has room for its price ---- */
function draw() { const { r, y, q, gap, buy, pc, A } = G, n = r.length, i = clamp(Math.floor(p), 0, n - 1), t = p - i, sc = (k) => mix(1, q, Math.min(1, Math.abs(k - p))), room = (k) => buy * Math.max(0, 1 - Math.abs(k - p)), step = (k) => (r[k].h * sc(k) + r[k + 1].h * sc(k + 1)) / 2 + gap + room(k);
  r[i].y = y - (i < n - 1 ? t * step(i) : t * 40); for (let k = i + 1; k < n && k < i + 7; k++) r[k].y = r[k - 1].y + step(k - 1); for (let k = i - 1; k >= 0 && k > i - 7; k--) r[k].y = r[k + 1].y - step(k);
  r.forEach((o, k) => { const d = k - p, far = Math.abs(d), s = sc(k), fade = pc ? 3.4 : 3.2, clear = pc ? 1 : clamp((o.y - o.h * s / 2 - G.base + 2) / 12, 0, 1), a = clear * (k === now ? 1 : far >= fade ? 0 : far <= 1 ? .58 : mix(.58, 0, (far - 1) / (fade - 1))), off = a < .02 || far > 6 || o.y - o.h * s / 2 > el.clientHeight; if (off) { if (!o.off) { o.off = true; o.li.style.visibility = 'hidden'; } return; } if (o.off !== false) { o.off = false; o.li.style.visibility = ''; }
    o.li.style.transform = `translate3d(0,${o.y.toFixed(2)}px,0)`; o.a.style.transform = `translate(var(--shift),-50%) scale(${s.toFixed(4)})`; o.a.style.opacity = a.toFixed(3); if (k === now) { if (!pc) { const v = clamp(1.7 - far * 7, 0, 1); o.b.style.opacity = v.toFixed(2); o.b.style.visibility = v ? '' : 'hidden'; } o.b.style.transform = pc ? `translate(${((o.w * s + 34) * (shop.dir === 'rtl' ? -1 : 1)).toFixed(1)}px,-50%)` : `translate(-50%,${(o.h * s / 2 + 10).toFixed(1)}px)`; } }); }

/* ---- the cup: the neighbours stand ready behind it, already decoded, so the next one is there in the frame its name is lit ---- */
const cups = new Map(); let shown = null;
const make = (k) => { const it = list[k]; if (!it) return null; let c = cups.get(k); if (c) return c; const pic = it.sizes[0]?.pic || it.pic, top = /^b_/.test(pic) ? .92 : pic === 'h_choco' ? .913 : /^L_/.test(pic) ? .86 : .755, t = document.createElement('div'); t.innerHTML = cup(it, null, { px: 640, eager: k === now ? true : 'low', light: shine(it), full: true, sizes: G.pc ? '43vw' : '' });
  const n = t.firstChild, i = $('img', n); n.style.setProperty('--h', `calc(var(--V)/${top})`); $('.wall', n).style.setProperty('--say', `url(${new URL(`img/say-${shape(pic)}.webp`, import.meta.url).href})`); c = { k, n, ok: false }; c.ready = i.decode().catch(() => {}).then(() => { c.ok = true; }); cups.set(k, c); $('.w-cup', el).append(n); return c; };
const show = (c) => { if (shown === c || c.k !== now) return; shown?.n.classList.remove('on'); shown?.n.removeAttribute('data-hand-id'); shown = c; c.n.classList.add('on'); c.n.dataset.handId = list[c.k].id; };
let idle = 0; const near = () => { const mine = el; for (const d of [1, -1, 2, -2]) make(now + d); for (const [k, c] of cups) if (Math.abs(k - now) > 4 && c !== shown) { c.n.remove(); cups.delete(k); }
  // then, in quiet moments, the pictures a throw or a tap on a section can reach
  clearTimeout(idle); idle = setTimeout(async () => { const net = navigator.connection; if (net?.saveData || /2g|3g/.test(net?.effectiveType || '')) return; const want = list.filter((it, k) => Math.abs(k - now) < 6 || k === first(it.group)); for (const it of want) { if (mine !== el || !el.isConnected) return; await warm(shop.img(it, null, 640)); } }, 1200); };
/** light one name: its cup, its price, its section */
function light(k, quiet) { if (k === now) return; const was = G.r[now], o = G.r[k]; now = seat.k = k; const it = list[k]; if (was) { was.li.classList.remove('on'); was.a.tabIndex = -1; } o.li.classList.add('on'); o.a.tabIndex = 0; if (!quiet && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(6);
  const c = make(k), a = $('.w-cup', el); a.href = `#/drink/${it.id}`; a.dataset.go = it.id; c.ok ? show(c) : c.ready.then(() => show(c)); near(); mark(it.group); }
const mark = (id) => $$('[data-group]').forEach((a) => { const on = a.dataset.group === id; if (on === (a.getAttribute('aria-current') === 'true')) return; a.setAttribute('aria-current', on); if (on) { const b = a.parentElement; b.scrollTo({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' }); } });

/* ---- turning it ---- */
const free = () => { cancelAnimationFrame(run); run = 0; el.style.scrollSnapType = ''; };
/** go to a name: lit at once, the wheel follows. A long way is not travelled, only its end */
function roll(k, ms = 300) { k = clamp(k, 0, list.length - 1); cancelAnimationFrame(run); hover = -1; light(k); if (still.matches) { free(); return put(k); } let a = p; if (Math.abs(k - a) > 3) a = k - Math.sign(k - a) * 2.4; p = a; draw(); el.style.scrollSnapType = 'none'; const t0 = performance.now(), mine = el;
  const f = (t) => { if (mine !== el) return; const u = clamp((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 4); p = mix(a, k, e); el.scrollTop = p * tick; draw(); if (u < 1) run = requestAnimationFrame(f); else { el.scrollTop = k * tick; free(); p = k; draw(); } }; run = requestAnimationFrame(f); }
export const toGroup = (id, smooth) => { const k = first(id); if (k < 0 || !el?.isConnected) return false; smooth ? roll(k) : put(k); return true; };
const side = (by) => { const g = shop.groups.filter((x) => first(x.id) >= 0), k = g.findIndex((x) => x.id === group()) + by; if (g[k]) roll(first(g[k].id)); };

function hear(w) { let x0 = 0, y0 = 0, s0 = 0, id = null, way = '', kind = '', trail = [], px = 0, py = 0; const face = $('.face', w);
  w.addEventListener('scroll', () => { if (run) return; heard = performance.now(); p = clamp(w.scrollTop / tick, -.4, list.length - .6); if (hover >= 0 && Math.abs(p - hover) > .02) hover = -1; const k = clamp(Math.round(p), 0, list.length - 1); if (hover < 0) light(k); draw(); }, { passive: true });
  w.addEventListener('touchstart', () => run && free(), { passive: true }); w.addEventListener('wheel', () => run && free(), { passive: true });
  // a finger that goes sideways changes the section; a mouse can hold the wheel too
  w.addEventListener('pointerdown', (e) => { way = ''; if (e.button) return; id = e.pointerId; kind = e.pointerType; x0 = e.clientX; y0 = e.clientY; s0 = w.scrollTop; trail = [[e.timeStamp, e.clientY]]; });
  w.addEventListener('pointermove', (e) => { if (e.pointerId === id) { const dx = e.clientX - x0, dy = e.clientY - y0; if (!way && Math.hypot(dx, dy) > 8) { way = Math.abs(dx) > Math.abs(dy) * 1.5 ? 'x' : 'y'; if (kind === 'mouse') { w.setPointerCapture(id); if (way === 'y') { free(); w.style.scrollSnapType = 'none'; } } } if (kind === 'mouse' && way === 'y') { trail.push([e.timeStamp, e.clientY]); if (trail.length > 5) trail.shift(); w.scrollTop = s0 - dy * .8; } return; }
    if (e.pointerType !== 'mouse' || !G.pc || run || performance.now() - heard < 140 || Math.hypot(e.clientX - px, e.clientY - py) < 3) return; px = e.clientX; py = e.clientY; point(e); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; if (way === 'x' && e.type === 'pointerup') { const dx = e.clientX - x0; if (Math.abs(dx) > 48) side(Math.sign(dx) * (shop.dir === 'rtl' ? 1 : -1)); } else if (kind === 'mouse' && way === 'y') { const a = trail[0], b = trail.at(-1), v = b[0] > a[0] ? (a[1] - b[1]) / (b[0] - a[0]) : 0; p = w.scrollTop / tick; roll(Math.round(p + clamp(v * 1.4, -4, 4))); } };
  w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up); w.addEventListener('dragstart', (e) => e.preventDefault());
  // the pointer over a name shows its cup: the row under it is lit where it stands
  const point = (e) => { const b = face.getBoundingClientRect(), far = shop.dir === 'rtl' ? b.right - e.clientX : e.clientX - b.left, y = e.clientY - b.top; if (far < G.x - 40 || y > G.A) return; const k = G.r.findIndex((o) => !o.off && Math.abs(y - o.y) < o.h * mix(1, G.q, Math.min(1, Math.abs(G.r.indexOf(o) - p))) / 2 + G.gap / 2); if (k >= 0 && k !== now) { hover = Math.round(p); light(k, true); draw(); } };
  // a name that is not lit yet comes to the middle; the lit one opens
  w.addEventListener('click', (e) => { if (way) { way = ''; e.preventDefault(); return e.stopPropagation(); } const li = e.target.closest('.names li'); if (li && +li.dataset.k !== now) { e.preventDefault(); e.stopPropagation(); roll(+li.dataset.k); } }); }
// the arrow keys turn it from anywhere on the page
addEventListener('keydown', (e) => { const f = document.activeElement; if (!el?.isConnected || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || !(f === document.body || f?.id === 'view' || el.contains(f))) return; const k = { ArrowDown: now + 1, ArrowUp: now - 1, PageDown: now + 4, PageUp: now - 4, Home: 0, End: list.length - 1 }[e.key]; if (k == null) return;
  e.preventDefault(); const held = el.contains(f); roll(k, 200); if (held) G.r[now].a.focus({ preventScroll: true }); });
