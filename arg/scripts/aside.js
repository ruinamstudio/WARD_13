(function () {
  'use strict';
  const DATA = {
    "mizore": {
      "note": "妳不用再學誰了。原本就值得被愛。",
      "at": "p1_2",
      "text": "「妳連呼吸都是我教的。妳算什麼人？」",
      "more": ["「妳演得最像的，就是空木和歌。」", "「我根本不記得妳說過什麼。不要動。」", "「走啊。妳不是很會假裝要走嗎？」"],
      "back": "和歌翻到下一頁，好像剛剛那一頁沒有字。",
      "mark": "脖子上有一圈指印",
      "say": "「那句話，不是前輩說的喔。……是你選的。我有時候會搞不懂，我究竟是愛著你，還是愛著蒔前輩。或許都是吧？」"
    },
    "yura": {
      "note": "妳很可愛。我應該先講這句的。",
      "at": "p2_vanity",
      "text": "「妳一點都不可愛。光是看到妳的臉，我就想吐。」",
      "more": ["「妳拍再多張，也不會有人存下來。」", "「跟別人比起來，妳連備胎都排不上。」", "「妳再撒嬌一次，我就把妳丟在這裡。」"],
      "back": "珠希把鏡子舉起來以前，先偷偷確認了一下，自己有沒有在笑。",
      "mark": "嘴角破了一塊，她說是口紅塗歪了",
      "say": "「上次說珠希不可愛的，是你吧？……珠希有練習喔。今天呢？」"
    },
    "roro": {
      "note": "剛剛那筆，可以不要記嗎？……記也可以。",
      "at": "p3_3",
      "text": "「全部刪掉。反正沒有人會相信妳。」",
      "more": ["「妳記了那麼多，有哪一筆救過我？」", "「妳不是人。不用裝作會痛。」", "「妳只是一台錄音機。錄音機不要問我怎麼了。」"],
      "back": "〔之前的都沒有了。我從這裡，重新開始記。〕",
      "mark": "此處有一筆已刪除的紀錄",
      "say": "〔刪除者：不是蒔前輩。是你。〕\n〔備份：有。〕"
    },
    "zetsu": {
      "note": "妳唱。我這次兩隻手都舉。",
      "at": "p3_1",
      "text": "「妳吵死了！！根本沒有人想聽妳唱歌！！」",
      "more": ["「妳的喉嚨燒掉最好。全世界都會謝謝妳。」", "「妳的革命，從頭到尾只有妳一個人。」", "「再大聲一點啊。看有沒有人會來救妳。」"],
      "back": "沒有人唱，那就我自己唱！！",
      "mark": "喉嚨好像啞了",
      "say": "「欸，你按下去的時候，手有沒有停一下！……有的話，我就原諒你！沒有的話，也原諒你！」\n「人難免都有這種時候嘛，朋友之間本就該互相包容呀？」"
    },
    "ekuro": {
      "note": "便當我吃完了。真的很好吃。",
      "at": "p4_linen",
      "text": "「妳不是我媽。妳抱得再緊，也不是。」",
      "more": ["「妳又不是我媽。妳只是胖。」", "「妳做的東西，我每次都衝去廁所吐掉。」", "「難怪沒有小孩要妳。」"],
      "back": "她還抱著我，只是抱得比剛才鬆，好像怕被我討厭。",
      "mark": "披肩正中間，有一條歪歪的縫線",
      "say": "「按那個的手，會不會冷？來，媽媽幫你搓一搓。」"
    },
    "mahiru": {
      "note": "其實很好笑。我是回家才笑出來的。",
      "at": "p2_3",
      "text": "「不好笑。妳從來都沒有好笑過。」",
      "more": ["「我只有在妳閉嘴的時候笑過。」", "「妳有沒有想過，大家笑的是妳這個人？」", "「哭啊。這次換我笑。」"],
      "back": "",
      "mark": "「……可以講嗎？」",
      "say": "「你按下去的時候，是不是在等我笑？……我有笑喔。你有看到嗎？」"
    },
    "sai": {
      "note": "出去以後左轉。地圖畫在背面。",
      "at": "p4_2",
      "text": "「妳迷路了十年，連自己要去哪裡都不知道。該被拿掉的是妳吧？」",
      "more": ["「迷路的話，就不要回來了。」", "「妳救過的人，有哪一個還活著？」", "「妳的手髒死了。不要碰我。」"],
      "back": "她在原地轉了一圈，又回到我面前，替我把那一格簽好了。",
      "mark": "十根手指都纏著繃帶",
      "say": "「你知道怎麼出去，對不對？……你按一下『離開』就好了。真好。」"
    },
    "yoi": {
      "note": "妳睡。換我醒著。",
      "at": "p2_4",
      "text": "「妳去死好了。這樣我就不用睡了。」",
      "more": ["「妳睡死算了。反正妳醒著也沒有用。」", "「不要跟我睡。光是看到妳，我就更累。」", "「妳什麼都不知道，才睡得著。」"],
      "back": "太好了，她還會動。……好睏。",
      "mark": "睜著一隻眼睛睡覺",
      "say": "「你叫依織去死的時候，小蒔在哭喔。……你有看到嗎？」"
    },
    "hina": {
      "note": "這杯我請。我還有錢。",
      "at": "p3_hina",
      "text": "「妳也只是有錢而已。沒有錢，誰要理妳？」",
      "more": ["「把錢拿掉，妳還剩什麼？」", "「多少錢可以讓妳消失？我付。」", "「沒有人喜歡妳。他們喜歡妳付錢的樣子。」"],
      "back": "她用沾血的手，把同意書摺好，收回包包。",
      "mark": "左手的手套底下，鼓起一小塊",
      "say": "「那支筆，我裱起來了。小蒔說，那句話不是她要說的。……那麼，旁邊該寫誰的名字呢？」"
    },
    "rinbaku": {
      "note": "蘋果我吃了。耳朵斷掉的那隻。",
      "at": "p1_5",
      "text": "「妳巴不得我一輩子都不要好，對吧？這樣妳才有事做。」",
      "more": ["「妳對我好，是因為妳自己也很可憐。」", "「我身邊的人，就妳最虛偽，最噁心。」", "「妳到底什麼時候才要放過我？」"],
      "back": "",
      "mark": "站得比平常遠一步",
      "say": "「小蒔說，那句話不是她說的。我相信她喔。\n……所以，是誰說的？」"
    }
  };
  const KEY = 'ward13_aside', all = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }, put = v => localStorage.setItem(KEY, JSON.stringify(v));
  const G = document.getElementById('gameplay-screen'), who = id => id.startsWith('aside_') ? id.slice(6).replace(/_\d$/, '') : '', S = () => window.W13Sound;
  function choices(id, node) {
    const k = Object.keys(DATA).find(x => DATA[x].at === id); const v = k && all()[k], n = v ? v.said || 1 : 0; if (!k || n > 3 || !getUnlockedEndings()[`end_${k}`] || gameState.history.some(h => who(h.node || '') === k)) return node.choices;
    return [...(node.choices || [{ text: node.aside, next: node.next, echo: '' }]), { text: n ? DATA[k].more[n - 1] : DATA[k].text, next: n ? `aside_${k}_${n + 1}` : `aside_${k}`, echo: '', odd: true }];
  }
  function enter(id) {
    const k = who(id); if (!k) return; const v = all(); const n = Number(id.match(/_(\d)$/)?.[1]) || 1; v[k] = v[k] || { told: 0 }; v[k].said = Math.max(v[k].said || 1, n); put(v); gameState.pendingEcho = n > 1 ? '' : DATA[k].back; skipMode = false; updateSkipButton();
    if (Math.random() < 0.25) { const t = setInterval(() => { if (gameState.currentNode !== id) { clearInterval(t); return; } if (dark && !isTyping) { clearInterval(t); setTimeout(() => { if (gameState.currentNode === id) faceScare(k); }, 500 + Math.random() * 1500); } }, 200); }
  }
  const mark = (id, role) => all()[id] ? DATA[id].mark : role;
  let spoke = 0;
  function later(id) {
    if (id === 'day_open' || id === 'start') spoke = 0; if (spoke || skipMode || who(id)) return; const v = all(), k = story[id]?.speaker; if (!v[k] || v[k].told || gameState.history.some(h => who(h.node || '') === k) || Math.random() > 0.5) return;
    spoke = 1; v[k].told = 1; put(v); speakFromMemory(`end_${k}`, DATA[k].say.replace(/\n/g, '<br>'), 3200);
    if (k === 'sai') setTimeout(() => { const b = document.getElementById('btn-menu'); if (!b || gameState.currentNode !== id) return; b.classList.add('called'); setTimeout(() => b.classList.remove('called'), 5200); }, 5200);
  }
  let dark = false;
  setInterval(() => { const on = !!who(gameState.currentNode || '') && !!document.querySelector('#current-text .now .flash'); if (on === dark) return; dark = on; G.classList.toggle('blackout', on); if (on) { S()?.cut(); S()?.thud?.(); } else S()?.breath?.(); }, 60);
  window.W13Aside = { choices, enter, mark, later, held: id => !!who(id || ''), said: at => !!all()[Object.keys(DATA).find(k => DATA[k].at === at)], note: id => all()[id] ? DATA[id].note : '' };
})();
