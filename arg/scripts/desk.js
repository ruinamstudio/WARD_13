(function () {
  'use strict';
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch { return {}; } }, host = document.getElementById('pen'), T = window.W13_ELEVENTH;
  if (!get('ward13_odd').letters && !get('ward13_eleventh').back && !get('ward13_pen').v) { host.className = 'pen'; host.innerHTML = '<p class="pen-none">桌上沒有信。<br>聽說護理站有幾封，一直沒有人來領。<br><a href="nursing.html">去看看</a></p>'; return; }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const holiday = d => {
    const m = d.getMonth() + 1, md = `${m}/${d.getDate()}`, lang = document.documentElement.lang.slice(0, 2), next = new Date(d); next.setDate(d.getDate() + 1);
    const local = { ja: { '5/5': '農5/5', '7/7': '農7/7' }, ko: { '5/8': '8/8' } }[lang]?.[md]; if (local) return local;
    if (lang !== 'zh' && md === '8/8') return ''; if (/ja|en/.test(lang) && m === 6 && d.getDay() === 0 && d.getDate() > 14 && d.getDate() < 22) return '8/8';
    if (T.lunar['農1/1'].includes(iso(next))) return '農12/30';
    const moon = Object.keys(T.lunar).find(k => T.lunar[k].includes(iso(d))); if (moon && !(lang === 'ja' && /[57]\/[57]$/.test(moon))) return moon; if (m === 5 && d.getDay() === 0 && d.getDate() > 7 && d.getDate() < 15) return '母親節'; return `${m}/${d.getDate()}`;
  };
  const pen = window.W13Pen(host, { holiday, delay: () => window.__fast ? 0 : 4e4 + Math.random() * 5e4 }); document.addEventListener('visibilitychange', () => { if (!document.hidden) pen.check(); });
})();
