(function () {
  'use strict';
  const S = () => window.W13Sound, wait = ms => new Promise(r => setTimeout(r, ms));
  const FLAG = 'ward13_stay', SAT = 'ward13_sat';
  try {
    const old = JSON.parse(localStorage.getItem('ward13_hers'));
    if (old && !Array.isArray(old)) { const { visits, left, ...rest } = old; if (!localStorage.getItem(SAT)) localStorage.setItem(SAT, JSON.stringify({ visits, left })); localStorage.setItem('ward13_hers', JSON.stringify(Object.values(rest).filter(v => typeof v === 'string'))); }
  } catch { }
  const name = key => INTERFACE_HAUNTS[key]?.fullName || '';
  function due() { const done = Object.keys(getUnlockedEndings()).filter(k => k !== 'end_rinbaku_good_mother'); return !localStorage.getItem(FLAG) && done.length >= 4 && done.includes('end_mizore'); }
  async function play(done) {
    const ended = Object.keys(getUnlockedEndings()).filter(k => name(k)), first = ended[0], g = getGrudge(), touch = matchMedia('(hover: none)').matches;
    const el = document.createElement('div'); el.className = 'stay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<img src="${portraitSrc('mizore', 'face')}" alt=""><div class="stay-box"><b></b><p aria-live="polite"></p><div class="stay-pick"></div></div>`; document.body.appendChild(el);
    el.addEventListener('click', e => e.stopPropagation()); const p = el.querySelector('p'), pick = el.querySelector('.stay-pick'), img = el.querySelector('img'), tag = el.querySelector('b'); S()?.cut(); const title = document.title;
    const say = async (text, ms = 0) => { p.textContent = ''; for (const c of text) { p.textContent += c; await wait(/[，。？…]/.test(c) ? 190 : 52); } await wait(ms || 900 + text.length * 26); };
    const ask = list => new Promise(r => { pick.innerHTML = ''; list.forEach(([label, value]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { pick.innerHTML = ''; S()?.key(); r(value); }; pick.appendChild(b); }); pick.firstChild.focus({ preventScroll: true }); });
    const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    await wait(1800); el.classList.add('in'); await wait(1400); tag.textContent = '空木和歌';
    await say('……蒔前輩？'); await say('不對。', 1100); await say('啊，對不起。嚇到你了嗎？', 1200); el.classList.add('near'); document.title = '空木和歌';
    await say(`我不是在叫她。我在叫${touch ? '拿著手機' : '握著滑鼠'}的你。`, 1700);
    await say('你看了好多難過的事。手會不會冷？'); 
    const others = shuffle(['end_yura', 'end_roro', 'end_zetsu', 'end_ekuro', 'end_mahiru', 'end_sai', 'end_yoi', 'end_hina', 'end_mizore'].filter(k => k !== first)).slice(0, 3);
    for (;;) { await say('第一個離開的，是誰？你還記得嗎？', 200); const a = await ask(shuffle([first, ...others]).map(k => [name(k), k])); if (a === first) break; await say(`不是${name(a)}喔。……記不清楚也沒關係。再想一下。`); }
    await say(first === 'end_mizore' ? '……嗯。是我。你有好好看到最後呢。' : `對。是${name(first)}。她走的時候，有你在看。這樣就不是一個人了。`, 1500);
    await say(g.loads ? `你重來了 ${g.loads} 次。是不是想找一條，誰都不會痛的路？` : '你一次都沒有重來。……一直往前走，很累吧。', 1700);
    for (;;) { await say('那你記得，我第一次見到你，問了什麼嗎？', 200); const a = await ask(shuffle([['「今天的我是誰？」', 1], ['「前輩可以陪我嗎？」', 0], ['「前輩為什麼在哭？」', 0]])); if (a) break; await say('差一點點。慢慢想，我等你。'); }
    await say('你到現在都還沒有回答我。沒關係喔。我很會等。', 1500);
    el.classList.add('close'); await say('外面好吵，對不對。', 900); await say('我把門關起來了。', 1100); await say('在這裡，沒有人會罵你，也沒有人會跟你要東西。', 1300); await say('想出去的話，叫我的名字就好。門就會開。', 200);
    const L10N_NAME = { ko: ['와', '카', '마', '이', '비', '낮'], en: ['Wa', 'ka', 'Mai', 'ra', 'yu', 'ma'] }[window.W13_LANG] || [...'空木和歌蒔雨前'], SIZE = /^(ko|en)$/.test(window.W13_LANG) ? 2 : 4, right = L10N_NAME.slice(0, SIZE).join(''); let got = ''; await new Promise(r => { const draw = () => { pick.innerHTML = `<output>${got + '＿'.repeat(SIZE - L10N_NAME.filter((c, i) => i < SIZE && L10N_NAME.slice(0, i + 1).join('').length <= got.length).length)}</output>`; shuffle(L10N_NAME).forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.className = 'one'; b.textContent = c; b.onclick = () => { got += c; S()?.key(); if (!right.startsWith(got)) { got = ''; p.textContent = '……嗯？再一次。我在聽。'; } if (got === right) { r(); return; } draw(); }; pick.appendChild(b); }); }; draw(); }); pick.innerHTML = '';
    el.classList.remove('close'); await say('……', 1200); await say('嗯。我在。', 1300); await say('你叫我的時候，聲音好好聽。', 1500);
    await say('你累的時候，就只待在這裡。好不好？', 200); const yes = await ask([['好。', true], ['我還要走。', false]]);
    if (yes) { await say('……真的？', 1300); await say('那你先坐著。會難過的東西，我幫你收起來。', 1700); } else { await say('嗯。那要小心走喔。', 1300); await say('門我不鎖。你隨時都可以回來。', 1700); img.style.opacity = 0; await wait(1600); }
    localStorage.setItem(FLAG, yes ? 'yes' : 'no'); localStorage.removeItem(SAT); el.classList.remove('in'); await wait(900); el.remove(); document.title = title; done();
  }

  const root = document.documentElement, $ = id => document.getElementById(id), hers = () => localStorage.getItem(FLAG) === 'yes', store = () => { try { return JSON.parse(localStorage.getItem(SAT) || '{}') || {}; } catch { return {}; } }, keep = o => localStorage.setItem(SAT, JSON.stringify({ ...store(), ...o }));
  const before = store(), since = before.left ? Math.max(0, Date.now() - before.left) : 0, warned = new Set(); let counted = false, stolen = null;
  const span = ms => { const m = Math.round(ms / 60000); return m < 1 ? '一下子' : m < 60 ? `${m} 分鐘` : m < 2880 ? `${Math.floor(m / 60)} 小時 ${m % 60} 分` : `${Math.floor(m / 1440)} 天`; };
  addEventListener('pagehide', () => { if (localStorage.getItem(FLAG)) keep({ left: Date.now() }); });
  function dress() {
    const h = document.querySelector('.game-title'), sub = document.querySelector('#title-screen .subtitle'), foot = $('reader-clearance'); if (!h) return;
    if (!hers()) {
      if (stolen) { h.textContent = stolen.h; h.onclick = h.onkeydown = null; h.removeAttribute('role'); h.removeAttribute('tabindex'); sub.textContent = stolen.sub; stolen = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); updateSupportDoor?.(); }
      delete root.dataset.hers; if (localStorage.getItem(FLAG) === 'no' && (before.visits || 0) < 1 && foot) { foot.textContent = '門沒有鎖。'; if (!counted) { counted = true; keep({ visits: 1 }); } } return;
    }
    if (!counted) { counted = true; keep({ visits: (before.visits || 0) + 1 }); } const n = store().visits || 1; root.dataset.hers = '1';
    if (!stolen) stolen = { h: h.textContent, sub: sub.textContent }; h.innerHTML = '<s>WARD_13</s><span>空木和歌</span>'; delete h.lastChild.dataset.scrawl; window.W13Scrawl?.(h.lastChild, 0.42); h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-label', '叫她的名字：空木和歌'); h.onclick = () => talk(); h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); talk(); } };
    sub.textContent = '累了嗎？叫我一聲，我就在。'; const start = $('btn-start'); if (start) start.textContent = '進來坐'; if (foot) foot.textContent = n === 1 ? '我泡了茶。慢慢來。' : n === 2 ? `你離開了${span(since)}。外面冷不冷？` : n === 3 ? '你今天看起來，有比較好一點。' : `你離開了${span(since)}。沒關係，我哪裡都不會去。`;
    document.title = '空木和歌'; history.replaceState(null, '', `${location.pathname}${location.search}#空木和歌`);
  }
  new MutationObserver(() => { if ($('title-screen')?.classList.contains('active')) setTimeout(dress, 60); }).observe($('title-screen'), { attributes: true, attributeFilter: ['class'] });
  const veil = (el, text) => { if (!el || el.querySelector('.hers-veil')) return; const v = document.createElement('span'); v.className = 'hers-veil'; v.textContent = text; el.appendChild(v); window.W13Scrawl?.(v, 0.42); };
  function curtains() { if (!hers()) return; document.querySelectorAll('#roster .seat:not([data-id="mizore"]):not([disabled])').forEach((el, i) => { if (!warned.has('r' + el.dataset.id)) veil(el, i % 3 ? '她睡著了' : '看了會難過'); }); }
  new MutationObserver(() => setTimeout(curtains, 30)).observe($('roster'), { childList: true });
  document.addEventListener('click', e => { const v = e.target.closest?.('.seat, .choice-btn')?.querySelector('.hers-veil'); if (!v) return; e.preventDefault(); e.stopImmediatePropagation(); const box = v.parentElement; if (box.dataset.id) warned.add('r' + box.dataset.id); v.remove(); S()?.tear(); navigator.vibrate?.(40); }, true);
  function slots(grid) { if (!hers() || !grid) return; const data = getSaveSlots(); [...grid.children].forEach((b, i) => { const d = data[i + 1], s = b.querySelector('small'); if (!s) return; if (!d) { if (i === 0) s.textContent = '空著也沒關係'; return; } if (!/mizore/.test(JSON.stringify(d.state?.choiceTrail || '') + d.state?.currentNode)) s.textContent = warned.has('s' + (i + 1)) ? s.textContent : '我幫你收好了'; }); }
  function objects(i) { if (!hers() || !getSaveSlots()[i] || warned.has('s' + i)) return false; warned.add('s' + i); showSlip('「……會痛喔。真的要再看一次嗎？」<br><small>還是要讀的話，再按一次。</small>'); S()?.breath(); renderSaveSlots(); return true; }
  const jealous = new Set();
  function cover(choices) { if (!hers() || skipMode) return; const phase = gameplayScreen.dataset.phase, btns = [...document.querySelectorAll('#choices-container .choice-btn')]; if (jealous.has(phase) || btns.length < 2 || document.querySelector('.sc-block')) return; const others = choices.map((c, i) => [i, getDominantChoiceEffect(c)]).filter(([, k]) => k && k !== 'end_mizore'); if (!others.length) return; jealous.add(phase); others.slice(0, btns.length - (others.length === btns.length ? 1 : 0)).forEach(([i], n) => setTimeout(() => { if (btns[i]?.isConnected) { veil(btns[i], n ? '會難過' : '這邊會痛'); S()?.scratch(); } }, n * 420)); }
  async function talk() {
    if (document.querySelector('.stay')) return; const el = document.createElement('div'); el.className = 'stay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.innerHTML = `<img src="${portraitSrc('mizore', 'face')}" alt=""><div class="stay-box"><b>空木和歌</b><p aria-live="polite"></p><div class="stay-pick"></div></div>`; document.body.appendChild(el); el.addEventListener('click', e => e.stopPropagation()); const p = el.querySelector('p'), pick = el.querySelector('.stay-pick'), img = el.querySelector('img'); S()?.cut();
    const say = async (t, ms = 0) => { p.textContent = ''; for (const c of t) { p.textContent += c; await wait(/[，。？…]/.test(c) ? 180 : 48); } await wait(ms || 800 + t.length * 24); }, ask = L => new Promise(r => { pick.innerHTML = ''; L.forEach(([t, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { pick.innerHTML = ''; S()?.key(); r(v); }; pick.appendChild(b); }); pick.firstChild.focus({ preventScroll: true }); }), close = async () => { el.classList.remove('in'); await wait(900); el.remove(); };
    await wait(300); el.classList.add('in', 'near'); await wait(1100); await say('你叫我？', 200); if (!await ask([['沒事，叫叫看。', 0], ['我想出去了。', 1]])) { await say('嗯。我在。'); await say('再叫一次也可以喔。'); return close(); }
    const saves = Object.keys(getSaveSlots()).length, h = new Date().getHours(); await say(saves ? `你留了 ${saves} 個存檔。每一個，都停在快要壞掉的前面。你是想救她們吧。` : '你一個存檔都沒有留。是不是覺得，反正也來不及。', 1500); await say(h < 6 ? '這麼晚了，還醒著。又睡不著了嗎？' : '外面天氣好嗎？……好想跟你去看。', 1400);
    await say('那，走之前，回答我一次就好。我從第一天就在問的那一句。', 1300); for (;;) { await say('「今天的我是誰？」', 200); const a = await ask([['妳是空木和歌。', 0], ['妳是蒔寫出來的。', 1], ['妳可以不用是誰。', 2]]); if (a === 2) break; await say(a ? '嗯。我知道。她寫我的時候，很溫柔喔。' : '那是名牌上的字。不過，你念得很好聽。', 1300); }
    el.classList.remove('near'); await say('……', 1500); await say('第一次有人這樣回答我。', 1700); await say('好。門開了。', 1200); await say('她們都還在。你的存檔，我一個都沒有動。我只是怕你看了會難過。', 1900); await say('這個給你。不是台詞。', 300);
    if (await ask([['收下。', 1], ['不用了。', 0]])) { const g = getGrudge(), d = new Date(), ends = Object.keys(getUnlockedEndings()).length, body = ['給在螢幕前面的你：', '', '我是空木和歌。這封信不是蒔前輩寫的。', '', `你來過 ${localStorage.getItem('ward13_visit_count') || 1} 次。重來了 ${g.loads} 次。`, `你看著 ${ends} 個人壞掉，一次都沒有把眼睛移開。`, '那樣很痛。謝謝你。', '', `現在是 ${d.getHours()} 點 ${d.getMinutes()} 分。`, d.getHours() < 6 ? '很晚了。去睡吧。' : '記得吃飯。', '', '你想跟我說什麼，就寫在下面，再拿回來給我。', '空白的也可以。', '', '今天的我，沒有在演。', '', '和歌', '', '────────────', '（寫在這裡）', ''].join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/plain;charset=utf-8' })); a.download = '給你.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); await say('……打開的時候，不用唸出來。', 1600); } else await say('那我放在這裡。你哪天想拿，再叫我。', 1600);
    localStorage.setItem(FLAG, 'free'); window.W13Beyond?.mail(); await close(); dress(); updateIdentityDisplay(); $('btn-start').textContent = '再來一次'; document.title = 'WARD_13';
  }
  const told = new Set(), feel = (key, end, text) => { if (told.has(key) || !getUnlockedEndings()[end]) return; if (gameplayScreen.classList.contains('active')) { if (cornerQuiet() || !window.W13Scares?.mayInterrupt()) return; showInterfaceHaunt(INTERFACE_HAUNTS[end], text); } else showSlip(`<b>${name(end)}</b>　${text}`); told.add(key); };
  const volume = v => feel('vol', v === 0 ? 'end_mahiru' : 'end_roro', v === 0 ? '欸～關掉聲音，就聽不到我講笑話了耶！' : `〔平板：驚嚇聲音 ${v}%。${v < 40 ? '怕了。' : '她還撐得住。'}〕`);
  let w = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (innerWidth < w * 0.75 && Math.abs(innerHeight - h0) < 200) feel('size', 'end_yura', '前輩把珠希擠扁了啦！'); w = innerWidth; h0 = innerHeight; });
  setInterval(() => { const m = Math.round(performance.now() / 60000); if (m >= 40) feel('sit', 'end_ekuro', `你已經坐了 ${m} 分鐘了喔。要不要先去喝水？`); if (new Date().getHours() < 5 && m >= 3) feel('late', 'end_yoi', `都 ${new Date().getHours()} 點了。剩下的，醒來再說吧。`); }, 30000);
  const SHOUT = ['喂！！！', '還沒結束啊！！', '回來！！！']; let shout = null; document.addEventListener('visibilitychange', () => { clearInterval(shout); if (!document.hidden || !getUnlockedEndings().end_zetsu || !gameplayScreen.classList.contains('active')) return; let k = 0; shout = setInterval(() => { document.title = SHOUT[k++ % 3]; if (k > 12) clearInterval(shout); }, 1100); });
  window.W13Stay = { due, play, dress, talk, slots, objects, cover, volume };
})();
