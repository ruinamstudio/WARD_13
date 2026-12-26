(function () {
  'use strict';
  // 眼、眼、嘴
  const AT = { akiba_mai: [0.35, 0.48, 0.645, 0.41, 0.52, 0.66], mizore: [0.345, 0.49, 0.65, 0.39, 0.52, 0.645], yura: [0.36, 0.45, 0.665, 0.415, 0.48, 0.71], roro: [0.33, 0.475, 0.67, 0.415, 0.54, 0.665], zetsu: [0.33, 0.475, 0.66, 0.42, 0.52, 0.655], ekuro: [0.345, 0.51, 0.66, 0.375, 0.575, 0.65], mahiru: [0.36, 0.365, 0.625, 0.505, 0.445, 0.63], sai: [0.37, 0.515, 0.625, 0.365, 0.56, 0.655], yoi: [0.4, 0.345, 0.62, 0.565, 0.39, 0.625], hina: [0.385, 0.45, 0.7, 0.45, 0.54, 0.65], rinbaku: [0.345, 0.485, 0.65, 0.405, 0.545, 0.65] };
  const OWN = { akiba_mai: 'close', mizore: 'slip', yura: 'grin', roro: 'broken', zetsu: 'gape', ekuro: 'wide', mahiru: 'swirl', sai: 'rows', yoi: 'melt', hina: 'swap', rinbaku: 'turned' }, KINDS = [...new Set(Object.values(OWN))], ONE = new Set(['yura', 'hina']);
  const N = 540, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), io = t => { t = cl(t); return t * t * (3 - 2 * t); }, near = (a, b, c, r) => Math.exp(-((a - c[0]) ** 2 + (b - c[1]) ** 2) / (r * r)), grow = (a, b, c, R, p, sx = 1, sy = 1) => { const x = (a - c[0]) / sx, y = (b - c[1]) / sy, r = Math.hypot(x, y); if (r >= R || !r) return null; const k = (r / R) ** (p - 1); return [c[0] + x * k, c[1] + y * k]; };
  const spin = (a, b, c, t) => { const x = a - c[0], y = b - c[1], q = Math.cos(t), s = Math.sin(t); return [c[0] + x * q - y * s, c[1] + x * s + y * q]; };
  // 座標：兩眼中間是 0，兩眼的距離是 1
  const MAP = {
    slip: (m, one, L, R) => (a, b) => { const x = io((0.56 - Math.abs(a - L[0] + 0.02)) / 0.22), y = b - L[1], u = 0.44 * x * (y < 0.2 ? io((y + 0.6) / 0.8) : io((1.15 - y) / 0.5)), v = near(a, b, [R[0] + 0.02, R[1] - 0.2], 0.5) * 0.2, w = near(a, b, [m[0] + 0.24, m[1] - 0.08], 0.34); return [a - 0.2 * w, b - u * (1 - w) + v + 0.08 * w]; },
    close: () => (a, b) => { const w = io((0.62 - Math.abs(b)) / 0.24), t = Math.abs(a), g = a < 0 ? -1 : 1, q = t < 0.5 ? t + 0.25 : t < 1.2 ? 0.75 + (t - 0.5) * 0.45 / 0.7 : t; return [g * (t + (q - t) * w), b + g * 0.05 * w * (t < 0.6 ? 1 : 0)]; },
    grin: m => (a, b) => { const x = a - m[0], y = b - m[1] + 0.3 * x * x, w = io(1.6 - Math.abs(y) / 0.3) * io((1.15 - Math.abs(x)) / 0.4); return [a - x * 0.76 * w, b + (0.3 * x * x) * w - y * 0.12 * w]; },
    bands: () => (a, b) => { const i = Math.floor((b + 1.4) / 0.21), o = [0.05, -0.28, 0.19, -0.09, 0.34, -0.2, 0.12, -0.36, 0.24, -0.06, 0.3, -0.16][((i % 12) + 12) % 12]; return [a + o, b + (i % 3 === 1 ? 0.16 : 0)]; },
    broken: () => (a, b) => [a, b],
    gape: m => (a, b) => grow(a, b, [m[0], m[1] + 0.16], 0.92, 1.95, 0.74, 1.2) || [a, b],
    wide: (m, one, L, R) => (a, b) => (a < 0 || one ? grow(a, b, L, 0.6, 1.9) : null) || (one ? null : grow(a, b, R, 0.6, 1.9)) || [a, b],
    swirl: m => (a, b) => { const c = [0, m[1] * 0.42], r = Math.hypot(a - c[0], b - c[1]); return spin(a, b, c, 3.7 * Math.exp(-((r / 0.62) ** 2))); },
    rows: () => (a, b) => { if (b < -0.92 || b > 0.62) return [a, b]; const i = Math.floor((b + 0.92) / 0.308), f = b + 0.92 - i * 0.308; return [a + [0.07, -0.05, 0.02, 0.09, -0.08][i], f - 0.16]; },
    melt: () => (a, b) => { const t = b + 0.42; if (t < 0) return [a, b]; const g = 1 + 1.5 * io((a + 0.9) / 1.6) + 0.35 * Math.sin(a * 9) + 0.2 * Math.sin(a * 23 + 1); return [a + 0.1 * Math.sin(b * 5) * io(t), -0.42 + t / g]; },
    swap: (m, one, L) => (a, b) => { const e = (c, p, q) => ((a - c[0]) / p) ** 2 + ((b - c[1]) / q) ** 2 < 1; return e(L, 0.42, 0.25) ? [m[0] + a - L[0], m[1] + b - L[1]] : e(m, 0.42, 0.25) ? [L[0] + a - m[0], L[1] + b - m[1]] : [a, b]; },
    turned: (m, one, L, R) => (a, b) => { for (const [c, p, q] of [[L, 0.36, 0.2], ...(one ? [] : [[R, 0.36, 0.2]]), [m, 0.36, 0.2]]) if (((a - c[0]) / p) ** 2 + ((b - c[1]) / q) ** 2 < 1) return [2 * c[0] - a, 2 * c[1] - b]; return [a, b]; }
  };
  // 檔案壞掉的樣子：馬賽克、雜訊、亂碼。先從眼睛開始讀不出來
  const GARBLE = String.fromCharCode(0x8b41,0x87c4,0x7e3a,0x7e67,0x8373,0x90a8,0x9a55,0x8700,0x87b3,0x9ae3,0x8b96,0x96b1,0x875f,0x5025,0x9b2e,0x964b,0x7aed,0x8822,0x7e5d,0x52b1,0x9a3e,0x95a8,0x8c41,0x6e98,0xff66,0x7e7b,0xfffd,0x25a1); const no = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  function broken(c, g, im, O, D, mouth) {
    const low = document.createElement('canvas'), q = low.getContext('2d'), src = document.createElement('canvas'), sg = src.getContext('2d'); src.width = src.height = N; sg.drawImage(im, 0, 0); let last = -1;
    return (k, j = 0) => {
      const beat = Math.floor(j * 0.75); if (beat === last && k >= 1) return c; last = beat; g.globalAlpha = 1; g.drawImage(src, 0, 0); if (k <= 0.02) return c;
      const Z = 18, n = N / Z; low.width = low.height = n; q.drawImage(src, 0, 0, n, n); const d = q.getImageData(0, 0, n, n).data;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = (x + 0.5) / n, v = (y + 0.5) / n, eye = Math.min(Math.hypot((u - O[0]) / 1.5, v - O[1]) / D, 9), lip = Math.hypot(u - mouth[0], v - mouth[1]) / D + 0.35, near = Math.min(eye, lip), h = no(x + beat * 0.37 * (no(y, 9) > 0.8), y); if (near > k * 0.78 * (0.55 + h * 0.9)) continue;
        const i = (y * n + x) * 4, X = x * Z, Y = y * Z, m = no(x, y + 40);
        if (m < 0.14 * k) { const w = no(y, x + beat) * n | 0, z = no(x + 7, y) * n | 0; g.drawImage(src, w * Z, z * Z, Z, Z, X, Y, Z, Z); continue; }
        const f = 0.8 + 0.4 * no(x * 3 + beat, y); g.fillStyle = `rgb(${d[i] * f | 0},${d[i + 1] * f | 0},${d[i + 2] * f | 0})`; g.fillRect(X, Y, Z, Z);
        if (m > 0.8) { g.fillStyle = m > 0.93 ? '#0b0d0c' : `rgba(${d[i] >> 1},${(d[i + 1] >> 1) + 40},${d[i + 2] >> 1},.9)`; g.fillRect(X, Y, Z, Z); g.fillStyle = '#c9e6cf'; g.font = `${Z - 3}px monospace`; g.fillText(GARBLE[no(x + beat * (no(x, y) > 0.7), y + 3) * GARBLE.length | 0], X + 1, Y + Z - 4); }
      }
      // 橫的撕開
      for (let t = 0; t < 7; t++) { if (no(t, 5) > k) continue; const y = no(t, beat >> 2) * N | 0, h = 4 + no(t, 77) * 26 | 0, dx = (no(t, (beat >> 1) + 30) - 0.5) * 150 * k; g.drawImage(c, 0, y, N, h, dx, y, N, h); }
      const eyeY = (O[1] - 0.045) * N | 0, H = 0.1 * N | 0; if (k > 0.6) { g.fillStyle = '#070908'; g.fillRect((O[0] - D * 0.86) * N, eyeY, D * 1.72 * N, H); g.fillStyle = '#bfe3c6'; g.font = `${H * 0.4 | 0}px monospace`; for (let l = 0; l < 2; l++) { let line = ''; for (let i = 0; i < 15; i++) line += GARBLE[no(i + (no(i, l) > 0.6 ? beat : 0), l * 5 + 1) * GARBLE.length | 0]; g.fillText(line, (O[0] - D * 0.82) * N, eyeY + H * (0.42 + l * 0.44), D * 1.64 * N); } }
      g.globalAlpha = 0.16 * k; g.fillStyle = '#000'; for (let y = beat % 3; y < N; y += 3) g.fillRect(0, y, N, 1); g.globalAlpha = 0.2 * k; for (let i = 0; i < 900; i++) { g.fillStyle = no(i, beat) > 0.5 ? '#dfe' : '#010'; g.fillRect(no(i, beat + 1) * N | 0, no(i, beat + 2) * N | 0, 5, 1); } g.globalAlpha = 1; return c;
    };
  }
  const seen = new Map();
  function make(who, kind) {
    kind = kind || OWN[who] || 'slip'; const key = `${who}|${kind}`; if (seen.has(key)) return seen.get(key);
    const P = AT[who], o = { kind, ok: false }; seen.set(key, o); if (seen.size > 4) seen.delete(seen.keys().next().value);
    o.ready = new Promise(done => { const i = new Image(); i.onerror = () => done(null); i.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'brightness(1.25) contrast(1.08) saturate(.55)'; g.drawImage(i, 0, 0, N, N); g.filter = 'none'; let d; try { d = new Uint32Array(g.getImageData(0, 0, N, N).data.buffer); } catch { done(null); return; }
      const O = [(P[0] + P[2]) / 2, (P[1] + P[3]) / 2], D = Math.hypot(P[2] - P[0], P[3] - P[1]), t = Math.atan2(P[3] - P[1], P[2] - P[0]), q = Math.cos(t), s = Math.sin(t), loc = (x, y) => [((x - O[0]) * q + (y - O[1]) * s) / D, (-(x - O[0]) * s + (y - O[1]) * q) / D], f = MAP[kind](loc(P[4], P[5]), ONE.has(who), loc(P[0], P[1]), loc(P[2], P[3])), X = new Float32Array(N * N), Y = new Float32Array(N * N);
      for (let y = 0, n = 0; y < N; y++) for (let x = 0; x < N; x++, n++) { const [a, b] = loc(x / N, y / N), [u, v] = f(a, b); X[n] = ((u - a) * q - (v - b) * s) * D * N; Y[n] = ((u - a) * s + (v - b) * q) * D * N; }
      const im = g.createImageData(N, N), out = new Uint32Array(im.data.buffer), M = N - 1; Object.assign(o, { ok: true, O, D, t, c,
        bend(k, j = 0) { for (let y = 0, n = 0; y < N; y++) { const w = j ? Math.sin(y * 0.09 + j) * 1.6 : 0; for (let x = 0; x < N; x++, n++) { let u = x + X[n] * k + w | 0, v = y + Y[n] * k | 0; u = u < 0 ? 0 : u > M ? M : u; v = v < 0 ? 0 : v > M ? M : v; out[n] = d[v * N + u]; } } g.putImageData(im, 0, 0); return c; } }); if (kind === 'broken') { const e = document.createElement('canvas'); e.width = e.height = N; e.getContext('2d').drawImage(c, 0, 0); o.bend = broken(c, g, e, O, D, [P[4], P[5]]); } done(o);
    }; i.src = `assets/full/${who}_calm.webp`; }); return o;
  }
  // 一開始還是好好的。看著看著，就不是了
  function draw(x, W, H, o, { zoom = 1.12, dx = 0, dy = 0, turn = 0, ghost = 0, dim = 1, age = 900, still = false }) {
    const k = still ? 1 : io((age - 60) / 460) * (1 + 0.1 * Math.sin(Math.max(0, age - 520) / 38) * Math.exp(-Math.max(0, age - 520) / 500)) + Math.max(0, age - 520) / 5200, c = o.bend(k, age / 90), z = Math.min(W * 0.4, H * 0.42) * zoom / o.D, cover = Math.max(z, W * 0.56 / Math.min(o.O[0], 1 - o.O[0]), H * 0.56 / Math.min(o.O[1] + 0.06, 0.94 - o.O[1])), put = (a, al) => { x.save(); x.globalAlpha = al; x.translate(W / 2 + dx + a, H * 0.46 + dy); x.rotate(turn - o.t * 0.55); x.drawImage(c, -o.O[0] * cover, -o.O[1] * cover, cover, cover); x.restore(); };
    x.imageSmoothingEnabled = true; put(0, dim); if (ghost > 3) { x.globalCompositeOperation = 'screen'; put(ghost, 0.3); x.globalCompositeOperation = 'source-over'; }
    x.globalCompositeOperation = 'multiply'; const g = x.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.16, W / 2, H * 0.5, Math.max(W, H) * 0.62); g.addColorStop(0, '#d8cdcb'); g.addColorStop(0.55, '#75666d'); g.addColorStop(1, '#040205'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
  }
  window.W13Bend = { hold: new Set(), make, draw, own: OWN, kinds: KINDS };
})();
