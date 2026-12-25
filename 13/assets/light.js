// The light of The Store: one lamp stands where reading starts, shines through the cup and throws the colour of the drink on the wall behind it.
// The shape of that light is a picture (img/wall-*.webp, rendered once per cup); its colour comes from the drink itself.
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), css = (c) => `rgb(${c.map((v) => Math.round(Math.min(255, v))).join(' ')})`;
const clear = (pic) => /^[rL]_/.test(pic) && !/choco|shake|coco|macchiato|bobacoffee/.test(pic);
/** the colour of the light: juice glows in its own colour, milk and coffee give a warm shade, paper cups and bottles a soft one */
export const shine = (it) => { const pic = it.sizes[0]?.pic || it.pic || '', c = it.color || [.8, .7, .6], m = Math.max(...c, .01); if (clear(pic)) return css(c.map((v) => Math.pow(v / m, 1.12) * 255 * Math.max(.94, m))); if (/^h_/.test(pic)) return 'rgb(234 211 184)'; return css(mix([232, 208, 180], c.map((v) => v / m * 255), .4)); };
/** the cup of the first screen, with its light and the shade under it */
export const lit = (C, it, first) => { const p = it.sizes[0]?.pic || it.pic; return `<span class="cup" data-shape="${/^r_/.test(p) ? 'r' : p}" style="--shine:${shine(it)}"><i class="wall"></i><i class="core"></i><img src="${C.shop.img(it, null, 640)}" srcset="${C.shop.srcset(it)}" sizes="(min-width:900px) 48vh, 90vw" width="1100" height="1500" alt="" draggable="false" ${first ? 'fetchpriority="high" decoding="sync"' : 'decoding="async"'}></span>`; };
