// The words of this site that the shop itself does not have. Each language is written, not translated.
import { shop } from '../../shared/shop.js';
const W = {
  ar: {
    how: 'بتتعمل كده', page: 'الحجم والملاحظات', extra: 'زوّد ملاحظة', all: 'المنيو كله', macro: 'شوكولاتة سايحة على رمان', play: 'شوفها',
    shake: 'شيك الموكا، من الجيلاتو لحد الرشة', where: 'طنطا وبنها', call: 'كلّمنا على 16507', less: 'سكر أقل', noice: 'من غير تلج', nocream: 'من غير كريمة',
    write: 'اكتب ملاحظة', noteph: 'ملاحظة للمشروب ده', whoph: 'لمين؟', another: 'ضيف واحدة تانية مختلفة', beside: 'معاها', count: (a, b) => `${a} / ${b}`,
    undo: 'رجّعها', gone: (n) => `${n} اتشالت`, details: 'بياناتك', how2: 'هتستلم إزاي؟', emptyTitle: 'طلبك لسه فاضي', toMenu: 'افتح المنيو', code: 'كود طلبك', yours: 'طلبك', fix: 'كمّل البيانات الأول',
    lang: 'English', open: 'افتح القايمة', bagEmpty: 'طلبك', next: 'اللي بعده', prev: 'اللي قبله', usual: 'اطلبه تاني', track: 'تابع طلبك', noDrink: 'المشروب ده مش في المنيو', season: 'موسم الشتا', step: (n) => `خطوة ${n}`, lineNote: 'ملاحظة', and: ' و', delivered: 'كاش عند التوصيل',
    sort: 'اختار إزاي', byTaste: 'بالطعم', bySection: 'بالقسم', seeAll: 'الكل',
    title: { menu: 'المنيو', order: 'طلبك', status: 'متابعة الطلب', branches: 'الفروع' },
  },
  en: {
    how: 'How it’s made', page: 'Size and notes', extra: 'Add a note', all: 'Full menu', macro: 'Melted chocolate over pomegranate', play: 'Watch it',
    shake: 'The mocha shake, gelato to shavings', where: 'Tanta and Banha', call: 'Call 16507', less: 'Less sugar', noice: 'No ice', nocream: 'No cream',
    write: 'Add a note', noteph: 'Note for this drink', whoph: 'Who is it for?', another: 'Add another, made differently', beside: 'Goes with it', count: (a, b) => `${a} / ${b}`,
    undo: 'Undo', gone: (n) => `${n} removed`, details: 'Your details', how2: 'Pick up or delivery?', emptyTitle: 'Your order is empty', toMenu: 'Open the menu', code: 'Your order code', yours: 'Your order', fix: 'A few details first',
    lang: 'العربية', open: 'Open the menu list', bagEmpty: 'Order', next: 'Next', prev: 'Previous', usual: 'Order it again', track: 'Track your order', noDrink: 'That drink is not on the menu', season: 'Winter season', step: (n) => `Step ${n}`, lineNote: 'Note', and: ' and ', delivered: 'Cash on delivery',
    sort: 'Sort the menu', byTaste: 'By taste', bySection: 'By section', seeAll: 'See all',
    title: { menu: 'Menu', order: 'Your order', status: 'Order status', branches: 'Branches' },
  },
};
export const t = (k, ...a) => { const v = W[shop.lang][k]; return typeof v === 'function' ? v(...a) : v; };
/** the kitchen reads the note in Arabic, whatever language the visitor uses */
export const kitchen = (k) => W.ar[k];
export const wish = (v) => { for (const k of ['less', 'noice', 'nocream']) if (W.ar[k] === v) return t(k); return v; };
