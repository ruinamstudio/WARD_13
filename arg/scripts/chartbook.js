(function () {
  'use strict';
  const ROLL = [[1301, '空木和歌', '#4FC3D9'], [1302, '各務珠希', '#D9B92E'], [1303, '波多野史季', '#A9B0AE'], [1304, '赤羽花火', '#D9433A'], [1305, '綿貫小春', '#8FA65A'], [1306, '晝間琥珀', '#F07A1F'], [1307, '秋葉蒔', '#f3e3cb'], [1308, '氷室仁那', '#5B84C9'], [1309, '湊依織', '#9A7CC4'], [1310, '鳥飼瑠璃', '#E58B78'], [1311, '戶成結衣', '#D98A9A'], [1312, '▇▇▇', '#3a3a3a'], ...(window.W13_BEDS || []).map(b => [b.no, b.name, '#6f8f8a', b.line])];
  const PART = [['黃昏', ['start', 'p1_2', 'aside_mizore', 'aside_mizore_2', 'aside_mizore_3', 'aside_mizore_4', 'p1_3', 'p1_recording', 'p1_4', 'p1_5', 'aside_rinbaku', 'aside_rinbaku_2', 'aside_rinbaku_3', 'aside_rinbaku_4', 'p1_verify', 'p1_recoil', 'p1_6'], 0], ['紅', ['p2_1', 'p2_vanity', 'aside_yura', 'aside_yura_2', 'aside_yura_3', 'aside_yura_4', 'p2_2', 'p2_3', 'aside_mahiru', 'aside_mahiru_2', 'aside_mahiru_3', 'aside_mahiru_4', 'p2_4', 'aside_yoi', 'aside_yoi_2', 'aside_yoi_3', 'aside_yoi_4'], 0], ['燃燒', ['p3_rehearsal', 'p3_1', 'aside_zetsu', 'aside_zetsu_2', 'aside_zetsu_3', 'aside_zetsu_4', 'p3_2', 'p3_hina', 'aside_hina', 'aside_hina_2', 'aside_hina_3', 'aside_hina_4', 'p3_3', 'aside_roro', 'aside_roro_2', 'aside_roro_3', 'aside_roro_4', 'p3_4'], 0], ['冷', ['p4_linen', 'aside_ekuro', 'aside_ekuro_2', 'aside_ekuro_3', 'aside_ekuro_4', 'p4_1', 'p4_waiting', 'p4_2', 'aside_sai', 'aside_sai_2', 'aside_sai_3', 'aside_sai_4', 'p4_statement', 'p4_witness', 'p4_form', 'p4_3'], 0], ['背面', null, 0]];
  const SEAL = ['待觀察', '看起來好好的', '配合良好', '未喊痛', '已約束', '好照顧', '缺正本'];
  const S = () => window.W13Sound, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem('ward13_read') || '[]')); } catch { return new Set(); } }, two = v => String(v).padStart(2, '0');

  const ends = () => { try { return JSON.parse(localStorage.getItem('ward13_endings') || '{}') || {}; } catch { return {}; } }, count = () => Object.keys(ends()).length, whole = () => Boolean(ends().end_rinbaku_good_mother);
  const inked = (node, text) => { text.split(/(\[\[.*?\]\])/).forEach(t => { if (t.startsWith('[[')) node.append(el('s', '', t.slice(2, -2))); else node.append(t); }); return node; };
  const entry = (chart, k) => count() >= 3 && window.W13_SLIP?.[k] || chart[k];
  const signed = () => { const p = el('p', 'cb-sign', '記錄者　'); if (whole()) p.append(el('b', '', '秋葉蒔')); else if (count()) p.append(el('i', 'cb-rub', '')); return p; };

  function mount(host) {
    const chart = window.W13_CHART || {};
    const box = el('section', 'cb'); box.id = 'chart'; box.innerHTML = '<h2>病歷</h2><p class="cb-lead">翻閱後請放回原處。她會知道。</p><div class="cb-book"><div class="cb-desk"><div class="cb-pg cb-l"></div><div class="cb-pg cb-r"></div></div><div class="cb-tabs" role="group" aria-label="病患標籤"></div></div><div class="cb-nav"><button type="button" class="cb-prev">上一頁</button><span aria-live="polite"></span><button type="button" class="cb-next">下一頁</button></div>'; host.append(box);
    const book = box.querySelector('.cb-book'), desk = box.querySelector('.cb-desk'), L = box.querySelector('.cb-l'), R = box.querySelector('.cb-r'), tabs = box.querySelector('.cb-tabs'), prev = box.querySelector('.cb-prev'), next = box.querySelector('.cb-next'), num = box.querySelector('.cb-nav span');
    const wide = () => desk.clientWidth > 620; let who = -1, pages = [], at = 0, busy = false;

    const form = rows => { const d = el('dl', 'cb-form'); rows.forEach(([a, b]) => d.append(el('dt', '', a), el('dd', '', b))); return d; };
    const sheet = (title, ...kids) => () => { const s = el('div', 'cb-in'); if (title) s.append(el('h3', '', title)); s.append(...kids.map(k => k.cloneNode(true))); return s; }, sign = page => () => { const s = page(); s.classList.add('cb-signed'); s.append(signed()); return s; };
    const cover = () => { const s = el('div', 'cb-in cb-cover'); s.append(el('b', '', '第 13 觀察區'), el('strong', '', '病歷')); SEAL.forEach((t, i) => { const x = el('i', `cb-seal k${i}`, t); s.append(x); }); const w = el('i', 'cb-hand', '真華美啊'); s.append(w); window.W13Scrawl?.(w, 0.5); return s; };
    const ruled = () => el('div', 'cb-in cb-ruled');

    function fill(title, items) {
      const out = [], pg = el('div', 'cb-pg cb-test'); desk.append(pg); let now = [];
      const fits = list => { pg.replaceChildren(sign(sheet(title, ...list))()); const s = pg.firstChild; return s.scrollHeight <= s.clientHeight + 1; };
      items.forEach(t => { const p = inked(el('p', 'cb-log'), t); if (now.length && !fits([...now, p])) { out.push(sign(sheet(title, ...now))); now = []; } now.push(p); }); if (now.length) out.push(sign(sheet(title, ...now))); pg.remove(); return out;
    }
    function mai() {
      const read = seen(), marks = [], list = [cover, sheet('基本資料', form([['姓名', '秋葉蒔'], ['編號', 'No.0'], ['床號', '1307'], ['探視者', '秋葉蒔'], ['關係', '本人'], ['緊急聯絡人', '秋葉蒔'], ['照顧人', '秋葉蒔'], ['轉往何處', '']]))];
      PART.forEach(([name, ids, free]) => { const keys = ids || ['diagnosis', ...Object.keys(chart).filter(k => k.startsWith('end_'))], got = keys.filter(k => chart[k] && (free || read.has(k))).map(k => entry(chart, k)); if (!got.length) return; marks.push([name, list.length]); list.push(...fill(name, got)); });
      const d = new Date(); list.push(sheet('翻閱紀錄', form([[`${d.getFullYear()}/${two(d.getMonth() + 1)}/${two(d.getDate())}　${two(d.getHours())}:${two(d.getMinutes())}`, '秋葉蒔']])));
      if (whole()) list.push(...fill('記錄須知', window.W13_RULES || []));
      if (localStorage.getItem('ward13_door') === '1' && window.W13Door) list.push(sheet('', ...window.W13Door.lines().map(w => el('p', 'cb-code', w))));
      return { list, marks };
    }
    const known = (no, name) => {
      const d = window.W13_ROLL?.[no]; if (!d) return blank(); const here = no < 1310, info = form([['姓名', name], ['床號', String(no)], ['探視者', here ? '秋葉蒔' : ''], ['關係', here ? '同好會' : '']]), more = form([['隨身物品', d[0]], ['飲食', d[1]], ['睡眠', d[2]], ['觀察', d[3]]]); more.classList.add('cb-small');
      const note = () => { const s = el('div', 'cb-in cb-ruled'), b = el('button', 'cb-note'), f = el('span', 'cb-front', d[4]), k = el('span', 'cb-under', ends()[d[6]] ? d[5] : ''); b.type = 'button'; b.setAttribute('aria-label', '紙條。按一下翻起來'); b.setAttribute('aria-expanded', 'false'); b.append(k, f); b.onclick = e => { e.stopPropagation(); const on = b.classList.toggle('up'); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? k.textContent || '背面是空白的' : d[4]); S()?.key(); }; s.append(b); return s; };
      return { list: [cover, sheet('基本資料', info), sign(sheet('平常的樣子', more)), note], marks: [] };
    };
    const guest = ([no, name, , line]) => { const p = el('p', 'cb-word', line || ''); return { list: [cover, sheet('基本資料', form([['姓名', name], ['床號', String(no)], ['探視者', '秋葉蒔'], ['關係', '自己走進來的'], ['轉往何處', '']])), sheet('入院時說的話', p), ruled], marks: [] }; };
    const blank = () => ({ list: [cover, sheet('基本資料', form(['姓名', '編號', '床號', '探視者', '關係', '緊急聯絡人', '照顧人', '轉往何處'].map(x => [x, '']))), ruled, ruled, ruled, ruled], marks: [] });

    const put = (node, i) => { node.replaceChildren(pages[i] ? pages[i]() : el('div', 'cb-in cb-end')); }, step = () => wide() ? 2 : 1;
    let marks = [];
    function label() {
      const n = pages.length, last = Math.min(n, at + step()); num.textContent = who < 0 ? '' : `${last} / ${n}`; prev.disabled = at <= 0; next.disabled = at + step() >= n;
      box.querySelectorAll('.cb-mark').forEach(m => m.remove()); marks.forEach(([t, i], k) => { const b = el('button', 'cb-mark', t); b.type = 'button'; b.style.setProperty('--k', k); if (i >= at && i < at + step()) b.setAttribute('aria-current', 'true'); b.onclick = () => turn(wide() ? i - i % 2 : i); book.append(b); });
    }
    function rest() { if (wide()) { at -= at % 2; put(L, at); put(R, at + 1); } else { put(L, -1); put(R, at); } label(); }
    async function turn(to) {
      if (busy || to === at || to < 0 || to >= pages.length) return; const fwd = to > at, w = wide(), old = at; S()?.key(); if (still()) { at = to; rest(); return; }
      busy = true; const leaf = el('div', 'cb-leaf'), f = el('div', 'cb-pg cb-r'), b = el('div', 'cb-pg cb-l cb-back'); leaf.append(f, b); const lo = fwd ? old : to, hi = fwd ? to : old;
      if (w) { put(f, lo + 1); put(b, hi); put(L, lo); put(R, hi + 1); } else { put(f, lo); put(b, -1); put(R, hi); } desk.append(leaf);
      const a = leaf.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${w ? -180 : -178}deg)` }], { duration: 620, easing: 'cubic-bezier(.45,.05,.3,1)', direction: fwd ? 'normal' : 'reverse', fill: 'both' });
      await a.finished.catch(() => { }); at = to; rest(); leaf.remove(); busy = false;
    }
    function open(i, page = 0) { if (busy) return; who = i; const got = ROLL[i][0] === 1307 ? mai() : ROLL[i][0] > 1312 ? guest(ROLL[i]) : known(ROLL[i][0], ROLL[i][1]); pages = got.list; marks = got.marks; at = page; tabs.querySelectorAll('button').forEach((t, k) => t.setAttribute('aria-pressed', k === i)); box.dataset.no = ROLL[i][0]; const tab = tabs.children[i]; tabs.scrollLeft = tab.offsetLeft - tabs.offsetLeft - 60; if (tabs.classList.contains('many')) tabs.scrollTop = tab.offsetTop - 200; book.style.setProperty('--c', ROLL[i][2]); rest(); }
    tabs.classList.toggle('many', ROLL.length > 12);
    ROLL.forEach(([no, name, c], i) => { const t = el('button', '', name); t.type = 'button'; t.style.setProperty('--t', c); t.style.setProperty('--r', `${(i * 37 % 7) - 3}px`); t.title = no; t.onclick = () => { S()?.key(); open(i); if (!still()) desk.animate([{ transform: 'translateY(14px) rotate(-.6deg)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); }; tabs.append(t); });
    prev.onclick = () => turn(Math.max(0, at - step())); next.onclick = () => turn(at + step()); desk.addEventListener('click', e => { if (getSelection()?.toString()) return; const r = desk.getBoundingClientRect(); (e.clientX > r.left + r.width / 2 ? next : prev).click(); });
    book.addEventListener('keydown', e => { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click(); }); let x0 = null; desk.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); desk.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) { e.preventDefault(); (d < 0 ? next : prev).click(); } });
    let was = wide(); addEventListener('resize', () => { if (wide() !== was && !busy) { was = wide(); open(who); } }); open(6);
    const show = no => { const i = ROLL.findIndex(r => r[0] === no); if (i < 0) return; open(i); box.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' }); };
    if (location.hash === '#chart') requestAnimationFrame(() => box.scrollIntoView()); return show;
  }
  window.W13ChartBook = mount;
})();
