// 看到這裡的人：你剛剛是不是有一次，覺得只是自己看錯了？
(function () {
  'use strict';
  const PICTURES = [];
  const S = () => window.W13Sound, G = () => gameplayScreen;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none)');
  const any = list => list[Math.floor(Math.random() * list.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let token = 0, undo = [], busy = false, px = innerWidth * 0.6, py = innerHeight * 0.5, moved = 0;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; moved = Date.now(); }, { passive: true });
  addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; moved = Date.now(); }, { passive: true });
  addEventListener('keydown', e => { if (document.querySelector('.sc-tee')) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (document.querySelector('.sc-block') && (e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('.sc-block')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // 每一次的快慢都不一樣。背不起來的
  let tempo = 1, base = 0, from = 0; const now = () => from + (performance.now() - base) / tempo, clocks = new Set();
  const arm = o => { clearTimeout(o.id); o.id = setTimeout(() => { if (o.each) { if (o.my !== token) return; o.due = Math.max(o.due + o.each, now()); arm(o); o.fn(() => { clearTimeout(o.id); clocks.delete(o); }); } else { clocks.delete(o); if (o.my === token) o.fn(); } }, Math.max(0, (o.due - now()) * tempo)); };
  function rate(k) { from = now(); base = performance.now(); tempo = k; clocks.forEach(arm); tune(); }
  const HURRY = { crack: [0.2, 0.42], loading: [0.17, 0.34], zoomout: [0.2, 0.4], snow: [0.24, 0.55], fog: [0.24, 0.5], tape: [0.22, 0.5], camera: [0.24, 0.5], crowd: [0.22, 0.42], selfie: [0.3, 0.5], swarm: [0.35, 0.65], sewn: [0.35, 0.62], shadow: [0.22, 0.5], torch: [0.3, 0.6], teeth: [0.45, 0.8], dark: [0.24, 0.5], peek: [0.3, 0.7], hands: [0.4, 0.7], hers: [0.28, 0.55], numb: [0.45, 0.75], grab: [0.45, 0.8], fingers: [0.35, 0.65], under: [0.45, 0.8], neck: [0.4, 0.7], feet: [0.35, 0.6], inhale: [0.4, 0.7], slide: [0.35, 0.6], sink: [0.45, 0.75], hug: [0.45, 0.7], home: [0.5, 0.8], mold: [0.45, 0.75], veins: [0.5, 0.8], peel: [0.45, 0.75], bleed: [0.45, 0.75], stitch: [0.5, 0.85], record: [0.55, 0.85], price: [0.5, 0.8], blink: [0.5, 0.85] };
  const tuned = new WeakMap(), tune = () => document.getAnimations?.().forEach(a => { const el = a.effect?.target, r = 1 / tempo; if (!el || !(el.closest?.('.sc') || world().includes(el)) || (!tuned.has(a) && a.playbackRate !== 1) || tuned.get(a) === r) return; try { a.updatePlaybackRate(r); if (!tuned.has(a) && !el.closest('.sc')) undo.push(() => a.updatePlaybackRate(1)); tuned.set(a, r); } catch { } });
  function pace(id) { const h = HURRY[id]; if (h) rate(rnd(...h)); else { const was = pace.was || 1; let k; do k = any([rnd(0.8, 0.94), rnd(0.96, 1.08), rnd(1.1, 1.24)]); while (Math.abs(k - was) < 0.07); rate(pace.was = k); } const my = token, id2 = setInterval(() => { if (my !== token) clearInterval(id2); else tune(); }, 48); requestAnimationFrame(tune); }
  const later = (ms, fn) => { const o = { due: now() + ms, fn, my: token }; clocks.add(o); arm(o); };
  const every = (ms, fn) => { const my = token; if (ms >= 60) { const o = { due: now() + ms, each: ms, fn, my }; clocks.add(o); arm(o); return; } const id = setInterval(() => { if (my !== token) { clearInterval(id); return; } fn(() => clearInterval(id)); }, ms); undo.push(() => clearInterval(id)); };
  function layer(cls, html = '') { const el = document.createElement('div'); el.className = `sc ${cls}`; if (!cls.includes('sc-block')) el.setAttribute('aria-hidden', 'true'); el.innerHTML = html; el.addEventListener('click', e => { if (cls.includes('sc-block')) e.stopPropagation(); }); G().appendChild(el); return el; }
  let was = ''; const CREEP = ['veins', 'mold', 'bleed', 'sink', 'roll', 'lick', 'drop', 'peel', 'stitch', 'price', 'days', 'record', 'maggots', 'eggs', 'lens', 'gag', 'sort', 'tuck', 'numb', 'dents', 'blink', 'cluster']; let eased = 0, once = 0;
  function stop() { token++; if (CREEP.includes(was)) eased = Date.now(); was = ''; busy = false; tempo = 1; base = from = 0; clocks.forEach(o => clearTimeout(o.id)); clocks.clear(); undo.splice(0).forEach(fn => { try { fn(); } catch { } }); document.querySelectorAll('.sc').forEach(el => el.remove()); }
  const end = ms => later(ms, stop);
  const world = () => [document.getElementById('scene-bg'), document.getElementById('gameplay-stage'), document.querySelector('.ui-controls')].filter(Boolean);
  function move(frames, opt) { world().forEach(el => { const a = el.animate(frames, { fill: 'forwards', ...opt }); undo.push(() => a.cancel()); }); }
  const face = who => portraitSrc(who, 'wrong');
  const here = () => { const id = document.getElementById('character-stage')?.dataset.char; return CAST[id] && id !== 'rinbaku' ? id : 'akiba_mai'; };
  const cut = () => S()?.cut();
  const soon = who => { window.W13Face?.need?.(who); window.W13Face?.warm?.(who); };
  let due = 0; function encore(who) { const next = Math.random() < 0.6 ? who : any(Object.keys(EYES)); soon(next); clearTimeout(due); const from = Date.now(), at = from + rnd(3500, 9500); due = setTimeout(function go() { due = 0; if (Date.now() - from > 20000 || !G().classList.contains('active')) return; if (busy || document.hidden || !logOverlay.classList.contains('hidden') || document.querySelector('.sc,.interlude,.face-scare,.word-scare,.ping')) { due = setTimeout(go, 700); return; } busy = true; strike(next, { ms: rnd(420, 640), black: 300, again: false, force: true }); }, at - from); }
  const WAYS = ['front', 'left', 'right', 'below', 'above', 'hers', 'hers']; let way = '';
  function enter(el, c, set) {
    if (calm.matches || document.documentElement.classList.contains('soft-flash')) return; const im = document.getElementById('character-portrait-img'), st = document.getElementById('character-stage'), out = !im || !st || st.classList.contains('hidden') || st.classList.contains('behind-cg') || !EYES[st.dataset.char]; let k = set; if (!k) do k = any(WAYS); while (k === way || (k === 'hers' && out)); way = k; if (k === 'front') return;
    const go = (F, ms, easing = 'cubic-bezier(.3,0,.2,1)') => c.animate(F, { duration: ms, easing, fill: 'both' });
    if (k === 'left' || k === 'right') { const d = k === 'left' ? -1 : 1; go([{ transform: `translateX(${d * 105}%) rotate(${d * 24}deg)` }, { transform: `translateX(${d * -7}%) rotate(${d * -7}deg)`, offset: 0.55 }, { transform: 'none' }], 150); }
    else if (k === 'below') go([{ transform: 'translateY(105%) scale(1.3)' }, { transform: 'translateY(-6%) scale(1.12)', offset: 0.6 }, { transform: 'none' }], 150);
    else if (k === 'above') go([{ transform: 'translateY(-105%) rotate(180deg)' }, { transform: 'translateY(9%) rotate(186deg)', offset: 0.55 }, { transform: 'rotate(180deg)' }], 170);
    else { const r = im.getBoundingClientRect(), e = EYES[st.dataset.char], x = r.left + r.width * (e[0] + e[2]) / 2 - innerWidth / 2, y = r.top + r.height * (e[1] + e[3]) / 2 - innerHeight / 2, s = Math.max(0.12, r.width * 0.34 / Math.max(innerWidth, innerHeight)); el.style.background = 'none'; const m = 'radial-gradient(circle at 50% 50%,#000 38%,#0000 62%)'; c.style.maskImage = c.style.webkitMaskImage = m; im.style.visibility = 'hidden'; undo.push(() => { im.style.visibility = ''; }); go([{ transform: `translate(${x}px,${y}px) scale(${s})` }, { transform: `translate(${x * 0.8}px,${y * 0.8}px) scale(${s * 1.25})`, offset: 0.35 }, { transform: 'none' }], 175, 'cubic-bezier(.7,0,.9,.4)'); later(140, () => { el.style.background = ''; c.style.maskImage = c.style.webkitMaskImage = ''; }); }
  }
  function strike(who, { quiet = 0, ms = 380, black = 620, again = true, from: set = '', force = false } = {}) {
    if (!force && window.W13Pace?.leap && !W13Pace.leap()) { cut(); S()?.dip?.(1500, 0.02); layer('sc-near sc-block'); end(rnd(320, 900)); return; }
    quiet = quiet && rnd(0.25, 1) * quiet; cut(); if (quiet) S()?.dip?.(quiet + ms + black, 0.02);
    later(quiet, () => {
      const el = layer('sc-near sc-block'), f = window.W13Face.live(el, who), my = token; let t1 = 0; el.style.opacity = 0;
      const born = now(), go = () => {
        if (my !== token || t1) return; if (!f.ok) { if (now() - born < 2600) { later(120, go); return; } t1 = 1; el.remove(); end(200); return; } t1 = now(); el.style.opacity = 1; enter(el, f.c, set); const draw = () => { const q = now() - t1; f.put({ zoom: 0.72 + 0.7 * Math.min(1, q / 55) + q / 2200, shake: calm.matches ? 0 : Math.exp(-q / 260) + 0.12, turn: calm.matches ? 0 : 0.12 * Math.exp(-q / 180) }, f.plain ? q : 900 + q); }; draw(); every(17, draw);
        S()?.scream(); navigator.vibrate?.([90, 40, 220]); later(Math.max(ms, f.least || 0), () => { cut(); S()?.clack?.(); document.querySelectorAll('.sc').forEach(x => { if (x !== el) x.remove(); }); if (!f.plain && window.W13Pace?.trace?.()) window.W13Tint?.after(f.c); f.c.remove(); if (again === 'sure' || (again && Math.random() < 0.3 && window.W13Pace?.twice?.())) encore(who); end(black); });
      };
      Promise.resolve(f.ready).then(go, go); later(700, go);
    });
  }
  const MOUTH = { akiba_mai: [0.499, 0.253, -7], mizore: [0.503, 0.249, -8], yura: [0.499, 0.24, 5], roro: [0.505, 0.248, -5], zetsu: [0.505, 0.247, -5], ekuro: [0.512, 0.248, -12], mahiru: [0.497, 0.24, 15], sai: [0.514, 0.245, -15], yoi: [0.47, 0.234, 22], hina: [0.535, 0.243, 0], rinbaku: [0.505, 0.245, -7] };
  const EYES = { akiba_mai: [0.467, 0.213, 0.523, 0.196], mizore: [0.47, 0.212, 0.527, 0.194], yura: [0.476, 0.187, 0.535, 0.187], roro: [0.464, 0.206, 0.532, 0.192], zetsu: [0.467, 0.206, 0.532, 0.198], ekuro: [0.464, 0.216, 0.529, 0.191], mahiru: [0.48, 0.188, 0.535, 0.214], sai: [0.475, 0.215, 0.527, 0.187], yoi: [0.474, 0.178, 0.516, 0.222], hina: [0.511, 0.201, 0.56, 0.201], rinbaku: [0.466, 0.21, 0.529, 0.195] }, flesh = n => `arg/assets/img/flesh/${n}.webp`;
  function fuse(kind) { const im = document.getElementById('character-portrait-img'), st = document.getElementById('character-stage'), id = st?.dataset.char; if (!im || !EYES[id] || st.classList.contains('hidden') || im.src.includes('_corrupted') || $('character-stage')?.classList.contains('behind-cg')) return null; const p = document.createElement('img'), was = im.src; p.className = 'character-portrait-img fused'; p.alt = ''; p.src = portraitSrc(id, 'corrupted'); im.after(p); const sync = () => { im.style.transition = p.style.transition; im.style.opacity = p.isConnected ? 1 - Number(p.style.opacity || 1) : ''; }, eye = new MutationObserver(sync); eye.observe(p, { attributes: true, attributeFilter: ['style'] }); const drop = p.remove.bind(p); p.remove = () => { eye.disconnect(); drop(); im.style.transition = im.style.opacity = ''; }; const id2 = setInterval(() => { if (!p.isConnected) { clearInterval(id2); return; } if (im.src === was) return; p.remove(); clearInterval(id2); }, 120); undo.push(() => p.remove()); return p; }
  function motion(g, jolt) {
    const on = e => { const a = e.accelerationIncludingGravity; if (!a || a.x === null) return; const turn = (screen.orientation?.angle || 0) * Math.PI / 180, ios = /iP(hone|ad|od)/.test(navigator.userAgent) ? -1 : 1, x = -a.x * ios, y = a.y * ios; g.x = Math.max(-3, Math.min(3, (x * Math.cos(turn) - y * Math.sin(turn)) / 9.8)); g.y = Math.max(-3, Math.min(3, (x * Math.sin(turn) + y * Math.cos(turn)) / 9.8)); if (Math.hypot(a.x, a.y, a.z) > 15) jolt(); };
    addEventListener('devicemotion', on); undo.push(() => removeEventListener('devicemotion', on));
  }
  const peak = k => { const S0 = window.W13Sound, was = S0?.[k]; if (was) S0[k] = (...a) => { if (busy && tempo < 1) rate(1); return was(...a); }; }; ['scream', 'sting'].forEach(peak);
  const K = { now, undo: fn => undo.push(fn), every, later, end, motion, at: () => [px, py] };
  function typeInto(el, text, ms, done) { let i = 0; every(ms, off => { el.textContent = text.slice(0, ++i); if (i % 2) S()?.key(); if (i >= text.length) { off(); done?.(); } }); }
  function eraseFrom(el, ms, done) { every(ms, off => { el.textContent = el.textContent.slice(0, -1); if (Math.random() < 0.5) S()?.key(); if (!el.textContent) { off(); done?.(); } }); }

  function note(name, text, app = '訊息') { document.querySelector('.sc-note')?.remove(); const n = document.createElement('div'); n.className = 'sc sc-note'; n.innerHTML = `<i>${name.slice(0, 1)}</i><span><small>${app}<em>現在</em></small><b>${name}</b><br>${text}</span>`; G().appendChild(n); S()?.ping(); navigator.vibrate?.([40, 60, 40]); haunTitle(`(1) ${name}`); later(5200, () => n.remove()); return n; }
  const clock = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

  const SC = {
    picture(pic = any(PICTURES)) {
      if (!pic) return stop(); const src = `assets/scares/${pic.file}`, img = new Image(); img.src = src;
      img.decode().then(() => { if (pic.how === 'stay') { const el = layer('sc-photo stay', `<img src="${src}" alt="">`); later(60, () => el.classList.add('in')); end(8000); } else if (pic.how === 'tile') { const el = layer('sc-photo tile'); el.style.backgroundImage = `url(${src})`; S()?.clack(); S()?.thud(); end(1600); } else { layer('sc-photo', `<img src="${src}" alt="">`); S()?.thud(); end(420); } }).catch(stop);
    },
    blink() {
      const el = layer('sc-lids', '<i></i><i></i>'), img = document.getElementById('character-portrait-img');
      undo.push(() => { img.style.transform = ''; img.style.visibility = ''; });
      [0, 1700, 3000].forEach((at, i) => { later(at, () => el.classList.add('shut')); later(at + 260, () => { if (i < 2) { img.style.transform = `scale(${1.25 + i * 0.4})`; img.style.transformOrigin = '50% 26%'; } else img.style.visibility = 'hidden'; }); later(at + 380 + i * 260, () => el.classList.remove('shut')); });
      later(5200, () => S()?.breath()); end(7600);
    },
    hands() {
      const el = layer('sc-ball sc-hands'), L = window.W13Blood.liquid(el), FING = [[-30, -8, -0.85, 30, 9], [-17, -40, -0.2, 46, 8.6], [-1, -46, 0, 52, 9], [15, -42, 0.17, 47, 8.4], [28, -30, 0.42, 36, 7.4]], n = 9; let at = 0, off = 0;
      const print = (x, y, s, rot) => { const c = Math.cos(rot), q = Math.sin(rot), P = (a, b, r, h, z = 1) => L.put(x + (a * c - b * q) * s, y + (a * q + b * c) * s, r * s, h, z, true); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, w = 0.8 + 0.2 * Math.sin(a * 3 + s * 9); P(Math.cos(a) * 25 * w, 24 + Math.sin(a) * 25 * w, rnd(5, 10), rnd(0.3, 0.62)); } for (let i = 0; i < 9; i++) P(rnd(-17, 17), rnd(8, 40), rnd(3, 7), rnd(0.2, 0.45)); for (const [a, b, r, len, w] of FING) for (let k = 0; k < 3; k++) { const u = [0.2, 0.55, 0.93][k] * len, fx = a + Math.sin(r) * u, fy = b * 0.45 - Math.cos(r) * u; for (let m = 0; m < 4; m++) P(fx + rnd(-3, 3), fy + rnd(-6, 6), w * rnd(0.6, k === 2 ? 1.05 : 0.8), rnd(0.35, k === 2 ? 0.8 : 0.55)); } for (let i = 0; i < 4; i++) { const a = rnd(-24, 24); L.drip(x + (a * c - 44 * q) * s, y + (a * q + 44 * c) * s, rnd(1.8, 3.6) * Math.sqrt(s), rnd(40, 260), Math.floor(rnd(4, 60))); } };
      for (let i = 0; i < n; i++) { at += 900 * 0.74 ** i + 90; later(at, () => { const near = i / (n - 1); print(px + (1 - near) * rnd(-0.5, 0.5) * innerWidth, py + (1 - near) * rnd(-0.5, 0.5) * innerHeight, (0.95 + near * 0.75) * Math.min(1.3, Math.max(0.8, innerWidth / 1100)), rnd(-0.5, 0.5)); S()?.thud(); if (i > 4) S()?.squelch(1); navigator.vibrate?.(30); }); }
      every(20, () => { if (off) { L.p.globalCompositeOperation = 'copy'; L.p.drawImage(L.p.canvas, 0, 4 + off, L.W, L.H); off = Math.min(26, off + 0.7); } L.begin(); L.draw(); }); soon(here()); later(at + 1700, () => { S()?.squeak(); el.classList.add('gone'); }); later(at + 2900, () => strike(here(), { quiet: 500 }));
    },
    bug(kind = 'cicada') {
      const el = layer('sc-bugs'); let killed = 0; const list = [];
      const add = () => {
        const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = `bug ${kind}`;
        b.innerHTML = '<svg viewBox="-50 -60 100 120"><g class="legs"><path d="M-12-14L-34-30M-13 0L-40-2M-12 12L-34 32M12-14L34-30M13 0L40-2M12 12L34 32"/></g><path class="wing" d="M-4-18C-30 0-30 40-10 52C0 30 0 0-4-18M4-18C30 0 30 40 10 52C0 30 0 0 4-18"/><ellipse cy="8" rx="13" ry="28"/><ellipse cy="-26" rx="16" ry="11"/><circle cx="-14" cy="-32" r="5" class="eye"/><circle cx="14" cy="-32" r="5" class="eye"/></svg>';
        const o = { b, x: any([-20, innerWidth + 20]), y: rnd(0.15, 0.85) * innerHeight, a: 0, go: 0 }; o.a = Math.atan2(innerHeight / 2 - o.y, innerWidth / 2 - o.x); list.push(o); el.appendChild(b);
        b.addEventListener('pointerdown', e => { e.stopPropagation(); if (o.dead) return; o.dead = true; b.classList.add('smear'); S()?.crunch(); S()?.squelch(2); killed += 1; if (killed < 6) [500, 900].forEach(ms => later(ms, add)); });
        b.addEventListener('click', e => e.stopPropagation());
      };
      add(); if (kind === 'fly') { add(); add(); S()?.flies(6); }
      const my = token; let last = performance.now();
      (function step(now) {
        if (my !== token) return; const dt = Math.min(50, now - last) / 1000; last = now;
        list.forEach(o => { if (o.dead) return; o.go -= dt; if (o.go < -rnd(0.3, 1.4)) o.go = rnd(0.3, 1.1); const near = Math.hypot(o.x - px, o.y - py) < 110 && Date.now() - moved < 500; if (near) { o.a = Math.atan2(o.y - py, o.x - px); o.go = 0.4; } if (o.go > 0) { o.a += rnd(-2.4, 2.4) * dt; const v = (near ? 460 : kind === 'fly' ? 150 : 95) * dt; o.x += Math.cos(o.a) * v; o.y += Math.sin(o.a) * v; if (o.x < 20 || o.x > innerWidth - 20 || o.y < 20 || o.y > innerHeight - 20) o.a = Math.atan2(innerHeight / 2 - o.y, innerWidth / 2 - o.x) + rnd(-0.6, 0.6); } o.b.classList.toggle('walk', o.go > 0); o.b.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.a + Math.PI / 2}rad)`; });
        requestAnimationFrame(step);
      })(last);
      end(19000);
    },
    call(name = '未顯示號碼', sms = ['剛剛怎麼不說話', '我聽得到你的呼吸']) {
      const ico = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, PHONE = 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24 11.400 11.400 0 0 0 3.600.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z';
      const el = layer('sc-call sc-block', `<header><h2>${name}</h2><p class="state">來電</p></header><div class="call-row"><button type="button" class="no" aria-label="拒接">${ico(PHONE)}<small>拒接</small></button><button type="button" class="yes" aria-label="接聽">${ico(PHONE)}<small>接聽</small></button></div>`), state = el.querySelector('.state');
      cut(); let over = false; const ring = () => { if (over) return; S()?.ring(); navigator.vibrate?.([500, 250, 500]); later(2600, ring); }; ring();
      const after = lines => { el.remove(); lines.forEach((l, i) => later(1600 + i * 2600, () => note(name, l))); end(3400 + lines.length * 2600); };
      el.querySelector('.yes').onclick = () => { if (over) return; over = true; let s = 0; state.textContent = '00:00'; el.querySelector('.call-row').innerHTML = `<button type="button" class="no" aria-label="掛斷">${ico(PHONE)}<small>掛斷</small></button>`; every(1000, () => { s += 1; state.textContent = `00:${String(s).padStart(2, '0')}`; }); later(1300, () => S()?.breath()); later(4300, () => S()?.breath()); later(6900, () => S()?.squelch(1)); const hang = () => { state.textContent = '通話結束'; later(900, () => after(sms)); }; let done = false; const once = () => { if (!done) { done = true; hang(); } }; el.querySelector('.no').onclick = once; later(8600, once); };
      el.querySelector('.no').onclick = () => { if (over) return; over = true; after(['為什麼不接', ...sms.slice(-1)]); };
      later(16000, () => { if (!over) { over = true; after(['未接來電 (37)']); } });
    },
    frozen() {
      cut(); const el = layer('sc-frozen sc-block'); let n = 0;
      const ask = ['這個網頁沒有回應', '她沒有回應', '她三天沒有回應了', '你有聽見她在敲嗎？'];
      const box = () => { const d = document.createElement('div'); d.className = 'dead-box'; d.style.cssText = `--x:${n * 22}px;--y:${n * 26}px`; d.innerHTML = `<h3>${ask[n]}</h3><p>${n ? '' : '你可以等它恢復，或是離開。'}</p><button type="button">等待</button><button type="button">${n < 2 ? '離開' : '離不開'}</button>`; el.appendChild(d); d.querySelectorAll('button').forEach(b => { b.onclick = () => { n += 1; if (n < ask.length) { S()?.tap(); box(); if (n === 3) { knocks(); } } }; }); };
      let on = false; const knocks = () => { if (on) return; on = true; S()?.knock(); [1700, 2080, 2400, 2660].forEach((ms, i) => later(ms, () => { S()?.thud(); el.animate([{ transform: `translate(${i % 2 ? 5 : -5}px,${3 + i * 2}px)` }, { transform: 'none' }], 110); })); later(3000, () => { el.replaceChildren(); el.style.background = '#000'; strike(here(), { quiet: 750 }); }); }; soon(here());
      later(1600, box); later(11000, knocks);
    },
    rewrite(line = '她沒有說過這句話') {
      const ps = [...document.querySelectorAll('#current-text p')], p = ps[ps.length - 1]; if (!p) return stop();
      const html = p.innerHTML; undo.push(() => { p.innerHTML = html; p.classList.remove('retyped'); });
      p.textContent = p.textContent.slice(-60); p.classList.add('retyped');
      eraseFrom(p, 34, () => later(500, () => typeInto(p, line, 130, () => end(2300))));
    },
    dark() {
      cut(); const el = layer('sc-dark sc-block', '<p></p>'), p = el.firstChild;
      ['', '靠近一點。', '你看得到自己的臉嗎？', '後面那個呢？'].forEach((t, i) => later(i * 2300, () => { p.textContent = t; }));
      soon('akiba_mai'); later(8600, () => { p.textContent = ''; strike('akiba_mai', { quiet: 700 }); });
    },
    shadow() {
      const el = layer('sc-shadow', `<img src="${face('akiba_mai')}" alt="">`), img = el.firstChild; img.src = 'assets/full/akiba_mai_surface.webp'; window.W13Face.warm('akiba_mai'); let size = 0.1, t = 0; moved = Date.now();
      every(120, off => { t += 1; if (Date.now() - moved < 450) size = Math.max(0.1, size * 0.72); else size *= 1.035; img.style.setProperty('--s', size); if (size > 1.7) { off(); cut(); el.className = 'sc sc-near'; el.innerHTML = ''; const f = window.W13Face.live(el, 'akiba_mai'), t1 = now(); every(17, () => { const q = now() - t1; f.put({ zoom: 0.7 + 0.75 * Math.min(1, q / 50) + q / 2400, shake: Math.exp(-q / 300) + 0.12 }); }); S()?.scream(); navigator.vibrate?.([90, 40, 220]); later(620, () => { cut(); el.className = 'sc sc-dark'; el.innerHTML = '<p>你剛剛沒有動。</p>'; end(2600); }); } else if (t > 230) { off(); stop(); } });
    },
    drop() {
      const words = document.createTreeWalker(document.getElementById('current-text'), NodeFilter.SHOW_TEXT), el = layer('sc-drop'), range = document.createRange(); let n = 0;
      while (words.nextNode() && n < 170) { const node = words.currentNode; for (let i = 0; i < node.data.length && n < 170; i++) { if (!node.data[i].trim()) continue; range.setStart(node, i); range.setEnd(node, i + 1); const r = range.getBoundingClientRect(); if (!r.width || r.bottom < 0) continue; n++; const c = document.createElement('b'); c.textContent = node.data[i]; c.style.cssText = `left:${r.left}px;top:${r.top}px;font-size:${r.width}px`; el.appendChild(c); c.animate([{ transform: 'none' }, { transform: `translate(${rnd(-30, 30)}px,${innerHeight - r.top - rnd(16, 70)}px) rotate(${rnd(-200, 200)}deg)` }], { duration: rnd(500, 1000), delay: rnd(300, 2600), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }); } }
      const text = document.getElementById('current-text'), ui = document.querySelector('.ui-controls'); text.style.visibility = 'hidden'; undo.push(() => { text.style.visibility = ''; });
      const a = ui?.animate([{ transform: 'none' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(7deg)' }], { duration: 900, delay: 2800, fill: 'forwards' }); undo.push(() => a?.cancel()); if (ui) ui.style.transformOrigin = '0 0';
      for (let i = 0; i < 5; i++) later(700 + i * 480, () => S()?.tooth(0.6 + i * 0.1)); end(6200);
    },
    pull() {
      const el = layer('sc-under', `<img src="${face('akiba_mai')}" alt=""><p>下面還有人。</p>`);
      move([{ transform: 'none' }, { transform: 'translateY(-9vh)', offset: 0.3 }, { transform: 'translateY(-8vh)', offset: 0.45 }, { transform: 'translateY(-56vh)' }], { duration: 3200, easing: 'ease-in-out' });
      window.W13Hers?.dress(); S()?.drag(); later(1500, () => S()?.drag()); later(4700, () => { move([{ transform: 'translateY(-56vh)' }, { transform: 'none' }], { duration: 90 }); S()?.thud(); el.remove(); }); end(5200);
    },
    flip() { cut(); move([{ transform: 'rotate(180deg)' }, { transform: 'rotate(180deg)' }], { duration: 10 }); end(3400); },
    split() {
      const stage = document.getElementById('gameplay-stage'), el = layer('sc-split', '<p>裡面是空的。</p>');
      ['l', 'r'].forEach(k => { const half = document.createElement('div'); half.className = `half ${k}`; half.append(document.getElementById('scene-bg').cloneNode(true), stage.cloneNode(true)); el.appendChild(half); });
      S()?.snip(); later(700, () => { el.classList.add('open'); S()?.tear(); }); later(3700, () => el.classList.remove('open')); [3900, 4300, 4700].forEach(ms => later(ms, () => S()?.staple())); end(5300);
    },
    hair() {
      const el = layer('sc-hair', ''), h = window.W13Gross.hair(K, el, room());
      later(5600, () => S()?.breath()); later(9400, () => { h.up(); S()?.rub(1.4, 1); }); end(10300);
    },
    hug() { const el = layer('sc-hug', '<i></i><p>乖。</p>'); S()?.heartbeat(700); later(60, () => el.classList.add('in')); later(5200, () => S()?.heartbeat(1700)); later(8200, () => el.classList.remove('in')); later(8300, () => S()?.heartbeat(0)); end(9400); },
    sink() {
      const mine = $('character-stage')?.dataset.char === 'yoi' || /^end_yoi/.test(gameState.currentNode), el = layer('sc-ball'), L = window.W13Blood.liquid(el, mine ? { thin: [0.36, 0.17, 0.56], thick: [0.07, 0.02, 0.14] } : {}), t0 = now(); for (let i = 0; i < 26; i++) L.drip(rnd(0, L.W), -10, rnd(2.5, 7), rnd(0.2, 1) * L.H, i * 7);
      every(20, () => { const t = now() - t0, k = t < 7400 ? 1 - (1 - Math.min(1, t / 7400)) ** 1.6 : Math.max(0, 1 - ((t - 8000) / 1200) ** 2), top = L.H * (1.06 - 1.04 * (t < 8000 ? k : Math.min(1, k))); L.begin(); L.sea(x => top + Math.sin(x * 0.006 + t / 640) * 13 + Math.sin(x * 0.017 - t / 410) * 7 + Math.sin(x * 0.041 + t / 230) * 2.6); L.draw(); }); [900, 2600, 4300, 6000].forEach(ms => later(ms, () => S()?.squelch(3))); end(9300); },
    storm(word = '在看你') { S()?.murmur?.(3.4);
      const el = layer('sc-storm'), ids = SEAT_ORDER.filter(id => !id.startsWith('akiba')); let i = 0;
      const next = () => { const id = ids[i % ids.length]; el.insertAdjacentHTML('beforeend', `<div style="left:${rnd(-4, innerWidth < 860 ? 24 : 78)}%;top:${rnd(-2, 92)}%"><img src="${portraitSrc(id, 'face')}" alt=""><span><b>${CAST[id].name}</b><br>${word}</span></div>`); S()?.ping(); i += 1; if (i < 38) later(Math.max(40, 760 * 0.86 ** i), next); else later(300, () => { cut(); el.innerHTML = '<div class="only"><span><b>　</b><br>沒有人。</span></div>'; end(2600); }); };
      next();
    },
    erase() {
      const el = layer('sc-erase sc-block', '<div><h3>正在刪除存檔…</h3><ol></ol></div>'), ol = el.querySelector('ol'), id = $('character-stage')?.dataset.char, wide = innerWidth > innerHeight, she = window.W13Hers.whole(el, window.W13_FULL[id] && id !== 'akiba_mai_lost' ? id : here()); el.prepend(she.im); she.im.style.opacity = 0;
      const step = n => { const i = n / 2; she.im.style.opacity = 0.3 + i * 0.14; she.put(innerHeight * (0.34 + i * i * 0.036), innerWidth * (wide ? 0.8 - i * 0.012 : 0.5), innerHeight * (0.62 + i * 0.1)); };
      for (let i = 1, ms = 1300; i <= 10; i++, ms += Math.max(190, 640 * 0.86 ** i)) later(ms, () => { ol.insertAdjacentHTML('beforeend', `<li>第 ${i} 格　已刪除</li>`); S()?.key(); step(i); if (i > 4 && i % 2 === 0) S()?.step(); });
      later(5500, () => { ol.insertAdjacentHTML('beforeend', '<li class="lie">已刪除 10 個項目</li>'); S()?.thud(); }); end(8000);
    },
    sold(word = '已售出') {
      const box = document.getElementById('choices-container');
      const on = e => { const b = e.target.closest('.choice-btn'); if (!b || b.dataset.was) return; b.dataset.was = b.innerHTML; b.textContent = word; S()?.tap(); };
      const off = e => { const b = e.target.closest('.choice-btn'); if (b?.dataset.was && !b.contains(e.relatedTarget)) { b.innerHTML = b.dataset.was; delete b.dataset.was; } };
      box.addEventListener('pointerover', on); box.addEventListener('pointerout', off); undo.push(() => { box.removeEventListener('pointerover', on); box.removeEventListener('pointerout', off); }); end(60000);
    },
    peek() {
      const side = Math.random() < 0.5 ? 'left' : 'right', el = layer(`sc-peek ${side}`), out = Math.min(innerHeight * 0.11, innerWidth * 0.2); window.W13Hers.whole(el, here()).put(innerHeight * (innerWidth < innerHeight ? 0.86 : 1.12), side === 'left' ? -out : innerWidth + out, innerHeight * (innerWidth < innerHeight ? 1.03 : 1.14)); later(80, () => el.classList.add('in'));
      new Image().src = portraitSrc(here(), 'scare'); let gone = false; const back = () => { if (gone) return; gone = true; el.classList.remove('in'); el.classList.add('quick'); later(500, () => S()?.step()); later(1100, () => S()?.dip?.(2600, 0.02)); later(rnd(1200, 3600), () => { const o = layer(`sc-peek ${side === 'left' ? 'right' : 'left'}`), m = document.createElement('img'); m.alt = ''; m.src = portraitSrc(here(), 'scare'); m.style.cssText = `height:${innerHeight * 2.1}px;left:${(side === 'left' ? 0.62 : 0.38) * 100}%;top:50%`; o.append(m); o.classList.add('in', 'lunge'); S()?.sting?.(); navigator.vibrate?.([60, 30, 160]); later(300, () => { cut(); S()?.clack?.(); o.remove(); end(300); }); }); };
      every(150, () => { const x = px / innerWidth; if (Date.now() - moved < 200 && (side === 'left' ? x < 0.24 : x > 0.76)) back(); }); later(rnd(4000, 9000), back);
    },
    crack() {
      const el = layer('sc-crack', '<svg></svg>'), svg = el.firstChild; const cx = px, cy = py;
      [0, 1500, 2050].forEach((at, k) => later(at, () => { let d = ''; const rays = 7 + k * 5; for (let i = 0; i < rays; i++) { let a = i / rays * 6.283 + rnd(-0.3, 0.3), x = cx, y = cy, seg = 3 + k * 2; d += `M${x} ${y}`; while (seg--) { a += rnd(-0.35, 0.35); const l = rnd(30, 90) * (1 + k * 0.7); x += Math.cos(a) * l; y += Math.sin(a) * l; d += `L${x} ${y}`; if (Math.random() < 0.4) d += `l${rnd(-40, 40)} ${rnd(-40, 40)}M${x} ${y}`; } } svg.insertAdjacentHTML('beforeend', `<path d="${d}"/>`); S()?.shard(); S()?.thud(); navigator.vibrate?.(70); el.animate([{ transform: 'translate(7px,-5px)' }, { transform: 'none' }], 120); }));
      soon(here()); const late = rnd(5000, 9000); later(late - 700, () => S()?.dip?.(2600, 0.02)); later(late, () => { S()?.shard(); S()?.thud(); strike(here(), { ms: 420 }); });
    },
    knock() { cut(); later(900, () => { S()?.knock(); navigator.vibrate?.([60, 550, 60, 550, 60]); }); later(3900, () => { S()?.knock(); }); later(6900, () => S()?.breath()); end(9000); },
    cursor() {
      if (touch.matches) return SC.hands();
      const el = layer('sc-cursor', '<svg viewBox="0 0 20 28"><path d="M1 1v21l5-5 4 9 4-2-4-8h7z"/></svg>'), c = el.firstChild; let x = innerWidth + 10, y = innerHeight * 0.3, t = 0; const exit = document.getElementById('btn-menu'), was = exit?.textContent; undo.push(() => { if (exit) exit.textContent = was; });
      every(16, off => { t += 16; const r = exit?.getBoundingClientRect(); let gx = px + 26, gy = py + 20, k = 0.035; if (t < 4200 && r) { gx = r.left + r.width / 2; gy = r.top + r.height / 2; k = 0.03; } x += (gx - x) * k; y += (gy - y) * k; c.style.transform = `translate(${x}px,${y}px)`; if (t > 3700 && t < 3716 && exit) { exit.textContent = '不行'; S()?.tap(); } if (t > 14000) { off(); stop(); } });
    },
    captcha() {
      const el = layer('sc-captcha sc-block', `<div><h3>請選出所有<b>有害</b>的圖片</h3><div class="cap-grid">${Array.from({ length: 9 }, (_, i) => `<button type="button" aria-label="圖片 ${i + 1}"><img src="${portraitSrc('akiba_mai', i === 4 ? 'wrong' : 'face')}" style="object-position:${20 + i % 3 * 30}% ${8 + (i / 3 | 0) * 14}%" alt=""></button>`).join('')}</div><button type="button" class="cap-go">驗證</button></div>`);
      el.querySelectorAll('.cap-grid button').forEach(b => { b.onclick = () => { b.classList.toggle('on'); S()?.key(); }; }); let tries = 0;
      const fail = () => { tries += 1; S()?.thud(); el.querySelector('h3').textContent = tries === 1 ? '驗證失敗。無法證明您有害。' : '證據不足。'; if (tries > 1) later(1500, () => { el.innerHTML = '<p class="big">如果我無法證明自己有害，<br>也許我該主動傷害人。</p>'; cut(); end(3600); }); };
      el.querySelector('.cap-go').onclick = fail; later(16000, () => { if (tries < 2) { tries = 1; fail(); } });
    },
    sale() {
      const [cur, x] = { ja: ['¥', 5], en: ['$', 0.032], ko: ['₩', 45], 'zh-Hans': ['¥', 0.22] }[document.documentElement.lang] || ['NT$', 1], el = layer('sc-sale sc-block', `<div><img src="${portraitSrc('akiba_mai', 'face')}" alt=""><section><h3>秋葉蒔</h3><p>二十三歲。二手，身體髒了，外觀良好。</p><p class="cost">${cur} <b>${Math.round(99999 * x).toLocaleString()}</b></p><p class="tag">清倉拍賣</p><button type="button">加入購物車</button></section></div>`), b = el.querySelector('b'), tag = el.querySelector('.tag'); let v = 99999;
      const words = ['最後一件', '買一送一', '免運費', '不能退貨', '還是沒有人買']; let k = 0; every(1150, () => { tag.textContent = words[Math.min(k++, 4)]; });
      every(90, off => { v = Math.floor(v * 0.9); b.textContent = Math.round(v * x).toLocaleString(); if (v % 3 === 0) S()?.key(); if (!v) { off(); later(1700, () => { cut(); el.innerHTML = '<p class="big">身體髒了，清倉拍賣也賣不出去。</p>'; end(3400); }); } });
      el.querySelector('button').onclick = e => { e.target.textContent = '你也不要嗎？'; S()?.tap(); };
    },
    unsent() {
      cut(); const el = layer('sc-unsent sc-block', '<div><p class="to">給：媽媽<br><small>大二・沒有送出的草稿</small></p><div class="sent"></div><p class="box"><span></span></p></div>'), box = el.querySelector('.box span');
      box.classList.add('sd'); typeInto(box, '昨晚被插入了肛門，今日裝作無事般上學，因為肛門鬆弛而放屁，被同學笑了，怎樣都好了吧', 105, () => later(1900, () => eraseFrom(box, 26, () => later(700, () => { box.classList.remove('sd'); typeInto(box, '沒事', 330, () => later(900, () => { box.textContent = ''; el.querySelector('.sent').innerHTML = '<b>沒事</b><small>已讀</small>'; S()?.ping(); end(3200); })); }))));
    },
    flee() {
      const el = layer('sc-flee'), list = []; for (let i = 0; i < (innerWidth < 860 ? 26 : 48); i++) { const p = document.createElement('p'); p.textContent = '好想逃'; window.W13Scrawl?.(p, 0.42); const o = { p, x: rnd(0.02, 0.9) * innerWidth, y: rnd(0.02, 0.92) * innerHeight }; p.style.fontSize = `${rnd(18, 44)}px`; list.push(o); el.appendChild(p); } let t = 0;
      every(33, off => { t += 33; list.forEach(o => { const dx = o.x - px, dy = o.y - py, d = Math.hypot(dx, dy) || 1, f = d < 230 ? (230 - d) * 0.14 : 0; o.x += dx / d * f + rnd(-1.6, 1.6); o.y += dy / d * f + rnd(-1.6, 1.6); if (t < 7000) { o.x = Math.max(-10, Math.min(innerWidth - 60, o.x)); o.y = Math.max(-6, Math.min(innerHeight - 30, o.y)); } else { const a = Math.atan2(o.y - innerHeight / 2, o.x - innerWidth / 2); o.x += Math.cos(a) * 26; o.y += Math.sin(a) * 26; } o.p.style.transform = `translate(${o.x}px,${o.y}px)`; }); if (t > 9000) { off(); el.innerHTML = '<p class="stay">門從裡面打不開。</p>'; end(2600); } });
    },
    sway() { cut(); const el = layer('sc-dark sc-sway', '<p></p>'), p = el.firstChild; ['好想死', '「妳憑什麼想死？」', '好想死', '「不知足。」', '好想死', '不能死，死了會給人添麻煩'].forEach((t, i) => later(i * 2000, () => { p.textContent = t; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; if (i % 2 === 0) S()?.breath(); })); end(12400); },
    lock() {
      const d = new Date(), el = layer('sc-lock sc-block', `<time>${clock()}</time><p>${d.getMonth() + 1}月${d.getDate()}日 星期${'日,一,二,三,四,五,六'.split(',')[d.getDay()]}</p><div></div>`), box = el.querySelector('div'); cut();
      ['睡了嗎', '？', '看到回我', '妳爸在哭', '妳不要不說話', '錢的事', '只是借', '妳是不是恨我們'].forEach((m, i) => later(1500 + 1500 * i * 0.82, () => { box.insertAdjacentHTML('afterbegin', `<section><i>媽</i><span><small>訊息<em>現在</em></small><b>媽媽</b><br>${m}</span></section>`); S()?.ping(); navigator.vibrate?.(40); })); end(13500);
    },
    torch() {
      const x = any([0.12, 0.86]), y = rnd(0.25, 0.55), el = layer('sc-torch', '<i></i>'), dark = el.lastChild, z = Math.min(innerHeight * 0.66, innerWidth * 0.8), f = window.W13Face.live(null, here(), 'sc-lit', 520, z, z); f.c.style.cssText = `width:${z}px;height:${z}px;left:${x * innerWidth - z / 2}px;top:${y * innerHeight - z * 0.45}px`; el.prepend(f.c); cut(); let hit = 0;
      every(33, off => { f.put({ zoom: 0.96, dim: 0.9 }); dark.style.background = `radial-gradient(circle ${innerWidth < 860 ? 92 : 135}px at ${px}px ${py}px,#0000 0,#000b 70%,#000 100%)`; if (Math.hypot(px - x * innerWidth, py - y * innerHeight) < 130) hit += 1; if (hit > 5) { off(); f.c.remove(); S()?.tap(); later(500, () => S()?.breath()); later(rnd(700, 2600), () => { dark.style.background = '#000'; S()?.clack?.(0.7); strike(here(), { quiet: 850 }); }); } }); later(rnd(6000, 11000), () => { if (hit <= 5) { dark.style.background = '#000'; S()?.clack?.(0.7); strike(here(), { quiet: 1100 }); } }); soon(here());
    },
    snow() {
      const el = layer('sc-snow', `<img src="assets/full/${here()}_near.webp" alt=""><canvas width="240" height="135"></canvas>`), c = el.querySelector('canvas'), g = c.getContext('2d'); every(50, () => { const im = g.createImageData(240, 135); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 178; } g.putImageData(im, 0, 0); }); S()?.hiss?.(4.9); soon(here()); later(300, () => el.classList.add('in')); later(5500, () => strike(here(), { ms: 260 }));
    },
    loading() { cut(); const el = layer('sc-loading sc-block', '<div><i></i><p>載入中 0%</p></div>'), p = el.querySelector('p'); let v = 0; every(90, () => { if (v < 99) { v = Math.min(99, v + Math.ceil(Math.random() * 5)); p.textContent = `載入中 ${v}%`; } }); later(6200, () => { p.textContent = '載入中 98%'; }); later(7000, () => { p.textContent = '載入中 97%'; }); later(7900, () => S()?.knock()); soon(here()); later(9900, () => S()?.dip?.(3200, 0.02)); later(10500, () => { v = 100; p.textContent = `載入中 ${v}%`; }); later(10780, () => strike(here())); },
    torn() { const p = fuse('torn'); if (!p) { stop(); return; } p.style.opacity = 0; [[0, 90], [240, 60], [420, 700]].forEach(([t, d], i) => { later(t, () => { p.style.opacity = 1; S()?.[i === 2 ? 'tear' : 'squelch'](2); }); later(t + d, () => { p.style.opacity = 0; }); }); end(1300); },
    fall() {
      const im = $('character-portrait-img'), st = $('character-stage'), id = st?.dataset.char, at = EYES[id]; if (!im || !at || st.classList.contains('hidden') || st.classList.contains('behind-cg') || im.src.includes('_corrupted')) { stop(); return; } const r = im.getBoundingClientRect(), z = Math.max(r.width * 0.036, 17), el = layer('sc-ball sc-dents sc-eyes'), pit = document.createElement('canvas'), c = pit.getContext('2d'); pit.width = innerWidth; pit.height = innerHeight; pit.className = 'goo'; S()?.tear(); S()?.squelch(3);
      const hole = (x, y, w, tilt) => { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1, 0.92); const q = c.createRadialGradient(0, -w * 0.12, w * 0.1, 0, 0, w); q.addColorStop(0, '#080001'); q.addColorStop(0.6, '#190204'); q.addColorStop(0.82, '#6d0d12'); q.addColorStop(0.93, '#a8302c'); q.addColorStop(1, '#5c0a0f00'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.strokeStyle = '#ffd9cf66'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, w * 0.8, 0.7, 2.2); c.stroke(); c.restore(); };
      window.W13Gross.loose(K, el, 'eye', [0, 1].map(i => { const big = z * 1.02, x = r.left + r.width * at[i * 2], y = r.top + r.height * at[i * 2 + 1]; return { ball: window.W13Blood.ball(big * 2, id, { film: 0.28 }), z: big, half: big, x, y, vx: i ? 1.4 : -2.2, wait: 14 + i * 34, out: sl => { hole(x, y, r.width * 0.021, 0); for (let k = 0; k < 6; k++) sl.L.drip(x + (k - 2.5) * r.width * 0.0052, y + r.width * 0.013, rnd(1.6, 3.8) * Math.max(0.7, r.width / 760), r.height * rnd(0.08, 0.42), k * 9); } }; }), { least: 430 }); el.prepend(pit);
    },
    roll() {
      const z = Math.min(150, innerWidth * 0.22), el = layer('sc-ball sc-eye'), L = window.W13Blood.liquid(el), ball = window.W13Blood.ball(z, any(Object.keys(EYES)), { film: 0.34, wide: 0.42 }), b = el.appendChild(ball.c), floor = innerHeight - z * 1.02, mid = innerWidth * rnd(0.3, 0.62), g = { x: 0, y: 1 };
      let ox = null, oy = 0; const show = (nx, ny) => { b.style.transform = `translate(${nx}px,${ny}px)`; if (ox !== null) { const dx = nx - ox, dy = ny - oy; ball.roll(dx, dy * 0.6); if (ny >= floor - 2 && Math.abs(dx) > 0.7) for (let i = 0; i < 4; i++) if (Math.random() < 0.72) { const o = z * (0.3 + i * 0.13); L.line(ox + o, floor + z * rnd(0.94, 0.985), nx + o, floor + z * rnd(0.94, 0.985), rnd(1.6, 4.6), rnd(0.4, 0.6)); } } ox = nx; oy = ny; if (last) { ball.draw(); L.begin(); L.draw(); } }; let last = true, was = now();
      let x = innerWidth + z, y = floor, vx = 0, vy = 0, hold = 0, tick = 0, loose = 0, touched = 0, wet = 0;
      const free = () => { if (x > innerWidth - z || x < 0) return; if (!loose) { loose = tick; S()?.eye(); } touched = tick; };
      motion(g, () => { free(); if (loose) { vx += rnd(-12, 12); vy -= rnd(4, 14); } });
      el.classList.add('sc-dents'); let hand = null; b.draggable = false; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); free(); loose = loose || tick || 1; hand = [e.clientX, e.clientY]; S()?.squelch(1.4); try { b.setPointerCapture(e.pointerId); } catch { } }); b.addEventListener('pointermove', e => { if (!hand) return; vx = e.clientX - hand[0]; vy = e.clientY - hand[1]; x += vx; y += vy; hand = [e.clientX, e.clientY]; touched = tick; }); ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => { hand = null; })); b.addEventListener('click', e => e.stopPropagation());
      const hit = v => { if (v > 3 && tick - wet > 6) { wet = tick; S()?.squelch(Math.min(1.4, v / 12)); } };
      const step = () => {
        tick += 1; if (Math.abs(g.x) > 0.35) free();
        if (loose) {
          if (hand) { vx *= 0.8; vy *= 0.8; } else { vx = (vx + g.x * 0.7) * 0.988; vy += g.y * 0.9; x += vx; y += vy; }
          if (y > floor) { hit(Math.abs(vy)); y = floor; vy *= -0.45; } if (y < 0) { hit(Math.abs(vy)); y = 0; vy *= -0.45; }
          if (x < 0 || x > innerWidth - z) { hit(Math.abs(vx)); x = Math.max(0, Math.min(innerWidth - z, x)); vx *= -0.5; }
          if (Math.abs(vx) > 2 && y > floor - 3 && tick - wet > 40) { wet = tick; S()?.eye(0.5); } show(x, y); if (Math.abs(vx) < 0.5 && !hand) ball.look((px - x - z / 2) / 300, (py - y - z / 2) / 300, 0.08);
          if (tick - loose > 1180 || tick - touched > 190) { tick = -1e9; el.classList.add('gone'); end(700); }
          return;
        }
        const far = x - mid; if (hold < 130 && far < 6) { hold += 1; if (hold === 30) S()?.squelch(1.4); } else x -= hold ? 7 : Math.max(1.2, Math.min(9, far * 0.05));
        show(x, y); if (hold > 6 && hold < 130) ball.look((px - x - z / 2) / 260, (py - y - z / 2) / 260, 0.09);
        if (tick === 400) { tick = -1e9; end(0); }
      };
      every(17, () => { const at = now(), n = Math.max(1, Math.min(6, Math.round((at - was) / 17))); was = at; for (let i = 0; i < n; i++) { last = i === n - 1; step(); } });
      S()?.squelch(0.8);
    },
    lick() { const w = Math.min(innerWidth * 0.62, 460), el = layer('sc-lick', `<i style="left:${px - w * 0.18}px;width:${w * 0.36}px"></i><img src="${flesh('tongue-off')}" alt="" style="width:${w}px;left:${px - w / 2}px">`), t = el.querySelector('img'), wet = el.querySelector('i'); S()?.breath(); later(700, () => { S()?.squelch(3); t.animate([{ transform: `translateY(${innerHeight}px) scaleY(1)` }, { transform: `translateY(${innerHeight * 0.1}px) scaleY(1.25)`, offset: 0.62 }, { transform: `translateY(${-w}px) scaleY(.8)` }], { duration: 1500, easing: 'ease-in-out', fill: 'both' }); wet.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1000, delay: 250, fill: 'both' }); }); later(2300, () => S()?.gulp()); later(3200, () => wet.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(60px)' }], { duration: 2600, fill: 'forwards' })); end(5900); },
    tee() {
      owe = 'on';
      const my = token, pic = new Image(); pic.src = 'assets/scares/t.webp'; const node = gameState.currentNode;
      pic.decode().then(() => {
        if (my !== token || gameState.currentNode !== node) return;
        const el = layer('sc-tee sc-block', `<div style="background-image:url(${pic.src})"></div><i></i><i></i>`), [box, top, low] = el.children, N = 20; let last = performance.now(), T = 0, ph = 0, was = 0;
        el.setAttribute('aria-hidden', 'true'); cut();
        const loop = now => {
          if (my !== token) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt; ph += dt * (T < 8.6 ? 0.36 + T * 0.075 : 1.35);
          const c = T >= 10.6 ? 1 : 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI), e = c * c * (3 - 2 * c), k = Math.min(N - 1, Math.round(e * (N - 1)));
          box.style.backgroundPosition = `${(k % 5) * 25}% ${Math.floor(k / 5) * 100 / 3}%`; if (!calm.matches) box.style.transform = `scale(${1.04 + T * 0.02})`;
          if (e > 0.93 && was <= 0.93) { S()?.squelch(0.9); S()?.bunk?.(0.5 + 0.3 * Math.min(1, T / 9)); } if (e > 0.5 && was <= 0.5) S()?.eye?.(0.3); if (e < 0.75 && was >= 0.75) S()?.squelch(0.5); was = e;
          const H = innerHeight, R = box.getBoundingClientRect(), wide = Math.min(1, Math.max(0, (T - 4.4) / 1.4)), mid = (R.top + R.height * 0.27) / H + wide * 0.12, open = T < 0.8 ? 0 : T < 2.2 ? (T - 0.8) / 1.4 * 0.1 : T < 11.2 ? 0.1 + wide * 0.62 : Math.max(0, 0.72 - (T - 11.2) * 1.8);
          top.style.height = `${(mid - open + 0.1) * 100}%`; low.style.height = `${(1.1 - mid - open) * 100}%`;
          if (T > 12.8) { cut(); el.className = 'sc sc-tee'; el.innerHTML = `<p class="word-last">${WORD_SCARES.end_roro_2}</p>`; later(1500, () => { owe = ''; stop(); if (autoPlay) setTimeout(advanceStory, 900); }); return; } requestAnimationFrame(loop);
        }; requestAnimationFrame(loop);
      }).catch(() => { owe = ''; stop(); });
    },
    gash() { const x = Math.max(innerWidth * 0.24, Math.min(innerWidth * 0.76, px)), el = layer('sc-gash', `<i style="background-image:url(${flesh('fat')})"></i><i style="background-image:url(${flesh('guts')})"></i>`), [fat, gut] = el.children, L = window.W13Blood.liquid(el), wide = Math.min(innerWidth * 0.3, 250), shape = (w, seed) => { const L = [], R = []; for (let i = 0; i <= 22; i++) { const u = i / 22, s = Math.sin(u * Math.PI) ** 0.8, j = Math.sin(i * 3.1 + seed) * 5 + Math.sin(i * 7.7) * 3; L.push(`${x - w * s + j * s}px ${u * 104 - 2}%`); R.unshift(`${x + w * s + j * s * 0.8}px ${u * 104 - 2}%`); } return `polygon(${[...L, ...R].join(',')})`; }; let w = 0, t = 0; const set = () => { fat.style.clipPath = shape(w, 1); gut.style.clipPath = shape(Math.max(0, w - 20 - w * 0.06), 4); const pts = shape(w, 1).slice(8, -1).split(',').map(s => s.split(' ').map(parseFloat)), H = innerHeight / 100; L.begin(); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; if (Math.abs(a - c) < 90) L.line(a, b * H, c, d * H, 5 + 3 * Math.sin(i * 2.3), 0.8, L.d); } if (w > 60 && Math.random() < 0.16) { const [a, b] = any(pts); if (b > 4 && b < 84) L.drip(a, b * H, rnd(2.4, 5.4), rnd(60, 420)); } L.draw(); }; set(); (S()?.split || S()?.tear)?.(); navigator.vibrate?.([30, 40, 120]); const t0 = now(), one = () => { t += 1; const goal = t < 24 ? 5 : t < 130 ? wide * (0.94 + 0.06 * Math.sin(t / 7)) : 0; w += (goal - w) * (t < 24 ? 0.2 : t < 130 ? 0.09 : 0.2); if (t === 26 || t === 44) S()?.squelch(3); if (t === 62) window.W13Rot?.brood(el, { from: () => [x + rnd(-0.6, 0.6) * w, innerHeight * rnd(0.12, 0.88)], n: 110, ms: 1500 }); if (t === 70) S()?.breath(); if (t === 131) S()?.squelch(2); }; every(33, () => { const n = Math.min(12, Math.floor((now() - t0) / 33) - t); for (let i = 0; i < n; i++) one(); if (n > 0) set(); }); end(5400); },
    truth() { const id = $('character-stage')?.dataset.char; if (!window.W13Real?.TRUTH[id]) { stop(); return; } layer('sc-truth'); W13Real.truth(id, 140); later(330, () => { W13Real.truth(id, 1500); S()?.[{ roro: 'hiss', yoi: 'tap', ekuro: 'breath', mahiru: 'sting', sai: 'snip', yura: 'squelch' }[id] || 'scratch']?.(); }); end(2500); },
