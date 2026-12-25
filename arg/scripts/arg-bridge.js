(function () {
  'use strict';

  const current = document.currentScript;
  if (!current) return;
  const counted = () => {
    try { return Object.keys(JSON.parse(localStorage.getItem('ward13_endings') || '{}')).length; } catch { return 0; }
  };
  const visits = Number(localStorage.getItem('ward13_visit_count') || '0');
  const completeKey = window.WARD13_ARG_MANIFEST?.completeKey || 'ward13_arg_complete_v3';
  const storageKey = window.WARD13_ARG_MANIFEST?.storageKey || 'ward13_arg_state_v3';

  const base = new URL('../', current.src);
  const contentScript = document.createElement('script');
  contentScript.src = new URL('data/arg-content.js', base).href;
  contentScript.onload = () => {
    const saved = (() => {
      try { return JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch { return {}; }
    })();
    const locale = [saved.locale, window.W13_LANG, 'zh'].find(l => window.WARD13_ARG_CONTENT?.locales?.[l]?.bridge);
    const text = window.WARD13_ARG_CONTENT?.locales?.[locale]?.bridge;
    if (!text) return;
    const link = document.createElement('a');
    link.className = 'menu-btn menu-hospital';
    link.href = new URL('index.html', base).href;
    const fresh = () => {
      const endings = counted(), polluted = localStorage.getItem('ward13_polluted') === '1' || endings > 0, complete = localStorage.getItem(completeKey) === '1';
      link.setAttribute('aria-label', polluted ? `台場臨海紀念病院 // 異常崩壞 (${endings}/11)` : `${complete ? text.complete : text.entry}${complete ? ` (${endings}/11)` : visits > 1 ? ' // SYNC' : ''}`);
      link.textContent = polluted ? '醫院（13F）' : '醫院';
    };
    fresh(); window.W13Bridge = fresh;
    (document.querySelector('#title-screen .menu') || document.body).appendChild(link);
  };
  document.head.appendChild(contentScript);
})();
