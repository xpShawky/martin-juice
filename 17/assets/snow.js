// The weather over the page: falling snow in depth, the steam of a hot cup, and the snow that has settled on things.
// One small WebGL picture for all of it. The flakes have no memory: where each one is follows from its number and the time, so
// five hundred cost the processor nothing. They give way to the finger, lean with the wind and with the speed of the page.
const still = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 760px)');
const VS = `attribute vec4 a;uniform vec2 R,W;uniform vec3 M;uniform float T,S,D;varying float z,o;
void main(){z=a.z*a.z;float big=step(.968,a.z);float sp=mix(34.,150.,z)*(1.+big*.8);vec2 L=R+vec2(160.,160.);
 float sway=sin(T*(.5+a.w*.9)+a.w*44.)*mix(5.,22.,z);
 vec2 p=vec2(a.x*L.x+W.x*mix(.35,1.35,z)+sway,a.y*L.y+T*sp+W.y*mix(.25,1.1,z));p=mod(p,L)-80.;
 vec2 d=p-M.xy;float r=length(d)+.001;p+=d/r*M.z*exp(-r*r/12000.)*mix(.35,1.,z);
 float px=mix(1.5,6.2,z)+big*mix(12.,30.,fract(a.w*7.));o=step(a.w,S)*(big>.5?.17:mix(.55,.95,z));
 gl_PointSize=px*D;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);z=big>.5?2.:z;}`;
const FS = `precision mediump float;varying float z,o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a=z>1.5?exp(-r*r*3.2)-.04:smoothstep(1.,.15,r);if(a*o<.004)discard;gl_FragColor=vec4(vec3(1.,.985,.97)*a*o,a*o);}`;
const VQ = `attribute vec2 a;uniform vec4 B;uniform vec2 R;varying vec2 u;void main(){u=a;vec2 p=B.xy+a*B.zw;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}`;
const FQ = `precision highp float;varying vec2 u;uniform float T,K;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
void main(){float y=1.-u.y;vec2 p=vec2((u.x-.5)*2.6,y*2.1);p.x+=(f(vec2(p.x*.8,p.y*1.1-T*.34))-.5)*(.35+y*1.5);float w=mix(.26,.86,y);float body=smoothstep(w,0.,abs(p.x));
 float c=f(vec2(p.x*2.3+4.,p.y*1.25-T*.52));c=smoothstep(.40,.82,c);float a=c*body*smoothstep(0.,.10,y)*smoothstep(1.,.30,y)*K;gl_FragColor=vec4(vec3(1.,.96,.92)*a,a);}`;
