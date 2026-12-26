(function () {
  'use strict';
  if (!window.W13Scares) return;
  const { layer, later, every, stop, S, rnd, any, hold } = W13Scares.kit;
  const real = n => `arg/assets/img/real/${n}.webp`;
  const ease = () => 1 + Math.min(0.5, Number(localStorage.getItem('ward13_fails') || 0) * 0.1);
  const room = (n, inner = '', cls = '') => `<div class="t-scene ${cls}"><img src="${real(n)}" alt="">${inner}</div>`;
  const ahead = () => ['puddle', 'floor'].forEach(n => { new Image().src = `arg/assets/img/flesh/${n}.webp`; }); if (document.readyState === 'complete') setTimeout(ahead, 4000); else addEventListener('load', () => setTimeout(ahead, 4000));
  const off = () => localStorage.getItem('ward13_timed') === '0';
  function open(cls, line, html) { stop(); hold(); document.querySelectorAll('.slip, .ping').forEach(n => n.remove()); document.getElementById('interface-haunt')?.classList.remove('visible'); clearTimeout(autoPlayInterval); S()?.cut(); navigator.vibrate?.(80); ending = false; const el = layer(`timed sc-block ${cls}`, `<p class="t-line" aria-live="assertive">${line}</p>${html}`); el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); }); return el; }
  const LOST = {
    door: ['end_rinbaku', '小蒔，剛剛門沒有壓好喔。……沒關係，我當作沒看到。', '妳為什麼一直看著門？又沒有人要進來。'],
    say: ['end_yura', '前輩剛剛沒有說完就跑掉了。鏡子還在等喔。', '那句話，前輩最熟了吧？怎麼會說不完呢。'],
    wipe: ['end_roro', '剛才那一灘，沒有擦完。影片已存檔。……要重錄嗎？', '第二次。濕的面積比上次小。〔平板：加油〕'],
    slit: ['end_yura', '門縫那麼小，前輩的眼睛好大一顆。……沒事，珠希只是突然想到。', '前輩剛剛在偷看珠希，對不對？好看嗎？'],
    sneak: ['end_rinbaku', '地板那一塊會響喔。水還沒有倒完，我就聽到了。', '外面好冷喔。……沒有啊，我只是突然想到。'],
    flee: ['end_rinbaku', '小蒔，妳怎麼在喘？……明明一直站在這裡呀。', '我好像夢到我在追妳。妳跑得好快喔。'],
    round: ['end_sai', '姊姊剛剛有對著鏡頭揮手。妳沒看到嗎？', '姊姊只要不出聲，妳就會自己動。大家都這樣。'],
    breath: ['end_sai', '睡著的人，不會數自己的呼吸。……姊姊只是在自言自語。', '妳以前也這樣裝過，對不對？']
  };
  const HELD = { door: '「我敲了好久喔。」', flee: '「手好冰喔，我幫妳暖。」', sneak: '「妳要去哪裡？」' };
  const caught = () => { try { return JSON.parse(localStorage.getItem('ward13_caught') || '{}') || {}; } catch { return {}; } };
  let now = null;
  let ending = false;
  function lose() { const el = document.querySelector('.timed'); if (el && !ending) { ending = true; el.classList.add('lost'); S()?.cut(); S()?.thud(); navigator.vibrate?.([90, 40, 160]); setTimeout(() => { ending = false; gone(); }, 620); } }
  function gone() {
    if (!gameplayScreen.classList.contains('active')) return; stop(); hold(); const id = now, c = caught(); c[id] = (c[id] || 0) + 1; localStorage.setItem('ward13_caught', JSON.stringify(c)); localStorage.setItem('ward13_fails', String(Number(localStorage.getItem('ward13_fails') || 0) + 1));
    gameState.slipped = { game: id, at: gameState.history.length, n: c[id] }; saveGame(); beat(0); const el = layer('timed boo sc-block'), fn = window.W13Hers?.loss[id]; S()?.hush();
    const p = document.createElement('p'); p.setAttribute('aria-live', 'polite'); const say = (ms, i) => later(ms, () => { p.classList.remove('on'); later(380, () => { p.textContent = i ? HELD[id] : '「抓到了。」'; p.classList.add('on'); }); });
    const ms = fn ? fn(el, say) : 600; el.append(p); later(ms, () => { S()?.cut(); el.classList.add('shut'); el.replaceChildren(); S()?.thud(); });
    later(ms + 900, () => { const b = { 'phase-1': 'dusk', 'phase-2': 'red', 'phase-3': 'mania', 'phase-4': 'cold' }[story[gameState.currentNode]?.phase]; if (b) S()?.bed(b); el.classList.add('back'); }); later(ms + 1700, stop);
  }
  function remind(nodeId) {
    const s = gameState.slipped; if (!s || cornerQuiet(nodeId) || gameState.history.length < s.at + 2) return; const [who, ...say] = LOST[s.game] || [], own = cornerOwner(nodeId); if (!who) { delete gameState.slipped; return; } if (own && own !== who) return;
    setTimeout(() => { if (gameState.slipped === s && gameState.currentNode === nodeId && !skipMode && !document.querySelector('.sc, .interlude')) { delete gameState.slipped; speakFromMemory(who, say[(s.n - 1) % say.length], 0); } }, 3200);
  }
  function win() { S()?.heartbeat(0); const el = document.querySelector('.timed'); if (!el) { stop(); return; } if (now && !el.classList.contains('won')) { let w = {}; try { w = JSON.parse(localStorage.getItem('ward13_won')) || {}; } catch { } w[now] = (w[now] || 0) + 1; localStorage.setItem('ward13_won', JSON.stringify(w)); } el.classList.add('won'); S()?.breath(); later(520, stop); }
  const beat = ms => S()?.heartbeat(ms);
  function holder(btn, down, up) {
    let on = false; const d = e => { e.preventDefault(); if (on) return; on = true; btn.classList.add('on'); try { if (e.pointerId !== undefined) btn.setPointerCapture(e.pointerId); } catch { } down?.(); }, u = () => { if (!on) return; on = false; btn.classList.remove('on'); up?.(); };
    btn.addEventListener('pointerdown', d); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => btn.addEventListener(n, u));
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) d(e); }); btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') u(); }); btn.addEventListener('blur', u); btn.focus({ preventScroll: true }); return () => on;
  }
  const GAMES = {
    say(phrase = '對不起我會改') {
      const words = phrase.split(' '), gap = words.length > 1 ? ' ' : '', chars = gap ? words : [...phrase], n = chars.length; const spots = []; while (spots.length < n) { const s = { x: rnd(12, 82), y: rnd(34, 82) }; if (spots.every(o => Math.hypot((o.x - s.x) * (innerWidth < 860 ? 0.62 : 1.6), o.y - s.y) > 13)) spots.push(s); if (Math.random() < 0.002) spots.length = 0; }
      const el = open('t-say', '「我數到五。」', `<svg class="t-loom" viewBox="0 0 200 260" aria-hidden="true"><path fill="#0d0102" d="M100 8c24 0 40 19 40 47 0 19-8 35-19 43l1 14c34 7 62 18 68 50 5 26 8 62 8 98H2c0-36 3-72 8-98 6-32 34-43 68-50l1-14C68 90 60 74 60 55 60 27 76 8 100 8z"/></svg><b class="t-num"></b><p class="t-said">${'＿'.repeat(n)}</p>${chars.map((c, i) => `<button type="button" data-i="${i}" style="left:${spots[i].x}%;top:${spots[i].y}%;--r:${rnd(-13, 13)}deg">${c}</button>`).join('')}`), line = el.querySelector('.t-line'), said = el.querySelector('.t-said'); let at = 0, over = false; beat(420);
      ['一', '二', '三', '四', '五'].forEach((c, i) => later((1500 + i * 1500) * ease(), () => { if (over) return; el.querySelector('.t-num').textContent = c; el.animate([{ translate: '0 9px' }, { translate: '0 -6px' }, { translate: '0 0' }], 180); line.textContent = `「${c}。」`; line.style.fontSize = `${1.8 + i * 0.6}rem`; S()?.thud(); el.style.setProperty('--big', 0.72 + i * 0.3); el.style.setProperty('--op', 0.4 + i * 0.15); el.style.setProperty('--sh', `${0.8 - i * 0.15}s`); if (i === 4) later(700, () => { if (!over) { over = true; lose(); } }); }));
      el.querySelectorAll('button').forEach(b => { b.onpointerdown = b.onclick = e => { e.preventDefault(); if (over || b.disabled) return; if (b.textContent !== chars[at]) { b.animate([{ translate: '-8px' }, { translate: '8px' }, { translate: '0' }], 180); S()?.squelch(1); return; } b.disabled = true; at += 1; S()?.key(); said.textContent = chars.slice(0, at).join(gap) + '＿'.repeat(n - at); if (at === n) { over = true; beat(0); later(700, win); } }; });
    }
  };
  const SCENES = { p2_mirror_cover: ['say'], p2_mirror_repeat: ['say'], p2_mirror_smile: ['say', '我沒有在哭'], p3_3: ['wipe'], p4_linen: ['breath'], p4_3: ['door'], p1_recoil: ['flee'], p4_statement: ['round'], p2_vanity: ['slit'], end_rinbaku_cage_2: ['sneak'], end_rinbaku_cage_4: ['flee'] };
  function play(id, args = []) { if (!GAMES[id]) return; now = id; W13Scares.mark('g:' + id); GAMES[id](...args); }
  function scene(nodeId) { if (off() || !SCENES[nodeId]) return false; const [id, ...args] = SCENES[nodeId]; W13Scares.whenStill(nodeId, () => play(id, args)); return true; }
  window.W13Timed = { scene, remind, caught, play, get list() { return Object.keys(GAMES); }, add: more => Object.assign(GAMES, more), kit: { open, win, lose, beat, ease, real, room, holder } };
})();
