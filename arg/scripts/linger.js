(function () {
  'use strict';
  const $ = id => document.getElementById(id), title = $('title-screen'), phone = $('phone-screen'), warn = $('warning-screen'), S = () => window.W13Sound;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CALL = ['mizore', 'yura', 'roro', 'zetsu', 'ekuro', 'mahiru', 'sai', 'yoi', 'hina'], L10N_KANA = 'わたしはここにいる';
  let timers = [], undo = [], on = false;
  let off = 0; const later = (s, fn) => timers.push(setTimeout(fn, (s + off) * 1000));
  const swap = (el, text) => { if (!el) return; const old = el.textContent; el.textContent = text; undo.push(() => { if (el.textContent === text) el.textContent = old; }); };
  const add = (host, cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; host.appendChild(d); undo.push(() => d.remove()); return d; };
  const shown = el => el && el.classList.contains('active') && !el.classList.contains('hidden');
  const MENU = ['不要走', '她在後面', '不要看', '門鎖著', '看她'];
  function onTitle() {
    if (document.documentElement.dataset.hers || title.hasAttribute('data-dawn')) return;
    off = 0; const first = 17 + Math.random() * 9; later(first, () => { on = true; window.W13Still?.cover(); }); later(first + 27, () => window.W13Still?.uncover()); off = first - 8; const foot = $('global-patient-count'), sub = title.querySelector('.subtitle'), name = title.querySelector('.game-title');
    later(40, () => { on = true; if (foot?.textContent) swap(foot, foot.textContent.replace('12', '13')); });
    later(48, () => { const base = sub.textContent; undo.push(() => { sub.textContent = base; }); for (let i = 1; i <= 26; i++) later(i * 1.1, () => { sub.textContent = base + '虫'.repeat(i); }); });
    later(59, () => swap($('credits-easter-egg'), '秋葉蒔 正在輸入……'));
    later(68, () => { [...title.querySelectorAll('.menu-btn')].filter(b => b.offsetParent).forEach((b, i) => later(i * 1.6, () => { b.setAttribute('aria-label', b.textContent); undo.push(() => b.removeAttribute('aria-label')); swap(b, MENU[i % MENU.length]); S()?.key?.(); })); });
    later(78, () => { if (calm()) return; const d = add(title, 'linger-near'); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); });
    later(84, () => { const t = name.textContent; undo.push(() => { name.textContent = t; }); name.textContent = 'WARD_14'; S()?.tooth?.(); });
    later(94, () => { const d = add(title, 'linger-call', [...L10N_KANA].map((c, i) => `<b style="color:${CAST[CALL[i]].color};animation-delay:${i * 1.5}s">${c}</b>`).join('')); S()?.breath?.(); return d; });
    later(114, () => { const t = document.title; document.title = '她在看你'; undo.push(() => { document.title = t; }); S()?.knock?.(); });
    later(124, () => { if (calm()) return; const d = add(title, 'linger-real'); d.style.backgroundImage = `url(${window.W13Real?.url('peep') || ''})`; S()?.dip?.(900); setTimeout(() => d.remove(), 900); });
    later(136, () => add(title, 'linger-last', '<p>小蒔，妳還在嗎？</p>'));
  }
  function onPhone() {
    const box = $('phone-typing'), text = $('phone-typing-text'); const type = s => { if (!box.classList.contains('hidden') && text.textContent !== s && !on) return; box.classList.remove('hidden'); text.textContent = s; undo.push(() => { if (text.textContent === s) { box.classList.add('hidden'); text.textContent = ''; } }); };
    later(12, () => { type('戶成結衣正在輸入……'); on = true; });
    later(22, () => type('秋葉蒔正在輸入……'));
    later(32, () => { phone.querySelectorAll('.chat-row.mine small').forEach(s => swap(s, '已讀 1')); });
    later(42, () => { const imgs = [...phone.querySelectorAll('.chat-row img')]; imgs.forEach((im, i) => later(i * 0.7, () => { im.classList.add('linger-turn'); undo.push(() => im.classList.remove('linger-turn')); })); });
    later(56, () => { S()?.ping?.(); add(phone, 'linger-last', '<p>後面</p>'); });
  }
  function onWarn() { const n = warn.querySelector('.patient-note'); if (!n) return; later(25, () => { on = true; const old = n.innerHTML; undo.push(() => { n.innerHTML = old; }); n.innerHTML = 'Patient insists that someone is reading this.<br>This symptom has been documented.<br>You may stop pretending.'; }); }
  function clear() { off = 0; window.W13Still?.uncover(); timers.forEach(clearTimeout); timers = []; undo.reverse().forEach(f => f()); undo = []; on = false; }
  function start() { clear(); if (document.hidden) return; if (shown(title)) onTitle(); else if (shown(phone)) onPhone(); else if (shown(warn)) onWarn(); }
  let x = 0, y = 0, last = 0;
  const wake = () => { const now = Date.now(); if (!on && now - last < 400) return; last = now; start(); };
  addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) < 8) return; x = e.clientX; y = e.clientY; wake(); }, { passive: true, capture: true });
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(k => addEventListener(k, wake, { passive: true, capture: true })); document.addEventListener('visibilitychange', start);
  [title, phone, warn].filter(Boolean).forEach(el => new MutationObserver(start).observe(el, { attributes: true, attributeFilter: ['class', 'data-dawn'] })); start();
  window.W13Linger = { start, clear };
})();
