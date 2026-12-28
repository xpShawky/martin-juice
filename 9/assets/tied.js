// What the thread does with an order: it goes round the foot of a cup that was taken, round the button that took it, and ties all the cups of the cart to one another.
import { Line, plain, still, NS } from './thread.js'; import { shape, threadColor } from './shapes.js';
const $ = (q, e) => e.querySelector(q), $$ = (q, e) => [...e.querySelectorAll(q)], svg = (c) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', c); s.setAttribute('aria-hidden', 'true'); return s; };
const picOf = (i, z) => i.sizes.find((s) => s.id === z)?.pic || i.sizes[0]?.pic || i.pic;
/** two sizes with one picture: the smaller one stands smaller (the same measure as in ../shared/counter/parts.js) */
const small = (i, z) => (i.sizes.length > 1 && i.sizes.every((x) => x.pic === i.sizes[0].pic) ? 1 - .1 * (i.sizes.length - 1 - i.sizes.findIndex((x) => x.id === z)) : 1);
/** the line is drawn once, as if somebody pulled it tight */
const pull = (paths, ms) => { if (still.matches) return; for (const p of paths) { const l = p.getTotalLength(); p.animate([{ strokeDasharray: `${l} ${l + 9}`, strokeDashoffset: l }, { strokeDasharray: `${l} ${l + 9}`, strokeDashoffset: 0 }], { duration: ms, easing: 'cubic-bezier(.4,.1,.2,1)' }); } };

/** round the foot of one cup: behind it and in front of it. u: pixels in 1000 units of the photograph's frame */
export function knot(box, i, z, n, u, before) {
  let [B, F] = [$('.knot.b', box), $('.knot.f', box)]; const key = `${n}|${z}|${Math.round(u)}`; if (!n) { B?.remove(); F?.remove(); box._knot = ''; return; } if (box._knot === key && B) return; const fresh = !B || !box._knot || box._knot.split('|')[1] !== z; box._knot = key;
  if (!B) { B = svg('knot b'); F = svg('knot f'); before.before(B); before.after(F); }
  const f = shape(picOf(i, z)), s = small(i, z); plain([B, F], new Line().color(threadColor(i)).caught(0, 0, u * s, f.r, Math.min(3, n), 1, .07), Math.max(1.6, Math.min(3.2, u * .0085))); return fresh ? [B, F] : null;
}
/** round a button, with two loose ends */
export function ring(btn, color, now) {
  const w = btn.offsetWidth, h = btn.offsetHeight; if (!w) return; $('.ring', btn)?.remove(); const s = svg('ring'), L = new Line().color(color), q = getComputedStyle(btn).direction === 'rtl' ? -1 : 1, g = 5, x0 = q > 0 ? -g : w + g;
  L.to(x0 - q * 9, h * .1, x0 - q * 3, h * .26).round(w / 2, h / 2, w / 2 + g, h / 2 + g, q, 5); const e = L.last; L.to(e.x - q * 1, e.y + h * .3, e.x - q * 8, e.y + h * .52); btn.append(s); plain([s, s], L, 2.2); if (now) pull($$('path', s), 620);
}

const G = .17;
/** the largest scale at which every cup of the order stands on one line, or on two */
export function room(cups, W, most, least) { const ends = 16, sum = cups.reduce((a, c) => a + shape(picOf(c.it, c.sz.id)).w * small(c.it, c.sz.id) + G, 0); for (let R = 1; ; R++) { const u = Math.min(most * (R > 1 ? .82 : 1), ((W - ends * 2) * R / (sum + (R > 1 ? .5 * R : 0))) * .99); if (u >= least || R === 2) return { u: Math.max(least, u), lines: R, even: sum / R + .25 }; } }
/** the cups of an order, tied together by one line: the picture of the cart, computed from the cups themselves */
export function tied(box, C, cups, { u, lines = 1, even = 1e9, w = 2.2, ends = 16, now = false } = {}) {
  const W = box.clientWidth, dir = C.shop.dir === 'rtl' ? -1 : 1; if (!W || !cups.length) return void box.replaceChildren(); const all = cups.map((c) => { const p = picOf(c.it, c.sz.id), f = shape(p), s = small(c.it, c.sz.id); return { ...c, f, s, w: f.w * s, t: f.t * s }; }), H = Math.max(...all.map((c) => c.t)), rows = [];
  let row = [], len = ends * 2; for (const c of all) { const a = (c.w + G) * u; if (row.length && (len + a > W || (len - ends * 2 + a / 2) / u > even) && rows.length < lines - 1) { rows.push(row); row = []; len = ends * 2; } row.push(c); len += a; } rows.push(row);
  const last = rows.at(-1); let cut = 0; while (last.length > 1 && ends * 2 + last.reduce((a, c) => a + (c.w + G) * u, 0) + (cut ? 40 : 0) > W) { last.pop(); cut++; }
  const rh = (H + .16) * u, L = new Line(); let html = '', d = dir;
  rows.forEach((r, k) => { const y = rh * (k + 1) - .1 * u, span = r.reduce((a, c) => a + (c.w + G) * u, 0) - G * u; let x = (d > 0 ? ends : W - ends) + d * Math.max(0, (W - ends * 2 - span - (k === rows.length - 1 && cut ? 40 : 0)) / 2); L.color(threadColor(r[0].it)); if (!k) L.to(d > 0 ? -6 : W + 6, y - .02 * u);
    for (const c of r) { const cx = x + (d * c.w * u) / 2; L.color(threadColor(c.it)).caught(cx, y, u * c.s, c.f.r, 1, d, .03); html += `<img src="${C.shop.img(c.it, c.sz.id, u * devicePixelRatio > 230 ? 640 : 320)}" alt="" draggable="false" style="left:${(cx - .55 * u * c.s).toFixed(1)}px;top:${(y - 1.49 * u * c.s).toFixed(1)}px;width:${(1.1 * u * c.s).toFixed(1)}px;height:${(1.5 * u * c.s).toFixed(1)}px">`; x += d * (c.w + G) * u; }
    if (k < rows.length - 1) { const e = d > 0 ? W - 4 : 4; L.to(e - d * 14, y + .02 * u, e, y + .2 * u, e, y + rh * .7, e - d * 14, y + rh - .02 * u); d = -d; } else { if (cut) html += `<b class="cut" dir="ltr" style="left:${(x + d * 12).toFixed(1)}px;top:${(y - .55 * u).toFixed(1)}px">+${cut}</b>`; L.to(d > 0 ? W + 6 : -6, y); } });
  box.style.height = `${(rh * rows.length + 4).toFixed(0)}px`; box.innerHTML = html; const B = svg('tb'), F = svg('tf'); box.prepend(B); box.append(F); plain([B, F], L, w); if (now) pull([...$$('path', B), ...$$('path', F)], 700);
}

