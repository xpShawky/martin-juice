// The lamp. One WebGL context lights every cup on the site; the visible canvases are ordinary 2D ones that receive the finished
// picture, so nothing is redrawn unless the light (or a cup) has moved.
// A cup is a body of revolution: for each row of the picture the outline gives its axis and radius, and from them a normal.
//   light(canvas, { cups:[{ pic, px, x, y, h, fill, edge, alpha }], lamp:{ x, y, on, tint }, floor, horizon, room, front })
// x, y: where the cup stands, in CSS pixels. h: the height of the common 1100x1500 picture frame at that place.
import { shop } from '../../shared/shop.js';

const VERT = `#version 300 es
in vec2 q; uniform vec4 box; uniform vec2 view; out vec2 px; out vec2 k;
void main(){ k=q; px=box.xy+q*box.zw; gl_Position=vec4(px.x/view.x*2.-1.,1.-px.y/view.y*2.,0,1); }`;
const COMMON = `#version 300 es
precision highp float; in vec2 px; in vec2 k; out vec4 o;
uniform vec2 view; uniform vec3 lamp; uniform vec3 tint;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
vec3 film(vec3 c){ c*=1.25; vec3 a=1.-exp(-c); float m=max(max(c.r,max(c.g,c.b)),1e-5); vec3 b=c*((1.-exp(-m))/m); return pow(mix(a,b,.40),vec3(1./2.2)); }
float grain(){ return (h1(gl_FragCoord.xy+.37)+h1(gl_FragCoord.xy+11.7)-1.)/255.; }
`;
// the room: air near the lamp, and a floor of wet black stone that only the lamp shows
const ROOM = COMMON + `
uniform float ground, horizon, unit, room, edges, bulb, wide; uniform vec4 spill; uniform vec3 juice;
void main(){
  vec2 d=(px-lamp.xy)/unit; float r=length(d), on=lamp.z; vec3 c=vec3(0);
  c+=tint*on*(.0011/(r*r+.035)+bulb*.00016/(r*r+.0012))*exp(-r*1.6)*room;
  if(px.y>horizon){
    float z=(ground-horizon)/max(px.y-horizon,1.); vec2 f=vec2((px.x-view.x*.5)/unit*z,z*2.4);
    float e=.012, n=fbm(f*vec2(3.2,5.)), nx=fbm((f+vec2(e,0))*vec2(3.2,5.))-n, fine=vn(f*vec2(46.,30.));
    float wet=smoothstep(.34,.6,fbm(f*vec2(1.1,1.7)+3.));
    float hgt=max((ground-lamp.y)/unit,.05), dx=(px.x-lamp.x)/unit*z*mix(.3,1.,1.-wide), dz=(z-1.)*1.9;
    float pool=1./(1.+(hgt*hgt*1.6+dx*dx*3.2+dz*dz*2.6)*2.6), near=smoothstep(horizon,ground,px.y);
    c+=tint*on*pool*pool*(.006+.05*n*n*n+.012*fine*n)*near;
    float my=ground+(ground-lamp.y)*.92, sx=(px.x-lamp.x)/unit*mix(.12,1.,1.-wide)+nx*2.2*(1.+wet), sy=(px.y-my)/unit;
    float w=.03+.09*(1.-wet)+.05*clamp((px.y-horizon)/unit,0.,1.);
    float streak=exp(-sx*sx/(w*w))*exp(-sy*sy*(sy<0.?1.9:5.))*(.3+.7*wet);
    c+=tint*on*streak*(.10+.07*fine)*near*mix(.42,1.,1.-wide);
    // what comes out of the drink falls on the floor in the drink's own colour, away from the lamp
    vec2 s=vec2((px.x-spill.x)/spill.y,(px.y-ground-unit*.016)/(unit*.046)); s.x+=nx*1.6; c+=juice*on*spill.z*exp(-dot(s,s))*(.35+1.1*n)*(.55+.45*wet)*near;
  }
  float bl=length(px-lamp.xy)/unit, b=on*exp(-bl*bl*52000.)*5.+on*exp(-bl*bl*2600.)*.32;
  c+=b*bulb*vec3(1.,.82,.52)*mix(vec3(1),tint,.5);
  float win=edges>.5?smoothstep(0.,.2,k.x)*smoothstep(1.,.8,k.x)*smoothstep(0.,.24,k.y)*smoothstep(1.,.86,k.y):1.;
  o=vec4((film(c)+grain())*win,1.);
}`;
const BULB = COMMON + `
uniform float unit; void main(){ vec2 d=px-lamp.xy; float r=length(d); r/=unit; float b=exp(-r*r*52000.)*5.+exp(-r*r*2600.)*.32; vec3 c=film(vec3(1.,.82,.52)*mix(vec3(1),tint,.5)*b*lamp.z); o=vec4(c,0.); }`;
const CUP = COMMON + `
uniform sampler2D pic; uniform highp sampler2D prof; uniform vec4 at; uniform vec4 how; uniform vec4 body; uniform float mirror, ripple, glass;
const float A=1100./1500.;
vec3 row(float y){ float t=clamp(y,0.,.9999)*255.; int i=int(t); return mix(texelFetch(prof,ivec2(0,i),0).xyz,texelFetch(prof,ivec2(0,min(i+1,255)),0).xyz,fract(t)); }
vec4 get(vec2 u,float l){ vec4 t=textureLod(pic,u,l); if(t.a<.004) return vec4(0); return vec4(t.rgb/pow(max(t.a,.03),2.2),t.a); }
float lum(vec2 u,float l){ return dot(textureLod(pic,u,l).rgb,vec3(.3,.6,.1)); }
void main(){
  // at: x of the axis, y of the ground, height of the frame; how: fill, edge, alpha, exposure; body: glow, rim row, paper, label
  vec2 u; float t=0.,fade=1.; float base=log2(max(float(textureSize(pic,0).y)/(at.z*at.w),1.)), lod=base;
  if(mirror>.5){ t=(px.y-at.y)/at.z; float n=vn(vec2(px.x/at.z*7.,1./(t+.12)*5.+at.x*.01)), m=vn(vec2(px.x/at.z*26.,1./(t+.1)*15.));
    u=vec2((px.x-at.x)/(at.z*A)+.5+((n-.5)*.10+(m-.5)*.035)*min(t*4.,1.)*ripple,1.-t*1.02); lod=base+1.2+t*7.; fade=exp(-t*4.6)*.42*(.62+.55*n); }
  else u=vec2((px.x-at.x)/(at.z*A)+.5,1.-(at.y-px.y)/at.z);
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) discard;
  vec4 a=get(u,lod); if(a.a<.004) discard;
  vec3 r=row(u.y); float nx=clamp((u.x-r.x)/max(r.y,.01),-1.,1.), nz=sqrt(max(0.,1.-nx*nx));
  float top=1.-smoothstep(body.y-.03,body.y+.03,u.y); // what stands above the rim: cream, foam, biscuit
  vec2 e=vec2(2.2/1100.,2.2/1500.)*exp2(min(lod,2.)); float bl=max(lod,.6);
  vec2 g=vec2(lum(u+vec2(e.x,0),bl)-lum(u-vec2(e.x,0),bl),lum(u+vec2(0,e.y),bl)-lum(u-vec2(0,e.y),bl))*mix(.25,3.2,top);
  vec3 N=normalize(vec3(nx-g.x,-r.z*.8-g.y,nz+.06));
  vec3 P=vec3((u.x-.5)*A,u.y,nz*r.y*A);
  vec2 Lp=vec2((lamp.x-at.x)/at.z,1.-(at.y-lamp.y)/at.z); // the lamp, in this cup's own measure
  vec3 mid=row(clamp(Lp.y,body.y+.04,.96)); float axis=(mid.x-.5)*A, rad=mid.y*A;
  float q=abs(Lp.x-axis)/max(rad,.05), over=1.-smoothstep(.8,1.55,q);
  float z=mix(.36,-.34,over*body.x); z=mix(z,.46,body.z);
  vec3 L=vec3(Lp,z)-P; float d=length(L); vec3 Ld=L/d; float on=lamp.z*how.w;
  vec3 key=mix(vec3(1.),tint,.55), c=a.rgb, lit=vec3(0);
  float fall=1./(1.+d*d*5.2);
  float dif=max(0.,(dot(N,Ld)+.18)/1.18);
  lit+=c*key*dif*fall*on*1.9;
  // light inside the drink: it goes in where the lamp is and is eaten on the way, blue first and red last
  float label=body.w*smoothstep(.24,.29,u.x)*smoothstep(.76,.71,u.x)*smoothstep(.46,.5,u.y)*smoothstep(.9,.87,u.y);
  float inside=body.x*mix(smoothstep(body.y-.01,body.y+.05,u.y),1.,body.x<.7?.85:.28)*(1.-label*.86);
  vec2 way=(u-.5)*vec2(A,1.)+vec2(0,.5)-Lp; way.y*=.82; float w=length(way);
  float enter=mix(.42,1.,over)*(1.-smoothstep(1.4,4.6,q));
  vec3 deep=pow(max(c,vec3(.0008)),vec3(.86+w*1.9+.16*nz));
  lit+=deep*key*inside*enter*on*(4.4*exp(-w*w*30.)+1.35*exp(-w*4.6)+.14*exp(-w*1.2));
  // the wall of the cup: a long thin line where the plastic turns away
  vec3 S=normalize(vec3(Ld.x,Ld.y*.22,Ld.z)), H=normalize(S+vec3(0,0,1)); float nh=max(dot(N,H),0.), ro=mix(.075,.42,max(body.z,top)), r2=ro*ro;
  float D=r2/(3.14*pow(nh*nh*(r2-1.)+1.,2.)), F=.05+.95*pow(1.-max(H.z,0.),5.);
  lit+=mix(vec3(1),tint,.5)*D*F*fall*on*mix(.26,.10,max(body.z,top));
  float turn=pow(abs(nx),9.)*(1.-.5*pow(abs(nx),60.)), side=nx*sign(Lp.x-axis);
  lit+=tint*turn*(.35+.65*smoothstep(-.4,.9,side))*on*fall*.55*(1.-body.z*.6);
  // standing in the dark: only the edges answer
  float lip=exp(-pow((u.y-body.y)/.012,2.));
  float vis=.35+.65*dot(c,vec3(.3,.6,.1));
  float line=smoothstep(.93,.975,abs(nx))*smoothstep(1.,.985,abs(nx));
  lit+=tint*how.y*((turn*.34+line*.75)*(nx<0.?.55:1.)+lip*.34*(.25+abs(nx)))*vis*smoothstep(1.04,.6,u.y)*(1.-body.z*.35);
  lit+=c*mix(vec3(1.),tint,.35)*how.x*(.30+.70*nz)*mix(1.,.62,smoothstep(.55,1.,u.y));
  lit*=1.-.5*smoothstep(.955,1.,u.y)*(1.-over*.6);
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)), clear=glass*smoothstep(body.y+.10,body.y+.04,u.y)*smoothstep(.22,.05,sat); lit*=mix(1.,.16+2.6*pow(dot(c,vec3(.3,.6,.1)),1.7),clear);
  float al=a.a*how.z*fade; vec3 f=film(lit)+grain();
  o=vec4(f*al,mirror>.5?0.:al);
}`;

