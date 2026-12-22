// The words that belong to this site only. The rest come from shop.w()
import { shop } from '../../shared/shop.js';
const T = {
  ar: { h1: ['افتح', 'وخد الساقع'], tip: 'عصير فريش، قهوة وجيلاتو. طنطا وبنها.', prices: 'كل الأسعار', coolers: 'المنيو', hot: 'مشروبات سخنة', doors: 'شوف المنيو', hotHere: 'السخن من هنا', none: 'مش لاقيينه', noneTip: 'جرّب اسم تاني، أو كلّمنا على 16507.', clear: 'امسح', how: 'بيتعمل إزاي', latte: 'لاتيه، من البن للكوباية', play: 'شغّل', next: 'خد معاه', undo: 'رجّعه', removed: 'اتشال', way: 'هتستلمه إزاي؟', code: 'رقم الطلب', call: 'كلّم 16507', cupNote: 'ملاحظة على المشروب', open: 'افتح القايمة', shut: 'اقفل القايمة', other: 'English', groups: 'الأقسام', prev: 'اللي قبله', fwd: 'اللي بعده', here: 'هستلم من هنا', chosen: 'الفرع بتاعك', noAddr: 'العنوان على 16507', cups: 'الصندوق', short: ['وصل', 'بيتحضّر', 'جاهز', 'بالهنا'], skip: 'روح للمنيو', all: 'مارتن في طنطا وبنها', street: 'عصير وقهوة وجيلاتو', title: 'مارتن جوس', each: 'الواحد', noteOn: 'زوّد اسم أو ملاحظة', where: 'هتاخد طلبك من', to: 'رايح على', wait: 'هنقولك هنا أول ما يجهز.', missing: 'المشروب ده مش موجود دلوقتي', free: 'فاضي', see: 'شوف الطلب', err: 'الطلب ما اتبعتش. جرّب تاني أو كلّم 16507.', live: 'طلبك شغّال' },
  en: { h1: ['Open up.', 'Take it cold.'], tip: 'Fresh juice, coffee and gelato. Tanta and Banha.', prices: 'All prices', coolers: 'Menu', hot: 'Hot drinks', doors: 'See the menu', hotHere: 'Hot drinks', none: 'We can’t find that one', noneTip: 'Try another name, or call 16507.', clear: 'Clear', how: 'How it’s made', latte: 'Latte, from bean to cup', play: 'Play', next: 'Pair it with', undo: 'Undo', removed: 'Removed', way: 'Pick up or delivery?', code: 'Order number', call: 'Call 16507', cupNote: 'Note for this drink', open: 'Open the menu', shut: 'Close the menu', other: 'العربية', groups: 'Groups', prev: 'Previous', fwd: 'Next', here: 'Pick up here', chosen: 'Your branch', noAddr: 'Call 16507 for the address', cups: 'The crate', short: ['Received', 'Being made', 'Ready', 'Enjoy'], skip: 'Skip to the menu', all: 'Martin in Tanta and Banha', street: 'Juice, coffee and gelato', title: 'Martin Juice', each: 'Each', noteOn: 'Add a name or note', where: 'Pick it up at', to: 'On its way to', wait: 'We’ll tell you here the moment it’s ready.', missing: 'This drink is off the menu right now', free: 'Empty', see: 'See your order', err: 'The order did not go through. Try again or call 16507.', live: 'Your order is on' },
};
export const t = (k) => T[shop.lang][k] ?? k;
// Martin's own films of how each drink is really made, in the true order: [film, Arabic, English]. A drink without one shows none.
const iced = [['iced-latte-1', 'إسبريسو', 'Espresso'], ['iced-latte-2', 'تلج', 'Ice'], ['iced-latte-3', 'لبن', 'Milk'], ['iced-latte-4', 'الإسبريسو فوقه', 'Espresso on top']];
const shake = [['shake-1', 'جيلاتو', 'Gelato'], ['shake-2', 'في الخلاط', 'Into the blender'], ['shake-3', 'في الكوباية', 'Into the cup'], ['shake-4', 'لحد فوق', 'Right to the top']];
const choc = [['hot-chocolate-1', 'من الماكينة', 'Off the machine'], ['hot-chocolate-2', 'في الكوباية', 'Into the cup']];
export const MAKING = {
  'fresh-juices-mango': [['mango-1', 'مانجو', 'Mango'], ['mango-2', 'في الخلاط', 'Into the blender'], ['mango-3', 'في الكوباية', 'Into the cup']],
  'fresh-juices-orange': [['orange-1', 'برتقال', 'Oranges'], ['orange-2', 'في العصّارة', 'Into the press'], ['orange-3', 'في الكوباية', 'Into the cup']],
  'fresh-juices-strawberry': [['strawberry-1', 'في الكوباية', 'Into the cup']],
  'fresh-juices-kiwi': [['kiwi-1', 'كيوي وتلج', 'Kiwi and ice']],
  'fresh-juices-red-apple-pure': [['apple-1', 'من العصّارة', 'Off the juicer']],
  'milk-shake-banana-salted-caramel': shake,
  'iced-coffee-mocha-coconut-shake': [...shake, ['shake-5', 'كريمة وشوكولاتة', 'Cream, chocolate'], ['shake-6', 'رشة شوكولاتة', 'Shavings']],
  'iced-coffee-iced-caramel-macchiato': [...iced, ['iced-latte-5', 'بتدوب في بعض', 'Swirling'], ['iced-latte-6', 'جاهز', 'Ready']],
  'boba-coffee-iced-latte': iced,
  'boba-drink-mango-smothie': [['mango-boba-1', 'المانجو على البوبا', 'Mango over boba'], ['mango-boba-2', 'جاهز', 'Ready']],
  'coffee-latte': [['latte-1', 'البن', 'Beans'], ['latte-2', 'الطحن', 'Ground'], ['latte-3', 'إسبريسو', 'Espresso'], ['latte-4', 'تبخير اللبن', 'Steamed milk'], ['latte-5', 'الرسمة', 'The pour'], ['latte-6', 'جاهز', 'Ready']],
  'coffee-affogato': [['affogato-1', 'آيس كريم', 'Soft serve'], ['affogato-2', 'إسبريسو', 'Espresso'], ['affogato-3', 'القهوة فوقه', 'Poured over']],
  's-hot-chocolate': [...choc, ['hot-chocolate-3', 'كريمة', 'Cream'], ['hot-chocolate-4', 'رشة شوكولاتة', 'Shavings']],
  's-marshmallow': [...choc, ['marshmallow-3', 'مارشميلو', 'Marshmallows'], ['marshmallow-4', 'بتتحمّص', 'Toasted']],
  's-choco-berry': [['choco-strawberry-1', 'فراولة', 'Strawberries'], ['choco-strawberry-2', 'شوكولاتة', 'Chocolate'], ['choco-strawberry-3', 'فراولة تاني', 'More berries'], ['choco-strawberry-4', 'لحد فوق', 'To the top'], ['choco-strawberry-5', 'أول قطعة', 'First bite']],
  's-choco-pom': [['choco-pomegranate-1', 'رمان', 'Pomegranate'], ['choco-pomegranate-2', 'شوكولاتة', 'Chocolate'], ['choco-pomegranate-3', 'رمان تاني', 'More seeds'], ['choco-pomegranate-4', 'آخر طبقة', 'Last layer'], ['choco-pomegranate-5', 'أول معلقة', 'First spoon']],
  's-mango-blast': [['mango-blast-1', 'مانجو', 'Mango'], ['mango-blast-2', 'بتتضرب', 'Blended'], ['mango-blast-3', 'أول طبقة', 'First layer'], ['mango-blast-4', 'تاني طبقة', 'Second layer'], ['mango-blast-5', 'مكعبات مانجو', 'Mango cubes'], ['mango-blast-6', 'أول معلقة', 'First spoon']],
};
