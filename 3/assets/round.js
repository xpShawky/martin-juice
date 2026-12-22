// The round: every single cup in the order is one thing with its own name and note, and keeps its place on the counter.
// shop.js keeps lines (three mangoes are one line); here a line is split when one of its cups gets a name.
import { shop } from '../../shared/shop.js';
let list = [], seq = 0, hush = false; const subs = new Set();
const sig = (c) => [c.item, c.size, c.who, c.note].join('\u0001');
function sync() {
  if (hush) return; const now = shop.cups.map((c) => ({ item: c.it.id, size: c.sz.id, who: c.who, note: c.note, it: c.it, sz: c.sz, key: c.key })), left = new Map(); for (const c of now) { const s = sig(c); left.has(s) ? left.get(s).push(c) : left.set(s, [c]); }
  const kept = []; for (const c of list) { const q = left.get(sig(c)); if (q?.length) kept.push(Object.assign(c, q.shift())); } for (const c of now) { const q = left.get(sig(c)); if (q?.includes(c)) { q.splice(q.indexOf(c), 1); kept.push({ id: ++seq, ...c }); } }
  list = kept; subs.forEach((f) => f(list));
}
const batch = (f) => { hush = true; try { f(); } finally { hush = false; sync(); } };
const lineOf = (c) => shop.cart.find((l) => l.item === c.item && l.size === c.size && (l.who || '') === c.who && (l.note || '') === c.note);
const take = (c) => { const l = lineOf(c); if (l) shop.qty(l.key, l.qty - 1); };
const put = (c) => { const same = lineOf(c); if (same) return same.qty < 30 && shop.qty(same.key, same.qty + 1); if (!c.who && !c.note) return shop.add(c.item, c.size, 1); const tag = '\u2063' + Math.random(); shop.add(c.item, c.size, 1, tag); const l = shop.cart.find((x) => x.note === tag); if (l) shop.edit(l.key, { note: c.note, who: c.who }); };
export const round = {
  get list() { return list; }, on(f) { subs.add(f); return () => subs.delete(f); }, start() { shop.on('change', sync); sync(); }, find: (id) => list.find((c) => c.id === id),
  /** one more cup, with a name or a note when there is one; returns it */
  add(item, size, who = '', note = '') { const was = new Set(list.map((c) => c.id)); if (who || note) batch(() => put({ item, size, who, note })); else shop.step(item, size, 1); return list.find((c) => !was.has(c.id)) || null; },
  /** the minus beside a price: a plain cup of that size goes first, then a named one, then the other size */
  less(item, size) { const r = [...list].reverse().filter((x) => x.item === item), c = r.find((x) => x.size === size && !x.who && !x.note) || r.find((x) => x.size === size) || r[0]; if (c) round.remove(c.id); },
  /** the other size for one line of the order: its cups stay where they stand and become the larger or the smaller one */
  resize(key, size) { batch(() => { const l = shop.cart.find((x) => x.key === key); if (!l) return; for (const c of list) if (c.item === l.item && c.size === l.size && (c.who || '') === (l.who || '') && (c.note || '') === (l.note || '')) c.size = size; shop.resize(key, size); }); },
  edit(id, v) { const c = round.find(id); if (!c) return; const clean = (s) => String(s ?? '').trim().slice(0, 60), n = { item: c.item, size: v.size ?? c.size, who: 'who' in v ? clean(v.who) : c.who, note: 'note' in v ? clean(v.note) : c.note }; if (sig(n) === sig(c)) return; batch(() => { take(c); put(n); Object.assign(c, n); }); },
  remove(id) { const at = list.findIndex((c) => c.id === id), c = list[at]; if (!c) return null; const back = { item: c.item, size: c.size, who: c.who, note: c.note }; batch(() => { list.splice(at, 1); take(c); }); return () => batch(() => { put(back); list.splice(at, 0, { id: ++seq, ...back }); }); },
  again(id) { const c = round.find(id); if (c) put({ item: c.item, size: c.size, who: '', note: c.note }); },
  fill(cups) { batch(() => cups.forEach((c) => put({ item: c.it.id, size: c.sz.id, who: c.who || '', note: c.note || '' }))); },
};
