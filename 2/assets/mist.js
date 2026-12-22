// Cold glass: a thin mist that a finger or the pointer wipes away. A small canvas per door, painted once, touched only when wiped.
const pic = new Image(); let ready; const load = () => (ready ??= new Promise((ok) => { pic.onload = ok; pic.onerror = ok; pic.src = new URL('mist.webp', import.meta.url).href; }));
export async function mist(door) {
  const c = door.querySelector('canvas.mist'); if (!c || c.done) return; c.done = true; await load(); if (!pic.width || !c.isConnected) return;
  const w = c.clientWidth, h = c.clientHeight, k = .75; if (!w || !h) { c.done = false; return; } c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.scale(k, k);
  const T = 420, ox = (door.dataset.k * 137) % T; for (let a = -ox; a < w; a += T) for (let b = 0; b < h; b += T) x.drawImage(pic, a, b, T, T);
  x.globalCompositeOperation = 'destination-out'; const top = c.getBoundingClientRect().top;
  for (const ul of door.querySelectorAll('.shelf')) { const g = [...ul.querySelectorAll('.tag')].map((z) => z.getBoundingClientRect()).sort((p, q) => q.height - p.height)[0]; if (!g) continue; const y = g.top - top;
    const l = x.createLinearGradient(0, y - 16, 0, y + g.height + 10); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.12, 'rgba(0,0,0,1)'); l.addColorStop(.9, 'rgba(0,0,0,1)'); l.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = l; x.fillRect(0, y - 16, w, g.height + 26);
    const cy = y - 70, r = x.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(0,0,0,.92)'); r.addColorStop(.55, 'rgba(0,0,0,.72)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(w / 2, cy); x.scale(w * .56, 150); x.fillStyle = r; x.fillRect(-1, -1, 2, 2); x.restore(); }
  c.classList.add('on'); let last = null;
  const wipe = (cx, cy) => { const b = c.getBoundingClientRect(), p = [(cx - b.left) * w / b.width, (cy - b.top) * h / b.height]; if (last) { x.lineCap = 'round'; for (const [lw, a] of [[64, .18], [46, .34], [28, .6]]) { x.lineWidth = lw; x.strokeStyle = `rgba(0,0,0,${a})`; x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); } } last = p; };
  door.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && wipe(e.clientX, e.clientY)); door.addEventListener('pointerleave', () => { last = null; });
  door.addEventListener('touchmove', (e) => wipe(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); door.addEventListener('touchend', () => { last = null; }, { passive: true });
}
