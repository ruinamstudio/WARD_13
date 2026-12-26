(function () {
  'use strict';
  const D = window.W13_BOARD, HERE = document.currentScript?.src || '', KEY = 'ward13_board', KEYS = Object.keys(D.name), LAST = ['hina', 'rinbaku'], S = () => window.W13Sound, wait = ms => new Promise(r => setTimeout(r, ms));
  const AT = { day_open: 'open', day_mid1: 'one', day_mid2: 'two', day_sign: 'three', day_sign_b: 'three', p2_1: 'red', p3_1: 'fire', p4_linen: 'cold', diagnosis: 'wall' }, ORDER = ['open', 'one', 'two', 'three', 'red', 'fire', 'cold', 'wall'];
  // 每個人一個記號：線、實心的地方、後來多出來的
  const MARK = {
    mizore: ['M20 37C16 33.5 9 33 3.5 34.5V19.5C9 18 16 18.5 20 22 24 18.5 31 18 36.5 19.5V34.5C31 33 24 33.5 20 37zM20 22V37M8.5 25l6.5 1M8.5 29.5l6.5 1M31.5 25l-6.5 1M31.5 29.5l-6.5 1', 'M16.6 3.2a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0zM16.6 12a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0zM12.2 7.6a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0zM21 7.6a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z', 'M29 14l-5 8 6 4-6 5 4 7'],
    yura: ['M8 15a12 12 0 1 0 24 0a12 12 0 1 0 -24 0zM20 27v4', 'M20 20.2c-4.1 -2.8 -6.2 -4.9 -6.2 -7.4a3.3 3.3 0 0 1 6.2 -1.3a3.3 3.3 0 0 1 6.2 1.3c0 2.5 -2.1 4.6 -6.2 7.4zM17.5 29.5h5l1 7.5a3.5 2.2 0 0 1-7 0z', 'M24 2l-5 9 7 4-8 5 4 8M19 11l-9-2M26 15l7 4'],
    roro: ['M7.5 6h25a3.5 3.5 0 0 1 3.5 3.5v21a3.5 3.5 0 0 1-3.5 3.5h-25A3.5 3.5 0 0 1 4 30.5v-21A3.5 3.5 0 0 1 7.5 6zM14.5 26h11', 'M10.4 17a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0zM24.4 17a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0z', 'M9 13l8 8M17 13l-8 8M23 13l8 8M31 13l-8 8'],
    zetsu: ['M25.5 16.0L31 16.0M23.9 19.9L26.7 22.7M20 21.5L20 27.0M16.1 19.9L13.3 22.7M14.5 16.0L9 16.0M16.1 12.1L13.3 9.3M20 10.5L20 5.0M23.9 12.1L26.7 9.3M20 33.5c1.5 2-1.5 3 0 5.5', 'M17.6 16a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0zM33.2 16.0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM27.3 25.1a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM18.2 31.0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM9.1 25.1a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM3.2 16.0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM9.1 6.9a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM18.2 1.0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM27.3 6.9a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z', 'M12 37c-6-8 2-11 0-19 7 4 7 10 8 5 2-7 0-10 4-15 0 10 8 13 4 23-1 4-3 5-5 6'],
    ekuro: ['M9.5 20.5C3 19 3.5 7 13 6h14c9.5 1 10 13 3.5 14.5V34h-21z', 'M20 27.1c-4.8 -3.2 -7.2 -5.7 -7.2 -8.5a3.8 3.8 0 0 1 7.2 -1.5a3.8 3.8 0 0 1 7.2 1.5c0 2.8 -2.5 5.3 -7.2 8.5z', 'M11 28l2.3 5 3-5 2.7 5 2.7-5 3 5 2.3-5'],
    mahiru: ['M10 20a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM33.6 20.0L37.6 20.0M29.6 29.6L32.4 32.4M20 33.6L20 37.6M10.4 29.6L7.6 32.4M6.4 20.0L2.4 20.0M10.4 10.4L7.6 7.6M20 6.4L20 2.4M29.6 10.4L32.4 7.6M14.5 18q1.5-2.4 3 0M22.5 18q1.5-2.4 3 0', 'M14 21.5h12a6 6 0 0 1-12 0z', 'M14 22l-3-4M26 22l3-4M15.5 20v6M18.5 20v8M21.5 20v8M24.5 20v6'],
    sai: ['M20 20.0L20 3.0M20 10.0L15.8 5.8M20 10.0L24.2 5.8M20 20.0L34.7 11.5M28.7 15.0L30.3 9.2M28.7 15.0L34.5 16.6M20 20.0L34.7 28.5M28.7 25.0L34.5 23.4M28.7 25.0L30.3 30.8M20 20.0L20 37.0M20 30.0L24.2 34.2M20 30.0L15.8 34.2M20 20.0L5.3 28.5M11.3 25.0L9.7 30.8M11.3 25.0L5.5 23.4M20 20.0L5.3 11.5M11.3 15.0L5.5 16.6M11.3 15.0L9.7 9.2', '', 'M36 6L6 34M13 30l-8 5 3-8'],
    yoi: ['M28 6.5h7.5l-7.5 8.5h7.5M22 14h5l-5 5.5h5', 'M17 4A16 16 0 1 0 35.5 25 13.5 13.5 0 0 1 17 4z', 'M9 24q5 5 10 1M10 27l-2 4M14.5 29v4M18 27.5l2 3.5'],
    hina: ['M11 7h18l8 10.5L20 36 3 17.5zM3 17.5h34M11 7l3.5 10.5L20 36l5.5-18.5L29 7M14.5 17.5L20 7l5.5 10.5', '', ''],
    rinbaku: ['M17 15.5C12 7 4 6 3.5 9.5v11c.5 3.5 8.5 3 13.5-1.5M23 15.5C28 7 36 6 36.5 9.5v11c-.5 3.5-8.5 3-13.5-1.5M17.5 20.5C17 27 13 32 8.5 35.5l1-6-5.5-.5M22.5 20.5C23 27 27 32 31.5 35.5l-1-6 5.5-.5M8 13.5l5 2M32 13.5l-5 2', 'M18.5 12.5h3a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5h-3a2.5 2.5 0 0 1-2.5-2.5v-4a2.5 2.5 0 0 1 2.5-2.5z', '']
  };
  // 蒔給出去的東西
  const GIFT = {
    mizore: 'M9 4h22v32l-4-3-3 3-4-3-4 3-3-3-4 3zM14 11h12M14 17h12M14 23h7', yura: 'M6 24L32 10M6 24c-3 4 2 7 5 4L34 15M12 21l2 4', roro: 'M6 12h8v7H6zM14 15c12-2 0 14 10 14s0-14 8-12M32 13h4v8h-4z', zetsu: 'M8 5h24v30H8zM8 17h24M20 17v18M12 9l5 4M24 22l5 8M29 22l-5 8',
    ekuro: 'M10 14l3-5 3 4 4-5 4 5 3-4 3 5v21H10zM15 22c3-3 7-3 10 0M15 28h10', mahiru: 'M11 12c4 0 6 3 6 8s-2 8-6 8-6-3-6-8 2-8 6-8zM29 12c4 0 5 7 0 8-5 1-6 8 0 8s5-7 0-8-4-8 0-8zM24 20h10', sai: 'M20 4v18M13 22h14l3 13H10zM16 28v7M20 28v7M24 28v7', yoi: 'M6 14c9-4 19-4 28 0-2 5-2 9 0 14-9 3-19 3-28 0 2-5 2-9 0-14z', hina: 'M8 8h24v24H8zM8 8l24 24M32 8L8 32M20 14c4 0 6 3 6 6s-2 6-6 6-6-3-6-6 2-6 6-6z', rinbaku: 'M7 12h11v7H7zM22 12h11v7H22zM7 23h11v7H7zM22 23h11v7H22z'
  };
  const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${[].concat(d).map((x, i) => x ? `<path class="${['', 'fill', 'bad'][i]}" d="${x}" pathLength="100"/>` : '').join('')}</svg>`;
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
  // view：翻回來看，不會動到進度
  function show(stage, seen, done, view) {
    open?.remove(); const box = el('div', `board bd-${stage}`), slab = el('div', 'bd-slab'), roll = el('div', 'bd-roll'), body = el('div', 'bd-body'), tray = el('div', 'bd-tray', '<i></i><i></i><i></i><b></b>'), more = el('button', 'bd-next'); open = box;
    const real = matchMedia('(prefers-reduced-motion: reduce)').matches, alive = () => box.isConnected, L = lines(stage, seen), calm = real || !!view; more.type = 'button'; more.textContent = '繼續'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '黑板');
    if (stage !== 'wall') KEYS.filter(k => k !== 'rinbaku' || stage !== 'open').forEach(k => {
      const b = el('button', 'bd-who', svg(MARK[k])); b.type = 'button'; b.dataset.who = k; b.append(write(k, D.name[k], 'bd-name')); if (seen.includes(k) && !['open'].includes(stage)) b.classList.add('met');
      b.onclick = e => { e.stopPropagation(); b.querySelector('.bd-face')?.remove(); const f = el('img', 'bd-face'); f.alt = ''; f.src = portraitSrc(k, 'face'); b.append(f); S()?.chalk?.(); setTimeout(() => f.remove(), 1700); }; roll.append(b);
    });
    if (!['open', 'fire', 'wall'].includes(stage) && seen.length) { const g = el('div', 'bd-gifts'); seen.forEach((k, i) => { const x = el('span', 'bd-gift', svg(GIFT[k])); x.dataset.who = k; x.style.rotate = `${[-5, 4, -2][i]}deg`; g.append(x); }); roll.append(g); }
    if (stage === 'open' && !view) { const old = get().met || []; if (old.length) { const g = el('div', 'bd-gifts bd-ghost'); old.forEach(k => g.append(el('span', 'bd-gift', svg(GIFT[k])))); roll.append(g); } }
    L.forEach(l => body.append(say(l))); slab.append(roll, body); box.append(slab, tray, more); (gameplayScreen.classList.contains('active') && !view ? gameplayScreen : document.body).append(box);
    if (view) { const bar = el('div', 'bd-bar'), put = (t, fn) => { const b = el('button', 'bd-page'); b.type = 'button'; b.textContent = t; b.disabled = !fn; b.onclick = e => { e.stopPropagation(); fn?.(); }; bar.append(b); return b; }; more.remove(); if (view.many) { put('上一頁', view.back); put('下一頁', view.next); } put('關閉', view.shut); box.append(bar); box.classList.add('back'); const mark = el('i', 'interlude'); mark.style.setProperty('display', 'none', 'important'); box.append(mark); box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') view.back?.(); if (e.key === 'ArrowRight') view.next?.(); }); }
    // 寫不下就寫小一點
    const fit = () => { if (!box.isConnected) return; for (const x of [1.3, 1.2, 1.1, 1, .94, .88, .82, .76, .7, .64, .58, .52, .46]) { body.style.fontSize = `${x}em`; if (slab.scrollHeight <= slab.clientHeight + 1 && body.scrollWidth <= body.clientWidth + 1) break; } }; fit(); const turned = () => { if (box.isConnected) fit(); else removeEventListener('resize', turned); }; addEventListener('resize', turned);
    let quick = calm, ended = false; const nap = async ms => { const end = Date.now() + ms; while (!quick && alive() && Date.now() < end) await wait(40); }, rows = [...body.children], on = (e, d = 700) => { e.style.setProperty('--d', `${d}ms`); e.classList.add('on'); if (!quick) S()?.chalk?.(); };
    const finish = () => { if (ended || !alive()) return; ended = true; box.classList.add('ready'); if (!view) more.focus({ preventScroll: true }); };
    (async () => {
      await nap(450);
      if (stage === 'one') { const cut = say(D.open[4], 'on'); cut.style.position = 'absolute'; cut.style.zIndex = 2; rows[0]?.before(cut); await nap(700); cut.classList.add('wiped'); S()?.rub?.(); await nap(900); cut.remove(); }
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
        await nap(700); box.classList.add('turn'); S()?.thud?.(); await nap(900); if (view) rows.forEach(r => r.classList.add('was')); else for (const r of rows) { if (!alive()) return; r.classList.add('wiped'); if (!quick) S()?.rub?.(); await nap(420); } await nap(700); if (!view) rows.forEach(r => r.remove());
        for (const t of D.nobody) { const w = say(['', t], 'bd-nobody'); body.append(w); fit(); on(w, 1300); await nap(1500); }
      }
      finish();
    })();
    const end = () => { if (view) return; if (!ended) { quick = true; return; } if (!alive()) return; box.remove(); open = null; done?.(); };
    box.addEventListener('click', e => { e.stopPropagation(); end(); }); box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ') { if (e.target.closest('.bd-who,.bd-page')) return; e.preventDefault(); end(); } if (e.key === 'Escape') view?.shut(); }); box.tabIndex = -1; box.focus({ preventScroll: true });
    if (!view) { const id = setInterval(() => { if (!alive()) clearInterval(id); else if (!gameplayScreen.classList.contains('active')) { clearInterval(id); box.remove(); open = null; } }, 200); }
    return box;
  }

  const due = id => { const k = AT[id]; return !!k && !(gameState.board || []).includes(k); };
  function enter(id, next) {
    const stage = AT[id], o = get(), seen = met(), known = (o.seen || []).includes(stage); gameState.board = [...(gameState.board || []), stage];
    if (skipMode && known) { next(); return; }
    show(stage, seen, () => { const n = get(); n.seen = [...new Set([...(n.seen || []), stage])]; if (stage === 'three') n.met = seen; if (seen.length) n.now = seen; put(n); next(); });
  }
  // 只翻得到自己看過的。標題從第一頁開始，故事裡從最近的那一頁開始
  const COUNT = { open: 0, one: 1, two: 2 };
  function leaf(pages, seen, i, shut) { const go = n => () => leaf(pages, seen, n, shut), k = pages[i]; S()?.tap?.(); return show(k, seen.slice(0, COUNT[k] ?? 3), null, { many: pages.length > 1, back: i > 0 && go(i - 1), next: i < pages.length - 1 && go(i + 1), shut: () => { open?.remove(); open = null; shut?.(); } }); }
  function flip() { const o = get(); leaf(ORDER.filter(k => (o.seen || []).includes(k) || k === 'open'), o.now || [], 0); }
  const button = document.getElementById('btn-game-board'), had = () => ORDER.filter(k => (gameState?.board || []).includes(k)), look = () => { if (button) button.hidden = !had().length; };
  function again() { const pages = had(); if (!pages.length || open || document.querySelector('.interlude')) return; if (skipMode) toggleSkip(); if (autoPlay) toggleAuto(); if (isTyping) completeText(); clearTimeout(autoPlayInterval); leaf(pages, met(), pages.length - 1, () => button.focus({ preventScroll: true })); }
  button?.addEventListener('click', again); document.addEventListener('ward13:node', look); setInterval(look, 1000);
  document.getElementById('btn-board')?.addEventListener('click', flip);
  window.W13Board = { due, enter, flip, show, again };
})();
