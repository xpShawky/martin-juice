// Shared by the owner's screens: talking to the server, small building blocks, saving the draft.
export const $ = (s, r = document) => r.querySelector(s);
export const app = $('#app');
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const bg = (v) => (v ? `style="background-image:url('${esc(v)}')"` : '');
export const T = (v) => v?.ar || v?.en || '';
export const money = (n) => `${Number(n).toLocaleString('ar-EG-u-nu-latn')} ج`;
export const S = { user: null, doc: null, rev: 0, dirty: false, soldout: {}, stock: {}, orders: [], q: '', sec: '', days: 7, bad: '' };
export const branchName = (id) => T(S.doc.branches.find((b) => b.id === id)?.name) || id;

/** a host without a server (the demonstration): the same questions are answered from this browser */
export const DEMO = /\.github\.io$/.test(location.hostname) || new URLSearchParams(location.search).has('demo') || sessionStorage.getItem('demo') === '1'; if (DEMO) sessionStorage.setItem('demo', '1');
const local = DEMO ? import(new URL('./demo.js', import.meta.url)) : null;
export async function api(method, path, body, raw) {
  if (DEMO) return (await local).answer(method, path, body, raw);
  const r = await fetch('/api' + path, { method, headers: body !== undefined && !raw ? { 'content-type': 'application/json' } : {}, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) }).catch(() => { throw new Error('مفيش اتصال بالموقع'); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && S.user) { S.user = null; dispatchEvent(new Event('signed-out')); }
    throw Object.assign(new Error(j.error || 'حصلت مشكلة'), { status: r.status });
  }
  return j;
}

let toastTimer;
export function say(text, bad) {
  $('#toast').innerHTML = `<p class="${bad ? 'bad' : ''}">${esc(text)}</p>`;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => ($('#toast').innerHTML = ''), bad ? 5200 : 2600);
}
export const guard = (f) => async (...a) => { try { return await f(...a); } catch (e) { say(e.message, true); } };

/* ---------- the draft ---------- */
export async function load() {
  const d = await api('GET', '/admin/draft');
  Object.assign(S, { doc: d.doc, rev: d.rev, dirty: d.dirty });
  const site = await api('GET', '/site'); S.soldout = site.soldout; S.stock = site.stock || {};
  S.orders = (await api('GET', '/admin/orders')).orders;
}
let timer, busy = false, again = false;
export function changed(now) { S.dirty = true; bar(); clearTimeout(timer); timer = setTimeout(save, now ? 0 : 700); }
export async function save() {
  clearTimeout(timer);
  if (busy) { again = true; return; }
  busy = true; state('بيتحفظ');
  try {
    S.rev = (await api('PUT', '/admin/draft', { doc: S.doc, rev: S.rev })).rev;
    S.bad = ''; state('اتحفظ مسودة', true); $('.view iframe')?.contentWindow?.location.reload();
  } catch (e) {
    S.bad = e.message; state('ما اتحفظش'); say(e.message, true);
    if (e.status === 409) { await load(); dispatchEvent(new Event('hashchange')); }
  }
  busy = false;
  if (again) { again = false; await save(); }
}
export function state(text, on) { const e = $('.state'); if (e) { e.textContent = text; e.classList.toggle('on', !!on); } }
export function bar() {
  const old = $('.save'); if (!S.dirty) return old?.remove(); if (old || !$('.shell')) return;
  const b = document.createElement('div'); b.className = 'save';
  b.innerHTML = '<span>فيه تعديلات لسه ما نزلتش للزباين</span><button class="btn main small">انشر</button>';
  $('.main', b).onclick = guard(async (e) => {
    e.target.disabled = true;
    try { while (busy) await new Promise((r) => setTimeout(r, 60)); await save(); if (S.bad) return; await api('POST', '/admin/publish', {}); S.dirty = false; b.remove(); say('نزل للزباين'); state('كله منشور'); } finally { e.target.disabled = false; }
  });
  $('.shell').append(b);
}