/* glow, paper and label by the kind of thing: juice lets the light in, milk scatters it, paper stops it */
const KIND = { L: [1, 0, 0], r: [1, 0, 0], b: [.8, 0, 1], g: [.62, .1, 0], h: [0, 1, 0] };
const MILKY = { r_shake: .66, r_mochacoconut: .62, r_macchiato: .9, r_bobacoffee: .9, r_chocoberry: .8, r_chocopom: .85 };

let gl = null, C = null, P = {}, buf, dead = false; const pics = new Map(), jobs = new WeakMap();
const make = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
function start() {
  if (gl || dead) return; C = document.createElement('canvas'); C.width = C.height = 16;
  gl = C.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) { dead = true; return; }
  build(); C.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }); C.addEventListener('webglcontextrestored', () => { build(); for (const e of pics.values()) if (e.img) up(e); dispatchEvent(new Event('relight')); });
}
function build() { P = { room: make(ROOM), cup: make(CUP), bulb: make(BULB) }; buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
/* the outline: axis, radius and slope of every row, smoothed so a drop on the wall is not a dent in it */
const outlines = new Map();
function outline(pic, img) {
  if (outlines.has(pic)) return outlines.get(pic);
  const W = 352, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H); const a = x.getImageData(0, 0, W, H).data, l = new Float32Array(H), r = new Float32Array(H); let top = -1;
  for (let y = 0; y < H; y++) { let s = -1, e = -1; for (let i = 0; i < W; i++) if (a[(y * W + i) * 4 + 3] > 90) { if (s < 0) s = i; e = i; } if (s < 0 || e - s < 5) { l[y] = r[y] = -1; continue; } if (top < 0) top = y; l[y] = s / W; r[y] = (e + 1) / W; }
  if (top < 0) top = 0; for (let y = 0; y < top; y++) { l[y] = l[top]; r[y] = r[top]; } for (let y = top + 1; y < H; y++) if (l[y] < 0) { l[y] = l[y - 1]; r[y] = r[y - 1]; }
  const sm = (v, K = 3) => v.map((_, y) => { let s = 0, n = 0; for (let k = -K; k <= K; k++) { const j = Math.max(0, Math.min(H - 1, y + k)), g = K + 1 - Math.abs(k); s += v[j] * g; n += g; } return s / n; }); const L = sm(l), R = sm(r), out = new Float32Array(H * 4); let rim = top, wide = 0;
  for (let y = 0; y < H; y++) { const w = r[y] - l[y]; if (w > wide + .002) { wide = w; rim = y; } out[y * 4] = (L[y] + R[y]) / 2; out[y * 4 + 1] = (R[y] - L[y]) / 2; }
  for (let y = 0; y < H; y++) { const j = Math.min(H - 1, y + 9), i = Math.max(0, y - 9); out[y * 4 + 2] = Math.max(-1.2, Math.min(1.2, ((out[j * 4 + 1] - out[i * 4 + 1]) * (1100 / 1500)) / ((j - i) / H))); }
  const o = { data: out, top: top / H, rim: pic[0] === 'b' ? .2 : rim / H, half: wide / 2 }; outlines.set(pic, o); return o;
}
function up(e) {
  const g = gl; e.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, e.tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.SRGB8_ALPHA8, g.RGBA, g.UNSIGNED_BYTE, e.img); g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  e.prof = g.createTexture(); g.bindTexture(g.TEXTURE_2D, e.prof); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, 1, 256, 0, g.RGBA, g.FLOAT, e.shape.data); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST);
}
const url = (pic, px) => new URL(`../../shared/img/${pic}-${px}.webp`, import.meta.url).href;
/** the picture of a cup, ready to be lit */
export function load(pic, px = 640) {
  start(); const k = pic + px; let e = pics.get(k); if (e) { e.used = performance.now(); return e.p; }
  e = { pic, px, used: performance.now() }; pics.set(k, e);
  e.p = new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = url(pic, px); }).then((i) => (i.decode ? i.decode().catch(() => {}).then(() => i) : i)).then((i) => { e.shape = outline(pic, i); e.img = i; if (gl) up(e); if (px > 640) trim(); return e; }).catch(() => { pics.delete(k); return null; });
  return e.p;
}
function trim() { const big = [...pics.values()].filter((e) => e.px > 640 && e.tex).sort((a, b) => a.used - b.used); while (big.length > 7) { const e = big.shift(); gl?.deleteTexture(e.tex); gl?.deleteTexture(e.prof); pics.delete(e.pic + e.px); } }
/** the bright picture itself, for the short flight from the list to the drink's page */
export const imgOf = (pic) => { const e = best(pic, 640), i = e?.img?.cloneNode(); if (i) i.decoding = 'sync'; return i || null; };
/** the sharpest picture of this cup that is here now */
const best = (pic, px) => { let b = null; for (const s of [320, 640, 1100]) { const e = pics.get(pic + s); if (!e?.img) continue; if (!b || Math.abs(s - px) < Math.abs(b.px - px) || (b.px < px && s > b.px)) b = e; } if (b) b.used = performance.now(); return b; };
export const shapeOf = (pic) => outlines.get(pic) || null;
export const has = (pic) => [320, 640, 1100].some((s) => pics.get(pic + s)?.img);

