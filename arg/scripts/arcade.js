(function () {
  'use strict';
  if (!window.W13Timed || !window.W13Scares) return;
  const { every, later, rnd, any, S, undo } = W13Scares.kit, { open, win, lose, beat, ease, real } = W13Timed.kit;
  const pics = {}, pic = src => pics[src] || (pics[src] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }));
  const sheet = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h); return { w, h, c, d: g.getImageData(0, 0, w, h).data }; };
  const grain = (g, w, h, n) => { const m = g.getImageData(0, 0, w, h), d = m.data; for (let i = 0; i < d.length; i += 4) { const v = (Math.random() - 0.5) * n; d[i] += v; d[i + 1] += v; d[i + 2] += v; } g.putImageData(m, 0, 0); };
  const keys = (el, map) => { const on = e => { const k = map[e.key]; if (k === undefined) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) k(e.type === 'keydown'); }; addEventListener('keydown', on, true); addEventListener('keyup', on, true); undo(() => { removeEventListener('keydown', on, true); removeEventListener('keyup', on, true); }); };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 2 - 3.75);
  function screen3d(c, W, H) {
    c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), px = im.data, zb = new Float32Array(W * H), F = Math.max(W, H) * 0.62;
    let P = [0, 0, 0], R = [1, 0, 0], U = [0, 1, 0], D = [0, 0, 1];
    const api = {
      cam(p, look) { P = p; let x = look[0] - p[0], y = look[1] - p[1], z = look[2] - p[2], l = Math.hypot(x, y, z); D = [x / l, y / l, z / l]; l = Math.hypot(D[0], D[2]) || 1; R = [D[2] / l, 0, -D[0] / l]; U = [D[1] * R[2], D[2] * R[0] - D[0] * R[2], -D[1] * R[0]]; if (U[1] < 0) U = U.map(v => -v); },
      clear() { for (let i = 0; i < px.length; i += 4) { px[i] = 6; px[i + 1] = 8; px[i + 2] = 9; px[i + 3] = 255; } zb.fill(0); },
      side(x) { return R[0] * x >= 0 ? 1 : -1; },
      poly(vs, tex, tint = 1, glow = 0) {
        let a = vs.map(([x, y, z, u, v]) => { const dx = x - P[0], dy = y - P[1], dz = z - P[2]; return [dx * R[0] + dz * R[2], dx * U[0] + dy * U[1] + dz * U[2], dx * D[0] + dy * D[1] + dz * D[2], u, v]; });
        if (a.some(v => v[2] < 0.14)) { const o = []; a.forEach((p, i) => { const q = a[(i + 1) % a.length], pi = p[2] >= 0.14, qi = q[2] >= 0.14; if (pi) o.push(p); if (pi !== qi) { const t = (0.14 - p[2]) / (q[2] - p[2]); o.push(p.map((v, k) => v + (q[k] - v) * t)); } }); a = o; if (a.length < 3) return; }
        const s = a.map(p => { const l = glow || Math.max(0.05, Math.min(1.12, 1.24 - p[2] / 11.5)) * tint; return [Math.round(W / 2 + p[0] / p[2] * F), Math.round(H / 2 - p[1] / p[2] * F), 1 / p[2], p[3], p[4], l]; });
        for (let i = 1; i < s.length - 1; i++) tri(s[0], s[i], s[i + 1], tex);
      },
      show() { g.putImageData(im, 0, 0); }, g, W, H
    };
    function tri(a, b, c, t) {
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (!area) return;
      const x0 = Math.max(0, Math.min(a[0], b[0], c[0])), x1 = Math.min(W - 1, Math.max(a[0], b[0], c[0])), y0 = Math.max(0, Math.min(a[1], b[1], c[1])), y1 = Math.min(H - 1, Math.max(a[1], b[1], c[1])), tw = t.w, th = t.h, d = t.d;
      const wx0 = (b[1] - c[1]) / area, wx1 = (c[1] - a[1]) / area;
      for (let y = y0; y <= y1; y++) {
        let w0 = ((b[0] - x0) * (c[1] - y) - (b[1] - y) * (c[0] - x0)) / area, w1 = ((c[0] - x0) * (a[1] - y) - (c[1] - y) * (a[0] - x0)) / area, i = y * W + x0;
        for (let x = x0; x <= x1; x++, i++, w0 += wx0, w1 += wx1) {
          const w2 = 1 - w0 - w1; if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2]; if (z <= zb[i]) continue;
          let u = (w0 * a[3] + w1 * b[3] + w2 * c[3]) * tw | 0, v = (w0 * a[4] + w1 * b[4] + w2 * c[4]) * th | 0; u = u < 0 ? 0 : u >= tw ? tw - 1 : u; v = v < 0 ? 0 : v >= th ? th - 1 : v;
          const k = (v * tw + u) * 4; if (d[k + 3] < 90) continue; zb[i] = z;
          const l = w0 * a[5] + w1 * b[5] + w2 * c[5], q = BAYER[(x & 3) + (y & 3) * 4], o = i * 4; px[o] = (d[k] * l + q) & 248; px[o + 1] = (d[k + 1] * l + q) & 248; px[o + 2] = (d[k + 2] * l + q) & 248; if (d[k] * l + q < 0) px[o] = 0; if (d[k + 1] * l + q < 0) px[o + 1] = 0; if (d[k + 2] * l + q < 0) px[o + 2] = 0; if (d[k] * l + q > 255) px[o] = 248; if (d[k + 1] * l + q > 255) px[o + 1] = 248; if (d[k + 2] * l + q > 255) px[o + 2] = 248;
        }
      }
    }
    return api;
  }
  const FACES = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [4, 5, 1, 0], [3, 2, 6, 7]];
  function body(s, at, yaw, parts, tint) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (const p of parts) {
      const [cx, py, cz, w, h, d, swing = 0, roll = 0] = p.b, cs = Math.cos(swing), ss = Math.sin(swing), cr = Math.cos(roll), sr = Math.sin(roll);
      const v = [[-1, 0, 1], [1, 0, 1], [1, -1, 1], [-1, -1, 1], [-1, 0, -1], [1, 0, -1], [1, -1, -1], [-1, -1, -1]].map(([a, b, c]) => { let x = a * w / 2 * (b ? p.flare || 1 : 1), y = b * h, z = c * d / 2 * (b ? p.flare || 1 : 1); [y, z] = [y * cs - z * ss, y * ss + z * cs]; [x, y] = [x * cr - y * sr, x * sr + y * cr]; x += cx; y += py; z += cz; return [at[0] + x * cy + z * sy, at[1] + y, at[2] - x * sy + z * cy]; });
      FACES.forEach((f, i) => { const t = i === 0 && p.front || p.t, [a, b] = i === 0 ? [1, 0] : [0, 1]; s.poly(f.map((k, n) => [...v[k], n === 0 || n === 3 ? a : b, n > 1 ? 1 : 0]), t, tint * (i > 1 && i < 4 ? 0.8 : i === 4 ? 1.1 : 1)); });
    }
  }
  const cloth = (c, k = 26, extra) => sheet(16, 16, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); extra?.(g, w, h); grain(g, w, h, k); });
  const INK = { h: '#2a2229', H: '#453842', b: '#4f362b', B: '#6b4a3a', s: '#e3c3ad', d: '#c79c88', w: '#efe6dc', r: '#a3303c', e: '#5a3a2c', k: '#120c0e', t: '#9fb6c4' };
  const MUG = {
    me: ['hhhHhhhhHhhh', 'hhHhhhhHhhhh', 'hhhhhhhhhhhh', 'hhshhshhhshh', 'hssshsssssdh', 'hswrsssswrsh', 'hsrkssssrksh', 'hssssssssssh', 'hdsssddsssdh', 'hhsssssssshh', 'hhhdssssdhhh', 'hhhhddddhhhh'],
    her: ['bbbBbbbbBbbb', 'bbBbbbbBbbbb', 'bbbbbbbbbbbb', 'bbbsbbbsbbbb', 'bsssssssssdb', 'bskkssskkssb', 'bssssssssssb', 'bdsssssssdsb', 'bsssrrrrsssb', 'bbsssrrsssbb', 'bbbdssssdbbb', 'bbbbddddbbbb'],
    mad: ['bbbBbbbbBbbb', 'bbbbbbbbbbbb', 'bbbsbbbsbbbb', 'bkkkssskkkdb', 'bkwkssskwkdb', 'bkkkssskkkdb', 'bstssssstsdb', 'bstssssstssb', 'brssssssssrb', 'bsrrrrrrrrsb', 'bbskwkwkwsbb', 'bbbddddddbbb']
  };
  const mug = who => sheet(12, 12, g => MUG[who].forEach((r, y) => [...r].forEach((c, x) => { g.fillStyle = INK[c]; g.fillRect(x, y, 1, 1); })));
  const coarse = async (who, mood, box, n) => { const i = await pic(mood ? portraitSrc(who, mood) : `assets/full/${who}_near.webp`); if (!i) return null; const big = sheet(n * 8, n * 8, g => g.drawImage(i, i.width * box[0], i.height * box[1], i.width * box[2], i.width * box[2], 0, 0, n * 8, n * 8)); return sheet(n, n, (g, w, h) => { const m = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let v = 0; for (let j = 0; j < 64; j++) v += big.d[((y * 8 + (j >> 3)) * w * 8 + x * 8 + (j & 7)) * 4 + c]; m.data[(y * w + x) * 4 + c] = Math.round((v / 64 * 0.86 + BAYER[(x & 3) + (y & 3) * 4] * 1.6) / 28) * 28; m.data[(y * w + x) * 4 + 3] = 255; } g.putImageData(m, 0, 0); }); };

  function flee() {
    const el = open('t-flee', '跑。', '<canvas class="t-pix"></canvas><p class="t-how">按住畫面往前跑，左右滑動閃開東西。</p>'), line = el.querySelector('.t-line'), words = ['「小蒔，慢一點，會跌倒。」', '「妳鞋子沒有穿好喔。」', '「我們回家好不好？伯母煮了湯。」', '「外面在下雨，妳要去哪裡？」', '「伯父說他不罵妳了。」'];
    const tall = innerHeight > innerWidth, W = tall ? 168 : Math.min(380, Math.round(208 * innerWidth / innerHeight)), H = tall ? Math.min(340, Math.round(168 * innerHeight / innerWidth)) : 208, s = screen3d(el.querySelector('canvas'), W, H), SEG = 8, N = 8;
    const wall = extra => sheet(48, 64, (g, w, h) => { g.fillStyle = '#a7a68c'; g.fillRect(0, 0, w, h); g.fillStyle = '#5f7566'; g.fillRect(0, 36, w, 28); g.fillStyle = '#6b4a2e'; g.fillRect(0, 34, w, 4); g.fillStyle = '#2b2a24'; g.fillRect(0, 61, w, 3); g.fillStyle = '#7d7a60'; for (let i = 0; i < 5; i++) g.fillRect(Math.random() * w, Math.random() * 20, 1, 8 + Math.random() * 16); extra?.(g, w, h); grain(g, w, h, 24); });
    const T = {
      wall: wall(), floor: sheet(32, 32, (g, w, h) => { g.fillStyle = '#6f7466'; g.fillRect(0, 0, w, h); g.fillStyle = '#5c6257'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); grain(g, w, h, 22); }),
      door: wall((g, w, h) => { g.fillStyle = '#3b3a30'; g.fillRect(9, 8, 30, 56); g.fillStyle = '#8b8566'; g.fillRect(11, 10, 26, 54); g.fillStyle = '#0a0d0e'; g.fillRect(19, 16, 10, 12); g.fillStyle = '#c9c4a8'; g.fillRect(32, 38, 3, 5); g.fillStyle = '#e8e2c8'; g.fillRect(17, 2, 14, 6); g.fillStyle = '#7c1420'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('13', 24, 8); }),
      window: wall((g, w) => { g.fillStyle = '#23251f'; g.fillRect(5, 6, w - 10, 26); g.fillStyle = '#0d1a2b'; g.fillRect(7, 8, w - 14, 22); g.fillStyle = '#54708a'; for (let i = 0; i < 16; i++) g.fillRect(8 + Math.random() * 31, 9 + Math.random() * 16, 1, 4); g.fillStyle = '#23251f'; g.fillRect(23, 8, 2, 22); }),
      top: sheet(16, 16, (g, w, h) => { g.fillStyle = '#4d4e45'; g.fillRect(0, 0, w, h); grain(g, w, h, 18); }), lamp: cloth('#f2f3dc', 6), dead: cloth('#5d6058', 10),
      steel: cloth('#8d969b', 30), sheet: cloth('#c9cdc2', 20), seat: cloth('#7a3a2c', 24),
      skin: cloth('#e2c2ac', 12), slip: cloth('#d9d6c6', 10), black: cloth('#26232c', 16), red: cloth('#8e1c26', 18), hairA: cloth('#231d22', 20), hairB: cloth('#4a3229', 24), knit: cloth('#b0656c', 34), dress: cloth('#dcc7a0', 18, (g, w, h) => { g.fillStyle = '#c4a877'; g.fillRect(4, 0, 1, h); g.fillRect(11, 0, 1, h); }), dark: cloth('#000000', 0)
    };
    const her = mug('her'), mad = mug('mad'), me = mug('me'); let near = null; coarse('rinbaku', '', [0.1, 0.08, 0.8], 40).then(t => { near = t; });
    const LANE = [-1, 0, 1], stuff = []; for (let k = 0; k < N; k++) { const rows = k ? k > 4 ? 3 : 2 : 1; for (let j = 0; j < rows; j++) { const row = k * SEG + (rows === 1 ? 5 : rows === 2 ? 2.2 + j * 3.6 : 1.5 + j * 2.6), open = any(LANE); (k > 1 ? LANE.filter(l => l !== open) : [any(LANE)]).forEach(l => stuff.push({ x: l, z: row, kind: Math.floor(Math.random() * 3), off: 0 })); } }
    const CAMS = [[[0.9, 2.2, -2.6], [0, 0.9, 4]], [[-1.25, 0.35, 9.6], [0.2, 1.05, 3]], [[1.3, 2.5, -1.5], [-0.4, 0.4, 4.6]], [[0, 1.5, 10.2], [0, 1, 4]], [[1.45, 2.66, 9.2], [-0.5, 0.2, 4.2]], [[1.3, 1.9, 9.4], [-0.5, 0.8, 2.6]], [[-1.3, 0.3, -1.6], [0.3, 1.1, 5]], null];
    let x = 0, z = 0.6, far = 6, run = false, stun = 0, t = 0, seg = 0, over = false, begun = false, hand = null, shake = 0, side = 0, walk = 0, done = false, flick = 1, hold = 0;
    const press = on => { if (over) return; run = on; if (on) { begun = true; el.classList.add('go'); } };
    el.addEventListener('pointerdown', e => { e.preventDefault(); hand = e.clientX; press(true); try { el.setPointerCapture(e.pointerId); } catch { } }); el.addEventListener('pointermove', e => { if (hand === null) return; x += (e.clientX - hand) / Math.min(innerWidth, 760) * 5.4 * s.side(1); hand = e.clientX; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, () => { hand = null; press(false); }));
    const left = d => { side = d ? -1 : side < 0 ? 0 : side; }, right = d => { side = d ? 1 : side > 0 ? 0 : side; }; keys(el, { ' ': press, ArrowUp: press, w: press, W: press, ArrowLeft: left, a: left, A: left, ArrowRight: right, d: right, D: right }); beat(430);
    const quad = (a, b, c, d, tex, l, g) => s.poly([[...a, 0, 0], [...b, 1, 0], [...c, 1, 1], [...d, 0, 1]], tex, l, g), B = 1.75, C = 2.75;
    function draw() {
      const c = CAMS[seg], base = seg * SEG, hz = z - far, j = shake > 0 ? (Math.random() - 0.5) * 0.16 : 0;
      if (c && !done) s.cam([c[0][0] + j, c[0][1] + j, c[0][2] + base], [c[1][0], c[1][1], c[1][2] + base]); else if (done) s.cam([0.9, 2.2, base - 2.6], [0, 0.9, base + 4]); else s.cam([0.15 + j, 1.62 + Math.sin(t / 130) * 0.03, hz + 0.25], [x * 0.6, 0.95, z + 1]);
      s.clear(); const from = Math.floor((base - 6) / 2) * 2, till = base + 22;
      for (let q = from; q < till; q += 2) {
        const i = Math.round(q / 2), l = (0.72 + 0.28 * (i % 2 ? 0 : 1)) * flick, lt = ((i % 4) + 4) % 4;
        [-B, 0].forEach(a => { const e = a + B; [0, 1].forEach(h => { quad([a, 0, q + h + 1], [e, 0, q + h + 1], [e, 0, q + h], [a, 0, q + h], T.floor, l); }); quad([a, C, q], [e, C, q], [e, C, q + 2], [a, C, q + 2], T.top, l); });
        [0, 1].forEach(h => [0, 1].forEach(m => { const z0 = q + h, y0 = C * (1 - m / 2), y1 = C * (0.5 - m / 2), t0 = m / 2, t1 = t0 + 0.5, u = h / 2; s.poly([[-B, y0, z0, u, t0], [-B, y0, z0 + 1, u + 0.5, t0], [-B, y1, z0 + 1, u + 0.5, t1], [-B, y1, z0, u, t1]], lt === 1 ? T.door : T.wall, l); s.poly([[B, y0, z0, 1 - u, t0], [B, y0, z0 + 1, 0.5 - u, t0], [B, y1, z0 + 1, 0.5 - u, t1], [B, y1, z0, 1 - u, t1]], lt === 3 ? T.window : lt === 1 ? T.door : T.wall, l * 0.94); }));
        if (i % 2 === 0) quad([-0.42, C - 0.02, q + 0.3], [0.42, C - 0.02, q + 0.3], [0.42, C - 0.02, q + 1.7], [-0.42, C - 0.02, q + 1.7], lt === 2 && flick < 1 ? T.dead : T.lamp, 1, lt === 2 && flick < 1 ? 0.5 : 1);
      }
      if (!done) for (const o of stuff) { if (Math.abs(o.z - base - 4) > 12) continue; const at = [o.x + o.off, 0, o.z], L = [[-0.3, -0.16], [0.3, -0.16], [-0.3, 0.16], [0.3, 0.16]]; if (o.kind === 0) body(s, at, 0, [{ b: [0, 0.5, 0, 0.84, 0.09, 0.44], t: T.seat }, ...L.map(([a, b]) => ({ b: [a, 0.42, b, 0.06, 0.42, 0.06], t: T.steel }))], 1); else if (o.kind === 1) body(s, at, 0, [{ b: [0, 0.92, 0, 0.78, 0.06, 0.46], t: T.steel }, { b: [0, 0.4, 0, 0.78, 0.06, 0.46], t: T.steel }, { b: [-0.12, 1.06, 0, 0.4, 0.14, 0.34], t: T.sheet }, ...L.map(([a, b]) => ({ b: [a * 1.15, 0.9, b * 1.2, 0.05, 0.9, 0.05], t: T.steel }))], 1); else body(s, at, 0, [{ b: [0, 0.56, 0, 0.5, 0.08, 0.46], t: T.black }, { b: [0, 1.05, -0.24, 0.5, 0.52, 0.06], t: T.black }, { b: [-0.31, 0.6, -0.05, 0.05, 0.6, 0.6], t: T.steel }, { b: [0.31, 0.6, -0.05, 0.05, 0.6, 0.6], t: T.steel }], 1); }
      const w = Math.sin(walk), dn = !run || stun > 0, hop = dn ? 0 : Math.abs(Math.cos(walk)) * 0.05, a = dn ? 0.05 : 0.95;
      body(s, [x, hop, z], 0, [{ b: [0, 1.56, 0.02, 0.3, 0.3, 0.3], t: T.hairA, front: me }, { b: [0, 1.6, -0.03, 0.36, 0.3, 0.32], t: T.hairA }, { b: [0, 1.26, 0, 0.46, 0.5, 0.28], t: T.black }, { b: [0, 1.25, 0.145, 0.1, 0.26, 0.02], t: T.red }, { b: [0, 0.8, 0, 0.38, 0.26, 0.28], t: T.red, flare: 1.25 }, { b: [-0.29, 1.24, 0, 0.13, 0.52, 0.14, -w * a, 0.1], t: T.black }, { b: [0.29, 1.24, 0, 0.13, 0.52, 0.14, w * a, -0.1], t: T.black }, { b: [-0.11, 0.62, 0, 0.13, 0.56, 0.14, w * a], t: T.black }, { b: [0.11, 0.62, 0, 0.13, 0.56, 0.14, -w * a], t: T.skin }, { b: [-0.11, 0.07, 0.03 + w * a * 0.5, 0.14, 0.08, 0.24], t: T.slip }], 1);
      if (!done && (c || over)) { const nigh = Math.max(0, Math.min(1, 1 - (far - 1) / 2.6)), f = nigh > 0.5 ? mad : her, arm = -0.1 - nigh * 1.5; body(s, [x * 0.8, 0, hz], 0, [{ b: [0, 1.7, 0.03, 0.3, 0.32, 0.28, 0, 0.12 + nigh * 0.35], t: T.hairB, front: f }, { b: [0, 1.75, -0.04, 0.38, 0.95, 0.3], t: T.hairB, flare: 1.35 }, { b: [0, 1.4, 0, 0.46, 0.5, 0.28], t: T.knit }, { b: [0, 1.36, 0.145, 0.24, 0.46, 0.02], t: T.dress }, { b: [0, 0.94, 0, 0.42, 0.86, 0.3], t: T.dress, flare: 1.45 }, { b: [-0.29, 1.36, 0, 0.14, 0.5, 0.15, arm, 0.05], t: T.knit }, { b: [0.29, 1.36, 0, 0.14, 0.5, 0.15, arm, -0.05], t: T.knit }, { b: [-0.29, 1.36 - Math.cos(arm) * 0.5, -Math.sin(arm) * 0.5, 0.1, 0.17, 0.09, arm], t: T.skin }, { b: [0.29, 1.36 - Math.cos(arm) * 0.5, -Math.sin(arm) * 0.5, 0.1, 0.17, 0.09, arm], t: T.skin }], 1); }
      s.show();
    }
    let word = 0; const E = ease();
    every(42, () => {
      t += 42; const dt = 0.042; if (Math.random() < 0.03) flick = 0.5; else if (Math.random() < 0.3) flick = 1; shake = Math.max(0, shake - dt);
      if (!over) {
        const go = run && stun <= 0; stun = Math.max(0, stun - dt); x = Math.max(-1.35, Math.min(1.35, x + side * s.side(1) * 3 * dt)); if (go) { z += (3.75 + seg * 0.09) * dt; const was = Math.floor(walk / Math.PI); walk += dt * 11; if (Math.floor(walk / Math.PI) !== was) S()?.step(); } if (begun || t > 2600) far -= go ? 0.035 * dt : 3.7 / E * dt;
        const hit = stuff.find(o => !o.off && Math.abs(o.x - x) < 0.6 && Math.abs(o.z - z) < 0.34); if (hit && go) { hit.off = (x > hit.x ? -1 : 1) * 0.55 || 0.55; stun = 0.36; shake = 0.4; S()?.thud(); navigator.vibrate?.(60); }
        const now = Math.floor(z / SEG); if (now !== seg && now < N) { seg = now; far -= 0.5 / E; S()?.key(); }
        if (t % 2646 === 0) { line.textContent = words[word++ % words.length]; } if (far < 2.4) beat(260);
        if (far <= 0.62) { over = true; far = 0.62; seg = Math.min(seg, N - 1); beat(0); S()?.cut(); run = false; draw(); hold = 1; line.textContent = ''; el.classList.add('got'); later(1150, lose); }
        else if (z >= N * SEG) { over = done = true; run = false; stun = 1; x = 0; seg = 0; z = 0.6; beat(0); S()?.cut(); hold = 0; line.textContent = '走廊的盡頭，是同一條走廊。'; later(2300, win); }
      }
      if (hold && near) { const q = Math.min(W, H) * 1.15, o = (Math.random() - 0.5) * 5; s.g.imageSmoothingEnabled = false; s.g.fillStyle = '#000'; s.g.fillRect(0, 0, W, H); s.g.drawImage(near.c, W / 2 - q / 2 + o, H * 0.52 - q / 2 + o, q, q); } else if (!hold) draw();
    });
  }

  function round() {
    const el = open('t-round', '她來巡房了。她在哪一台，就切過去看著她。', '<div class="t-crt"><canvas class="t-pix"></canvas></div><div class="t-cams"><button type="button" aria-label="1"><canvas></canvas></button><button type="button" aria-label="2"><canvas></canvas></button><button type="button" aria-label="3"><canvas></canvas></button></div>'), line = el.querySelector('.t-line'), big = el.querySelector('canvas'), b = [...el.querySelectorAll('button')], said = ['「三號床，在。」', '「蒔？」', '「我聽得到妳的心跳喔。」', '「出來。姊姊不會生氣。」'];
    const W = 320, H = 180, w = 112, h = 63, ROOMS = [['corridor', [[0.52, 0.55, 0.13], [0.51, 0.62, 0.24], [0.5, 0.76, 0.46], [0.5, 1.05, 0.85], [0.5, 1.6, 1.65]]], ['station', [[0.1, 0.62, 0.3], [0.2, 0.7, 0.42], [0.34, 0.86, 0.66], [0.45, 1.15, 1.02], [0.5, 1.7, 1.75]]], ['ward', [[0.51, 0.66, 0.44], [0.5, 0.72, 0.52], [0.48, 0.85, 0.72], [0.49, 1.15, 1.08], [0.5, 1.7, 1.8]]]];
    big.width = W; big.height = H; const G = big.getContext('2d'), I = G.createImageData(W, H), mini = b.map(x => { const c = x.querySelector('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); return { g, i: g.createImageData(w, h) }; }); let her = null, eye = null; const rooms = ROOMS.map(() => null);
    ROOMS.forEach(([n], k) => pic(real(n)).then(i => { if (i) rooms[k] = [[W, H], [w, h]].map(([a, c]) => sheet(a, c, g => { const q = Math.max(a / i.width, c / i.height); g.drawImage(i, (a - i.width * q) / 2, (c - i.height * q) / 2, i.width * q, i.height * q); })); })); pic(portraitSrc('sai', 'smile')).then(i => { if (i) her = sheet(520, 499, (g, w, h) => { g.drawImage(i, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#05070cb0'; g.fillRect(0, 0, w, h); }).c; }); pic(portraitSrc('sai', 'scare')).then(i => { eye = i; });
    const tmp = document.createElement('canvas'), tg = tmp.getContext('2d', { willReadFrequently: true });
    function paint(g, im, room, W, H, at, noise, roll) {
      tmp.width = W; tmp.height = H; if (room) tg.drawImage(room.c, 0, 0); if (at && her) { const [x, y, z] = at, t = z * H * 1.02; tg.filter = 'none'; tg.drawImage(her, x * W - t * 0.52, y * H - t * 1.02, t * 1.042, t); if (z < 0.8) { tg.fillStyle = '#0b0e18'; tg.fillRect(x * W - t * 0.1, y * H - t * 0.03, t * 0.2, t * 0.3); } }
      const s = tg.getImageData(0, 0, W, H).data, d = im.data; for (let y = 0; y < H; y++) { const tear = roll >= 0 && Math.abs(y - roll) < H * 0.05 ? Math.round((Math.random() - 0.3) * 14) : 0, sl = y & 1 ? 0.78 : 1.04; for (let x = 0; x < W; x++) { const q = (y * W + Math.max(0, Math.min(W - 1, x + tear))) * 4, o = (y * W + x) * 4, dx = x / W - 0.5, dy = y / H - 0.5; let v = (s[q] * 0.3 + s[q + 1] * 0.59 + s[q + 2] * 0.11) * 1.5 + 12; v = (v + (Math.random() - 0.5) * noise + (tear ? 40 : 0)) * sl * (1.12 - (dx * dx + dy * dy) * 1.7); d[o] = v * 0.93; d[o + 1] = v * 1.02; d[o + 2] = v * 0.95; d[o + 3] = 255; } } g.putImageData(im, 0, 0);
    }
    let view = 2, at = -1, n = 0, go = 0, over = false, snow = 0, clock = 11520 + Math.floor(rnd(0, 900)), t = 0, last = -1, lost = 0; const need = 6, two = v => String(v).padStart(2, '0');
    const spawn = () => { if (over) return; at = any([0, 1, 2].filter(k => k !== view)); go = 0; last = -1; }, look = k => { if (over || k === view) return; view = k; snow = 5; S()?.key(); b.forEach((x, i) => x.classList.toggle('on', i === k)); if (k === at) { at = -1; line.textContent = said[n % 4]; n += 1; if (n >= need) { over = true; later(1500, () => { line.textContent = '腳步聲走遠了。'; later(1500, win); }); } else later(rnd(420, 1150), spawn); } };
    b.forEach((x, i) => { x.onpointerdown = x.onclick = e => { e.preventDefault(); look(i); }; }); b[2].classList.add('on'); keys(el, { 1: d => d && look(0), 2: d => d && look(1), 3: d => d && look(2) }); later(1700, spawn); b[0].focus({ preventScroll: true });
    every(83, () => {
      t += 83; if (t % 996 === 0) clock += 1; snow = Math.max(0, snow - 1); if (Math.random() < 0.012) lost = 5; lost = Math.max(0, lost - 1);
      if (at >= 0 && !over) { go += 83 / ((4300 - n * 420) * ease()) * 5; const k = Math.min(4, Math.floor(go)); if (k !== last) { last = k; S()?.step(); if (k > 2) beat(330); else beat(620); } if (go >= 5) { over = true; beat(0); snow = 0; S()?.cut(); later(260, () => { snow = -99; line.textContent = '「找到了。」'; S()?.clack(); }); later(1700, lose); } }
      const roll = t % 5200 < 1700 ? (t % 5200) / 1700 * H : -1;
      if (snow === -99 || snow < -1) { snow = -99; tmp.width = W; tmp.height = H; if (eye) { const q = W * 1.25; tg.drawImage(eye, W / 2 - q / 2 + rnd(-3, 3), -q * 0.42 + rnd(-3, 3), q, q * eye.height / eye.width); } const hold = { c: document.createElement('canvas') }; hold.c.width = W; hold.c.height = H; hold.c.getContext('2d').drawImage(tmp, 0, 0); paint(G, I, hold, W, H, null, 60, -1); }
      else if (over && at >= 0) { G.fillStyle = '#000'; G.fillRect(0, 0, W, H); } else paint(G, I, snow > 2 ? null : rooms[view]?.[0], W, H, null, snow ? 230 : 34, roll);
      G.fillStyle = '#dfe8df'; G.font = '11px monospace'; G.fillText(`CAM ${view + 1}`, 10, 17); if (t % 1200 < 700) { G.beginPath(); G.arc(W - 40, 13, 3.4, 0, 7); G.fill(); G.fillText('REC', W - 32, 17); } G.fillText(`03:${two(Math.floor(clock / 60) % 60)}:${two(clock % 60)}`, W - 62, H - 9);
      mini.forEach((m, i) => { const here = i === at && i !== view && !(lost && n > 2); paint(m.g, m.i, i === view || lost && i === at ? null : rooms[i]?.[1], w, h, here ? ROOMS[i][1][Math.min(4, Math.floor(go))] : null, i === view ? 26 : lost && i === at ? 200 : 46, -1); m.g.fillStyle = '#dfe8df'; m.g.font = '9px monospace'; m.g.fillText(String(i + 1), 5, 11); });
    });
  }

  const PAL = { k: '#1d1a26', h: '#3a2f45', s: '#ffd9bd', e: '#241a26', r: '#e0364a', j: '#4a4766', l: '#6c6890', w: '#fbf6e8', b: '#7a4b3a', c: '#a8694f', p: '#f08a9b', q: '#d9657d', d: '#ffeec4', m: '#e8c98a', n: '#ff9fae' };
  const ART = {
    me: ['....kkkkkk....', '...khhhhhhk...', '..khhhhhhhhk..', '..khhhhhhhhk..', '..khhssshhsk..', '..khsesseshk..', '..khsesseshk..', '...kssnsssk...', '...kkssskkr...', '..kjjwrwjjkr..', '..kjlwrwljjk..', '..ksjwwwjjsk..', '...kjjjjjjk...', '...krrrrrrk...'],
    legs: [['....ksk.ksk...', '....kwk.kwk...'], ['...ksk...ksk..', '...kwk....kk..'], ['....ksksk.....', '....kkkwk.....']],
    back: ['....kkkkkk....', '...kbbbbbbk.n.', '..kbbcbbbbbknn', '..kbcbbbbbbkn.', '..kbbbbbbbbk..', '..kbbbbbbbbk..', '..kbbbbbbbbk..', '..kbbbbbbbbk..', '..kbbbbbbbbk..', '.kpbbbbbbbbpk.', '.kppbbbbbbppk.', '.ksppbbbbppsk.', '..kppppppppk..', '...kddddddk...', '..kdddmdddk...', '..kdddmddddk..', '..kkkkkkkkkk..'],
    front: ['....kkkkkk....', '...kbbbbbbk.n.', '..kbcbbbbbbknn', '..kbbbbbbbbkn.', '..kbssbssssk..', '..kbsessesbk..', '..kbsessesbk..', '..kbnsrrsnbk..', '..kbbssssbbk..', '.kppkdddddppk.', '.kpppdddddppk.', '.kspppdddppsk.', '..kppddddppk..', '...kddddddk...', '..kdddmdddk...', '..kdddmddddk..', '..kkkkkkkkkk..']
  };
  const put = (g, rows, x, y, flip) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (!PAL[c]) return; g.fillStyle = PAL[c]; g.fillRect(Math.round(x) + (flip ? r.length - 1 - i : i), Math.round(y) + j, 1, 1); }));
  function tune() {
    const k = S()?.kit?.(); if (!k) return { set() { }, die() { } }; const A = [76, 79, 84, 79, 77, 81, 84, 81, 76, 79, 83, 79, 74, 77, 79, 77], L = [48, 55, 53, 57, 48, 55, 43, 50], f = m => 440 * 2 ** ((m - 69) / 12), out = k.ctx.createGain(); out.gain.value = 0.16; out.connect(k.master); let i = 0, on = false, at = 0;
    const note = (type, m, len, v, t) => { const o = k.ctx.createOscillator(), g = k.ctx.createGain(); o.type = type; o.frequency.value = f(m); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02); };
    every(40, () => { const t = k.ctx.currentTime; if (!on) { at = 0; return; } if (!at) at = t + 0.03; while (at < t + 0.09) { note('square', A[i % 16], 0.13, 0.4, at); if (i % 2 === 0) note('triangle', L[(i >> 1) % 8], 0.24, 0.9, at); i += 1; at += 0.152; } }); undo(() => { try { out.disconnect(); } catch { } });
    return { set(v) { on = v; }, die() { on = false; const o = k.ctx.createOscillator(), g = k.ctx.createGain(), t = k.ctx.currentTime; o.type = 'square'; o.frequency.setValueAtTime(660, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.62); g.gain.setValueAtTime(0.6, t); g.gain.linearRampToValueAtTime(0, t + 0.66); o.connect(g).connect(out); o.start(t); o.stop(t + 0.7); } };
  }
  function sneak() {
    const el = open('t-sneak', '她轉過去的時候，往門口走。', '<div class="t-lcd"><canvas class="t-pix" width="160" height="120"></canvas></div><button type="button" class="t-hold">按住走</button>'), c = el.querySelector('canvas'), g = c.getContext('2d'), line = el.querySelector('.t-line'), btn = el.querySelector('button'), music = tune();
    const room = sheet(160, 120, d => {
      d.fillStyle = '#f6d9c8'; d.fillRect(0, 0, 160, 62); d.fillStyle = '#eec3b4'; for (let i = 0; i < 160; i += 10) d.fillRect(i, 0, 1, 62); for (let j = 8; j < 62; j += 9) d.fillRect(0, j, 160, 1); d.fillStyle = '#9b6a66'; d.fillRect(0, 60, 160, 3); d.fillStyle = '#cfe3c4'; d.fillRect(0, 63, 160, 57); d.fillStyle = '#bcd6b2'; for (let y = 0; y < 5; y++) for (let x = 0; x < 14; x++) if ((x + y) % 2) d.fillRect(x * 12, 63 + y * 12, 12, 12);
      d.fillStyle = '#8a6d8e'; d.fillRect(18, 12, 30, 26); d.fillStyle = '#8fd0ea'; d.fillRect(20, 14, 26, 22); d.fillStyle = '#fff'; d.fillRect(24, 19, 9, 3); d.fillRect(35, 25, 8, 3); d.fillStyle = '#8a6d8e'; d.fillRect(32, 14, 2, 22);
      d.fillStyle = '#6f7f94'; d.fillRect(66, 40, 32, 24); d.fillStyle = '#e9f2f5'; d.fillRect(67, 41, 30, 20); d.fillStyle = '#b9d2dc'; d.fillRect(70, 43, 24, 5); d.fillStyle = '#6f7f94'; d.fillRect(80, 34, 3, 9); d.fillRect(80, 34, 7, 2);
      d.fillStyle = '#7d5b4a'; d.fillRect(0, 78, 24, 34); d.fillStyle = '#fff6e6'; d.fillRect(1, 80, 21, 10); d.fillStyle = '#f59fb0'; d.fillRect(1, 90, 21, 20); d.fillStyle = '#e07f94'; d.fillRect(1, 98, 21, 2);
      d.fillStyle = '#6b4238'; d.fillRect(138, 22, 20, 42); d.fillStyle = '#c98a5e'; d.fillRect(140, 24, 16, 40); d.fillStyle = '#ffe9a8'; d.fillRect(142, 44, 2, 3); d.fillStyle = '#5d9a62'; d.fillRect(112, 44, 14, 12); d.fillStyle = '#b5644c'; d.fillRect(114, 55, 10, 8);
    });
    let x = 24, on = false, eyes = false, warn = false, since = 0, over = false, t = 0, out = false, stiff = 0, sweat = 0;
    const turn = () => { if (over) return; if (eyes) { eyes = false; music.set(true); line.textContent = '她在倒水。'; later(rnd(1050, 2300), () => { if (over) return; warn = true; S()?.key(); later(480, turn); }); } else { warn = false; eyes = true; since = Date.now(); music.set(false); line.textContent = any(['「小蒔？」', '「妳有動嗎？」', '「伯母說想聽妳的聲音。」']); later(rnd(900, 1700), turn); } };
    W13Timed.kit.holder(btn, () => { on = true; }, () => { on = false; }); later(900, () => { if (!over) { music.set(true); line.textContent = '她在倒水。'; later(1500, () => { if (!over) { warn = true; S()?.key(); later(480, turn); } }); } });
    const caught = () => { over = true; music.die(); stiff = 1; btn.style.visibility = 'hidden'; line.textContent = ''; later(900, lose); };
    every(50, () => {
      t += 50; const move = on && !over; if (move) { x += 1.42; if (t % 200 === 0) S()?.key(); if (eyes && Date.now() - since > 170 * ease()) { caught(); } else if (x >= 141) { over = out = true; music.set(false); btn.style.visibility = 'hidden'; S()?.cut(); line.textContent = '門沒有鎖。一直都沒有。'; later(2300, win); } } if (t > 26000 && !over) caught();
      g.drawImage(room.c, 0, 0); if (out) { g.fillStyle = '#000'; g.fillRect(140, 24, 16, 40); }
      const by = 48 + (eyes || stiff ? 0 : Math.floor(t / 300) % 2); put(g, eyes || stiff ? ART.front : ART.back, 75, by); if (!eyes && !stiff) { g.fillStyle = '#7ec8ea'; g.fillRect(86, 43 + t / 50 % 4, 1, 3); } if (warn) { g.fillStyle = '#fff'; g.fillRect(90, 33, 9, 12); g.fillStyle = '#e0364a'; g.fillRect(94, 35, 2, 5); g.fillRect(94, 42, 2, 2); } if (stiff) { g.fillStyle = '#c4121f'; g.fillRect(80, by + 5, 1, 2); g.fillRect(83, by + 5, 1, 2); }
      if (!out) { const st = move ? 1 + Math.floor(t / 100) % 2 : 0; put(g, ART.me, x, 88 - (move && st === 1 ? 1 : 0), true); put(g, ART.legs[st], x, 102, true); if (eyes && !move) { sweat += 1; g.fillStyle = '#7ec8ea'; g.fillRect(Math.round(x) + 13, 88 + sweat % 12 / 3, 1, 2); } }
    });
  }
  W13Timed.add({ flee, round, sneak });
})();
