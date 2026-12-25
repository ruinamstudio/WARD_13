(function () {
  'use strict';
  const P = window.W13_PEN, D = window.W13_DAILY, A = window.W13_AFTER, G = window.W13_GUARD, Q = window.W13_ASK, M = window.W13_MOOD, KEY = 'ward13_pen', YOU = P.name[0] && '妳', LANG = String(window.W13_LANG || 'zh'), LG = LANG.slice(0, 2), LIKE = 5, BIRTH = 9;
  const dayOf = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, rand = a => a[Math.floor(Math.random() * a.length)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, c = '', x = '') => { const e = document.createElement(t); e.className = c; e.textContent = x; return e; }, btn = (x, f, c = '') => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const put = (t, k, x) => t.split(k).join(x), norm = t => t.toLowerCase().replace(/[\s　]/g, '').replace(/[’‘]/g, "'"), tidy = t => t.trim().replace(/^[\s"'“”‘’「」『』。.,，、!！~～]+|[\s"'“”‘’「」『』。.,，、!！~～]+$/g, '').replace(/\s+/g, ' ');

  window.W13Pen = function (host, { now = () => Date.now(), delay = () => 6e4, holiday = () => '' } = {}) {
    const fresh = () => ({ v: 2, n: 0, i: 0, used: {}, mem: {}, log: [], later: [], seen: {}, wound: 0, rude: 0, menu: 1 }); let s, timer = 0, met = 0, ask = '';
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch { s = null; } if (s?.v !== 2) s = fresh(); if (!s.menu) { ['gone', 'shut', 'box0', 'cold', 'near', 'prev', 'miss', 'today', 'nameTry'].forEach(k => delete s[k]); Object.assign(s, { wound: 0, rude: 0, later: [], seen: {}, menu: 1 }); }
    const save = () => localStorage.setItem(KEY, JSON.stringify(s.no ? { v: 2, no: 1 } : { ...s, log: s.log.slice(-120) })), today = () => dayOf(now()), called = () => s.name && s.name !== YOU ? s.name : '';
    const fill = t => [['{c}', s.n], ['{plant}', s.mem.plant || '那株仙人掌'], ['{like}', s.mem.like || '章魚燒'], ['{n}', called() || '你']].reduce((x, [k, v]) => put(x, k, v), t), turn = (id, l) => { const i = s.used[id] || 0; s.used[id] = i + 1; return l[i % l.length]; };

    function name(raw) {
      let x = tidy(raw); if (LG === 'zh') { const m = x.match(/^(?:請|就|那就|[你妳]?可以)?(?:叫我|我叫做?|我是)(.+?)(?:吧|就好|就可以|就行|喔|好了)*$/); if (m) x = tidy(m[1]); }
      const c = norm(x), N = G.name, hit = k => N[k][0].split('|').some(w => k === 'own' || k === 'cast' || w.length < 2 ? c === norm(w) : c.includes(norm(w))), kind = ['own', 'cast', 'dirty', 'bad', 'boss'].find(hit), set = v => { s.name = v; s.asked = 0; };
      if (kind) { const again = s.nameTry === kind, l = N[kind]; s.nameTry = kind; if (!again) { s.asked = 1; return put(l[1], '{x}', x); } set(kind === 'dirty' || kind === 'own' ? x : kind === 'cast' ? `另一個${x}` : s.name || YOU); s.nameTry = ''; return put(l[2], '{x}', x); }
      if (x.length > (LG === 'en' ? 20 : 12)) { s.asked = 1; return N.long; } const had = called(); set(x); s.nameTry = ''; return fill(P.name[had ? 1 : 0]);
    }
    const kind = i => Q[i][Q[i].length - 1].k || '', says = i => Q[i].slice(1).filter(x => typeof x === 'string'), isCold = () => s.cold === today();
    // 四句裡最多一句是她不愛聽的
    function offer() {
      const all = Q.map((_, i) => i), left = i => (s.seen[i] || 0) < says(i).length, easy = all.filter(i => !/rude|mine|wound/.test(kind(i)) && (kind(i) !== 'me' || s.i > 2)), hard = all.filter(i => kind(i) === 'wound' ? s.i > 4 && Q[i][Q[i].length - 1].w === s.wound : kind(i) === 'mine' ? s.i > 2 && left(i) : kind(i) === 'rude' && s.i > 1), take = (l, n) => { const c = l.slice(), o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return o; };
      if (easy.filter(left).length < 8) easy.forEach(i => delete s.seen[i]); const old = s.offer || [], pool = easy.filter(i => left(i) && !old.includes(i)), h = hard.length && Math.random() < 0.5 ? take(hard, 1) : []; s.offer = take(pool, 4 - h.length); if (h.length) s.offer.splice(Math.floor(Math.random() * 4), 0, h[0]); save();
    }
    const row = () => { const i = s.cur; return i === null || i === undefined ? null : i < D.length ? D[i] : A[(i - D.length) % A.length]; }, opts = r => r ? r.slice(2).filter(Array.isArray) : [];
    function daily() {
      const out = [], t = new Date(now()), H = holiday(t), gap = s.d ? today() - s.d : 0, m = t.getMonth() + 1, d = t.getDate(), leap = new Date(t.getFullYear(), 1, 29).getMonth() === 1; s.d = today(); s.rude = 0; s.many = 0; delete s.offer; s.cur = s.i; s.i += 1; const r = row();
      if (s.mem.birth === `${m}/${d}` || !leap && s.mem.birth === '2/29' && m === 2 && d === 28) out.push(P.birth); else if (H && P.days[H]) out.push(P.days[H]); else if (gap >= 4) out.push(P.gap); if (s.cold && s.cold < today()) { out.push(M.back); s.cold = 0; }
      const L = s.later.filter(x => x.d <= today()); if (L.length) { out.push(L[0].q); s.later = s.later.filter(x => x.d > today()); }
      const E = (() => { try { return JSON.parse(localStorage.getItem('ward13_eleventh')); } catch { return null; } })(); if (E?.open && E.text && !E.hide && !s.used.leaf && s.i > 3) { s.used.leaf = 1; out.push(P.leaf.split('{e}').join(E.text)); }
      out.push(r[0], r[1]); return { t: out.map(fill), to: called(), sheet: r[r.length - 1] === 'essay' };
    }
    const first = out => ({ t: out.concat(daily().t), to: '' });
    function extra(out) {
      if (s.n > 6 && Math.random() < 0.16) out.push(turn('boom', P.boom)); else if (Math.random() < 0.25) { const old = s.used.ps || (s.used.ps = []), left = P.ps.map((_, i) => i).filter(i => !old.includes(i)); if (left.length) { const i = rand(left); old.push(i); out.push(`P.S. ${P.ps[i]}`); } } return out;
    }

    const list = el('div', 'pen-list'), foot = el('div', 'pen-foot'); host.classList.add('pen'); host.replaceChildren(list, foot);
    function letter(o) {
      const a = el('article', o.me ? 'pen-me' : o.stamp ? 'pen-stamp' : 'pen-her'); if (o.to) a.append(el('p', 'to', `${o.to}：`)); [].concat(o.t).forEach((x, i) => a.append(el('p', o.real && i ? 'real' : '', x || '（空白）')));
      if (o.sheet) { const b = btn('攤開另外那張紙', () => { const h = el('section', 'pen-sheet'); h.append(el('h3', '', P.essay.title)); P.essay.body.forEach(x => h.append(el('p', '', x))); b.replaceWith(h); }, 'open'); a.append(b); } if (!o.me && !o.plain) a.append(el('p', 'sign', '秋葉蒔')); return a;
    }
    const down = e => e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }), add = o => { if (!s.no) s.log.push(o); const l = letter(o); list.append(l); save(); return l; }, mail = (t, r) => { s.n += 1; down(add({ me: 1, t })); box(r); };

    function form(kind) {
      const f = el('form', 'pen-field'), line = el('div', 'row'), send = el('button', 'send', '寄出'), label = { name: '名字', like: '喜歡的東西', birth: '生日' }[kind]; send.type = 'submit'; f.append(el('span', 'tag', label));
      if (kind === 'birth') {
        const M = el('select'), Y = el('select'), one = (e, v, x) => { const o = el('option', '', x); o.value = v; e.append(o); }, month = new Intl.DateTimeFormat(LANG === 'zh' ? 'zh-Hant' : LANG, { month: 'long' }), days = () => { const k = Y.value; Y.replaceChildren(); for (let i = 1; i <= new Date(2024, Number(M.value), 0).getDate(); i++) one(Y, i, i); Y.value = k && k <= Y.length ? k : 1; };
        for (let i = 0; i < 12; i++) one(M, i + 1, month.format(new Date(2024, i, 15))); days(); M.onchange = days; M.setAttribute('aria-label', '月'); Y.setAttribute('aria-label', '日'); line.append(M, Y);
        f.onsubmit = e => { e.preventDefault(); const m = M.value, d = Y.value; s.mem.birth = `${m}/${d}`; s.asks = today(); mail(`${M.selectedOptions[0].textContent} ${d}`, { t: [put(put(P.birthOk, '{m}', m), '{d}', d)], to: called() }); };
      } else {
        const i = el('input'); i.type = 'text'; i.maxLength = 40; i.autocomplete = 'off'; i.setAttribute('aria-label', label); line.append(i); send.disabled = true; i.oninput = () => { send.disabled = !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(i.value); };
        f.onsubmit = e => {
          e.preventDefault(); const x = tidy(i.value); if (!x || send.disabled) return;
          if (G.help[0].split('|').some(w => G.notHelp.reduce((c, k) => k ? put(c, k, '') : c, norm(x)).includes(norm(w)))) { const h = letter({ t: G.helpText, plain: 1 }); h.className = 'pen-help'; list.append(h); down(h); return; }
          if (kind === 'like') { s.asks = today(); s.mem.like = [...x].slice(0, LG === 'en' ? 32 : 20).join(''); mail(x, { t: [fill(P.likeOk)], to: called() }); return; }
          const t = name(x); ask = ''; mail(x, !s.asked && !s.d ? first([t]) : { t: [t], to: '' });
        };
      }
      line.append(send); f.append(line);
      f.append(btn('不想說。', () => { if (kind === 'name') { if (s.d) { ask = ''; s.asked = 0; save(); write(); return; } s.name = YOU; mail('不想說。', first([P.noName])); } else { s.used[`no${kind}`] = 1; s.asks = today(); save(); write(); } }, 'skip')); return f;
    }
    function ask1(i) {
      const k = kind(i), n = s.seen[i] || 0, L = says(i), o = Q[i][Q[i].length - 1], to = called(); s.seen[i] = n + 1; delete s.offer; s.many = (s.many || 0) + 1; let a = { t: [fill(L[n % L.length])], to };
      if (k === 'wound') { s.wound += 1; if (o.w === 2) { s.gone = 1; a = { t: [L[0]], plain: 1 }; } else s.cold = today(); }
      else if (k === 'rude') { s.rude += 1; if (s.rude >= 3) { s.cold = today(); a.t = [M.quota]; } }
      else if (k === 'me') a = { t: [a.t[0], M.help], real: 1, to };
      else { if (o.q && !s.later.some(x => x.q === o.q)) s.later.push({ d: today() + o.d, q: o.q }); if (!k) extra(a.t); if (s.many === 20) a.t.push(M.many); }
      mail(Q[i][0], a);
    }
    function write() {
      const r = row(), pick = el('div', 'pen-pick'); foot.replaceChildren();
      if (s.gone) { foot.append(btn('寄一張空白的', () => mail('', { t: [rand(M.gone)], plain: 1, stamp: 1 }), 'blank')); return; }
      if (s.no) { foot.append(btn('寄一張空白的', () => { list.append(letter({ me: 1, t: '' })); box({ t: [met ? P.blank[Math.min(met - 1, P.blank.length - 1)] : P.forgot[0]] }); met += 1; }, 'blank')); return; }
      if (!s.name || s.asked || ask) { foot.append(form('name')); return; }
      if (r) { if (r[2] === 'keep') pick.append(btn('可以。', () => keep('yes')), btn('不可以。', () => keep('no'))); else opts(r).forEach(o => pick.append(btn(o[0], () => choose(o)))); foot.append(pick); }
      else if (wants()) foot.append(form(wants())); else if (isCold()) { pick.append(btn('對不起。', () => { s.cold = 0; s.rude = 0; mail('對不起。', { t: [turn('sorry', M.sorry)], to: called() }); }), btn('寄一張空白的', () => mail('', { t: [rand(M.short)] }))); foot.append(pick); }
      else if (s.many >= 20) foot.append(el('p', 'pen-wait', '明天再來看看。'));
      else { if (!s.offer) offer(); s.offer.forEach(i => pick.append(btn(Q[i][0], () => ask1(i)))); foot.append(pick, btn('換一批', () => { offer(); write(); }, 'skip')); }
      foot.append(btn('換個名字', () => { ask = 1; write(); foot.querySelector('input').focus(); }, 'skip'));
    }
    const wants = () => s.asks === today() ? '' : !s.mem.like && !s.used.nolike && s.i > LIKE ? 'like' : !s.mem.birth && !s.used.nobirth && s.i > BIRTH ? 'birth' : '';
    function choose(o) { const i = (o[2] || '').indexOf(':'); if (i > 0) s.mem[o[2].slice(0, i)] = o[2].slice(i + 1); s.cur = null; const w = wants(), t = [fill(o[1])]; mail(o[0], { t: w ? [...t, w === 'like' ? P.askLike : P.askBirth] : extra(t), to: called() }); }
    function box(r, daily) { s.box = { ...r, due: now() + (daily ? 0 : delay()), daily }; save(); wait(); }
    function wait() {
      if (!s.box.daily) foot.replaceChildren(el('p', 'pen-wait', '寄出去了。')); clearTimeout(timer); timer = setTimeout(() => { const e = el('div', 'pen-env'), b = btn('拆開', () => { const { due, daily: _, ...o } = s.box; delete s.box; const L = add(o); write(); down(L); }); e.append(el('span', '', called() ? `給 ${called()}` : '有你的信'), b); foot.replaceChildren(e); }, Math.max(0, s.box.due - now()));
    }
    function keep(a) {
      s.cur = null; const o = { t: [P.keep[a]], to: called() }; if (a === 'yes') { s.mem.keep = 'yes'; add({ me: 1, t: '可以。' }); down(add(o)); write(); return; }
      list.append(letter({ me: 1, t: '不可以。' })); const last = letter(o); list.append(last); down(last); foot.replaceChildren(); s = { ...fresh(), no: 1 }; met = 0; save(); setTimeout(() => [...list.children].forEach((x, i) => { if (x !== last) setTimeout(() => x.classList.add('fade'), i * 90); }), 5000); setTimeout(() => { list.replaceChildren(el('p', 'pen-none', '桌上有一張空白的信紙。')); write(); }, 11000);
    }
    if (s.no) { s = { ...fresh(), no: 1 }; list.append(el('p', 'pen-none', '桌上有一張空白的信紙。')); } else { list.append(letter({ t: P.first.slice(1, -1).concat(P.askName), to: P.first[0].slice(0, -1) })); s.log.forEach(o => list.append(letter(o))); }
    const check = () => { if (s.no || s.gone || s.box || ask || !s.d || s.d >= today()) return false; if (s.cur !== null && row()?.[2] === 'keep') s.i -= 1; box(daily(), true); return true; };
    if (s.box) wait(); else if (!check()) write(); if (s.log.length) list.lastElementChild.scrollIntoView({ block: 'start' });
    return { check, reset() { clearTimeout(timer); localStorage.removeItem(KEY); }, state: () => s, _daily: daily, _ask: ask1, _name: name, _set: x => { Object.assign(s, x); write(); } };
  };
})();
