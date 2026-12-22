// Films of the making that run by themselves, one after the other like one film, while they stand in the middle of the screen.
//   const row = new Row(box, [{ el, src }, ...], { move: (k) => slider.go(k), change: (k) => caption(k) });
//   row.to(k) from a swipe · row.toggle(k) from a press: another film jumps there, the running one stops · row.end()
// box carries data-run="1" while a film moves; el carries class "on" and its video class "up" (opacity) while it is the one shown.
// Nothing is fetched before the box is near the middle of the screen, then only this film and the next.
// One row at a time on a page: the one reached last runs and the one before rests; when that one leaves, the other goes on.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), quiet = () => calm.matches || !!navigator.connection?.saveData;
let near = [];   // the rows in the middle of the screen, the one that may run last
const lead = (row) => { near = [...near.filter((r) => r !== row && r.box.isConnected), row]; near.slice(0, -1).forEach((r) => r.rest()); };
const far = ({ box }) => { const b = box.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - innerHeight / 2); };
export class Row {
  constructor(box, films, { move, change } = {}) {
    Object.assign(this, { box, films, move, change, k: 0, held: quiet() });
    this.eye = new IntersectionObserver((e) => (e.at(-1).isIntersecting ? this.come() : this.leave()), { rootMargin: '-22% 0px -22% 0px' });
    this.out = new IntersectionObserver((e) => { if (!e.at(-1).isIntersecting) this.leave(); });   // pressed at the edge of the screen, then scrolled away
    this.eye.observe(box); this.out.observe(box);
    this.vis = () => (document.hidden ? this.rest() : this.run());
    document.addEventListener('visibilitychange', this.vis);
  }
  get seen() { return near.at(-1) === this; }
  come() {
    const now = near.at(-1); this.at = performance.now();
    if (now && now !== this && this.at - now.at < 120 && far(now) < far(this)) near = [this, ...near.filter((r) => r !== this)];   // two came at once, after a jump: the one nearer the middle runs
    else { lead(this); this.run(); }
  }
  leave() {
    const mine = this.seen; near = near.filter((r) => r !== this); this.rest();
    if (quiet()) this.held = true;
    if (mine) near.at(-1)?.run();
  }
  film(k) {
    const f = this.films[k];
    if (f.v) return f.v;
    const v = (f.v = document.createElement('video'));
    v.muted = v.defaultMuted = v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1; v.preload = 'auto'; v.loop = this.films.length < 2;
    v.onended = () => { if (this.k === k && this.box.dataset.run) this.go((k + 1) % this.films.length, true); };
    v.src = f.src; f.el.append(v);
    return v;
  }
  // a film that is neither shown nor next gives its memory back; phones keep only a few videos alive
  drop(f) {
    const old = f.v; f.v = null; old.onended = null;
    setTimeout(() => { old.pause(); old.removeAttribute('src'); old.load(); old.remove(); }, 260);
  }
  run() {
    if (this.held || !this.seen || document.hidden || !this.box.isConnected) return;
    const k = this.k, v = this.film(k);
    if (v.ended) v.currentTime = 0;
    v.play().then(() => {
      if (this.k !== k) return;
      this.box.dataset.run = 1;
      const n = (k + 1) % this.films.length;
      this.films.forEach((f, i) => {
        f.el.classList.toggle('on', i === k); f.v?.classList.toggle('up', i === k);
        if (i !== k && i !== n && f.v) this.drop(f);
      });
      if (n !== k) this.film(n);
    }).catch(() => { if (this.k === k && v.paused && this.seen) this.rest(); });
  }
  rest() { delete this.box.dataset.run; this.films.forEach((f) => f.v?.pause()); }
  go(k, self) {
    this.films[this.k].v?.pause(); this.k = k;
    const v = this.films[k].v; if (v) v.currentTime = 0;
    if (self) this.move?.(k);
    this.change?.(k); this.run();
  }
  to(k) { if (k !== this.k) this.go(k); }
  toggle(k) {
    if (k === this.k && this.box.dataset.run) { this.held = true; return this.rest(); }
    this.held = false; lead(this);
    k === this.k ? this.run() : this.go(k);
  }
  end() {
    this.eye.disconnect(); this.out.disconnect(); near = near.filter((r) => r !== this); document.removeEventListener('visibilitychange', this.vis);
    this.films.forEach((f) => { if (f.v) this.drop(f); f.el.classList.remove('on'); });
    delete this.box.dataset.run;
  }
}
