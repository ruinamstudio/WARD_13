(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  function ink() {
    if (document.getElementById('scrawl-ink')) return; const s = document.createElementNS(NS, 'svg'); s.id = 'scrawl-ink'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0';
    s.innerHTML = [['a', 0.03, 3], ['b', 0.04, 4.6], ['c', 0.05, 7]].map(([k, f, d], i) => `<filter id="ink-${k}" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" seed="${i + 4}"/><feDisplacementMap in="SourceGraphic" scale="${d}" xChannelSelector="R" yChannelSelector="G"/></filter>`).join(''); document.body.appendChild(s);
  }
  function seeded(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  const HERE = document.currentScript?.src || '';
  const REGRET = ['對不起', '不是', '我沒有', '救', '好想'];
  function scrawl(el, level = 0.5) {
    if (!el || el.dataset.scrawl) return el; const text = el.textContent; if (!text.trim()) return el; el.dataset.scrawl = '1';
    const pic = window.W13_SCRAWL?.[text]; if (pic && HERE) { const read = document.createElement('span'); read.className = 'scrawl-read'; read.textContent = text; const im = document.createElement('span'), url = `url("${new URL(`../../assets/scrawl/${pic[0]}`, HERE)}")`; im.className = 'scrawl-pic'; im.setAttribute('aria-hidden', 'true'); im.style.cssText = `width:${pic[1]}em;aspect-ratio:${pic[1]}/${pic[2]};-webkit-mask-image:${url};mask-image:${url}`; el.textContent = ''; el.append(read, im); return el; }
    ink(); const r = seeded(text), L = Math.max(0, Math.min(1, level)), pm = n => (r() * 2 - 1) * n;
    const say = document.createElement('span'); say.className = 'scrawl-read'; say.textContent = text; const box = document.createElement('span'); box.className = 'scrawl'; box.setAttribute('aria-hidden', 'true'); box.style.filter = `url(#ink-${L < 0.4 ? 'a' : L < 0.75 ? 'b' : 'c'})`; box.style.setProperty('--tilt', `${pm(1.2 + 3 * L)}deg`);
    const put = (c, cls = '') => { const s = document.createElement('i'); s.textContent = c; s.className = cls; const big = 1 + pm(0.12 + 0.34 * L) + (r() < 0.05 + 0.1 * L ? 0.35 : 0); s.style.cssText = `font-size:${big.toFixed(2)}em;transform:translate(${pm(0.05).toFixed(2)}em,${pm(0.07 + 0.22 * L).toFixed(2)}em) rotate(${pm(5 + 17 * L).toFixed(1)}deg) skewX(${pm(5 + 12 * L).toFixed(1)}deg);margin-right:${(-0.02 - r() * 0.15 * L).toFixed(2)}em;-webkit-text-stroke-width:${(r() * (0.5 + L)).toFixed(2)}px;opacity:${(1 - r() * 0.35).toFixed(2)}`; (into || box).appendChild(s); return s; };
    const wrong = () => { const w = document.createElement('b'); w.className = 'scrawl-out'; w.textContent = REGRET[Math.floor(r() * REGRET.length)]; let d = 'M2 12'; for (let i = 0; i < 9; i++) d += `L${(i % 2 ? 4 + r() * 12 : 84 + r() * 14).toFixed(0)} ${(3 + r() * 18).toFixed(0)}`; w.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 24" preserveAspectRatio="none"><path d="${d}"/></svg>`); box.appendChild(w); };
    const each = (c, i) => { if (i && r() < 0.012 + 0.03 * L && /[\u3040-\u9fff\uac00-\ud7afa-z]/.test(c) && !into) wrong(); if (/[，。！？「」：（）\s]/.test(c)) { put(c, 'p'); return; } const s = put(c); if (r() < 0.05 + 0.12 * L) s.dataset.again = c; }; let into = null;
    if (/[a-z\uac00-\ud7af]/i.test(text)) text.split(/(\s+)/).forEach((w, k) => { if (!w) return; if (/^\s/.test(w)) { box.append(' '); return; } if (k && r() < 0.03 + 0.08 * L) { wrong(); box.append(' '); } const keep = box; into = document.createElement('u'); into.className = 'w'; keep.appendChild(into); [...w].forEach(each); into = null; }); else [...text].forEach(each);
    el.textContent = ''; el.append(say, box); return el;
  }
  window.W13Scrawl = scrawl;
})();
