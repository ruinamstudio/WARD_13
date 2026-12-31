window.W13Pic = s => { let a = 0xdeadbeef ^ 13, b = 0x41c6ce57 ^ 13; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (b >>> 0).toString(36).padStart(7, "0") + (a >>> 0).toString(36).padStart(7, "0") + ".webp#" + s; };
(function () {
  'use strict';
  // 只要我假裝沒事，一切就真的沒事了，這是我的人生準則。
  for (const n of ['localStorage', 'sessionStorage']) {
    try { window[n].getItem(''); } catch {
      if (n === 'localStorage') window.W13_FORGETS = true;
      const m = new Map();
      try { Object.defineProperty(window, n, { configurable: true, value: { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } } }); } catch { }
    }
  }
  try { const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { try { put.call(this, k, v); } catch { } }; } catch { }
  try {
    const LIST = ['read', 'met', 'cg', 'side', 'said', 'visit_said', 'scares', 'scared', 'hers'], BOOK = ['endings', 'kids', 'odd', 'won', 'picks', 'grudge', 'grip', 'faces', 'interface_memory', 'caught', 'aside', 'save', 'bed', 'reply', 'arg_state_v3'];
    [...LIST, ...BOOK].forEach(n => { const k = `ward13_${n}`, v = localStorage.getItem(k); if (v === null) return; let x; try { x = JSON.parse(v); } catch { } if (!x || typeof x !== 'object' || Array.isArray(x) !== LIST.includes(n)) localStorage.removeItem(k); });
  } catch { }
  try { const look = document.createElement('style'); look.textContent = ':root{--arrow-pic:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAeklEQVR42u2WSwrAIAxEZ0Lvf+V0o9BabbtxZpMHIhohzy8CQMJItDqtAplpk+grYJOIa8MhEWOHWiJmnUqJWAVUEvEWVEjE14DdEscqQPLhAoBbV2CSlEPZtwUtObuE9BD25M6nmPedoPQWWGb+h3T/FYqiKIqikHACZxotECkgdf0AAAAASUVORK5CYII=);--arrow:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAeklEQVR42u2WSwrAIAxEZ0Lvf+V0o9BabbtxZpMHIhohzy8CQMJItDqtAplpk+grYJOIa8MhEWOHWiJmnUqJWAVUEvEWVEjE14DdEscqQPLhAoBbV2CSlEPZtwUtObuE9BD25M6nmPedoPQWWGb+h3T/FYqiKIqikHACZxotECkgdf0AAAAASUVORK5CYII=) 0 0,default;--hand:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAjUlEQVR42u2WQQrAIAwEs6H///L2UA8SwQrGxEMGhF7EcU20IiNsIwS1i5MUkhIloZJMCfwJHC/IZ7r6V4wCoJdAyhGY7mBqDXi2qXY7YoaEmniH87ffR7uApABY2blbCvoVOdLvgTQJnUUcLZCSwtZb0IThKRCewpWv4VIKHvFfkQAm/wE784uiKIplXjqgPRPazYDSAAAAAElFTkSuQmCC) 4 0,pointer;--busy:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAlklEQVR42u2WSw7AIAhEB9P7X3m6qcag2DQR6YK3cWHi8BmIAoD4jmATFwCQhIiAtGOp9yLbtFsmoRWoD3GVfV+FneIAUBBMMbIczmMB9IZ8M+ZODww+0OIe/Z89ODWjl7gFnyjaedQDvRdCpkBPgzfhHiirKVDtoGcF/rWKT21BcxXrbXgsgJm4dxDh/4H8ESVJkiTh3DMEWyYc5ffXAAAAAElFTkSuQmCC) 6 10,wait;--ibeam:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAANklEQVR42u3VIRIAIAwDwZT//xkkBl2YYddF9VwrycxWh91qdh8cuUyAAAECBAio194xAPCfBRhgBRx2YN5yAAAAAElFTkSuQmCC) 3 8,text}html{cursor:var(--arrow)}a,button,summary,select,label,[role=button],input[type=range],input[type=checkbox]{cursor:var(--hand)}input,textarea{cursor:var(--ibeam)}button:disabled{cursor:var(--arrow)}'; (document.head || document.documentElement).prepend(look); } catch { }
  try { if (/\/arg\/(?!index\.html|404)[\w-]+(\.html)?$/.test(location.pathname)) localStorage.setItem('ward13_inside', '1'); } catch { }
  // 閱覽設定：誰都可以勾。實況主模式開著、又沒選過的話，1、2 就是遮
  const VEIL = document.currentScript?.src.replace(/lang\.js.*$/, 'veil.js');
  window.W13Veil = n => { try { const v = localStorage.getItem(`ward13_veil_${n}`); return v === '1' || v !== '0' && n < 3 && localStorage.getItem('ward13_streamer') === '1'; } catch { return false; } };
  window.W13Veil.wear = () => {
    [1, 2, 3].forEach(n => document.documentElement?.classList.toggle(`veil-${n}`, window.W13Veil(n)));
    if (!window.W13VeilAsk && VEIL && (window.W13Veil(1) || window.W13Veil(2))) { window.W13VeilAsk = 1; const s = document.createElement('script'); s.src = VEIL; (document.head || document.documentElement).append(s); }
  };
  window.W13Veil.wear();
  try {
    const st = document.createElement('style'), on = '.veil-1 .sd-1,.veil-2 .sd-2,.veil-1 .sd:not(.sd-1,.sd-2),.veil-2 .sd:not(.sd-1,.sd-2)', all = on.replace(/,(?=\.veil)/g, ' *,') + ' *';
    st.textContent = `${on},${all}{background:#000!important;color:#0000!important;text-shadow:none!important;user-select:none}${on}{box-shadow:0 0 0 2px #000,0 0 0 3px #3a2f31;-webkit-box-decoration-break:clone;box-decoration-break:clone}.veil-3 .gory .sc :is(canvas,img),.veil-3 .sc-wallskin,.veil-3 .sc-crowd,.veil-3 .sc-gash>i,.veil-3 .fused,.veil-3 .soup,.veil-3 body.real img,.veil-3 .face-scare canvas,.veil-3 .face-ghost,.veil-3 .timed.boo :is(canvas,img),.veil-3 .grip :is(canvas,img),.veil-3 .flesh,.veil-3 .feel-arm,.veil-3 body.real canvas,.veil-3 .plate img,.veil-3 .loose img{filter:blur(max(14px,2.2vmin)) grayscale(1) brightness(.6)!important}.veil-3 .oz b{display:none!important}.veil-3 .oz i::before,.veil-3 .oz i::after{display:none!important}.veil-3 .hole *{fill:#000;stroke:#000}.veil-3 image[href*="stump"]{opacity:0}`;
    document.head.append(st);
  } catch { }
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
