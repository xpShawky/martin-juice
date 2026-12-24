// Real addresses for every drink (#/drink/fresh-juices-mango), the phone's back button, and the cup that travels from the list to
// its own page: the browser itself carries it over (view transitions, 0.28 s, taps go through). Older browsers just change the page.
//   route.on((r) => draw(r.page, r.id));  route.go('drink/' + id, cupElement)  ·  route.back()
// Give the big cup of each page data-hand, and each cup of a list data-hand-id="<item id>".
const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 899px)'), fs = new Set(); let hand = null, last = null;
const css = new CSSStyleSheet(); css.replaceSync('::view-transition{pointer-events:none}::view-transition-group(hand){animation-duration:.28s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}::view-transition-old(root),::view-transition-new(root){animation-duration:.15s}::view-transition-old(hand),::view-transition-new(hand){height:100%;width:100%;object-fit:contain}'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
const parse = () => { const [page = '', id = ''] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); return { page: page || 'home', id, from: last }; };
const seen = (e) => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 4 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth && e.checkVisibility?.() !== false; };
function show() { const r = parse(), draw = () => { fs.forEach((f) => f(r)); last = r; }; const leave = hand || [...document.querySelectorAll('[data-hand]')].find(seen), was = last?.id; hand = null;
  // two photographs of the whole screen, laid over each other and stretched, are too much for a small telephone
  if (phone.matches) { const first = !last; draw(); if (!first && r.id && !still.matches) { const c = document.querySelector('[data-hand]'); if (seen(c)) c.animate([{ scale: '.93' }, { scale: '1' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); } return; }
  if (!document.startViewTransition || still.matches || !last || !seen(leave)) return draw();
  leave.style.viewTransitionName = 'hand'; let come = null;
  const t = document.startViewTransition(() => { leave.style.viewTransitionName = ''; draw(); come = r.id ? [...document.querySelectorAll('[data-hand]')].find(seen) : [...document.querySelectorAll(`[data-hand-id="${CSS.escape(was || '')}"]`)].find(seen); if (come) come.style.viewTransitionName = 'hand'; });
  t.finished.finally(() => { if (come) come.style.viewTransitionName = ''; }); t.ready.catch(() => {}); }
addEventListener('hashchange', show);
export const route = { on(f) { fs.add(f); return () => fs.delete(f); }, start: () => show(), get now() { return parse(); }, go(path, from = null) { hand = from; const h = '#/' + path; if (location.hash === h) show(); else location.hash = h; }, back(to = '') { last?.from ? history.back() : route.go(to); } };
