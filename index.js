const ALL = [
  ['Daylight', 'نور النهار داخل من العصير نفسه.', 'Daylight comes through the juice.'],
  ['Cold', 'كل حاجة ساقعة وأسعارها قدامك. افتح وخد.', 'Everything is cold already. Open the door and take it.'],
  ['The Round', 'طلب الكل على صف واحد، وكل كوباية عليها اسم صاحبها.', 'The whole order in one line, each cup with its name.'],
  ['Arc', 'مارتن كله على قوس من نور.', 'All of Martin on one arc of light.'],
  ['Letters', 'اسم المشروب أكبر حاجة في الشارع.', 'The name of the drink, as large as a building.'],
  ['After Dark', 'كوبايات مارتن على أسود سادة.', 'Martin\'s cups on plain black.'],
  ['Made for You', 'شوفها وهي بتتعمل، زي ما بتتعمل بجد.', 'See it made, the way it is really made.'],
  ['Fruit, up close', 'قرّب من الفاكهة لحد ما تملا الشاشة.', 'Come closer until the fruit fills the screen.'],
  ['The Thread', 'خيط واحد طالع من الكوباية، وكل حاجة بتسلّم اللي بعدها.', 'One line leaves the cup, and each thing hands it on.'],
  ['The Hour', 'مارتن على نور الساعة دي.', 'Martin in the light of this hour.'],
  ['The Bar', 'من البن للكوباية، دايرة بتسلّم دايرة.', 'From the bean to the cup, one circle hands over to the next.'],
  ['The Table', 'الصحاب على ترابيزة واحدة، وكل واحد له مشروبه.', 'Friends round one table, a drink for everyone.'],
  ['The Store', 'شرا هادي ودقيق، من أول اختيار لحد الاستلام.', 'Calm and exact, from the first choice to the pick-up.'],
  ['Watch and Order', 'اتفرج عليها بتتعمل، واطلبها من جوه الفيديو.', 'Watch it being made and order from inside the film.'],
  ['Rooms', 'لكل مشروب أوضة ولون ونور.', 'One drink, one room, one light.'],
  ['Global', 'مارتن براند عالمي: هادي، مرتب، وسريع.', 'Martin as a global brand: calm, ordered, quick.'],
  ['One Day', 'اليوم كله عند مارتن. الشمس بتلف مع صباعك، وفي ديسمبر الدنيا بتبقى تلج.', 'All day at Martin. The sun goes round with your finger, and in December it lies under snow.'],
];
let en = false; try { en = JSON.parse(localStorage.getItem('mj.lang') || '"ar"') === 'en'; } catch {}
const have = ALL.map((x, k) => [4, 6, 7, 9, 13, 16, 17].includes(k + 1));
const OUT = [], has = ALL.map((x, k) => ({ x, n: k + 1 })).filter((d, k) => have[k]), stay = has.filter((d) => !OUT.includes(d.n)).sort((a, b) => (b.n === 17) - (a.n === 17) || a.n - b.n), gone = has.filter((d) => OUT.includes(d.n));
const $ = (s) => document.querySelector(s), nums = (l) => l.map((d) => d.n).join(' · ');
const card = ({ x: [name, ar, e], n }, k) => `<a href="${n}/"><span class="pics"><img class="desk" src="${n}/desk.webp" alt="" width="1440" height="900" loading="${k < 2 ? 'eager' : 'lazy'}"><img class="phone" src="${n}/phone.webp" alt="" width="390" height="844" loading="${k < 2 ? 'eager' : 'lazy'}"></span><h2 lang="en" dir="ltr"><i>${n}</i>${name}</h2><p>${en ? e : ar}</p></a>`;
const draw = () => {
  document.documentElement.lang = en ? 'en' : 'ar'; document.documentElement.dir = en ? 'ltr' : 'rtl'; $('#lang').textContent = en ? 'عربي' : 'English';
  $('#t').textContent = en ? `${stay.length} websites for Martin Juice` : `${stay.length} موقع لمارتن جوس`;
  $('#sum').textContent = en ? 'Design trial. Open any of them and order from it; nothing is sent.' : 'نسخة تجربة للتصميم. افتح أي واحد واطلب منه، مفيش طلب بيوصل لحد.';
  $('#list').innerHTML = stay.map(card).join('');
  $('#gone').innerHTML = gone.length ? `<h1>${en ? 'Cancelled' : 'اللي اتلغى'}</h1><div>${gone.map((d) => card(d, 9)).join('')}</div>` : '';
};
$('#lang').onclick = () => { en = !en; try { localStorage.setItem('mj.lang', JSON.stringify(en ? 'en' : 'ar')); } catch {} draw(); }; draw();
