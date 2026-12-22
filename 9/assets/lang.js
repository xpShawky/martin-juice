// before the first paint: the language of the last visit (or ?lang=) decides the direction of the page
(() => { let l = new URLSearchParams(location.search).get('lang'); try { l = l || JSON.parse(localStorage.getItem('mj.lang')); } catch {} const r = document.documentElement; if (l === 'en') { r.lang = 'en'; r.dir = 'ltr'; } r.classList.add('first'); })();
