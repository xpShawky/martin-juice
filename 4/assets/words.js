// The words this design adds to the shop's own. Each language is written on its own, not translated.
import { shop } from '../../shared/shop.js';
const W = {
  ar: { what: 'عصير وقهوة وجيلاتو', where: 'طنطا وبنها', all: 'المنيو كله', wheel: 'ارجع للعجلة', prev: 'اللي قبله', next: 'اللي بعده', usual: 'نفس طلبك', start: (n) => `${n}، خطوة بخطوة`,
    here: 'بنعملها كده', beside: 'جرّب كمان', with: 'ينفع معاها', noteFor: 'ملاحظة', noteEg: 'بتحبها إزاي؟', open: 'افتح طلبك', go: 'كمّل', fill: 'اكتب بياناتك', yours: 'بياناتك', how: 'هتستلم إزاي؟',
    choose: 'اختار من المنيو', undo: 'رجّعه', gone: 'اتشال', addNote: 'ملاحظة', addWho: 'لمين؟', whoNote: 'اسم أو ملاحظة', code: 'كود طلبك', say: 'قول الكود ده وانت بتستلم', call: 'كلّم 16507', track: 'طلبك وصل لفين', nav: 'القايمة', home: 'الرئيسية', find: 'مارتن في طنطا وبنها',
    map: 'افتح على الخريطة', noAddr: 'العنوان على 16507', sent: 'اللي طلبته', cashD: 'كاش عند التوصيل', askWhy: 'كلّمنا نقولك سعرها النهارده', lang: 'English', noLast: 'مفيش طلب دلوقتي', gl: 'المجموعات', arc: 'مشروبات مارتن', none: 'المشروب ده مش موجود دلوقتي', st: { new: 'وصلنا', preparing: 'بيتحضّر', ready: 'جاهز', done: 'بالهنا' } },
  en: { what: 'Juice, coffee, gelato', where: 'Tanta and Banha', all: 'Full menu', wheel: 'Back to the wheel', prev: 'Previous', next: 'Next', usual: 'The usual', start: (n) => `${n}, step by step`,
    here: 'How we make it', beside: 'Try these too', with: 'Goes well with it', noteFor: 'Note', noteEg: 'Tell us how you like it', open: 'Open your order', go: 'Check out', fill: 'Add your details', yours: 'Your details', how: 'Pick up or delivery?',
    choose: 'Choose from the menu', undo: 'Put it back', gone: 'Removed', addNote: 'Note', addWho: 'Who for?', whoNote: 'Name or note', code: 'Your order code', say: 'Say this code when you pick up', call: 'Call 16507', track: 'Track your order', nav: 'Menu and more', home: 'Home', find: 'Martin in Tanta and Banha',
    map: 'Open in Maps', noAddr: 'Call 16507 for the address', sent: 'What you ordered', cashD: 'Cash on delivery', askWhy: 'Call us for today’s price', lang: 'العربية', noLast: 'No order right now', gl: 'Groups', arc: 'Martin’s drinks', none: 'This drink is not on the menu right now', st: { new: 'Received', preparing: 'Being made', ready: 'Ready', done: 'Enjoy' } } };
export const w = (k) => W[shop.lang][k] ?? shop.w(k);
