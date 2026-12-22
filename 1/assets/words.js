// Every word of this site that is not in ../shared/shop.js. Arabic and English are written apart, neither is a translation of the other.
import { shop } from '../../shared/shop.js';
const W = {
  ar: {
    title: 'مارتن جوس', menu: 'المنيو', branches: 'الفروع', other: 'English', openMenu: 'القايمة', drinks: 'المشروبات', usual: 'اطلبه تاني', prev: 'اللي قبله', nextOne: 'اللي بعده',
    make: 'بيتعمل إزاي', latte: 'من البن للاتيه', play: 'شغّل', with: 'يمشي معاه', more: 'من نفس المنيو',
    where: 'مارتن في طنطا وبنها', call: 'كلّم 16507', askWhere: 'العنوان من 16507', note: 'ملاحظة', noteEg: 'سكر قليل…',
    order: 'طلبك', empty: 'طلبك لسه فاضي', who: 'لمين؟', add: 'اسم أو ملاحظة', clear: 'فضّي الطلب', gone: (n) => `${n} اتشال`, undo: 'رجّعه', another: 'ضيف حاجة تانية',
    how: 'هتاخده إزاي؟', which: 'من أنهي فرع؟', near: 'أقرب فرع ليك', pick: 'اختار الفرع', you: 'باسم مين؟', cash: 'كاش عند الاستلام', cashD: 'كاش لما يوصلك',
    code: 'كود الطلب', say: 'قول الكود ده في الفرع', at: 'الاستلام من', to: 'التوصيل من', again: 'اطلب تاني', none: 'مفيش طلب شغال دلوقتي', missing: 'المشروب ده مش في المنيو دلوقتي', foot: 'عصير وقهوة وجيلاتو',
    plus: (n) => `+${n}`, back: 'رجوع', new: 'وصل للفرع', preparing: 'بيتحضّر', ready: 'جاهز',
  },
  en: {
    title: 'Martin Juice', menu: 'Menu', branches: 'Branches', other: 'العربية', openMenu: 'Menu', drinks: 'Drinks', usual: 'Same again', prev: 'Previous drink', nextOne: 'Next drink',
    make: 'How it’s made', latte: 'From bean to latte', play: 'Play', with: 'Goes well with it', more: 'More from the menu',
    where: 'Three in Tanta, one in Banha', call: 'Call 16507', askWhere: 'Ring 16507 for the address', note: 'Note', noteEg: 'Less sugar…',
    order: 'Your order', empty: 'Your order is empty', who: 'Who’s it for?', add: 'Name or note', clear: 'Empty the order', gone: (n) => `${n} removed`, undo: 'Put it back', another: 'Add something else',
    how: 'Pick up or delivery?', which: 'Which branch?', near: 'Your nearest branch', pick: 'Pick a branch', you: 'Who’s ordering?', cash: 'Cash on pickup', cashD: 'Cash when it arrives',
    code: 'Your order code', say: 'Give this code at the counter', at: 'Pick up from', to: 'Delivered from', again: 'Order again', none: 'No order on the way right now', missing: 'This drink isn’t on the menu right now', foot: 'Juice, coffee and gelato',
    plus: (n) => `+${n}`, back: 'Back', new: 'Received', preparing: 'Being made', ready: 'Ready',
  },
};
export const t = (k, ...a) => { const v = W[shop.lang][k] ?? k; return typeof v === 'function' ? v(...a) : v; };