/* ---------- building blocks ---------- */
export function sheet(title, body, foot = '', onClose) {
  const d = document.createElement('dialog');
  d.innerHTML = `<div class="dh"><h2>${esc(title)}</h2><button class="x" aria-label="اقفل">×</button></div><div class="pad">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}`;
  document.body.append(d); $('.x', d).onclick = () => d.close(); d.onclick = (e) => e.target === d && d.close();
  d.onclose = () => { d.remove(); onClose?.(); }; d.showModal(); return d;
}
export const toggle = (name, on, text, small) => `<button type="button" class="sw" role="switch" aria-checked="${!!on}" data-sw="${name}"><span>${text}${small ? `<br><small class="dim">${small}</small>` : ''}</span><i></i></button>`;
export const one = (name, value, label, attrs = '') => `<label class="f"><span>${label}</span><input class="in" data-f="${name}" value="${esc(value)}" ${attrs}></label>`;
export const two = (name, value, label, area) => `<div class="two">${['ar', 'en'].map((k) => {
  const dir = k === 'ar' ? 'rtl' : 'ltr';
  return `<label class="f"><span>${label}${k === 'en' ? ' بالإنجليزي' : ''}</span>${area ? `<textarea class="in" data-f="${name}.${k}" dir="${dir}">${esc(value?.[k])}</textarea>` : `<input class="in" data-f="${name}.${k}" dir="${dir}" value="${esc(value?.[k])}">`}</label>`;
}).join('')}</div>`;
/** Ties the inputs of a sheet to an object: data-f="name.ar" writes obj.name.ar; switches write obj[name]. */
export function bind(root, obj, after = () => changed()) {
  root.addEventListener('input', (e) => {
    const f = e.target.dataset?.f; if (!f) return; const keys = f.split('.'); let o = obj;
    while (keys.length > 1) o = o[keys.shift()] ??= {};
    o[keys[0]] = e.target.value; after(f);
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sw]'); if (!b) return; const on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', on); if (!b.dataset.sw.includes(':')) { obj[b.dataset.sw] = on; after(b.dataset.sw); }
  });
}
/** Any photo from the phone: turned the right way, made smaller, sent as WebP. Transparent pictures stay transparent. */
export const pickImage = () => new Promise((done) => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = guard(async () => {
    const f = i.files[0]; if (!f) return done(null); say('بنجهّز الصورة');
    const b = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('الصورة دي مش بتتفتح. جرّب JPG أو PNG'); });
    const s = Math.min(1, 1600 / Math.max(b.width, b.height)); const c = document.createElement('canvas');
    c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86)); done((await api('POST', '/admin/upload', blob, true)).url);
  });
  i.click();
});
/** A button that asks once more before it does something that cannot be undone. */
export function sure(b, text, act) { b.onclick = guard(async () => { if (b.dataset.sure) return act(); b.dataset.sure = 1; b.textContent = text; setTimeout(() => { if (b.isConnected) delete b.dataset.sure; }, 6000); }); }

/* ---------- order card, used by the owner and the branch ---------- */
export const STATUS = { new: ['جديد', 'new'], preparing: ['بيتحضّر', ''], ready: ['جاهز', ''], done: ['اتسلّم', 'done'], rejected: ['اترفض', 'lost'], cancelled: ['اتلغى', 'lost'], missed: ['ما استلمش', 'lost'] };
const ago = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? 'دلوقتي' : m < 60 ? `من ${m} دقيقة` : m < 1440 ? `من ${Math.round(m / 60)} ساعة` : new Date(t).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' }); };
export const orderCard = (o, name, acts = '') => `<article class="card order"><header><span class="code">${esc(o.code)}</span><span class="tag ${STATUS[o.status][1]}">${STATUS[o.status][0]}</span>${o.sample ? '<span class="tag">تجربة</span>' : ''}<span class="dim">${ago(o.at)}</span><b class="price end">${money(o.total)}</b></header>
  <ul>${o.lines.map((l) => `<li><b>${l.qty}×</b><span>${esc(T(l.name))} <span class="dim">${esc(T(l.size))}</span></span></li>`).join('')}</ul>
  <p>${esc(o.name)}، <a href="tel:${esc(o.phone)}"><bdi>${esc(o.phone)}</bdi></a></p><p class="dim">${o.type === 'delivery' ? `توصيل: ${esc(o.address)}` : 'استلام من الفرع'}${name ? `، ${esc(name)}` : ''}</p>${o.notes ? `<p class="gap">ملاحظة: ${esc(o.notes)}</p>` : ''}${acts}</article>`;
