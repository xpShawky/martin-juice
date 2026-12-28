// The menu in words: one cup under the lamp, its colour on the wall, and beside it the names of all drinks. The name in the middle is the cup you see; turn the cup or press a name.
export default {
  cls: 'names', room: () => '',
  geo(g) { if (!g.big) g.h = Math.max(230, g.h - 92); g.foot = Math.round(g.h * .13); g.F = (g.h - g.foot) / (g.big ? .88 : .84); g.far = 1.6; g.rh = g.big ? Math.min(g.h * .235, 128) : 52; g.off = g.big ? -Math.min(g.W * .19, 330) : 0; }, step: (g) => (g.big ? g.W * .16 : g.W * .56),
  layout: (d, g) => ({ x: g.off + d * g.step * .8, y: 0, s: 1 - .1 * Math.min(1, Math.abs(d)), r: 0, o: Math.max(0, 1 - Math.abs(d) * 1.7), z: 100 - Math.round(Math.abs(d) * 10) }),
  begin(s) { const C = s.C, o = document.createElement('ol'); o.className = 'words13'; o.innerHTML = s.all.map((i) => `<li><button type="button" data-to="${i.id}">${C.name(i)}</button></li>`).join(''); s.el.querySelector('.ct-front').before(o); this.li = [...o.children]; this.fit(s); document.fonts.ready.then(() => this.li && this.fit(s)); },
  /* one line for every name: a long one is set smaller */
  fit(s) { s.el.style.setProperty('--rh', s.g.rh + 'px'); if (!this.li) return; const B = this.li.map((e) => e.firstChild), most = s.g.big ? s.g.W * .43 : s.g.W - 32; B.forEach((b) => { b.style.fontSize = ''; }); const size = parseFloat(getComputedStyle(B[0]).fontSize), w = B.map((b) => b.offsetWidth); B.forEach((b, k) => { if (w[k] > most) b.style.fontSize = `${(size * most / w[k]).toFixed(1)}px`; }); this.move(s.s?.p ?? 0, s); },
  move(p, s) { const r = s.g.rh, near = s.g.big ? 2.6 : 1.6; this.li?.forEach((e, k) => { const d = s.off(k, p), a = Math.abs(d); if (a > near) { if (e.style.visibility !== 'hidden') e.style.visibility = 'hidden'; return; } e.style.visibility = 'visible'; const q = Math.min(1, a); e.style.transform = `translate3d(0,${(d * r * (1 - .1 * q)).toFixed(1)}px,0) scale(${(1 - .46 * q).toFixed(3)})`; e.style.opacity = (a <= 1 ? 1 - .62 * a : .38 - .22 * (a - 1)).toFixed(3); }); },
  change(i, s) { this.li?.forEach((e, k) => e.toggleAttribute('data-on', k === s.i)); },
  end() { this.li = null; },
};