const build = (g, v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u, a: g.getAttribLocation(p, 'a') }; };
export class Weather {
  constructor(canvas) {
    Object.assign(this, { c: canvas, s: 0, to: 0, wx: 0, wy: 0, wind: 0, gustV: 0, m: [-9999, -9999, 0], steam: null, k: 0, t: 40 }); if (still.matches) return;
    try { const g = (this.g = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false, powerPreference: 'low-power' })); if (!g) return; this.N = small.matches ? 240 : 460; const a = new Float32Array(this.N * 4).map(() => Math.random()); this.dots = build(g, VS, FS); this.quad = build(g, VQ, FQ); this.b1 = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.b1); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); this.b2 = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.b2); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); } catch (e) { this.g = null; return; }
    canvas.addEventListener('webglcontextlost', () => { this.g = null; });
    addEventListener('pointermove', (e) => { const d = Math.hypot(e.clientX - this.m[0], e.clientY - this.m[1]); this.m[0] = e.clientX; this.m[1] = e.clientY; this.m[2] = Math.min(70, this.m[2] + d * .5); }, { passive: true });
    let y = scrollY; addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; if (!document.documentElement.classList.contains('paged')) this.wy -= d * .55; this.wake(); }, { passive: true });
    let g0 = null, shook = 0; addEventListener('devicemotion', (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; if (g0 && this.s > 0) { const d = Math.hypot(a.x - g0[0], a.y - g0[1], a.z - g0[2]); if (d > 15 && performance.now() - shook > 800) { shook = performance.now(); this.gustV = Math.sign(a.x - g0[0] || 1) * 1.1; document.querySelectorAll('.cap').forEach((c) => shed(c.parentElement)); this.wake(); } } g0 = [a.x, a.y, a.z]; });   // a telephone that is shaken is a snow globe
    document.addEventListener('visibilitychange', () => this.wake()); addEventListener('resize', () => { this.fit(); this.wake(); }); this.fit(); }
  fit() { const D = (this.D = Math.min(devicePixelRatio || 1, small.matches ? 1.25 : 1.5)); this.w = innerWidth; this.h = Math.max(innerHeight, document.documentElement.clientHeight); const W = Math.round(this.w * D), H = Math.round(this.h * D); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } }
  /** how thick it falls: 0 none, 1 as thick as it gets */
  set(v, now) { this.to = v; if (now) this.s = v; this.wake(); }
  /** one gust of wind across the page, about a second long */
  gust(v = 1) { this.gustV = v * (document.documentElement.dir === 'rtl' ? 1 : -1); this.wake(); }
  /** the steam stands over this element while it is on the screen: { el, x, y, w, h } in parts of its box; k = how much */
  hot(o) { this.steam = o; this.wake(); }
  wake() { if (!this.g || this.on || document.hidden) return; if (!this.s && !this.to && !this.steam) { this.g.clear(this.g.COLOR_BUFFER_BIT); return; } this.on = true; this.last = performance.now(); requestAnimationFrame((t) => this.tick(t)); }
  tick(now) {
    if (!this.g || document.hidden) { this.on = false; return; } const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; this.t += dt; this.s += (this.to - this.s) * Math.min(1, dt * 1.6); if (Math.abs(this.to - this.s) < .003) this.s = this.to; this.m[2] *= Math.exp(-dt * 3.2); this.gustV *= Math.exp(-dt * 1.9);
    this.wind = Math.sin(this.t * .17) * 13 + Math.sin(this.t * .061 + 2) * 9; this.wx += (this.wind + this.gustV * 1750) * dt; this.wy += Math.abs(this.gustV) * 260 * dt;
    const { g, D } = this; g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); let any = this.s > 0 || this.to > 0;
    if (this.steam?.el.isConnected && this.steam.k > 0) { const b = this.steam.el.getBoundingClientRect(), o = this.steam; if (b.bottom > -b.height && b.top < this.h) { any = true; const q = this.quad; g.useProgram(q.p); g.bindBuffer(g.ARRAY_BUFFER, this.b2); g.enableVertexAttribArray(q.a); g.vertexAttribPointer(q.a, 2, g.FLOAT, false, 0, 0); g.uniform2f(q.u.R, this.w, this.h); g.uniform4f(q.u.B, b.left + b.width * o.x, b.top + b.height * o.y, b.width * o.w, b.height * o.h); g.uniform1f(q.u.T, this.t); this.k += (o.k - this.k) * Math.min(1, dt * 2); g.uniform1f(q.u.K, this.k); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } }
    if (this.s > 0) { const q = this.dots; g.useProgram(q.p); g.bindBuffer(g.ARRAY_BUFFER, this.b1); g.enableVertexAttribArray(q.a); g.vertexAttribPointer(q.a, 4, g.FLOAT, false, 0, 0); g.uniform2f(q.u.R, this.w, this.h); g.uniform2f(q.u.W, this.wx, this.wy); g.uniform3f(q.u.M, ...this.m); g.uniform1f(q.u.T, this.t); g.uniform1f(q.u.S, this.s); g.uniform1f(q.u.D, D); g.drawArrays(g.POINTS, 0, this.N); }
    if (any) requestAnimationFrame((t) => this.tick(t)); else { this.on = false; } }
}

/* ---------- snow that lies on things: a real ridge of it (rendered) along the upper edge. It grows, and falls off when the thing is pressed ---------- */
let seed = 0;
export const cap = (el, { inset = 14, h = 15 } = {}) => { if (!el || el.querySelector(':scope > .cap')) return; const c = document.createElement('i'); c.className = 'cap'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `--in:${inset}px;--ch:${h}px;--at:${-((seed = (seed * 137 + 211) % 997))}px`; el.append(c); };
export const caps = (root, list) => list.forEach(([q, o]) => root.querySelectorAll(q).forEach((e) => cap(e, o)));
export function shed(el) {
  const c = el?.querySelector(':scope > .cap'); if (!c || c.dataset.off || still.matches || !c.getBoundingClientRect().height) return; c.dataset.off = 1; const b = c.getBoundingClientRect();
  c.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px) scaleY(.5)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.5,0,.9,.5)' });
  for (let i = 0; i < 14; i++) { const p = document.createElement('i'), s = 2 + Math.random() * 6; p.className = 'crumb'; p.style.cssText = `left:${b.left + Math.random() * b.width}px;top:${b.top + 4 + Math.random() * 6}px;width:${s}px;height:${s}px`; document.body.append(p); p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 46}px,${50 + Math.random() * 90}px)`, opacity: 0 }], { duration: 480 + Math.random() * 320, easing: 'cubic-bezier(.35,.05,.9,.6)' }).finished.finally(() => p.remove()); }
  c.style.setProperty('--g', 0); setTimeout(() => { delete c.dataset.off; c.style.removeProperty('--g'); }, 3200);
}
