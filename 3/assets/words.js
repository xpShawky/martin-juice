// The words of this site. Each language is written for itself.
export const T = {
  ar: {
    h1: 'اطلب للكل', other: 'English', open: 'القايمة', rounds: { fresh: '3 فريش', home: '5 للبيت', work: '5 للشغل' }, start: 'طلبات جاهزة', take: (n) => (n === 3 ? 'هات التلاتة' : n === 5 ? 'هات الخمسة' : 'هاتهم'), usual: 'نفس طلبك', usualGo: 'هات نفس الطلب',
    hint: 'دوس على الكوباية واكتب عليها اسم صاحبها', all: 'المنيو كلها', prev: 'اللي قبله', next: 'اللي بعده',
    cupIs: (n, w) => `${n}${w ? '، لـ ' + w : ''}. افتح الكوباية`, whoPh: 'اكتب الاسم', note: 'ملاحظة', notePh: 'سكر أقل، من غير تلج', another: 'واحد كمان زيه', drop: 'شيله', done: 'تمام', undo: 'رجّعه', gone: (n) => `اتشال: ${n}`,
    how: 'بتتعمل كده', howOrange: 'من البرتقالة للكوباية', play: 'شغّل', with: 'ومعاها', addIt: 'ضيف على الطلب',
    details: 'الاستلام', whose: 'الطلب باسم مين؟', noteAll: 'ملاحظة على الطلب كله', change: 'زوّد مشروب', phPhone: '01xxxxxxxxx', failed: 'الطلب ما وصلش. جرّب تاني أو اتصل على 16507.',
    code: 'رقم طلبك', call: 'اتصل على 16507', where: 'من فرع', none: 'مفيش طلب لسه', go: 'اختار مشروب', brH: 'فروعنا', dir: 'الاتجاهات', askBr: 'العنوان على 16507', names: 'أسماء كتبتها قبل كده', nf: 'المشروب ده مش موجود', and: '، ',
  },
  en: {
    h1: 'Order for everyone', other: 'العربية', open: 'Menu and more', rounds: { fresh: '3 fresh juices', home: '5 for home', work: '5 for work' }, start: 'Ready-made rounds', take: (n) => `Take all ${n}`, usual: 'The usual', usualGo: 'Same again',
    hint: 'Tap a cup and write a name on it', all: 'Full menu', prev: 'Previous', next: 'Next',
    cupIs: (n, w) => `${n}${w ? ', for ' + w : ''}. Open this cup`, whoPh: 'Write a name', note: 'Note', notePh: 'Less sugar, no ice', another: 'One more like it', drop: 'Take it off', done: 'Done', undo: 'Put it back', gone: (n) => `${n} is off the counter`,
    how: 'How it’s made', howOrange: 'From orange to cup', play: 'Play', with: 'Goes well with', addIt: 'Add to order',
    details: 'Getting it to you', whose: 'Whose order is it?', noteAll: 'Note for the whole order', change: 'Add a drink', phPhone: '01xxxxxxxxx', failed: 'The order did not go through. Try again, or call 16507.',
    code: 'Your order code', call: 'Call 16507', where: 'From', none: 'No order yet', go: 'Pick a drink', brH: 'Our branches', dir: 'Directions', askBr: 'Call 16507 for the address', names: 'Names you’ve used', nf: 'We can’t find that drink', and: ', ',
  },
};
// Rounds are built from the live catalogue: a drink that is hidden or has no price drops out, the cup is always the one the menu shows,
// and the sum is always the real one. The names are the ones every house and every office has; each can be rewritten on the cup.
export const ROUNDS = [
  { id: 'fresh', cups: [['fresh-juices-mango', 'ماما', 'Mum'], ['fresh-juices-strawberry', 'أنا', 'Me'], ['fresh-juices-orange', 'بابا', 'Dad']] },
  { id: 'home', cups: [['fresh-juices-mango', 'ماما', 'Mum'], ['fresh-juices-orange-carrots', 'بابا', 'Dad'], ['fresh-juices-strawberry', 'أنا', 'Me'], ['fresh-juices-kiwi', 'تيتة', 'Gran'], ['milk-shake-banana-salted-caramel', 'جدو', 'Grandad']] },
  { id: 'work', cups: [['coffee-latte', 'المدير', 'Boss'], ['iced-coffee-iced-caramel-macchiato', 'أنا', 'Me'], ['fresh-juices-orange', 'الحسابات', 'Accounts'], ['boba-coffee-iced-latte', 'المبيعات', 'Sales'], ['iced-coffee-mocha-coconut-shake', 'الضيف', 'Guest']] },
];
