// A few video elements that walk from film to film. At most `n` exist, so at most `n` ever decode.
// want([{ box, film, play }]): the first is loaded first, the next only when it can play to its end; a newer wish cancels the older.
// A phone that will not start a film by itself (data saver, low battery) gets the same film drawn on a canvas: ../shared/ui/reel-canvas.js.
import { canReel, reel } from '../../shared/ui/reel-canvas.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)'); let locked = false;
/** data saving, reduced motion or a line that is really slow: pictures only. The browser's "3g" is a guess and is often said of good lines,
 *  so it counts only with a low speed beside it; once a film has played well the guess is not asked again, and two slow films settle it the other way */
let good = false, late = 0;
export const lean = () => { const c = navigator.connection; return calm.matches || (!good && late > 1 && /^(slow-2g|2g)$/.test(c?.effectiveType || '')); };
export class Pool {
  constructor(n, onTime) { this.onTime = onTime; this.slots = Array.from({ length: n }, () => this.make({ box: null, film: null, play: false })); this.list = []; for (const n of ['pointerup', 'touchend', 'scrollend']) addEventListener(n, () => this.slots.forEach((s) => s.play && s.box && s.v.paused && this.start(s)), { passive: true, capture: true }); document.addEventListener('visibilitychange', () => this.slots.forEach((s) => s.box && s.play && (document.hidden ? s.v.pause() : this.start(s)))); }
  make(s) { const onTime = this.onTime, v = (s.v = locked ? reel() : document.createElement('video')); v.muted = v.loop = v.playsInline = true; for (const a of ['muted', 'playsinline', 'loop', 'disablepictureinpicture']) v.setAttribute(a, ''); v.preload = 'auto'; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); const mine = () => s.v === v; v.addEventListener('playing', () => mine() && this.show(s)); v.addEventListener('pause', () => { if (mine() && s.play && s.box && !document.hidden && !v.ended) setTimeout(() => mine() && s.play && s.box && v.paused && this.start(s), 120); }); v.addEventListener('timeupdate', () => { if (!mine() || !s.play || !s.box) return; if (v.currentTime > .06) v.classList.add('on'); if (v.classList.contains('on')) onTime?.(s.box, s.film, v.currentTime); }); return s; }
  /** the browser said no: this film is drawn from here on, and every one after it */
  redraw(s) { const old = s.v; old.pause(); old.remove(); old.removeAttribute('src'); old.load(); this.make(s); if (s.box) { s.v.src = s.film.src; s.box.append(s.v); if (s.play) this.start(s); } }
  show(s) { const on = () => s.box && s.play && s.v.classList.add('on'); s.v.requestVideoFrameCallback ? s.v.requestVideoFrameCallback(on) : requestAnimationFrame(on); }
  start(s, again = 0) { if (locked && s.v.tagName === 'VIDEO') return this.redraw(s); const v = s.v; if (!document.hidden) v.play().catch((e) => { if (s.v !== v) return; if (canReel && !locked && /NotAllowed|NotSupported/.test(e.name)) { locked = true; return this.redraw(s); } if (again < 4) setTimeout(() => s.play && s.box && s.v.paused && this.start(s, again + 1), 250 * (again + 1)); }); }
  drop(s) { s.v.pause(); s.v.classList.remove('on'); s.v.remove(); if (s.film) { s.v.removeAttribute('src'); s.v.load(); } s.box = s.film = null; s.play = false; }
  of(box) { return this.slots.find((s) => s.box === box)?.v; }
  async want(list) { list = lean() ? [] : list.filter((x) => x.box && x.film).slice(0, this.slots.length); const id = (this.id = Symbol());
    for (const s of this.slots) if (s.box && !list.some((x) => x.box === s.box && x.film.id === s.film.id)) this.drop(s);
    for (const x of list) { let s = this.slots.find((q) => q.box === x.box); if (!s) continue; s.play = x.play !== false; s.play ? this.start(s) : s.v.pause(); }
    for (const x of list) { let s = this.slots.find((q) => q.box === x.box); if (!s) { s = this.slots.find((q) => !q.box); s.box = x.box; s.film = x.film; s.play = x.play !== false; s.v.src = x.film.src; x.box.append(s.v); if (s.play) this.start(s); }
      if (s.v.readyState < 4) await new Promise((ok) => { const t = setTimeout(() => { if (this.id === id && !document.hidden) late++; ok(); }, 7000), f = (e) => { clearTimeout(t); if (e.type === 'canplaythrough') { good = true; late = 0; } ok(); }; s.v.addEventListener('canplaythrough', f, { once: true }); s.v.addEventListener('error', f, { once: true }); }); if (this.id !== id) return; } }
  stop() { this.want([]); }
}
