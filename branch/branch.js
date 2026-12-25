// The branch counter: new orders arrive with a sound, one big button moves each order on.
import { DEMO, $, app, esc, T, S, api, say, guard, sheet, toggle, orderCard, branchName } from '../admin/core.js';
const NEXT = { new: ['preparing', 'ابدأ تحضير'], preparing: ['ready', 'جاهز'], ready: ['done', 'اتسلّم'] };
const STOP = { new: ['rejected', 'ارفض'], preparing: ['cancelled', 'الغِ'], ready: ['missed', 'ما استلمش'] };
const GROUPS = [['new', 'جديد'], ['preparing', 'بيتحضّر'], ['ready', 'جاهز للاستلام']];
let site, events, sound = null;

async function start() {
  const me = await api('GET', '/me'); S.user = me.user;
  if (!S.user) return signIn(me.setup);
  site = await api('GET', '/site'); S.doc = site; S.soldout = site.soldout; await pull(); listen();
}
function signIn(first) {
  app.innerHTML = `<div class="login"><form><img src="../img/lockup.svg" alt="مارتن جوس"><h1>شاشة الفرع</h1>${first ? '<p class="gap">صاحب المحل لازم يعمل حسابه الأول من صفحة <a href="../admin/">الإدارة</a>.</p>' : ''}<label class="f"><span>اسم الدخول</span><input class="in" name="login" autocomplete="username" autocapitalize="none" dir="auto" required></label><label class="f"><span>الباسورد</span><input class="in" name="password" type="password" autocomplete="current-password" required></label><p class="err" role="alert"></p><button class="btn ink">ادخل</button></form></div>`;
  $('form').onsubmit = async (e) => { e.preventDefault(); const b = $('button', e.target); b.disabled = true; try { await api('POST', '/login', Object.fromEntries(new FormData(e.target))); wake(); await start(); } catch (x) { $('.err').textContent = x.message; b.disabled = false; } };
}
addEventListener('signed-out', () => { events?.close(); signIn(false); });
const pull = async () => { S.orders = (await api('GET', '/branch/orders')).orders; draw(); };
function listen() {
  events?.close(); events = DEMO ? Object.assign(new EventTarget(), { close() {} }) : new EventSource('/api/branch/events'); if (DEMO) { addEventListener('storage', (e) => { if (e.key === 'mj.orders') { const n = JSON.parse(e.newValue || '[]').length, o = JSON.parse(e.oldValue || '[]').length; events.dispatchEvent(new Event(n > o ? 'order' : 'status')); } if (e.key === 'mj.site') events.dispatchEvent(new Event('site')); }); }
  events.addEventListener('order', guard(async () => { await pull(); ring(); })); events.addEventListener('status', guard(pull)); events.addEventListener('site', guard(async () => { site = await api('GET', '/site'); S.doc = site; S.soldout = site.soldout; }));
  events.onopen = () => { document.body.classList.remove('lost'); guard(pull)(); }; events.onerror = () => document.body.classList.add('lost');
}
// browsers allow sound only after a tap, so the first tap anywhere opens it
function wake() { sound ??= new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); $('#snd')?.remove(); }
addEventListener('pointerdown', wake, { once: true });
function ring() {
  say('طلب جديد'); navigator.vibrate?.([120, 60, 120]); if (sound?.state !== 'running') return;
  [0, 0.22, 0.44].forEach((t, k) => { const o = sound.createOscillator(), g = sound.createGain(); o.type = 'sine'; o.frequency.value = [660, 880, 1100][k]; g.gain.setValueAtTime(0.0001, sound.currentTime + t); g.gain.exponentialRampToValueAtTime(0.35, sound.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + t + 0.35); o.connect(g).connect(sound.destination); o.start(sound.currentTime + t); o.stop(sound.currentTime + t + 0.4); });
}
function draw() {
  const mine = S.user.role === 'branch' ? branchName(S.user.branch) : 'كل الفروع', open = S.orders.filter((o) => NEXT[o.status]);
  document.title = `${S.orders.some((o) => o.status === 'new') ? `(${S.orders.filter((o) => o.status === 'new').length}) ` : ''}مارتن، ${mine}`;
  app.innerHTML = `<div class="counter"><header class="top"><img src="../img/lockup.svg" alt="مارتن جوس"><b>${esc(mine)}</b><span class="state on net">متصل</span><button class="btn small" id="stock">خلص إيه؟</button><button class="btn quiet small" id="out">اخرج</button></header>
    ${sound ? '' : '<button class="btn main" id="snd">دوس هنا عشان صوت الطلبات يشتغل</button>'}
    <main class="cols">${GROUPS.map(([k, n]) => { const l = open.filter((o) => o.status === k).reverse(); return `<section><h2>${n} <span class="tag ${k === 'new' && l.length ? 'new' : ''}">${l.length}</span></h2>${l.length ? l.map((o) => orderCard(o, S.user.role === 'owner' ? branchName(o.branch) : '', `<div class="acts"><button class="btn ink grow" data-go="${o.id}" data-s="${NEXT[k][0]}">${NEXT[k][1]}</button><button class="btn bad" data-go="${o.id}" data-s="${STOP[k][0]}" data-ask="1">${STOP[k][1]}</button></div>`)).join('') : '<p class="empty">مفيش</p>'}</section>`; }).join('')}</main></div>`;
}
app.addEventListener('click', guard(async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.go) { if (b.dataset.ask && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'متأكد؟'; return; } b.disabled = true; try { await api('POST', `/branch/orders/${b.dataset.go}`, { status: b.dataset.s }); } finally { await pull(); } }
  if (b.id === 'snd') wake(); if (b.id === 'out') { await api('POST', '/logout', {}); events?.close(); S.user = null; signIn(false); }
  if (b.id === 'stock') stock();
}));
function stock() {
  const at = S.user.branch || site.branches[0].id; const d = sheet('إيه اللي خلص؟', `<input class="search" type="search" placeholder="دوّر على صنف" aria-label="دوّر على صنف"><div id="sl" class="gap"></div>`);
  const list = (q = '') => { const w = q.trim().toLowerCase(); const l = site.items.filter((i) => i.visible && (w ? `${i.name.ar} ${i.name.en}`.toLowerCase().includes(w) : S.soldout[at]?.includes(i.id))); $('#sl', d).innerHTML = l.slice(0, 40).map((i) => toggle(`i:${i.id}`, !S.soldout[at]?.includes(i.id), esc(T(i.name)), esc(T(site.sections.find((s) => s.id === i.section)?.name)))).join('') || `<p class="empty">${w ? 'مفيش صنف بالاسم ده' : 'كله موجود. دوّر على الصنف اللي خلص واقفله.'}</p>`; };
  list(); $('.search', d).oninput = (e) => list(e.target.value);
  $('#sl', d).onclick = guard(async (e) => { const b = e.target.closest('[data-sw]'); if (!b) return; const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); S.soldout = (await api('POST', '/branch/soldout', { item: b.dataset.sw.slice(2), branch: at, out: !on })).soldout; say(on ? 'رجع للموقع' : 'اتقفل في الموقع عندكم'); });
}
start().catch((e) => say(e.message, true));
