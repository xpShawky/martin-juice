// The air over the day on a telephone. The snow is two pictures that slide down (site.css: the telephone moves them by itself, no work for the page);
// the steam of a hot cup is one very small drawing, only over a cup that stands still.
const still = matchMedia('(prefers-reduced-motion: reduce)'), A = (n) => new URL(`./img/${n}`, import.meta.url).href;
/** n copies stand side by side on a wide screen */
export const airHTML = (snow, n = 1) => { const f = (x) => `<div>${`<img src="${A(x)}" alt="">`.repeat(n)}</div>`; return snow ? `<div class="air${n > 1 ? ' many' : ''}" aria-hidden="true"><i class="fl">${f('flakes-far.webp')}</i><i class="fl nr">${f('flakes-near.webp')}</i></div>` : ''; };
const VQ = 'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}';
const FQ = `precision highp float;varying vec2 u;uniform float T;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s*1.07;}
void main(){float y=1.-u.y;vec2 p=vec2((u.x-.5)*2.6,y*2.1);p.x+=(f(vec2(p.x*.8,p.y*1.1-T*.34))-.5)*(.35+y*1.5);float w=mix(.26,.86,y);float body=smoothstep(w,0.,abs(p.x));
 float c=f(vec2(p.x*2.3+4.,p.y*1.25-T*.52));c=smoothstep(.40,.82,c);float a=c*body*smoothstep(0.,.10,y)*smoothstep(1.,.30,y)*.34;gl_FragColor=vec4(vec3(1.,.96,.92)*a,a);}`;
export class Steam {
  constructor() { const c = (this.c = document.createElement('canvas')); c.className = 'steam'; c.width = 108; c.height = 100; if (still.matches) return;
    try { const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!g) return; const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VQ], [g.FRAGMENT_SHADER, FQ]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); this.T = g.getUniformLocation(p, 'T'); this.g = g; } catch {} c.addEventListener('webglcontextlost', () => { this.g = null; this.hide(); }); }
  /** over the cup whose photograph stands at x, y with w and h, in the box el; low: how far above the rim it begins */
  show(el, { x, y, w, h }, top) { if (!this.g) return; const { c } = this; if (c.parentElement !== el) el.append(c); Object.assign(c.style, { left: x + w * .14 + 'px', top: y + h * top + 'px', width: w * .60 + 'px', height: h * .40 + 'px' }); if (this.on) return; this.on = true; let l = 0; const f = (t) => { if (!this.on || !this.g) return; requestAnimationFrame(f); if (t - l < 30 || document.hidden) return; l = t; this.g.uniform1f(this.T, 40 + (t / 1000) % 600); this.g.drawArrays(this.g.TRIANGLE_STRIP, 0, 4); }; requestAnimationFrame(f); requestAnimationFrame(() => this.on && c.classList.add('on')); }
  hide() { this.c.classList.remove('on'); this.on = false; }
  end() { this.hide(); this.c.remove(); this.g?.getExtension('WEBGL_lose_context')?.loseContext(); this.g = null; }
}
