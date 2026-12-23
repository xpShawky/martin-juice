export const W = {
  ar: {
    site: 'مارتن جوس', skip: 'على المحتوى', openNav: 'القايمة', order: 'طلبك', menuAll: 'المنيو كله', lang: 'English', langCode: 'en', call: 'كلّم 16507',
    dayT: 'اليوم كله عند مارتن', dayP: 'عصير فريش، قهوة، وجيلاتو.', snowT: 'الشتا عند مارتن', snowP: 'هوت شوكليت، قهوة، وعصير فريش.', toDay: 'الأيام العادية', toSnow: 'موسم الشتا',
    cofH: 'الصبح', cofT: 'قهوة', juiH: 'الضهر', juiT: 'عصير فريش', shaH: 'العصر', shaT: 'شيك وجيلاتو', choH: 'المغرب', choT: 'شوكولاتة', nigH: 'بالليل', nigT: 'طنطا وبنها',
    prev: 'اللي قبله', next: 'اللي بعده', all: 'الكل', close: 'اقفل', placeP: 'أربع فروع، ورقم واحد.', map: 'الخريطة', from: 'هتستلم من', fromHere: 'اطلب من الفرع ده', noAddr: 'العنوان على 16507',
    back: 'رجوع', put: 'ضيف للطلب', noteQ: 'ملاحظة', noteEg: 'مثلًا: سكر أقل', askWhy: 'سعرها بالتليفون.', how: 'بتتعمل إزاي', beside: 'وجنبها',
    addMore: 'زوّد مشروب', details: 'بياناتك', phonePh: '01xxxxxxxxx', addrPh: 'الشارع، رقم العمارة، علامة قريبة', gone: (n) => `شلنا ${n}`, undo: 'رجّعه', lineMore: 'اسم أو ملاحظة', whoPh: 'لمين؟', notePh: 'ملاحظة',
    code: 'كود الطلب', cups: 'الطلب', noOrder: 'ما فيش طلب لسه', start: 'ابدأ طلبك', seeOrder: 'شوف طلبك', branchesT: 'الفروع',
  },
  en: {
    site: 'Martin Juice', skip: 'To the content', openNav: 'Menu', order: 'Your order', menuAll: 'The whole menu', lang: 'العربية', langCode: 'ar', call: 'Call 16507',
    dayT: 'All day at Martin', dayP: 'Fresh juice, coffee and gelato.', snowT: 'Winter at Martin', snowP: 'Hot chocolate, coffee and fresh juice.', toDay: 'Ordinary days', toSnow: 'Winter season',
    cofH: 'Morning', cofT: 'Coffee', juiH: 'Midday', juiT: 'Fresh juice', shaH: 'Afternoon', shaT: 'Shakes and gelato', choH: 'Sunset', choT: 'Chocolate', nigH: 'Night', nigT: 'Tanta and Banha',
    prev: 'Previous', next: 'Next', all: 'All', close: 'Close', placeP: 'Four branches, one number.', map: 'Map', from: 'Pick up from', fromHere: 'Order from here', noAddr: 'Call 16507 for the address',
    back: 'Back', put: 'Add to order', noteQ: 'Note', noteEg: 'For example: less sugar', askWhy: 'Price by phone.', how: 'How it’s made', beside: 'Goes well with it',
    addMore: 'Add another drink', details: 'Your details', phonePh: '01xxxxxxxxx', addrPh: 'Street, building, a landmark', gone: (n) => `${n} removed`, undo: 'Undo', lineMore: 'Name or note', whoPh: 'Who is it for?', notePh: 'Note',
    code: 'Order code', cups: 'The order', noOrder: 'No order yet', start: 'Start an order', seeOrder: 'View order', branchesT: 'Branches',
  },
};
/** warm things first while it snows; the tastes a section can be narrowed to, only where the catalogue really has more than one */
export const WINTER = ['season', 'coffee', 'shakes', 'fresh', 'gelato', 'family'];
export const TASTE = {
  hot: { ar: 'سخن', en: 'Hot', items: ['s-hot-chocolate', 's-marshmallow', 'coffee-latte'] },
  choco: { ar: 'شوكولاتة', en: 'Chocolate', items: ['s-hot-chocolate', 's-marshmallow', 's-choco-pom', 's-choco-berry', 'iced-coffee-mocha-coconut-shake'] },
  coffee: { ar: 'قهوة', en: 'Coffee', items: ['coffee-latte', 'iced-coffee-iced-caramel-macchiato', 'boba-coffee-iced-latte', 'coffee-affogato'] },
  mango: { ar: 'مانجو', en: 'Mango', items: ['fresh-juices-mango', 'boba-drink-mango-smothie', 's-mango-blast'] },
  berry: { ar: 'فراولة وتوت', en: 'Berries', items: ['fresh-juices-strawberry', 'natural-smoothie-greek-yogurt-berries', 's-choco-berry', 'ramadan-sobia-strawberry'] },
};
