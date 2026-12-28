// Where the one line goes after the first screen: down the side, along every shelf, through the bottles as a wave, up as a turn of soft serve,
// past the branches, and at the end it writes the name. Everything is read from the page itself.
import { Line, Thread } from './thread.js'; import { shape, threadColor } from './shapes.js';
const $ = (q, e) => e.querySelector(q), $$ = (q, e) => [...e.querySelectorAll(q)];
/** a cup of soft serve in one stroke, as a hand draws it: the foot, one side, the rim, the other side and back, then turn on turn up to the curl */
const SOFT = [.28, 1.41, .5, 1.44, .7, 1.42, .75, 1.35, .81, 1.12, .87, .89, .87, .83, .8, .855, .5, .89, .2, .855, .13, .83, .13, .89, .19, 1.12, .255, 1.38, .19, 1.12, .13, .89, .1, .8, .035, .73, .1, .645, .5, .7, .86, .62, .93, .53, .84, .445, .5, .51, .2, .455, .13, .37, .22, .29, .5, .345, .73, .28, .775, .21, .69, .145, .5, .19, .385, .14, .4, .06, .52, .01, .6, .05];
export class Road {
  constructor(root, hero, C) { Object.assign(this, { root, hero, C }); this.thread = new Thread($('.thread.back', root), $('.thread.front', root)); }
  lay() {
    const { root, C, hero } = this, B = root.getBoundingClientRect(), W = B.width, big = C.wide.matches, q = C.shop.dir === 'rtl' ? -1 : 1, edge = big ? Math.max(20, (W - 1560) / 2 - 24) : 7, side = (d) => (d > 0 ? edge : W - edge), L = new Line(), lastX = () => L.last.x; if (!hero.out) return;
    const G = (e) => { const r = e.getBoundingClientRect(); return { x: r.left - B.left, y: r.top - B.top, w: r.width, h: r.height, cx: r.left - B.left + r.width / 2, cy: r.top - B.top + r.height / 2, r: r.right - B.left, b: r.bottom - B.top }; };
    /** the shelves of a section: tiles that stand at one height, each with the edges of its cup */
    const shelves = (S) => { const m = new Map(); for (const t of $$('.ct-tile', S)) { const g = G(t); if (!g.w) continue; const c = $('.ct-cup', t), b = G(c), pic = /\/([A-Za-z]_\w+?)-\d+\.webp/.exec($('.ct-pic', c)?.getAttribute('src') || '')?.[1], w = shape(pic).w / 1.1 * b.w * (parseFloat(c.style.getPropertyValue('--s')) || 1) / 2, k = Math.round(g.y / 8); (m.get(k) || m.set(k, []).get(k)).push({ ...g, item: C.shop.item(c.dataset.cup), l: g.cx - w, e: g.cx + w, ch: b.h, foot: g.b - .085 * g.h }); } return [...m.values()]; };
    L.color('var(--hc)').front(false).to(hero.out[0], hero.out[1] - 10, hero.out[0], hero.out[1] + 26);
    /** along one shelf, lying in front of the cups; it takes the colour of the drink it passes */
    const shelf = (r, x0, x1) => { const y = r[0].foot + (big ? 8 : 5), s = Math.sign(x1 - x0), U = [...r].sort((a, b) => s * (a.cx - b.cx)); U.forEach((g, i) => { const a = s > 0 ? g.l : g.e, b = s > 0 ? g.e : g.l; L.color(threadColor(g.item)).front(); if (!i) L.to(x0, y - 2); L.to(a - s * 6, y + (i % 2 ? 2 : 0), g.cx, y + (i % 2 ? -1 : 3)); if (big && i < U.length - 1) L.loop((g.cx + U[i + 1].cx) / 2, y - 7, 9, s, Math.PI / 2, 7); else L.to(b + s * 6, y + 1); }); L.to(x1, y); };
    /** from wherever the line is to a side of the page: one long easy curve above the next heading */
    const cross = (x, top) => { const p = L.last; if (Math.abs(p.x - x) < 90) return; const my = Math.max(p.y + 24, top + (big ? 34 : 8)); L.to(p.x + (x - p.x) * .1, my - 10, p.x + (x - p.x) * .5, my + 6, p.x + (x - p.x) * .88, my + 2, x, my + (big ? 46 : 30)); };
    const rows = (R, s) => { for (const r of R) { L.front().to(side(s), r[0].foot - 46); shelf(r, side(s) + s * 18, side(-s) - s * 18); L.to(side(-s), r[0].foot + (big ? 76 : 40)).front(false); s = -s; } };
    for (const S of $$('[data-scene]', root)) { const k = S.dataset.scene, g = G(S), R = shelves(S); if (!R.length) continue; let s = lastX() < W / 2 ? 1 : -1;
      if (k === 'family' && big) { const r = R[0], amp = r[0].ch * .14, my = r[0].foot - r[0].ch * .47, N = r.length * 2 - 1; L.color('#c98a1f'); cross(side(s), g.y); L.to(side(s), my - amp * 3); for (let i = 0; i <= N; i++) L.to(side(s) + s * (30 + ((W - edge * 2 - 60) * i) / N), my + (i % 2 ? amp : -amp)); L.front().to(side(-s), my + amp * 1.6, side(-s), r[0].foot + 90).front(false); continue; }
      if (k === 'gelato' && big) { const c = G($('.goods', S)), e = side(-q), hd = G($('.hd', S)), foot = R[0][0].foot, h = Math.min(400, foot - G($('.hd p', S)).b - 48), u = h / 1.5, mid = hd.cx - q * hd.w * .06; cross(e, g.y); L.front().to(e, R[0][0].foot - 60); shelf(R[0], e - q * 24, q > 0 ? c.x : c.r); L.color('#b9782a'); for (let i = 0; i < SOFT.length; i += 2) L.to(mid - q * (SOFT[i] - .5) * u, foot + 7 - h + SOFT[i + 1] * h / 1.45); const z = L.last; L.to(z.x - q * 60, z.y - 6, (z.x + side(q)) / 2, z.y + 26, side(q) + q * 14, z.y + 90, side(q), z.y + 200, side(q), foot + 90).front(false); continue; }
      cross(side(s), g.y); rows(R, s); }
    // the road to the branches, at every address it draws a cup with its straw
    const pl = $('#places', root), P = pl ? $$('.p', pl).map(G) : []; L.color('#741f61'); if (P.length) { const g = G(pl), hd = G($('.hd', pl)), x = side(q); cross(x, g.y); L.to(x, hd.y + hd.h * .4, x, hd.b - 14); const li = $$('.ct-places li', pl); P.forEach((p, k) => { L.glass(p.cx, p.cy, q); L.mark(() => li[k]?.classList.add('on')); L.to(p.cx, p.cy + 44); }); L.to(P.at(-1).cx, g.b - (big ? 70 : 10)); }
    // and the name
    const s = G($('.sign', root)), z = s.w / 480, lx = lastX(), top = G($('.end', root)).y; if (big) { if (lx > s.x + 200) L.to(lx, top - 40, lx - 60, top + 26, (lx + s.x) / 2, top + 14, s.x - 46, top + 40, s.x - 50, s.y + 40 * z); else L.to(s.x - 40, s.y - 20); } else if (lx > W / 2) L.to(lx, top + 4, W / 2, top + 30, s.x + 10, top + 36, s.x - 8, s.y + 40 * z); else L.to(s.x - 10, s.y + 20 * z);
    L.to(s.x - 8, s.y + 92 * z, s.x + 6 * z, s.y + 100 * z, s.x + 20 * z, s.y + 81 * z).mark(() => $('.sign', root)?.classList.add('on'));
    this.thread.set(L, B.height); this.follow(); }
  /** the line is drawn as far as the page has been read */
  follow() { const vh = innerHeight, y = scrollY; this.thread.aim(y + vh > document.documentElement.scrollHeight - 80 ? 1e9 : y < 8 ? vh * .9 : y + vh * .82); }
  end() { this.thread.end(); }
}
