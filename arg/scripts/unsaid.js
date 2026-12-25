(function () {
  'use strict';
  const host = document.getElementById('gameplay-screen'); if (!host) return;
  const split = el => { if (el.dataset.s) return; el.dataset.s = '1'; const t = el.textContent; el.replaceChildren(...[...t].map(c => { const i = document.createElement('i'); i.textContent = c; return i; })); };
  const rub = (x, y) => { [[0, 0], [-14, 0], [14, 0], [0, -10], [0, 10]].forEach(([a, b]) => { const at = document.elementFromPoint(x + a, y + b), el = at?.closest?.('.unsaid'); if (!el) return; if (!el.dataset.s) { split(el); return; } if (at.tagName !== 'I') return; clearTimeout(at.t); at.classList.add('on'); at.t = setTimeout(() => at.classList.remove('on'), 9000); }); };
  host.addEventListener('touchmove', e => { const t = e.touches[0]; rub(t.clientX, t.clientY); }, { passive: true });
  host.addEventListener('click', e => { if (e.target.closest?.('.unsaid') || getSelection()?.toString().trim() && e.target.closest?.('#current-text')) { e.stopPropagation(); } }, true);
})();
