(function () {
  'use strict';
  const K = () => window.W13Scares.kit, G = () => document.getElementById('gameplay-screen'), soft = () => document.documentElement.classList.contains('soft-flash');
  const NS = 'http://www.w3.org/2000/svg'; let svg = null, tile = '';
  const mosaic = n => `<filter id="t-m${n}" filterUnits="userSpaceOnUse" x="0" y="0" width="4000" height="4000" color-interpolation-filters="sRGB"><feFlood x="${n / 2 | 0}" y="${n / 2 | 0}" width="2" height="2" flood-color="#000" result="f"/><feComposite in="f" in2="f" operator="over" x="0" y="0" width="${n}" height="${n}" result="u"/><feTile in="u" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in" result="p"/><feMorphology in="p" operator="dilate" radius="${n / 2}" result="q"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="q"/></feMerge></filter>`;
  const only = (r, g, b) => `${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0`;
  function defs() {
    if (svg) return; svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;pointer-events:none';
    svg.innerHTML = [10, 18, 34].map(mosaic).join('') +
      `<filter id="t-rgb" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feOffset in="SourceGraphic" dx="0" result="l"/><feColorMatrix in="l" values="${only(1, 0, 0)}" result="r"/><feOffset in="SourceGraphic" dx="0" result="m"/><feColorMatrix in="m" values="${only(0, 1, 1)}" result="c"/><feBlend in="r" in2="c" mode="screen"/></filter>` +
      `<filter id="t-heat" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix values=".5 .7 .3 0 0 .5 .7 .3 0 0 .5 .7 .3 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="0 .22 .62 .93 1 1"/><feFuncG type="table" tableValues=".02 0 .04 .34 .8 1"/><feFuncB type="table" tableValues=".16 .5 .52 .1 .12 .85"/></feComponentTransfer></filter>`;
    document.body.appendChild(svg);
  }
  function grain() { if (tile) return tile; const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), d = g.createImageData(200, 200); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return tile = `url(${c.toDataURL()})`; }

  // 蓋在上面的：雜訊、錄影帶、夜視、燒掉的底片、壞掉的螢幕
  const HTML = { tape: '<b></b><i></i><u></u>', night: '<b></b><i></i>', grain: '<i></i>', burn: '', dead: '' };
  function over(name, ms, set) {
    const k = K(), el = k.layer(`tint t-${name}`, HTML[name]); el.style.setProperty('--grain', grain()); set?.(el);
    if (name === 'burn') { const far = Math.max(innerWidth, innerHeight), glow = document.createElement('div'), hole = document.createElement('div'); [[16, 24, 0], [87, 68, 0.5], [62, 6, 1], [30, 95, 1.2], [96, 12, 1.6]].forEach(([x, y, wait]) => { for (let i = 0; i < 7; i++) { const a = k.rnd(0, 6.283), d = i ? k.rnd(0.05, 0.115) * far : 0, r = (i ? k.rnd(0.045, 0.085) : 0.1) * far, l = `calc(${x}% + ${Math.cos(a) * d}px)`, t = `calc(${y}% + ${Math.sin(a) * d}px)`, w = `${wait + (i ? k.rnd(0.1, 0.9) : 0)}s`; [[glow, r + far * 0.012], [hole, r]].forEach(([to, q]) => { const s = document.createElement('s'); s.style.cssText = `left:${l};top:${t};width:${q * 2}px;height:${q * 1.9}px;transition-delay:${w};rotate:${a}rad`; to.append(s); }); } }); el.append(glow, hole); }
    if (name === 'dead') { const n = innerWidth < 860 ? 9 : 17, [x] = k.at(), C = ['#f0f', '#0f6', '#0cf', '#f33', '#fff', '#22f']; for (let i = 0; i < n; i++) { const b = document.createElement('i'); b.style.cssText = `left:${x + k.rnd(-1, 1) ** 3 * innerWidth * 0.7}px;width:${k.any([1, 1, 2, 3, 7])}px;background:${k.any(C)};opacity:${k.rnd(0.35, 0.95)};animation-delay:${k.rnd(0, 0.9)}s`; el.append(b); } }
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); if (ms) k.later(ms, () => { el.classList.remove('in'); k.later(soft() ? 1500 : 260, () => el.remove()); }); return el;
  }
  // 整個畫面一起變的。一下子就好
  function world(f, ms) { defs(); const g = G(); g.style.filter = f; const off = () => { g.style.filter = ''; }; K().undo(off); K().later(ms, off); }
  const DO = {
    split(ms = 420, far = 14) {
      if (soft()) return; defs(); const [l, , ] = svg.querySelectorAll('#t-rgb feOffset'), r = svg.querySelectorAll('#t-rgb feOffset')[1], t0 = performance.now(); let last = 0; world('url(#t-rgb)', ms);
      K().every(70, stop => { const q = (performance.now() - t0) / ms; if (q >= 1) return stop(); last = far * (1 - q) * K().rnd(0.55, 1); l.setAttribute('dx', last); l.setAttribute('dy', last * 0.16); r.setAttribute('dx', -last); r.setAttribute('dy', -last * 0.16); });
    },
    blocks(ms = 900, steps = [10, 18, 34]) { if (soft()) return void world(`url(#t-m${steps[0]})`, ms); steps.forEach((n, i) => K().later(ms * i / steps.length, () => { defs(); G().style.filter = `url(#t-m${n})`; })); world(`url(#t-m${steps[0]})`, ms); },
    heat(ms = 1100) { if (soft()) return void over('night', ms); world('url(#t-heat)', ms); },
    turn(ms = 150) { if (soft()) return; world('invert(1) contrast(1.25)', ms); },
    veil(ms = 5000) { defs(); const at = ['character-stage', 'scene-cg'].map(i => document.getElementById(i)).filter(Boolean); const set = f => at.forEach(n => { n.style.filter = f; }); K().undo(() => set('')); if (soft()) return void set('url(#t-m18)'); [34, 18, 10].forEach((n, i) => K().later(ms * i / 3, () => set(`url(#t-m${n})`))); K().later(ms, () => set('')); },
    twice(ms = 1000) { over('grain', ms); const st = document.getElementById('character-portrait-img'); if (!st || !st.src) return; const b = st.getBoundingClientRect(), g = G().getBoundingClientRect(), el = K().layer('tint t-twice'), a = soft() ? 3 : 1; ['#f22', '#0ef'].forEach((c, i) => { const m = document.createElement('div'); m.style.cssText = `left:${b.left - g.left}px;top:${b.top - g.top}px;width:${b.width}px;height:${b.height}px;background:${c} url("${st.currentSrc || st.src}") 50% 0/100% 100%;-webkit-mask:url("${st.currentSrc || st.src}") 50% 0/100% 100%;mask:url("${st.currentSrc || st.src}") 50% 0/100% 100%;background-blend-mode:multiply;--d:${i ? 1 : -1}`; el.append(m); }); el.style.setProperty('--ms', `${ms * a}ms`); K().later(ms * a, () => el.remove()); }
  };

  const PLAN = {
    blink: [[1980, 'twice', 900], [3300, 'turn', 130]],
    crack: [[1520, 'split', 260, 9], [2060, 'split', 420, 18], [2080, 'dead']],
    feet: [[1500, 'night']],
    loading: [[7300, 'burn', 3400]],
    shadow: [[3600, 'heat', 1300]],
    zoomout: [[500, 'tape', 7700]],
    torch: [[300, 'grain', 14000]],
    frozen: [[3400, 'blocks', 700], [9200, 'split', 500]],
    storm: [[4300, 'split', 900, 20]],
    split: [[1500, 'turn', 140]],
    drop: [[2600, 'tape', 2600]],
    sink: [[5200, 'twice', 1400]],
    crowd: [[4700, 'heat', 1000]],
    record: [[2600, 'tape']],
    price: [[1700, 'veil', 5200]],
    drowse: [[2400, 'twice', 1800]],
    voicemail: [[3600, 'grain'], [5200, 'twice', 1500]],
    encore: [[900, 'split', 320, 16], [2000, 'split', 420, 24]]
  };
  const go = ([at, what, ms, more]) => K().later(at, () => (DO[what] ? DO[what](ms, more) : over(what, ms)));
  // 突臉收掉以後，黑的地方還留著一點
  function after(c) {
    const w = K(), pick = Math.random(); if (!c?.width || pick > 0.62) return;
    const s = document.createElement('canvas'), low = pick > 0.36 ? (innerWidth < 860 ? 30 : 46) : 480; s.width = low; s.height = Math.max(8, Math.round(low * c.height / c.width)); try { s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); } catch { return; }
    s.className = low < 100 ? 't-low' : 't-burnt'; const el = w.layer('tint t-after'); el.append(s); return el;
  }
  window.W13Tint = { play: id => (PLAN[id] || []).forEach(go), after, over, plan: PLAN, ...DO };
})();
