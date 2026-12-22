// The families: one taste each, shown by the real thing. Only which drink belongs where is written here; names, prices and
// pictures come from the catalogue. A drink may stand in two families. One that is added later is found by its name (words),
// and one that fits nowhere stands with the last family, so nothing on the menu can get lost.
export const FAMILIES = [
  { id: 'mango', name: { ar: 'مانجو', en: 'Mango' }, title: { ar: 'عيلة المانجو', en: 'The mango family' }, words: /مانجو|mango/i,
    items: ['fresh-juices-mango', 'boba-drink-mango-smothie', 's-mango-blast'] },
  { id: 'berry', name: { ar: 'فراولة وتوت', en: 'Strawberry' }, title: { ar: 'عيلة الفراولة والتوت', en: 'The strawberry family' }, words: /فراولة|توت|berr/i,
    items: ['fresh-juices-strawberry', 'natural-smoothie-greek-yogurt-berries', 's-choco-berry', 'ramadan-sobia-strawberry'] },
  { id: 'orange', name: { ar: 'برتقال', en: 'Orange' }, title: { ar: 'عيلة البرتقال', en: 'The orange family' }, words: /برتقال|orange/i,
    items: ['fresh-juices-orange', 'fresh-juices-orange-carrots'] },
  { id: 'chocolate', name: { ar: 'شوكولاتة', en: 'Chocolate' }, title: { ar: 'عيلة الشوكولاتة', en: 'The chocolate family' }, words: /شوكولات|شوكليت|موكا|choco|mocha/i,
    items: ['iced-coffee-mocha-coconut-shake', 's-choco-pom', 's-choco-berry', 's-hot-chocolate', 's-marshmallow'] },
  { id: 'beans', name: { ar: 'قهوة', en: 'Coffee' }, title: { ar: 'عيلة القهوة', en: 'The coffee family' }, words: /قهوة|لاتيه|ماكياتو|موكا|أفوجاتو|coffee|latte|macchiato|mocha|affogato/i,
    items: ['coffee-latte', 'iced-coffee-iced-caramel-macchiato', 'boba-coffee-iced-latte', 'iced-coffee-mocha-coconut-shake', 'coffee-affogato'] },
  { id: 'caramel', name: { ar: 'كراميل ومكسرات', en: 'Caramel and nuts' }, title: { ar: 'عيلة الكراميل', en: 'The caramel family' }, words: /كراميل|بندق|لوتس|caramel|nut\b|lotus/i,
    items: ['milk-shake-banana-salted-caramel', 'iced-coffee-iced-caramel-macchiato', 'ramadan-dates-with-hazelnut', 's-soft-lotus'] },
  { id: 'green', name: { ar: 'كيوي وتفاح', en: 'Kiwi and apple' }, title: { ar: 'كيوي وتفاح', en: 'Kiwi and apple' }, words: /كيوي|تفاح|kiwi|apple/i,
    items: ['fresh-juices-kiwi', 'fresh-juices-red-apple-pure'] },
  { id: 'bottles', name: { ar: 'إزازة العيلة', en: 'Family bottles' }, title: { ar: 'إزازة العيلة', en: 'Family bottles' }, words: /./,
    items: ['ramadan-sobia', 'ramadan-carob', 'ramadan-hibiscus', 'ramadan-sobia-strawberry', 'ramadan-dates-with-hazelnut', 'family-juices-martin-blend'] },
];
/** the families as the catalogue of today fills them: hidden drinks are left out, an empty family is not shown */
export const families = (items) => {
  const known = new Set(FAMILIES.flatMap((f) => f.items)), lists = new Map(FAMILIES.map((f) => [f, f.items.map((id) => items.find((i) => i.id === id)).filter(Boolean)]));
  for (const i of items) if (!known.has(i.id)) lists.get(FAMILIES.find((f) => f.words.test(`${i.name.ar} ${i.name.en}`))).push(i);
  return FAMILIES.map((f) => ({ ...f, list: lists.get(f) })).filter((f) => f.list.length);
};

/** what a picture really fills of its frame, in frame heights: width and height of the cup with everything on it */
const BODY = { r: [.462, .667], L: [.538, .86], b: [.44, .92], g: [.427, .667], h: [.446, .75], r_shake: [.462, .733], r_mochacoconut: [.462, .745], r_blast: [.462, .754], r_chocoberry: [.462, .726], r_chocopom: [.462, .592], g_softlotus: [.417, .754], h_choco: [.446, .913], h_latte: [.419, .621] };
export const body = (pic) => BODY[pic] || BODY[pic[0]] || BODY.r;

/** the group portrait. bodies: [width, height] of each, front: who stands in front, W and H: the room.
 *  Everybody keeps his own place in the row; the one in front takes the width he needs and the others move up, in two depths, without hiding each other's names.
 *  Returns the frame height F and for each { x (from the middle, in reading direction), up, s, z } */
export function portrait(bodies, front, W, H, big) {
  const n = bodies.length, tall = !big && H > W * .85 ? 1 : 0, q = (tall ? .9 : 1) * (n < 3 ? .74 : n < 4 ? .66 : big ? .62 : n < 5 ? .58 : .52), over = tall * .05 + (n < 4 ? -.05 : big ? .04 : n < 5 ? .1 : .2), w = bodies.map((b) => b[0]), sum = w.reduce((a, b) => a + b, 0);
  const wide = (f) => w[f] + (sum - w[f]) * q * (1 - over), F = Math.min(H / Math.max(...bodies.map((b) => b[1])), W / Math.max(...w.map((_, f) => wide(f)))), air = Math.min((W - F * wide(front)) / Math.max(1, n - 1), F * (big ? .16 : .1));
  let x = 0, k = 0; const at = w.map((v, i) => { const me = i === front, far = !me && k++ % 2 === (front === 0 ? 1 : 0) && n > 3, s = me ? 1 : far ? q * .92 : q, half = (v * F * (me ? 1 : q * (1 - over))) / 2, c = x + half; x = c + half + air; return { x: c, up: me ? 0 : F * (far ? .2 : .13) * (1 + tall * .5), s, z: me ? 30 : far ? 10 : 20 }; });
  x -= air; return { F, at: at.map((a) => ({ ...a, x: a.x - x / 2 })) };
}
