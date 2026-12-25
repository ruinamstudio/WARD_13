(function () {
  'use strict';
  const S = () => window.W13Sound, T = window.W13_ELEVENTH, KEY = 'ward13_eleventh', $ = id => document.getElementById(id), root = document.documentElement;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }, save = o => localStorage.setItem(KEY, JSON.stringify(o));
  const day = (t = Date.now()) => { const d = new Date(t - (5 * 60 + 13) * 60000); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const ready = () => { const s = load(); return Boolean(s && !s.open && day() > s.day); }, finished = () => Boolean(getUnlockedEndings().end_rinbaku_good_mother);
  let busy = false;
  const num = k => Number(localStorage.getItem(k) || 0) || 0, memory = () => { const done = Object.keys(getUnlockedEndings()).filter(k => k !== 'end_rinbaku_good_mother'), kids = (() => { try { return JSON.parse(localStorage.getItem('ward13_kids') || '{}'); } catch { return {}; } })(); return { first: Object.values(CAST).find(c => c.end === done[0])?.name || '', loads: getGrudge?.().loads || 0, bear: (kids.sleep || 0) >= 2, stay: ['yes', 'free'].includes(localStorage.getItem('ward13_stay')), fails: num('ward13_fails') }; };
  const date = () => {
    const d = new Date(), md = `${d.getMonth() + 1}/${d.getDate()}`, ja = document.documentElement.lang === 'ja', hit = T.dates[ja && md === '5/5' ? '農5/5' : md]; if (hit) return hit;
    const iso = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, next = new Date(d); next.setDate(d.getDate() + 1);
    if (T.lunar['農1/1'].includes(iso(next))) return T.dates['農12/30']; return T.dates[Object.keys(T.lunar).find(k => T.lunar[k].includes(iso(d)) && !(ja && k === '農5/5'))];
  };
  const hello = gap => { if (date()) return date()[1]; if (gap >= 3) return T.long; const h = new Date().getHours(); return T.hours.find(([f]) => f(h))?.[1] || []; };
  const mail = () => { const s = JSON.parse(localStorage.getItem('ward13_pen') || 'null'); if (!s) return true; if (s.no || s.gone) return false; const n = new Date(), t = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5); return Boolean(s.box && s.box.due < Date.now()) || s.d < t; };
  const chatty = o => Boolean(o?.open && (o.step || 0) < T.talk.length && day() > (o.talked ?? o.open));
  function stage(cls) {
    const el = document.createElement('div'); el.className = `eleventh ${cls}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '第十一張'); el.innerHTML = '<form class="leaf"><textarea maxlength="40" rows="2" aria-label="替她寫一句" hidden></textarea><p class="hand" hidden></p></form><p class="mai" aria-live="polite"></p><div class="pick"></div>'; document.body.appendChild(el);
    let skip = null; el.addEventListener('click', e => { if (!e.target.closest('button, textarea')) skip?.(); }); el.addEventListener('keydown', e => { e.stopPropagation(); if (/^(Enter| )$/.test(e.key) && !e.target.closest('button, textarea')) { e.preventDefault(); skip?.(); } }); el.tabIndex = -1; el.focus({ preventScroll: true });
    const pause = ms => new Promise(r => { const t = setTimeout(done, ms); function done() { clearTimeout(t); skip = null; r(); } skip = done; }), p = el.querySelector('.mai');
    const say = async t => { p.textContent = t; p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 }); await pause(1700 + t.length * 95); }, all = async list => { for (const t of list) await say(t); };
    return { el, p, pause, all, leaf: el.querySelector('.leaf'), ta: el.querySelector('textarea'), hand: el.querySelector('.hand'), pick: el.querySelector('.pick') };
  }
  async function write(done = () => { }) {
    if (busy || load()) { done(); return; } busy = true; S()?.hush?.(); const s = stage('night'); await s.pause(400); s.el.classList.add('in'); await s.pause(1500); await s.all(T.ask);
    s.ta.hidden = false; s.ta.focus({ preventScroll: true }); s.ta.oninput = () => { s.ta.value = s.ta.value.replace(/\n/g, ''); if (Math.random() < 0.4) S()?.scratch(); };
    const text = await new Promise(r => { [['交給她', () => r(s.ta.value.trim())], ['空著', () => r('')]].forEach(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = t; b.onclick = f; s.pick.appendChild(b); }); s.leaf.onsubmit = e => { e.preventDefault(); r(s.ta.value.trim()); }; s.ta.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); r(s.ta.value.trim()); } }; });
    save({ text, day: day() }); s.pick.innerHTML = ''; s.ta.readOnly = true; s.ta.blur(); s.p.textContent = ''; s.leaf.classList.add('fold'); S()?.step?.(); await s.pause(1700); await s.all(T.fold); s.el.classList.remove('in'); setTimeout(() => { s.el.remove(); busy = false; done(); dress(); }, 1300);
  }
  async function morning(again) {
    const o = load(); if (busy || !o) return; busy = true; const s = stage('dawn'); s.leaf.classList.add('fold'); await s.pause(300); s.el.classList.add('in'); window.W13Voices?.morning?.(); await s.pause(1500); await s.all(T.wake);
    const [, lines, hide] = T.hear.find(([re]) => re.test(o.text)); s.p.textContent = ''; s.hand.textContent = o.text; s.hand.hidden = false; s.leaf.classList.remove('fold'); S()?.breath?.(); await s.pause(2600 + o.text.length * 60); if (hide) { await s.all(lines.slice(0, 2)); s.leaf.classList.add('fold'); await s.all(lines.slice(2)); } else await s.all(lines);
    if (!again) await s.all(T.recall.map(f => f(memory())).filter(Boolean).slice(0, 2));
    if (!again) { o.open = day(); o.hide = Boolean(hide); o.last = day(); save(o); } dress(); await s.all(T.end.slice(0, -1)); window.W13Voices?.morning?.(); s.p.textContent = T.end[T.end.length - 1]; s.el.classList.add('gone'); await s.pause(3400); s.el.classList.remove('in'); setTimeout(() => { s.el.remove(); busy = false; }, 1500);
  }
  async function talk() {
    const o = load(), t = T.talk[o?.step || 0]; if (busy || !chatty(o) || !t) return; busy = true; const a = o.a || {}, m = memory(), s = stage('dawn talk'); s.leaf.hidden = true; await s.pause(300); s.el.classList.add('in'); window.W13Voices?.morning?.(); await s.pause(1300); await s.all(hello(day() - (o.talked ?? o.open))); await s.all(t.say(a, m));
    if (t.ask) { s.p.textContent = t.ask; const [, key, lines] = await new Promise(r => { t.picks.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = x[0]; b.onclick = () => r(x); s.pick.appendChild(b); }); s.pick.firstChild.focus({ preventScroll: true }); }); s.pick.innerHTML = ''; S()?.key?.(); s.el.focus({ preventScroll: true }); a[t.id] = key; Object.assign(o, { a, step: (o.step || 0) + 1, talked: day() }); save(o); await s.pause(500); await s.all(lines); }
    if (t.paper) { sheet(s, t.paper(a)); Object.assign(o, { step: (o.step || 0) + 1, talked: day(), back: true }); save(o); s.p.textContent = ''; await s.pause(3000 + t.paper(a).join('').length * 110); await s.all(t.end); }
    line = null; dress(); s.el.classList.remove('in'); setTimeout(() => { s.el.remove(); busy = false; }, 1300);
  }
  const sheet = (s, lines) => { s.leaf.hidden = false; s.hand.hidden = false; s.hand.classList.add('long'); s.hand.textContent = lines.join('\n'); S()?.scratch(); };
  async function reread() { const o = load(); if (busy || !o?.back) return; busy = true; const s = stage('dawn talk'), t = T.talk[T.talk.length - 1]; sheet(s, t.paper(o.a || {})); await s.pause(50); s.el.classList.add('in'); await s.pause(60000); s.el.classList.remove('in'); setTimeout(() => { s.el.remove(); busy = false; }, 1300); }

  let base = null, line = null;
  function dress() {
    const o = load(), title = $('title-screen'), sub = title?.querySelector('.subtitle'); if (!title || !sub) return; const lit = Boolean(o?.open), hers = root.dataset.hers; title.toggleAttribute('data-dawn', lit); let foot = $('eleventh-line');
    if (!o) { foot?.remove(); if (base !== null && !hers) { sub.textContent = base; base = null; } return; }
    if (!foot) { foot = document.createElement('button'); foot.type = 'button'; foot.id = 'eleventh-line'; document.querySelector('.title-foot')?.prepend(foot); }
    if (!lit) { foot.textContent = T.wait; foot.onclick = () => { if (ready()) morning(); else showSlip(T.early); }; return; }
    if (!hers) { if (base === null) base = sub.textContent; sub.textContent = o.text && !o.hide ? `「${o.text}」` : T.own; }
    const today = day(), n = today - o.open + 1; if (line === null) { line = T.count[n] || date()?.[0] || (today - (o.last ?? today) >= 3 ? T.away : n < 2 ? T.own : T.days[(n - 2) % T.days.length]); o.last = today; save(o); }
    const ask = chatty(o); foot.classList.toggle('asks', ask); const post = !ask && o.back && mail(); foot.classList.toggle('asks', ask || post); foot.textContent = `第 ${Math.max(1, n)} 天。${ask ? T.waiting : post ? '有你的信。' : line}`; foot.onclick = () => { if (ask) talk(); else if (o.back) location.href = 'arg/letters.html'; else morning(true); };
  }
  const check = () => { if (!$('title-screen')?.classList.contains('active')) return; dress(); if (ready()) setTimeout(() => { if ($('title-screen').classList.contains('active') && !document.querySelector('.stay, .letterbox')) morning(); }, 900); };
  new MutationObserver(() => setTimeout(check, 120)).observe($('title-screen'), { attributes: true, attributeFilter: ['class'] }); new MutationObserver(() => setTimeout(dress, 80)).observe(root, { attributes: true, attributeFilter: ['data-hers'] }); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  function card(el) { const o = load(); if (!finished()) return; el.setAttribute('role', 'button'); el.tabIndex = 0; el.classList.add('open'); el.innerHTML = '<strong></strong>'; el.firstChild.textContent = !o ? '還沒有寫' : !o.open ? '折起來了' : o.text && !o.hide ? o.text : T.own; const go = () => { if (!o) write(() => updateGalleryCards()); else if (o.back) reread(); else if (ready() || o.open) morning(Boolean(o.open)); else showSlip(T.early); }; el.onclick = go; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; }
  const cup = $('support-door-panel'); if (cup) { const fit = () => { const r = document.querySelector('#title-screen .menu')?.getBoundingClientRect(); if (r?.height) root.style.setProperty('--menu-top', `${Math.round(innerHeight - r.top)}px`); }; new ResizeObserver(fit).observe(document.querySelector('#title-screen .menu')); addEventListener('resize', fit); const top = cup.querySelector('p'); top.setAttribute('role', 'button'); top.tabIndex = 0; const flip = () => { const o = cup.classList.toggle('unfold'); top.setAttribute('aria-expanded', o); }; top.setAttribute('aria-expanded', 'false'); top.onclick = flip; top.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }; }
  dress(); window.W13Eleventh = { write, card, dress, due: () => finished() && !load() };
})();
