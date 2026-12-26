(function () {
  'use strict';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const esc = s => String(s).replace(/<[^>]*>/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const view = document.documentElement.dataset.view || document.body?.dataset.view || (location.pathname.match(/([a-z]+)\.html$/) || [])[1] || 'index';
  function state() {
    const read = new Set(get('ward13_read', [])), save = get('ward13_save', {}) || {}, g = get('ward13_grudge', {}) || {}, ends = Object.keys(get('ward13_endings', {}) || {});
    const has = id => read.has(id), chapter = ends.length >= 7 ? 6 : ends.length ? 5 : has('p4_1') || has('p4_linen') ? 4 : has('p3_1') || has('p3_rehearsal') ? 3 : has('p2_1') ? 2 : has('p1_2') ? 1 : 0;
    const history = Array.isArray(save.history) ? save.history : [], last = history[history.length - 1] || {};
    return { read, has, chapter, history, last, ends, loads: g.loads || 0, fails: Number(localStorage.getItem('ward13_fails') || 0), picks: history.filter(h => h.pick).map(h => h.pick), stay: localStorage.getItem('ward13_stay') };
  }
  // 換了語言，就只剩那個語言說過的話
  const TONGUE = window.W13_LANG || 'zh', fits = t => { t = String(t); const kana = /[\u3040-\u30fa]/.test(t), han = /[\u3400-\u9fff]/.test(t), hangul = /[\uac00-\ud7a3]/.test(t); return TONGUE === 'ko' ? hangul : TONGUE === 'ja' ? kana : TONGUE === 'en' ? !(kana || han || hangul) : !(kana || hangul) && (han || !/[a-z]{3}/i.test(t)); };
  let drawn = null;
  function opinions(s) {
    if (drawn) return drawn; const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), kept = get('ward13_said', []), all = Array.isArray(kept) ? kept : [], hurt = mix(all.filter(x => x.h && fits(x.t)).map(x => x.t)), rest = mix([...new Set([...all.filter(x => !x.h).map(x => x.t), ...s.picks])].filter(t => fits(t) && !hurt.includes(t))), first = hurt.slice(0, Math.random() < 0.7 ? 1 : 2);
    drawn = mix([...first.map(t => ({ t, h: 1 })), ...rest.slice(0, 4 - first.length).map(t => ({ t }))]); return drawn;
  }
  const NEWS = [
    ['start', '設施', '頂樓的門已上鎖', '本院沒有頂樓入口。若您推開了一扇鐵門，請勿走出去。'],
    ['p1_5', '設施', '二樓走廊盡頭牆面修補', '請勿以手指摳挖牆面。已發現的指甲，由護理站保管。'],
    ['p1_6', '失物', '拾獲蟬殼一只', '請失主至服務台認領。失主表示那不是殼。'],
    ['p2_1', '設施', '門鎖卡扣短少一枚', '病房的門從裡面打不開，請放心。'],
    ['p2_2', '公告', '家屬來電', '通話三小時，內容不便轉述。病患全程沒有說話。'],
    ['p2_4', '失物', '拾獲藥盒', '盒內是空的。病患說她已經吃了。'],
    ['p3_2', '活動', '五樓空病房夜間演唱會', '反應熱烈。現場沒有觀眾。'],
    ['p3_hina', '行政', '轉院申請一件', '聯絡人已簽名。病患未簽名。申請成立。'],
    ['p3_3', '清潔', '交誼廳桌面已完成消毒', '請勿再詢問是誰弄髒的。她聽得見。'],
    ['p4_1', '醫療', '採血作業調整', '病患說「不要」，視為緊張，得繼續進行。'],
    ['p4_2', '行政', '同意書格式更新', '「不同意」一欄很少有人使用，自即日起取消。'],
    ['diagnosis', '公告', '關於病歷背面的文字', '〈殺死秋葉蒔的十種方法〉為病患個人創作，不代表本院立場。'],
    ['end_mizore', '清潔', '枕頭換洗', '請病患把枕頭交出來。它已經發霉了。'], ['end_yura', '設施', '全院鏡子暫時移除', '碎片尚有三片未找到。'], ['end_roro', '資訊', '監視畫面遺失 8 小時', '畫面中的人表示不必找回。'], ['end_roro_3b', '社工', '補助申請退件通知', '申請人資料齊全，態度良好，無明顯外傷。綜合以上，不予補助。<a href="apply.html">重新申請</a>'], ['end_zetsu', '安全', '消防箱玻璃破損', '走廊仍有煙味。沒有起火。'], ['end_ekuro', '病房', '床底請勿躲人', '找了九天。她一直說她很好。'], ['end_mahiru', '總務', '釘書機一支未歸還', '請勿詢問用途。'], ['end_sai', '醫療', '標本室新增一罐', '標籤待補。它有時候會動。'], ['end_yoi', '病房', '夜間請放輕腳步', '有人終於睡著了。請不要叫醒她。'], ['end_hina', '行政', '住院費用已結清', '付款人不願具名。病患即日起屬於付款人。'], ['end_rinbaku_cage', '人事', '看護助理一名長期未打卡下班', '她說她住這裡。']
  ];
  function news(s) { const list = NEWS.filter(n => s.has(n[0])).reverse(); if (s.loads) list.unshift(['', '公告', `同一位訪客重複進入同一天，共 ${s.loads} 次`, '昨天不會因為您多來幾次就變得不一樣。']); if (s.fails) list.unshift(['', '公告', `有訪客中途離開，共 ${s.fails} 次`, '她還站在原地等。']); return list; }
  const STAFF = [
    ['sai', 'p4_waiting', '氷室 仁那', '病歷上沒有這個科', '把會痛的地方拿掉', '隨時。她已經在路上'], ['yoi', 'p2_4', '湊 依織', '睡眠門診', '讓病患不再醒來', '沒有下診時間'], ['ekuro', 'p4_linen', '綿貫 小春', '小兒科（限成人）', '抱住，直到不動為止', '全天'], ['hina', 'p3_hina', '鳥飼 瑠璃', '特約自費門診', '收購', '由她決定'],
    ['mahiru', 'p2_3', '晝間 琥珀', '急診', '讓大家笑出來', '不會停'], ['roro', 'p2_1', '波多野 史季', '病歷室', '全部都記得', '正在錄影'], ['zetsu', 'p3_1', '赤羽 花火', '燒燙傷中心', '替病患尖叫', '單數日'], ['yura', 'p2_vanity', '各務 珠希', '整形外科', '讓妳變得可愛', '照鏡子的時候'], ['mizore', 'p1_2', '空木 和歌', '精神科（戲劇治療）', '扮演妳需要的人', '妳想她的時候']
  ];
  const card = ([id, , name, dept, skill, time]) => `<article class="doctor-card echo-doctor"><figure class="doctor-photo">${id === 'sai' ? '<span class="echo-nophoto">沒有照片</span>' : `<img src="../assets/portraits/${id}_face.webp" alt="">`}</figure><div class="doctor-profile"><p class="doctor-department">${dept}</p><h2>${name}</h2><p class="doctor-role">筆跡與病患相同</p><dl><dt>專長</dt><dd>${skill}</dd><dt>外來</dt><dd>${time}</dd></dl></div></article>`;
  const ORDER = () => Object.keys(window.W13_CHART || {});
  function records(s) {
    const chart = window.W13_CHART || {}, seen = [], add = id => { if (chart[id] && !seen.includes(id)) seen.push(id); };
    s.history.forEach(h => add(h.node)); ORDER().filter(id => s.read.has(id)).forEach(add); if (!s.has('p1_5') || !seen.length) return '';
    const show = seen.slice(-14).reverse();
    return `<section class="echo-records"><h2>護理紀錄　秋葉蒔</h2><p class="echo-sub">共 ${seen.length} 筆。最新一筆剛剛寫入。</p><ol>${show.map(id => { const pick = [...s.history].reverse().find(h => h.node === id && h.pick && fits(h.pick))?.pick; return `<li><p>${esc(s.ends.length >= 3 && window.W13_SLIP?.[id] || chart[id]).replace(/\[\[(.*?)\]\]/g, '<s>$1</s>')}</p>${pick ? `<p class="echo-said">病患自述：<span class="echo-hand">${esc(pick)}</span></p>` : ''}</li>`; }).join('')}</ol><p class="echo-sign">紀錄者　${s.ends.includes('end_rinbaku_good_mother') ? '<b>秋葉蒔</b>' : s.chapter >= 5 ? '（擦掉了）' : '夜班'}</p></section>`;
  }
  function rewrite(root, s) {
    if (s.chapter < 3) return; const table = [[3, /病患/g, '秋葉蒔', 5], [4, /本院/g, '這裡', 3], [5, /醫師/g, '她們', 4], [6, /請/g, '求求妳', 5], [6, /病患/g, '我', 2], [6, /本院/g, '我的房間', 1]]; let k = 0;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script,style,select,input,button,form,time,[data-echo],.night-visit,.arg-dead-clock') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }); const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(n => { let v = n.data; table.forEach(([min, re, to, gap]) => { if (s.chapter >= min) v = v.replace(re, m => (++k % gap === 0 ? to : m)); }); if (v !== n.data) n.data = v; });
  }
  function apply() {
    const main = document.querySelector('main'); if (!main || main.dataset.echoed || !(window.W13_LANG || /^zh/.test(document.documentElement.lang || 'zh'))) return; const s = state(); main.dataset.echoed = '1'; if (!s.chapter) return;
    const put = (el, where, html) => { if (!el || !html) return; const d = document.createElement('div'); d.innerHTML = html; [...d.children].forEach(c => { c.dataset.echo = '1'; el.insertAdjacentElement(where, c); if (where === 'beforeend' || where === 'afterend') el = where === 'afterend' ? c : el; }); };
    const list = news(s);
    if (main.classList.contains('simple-portal')) {
      const ul = main.querySelector('.sp-news ul'); list.slice(0, 4).reverse().forEach(n => { const li = document.createElement('li'); li.dataset.echo = '1'; li.className = 'echo-new'; li.innerHTML = `<time>剛剛</time>${n[2]}`; ul?.prepend(li); });
      if (opinions(s).length) put(main.querySelector('.sp-news'), 'beforeend', `<h2>訪客意見箱</h2><ul class="echo-box">${opinions(s).map(p => p.h ? `<li class="echo-hurt" tabindex="0"><span class="echo-hand">${esc(p.t)}</span><small>匿名　字跡是您的</small></li>` : `<li><span class="echo-hand">${esc(p.t)}</span><small>匿名　字跡是她的</small></li>`).join('')}</ul>`);
      const floor = [...main.querySelectorAll('.sp-side li, .sp-side p')].find(n => n.textContent.includes('她在這裡')); if (floor && s.last.place) { floor.dataset.echo = '1'; const at = document.createElement('small'); at.className = 'echo-at'; at.textContent = `她說她現在在：${s.last.place}`; floor.appendChild(at); }
    }
    if (view === 'news') { const box = main.querySelector('.news-archive'); list.slice().reverse().forEach(n => { const a = document.createElement('article'); a.dataset.echo = '1'; a.className = 'echo-new'; a.innerHTML = `<div class="news-meta"><time>剛剛</time><span>${n[1]}</span></div><div><h2>${n[2]}</h2><p>${n[3]}</p></div>`; box?.prepend(a); }); }
    if (view === 'doctors') put(main.querySelector('.doctor-grid'), 'beforeend', STAFF.filter(d => s.has(d[1])).map(card).join(''));
    if (view === 'floor') { const row = main.querySelector('.floor-row.omitted'); if (row && s.has('p1_5')) { row.dataset.echo = '1'; row.classList.add('echo-floor'); row.innerHTML = `<strong>${s.chapter >= 3 ? '13F' : '—'}</strong><div><h2>${['', '有人在走動', '走廊　二十公尺', '同好會社辦（空病房）', '保護室', '秋葉蒔的房間', '你現在在這裡'][s.chapter]}</h2><p>${s.last.place ? `她說她現在在「${esc(s.last.place)}」。` : ''}${s.chapter >= 4 ? '門從裡面打不開。' : '清潔人員表示，那裡沒有門。'}</p></div>`; } }
    if (view === 'nursing') put(main, 'beforeend', records(s));
    if (view === 'access' && s.chapter >= 2) put(main.querySelector('.content-columns'), 'beforebegin', `<section class="info-card echo-new"><h2>秋葉蒔的探視紀錄</h2><p>${s.chapter >= 4 ? '每天。同一位。' : '本月 1 位。'}關係：青梅竹馬。${s.has('end_rinbaku_cage') ? '從來沒有登記離開的時間。' : ''}</p><p>您已探視 ${Math.max(1, s.ends.length)} 次。${s.ends.length ? `其中 ${s.ends.length} 次，您離開之後她就死了。` : ''}</p></section>`);
    if (view === 'about' && s.chapter >= 3) { const p = main.querySelector('.mission-panel p'); if (p) { p.dataset.echo = '1'; p.textContent = s.chapter >= 6 ? '這家醫院是我寫的。醫師、樓層、公告，都是我一個人寫的。因為如果只有我一個人，就太安靜了。' : s.chapter >= 5 ? '本院承擔照顧秋葉蒔的責任。除了她，沒有別的病患。' : `${p.textContent}本院只有一位病患。`; } }
    rewrite(main, s);
    main.querySelectorAll('.echo-hand').forEach(el => window.W13Scrawl?.(el, 0.2 + s.chapter * 0.12));
  }
  const BACK = ['我知道。', '沒關係，我習慣了。', '這一張我有留著。', '你說得對。', '……我有聽到。'];
  function hurtful() {
    document.querySelectorAll('.echo-hurt:not([data-on])').forEach((li, i) => {
      li.dataset.on = '1'; const say = li.querySelector('.echo-hand'), front = say.innerHTML, small = li.querySelector('small'); let n = 0;
      const more = () => { if (!li.isConnected) return; if (!li.classList.contains('turn') && n < 5 && !document.hidden) { const r = li.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { const g = document.createElement('span'); g.className = 'again'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = say.innerHTML; li.appendChild(g); n += 1; li.style.rotate = `${-2.8 - n * 0.5}deg`; } } setTimeout(more, 3200); }; setTimeout(more, 4000);
      const flip = () => { const back = li.classList.toggle('turn'); if (back) { say.textContent = BACK[(i + front.length) % BACK.length]; delete say.dataset.scrawl; window.W13Scrawl?.(say, 0.5); small.textContent = '背面　字跡是她的'; } else { say.innerHTML = front; small.textContent = '匿名　字跡是您的'; } };
      li.addEventListener('click', flip); li.addEventListener('keydown', e => { if (e.key === 'Enter') flip(); });
    });
  }
  let count = 0;
  addEventListener('storage', e => {
    if (e.key !== 'ward13_read' || !(window.W13_LANG || /^zh/.test(document.documentElement.lang || 'zh'))) return; const before = new Set(JSON.parse(e.oldValue || '[]')), id = JSON.parse(e.newValue || '[]').filter(x => !before.has(x)).pop(), text = (window.W13_CHART || {})[id]; if (!text || !state().has('p1_5')) return;
    count += 1; document.title = `（${count}）護理紀錄更新`; document.querySelector('.echo-live')?.remove(); const d = document.createElement('div'); d.className = 'echo-live'; d.setAttribute('role', 'status'); d.innerHTML = `<b>護理紀錄　剛剛</b>${esc(text)}`; document.body.appendChild(d); setTimeout(() => d.remove(), 12000);
  });
  const app = document.getElementById('arg-app') || document.body; new MutationObserver(apply).observe(app, { childList: true, subtree: true }); apply();
  new MutationObserver(hurtful).observe(app, { childList: true, subtree: true }); hurtful();
  const hand = () => document.querySelectorAll('.beauty-note, .arg-beauty-stamp, .v-tag').forEach(el => window.W13Scrawl?.(el, 0.42)); new MutationObserver(hand).observe(document.body, { childList: true, subtree: true }); hand();
  window.W13Echo = { state, apply };
})();
