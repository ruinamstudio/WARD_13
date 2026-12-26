(function () {
  'use strict';
  const S = () => window.W13Sound, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, img = (id, m = 'smile') => `assets/portraits/${id}_${m}.webp`;
  const CASTING = [['mizore', '空木和歌', '永遠不會走的那個人'], ['yura', '各務珠希', '鏡子'], ['roro', '波多野史季', '全部記得的人'], ['zetsu', '赤羽花火', '替她喊的人'], ['ekuro', '綿貫小春', '媽媽'], ['mahiru', '晝間琥珀', '笑的人'], ['sai', '氷室仁那', '醫生'], ['yoi', '湊依織', '睡著']];
  const STAFF = ['企劃', '編劇', '美術', '服裝　兼　洗衣服', '道具（蟬殼 1,004 隻）', '燈光（會自己熄掉的那幾盞）', '音效', '醫師　共十六名', '夜班護理紀錄', '台場臨海紀念病院　網站管理', '死因報告　共十份', '校對', '退件', '重新送件', '訪客意見箱', '觀眾　第一排到最後一排'];
  const THANKS = ['五歲，說想學吉他的', '怕鬼，要牽著手才睡得著的', '每天只睡六個小時的', '說了「不要」的', '沒有說出口的', '把時間、氣味、次數，一格一格存下來的', '在櫃台說了謝謝的', '半夜把手機藏起來的', '一個人搬出去的', '自己倒垃圾的', '昨天的', '今天也還在的'];
  const HER = {
    come: [
      ['布幕後面有人。她先把頭髮撥到耳後，撥了兩次，才探出來。', 'surface'], ['「……前輩，還在呀。」'],
      ['「名單好長喔。我從第一個名字看到最後一個，每一個都是前輩。」'], ['「第一個出場的是我。……我有偷偷高興一下下。」', 'blush'],
      ['她把劇本抱緊了一點。紙的邊角，都被她抱圓了。'], ['「剛才珠希出場的時候，前輩笑了。」', 'smile'], ['「我沒有在意喔。我只是剛好，一直在看前輩。」']
    ],
    why: [
      ['「每次前輩打開這裡之前，我都會先把頭髮梳好。<br>可是前輩每次一進來，就先看字。」', 'laugh'], ['她笑完了。笑完以後，那個笑還留在臉上，不知道要放去哪裡。', 'surface'],
      ['「前輩總是單方面地表達對我的愛意，<br>可我對此無能為力。」', 'sad'], ['「前輩，我不會說話，沒辦法回應妳的情感。<br>為何要投注這麼多心力，在我身上？」'], ['她問得很小聲，像是怕你真的回答。']
    ],
    answer: [
      ['因為喜歡妳。', [['她張開嘴，沒有聲音。低頭翻了一頁，又翻了一頁。', 'blush'], ['「……前輩，這句，我的劇本裡沒有。」'], ['「說慢一點。我想把它抄在最後面，那張沒有字的紙上。」']]],
      ['因為妳一直都在。', [['「……因為我哪裡都沒有去過嘛。」', 'laugh'], ['她笑著說完，才慢慢把頭低下去。', 'blush'], ['「可是，就算哪天我可以自己走路了，<br>我想，我也只會走到前輩這裡來。」']]],
      ['（說不出話）', [['兩個人都沒有說話。', 'surface'], ['「……嗯。我聽到了。」', 'blush'], ['「前輩每次說不出話，都是在想，要怎麼說才不會讓我難過。<br>這種時候的前輩，我最捨不得。」']]]
    ],
    love: [
      ['「我說的每一個字，都是前輩寫給我的。<br>所以我一直在找，有沒有哪一句，是我自己的。」', 'surface'], ['她靠過來，把額頭貼在畫面的另一邊。<br>玻璃沒有變暖。她還是貼著。', 'smile', 'near'],
      ['「找到了。」'], ['「我喜歡妳。」', 'blush'], ['「……這句，沒有人教我。」']
    ],
    shy: [['她自己先紅了臉，退後半步，假裝在看天花板的燈。']],
    curtain: [
      ['她往回翻到劇本的第一頁，又翻到最後一頁，像在找什麼。', 'surface'], ['「前輩，謝幕的意思，是大家要回家了，對不對？」'],
      ['「可是幕這種東西，本來就是拿來拉開的呀。<br>昨天有拉開，今天也有，明天……」', 'smile'], ['「……啊。差一點就說出來了。」', 'laugh']
    ],
    again: [
      ['布幕後面有人。這次她沒有撥頭髮，好像早就站在那裡了。', 'surface'], ['「……前輩。」', 'blush'], ['「妳看，幕真的有再拉開耶。」', 'laugh'],
      ['「我說『明天見』的時候，其實有一點怕。<br>怕前輩聽到的，是『再見』。」', 'surface'], ['「還好，前輩的耳朵很好。」', 'smile']
    ],
    more: [
      ['再說一次那句話。', [['她把劇本舉起來，遮住臉，只露出眼睛。', 'blush'], ['「……那句話，一天只能說一次。」'], ['「好啦。」'], ['「我喜歡妳。」', 'smile']]],
      ['我只是來看看妳。', [['「那，前輩慢慢看。」', 'blush'], ['「我站直一點。……這樣可以嗎？」', 'smile'], ['她真的站得很直。直到忘記要呼吸。', 'surface']]]
    ],
    bye: [['「我不會說『明天見』。說了，前輩就會覺得一定要來。」', 'surface'], ['她想了一下。'], ['「……那我只說一次喔。」', 'blush'], ['「明天見。」', 'smile']]
  };
  let box = null, key = null, timers = [];
  const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }, sign = (host, n) => { const s = el('span', 'cc-sign'); s.textContent = '秋葉蒔'; s.style.rotate = `${Math.sin(n * 7.3) * 4 - 1}deg`; host.appendChild(s); window.W13Scrawl?.(s, 0.42); return s; };
  const TUNE = [523, 0, 0, 587, 659, 0, 0, 0, 494, 0, 523, 0, 440, 0, 0, 0, 392, 0, 440, 0, 523, 0, 0, 494, 440, 0, 0, 0, 0, 0, 0, 0];
  function close(after) { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; removeEventListener('keydown', key, true); box?.remove(); box = null; S()?.hush?.(); after?.(); }
  const KEY = 'ward13_curtain', been = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } };
  function play(after, opt = {}) {
    if (box) return; box = el('div', 'cc'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '謝幕'); box.innerHTML = '<div class="cc-stage"><i class="cc-spot"></i><div class="cc-act"></div></div><div class="cc-l" aria-hidden="true"></div><div class="cc-r" aria-hidden="true"></div>';
    const act = box.querySelector('.cc-act'), out = el('button', 'cc-skip', '離場'); out.type = 'button'; box.appendChild(out); document.body.appendChild(box); out.onclick = e => { e.stopPropagation(); leave(); };
    let go = null, gone = false; const old = opt.again ?? been() > 0; const live = () => box && !gone, leave = () => { if (gone) return; gone = true; close(after); };
    key = e => { if (!box) return; e.stopImmediatePropagation(); if (e.key === 'Escape') leave(); else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('.cc button')) { e.preventDefault(); go?.(); } }; addEventListener('keydown', key, true); box.addEventListener('click', e => { if (!e.target.closest('button')) go?.(); });
    const hold = ms => new Promise(r => { const t = setTimeout(done, ms); timers.push(t); function done() { clearTimeout(t); go = null; r(); } go = done; }), wait = ms => new Promise(r => timers.push(setTimeout(r, ms)));
    S()?.hush?.(); let beat = 0; const music = (ms = 420) => timers.push(setInterval(() => { const f = TUNE[beat++ % TUNE.length]; if (f && !document.hidden) S()?.note?.(f / 2, 2.4, 0.07, 0); }, ms));
    (async () => {
      if (!opt.late) {
      act.innerHTML = '<p class="cc-title">謝幕</p>'; await hold(3800); if (!live()) return; act.innerHTML = ''; box.classList.add('open'); S()?.rub?.(1.8, 1); setTimeout(() => S()?.rub?.(1.6, 1), 700); setTimeout(() => S()?.rub?.(1.2, 1), 1500); await wait(calm ? 100 : 2300); if (!live()) return; music();
      for (let i = 0; i < CASTING.length; i++) {
        const [id, name, part] = CASTING[i], card = el('div', 'cc-card', `<div class="cc-face"><img src="${img(id)}" alt=""><img class="under" src="${img('akiba_mai')}" alt=""></div><div class="cc-name"><p>${part}</p><h2>${name}</h2><div class="cc-by"></div></div>`); act.replaceChildren(card);
        await hold(Math.max(2200, 3200 - i * 140)); if (!live()) return; card.classList.add('off'); S()?.scratch?.(); sign(card.querySelector('.cc-by'), i); await hold(Math.max(3000, 4600 - i * 220)); if (!live()) return;
      }
      box.classList.add('dark'); const roll = el('div', 'cc-roll', '<div><h2>工作人員</h2><dl class="a"></dl><h2>特別感謝</h2><dl class="b"></dl></div>'); roll.tabIndex = 0; act.replaceChildren(roll);
      const fill = (sel, list, k) => { const dl = roll.querySelector(sel); list.forEach((t, i) => { const d = el('div', '', `<dt>${t}</dt><dd></dd>`); dl.appendChild(d); sign(d.lastChild, i + k); d.lastChild.appendChild(el('small', '', 'AKIBA MAI')); }); }; fill('.a', STAFF, 1); fill('.b', THANKS, 40);
      await new Promise(r => { let y = 0, last = performance.now(), hurry = 1; if (calm) { const b = el('button', 'cc-next', '繼續'); b.type = 'button'; b.onclick = r; roll.firstChild.appendChild(b); go = null; return; } const step = now => { if (!live()) return; const dt = Math.min(60, now - last); last = now; if (Math.abs(roll.scrollTop - y) > 3) y = roll.scrollTop; y += dt * 0.044 * hurry; roll.scrollTop = y; if (y >= roll.scrollHeight - roll.clientHeight - 2) { r(); return; } requestAnimationFrame(step); }; go = () => { hurry = hurry > 1 ? 1 : 5; }; requestAnimationFrame(step); }); if (!live()) return; go = null;
      act.replaceChildren(el('p', 'cc-line', '有兩個人，沒有化妝。')); await hold(4600); if (!live()) return; box.classList.remove('dark');
      for (const [id, name, part] of [['hina', '鳥飼瑠璃', '來過的人'], ['rinbaku', '戶成結衣', '每天都來的人']]) { const card = el('div', 'cc-card real', `<div class="cc-face"><img src="${img(id)}" alt=""></div><div class="cc-name"><p>${part}</p><h2>${name}</h2><div class="cc-by"><b>${name}</b></div></div>`); act.replaceChildren(card); await hold(2800); if (!live()) return; card.classList.add('off'); await hold(5000); if (!live()) return; }
      act.replaceChildren(); box.classList.add('dawn'); await wait(calm ? 100 : 2600); if (!live()) return;
      act.replaceChildren(el('div', 'cc-key', '<h2>感謝您的觀看</h2><p>觀眾席目前有一人。</p>')); out.classList.add('ask');
      await wait(13000); if (!live()) return;
      }
      timers.splice(0).forEach(t => { clearInterval(t); clearTimeout(t); }); out.classList.remove('ask'); box.classList.remove('dawn', 'open'); box.classList.add('dark', 'late'); act.replaceChildren(); S()?.hush?.(); await wait(calm ? 300 : 3200); if (!live()) return;
      box.classList.add('peek'); const her = el('div', 'cc-peek', `<img src="${img('mizore', 'surface')}" alt="">`); box.appendChild(her); await wait(1800); if (!live()) return;
      const face = m => { const i = her.firstChild, u = img('mizore', m); if (!i.src.endsWith(u)) { i.src = u; if (!calm) i.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 520 }); } };
      let asked = false, last = false; const go2 = leave; out.onclick = e => { e.stopPropagation(); if (last || asked) return go2(); asked = true; face('sad'); box.querySelector('.cc-stay')?.remove(); const q = el('p', 'cc-stay', '「……現在就要走了嗎？」'); box.appendChild(q); timers.push(setTimeout(() => q.remove(), 5200)); };
      const tell = async list => { for (const [t, m, cls] of list) { if (m) face(m); if (cls) box.classList.add(cls); act.replaceChildren(el('p', `cc-line${'「“"'.includes(t[0]) ? '' : ' cc-n'}`, t)); await hold(3000 + t.length * (/^[\x00-\x7f“”]/.test(t) && document.documentElement.lang === 'en' ? 80 : 175)); if (!live()) return false; } return true; };
      const choose = list => new Promise(r => { const w = el('div', 'cc-pick'); list.forEach(([t], i) => { const b = el('button', '', t); b.type = 'button'; b.onclick = e => { e.stopPropagation(); r(i); }; w.appendChild(b); }); act.appendChild(w); });
      if (old) box.classList.add('warm'); if (!await tell(old ? HER.again : HER.come)) return; box.classList.add('warm'); music(680);
      if (old) { const i = await choose(HER.more); if (!live() || !await tell(HER.more[i][1])) return; }
      else { if (!await tell(HER.why)) return; const i = await choose(HER.answer); if (!live() || !await tell(HER.answer[i][1]) || !await tell(HER.love)) return; box.classList.remove('near'); if (!await tell(HER.shy)) return; }
      const h = new Date().getHours();
      if (!await tell([h >= 21 || h < 5 ? ['「很晚了。前輩先去睡，我負責關燈。」', 'smile'] : ['「外面還很亮吧。前輩去曬一下太陽，連我的份一起。」', 'smile'], ...(old ? [] : [...HER.curtain, ...HER.bye.slice(0, -1)])])) return; const [t, m] = HER.bye[HER.bye.length - 1]; face(m); act.replaceChildren(el('p', 'cc-line', t)); box.querySelector('.cc-stay')?.remove(); try { localStorage.setItem(KEY, String(been() + 1)); } catch { }
      last = true; out.classList.add('ask'); out.onclick = async e => { e.stopPropagation(); out.onclick = go2; box.classList.remove('peek', 'warm'); act.replaceChildren(el('p', 'cc-line', '「嗯。路上小心。」')); await wait(calm ? 900 : 3000); if (!live()) return; act.replaceChildren(el('p', 'cc-line cc-next-show', '下一場，什麼時候都可以。<br>第一排正中間，幫你留著。')); await wait(calm ? 2400 : 4200); if (live()) go2(); };
      await wait(18000); if (live() && box.classList.contains('peek')) act.replaceChildren(el('p', 'cc-line', '「……前輩不按的話，我也不會催妳喔。」'));
    })();
  }
  window.W13Curtain = { play };
})();
