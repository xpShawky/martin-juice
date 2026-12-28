// The first screen: every drink of Martin on one arc of light in a plum room. One stands in front and can be bought there; the arc turns by itself, a cup every four seconds, until a hand takes over: by finger, by the arrows and by the groups below it.
import { Turn, wrap, owed } from './turn.js'; import { CUPS } from './cups.js';
const at = (f) => new URL(f, import.meta.url).href, still = matchMedia('(prefers-reduced-motion:reduce)'), idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t), deg = 180 / Math.PI;
/** a picture in the light of this room: d the small one in the dark, 640 and 1100 in the light, r its reflection. A drink the room has not photographed yet comes from the shop */
const lit = (C, i, pic, k) => (CUPS[pic] ? at(`cups/${pic}-${k}.webp`) : i.photo || C.shop.img(i, null, 640));
const shape = (pic) => CUPS[pic] || [.1, .33, .2];
/** the drinks differ much in height; each one stands a little closer until it fills the place of the front cup */
const own = (pic) => clamp(.83 / (1 - shape(pic)[0]), .92, 1.2);
/** how much of the light a cup gets: the front one all of it, the others enough to see what they are */
const lightAt = (m) => (m < 1 ? lerp(1, .66, soft(m)) : lerp(.66, .42, Math.min(1, m - 1)));
let front = 0, hands = still.matches; const EVERY = 4000;                                                               // who stood in front when the page was left