/** every page of the counter is dressed again after it was drawn or the cart changed */
export class Order {
  constructor(C) { this.C = C; this.new = null; addEventListener('hashchange', () => document.getElementById('tie')?.classList.remove('on')); addEventListener('click', (e) => { if (e.target.closest?.('[data-size]')) setTimeout(() => this.dress(), 260); }); addEventListener('resize', () => { clearTimeout(this.t); this.t = setTimeout(() => this.dress(), 180); }); }
  dress(page = document.body.dataset.page) {
    const { C } = this, root = document.getElementById('page'); if (!C.shop) return;
    for (const c of $$('.ct-card[data-id],.ct-drink,.ct-turn>[data-id]', root)) { const id = c.dataset.id || c.dataset.drink, i = C.shop.item(id), cup = $('.ct-cup', c), pic = cup && $('.ct-pic', cup), n = C.shop.of(id), step = $('.ct-step', c); if (!i) continue;
      if (pic && (n || cup._knot)) { const got = i.sizes.filter((x) => C.shop.of(id, x.id)), z = n ? C.sizeOf(i)?.id : ''; const on = knot(cup, i, z, got.length ? n : 0, cup.offsetHeight / 1.5, pic); if (on && this.new === id) on.forEach((s) => pull($$('path', s), 560)); }
      if (step && !$('.ring', step)) ring(step, threadColor(i), this.new === id); }
    if (page === 'cart' && C.shop.count) { const top = $('.ct-basket header.top', root); if (top && !$('.tied', root)) { const b = document.createElement('div'); b.className = 'tied'; b.setAttribute('aria-hidden', 'true'); top.after(b); const big = C.wide.matches; tied(b, C, C.shop.cups, { ...room(C.shop.cups, b.clientWidth, big ? 150 : 96, big ? 84 : 58), w: big ? 2.8 : 2.2 }); } }
    const side = $('.ct-side h2', root); if (side?.offsetParent && C.shop.count) { $('.ct-side .tied', root)?.remove(); const b = document.createElement('div'); b.className = 'tied'; b.setAttribute('aria-hidden', 'true'); side.after(b); tied(b, C, C.shop.cups, { ...room(C.shop.cups, b.clientWidth, 76, 46), w: 2, now: !!this.new }); } }
  /** a drink went into the cart: the note at the edge of the screen is the cart itself, tied */
  added(item, size) {
    const { C } = this; this.new = item.id; $$('.ring', document).forEach((r) => { if (r.closest('[data-buy]')?.dataset.buy === item.id) r.remove(); }); $$('.ct-card', document).forEach((c) => { if (c.dataset.id === item.id) { const k = $('.ct-cup', c); if (k) k._knot = ''; } }); this.dress(); setTimeout(() => { this.new = null; }, 60);
    if (document.querySelector('.ct-side')?.offsetParent) return true;
    let b = document.getElementById('tie'); if (!b) { b = document.createElement('a'); b.id = 'tie'; b.href = '#/cart'; b.innerHTML = '<span class="tied" aria-hidden="true"></span><span class="w" role="status"><b></b><u></u></span>'; document.body.append(b); }
    $('b', b).textContent = C.w('added', C.t(item.name)); $('u', b).textContent = C.w('viewCart'); b.classList.add('on'); const t = $('.tied', b), cups = C.shop.cups, big = innerWidth >= 900; tied(t, C, cups, { u: Math.max(big ? 46 : 30, Math.min(big ? 62 : 38, room(cups, t.clientWidth, 70, 10).u)), w: 1.9, ends: 12, now: true });
    clearTimeout(this.off); this.off = setTimeout(() => b.classList.remove('on'), 3200); return true; }
}
