(function () {
  'use strict';
  const KEY = 'ward13_odd', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, wait = ms => new Promise(r => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LIST = [
    ['call', 'index.html', '首頁', '大白天的，樓上有一扇窗亮著。', '她接了電話。'],
    ['form', 'apply.html', '社會福利補助', '照實寫，會一直被退件。', '寫「我沒事」，馬上就過了。'],
    ['staff', 'about.html', '醫院概要', '全體職員合影裡，最右邊的那一位。', '她有看到你。'],
    ['letters', 'nursing.html', '護理部', '有八封信，沒有寫寄件人。', '八封都有人回了。'],
    ['shoe', 'news.html', '最新公告', '失物招領裡，有一隻左腳的鞋。', '鞋子領走了。鞋帶不行。'],
    ['wish', 'magazine.html', '院刊《潮騷》', '七夕短冊的背面，好像也有字。', '第六枚掉下來了。'],
    ['table', 'schedule.html', '外來看診醫師表', '醫師越來越少。剩下的字，看起來像一句話。', '那句話不是醫院寫的。']
  ];
  const LETTER = {
    call: '那天電話響了很久，我本來不想接。\n接起來又不知道要說什麼，結果講了一堆廢話。\n謝謝你沒有先掛。',
    form: '我也有寫過「我需要幫忙」。\n寫得很順，連筆劃都很漂亮。\n但沒有用。',
    staff: '合照裡最旁邊的那個人，你不要一直看。\n她會以為你在找她。',
    letters: '那八封信，我以為寄出去就會不見。\n原來有人會一封一封拆開，還回我。\n字很醜，我知道。你不用安慰我。',
    shoe: '鞋子只有一隻也沒關係。\n我已經很會用一隻腳站著了。\n……不對，這聽起來好可憐，你當作我在講笑話。\n……呃，當我是丹頂鶴？',
    wish: '短冊那種東西，我從小寫到大，一次都沒有實現過。\n可是每年看到竹子，我還是會去拿筆。\n很蠢吧。',
    table: '看診表是我填的。\n一個人填一整間醫院的名字，其實滿忙的。\n你來了以後，我就不想再填了。'
  };
  const done = id => { const d = load(); if (d[id]) return false; d[id] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { } return true; };
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.dataset.echo = '1'; return e; }, btn = (t, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; b.onclick = fn; return b; };
  const found = id => { if (done(id)) { window.WARD13_ARG?.give(); const a = document.getElementById('arg-app'); if (a) { scars(a, document.body.dataset.view || 'portal'); tone(90, 0, 0.12, 0.12, 'triangle'); } const n = Object.keys(load()).filter(k => LETTER[k]).length, t = el('a', 'odd-got', `<b>她記下來了</b><span>蒔的信，多了一段。（${n} / ${LIST.length}）</span>`); t.href = 'index.html#mai'; document.querySelector('.odd-got')?.remove(); document.body.appendChild(t); const old = document.getElementById('mai'); if (old) { const main = old.parentElement, next = old.nextSibling; old.remove(); list(main); if (next) main.insertBefore(document.getElementById('mai'), next); } setTimeout(() => t.remove(), 7000); } };
  let ac; const on = () => window.W13Sound ? window.W13Sound.on !== false : true;
  function tone(f, at, d, v = 0.05, type = 'sine') { if (!on()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + d - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); } catch { } }
  const ring = () => { for (let i = 0; i < 9; i++) { tone(i % 2 ? 480 : 400, i * 0.09, 0.09, 0.045, 'triangle'); } navigator.vibrate?.([200, 90, 200]); };
  let hiss = null; function line(open) { hiss?.stop(); hiss = null; if (!open || !on()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.6; g.gain.value = 0.012; s.connect(f).connect(g).connect(ac.destination); s.start(); hiss = s; } catch { } }

  let phone = null; const hang = () => { line(false); phone?.remove(); phone = null; };
  async function speak(lines, end = '通話結束') {
    const box = phone; if (!box) return; line(true); const p = box.querySelector('p'), go = box.querySelector('.go'); go.innerHTML = '';
    for (const t of lines) {
      if (box !== phone) return; let fast = false, next = () => { fast = true; }; const n = btn('▼', () => next(), 'next'); n.setAttribute('aria-label', '繼續聽'); go.innerHTML = ''; go.appendChild(n); n.focus({ preventScroll: true }); p.textContent = '';
      for (const c of t) { if (box !== phone) return; if (fast) { p.textContent = t; break; } p.textContent += c; await wait(calm ? 0 : '，。……？'.includes(c) ? 190 : 62); }
      await new Promise(r => { next = r; setTimeout(r, 9000); });
    }
    if (box !== phone) return; line(false); for (let i = 0; i < 3; i++) tone(440, i * 0.5, 0.25, 0.03); p.textContent = end; go.innerHTML = ''; go.appendChild(btn('放下', hang));
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && phone && !document.querySelector('.visit')) hang(); });
  function open(name) { hang(); phone = el('section', 'odd-phone', `<b>${name}</b><p aria-live="polite"></p><div class="go"></div>`); phone.setAttribute('role', 'dialog'); phone.setAttribute('aria-label', name); document.body.appendChild(phone); return phone; }
  const CALLS = [
    ['喂？', '……啊。有人接。', '等一下，我沒有想過有人接的話，要講什麼。', '我這邊是十三樓。對，就是沒有的那一樓。', '你那邊是白天嗎？我這裡的燈一直開著，已經分不出來了。', '沒有什麼事啦。只是想確認一下，電話還有沒有通。', '……有通耶。', '那你先不要掛，好不好？不用講話也沒關係。', '……', '好了。謝謝。我今天就先用到這裡。'],
    ['喂？是剛才那個人嗎？', '我記得你的呼吸聲。……這樣講是不是有點變態？', '我今天有吃飯。跟你報告一下。', '沒有人問，所以我自己講。'],
    ['你又打來了。', '你是不是也睡不著？', '那我們比賽，看誰先睡著。輸的人要負責掛電話。', '……', '……你還在嗎？', '可惡。我也還在。'],
    ['這次換我先說，你還好嗎？', '不要說「還好」。我很會分辨這個。', '你可以說「不太好」。', '說了也不會怎樣。']
  ];
  const late = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m >= 133 && m <= 313; };
  const NIGHT = ['……你怎麼這個時間還醒著？', '這個時間會打來的，通常是我。', '你看一下窗外。對面有沒有哪一戶也還亮著？', '有的話，那邊大概也有一個人，跟你一樣。', '沒有的話，就看我這扇。我不會關。'];
  function talkMai() { const n = Number(load().calls || 0), d = load(); d.calls = n + 1; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { } return late() && n ? NIGHT : CALLS[n ? 1 + (n - 1) % (CALLS.length - 1) : 0]; }
  function incoming() {
    if (document.querySelector('.visit')) { setTimeout(incoming, 700); return; } if (phone) return;
    const box = open('來電中　13 樓'); box.classList.add('ringing'); ring(); const again = setInterval(() => phone === box && box.classList.contains('ringing') ? ring() : clearInterval(again), 2600); const go = box.querySelector('.go');
    box.querySelector('p').textContent = '本院沒有 13 樓。';
    const take = btn('接聽', async () => { box.classList.remove('ringing'); box.querySelector('b').textContent = '通話中　13 樓'; await speak(talkMai(), '是她先掛的。'); found('call'); }, 'take'); go.append(take, btn('不接', () => { box.classList.remove('ringing'); box.querySelector('p').textContent = '響了十三聲，停了。'; go.innerHTML = ''; go.append(btn('打回去', () => { box.querySelector('b').textContent = '通話中　13 樓'; speak(['……你打回來了。', ...talkMai().slice(1)], '是她先掛的。').then(() => found('call')); }), btn('算了', hang)); })); take.focus({ preventScroll: true });
  }
  const NUM = {
    '0413': ['您好，這裡是台場臨海紀念病院。', '掛號請按 1。查詢退件原因請按 2。', '您按得太慢了。', '感謝您的來電。'], '0715': ['現在為您轉接，2016 年 7 月 15 日。', '線路忙線中。', '那一天，每一支電話都在通話中。'],
    '1307': ['您撥的病房，目前有人。', '她說她在聽。'], '1309': ['您撥的病房，目前沒有人。', '……剛剛是有人把電話拿起來的喔。', '「小蒔？是妳嗎？」'], '13': ['您撥的號碼是空號。', '您撥的號碼是空號。', '……你怎麼知道要打這支？'],
    '4130': ['對不起。對不起。對不起。對不起。', '（還有四千一百二十六次。）'], '0229': ['您撥的日期，今年沒有。'], '3': ['還有三個小時。', '還有兩小時五十九分。', '（你可以掛斷。這一通，你可以掛斷。）']
  };
  const REAL = '這是網頁，撥不出真的電話。\n如果你是真的需要有人，請用手機撥。台灣安心專線 1925，緊急請撥 119 或 110。半夜也有人接。';
  function dial() {
    const box = open('代表電話'); box.classList.add('pad'); let n = ''; const p = box.querySelector('p'), go = box.querySelector('.go'); p.textContent = '　';
    '123456789←0'.split('').concat('撥').forEach(k => go.appendChild(btn(k, () => { if (k === '←') n = n.slice(0, -1); else if (k !== '撥') { if (n.length < 10) n += k; tone(620 + Number(k) * 55, 0, 0.12, 0.04); tone(1200 + Number(k) * 40, 0, 0.12, 0.02); } else return call(n); p.textContent = n || '　'; }, k === '撥' ? 'take' : ''))); go.appendChild(btn('掛斷', hang, 'off'));
    async function call(num) {
      if (!num) return; box.classList.remove('pad'); box.querySelector('b').textContent = num; go.innerHTML = '';
      if (['1925', '119', '110', '1980', '1995', '113'].includes(num)) { p.textContent = REAL; box.classList.add('real'); go.appendChild(btn('知道了', hang)); return; }
      p.textContent = '嘟——嘟——'; tone(400, 0, 0.8, 0.03); await wait(1500); if (phone !== box) return;
      if (num === '0213' || num === '213') { await speak(talkMai(), '是她先掛的。'); found('call'); return; }
      speak(NUM[num] || ['您撥的號碼是空號。請查明後再撥。', ...(Math.random() < 0.3 ? ['……要不要試試看 0213？那個時間，她都醒著。'] : [])]);
    }
  }

  const mailed = () => { const s = JSON.parse(localStorage.getItem('ward13_pen') || 'null'); if (!s) return true; if (s.no || s.gone) return false; const n = new Date(), t = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5); return Boolean(s.box && s.box.due < Date.now()) || s.d < t; };
  const MAIL = ['有時候我覺得，我不是不被喜歡。\n是被愛得太用力，用力到我沒有達到期望，就等於一支賠錢的股票。\n你會怎麼對待賠錢的股票？', '沒有人跟我說過，畫畫跟打電動是兩件事。\n我媽說這兩件事本質上沒有差。\n他們跟親戚說，她整天都在打電動。', '有幾件事，我是從家裡學會的。\n說謊。嘴臭。髒話。\n講話挑對自己有利的講。\n這封信也是。你不能全然相信。', '人是會被帶壞的，他們說。\n他們說的那天，我還在想，要從哪一句開始解釋。\n也或許無從解釋，無人想聽，無人在意。\n我只是單純地去幫一個朋友。', '聽說就算少了我，太陽一樣會升起來，月亮也是。\n那我存在與否，有什麼差別？\n宇宙不會圍著我轉。', '得填一個數字，賠償金的。\n我轉過頭問媽媽，媽媽說，想填多少就填多少呀。\n這輩子第一次可以自己決定一件事，結果是這個。\n至少，我說了我不原諒。', '到現在，我還記得她隔著棉被牽我的手。\n就是因為有這個，才會這麼難。\n如果從頭到尾都很壞，我早就走了。', '我討厭你們。\n我又愛你們。\n這兩句寫在同一張紙上。寫完才發現，筆跡一模一樣。'];
  const REPLY = [['投資風險有賺有賠囉，他們該自己承擔吧？', '正因為股票賠錢，所以才難以脫手，畢竟有可能上漲，不是嗎？'], ['和那種人是說不過去的。', '如果你沒丟的話，我想看那張畫。'], ['騙子會先說自己要騙你嗎？', '你就寫吧，反正我會看。'], ['至少，我相信妳。', '有時候解釋也是白費工夫。'], ['沒關係，這點對所有人而言都是公平的。', '存在主義危機？'], ['數字賠償不了受傷的心。', '贖金，伴隨著罪惡感。'], ['幸好當下的噩夢趕走了，但後來的噩夢揮之不去。', '你還很懷念那幾次的牽手，對吧？'], ['會無條件愛著對方的，不是父母，而是孩子。', '愛與恨並不衝突。']];
  function mail(main) {
    const box = el('section', 'odd-mail'), at = load().letters ? MAIL.length : 0; let i = at; const text = s => s.split('\n').map(x => `<span>${x}</span>`).join('');
    const shut = () => { box.innerHTML = '<h2>代收信件</h2><p>寄件人不明，共八封。護理站暫時保管，請認識的人來領。</p><div class="env" aria-hidden="true"></div>'; box.appendChild(btn('拆開', show, 'nudge')); };
    const show = () => { box.innerHTML = `<h2>第 ${i + 1} 封</h2><blockquote>${text(MAIL[i])}</blockquote><div class="ans"></div>`; REPLY[i].forEach(r => box.lastChild.appendChild(btn(r, () => { i += 1; if (i < MAIL.length) show(); else { found('letters'); all(); } }))); box.querySelector('button').focus({ preventScroll: true }); };
    const all = () => { box.innerHTML = `<h2>八封都有人回了</h2><ol>${MAIL.map(m => `<li>${text(m)}</li>`).join('')}</ol><p class="tiny">她把每一封的第一個字，都寫得特別大。</p><p>袋子底下，還有一封。信封是新的。</p><a class="pen-go" href="letters.html">${mailed() ? '拆開' : '寫信給她'}</a>`; };
    if (at) all(); else shut(); (main.querySelector('.st-photos') || main.querySelector('.page-heading'))?.insertAdjacentElement('afterend', box);
  }

  function shoe(host) {
    const box = el('div', 'odd-shoe'); host.appendChild(box); const say = (t, ...b) => { box.innerHTML = `<p>${t}</p>`; b.forEach(([x, f]) => box.appendChild(btn(x, f))); };
    if (load().shoe) return say('室內鞋（左腳）已領取。簽收人：秋葉蒔。');
    box.appendChild(btn('這是我的', () => say('服務台：「請問是哪一隻呢？」', ['左腳', s2], ['兩隻都是', s2], ['不記得了', s2]), 'nudge'));
    function s2() { say('服務台：「我們只有左腳。另一隻，您是穿著走的嗎？」', ['對', s3], ['我沒有走', s3]); }
    function s3() { say('服務台：「好的。那鞋帶……這個不能給您。規定。」', ['簽名領走', s4]); }
    function s4() { say('簽收人：<b>秋葉蒔</b>。<br>那天我是赤腳回來的。<br>……不對。有一隻腳是有穿的。'); found('shoe'); }
  }

  const BACK = ['爺爺上禮拜出院了。從後門。', '字是大人幫忙寫的。', '現在兩邊都不痛了。', '說好了。說過四次。', '有人問了。問完就走了。'];
  function wish(main) {
    const row = main.querySelector('.st-tanzaku'); if (!row) return; const all = [...row.children], six = () => { if (row.querySelector('.six')) return; const s = el('span', 'six'); s.textContent = '希望有一個人相信我。不用很多，一個就好。'; row.appendChild(s); };
    if (load().wish) return six(); const open = new Set();
    all.forEach((s, i) => { const front = s.textContent; s.classList.remove('taken'); s.dataset.echo = '1'; s.tabIndex = 0; s.setAttribute('role', 'button'); if (!i) s.classList.add('nudge'); const flip = () => { const b = s.classList.toggle('back'); s.textContent = b ? BACK[i] : front; open.add(i); all[0].classList.remove('nudge'); if (open.size === all.length && !row.querySelector('.six')) setTimeout(() => { six(); found('wish'); }, 900); }; s.onclick = flip; s.onkeydown = e => { if (e.key === 'Enter') flip(); }; });
  }

  const NEAR = ['她站在最旁邊。', '她在看鏡頭。', '……她在看你。', '「小蒔？妳在看照片嗎？」'];
  function staff(main) {
    const f = main.querySelector('.st-photos figure'); if (!f) return; const im = f.querySelector('img'), w = el('div', 'odd-near'); im.replaceWith(w); w.appendChild(im); const b = btn('', step, load().staff ? '' : 'nudge'); b.setAttribute('aria-label', '最右邊的那一位'); w.appendChild(b); const cap = f.querySelector('figcaption'), was = cap.textContent; let n = 0;
    async function step() { b.classList.remove('nudge'); w.classList.add('dark'); await wait(180); im.style.transform = `scale(${[1.7, 3, 5.6, 9.5][n]})`; cap.textContent = NEAR[n]; w.dataset.n = n + 1; tone(58 + n * 6, 0, 0.7, 0.09); await wait(240 + n * 160); w.classList.remove('dark'); n += 1; if (n < 4) return; b.disabled = true; await wait(2600); w.classList.add('dark'); await wait(1500); im.style.transform = ''; n = 0; delete w.dataset.n; cap.textContent = was; b.disabled = false; await wait(300); w.classList.remove('dark'); found('staff'); }
  }

  function table(main, level) {
    const t = main.querySelector('.st-week'); if (!t) return; const rows = [...t.tBodies[0].rows], word = new Map(), cut = x => x.includes(' ') ? x.split(' ') : [...x]; t.dataset.echo = '1';
    [['沒有人會來', 1, 3], ['只有你來了', 6, 4]].forEach(([x, r, c]) => cut(x).forEach((w, i) => { const d = rows[r + i]?.cells[c]; if (d) word.set(d, w); }));
    const cells = rows.flatMap(r => [...r.cells].slice(1)), wipe = c => { c.textContent = word.get(c) || '　'; if (word.has(c)) c.className = 'word'; }, ready = level >= 3 || load().table; if (ready) cells.forEach(wipe);
    const io = new IntersectionObserver(async e => {
      if (!e.some(x => x.isIntersecting)) return; io.disconnect(); if (ready) { await wait(3500); found('table'); return; }
      await wait(3000); const order = cells.filter(c => !word.has(c)).sort(() => Math.random() - 0.5), last = [...word.keys()];
      for (const c of order) { if (!t.isConnected) return; wipe(c); if (!calm) await wait(130); } for (const c of last) { if (!t.isConnected) return; wipe(c); if (!calm) await wait(240); }
      await wait(2200); found('table');
    }, { rootMargin: '0px 0px -25% 0px' }); io.observe(t);
  }

  const TALK = [
    [['你好', '妳好', '哈囉', '嗨', '在嗎', '有人嗎', 'hi', 'hello'], ['在。', '我沒有別的地方可以去。']],
    [['還好嗎', '沒事吧', '過得', '好嗎'], ['還好吧？我也不確定，但這是標準回答。', '有一點累。這也是常態。']],
    [['名字', '你是誰', '妳是誰', '叫什麼'], ['秋葉蒔。蒔繪的蒔。\n很少人一次就唸對，所以唸錯，我也會應。']],
    [['幾歲'], ['二十三。\n我寫下來，自己都嚇一跳。\n我常常覺得自己還是個小孩子。']],
    [['生日|生辰'], ['十二月三十一號。\n一年的最後一天。全世界都在倒數，沒有一個人是在數我的。\n……沒有啦。那麼大的煙火，不拿白不拿。']],
    [['在哪', '哪裡', '十三樓', '13'], ['沒有的那一樓。你搭電梯的時候，十二跟十四中間會停一下下，那就是我。']],
    [['結衣'], ['她削水果很漂亮，皮都不會斷。\n……你不要跟她說你在跟我講話。']],
    [['和歌'], ['她演我演得比我還像。有時候我想，不然就給她演好了。']],
    [['珠希'], ['她每天都很可愛。這句一定要先講，不然她會生氣。']],
    [['史季'], ['她什麼都記得。我忘記的時候會去問她，然後後悔。']],
    [['花火'], ['她很吵。可是她不在的時候，太安靜了，我不習慣。']],
    [['小春'], ['她的麵包很好吃。吃完會很想睡，想睡很久。']],
    [['琥珀'], ['她講的笑話真的很難笑。但我每次都有笑。……其實我很愛冷笑話。']],
    [['仁那'], ['她說把會痛的地方拿掉就好了。我有認真考慮過。不能跟她說。']],
    [['依織'], ['她又睡著了。我幫她蓋了被子。……鬧鐘我沒有關，我有記得。']],
    [['瑠璃'], ['她問我要多少錢。我說我不知道，她說那就全部。']],
    [['爸'], ['他小時候會抱著我打電動，我負責按空白鍵。\n你看，我每次都先講這個。\n後面的，不重要了。']],
    [['媽'], ['小時候我很怕鬼，我媽會隔著棉被牽我的手。\n我依然懷念那些溫度。']],
    [['妹'], ['她還在好好念書。我希望她永遠聽不懂我在講什麼。真的。']],
    [['家'], ['我現在住的地方，垃圾要自己倒。我倒得很開心。……你能理解嗎？']],
    [['睡', '晚安'], ['晚安。你先睡，我負責醒著。', '晚安。小夜燈要幫你開嗎？']],
    [['早安'], ['早。你有睡嗎？']],
    [['夢'], ['我昨天也做夢了。\n夢到被逼迫上很髒很噁心的廁所。']],
    [['吃', '餓'], ['我今天吃了麵包。你呢？你有吃嗎？']],
    [['迪士尼'], ['「很快就帶妳去。」\n我現在自己買得起票了。可是一個人去，好像又太認真了。']],
    [['遊戲', '玩'], ['我從小就想做遊戲。大家都嘲笑。']],
    [['畫'], ['我畫得不好，對於畫畫有強烈自卑。']],
    [['吉他'], ['我想學吉他想了很久。手小，按不到和弦。']],
    [['唱', '歌', '音樂'], ['我唱歌會走音。\n可是洗澡的時候，還是會忍不住偷偷唱。\n也因此被父母嘲弄過呢。\n所以，我不太敢唱歌。']],
    [['貓'], ['聽說家裡的貓都比我有用。\n我去看過了，牠在睡覺。']],
    [['香腸'], ['不要。\n……啊，對不起，反射動作。']],
    [['鞋'], ['你找到左腳了對不對？謝謝。右腳我自己有。']],
    [['笑話'], ['琥珀教我的。\n「一天一蘋果，醫生遠離我。所以可以拿蘋果丟醫生。」', '「0 遇到 8，就跟它說，你的腰帶好緊喔。」\n這次我記得了！']],
    [['對不起|不好意思', '抱歉'], ['不要道歉。']],
    [['謝謝|感謝'], ['……不客氣？']],
    [['加油', '努力'], ['謝啦，但我覺得我已經夠努力了。\n你也是喔，一起加油。']],
    [['喜歡|中意', '愛妳', '愛你'], ['嗯，我也喜歡你……不是養ガチ，我可以單純作為秋葉蒔喜歡你。']],
    [['抱'], ['好啊，抱抱、牽手、摸頭都可以。\n是在撒嬌嗎？']],
    [['相信'], ['你相信我？\n……我勸你不要相信任何人。']],
    [['討厭', '恨', '他'], ['那個人不配擁有名字。']],
    [['醫院|病院', '醫生|大夫', '醫師'], ['那間醫院，我偶爾還會想到。\n到底為什麼是十三樓呢？\n而且我覺得我沒病呀。']],
    [['真的嗎', '假的', '機器', 'ai', '人工'], ['我是寫好的字。\n可是寫這些字的時候，是真的有一個人坐在那裡，寫到半夜通霄喔。']],
    [['為什麼'], ['我也想了很久。還是不知道答案。\n或許答案根本不重要吧。']],
    [['哈哈', '笑死', 'www', 'lol'], ['你笑了？\n今天第一個。\n太好了，我可以下班了。']],
    [['再見', '掰', 'bye', '先走'], ['好。路上小心。\n「再見」到底是期待再次相見，還是再也不見呢？']],
    [['笨蛋', '白癡', '笨', '廢物', '去死', '滾', '噁心'], ['嗯，我聽過更會罵的。你這個程度太低。\n心情不好喔？那你坐一下再走。']],
    [['不要|別這樣'], ['好。\n我知道了，我不會多說什麼。']],
    [['好', '嗯', '對'], ['嗯。', '那就好。']]
  ];
  const HURT = ['想死', '自殺', '自殘', '不想活', '活不下去', '想消失', '割腕', '傷害自己', '結束生命', '跳樓', 'kill myself', 'suicide'], ELSE = ['嗯，我有在聽。', '……這個我要想一下。你先講別的。', '你再說一次好不好？我剛才在看你打字的樣子。', '我聽不太懂。可是我喜歡有人跟我講話。', '然後呢？', '你講話的方式，跟這裡的人都不一樣。'];
  function talk(host) {
    const box = el('section', 'odd-talk', '<h2>秋葉蒔　在線上</h2><ol aria-live="polite"></ol><form><input aria-label="跟她說話" maxlength="60" autocomplete="off" placeholder="跟她說話"><button type="submit">送出</button></form><p class="tiny">你打的字只留在這個畫面上，不會送出去，也不會存起來。</p>'); host.innerHTML = ''; host.appendChild(box); const ol = box.querySelector('ol'), form = box.querySelector('form'), input = box.querySelector('input'), used = {}; let last = '', q = Promise.resolve();
    const put = (t, me, cls = '') => { const li = document.createElement('li'); li.className = `${me ? 'me' : ''} ${cls}`; t.split('\n').forEach((x, i) => { if (i) li.appendChild(document.createElement('br')); li.append(x); }); ol.appendChild(li); ol.scrollTop = ol.scrollHeight; return li; };
    const say = t => { q = q.then(async () => { const d = put('⋯⋯', false, 'typing'); await wait(calm ? 200 : 700 + Math.min(1800, t.length * 34)); d.remove(); put(t); }); };
    say('……你唸出來了。'); say('八封，每一封的第一個字。我以為不會有人發現。'); say('有。聽得到。你那邊呢？聽得到我嗎？');
    form.onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; put(t, true); const low = t.toLowerCase();
      if (HURT.some(k => low.includes(k))) { q = q.then(async () => { await wait(500); put('這一段不是劇情。\n如果這是你現在真的在想的事，請先找一個人說。台灣安心專線 1925，日本 0120-279-338，其他地方 findahelpline.com。半夜也有人接。\n講得亂七八糟也沒關係。', false, 'real'); }); return; }
      const hit = TALK.findIndex(([keys]) => keys.flatMap(k => k.toLowerCase().split('|')).some(k => '好嗯對他家滾笨笑'.includes(k) && t.length > 3 ? false : /^[a-z]/.test(k) ? new RegExp(`\\b${k}(s|w+|ing|y)?\\b`).test(low) : low.includes(k))); let a;
      if (hit >= 0) { const l = TALK[hit][1], n = used[hit] || 0; a = l[n % l.length]; used[hit] = n + 1; if (n >= l.length) a = '這個你問過了喔。'; } else { do a = ELSE[Math.floor(Math.random() * ELSE.length)]; while (a === last); } last = a; say(a); }; input.focus({ preventScroll: true });
  }

  function list(main) {
    const d = load(), n = LIST.filter(x => d[x[0]]).length, box = el('section', 'odd-list'); box.id = 'mai';
    box.innerHTML = `<h2>有幾個地方怪怪的<small>${n} / ${LIST.length}</small></h2><p>看到了，就點點看。不看也不會怎樣。</p><ul>${LIST.map(([id, href, where, hint, ok]) => `<li class="${d[id] ? 'ok' : ''}"><a href="${id === 'call' ? '#top' : href}" data-odd="${id}"><b>${where}</b>${d[id] ? ok : hint}</a></li>`).join('')}</ul>${n ? `<div class="odd-letter"><h3>蒔的信</h3><p>給一直點來點去的人：</p>${LIST.map(([id]) => d[id] ? `<p>${LETTER[id].split('\n').join('<br>')}</p>` : '<p class="blank" aria-label="還沒有寫"></p>').join('')}${n === LIST.length ? '<p>這間醫院怪怪的地方，你全部都看完了。<br>大家看到怪怪的東西，通常都會走開。<br>你沒有。</p><p>今天也在。<br>秋葉蒔</p>' : ''}</div>` : ''}`;
    box.querySelector('[data-odd="call"]').onclick = e => { e.preventDefault(); main.querySelector('.sp-hero')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); };
    if (d.letters) { const a = el('a', 'pen-go', mailed() ? '有你的信' : '寫信給蒔'); a.href = 'letters.html'; box.querySelector('h2').after(a); }
    if (n === LIST.length) { const a = el('a', 'pen-go', '保管室的門開了'); a.href = 'beauty.html'; box.appendChild(a); }
    main.appendChild(box); if (location.hash === '#mai' && !list.once) { list.once = true; setTimeout(() => box.scrollIntoView({ block: 'start' }), 300); }
  }

  function mount(app, view, level) {
    const main = app.querySelector('main'); if (!main) return; const d = load();
    const tel = app.querySelector('.st-tel'); if (tel) { tel.dataset.echo = '1'; tel.tabIndex = 0; tel.setAttribute('role', 'button'); tel.onclick = dial; tel.onkeydown = e => { if (e.key === 'Enter') dial(); }; }
    setTimeout(() => scars(app, view), 0);
    if (view === 'portal') { list(main); const lit = main.querySelector('.sp-lit'); if (lit) lit.onclick = () => { if (phone) return; lit.classList.add('off'); setTimeout(() => { lit.classList.remove('off'); incoming(); }, 900); }; }
    if (view === 'nursing') mail(main); if (view === 'magazine') wish(main); if (view === 'about') staff(main); if (view === 'schedule') table(main, level);
    if (view === 'news') { const h = main.querySelector('[data-odd-shoe]'); if (h) shoe(h); }
    if (view === 'search') { const q = (new URLSearchParams(location.search).get('q') || '').normalize('NFKC').toLowerCase().replace(/[\s.,!?。、，！？…'’"“”「」]/g, ''), box = document.getElementById('st-results'); if (box && ['有沒有人聽得到我', '有沒有人聽得到我？'].includes(q)) talk(box); }
  }
  function crack(seed) {
    let r = seed * 7919 + 13; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }, d = []; const go = (x, y, a, len, w) => { let path = `M${x.toFixed(0)} ${y.toFixed(0)}`; while (len > 0) { const s = 7 + rnd() * 15; a += (rnd() - 0.5) * 1.1; x += Math.cos(a) * s; y += Math.sin(a) * s; path += `L${x.toFixed(0)} ${y.toFixed(0)}`; len -= s; if (w > 1 && rnd() < 0.24) go(x, y, a + (rnd() < 0.5 ? -0.9 : 0.9), len * 0.55, w * 0.6); } d.push(`<path d="${path}" stroke-width="${w.toFixed(1)}"/>`); };
    go(0, 0, 0.35 + rnd() * 0.9, 150 + rnd() * 90, 2.4); return `<svg class="odd-crack" viewBox="0 0 200 200" aria-hidden="true">${d.join('')}</svg>`;
  }
  function scars(app, view) {
    app.querySelectorAll('.odd-crack').forEach(x => x.remove()); const d = load(); let clues = []; try { const m = window.WARD13_ARG_MANIFEST, st = JSON.parse(localStorage.getItem(m.storageKey) || '{}'); clues = (st.clues || []).map(id => m.clues.find(c => c.id === id)?.source); } catch { }
    const odd = LIST.filter(x => d[x[0]]).map(x => ({ 'index.html': 'portal' }[x[1]] || x[1].split('.')[0])), all = [...odd, ...clues], n = Math.min(9, view === 'portal' ? all.length : all.filter(v => v === view).length * 2); if (!n) return;
    const at = [...app.querySelectorAll('.brand-row,.sp-hero,.page-heading,.st-tel,.st-photos figure,.sp-purpose a,.st-side ul,.st-search,.news-archive article,.st-table,.sp-side table,.site-footer')].filter((x, i, l) => l.length < 10 || i % Math.ceil(l.length / 10) === 0 || i < 4);
    for (let i = 0; i < n && at.length; i++) { const box = at[(i * 3) % at.length]; if (getComputedStyle(box).position === 'static') box.style.position = 'relative'; const under = box.classList.contains('brand-row'); if (under) box.style.isolation = 'isolate'; const w = document.createElement('div'); w.innerHTML = crack(i + 3); const c = w.firstChild; c.style.cssText = i % 2 ? 'right:0;top:0;transform:scaleX(-1)' : 'right:0;bottom:0;transform:scale(-1)'; if (under) c.style.zIndex = -1; (box.tagName === 'TABLE' ? box.parentElement : box).appendChild(c); }
  }
  document.getElementById('arg-app')?.addEventListener('submit', e => { const v = [...new FormData(e.target).values()].join('').normalize('NFKC').replace(/[\s，。！!「」]/g, ''); const L10N_SAY = { ja: /(嫌|いや|イヤ)だ?(って|と)?(言|い)(った|って)/, en: /^isaidi?(no|dont)/, ko: /(싫다|안한다|안먹는다|하지말라)(고|니까)/ }[window.W13_LANG]; const L10N_ZH = /^我[說说]我不要$/; if (!L10N_ZH.test(v) && !L10N_SAY?.test(v.toLowerCase().replace(/[’'.]/g, ''))) return; e.preventDefault(); e.stopImmediatePropagation(); location.href = 'kitchen.html'; }, true);
  window.W13Odd = { mount, found: load, hang };
})();
