// The owner's panel. Every change is saved as a draft; customers see it only after "انشر".
import { DEMO, $, app, esc, bg, T, money, S, branchName, api, say, guard, load, changed, state, bar, sheet, toggle, one, two, bind, pickImage, sure, orderCard } from './core.js';

const ICON = { orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', menu: '<path d="M7 4h10l-1.4 16H8.4z"/><path d="M6.4 9h11.2"/>', site: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>', numbers: '<path d="M5 20V11M12 20V4M19 20v-6"/>', more: '<path d="M4 7h16M4 12h16M4 17h16"/>' };
const NAV = [['orders', 'الطلبات'], ['menu', 'المنيو'], ['site', 'الموقع'], ['numbers', 'الأرقام'], ['more', 'المزيد']];
const page = () => location.hash.split('/')[1] || 'orders';
const V = {}; const SITE = DEMO ? '../16/' : '/ar/';

/* ---------- getting in ---------- */
async function start() {
  const me = await api('GET', '/me');
  if (me.user?.role === 'branch') { location.href = '../branch/'; return; }
  S.user = me.user;
  if (!S.user) return signIn(me.setup);
  await load(); listen(); if (!location.hash) history.replaceState(0, '', '#/orders'); render();
}
function signIn(first) {
  app.innerHTML = `<div class="login"><form><img src="../img/lockup.svg" alt="مارتن جوس"><h1>${first ? 'أول مرة؟ اعمل حسابك' : 'إدارة الموقع'}</h1>
    ${first ? '<p class="dim gap">ده حساب صاحب المحل. اختار باسورد إنت بس اللي تعرفه، 10 حروف أو أكتر.</p><label class="f"><span>اسمك</span><input class="in" name="name" autocomplete="name" required></label>' : ''}
    <label class="f"><span>اسم الدخول</span><input class="in" name="login" autocomplete="username" autocapitalize="none" dir="auto" required></label>
    <label class="f"><span>الباسورد</span><input class="in" name="password" type="password" autocomplete="${first ? 'new' : 'current'}-password" ${first ? 'minlength="10"' : ''} required></label>
    <p class="err" role="alert"></p><button class="btn ink">${first ? 'ابدأ' : 'ادخل'}</button></form></div>`;
  $('form').onsubmit = async (e) => {
    e.preventDefault(); const b = $('button', e.target); b.disabled = true;
    try { await api('POST', first ? '/setup' : '/login', Object.fromEntries(new FormData(e.target))); await start(); } catch (x) { $('.err').textContent = x.message; b.disabled = false; }
  };
}
addEventListener('signed-out', () => { events?.close(); signIn(false); });
let events;
function listen() {
  events?.close(); events = DEMO ? Object.assign(new EventTarget(), { close() {} }) : new EventSource('/api/branch/events'); if (DEMO) addEventListener('storage', (e) => { if (e.key !== 'mj.orders') return; const n = JSON.parse(e.newValue || '[]'), o = JSON.parse(e.oldValue || '[]'); events.dispatchEvent(new Event(n.length > o.length ? 'order' : 'status')); });
  const again = guard(async () => { S.orders = (await api('GET', '/admin/orders')).orders; badge(); if (page() === 'orders') render(); });
  events.addEventListener('order', () => { say('طلب جديد وصل'); again(); }); events.addEventListener('status', again);
}

