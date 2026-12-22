// The room behind the round: large matte tiles, Martin's white counter, one window. This file works out where the light of that
// one window lands and what every cup takes away from it. It draws only when something changed.
const still = matchMedia('(prefers-reduced-motion: reduce)'), here = new URL('.', import.meta.url).href;
export const RATIO = 1500 / 1100, SIN = .34; // frame of every product picture; how far the counter is seen from above
const lerp = (a, b, t) => a + (b - a) * t;
const HEAD = `#version 300 es
precision highp float;precision highp int;
uniform vec2 res;uniform vec3 count;uniform vec2 sun;uniform vec3 win;uniform vec3 pane;
float span(float v,float w,float e){return smoothstep(-e,e,v)*smoothstep(w+e,w-e,v);}
// X to the right, Z up from the counter, D away from the wall; the light comes through one window on the right
float window_(vec3 P){float s=(win.x-P.x)/sun.x;if(s<0.)return 0.;return span(P.y+s-win.y,pane.x,pane.z)*span(P.z+s*sun.y-win.z,pane.y,pane.z);}
`;
const QUAD = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
// count: the back edge of the counter, its front edge, how deep it is
const LIGHT = HEAD + `out vec4 o;uniform float k;
void main(){vec2 q=gl_FragCoord.xy/k;float y=res.y-q.y;vec3 P=vec3(q.x,0.,count.x-y);
 if(y>=count.x){P.y=min((y-count.x)/${SIN.toFixed(2)},count.z);P.z=min(0.,count.y-y);}
 o=vec4(vec3(window_(P)),1.);}`;
