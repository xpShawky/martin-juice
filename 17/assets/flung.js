/** right after a throw a phone may swallow the next tap (it takes it for "stop the fling"), and somebody in a hurry presses + just then. If no click follows a clean tap, the tap is given back */
let thrown = -1e9, given = null, down = null;
/** anything else on the page that is thrown with a finger says so here */
export const flung = () => { thrown = performance.now(); };
addEventListener('pointerdown', (e) => { given = null; down = e.pointerType === 'touch' && e.isPrimary && performance.now() - thrown < 1600 ? { id: e.pointerId, el: e.target, x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, true);
addEventListener('click', (e) => { if (down) down.done = true; if (given && e.isTrusted && performance.now() - given.t < 350 && given.el === e.target) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
addEventListener('pointerup', (e) => { const q = down; if (!q || q.id !== e.pointerId || e.timeStamp - q.t > 500 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 9 || q.el.closest?.('[data-slide]')) return; setTimeout(() => { if (q.done || !q.el.isConnected) return; q.done = true; given = { el: q.el, t: performance.now() }; q.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: q.x, clientY: q.y, detail: 1, view: window })); }, 40); }, true);
