// The first screen: one large cup in full light, its two neighbours behind it, all three on a calm reflection. It turns by itself every 3.5 s until a hand takes over.
import { Turn, wrap, owed } from './turn.js'; import { CUPS } from './cups.js';
const at = (f) => new URL(f, import.meta.url).href, still = matchMedia('(prefers-reduced-motion:reduce)'), idle = window.requestIdleCallback || ((f) => setTimeout(f, 200)), lerp = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t);
/** what stands here: a juice between a coffee and a gelato, so that the first look says what Martin sells. All of them have a price */
const ROW = ['fresh-juices-mango', 'iced-coffee-iced-caramel-macchiato', 'fresh-juices-strawberry', 'milk-shake-banana-salted-caramel', 'fresh-juices-kiwi', 'boba-drink-mango-smothie', 'coffee-latte', 'iced-coffee-mocha-coconut-shake', 'coffee-affogato'];
const picOf = (i, z) => i.sizes.find((x) => x.id === z)?.pic || i.sizes[0]?.pic || i.pic, high = (i, z) => (i.photo ? .92 : CUPS[picOf(i, z)]?.[0] || .9);
/** a small cup is a little smaller than a tall one, not as much as in life: each of them has to fill the light */
const own = (h) => Math.pow(h / .92, .42);
let front = 0, hands = false;                                                  // who stood in front when the page was left, and whether somebody stopped the turning
const EVERY = 3500;