const VCUP = `#version 300 es
in vec2 p;uniform vec2 res;uniform vec4 a,b;uniform vec4 crop;out vec2 uv;out float t;
void main(){float h=mix(b.z,b.w,p.y*.5+.5);t=h;uv=vec2(p.x*.5+.5,1.-h);vec2 s=vec2(a.x+p.x*a.z+crop.x*min(h,crop.z)+b.x*(h-min(h,crop.z)),a.y+crop.y*min(h,crop.z)+b.y*(h-min(h,crop.z)));gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);}`;
// a cup's shadow: sharper at the foot, softer the further it falls; the juice leaves a little of its colour in it
const FSHADE = `#version 300 es
precision highp float;in vec2 uv;in float t;out vec4 o;uniform sampler2D I;uniform vec4 col;uniform float al,soft;
void main(){float r=(.012+t*.045)*soft,A=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)A+=textureLod(I,uv+vec2(float(i),float(j)*.73)*r*.5,3.).a;A=smoothstep(.02,.98,A/25.);o=vec4(mix(vec3(1.),col.rgb,A*al),1.);}`;
const FMIRR = `#version 300 es
precision highp float;in vec2 uv;in float t;out vec4 o;uniform sampler2D I;uniform vec4 col;uniform float al,soft;
void main(){vec4 c=textureLod(I,uv,3.+t*6.);float f=al*smoothstep(col.a,0.,t);o=vec4(c.rgb*f,c.a*f);}`;
const FSPOT = `#version 300 es
precision highp float;in vec2 uv;in float t;out vec4 o;uniform vec4 col;uniform float al,soft;
void main(){vec2 q=vec2(uv.x-.5,uv.y-.5)*2.;float f=al*pow(max(0.,1.-length(q)),soft);o=vec4(col.rgb*f,f);}`;
const ROOM = HEAD + `out vec4 o;uniform sampler2D A,S,LT;uniform vec3 tile;uniform float dpr;uniform vec3 front;
void main(){vec2 q=gl_FragCoord.xy/dpr;q.y=res.y-q.y;float L=texture(LT,vec2(q.x/res.x,1.-q.y/res.y)).r;vec3 c;
 float far=smoothstep(1.15,-.1,q.x/res.x); // a little darker away from the window
 if(q.y>=count.y){float d=q.y-count.y;c=front*front;c*=1.-.16*exp(-d/10.);c+=vec3(.10,.095,.095)*smoothstep(3.5,0.,d);}
 else if(q.y>=count.x){float d=q.y-count.x,e=count.y-q.y;c=vec3(.800,.755,.750)*(1.-.09*far);c*=1.-.26*exp(-d/7.);c=mix(c,c*vec3(1.,.86,.89),exp(-d/(count.y-count.x)*2.6)*.5);c+=vec3(.17,.165,.15)*L*smoothstep(0.,6.,d);c+=vec3(.05)*smoothstep(7.,0.,e);}
 else{vec2 t=vec2((q.x-tile.y)/(tile.x*6.),(q.y-tile.z)/(tile.x*4.));vec3 a=texture(A,t).rgb,s=texture(S,t).rgb;a*=a;s*=s;float d=count.x-q.y;c=a*vec3(1.05,1.03,1.02)*(1.02-.10*far)*(1.-.20*exp(-max(d,0.)/26.))+s*L*vec3(.40,.50,.46);}
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(sqrt(clamp(c,0.,1.))+(q.y>count.y+30.?0.:(n-.5)/220.),1.);}`;

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export class Scene {
  constructor(canvas) {
    this.c = canvas; this.t = 1; this.cups = []; this.tex = new Map();
    const g = this.g = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!g) return;
    const prog = (v, f) => {
      const p = g.createProgram();
      for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); }
      g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); }
      return { p, u };
    };
    try { this.pl = prog(QUAD, LIGHT); this.pr = prog(QUAD, ROOM); this.ps = prog(VCUP, FSHADE); this.pm = prog(VCUP, FMIRR); this.po = prog(VCUP, FSPOT); } catch (e) { console.warn(e.message); this.g = null; return; }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.lt = g.createTexture(); this.fb = g.createFramebuffer();
    canvas.addEventListener('webglcontextlost', () => { this.g = null; canvas.closest('.room')?.classList.add('nogl'); });
  }
  get ok() { return !!this.g; }
  up(i, wrap) {
    const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !wrap); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const m = wrap ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, m); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, m); return t;
  }
  async load() { if (!this.g) return; const p = await Promise.all(['wall', 'wall-sun'].map((x) => load(`${here}${x}.webp`))); if (!this.g) return; this.room = p.map((i) => this.up(i, true)); this.wake(); }
  pic(url) { let t = this.tex.get(url); if (!t && this.g) { t = {}; this.tex.set(url, t); load(url).then((i) => { if (this.g) { t.t = this.up(i); this.wake(); } }, () => {}); } return t?.t; }
  /** o: { w, h, tile, tx, counter: { y, d }, front: [r, g, b], sun: { to, from } } in css pixels: the back edge of the counter, how much of its top is seen, and below it its front */
  layout(o) {
    this.o = o; if (!this.g) return; const d = this.d = Math.min(2, devicePixelRatio || 1), W = Math.round(o.w * d), H = Math.round(o.h * d); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    const g = this.g, k = this.k = o.w > 900 ? .5 : .75, w = Math.round(o.w * k), h = Math.round(o.h * k); g.activeTexture(g.TEXTURE6); g.bindTexture(g.TEXTURE_2D, this.lt);
    if (this.lw !== w || this.lh !== h) { this.lw = w; this.lh = h; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.lt, 0); g.bindFramebuffer(g.FRAMEBUFFER, null); }
    this.wake();
  }
  /** the window at t (0 before, 1 at rest) */
  at(t = this.t) { const { from, to } = this.o.sun; return Object.fromEntries(Object.keys(to).map((k) => [k, lerp(from?.[k] ?? to[k], to[k], t)])); }
  wake() { if (this.due || !this.g) return; this.due = requestAnimationFrame(() => { this.due = 0; this.draw(); }); }
  draw() {
    const g = this.g, o = this.o; if (!g || !o || !this.room) return; const s = this.at(), c = o.counter, k = this.k, yF = c.y + c.d;
    const geo = (u) => { g.uniform2f(u.res, o.w, o.h); g.uniform3f(u.count, c.y, yF, c.d / SIN); g.uniform2f(u.sun, s.a, s.c); g.uniform3f(u.win, s.x, s.d, s.z); g.uniform3f(u.pane, s.pw, s.ph, s.e); };
    const box = (y0, y1, q, hh) => g.scissor(0, Math.max(0, Math.round((o.h - y1) * q)), Math.round(o.w * q), Math.max(0, Math.round((y1 - y0) * q)));
    // 1 the light, less what every cup takes
    g.disable(g.BLEND); g.disable(g.SCISSOR_TEST); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.lw, this.lh); g.useProgram(this.pl.p); geo(this.pl.u); g.uniform1f(this.pl.u.k, k); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.enable(g.BLEND); g.blendFunc(g.DST_COLOR, g.ZERO); g.enable(g.SCISSOR_TEST); const u = this.ps.u; g.useProgram(this.ps.p); g.uniform2f(u.res, o.w, o.h); g.uniform1i(u.I, 0); g.activeTexture(g.TEXTURE0); g.uniform1f(u.soft, 1);
    for (const m of this.cups) {
      const t = this.pic(m.pic); if (!t || m.a <= .01) continue; const hh = m.w * RATIO, l = m.lift || 0, d0 = (m.y - c.y) / SIN, f = Math.min(1, s.c * d0 / hh); // the shadow runs over the counter, then climbs the wall
      g.bindTexture(g.TEXTURE_2D, t); g.uniform4f(u.col, ...m.col, 1); g.uniform1f(u.al, m.a); g.uniform4f(u.a, m.x - s.a * l / s.c, m.y - SIN * l / s.c, m.w / 2, 0);
      box(c.y, yF, k); g.uniform4f(u.crop, -s.a * hh / s.c, -SIN * hh / s.c, 1, 0); g.uniform4f(u.b, 0, 0, 0, Math.min(1, f + .03)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      if (f < .98) { box(0, c.y, k); g.uniform4f(u.a, m.x - s.a * d0, c.y + s.c * d0 - l, m.w / 2, 0); g.uniform4f(u.crop, 0, 0, 0, 0); g.uniform4f(u.b, 0, -hh, Math.max(0, f - .03), 1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    }
    // 2 the room in that light
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.disable(g.SCISSOR_TEST); g.disable(g.BLEND); g.viewport(0, 0, this.c.width, this.c.height); g.useProgram(this.pr.p); geo(this.pr.u); g.uniform1f(this.pr.u.dpr, this.d); g.uniform3f(this.pr.u.tile, o.tile, o.tx || 0, c.y); g.uniform3f(this.pr.u.front, ...o.front);
    [...this.room, this.lt].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }); ['A', 'S', 'LT'].forEach((n, i) => g.uniform1i(this.pr.u[n], i)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    // 3 what stands on the counter sits on it: a faint trace in the matte white, and the dark under the foot
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.SCISSOR_TEST); g.activeTexture(g.TEXTURE0);
    for (const m of this.cups) {
      if (m.a <= .01) continue; const l = m.lift || 0, foot = m.foot || .3, t = this.pic(m.pic), n = Math.max(0, 1 - l / 40) * m.a; box(c.y, yF, this.d);
      if (t) { const u = this.pm.u; g.useProgram(this.pm.p); g.uniform2f(u.res, o.w, o.h); g.uniform1i(u.I, 0); g.bindTexture(g.TEXTURE_2D, t); g.uniform4f(u.col, 0, 0, 0, .16); g.uniform1f(u.al, .20 * n); g.uniform4f(u.a, m.x, m.y - 1 + l, m.w / 2, 0); g.uniform4f(u.crop, 0, 0, 0, 0); g.uniform4f(u.b, 0, m.w * RATIO, 0, .18); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
      const u = this.po.u; g.useProgram(this.po.p); g.uniform2f(u.res, o.w, o.h); g.uniform4f(u.crop, 0, 0, 0, 0);
      const spot = (dx, dy, rx, ry, al, soft) => { g.uniform4f(u.col, .19, .06, .11, 0); g.uniform1f(u.al, al * n); g.uniform1f(u.soft, soft); g.uniform4f(u.a, m.x + dx, m.y + dy + ry, rx, 0); g.uniform4f(u.b, 0, -2 * ry, 0, 1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
      spot(-m.w * .06, -m.w * .01, m.w * foot * 2.1, m.w * foot * .62, .30, 1.6); spot(-m.w * .01, -m.w * .014, m.w * foot * 1.28, m.w * foot * .30, .62, 1.3);
    }
    g.disable(g.SCISSOR_TEST);
  }
  /** the one moment: the light crosses the wall once and stops behind the round */
  rise(ms, on) { if (!this.g || still.matches) { this.t = 1; on?.(1); this.wake(); return; } const t0 = performance.now(); this.t = 0; const f = (n) => { const q = Math.min(1, (n - t0) / ms); this.t = 1 - Math.pow(1 - q, 3); on?.(this.t); this.wake(); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