/* ---------- frame ---------- */
function frame(html, withView) {
  const top = NAV.some((n) => n[0] === page()) ? page() : 'more';
  app.innerHTML = `<div class="shell ${withView ? 'withview' : ''}"><header class="top"><img src="../img/lockup.svg" alt="مارتن جوس"><span class="state">${S.dirty ? 'فيه مسودة' : 'كله منشور'}</span></header>
    <nav class="nav" aria-label="الأقسام">${NAV.map(([k, n]) => `<a href="#/${k}" ${top === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${n}${k === 'orders' ? '<span class="n" hidden></span>' : ''}</a>`).join('')}</nav>
    <main>${html}</main>${withView ? `<aside class="view"><p>الموقع زي ما الزبون شايفه دلوقتي</p><iframe src="${SITE}#/menu" title="شكل الموقع"></iframe></aside>` : ''}</div>${DEMO ? '<p class="demo">نسخة تجربة: التغييرات على جهازك إنت بس<i>، وبتظهر في المواقع السبعة من نفس المتصفح</i>.</p>' : ''}`;
  badge(); bar();
}
function badge() {
  const n = S.orders.filter((o) => o.status === 'new').length, e = $('.nav .n'); if (e) { e.hidden = !n; e.textContent = n; }
  document.title = `${n ? `(${n}) ` : ''}إدارة مارتن جوس`;
}
function render() { document.querySelectorAll('dialog').forEach((d) => d.close()); (V[page()] || V.orders)(); scrollTo(0, 0); }
addEventListener('hashchange', () => S.user && S.doc && render());

/* ---------- orders ---------- */
V.orders = () => {
  const live = S.orders.filter((o) => ['new', 'preparing', 'ready'].includes(o.status)), old = S.orders.filter((o) => !live.includes(o)).slice(0, 40);
  frame(`<div class="head"><h1>الطلبات</h1><a class="btn small link" href="../branch/" target="_blank">شاشة الفرع</a></div>
    ${live.length ? live.map((o) => orderCard(o, branchName(o.branch))).join('') : '<div class="card empty">مفيش طلبات شغالة دلوقتي. أي طلب جديد هيظهر هنا لوحده.</div>'}
    ${old.length ? `<h2 class="sub">اللي خلص</h2>${old.map((o) => orderCard(o, branchName(o.branch))).join('')}` : ''}`);
};

/* ---------- menu ---------- */
const priceOf = (i) => (!i.sizes.length ? 'من غير سعر' : i.sizes.length > 1 ? `${i.sizes[0].price} - ${i.sizes.at(-1).price} ج` : `${i.sizes[0].price} ج`);
const outIn = (id) => S.doc.branches.filter((b) => S.soldout[b.id]?.includes(id)).length;
V.menu = () => {
  if (!S.doc.sections.some((s) => s.id === S.sec)) S.sec = S.doc.sections[0].id;
  frame(`<div class="head"><h1>المنيو</h1><button class="btn small" id="secs">الأقسام</button><button class="btn small" id="bulk">غيّر أسعار قسم</button><button class="btn small ink" id="add">صنف جديد</button></div>
    <input class="search" type="search" placeholder="دوّر على صنف" aria-label="دوّر على صنف" value="${esc(S.q)}">
    <div class="chips">${S.doc.sections.map((s) => `<button class="chip" data-s="${s.id}" aria-pressed="${s.id === S.sec}">${esc(T(s.name))}</button>`).join('')}</div><div class="card" id="rows"></div>`);
  const rows = () => {
    if (!$('#rows')) return; const q = S.q.trim().toLowerCase();
    const list = S.doc.items.filter((i) => (q ? `${i.name.ar} ${i.name.en}`.toLowerCase().includes(q) : i.section === S.sec));
    $('#rows').innerHTML = list.length ? list.map((i) => `<button class="row ${i.visible ? '' : 'off'}" data-i="${i.id}"><span class="pic" ${bg(i.image)}></span><span><b>${esc(T(i.name))}</b><small>${[!i.visible && 'مخفي', outIn(i.id) && `خلصان في ${outIn(i.id)} فرع`, i.madeImage && 'صورة معمولة'].filter(Boolean).join('، ') || `<bdi>${esc(i.name.en)}</bdi>`}</small></span><span class="price">${priceOf(i)}</span></button>`).join('') : `<p class="empty">${q ? 'مفيش صنف بالاسم ده' : 'القسم ده لسه فاضي'}</p>`;
  };
  rows();
  $('.search').oninput = (e) => { S.q = e.target.value; rows(); };
  $('.chips').onclick = (e) => { const s = e.target.dataset.s; if (!s) return; S.sec = s; S.q = $('.search').value = ''; document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.s === s)); rows(); };
  $('#rows').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) editItem(S.doc.items.find((i) => i.id === b.dataset.i), rows); };
  $('#add').onclick = () => editItem({ id: `item-${Date.now().toString(36)}`, section: S.sec, name: { ar: '', en: '' }, note: { ar: '', en: '' }, sizes: [{ id: 'm', label: { ar: 'وسط', en: 'Medium' }, price: 50 }], image: '', madeImage: false, visible: true }, () => V.menu(), true);
  $('#bulk').onclick = () => bulkPrices(rows); $('#secs').onclick = sections;
};
function editItem(i, after, isNew) {
  const d = sheet(isNew ? 'صنف جديد' : T(i.name), `<div class="picbox"><span class="pic" ${bg(i.image)}></span><div><button class="btn small" id="pic">${i.image ? 'غيّر الصورة' : 'حط صورة'}</button>${i.madeImage ? '<p class="dim gap">الصورة دي معمولة، مش تصوير حقيقي. بدّلها أول ما تصوّر الصنف.</p>' : ''}</div></div>
    ${two('name', i.name, 'الاسم')}<div class="lab gap">الأحجام والأسعار بالجنيه</div><div id="sizes"></div><button class="btn quiet" id="addsize">زوّد حجم</button>
    <label class="f"><span>القسم</span><select class="in" data-f="section">${S.doc.sections.map((s) => `<option value="${s.id}" ${s.id === i.section ? 'selected' : ''}>${esc(T(s.name))}</option>`).join('')}</select></label>
    ${two('note', i.note, 'وصف قصير', true)}<div class="gap">${toggle('visible', i.visible, 'ظاهر في الموقع')}</div>
    ${isNew ? '' : `<div class="lab gap">موجود في الفروع دلوقتي</div>${S.doc.branches.map((b) => toggle(`out:${b.id}`, !S.soldout[b.id]?.includes(i.id), esc(T(b.name)))).join('')}<p class="dim">دي بتشتغل على طول من غير نشر.</p><div class="lab gap">عدد محدود (اختياري)</div><div class="counts">${S.doc.branches.map((b) => `<label><span>${esc(T(b.name))}</span><input class="in" type="number" inputmode="numeric" min="0" data-left="${b.id}" value="${S.stock[b.id]?.[i.id] ?? ''}" placeholder="مفتوح"></label>`).join('')}</div><p class="dim">لو كتبت 5 مثلًا، بعد خامس كوباية الصنف بيتقفل لوحده في الفرع ده. سيبها فاضية لو مفيش حد أقصى.</p>`}`,
  isNew ? '<button class="btn ink" id="ok">ضيف الصنف</button>' : '<button class="btn ink" id="ok">تمام</button><button class="btn bad" id="del">امسح</button>', after);
  const touch = () => { if (!isNew) changed(); }; bind(d, i, touch);
  const draw = () => { $('#sizes', d).innerHTML = i.sizes.map((z, k) => `<div class="size"><input class="in" data-z="${k}.ar" aria-label="اسم الحجم" value="${esc(z.label.ar)}" placeholder="وسط"><input class="in" dir="ltr" data-z="${k}.en" aria-label="اسم الحجم بالإنجليزي" value="${esc(z.label.en)}" placeholder="Medium"><input class="in" type="number" inputmode="numeric" min="1" data-z="${k}.price" aria-label="السعر بالجنيه" value="${z.price}"><button class="x" data-rm="${k}" aria-label="شيل الحجم" >×</button></div>`).join('') || '<p class="dim">من غير سعر: هيظهر في المنيو ومكتوب جنبه "السعر من الفرع"، ومحدش يقدر يطلبه.</p>'; };
  draw();
  $('#sizes', d).oninput = (e) => { const [k, f] = (e.target.dataset.z || '').split('.'); if (!f) return; const z = i.sizes[k]; if (f !== 'price') z.label[f] = e.target.value; else { const n = Math.round(Number(e.target.value)); if (!(n > 0)) return; z.price = n; } touch(); };
  $('#sizes', d).onclick = (e) => { const k = e.target.dataset.rm; if (k === undefined) return; i.sizes.splice(k, 1); draw(); touch(); };
  $('#addsize', d).onclick = () => { if (i.sizes.length >= 6) return; i.sizes.push({ id: `s${Date.now().toString(36)}`, label: { ar: '', en: '' }, price: i.sizes.at(-1)?.price || 50 }); draw(); touch(); };
  $('#pic', d).onclick = guard(async () => { const u = await pickImage(); if (!u) return; i.image = u; i.madeImage = false; $('.pic', d).style.backgroundImage = `url('${u}')`; touch(); say('الصورة اتحطت'); });
  d.addEventListener('click', guard(async (e) => { const b = e.target.closest('[data-sw^="out:"]'); if (b) S.soldout = (await api('POST', '/branch/soldout', { item: i.id, branch: b.dataset.sw.slice(4), out: b.getAttribute('aria-checked') !== 'true' })).soldout; }));
  d.addEventListener('change', guard(async (e) => { const b = e.target.dataset.left; if (!b) return; const x = await api('POST', '/branch/stock', { item: i.id, branch: b, n: e.target.value === '' ? null : Number(e.target.value) }); S.stock = x.stock; S.soldout = x.soldout; for (const t of d.querySelectorAll('[data-sw^="out:"]')) t.setAttribute('aria-checked', !S.soldout[t.dataset.sw.slice(4)]?.includes(i.id)); say('اتحفظ'); }));
  $('#ok', d).onclick = () => { if (!i.name.ar.trim() && !i.name.en.trim()) return say('اكتب اسم الصنف', true); if (isNew) { S.doc.items.push(i); S.sec = i.section; changed(true); } d.close(); };
  if (!isNew) sure($('#del', d), 'متأكد؟ امسحه', () => { S.doc.items = S.doc.items.filter((x) => x !== i); changed(true); d.close(); say('اتمسح من المسودة'); });
}
function bulkPrices(after) {
  const d = sheet('غيّر أسعار قسم', `<label class="f"><span>القسم</span><select class="in" id="bs"><option value="">المنيو كلها</option>${S.doc.sections.map((s) => `<option value="${s.id}" ${s.id === S.sec ? 'selected' : ''}>${esc(T(s.name))}</option>`).join('')}</select></label>
    <div class="two"><label class="f"><span>زوّد (أو نقّص بالسالب)</span><input class="in" id="bn" type="number" inputmode="numeric" value="5"></label><label class="f"><span>بإيه</span><select class="in" id="bk"><option value="egp">جنيه</option><option value="pct">في المية</option></select></label></div><p class="gap" id="bp"></p>`, '<button class="btn ink" id="ok">غيّر الأسعار</button>', after);
  const calc = () => { const n = Number($('#bn', d).value) || 0, pct = $('#bk', d).value === 'pct', s = $('#bs', d).value; return { list: S.doc.items.filter((i) => !s || i.section === s), price: (p) => Math.max(1, pct ? Math.round((p * (1 + n / 100)) / 5) * 5 || 5 : p + Math.round(n)) }; };
  const show = () => { const { list, price } = calc(), x = list.find((i) => i.sizes.length); $('#bp', d).textContent = x ? `${list.length} صنف. مثال: ${T(x.name)} من ${x.sizes[0].price} لـ ${price(x.sizes[0].price)} جنيه.` : 'القسم فاضي'; };
  d.oninput = show; show();
  $('#ok', d).onclick = () => { const { list, price } = calc(); list.forEach((i) => i.sizes.forEach((z) => { z.price = price(z.price); })); changed(true); d.close(); say(`اتغيّر سعر ${list.length} صنف في المسودة`); };
}
function sections() {
  const d = sheet('الأقسام وترتيبها', '<div id="sl"></div><button class="btn quiet gap" id="ns">قسم جديد</button>', '', () => V.menu()); const list = S.doc.sections;
  const draw = () => { $('#sl', d).innerHTML = list.map((s, k) => `<div class="line"><button class="x" data-mv="${k},-1" aria-label="طلّع ${esc(T(s.name))}" ${k ? '' : 'disabled'}>↑</button><button class="x" data-mv="${k},1" aria-label="نزّل ${esc(T(s.name))}" ${k < list.length - 1 ? '' : 'disabled'}>↓</button><span class="grow"><b>${esc(T(s.name)) || 'من غير اسم'}</b><small class="dim">${s.visible ? esc(T(s.closed)) : 'مخفي'}</small></span><button class="btn small" data-ed="${k}">عدّل</button></div>`).join(''); };
  draw();
  d.addEventListener('click', (e) => {
    const b = e.target; if (b.dataset.mv) { const [k, n] = b.dataset.mv.split(',').map(Number); [list[k], list[k + n]] = [list[k + n], list[k]]; draw(); changed(); }
    if (b.dataset.ed) { const s = list[b.dataset.ed]; const q = sheet(T(s.name) || 'قسم', `${two('name', s.name, 'الاسم')}${two('note', s.note, 'جملة تحت الاسم', true)}${two('closed', s.closed, 'لو مقفول، اكتب السبب')}<p class="dim gap">مثال: بيفتح في رمضان. لو فاضي يبقى القسم مفتوح.</p><div class="gap">${toggle('visible', s.visible, 'ظاهر في الموقع')}</div>`, '<button class="btn ink" id="ok">تمام</button>', draw); bind(q, s); $('#ok', q).onclick = () => q.close(); }
  });
  $('#ns', d).onclick = () => { list.push({ id: `sec-${Date.now().toString(36)}`, name: { ar: 'قسم جديد', en: '' }, note: { ar: '', en: '' }, image: '', visible: false, closed: { ar: '', en: '' } }); draw(); changed(); };
}