export class Arc {
  constructor(el, C, { first }) {
    const q = (s) => el.querySelector(s); Object.assign(this, { el, C, cups: q('.cups'), under: q('.front .mid'), ray: q('.ray path'), plate: q('.plate'), glows: [...el.querySelectorAll('.glow')], pills: [...el.querySelectorAll('.pills [data-g]')], ac: new AbortController() });
    this.list = C.groups().flatMap((g) => g.items); front = Math.min(front, this.list.length - 1); this.come = first && !still.matches ? 0 : 1; this.size = null;
    this.cups.innerHTML = this.list.map(() => '<div class="cup"></div>').join(''); this.els = [...this.cups.children];
    this.turn = new Turn(this.cups, { n: this.list.length, at: front, sign: () => (C.shop.dir === 'rtl' ? -1 : 1), step: () => this.geo.s1, draw: (p, r) => this.draw(p, r), change: (k) => this.show(k), tap: (x) => this.tap(x) });
    this.fit(); this.show(front, true); const o = { signal: this.ac.signal };
    el.addEventListener('click', (e) => { const a = e.target.closest('[data-turn]'), g = e.target.closest('[data-g]'), z = e.target.closest('[data-size]'); if (a) this.turn.by(+a.dataset.turn); else if (g) { e.preventDefault(); const k = this.list.findIndex((i) => i.group === g.dataset.g && i.sizes.length), j = k < 0 ? this.list.findIndex((i) => i.group === g.dataset.g) : k; if (j >= 0) this.turn.go(j); } else if (z) this.sized(z.dataset.size); }, o);
    this.ro = new ResizeObserver(() => { const w = innerWidth, h = this.cups.offsetHeight; if (w !== this.geo.W || Math.abs(h - this.geo.h) > 1) { this.fit(); this.turn.rest(); } }); this.ro.observe(this.cups);
    document.fonts.ready.then(() => { if (!this.gone) { this.fit(); this.show(this.turn.i, true); this.turn.rest(); } });
    // a finger that is on its way to the button when the cup changes gets the drink it was looking at
    el.addEventListener('pointerdown', (e) => { const late = !hands && performance.now() - this.last < 420 && e.target.closest('.front [data-add],.front [data-size],.front h2'); this.halt(); if (late) { this.turn.by(-1); owed(this.under, late); } }, { capture: true, ...o }); el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) this.halt(); }, o); document.addEventListener('visibilitychange', () => this.next(), o);
    this.seen = true; this.eye = new IntersectionObserver((l) => { this.seen = l.at(-1).isIntersecting; this.next(); }, { threshold: .5 }); this.eye.observe(this.cups);
    this.begin();
  }
  /* ---------- by itself ---------- */
  halt() { hands = true; clearTimeout(this.w); }
  next() { clearTimeout(this.w); if (hands || this.gone || !this.seen || document.hidden || this.come < 1) return; this.w = setTimeout(() => { if (hands || this.gone || !this.seen || document.hidden || this.turn.on) return; this.last = performance.now(); this.turn.by(1, true); }, EVERY); }
  /* ---------- the shape: one circle, the same for the floor, the line of light and everything that stands on it ---------- */
  fit() {
    const W = this.el.clientWidth, h = this.cups.offsetHeight, top = this.cups.offsetTop, H0 = this.el.offsetHeight, tall = W / Math.max(1, innerHeight) < .9, small = W < 700, k = tall ? 'phone' : 'desk', u = tall ? W : Math.max(W, H0 * 1.55), R = (tall ? 2 : 1.3) * u, line = small ? 34 : clamp(u * .042, 44, 84), ay = h - line - 6;
    const H = Math.min((ay - (small ? 6 : 14)) / .95, W * (small ? 1.02 : tall ? .8 : .34)); this.geo = { W, h, tall, small, u, R, line, ay, H, s1: small ? W * .5 : tall ? W * .4 : Math.max(H * .62, W * .175), s2: small ? W * .4 : tall ? W * .3 : Math.max(H * .5, W * .15) };
    if (!tall) { const G = this.geo, x = (W / 2 - G.s1 - W * .01) / Math.max(1, Math.round((W / 2 - G.s1) / G.s2)); if (x > H * .42 && x < H * .8) G.s2 = x; }                      // at the edge of the screen a cup shows half of itself, never a splinter
    // every name keeps to its place, whatever its length: measured once, never while something moves. A very long one takes two lines on a telephone
    const f = getComputedStyle(this.under.firstElementChild), c = (this.ink ||= document.createElement('canvas').getContext('2d')), room = small ? W - 120 : 540, base = small ? 29 : clamp(W * .032, 38, 54); c.font = `700 ${base}px ${f.fontFamily}`; this.fs = this.list.map((i) => { const x = room / c.measureText(this.C.t(i.name)).width; return x >= 1 ? base : small && x < .8 ? 20.5 : base * x; });
    const s = this.el.style, put = (n, v) => s.setProperty(n, `${v.toFixed(1)}px`); put('--u', u); put('--cx', W / 2); put('--ay', top + ay); put('--H', H); put('--line', line); this.el.dataset.k = k; const e = Math.asin(Math.min(.95, (W * .54) / R)), y = (f) => top + ay + line + (1 - Math.cos(f)) * R, x = Math.sin(e) * R; this.ray.setAttribute('d', `M${(W / 2 - x).toFixed(1)},${y(e).toFixed(1)}A${R.toFixed(1)},${R.toFixed(1)} 0 0 1 ${(W / 2 + x).toFixed(1)},${y(e).toFixed(1)}`);
  }
  place(d) {
    const G = this.geo, m = Math.abs(d); let a = Math.asin(clamp((Math.sign(d) * (m < 1 ? m * G.s1 : G.s1 + (m - 1) * G.s2)) / G.R, -.95, .95)); if (this.come < 1) { const t = clamp((this.come - .14 * Math.min(3, m)) / .56, 0, 1); a += Math.pow(1 - t, 3) * .62 * (d < 0 ? -1 : 1); }
    const s = m < 1 ? lerp(1, .72, soft(m)) : lerp(.72, .5, Math.min(1, m - 1)); return { a, x: Math.sin(a) * G.R, y: (1 - Math.cos(a)) * G.R, s };
  }
  draw(p, resting) {
    const G = this.geo, n = this.list.length, g = this.turn?.sign() ?? (this.C.shop.dir === 'rtl' ? -1 : 1);
    for (let k = 0; k < n; k++) { const c = this.els[k], d = wrap(k - p, n), m = Math.abs(d), o = this.place(d), off = m > 5 || Math.abs(o.x) - G.H * o.s * .12 > G.W / 2; if (c._off !== off) { c._off = off; c.style.visibility = off ? 'hidden' : ''; } if (off) continue; this.fill(k, m < 3.4);
      const t = `translate3d(${(o.x * g).toFixed(1)}px,${o.y.toFixed(1)}px,0) rotate(${(o.a * deg * g).toFixed(2)}deg) scale(${(o.s * c._own).toFixed(4)})`; if (c._t !== t) c.style.transform = c._t = t; const z = 90 - Math.round(m * 10); if (c._z !== z) c.style.zIndex = c._z = z; const l = lightAt(m).toFixed(2); if (c._l && c._l._o !== l) c._l.style.opacity = c._l._o = l; }
    if (resting) this.settle();
  }
  /* ---------- pictures: the small dark one is there first, the bright one lies over it as soon as it is unpacked ---------- */
  pic(k) { const i = this.list[k], z = k === this.turn?.i && this.size && i.sizes.find((x) => x.id === this.size); return (z || i.sizes[0])?.pic || i.pic; }
  fill(k, bright) {
    const c = this.els[k], i = this.list[k]; if (!c._pic) { const p = (c._pic = this.pic(k)), known = !!CUPS[p]; c._own = own(p); c.style.setProperty('--f', shape(p)[2]); c.innerHTML = `<i class="sh"></i>${known ? `<img class="r" src="${lit(this.C, i, p, 'r')}" alt="" decoding="async"><img src="${lit(this.C, i, p, 'd')}" alt="" decoding="async">` : ''}`; }
    if (bright && !c._ask) { c._ask = true; this.light(k, c._pic); } }
  async light(k, p) {
    const c = this.els[k], n = new Image(), big = this.geo.H * Math.min(2, devicePixelRatio) > 1050 && CUPS[p]; n.className = 'l'; n.alt = ''; n.draggable = false; n.src = lit(this.C, this.list[k], p, big ? 1100 : 640); try { await n.decode(); } catch { return; } if (this.gone || c._pic !== p) return;
    n.style.opacity = n._o = lightAt(Math.abs(wrap(k - this.turn.p, this.list.length))).toFixed(2); c._l?.remove(); c.append(n); c._l = n; }
  /** medium becomes large: the other cup takes its place on the same spot */
  async sized(z) { const k = this.turn.i, i = this.list[k], c = this.els[k]; this.size = z; const p = (i.sizes.find((x) => x.id === z) || i.sizes[0])?.pic || i.pic; if (p === c._pic) return; const pre = ['r', 'd', 640].map((x) => { const m = new Image(); m.src = lit(this.C, i, p, x); return m.decode().catch(() => {}); }); await Promise.all(pre); if (this.gone || this.turn.i !== k || this.size !== z) return; this.dress(k, p); }
  dress(k, p) { const c = this.els[k]; c._pic = null; c._l = null; c._ask = false; c._t = ''; const was = this.size; if (!p) this.size = null; this.fill(k, false); this.size = was; if (p) c._pic = p; c._ask = true; this.light(k, c._pic); this.draw(this.turn.p, false); }
  /* ---------- who stands in front ---------- */
  show(k, now) {
    const { C } = this, i = this.list[k], old = this.size && front !== k ? front : null; front = k; this.size = null; if (old !== null && this.els[old]._pic !== (this.list[old].sizes[0]?.pic || this.list[old].pic)) this.dress(old);
    const h = this.under.firstElementChild; h.style.fontSize = `${this.fs[k].toFixed(1)}px`; h.classList.toggle('two', this.fs[k] === 20.5); h.innerHTML = `<a href="#/drink/${i.id}">${C.name(i)}</a>`; this.under.lastElementChild.innerHTML = C.buy(i); clearTimeout(this.pre); this.pre = setTimeout(() => i.sizes.forEach((x) => ['r', 'd', 640].forEach((n) => { new Image().src = lit(this.C, i, x.pic || i.pic, n); })), 700); const z = this.under.querySelector('[data-size][aria-checked=true]')?.dataset.size; if (z && z !== i.sizes[0].id) this.sized(z);
    for (const a of this.pills) a.toggleAttribute('aria-current', a.dataset.g === i.group); this.glow(i, now); }
  /** the little warmth a drink leaves on the wall behind it; two lights take turns, so a change is only a change of opacity */
  glow(i, now) { const [r, g, b] = i.sizes[0]?.color || i.color || [.8, .5, .3], [a, c] = this.glows, on = this.lamp === a ? c : a, off = on === a ? c : a; on.style.color = `rgb(${[r, g, b].map((v) => Math.round(v * 255)).join(' ')} / ${Math.max(r, g, b) - Math.min(r, g, b) < .2 ? .16 : .24})`; on.style.opacity = 1; off.style.opacity = 0; this.lamp = on; if (now) on.getAnimations?.().forEach((x) => x.finish()); }
  tap(x) { if (x === undefined) return this.open(); const b = this.cups.getBoundingClientRect(), d = (x - b.left - this.geo.W / 2) * this.turn.sign(); let best = 0, near = 1e9; for (let e = -4; e <= 4; e++) { const m = Math.abs(this.place(e).x - d); if (m < near) { near = m; best = e; } } best ? this.turn.by(best) : this.open(); }
  open() { location.hash = `#/drink/${this.list[this.turn.i].id}`; }
  /** at rest: the pill of this group comes into sight and the pictures of the next cups are fetched, never while something moves */
  settle() { if (this.come < 1) return; this.next(); const a = this.pills.find((x) => x.hasAttribute('aria-current')), b = a?.parentElement; if (b && b.scrollWidth > b.clientWidth + 4) b.scrollTo({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' });
    clearTimeout(this.t); this.t = setTimeout(() => idle(() => { if (this.gone || this.turn.on) return; const n = this.list.length; for (let e = 1; e <= (this.geo.small ? 3 : 6); e++) for (const s of [e, -e]) this.fill((((this.turn.i + s) % n) + n) % n, e < 4); }), 160); }
  /* ---------- the one moment: a line of light, then the cups come round to their places from both sides ---------- */
  async begin() {
    this.draw(front, this.come === 1); if (this.come === 1) return this.el.classList.add('up'); const n = this.list.length, near = [0, 1, -1].map((e) => this.els[(((front + e) % n) + n) % n]);
    await Promise.race([Promise.all(near.flatMap((c) => [...c.querySelectorAll('img')].map((m) => m.decode().catch(() => {})))), new Promise((r) => setTimeout(r, 1400))]); if (this.gone) return; this.el.classList.add('up');
    let t0 = 0; const T = 1250, stop = () => { t0 = -1e9; }; this.cups.addEventListener('pointerdown', stop, { once: true, signal: this.ac.signal }); const f = (t) => { if (this.gone) return; t0 ||= t; this.come = clamp((t - t0) / T, 0, 1); if (!this.turn.on) this.draw(this.turn.p, false); if (this.come < 1) requestAnimationFrame(f); else this.turn.on || this.turn.rest(); }; requestAnimationFrame(f); }
  end() { this.gone = true; clearTimeout(this.t); clearTimeout(this.w); this.eye.disconnect(); this.ac.abort(); this.turn.stop(); this.ro.disconnect(); }
}
