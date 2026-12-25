import { shop } from './shared/shop.js';
const say = () => (shop.lang === 'en' ? 'Design trial: this order is not sent to Martin Juice.' : 'نسخة تجربة للتصميم: الطلب ده مش بيوصل لمارتن.');
const css = document.createElement('style'); css.textContent = '.trial{font:inherit;font-size:14px;line-height:1.5;opacity:.8;margin:12px 0 0;text-align:start}.trial-note{position:fixed;z-index:9999;inset-inline:16px;bottom:16px;margin:auto;width:fit-content;max-width:min(92vw,440px);padding:14px 18px;border-radius:14px;background:#fff;color:#2b0b24;font:inherit;font-size:15px;line-height:1.5;box-shadow:0 8px 40px rgba(0,0,0,.35);border:0;cursor:pointer;text-align:start}'; document.head.append(css);
await shop.ready; let noted = false;
const look = () => {
  if (/^#\/checkout/.test(location.hash)) for (const f of document.querySelectorAll('.ct-pay')) if (f.querySelector('input[type=tel],[name=phone],[autocomplete=tel]')) { let p = f.querySelector('.trial'); if (!p) { p = document.createElement('p'); p.className = 'trial'; (f.querySelector('.ct-sum .err') || f).before(p); } if (p.textContent !== say()) p.textContent = say(); }
  if (/^#\/status/.test(location.hash) && shop.last && !noted) { noted = true; const b = document.createElement('button'); b.type = 'button'; b.className = 'trial-note'; b.setAttribute('role', 'status'); b.textContent = say(); b.onclick = () => b.remove(); document.body.append(b); setTimeout(() => b.remove(), 9000); }
};
addEventListener('hashchange', () => setTimeout(look, 120)); shop.on('change', () => setTimeout(look, 60)); shop.on('lang', () => setTimeout(look, 60)); new MutationObserver(() => { clearTimeout(look.t); look.t = setTimeout(look, 120); }).observe(document.body, { childList: true, subtree: true }); look();
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('../sw.js').catch(() => {}), 2500));
