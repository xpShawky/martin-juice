// What stands in front of what: every drink has a close-up behind it and a ledge cut from the same fruit under it.
import { shop } from '../../shared/shop.js';
const at = (p) => new URL(p, import.meta.url).href;
export const GROUND = 'mango cubes whirl orange strawberry berry kiwi apple pomegranate pomchoc bar coffee latte crema swirl cream mocha affogato gelato chocolate marsh b_sobia b_sobiaberry b_carob b_hibiscus b_dates b_blend'.split(' ');
const OWN = { 'milk-shake-banana-salted-caramel': 'cream', 'iced-coffee-mocha-coconut-shake': 'mocha', 'natural-smoothie-greek-yogurt-berries': 'strawberry', 'iced-coffee-iced-caramel-macchiato': 'swirl', 'boba-coffee-iced-latte': 'crema', 'boba-drink-mango-smothie': 'whirl', 'coffee-latte': 'latte', 'coffee-affogato': 'affogato', 's-hot-chocolate': 'chocolate', 's-marshmallow': 'marsh', 's-choco-berry': 'berry', 's-choco-pom': 'pomchoc', 's-soft-lotus': 'gelato', 's-mango-blast': 'cubes' };
const GROUP = { fresh: 'orange', shakes: 'cream', coffee: 'bar', family: 'b_blend', gelato: 'gelato', season: 'chocolate' };
export const FRUIT = [
  { id: 'mango', name: { ar: 'مانجو', en: 'Mango' }, re: /mango/i }, { id: 'strawberry', name: { ar: 'فراولة', en: 'Strawberry' }, re: /strawberr|berries/i }, { id: 'orange', name: { ar: 'برتقال', en: 'Orange' }, re: /orange/i },
  { id: 'apple', name: { ar: 'تفاح', en: 'Apple' }, re: /apple/i }, { id: 'kiwi', name: { ar: 'كيوي', en: 'Kiwi' }, re: /kiwi/i }, { id: 'pomegranate', name: { ar: 'رمان', en: 'Pomegranate' }, re: /pomegranate/i } ];
export const groundOf = (i) => OWN[i.id] || (GROUND.includes(i.pic) && i.pic) || (i.group === 'fresh' && FRUIT.find((f) => f.re.test(i.name.en))?.id) || GROUP[i.group] || 'orange';
/** k: w wide 1536 · wt the same picture small · ws the same out of focus · p tall 900 · m tall 640 · ps tall out of focus */
export const gimg = (g, k) => at(`g/${g}-${k}.webp`);
export const ledge = (g) => at(`ledge/${g}.webp`);
/** the slabs of the first page: six fruits, then coffee, shakes, gelato, bottles, winter, straight from the catalogue */
export const slabs = () => { const rank = (i) => (i.group === 'fresh' ? 0 : i.sizes.length ? 1 : 2);
  const fr = FRUIT.map((f) => ({ id: f.id, g: f.id, fruit: true, name: f.name, items: shop.items.filter((i) => i.group !== 'family' && f.re.test(i.name.en)).sort((a, b) => rank(a) - rank(b)) }));
  const gr = ['coffee', 'shakes', 'gelato', 'family', 'season'].map((id) => shop.groups.find((g) => g.id === id)).concat(shop.groups.filter((g) => !GROUP[g.id])).filter(Boolean).map((g) => ({ id: g.id, g: { family: 'b_hibiscus', season: 'chocolate' }[g.id] || GROUP[g.id] || 'orange', name: g.name, items: shop.in(g.id) })); return [...fr, ...gr].filter((s) => s.items.length); };
/** two sizes in one picture (bottles, coffee cups): the smaller one stands smaller */
export const scaleOf = (i, z) => (!z || i.sizes.length < 2 || i.sizes[0].pic !== i.sizes[1].pic || z.id !== i.sizes[0].id ? 1 : .88);
/** how much of the common 1100x1500 frame a product fills from its foot upwards, measured from the pictures */
const FILL = { h_choco: .913, h_marsh: .748, h_latte: .622, g_cone: .787, g_softlotus: .752, r_blast: .755, r_chocoberry: .727, r_chocopom: .6, r_mochacoconut: .743, r_shake: .732 };
export const fill = (pic) => FILL[pic] ?? (/^[rg]_/.test(pic) ? .67 : /^L_/.test(pic) ? .863 : .92);
export const broad = (pic) => (/^L_/.test(pic) ? .536 : .463);
export const label = (z) => shop.t(z?.label) || '';
let making = null;
/** how this drink is made, in Martin's own films; null when he has not filmed it */
export const makingOf = async (id) => { making ??= fetch(at('../../shared/making/making.json')).then((r) => r.json()).catch(() => ({})); const m = await making, k = Object.keys(m).find((k) => m[k].items?.includes(id)); if (!k) return null; const v = m[k]; return { ...v, id: k, steps: id === 'milk-shake-banana-salted-caramel' ? v.steps.slice(0, 4) : v.steps }; };
export const film = (f) => at('../../shared/making/' + f);
/** the mango film opens on an empty blender: its picture is taken a moment later, when the mango is in */
export const poster = (f) => (/^mango(-blast)?-1\.webp$/.test(f) ? at('post-mango.webp') : film(f));
