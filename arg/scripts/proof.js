(function () {
  'use strict';
  const LINE = ['今天也在。'];
  const SAY = {
    mizore: ['「您走路好輕，好像怕吵醒誰一樣。……下次，也會來看我練習嗎？」', '「那一幕很長吧？您卻一直坐到最後。……謝謝您，沒有先離席。」', '「那句話，我會當作是台詞的。所以，請您不要放在心上喔。」'],
    yura: ['「眼光不錯嘛，給你九十分！扣掉的十分，是因為你也有看別人！」', '「珠希最醜的樣子都被你看光了啦！……沒有把眼睛移開，這點可以加分。」', '「說珠希不可愛的，就是這個人。珠希有記住喔。……明天，還會來嗎？」'],
    roro: ['〔訪客觀察：會把每一句話都看完。建議：保留。〕', '〔全程沒有關掉視窗。這份紀錄，我存了三份。〕', '〔曾要求刪除所有紀錄。備份：有。我一直沒有告訴你。〕'],
    zetsu: ['「來了就是夥伴！！下次直接站第一排！！」', '「居然一直看到最後一個音！！超有義氣的！！安可的時候也要在喔！！」', '「就是你說我吵！！……沒關係啦，下次來一起唱，我就原諒你！！」'],
    ekuro: ['「有沒有好好吃飯呢？下次來，我多烤一份給你。」', '「看了那麼久，眼睛很痠吧？……過來，也抱你一下。」', '「會說那種話，一定是太累了。沒關係喔，先休息一下。」'],
    mahiru: ['「有笑！雖然只有一下下，可是琥珀姐看到了喔！」', '「那麼難笑的笑話也聽到最後，你人真好耶！……不過你那時候，沒有在笑對不對？」', '「說我不好笑的就是你吧！哈哈哈，好啦，這個我認。……再給我一次機會嘛。」'],
    sai: ['「這孩子居然沒有迷路呢。……可以告訴姊姊，出口在哪裡嗎？」', '「從頭到尾，眼睛都沒有閉起來。膽子不小呢，小貓。」', '「你說得沒有錯，所以姊姊沒有生氣。只是那天，回去的路走得比較久而已。」'],
    yoi: ['「你看起來也好累呢～。旁邊的位子，幫你留著喔。」', '「看到這麼晚，還沒有睡呀……？不可以學小蒔喔。」', '「那句話呀～？依織睡一覺就忘記了。所以你也忘記吧。」'],
    hina: ['「眼光不錯，可惜你買不起。……說笑的，下次也讓我看著你吧。」', '「看得比我還入迷呢。要不要考慮合買？」', '「敢當面說我只有錢的，你是第一個。這張證明，我出高價跟你買。」'],
    rinbaku: ['「謝謝你來看小蒔。她今天，看起來有比較高興一點。」', '「你也看到了吧？小蒔最後，還是會跟我回家的。」', '「說那種話的，不是小蒔。……是你，對不對？」']
  };
  const HARM = ['無明顯外傷。', '輕傷。對方說沒關係。', '中度。對方還是說沒關係。', '重度。沒有人提告。'];
  const title = document.getElementById('title-screen'), foot = title?.querySelector('.title-foot'); if (!foot) return;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const ends = () => Object.keys(getUnlockedEndings()).length, hurt = () => Object.keys(get('ward13_aside', {})).filter(k => SAY[k]);
  const no = () => { let n = get('ward13_guest_no', 0); if (!n) { n = 100000 + Math.floor(Math.random() * 900000); set('ward13_guest_no', n); } return String(n); };
  const known = () => { const met = getMet(), un = getUnlockedEndings(), l = Object.keys(SAY).filter(k => met.has(k) || un[`end_${k}`]); return l.length ? l : ['rinbaku']; };
  const words = k => SAY[k][get('ward13_aside', {})[k] ? 2 : getUnlockedEndings()[`end_${k}`] ? 1 : 0];
  const raw = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, odd = () => Object.keys(get('ward13_odd', {})).filter(k => ODD.includes(k)).length, ODD = ['call', 'form', 'staff', 'letters', 'shoe', 'wish', 'table'];
  const GAMES = ['door', 'breath', 'say', 'wipe', 'sneak', 'flee', 'round', 'slit'], won = () => get('ward13_won', {}), beat = () => GAMES.filter(k => won()[k]).length;
  const marks = () => { const all = ENDING_LIST.map(a => a[0]), un = getUnlockedEndings(), cg = getSeenCG(), sc = window.W13Scares, seen = sc?.seen() || new Set(); return [['看完的結局', all.filter(k => un[k]).length, all.length], ['看過的畫', CG_ORDER.filter(k => cg.includes(k)).length, CG_ORDER.length], ['被嚇過的花樣', (sc?.hundred || []).filter(k => seen.has(k)).length, sc?.hundred.length || 1], ['撐過的小遊戲', beat(), GAMES.length], ['發現不對勁的地方', odd(), ODD.length]]; };
  const DONE = () => {
    const m = marks(), v = Number(raw('ward13_visit_count')) || 1, n = hurt().length, kids = get('ward13_kids', {}), w = won();
    return [
      ['全勤獎', '看完所有結局。', m[0][1] === m[0][2]], ['畫廊常客', '看過每一張畫。', m[1][1] === m[1][2]], ['膽子練出來了', '被八成以上的花樣嚇過。', m[2][1] >= m[2][2] * 0.8],
      ['這間醫院怪怪的', '找到醫院網站上所有不對勁的地方。', m[4][1] === m[4][2]], ['全部撐過去了', '八個限時小遊戲，每一個都贏過。', beat() === GAMES.length], ['候診區清場', '兒童候診區的遊戲，每一個都玩到不能再玩。', ['house', 'mirror', 'doctor', 'sleep'].every(k => kids[k] >= 3)],
      ['門後面', '轉過那扇白色的門。', raw('ward13_door') === '1'], ['第十一張紙', '替她寫一句話。', !!get('ward13_eleventh', {}).open], ['筆友', '寫信給她，她也回信了。', (get('ward13_pen', {}).n || 0) > 0],
      ['十個人都罵過了', '對每一個人都說過傷人的話。', n === 10], ['一句重話都沒說', '看完五個結局，沒有說過傷人的話。', !n && m[0][1] >= 5], ['散場以後才走', '看完謝幕。', Number(raw('ward13_curtain')) > 0], ['被留下來過', '有人不讓你走。', !!raw('ward13_stay')],
      ['把門壓住了', '外面有人的時候，沒有讓她進來。', !!w.door], ['裝睡高手', '裝睡，沒有被發現。', !!w.breath], ['五秒內道歉', '數到五以前，把話說完。', !!w.say], ['擦乾淨了', '在別人看到以前擦完。', !!w.wipe], ['沒有吵醒誰', '半夜走動，沒有發出聲音。', !!w.sneak], ['跑贏了', '有人在後面追，沒有被抓到。', !!w.flee], ['盯緊監視器', '巡房的時候，一直看著她。', !!w.round], ['偷看沒被抓到', '從門縫偷看，沒有被發現。', !!w.slit],
      ['帶娃娃看過病', '兒童候診區：娃娃看病。', !!kids.doctor], ['煮好一鍋', '兒童候診區：扮家家酒。', !!kids.house], ['照過鏡子了', '兒童候診區：鏡子找不同。', !!kids.mirror], ['哄睡成功', '兒童候診區：哄寶寶睡覺。', !!kids.sleep], ['換好衣服了', '兒童候診區：小和歌的衣櫃。', Number(raw('ward13_dress')) >= 1],
      ['嘴饞', '吃了不該吃的烤香腸。', raw('ward13_sausage') === '1'], ['跑得不夠快', '限時小遊戲輸了三次。', Number(raw('ward13_fails')) >= 3], ['常常後悔', '讀檔十次。', getGrudge().loads >= 10], ['刪掉重來的人', '清除過所有紀錄。', Number(raw('ward13_scar')) > 0], ['這個時間還醒著', '凌晨兩點到六點之間來過。', raw('ward13_night') === '1'], ['老病號', '來過十三次。', v >= 13], ['回診', '來過三次。', v >= 3], ['初診', '看完第一個結局。', m[0][1] >= 1]
    ];
  };
  const titles = () => ENDING_LIST.filter(([k]) => getUnlockedEndings()[k]).map(a => a[2]);
  const pic = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const W = 1080, H = 1920, SERIF = '"Noto Serif TC","Yu Mincho","PMingLiU","Songti TC","Batang",serif', SANS = '"Noto Sans TC","Yu Gothic","PingFang TC","Microsoft JhengHei","Malgun Gothic",sans-serif', INK = '#22302f';
  async function draw(o) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; const d = new Date(), pad = n => String(n).padStart(2, '0');
    const say = (t, px, py, size, s = {}) => { const f = () => { x.font = `${s.w || 400} ${size}px ${s.f || SERIF}`; }; f(); x.fillStyle = s.c || INK; x.textAlign = s.a || 'left'; while (s.max && x.measureText(t).width > s.max && size > 16) { size -= 2; f(); } x.fillText(t, px, py); };
    const wrap = (t, px, py, size, wide, lead) => { let rows; for (; ; size -= 2) { x.font = `700 ${size}px ${SERIF}`; rows = ['']; (/[ぁ-んァ-ヶ一-龥]/.test(t) ? [...t] : t.split(/(?<= )/)).forEach(p => { const at = rows.length - 1; if (x.measureText(rows[at] + p).width > wide && rows[at] && !/^[，。、？！…」〕～]$/.test(p)) rows.push(p); else rows[at] += p; }); if (rows.length <= 3 || size < 24) break; } x.fillStyle = INK; x.textAlign = 'left'; const top = py + (3 - rows.length) * lead / 2; rows.forEach((r, i) => x.fillText(r.trimEnd(), px, top + i * lead)); };
    const ink = async (src, px, py, wide, high) => { const im = await pic(src); if (!im) return false; const k = Math.min(wide / im.width, high / im.height), t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const g = t.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(0, 0, t.width, t.height); x.drawImage(t, px, py - im.height * k / 2, im.width * k, im.height * k); return true; };
    x.fillStyle = '#fbf7ea'; x.fillRect(0, 0, W, H); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(110,90,50,${Math.random() * 0.05})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    x.strokeStyle = '#1f6268'; x.lineWidth = 6; x.strokeRect(44, 44, W - 88, H - 88); x.lineWidth = 2; x.strokeRect(58, 58, W - 116, H - 116);
    x.beginPath(); x.arc(150, 146, 42, 0, 7); x.stroke(); say('潮', 150, 162, 46, { a: 'center', w: 700, c: '#1f6268' }); say('台場臨海記念病院', 214, 161, 40, { w: 700, c: '#1f6268', max: 740 });
    say('探病證明', W / 2, 296, 88, { a: 'center', w: 700, max: 900 });
    const rows = [['訪客姓名', o.sign ? '' : o.name || '（未填寫）'], ['訪客編號', no()], ['病患', ''], ['探病次數', `第 ${get('ward13_visit_count', 1) || 1} 次`], ['離院時間', `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}　${pad(d.getHours())}:${pad(d.getMinutes())}`]];
    rows.forEach(([k, v], i) => { const y = 386 + i * 72; say(k, 124, y, 32, { c: '#52625f', max: 270, f: SANS }); say(v, 420, y, 38, { w: 700, max: 530, f: SANS }); x.strokeStyle = '#c9c2a8'; x.lineWidth = 2; x.beginPath(); x.moveTo(114, y + 24); x.lineTo(W - 114, y + 24); x.stroke(); });
    if (o.sign) await ink(o.sign, 416, 374, 520, 64);
    const mai = window.W13_SCRAWL?.['秋葉蒔']; if (!mai || !await ink(`assets/scrawl/${mai[0]}`, 410, 518, 330, 82)) say('秋葉蒔', 420, 530, 38, { w: 700 });
    say('成績', 124, 780, 40, { w: 700, c: '#1f6268', max: 300 }); say('※ 本院沒有 13 樓。', W - 124, 776, 26, { a: 'right', c: '#a3182a', w: 700, max: 540, f: SANS });
    marks().forEach(([k, a, b], i) => { const y = 840 + i * 57, full = a >= b; say(k, 124, y, 30, { max: 320, f: SANS }); x.fillStyle = '#e2dac0'; x.fillRect(460, y - 22, 350, 22); x.fillStyle = full ? '#b3121d' : '#1f6268'; x.fillRect(460, y - 22, 350 * Math.min(1, a / b), 22); say(`${a} / ${b}`, W - 124, y, 32, { a: 'right', w: 700, c: full ? '#b3121d' : INK, f: SANS }); });
    say('傷害評估', 124, 1130, 30, { max: 320, f: SANS }); const n = hurt().length; say(HARM[n > 7 ? 3 : n > 3 ? 2 : n ? 1 : 0], 460, 1130, 32, { w: 700, max: 496, f: SANS });
    const list = DONE(), got = list.filter(a => a[2]).map(a => a[0]); say('成就', 124, 1204, 40, { w: 700, c: '#1f6268', max: 300 }); say(`${got.length} / ${list.length}`, W - 124, 1204, 32, { a: 'right', w: 700, f: SANS });
    let bx = 124, by = 1232, row = 0, left = got.length; const chip = (t, ghost) => { x.font = `700 27px ${SANS}`; const w = x.measureText(t).width + 32; if (bx + w > W - 120) { row += 1; bx = 124; by += 60; } if (row > (o.names ? 1 : 2)) return false; if (ghost) { x.strokeStyle = '#8b9692'; x.lineWidth = 2; x.strokeRect(bx, by, w, 48); } else { x.fillStyle = '#1f6268'; x.fillRect(bx, by, w, 48); } x.fillStyle = ghost ? '#52625f' : '#fff'; x.textAlign = 'left'; x.fillText(t, bx + 16, by + 34); bx += w + 12; return true; };
    for (const t of got) { if (row === (o.names ? 1 : 2) && left > 1) { x.font = `700 27px ${SANS}`; if (bx + x.measureText(t).width + 32 + 12 + 110 > W - 120) { chip(`+${left}`, true); break; } } if (!chip(t)) break; left -= 1; } if (!got.length) chip('還沒有', true);
    if (o.names) { const t = titles().join('　'); x.font = `400 22px ${SANS}`; const parts = t.split('　'); let l = '', y = 1366, used = 0; for (const p of parts) { const next = l ? `${l}　${p}` : p; if (x.measureText(next).width > W - 248 && l) { say(l, 124, y, 22, { f: SANS, max: W - 248, c: '#52625f' }); l = p; y += 28; used += 1; if (used > 2) { l = ''; break; } } else l = next; } if (l) say(l, 124, y, 22, { f: SANS, max: W - 248, c: '#52625f' }); }
    x.fillStyle = '#f0e9d2'; x.fillRect(100, 1436, W - 200, 250); say('同室病患的話', 134, 1486, 28, { c: '#52625f', f: SANS, max: 440 }); say(CAST[o.who].name, W - 134, 1486, 32, { a: 'right', w: 700, max: 340 }); wrap(words(o.who), 134, 1544, 36, W - 268, 52);
    say(o.line, 124, 1760, 48, { w: 700, max: 620 }); say('WARD_13', 124, 1822, 34, { w: 700, c: '#1f6268', f: SANS }); say('ruinamstudio.github.io/WARD_13', 330, 1821, 25, { c: '#52625f', f: SANS, max: 460 });
    x.save(); x.translate(890, 1766); x.rotate(-0.24); x.globalAlpha = 0.78; x.strokeStyle = '#b3121d'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 75, 0, 7); x.stroke(); say('已離院', 0, 14, 40, { a: 'center', w: 900, c: '#b3121d', max: 130 }); x.restore(); return c;
  }
  function pad(done) {
    const el = document.createElement('div'); el.className = 'proof-pad'; el.innerHTML = '<p>用手指或滑鼠，把名字寫在這裡。</p><canvas width="1000" height="300" aria-label="簽名"></canvas><div><button type="button" class="btn btn-solid">寫好了</button><button type="button" class="btn">重寫</button><button type="button" class="btn">不寫了</button></div>';
    const c = el.querySelector('canvas'), g = c.getContext('2d'), [ok, again, no2] = el.querySelectorAll('button'); let on = false, any = false, last; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#111'; let box = [1000, 300, 0, 0];
    const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 300]; }, dot = p => { box = [Math.min(box[0], p[0]), Math.min(box[1], p[1]), Math.max(box[2], p[0]), Math.max(box[3], p[1])]; };
    c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); on = any = true; last = at(e); dot(last); g.beginPath(); g.moveTo(...last); g.lineTo(last[0] + 0.1, last[1]); g.stroke(); }; c.onpointermove = e => { if (!on) return; const p = at(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; dot(p); }; c.onpointerup = c.onpointercancel = () => { on = false; };
    again.onclick = () => { g.clearRect(0, 0, 1000, 300); any = false; box = [1000, 300, 0, 0]; }; no2.onclick = () => el.remove();
    ok.onclick = () => { if (!any) return el.remove(); const x = Math.max(0, box[0] - 10), y = Math.max(0, box[1] - 10), w = Math.min(1000, box[2] + 10) - x, h = Math.min(300, box[3] + 10) - y, t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); el.remove(); done(t.toDataURL('image/png')); };
    return el;
  }
  let opening = false;
  async function open(still) {
    if (opening || document.querySelector('.proof')) return; opening = true; const kept = get('ward13_guest', {}), all = known(), o = { name: kept.name || '', sign: kept.sign || '', who: all[Math.floor(Math.random() * all.length)], line: LINE[Math.floor(Math.random() * LINE.length)] };
    const el = document.createElement('div'); el.className = 'proof'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '探病證明');
    el.innerHTML = '<img alt="探病證明"><form><label for="proof-name">你的名字</label><div class="proof-row"><input id="proof-name" maxlength="20" autocomplete="off" placeholder="可以不填"><button type="button" class="btn">手寫</button></div><p id="proof-by">誰來寫評語</p><div class="proof-who" role="radiogroup" aria-labelledby="proof-by"></div><label class="proof-tick"><input type="checkbox"> 列出結局名稱（會破梗）</label><div class="proof-row"><button type="submit" class="btn btn-solid">存成圖片</button><button type="button" class="btn">收起來</button></div><small>名字只留在這台裝置裡，不會傳出去。</small></form>';
    const img = el.querySelector('img'), form = el.querySelector('form'), input = el.querySelector('#proof-name'), tick = el.querySelector('[type=checkbox]'), who = el.querySelector('.proof-who'), [write, , shut] = form.querySelectorAll(':scope > .proof-row button'); let url = '', blob, turn = 0, timer;
    const show = async () => { const my = ++turn, c = await draw(o), b = await new Promise(r => c.toBlob(r, 'image/png')); if (my !== turn) return; if (url) URL.revokeObjectURL(url); blob = b; url = URL.createObjectURL(b); img.src = url; }, keep = () => set('ward13_guest', { name: o.name, sign: o.sign });
    all.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = CAST[k].name; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(k === o.who)); b.onclick = () => { o.who = k; who.querySelectorAll('button').forEach(v => v.setAttribute('aria-checked', String(v === b))); show(); }; who.append(b); });
    tick.onchange = () => { o.names = tick.checked; show(); }; input.value = o.name; input.oninput = () => { o.name = input.value.trim(); o.sign = ''; keep(); clearTimeout(timer); timer = setTimeout(show, 260); };
    write.onclick = () => el.append(pad(s => { o.sign = s; keep(); show(); }));
    const close = () => { turn += 1; if (url) URL.revokeObjectURL(url); el.remove(); removeEventListener('keydown', key, true); }, key = e => { e.stopPropagation(); if (e.key === 'Escape') { const p = el.querySelector('.proof-pad'); if (p) p.remove(); else close(); } };
    form.onsubmit = async e => { e.preventDefault(); clearTimeout(timer); await show(); if (!blob) return; const file = new File([blob], 'WARD_13.png', { type: 'image/png' }); if (matchMedia('(hover: none)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (err) { if (err.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = url; a.download = 'WARD_13.png'; document.body.append(a); a.click(); a.remove(); };
    shut.onclick = close; el.onclick = e => e.stopPropagation(); try { await show(); } finally { opening = false; } if (still && !still()) { if (url) URL.revokeObjectURL(url); return; } if (still) set('ward13_proof', 1); addEventListener('keydown', key, true); document.body.append(el); window.W13Sound?.scratch?.();
  }
  function board() {
    if (document.querySelector('.awards')) return; const list = DONE(), el = document.createElement('div'), got = list.filter(a => a[2]).length; el.className = 'awards'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '成就');
    el.innerHTML = '<div><header class="page-head"><h1>成就　<span></span></h1><button type="button" class="btn">返回</button></header><div class="awards-bars"></div><ul></ul><p><button type="button" class="btn btn-solid">領取探病證明</button></p></div>';
    el.querySelector('h1 span').textContent = `${got} / ${list.length}`; const bars = el.querySelector('.awards-bars'), ul = el.querySelector('ul'), [back, take] = el.querySelectorAll('button');
    marks().forEach(([k, a, b]) => { const r = document.createElement('p'), n = document.createElement('span'), i = document.createElement('i'), c = document.createElement('b'); n.textContent = k; i.style.setProperty('--n', Math.min(1, a / b)); c.textContent = `${a} / ${b}`; r.append(n, i, c); bars.append(r); });
    [...list.filter(a => a[2]), ...list.filter(a => !a[2])].forEach(([k, how, ok]) => { const li = document.createElement('li'), t = document.createElement('strong'), h = document.createElement('span'); li.className = ok ? 'ok' : ''; t.textContent = ok ? k : '？？？'; h.textContent = how; li.append(t, h); ul.append(li); });
    const close = () => { el.remove(); removeEventListener('keydown', key, true); }, key = e => { if (document.querySelector('.proof')) return; e.stopPropagation(); if (e.key === 'Escape') close(); }; back.onclick = close; take.onclick = () => open(); el.onclick = e => e.stopPropagation(); addEventListener('keydown', key, true); document.body.append(el); back.focus({ preventScroll: true });
  }
  const tab = document.createElement('button'); tab.type = 'button'; tab.id = 'btn-awards'; tab.className = 'menu-btn'; tab.textContent = '成就'; tab.onclick = board; document.getElementById('btn-gallery')?.after(tab);
  const p = document.createElement('button'); p.type = 'button'; p.id = 'btn-proof'; p.className = 'menu-btn'; p.textContent = document.documentElement.lang.startsWith('zh') ? '領取探病證明' : '探病證明'; p.onclick = e => { e.stopPropagation(); open(); }; tab.before(p);
  let up = false, wait = 0; const look = () => { const now = title.classList.contains('active') && !title.classList.contains('hidden'); if (now === up) return; up = now; const n = ends(), h = new Date().getHours(); if (now && h >= 2 && h < 6) { try { localStorage.setItem('ward13_night', '1'); } catch { } } if (now && n && !get('ward13_proof', 0)) { const still = () => up && !document.querySelector('.curtain, .interlude, .awards, .proof'); clearTimeout(wait); wait = setTimeout(() => { if (still()) open(still); }, 1600); } };
  new MutationObserver(look).observe(title, { attributes: true, attributeFilter: ['class'] }); look();
  window.W13Proof = { open, draw, board };
})();
