// The phone: one film fills the screen, the next is one swipe up, the finished cup one swipe to the side. The browser's own scrolling carries it.
import { $, $$, name, film, picture, one, buy, wake, feedList } from './parts.js'; import { Pool } from './player.js';
const CUP = { x: 50, y: 36, h: 66, w: 150 };
export class Feed {
  constructor(el, { start = 0, last = '', onChange, onOpen } = {}) {
    this.el = el; this.list = feedList(); this.films = this.list.map(film); this.onChange = onChange; this.i = -1; const far = (h, k) => (k ? h.replaceAll('<img src=', '<img data-src=').replace(/(class="bg") src=/g, '$1 data-src=') : h);
    el.innerHTML = this.list.map((i, k) => { const f = this.films[k]; return far(`<section class="shot" data-k="${k}" aria-label="${name(i)}"><div class="side" tabindex="-1"><div class="pane" data-hand-id="${i.id}">${picture(i, CUP)}</div>${f ? '<div class="pane two"></div>' : ''}</div><div class="over"><h2><a href="#/drink/${i.id}">${name(i)}</a></h2>${buy(i)}</div></section>`, k); }).join('') + last;
    this.s = $$('.shot', el); this.pool = new Pool(2);
    el.addEventListener('scroll', (e) => { if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; const k = Math.round(el.scrollTop / Math.max(1, el.clientHeight)); if (k !== this.i) this.at(k); }); }, { passive: true });
    el.addEventListener('click', (e) => { const p = e.target.closest('.pane'); if (p) onOpen?.(this.list[+p.closest('.shot').dataset.k], $('.film,.cup', p)); });
    this.ro = new ResizeObserver(() => { el.scrollTop = Math.max(0, this.i) * el.clientHeight; }); if (start) el.scrollTop = start * el.clientHeight; this.at(start); this.ro.observe(el);
  }
  at(k) { this.i = k; for (const j of [k, k + 1, k - 1]) { const s = this.s[j]; if (!s) continue; wake(s); const two = $('.two', s); if (two && !two.innerHTML && j === k) two.innerHTML = one(this.list[j], CUP); } this.play(); this.onChange?.(k); }
  /** this film plays, the next one is only fetched, and only when this one can run to its end */
  play() { const b = (k, play) => ({ box: $('.film', this.s[k]), film: this.films[k], play }); let n = this.i + 1; while (n < this.films.length && !this.films[n]) n++; const l = []; if (this.films[this.i]) l.push(b(this.i, true)); if (this.films[n]) l.push(b(n, false)); this.pool.want(l); }
  go(k, smooth) { const far = Math.abs(k - this.i) > 1; this.el.scrollTo({ top: k * this.el.clientHeight, behavior: smooth && !far ? 'smooth' : 'instant' }); }
  end() { this.pool.stop(); this.ro.disconnect(); }
}
