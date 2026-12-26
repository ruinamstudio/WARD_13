// 這隻手，不是你的。
(function () {
  'use strict';
  const $ = id => document.getElementById(id), box = $('choices-container'), A = window.W13Aside; if (!box || !A) return;
  const touch = matchMedia('(hover: none)'), S = () => window.W13Sound || {}, rnd = (a, b) => a + Math.random() * (b - a), cl = v => Math.max(0, Math.min(1, v)), io = t => { t = cl(t); return t * t * (3 - 2 * t); }, zz = ms => new Promise(f => setTimeout(f, ms));
  const soft = () => document.documentElement.classList.contains('soft-flash') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = innerWidth / 2, my = innerHeight / 2, moved = 0, busy = false, pass = false, tried = {}, eased = {};
  ['pointermove', 'pointerdown'].forEach(k => addEventListener(k, e => { mx = e.clientX; my = e.clientY; moved = Date.now(); }, { passive: true, capture: true }));
  const live = b => b.isConnected && box.classList.contains('active');
  const mine = () => window.W13Face?.hand ? window.W13Face.hand('akiba_mai') : Promise.resolve('');
  const fingers = (n, cls) => { const d = document.createElement('div'); d.className = `grip ${cls}`; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<img alt="">'.repeat(n); const put = u => d.querySelectorAll('img').forEach(i => { i.src = u; }); mine().then(u => put(u || 'arg/assets/img/flesh/finger.webp'), () => put('arg/assets/img/flesh/finger.webp')); document.body.append(d); return d; };
  function speak(b, text, ms) {
    const kept = [...b.childNodes], p = document.createElement('span'); p.className = 'grip-line'; p.textContent = text; b.style.minHeight = `${b.offsetHeight}px`; b.replaceChildren(p); b.setAttribute('aria-live', 'polite');
    setTimeout(() => { if (p.parentNode !== b) return; b.replaceChildren(...kept); b.style.minHeight = ''; }, ms);
  }
  // 有游標：抓著往旁邊拉。沒有游標：蓋住。
  async function drag(b, slow) {
    const r = b.getBoundingClientRect(), other = [...box.querySelectorAll('.choice-btn:not(.odd):not(.locked)')].at(-1), o = other?.getBoundingClientRect(), c = document.createElement('div'); c.className = 'slip-cur grip-cur'; c.innerHTML = '<svg viewBox="0 0 20 28"><path d="M1 1v21l5-5 4 9 4-2-4-8h7z"/></svg>'; document.body.append(c); document.documentElement.classList.add('slip-hide');
    const x0 = cl((mx - r.left) / r.width) * r.width + r.left, y0 = cl((my - r.top) / r.height) * r.height + r.top, x1 = o ? Math.min(o.right - 20, x0 + 60) : x0 + 40, y1 = o ? o.top + o.height / 2 : r.top - 70;
    const put = (x, y) => { c.style.transform = `translate(${x}px,${y}px)`; }, walk = (ms, f) => new Promise(done => { const t0 = performance.now(); (function go() { const u = cl((performance.now() - t0) / ms); f(u); u < 1 && live(b) ? requestAnimationFrame(go) : done(); })(); });
    await walk(slow ? 420 : 180, () => put(x0 + (soft() ? 0 : rnd(-1.5, 1.5)), y0)); S().rub?.(slow ? 1 : 0.6); navigator.vibrate?.(30);
    await walk(slow ? 2300 : 560, u => { const j = soft() ? 0 : slow ? 3.4 : 1.2, back = slow ? 0.12 * Math.sin(u * Math.PI * 3) * (1 - u) : 0, k = io(u) - back; put(x0 + (x1 - x0) * k + rnd(-j, j), y0 + (y1 - y0) * k + rnd(-j, j)); });
    const at = moved; await walk(slow ? 900 : 500, () => put(x1 + (slow && !soft() ? rnd(-1.6, 1.6) : 0), y1)); const t0 = Date.now(); while (moved === at && Date.now() - t0 < 6000 && live(b)) await zz(40);
    c.remove(); document.documentElement.classList.remove('slip-hide');
  }
  async function cover(b, slow) {
    const h = fingers(4, `over${slow && !soft() ? ' shake' : ''}`), lay = () => { const r = b.getBoundingClientRect(), x = Math.max(r.left + r.width * 0.42, innerWidth - 230); h.style.cssText = `left:${x}px;top:${r.top + r.height / 2}px;width:${(innerWidth - x) / 0.62}px`; }; lay(); requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in'))); S().tap?.(); navigator.vibrate?.(40);
    const t0 = Date.now(), most = slow ? 2100 : 1100; while (Date.now() - t0 < most && live(b)) { await zz(60); lay(); } S().rub?.(0.6); h.classList.remove('in'); setTimeout(() => h.remove(), 900);
  }
  async function refuse(b, last) {
    busy = true; const line = last ? '「拜託。」' : '「……不要用我的手。」'; if (touch.matches) { await cover(b, last); if (live(b)) speak(b, line, 2600); } else { setTimeout(() => { if (live(b)) speak(b, line, last ? 4200 : 2800); }, last ? 900 : 420); await drag(b, last); } busy = false;
  }
  const TIP = [[16, 62, -24], [31, 38, -8], [45, 30, 2], [59, 38, 10], [75, 66, 38]];
  async function prints(b) {
    busy = true; const d = document.createElement('i'); d.className = 'grip-prints'; d.setAttribute('aria-hidden', 'true'); b.append(d);
    for (const [x, y, a] of TIP) { if (!live(b)) break; const rings = [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="14" cy="${19 + i * 0.7}" rx="${11.5 - i * 2.05}" ry="${16 - i * 2.8}"/>`).join(''); d.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 28 38" style="left:${x}%;top:${y}%;rotate:${a}deg">${rings}</svg>`); S().tap?.(); await zz(110); }
    navigator.vibrate?.(50); await zz(1500); busy = false;
  }
  const state = () => { try { return JSON.parse(localStorage.getItem('ward13_grip')) || {}; } catch { return {}; } };
  box.addEventListener('click', e => {
    if (pass) return; const b = e.target.closest?.('.choice-btn'); if (!b) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (busy) { stop(); return; }
    const at = gameState.currentNode, n = tried[at] || 0;
    if (!b.classList.contains('odd')) { if (!n || b.disabled || state().thanks) return; const odd = box.querySelector('.odd'); if (!odd) return; stop(); busy = true; localStorage.setItem('ward13_grip', JSON.stringify({ thanks: 1 })); tried[at] = 0; speak(odd, '「……謝謝。」', 9000); S().breath?.(); setTimeout(() => { busy = false; if (!live(b)) return; pass = true; b.click(); pass = false; }, 1700); return; }
    const most = A.said(at) ? 1 : 2; stop();
    if (n < most) { tried[at] = n + 1; refuse(b, n + 1 === most && most > 1); return; }
    tried[at] = 0; prints(b).then(() => { if (!live(b)) return; pass = true; b.click(); pass = false; });
  }, true);
  new MutationObserver(() => { if (box.querySelector('.odd')) mine().catch(() => { }); }).observe(box, { childList: true });
  // 停太久
  let over = 0; setInterval(() => {
    if (touch.matches || busy || document.hidden || document.querySelector('.sc,.interlude,.face-scare')) { over = 0; return; } const b = box.classList.contains('active') && box.querySelector('.choice-btn.odd'), at = gameState?.currentNode; if (!b || !b.matches(':hover') || eased[at]) { over = 0; return; }
    over += 500; if (over < 6500) return; over = 0; eased[at] = 1; if (Math.random() < 0.5) { busy = true; drag(b, true).then(() => { busy = false; }); }
  }, 500);
  let gripping = 0;
  function skip() {
    if (gripping) return true; if (gameState.heard || !gameState.history?.some(h => /^aside_/.test(h.node || ''))) return false; const b = $('btn-skip'); if (!b) return false;
    gameState.heard = 1; gripping = 1; const h = fingers(3, 'up'), lay = () => { const r = b.getBoundingClientRect(); h.style.cssText = `left:${r.left + r.width / 2}px;top:${Math.max(r.top - 26, innerHeight - 92)}px`; }; lay(); requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in'))); S().tap?.(); navigator.vibrate?.(40); showSlip('「你至少聽她說完。」');
    setTimeout(() => { h.classList.remove('in'); gripping = 0; setTimeout(() => h.remove(), 900); }, 5200); return true;
  }
  window.W13Held = { skip, get busy() { return busy; } };
})();
