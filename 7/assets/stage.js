// The studio: a cup that stands in it, the drink that is made inside its cup, and the films of the steps.
import { shop } from '../../shared/shop.js'; import { warm } from '../../shared/ui/swap.js'; import { Row } from '../../shared/ui/reels.js'; import { t } from './words.js';
export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const small = matchMedia('(max-width: 899px)');
const here = new URL('.', import.meta.url), made = new URL('../made/', here), footage = new URL('../../shared/making/', here);
const ease = 'cubic-bezier(.2,.8,.2,1)';

/** drinks that are made inside their own photographed cup. A second one is one more entry here. */
export const MADE = {
  's-choco-pom': {
    pack: { s: 'film/pom-s.pack', l: 'film/pom-l.pack' }, cup: 'cup_chocopom', done: 'pom-done',
    steps: [{ ar: 'الرمان', en: 'Pomegranate' }, { ar: 'الشوكولاتة', en: 'Chocolate' }, { ar: 'رمان تاني', en: 'More pomegranate' }, { ar: 'الشوكولاتة لحد فوق', en: 'Chocolate to the top' }].map((s, k) => ({ ...s, pic: `pom-${k + 1}` })),
  },
};
// Martin's films by drink. The shake was filmed with coffee and chocolate, so the caramel one shows only what the two share;
// the soft serve on film is mango, so the lotus one shows none.
const SKIP = { 's-soft-lotus': 0, 'milk-shake-banana-salted-caramel': 4 };
let making = null;
export const loadMaking = async () => (making ??= await fetch(new URL('making.json', footage)).then((r) => r.json()).catch(() => ({})));
export const stepsOf = (id) => {
  const e = Object.values(making || {}).find((v) => v.items?.includes(id)); if (!e) return [];
  return e.steps.slice(0, SKIP[id] ?? 9).map((s) => ({ ...s, pic: s.film.replace('.mp4', ''), film: new URL(s.film, footage).href }));
};

// true sizes: where one picture serves two sizes the smaller stands smaller (bottles by volume), and tall things keep inside the frame
const twin = (it) => it.sizes.length > 1 && it.sizes[0].pic === it.sizes[1].pic;
export const scaleOf = (it, size) => { const k = Math.max(0, it.sizes.findIndex((z) => z.id === size)); return twin(it) && !k ? .89 : 1; };
const kind = (it, size) => (it.sizes.find((z) => z.id === size)?.pic || it.sizes[0]?.pic || it.pic)[0];
export const px = () => (small.matches ? 640 : 1100);

/** one cup standing on the floor: its shadow, its reflection, itself. own: where it is made in front of you its last frame stays; everywhere else the approved picture */
export function cup(it, size, p = px(), eager = false, own = false) {
  const url = own && MADE[it.id] ? new URL(`img/${MADE[it.id].done}-${p}.webp`, here).href : shop.img(it, size, p), d = document.createElement('div'); d.className = `cup k-${kind(it, size)}`; d.dataset.of = `${it.id}:${size || ''}`;
  d.innerHTML = `<i class="sh"></i><span class="rf"><img src="${url}" alt="" draggable="false" decoding="async"></span><img class="me" src="${url}" alt="" width="1100" height="1500" draggable="false" ${eager ? 'fetchpriority="high"' : 'decoding="async"'}>`;
  d.style.setProperty('--k', scaleOf(it, size)); return d;
}
/** the same cup in another size: it becomes the larger one from its foot upwards, a fifth of a second, and a newer choice always wins */
export async function resize(box, it, size) {
  const old = box.lastElementChild, id = (box._id = Symbol()); if (old?.dataset.of === `${it.id}:${size}`) return;
  if (old && twin(it) && old.dataset.of.startsWith(it.id + ':')) { old.dataset.of = `${it.id}:${size}`; old.style.setProperty('--k', scaleOf(it, size)); return; }
  const n = cup(it, size); await warm(shop.img(it, size, px())); if (box._id !== id) return;
  const same = old?.dataset.of.startsWith(it.id + ':'), up = it.sizes.findIndex((z) => z.id === size) > 0; box.append(n); const go = [...box.children].slice(0, -1);
  if (still.matches || !go.length) return go.forEach((o) => o.remove());
  const o = { duration: 200, easing: ease }; n.animate([{ opacity: 0, transform: same ? `scale(${up ? .84 : 1.14})` : 'none' }, { opacity: 1, transform: 'none' }], o);
  go.forEach((g) => { g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: same ? `scale(${up ? 1.1 : .9})` : 'none' }], { ...o, fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove()); });
}

