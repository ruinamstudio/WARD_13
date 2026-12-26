(function () {
  'use strict';
  const FIX = { p3_4: 'face:roro', p4_waiting: 'face:sai', end_mizore_3: 'own', end_yura_6: 'own', end_roro_2: 'tee', end_zetsu_3: 'ear', end_ekuro_5: 'own', end_mahiru_4: 'own', end_sai_2: 'own', end_yoi_2: 'own', end_hina_3b: 'own', end_rinbaku_cage: 'own' };
  const BIG = ['@word', '@ear', 'fall', 'roll', 'lick', 'under', 'gash', 'torn', 'dents', 'sewn', 'cluster', 'gag', 'teeth', 'hair', 'stitch', 'eggs', 'peek', 'crack', 'knock', 'bug', 'hands', 'five', 'snow', 'split', 'smile', ...W13Scares.plus.big];
  const SMALL = ['@flood', 'blink', 'frozen', 'rewrite', 'shadow', 'flip', 'erase', 'same', 'again', 'lock', 'typing', 'loading', 'feet', 'days', 'voicemail', 'consent', 'search', 'drop', 'call', 'dark', 'captcha', 'sale', 'inhale', ...W13Scares.plus.small];
  const LOVE = ['smile', 'captcha', 'call', 'hair', 'sale'], FACE = ['torn', 'fall', 'sewn', 'truth', 'pupils', 'neck', 'closer', 'lens', 'pixel'];
  const GAME = { 'phase-1': ['p1_recoil'], 'phase-2': ['p2_vanity', 'p2_mirror_cover', 'p2_mirror_repeat', 'p2_mirror_smile', 'p2_3'], 'phase-3': ['p3_3', 'p3_rehearsal'], 'phase-4': ['p4_linen', 'p4_3', 'p4_statement'], end_rinbaku: ['end_rinbaku_cage_2', 'end_rinbaku_cage_4'] };
  const S = () => window.W13Sound, any = a => a[Math.floor(Math.random() * a.length)];
  const part = id => id.startsWith('end_') ? id.match(/^end_[a-z]+/)[0] : story[id]?.phase || '';
  const book = id => { const all = gameState.pace || (gameState.pace = { since: 9, used: [] }); const k = part(id); return [all, all[k] || (all[k] = { big: 0, small: 0, game: 0, pick: any(GAME[k] || ['']), most: 1 + Math.floor(Math.random() * 2) })]; };
  const week = () => { try { return Math.min(9, Math.max(Object.keys(getUnlockedEndings()).filter(k => k !== 'end_rinbaku_good_mother').length, Number(localStorage.getItem('ward13_round')) || 0)); } catch { return 0; } };
  const RATE = [0.2, 0.26, 0.33, 0.38, 0.42, 0.47, 0.54, 0.62, 0.46, 0.52], GAP = [5, 4, 4, 3, 3, 3, 3, 3, 2, 2], MOST = [1, 1, 2, 2, 2, 2, 3, 3, 3, 4], HEAVY = [0.34, 0.36, 0.38, 0.4, 0.42, 0.44, 0.46, 0.48, 0.5, 0.5];
  const LEAP = new Set(['torch', 'peek', 'frozen', 'loading', 'zoomout', 'selfie', 'hands', 'crack', 'snow', 'fog', 'dark', 'shadow', 'swarm', 'camera', 'pixel', 'tape', 'crowd', 'sewn', 'teeth', 'closer', '@word', '@flood', '@face']);
  const fresh = (list, used) => { let real = list.filter(k => k[0] !== '@'); if (gameState.pace?.leapt) real = real.filter(k => !LEAP.has(k)); const left = real.filter(k => !used.includes(k)), seen = W13Scares.seen(), never = left.filter(k => !seen.has(k)), best = never.filter(k => LOVE.includes(k)); return any(best.length && Math.random() < 0.4 ? best : never.length ? never : left.length ? left : real); };
  const bare = () => { const st = document.getElementById('character-stage'); return !st || st.classList.contains('hidden') || st.classList.contains('behind-cg'); };
  // 兩種額度分開算
  const LEAPS = [[8, 3], [7, 3], [7, 4], [6, 4], [6, 5], [6, 5], [5, 6], [5, 6], [5, 7], [5, 7]], ODDS = [0.15, 0.2, 0.3, 0.35, 0.45, 0.5, 0.6, 0.65, 0.7, 0.8], pad = () => gameState.pace || (gameState.pace = { since: 9, used: [] }), hold = { leap: [0, false], gore: [0, false] };
  const same = (k, fn) => { const o = hold[k]; if (o[0] && Date.now() - o[0] < 14000 && (o[1] || k === 'gore')) return o[1]; o[1] = fn(); o[0] = Date.now(); return o[1]; };
  const leap = () => same('leap', () => { const a = pad(), [gap, most] = LEAPS[week()], n = a.scene || 0; if ((a.leaps || 0) >= most || n - (a.leapt2 ?? -99) < gap) return false; a.leaps = (a.leaps || 0) + 1; a.leapt2 = n; return true; });
  // 開場先排好
  const deal = all => { if (all.deal) return all.deal; const r = () => Math.round(Math.random() * 1e3) / 1e3, row = (list, n) => { const got = []; for (let i = 0; i < n; i++) got.push(fresh(list.filter(k => k !== 'five' || i > 2), [...(all.used || []), ...got])); return [...new Set(got)]; }; all.deal = { rolls: Array.from({ length: 90 }, () => [r(), r(), r(), r()]), big: row(BIG, 12), small: row(SMALL, 14), kill: Math.random() < ODDS[week()] ? (week() > 4 && Math.random() < 0.3 ? [r(), r()] : [r()]) : [] }; all.deal.kill = all.deal.kill.map(x => 2 + Math.floor(x * 7)); return all.deal; };
  const draw = (big, all) => { const list = deal(all)[big ? 'big' : 'small'], k = list.find(x => !all.used.includes(x) && !(all.leapt && LEAP.has(x))) || fresh(big ? BIG : SMALL, all.used); return k; };
  const soonest = all => { const d = deal(all); return [...d.big.filter(k => !all.used.includes(k)).slice(0, 3), ...d.small.filter(k => !all.used.includes(k)).slice(0, 3)]; };
  // 另一種額度，也是開場排好
  const gore = () => same('gore', () => false);
  const kill = () => { const a = pad(), t = Date.now(); a.worst = (a.worst || 0) + 1; a.near = 0; a.worstAt = a.leapt2 = a.scene || 0; a.leaps = (a.leaps || 0) + 1; hold.leap = [t, true]; hold.gore = [t, true]; return true; };
  const doom = (id, all) => { const on = document.getElementById('character-stage'), at = deal(all).kill[all.worst || 0]; if (!at || !(id.startsWith('end_') || story[id]?.phase === 'phase-4') || FIX[id] || !CAST[on?.dataset.char] || on.classList.contains('hidden')) return false; if ((all.scene || 0) - (all.worstAt ?? -99) < 6) return false; all.near = (all.near || 0) + 1; return all.near >= at; };
  const twice = () => { const a = pad(); if (a.twice || week() < 1) return false; a.twice = 1; return true; }, lately = () => hold.leap[1] ? hold.leap[0] : 0;
  // 一輪最多一次
  const trace = () => { const a = pad(); if (a.trace || Math.random() > 0.35) return false; a.trace = 1; return true; };
  let plan = null, timer = 0, held = false;
  const later = (ms, fn) => { clearTimeout(timer); timer = setTimeout(fn, ms); }, span = (a, b) => a + Math.random() * (b - a);
  // 同一種來法，不連續用兩次
  const LEAD = { cold: [0.62, 0.62], drain: [0.1, 0.1], false: [0.18, 0.14], freeze: [0.1, 0.14] };
  function lead(p, only) { const all = gameState.pace || {}, list = Object.keys(LEAD).filter(k => (k === 'cold' || k !== all.lead) && (!only || only.includes(k))), sum = list.reduce((n, k) => n + LEAD[k][p.big ? 0 : 1], 0); let r = Math.random() * sum; const k = list.find(x => (r -= LEAD[x][p.big ? 0 : 1]) <= 0) || list[0] || 'cold'; all.lead = k; return k; }

  const quiet = id => /^(p2_stairs|day_|aside_|white_door|start$)/.test(id) || id === 'diagnosis' || /_method$|_cage_[56]$|^end_rinbaku(_\d|$)/.test(id);

  let forced = '';
  function grab(id) {
    const w = week(); if (!skipMode || w < 1 || quiet(id) || !getRead().has(id)) return; const all = book(id)[0]; all.skip = (all.skip || 0) + 1; if (all.skip < 5 || (all.grabs || 0) >= (w < 5 ? 1 : 2) || Math.random() > 0.09 + w * 0.015) return;
    all.grabs = (all.grabs || 0) + 1; all.skip = 0; skipMode = false; updateSkipButton(); const face = document.getElementById('character-stage')?.dataset.char;
    if (Math.random() < 0.6 && leap() && CAST[face] && !document.getElementById('character-stage').classList.contains('hidden')) { all.since = 0; window.W13Face?.warm?.(face); later(span(30, 380), () => { if (gameState.currentNode === id && !scareBlocked(id) && ready(face)) faceScare(face, '', true); }); return; } forced = id;
  }
  function decide(id, own, read) {
    own = own || (WORD_SCARES[id] ? ['@word'] : EAR_SCARES[id] ? ['@ear'] : THOUGHTS[id] ? ['@flood'] : null);
    clearTimeout(timer); held = false; const late = plan?.ready && (plan.go[0] === '@face' || plan.go[0][0] !== '@') && part(plan.id) === part(id) ? plan : null; plan = null; const [all, b] = book(id); all.since += 1; all.scene = (all.scene || 0) + 1; const roll = deal(all).rolls[all.scene % 90]; window.W13Ready?.deck(soonest(all));
    if (late && !quiet(id) && !skipMode && !(FIX[id] && !read) && !GAME[part(id)]?.includes(id)) { all.since = 0; plan = late; late.id = id; later(span(250, 2600), () => fire(late)); return 'mine'; }
    if (FIX[id] && !read) { all.since = 0; b.big += 1; if (!FIX[id].startsWith('face:')) return FIX[id]; if (Math.random() < 0.55) { plan = { id, go: ['@face', FIX[id].slice(5)], big: true, ready: true, how: Math.random() < 0.6 ? 'speech' : 'still' }; arm(); return 'mine'; } const go = [fresh(BIG, all.used)]; if (go[0] === 'five') go.push(any(['eye', 'ear', 'nose', 'lips', 'tongue', 'nail'])); all.used = [...all.used, go[0]].slice(-40); plan = { id, go, big: true, ready: true, how: 'speech' }; arm(); return 'mine'; }
    if (/_method$/.test(id) && !all.done) { all.done = 1; localStorage.setItem('ward13_round', String((Number(localStorage.getItem('ward13_round')) || 0) + 1)); }
    if (quiet(id) || skipMode) return '';
    if (doom(id, all)) { all.since = 0; all.last = 0; plan = { id, go: ['@face', document.getElementById('character-stage').dataset.char], big: true, sure: true, kill: true, how: 'still' }; const p = plan, r = Math.random(); if (r < 0.4) tap(p); else if (r < 0.75) { p.raw = true; p.how = 'speech'; arm(); } else W13Scares.whenStill(id, () => fire(p), span(400, 5000)); return 'mine'; }
    const back = gameState.history?.filter(h => h.node !== id).at(-1)?.node, ease = back && back !== id && quiet(back) && !/^(start|diagnosis)$/.test(back) && !/_method$/.test(back), again = all.last === 1 && all.since === 1; if (!FIX[id] && (all.ease || 0) < 2 && (b.ease || 0) < 1 && all.scene - (all.leapt2 ?? -99) >= LEAPS[week()][0] && (part(id) !== 'phase-1' || week()) && roll[3] < (ease ? 0.3 : again ? 0.08 : 0)) { b.ease = 1; all.ease = (all.ease || 0) + 1; all.since = 0; all.last = 0; plan = { id, go: ['@face', document.getElementById('character-stage')?.dataset.char], big: true, sure: true, how: 'still' }; const p = plan; if (CAST[p.go[1]]) { const r = Math.random(); if (r < 0.4) tap(p); else if (r < 0.82) { p.raw = true; p.how = 'speech'; arm(); } else W13Scares.whenStill(id, () => fire(p), span(400, 5000)); return 'mine'; } plan = null; }
    const w = week();
    if (forced === id) { forced = ''; const big = Math.random() < 0.6, k = fresh(big ? BIG.filter(x => x !== 'five') : SMALL, all.used); all.used = [...all.used, k].slice(-40); all.since = 0; all.leapt = LEAP.has(k); plan = { id, go: [k], big, how: 'still' }; const p = plan; W13Scares.whenStill(id, () => fire(p), 700); return 'mine'; }
    if (FIX[id] && w && roll[3] < 0.3 + w * 0.06) { const k = draw(true, all), go = k === 'five' ? [k, any(['eye', 'ear', 'nose', 'lips', 'tongue', 'nail'])] : [k]; all.used = [...all.used, k].slice(-40); all.since = 0; b.big += 1; all.leapt = LEAP.has(k); plan = { id, go, big: true, how: Math.random() < 0.6 ? 'speech' : 'still' }; arm(); return 'mine'; }
    if (!read && GAME[part(id)]?.includes(id)) { if (!b.game && b.pick === id || !b.game && !GAME[part(id)].some(k => k !== id && !gameState.history.some(h => h.node === k)) && Math.random() < 0.5) { b.game = 1; all.since = 0; return 'game'; } if (part(id) === 'phase-3' && id === 'p3_3' && !b.game) { b.game = 1; all.since = 0; return 'game'; } }
    const first = part(id) === 'phase-1', early = first && !w, double = w > 2 && all.last === 1 && all.since === 1 && roll[2] < 0.05; if (all.since < (early ? 3 : GAP[w]) && !double) { all.last = 0; return ''; }
    if ((b.n || 0) >= MOST[w] || roll[0] > (early ? 0.24 : RATE[w])) return ''; const big = !(first && w < 2) && b.big < (w < 5 ? 1 : 2) && roll[1] < HEAVY[w], small = !big; b.n = (b.n || 0) + 1;
    b[big ? 'big' : 'small'] += 1; all.since = 0; all.last = 1; const mine = own && !all.used.includes(own[0]) && BIG.includes(own[0]) === big && !(all.leapt && LEAP.has(own[0])) ? own : null, go = mine || [draw(big, all)]; all.used = [...all.used, go[0]].slice(-40); all.leapt = LEAP.has(go[0]);
    if (go[0] === 'five' && !go[1]) go.push(any(['eye', 'ear', 'nose', 'lips', 'tongue', 'nail']));
    plan = { id, go, big, how: story[id].choices && Math.random() < 0.6 ? 'choice' : Math.random() < 0.55 ? 'speech' : 'still' }; arm(); return 'mine';
  }
  const here = p => plan === p && gameState.currentNode === p.id, fire = p => { if (!here(p)) return; if (document.hidden || scareBlocked(p.id) || document.querySelector('.ping, .slip a, #quick-save-overlay:not(.hidden)')) { later(900, () => fire(p)); return; }
    if ((p.big || p.go[0] === '@face' || LEAP.has(p.go[0]) || !set(p.go[0])) && !(ready(who(p)) && set(p.go[0]))) { p.late = (p.late || 0) + 1; if (p.late < 24) { p.raw = false; later(700, () => fire(p)); return; } p.go = [fresh(SMALL.filter(k => k[0] !== '@' && !LEAP.has(k)), gameState.pace?.used || [])]; p.big = false; }
    plan = null; const st = document.getElementById('character-stage')?.dataset.char; let face = p.go[0] === '@face' ? p.go[1] : '';
    const mine = !face && window.W13Hers?.due(); if (!face && !mine && p.big && !gameState.pace?.leapt && Math.random() < 0.25 && CAST[st]) face = st;
    if ((face || LEAP.has(p.go[0])) && !(p.kill ? kill() : leap())) { face = ''; const calm = [...SMALL, ...BIG].filter(k => k[0] !== '@' && !LEAP.has(k) && k !== 'five' && !FACE.includes(k)); p.go = [fresh(calm, gameState.pace?.used || [])]; p.big = false; }
    if (p.big) S()?.dip?.(span(2600, 5600), 0.03); if (face) { p.go = ['@face', face]; if (p.how !== 'raw' && W13Scares.kit && !W13Pace.wait && !p.kill && !soft() && !p.raw && Math.random() < 0.18) { W13Scares.run('dim3', [face]); return; } if (p.raw) held = true; const ms = faceScare(p.go[1], '', p.raw || p.how === 'speech'); if (p.raw) setTimeout(() => { held = false; }, (ms || 0) + span(60, 700)); return; } if (mine && Math.random() < 0.45 && leap()) W13Scares.run('hers', [mine]); else if (p.go[0] === '@word') wordScare(p.id); else if (p.go[0] === '@ear') earScare(p.id); else if (p.go[0] === '@flood') thoughtFlood(p.id); else if (FACE.includes(p.go[0]) && bare()) W13Scares.run(fresh(BIG.filter(k => !FACE.includes(k) && k !== 'five'), gameState.pace?.used || [])); else W13Scares.run(p.go[0], p.go.slice(1)); };
  function strike(p, only) {
    if (!here(p)) return; if (p.raw || (p.big && p.how === 'speech' && isTyping && p.go[0][0] !== '@' && CAST[who(p)] && Math.random() < 0.3)) { p.go = ['@face', who(p)]; p.raw = true; fire(p); return; } const k = lead(p, only);
    if (k === 'cold') { fire(p); return; }
    if (k === 'drain') { const ms = span(900, 2800); p.ready = true; S()?.dip?.(ms + 5000, ms / 3600); later(ms + span(0, 500), () => fire(p)); return; }
    held = true; S()?.dip?.(k === 'false' ? 1500 : 3200, 0.05);
    if (k === 'freeze') { later(span(200, 1200), () => { fire(p); setTimeout(() => { held = false; }, 700); }); return; }
    later(span(350, 1100), () => { held = false; if (!here(p)) return; p.ready = true; const n = beats.length, from = Date.now(), most = span(900, 5000), look = () => { if (!here(p)) return; if (beats.length !== n || Date.now() - from > most) { later(span(40, 700), () => fire(p)); return; } later(80, look); }; look(); });
  }
  const set = k => !window.W13Ready || k[0] === '@' || W13Ready.set(k);
  const ready = id => !window.W13Ready || W13Ready.ok(id || 'akiba_mai');
  const soft = () => document.documentElement.classList.contains('soft-flash'), who = p => p.go[0] === '@face' ? p.go[1] : document.getElementById('character-stage')?.dataset.char;
  function tap(p) {
    window.W13Face?.warm?.(who(p)); const off = () => { removeEventListener('pointerdown', on, true); removeEventListener('keydown', on, true); }, on = e => {
      if (!here(p)) { off(); return; } if (e.type === 'keydown' ? e.key !== ' ' && e.key !== 'Enter' : e.target.closest?.('button,a,.log-overlay,.ui-controls') || !e.target.closest?.('#gameplay-screen')) return; if (isTyping || scareBlocked(p.id) || Date.now() - from < wait || !ready(who(p))) return;
      off(); if (!(p.kill ? kill() : leap())) { fire(p); return; } plan = null; e.stopImmediatePropagation(); e.preventDefault(); const eat = x => { x.stopImmediatePropagation(); x.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 500); faceScare(who(p), '', true);
    }, from = Date.now(), wait = span(300, 5000); addEventListener('pointerdown', on, true); addEventListener('keydown', on, true); later(16000, () => { off(); if (here(p)) fire(p); });
  }
  function arm() {
    const p = plan; if (p.big && !p.sure && CAST[who(p)] && !(p.go[0] === '@word' || p.go[0] === '@ear' || p.go[0] === '@flood')) { p.sure = true; if (p.how !== 'choice' && Math.random() < 0.22) { tap(p); return; } }
    if (p.how === 'still') { W13Scares.whenStill(p.id, () => strike(p), span(1500, 7500)); return; }
    if (p.how === 'speech') { const at = span(0.15, 0.85), skip = Math.floor(Math.random() * 3); let seen = 0, was = 0; const look = () => { if (!here(p)) return; const now = beats.length; if (now !== was) { was = now; seen += 1; } const n = beatNodes.reduce((a, b) => a + b.full.length, 0), done = beatNodes.reduce((a, b) => a + b.node.data.length, 0); if (isTyping && n > 18 && done / n > at && (seen > skip || !beats.length)) { strike(p); return; } if (!isTyping && !beats.length) { p.how = 'still'; arm(); return; } later(60, look); }; look(); return; }
    let from = 0; const wait = span(1500, 12000), look = () => { if (!here(p)) return; const open = choicesContainer.classList.contains('active') && !document.querySelector('.interlude'); if (!open) from = 0; else if (!from) from = Date.now(); else if (Date.now() - from > wait) { const d = Math.random(); if (d < 0.2) { plan = null; return; } if (d < 0.4) { const c = choicesContainer, b = [...c.querySelectorAll('.choice-btn')]; if (b.length > 1) c.append(b[0]); S()?.key?.(); plan = null; return; } strike(p, ['cold', 'drain', 'freeze']); return; } later(150, look); }; look();
  }

  const title = document.getElementById('title-screen'); let undo = [];
  const clean = () => { undo.forEach(f => f()); undo = []; };
  function menu() {
    clean(); if (!title.classList.contains('active') || title.classList.contains('hidden') || !Object.keys(getUnlockedEndings()).length) return; const r = Math.random();
    if (r < 0.04) { const list = [...title.querySelectorAll('.menu-btn')].filter(b => b.offsetParent && b.id !== 'btn-start'), b = any(list); if (!b) return; const old = b.textContent; b.textContent = any(['她在後面', '不要看', '離不開', '門鎖著', '還有誰']); const back = () => { if (b.textContent !== old) { b.textContent = old; S()?.key?.(); } b.removeEventListener('pointerenter', back); b.removeEventListener('focus', back); }; b.addEventListener('pointerenter', back); b.addEventListener('focus', back); undo.push(back); return; }
    if (r < 0.07) { const met = Object.keys(CAST).filter(k => getUnlockedEndings()[`end_${k}`]), d = document.createElement('img'); d.className = 'extra-one'; d.alt = ''; d.setAttribute('aria-hidden', 'true'); d.src = portraitSrc(any(met.length ? met : ['akiba_mai']), 'surface'); title.appendChild(d); const go = e => { const q = d.getBoundingClientRect(); if (e.clientX > q.left - 40 && e.clientX < q.right + 40) { d.remove(); S()?.breath(); removeEventListener('pointermove', go); } }; addEventListener('pointermove', go); undo.push(() => { d.remove(); removeEventListener('pointermove', go); }); return; }
    if (r < 0.09) { title.dataset.late = '1'; undo.push(() => { delete title.dataset.late; }); return; }
    if (r < 0.10) { const d = document.createElement('div'); d.className = 'watcher'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i><b></b></i><i><b></b></i>'; title.appendChild(d); const go = e => d.querySelectorAll('i').forEach(i => { const q = i.getBoundingClientRect(), x = e.clientX - q.left - q.width / 2, y = e.clientY - q.top - q.height / 2, n = Math.hypot(x, y) || 1, m = Math.min(1, n / 240); i.firstChild.style.transform = `translate(${x / n * q.width * 0.24 * m}px,${y / n * q.height * 0.16 * m}px)`; }); addEventListener('pointermove', go); undo.push(() => { d.remove(); removeEventListener('pointermove', go); }); }
  }
  let up = false; new MutationObserver(() => { const now = title.classList.contains('active') && !title.classList.contains('hidden'); if (now !== up) { up = now; if (now) menu(); else clean(); } }).observe(title, { attributes: true, attributeFilter: ['class'] });
  document.getElementById('btn-start')?.addEventListener('click', e => { if (title.dataset.late !== '1') return; e.stopImmediatePropagation(); e.preventDefault(); delete title.dataset.late; const d = document.createElement('div'); d.className = 'late-black'; document.body.appendChild(d); S()?.cut?.(); setTimeout(() => { d.remove(); e.target.click(); }, 3000); }, true);

  const once = k => { const key = 'ward13_keys', v = (localStorage.getItem(key) || '').split(','); if (v.includes(k)) return false; localStorage.setItem(key, [...v, k].filter(Boolean).join(',')); return true; };
  const kept = () => { try { return JSON.parse(localStorage.getItem('ward13_aside') || '{}'); } catch { return {}; } };
  document.getElementById('btn-save')?.addEventListener('click', () => { if (kept().roro && !gameState.history.some(h => /^aside_roro/.test(h.node)) && once('save')) showSlip('〔已存檔。包含那句話。〕'); });
  document.getElementById('btn-auto')?.addEventListener('click', () => { if (autoPlay && getUnlockedEndings().end_yoi && once('auto')) speakFromMemory('end_yoi', '終於不用你按了呀～', 700); });
  document.getElementById('btn-menu')?.addEventListener('click', e => {
    if (!getUnlockedEndings().end_rinbaku || !once('menu')) return; e.stopImmediatePropagation(); const d = document.createElement('div'); d.className = 'ask-leave'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = '<div><p>要離開了嗎？</p><button type="button" class="btn">離開</button><button type="button" class="btn">那我明天再來</button></div>';
    const [a, b] = d.querySelectorAll('button'); a.onclick = () => { d.remove(); showTitleScreen(); }; b.onclick = () => { d.remove(); S()?.breath(); e.target.focus(); }; d.addEventListener('click', v => v.stopPropagation()); document.body.appendChild(d); b.focus();
  }, true);
  window.W13Pace = { wait: false, leap, gore, twice, trace, lately, plan: () => plan, week, grab, decide, menu, held: () => held, FIX };
})();
