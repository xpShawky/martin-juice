import { shop } from '../../shared/shop.js';
// Every line of this design, written twice: once by an Egyptian, once by an English copywriter.
const W = {
  ar: {
    title: 'مارتن جوس', skip: 'روح للمحتوى', home: 'مارتن، الصفحة الأولى', open: 'افتح القايمة', nav: 'القايمة',
    h1a: 'اطلب قبل', h1b: 'ما توصل', lead: 'عصير وقهوة وجيلاتو في طنطا وبنها. اختار من هنا واستلم من الفرع.', now: 'اطلب دلوقتي',
    strawberry: 'فراولة مضروبة تقيلة.', macchiato: 'إسبريسو نازل على لبن وتلج.', choco: 'بالكريمة وبسكوتة الجنجر بريد.',
    pick: 'اختار مشروبك', from: (n) => `من ${n} جنيه`,
    latte: 'اللاتيه بيتعمل كده', latteGo: 'اطلب لاتيه', addTo: 'ضيف لطلبك',
    made: 'بتتعمل كده', place: 'جوه مارتن', play: 'شغّل',
    where: 'أربع فروع ورقم واحد', call: 'كلّم 16507', bAsk: 'العنوان على 16507', pickHere: 'استلم من هنا', chosen: 'هتستلم من هنا',
    order: 'طلبك', go: 'كمّل الطلب', one: 'مقاس واحد', nw: 'ملاحظة أو اسم', noteP: 'ملاحظة، زي سكر أقل', whoP: 'لمين؟',
    next: 'زوّد معاه', qs: 'قبل ما تطلب', season: 'السعر على 16507',
    lost: 'المشروب ده مش في المنيو دلوقتي', another: 'ضيف مشروب كمان', empty: 'لسه مفيش طلب', emptyP: 'المانجو بداية حلوة.', toMenu: 'افتح المنيو', gone: (n) => `شلنا ${n}`, undo: 'رجّعها', split: 'اسم لكل واحد',
    how: 'هتستلمه إزاي', pick2: 'من أنهي فرع', whoAre: 'باسم مين', place: 'أكّد الطلب', sending: 'بنبعت الطلب', fail: 'الطلب ما وصلش. جرّب تاني أو كلّم 16507.',
    code: 'رقم الطلب', at: 'الاستلام من', going: 'بيوصل من', s: { new: 'الطلب وصل للفرع', preparing: 'بيتحضّر دلوقتي', ready: 'جاهز، مستنيك', done: 'بالهنا' }, st: ['وصل', 'بيتحضّر', 'جاهز', 'اتسلّم'],
    noLast: 'مفيش طلب شغال دلوقتي', usual: 'نفس طلبك', usualP: 'آخر طلب ليك', lang: 'English', foot: 'عصير وقهوة وجيلاتو. طنطا وبنها.', group: 'مجموعات المنيو', cart: 'افتح طلبك', close: 'اقفل', delP: 'المنطقة والشارع ورقم العمارة',
    faq: {
      fresh: ['العصير بيتعمل إمتى؟', 'لما تطلب. بالإيد، من فاكهة حقيقية ومن غير نكهات صناعية. ومكتوبة على كل كوباية.'],
      affo: ['الأفوجاتو إيه بالظبط؟', 'آيس كريم، وبينزل عليه الإسبريسو وهو سخن.'],
      ask: ['بكام النهارده؟', 'كلّم 16507 ونقولك السعر والموجود النهارده.'],
      pay: ['بدفع إزاي؟', 'كاش عند الاستلام.'],
      del: ['بتوصّلوا؟', 'اختار "وصّلوهولي" في صفحة الطلب، والفرع بيأكد معاك رسوم التوصيل.'],
      allergy: ['عندي حساسية من حاجة', 'كلّم 16507 قبل ما تطلب، واكتبها كمان في الملاحظة.'] },
  },
  en: {
    title: 'Martin Juice', skip: 'Skip to content', home: 'Martin, home', open: 'Open the menu', nav: 'Menu',
    h1a: 'Order before', h1b: 'you get here', lead: 'Juice, coffee and gelato in Tanta and Banha. Choose here, collect at the branch.', now: 'Order now',
    strawberry: 'Strawberries, blended thick.', macchiato: 'Espresso poured over cold milk.', choco: 'With whipped cream and a gingerbread man.',
    pick: 'Pick your drink', from: (n) => `from ${n} EGP`,
    latte: 'How a latte is made', latteGo: 'Order a latte', addTo: 'Add to order',
    made: 'How it’s made', place: 'Inside Martin', play: 'Play',
    where: 'Four branches, one number', call: 'Call 16507', bAsk: 'Call 16507 for the address', pickHere: 'Collect here', chosen: 'You collect here',
    order: 'Your order', go: 'Check out', one: 'One size', nw: 'Note or name', noteP: 'A note, like “less sugar”', whoP: 'Who is it for?',
    next: 'Add one more', qs: 'Good to know', season: 'Call 16507 for the price',
    lost: 'This one is off the menu for now', another: 'Add another drink', empty: 'Your order is empty', emptyP: 'Mango is a good place to start.', toMenu: 'Open the menu', gone: (n) => `${n} removed`, undo: 'Put it back', split: 'Name each cup',
    how: 'How do you want it?', pick2: 'Which branch?', whoAre: 'Who is collecting?', place: 'Place order', sending: 'Sending your order', fail: 'Your order did not go through. Try again or call 16507.',
    code: 'Order', at: 'Collect from', going: 'Coming from', s: { new: 'The branch has your order', preparing: 'Being made now', ready: 'Ready for you', done: 'Enjoy' }, st: ['Received', 'Being made', 'Ready', 'Collected'],
    noLast: 'No order on the way', usual: 'The usual', usualP: 'Your last order', lang: 'العربية', foot: 'Juice, coffee and gelato. Tanta and Banha.', group: 'Menu groups', cart: 'Open your order', close: 'Close', delP: 'Area, street and building number',
    faq: {
      fresh: ['When is it made?', 'When you order it. By hand, with real fruit and no artificial flavours. It says so on every cup.'],
      affo: ['What is an affogato?', 'Ice cream with a hot espresso poured over it.'],
      ask: ['How much is it today?', 'Call 16507 for today’s price.'],
      pay: ['How do I pay?', 'Cash, when you collect.'],
      del: ['Do you deliver?', 'Choose “Deliver” on the order page. The branch confirms the delivery fee with you.'],
      allergy: ['I have an allergy', 'Call 16507 before you order, and write it in the note as well.'] },
  },
};
export const T = (k, ...a) => { const v = W[shop.lang][k]; return typeof v === 'function' ? v(...a) : v ?? shop.w(k); };