dents() {
      const el = layer('sc-ball sc-dents'), base = $('current-text').getBoundingClientRect(), box = window.W13Gross.loose(K, el, 'tooth', []);
      for (let i = 0; i < 17; i++) later(200 + i * 190, () => { const b = document.createElement('img'), z = rnd(32, 54); b.src = flesh(any(['tooth', 'tooth', 'tooth2'])); b.style.width = `${z * 2.3}px`; box.add({ b, z, half: z * 1.15, x: rnd(base.left + z, Math.min(innerWidth - z, base.right)), y: -60, vx: rnd(-2, 2), vy: rnd(2, 6), a: rnd(0, 360), va: rnd(-9, 9), free: true }); });
    },
    cluster() { const el = layer('sc-wallskin', `<i style="background-image:url(${flesh('cluster')})"></i>`); S()?.swarm(); later(1500, () => { cut(); S()?.dip?.(2400); el.classList.add('look'); }); every(60, () => { el.style.setProperty('--dx', `${(px - innerWidth / 2) / 60}px`); el.style.setProperty('--dy', `${(py - innerHeight / 2) / 60}px`); }); later(3900, () => { el.classList.add('shut'); S()?.squelch(2); }); end(4300); },
    gag() { const el = layer('sc-gag', `<img src="${flesh('hairmouth')}" alt="">`); S()?.retch?.(); later(900, () => { el.classList.add('in'); S()?.squelch(3); }); later(2300, () => S()?.retch?.()); later(3900, () => el.classList.remove('in')); end(4700); },
    five(kind = any(['eye', 'ear', 'nose', 'lips', 'tongue', 'nail']), line = '用手指，把它拿下來。') { if (!window.W13Flesh) { stop(); return; } cut(); const el = layer('sc-five sc-block', `<p>${line}</p><div></div>`); W13Flesh.take(el.querySelector('div'), kind, { say: t => { el.querySelector('p').textContent = t; } }).then(() => { if (el.isConnected) stop(); }); },
    feet() {
      const el = layer('sc-feet'), n = 11, sx = -40, sy = rnd(0.2, 0.8) * innerHeight, a = Math.atan2(py - sy, px - sx); for (let i = 0; i < n; i++) later(i * 620, () => { const u = (i + 1) / n, s = i % 2 ? 1 : -1, x = sx + (px - sx) * u - Math.sin(a) * 26 * s, y = sy + (py - sy) * u + Math.cos(a) * 26 * s; el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 50 100" style="left:${x}px;top:${y}px;transform:rotate(${a * 57.3 + 90}deg) scaleX(${s})"><path d="M26 34C42 36 40 58 34 70C38 88 30 98 21 96C10 94 12 80 15 70C6 52 10 34 26 34"/><circle cx="14" cy="26" r="5"/><circle cx="22" cy="20" r="5"/><circle cx="31" cy="19" r="5.500"/><circle cx="41" cy="22" r="7"/></svg>`); S()?.squelch(0.4); }); later(n * 620 + 900, () => S()?.breath()); end(n * 620 + 3200);
    },
    zoomout() { const el = layer('sc-room', `<div class="mon"></div><img src="${face('akiba_mai')}" alt="">`); cut(); const st = $('gameplay-stage'), sb = st.getBoundingClientRect(); st.style.clipPath = `inset(${-sb.top}px ${sb.right - innerWidth}px ${sb.bottom - innerHeight + innerHeight * 0.06}px ${-sb.left}px)`; undo.push(() => { st.style.clipPath = ''; }); world().forEach(w => { const a = w.animate([{ transform: 'none' }, { transform: 'scale(.42) translateY(-22%)' }], { duration: 5200, easing: 'ease-in-out', fill: 'forwards' }); undo.push(() => a.cancel()); }); later(100, () => el.classList.add('in')); soon('akiba_mai'); [6400, 7050, 7550, 7900].forEach(ms => later(ms, () => S()?.step())); later(8300, () => { el.style.zIndex = 45; el.style.background = '#000'; el.replaceChildren(); S()?.clack?.(); strike('akiba_mai', { quiet: 900 }); }); },
    days() { cut(); const el = layer('sc-dark', '<p>第 1 天</p>'), p = el.firstChild; let n = 1; every(60, off => { n = Math.ceil(n * 1.045); p.textContent = `第 ${n} 天`; S()?.key(); if (n > 1190) { off(); p.textContent = '今天'; end(2600); } }); },
    slide() { const img = $('character-portrait-img'); if ($('character-stage').classList.contains('hidden')) return SC.knock(); const a = img.animate([{ transform: 'none' }, { transform: 'translateY(105vh) rotate(6deg)' }], { duration: 6500, easing: 'cubic-bezier(.7,0,.9,.6)', fill: 'forwards' }); undo.push(() => a.cancel()); later(6700, () => { S()?.thud(); navigator.vibrate?.(140); }); later(8600, () => S()?.drag()); end(11000); },
    teeth() { stop(); },
    stitch() { const r = document.getElementById('text-container').getBoundingClientRect(), k = Math.floor(r.width / 34); let d = ''; for (let i = 0; i < k; i++) { const x = r.left + i * 34, y = r.top + r.height * 0.5; d += `<path style="--d:${i * 0.12}s" pathLength="1" d="M${x} ${y - 26}L${x + 15} ${y + 26}"/>`; } const el = layer('sc-stitch', `<svg>${d}</svg>`), box = document.getElementById('text-container'); for (let i = 0; i < Math.min(k, 14); i++) later(i * 240, () => S()?.key()); later(k * 120 + 700, () => { const a = box.animate([{ transform: 'none' }, { transform: 'scaleY(.7)' }], { duration: 260, fill: 'forwards' }); undo.push(() => a.cancel()); S()?.tear(); el.classList.add('tight'); window.W13Rot?.brood(el, { from: () => [r.left + r.width * rnd(0.02, 0.98), r.top + r.height * 0.5 + rnd(-8, 8)], n: 70, ms: 2600 }); }); end(k * 120 + 5200); },
    voicemail() { cut(); const el = layer('sc-voice', `<div><small>語音信箱</small><b>秋葉蒔</b><em>${clock()}・0:11</em><span>${Array.from({ length: 34 }, () => `<i style="--h:${rnd(8, 40)}px"></i>`).join('')}</span></div>`), bars = [...el.querySelectorAll('span i')]; S()?.ping(); let k = 0; later(1600, () => every(320, off => { bars[k++]?.classList.add('on'); if (k === 3 || k === 12 || k === 22) S()?.breath(); if (k === 28) S()?.squelch(2); if (k >= bars.length) off(); })); end(14200); },
    consent() { const el = layer('sc-form sc-block', '<div><h3>同意書</h3><label><input type="checkbox" checked>本人已充分理解上述內容</label><label><input type="checkbox" checked>本人自願同意</label><label><input type="checkbox">本人不同意</label><p>病患簽名　<b></b></p></div>'), box = [...el.querySelectorAll('input')]; box.forEach((c, i) => c.addEventListener('change', () => { S()?.key(); later(260, () => { c.checked = i < 2; }); })); later(3600, () => typeInto(el.querySelector('b'), '秋葉蒔', 620, () => { S()?.thud(); end(2200); })); },
    search() { const el = layer('sc-search sc-block', '<div><p><span></span></p><ul></ul></div>'), s = el.querySelector('span'), ul = el.querySelector('ul'); typeInto(s, '怎麼', 260, () => ['怎麼裝作沒事', '怎麼洗乾淨', '怎麼讓爸爸不生氣', '怎麼證明不是自願', '怎麼消失才不會給人添麻煩'].forEach((w, i) => later(300 + i * 420, () => { ul.insertAdjacentHTML('beforeend', `<li>${w}</li>`); }))); later(5600, () => ul.lastChild?.classList.add('pick')); end(7600); },
    prompter() {
      const el = layer('sc-script', '<p></p>'), p = el.firstChild; let last = Date.now(), n = 0, prev = ''; const say = s => { if (s === prev || Date.now() - last < 1500) return; prev = s; last = Date.now(); p.textContent = `（${s}）`; S()?.key(); n += 1; };
      say(''); p.textContent = '（前輩坐在螢幕前面。）'; const click = () => say(any(['前輩按了下去。', '前輩以為按了就會過去。'])); addEventListener('pointerdown', click); undo.push(() => removeEventListener('pointerdown', click));
      every(300, off => { const quiet = Date.now() - moved; if (quiet < 200) say(any(['前輩動了一下。', '前輩的手在找離開的地方。'])); else if (quiet > 6500) say('前輩停住了。燈光只照著她。'); else if (quiet > 3000) say('前輩不動，假裝自己不在台上。'); if (n > 8) { off(); later(1600, () => { p.textContent = '（前輩發現這一頁早就寫好了。）'; S()?.breath(); }); end(5200); } }); end(26000);
    },
    selfie() {
      const el = layer('sc-selfie', '<b>3</b>'); ['2', '1'].forEach((c, i) => later(900 * (i + 1), () => { el.innerHTML = `<b>${c}</b>`; S()?.key(); })); S()?.key();
      const pics = [face('akiba_mai'), portraitSrc('yura', 'face'), portraitSrc('yura', 'scare')].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => { }); }); later(2700, async () => { const my = token; await Promise.race([Promise.all(pics), new Promise(r => setTimeout(r, 2500))]); if (my !== token) return; S()?.shutter(); el.innerHTML = `<figure><img class="back" src="${face('akiba_mai')}" alt=""><img src="${portraitSrc('yura', 'face')}" alt=""><figcaption>跟前輩♡　${clock()}</figcaption></figure>`; }); later(5600, () => { el.querySelector('.back')?.classList.add('near'); }); later(8000, () => S()?.breath()); later(9700, () => { S()?.shutter?.(); S()?.sting?.(); navigator.vibrate?.([60, 30, 160]); el.className = 'sc sc-near'; el.innerHTML = `<img class="h-near" src="${portraitSrc('yura', 'scare')}" alt="">`; }); new Image().src = portraitSrc('yura', 'scare'); later(10250, () => { cut(); S()?.clack?.(); el.replaceChildren(); }); end(10800);
    },
    dim3(who = here()) {
      rate(1); const el = layer('sc-near sc-block'), H = innerHeight, W = innerWidth, she = window.W13Hers.whole(el, who, false), im = she.im; el.style.background = 'none'; im.style.opacity = 0; im.style.filter = 'brightness(.42) contrast(1.25)'; cut(); S()?.dip?.(5200, 0.02); soon(who);
      const shade = b => { el.style.background = b ? '#000' : 'none'; }, x = W * any([0.42, 0.5, 0.58]), STEP = [[0.5, 0.88], [1.15, 1.36], [2.7, 2.86]].map(a => a.map(v => v * H)); let t = 0;
      STEP.forEach(([h, foot], i) => { later(t, () => { shade(1); im.style.opacity = 0; S()?.clack?.(0.5); }); t += rnd(260, 420); later(t, () => { she.put(h, x, foot); im.style.opacity = 1; el.style.background = 'radial-gradient(circle at 50% 45%,#0b0a0c 0,#000 75%)'; S()?.thud?.(); }); t += i === 2 ? rnd(420, 900) : rnd(340, 520); later(t, () => { im.style.opacity = 0; shade(0); }); t += i === 2 ? 0 : rnd(700, 1900); });
      later(t, () => { el.remove(); strike(who, { ms: 620, black: 420, force: true, from: 'front' }); });
    },
    record() {
      const el = layer('sc-record', '<i>●</i><ul></ul>'), ul = el.querySelector('ul'), rows = () => [`時間　${clock()}`, `這一幕停留　${Math.round((Date.now() - sceneAt) / 1000)} 秒`, `手的移動　${moves} 次`, `讀過的段落　${(getRead?.().size) || 0}`, `重來　${getGrudge().loads} 次`, touch.matches ? '姿勢　低頭，單手' : '姿勢　前傾', '呼吸　比剛才淺'];
      rows().forEach((r, i) => later(500 + i * 850, () => { ul.insertAdjacentHTML('beforeend', `<li>${rows()[i]}</li>`); S()?.key(); })); later(7600, () => { ul.innerHTML = '<li>已傳送</li>'; S()?.ping(); }); end(9800);
    },
    encore() {
      const el = layer('sc-encore sc-block', '<b>喊！</b><button type="button">啊——</button>'), b = el.querySelector('b'), btn = el.querySelector('button'); let v = 0.35, t = 0, quiet = false; btn.onpointerdown = e => { e.preventDefault(); v = Math.min(1, v + 0.12); S()?.thud(); navigator.vibrate?.(25); }; btn.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) btn.onpointerdown(e); } }; btn.focus({ preventScroll: true });
      every(60, off => { t += 60; v = Math.max(0, v - 0.011); b.style.transform = `scale(${0.6 + v * 2.2}) rotate(${rnd(-4, 4) * v}deg)`; if (t % 1500 === 0) b.textContent = any(['再大聲！', '大家都在看！', '不准停！', '喊！']); if (v === 0 || t > 9000) { if (quiet) return; quiet = true; off(); cut(); btn.remove(); b.style.transform = 'none'; b.className = 'low'; b.textContent = v === 0 ? '……怎麼不喊了。' : '沒有人聽見。'; end(3400); } });
    },
    tuck() {
      const el = layer('sc-tuck', '<p></p>'), p = el.firstChild, things = [...document.querySelectorAll('.ui-controls button')].reverse(); const said = ['這個太重了，我幫你拿。', '這個也不用。', '乖，手放開。', '你什麼都不用做喔。', '都我來就好。'];
      undo.push(() => things.forEach(b => { b.style.visibility = ''; })); things.forEach((b, i) => later(900 + i * 900, () => { b.style.visibility = 'hidden'; p.textContent = said[Math.min(said.length - 1, Math.floor(i * 0.75))]; S()?.tap(); })); later(900 + things.length * 900, () => el.classList.add('dark')); end(4200 + things.length * 900);
    },
    joke() {
      const [a, b] = any([['蒔蒔！為什麼病房的門，裡面沒有把手？', '因為沒有人要出來啊！'], ['蒔蒔！什麼東西越洗越髒？', '妳啊！'], ['蒔蒔！世界上最好笑的事是什麼？', '妳講過啦，警察都笑了！']]); const el = layer('sc-joke', `<p>${a}</p>`), p = el.firstChild; later(3000, () => { p.textContent = b; S()?.clack(); }); later(4300, () => { p.textContent = ''; every(150, () => { if (p.textContent.length < 150) { p.textContent += '哈'; if (p.textContent.length % 4 === 0) S()?.tooth(0.7); } }); }); later(10500, () => { cut(); el.innerHTML = '<p>……蒔蒔怎麼不笑？</p>'; }); end(13000);
    },
    sort() {
      const el = layer('sc-sort'), list = [['character-stage', '不要'], ['scene-bg', '不要'], ['choices-container', '不要'], ['text-container', '留著觀察']].map(([id, tag]) => [document.getElementById(id), tag]).filter(([n]) => n && n.offsetParent !== null && n.getBoundingClientRect().height > 20); undo.push(() => list.forEach(([n]) => { n.style.opacity = ''; n.style.transition = ''; }));
      list.forEach(([n, tag], i) => later(700 + i * 1500, () => { const r = n.getBoundingClientRect(); el.insertAdjacentHTML('beforeend', `<b style="left:${Math.min(innerWidth - 130, r.left + r.width * 0.42)}px;top:${Math.max(20, Math.min(innerHeight - 60, r.top + r.height * 0.3))}px">${tag}</b>`); S()?.staple(); if (tag === '不要') later(700, () => { n.style.transition = 'opacity .5s'; n.style.opacity = '0'; }); }));
      const T = 1300 + list.length * 1500; later(T, () => { const b = document.createElement('b'); b.textContent = '不要'; b.className = 'you'; el.appendChild(b); S()?.staple(); every(30, () => { b.style.left = `${px + 14}px`; b.style.top = `${py + 12}px`; }); }); end(T + 4600);
    },
    drowse() {
      const el = layer('sc-drowse', '<p></p>'), p = el.firstChild; let v = 0, t = 0, woke = 0; const wake = () => { v = Math.max(0, v - 0.5); woke += 1; p.textContent = woke > 2 ? '不要一直醒來嘛。' : '嗯～？再躺一下。'; }; addEventListener('pointerdown', wake); undo.push(() => { removeEventListener('pointerdown', wake); document.getElementById('current-text').classList.remove('doubled'); }); S()?.dip?.(11000);
      every(100, off => { t += 100; v = Math.min(1, v + 0.013); el.style.backdropFilter = `blur(${v * 9}px) brightness(${1 - v * 0.75})`; if (t === 700) p.textContent = '吞下去了嗎？給依織看舌頭底下。'; if (t === 3000) p.textContent = '字在游泳對不對。'; if (t === 800) document.getElementById('current-text').classList.add('doubled'); if (t === 6000 && !woke) p.textContent = '不用看完也沒關係～'; if (t > 11500) { off(); p.textContent = '早安。已經是明天了喔。'; S()?.breath(); end(2600); } });
    },
    home() {
      cut(); const el = layer('sc-home', '<p></p>'), p = el.firstChild; later(60, () => el.classList.add('in')); [659, 784, 880, 784].forEach((f, i) => later(500 + i * 420, () => S()?.note(f, 1, 0.12))); ['「小蒔，我們回來了喔。」', '「妳看，燈都開著。湯還是熱的。」', '「伯父也在等妳。快叫人。」'].forEach((t, i) => later(1500 + i * 2300, () => { p.textContent = t; }));
      later(8600, () => { p.textContent = ''; }); later(9500, () => { S()?.thud(); S()?.shard(); navigator.vibrate?.(160); el.animate([{ transform: 'translateY(14px)' }, { transform: 'none' }], 130); }); later(10500, () => { p.textContent = '「……他今天只是比較累。」'; }); end(13200);
    },
    price() {
      const el = layer('sc-price'), mins = Math.max(1, Math.round(performance.now() / 60000)), put = (x, y, s) => { el.insertAdjacentHTML('beforeend', `<b style="left:${x}px;top:${y}px">${s}</b>`); S()?.key(); }; const st = $('character-stage').getBoundingClientRect(), tx = $('text-container').getBoundingClientRect();
      later(500, () => put(tx.left + tx.width * 0.6, Math.max(60, tx.top + 6), '回憶　NT$ 1,200')); later(1700, () => put(Math.min(innerWidth - 220, st.left + st.width * 0.45), innerHeight * 0.3, '非賣品')); later(3000, () => put(innerWidth * 0.08, innerHeight * 0.16, `你的 ${mins} 分鐘　已付款`)); later(4600, () => put(Math.min(px, innerWidth - 200), Math.min(py, innerHeight - 60), '妳　議價中')); later(7200, () => { el.querySelectorAll('b').forEach(b => { b.textContent = '已售出'; b.classList.add('gone'); }); S()?.staple(); }); end(9800);
    },
    grab() {
      const box = $('choices-container'), list = [...box.querySelectorAll('.choice-btn')], live = box.classList.contains('active') && list.length, target = live ? any(list) : $('btn-menu'); if (!target) return stop();
      const el = layer('sc-hold sc-block', touch.matches ? '<i class="finger"></i>' : '<svg class="own" viewBox="0 0 20 28"><path d="M1 1v21l5-5 4 9 4-2-4-8h7z"/></svg>'), c = el.firstChild; let x = px, y = py, t = 0, wx = 0, wy = 0; const mv = e => { wx = (e.clientX - x) * 0.16; wy = (e.clientY - y) * 0.16; }; addEventListener('pointermove', mv, { passive: true }); undo.push(() => removeEventListener('pointermove', mv)); cut();
      every(16, off => { t += 16; const r = target.getBoundingClientRect(), gx = r.left + r.width * 0.4, gy = r.top + r.height / 2, k = Math.min(1, Math.max(0, t - 500) / 3200); x += (gx - x) * 0.05 * k + wx * (1 - k); y += (gy - y) * 0.05 * k + wy * (1 - k); wx *= 0.7; wy *= 0.7; c.style.transform = `translate(${x + rnd(-2, 2) * (1 - k)}px,${y + rnd(-2, 2) * (1 - k)}px)`; if (t > 3000) target.classList.add('forced'); if (t > 4700) { off(); target.classList.remove('forced'); S()?.thud(); navigator.vibrate?.(90); stop(); if (live && target.isConnected) target.click(); else { const was = target.textContent; target.textContent = '不行'; setTimeout(() => { target.textContent = was; }, 1500); } } }); undo.push(() => target.classList.remove('forced'));
    },
    counter() {
      cut(); const el = layer('sc-counter sc-block', '<div class="cam"><img src="arg/assets/img/real/desk.webp" alt=""><canvas class="who"></canvas></div><canvas class="heads"></canvas><i class="tun"></i><div class="back"></div><div class="led">目前叫號　<b>0412</b></div><section><p class="talk"></p><div class="ans"></div></section><small class="ticket">您的號碼　<b>0413</b></small>'), led = el.querySelector('.led b'), mine = el.querySelector('.ticket b'), talk = el.querySelector('.talk'), ans = el.querySelector('.ans'), heads = el.querySelector('.heads'); const air = window.W13Rot?.room(el, () => at, () => over); let at = -1, over = false;
      const Q = [['「正本咧？」', ['這就是正本', '有，在這裡']], ['「要影本啦。正本給我幹嘛。」', ['我去印', '剛剛說要正本']], ['「妳是哪裡被怎樣？大聲一點，後面聽不到。」', ['……', '（說出來）']], ['「下藥強暴，不是妳情我願的嗎？」', ['不是', '……']], ['「妳是不是在裝可憐啊？」', ['我沒有', '……']], ['「妳看起來很正常啊，為什麼要辦身障手冊？智力測驗也沒問題啊？」', ['我有診斷書', '……']], ['「沒在大醫院看半年不能申請。申請還要至少四個月。」', ['我現在就沒有錢了', '好']], ['「精神家暴難以舉證。妳父母收入算高吧？名下還有房子，不可能辦低收入戶啦。」', ['那是他們的錢', '我想離開那裡']], ['「妳為什麼要去騙人民的納稅錢？好好賺錢很難嗎？」', ['我沒有騙', '對不起']], ['「好手好腳的，憑什麼要養妳？」', ['……', '謝謝']]];
      const next = () => { if (over) return; at += 1; if (at >= Q.length) { over = true; ans.innerHTML = ''; talk.textContent = ''; later(500, () => { el.insertAdjacentHTML('beforeend', '<strong class="stamp">退件</strong>'); air?.stamp(); S()?.stamp?.(); navigator.vibrate?.(130); }); later(2900, () => { led.textContent = '0414'; S()?.queue?.(); talk.textContent = '「別再動那些沒用的心思了。下一位。」'; }); end(6400); return; } talk.textContent = Q[at][0]; talk.classList.toggle('sd', at === 3); if (at === 2) { heads.classList.add('turn'); S()?.rub(1.3); } if (at) air?.back(); ans.innerHTML = ''; Q[at][1].forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.onclick = () => { S()?.key(); next(); }; ans.appendChild(b); }); const my = at; later(6500, () => { if (at === my) next(); }); };
      later(1900, () => { led.textContent = '0414'; S()?.queue?.(); }); later(3000, () => { talk.textContent = '「過號了，重抽。」'; }); later(4700, () => { mine.textContent = '0587'; S()?.key(); }); [0, 1, 2, 3, 4, 5].forEach(i => later(5300 + i * 170, () => { led.textContent = ['0419', '0436', '0471', '0522', '0560', '0587'][i]; S()?.key(); })); later(6700, next);
    },
    cutaway() {
      const el = layer('sc-photo sc-cutaway', `<img src="arg/assets/img/observation/${any(['ward13-corridor-2016.webp', 'ward13-procedure-2016.webp', 'ward13-night-round-2016.webp'])}" alt="">`); cut(); S()?.tube?.(); later(1500, () => { el.querySelector('img').style.transform = 'scale(1.5)'; S()?.key(); }); end(1900);
    },
    again() {
      const ps = [...document.querySelectorAll('#current-text p')], p = ps[ps.length - 1]; if (!p || p.textContent.length < 8) return stop(); const added = []; undo.push(() => added.forEach(n => n.remove()));
      const forms = [x => x, x => x.replace(/我/g, '她'), x => x.replace(/她/g, '妳').replace(/我/g, '妳'), () => '你已經讀過這一段了。']; forms.forEach((f, i) => later(900 + i * 1500, () => { const n = document.createElement('p'); n.className = 'now'; n.textContent = f(p.textContent); p.parentNode.appendChild(n); added.push(n); const box = document.getElementById('text-container'); box.scrollTop = box.scrollHeight; S()?.tap(); })); end(9500);
    },
    same(word = '都一樣') { const list = [...document.querySelectorAll('#choices-container .choice-btn')]; if (!list.length) return stop(); const was = list.map(b => b.innerHTML); undo.push(() => list.forEach((b, i) => { b.innerHTML = was[i]; })); list.forEach((b, i) => later(300 + i * 380, () => { b.textContent = word; S()?.key(); })); end(4200); },
    smile() {
      const el = layer('sc-smile'); const put = (x, y, i, n) => later(200 + i * 46, () => { const s = document.createElement('b'); s.textContent = '笑啊'; s.style.cssText = `left:${x}%;top:${y}%`; el.appendChild(s); if (i % 5 === 0) S()?.scratch(); if (i === n - 1) { later(900, () => { el.classList.add('wide'); S()?.tear(); }); later(3300, () => { el.innerHTML = '<p>露出笑容啊。</p>'; cut(); }); end(5600); } });
      const pts = [], flat = innerWidth < 860 ? 0.5 : 1; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; pts.push([30 + Math.cos(a) * 5, 28 + Math.sin(a) * 7]); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; pts.push([66 + Math.cos(a) * 5, 28 + Math.sin(a) * 7]); } for (let i = 0; i < 26; i++) { const u = i / 25; pts.push([12 + u * 72, (flat < 1 ? 46 : 52) + Math.sin(u * 3.1416) * 32 * flat]); } pts.forEach(([x, y], i) => put(x, y, i, pts.length));
    }
  };

  const SCENES = {
    p1_6: ['bug'], p2_1: ['flee'], p2_4: ['blink'], p3_1: ['flip'], p1_5: ['numb'], end_sai_choice_a: ['numb'], end_sai_choice_b: ['numb'], p1_recording: ['record'], p3_2: ['storm'], p3_hina: ['sold'], p1_verify: ['typing'], p3_contract_read: ['consent'], p4_witness: ['stitch'], p4_form: ['consent'], p3_contract_keep: ['feet'], p3_contract_delegate: ['days'], diagnosis: ['rewrite', '到。到。到。到。到。到。'],
    end_mizore_2: ['peek'], end_mizore_5: ['rewrite', '我不是那個角色。'], end_yura_3: ['crack'], end_yura_5: ['rewrite', '我討厭我自己我討厭我自己我討厭我自己'], end_yura_6: ['five', 'nose', '大家都說，鼻子最像。把它拿下來。'], end_roro_2: ['tee'], end_roro_3: ['unsent'], end_roro_3b: ['counter'], p4_2: ['five', 'nail', '指甲縫裡，有東西。把它掀開。'], end_roro_5: ['frozen'], end_roro_6: ['voicemail'], end_mizore_3: ['snow'], end_mizore_2b: ['search'], end_yura_4: ['lock'], end_zetsu_6: ['inhale'], end_ekuro_4: ['inhale'], end_ekuro_5: ['gash'], end_ekuro_6: ['slide'], end_mahiru_4: ['teeth'], end_mahiru_5: ['fall'], end_zetsu_5: ['roll'], end_hina_5: ['cluster'], end_sai_1b: ['sewn'], end_mizore_4: ['gag'], end_roro_4: ['dents'], end_mahiru_6: ['loading'], end_sai_2b: ['five', 'ear', '「聽過他聲音的那一隻，也不要了吧？」'], end_sai_5: ['days'], end_yoi_5: ['blink'], end_hina_3b: ['price'], end_mizore_choice_a: ['again'], end_mizore_choice_b: ['hair'], end_hina_6: ['feet'], end_rinbaku_cage_5: ['torch'],
    end_zetsu_2: ['captcha'], end_zetsu_4: ['drop'], end_ekuro_3: ['hug'], end_mahiru_2: ['storm', '哈哈哈哈'], end_mahiru_3: ['smile'], end_sai_2: ['under'], end_sai_3: ['erase'], end_sai_4: ['bug', 'fly'], end_yura_7: ['selfie'], end_mizore: ['prompter'], end_zetsu: ['encore'], end_ekuro: ['tuck'], end_mahiru: ['joke'], end_sai: ['sort'], end_yoi_3b: ['drowse'], end_hina_4: ['cutaway'], end_yoi: ['sway'], end_yoi_2: ['sink'], end_yoi_3: ['pull'], end_yoi_4: ['blink'], end_hina: ['sale'], end_hina_2: ['peek'], end_hina_3: ['sold', '這是我的'],
    end_rinbaku_cage_3: ['home'], end_rinbaku_cage: ['knock']
  };
  const POOL = ['blink', 'hands', 'bug', 'call', 'frozen', 'rewrite', 'dark', 'shadow', 'pull', 'flip', 'hair', 'peek', 'crack', 'knock', 'erase', 'storm', 'sink', 'cutaway', 'again', 'same', 'lock', 'typing', 'torch', 'snow', 'loading', 'feet', 'zoomout', 'days', 'inhale', 'slide', 'teeth', 'stitch', 'eggs', 'voicemail', 'consent', 'search', 'drop', 'grab', 'numb', 'torn', 'fall', 'roll', 'lick', 'under', 'gash', 'truth'];
  const MOVES = new Set(['flip', 'pull', 'split', 'drop', 'smile', 'zoomout', 'inhale']);
  const HERS = { mizore: ['truth', 'prompter', 'rewrite'], yura: ['truth', 'selfie', 'torn', 'hands', 'crack'], roro: ['truth', 'record', 'frozen'], zetsu: ['encore', 'flip', 'smile'], ekuro: ['truth', 'tuck', 'hug', 'inhale'], mahiru: ['truth', 'joke', 'teeth', 'loading'], sai: ['truth', 'sort', 'split', 'consent'], yoi: ['truth', 'drowse', 'lick', 'sink'], hina: ['price', 'sold', 'sale'], rinbaku: ['truth', 'home', 'knock', 'typing'] };
  let sceneAt = Date.now(), moves = 0; addEventListener('pointermove', () => { moves += 1; }, { passive: true });
  const recent = () => { try { return JSON.parse(localStorage.getItem('ward13_scares') || '[]'); } catch { return []; } };
  function room() { const box = ['nameplate', 'text-container'].map(id => document.getElementById(id)?.getBoundingClientRect()).filter(r => r?.height).map(r => r.top); return { side: innerWidth >= 860 || innerWidth > innerHeight, right: document.querySelector('.story-column')?.getBoundingClientRect().right || 0, top: Math.min(innerHeight, ...box) }; }
  const CALM = new Set(['smile', 'captcha', 'call', 'hair', 'sale', 'tee', 'sold', 'maggots', 'stitch', 'consent', 'search', 'unsent', 'voicemail', 'encore', 'joke', 'five', 'flee', 'counter', 'picture', 'hers', 'truth', 'grab', 'closer', 'lens', 'sway', 'rewrite']);
  function run(id, args = []) { if (!SC[id]) return; if (calm.matches && MOVES.has(id)) id = 'dark', args = []; stop(); busy = true; was = id; if (CREEP.includes(id)) soon(here()); document.getElementById('interface-haunt')?.classList.remove('visible'); localStorage.setItem('ward13_scares', JSON.stringify([...recent(), id].slice(-12))); mark(id); pace(id); SC[id](...args); window.W13Tint?.play(id); }
  const blocked = () => !G().classList.contains('active') || document.hidden || !logOverlay.classList.contains('hidden') || document.querySelector('.interlude, .face-scare, .word-scare, .sc, .ping');
  function whenStill(nodeId, fn, least = 1300) { const from = Date.now(), r = Math.random(), need = r < 0.35 ? rnd(60, 260) : r < 0.75 ? rnd(500, 1700) : rnd(1800, 3000); let quiet = 0; every(150, off => { if (gameState.currentNode !== nodeId) { off(); return; } quiet = isTyping || blocked() || (window.W13Ready && Date.now() - from < 20000 && !W13Ready.ok(here())) ? 0 : quiet + 150; if (Date.now() - from > least && quiet >= need) { off(); fn(); } }); }
  function hit(who, o = {}) { stop(); busy = true; mark('o:lunge'); strike(who, { ms: rnd(420, 720), black: rnd(260, 520), force: true, ...o }); return 1300; }
  function surprise(nodeId) { const used = recent(), mine = (HERS[$('character-stage')?.dataset.char] || []).filter(id => !used.includes(id)); if (Math.random() < 0.45) { gross(nodeId); return; } if (mine.length && Math.random() < 0.65) { whenStill(nodeId, () => run(any(mine)), rnd(2500, 8000)); return; } const pool = [...POOL, ...(PICTURES.some(p => p.at === '*') ? ['picture'] : [])].filter(id => !used.includes(id)); whenStill(nodeId, () => run(any(pool.length ? pool : POOL)), rnd(900, 7000)); }
  const GROSS = ['fall', 'roll', 'lick', 'under', 'gash', 'torn', 'dents', 'sewn', 'cluster', 'gag', 'truth', 'eggs', 'bug', 'teeth', 'hair', 'stitch'];
  function gross(nodeId) { const used = recent(), list = GROSS.filter(id => !used.includes(id)); whenStill(nodeId, () => run(any(list.length ? list : GROSS)), rnd(2500, 8000)); }
  let owe = '';
  function owed(nodeId) { if (!owe || SCENES[nodeId]?.[0] !== 'tee') return false; if (owe === 'due') run('tee'); return true; }
  function scene(nodeId) { sceneAt = Date.now(); owe = SCENES[nodeId]?.[0] === 'tee' ? 'due' : ''; const pic = PICTURES.find(p => p.at === nodeId); if (pic) { whenStill(nodeId, () => run('picture', [pic])); return true; } const plan = SCENES[nodeId]; if (!plan) return false; if (plan[0] === 'sold') { run('sold', plan.slice(1)); return true; } whenStill(nodeId, () => { if (plan[0] !== 'tee' || owe === 'due') run(plan[0], plan.slice(1)); }); return true; }

  const swap = (el, text, ms) => { if (!el || !el.textContent.trim() || el.dataset.sub) return false; const was = el.textContent; el.dataset.sub = '1'; el.textContent = text; setTimeout(() => { if (el.textContent === text) el.textContent = was; delete el.dataset.sub; }, ms); return true; };
  const $ = id => document.getElementById(id);
  const SUBTLE = {
    name: () => { const el = $('character-name'), id = $('character-stage')?.dataset.char; return CAST[id] && !$('nameplate').classList.contains('hidden') && swap(el, '秋葉蒔', 700); },
    place: () => swap($('scene-location'), any(['十三樓', '妳的房間', '三坪', '同一條走廊']), 3200),
    menu: () => { const el = $('btn-menu'); return swap(el, '離不開', 2600); },
    save: () => { const el = $('btn-save'); return swap(el, '遺言', 1800); },
    mirror: () => { const img = $('character-portrait-img'); if ($('character-stage').classList.contains('hidden')) return false; img.style.scale = '-1 1'; setTimeout(() => { img.style.scale = ''; }, 9000); return true; },
    real: () => { if (G().dataset.phase === 'phase-1') return false; const p = fuse('real'); if (!p) return false; undo.pop(); p.style.opacity = 0; requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transition = 'opacity 11s ease-in'; p.style.opacity = 1; })); const beat = () => document.querySelectorAll('#current-text p').length, n0 = beat(), t0 = Date.now(), id = setInterval(() => { const r = p.getBoundingClientRect(), near = moved > t0 + 6000 && Math.hypot(px - r.left - r.width / 2, py - r.top - r.height * 0.21) < r.width * 0.1; if (near || Date.now() - t0 > 6000 && beat() !== n0 || Date.now() - t0 > 40000 || !p.isConnected) { clearInterval(id); if (p.isConnected && Date.now() - t0 > 6000) S()?.squelch(0.5); p.remove(); } }, 200); return true; },
    skin: () => { if (G().dataset.phase === 'phase-1') return false; const d = document.createElement('div'); d.className = 'skin-wall'; d.style.backgroundImage = `url(${flesh('belly')})`; $('scene-bg').after(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = 0.5; })); setTimeout(() => { d.style.opacity = 0; }, 21000); setTimeout(() => d.remove(), 27000); return true; },
    gone: () => { const st = $('character-stage'); if (st.classList.contains('hidden')) return false; st.style.visibility = 'hidden'; setTimeout(() => { st.style.visibility = ''; }, 2600); return true; },
    closer: () => { const img = $('character-portrait-img'); if ($('character-stage').classList.contains('hidden')) return false; img.style.transition = 'scale 22s linear'; img.style.scale = '1.16'; setTimeout(() => { img.style.transition = ''; img.style.scale = ''; }, 24000); return true; },
    word: () => { const old = [...document.querySelectorAll('#current-text p:not(.now)')].filter(p => !p.children.length && /我/.test(p.textContent)); const p = any(old); return p ? swap(p, p.textContent.replace(/我/g, '她'), 6000) : false; },
    sense: () => { if (G().dataset.phase === 'phase-1') return false; const L10N_MAP = { ja: { '聞こえ': '触れ', '聞いて': '舐めて', '見えて': '匂って', '見ている': '嗅いでいる', '見た': '聞いた', '声': '味', '味': '声', '色': '温度' }, en: { heard: 'touched', hear: 'lick', saw: 'smelled', looking: 'sniffing', see: 'hear', voice: 'taste', taste: 'voice', sound: 'smell', color: 'warmth' }, ko: { '들렸': '만졌', '들려': '만져져', '보였': '맡아졌', '보고 있': '맡고 있', '봤': '들었', '목소리': '맛', '냄새': '소리', '색': '온도' }, 'zh-Hans': { '听见': '摸到', '听到': '舔到', '看见': '闻到', '看着': '闻着', '看到': '听到', '声音': '味道', '味道': '声音', '颜色': '温度', '闻起来': '听起来' } }, map = L10N_MAP[window.W13_LANG] || (() => { const L10N_ZH = { '聽見': '摸到', '聽到': '舔到', '看見': '聞到', '看著': '聞著', '看到': '聽到', '聲音': '味道', '味道': '聲音', '顏色': '溫度', '聞起來': '聽起來' }; return L10N_ZH; })(), re = new RegExp(window.W13_LANG === 'en' ? `\\b(?:${Object.keys(map).join('|')})\\b` : Object.keys(map).join('|'), 'g'); const p = any([...document.querySelectorAll('#current-text p:not(.now)')].filter(x => !x.children.length && x.textContent.search(re) >= 0)); return p ? swap(p, p.textContent.replace(re, m => map[m]), 14000) : false; },
    wake: () => { const p = any([...document.querySelectorAll('#current-text p:not(.now)')]); if (!p) return false; p.classList.add('woken'); setTimeout(() => p.classList.remove('woken'), 3500); return true; },
    hush: () => { const v = S()?.dip; if (!v) return false; v(5200); return true; },
    seat: () => { const c = $('choices-container'); if (!c.classList.contains('active') || c.querySelector('.ghost-choice')) return false; const b = document.createElement('div'); b.className = 'ghost-choice'; b.textContent = '　'; const go = e => { e.stopPropagation(); b.remove(); }; b.onpointerover = go; b.onclick = go; c.appendChild(b); return true; },
    icon: () => { const l = document.querySelector('link[rel~="icon"]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' })), was = l.href; l.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#fff" d="M1 16Q16 2 31 16Q16 30 1 16"/><circle cx="16" cy="16" r="7" fill="#8c1b12"/><circle cx="16" cy="16" r="3"/></svg>'); setTimeout(() => { l.href = was; }, 9000); return true; },
    notitle: () => { const was = document.title; document.title = '\u200b'; setTimeout(() => { if (document.title === '\u200b') document.title = was; }, 8000); return true; },
    swapchoice: () => { const c = $('choices-container'), b = c.querySelectorAll('.choice-btn'); if (!c.classList.contains('active') || b.length < 2) return false; c.insertBefore(b[b.length - 1], b[0]); return true; },
    lean: () => { const img = $('character-portrait-img'); if ($('character-stage').classList.contains('hidden')) return false; img.style.transition = 'rotate 7s'; img.style.rotate = '-3.500deg'; setTimeout(() => { img.style.rotate = ''; setTimeout(() => { img.style.transition = ''; }, 7000); }, 9000); return true; },
    dim: () => { const st = $('character-stage'); if (st.classList.contains('hidden')) return false; st.style.transition = 'filter 5s'; st.style.filter = 'brightness(.35)'; setTimeout(() => { st.style.filter = ''; }, 8000); return true; },
    big: () => { const p = any([...document.querySelectorAll('#current-text p:not(.now)')].filter(x => !x.children.length && x.textContent.length > 10)); if (!p) return false; const was = p.textContent, k = Math.floor(Math.random() * was.length); p.innerHTML = `${was.slice(0, k)}<span style="font-size:1.4em;line-height:1">${was[k]}</span>${was.slice(k + 1)}`; setTimeout(() => { if (p.isConnected) p.textContent = was; }, 6000); return true; },
    breathtext: () => { const c = $('current-text'); c.animate([{ letterSpacing: '0' }, { letterSpacing: '.09em' }, { letterSpacing: '0' }], { duration: 7000, easing: 'ease-in-out' }); return true; },
    hole: () => { const p = any([...document.querySelectorAll('#current-text p:not(.now)')].filter(x => !x.children.length && x.textContent.length > 12)); return p ? swap(p, p.textContent.replace(/[^，。「」…！？、“”.,!?\s]/g, '　'), 3600) : false; },
    more: () => { const el = document.querySelector('#advance-prompt span'); return swap(el, '還要嗎', 2400); },
    help: () => swap($('btn-game-settings'), '求救', 1500),
    auto: () => swap($('btn-auto'), '她按的', 1800),
    stay: () => swap($('btn-skip'), '別走', 1800),
    photo: () => swap($('btn-roster'), '遺照', 1500),
    unread: () => swap($('btn-log'), '回頭', 2000),
    role: () => $('nameplate').classList.contains('hidden') ? false : swap($('character-role'), any(['沒有這個人', '在你後面', '已經死了']), 1300),
    chapter: () => swap($('phase-indicator'), '十三', 2600),
    select: () => { const p = any([...document.querySelectorAll('#current-text p')]); if (!p || touch.matches) return false; const r = document.createRange(); r.selectNodeContents(p); const s = getSelection(); s.removeAllRanges(); s.addRange(r); setTimeout(() => s.removeAllRanges(), 1700); return true; },
    wait: () => { if (touch.matches) return false; G().style.cursor = 'none'; setTimeout(() => { G().style.cursor = ''; }, 1800); return true; },
    scroll: () => { const b = $('text-container'); if (b.scrollHeight - b.clientHeight < 40) return false; b.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }), 2600); return true; },
    tint: () => { const b = $('scene-bg'); b.style.transition = 'filter 9s'; b.style.filter = 'hue-rotate(-38deg) saturate(1.4)'; setTimeout(() => { b.style.filter = ''; }, 11000); return true; },
    whisper: () => { S()?.dip?.(3000); setTimeout(() => S()?.breath(), 1200); return true; },
    fly: () => { if (!S()?.on) return false; S().flies(1.6); return true; },
    time: () => { const d = new Date(); return swap($('scene-location'), `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, 4000); }
  };
  let lastSubtle = [];
  function subtle() {
    if (busy || skipMode) return;
    if (document.querySelector('.sc,.face-scare,.word-scare,.interlude') || Date.now() - (window.W13Pace?.lately?.() || 0) < 9000) return; const phase = G().dataset.phase, odds = { 'phase-1': isArchivePolluted() ? 0.05 : 0.02, 'phase-2': 0.07, 'phase-3': 0.05, 'phase-4': 0.09 }[phase] ?? 0.07;
    if (Math.random() > odds * (0.5 + 0.12 * (window.W13Pace?.week?.() || 0))) return;
    later(rnd(600, 2600), () => { const ids = Object.keys(SUBTLE).filter(id => !lastSubtle.includes(id)).sort(() => Math.random() - 0.5); for (const id of ids) if (SUBTLE[id]()) { lastSubtle = [...lastSubtle, id].slice(-14); mark('s:' + id); return; } });
  }

  const OLD = ['lunge', 'late', 'crawl', 'stare', 'shed', 'many', 'burst', 'spill', 'snap', 'fingers', 'word', 'flood', 'ear', 'flash', 'ping', 'wall', 'roll', 'copy', 'menu', 'behind'];
  const GAMES = ['door', 'breath', 'say', 'wipe', 'sneak', 'flee', 'round', 'slit'];
  const PLUS = { big: [], small: [] }, ASIDE = new Set(['picture', 'hers', 'cursor', 'dim3']), main = () => [...Object.keys(SC).filter(id => !ASIDE.has(id)), ...['lunge', 'late', 'crawl', 'stare', 'shed', 'many', 'burst', 'spill', 'snap', 'fingers', 'word', 'flood', 'wall'].map(k => 'o:' + k)];
  function add(more, big = [], small = []) { Object.assign(SC, more); PLUS.big.push(...big); PLUS.small.push(...small); }
  const ALL = [...Object.keys(SC).filter(id => id !== 'picture'), ...Object.keys(SUBTLE).map(id => 's:' + id), ...OLD.map(id => 'o:' + id), ...GAMES.map(id => 'g:' + id)];
  function seen() { try { return new Set(JSON.parse(localStorage.getItem('ward13_scared') || '[]')); } catch { return new Set(); } }
  function mark(id) { const s = seen(); if (s.has(id)) return; s.add(id); localStorage.setItem('ward13_scared', JSON.stringify([...s])); }

  let quietUntil = 0;
  function mayInterrupt() {
    const phase = G().dataset.phase; if (phase === 'phase-3') return true;
    if (isTyping || busy || Date.now() < quietUntil || document.querySelector('.ping, .word-scare, .face-scare, .interlude')) return false;
    quietUntil = Date.now() + ({ 'phase-1': 30000, 'phase-2': 15000, 'phase-4': 40000 }[phase] || 20000); return true;
  }

  const relief = e => {
    if (!eased) return; const ago = Date.now() - eased; if (ago < 900) return; eased = 0; if ((gameState.history?.length || 0) < 3) once = 0; const w = window.W13Pace?.week?.() || 0; if (once >= (w < 3 ? 1 : w < 7 ? 2 : 3) || calm.matches || ago > 12000 || Math.random() > 0.7 || !G().classList.contains('active') || e.target.closest?.('.ui-controls,.modal,.panel') || cornerQuiet()) return;
    once += 1; const go = () => { if (busy || !G().classList.contains('active') || cornerQuiet() || document.querySelector('.sc,.face-scare,.interlude,.timed,.word-scare')) return; if (!window.W13Pace?.leap?.()) return; busy = true; strike(here(), { ms: 420, black: 260, force: true }); }; setTimeout(go, 170);
  };
  addEventListener('pointerdown', relief, { capture: true, passive: true }); addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') relief(e); }, true);

  const COPY = ['你要把這句話拿去給誰看？', '不要傳出去。拜託。', '（她把紙壓住了）'];
  document.addEventListener('copy', e => { if (!G().classList.contains('active') || !isArchivePolluted()) return; mark('o:copy'); e.preventDefault(); e.clipboardData.setData('text/plain', any(COPY)); });
  let menus = 0;
  G().addEventListener('contextmenu', e => {
    menus += 1; if (menus % 2 === 0) return; mark('o:menu'); e.preventDefault(); e.stopPropagation(); document.querySelector('.sc-menu')?.remove();
    const m = document.createElement('div'); m.className = 'sc-menu'; m.style.left = `${Math.min(e.clientX, innerWidth - 210)}px`; m.style.top = `${Math.min(e.clientY, innerHeight - 230)}px`;
    const items = { '上一頁': '回不去了', '重新整理': '她會重新開始哭', '另存新檔': '她不想被存下來', '檢查': '正在檢查你' };
    m.innerHTML = Object.keys(items).map(t => `<button type="button">${t}</button>`).join(''); G().appendChild(m);
    m.querySelectorAll('button').forEach(b => { b.onclick = ev => { ev.stopPropagation(); b.textContent = items[b.textContent] || b.textContent; S()?.breath(); setTimeout(() => m.remove(), 1500); }; });
    setTimeout(() => addEventListener('pointerdown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); removeEventListener('pointerdown', off); } }), 50);
  });
  let backs = 0;
  document.getElementById('btn-close-log')?.addEventListener('click', () => { backs += 1; const st = $('character-stage'); if (backs % 3 !== 2 || !isArchivePolluted() || st.classList.contains('hidden')) return; mark('o:behind'); const el = layer('sc-behind', `<img src="${portraitSrc(st.dataset.char, 'face')}" alt="">`); setTimeout(() => el.remove(), 1300); });
  window.W13Scares = { code: id => SC[id] ? String(SC[id]) : '', kit: { now, layer, later, every, stop, end, S, rnd, any, undo: fn => undo.push(fn), hold: () => { busy = true; }, fuse, motion, at: () => [px, py], here, EYES, MOUTH, rate, strike, soon, encore, get due() { return !!due; } }, hit, add, plus: PLUS, get hundred() { return main(); }, whenStill, mark, seen, all: ALL, note, scene, own: id => SCENES[id], owed, surprise, gross, subtle, stop, run, mayInterrupt, get list() { return Object.keys(SC); } };
})();