const TINT = { fresh: [1, .95, .86], shakes: [1, .92, .82], coffee: [1, .84, .64], family: [1, .94, .84], gelato: [.97, .97, 1], season: [1, .82, .78] };
/** the colour of the lamp for a group */
export const tintOf = (g) => TINT[g] || TINT.fresh;

export function light(canvas, s) {
  const dpr = Math.min(2, devicePixelRatio || 1) * (s.sharp || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } let c2 = jobs.get(canvas); if (!c2) jobs.set(canvas, (c2 = canvas.getContext('2d', { alpha: false })));
  start(); if (dead || gl.isContextLost()) return plain(c2, s, w, h, dpr);
  if (C.width < W || C.height < H) { C.width = Math.max(C.width, W); C.height = Math.max(C.height, H); }
  const g = gl, L = s.lamp, ground = s.floor ?? h * .86, unit = s.unit || h; g.viewport(0, C.height - H, W, H); g.enable(g.SCISSOR_TEST); g.scissor(0, C.height - H, W, H);
  const use = (p, box) => { g.useProgram(p.p); g.uniform4fv(p.u.box, box); g.uniform2f(p.u.view, w, h); g.uniform3f(p.u.lamp, L.x, L.y, L.on); g.uniform3fv(p.u.tint, L.tint); };
  g.disable(g.BLEND); use(P.room, [0, 0, w, h]); g.uniform1f(P.room.u.ground, ground); g.uniform1f(P.room.u.horizon, s.horizon ?? ground - unit * .1); g.uniform1f(P.room.u.unit, unit); g.uniform1f(P.room.u.room, s.room ?? 1); g.uniform1f(P.room.u.edges, s.cell ? 1 : 0); g.uniform1f(P.room.u.bulb, s.bulb ?? 1); g.uniform1f(P.room.u.wide, s.wide ? 1 : 0); const sp = s.spill; g.uniform4f(P.room.u.spill, sp ? sp.x + (sp.x - L.x) * .3 : 0, (sp?.r || 1) * .72, sp ? .075 * (sp.k ?? 1) : 0, 0); g.uniform3fv(P.room.u.juice, sp ? sp.color.map((v) => Math.pow(v, 2.2)) : [0, 0, 0]); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); let front = false;
  const cup = (c, mirror) => { const e = best(c.pic, c.h * dpr > 760 ? 1100 : c.h * dpr > 380 ? 640 : 320); if (!e?.tex || c.alpha <= .004) return; const k = KIND[c.pic[0]] || KIND.r, W0 = c.h * (1100 / 1500), p = P.cup;
    use(p, mirror ? [c.x - W0 / 2, c.y, W0, c.h * .62] : [c.x - W0 / 2, c.y - c.h, W0, c.h]); if (c.lamp) { g.uniform3f(p.u.lamp, c.lamp.x, c.lamp.y, c.lamp.on); if (c.lamp.tint) g.uniform3fv(p.u.tint, c.lamp.tint); }
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, e.tex); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, e.prof); g.activeTexture(g.TEXTURE0); g.uniform1i(p.u.pic, 0); g.uniform1i(p.u.prof, 1);
    g.uniform4f(p.u.at, c.x, c.y, c.h, dpr); g.uniform4f(p.u.how, (c.fill ?? .3) * (k[1] > .5 ? 2.3 : 1), c.edge ?? .4, c.alpha ?? 1, c.get ?? 1); g.uniform4f(p.u.body, MILKY[c.pic] ?? k[0], e.shape.rim, k[1], k[2]); g.uniform1f(p.u.mirror, mirror ? 1 : 0); g.uniform1f(p.u.ripple, 1); g.uniform1f(p.u.glass, (c.pic[0] === 'L' || c.pic[0] === 'r') && e.shape.rim - e.shape.top < .06 ? 1 : 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    if (!mirror && k[1] > .5 && Math.abs(L.x - c.x) < e.shape.half * W0 && L.y > c.y - c.h * (1 - e.shape.top) && L.y < c.y) front = true; };
  for (const c of s.cups) cup(c, true); for (const c of s.cups) cup(c, false);
  if (front && L.on > .01 && (s.bulb ?? 1) > .5) { const R = unit * .12; use(P.bulb, [L.x - R, L.y - R, R * 2, R * 2]); g.uniform1f(P.bulb.u.unit, unit); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  c2.drawImage(C, 0, 0, W, H, 0, 0, W, H);
}
/* no WebGL here: the same cups, evenly lit, on black */
function plain(x, s, w, h, dpr) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (const c of s.cups) { const e = best(c.pic, 640); if (!e) continue; const W0 = c.h * (1100 / 1500); x.globalAlpha = (c.alpha ?? 1) * Math.min(1, .22 + (c.fill ?? .3) * 2.6); x.drawImage(e.img, c.x - W0 / 2, c.y - c.h, W0, c.h); } x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0); }
export const picOf = (it, size) => { const i = typeof it === 'string' ? shop.item(it) : it; return i.sizes.find((z) => z.id === size)?.pic || i.sizes[0]?.pic || i.pic; };
