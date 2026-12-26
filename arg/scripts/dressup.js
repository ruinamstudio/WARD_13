// 衣服可以一直換。人只有一個。
(function () {
  'use strict';
  const $ = id => document.getElementById(id), S = () => window.W13Sound, wait = ms => new Promise(r => setTimeout(r, ms));
  let play = Number(localStorage.getItem('ward13_dress') || 0) + 1; if (play > 3) play = 4;
  document.body.dataset.play = Math.min(play, 3);
  const ends = (() => { try { return JSON.parse(localStorage.getItem('ward13_endings') || '{}'); } catch { return {}; } })();
  let slim = 1, hollow = 0, busy = false, who = 'mizore'; const wear = {};
  const P = window.W13Paper, ITEMS = P.ITEMS; let bald = false;
  const scab = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M-15-2Q-12-11-2-9Q8-13 14-5Q19 3 10 8Q2 13-7 8Q-18 7-15-2z" fill="#b5342f" stroke="#7d1a1c" stroke-width="1.600"/><path d="M-8-3Q-2-7 5-3Q10 2 3 4Q-6 6-8-3z" fill="#7a1216"/><path d="M-9 1l3 5M-3-5l2 4M5-4l3 5M0 3l3 4" stroke="#f3b9a8" stroke-width="1.300" stroke-linecap="round"/></g>`;
  const SCABS = [[112, 62, -40, 1], [140, 48, -8, 1.1], [172, 52, 16, 1], [196, 74, 50, 0.9], [100, 90, -70, 0.8], [156, 74, 4, 0.8], [126, 82, -20, 0.7], [186, 98, 60, 0.7]].map(a => scab(...a)).join('') + [[106, 74], [146, 66], [178, 62], [118, 96], [164, 90]].map(([x, y], i) => `<path d="M${x} ${y}l${i % 2 ? 5 : -4}-9M${x + 5} ${y + 2}l2-8" stroke="#2b222c" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>`).join('') + '<path d="M116 70Q112 92 114 118M176 60Q180 84 178 104M142 56Q140 74 143 92" fill="none" stroke="#a3182a" stroke-width="2.600" stroke-linecap="round" opacity=".85"/>';
  const doll = () => P.doll({ who, k: slim, hollow, wear, bald, scabs: bald ? SCABS : '', over: play >= 3, dead: who === 'mizore' && hollow > 5 });
  async function tear() { delete wear.hair; draw(); clearInterval(song); song = null; S()?.cut(); const v = closeUp(); await W13Flesh.scalp(v.host, { say: v.say }); v.end(); bald = true; draw(); say('（手上全都是。）'); await wait(2200); }
  const draw = () => { $('doll').innerHTML = doll(); }, say = t => { $('say').textContent = t; };
  const TUNE = [659, 0, 784, 880, 784, 0, 659, 587, 523, 0, 587, 659, 587, 0, 494, 0, 523, 0, 659, 784, 659, 0, 587, 523, 440, 0, 494, 523, 392, 0, 0, 0]; let beat = 0, song = null;
  function music() { if (song || !S()?.on) return; song = setInterval(() => { const f = TUNE[beat++ % TUNE.length]; if (!f || document.hidden || play === 3 && Math.random() < 0.45) return; const off = play === 1 ? 1 : 1 - (play - 1) * 0.06 + (Math.random() - 0.5) * 0.05 * (play - 1); S().note(f * off, play === 3 ? 1.6 : 0.8, 0.13, play === 1 ? 0 : -0.03 * play); }, play === 3 ? 430 : 230); }
  addEventListener('pointerdown', music, { once: true }); addEventListener('keydown', music, { once: true });
  $('mute').onclick = () => { const on = S()?.toggle(); $('mute').textContent = on ? '聲音：開' : '聲音：關'; if (!on) { clearInterval(song); song = null; } else music(); }; $('mute').textContent = S()?.on ? '聲音：開' : '聲音：關';
  let tab = 'dress';
  const INSIDE = ['棉花', '棉花', '蟬殼', '蟬殼', '會累的部分', '一顆牙齒', '會說不要的部分', '想回家的部分'];
  function closet() {
    $('tabs').innerHTML = ''; Object.entries(ITEMS).forEach(([k, [label]]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', k === tab); b.onclick = () => { if (busy) return; tab = k; closet(); }; $('tabs').appendChild(b); });
    const box = $('items'); box.innerHTML = '';
    if (play >= 3) { for (let i = 0; i < 6; i++) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<small>　</small>'; b.onclick = () => say('裡面沒有衣服了。'); box.appendChild(b); } return; }
    if (play === 2 && slim > 0.66 && window.__spoon) { const b = document.createElement('button'); b.type = 'button'; b.className = 'spoon'; b.textContent = '用湯匙，把裡面拿掉'; b.onclick = scoop; box.appendChild(b); }
    ITEMS[tab][1].forEach(([label, art], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', wear[tab] === i); const v = P.view[tab]; b.innerHTML = `<svg viewBox="${v}" aria-hidden="true">${art()}</svg><small>${label}${play === 2 ? '　尺寸 0' : ''}</small>`; b.onclick = () => put(i); box.appendChild(b); });
  }
  const NICE = ['好可愛！', '小和歌很喜歡！', '再試試看別的吧！', '這件也很適合！']; let tries = 0;
  function put(i) {
    if (busy) return;
    if (play === 2 && tab === 'dress' && slim > 0.66) { tries += 1; S()?.squelch(0.4); $('doll').firstChild.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 180); say(tries === 1 ? '穿不下。' : tries === 2 ? '還是穿不下。小和歌說對不起。' : '要先把裡面拿掉，才穿得下喔。'); if (tries >= 2) { window.__spoon = true; closet(); } return; }
    if (wear[tab] === i) delete wear[tab]; else wear[tab] = i; S()?.note(1046, 0.25, 0.1); say(play === 2 ? '剛剛好。' : NICE[Math.floor(Math.random() * 4)]); draw(); closet();
  }
  function closeUp() { const el = document.createElement('div'); el.className = 'close-up'; el.innerHTML = '<p aria-live="polite"></p><div></div>'; document.body.appendChild(el); return { host: el.lastChild, say: t => { el.firstChild.textContent = t; }, end: () => el.remove() }; }
  async function scoop() {
    if (busy) return; busy = true; clearInterval(song); song = null; S()?.cut?.(); S()?.squelch(2); const v = closeUp(); await W13Flesh.dig(v.host, { say: v.say }); v.end(); busy = false; hollow = INSIDE.length; slim = 0.62; music();
    let pile = document.querySelector('.pile'); if (!pile) { pile = document.createElement('div'); pile.className = 'pile'; $('stage').appendChild(pile); } pile.innerHTML = INSIDE.map(t => `<span>${t}</span>`).join(''); say('空了。現在什麼都穿得下了。'); draw(); closet();
  }
  function photo(text, cap, last, back) {
    busy = true; clearInterval(song); const el = document.createElement('div'); el.className = 'photo'; el.innerHTML = `<figure>${doll()}<figcaption>${cap}</figcaption></figure><div></div>`; document.body.appendChild(el); (S()?.shutter || S()?.snip)?.(); localStorage.setItem('ward13_dress', String(Math.min(play, 3))); const row = el.lastChild;
    if (last) setTimeout(() => location.replace('kids.html'), 13000); else { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => location.reload(); row.appendChild(b); if (back) row.insertAdjacentHTML('beforeend', '<a href="kids.html">回候診區</a>'); b.focus(); }
  }
  const held = () => { $('game').querySelector('header').inert = true; document.body.classList.add('held'); };
  async function peel() {
    busy = true; held(); clearInterval(song); song = null; document.querySelector('.pile')?.remove(); say('等一下。小和歌的臉翹起來了。'); $('closet').style.visibility = 'hidden'; $('doll').firstChild.setAttribute('viewBox', P.face); W13Flesh.preload([]); await wait(1900); S()?.squelch(1.6);
    const v = closeUp(), close = await W13Flesh.peel(v.host, { say: v.say }); await wait(1500); v.say('底下的人，不是小和歌。'); await wait(2700); v.say('「……你為什麼要把我叫醒？」'); S()?.breath(); await wait(3200); close(); v.end(); who = 'mai'; hollow = 0; photo('', '撕下來的臉，請交給櫃台。', true);
  }
  $('done').onclick = () => { if (busy) return; if (play >= 3) { say('還沒有輪到你。'); return; } if (wear.dress === undefined) { say(play === 2 ? '還沒有穿上裙子。' : '先選一件裙子吧！'); return; } if (play === 1) photo('再玩一次', '小和歌今天也很可愛！', false, true); else { photo('下一張', '這樣就剛剛好了。', false); const b = document.querySelector('.photo button'); b.onclick = () => { document.querySelector('.photo').remove(); peel(); }; } };
  async function third() {
    held();     who = 'mizore'; hollow = 6; slim = 0.62; wear.dress = 5; draw(); closet(); say('衣櫃空空的。'); await wait(4200); say('小和歌：「今天換我來。」'); S()?.cut?.(); await wait(3000); busy = true; document.body.style.cursor = 'none';
    const hand = document.createElement('div'); hand.id = 'hand'; hand.innerHTML = '<svg viewBox="0 0 20 28"><path fill="#fff" stroke="#000" stroke-width="1.300" d="M1 1v21l5-5 4 9 4-2-4-8h7z"/></svg>'; document.body.appendChild(hand); let x = innerWidth / 2, y = innerHeight / 2; addEventListener('pointermove', e => { x += (e.clientX - x) * 0.02; y += (e.clientY - y) * 0.02; }); const at = () => { hand.style.transform = `translate(${x}px,${y}px)`; }; at();
    const go = async (el, ms = 1100) => { const r = el.getBoundingClientRect(), gx = r.left + r.width / 2, gy = r.top + r.height / 2, sx = x, sy = y; for (let i = 1; i <= 40; i++) { const u = i / 40, k = u * u * (3 - 2 * u); x = sx + (gx - sx) * k; y = sy + (gy - sy) * k; at(); await wait(ms / 40); } S()?.key(); };
    $('stage').animate([{ filter: 'brightness(1)' }, { filter: 'brightness(0)' }], { duration: 900, fill: 'forwards' }); await wait(1500); who = 'mai'; hollow = 0; slim = 1; Object.keys(wear).forEach(k => delete wear[k]); draw(); $('stage').animate([{ filter: 'brightness(0)' }, { filter: 'brightness(1)' }], { duration: 1200, fill: 'forwards' }); await wait(1700); say('小和歌：「前輩站好喔。」');
    const tabs = [...$('tabs').children]; await go(tabs[0]); await go($('doll')); wear.dress = 5; draw(); S()?.squelch(1); await wait(900); say('「手舉高。」'); await go(tabs[1]); await go($('doll')); wear.ribbon = 3; draw(); S()?.squelch(1); await wait(1000); say('「有點緊嗎？那就把裡面拿掉吧。」'); await wait(1900);
    { await go($('doll'), 500); hand.style.display = 'none'; const v = closeUp(); await W13Flesh.dig(v.host, { say: v.say, auto: true, line: [['「前輩不要動喔。」', '「肚子放鬆。」', '「一下就好了。」'], ['「好多喔。前輩都藏在這裡。」', '「這個也不要了吧？」', '「不要抓我的手。」'], ['「找到了。」', '「好長喔。」', '「這一段，是會累的部分。」', '「這一段，會說不要。」', '「這一段，想回家。」']] }); v.end(); hand.style.display = ''; hollow = 8; slim = 0.62; draw(); } say('「還有嗎？」'); await wait(1900); say('「還有一點點。」'); hollow = 9; slim = 0.58; draw(); S()?.crunch(); await wait(2100); say('「頭髮，跟我不一樣。」'); await wait(2200); hand.style.display = 'none'; document.body.style.cursor = ''; say('「你自己拉。抓住，往外。」'); await tear(); hand.style.display = ''; document.body.style.cursor = 'none'; say('「這樣才戴得上去呀。」'); await wait(1500); await go(tabs[2]); await go($('doll')); wear.hair = 0; draw(); await wait(700); say('「好了。前輩現在跟我一樣了。」'); await wait(2500); await go($('done')); document.body.style.cursor = ''; hand.remove(); photo('', '<span class="beauty">真華美啊</span>', true);
  }
  draw(); closet();
  if (play === 1) say('幫小和歌挑一套漂亮的衣服吧！'); else if (play === 2) say(ends.end_mizore ? '小和歌在等你。她瘦了。' : '小和歌又來了！可是衣服好像變小了。'); else if (play === 3) third();
  else { $('closet').hidden = true; who = 'mai'; hollow = 9; slim = 0.58; bald = true; Object.assign(wear, { dress: 5, ribbon: 3, hair: 0 }); draw(); say('本遊戲已經結束。'); if (!ends.end_mizore) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'again'; b.textContent = '從頭開始'; b.onclick = () => { localStorage.setItem('ward13_dress', '0'); location.reload(); }; $('game').querySelector('header').appendChild(b); }
})();