/** the film of the contents, frame by frame, read while it arrives: it starts as soon as its first frames are here and never runs ahead of the line */
class Film {
  constructor(canvas, mirror, url) { Object.assign(this, { c: canvas, m: mirror, url, pics: new Map(), k: 0, have: 0 }); this.open = new Promise((ok, no) => { this.ok = ok; this.no = no; }); this.open.catch(() => {}); }
  load() {
    return (this.loading ??= (async () => {
      const r = await fetch(this.url); if (!r.ok) throw new Error(r.status); const rd = r.body.getReader(); let buf = new Uint8Array(1 << 16), len = 0; const ok = this.ok;
      const eat = (v) => { if (len + v.length > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, len + v.length)); b.set(buf); buf = b; } buf.set(v, len); len += v.length; this.buf = buf;
        if (!this.h && len > 4) { const n = new DataView(buf.buffer).getUint32(0, true); if (len >= 4 + n) { this.h = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + n))); let o = 4 + n; this.o = this.h.sizes.map((s) => { const a = o; o += s; return a; }); this.n = this.h.sizes.length; this.c.width = this.h.w; this.c.height = this.h.h; if (this.m) { this.m.width = this.h.w >> 1; this.m.height = this.h.h >> 1; } } }
        if (this.h) { while (this.have < this.n && this.o[this.have] + this.h.sizes[this.have] <= len) this.have++; if (this.have > 14) ok(); } };
      for (;;) { const { done, value } = await rd.read(); if (done) break; eat(value); } ok(); return this;
    })().catch((e) => { this.no(e); throw e; }));
  }
  pic(k) { if (k >= this.have) return null; let p = this.pics.get(k); if (!p) { p = { }; createImageBitmap(new Blob([this.buf.slice(this.o[k], this.o[k] + this.h.sizes[k])], { type: 'image/webp' })).then((i) => { p.i = i; if (this.want === k) this.draw(k); }, () => { p.bad = true; }); this.pics.set(k, p); if (this.pics.size > 36) for (const [j, q] of this.pics) if (q.i && (j < k - 6 || j > k + 16)) { q.i.close(); this.pics.delete(j); } } return p; }
  draw(k) { const p = this.pic(k); if (p?.bad) { this.k = k; return true; } if (!p?.i) return false; const x = this.c.getContext('2d'); x.clearRect(0, 0, this.c.width, this.c.height); x.drawImage(p.i, 0, 0); if (this.m) { const y = this.m.getContext('2d'); y.clearRect(0, 0, this.m.width, this.m.height); y.drawImage(p.i, 0, 0, this.m.width, this.m.height); } this.k = k; return true; }
  show(k) { this.stop(); this.want = k; this.draw(k); }
  stop() { this.run = null; this.want = -1; }
  /** plays from one place to another (0..1). True when it reached the end, false when something newer took over */
  play(a, b) {
    const id = (this.run = Symbol()); this.want = -1; const A = Math.round(a * (this.n - 1)), B = Math.round(b * (this.n - 1)); let q = A, t0 = performance.now();
    return new Promise((ok) => { const f = (n) => { if (this.run !== id) return ok(false); for (let j = 0; j < 9; j++) this.pic(Math.min(B, Math.floor(q) + j)); const w = Math.min(B, q + (Math.min(60, n - t0) / 1000) * this.h.fps); t0 = n; if (this.draw(Math.floor(w))) { q = w; this.tick?.(q / (this.n - 1)); } if (q >= B && this.k === B) return ok(true); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  }
}

/** a cup that can be made in front of you: the contents stand behind the empty photographed cup, the finished picture closes it */
export class Maker {
  constructor(box, id) {
    const m = MADE[id]; this.box = box; this.m = m; box.classList.add('made'); const u = new URL(`${m.cup}-${px()}.webp`, made).href, me = box.querySelector('.me'), rf = box.querySelector('.rf');
    const w = document.createElement('div'); w.className = 'inside'; w.innerHTML = `<canvas></canvas><img src="${u}" alt="" draggable="false">`; me.before(w);
    const r = document.createElement('div'); r.className = 'inside'; r.innerHTML = `<canvas></canvas><img src="${u}" alt="" draggable="false">`; rf.prepend(r);
    this.film = new Film(w.firstChild, r.firstChild, new URL(m.pack[small.matches ? 's' : 'l'], here).href);
    this.film.tick = (p) => this.mark?.(this.ends.findLastIndex((e, k) => k < this.ends.length - 1 && p >= e - .001));
  }
  get ends() { return this.film.h?.steps || [0, .244, .542, .756, 1]; }
  /** runs from a place (0..1) to the end as one film; then the finished cup stands there. Whatever is newer takes over */
  async play(from = 0) {
    const id = (this.id = Symbol()); this.running = true; this.box.classList.add('empty'); this.film.load().catch(() => this.id === id && this.finish());
    try { await Promise.race([this.film.open, new Promise((_, no) => setTimeout(no, 6000))]); if (!this.film.h) throw 0; } catch { if (this.id === id) this.finish(); return; }
    if (this.id === id && await this.film.play(from, 1) && this.id === id) this.finish();
  }
  /** rests where it is; play(at) goes on from there */
  pause() { if (!this.running) return; this.id = null; this.running = false; this.film.stop(); this.at = this.film.k / ((this.film.n || 2) - 1); this.mark?.(-1); }
  finish() { this.id = null; this.running = false; this.at = 0; this.film.stop(); this.box.classList.remove('empty'); this.mark?.(-1); }
}
export const PLAY = '<i class="go1" aria-hidden="true"></i>';
const rows = new Set();
/** films that run by themselves, one after the other, while their box stands in the middle of the screen; a press jumps to one or stops the running one.
 *  The strip moves along with the running one, never the page */
export function films(box, el, src) {
  for (const r of rows) if (!r.box.isConnected) { r.end(); rows.delete(r); }
  const along = (k) => { if (box.scrollWidth < box.clientWidth + 5) return; const a = box.getBoundingClientRect(), b = el[k].getBoundingClientRect(); box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: still.matches ? 'auto' : 'smooth' }); };
  const row = new Row(box, el.map((e, k) => ({ el: e, src: src[k] })), { change: along }), held = () => box.classList.toggle('held', row.held); held(); rows.add(row);
  return { row, press: (k) => { row.toggle(k); held(); } };
}
/** the steps under a drink: Martin's own films, running in their pictures. Where the cup itself is made in front of you (maker) the steps follow it,
 *  and a press lets the making go on from that step to the end. wait: a drink that is only passed by fetches nothing */
