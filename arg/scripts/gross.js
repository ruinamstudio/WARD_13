(function () {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)], S = () => window.W13Sound, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const board = (el, cls, most = 1.5) => { const c = document.createElement('canvas'), k = Math.min(most, devicePixelRatio || 1); c.className = cls || 'goo'; c.width = innerWidth * k; c.height = innerHeight * k; const x = c.getContext('2d'); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; el.append(c); return x; };
  const hold = (K, el) => { const g = document.getElementById('gameplay-screen'), was = g.style.touchAction; g.style.touchAction = 'none'; const t = document.getElementById('text-container'), w2 = t?.style.touchAction; if (t) t.style.touchAction = 'none'; K.undo(() => { g.style.touchAction = was; if (t) t.style.touchAction = w2; }); };

  const TW = 128, TL = 900; let locks = null;
  function braid(dark) {
    const c = document.createElement('canvas'); c.width = TW; c.height = TL; const x = c.getContext('2d'), mid = TW / 2, B = Array.from({ length: 4 }, () => ({ o: rnd(-0.62, 0.62), end: rnd(0.8, 1), a: rnd(0, 6.28), k: rnd(5, 13) })); x.lineCap = 'round';
    const at = (b, f, u) => { const wide = (0.34 + 0.66 * Math.sin(Math.min(1, u * 1.7 + 0.18) * 1.57)) * (1 - u ** 2.6 * 0.72), own = (1 - u ** 0.7) * 0.62 + 0.07; return mid + mid * 0.86 * wide * (b.o * (1 - u * 0.45) + f.o * own + Math.sin(u * b.k + b.a) * 0.1 * u + Math.sin(u * f.k + f.a) * 0.035); };
    const one = (b, f, w, style, from = 0) => { x.strokeStyle = style; const n = 30, last = Math.floor(n * f.end); for (let q = 0; q < 3; q++) { x.lineWidth = w * [1, 0.8, 0.45][q]; x.beginPath(); const s = Math.floor(from * n + (last - from * n) * q / 3), e = Math.ceil(from * n + (last - from * n) * (q + 1) / 3); for (let i = s; i <= e; i++) { const u = i / n, px = at(b, f, u), py = u * TL; i === s ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); } };
    for (const b of B) one(b, { o: 0, k: 1, a: 0, end: b.end * 0.96 }, 26, 'rgba(0,0,0,.34)'), one(b, { o: 0, k: 1, a: 0, end: b.end * 0.97 }, 13, 'rgba(4,2,2,.8)');
    for (let i = 0; i < 170; i++) {
      const b = B[i % 4], loose2 = Math.random() < 0.08, f = { o: rnd(-1, 1) * (loose2 ? 1.5 : 1), k: rnd(3, loose2 ? 26 : 15), a: rnd(0, 6.28), end: b.end * rnd(0.72, 1) }, lit = Math.random() ** 2.4 * dark, g = x.createLinearGradient(0, 0, 0, TL), base = [15 + lit * 26, 9 + lit * 17, 9 + lit * 16], hot = rnd(0.13, 0.25), col = (k, a = 1) => `rgba(${base.map(v => Math.min(255, Math.round(v * k + (k > 1 ? (k - 1) * 11 * dark : 0)))).join()},${a})`;
      g.addColorStop(0, col(0.5)); g.addColorStop(hot - 0.07, col(0.9)); g.addColorStop(hot, col(2.1 + lit * 2.6)); g.addColorStop(hot + rnd(0.05, 0.1), col(1)); g.addColorStop(0.55, col(0.8)); g.addColorStop(0.55 + rnd(0.04, 0.12), col(1.5 + lit * 1.7)); g.addColorStop(0.86, col(0.9)); g.addColorStop(1, col(0.8, 0.5)); one(b, f, rnd(0.6, 1.7), g);
    }
    if (Math.random() < 0.55) { const b = any(B), u = rnd(0.42, 0.74), cx = at(b, { o: 0, k: 1, a: 0 }, u), cy = u * TL; for (let i = 0; i < 30; i++) { x.strokeStyle = `rgba(${Math.random() < 0.2 ? '82,60,56' : '12,7,7'},.85)`; x.lineWidth = rnd(0.7, 1.8); let qx = cx + rnd(-8, 8), qy = cy + rnd(-34, 20); x.beginPath(); x.moveTo(qx, qy); for (let k = 0; k < 5; k++) { const nx = cx + rnd(-13, 13), ny = qy + rnd(-13, 22); x.quadraticCurveTo(cx + rnd(-19, 19), qy + rnd(-10, 16), nx, ny); qx = nx; qy = ny; } x.stroke(); } }
    return c;
  }
  function hair(K, el, gap = {}) {
    locks = locks || [Array.from({ length: 5 }, () => braid(0.42)), Array.from({ length: 6 }, () => braid(1))];
    const x = board(el, 'locks', innerWidth > 1000 ? 0.72 : 1.25), W = innerWidth, H = innerHeight, N = Math.round(cl(W / 21, 17, 46)), fat = cl(W / 860, 0.66, 1.7), P = 12, g = { x: 0, y: 1 }, L = []; let mx = -999, my = -999, vx = 0, vy = 0, last = 0, tug = 0, up = 0, t0 = performance.now(), drip = [];
    for (let i = 0; i < N; i++) { const front = i > N * 0.42, root = ((i * 0.618034) % 1) * (W + 80) - 40, over = gap.side ? root < gap.right : true, line = cl((gap.top || H * 0.6) / H, 0.3, 0.7), long = Math.random() < 0.14, len = H * (over ? line * (long ? rnd(1.1, 1.45) : front ? rnd(0.45, 0.92) : rnd(0.6, 1.02)) : front ? rnd(0.4, 0.92) : rnd(0.55, 1)), wave = rnd(4, 22) * any([1, -1]), turn = rnd(0, 6.28); L.push({ pts: Array.from({ length: P }, () => ({ x: root, y: -30, ox: root, oy: -30 })), seg: len / (P - 1), root, wave, turn, late: rnd(0, 2.7), slow: rnd(2.2, 4), im: any(locks[front ? 1 : 0]), w: (over && long ? rnd(16, 30) : front ? rnd(34, 78) : rnd(54, 104)) * fat, m: any([1, -1]) }); }
    const move = e => { const now = performance.now(), dt = Math.max(8, now - last); if (now - last < 160) { vx = cl((e.clientX - mx) / dt * 16, -60, 60); vy = cl((e.clientY - my) / dt * 16, -60, 60); } mx = e.clientX; my = e.clientY; last = now; }, off = e => { if (e.pointerType !== 'mouse') { mx = my = -999; } };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true }); addEventListener('pointerup', off); K.undo(() => { removeEventListener('pointermove', move); removeEventListener('pointerdown', move); removeEventListener('pointerup', off); }); hold(K, el);
    let wind = 0; K.motion(g, () => { wind = rnd(-1, 1) > 0 ? 26 : -26; });
    const CUT = 22, spine = (p, u) => { const v = u * (P - 1), i = Math.min(P - 2, Math.floor(v)), t = v - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(P - 1, i + 2)], q = (k, l, m, n) => 0.5 * (2 * l + (m - k) * t + (2 * k - 5 * l + 4 * m - n) * t * t + (3 * l - k - 3 * m + n) * t * t * t); return [q(a.x, b.x, c.x, d.x), q(a.y, b.y, c.y, d.y)]; };
    let T = 0, was = t0;
    K.every(17, () => {
      const now0 = performance.now(), rounds = Math.round(cl((now0 - was) / 17, 1, 5)); was = now0; const fresh = performance.now() - last < 90, k0 = x.canvas.width / W; if (!fresh) { vx *= 0.8; vy *= 0.8; } wind *= 0.95; let caught = 0;
      for (let z = 0; z < rounds; z++) { T += 0.0172; for (const l of L) {
        const grow = cl((T - l.late) / l.slow, 0.02, 1) ** 1.5; l.grow = grow; const seg = l.seg * grow * (1 - up * 0.98), p = l.pts;
        for (let j = 1; j < P; j++) {
          const q = p[j], u = j / (P - 1), dx = q.x - mx, dy = q.y - my, d = Math.hypot(dx, dy); let ax = (g.x * 0.9 + wind * 0.05 + Math.sin(T * 0.9 + l.turn + u * 2) * 0.05 + (l.root + Math.sin(u * 4 + l.turn) * l.wave * u - q.x) * 0.0016) * (0.3 + u), ay = 0.62 * Math.max(0.25, g.y);
          if (d < 84 && mx > -900) { const k = 1 - d / 84; ax += vx * k * 0.2 + dx / (d || 1) * k * 0.55; ay += vy * k * 0.16; if (d < 32 && fresh && !z) { q.x += vx * 0.42; q.y += vy * 0.3; caught += 1; } }
          const nx = q.x + (q.x - q.ox) * 0.945 + ax, ny = q.y + (q.y - q.oy) * 0.945 + ay; q.ox = q.x; q.oy = q.y; q.x = nx; q.y = ny;
        }
        for (let r = 0; r < 4; r++) for (let j = 1; j < P; j++) { const a = p[j - 1], b = p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - seg) / d; if (j === 1) { b.x -= dx * k; b.y -= dy * k; } else { a.x += dx * k * 0.5; a.y += dy * k * 0.5; b.x -= dx * k * 0.5; b.y -= dy * k * 0.5; } }
        for (let j = 2; j < P; j++) { const a = p[j - 2], b = p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = seg * 1.72; if (d < min) { const k = (min - d) / d * 0.6; b.x += dx * k; b.y += dy * k; if (dy < 0) b.y += seg * 0.25; } }
        if (T > 3 && !up && Math.random() < 0.0018 && drip.length < 9) drip.push({ x: p[P - 1].x, y: p[P - 1].y, v: 0, r: rnd(1.6, 3.8) });
      } }
      if (caught > 9 && T - tug > 0.5) { tug = T; S()?.squelch(0.5); navigator.vibrate?.(8); }
      x.setTransform(k0, 0, 0, k0, 0, 0); x.clearRect(0, 0, W, H);
      for (const l of L) { let a = spine(l.pts, 0); const h = TL / CUT; for (let i = 0; i < CUT; i++) { const b = spine(l.pts, (i + 1) / CUT), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (a[1] < H && d > 0.05) { const an = Math.atan2(dy, dx) - Math.PI / 2, co = Math.cos(an) * k0, si = Math.sin(an) * k0; x.setTransform(co, si, -si, co, a[0] * k0, a[1] * k0); x.scale(l.m, 1); x.drawImage(l.im, 0, i * h, TW, h, -l.w / 2, 0, l.w, d + 2.2); } a = b; } }
      x.setTransform(k0, 0, 0, k0, 0, 0);
      drip = drip.filter(d => d.y < H + 20); for (const d of drip) { d.v += 0.12 * d.r * 0.4; d.y += d.v; x.fillStyle = 'rgba(34,15,14,.9)'; x.beginPath(); x.ellipse(d.x, d.y, d.r, d.r * (1.2 + d.v * 0.16), 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,240,235,.6)'; x.beginPath(); x.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.3, 0, 7); x.fill(); }
    });
    return { up: () => { const s0 = performance.now(); K.every(17, () => { up = cl((performance.now() - s0) / 520, 0, 1) ** 2; }); } };
  }

  function goo(el) {
    const L = window.W13Blood.liquid(el), x = board(el, 'goo'), ropes = []; el.prepend(x.canvas); el.prepend(L.canvas);
    return {
      L, top: x, splat: L.splat,
      smear(ax, ay, bx, by, w) { const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); if (d < 0.6) return; const nx = -dy / d, ny = dx / d; for (const o of [-0.42, -0.14, 0.2, 0.45]) if (Math.random() < 0.8) L.line(ax + nx * w * o, ay + ny * w * o, bx + nx * w * o, by + ny * w * o, Math.max(1.2, w * rnd(0.05, 0.13)), rnd(0.34, 0.5)); if (Math.random() < 0.04) L.drip(bx, by, rnd(1.8, 3.4), rnd(20, 100)); },
      string(a, b, w = 5, max = 190) { if (ropes.length < 26 && !ropes.some(q => (q.a === a && q.b === b) || (q.a === b && q.b === a))) ropes.push({ a, b, w, max: max * rnd(0.6, 1.1), t: 0 }); },
      draw(more) {
        x.clearRect(0, 0, L.W, L.H); L.begin();
        for (let i = ropes.length - 1; i >= 0; i--) { const q = ropes[i], dx = q.b.x - q.a.x, dy = q.b.y - q.a.y, d = Math.hypot(dx, dy); q.t += 1; if (d > q.max || q.t > 420) { ropes.splice(i, 1); if (d > q.max) { S()?.squelch(0.5); for (const z of [q.a, q.b]) L.put(z.x, Math.min(L.H - 3, z.y), rnd(2, 5), 0.8); } continue; } const w = q.w * (1 - d / q.max * 0.82) * 0.5, sag = Math.min(46, 900 / (d + 14)) + 5; let px = q.a.x, py = q.a.y; for (let j = 1; j <= 10; j++) { const u = j / 10, nx = q.a.x + dx * u, ny = q.a.y + dy * u + sag * 4 * u * (1 - u); L.line(px, py, nx, ny, Math.max(1, w * (0.6 + 0.9 * Math.abs(u - 0.5))), 0.6, L.d); px = nx; py = ny; } }
        more?.(x, L); L.draw();
      }
    };
  }
  function loose(K, el, kind, B, opt = {}) {
    const W = innerWidth, H = innerHeight, g = { x: 0, y: 1 }, sl = goo(el), eye = kind === 'eye'; let grab = null, touched = 0, tick = 0, quiet = 0, wet = 0, over = false; hold(K, el);
    const noise = (o, v) => { if (v < 1.6) return; if (eye) { if (tick - wet > 5) { wet = tick; S()?.squelch(cl(v / 8, 0.4, 2.4)); } } else { if (tick - quiet > 2) { quiet = tick; S()?.tooth?.(Math.min(1, v / 14)); } if (v > 6 && tick - wet > 9) { wet = tick; S()?.squelch(0.5); } } if (v > 3.2) sl.splat(o.x, Math.min(H - 5, o.y + o.r * 0.7), Math.min(eye ? 11 : 6, v * 0.6)); o.sq = Math.min(0.34, v / 34); };
    K.motion(g, () => { touched = tick; B.forEach(o => { o.free = true; o.vx += rnd(-9, 9); o.vy -= rnd(2, 12); }); });
    const add = o => {
      Object.assign(o, { vx: o.vx || 0, vy: o.vy || 0, a: o.a || 0, va: o.va || 0, sq: 0, m: eye ? 1 : any([1, -1]) }); o.r = o.z * (eye ? 0.96 : 0.62); if (o.ball) o.b = o.ball.c; const b = o.b; b.alt = ''; b.draggable = false; b.classList.add('loose');
      if (eye) o.nerve = Array.from({ length: 11 }, (_, i) => ({ x: o.x, y: o.y - i * 2, ox: o.x, oy: o.y - i * 2 }));
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); grab = { o, x: e.clientX, y: e.clientY }; o.free = true; touched = tick; if (eye) S()?.eye?.(); else S()?.squelch(0.6); o.sq = 0.2; try { b.setPointerCapture(e.pointerId); } catch { } });
      b.addEventListener('pointermove', e => { if (grab?.o !== o) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; sl.smear(o.x, o.y + o.r * 0.4, o.x + dx, o.y + dy + o.r * 0.4, o.r * (eye ? 1.1 : 0.9)); o.vx = dx * 0.9; o.vy = dy * 0.9; o.x += dx; o.y += dy; o.a += dx * 0.8; grab.x = e.clientX; grab.y = e.clientY; touched = tick; });
      ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => { grab = null; })); b.addEventListener('click', e => e.stopPropagation()); el.appendChild(b); B.includes(o) || B.push(o);
    };
    B.slice().forEach(add);
    const nerve = c => { for (const o of B) { if (!o.nerve) continue; const p = o.nerve, back = o.ball.back; p[0].x = o.x + back[0] * o.r * 0.92; p[0].y = o.y + back[1] * o.r * 0.92; for (let j = 1; j < p.length; j++) { const q = p[j], nx = q.x + (q.x - q.ox) * 0.93 + g.x * 0.4, ny = q.y + (q.y - q.oy) * 0.93 + g.y * 0.55; q.ox = q.x; q.oy = q.y; q.x = nx; q.y = Math.min(H - 5, ny); } const s = o.z * 0.24; for (let r = 0; r < 4; r++) for (let j = 1; j < p.length; j++) { const a = p[j - 1], b = p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - s) / d; if (j > 1) { a.x += dx * k * 0.5; a.y += dy * k * 0.5; b.x -= dx * k * 0.5; b.y -= dy * k * 0.5; } else { b.x -= dx * k; b.y -= dy * k; } }
      const line = (col, w, off = 0) => { c.strokeStyle = col; for (let j = 1; j < p.length; j++) { c.lineWidth = Math.max(0.6, w * (1 - j / p.length * 0.55)); c.beginPath(); c.moveTo(p[j - 1].x + off, p[j - 1].y + off * 0.4); c.lineTo(p[j].x + off, p[j].y + off * 0.4); c.stroke(); } }; const w = o.z * 0.3; line('#3b0508', w * 1.3); line('#a8463f', w); line('#d98d7c', w * 0.5, -w * 0.12); line('rgba(120,12,16,.9)', w * 0.16, w * 0.24); line('rgba(255,240,232,.55)', w * 0.1, -w * 0.26); const e = p.at(-1), z = p.at(-2), an = Math.atan2(e.y - z.y, e.x - z.x); for (const k of [-0.7, -0.2, 0.35, 0.8]) { c.strokeStyle = '#8d201f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(e.x, e.y); c.quadraticCurveTo(e.x + Math.cos(an + k) * 7, e.y + Math.sin(an + k) * 7, e.x + Math.cos(an + k * 1.7) * 13, e.y + Math.sin(an + k * 1.7) * 13); c.stroke(); } } };
    let was = performance.now(); K.every(17, () => {
      if (over) return; const now = performance.now(), rounds = Math.round(cl((now - was) / 17, 1, 6)); was = now; for (let z = 0; z < rounds; z++) { tick += 1;
      B.forEach((o, i) => {
        if (!o.free && tick < (o.wait || 0)) { o.y += 0.05; } else { if (!o.free) { o.free = true; sl.splat(o.x, o.y, 5); S()?.squelch(eye ? 2 : 0.6); o.out?.(sl); } if (grab?.o !== o) { o.vx += g.x * 0.9; o.vy += g.y * 0.9; o.x += o.vx; o.y += o.vy; o.a += eye ? o.vx * 57.3 / o.r : o.va; o.vx *= 0.99; } }
        const r = o.r; if (o.y > H - r) { noise(o, Math.abs(o.vy)); o.y = H - r; o.vy *= -(eye ? 0.46 : 0.36); if (Math.abs(o.vy) < 1.2) o.vy = 0; o.vx *= eye ? 0.975 : 0.86; if (!eye) o.va = o.vx * 1.6; if (Math.abs(o.vx) > 1.2) sl.smear(o.x - o.vx, H - 5, o.x, H - 5, r * 0.55); } if (o.y < r && o.vy < 0) { noise(o, Math.abs(o.vy)); o.y = r; o.vy *= -0.4; } if (o.x < r || o.x > W - r) { noise(o, Math.abs(o.vx)); o.x = cl(o.x, r, W - r); o.vx *= -0.45; }
        o.sq *= 0.82;
      });
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j]; if (!p.free || !q.free) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = (p.r + q.r) * 0.84; if (d >= m) continue; if (Math.random() < 0.05) sl.string(p, q, eye ? 8 : 5, eye ? 260 : 170); const nx = dx / d, ny = dy / d, push = (m - d) / 2; p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push; const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { if (!eye) { if (-v > 1.6 && tick - quiet > 2) { quiet = tick; S()?.tooth?.(Math.min(1, -v / 14)); } } else noise(p, -v * 0.6); p.vx += v * nx * 0.7; p.vy += v * ny * 0.7; q.vx -= v * nx * 0.7; q.vy -= v * ny * 0.7; } }
      }
      sl.draw(nerve);
      B.forEach(o => { let tx = 0, ty = 0, a = o.a; if (eye && o.y > H - o.r - 2 && Math.abs(o.vx) < 0.4 && grab?.o !== o) { const [mx, my] = K.at(), s = Math.atan2(my - o.y, mx - o.x); o.ball.look(Math.cos(s) * 0.8, Math.sin(s) * 0.6, 0.07); } if (o.ball) { o.ball.roll(o.x - (o.lx ?? o.x), (o.y - (o.ly ?? o.y)) * 0.6); o.lx = o.x; o.ly = o.y; o.ball.draw(); a = 0; } o.b.style.transform = `translate(${o.x - o.half + tx}px,${o.y - o.half + ty}px) scale(${1 + o.sq},${1 - o.sq}) rotate(${a}deg) scaleX(${o.m * (o.ball && !o.free ? 0.42 + 0.3 * Math.min(1, tick / (o.wait || 1)) ** 2 : o.pop = Math.min(1, (o.pop || (o.ball ? 0.72 : 1)) + 0.05))}) scaleY(${o.ball && !o.free ? 0.42 + 0.3 * Math.min(1, tick / (o.wait || 1)) ** 2 : o.pop})`; });
      const t = tick - touched; if (tick > 1300 || (tick > (opt.least || 380) && t > 200)) { over = true; el.classList.add('gone'); K.end(700); }
    });
    return { add, sl, touch: () => { touched = tick; } };
  }
  window.W13Gross = { hair, loose };
})();
