(function () {
  'use strict';
  const AT = { akiba_mai: [0.43, 0.43, 0.46, 0.37, 0.56], ekuro: [0.5, 0.37, 0.58, 0.33, 0.43], hina: [0.505, 0.27, 0.36, 0.24, 0.33], mahiru: [0.5, 0.48, 0.86, 0.41, 0.62], mizore: [0.51, 0.43, 0.62, 0.39, 0.53], rinbaku: [0.51, 0.34, 0.48, 0.28, 0.41], roro: [0.49, 0.42, 0.7, 0.34, 0.49], sai: [0.53, 0.37, 0.6, 0.33, 0.49], yoi: [0.48, 0.39, 0.54, 0.31, 0.48], yura: [0.5, 0.38, 0.66, 0.28, 0.45], zetsu: [0.51, 0.36, 0.52, 0.3, 0.42] };
  const SOFT = new Set(['ekuro', 'mizore', 'rinbaku', 'sai', 'yoi']);
  // 眼睛在哪裡：左右、上下、多大
  const EYE = { ekuro: [[0.345, 0.345, 0.085], [0.67, 0.295, 0.085]], mahiru: [[0.24, 0.415, 0.135], [0.77, 0.415, 0.135]], mizore: [[0.365, 0.39, 0.085], [0.665, 0.4, 0.085]], rinbaku: [[0.37, 0.285, 0.075], [0.66, 0.285, 0.075]], roro: [[0.5, 0.35, 0.17]], sai: [[0.335, 0.325, 0.078], [0.66, 0.325, 0.078]], yoi: [[0.39, 0.31, 0.085], [0.68, 0.375, 0.08]], yura: [[0.7, 0.28, 0.095], [0.36, 0.3, 0.09]], zetsu: [[0.355, 0.305, 0.075], [0.625, 0.275, 0.075]] };
  // 壞掉以後，洞在哪裡
  const HOLE = { akiba_mai: [[0.34, 0.5, 0.13], [0.64, 0.42, 0.15]], ekuro: [[0.33, 0.52, 0.12], [0.68, 0.38, 0.13]], hina: [[0.39, 0.46, 0.17]], mahiru: [[0.35, 0.38, 0.12], [0.65, 0.52, 0.13]], mizore: [[0.35, 0.5, 0.14], [0.66, 0.4, 0.15]], rinbaku: [[0.32, 0.48, 0.13], [0.67, 0.37, 0.15]], roro: [[0.34, 0.48, 0.13], [0.68, 0.4, 0.13]], sai: [[0.37, 0.52, 0.1], [0.66, 0.37, 0.12]], yoi: [[0.38, 0.35, 0.13], [0.62, 0.55, 0.15]], yura: [[0.36, 0.42, 0.17]], zetsu: [[0.34, 0.52, 0.12], [0.66, 0.48, 0.13]] };
  const NEED = new Set(['burst', 'snap']), JAW = new Set(['crawl', 'stretch']);
  const LAST = { lunge: 1190, late: 2000, crawl: 1900, stare: 2750, stretch: 2300, many: 1850, burst: 2800, spill: 1500, snap: 2450, fingers: 2950 }, KINDS = Object.keys(LAST), baked = new Map();
  const S = () => window.W13Sound, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, any = a => a[Math.floor(Math.random() * a.length)], cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = t => 1 - (1 - cl(t)) ** 4, mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), pad = [mk(8, 8), mk(8, 8)];

  function bake(who, im) {
    if (baked.has(who)) { const o = baked.get(who); if (pad[0].width !== o.w || pad[0].height !== o.h * 2) pad.forEach(q => { q.width = o.w; q.height = o.h * 2; }); return o; }
    const lit = { ekuro: 1.75, mahiru: 1.35, roro: 1.15 }[who] || 0.86, w = 620, h = Math.round(w * im.naturalHeight / im.naturalWidth), [cx, cy, fw, ey, my] = AT[who], c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
    const r = mk(w, h), g = mk(w, h), rx = r.getContext('2d'), gx = g.getContext('2d');
    try {
      const d = x.getImageData(0, 0, w, h), p = d.data, a = rx.createImageData(w, h), b = gx.createImageData(w, h);
      for (let j = 0, i = 0; j < h; j++) {
        const v = j / h, under = 0.52 + 0.62 * cl((v - ey + 0.1) / (my - ey + 0.16)) - 0.5 * cl((v - my - 0.14) / 0.3);
        for (let k = 0; k < w; k++, i += 4) {
          const u = k / w, R = p[i], G = p[i + 1], B = p[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat = mx ? (mx - mn) / mx : 0, red = R === mx && sat > 0.5 ? 1 : 0, L = (R * 0.3 + G * 0.55 + B * 0.15) / 255;
          const dist = Math.hypot((u - cx) / (fw * 0.78), (v - cy) / (fw * 0.72)), fall = 1 - cl((dist - 0.62) / 0.75) ** 1.3, side = cl(Math.min(u, 1 - u) / 0.1) * cl(v / 0.12), pit = SOFT.has(who) ? [-1, 1].reduce((q, z) => { const e = Math.hypot((u - cx - z * fw * 0.25) / (fw * 0.23), (v - ey) / (fw * 0.17)); return q * (1 - 0.55 * Math.exp(-(((e - 0.85) / 0.42) ** 2))); }, 1) : 1;
          let l = cl((L - 0.1) / 0.86) ** 1.75 * under * fall * side * pit * lit; l += (Math.random() - 0.5) * 0.085 * (0.3 + l);
          const keep = red ? 0.85 : 0.34, q = l * 255, n = 1 / (L * 255 + 1);
          const nr = q * (1 - keep) * 1.0 + R * n * q * keep, ng = q * (1 - keep) * 1.03 + G * n * q * keep, nb = q * (1 - keep) * 0.94 + B * n * q * keep;
          a.data[i] = nr * 1.06; a.data[i + 3] = 255; b.data[i + 1] = ng; b.data[i + 2] = nb; b.data[i + 3] = 255;
        }
      }
      rx.putImageData(a, 0, 0); gx.putImageData(b, 0, 0);
    } catch { rx.drawImage(c, 0, 0); gx.clearRect(0, 0, w, h); }
    const o = { r, g, w, h, cx, cy, fw, my, soft: SOFT.has(who), tr: pad[0], tg: pad[1] }; pad.forEach(q => { q.width = w; q.height = h * 2; }); baked.set(who, o); if (baked.size > 3) baked.delete(baked.keys().next().value); return o;
  }
  const ROWS = 56;
  const size = (W, H, f, o) => Math.max(Math.min(W * 1.04, H * 0.76) / (f.fw * f.w), o.small ? 0 : H * 0.98 / f.h);
  function draw(x, W, H, f, o) {
    const { zoom = 1, turn = 0, dx = 0, dy = 0, jaw = 0, cut = 0, ghost = 0, smear = 0, dim = 1, seed = 0 } = o, base = size(W, H, f, o);
    const step = f.h / ROWS, tall = f.tr.height; let my = 0, gape = 0;
    if (!o.same) for (const [im, to] of [[f.r, f.tr], [f.g, f.tg]]) {
      const c = to.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, f.w, tall); let y = 0; my = gape = 0;
      for (let i = 0; i < ROWS && y < tall; i++) { const v = (i + 0.5) / ROWS, pull = v > f.my - 0.03 ? jaw * Math.exp(-(((v - f.my - 0.05) / 0.09) ** 2)) * 3.2 : 0, dh = step * (1 + pull), n = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, rnd = n - Math.floor(n), off = cut && rnd > 0.72 ? (rnd - 0.86) * cut * 5 : Math.sin(i * 0.5 + seed) * cut * 0.05; if (v < f.my) my = y + dh; else if (v < f.my + 0.13) gape += dh; c.drawImage(im, 0, i * step, f.w, step, off, y, f.w, dh + 1); y += dh; }
      if (f.soft && jaw > 0.12) {
        const o2 = cl((jaw - 0.12) / 0.5), rw = f.fw * f.w * (0.12 + 0.07 * o2), rh = gape * 0.4 * o2 + 4, cx = f.cx * f.w, top = my - rh * 0.12, cy2 = top + rh; c.save(); c.translate(cx, cy2); c.scale(rw, rh); const g = c.createRadialGradient(0, 0, 0.5, 0, 0, 1.18); g.addColorStop(0, '#000'); g.addColorStop(0.72, '#000'); g.addColorStop(0.86, to === f.tr ? 'rgba(70,0,0,.8)' : 'rgba(0,4,4,.8)'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1.18, 0, 7); c.fill(); c.restore();
        c.fillStyle = to === f.tr ? '#8d0000' : '#007e62'; c.globalAlpha = 0.75 * o2; for (let k = -4; k <= 4; k++) { const u = k / 5.2, w = rw * 0.15, x0 = cx + u * rw * 0.92, y0 = cy2 - rh * Math.sqrt(1 - u * u) * 0.9, l = rh * (0.13 + 0.05 * Math.sin(k * 5.7)); c.beginPath(); c.moveTo(x0 - w / 2, y0); c.lineTo(x0 + w / 2, y0); c.quadraticCurveTo(x0 + w * 0.42, y0 + l, x0, y0 + l); c.quadraticCurveTo(x0 - w * 0.42, y0 + l, x0 - w / 2, y0); c.fill(); }
        c.globalAlpha = 0.35 * o2; c.fillRect(cx - rw * 0.31, cy2 - rh * 0.8, 1.6, rh * 1.5); c.fillRect(cx + rw * 0.2, cy2 - rh * 0.82, 1.1, rh * 1.2); c.globalAlpha = 1;
      }
    }
    x.save(); x.globalCompositeOperation = 'lighter';
    const copies = smear > 0.02 ? 4 : 1;
    for (let c = 0; c < copies; c++) {
      const s = base * zoom * (1 + c * smear * 0.16); x.globalAlpha = dim * (copies > 1 ? [0.55, 0.26, 0.16, 0.1][c] : 1);
      for (const [im, sign] of [[f.tr, -1], [f.tg, 1]]) { x.setTransform(1, 0, 0, 1, W / 2 + dx + sign * ghost, H * (H > W ? 0.45 : 0.4) + dy); x.rotate(turn); x.scale(s, s); x.drawImage(im, -f.cx * f.w, -f.cy * f.h); }
    }
    x.restore();
  }
  // 以下全部在臉的座標裡畫
  const art = {}, img = n => art[n] || (art[n] = new Promise(ok => { const i = new Image(); i.onload = () => { art[n].im = i; ok(i); }; i.onerror = () => ok(null); i.src = `arg/assets/img/flesh/${n}.webp`; })), got = n => { img(n); return art[n].im; };
  const rnd = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  function pit(x, a, b, R, k = 1) { x.save(); x.translate(a, b); const g = x.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 1.5); g.addColorStop(0, '#000'); g.addColorStop(0.6, '#040000'); g.addColorStop(0.72, 'rgba(66,6,8,.9)'); g.addColorStop(1, 'rgba(40,2,4,0)'); x.globalAlpha = k; x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.5, 0, 7); x.fill(); x.restore(); }
  function ball(x, im, a, b, R, lx = 0, ly = 0, turn = 0, big = 1.12, red = 0) {
    if (!im) return; x.save(); x.translate(a, b); x.beginPath(); x.arc(0, 0, R, 0, 7); x.save(); x.clip(); x.fillStyle = '#d8c9bd'; x.fillRect(-R, -R, R * 2, R * 2); x.translate(lx * R * 0.46, ly * R * 0.46); x.rotate(turn); const k = R / 284 * big; x.scale(k, k); x.drawImage(im, -360, -360); x.restore();
    if (red) { x.save(); x.clip(); x.globalAlpha = red; const v = x.createRadialGradient(0, 0, R * 0.32, 0, 0, R); v.addColorStop(0, 'rgba(120,0,0,0)'); v.addColorStop(1, '#8b0508'); x.fillStyle = v; x.fillRect(-R, -R, R * 2, R * 2); x.restore(); }
    const g = x.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.2, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(0.6, 'rgba(40,8,6,.12)'); g.addColorStop(1, 'rgba(12,0,0,.86)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R + 0.6, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(-R * 0.36, -R * 0.42, R * 0.13, R * 0.08, -0.7, 0, 7); x.fill(); x.restore();
  }
  function nerve(x, a, b, c, d, w, sway = 0) { x.save(); x.lineCap = 'round'; const mx = (a + c) / 2 + sway, my = (b + d) / 2; [['#1c0203', 1.3], ['#5e1012', 0.9], ['#a5463f', 0.22]].forEach(([col, k]) => { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(mx, my, c, d); x.stroke(); }); x.restore(); }
  function spray(x, a, b, R, t, n = 60) { if (t > 420) return; x.save(); x.lineCap = 'round'; const k = out(t / 300), fade = 1 - cl((t - 150) / 270); for (let i = 0; i < n; i++) { const th = rnd(i + a) * 6.2832, v = (1.5 + 11 * rnd(i + 50)) * R, d = v * k, l = v * 0.3 * (1.05 - k) + R * 0.12, w = R * (0.03 + 0.15 * rnd(i + 90) ** 3); x.globalAlpha = fade * (0.55 + 0.45 * rnd(i + 7)); x.strokeStyle = i % 3 ? '#5d0407' : '#9c1512'; x.lineWidth = w; x.beginPath(); x.moveTo(a + Math.cos(th) * d, b + Math.sin(th) * d * 0.85); x.lineTo(a + Math.cos(th) * (d + l), b + Math.sin(th) * (d + l) * 0.85); x.stroke(); } x.restore(); }
  function finger(x, im, a, b, R, up, i, side) { if (!im || up <= 0) return; const L = R * 2.9; x.save(); x.beginPath(); x.ellipse(a, b, R * 1.04, R * 0.96, 0, 0, 7); x.rect(a - R * 6, b, R * 12, R * 9); x.clip(); x.translate(a + (i - 1) * R * 0.5, b - R * 0.7); x.rotate(Math.PI / 2 - (i - 1) * 0.3 + side * 0.08); const k = L / 596; x.translate((up - 1) * L, 0); x.scale(k, k * 0.74); x.drawImage(im, -62, -372); x.restore(); }
  const twitch = (k, s) => [Math.cos(rnd(k * 7 + s) * 6.2832), Math.sin(rnd(k * 13 + s) * 6.2832)];
  // t：從頭開始；h：尖叫之後過了多久；j：真正的時間，停住的時候眼睛還是會抖
  const wrecks = new Map(), ruin = who => { if (wrecks.has(who)) return wrecks.get(who); const o = { ok: null }; o.ready = new Promise(done => { const i = new Image(); i.onload = () => { const n = 860, c = ['#ff0000', '#00ffff'].map(col => { const k = mk(n, n), y = k.getContext('2d'); y.drawImage(i, 0, 0, n, n); y.globalCompositeOperation = 'lighter'; y.globalAlpha = 0.45; y.drawImage(i, 0, 0, n, n); y.globalAlpha = 1; y.globalCompositeOperation = 'multiply'; y.fillStyle = col; y.fillRect(0, 0, n, n); return k; }); o.ok = c; done(o); }; i.onerror = () => done(null); i.src = `assets/full/${who}_near.webp`; }); wrecks.set(who, o); if (wrecks.size > 3) wrecks.delete(wrecks.keys().next().value); return o; };
  // 壞掉的近照：u, v 是要看的地方
  function wreck(x, W, H, who, { u = 0.5, v = 0.46, zoom = 1, dx = 0, dy = 0, turn = 0, ghost = 0, dim = 1 }) {
    const c = wrecks.get(who)?.ok; if (!c) return null; const q = Math.max(H * 1.12, Math.min(W * 1.05, H * 1.5)) * zoom; x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.globalAlpha = dim;
    c.forEach((im, i) => { x.save(); x.translate(W / 2 + dx + (i ? 1 : -1) * ghost, H / 2 + dy); x.rotate(turn); x.drawImage(im, -u * q, -v * q, q, q); x.restore(); }); x.restore(); return (a, b, r) => [W / 2 + dx + (a - u) * q, H / 2 + dy + (b - v) * q, r * q];
  }
  // 整張臉，切到第一個洞，再切到第二個洞
  function show(x, W, H, who, h, j, cuts) {
    const L = HOLE[who], sh = Math.floor(j / 40), at = cuts ? [0, 430, 860] : [0, 1e9, 1e9], n = h >= at[2] ? 2 : h >= at[1] ? 1 : 0, t = h - at[n], e = Math.exp(-t / 230), [u, v] = n ? L[(n - 1) % L.length] : [0.5, 0.46]; if (n && t < 45) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); return null; }
    return wreck(x, W, H, who, { u, v, zoom: [1.12, 2.1, 3.1][n] * (n ? 0.94 + 0.06 * out(t / 90) : 0.5 + 0.5 * out(t / 110)) + 0.16 * t / 1000, dx: Math.sin(sh * 5.1) * (6 + 26 * e), dy: Math.cos(sh * 3.3) * (5 + 20 * e), turn: Math.sin(sh * 2.7) * 0.05 * e + (n === 2 ? 0.09 : 0), ghost: 2 + 17 * e, dim: 1 });
  }
  const own = (x, f, W, H, o, who, fn) => { const s = size(W, H, f, o) * (o.zoom || 1); x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.translate(W / 2 + (o.dx || 0), H * (H > W ? 0.45 : 0.4) + (o.dy || 0)); x.rotate(o.turn || 0); x.scale(s, s); x.translate(-f.cx * f.w, -f.cy * f.h); (EYE[who] || []).map(([a, b, r]) => [a * f.w, b * f.h, r * f.w]).forEach(fn); x.restore(); };
  const eyeOf = who => got(who === 'akiba_mai' ? 'eye-off' : 'eye-' + who);
  // t：從頭開始；h：尖叫之後過了多久；j：真正的時間，停住的時候眼睛還是會抖
  function gore(x, W, H, f, o, kind, who, h, t, j, cuts) {
    if (kind === 'snap') { own(x, f, W, H, o, who, ([a, b, R], i) => { pit(x, a, b, R * 1.06, 0.9); if (h < 0) { const k = Math.floor(j / (t > 900 ? 52 : 130)) + i * 40, [u, v] = twitch(k, i + 1); ball(x, k % 5 === 0 ? got('eye-cloud') : eyeOf(who), a, b, R, u, v, 0, 1.18, 0.35); } else ball(x, eyeOf(who), a, b, R * (1.12 + 0.2 * out(h / 90)), 0, 0, 0, 1.12 + 0.75 * out(h / 700), 0.65); }); if (h < 0) { x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(0, 0, W, H); } return; }
    if (kind === 'fingers') {
      if (h > 210) { const im = got('eye'), k = Math.max(W, H) * 1.5 * (1 + 0.16 * out((h - 210) / 700)); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); if (im && h > 270) { x.drawImage(im, W / 2 - k * 0.5 + Math.sin(j / 21) * 5, H / 2 - k * 0.485, k, k); const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.62); g.addColorStop(0, 'rgba(60,0,0,.12)'); g.addColorStop(1, 'rgba(14,0,0,.94)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } return; }
      const p = cl(h / 210), L = HOLE[who], at = wreck(x, W, H, who, { u: 0.5 + (L[0][0] - 0.5) * p, v: 0.46 + (L[0][1] - 0.46) * p, zoom: 1.04 + 0.06 * t / 1750 + 5 * p * p, dim: 0.62 }); if (!at) return;
      L.forEach((q, s) => { const [a, b, R] = at(...q), im = got('finger'); x.save(); [1, 0, 2].forEach((i, n) => { const up = out((t - 260 - n * 330 - s * 170) / 800); finger(x, im, a, b, R * 0.95, up + (up > 0 ? 0.05 * Math.sin(j / 120 + i * 2 + s) : 0), i, s ? 1 : -1); }); x.beginPath(); x.ellipse(a, b, R * 1.06, R, 0, 0, 7); x.clip(); const g = x.createLinearGradient(0, b - R, 0, b + R * 0.35); g.addColorStop(0, '#000'); g.addColorStop(0.42, 'rgba(8,0,0,.96)'); g.addColorStop(1, 'rgba(20,0,0,0)'); x.fillStyle = g; x.fillRect(a - R * 1.2, b - R * 1.1, R * 2.4, R * 1.6); x.restore(); }); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, W, H); return;
    }
    if (h < 0) { if (kind !== 'burst') return; const p = cl(t / 1500); own(x, f, W, H, o, who, ([a, b, R], i) => { const g = 1 + 0.95 * p ** 1.7 + Math.sin(j / (34 - 16 * p) + i * 2) * 0.045 * p; pit(x, a, b, R * (1 + 0.42 * p)); ball(x, p > 0.6 ? got('eye-burst') : eyeOf(who), a + Math.sin(j / 23 + i) * R * 0.05 * p, b + R * 0.08 * p, R * g, Math.sin(j / 300 + i) * 0.35 * (1 - p), 0, 0, 1.12, 0.75 * p); }); return; }
    const at = show(x, W, H, who, h, j, cuts); if (!at) return;
    if (kind === 'burst' && h < 900) HOLE[who].forEach(q => { const [a, b, R] = at(...q); spray(x, a, b, R * 0.8, h); });
    if (kind === 'spill') HOLE[who].forEach((q, i, L) => { const [a, b, R0] = at(...q), R = R0 * 0.62, e = cl(h / 430) ** 2.1, side = L.length > 1 ? (i ? 1 : -1) : 0.35, px = a + side * R * 2.6 * e, py = b + R * 3.2 * e; nerve(x, a, b, px, py, R * (0.3 + 0.6 * e), side * R); ball(x, eyeOf(who), px, py, R * (1 + 3.9 * e), 0, 0, side * h / 420, 1.12, 0.4); });
  }
  function sub(sec = 1.1, from = 92) { const k = S()?.kit?.(); if (!k) return; const { ctx, env } = k, o = ctx.createOscillator(), t = ctx.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(27, t + sec); o.connect(env(1, 0.004, sec)); o.start(); o.stop(t + sec + 0.1); }
  const hit = () => { S()?.scream(); sub(); S()?.thud(); navigator.vibrate?.([90, 40, 220]); };

  const slam = (t, wild = 1) => { const p = out(t / 150), j = Math.exp(-t / 260) * wild, sh = Math.floor(t / 42); return { zoom: 0.5 + p * 0.62 - 0.06 * out((t - 150) / 500), turn: (Math.sin(sh * 2.7) * 0.05 * j) - 0.03, dx: Math.sin(sh * 5.1) * 26 * j, dy: Math.cos(sh * 3.3) * 20 * j, jaw: 0.15 + 0.75 * out((t - 90) / 420) + Math.sin(sh * 9) * 0.05, cut: 34 * j + (sh % 5 === 0 ? 10 : 0), ghost: 3 + 22 * j, smear: 1 - p, seed: sh }; };
  const near = (t, z = 1.2) => { const j = Math.exp(-t / 300), sh = Math.floor(t / 42); return { zoom: z * (0.55 + 0.45 * out(t / 120)) + 0.05 * t / 1000, turn: Math.sin(sh * 2.7) * 0.045 * j - 0.02, dx: Math.sin(sh * 5.1) * 24 * j, dy: Math.cos(sh * 3.3) * 18 * j, ghost: 2 + 16 * j, dim: 1, seed: sh }; };
  const AFTER = { after: 1 };
  const PLAY = {
    lunge: t => t < 60 ? null : t < 230 ? { zoom: 0.24, dim: 0.5, small: true, jaw: 0, seed: 1 } : t < 290 ? null : AFTER,
    late: t => t < 720 ? { zoom: 1, dim: 0.16 + 0.12 * cl(t / 700), jaw: 0, dx: Math.sin(t / 90) * 1.2 } : t < 790 ? null : AFTER,
    crawl: t => t < 1080 ? { zoom: 0.8, turn: Math.PI + Math.sin(Math.floor(t / 130) * 4.1) * 0.05, dy: -innerHeight * (0.95 - 0.8 * out(t / 900)) * 0.6, dim: 0.5, cut: Math.floor(t / 130) % 4 === 0 ? 12 : 0, seed: Math.floor(t / 130) } : t < 1150 ? null : slam(t - 1150, 1.3),
    stare: t => { const k = Math.floor(t / 440); if (k < 4) return t % 440 < 200 ? null : { zoom: [0.17, 0.3, 0.52, 0.8][k], dim: 0.42 + k * 0.12, small: k < 3, turn: [0, 0.04, -0.09, 0.2][k], jaw: k * 0.05, seed: k }; return t < 1830 ? null : AFTER; },
    stretch: t => { const p = cl(t / 2050); return t > 2050 ? null : { zoom: 0.62 + 0.3 * p, dim: 0.75 + 0.25 * p, jaw: 2.3 * p ** 2.4, turn: Math.sin(t / 420) * 0.02 + 0.1 * p ** 5, cut: Math.random() < 0.06 ? 18 : 2 * p, ghost: 1 + 9 * p ** 3, seed: Math.floor(t / 90) }; },
    many: t => t < 760 ? { many: true, dim: 0.7, seed: Math.floor(t / 90), t } : t < 830 ? null : AFTER,
    burst: t => t < 1500 ? { zoom: 0.96 + 0.1 * (t / 1500) ** 2, dim: 0.42 + 0.3 * t / 1500 } : AFTER,
spill: t => t < 60 ? null : t < 230 ? { zoom: 0.24, dim: 0.5, small: true } : t < 290 ? null : AFTER,
    snap: t => t < 1400 ? { zoom: 0.9, dim: 0.34 } : { ...near(t - 1400, 1.22), turn: 0, dx: 0, dy: 0, dim: 1 },
    fingers: () => AFTER
  };
  const CUE = {
    lunge: [[290, hit]], late: [[0, () => S()?.breath()], [790, hit]], crawl: [[0, () => { S()?.breath(); S()?.squelch(2); }], [1150, hit]],
    stare: [[200, () => S()?.thud()], [640, () => S()?.thud()], [1080, () => S()?.thud()], [1830, hit]], stretch: [[0, () => { sub(2.2, 58); S()?.hiss?.(2); }], [900, () => S()?.squelch(2)], [1500, () => S()?.crunch()], [2050, () => { S()?.cut?.(); S()?.thud(); }]], many: [[0, () => { S()?.flies?.(0.7); }], [830, hit]],
    burst: [[0, () => S()?.breath()], [1500, () => { hit(); S()?.squelch(3); S()?.crunch(); setTimeout(() => S()?.squelch(2), 520); setTimeout(() => S()?.squelch(1.5), 1050); }]], spill: [[290, () => { hit(); S()?.squelch(3); }]], snap: [[1400, hit]], fingers: [[0, () => S()?.breath()], [500, () => S()?.squelch(0.5)], [1750, () => { hit(); S()?.squelch(3); }]]
  };
  let before = ''; const pick = (want, who) => { const seen = window.W13Scares?.seen() || new Set(), can = KINDS.filter(k => k !== before && !(JAW.has(k) && JAW.has(before)) && (EYE[who] || !NEED.has(k))), left = can.filter(k => !seen.has('o:' + k)); return before = want && can.includes(want) && !seen.has('o:' + want) ? want : any(left.length ? left : can); };

  function run(who, want, host) {
    who = AT[who] ? who : 'akiba_mai'; const kind = pick(want, who), eyes = !JAW.has(kind), cuts = ['late', 'stare', 'burst'].includes(kind) || Math.random() < 0.4, peak = CUE[kind].at(-1)[0], wait = kind === 'stretch' || Math.random() < 0.35 ? 0 : kind === 'lunge' ? 80 + Math.random() * 420 : 150 + Math.random() ** 1.6 * 1700, last = LAST[kind] + wait, box = document.createElement('div'), cv = document.createElement('canvas'); box.className = `face-scare scare-${kind}`; box.setAttribute('aria-hidden', 'true'); box.append(cv); host.appendChild(box); window.W13Scares?.mark('o:' + kind);
    const gone = () => { if (!box.isConnected) return; box.remove(); host.classList.remove('shaken'); }, im = new Image(); im.src = portraitSrc(who, 'scare');
    (eyes ? Promise.race([Promise.all([im.decode(), ruin(who).ready, ...['spill', 'snap', 'burst'].includes(kind) ? [img(who === 'akiba_mai' ? 'eye-off' : 'eye-' + who), img(kind === 'burst' ? 'eye-burst' : 'eye-cloud')] : kind === 'fingers' ? [img('finger'), img('eye')] : []]), new Promise(ok => setTimeout(ok, 6000))]) : im.decode()).then(() => {
      if (!box.isConnected) return; const f = bake(who, im), k = Math.min(1, 1100 / Math.max(innerWidth, innerHeight)), W = cv.width = Math.round(innerWidth * k), H = cv.height = Math.round(innerHeight * k), x = cv.getContext('2d'); let cue = [...CUE[kind]], shown = null; S()?.dip?.(last + 1600 + Math.random() * 2600, 0.04); const start = performance.now();
      if (calm()) { if (eyes && wrecks.get(who)?.ok) wreck(x, W, H, who, { zoom: 1.12 }); else draw(x, W, H, f, { zoom: 1, jaw: 0.3 }); hit(); setTimeout(gone, last); return; }
      (function step(now) {
        if (!box.isConnected) return; const real = Math.max(0, now - start), t = !wait || real < peak - 1 ? real : Math.max(peak - 1, real - wait); while (cue.length && t >= cue[0][0]) { const [at, fn] = cue.shift(); fn(); if (at === CUE[kind].at(-1)[0]) host.classList.add('shaken'); }
        if (real > last) return; let o = PLAY[kind](t); const h = t - peak; if (o === AFTER && kind !== 'fingers' && !wrecks.get(who)?.ok) o = slam(h); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        if (o === AFTER) { gore(x, W, H, f, o, kind, who, h, t, real, cuts); shown = o; } else if (o?.many) { const n = W > H ? 5 : 3, m = W > H ? 3 : 5; for (let i = 0; i < n * m; i++) { if (i * 45 > o.t) break; const w = W / n, h = H / m; x.save(); x.beginPath(); x.rect((i % n) * w, Math.floor(i / n) * h, w, h); x.clip(); draw(x, W, H, f, { small: true, same: i > 0, zoom: 1.2 * Math.min(w, h * 0.8) / Math.min(W * 1.04, H * 0.76), dx: (i % n + 0.5) * w - W / 2, dy: (Math.floor(i / n) + 0.5) * h - H * (H > W ? 0.45 : 0.4), dim: o.dim, turn: Math.sin(i * 7.3) * 0.16, jaw: 0, cut: 3, seed: o.seed }); x.restore(); } } else if (o) { draw(x, W, H, f, { ...o, dx: (o.dx || 0) * k, dy: (o.dy || 0) * k, ghost: (o.ghost || 0) * k }); if (kind === 'burst' || kind === 'snap') gore(x, W, H, f, { ...o, dx: (o.dx || 0) * k, dy: (o.dy || 0) * k }, kind, who, h, t, real); shown = o; }
        requestAnimationFrame(step);
      })(start);
      setTimeout(() => { if (!box.isConnected || !shown) return; const g = mk(W >> 2, H >> 2), y = g.getContext('2d'); y.scale(0.25, 0.25); y.fillStyle = '#000'; y.fillRect(0, 0, W, H); if (shown === AFTER) wreck(y, W, H, who, { zoom: 1.12 }); else { draw(y, W, H, f, { ...shown, zoom: 1.02, dx: 0, dy: 0, cut: 0, ghost: 0, smear: 0 }); if (kind === 'snap') gore(y, W, H, f, { zoom: 1.02 }, kind, who, last - peak, last, last); } g.className = 'face-ghost'; g.setAttribute('aria-hidden', 'true'); host.appendChild(g); setTimeout(() => g.remove(), 2600); }, last - 60);
      setTimeout(gone, last);
    }).catch(() => box.remove());
    setTimeout(gone, last + 1500); return last + 120;
  }
  const warm = who => { if (!AT[who] || baked.has(who)) return; const im = new Image(); im.src = portraitSrc(who, 'scare'); ruin(who); ['eye-cloud', 'eye-burst', 'finger', 'eye', who === 'akiba_mai' ? 'eye-off' : 'eye-' + who].forEach(img); im.decode().then(() => (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => { if (!document.querySelector('.face-scare')) bake(who, im); }, { timeout: 4000 })).catch(() => {}); };
  const place = (img, who, size = 0.84) => { const [cx, cy, fw] = AT[who] || AT.akiba_mai, W = innerWidth, H = innerHeight, w = Math.max(Math.min(W * 1.02, H * size) / fw, H * 0.684); Object.assign(img.style, { width: `${w}px`, height: 'auto', left: `${W / 2 - cx * w}px`, top: `${H * (H > W ? 0.45 : 0.47) - cy * w * 1.462}px`, transform: 'none' }); };
  window.W13Face = { place, at: AT, warm, run, pick, kinds: KINDS, last: LAST, bake, draw, play: PLAY };
})();
