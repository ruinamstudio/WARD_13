(function () {
  'use strict';
  const AT = { akiba_mai: [0.43, 0.43, 0.46, 0.37, 0.56], ekuro: [0.5, 0.37, 0.58, 0.33, 0.43], hina: [0.505, 0.27, 0.36, 0.24, 0.33], mahiru: [0.5, 0.48, 0.86, 0.41, 0.62], mizore: [0.51, 0.43, 0.62, 0.39, 0.53], rinbaku: [0.51, 0.34, 0.48, 0.28, 0.41], roro: [0.49, 0.42, 0.7, 0.34, 0.49], sai: [0.53, 0.37, 0.6, 0.33, 0.49], yoi: [0.48, 0.39, 0.54, 0.31, 0.48], yura: [0.5, 0.38, 0.66, 0.28, 0.45], zetsu: [0.51, 0.36, 0.52, 0.3, 0.42] };
  const SOFT = new Set(['ekuro', 'mizore', 'rinbaku', 'sai', 'yoi']);
  const LAST = { lunge: 950, late: 1500, crawl: 1900, stare: 2350, stretch: 2300, many: 1500 }, KINDS = Object.keys(LAST), baked = new Map();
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
  function draw(x, W, H, f, o) {
    const { zoom = 1, turn = 0, dx = 0, dy = 0, jaw = 0, cut = 0, ghost = 0, smear = 0, dim = 1, seed = 0 } = o, base = Math.max(Math.min(W * 1.04, H * 0.76) / (f.fw * f.w), o.small ? 0 : H * 0.98 / f.h);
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
  function noiseUp(ms) { const k = S()?.kit?.(); if (!k) return; const { ctx, master, noise } = k, t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), d = ms / 1000; s.buffer = noise(d); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(4200, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55, t + d); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + d); }
  function sub(sec = 1.1, from = 92) { const k = S()?.kit?.(); if (!k) return; const { ctx, env } = k, o = ctx.createOscillator(), t = ctx.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(27, t + sec); o.connect(env(1, 0.004, sec)); o.start(); o.stop(t + sec + 0.1); }
  const hit = () => { S()?.scream(); sub(); S()?.thud(); navigator.vibrate?.([90, 40, 220]); };

  const slam = (t, wild = 1) => { const p = out(t / 150), j = Math.exp(-t / 260) * wild, sh = Math.floor(t / 42); return { zoom: 0.5 + p * 0.62 - 0.06 * out((t - 150) / 500), turn: (Math.sin(sh * 2.7) * 0.05 * j) - 0.03, dx: Math.sin(sh * 5.1) * 26 * j, dy: Math.cos(sh * 3.3) * 20 * j, jaw: 0.15 + 0.75 * out((t - 90) / 420) + Math.sin(sh * 9) * 0.05, cut: 34 * j + (sh % 5 === 0 ? 10 : 0), ghost: 3 + 22 * j, smear: 1 - p, seed: sh }; };
  const PLAY = {
    lunge: t => t < 60 ? null : t < 230 ? { zoom: 0.24, dim: 0.5, small: true, jaw: 0, seed: 1 } : t < 290 ? null : slam(t - 290),
    late: t => t < 720 ? { zoom: 1, dim: 0.16 + 0.12 * cl(t / 700), jaw: 0, dx: Math.sin(t / 90) * 1.2 } : t < 790 ? null : slam(t - 790, 1.2),
    crawl: t => t < 1080 ? { zoom: 0.8, turn: Math.PI + Math.sin(Math.floor(t / 130) * 4.1) * 0.05, dy: -innerHeight * (0.95 - 0.8 * out(t / 900)) * 0.6, dim: 0.5, cut: Math.floor(t / 130) % 4 === 0 ? 12 : 0, seed: Math.floor(t / 130) } : t < 1150 ? null : slam(t - 1150, 1.3),
    stare: t => { const k = Math.floor(t / 440); if (k < 4) return t % 440 < 200 ? null : { zoom: [0.17, 0.3, 0.52, 0.8][k], dim: 0.42 + k * 0.12, small: k < 3, turn: [0, 0.04, -0.09, 0.2][k], jaw: k * 0.05, seed: k }; return t < 1830 ? null : slam(t - 1830); },
    stretch: t => { const p = cl(t / 2050); return t > 2050 ? null : { zoom: 0.62 + 0.3 * p, dim: 0.75 + 0.25 * p, jaw: 2.3 * p ** 2.4, turn: Math.sin(t / 420) * 0.02 + 0.1 * p ** 5, cut: Math.random() < 0.06 ? 18 : 2 * p, ghost: 1 + 9 * p ** 3, seed: Math.floor(t / 90) }; },
    many: t => t < 760 ? { many: true, dim: 0.7, seed: Math.floor(t / 90), t } : t < 830 ? null : slam(t - 830)
  };
  const CUE = {
    lunge: [[60, () => noiseUp(230)], [290, hit]], late: [[0, () => S()?.breath()], [420, () => noiseUp(370)], [790, hit]], crawl: [[0, () => { S()?.breath(); S()?.squelch(2); }], [760, () => noiseUp(390)], [1150, hit]],
    stare: [[200, () => S()?.thud()], [640, () => S()?.thud()], [1080, () => S()?.thud()], [1520, () => noiseUp(310)], [1830, hit]], stretch: [[0, () => { sub(2.2, 58); S()?.hiss?.(2); }], [900, () => S()?.squelch(2)], [1500, () => S()?.crunch()], [2050, () => { S()?.cut?.(); S()?.thud(); }]], many: [[0, () => { S()?.flies?.(0.8); noiseUp(830); }], [830, hit]]
  };
  const pick = (want) => { const seen = window.W13Scares?.seen() || new Set(), left = KINDS.filter(k => !seen.has('o:' + k)); return want && !seen.has('o:' + want) ? want : any(left.length ? left : KINDS); };

  function run(who, want, host) {
    who = AT[who] ? who : 'akiba_mai'; const kind = pick(want), last = LAST[kind], box = document.createElement('div'), cv = document.createElement('canvas'); box.className = `face-scare scare-${kind}`; box.setAttribute('aria-hidden', 'true'); box.append(cv); host.appendChild(box); window.W13Scares?.mark('o:' + kind);
    const gone = () => { if (!box.isConnected) return; box.remove(); host.classList.remove('shaken'); }, im = new Image(); im.src = portraitSrc(who, 'scare');
    im.decode().then(() => {
      if (!box.isConnected) return; const f = bake(who, im), k = Math.min(1, 1100 / Math.max(innerWidth, innerHeight)), W = cv.width = Math.round(innerWidth * k), H = cv.height = Math.round(innerHeight * k), x = cv.getContext('2d'); let cue = [...CUE[kind]], shown = null; const start = performance.now();
      if (calm()) { draw(x, W, H, f, { zoom: 1, jaw: 0.3 }); hit(); setTimeout(gone, last); return; }
      (function step(now) {
        if (!box.isConnected) return; const t = Math.max(0, now - start); while (cue.length && t >= cue[0][0]) { const [at, fn] = cue.shift(); fn(); if (at === CUE[kind].at(-1)[0]) host.classList.add('shaken'); }
        if (t > last) return; const o = PLAY[kind](t); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        if (o?.many) { const n = W > H ? 5 : 3, m = W > H ? 3 : 5; for (let i = 0; i < n * m; i++) { if (i * 45 > o.t) break; const w = W / n, h = H / m; x.save(); x.beginPath(); x.rect((i % n) * w, Math.floor(i / n) * h, w, h); x.clip(); draw(x, W, H, f, { small: true, same: i > 0, zoom: 1.2 * Math.min(w, h * 0.8) / Math.min(W * 1.04, H * 0.76), dx: (i % n + 0.5) * w - W / 2, dy: (Math.floor(i / n) + 0.5) * h - H * (H > W ? 0.45 : 0.4), dim: o.dim, turn: Math.sin(i * 7.3) * 0.16, jaw: 0.1 + 0.5 * (o.t / 760) ** 2, cut: 3, seed: o.seed }); x.restore(); } } else if (o) { draw(x, W, H, f, { ...o, dx: (o.dx || 0) * k, dy: (o.dy || 0) * k, ghost: (o.ghost || 0) * k }); shown = o; }
        requestAnimationFrame(step);
      })(start);
      setTimeout(() => { if (!box.isConnected || !shown) return; const g = mk(W >> 2, H >> 2), y = g.getContext('2d'); y.scale(0.25, 0.25); y.fillStyle = '#000'; y.fillRect(0, 0, W, H); draw(y, W, H, f, { ...shown, zoom: 1.02, dx: 0, dy: 0, cut: 0, ghost: 0, smear: 0 }); g.className = 'face-ghost'; g.setAttribute('aria-hidden', 'true'); host.appendChild(g); setTimeout(() => g.remove(), 2600); }, last - 60);
      setTimeout(gone, last);
    }).catch(() => box.remove());
    setTimeout(gone, last + 1500); return last + 120;
  }
  const warm = who => { if (!AT[who] || baked.has(who)) return; const im = new Image(); im.src = portraitSrc(who, 'scare'); im.decode().then(() => (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => { if (!document.querySelector('.face-scare')) bake(who, im); }, { timeout: 4000 })).catch(() => {}); };
  const place = (img, who, size = 0.84) => { const [cx, cy, fw] = AT[who] || AT.akiba_mai, W = innerWidth, H = innerHeight, w = Math.max(Math.min(W * 1.02, H * size) / fw, H * 0.684); Object.assign(img.style, { width: `${w}px`, height: 'auto', left: `${W / 2 - cx * w}px`, top: `${H * (H > W ? 0.45 : 0.47) - cy * w * 1.462}px`, transform: 'none' }); };
  window.W13Face = { place, at: AT, warm, run, pick, kinds: KINDS, last: LAST, bake, draw, play: PLAY };
})();