/* ---------- site ---------- */
V.site = () => {
  const h = S.doc.home, t = S.doc.theme;
  frame(`<div class="head"><h1>الموقع</h1></div>
    <section class="card pad"><h2>أول شاشة</h2>${two('home.title', h.title, 'العنوان')}${two('home.line', h.line, 'سطر تحته')}${two('home.button', h.button, 'كلام الزرار')}<p class="dim gap">أي خانة تسيبها فاضية بيفضل كلام التصميم مكانها.</p></section>
    <section class="card pad"><h2>شكل المنيو</h2><div class="looks">${[['grid', 'مربعات', '<i></i><i></i><i></i><i></i>'], ['rows', 'قائمة', '<b></b><b></b><b></b>'], ['rails', 'صف بيتحرك', '<u></u><u></u><u></u>'], ['tabs', 'قسم قسم', '<s></s><i></i><i></i>']].map(([k, n, x]) => `<button type="button" data-look="${k}" aria-pressed="${(S.doc.look || '') === k}"><span class="pv ${k}">${x}</span>${n}</button>`).join('')}</div><button class="btn quiet" id="nolook">سيبه على شكل التصميم</button></section>
    <section class="card pad"><h2>الألوان</h2><div class="two">${[['main', 'لون مارتن الأساسي'], ['ink', 'لون الكلام والزراير']].map(([k, n]) => `<label class="f"><span>${n}</span><span class="swatch"><input type="color" data-c="${k}" value="${t[k]}"><bdi>${t[k]}</bdi></span></label>`).join('')}</div><p class="dim gap">لو اللونين قريبين من بعض الموقع مش هيقبلهم، عشان الكلام يفضل مقروء.</p><button class="btn quiet" id="reset">رجّع ألوان مارتن</button></section>
    <section class="card pad"><h2>العروض</h2><div id="offers"></div><button class="btn quiet" id="no">عرض جديد</button></section>
    <section class="card pad"><h2>الخط الساخن</h2>${one('hotline', S.doc.hotline, 'الرقم', 'inputmode="tel" dir="ltr"')}</section>`, true);
  bind($('main'), S.doc);
  $('main').addEventListener('change', (e) => { const c = e.target.dataset.c; if (c) { t[c] = e.target.value.toUpperCase(); e.target.nextElementSibling.textContent = t[c]; changed(true); } });
  const looks = () => document.querySelectorAll('[data-look]').forEach((b) => b.setAttribute('aria-pressed', S.doc.look === b.dataset.look)); $('.looks').onclick = (e) => { const b = e.target.closest('[data-look]'); if (!b) return; S.doc.look = b.dataset.look; looks(); changed(true); }; $('#nolook').onclick = () => { S.doc.look = ''; looks(); changed(true); };
  $('#reset').onclick = () => { S.doc.theme = { main: '#FFDA2A', ink: '#741F61' }; changed(true); V.site(); };
  const draw = () => { $('#offers').innerHTML = S.doc.offers.length ? `<div class="list bleed">${S.doc.offers.map((o, k) => `<button data-o="${k}"><span>${esc(T(o.title)) || 'من غير عنوان'}<small>${o.visible ? 'ظاهر' : 'مخفي'}${o.to ? `، لحد ${o.to}` : ''}</small></span><span class="dim">عدّل</span></button>`).join('')}</div>` : '<p class="dim gap">مفيش عروض دلوقتي.</p>'; };
  const edit = (o) => {
    const d = sheet('عرض', `${two('title', o.title, 'العنوان')}${two('line', o.line, 'التفاصيل')}<label class="f"><span>على صنف (اختياري)</span><select class="in" data-f="item"><option value="">من غير صنف</option>${S.doc.items.map((i) => `<option value="${i.id}" ${o.item === i.id ? 'selected' : ''}>${esc(T(i.name))}</option>`).join('')}</select></label><div class="two">${one('from', o.from, 'من يوم', 'type="date"')}${one('to', o.to, 'لحد يوم', 'type="date"')}</div><div class="gap">${toggle('visible', o.visible, 'ظاهر في الموقع')}</div>`, '<button class="btn ink" id="ok">تمام</button><button class="btn bad" id="del">امسح</button>', draw);
    bind(d, o); $('#ok', d).onclick = () => d.close(); sure($('#del', d), 'متأكد؟ امسحه', () => { S.doc.offers = S.doc.offers.filter((x) => x !== o); changed(); d.close(); });
  };
  draw(); $('#offers').onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) edit(S.doc.offers[b.dataset.o]); };
  $('#no').onclick = () => { const o = { id: `offer-${Date.now().toString(36)}`, title: { ar: '', en: '' }, line: { ar: '', en: '' }, item: '', from: '', to: '', visible: false }; S.doc.offers.push(o); edit(o); };
};

