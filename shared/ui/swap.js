// Changing what is shown must feel like a light switch, not a film: the new picture is decoded first, then comes in under
// a fifth of a second. The old one stays whole beneath it until the new one is there, so the light never dips. A newer change always wins; nothing waits, nothing blocks a tap.
//   swap(box, url)                      box is positioned; its pictures are stacked by CSS: [data-swap] img { position:absolute; inset:0; ... }
//   swap(box, url, { srcset, sizes, alt, ms, grow })   grow: 0.94 lets the new one settle up from 94 percent
const still = matchMedia('(prefers-reduced-motion: reduce)'); const seen = new Map();
export const warm = (url) => { if (!seen.has(url)) { const i = new Image(); i.src = url; seen.set(url, i.decode().catch(() => {})); } return seen.get(url); };
export async function swap(box, url, { srcset = '', sizes = '', alt = '', ms = 170, grow = 0 } = {}) {
  const id = (box._swap = Symbol()), old = [...box.querySelectorAll(':scope > img')], i = new Image(); i.alt = alt; i.draggable = false; i.decoding = 'sync'; if (srcset) { i.sizes = sizes; i.srcset = srcset; } i.src = url;
  if (old.at(-1)?.src === i.src && !srcset) return; try { await i.decode(); } catch {} if (box._swap !== id) return; box.append(i);
  if (still.matches || !old.length || !ms) return old.forEach((o) => o.remove());
  const e = 'cubic-bezier(.2,.8,.2,1)'; i.animate([{ opacity: 0, transform: grow ? `scale(${grow})` : 'none' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: e }); const a = old.map((o) => o.animate([{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: ms, fill: 'forwards' })); await Promise.allSettled(a.map((x) => x.finished)); old.forEach((o) => o.remove());
}
