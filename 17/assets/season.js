// One switch for the whole site. From 1 December to 7 January, the Coptic Christmas, it snows at Martin; the rest of the year the same
// shop stands in the sun. Everything asks here, so the site needs no second version. ?season=day or ?season=snow shows the other one.
const by = (d) => (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7) ? 'snow' : 'day');
const ask = new URLSearchParams(location.search).get('season'), fs = new Set(); let now = ask === 'day' || ask === 'snow' ? ask : by(new Date());
const root = document.documentElement;
export const season = {
  /** what the calendar says, and what is shown at this moment */
  get is() { return now; }, get snow() { return now === 'snow'; },
  set(v) { if (v === now) return; now = v; fs.forEach((f) => f(v)); },
  on(f) { fs.add(f); return () => fs.delete(f); },
  /** the look of the page: night only when the light has gone */
  look(v) { root.dataset.look = v; document.querySelector('meta[name=theme-color]')?.setAttribute('content', v === 'night' ? '#1a0a1a' : '#d9cbbd'); },
};