/* ---------- numbers ---------- */
V.numbers = guard(async () => {
  const n = await api('GET', `/admin/numbers?days=${S.days}`);
  const bars = (list, label, value = (x) => money(x.money)) => { const top = Math.max(...list.map((x) => x.money), 1); return list.map((x) => `<div class="bar"><span>${esc(label(x))}</span><i style="width:${(x.money / top) * 100}%"></i><b class="price">${value(x)}</b></div>`).join(''); };
  frame(`<div class="head"><h1>الأرقام</h1>${[[1, 'النهارده'], [7, 'أسبوع'], [30, 'شهر']].map(([d, t]) => `<button class="chip" data-d="${d}" aria-pressed="${S.days === d}">${t}</button>`).join('')}</div>
    ${n.sample ? `<div class="card pad line"><span class="grow">جوه الأرقام دي ${n.sample} طلب تجربة.</span><button class="btn small" id="clr">شيل طلبات التجربة</button></div>` : ''}
    <div class="stats gap"><div class="card stat"><b>${money(n.money)}</b><span class="dim">مبيعات اتسلّمت</span></div><div class="card stat"><b>${n.done}</b><span class="dim">طلب اتسلّم</span></div><div class="card stat"><b>${n.open}</b><span class="dim">شغال دلوقتي</span></div><div class="card stat"><b>${n.lost}</b><span class="dim">اترفض أو اتلغى</span></div></div>
    <section class="card pad gap"><h2>من الزيارة للطلب</h2>${(() => { const top = Math.max(...n.way.map((x) => x[1]), 1), w = { view_item: 'فتح صفحة مشروب', add_to_cart: 'ضاف للسلة', begin_checkout: 'بدأ يكمل الطلب', purchase: 'أكّد الطلب' }; return n.way.map(([k, v]) => `<div class="bar"><span>${w[k]}</span><i style="width:${(v / top) * 100}%"></i><b class="price">${v}</b></div>`).join(''); })()}<p class="dim gap">متوسط الطلب ${money(n.average)}، و${n.again} زبون طلبوا أكتر من مرة.</p></section>
    ${n.from.length ? `<section class="card pad"><h2>جايين منين</h2>${bars(n.from.map((x) => ({ ...x, money: x.n })), (x) => x.key, (x) => x.n)}<p class="dim gap">بيظهر لما تحط لينك الإعلان وفي آخره ?utm_source=instagram مثلًا.</p></section>` : ''}
    ${n.done ? `<section class="card pad gap"><h2>أكتر أصناف جابت فلوس</h2>${bars(n.items, (x) => `${T(x.name)} (${x.count})`)}</section><section class="card pad"><h2>الفروع</h2>${bars(n.branches, (x) => branchName(x.key))}</section><section class="card pad"><h2>الساعات</h2>${bars(n.hours, (x) => `${x.key}:00`, (x) => `${x.count} طلب`)}</section>` : '<div class="card empty gap">أول ما طلب يتسلّم، الأرقام هتظهر هنا. دي طلبات الموقع بس، مش الكاشير.</div>'}`);
  $('.head').onclick = (e) => { if (e.target.dataset.d) { S.days = Number(e.target.dataset.d); V.numbers(); } };
  if ($('#clr')) sure($('#clr'), 'متأكد؟ شيلهم', async () => { await api('POST', '/admin/clear-test', {}); say('طلبات التجربة اتشالت'); await load(); V.numbers(); });
});