export function steps(el, id, { maker = null, wait = 0, big = false } = {}) {
  el._stop?.(); el._stop = null; const list = maker ? maker.m.steps : stepsOf(id); el.hidden = !list.length; el.innerHTML = ''; if (!list.length) return;
  el.className = `steps n${list.length}`; el.innerHTML = `<p class="cap"><b>${t('how')}</b><span></span></p><div class="row" role="group" aria-label="${t('how')}">${list.map((s) => `<button type="button" aria-label="${shop.t(s)}"><span class="pic"><img src="${big ? s.film.replace('.mp4', '.webp') : new URL(`img/steps/${s.pic}.webp`, here).href}" alt="" width="240" height="320" loading="lazy" draggable="false">${PLAY}</span><em>${shop.t(s)}</em></button>`).join('')}</div>`;
  const row = el.querySelector('.row'), bs = [...row.children], pics = bs.map((b) => b.firstElementChild), says = el.querySelector('.cap span'), at = (e) => bs.indexOf(e.target.closest('button'));
  new MutationObserver(() => { const k = row.dataset.run ? pics.findIndex((p) => p.classList.contains('on')) : -1; says.textContent = k < 0 ? '' : shop.t(list[k]); }).observe(row, { attributes: true, subtree: true, attributeFilter: ['class', 'data-run'] });
  if (maker) { let on = -1; maker.mark = (k) => { if (k === on) return; on = k; if (k < 0) delete row.dataset.run; else row.dataset.run = 1; pics.forEach((p, j) => p.classList.toggle('on', j === k)); };
    row.onclick = (e) => { const k = at(e); if (k >= 0) maker.running && k === on ? maker.finish() : maker.play(maker.ends[k]); }; el._stop = () => { maker.finish(); maker.mark = null; }; return; }
  let f = null; const start = () => { clearTimeout(timer); f ??= films(row, pics, list.map((s) => s.film)); }, timer = setTimeout(start, wait);
  row.onclick = (e) => { const k = at(e); if (k >= 0) { start(); f.press(k); } }; el._stop = () => { clearTimeout(timer); f?.row.end(); };
}
