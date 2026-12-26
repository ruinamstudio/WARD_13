(function () {
  'use strict';
  const S = () => window.W13Sound || new Proxy({}, { get: () => () => {} });
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const base = new URL('../', document.currentScript.src);
  const img = n => new URL(`assets/img/observation/${n}`, base).href;
  const real = n => new URL(`assets/img/real/${n}.webp`, base).href;
  const ended = () => { try { return JSON.parse(localStorage.getItem('ward13_endings') || '{}') || {}; } catch { return {}; } };
  const WORDS = {
    空木和歌: ['她說，是您約她來的。', '她還在等您接下一句。'],
    各務珠希: ['她在補妝。已等候四小時。', '她問，今天可不可愛。請您先回答。'],
    波多野史季: ['您的探視，已經開始錄音。', '上次的錄音，她還留著。'],
    赤羽花火: ['本日音量管制，恕不開放。', '焦味已經散了。請放心。'],
    綿貫小春: ['她問，您吃飯了嗎？', '她說，您又瘦了。'],
    晝間琥珀: ['她笑得停不下來。目前不方便見客。', '燈已經修好了。請不要直視。'],
    氷室仁那: ['她去樓下接您了。她還沒有回來。', '她還在找門。'],
    湊依織: ['她睡著了。您確定要叫醒她嗎？', '她醒過一次。您不在。'],
    鳥飼瑠璃: ['今天的探視時段，已由一位小姐全部買下。', '那位小姐說，您改天再來。']
  };
  const KEYS = { 空木和歌: 'end_mizore', 各務珠希: 'end_yura', 波多野史季: 'end_roro', 赤羽花火: 'end_zetsu', 綿貫小春: 'end_ekuro', 晝間琥珀: 'end_mahiru', 氷室仁那: 'end_sai', 湊依織: 'end_yoi', 鳥飼瑠璃: 'end_hina' };
  let root, stage, slip, alive = false;

  function grant(ids, extra) {
    const e = window.WARD13_ARG; if (!e) return;
    const st = e.loadState(); ids.forEach(id => e.addClue(st, id)); Object.assign(st, extra || {}); e.saveState(st);
    try { localStorage.setItem('ward13_visited', '1'); } catch {}
  }
  function goal(t) { slip.textContent = t; slip.classList.remove('v-in'); void slip.offsetWidth; slip.classList.add('v-in'); }
  function put(el) { stage.replaceChildren(el); el.querySelector('input,button')?.focus({ preventScroll: true }); return el; }

  function open() {
    if (alive) return; alive = true; window.W13Odd?.hang();
    root = $(`<div class="visit" role="dialog" aria-modal="true" aria-label="夜間探病登記">
      <div class="v-top"><span class="v-slip" aria-live="polite"></span><label class="v-vol">音量<input type="range" min="0" max="100" value="${S().volume?.('fx') ?? 70}"></label><button class="v-quit" type="button">離開</button></div><div class="v-stage"></div></div>`);
    slip = root.querySelector('.v-slip'); stage = root.querySelector('.v-stage');
    root.querySelector('.v-quit').onclick = close;
    root.querySelector('.v-vol input').oninput = e => { S().volume?.('fx', e.target.value); S().volume?.('bed', e.target.value); };
    document.body.append(root); document.documentElement.classList.add('v-lock');
    S().bed('hospital'); root.style.setProperty('--desk', `url(${real('desk')})`); root.classList.add('v-desk'); askName();
  }
  function close() { alive = false; S().hush(); root.remove(); document.documentElement.classList.remove('v-lock'); }

  function askName() {
    goal('先寫下您的名字');
    const el = put($(`<form class="v-paper"><h2>夜間探病登記單</h2><label>來訪者姓名<input maxlength="12" autocomplete="off" spellcheck="false"></label>
      <p class="v-note">內容不會被送出或保存。</p><button class="v-btn">下一步</button></form>`));
    const box = el.querySelector('input'), want = '秋葉蒔'; let n = 0, composing = false;
    const twist = () => { n = Math.min(3, n + 1); box.value = want.slice(0, n); S().scratch(); if (n === 3) { box.readOnly = true; el.classList.add('v-wrong'); } };
    box.addEventListener('compositionstart', () => composing = true);
    box.addEventListener('compositionend', () => { composing = false; twist(); });
    box.addEventListener('input', () => { if (!composing) twist(); });
    el.onsubmit = async e => { e.preventDefault(); if (n < 3) { while (n < 3) { twist(); await wait(280); } await wait(700); } askWho(); };
  }

  function askWho() {
    goal('找到秋葉蒔');
    const names = ['空木和歌', '各務珠希', '波多野史季', '赤羽花火', '綿貫小春', '晝間琥珀', '氷室仁那', '湊依織', '鳥飼瑠璃'];
    const el = put($(`<div class="v-paper"><h2>您要探望哪一位？</h2><ul class="v-list">${names.map(x => `<li><button type="button" data-n="${x}">${x}</button></li>`).join('')}<li><button type="button" data-me>秋葉蒔</button></li></ul></div>`));
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('me' in b.dataset) return askRelation();
      if (b.disabled) return;
      b.disabled = true; S().breath(); b.innerHTML = `<s>${b.dataset.n}</s><i>${WORDS[b.dataset.n][ended()[KEYS[b.dataset.n]] ? 1 : 0]}</i>`; S().tap();
      if (el.querySelectorAll('button:disabled').length === 4) root.classList.add('v-behind');
    };
  }

  function askRelation() {
    goal('回答：您是她的什麼人？');
    const el = put($(`<div class="v-paper"><h2>與病患的關係</h2><div class="v-col"><button class="v-btn" data-a="她的家人已經來過了。她哭了三個小時。">家人</button><button class="v-btn" data-a="登記簿上，她沒有朋友。">朋友</button><button class="v-btn" data-ok hidden>本人</button></div><p class="v-reply" aria-live="polite"></p></div>`));
    el.onclick = e => {
      const b = e.target.closest('.v-btn'); if (!b) return;
      if ('ok' in b.dataset) return interview();
      b.disabled = true; el.querySelector('.v-reply').textContent = b.dataset.a; S().thud();
      if (el.querySelectorAll('.v-btn:disabled').length === 2) setTimeout(() => { el.querySelector('[data-ok]').hidden = false; S().scratch(); }, 900);
    };
  }

  async function interview() {
    root.classList.remove('v-desk'); goal('回答護理師，她才會讓您上樓');
    const Q = [['您為什麼這麼晚才來？', '我可以解釋', '……', '找藉口', '不回話'], ['您知道大家為了您有多辛苦嗎？', '我知道', '我不知道', '知道還這樣', '不知道感恩'], ['您這是什麼態度？', '我沒有', '對不起', '頂嘴', '道歉不誠懇']];
    const el = put($(`<div class="v-photo" style="background-image:url(${real('station')})"><div class="v-talk"><p class="v-clock">02:13</p><h2></h2><div class="v-col"></div><ol class="v-log" aria-live="polite"></ol></div></div>`));
    const h = el.querySelector('h2'), col = el.querySelector('.v-col'), log = el.querySelector('.v-log'), clock = el.querySelector('.v-clock');
    const ask = (q, opts) => new Promise(r => { h.textContent = q; col.replaceChildren(...opts.map((o, i) => { const b = document.createElement('button'); b.className = 'v-btn'; b.textContent = o; b.onclick = () => r(i); return b; })); });
    const said = [];
    for (let k = 0; k < 3; k++) {
      const i = await ask(Q[k][0], [Q[k][1], Q[k][2]]); if (!alive) return;
      S().thud(); said.push(Q[k][3 + i]); log.append($(`<li>紀錄：${Q[k][3 + i]}。</li>`)); clock.textContent = ['03:13', '04:13', '05:13'][k]; el.dataset.round = k + 1; await wait(500);
    }
    S().heartbeat(1100);
    await ask('您這是什麼態度？', ['對不起', '對不起', '對不起', '對不起']); if (!alive) return;
    S().cut(); await wait(900); if (!alive) return; el.classList.add('v-hush'); await wait(1600); el.classList.remove('v-hush'); if (!alive) return; try { localStorage.setItem('ward13_visit_said', JSON.stringify(said)); } catch {} h.textContent = '剛才說的話，您不要放在心上。她在十二樓和十四樓之間，請自行前往。'; col.replaceChildren(); log.append($('<li>紀錄：溝通良好。</li>')); await new Promise(r => { const b = $('<button class="v-btn">去搭電梯</button>'); b.onclick = r; col.append(b); }); if (!alive) return;
    elevator();
  }

  function elevator() {
    S().bed('hospital'); S().chime();
    goal('去 13 樓（她在 12 樓和 14 樓之間）');
    const el = put($(`<div class="v-lift"><div class="v-panel" style="background-image:url(${real('panel')})"><button type="button" data-f="14" aria-label="14 樓"></button><i class="v-lamp a on"></i><canvas class="v-plate" width="290" height="230" aria-hidden="true"></canvas><button type="button" data-f="12" aria-label="12 樓"></button><i class="v-lamp b"></i></div><p class="v-reply" aria-live="polite">十四樓的燈亮著。</p></div>`));
    const rep = el.querySelector('.v-reply'), lamp = { 14: el.querySelector('.a'), 12: el.querySelector('.b') }, plate = el.querySelector('.v-plate'), g = plate.getContext('2d'), on = { 12: false, 14: false }; let ready = false, done = false, cut = 0, prev = null, k13 = null, open13 = 0; lamp[14].classList.remove('on');
    const arrive = async () => { if (done) return; done = true; el.style.pointerEvents = 'none'; k13.classList.add('lit'); S().cut(); await wait(900); grant(['floor_13_omitted']); if (alive) ride(); };
    const scratch = (x, y, n = 1) => { cut += n; g.globalAlpha = 0.9; g.strokeStyle = '#2a0c08'; g.lineWidth = 3; g.beginPath(); g.moveTo(prev?.[0] ?? x - 40, prev?.[1] ?? y - 26); g.lineTo(x, y); g.stroke(); prev = [x, y]; if (cut % 5 < n) (S().squeak || S().scratch)(0.5); k13.style.opacity = Math.min(1, cut / 34); if (cut >= 34 && !k13.dataset.f) { k13.dataset.f = 13; open13 = Date.now(); rep.textContent = '底下還有一個按鈕。'; goal('按下十三樓'); S().thud(); } };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; if (b === k13) { if (k13.dataset.f) { if (Date.now() - open13 > 450) arrive(); } else { prev = null; scratch(60 + Math.random() * 190, 40 + Math.random() * 160, 12); } return; }
      if (ready) return; const n = +b.dataset.f; on[n] = !on[n]; lamp[n].classList.toggle('on', on[n]); S().tap(); rep.textContent = on[12] && on[14] ? '兩個一起亮著。電梯不知道要去哪裡。' : on[n] ? `${n} 樓的人說，沒有這個病患。` : '……';
      if (on[12] && on[14]) { ready = true; setTimeout(() => { if (!alive) return; S().nail(); k13 = $('<button type="button" class="v-13" aria-label="被刮過的鐵片">13</button>'); plate.before(k13); rep.textContent = '中間那塊鐵片上，全都是指甲的刮痕。'; goal('把它刮開'); let down = false; const at = e2 => { const r = k13.getBoundingClientRect(); return [(e2.clientX - r.left) / r.width * 290, (e2.clientY - r.top) / r.height * 230]; }; k13.style.opacity = 0; k13.addEventListener('pointerdown', () => { down = true; prev = null; }); k13.addEventListener('pointermove', e2 => { if (down && !k13.dataset.f) scratch(...at(e2)); }); addEventListener('pointerup', () => { down = false; }); }, 800); }
    };
  }
  async function ride() {
    goal(''); const el = put($(`<div class="v-ride" style="background-image:url(${real('lift')})"><img alt="" src="${new URL('../assets/portraits/akiba_mai_face.webp', base).href}"><p class="v-lcd">1</p></div>`)), lcd = el.querySelector('.v-lcd'); S().ride?.(4.4);
    for (const n of ['4', '7', '9', '11', '12']) { await wait(430); if (!alive) return; lcd.textContent = n; S().key?.(); } el.classList.add('dark'); S().cut(); await wait(700); if (!alive) return; el.classList.remove('dark'); el.classList.add('back'); lcd.textContent = '12'; (S().gasp || S().breath)(); await wait(1500); if (!alive) return; el.classList.add('dark'); S().lift(0.6); await wait(420); el.classList.remove('dark', 'back'); lcd.textContent = '13'; await wait(1100); if (alive) corridor();
  }

  function corridor() {
    S().bed('cold'); goal('走到走廊盡頭');
    const el = put($(`<div class="v-hall"><div class="v-view" style="background-image:url(${real('corridor2')})"><i style="background-image:url(${real('corridor3')})"></i></div><div class="v-dark"></div><p class="v-line" aria-live="polite">走廊盡頭站著一個人。她背對著您。</p><button class="v-btn v-go" type="button">往前走</button></div>`));
    const view = el.querySelector('.v-view'), dark = el.querySelector('.v-dark'), line = el.querySelector('.v-line'), go = el.querySelector('.v-go');
    const L = ['有人在牆上貼了紙條。字很小，看不清楚。', '每一扇門的門把，都朝裡面。', '她沒有動。是走廊變短了。', '紙條上寫著：真華美啊。', '不要叫她的名字。她會回頭。']; let i = 0;
    const aim = e => { const r = el.getBoundingClientRect(); dark.style.setProperty('--x', `${e.clientX - r.left}px`); dark.style.setProperty('--y', `${e.clientY - r.top}px`); };
    el.addEventListener('pointermove', aim); el.addEventListener('pointerdown', aim);
    go.onclick = () => {
      if (i < L.length) { S().step(); setTimeout(() => S().step(), 260); line.textContent = L[i]; i++; if (i === 3) { S().cut(); view.firstChild.style.opacity = 1; } view.style.transform = `scale(${1 + i * i * 0.17})`; dark.style.setProperty('--r', `${Math.max(90, 260 - i * 34)}px`);
        for (let k = 0; k < i * 3; k++) el.append(note(i)); S().heartbeat(1500 - i * 190);
        if (i === L.length) call(); return; }
    };
    const call = () => {
      goal('她是誰？'); go.remove(); const c = $('<div class="v-call"><button class="v-btn">空木和歌</button><button class="v-btn">戶成結衣</button><button class="v-btn">秋葉蒔</button></div>'); el.append(c);
      c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.textContent === '秋葉蒔') return wall(); b.disabled = true; S().cut(); S().breath(); el.classList.add('v-hush'); setTimeout(() => el.classList.remove('v-hush'), 700); line.textContent = '她的肩膀動了一下。不是這個名字。您在探病單上寫過的。'; };
    };
  }
  function note(i) { const n = document.createElement('span'); n.className = 'v-tag'; n.textContent = '真華美啊'; n.style.cssText = `left:${2 + Math.random() * 96}%;top:${8 + Math.random() * 78}%;translate:-50% 0;--rot:${Math.random() * 34 - 17}deg;font-size:${(10 + i * 2 + Math.random() * 8) * (innerWidth < 600 ? 0.6 : 1)}px`; return n; }

  async function wall() {
    goal(''); S().cut();
    if (ended().end_rinbaku_good_mother) return turned();
    const el = put($('<div class="v-wall"></div>')); await wait(1300); if (!alive) return;
    S().heartbeat(620);
    for (let i = 0; i < 112; i++) { el.append(note(4 + i / 12)); await wait(Math.max(12, 150 - i * 3)); if (!alive) return; }
    S().cut(); el.replaceChildren(); await wait(1300); if (!alive) return;
    const last = $('<p class="v-beauty"><span>真華美啊</span></p>'); el.append(last); await wait(3400); last.remove(); await wait(700); if (!alive) return;
    S().step(); setTimeout(() => S().step(), 700);
    grant(['beautiful_note', 'terminal_patient_zero'], { beautySeen: true });
    await wait(2300); if (!alive) return; S().bed('dusk');
    el.append($('<div class="v-end"><p>您好，秋葉蒔。</p><p>今天也沒有人來看您。</p><a class="v-btn" href="../index.html?story=1&amp;visit=1">回到病房</a></div>'));
  }

  async function turned() {
    const el = put($('<div class="v-wall"></div>')); await wait(1800); if (!alive) return; S().step();
    const p = $('<p class="v-line v-mid">走廊盡頭沒有人。</p>'); el.append(p); await wait(2600); if (!alive) return; S().step(); setTimeout(() => S().step(), 380);
    p.textContent = '她剛剛從您身後走過去了。'; await wait(2600); if (!alive) return; S().wall();
    el.append($('<div class="v-end"><p>門上貼著一張紙。</p><p>「第十一張，還沒有寫。」</p><a class="v-btn" href="../index.html?story=1">回去</a></div>'));
  }

  document.addEventListener('click', e => { if (e.target.closest('[data-visit]')) { e.preventDefault(); open(); } });
  window.WARD13_VISIT = { open };
})();
