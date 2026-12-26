(function () {
  'use strict';
  for (const n of ['localStorage', 'sessionStorage']) {
    try { window[n].getItem(''); } catch {
      const m = new Map();
      try { Object.defineProperty(window, n, { configurable: true, value: { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } } }); } catch { }
    }
  }
  try { const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { try { put.call(this, k, v); } catch { } }; } catch { }
  try { if (localStorage.getItem('ward13_soft') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('soft-flash'); } catch { }
  if (!('W13Scares' in window) && document.documentElement) addEventListener('dragstart', e => { if (e.target?.closest?.('img,canvas,svg,picture,a:has(img)')) e.preventDefault(); }, true);
  try { const buzz = navigator.vibrate?.bind(navigator); if (buzz) navigator.vibrate = p => navigator.userActivation && !navigator.userActivation.hasBeenActive ? false : buzz(p); } catch { }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    const made = [], Kept = new Proxy(AC, { construct(T, args) { const c = new T(...args); made.push(c); return c; } });
    try { window.AudioContext = Kept; window.webkitAudioContext = Kept; } catch { }
    const wake = () => { if (!document.hidden) made.forEach(c => { if (c.state !== 'running' && c.state !== 'closed') try { c.resume()?.catch?.(() => { }); } catch { } }); };
    ['touchend', 'click', 'keydown'].forEach(k => addEventListener(k, wake, { capture: true, passive: true })); addEventListener('pageshow', wake);
  }
  const DIR = { ja: '', zh: 'zh/', 'zh-Hans': 'zh-hans/', en: 'en/', ko: 'ko/' }, NAME = { ja: '日本語', en: 'English', ko: '한국어', zh: '繁體中文', 'zh-Hans': '简体中文' };
  const now = window.W13_LANG, get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (v, pick) => { try { localStorage.setItem('ward13_lang', v); if (pick) localStorage.setItem('ward13_lang_pick', v); } catch { } };
  if (!now) return;
  const here = new URL('../../', document.currentScript.src), root = now === 'ja' ? here : new URL('../', here);
  const to = lang => new URL(DIR[lang], root).href + location.href.slice(here.href.length);
  const go = lang => { if (!(lang in DIR) || lang === now) return; set(lang, true); location.href = to(lang); };
  const q = new URLSearchParams(location.search), ask = q.get('lang');
  if (ask !== null) { q.delete('lang'); const rest = q.toString(); history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash); }
  if (ask in DIR && ask !== now) { set(ask, true); window.W13Moved = true; location.replace(to(ask)); }
  else if (ask === now) set(now, true);
  else if (now !== 'ja') set(now);
  else {
    const want = get('ward13_lang_pick') || 'ja'; set(want);
    if (want !== 'ja' && want in DIR && !location.pathname.includes('/preview/')) { window.W13Moved = true; location.replace(to(want)); }
  }
  const fill = () => {
    document.querySelectorAll('select[data-lang]').forEach(s => { if (s.options.length) return; Object.entries(NAME).forEach(([k, n]) => s.add(new Option(n, k, k === now, k === now))); s.onchange = () => go(s.value); s.closest('[hidden]')?.removeAttribute('hidden'); });
    document.querySelectorAll('[data-lang-row]').forEach(d => { if (d.childElementCount) return; d.hidden = false; Object.entries(NAME).forEach(([k, n]) => { const b = document.createElement('button'); b.type = 'button'; b.lang = k; b.textContent = n; if (k === now) b.setAttribute('aria-current', 'true'); b.onclick = () => go(k); d.appendChild(b); }); });
  };
  document.addEventListener('DOMContentLoaded', fill);
  window.W13Lang = { go, fill, now, DIR, NAME };
})();
