// Films of the making that run by themselves, one after the other like one film, while they stand in the middle of the screen.
//   const row = new Row(box, [{ el, src }, ...], { move: (k) => slider.go(k), change: (k) => caption(k) });
//   row.to(k) from a swipe · row.toggle(k) from a press: another film jumps there, the running one stops · row.end()
// box carries data-run="1" while a film moves; el carries class "on" and its video class "up" (opacity) while it is the one shown.
// Nothing is fetched before the box is near the middle of the screen, then only this film and the next.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export class Row {
  constructor(box, films, { move, change } = {}) {
    Object.assign(this, { box, films, move, change, k: 0, seen: false, held: calm.matches || !!navigator.connection?.saveData });
    this.eye = new IntersectionObserver((e) => { this.seen = e.at(-1).isIntersecting; this.seen ? this.run() : this.rest(); }, { rootMargin: '-22% 0px -22% 0px' });
    this.eye.observe(box);
    this.vis = () => (document.hidden ? this.rest() : this.run());
    document.addEventListener('visibilitychange', this.vis);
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
    this.held = false; this.seen = true;
    k === this.k ? this.run() : this.go(k);
  }
  end() {
    this.eye.disconnect(); document.removeEventListener('visibilitychange', this.vis);
    this.films.forEach((f) => { if (f.v) this.drop(f); f.el.classList.remove('on'); });
    delete this.box.dataset.run;
  }
}
