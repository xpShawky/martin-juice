// A name written on a cup with a marker. The letters come from the hand face, then they are really put on the cup: every upright
// strip of the word is laid round the cylinder (narrower towards the side, lower in the middle, as the rim is), and the ink gets
// the uneven edge and pressure of a felt tip. One picture per name and cup, kept.
const made = new Map(); let ready = false; const wait = new Set();
/** f is called when the hand face has arrived and names can be drawn */
export const onInk = (f) => wait.add(f);
const seed = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296); };
const latin = (s) => !/[\u0600-\u06ff]/.test(s);
const face = (px, t) => `${latin(t) ? 700 : 600} ${px}px Hand`;
let asked = ''; const need = (t) => { const k = latin(t) ? 'l' : 'a'; if (asked.includes(k)) return ready; asked += k; ready = false; document.fonts.load(face(40, t), t).then(() => { ready = true; made.clear(); wait.forEach((f) => f()); }, () => {}); return false; };

/** spot: { x, y, w, h, r, tilt } where the word may stand, as parts of the width of the picture frame (y as a part of its height), r the radius of the cup there; px: width of the frame in real pixels */
export function ink(text, spot, white, px) {
  if (!text || !need(text)) return ''; px = Math.max(240, Math.round(px / 80) * 80); const key = [text, spot.x, spot.y, white, px].join('|'); if (made.has(key)) return made.get(key);
  const rnd = seed(text), W = spot.w * px, H = spot.h * px, R = spot.r * px, a = document.createElement('canvas'), x = a.getContext('2d', { willReadFrequently: true });
  // 1 the word, flat: Latin letter by letter, Arabic word by word, each a little off the line
  const bits = latin(text) ? [...text] : text.split(/(?= )/); x.font = face(100, text); const m = x.measureText(text), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent, wide = Math.max(m.width, 1), fs = Math.min(H / (up + down), W / wide) * 100, k = fs / 100;
  a.width = Math.ceil(wide * k + fs * .7); a.height = Math.ceil((up + down) * k * 1.12 + fs * .7 + Math.abs(Math.sin(spot.tilt)) * wide * k); x.font = face(fs, text); x.textBaseline = 'alphabetic'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = fs * (latin(text) ? .042 : .014); x.fillStyle = x.strokeStyle = '#000'; x.direction = latin(text) ? 'ltr' : 'rtl'; x.textAlign = 'left';
  x.translate(a.width / 2, a.height / 2); x.rotate(spot.tilt); x.translate(-wide * k / 2, (up - down) * k / 2);
  let at = latin(text) ? 0 : wide * k; for (const b of bits) { const w = x.measureText(b).width; if (!latin(text)) at -= w; x.save(); x.translate(at + w / 2, (rnd() - .5) * fs * (latin(text) ? .07 : .04)); x.rotate((rnd() - .5) * (latin(text) ? .13 : .05)); x.scale(1 + (rnd() - .5) * .08, 1 + (rnd() - .5) * .1); x.fillText(b, -w / 2, 0); x.strokeText(b, -w / 2, 0); x.restore(); if (latin(text)) at += w; }
  // 2 round the cup
  const cx = (spot.x - .5) * px, dip = R * .13, half = a.width / 2, o = document.createElement('canvas'), pad = Math.ceil(dip + 2), to = (s) => R * Math.sin(Math.max(-1.35, Math.min(1.35, s / R))), l = Math.floor(to(cx - half)), r = Math.ceil(to(cx + half)); o.width = Math.max(2, r - l); o.height = a.height + pad * 2; const y = o.getContext('2d', { willReadFrequently: true }), p1 = rnd() * 6, p2 = rnd() * 6;
  for (let i = 0; i < o.width; i++) { const s = R * Math.asin(Math.max(-.98, Math.min(.98, (l + i) / R))) - cx + half, s2 = R * Math.asin(Math.max(-.98, Math.min(.98, (l + i + 1) / R))) - cx + half, sw = Math.max(.5, s2 - s); if (s < 0 || s > a.width - 1) continue; const c = Math.sqrt(1 - Math.min(.98, (l + i) / R) ** 2), wob = (Math.sin(i / fs * 5.1 + p1) + Math.sin(i / fs * 11.3 + p2) * .5) * fs * .008; y.drawImage(a, s, 0, Math.min(sw, a.width - s), a.height, i, pad + dip * (c - .8) + wob, 1, a.height); }
  // 3 felt tip: the edge is not clean, the ink is not even
  const d = y.getImageData(0, 0, o.width, o.height), q = d.data, w = o.width, n = (u, v) => { const f = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return t - Math.floor(t); }, i = Math.floor(u), j = Math.floor(v), e = u - i, g = v - j, s = (t) => t * t * (3 - 2 * t); return (f(i, j) * (1 - s(e)) + f(i + 1, j) * s(e)) * (1 - s(g)) + (f(i, j + 1) * (1 - s(e)) + f(i + 1, j + 1) * s(e)) * s(g); }, g = 26 / fs, col = white ? [255, 250, 246] : [26, 9, 22];
  for (let i = 0, j = 3; j < q.length; i++, j += 4) { const v = q[j]; q[j - 3] = col[0]; q[j - 2] = col[1]; q[j - 1] = col[2]; if (!v) continue; const u = i % w, h = (i / w) | 0; q[j] = Math.max(0, Math.min(1, (v / 255 - .30 + (n(u * g * 1.6, h * g * 1.6) - .5) * .5) / .42)) * (.86 + .14 * n(u * g * .22, h * g * .5)) * 255; }
  y.putImageData(d, 0, 0);
  const out = `<img class="who" src="${o.toDataURL()}" alt="" draggable="false" style="left:${(50 + (l + o.width / 2) / px * 100).toFixed(2)}%;top:${(spot.y * 100).toFixed(2)}%;width:${(o.width / px * 100).toFixed(2)}%">`; made.set(key, out); if (made.size > 160) made.delete(made.keys().next().value); return out;
}
