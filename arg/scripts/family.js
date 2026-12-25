// 你連這裡都打開了。
// 那你應該知道，人是可以用名字叫出來的。
(function () {
  'use strict';
  const big = 'font-size:18px;color:#ff4a34;font-weight:900', soft = 'font-size:14px;color:#8a7a70', log = (t, c = '') => console.log(`%c${t}`, c), said = new Map(), once = (k, fn) => { const now = Date.now(); if (now - (said.get(k) || 0) < 400) return ''; said.set(k, now); fn(); return ''; };
  const RANT = ['妳這個連廢物都不如的存在，家裡養妳有什麼用？', '妳就整天混吃等死。', '別再整天把努力掛在嘴邊了。', '妳就繼續嘻皮笑臉沒關係，反正妳這輩子也就這樣了。', '妳到底能幹嘛？家裡的貓都比妳有用，他們至少可愛。', '不准作夢。', '不要以為畫畫能吃飯。', '我不是在發洩，我是在讓妳知道世界有多殘酷。', '我在矯正妳的人生。', '妳怎麼那麼笨？妳怎麼沒有好好保護自己？', '妳看我幹嘛？', '說話啊。'];
  let timer = 0, i = 0, t0 = 0, sorry = 0; const left = () => { const s = Math.max(0, 10800 - Math.round((Date.now() - t0) / 1000)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const line = () => { log(RANT[i++ % RANT.length], big); log(`（還有 ${left()}）`, soft); }, start = ms => { clearInterval(timer); t0 ||= Date.now(); timer = setInterval(line, ms); };
  const HOME = {
    爸爸: () => { sorry = 0; t0 ||= Date.now(); line(); start(25000); },
    媽媽: () => log(timer ? '「妳乖，小聲跟爸爸道個歉。不然他又要發瘋了。」' : '「睡了嗎？」', 'font-size:14px'),
    妹妹: () => log('「姊，我們家很幸福吧？」\n（她不知道。妳沒有讓她知道。）', 'font-size:14px'),
    對不起: () => { if (!timer) { log('（沒有人在罵你。你還是說了。）', soft); return; } sorry += 1; if (sorry < 3) { log('妳為什麼要讓她知道，那很傷人！！', 'font-size:26px;color:#ff4a34;font-weight:900'); start(Math.max(1500, 6000 / sorry)); } else { clearInterval(timer); timer = 0; t0 = 0; log('……妳到底有沒有在聽我說。', big); log('（二／五　說）', soft); } },
    我說我不要: () => { if (timer) { clearInterval(timer); timer = 0; t0 = 0; log('……', soft); log('（他摸摸鼻子，走到旁邊，自己吃香腸。）', soft); } else log('（這五個字，要去查病歷的地方說。）', soft); },
    戶成結衣: () => log('小蒔？妳在裡面嗎？裡面好黑喔。　——戶成結衣', 'font-size:14px;color:#D98A9A'),
    空木和歌: () => log('前輩，這裡是後台。觀眾不可以進來的。　——空木和歌', 'font-size:14px;color:#4FC3D9'),
    秋葉蒔: () => log('沒有這個人。', soft)
  };
  const L10N_CALL = { ja: ['お父さん', 'お母さん', '妹', 'ごめんなさい', '嫌だ', '戸成結衣', '空木和歌', '秋葉蒔'], en: ['dad', 'mom', 'sister', 'sorry', 'no', 'yui', 'waka', 'mai'], ko: ['아빠', '엄마', '동생', '잘못했어요', '싫어', '유이', '와카', '마이'], 'zh-Hans': ['爸爸', '妈妈', '妹妹', '对不起', '我说我不要', '户成结衣', '空木和歌', '秋叶莳'] }[window.W13_LANG]; Object.values(HOME).forEach((fn, i) => { const k = L10N_CALL?.[i]; if (k) HOME[k] ||= fn; });
  Object.entries(HOME).forEach(([k, fn]) => { try { Object.defineProperty(window, k, { configurable: true, get: () => once(k, fn) }); } catch { } });
  const NOTE = ['睡了嗎？', '我沒睡。我把手機藏起來了。', '腳步聲。', '門開了。', '他在哭。我第一次看到他哭。', '他們問我，那筆錢能不能先借。', '我點頭。我好像還笑了一下。', '你到底在哭什麼？不是一條繩子就解決的事嗎。', '（我沒有說出口。）', '後來他們沒有用到。', '後來他罵了我三個小時。', '我沒有哭。他看到我沒有哭，就敲桌子。', '「帶著妳那筆錢滾出去。」', '……', '他又走回來。我以為他還要罵。', '「剛才說的，妳不要多想。」', '好。我不多想。', '你還在看嗎？', '不要看了。去睡吧。']; const c = document.createComment(` ${NOTE[0]} `); document.body.prepend(c); let n = 0; setInterval(() => { if (document.hidden) return; n = (n + 1) % NOTE.length; c.data = ` ${NOTE[n]} `; }, 7000);
  const LINE = ['睡了嗎？', '我知道妳還沒睡', '出來一下', '妳那筆錢還在吧', '算了']; let sent = false; const send = () => { if (sent) return; sent = true; const base = new URL('../../robots.txt', src).href; LINE.forEach((t, i) => setTimeout(() => { fetch(`${base}?${t}`, { cache: 'no-store' }).catch(() => { }); }, 2500 + i * 2600)); }, src = document.currentScript?.src || location.href; addEventListener('keydown', e => { if (e.key === 'F12' || (e.ctrlKey || e.metaKey) && e.shiftKey && /^[ij]$/i.test(e.key)) send(); }); const w0 = outerWidth - innerWidth, h0 = outerHeight - innerHeight; addEventListener('resize', () => { if (matchMedia('(hover: hover)').matches && (outerWidth - innerWidth - w0 > 170 || outerHeight - innerHeight - h0 > 170)) send(); });
  try { localStorage.setItem('給翻到這裡的人', '這裡存著你做過的每一件事。刪掉也可以。她們不會痛。'); sessionStorage.setItem('今天', '會關掉。關掉就沒有了。'); } catch { }
})();
