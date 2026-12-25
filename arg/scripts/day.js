(function () {
  'use strict';
  const WHERE = {
    mizore: '圖書室有人在念台詞。', yura: '有人對著洗手台的鏡子說「不行，再來一次」。', roro: '電腦教室傳來一聲很小的「嘖」。', zetsu: '視聽教室裡有人在唱歌。只有一個人的聲音，可是唱得像有一萬人在聽。', ekuro: '家政教室飄出麵包的味道。好多好多麵包。',
    mahiru: '樓梯間有人講電話，笑聲比電話還大聲。', sai: '有人從我面前走過去。三分鐘後，又從同一個方向走過來。', yoi: '保健室的簾子拉起來了。', hina: '有人在看我。我一轉頭，她就笑了。', rinbaku: '有人提著便當，站在校門口等我。'
  };
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const met = () => [...new Set(gameState.history.map(h => h.node.match(/^day_([a-z]+)(_2)?$/)?.[1]).filter(k => WHERE[k]))];
  function deal() { const a = Object.keys(WHERE); for (let i = a.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return [a.slice(0, 4), a.slice(4, 7), a.slice(7)]; }
  const listen = () => !!getUnlockedEndings().end_hina && read('ward13_heard') === 1;
  const PICK = { day_pick1: 0, day_mid1: 1, day_pick3: 2 };
  function prepare(id) {
    if (!id.startsWith('day_')) return;
    if (id === 'day_open' || !gameState.day) gameState.day = deal();
    if (id in PICK) story[id].choices = gameState.day[PICK[id]].map(c => ({ text: WHERE[c], next: c === 'hina' && listen() ? 'day_hina_2' : `day_${c}`, echo: '', effects: { [`end_${c}`]: 3 } }));
    const who = id.match(/^day_([a-z]+)(_2)?$/)?.[1];
    if (WHERE[who]) { const seen = new Set([...met(), who]), n = seen.size; story[id].next = n <= 1 ? 'day_mid1' : n === 2 ? 'day_mid2' : seen.has('rinbaku') ? 'day_sign' : 'day_sign_b'; if (who === 'hina') localStorage.setItem('ward13_heard', '1'); }
  }
  const GLYPH = [...'縺繧繝譛莠蜀豌荳閾蟾隱螟迢遘逕髮邨鬘閧蛟窶'], calm = matchMedia('(prefers-reduced-motion: reduce)'); let slow = 0;
  setInterval(() => {
    if (calm.matches && ++slow % 9) return;
    document.querySelectorAll('#current-text .garble').forEach(el => {
      if (el.dataset.gone) return; const n = el.textContent.length; if (!n) return;
      if (!isTyping && !el.dataset.at) el.dataset.at = Date.now();
      if (el.classList.contains('fall') && el.dataset.at && Date.now() - el.dataset.at > 2000) { el.dataset.gone = '1'; const t = [...el.textContent]; el.replaceChildren(...t.map(c => { const i = document.createElement('i'); i.textContent = c; i.style.animationDelay = `${(Math.random() * 1.6).toFixed(2)}s`; return i; })); return; }
      if (!isTyping) el.textContent = Array.from({ length: n }, () => GLYPH[Math.floor(Math.random() * GLYPH.length)]).join('');
    });
  }, 110);
  window.W13Day = { prepare };
})();
