// The drink that is made in front of you: pomegranate falls into the cup, chocolate comes down over it, twice. A film of transparent pictures in one file,
// drawn on a canvas over the photographed empty cup; its last picture is the finished drink itself. It runs, the drink stands a while, and it is made again.
export const still = matchMedia('(prefers-reduced-motion: reduce)'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), HOLD = 4200, FADE = 450;
/** read while it arrives: it starts as soon as its first pictures are here and never runs ahead of the line */
class Film {
  constructor(canvas, url) { Object.assign(this, { c: canvas, url, pics: new Map(), k: 0, have: 0 }); this.open = new Promise((ok, no) => { this.ok = ok; this.no = no; }); this.open.catch(() => {}); }
  load() {
    return (this.loading ??= (async () => {
      const r = await fetch(this.url); if (!r.ok) throw new Error(r.status); const rd = r.body.getReader(); let buf = new Uint8Array(1 << 16), len = 0;
      const eat = (v) => { if (len + v.length > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, len + v.length)); b.set(buf); buf = b; } buf.set(v, len); len += v.length; this.buf = buf;
        if (!this.h && len > 4) { const n = new DataView(buf.buffer).getUint32(0, true); if (len >= 4 + n) { this.h = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + n))); let o = 4 + n; this.o = this.h.sizes.map((s) => { const a = o; o += s; return a; }); this.n = this.h.sizes.length; this.c.width = this.h.w; this.c.height = this.h.h; } }
        if (this.h) { while (this.have < this.n && this.o[this.have] + this.h.sizes[this.have] <= len) this.have++; if (this.have > 14) this.ok(); } };
      for (;;) { const { done, value } = await rd.read(); if (done) break; eat(value); } this.ok();
    })().catch((e) => { this.no(e); }));
  }
  pic(k) { if (k >= this.have) return null; let p = this.pics.get(k); if (!p) { p = {}; createImageBitmap(new Blob([this.buf.slice(this.o[k], this.o[k] + this.h.sizes[k])], { type: 'image/webp' })).then((i) => { p.i = i; }, () => { p.bad = true; }); this.pics.set(k, p); if (this.pics.size > 36) for (const [j, q] of this.pics) if (q.i && (j < k - 6 || j > k + 16)) { q.i.close(); this.pics.delete(j); } } return p; }
  draw(k) { const p = this.pic(k); if (p?.bad) return true; if (!p?.i) return false; const x = this.c.getContext('2d'); x.clearRect(0, 0, this.c.width, this.c.height); x.drawImage(p.i, 0, 0, this.c.width, this.c.height); this.k = k; return true; }
  clear() { this.c.getContext('2d').clearRect(0, 0, this.c.width, this.c.height); this.pics.forEach((p) => p.i?.close()); this.pics.clear(); }
  stop() { this.run = null; }
  /** plays to the end. True when it reached it, false when something newer took over */
  play() { const id = (this.run = Symbol()), B = this.n - 1; let q = 0, t0 = performance.now(); return new Promise((ok) => { const f = (n) => { if (this.run !== id) return ok(false); for (let j = 0; j < 9; j++) this.pic(Math.min(B, Math.floor(q) + j)); const w = Math.min(B, q + (Math.min(60, n - t0) / 1000) * this.h.fps); t0 = n; if (this.draw(Math.floor(w))) { q = w; this.tick?.(q / B); } if (q >= B && this.k === B) return ok(true); requestAnimationFrame(f); }; requestAnimationFrame(f); }); }
}
export class Pour {
  /** box holds <img class="empty"><canvas><img class="done">; step(k) says which part of the making is on, -1 when the drink is finished */
  constructor(box, url, step) { this.box = box; this.step = step; this.film = new Film(box.querySelector('canvas'), url); this.film.tick = (p) => { const s = this.film.h.steps, k = s.findLastIndex((e, j) => j < s.length - 1 && p >= e - .001); if (k !== this.on) step?.(this.on = k); };
    if (still.matches) return void box.classList.add('full'); this.eye = new IntersectionObserver((e) => { this.seen = e.at(-1).isIntersecting; this.seen ? this.go() : this.rest(); }, { threshold: .35 }); this.eye.observe(box); this.vis = () => (document.hidden ? this.rest() : this.seen && this.go()); document.addEventListener('visibilitychange', this.vis); }
  async go() {
    if (this.id || !this.eye) return; const id = (this.id = Symbol()), mine = () => this.id === id; this.film.load();
    try { await Promise.race([this.film.open, wait(9000).then(() => { throw 0; })]); if (!this.film.h) throw 0; } catch { if (mine()) this.rest(); return; }
    while (mine()) { if (this.box.classList.contains('full')) { this.film.clear(); this.box.classList.remove('full'); await wait(FADE); if (!mine()) return; } if (!await this.film.play() || !mine()) return; this.box.classList.add('full'); this.step?.(this.on = -1); await wait(HOLD); } }
  /** out of sight, or no film: the finished drink stands there */
  rest() { this.id = null; this.film.stop(); this.box.classList.add('full'); this.step?.(this.on = -1); }
  end() { this.id = null; this.film.stop(); this.eye?.disconnect(); this.eye = null; if (this.vis) document.removeEventListener('visibilitychange', this.vis); if (this.film.h) this.film.clear(); }
}
