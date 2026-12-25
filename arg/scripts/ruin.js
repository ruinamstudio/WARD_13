// 沒有人在顧的地方，會自己壞掉。
(function () {
  'use strict';
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let seed = 1, bits = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const KEEP = '.night-visit,.odd-list,.odd-mail,.st-photos,form,button,select,input,[data-echo],.st-search,.ruin-tape,.echo-box,#arg-toast,.breadcrumb,.st-ban,.locale-picker,.sp-notice';
  const garble = s => { try { return new TextDecoder('shift_jis').decode(new TextEncoder().encode(s)).replace(/\uFFFD/g, '?').slice(0, Math.max(4, Math.round(s.length * 1.5))); } catch { return s; } };
  const TAPE = [null, null, '部分頁面目前無法正常顯示。敬請見諒。', '承辦人員已離職，本網站暫停更新。', '網站管理者：聯絡不上。', '本院已停止看診。仍在院內的病患，請自行回家。', '這裡已經沒有人了。除了她。'];
  function crumble(app, level, o) {
    root.dataset.ruin = String(level); root.toggleAttribute('data-left', Boolean(o.end)); document.querySelectorAll('.ruin-ivy').forEach(e => e.remove()); if (!level) return;
    const main = app.querySelector('main'), pub = app.querySelector('.st-wrap'); if (!main) return;
    seed = [...(o.view || 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 13;
    if (level >= 4) [['', document.body], [' left', document.body], [' near', app.querySelector('.site-footer') || document.body]].forEach(([c, to]) => { const v = document.createElement('div'); v.className = `ruin-ivy${c}`; v.setAttribute('aria-hidden', 'true'); to.appendChild(v); });
    if (!pub) return;
    if (TAPE[level]) { const n = document.createElement('p'); n.className = 'ruin-tape'; n.textContent = o.end ? '門沒有鎖。' : TAPE[level]; main.prepend(n); }
    const pics = [...app.querySelectorAll('.st-ban,.st-cover,.sp-hero img,.haunt-scan img')], lost = [0, 1, 1, 2, 3, 4, 5][level];
    pics.filter(p => !p.closest('.department-haunt')).map(p => [rnd(), p]).sort((a, b) => a[0] - b[0]).slice(0, lost).forEach(([, p]) => { if (p.closest('.sp-hero')) return; p.classList.add('lost'); });
    if (level >= 3) main.querySelectorAll('.st-table td,.sp-side td,.hospital-overview dd,.schedule-banner strong,.activity-panel strong').forEach(c => { if (c.closest('.sp-night,[data-echo]')) return; const r = rnd(); if (r < [0, 0, 0, 0.14, 0.34, 0.62, 0.9][level]) c.textContent = level === 3 && /[^－\s]/.test(c.textContent) && c.closest('.st-week') ? '休診' : '　'; });
    if (level >= 4) app.querySelectorAll('.system-label,.page-note,.footer-meta p,.st-size,.st-pdf span,.st-voice footer,.st-tel span,.st-hits span,.st-mags small,.st-notes li,.sp-purpose a,.site-topline>span').forEach(e => { if (rnd() > [0.2, 0.4, 0.62][level - 4] || e.closest(KEEP)) return; const n = [...e.childNodes].filter(x => x.nodeType === 3 && x.data.trim()).pop(); if (n) n.data = garble(n.data); });
    if (level >= 5) [...app.querySelectorAll('.st-mags article,.st-voice,.info-card,.audience-grid a,.activity-panel article,.news-archive article:not([data-echo]),.department-card,.st-tel,.st-tanzaku span,.st-faq')].forEach(e => { if (!e.closest('[data-echo]') && !e.querySelector('[data-echo],[data-odd-shoe],.clue-action,.dept-haunted-item,[href*="archive"],[href*="records"]') && rnd() < (level - 4) * 0.24) e.classList.add('taken'); });
    if (level >= 3) { const signs = [...app.querySelectorAll('.st-page h2,.sp-side h2,.sp-news h2,.st-side h2,.lined-heading,.st-ban,.st-tel,.sp-purpose a,.info-card,.department-card')].filter(e => !e.closest(KEEP.replace(',.st-ban', ''))); signs.forEach(e => { if (rnd() < [0.08, 0.16, 0.26, 0.34][level - 3]) { e.classList.add('sag'); e.style.setProperty('--tilt', `${(rnd() * 2.6 + 1.2) * (rnd() < 0.72 ? 1 : -1)}deg`); } }); }
    if (level >= 5) [...main.querySelectorAll('section:not(.night-visit):not([data-echo]),.st-table')].filter(e => !e.closest(KEEP)).forEach(e => { if (rnd() < (level - 4) * 0.12) e.classList.add('bare'); });
    if (level >= 3) app.querySelectorAll('.doctor-card:not([data-echo]) .doctor-photo img').forEach(img => { const f = img.closest('figure'); f.classList.add('loose'); f.addEventListener('click', () => { if (f.classList.contains('fell')) return; f.classList.add('fell'); const m = document.createElement('span'); m.className = 'photo-mark'; f.prepend(m); dust(f, 9); window.W13Sound?.scratch?.(); setTimeout(() => img.remove(), calm ? 0 : 1300); }); });
    if (level >= 4 && !crumble.on) { crumble.on = true; let y = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - y) > 420) { y = scrollY; dust(null, 5); } }, { passive: true }); }
  }
  function dust(at, n) {
    if (calm || bits > 26) return; const r = at?.getBoundingClientRect(), x0 = r ? r.left : Math.random() * innerWidth * 0.86, w = r ? r.width : 90, y0 = r ? r.top + r.height * 0.4 : -12;
    for (let i = 0; i < n; i++) { const s = document.createElement('i'), k = 3 + Math.random() ** 3 * 15, x = x0 + Math.random() * w; bits += 1; s.className = 'plaster'; s.style.cssText = `left:${x}px;top:${y0}px;width:${k}px;height:${k * (0.5 + Math.random() * 0.6)}px;clip-path:polygon(${[0, 1, 2, 3, 4].map(j => { const a = j / 5 * 6.28 + Math.random(); return `${50 + Math.cos(a) * 50}% ${50 + Math.sin(a) * 50}%`; }).join(',')})`; document.body.appendChild(s); s.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - 0.5) * 60}px,${innerHeight - y0 + 30}px) rotate(${Math.random() * 900 - 450}deg)` }], { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.45,0,.9,.6)', delay: Math.random() * 240, fill: 'both' }).onfinish = () => { bits -= 1; s.remove(); }; }
  }
  window.W13Ruin = crumble;
})();
