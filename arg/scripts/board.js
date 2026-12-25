(function () {
  'use strict';
  const D = window.W13_BOARD, HERE = document.currentScript?.src || '', KEY = 'ward13_board', KEYS = Object.keys(D.name), LAST = ['hina', 'rinbaku'], S = () => window.W13Sound, wait = ms => new Promise(r => setTimeout(r, ms));
  const AT = { day_open: 'open', day_mid1: 'one', day_mid2: 'two', day_sign: 'three', day_sign_b: 'three', p2_1: 'red', p3_1: 'fire', p4_linen: 'cold', diagnosis: 'wall' }, ORDER = ['open', 'one', 'two', 'three', 'red', 'fire', 'cold', 'wall'];
  // 每個人一個記號
  const MARK = {
    mizore: ['M20 6c7 0 11 6 11 15s-4 14-11 14S9 30 9 21 13 6 20 6zM20 12v22M12 16h16M11 23h18M9 12L4 8M9 22H3M10 30l-5 5M31 12l5-4M31 22h6M30 30l5 5', 'M14 20q6-7 12 0q-6 7-12 0zM20 18v4'],
    yura: ['M20 4c8 0 12 5 12 11s-4 11-12 11S8 21 8 15 12 4 20 4zM20 26v11M16 37h8M15 11l5-4', 'M21 5l-5 8 6 3-7 5 4 5M16 13l-7-1M22 16l9 3'],
    roro: ['M6 8h28v22H6zM16 36h8M20 30v6M14 16v3M26 16v3M15 24h10', 'M10 12l20 14M30 12L10 26'],
    zetsu: ['M20 5c5 0 7 3 7 7s-2 7-7 7-7-3-7-7 2-7 7-7zM18 19l-2 16h8l-2-16M6 8l4 2M5 16l5-1M34 8l-4 2M35 16l-5-1', 'M12 36c-6-8 2-10 0-18 7 4 7 9 8 4 2-6 0-9 4-14 0 9 8 12 4 22-1 4-3 5-5 6'],
    ekuro: ['M6 20c0-8 6-11 14-11s14 3 14 11c0 3-2 4-4 4v9H10v-9c-2 0-4-1-4-4zM15 13v5M20 12v6M25 13v5', 'M12 25l2 4 3-4 3 4 3-4 3 4 2-4'],
    mahiru: ['M20 5c9 0 15 7 15 15s-6 15-15 15S5 28 5 20 11 5 20 5zM13 15v3M27 15v3M11 23c3 7 15 7 18 0', 'M11 23l-3-4M29 23l3-4M13 24l1 5M18 26v5M22 26v5M27 24l-1 5'],
    sai: ['M5 34h7v-7h7v-7h7v-7h8M30 9l5 4-5 4', 'M34 13L5 34M12 30l-7 4 2-7'],
    yoi: ['M24 6c-9 1-14 8-13 15s8 13 16 12c-7-3-10-8-10-14s3-10 7-13zM28 10h6l-6 7h6', 'M9 21q8 8 18 2M12 25l-3 4M18 27v5M24 26l2 4'],
    hina: ['M20 5c9 0 15 7 15 15s-6 15-15 15S5 28 5 20 11 5 20 5zM15 15h.1M25 15h.1M15 25h.1M25 25h.1M20 10c6 0 10 4 10 10s-4 10-10 10-10-4-10-10 4-10 10-10z', ''],
    rinbaku: ['M5 12h30v20H5zM5 12l4-5h22l4 5M20 12v20M20 22h15M9 17h7M9 22h7M9 27h7', '']
  };
  // 蒔給出去的東西
  const GIFT = {
    mizore: 'M9 4h22v32l-4-3-3 3-4-3-4 3-3-3-4 3zM14 11h12M14 17h12M14 23h7', yura: 'M6 24L32 10M6 24c-3 4 2 7 5 4L34 15M12 21l2 4', roro: 'M6 12h8v7H6zM14 15c12-2 0 14 10 14s0-14 8-12M32 13h4v8h-4z', zetsu: 'M8 5h24v30H8zM8 17h24M20 17v18M12 9l5 4M24 22l5 8M29 22l-5 8',
    ekuro: 'M10 14l3-5 3 4 4-5 4 5 3-4 3 5v21H10zM15 22c3-3 7-3 10 0M15 28h10', mahiru: 'M11 12c4 0 6 3 6 8s-2 8-6 8-6-3-6-8 2-8 6-8zM29 12c4 0 5 7 0 8-5 1-6 8 0 8s5-7 0-8-4-8 0-8zM24 20h10', sai: 'M20 4v18M13 22h14l3 13H10zM16 28v7M20 28v7M24 28v7', yoi: 'M6 14c9-4 19-4 28 0-2 5-2 9 0 14-9 3-19 3-28 0 2-5 2-9 0-14z', hina: 'M8 8h24v24H8zM8 8l24 24M32 8L8 32M20 14c4 0 6 3 6 6s-2 6-6 6-6-3-6-6 2-6 6-6z', rinbaku: 'M7 12h11v7H7zM22 12h11v7H22zM7 23h11v7H7zM22 23h11v7H22z'
  };
  const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${[].concat(d).map((x, i) => x ? `<path class="${i ? 'bad' : ''}" d="${x}" pathLength="100"/>` : '').join('')}</svg>`;
  const el = (t, c = '', h = '') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; }, get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, put = o => localStorage.setItem(KEY, JSON.stringify(o));
  const met = () => [...new Set((gameState?.history || []).map(h => h.node.match(/^day_([a-z]+)(_2)?$/)?.[1]).filter(k => D.name[k]))].slice(0, 3);
  function write(who, text, cls = '') {
    const p = el('p', `bd-line ${cls}`), read = el('span', 'scrawl-read'), pic = window.W13_BOARD_PIC?.[`${who}|${text}`]; read.textContent = text; p.append(read); if (who) p.dataset.who = who;
    if (pic && HERE) { const u = `url("${new URL(`../../assets/board/${pic[0]}`, HERE)}")`, i = el('i', 'bd-ink'); i.style.cssText = `width:${pic[1]}em;aspect-ratio:${pic[1]}/${pic[2]};-webkit-mask-image:${u},linear-gradient(90deg,#000 50%,transparent 62%);mask-image:${u},linear-gradient(90deg,#000 50%,transparent 62%)`; p.append(i); } else { read.className = 'bd-plain'; }
    return p;
  }
  const say = ([who, text], cls) => { const b = el('div', `bd-say ${cls || ''}`); b.dataset.who = who; if (who) b.append(el('span', 'bd-mark', svg(MARK[who]))); b.append(write(who, text)); return b; };

  function lines(stage, seen) {
    const rest = KEYS.filter(k => !seen.includes(k)), last = seen[seen.length - 1], out = [], pick = (from, n, skip = []) => from.filter(k => !skip.includes(k)).slice(0, n);
    if (stage === 'open') return D.open;
    if (stage === 'one') { if (last === 'sai') out.push(...D.joke); else out.push(...D.lost); out.push(...D.first.filter(([w]) => w !== last)); if (last) out.push(D.after[last]); return out; }
    if (stage === 'two') { if (last) out.push(D.after[last]); const turn = [...rest.slice(seen.length * 2 % Math.max(1, rest.length)), ...rest]; [...new Set(turn)].filter(k => k !== D.after[last]?.[0]).slice(0, 3).forEach(k => out.push([k, D.wait[k]])); return out; }
    if (stage === 'three') { if (last) out.push(D.after[last]); pick(['mizore', 'yura', 'ekuro', 'mahiru', 'sai', 'zetsu', 'roro', 'yoi', 'hina', 'rinbaku'].filter(k => rest.includes(k)), 4, [D.after[last]?.[0]]).forEach(k => out.push([k, D.missed[k]])); return out; }
    if (stage === 'red') return (seen.length ? seen : ['mizore', 'yura', 'zetsu']).map(k => [k, D.red[k]]);
    if (stage === 'cold') return D.cold; return [];
  }
  let open = null;
  // view：從標題翻回來看，不會動到進度
  function show(stage, seen, done, view) {
    open?.remove(); const box = el('div', `board bd-${stage}`), slab = el('div', 'bd-slab'), roll = el('div', 'bd-roll'), body = el('div', 'bd-body'), tray = el('div', 'bd-tray', '<i></i><i></i><i></i><b></b>'), more = el('button', 'bd-next'); open = box;
    const real = matchMedia('(prefers-reduced-motion: reduce)').matches, alive = () => box.isConnected, L = lines(stage, seen), calm = real; more.type = 'button'; more.textContent = '繼續'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '黑板');
    if (stage !== 'wall') KEYS.filter(k => k !== 'rinbaku' || stage !== 'open').forEach(k => {
      const b = el('button', 'bd-who', svg(MARK[k])); b.type = 'button'; b.dataset.who = k; b.append(write(k, D.name[k], 'bd-name')); if (seen.includes(k) && !['open'].includes(stage)) b.classList.add('met');
      b.onclick = e => { e.stopPropagation(); b.querySelector('.bd-face')?.remove(); const f = el('img', 'bd-face'); f.alt = ''; f.src = portraitSrc(k, 'face'); b.append(f); S()?.scratch?.(); setTimeout(() => f.remove(), 1700); }; roll.append(b);
    });
    if (!['open', 'fire', 'wall'].includes(stage) && seen.length) { const g = el('div', 'bd-gifts'); seen.forEach((k, i) => { const x = el('span', 'bd-gift', svg(GIFT[k])); x.dataset.who = k; x.style.rotate = `${[-5, 4, -2][i]}deg`; g.append(x); }); roll.append(g); }
    if (stage === 'open' && !view) { const old = get().met || []; if (old.length) { const g = el('div', 'bd-gifts bd-ghost'); old.forEach(k => g.append(el('span', 'bd-gift', svg(GIFT[k])))); roll.append(g); } }
    L.forEach(l => body.append(say(l))); slab.append(roll, body); box.append(slab, tray, more); (gameplayScreen.classList.contains('active') && !view ? gameplayScreen : document.body).append(box);
    // 寫不下就寫小一點
    const fit = () => { if (!box.isConnected) return; for (const x of [1.3, 1.2, 1.1, 1, .94, .88, .82, .76, .7, .64, .58, .52, .46]) { body.style.fontSize = `${x}em`; if (slab.scrollHeight <= slab.clientHeight + 1 && body.scrollWidth <= body.clientWidth + 1) break; } }; fit(); const turned = () => { if (box.isConnected) fit(); else removeEventListener('resize', turned); }; addEventListener('resize', turned);
    let quick = calm, ended = false; const nap = async ms => { const end = Date.now() + ms; while (!quick && alive() && Date.now() < end) await wait(40); }, rows = [...body.children], on = (e, d = 700) => { e.style.setProperty('--d', `${d}ms`); e.classList.add('on'); if (!quick) S()?.scratch?.(); };
    const finish = () => { if (ended || !alive()) return; ended = true; box.classList.add('ready'); more.focus({ preventScroll: true }); };
    (async () => {
      await nap(450);
      if (stage === 'one') { const cut = say(D.open[4], 'on'); cut.style.position = 'absolute'; cut.style.zIndex = 2; rows[0]?.before(cut); await nap(700); cut.classList.add('wiped'); S()?.hiss?.(1); await nap(900); cut.remove(); }
      if (stage === 'fire') {
        const n = innerWidth < 700 ? 27 : 40; for (let i = 0; i < n && alive(); i++) { const w = write('', D.sorry, 'bd-sorry'); w.dataset.who = KEYS[i % 8]; body.append(w); if (slab.scrollHeight > slab.clientHeight + 1) { w.remove(); break; } on(w, 160); await nap(Math.max(40, 230 - i * 9)); }
        await nap(500); box.classList.add('same'); S()?.cut?.(); await nap(1300); const f = say(['zetsu', D.fire], 'bd-big'); slab.append(f); on(f, 900); S()?.thud?.(); await nap(1100); finish(); return;
      }
      if (stage === 'wall') {
        if (!quick) S()?.nail?.();
        [...KEYS.filter(k => !LAST.includes(k)), ...LAST].forEach(k => { const m = el('span', 'bd-cut', svg(MARK[k])); m.dataset.who = k; body.append(m); }); for (const m of [...body.children]) { if (!alive()) return; on(m, 380); await nap(LAST.includes(m.dataset.who) ? 900 : 260); } await nap(700); finish(); return;
      }
      if (stage === 'cold') await nap(900);
      for (const r of rows) { if (!alive()) return; on(r, Math.min(1500, 350 + r.textContent.length * 22)); await nap(Math.min(1300, 420 + r.textContent.length * 14)); }
      if (stage === 'red') {
        await nap(700); box.classList.add('turn'); S()?.thud?.(); await nap(900); for (const r of rows) { if (!alive()) return; r.classList.add('wiped'); if (!quick) S()?.hiss?.(1); await nap(420); } await nap(700); rows.forEach(r => r.remove());
        for (const t of D.nobody) { const w = say(['', t], 'bd-nobody'); body.append(w); fit(); on(w, 1300); await nap(1500); }
      }
      finish();
    })();
    const end = () => { if (!ended) { quick = true; return; } if (!alive()) return; box.remove(); open = null; done?.(); };
    box.addEventListener('click', e => { e.stopPropagation(); end(); }); box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ') { if (e.target.closest('.bd-who')) return; e.preventDefault(); end(); } if (e.key === 'Escape' && view) { box.remove(); open = null; } }); box.tabIndex = -1; box.focus({ preventScroll: true });
    if (!view) { const id = setInterval(() => { if (!alive()) clearInterval(id); else if (!gameplayScreen.classList.contains('active')) { clearInterval(id); box.remove(); open = null; } }, 200); }
    return box;
  }

  const due = id => { const k = AT[id]; return !!k && !(gameState.board || []).includes(k); };
  function enter(id, next) {
    const stage = AT[id], o = get(), seen = met(), known = (o.seen || []).includes(stage); gameState.board = [...(gameState.board || []), stage];
    if (skipMode && known) { next(); return; }
    show(stage, seen, () => { const n = get(); n.seen = [...new Set([...(n.seen || []), stage])]; if (stage === 'three') n.met = seen; if (seen.length) n.now = seen; put(n); next(); });
  }
  // 標題畫面：只翻得到自己看過的
  function flip() { const o = get(), pages = ORDER.filter(k => (o.seen || []).includes(k) || k === 'open'); let i = 0; const go = () => { if (i >= pages.length) return; const k = pages[i++]; show(k, o.now || [], go, true); }; go(); }
  document.getElementById('btn-board')?.addEventListener('click', flip);
  window.W13Board = { due, enter, flip, show };
})();