export class Trio {
  constructor(el, C, { first, words }) {
    const q = (s) => el.querySelector(s); Object.assign(this, { el, C, words, cups: q('.cups'), mid: q('.front .mid'), hold: q('[data-hold]'), ac: new AbortController(), size: null, seen: true, last: performance.now() - 500 });
    this.list = ROW.map((id) => C.shop.items.find((i) => i.id === id && i.sizes.length && !C.shop.out(id))).filter(Boolean); if (this.list.length < 5) this.list = C.shop.items.filter((i) => i.sizes.length).slice(0, 12); front = Math.min(front, this.list.length - 1);
    this.cups.innerHTML = this.list.map(() => '<div class="cup"></div>').join(''); this.els = [...this.cups.children];
    this.turn = new Turn(this.cups, { n: this.list.length, at: front, sign: () => (C.shop.dir === 'rtl' ? -1 : 1), step: () => this.geo.D, draw: (p, r) => this.draw(p, r), change: (k) => this.show(k), tap: (x) => this.tap(x), hold: () => this.stop() });
    this.fit(); this.show(front); const o = { signal: this.ac.signal };
    // a finger that is on its way to the button when the cup changes gets the drink it was looking at
    el.addEventListener('pointerdown', (e) => { if (!e.target.closest('.front')) return; const late = performance.now() - this.last < 420 && e.target.closest('[data-add],[data-size],h2'); if (!hands) this.stop(); if (late) { this.last = -1e9; this.turn.by(-1); owed(this.mid, late); } }, { capture: true, ...o });
    el.addEventListener('click', (e) => { const a = e.target.closest('[data-turn]'), z = e.target.closest('[data-size]'); if (a) { this.stop(); this.turn.by(+a.dataset.turn); } else if (z) { this.stop(); this.sized(z.dataset.size); } else if (e.target.closest('[data-hold]')) { hands ? this.play() : this.stop(); } }, o);
    el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && !e.target.closest('[data-hold]')) this.stop(); }, o); document.addEventListener('visibilitychange', () => this.next(), o);
    this.eye = new IntersectionObserver((l) => { this.seen = l.at(-1).isIntersecting; this.next(); }, { threshold: .5 }); this.eye.observe(this.cups);
    this.ro = new ResizeObserver(() => { if (innerWidth !== this.geo.W0 || Math.abs(this.cups.offsetHeight - this.geo.h) > 1) { this.fit(); this.turn.rest(); } }); this.ro.observe(this.cups);
    document.fonts.ready.then(() => { if (this.gone) return; this.fit(); this.show(this.turn.i); this.turn.rest(); }); if (still.matches) hands = true; this.mark(); this.begin(first);
  }
  /* ---------- places ---------- */
  fit() {
    const W = this.cups.clientWidth, h = this.cups.offsetHeight, small = innerWidth < 900, foot = small ? Math.min(60, h * .17) : Math.max(60, h * .155), F = Math.min(h - foot - (small ? 4 : 10), W / (small ? 1.42 : 1.72)), D = small ? Math.min(W * .372, F * .7) : Math.min(W * .365, F * .86); this.geo = { W, W0: innerWidth, h, small, foot, F, D, side: small ? .54 : .6 };
    const s = this.el.style; s.setProperty('--F', `${F.toFixed(1)}px`); s.setProperty('--foot', `${foot.toFixed(1)}px`);
    const c = (this.ink ||= document.createElement('canvas').getContext('2d')), room = small ? innerWidth - 120 : Math.min(W - 160, 560), base = small ? 28 : Math.max(38, Math.min(54, innerWidth * .032)); c.font = `800 ${base}px ${getComputedStyle(this.mid.firstElementChild).fontFamily}`; this.fs = this.list.map((i) => { const x = room / c.measureText(this.C.t(i.name)).width; return x >= 1 ? base : small && x < .8 ? 20.5 : base * x; });
  }
  draw(p, resting) {
    const G = this.geo, n = this.list.length, g = this.turn.sign();
    for (let k = 0; k < n; k++) { const c = this.els[k], d = wrap(k - p, n), m = Math.abs(d), off = m > 1.7; if (c._off !== off) { c._off = off; c.style.visibility = off ? 'hidden' : ''; } if (off) continue; this.fill(k);
      const e = Math.min(1, m), s = (m < 1 ? lerp(1, G.side, soft(m)) : lerp(G.side, .4, Math.min(1, m - 1))) * c._own, x = Math.sign(d) * (m < 1 ? m : 1 + (m - 1) * .5) * G.D, y = -G.F * .055 * e, o = m <= 1 ? 1 : Math.max(0, 1 - (m - 1) * 1.8);
      const t = `translate3d(${(x * g).toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`; if (c._t !== t) c.style.transform = c._t = t; const z = 90 - Math.round(m * 10); if (c._z !== z) c.style.zIndex = c._z = z; const v = o.toFixed(2); if (c._o !== v) c.style.opacity = c._o = v; }
    if (resting) { clearTimeout(this.w); this.w = setTimeout(() => idle(() => { if (!this.gone && !this.turn.on) for (const e of [2, -2, 3]) this.fill((((this.turn.i + e) % n) + n) % n); }), 120); this.next(); }
  }
  /* ---------- pictures ---------- */
  fill(k) { const c = this.els[k]; if (!c._pic) this.dress(k); }
  dress(k, z) { const c = this.els[k], i = this.list[k], p = picOf(i, z), h = high(i, z), px = this.geo.F / h * Math.min(2, devicePixelRatio) > 1000 ? 1100 : 640; c._pic = p; c._own = own(h); c.style.setProperty('--h', h); c.innerHTML = `${i.photo || !CUPS[p] ? '' : `<img class="r" src="${at(`mirror/${p}.webp`)}" alt="" decoding="async">`}<img class="l" src="${this.C.shop.img(i, z || i.sizes[0].id, px)}" alt="" draggable="false" decoding="async">`; c._t = ''; }
  /** medium becomes large: the other cup takes the same place, as soon as it is unpacked */
  async sized(z) { const k = this.turn.i, i = this.list[k]; this.size = z; if (picOf(i, z) === this.els[k]._pic) return; const m = [this.C.shop.img(i, z, this.geo.F * Math.min(2, devicePixelRatio) > 860 ? 1100 : 640), at(`mirror/${picOf(i, z)}.webp`)].map((s) => { const n = new Image(); n.src = s; return n.decode().catch(() => {}); }); await Promise.all(m); if (this.gone || this.turn.i !== k || this.size !== z) return; this.dress(k, z); this.draw(this.turn.p, false); }
  /* ---------- who stands in front ---------- */
  show(k) {
    const { C } = this, i = this.list[k]; if (this.size && front !== k && this.els[front]?._pic !== picOf(this.list[front])) { this.dress(front); } front = k; this.size = null; const [h, b] = this.mid.children; h.style.fontSize = `${this.fs[k].toFixed(1)}px`; h.classList.toggle('two', this.fs[k] === 20.5); h.innerHTML = `<a href="#/drink/${i.id}">${C.name(i)}</a>`; b.innerHTML = C.buy(i);
    clearTimeout(this.pre); this.pre = setTimeout(() => i.sizes.slice(1).forEach((x) => { if ((x.pic || i.pic) !== (i.sizes[0].pic || i.pic)) [this.C.shop.img(i, x.id, this.geo.F * Math.min(2, devicePixelRatio) > 860 ? 1100 : 640), at(`mirror/${picOf(i, x.id)}.webp`)].forEach((u) => { new Image().src = u; }); }), 700); const z = b.querySelector('[data-size][aria-checked=true]')?.dataset.size; if (z && z !== i.sizes[0].id) this.sized(z); }
  tap(x) { if (x === undefined) return this.open(); const b = this.cups.getBoundingClientRect(), d = (x - b.left - b.width / 2) * this.turn.sign(), e = Math.abs(d) < this.geo.D * .55 ? 0 : Math.sign(d); e ? this.turn.by(e) : this.open(); }
  open() { location.hash = `#/drink/${this.list[this.turn.i].id}`; }
  /* ---------- by itself ---------- */
  next() { clearTimeout(this.t); if (hands || this.gone || !this.seen || document.hidden || this.turn.held) return; this.t = setTimeout(() => { if (this.gone || hands || !this.seen || document.hidden) return; this.last = performance.now(); this.turn.by(1, true); }, Math.max(1500, Math.min(EVERY, EVERY - (performance.now() - this.last)))); }
  stop() { hands = true; clearTimeout(this.t); this.mark(); } play() { hands = false; this.mark(); this.last = performance.now(); this.turn.by(1, true); }
  mark() { const w = this.C.shop.lang, W = this.words[w]; this.hold.innerHTML = hands ? this.C.ico.play : this.C.ico.pause; this.hold.setAttribute('aria-label', hands ? W.run : W.stop); }
  /** the light comes on: the front cup first, then the two behind it */
  async begin(first) { this.draw(front, false); const n = this.list.length, near = [0, 1, -1].map((e) => this.els[(((front + e) % n) + n) % n]); if (!first || still.matches) { this.el.classList.add('up'); return this.next(); }
    near[1].classList.add('late'); near[2].classList.add('late'); await Promise.race([Promise.all(near.map((c) => c.querySelector('.l').decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1400))]); if (this.gone) return; this.el.classList.add('up'); this.last = performance.now() - 500; setTimeout(() => { near[1].classList.remove('late'); near[2].classList.remove('late'); }, 1300); this.next(); }
  end() { this.gone = true; clearTimeout(this.t); clearTimeout(this.w); this.ac.abort(); this.turn.stop(); this.ro.disconnect(); this.eye.disconnect(); }
}