/* ---------- more ---------- */
V.more = () => {
  frame(`<div class="head"><h1>المزيد</h1></div><div class="card list"><a href="#/branches"><span>الفروع<small>العناوين والمواعيد والواتساب والتوصيل</small></span></a><a href="#/customers"><span>الزباين<small>مين طلب، كام مرة، ومين عايز العروض</small></span></a><a href="#/staff"><span>الموظفين<small>مين يقدر يدخل على شاشة الفرع</small></span></a><a href="#/history"><span>النسخ القديمة<small>ارجع لأي نسخة اتنشرت قبل كده</small></span></a><a href="${SITE}" target="_blank"><span>افتح الموقع<small>زي ما الزباين شايفينه دلوقتي</small></span></a><button id="pw"><span>غيّر الباسورد</span></button><button id="out"><span>اخرج</span></button></div>`);
  $('#out').onclick = guard(async () => { await api('POST', '/logout', {}); S.user = null; events?.close(); await start(); });
  $('#pw').onclick = () => newPassword(S.user.id, 'الباسورد الجديد', async () => { S.user = null; await start(); });
};
function newPassword(id, title, done) {
  const d = sheet(title, '<label class="f"><span>10 حروف أو أكتر</span><input class="in" type="password" autocomplete="new-password" minlength="10"></label>', '<button class="btn ink" id="ok">احفظ</button>');
  $('#ok', d).onclick = guard(async () => { await api('POST', `/admin/staff/${id}`, { password: $('input', d).value }); d.close(); say('الباسورد اتغيّر'); await done?.(); });
}
V.branches = () => {
  const missing = (b) => [!T(b.hours) && 'المواعيد', !b.whatsapp && 'الواتساب', !T(b.address) && 'العنوان'].filter(Boolean);
  frame(`<div class="head"><h1>الفروع</h1></div><div class="card list">${S.doc.branches.map((b, k) => `<button data-b="${k}"><span>${esc(T(b.name))}<small>${!b.open ? 'مقفول في الموقع' : missing(b).length ? `ناقص: ${missing(b).join('، ')}` : esc(T(b.hours))}</small></span><span class="dim">عدّل</span></button>`).join('')}</div><button class="btn quiet gap" id="nb">فرع جديد</button>`);
  const edit = (b) => {
    const d = sheet(T(b.name) || 'فرع جديد', `${two('name', b.name, 'اسم الفرع')}${two('address', b.address, 'العنوان')}${two('hours', b.hours, 'المواعيد')}<div class="two">${one('phone', b.phone, 'تليفون الفرع', 'inputmode="tel" dir="ltr"')}${one('whatsapp', b.whatsapp, 'واتساب الفرع', 'inputmode="tel" dir="ltr"')}</div>${one('map', b.map, 'لينك الخريطة', 'inputmode="url" dir="ltr"')}<div class="gap">${toggle('delivery', b.delivery, 'بيوصّل', 'لو مقفول، الزبون يستلم بس')}${toggle('open', b.open, 'بيستقبل طلبات من الموقع')}</div>`, '<button class="btn ink" id="ok">تمام</button>', () => V.branches());
    bind(d, b); $('#ok', d).onclick = () => d.close();
  };
  $('.list').onclick = (e) => { const x = e.target.closest('[data-b]'); if (x) edit(S.doc.branches[x.dataset.b]); };
  $('#nb').onclick = () => { const b = { id: `branch-${Date.now().toString(36)}`, name: { ar: 'فرع جديد', en: 'New branch' }, address: { ar: '', en: '' }, hours: { ar: '', en: '' }, phone: '', whatsapp: '', map: '', delivery: false, open: false }; S.doc.branches.push(b); changed(); edit(b); };
};
V.customers = guard(async () => {
  const { customers: l } = await api('GET', '/admin/customers'), yes = l.filter((c) => c.offers).length;
  frame(`<div class="head"><h1>الزباين</h1><a class="btn small ink link" id="csv" href="/api/admin/customers.csv">نزّل قايمة العروض (${yes})</a></div><div class="stats"><div class="card stat"><b>${l.length}</b><span class="dim">زبون طلب</span></div><div class="card stat"><b>${l.filter((c) => c.orders > 1).length}</b><span class="dim">رجع طلب تاني</span></div><div class="card stat"><b>${yes}</b><span class="dim">موافق على العروض</span></div></div>
    <div class="card pad gap">${l.length ? l.slice(0, 200).map((c) => `<div class="line"><span class="grow"><b>${esc(c.name)}</b><small class="dim"><bdi>${esc(c.phone)}</bdi>، ${c.orders} طلب، ${money(c.money)}</small></span>${c.offers ? '<span class="tag done">عايز العروض</span>' : ''}</div>`).join('') : '<p class="empty">لسه مفيش طلبات.</p>'}</div><p class="dim gap">القايمة اللي بتنزل فيها اللي وافقوا بس. ابعت لدول وما تبعتش لغيرهم.</p>`);
  if (DEMO) $('#csv').onclick = (e) => { e.preventDefault(); const q = (x) => `"${String(x).replace(/"/g, '""')}"`, b = new Blob(['\ufeff' + [['الاسم', 'الموبايل', 'عدد الطلبات'], ...l.filter((c) => c.offers).map((c) => [c.name, c.phone, c.orders])].map((x) => x.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'customers.csv'; a.click(); };
});
V.staff = guard(async () => {
  const { staff } = await api('GET', '/admin/staff');
  frame(`<div class="head"><h1>الموظفين</h1><button class="btn small ink" id="ns">موظف جديد</button></div><div class="card pad">${staff.map((u) => `<div class="line"><span class="grow"><b>${esc(u.name)}</b><small class="dim">${u.role === 'owner' ? 'صاحب المحل' : `${esc(branchName(u.branch))}، <bdi>${esc(u.login)}</bdi>`}</small></span>${u.role === 'branch' ? `<button class="btn small" data-p="${u.id}">باسورد</button><button class="btn small ${u.active ? 'bad' : ''}" data-t="${u.id}" data-a="${u.active}">${u.active ? 'وقّفه' : 'رجّعه'}</button>` : ''}</div>`).join('')}</div>`);
  $('main').onclick = guard(async (e) => { const b = e.target; if (b.dataset.t) { await api('POST', `/admin/staff/${b.dataset.t}`, { active: b.dataset.a !== '1' }); await V.staff(); } if (b.dataset.p) newPassword(b.dataset.p, 'باسورد جديد للموظف'); });
  $('#ns').onclick = () => {
    const d = sheet('موظف جديد', `<form id="sf"><label class="f"><span>الاسم</span><input class="in" name="name" required></label><label class="f"><span>الفرع</span><select class="in" name="branch">${S.doc.branches.map((b) => `<option value="${b.id}">${esc(T(b.name))}</option>`).join('')}</select></label><label class="f"><span>اسم الدخول</span><input class="in" name="login" autocapitalize="none" autocomplete="off" required></label><label class="f"><span>باسورد (10 حروف أو أكتر)</span><input class="in" name="password" type="password" autocomplete="new-password" minlength="10" required></label></form>`, '<button class="btn ink" form="sf">ضيفه</button>');
    $('#sf', d).onsubmit = guard(async (e) => { e.preventDefault(); await api('POST', '/admin/staff', Object.fromEntries(new FormData(e.target))); d.close(); say('الموظف اتضاف'); await V.staff(); });
  };
});
V.history = guard(async () => {
  const { versions } = await api('GET', '/admin/versions');
  frame(`<div class="head"><h1>النسخ القديمة</h1></div><div class="card pad">${versions.map((v) => `<div class="line"><span class="grow"><b>${new Date(v.at).toLocaleString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}</b><small class="dim">${esc(v.note || 'نشر')}، ${esc(v.by_name)}</small></span>${v.live ? '<span class="tag done">ظاهرة دلوقتي</span>' : `<button class="btn small" data-v="${v.id}">ارجع لها</button>`}</div>`).join('')}</div><p class="dim gap">الرجوع بينزل للزباين على طول، ومفيش نسخة بتتمسح.</p>`);
  document.querySelectorAll('[data-v]').forEach((b) => sure(b, 'متأكد؟ ارجع', async () => { await api('POST', '/admin/restore', { id: Number(b.dataset.v) }); await load(); state('كله منشور'); say('رجعنا للنسخة دي'); await V.history(); }));
});

start().catch((e) => say(e.message, true));
