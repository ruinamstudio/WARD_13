(function () {
  'use strict';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const BOX = 'float box(vec2 r,vec2 c,vec2 s){vec2 d=abs(r-c)-s;return 1.-smoothstep(-.03,.05,max(d.x,d.y));}';
  const LIQUID = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform vec3 thin,thick;uniform float gloss;${BOX}
float H(vec2 p){return texture2D(t,p).r;}
float G(vec2 p){vec2 o=px*1.6;return (H(p)*4.+(H(p+vec2(o.x,0.))+H(p-vec2(o.x,0.))+H(p+vec2(0.,o.y))+H(p-vec2(0.,o.y)))*2.+H(p+o)+H(p-o)+H(p+vec2(o.x,-o.y))+H(p+vec2(-o.x,o.y)))/16.;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){float s=G(v),d=0.;
vec2 e=px*2.2;float gx=G(v+vec2(e.x,0.))-G(v-vec2(e.x,0.)),gy=G(v+vec2(0.,e.y))-G(v-vec2(0.,e.y));
float gm=length(vec2(gx,gy)),pp=max(gm/4.4,.0004),ds=(s-.27)/pp,m=smoothstep(-.9,.9,ds),bv=exp(-max(ds,0.)/5.5);vec2 dir=gm>1e-4?vec2(gx,gy)/gm:vec2(0.);
vec2 w=v/px;gx+=(n2(w*.021+3.)-n2(w*.021+vec2(4.,3.)))*.07*s;gy+=(n2(w*.017+9.)-n2(w*.017+vec2(9.,12.)))*.09*s;
vec3 n=normalize(vec3(-dir*bv*.95-vec2(gx,gy)*1.9,1.));d=clamp((s-.24)/.66,0.,1.)*(1.-exp(-max(ds,0.)/7.));
vec3 c=mix(thin,thick,smoothstep(.0,.5,d));vec3 L=normalize(vec3(-.5,.62,.6));c*=.62+.75*max(dot(n,L),0.);
vec3 r=reflect(vec3(0.,0.,-1.),n);float sp=box(r.xy,vec2(-.52,.5),vec2(.15,.2))*(1.-box(r.xy,vec2(-.52,.5),vec2(.012,.3)))+box(r.xy,vec2(.6,-.42),vec2(.07,.2))*.28+pow(max(dot(r,L),0.),70.)*.8;
float fr=pow(1.-n.z,2.2);c+=vec3(1.,.9,.86)*sp*.72*gloss+vec3(.42,.12,.1)*fr*.5+vec3(.5,.3,.28)*smoothstep(.5,.85,n2(w*vec2(.007,.026)+n.xy*3.))*.13*smoothstep(.3,.8,d);
float sh=smoothstep(.2,.7,G(v+vec2(-px.x*5.,px.y*7.)))*.42*(1.-m);float al=m*mix(.84,.985,smoothstep(0.,.35,d));gl_FragColor=vec4(c*al,al+sh*(1.-al));}`;
  const EYE = `precision highp float;varying vec2 v;uniform mat3 M;uniform vec3 iris;uniform float seed,film,wide;${BOX}
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.15+n3(p*9.1)*.07;}
float vein(vec3 q,float k){vec3 w=q*k+vec3(fb(q*k*.8),fb(q*k*.8+5.),fb(q*k*.8+9.))*1.5;return pow(1.-abs(2.*n3(w)-1.),14.);}
float bump(vec3 q,float bk){return fb(q*5.+seed)*mix(.05,.5,bk)+fb(q*13.)*mix(.012,.16,bk);}
void main(){vec2 p=(v*2.-1.)*1.05;float r2=dot(p,p);if(r2>1.03){gl_FragColor=vec4(0.);return;}
float z=sqrt(max(0.,1.-r2));vec3 n=vec3(p,z);vec3 q=M*n+0.;float a=acos(clamp(q.z,-1.,1.));
float f=fb(q*3.+seed),bk=smoothstep(1.62,2.05,a+(f-.5)*.9);
vec3 c=mix(vec3(.93,.885,.82),vec3(.84,.66,.55),smoothstep(.45,1.5,a)*(.35+f*.9));
c=mix(c,vec3(.8,.74,.55),smoothstep(.55,.75,fb(q*2.+seed+4.))*.35);
float ve=max(vein(q+seed,2.1),vein(q+seed+3.,4.4)*.75);c=mix(c,vec3(.58,.05,.06),clamp(ve*smoothstep(.5,1.25,a)*1.25,0.,.92));
c=mix(c,vec3(.78,.3,.26),smoothstep(.7,1.7,a)*.42);
vec3 meat=mix(vec3(.3,.015,.02),vec3(.74,.2,.16),fb(q*7.+seed))*(.65+.7*vein(q+1.,6.));c=mix(c,meat,bk);
float R=.47,t=a/R;float fl=0.;
if(t<1.12){vec2 u=normalize(q.xy+1e-5);float f1=n3(vec3(u*11.,t*1.6+seed)),f2=n3(vec3(u*27.,t*3.));float fib=.35+f1*.75+f2*.45;
vec3 ic=iris*fib*(.75+.5*smoothstep(.95,.4,t));ic=mix(ic,iris*vec3(1.5,1.25,.9)*fib,smoothstep(.62,.42,t)*.55);ic*=1.-.86*smoothstep(.74,1.02,t);
float pu=smoothstep(wide+.03,wide-.03,t+(f1-.5)*.05);ic=mix(ic,vec3(.006,.003,.004),pu);fl=1.-smoothstep(.93,1.09,t);c=mix(c,ic,fl);}
float e=.03;float b0=bump(q,bk);vec3 g=vec3(bump(M*normalize(n+vec3(e,0.,0.)),bk)-b0,bump(M*normalize(n+vec3(0.,e,0.)),bk)-b0,0.)/e;
vec3 nb=normalize(n-g*(1.-fl)*.55);vec3 L=normalize(vec3(-.5,.62,.6));
float di=dot(mix(nb,normalize(n*vec3(-.35,-.35,1.)),fl*.6),L),wr=clamp((di+.38)/1.38,0.,1.);
vec3 li=vec3(wr)+vec3(.24,.05,.03)*(1.-abs(wr*2.-.7))*(1.-fl);c*=li*1.06+vec3(.13,.085,.085);
c*=mix(.32,1.,smoothstep(0.,.55,z));
float bl=smoothstep(.82-film*.4,.86-film*.4,fb(q*2.6+seed+11.)+smoothstep(.8,2.2,a)*.22);c=mix(c,vec3(.3,.008,.012)*(.4+wr),bl*.93*(1.-fl*.75));
vec3 r=reflect(vec3(0.,0.,-1.),normalize(mix(n,nb,.35+.3*bk)));float sp=box(r.xy,vec2(-.55,.56),vec2(.17,.21))*(1.-.85*box(r.xy,vec2(-.55,.56),vec2(.012,.4)))*(1.-.85*box(r.xy,vec2(-.55,.56),vec2(.4,.012)))*.85+box(r.xy,vec2(.62,-.5),vec2(.1,.05))*.22;
vec3 r3=reflect(vec3(0.,0.,-1.),nb);sp+=pow(max(dot(r3,L),0.),45.)*(.25+bk*.55+bl*.4);c+=vec3(1.,.96,.92)*sp*(.62+.38*fl);
c+=vec3(.35,.16,.14)*pow(1.-z,3.)*.35;float al=1.-smoothstep(.965,1.005,sqrt(r2));gl_FragColor=vec4(c*al,al);}`;
  function gpu(frag, names) {
    const c = mk(8, 8), g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, depth: false }); if (!g) return null;
    const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VERT)); g.attachShader(p, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = {}; names.forEach(n => { u[n] = g.getUniformLocation(p, n); }); const o = { c, g, u }; c.addEventListener('webglcontextlost', () => { o.dead = true; }); return o;
  }
  const made = {}, get = (k, ...a) => { if (!made[k] || made[k].dead) made[k] = gpu(...a) || { none: true }; return made[k].none ? null : made[k]; };

  const bits = {}, bit = k => { const id = Math.round(cl(k) * 20); if (bits[id]) return bits[id]; const c = mk(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) { const r = i / 10, v = Math.round(255 * id / 20 * (1 - r * r) ** 1.1); q.addColorStop(r, `rgb(${v},${v},${v})`); } g.fillStyle = q; g.fillRect(0, 0, 64, 64); return bits[id] = c; };
  function liquid(el, o = {}) {
    const W = innerWidth, H = innerHeight, k = o.scale || (W > 900 ? 0.8 : 1.15), P = mk(W * k, H * k), D = mk(W * k, H * k), p = P.getContext('2d'), d = D.getContext('2d'), out = mk(W * k, H * k), x = out.getContext('2d'), runs = []; out.className = 'goo'; el.append(out); for (const c of [p, d]) { c.fillStyle = '#000'; c.fillRect(0, 0, P.width, P.height); } p.setTransform(k, 0, 0, k, 0, 0);
    const thin = o.thin || [0.5, 0.012, 0.02], thick = o.thick || [0.13, 0, 0.006];
    let B = null, last = 0; const grow = (a, b, c, e) => { B = B ? [Math.min(B[0], a), Math.min(B[1], b), Math.max(B[2], c), Math.max(B[3], e)] : [a, b, c, e]; };
    const L = {
      W, H, p, d, canvas: out,
      put(px, py, r, h = 1, sx = 1, add = false, c = p) { c.globalCompositeOperation = add ? 'screen' : 'lighten'; const R = r * 1.5; grow(px - R * sx, py - R, px + R * sx, py + R); c.drawImage(bit(h), px - R * sx, py - R, R * 2 * sx, R * 2); },
      now(px, py, r, h = 1, sx = 1) { L.put(px, py, r, h, sx, true, d); },
      line(ax, ay, bx, by, r, h = 0.6, c = p) { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / Math.max(1, r * 0.45))); for (let i = 1; i <= n; i++) L.put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, r, h, 1, false, c); },
      splat(px, py, v) { const r = 4 + v * 1.5; L.put(px, py, r, 0.9); for (let i = 0; i < 5 + v; i++) { const a = rnd(0, 6.28), q = r * rnd(0.8, 1.6 + v * 0.22), s = rnd(1.1, r * 0.42), ex = px + Math.cos(a) * q, ey = py + Math.sin(a) * q * 0.85; L.put(ex, ey, s, 0.8); if (Math.random() < 0.5) L.line(px + Math.cos(a) * r * 0.6, py + Math.sin(a) * r * 0.5, ex, ey, Math.max(0.9, s * 0.4), 0.55); } if (v > 4) L.drip(px + rnd(-r, r) * 0.5, py + r * 0.4, rnd(2.4, 4.6), rnd(30, 140)); },
      drip(px, py, r, most, wait = 0) { if (runs.length < 90) runs.push({ x: px, y: py, y0: py, r, r0: r, most, wait, v: 0, a: rnd(0, 6) }); },
      sea(at) { d.globalCompositeOperation = 'lighten'; d.lineJoin = 'round'; const path = () => { d.beginPath(); for (let i = -20; i <= W + 30; i += 10) i < -10 ? d.moveTo(i, at(i)) : d.lineTo(i, at(i)); }; let top = H; for (let i = 0; i <= W; i += 40) top = Math.min(top, at(i)); for (let i = 0; i < 9; i++) { path(); const v = Math.round(255 * (0.1 + i * 0.1)); d.strokeStyle = `rgb(${v},${v},${v})`; d.lineWidth = 26 - i * 2.8; d.save(); d.translate(0, 10); d.stroke(); d.restore(); } d.save(); d.translate(0, 10); path(); d.lineTo(W + 30, H + 40); d.lineTo(-30, H + 40); d.closePath(); d.fillStyle = '#fff'; d.fill(); d.restore(); grow(0, top - 20, W, H); },
      wipe() { p.globalCompositeOperation = 'source-over'; p.fillStyle = '#000'; p.fillRect(0, 0, W, H); runs.length = 0; },
      begin() { d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'copy'; d.drawImage(P, 0, 0); d.setTransform(k, 0, 0, k, 0, 0); const now = performance.now(), n = last ? Math.round(cl((now - last) / 17, 1, 7)) : 1; last = now;
        for (let i = 0; i < n; i++) for (const q of runs) { if (q.wait-- > 0 || q.done) { if (q.done) continue; continue; } const u = (q.y - q.y0) / q.most; if (u >= 1 || q.y > H + 20) { L.put(q.x, q.y, q.r * 1.05, 0.95); q.done = true; continue; } if (Math.random() < 0.012) q.hold = Math.floor(rnd(12, 70)); if (q.hold > 0) { q.hold -= 1; q.v *= 0.7; q.r = Math.min(q.r0 * 1.25, q.r + 0.01); } else q.v += (0.1 * q.r - q.v * 0.09) * 0.5; const nx = q.x + Math.sin(q.y * 0.045 + q.a) * 0.13 * q.v, ny = q.y + q.v; L.line(q.x, q.y, nx, ny, Math.max(1.1, q.r * 0.52), 0.52); q.x = nx; q.y = ny; q.r = Math.max(q.r0 * 0.6, q.r - q.v * 0.0035); if (i === n - 1) { L.now(q.x, q.y, q.r * 1.12, 1, 0.86); L.now(q.x, q.y - q.r * 1.3, q.r * 0.7, 0.8); } }
        for (let i = runs.length - 1; i >= 0; i--) if (runs[i].done) runs.splice(i, 1); },
      draw() {
        const G = get('liquid', LIQUID, ['t', 'px', 'thin', 'thick', 'gloss']), w = out.width, h = out.height; x.clearRect(0, 0, w, h); if (!B) return;
        if (!G) { x.globalCompositeOperation = 'source-over'; x.filter = 'contrast(3)'; x.globalAlpha = 0.9; x.drawImage(D, 0, 0); x.filter = 'none'; x.globalAlpha = 1; const im = x.getImageData(0, 0, w, h), a = im.data; for (let i = 0; i < a.length; i += 4) { const s = a[i]; a[i + 3] = s > 70 ? 235 : 0; a[i] = 110 - s * 0.25; a[i + 1] = 4; a[i + 2] = 8; } x.putImageData(im, 0, 0); return; }
        const { c, g, u } = G; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); if (!G.tex) { G.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, G.tex); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); }
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, D); g.uniform2f(u.px, 1 / w, 1 / h); g.uniform3fv(u.thin, thin); g.uniform3fv(u.thick, thick); g.uniform1f(u.gloss, o.gloss ?? 1); const l = Math.max(0, Math.floor((B[0] - 14) * k)), t = Math.max(0, Math.floor((B[1] - 14) * k)), rw = Math.min(w, Math.ceil((B[2] + 14) * k)) - l, rh = Math.min(h, Math.ceil((B[3] + 14) * k)) - t; if (rw < 1 || rh < 1) return; g.enable(g.SCISSOR_TEST); g.scissor(l, h - t - rh, rw, rh); g.drawArrays(g.TRIANGLES, 0, 3); x.drawImage(c, l, t, rw, rh, l, t, rw, rh);
      }
    };
    return L;
  }

  const IRIS = { akiba_mai: [0.62, 0.4, 0.12], mizore: [0.36, 0.56, 0.76], yura: [0.72, 0.52, 0.14], roro: [0.5, 0.54, 0.54], zetsu: [0.62, 0.13, 0.12], ekuro: [0.38, 0.5, 0.22], mahiru: [0.7, 0.36, 0.1], sai: [0.24, 0.42, 0.72], yoi: [0.48, 0.34, 0.66], hina: [0.68, 0.3, 0.26], rinbaku: [0.44, 0.29, 0.24] };
  const mul = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; };
  const turn = (x, y, z, t) => { const l = Math.hypot(x, y, z) || 1, c = Math.cos(t), s = Math.sin(t), k = 1 - c; x /= l; y /= l; z /= l; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
  function ball(size, who, o = {}) {
    const c = mk(Math.min(460, size * Math.min(2, devicePixelRatio || 1)), 1); c.height = c.width; c.style.width = c.style.height = `${size}px`; const x = c.getContext('2d'), seed = o.seed ?? rnd(0, 30); let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], was = '';
    const b = {
      c, wide: o.wide || 0.36, film: o.film ?? 0.3,
      roll(dx, dy) { const d = Math.hypot(dx, dy); if (d > 0.01) M = mul(M, turn(dy, dx, 0, -d / (size / 2))); },
      get back() { return [-M[6], M[7]]; },
      look(tx, ty, k = 0.08) { const l = Math.hypot(tx, ty, 1), t = [tx / l, -ty / l, 1 / l], f = [M[6], M[7], M[8]], ax = [f[1] * t[2] - f[2] * t[1], f[2] * t[0] - f[0] * t[2], f[0] * t[1] - f[1] * t[0]], an = Math.atan2(Math.hypot(...ax), f[0] * t[0] + f[1] * t[1] + f[2] * t[2]); if (an > 0.004) M = mul(M, turn(...ax, -an * k)); },
      draw() {
        const key = M.map(v => v.toFixed(3)).join() + b.wide.toFixed(2) + b.film.toFixed(2); if (key === was) return; was = key; const G = get('eye', EYE, ['M', 'iris', 'seed', 'film', 'wide']), n = c.width; x.clearRect(0, 0, n, n);
        if (!G) { if (!b.pic) { b.pic = new Image(); b.pic.onload = () => { was = ''; }; b.pic.src = 'arg/assets/img/flesh/eye-off.webp'; } if (b.pic.complete && b.pic.naturalWidth) x.drawImage(b.pic, 0, 0, n, n); return; }
        const { g, u } = G; if (G.c.width !== n) G.c.width = G.c.height = n; g.viewport(0, 0, n, n); g.uniformMatrix3fv(u.M, false, [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]); g.uniform3fv(u.iris, IRIS[who] || IRIS.akiba_mai); g.uniform1f(u.seed, seed); g.uniform1f(u.film, b.film); g.uniform1f(u.wide, b.wide); g.drawArrays(g.TRIANGLES, 0, 3); x.drawImage(G.c, 0, 0);
      }
    };
    b.draw(); return b;
  }
  window.W13Blood = { liquid, ball, IRIS };
})();
