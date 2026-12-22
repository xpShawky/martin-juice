// The first load, without the flash: if everything is ready at once nobody sees a loader at all; if it is not, the opening
// comes in and stays long enough to be a moment, never a flicker. Once in a session. It never holds the page longer than cap.
//   await opening(el, { need: [url, url, promise], hold: 1400 });   el gets --p from 0 to 1, then the class "out"
// always: true shows it on the first visit even when all is ready (for an opening that is itself the first scene).
import { warm } from './swap.js'; const still = matchMedia('(prefers-reduced-motion: reduce)'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function opening(el, { need = [], after = 320, hold = 1400, cap = 7000, always = false, key = 'open' } = {}) {
  key = `mj.${key}.${location.pathname}`; let done = 0; const all = need.map((n) => Promise.resolve(typeof n === 'string' ? warm(n) : n).catch(() => {}).then(() => el?.style.setProperty('--p', (++done / need.length).toFixed(3)))); const ready = Promise.race([Promise.all([document.fonts.ready, ...all]), wait(cap)]);
  let first = true; try { first = !sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch {}
  const quick = await Promise.race([ready.then(() => true), wait(after).then(() => false)]); if (!el) return ready; if (!first) { el.remove(); return ready; } if (quick && !(always && !still.matches)) { el.remove(); return; }
  el.hidden = false; el.classList.add('in'); const t = performance.now(); await ready; await wait(Math.max(0, (still.matches ? 0 : hold) - (performance.now() - t))); el.style.setProperty('--p', 1); el.classList.add('out'); const gone = Math.max(0, ...el.getAnimations({ subtree: true }).map((a) => a.effect?.getComputedTiming().endTime || 0).filter(Number.isFinite)); setTimeout(() => el.remove(), Math.min(1200, gone || 400));
}
