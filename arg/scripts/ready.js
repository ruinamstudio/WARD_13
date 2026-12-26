(function () {
  'use strict';
  // 慢慢搬。搬好的才准用
  const kept = new Map(), first = [], rest = []; let open = 0, started = false;
  const thin = () => { const c = navigator.connection; return !!c && (c.saveData || /2g/.test(c.effectiveType || '')); };
  const flesh = n => `arg/assets/img/flesh/${n}.webp`, real = n => `arg/assets/img/real/${n}.webp`;
  const WHO = ['akiba_mai', 'mizore', 'yura', 'roro', 'zetsu', 'ekuro', 'mahiru', 'sai', 'yoi', 'hina', 'rinbaku'], plain = who => who === 'akiba_mai_lost' ? 'akiba_mai' : who;
  const NEED = [...['eye-off', 'eye-akiba_mai', 'finger', 'digit', 'arm0', 'arm1', 'underside', 'tooth', 'tooth2', 'puddle', 'floor', 'hand', 'eye-burst', 'eye-out'].map(flesh)];
  const MORE = [...['arm2', 'arm3', 'eye', 'eye-many', 'cluster', 'sewn', 'hairmouth', 'lips', 'tongue', 'ear', 'nose', 'nail', 'scalp-hair', 'scalp-raw', 'stump', 'tuft0', 'tuft1', 'tuft2', 'gut', 'belly'].map(flesh), ...['mirror', 'lamp', 'crt', 'doll', 'dummy', 'mask', 'drip', 'uniform', 'ward', 'station', 'sink', 'consent', 'corridor', 'desk', 'wall', 'peep', 'peephall', 'lock0', 'lock1', 'lock2', 'lock3', 'lock4', 'lock5', 'lock6', 'lock7', 'lock8', 'lock9'].map(real)];
  const must = who => [portraitSrc(who, 'scare'), portraitSrc(who, 'surface'), `assets/full/${who}_near.webp`, `assets/full/${who}_calm.webp`, flesh('eye-' + who)], also = who => [portraitSrc(who, 'corrupted'), portraitSrc(who, 'wrong'), portraitSrc(who, 'face'), `assets/full/${who}_night.webp`, `assets/full/${who}_surface.webp`];
  function pull() {
    while (open < (thin() ? 1 : 3)) {
      const o = first.shift() || rest.shift(); if (!o) return; if (o.state !== 'wait') continue; o.state = 'busy'; open += 1; const i = o.im = new Image(); i.decoding = 'async'; if (!o.soon) i.fetchPriority = 'low';
      const over = ok => { if (o.state !== 'busy') return; open -= 1; clearTimeout(slow); if (ok) o.state = 'ok'; else if (++o.tries < 4) { o.state = 'wait'; setTimeout(() => { (o.soon ? first : rest).push(o); pull(); }, 1500 * o.tries); } else o.state = 'bad'; pull(); }, slow = setTimeout(() => over(false), 25000); i.onload = () => over(i.naturalWidth > 0); i.onerror = () => over(false); i.src = o.src;
    }
  }
  function want(list, soon) { for (const src of list) { let o = kept.get(src); if (!o) kept.set(src, o = { src, state: 'wait', tries: 0 }); if (o.state === 'bad' && soon) Object.assign(o, { state: 'wait', tries: 2 }); if (o.state !== 'wait') continue; if (soon && !o.soon) { o.soon = true; first.push(o); } else if (!soon && !rest.includes(o)) rest.push(o); } pull(); }
  const has = src => kept.get(src)?.state === 'ok', done = list => list.every(has);
  // 沒搬完，就當作什麼都沒有發生
  function ok(who) { who = plain(who); const list = WHO.includes(who) ? [...NEED, ...must(who)] : NEED; if (done(list)) return true; want(list, true); return false; }
  // 排在後面的東西，先看它要用什麼
  const parts = new Map(), used = k => { if (parts.has(k)) return parts.get(k); const code = window.W13Scares?.code?.(k) || '', list = [...NEED, ...MORE].filter(src => { const n = src.match(/([\w-]+)\.webp$/)[1]; return code.includes(`'${n}'`) || code.includes(`/${n}.webp`); }); parts.set(k, list); return list; };
  const deck = list => want(list.flatMap(used), true), set = k => { const list = used(k); if (done(list)) return true; want(list, true); return false; };
  function ahead(id, deep = 5) {
    const seen = new Set([id]), cast = []; let row = [id]; for (let n = 0; n < deep && row.length; n++) { const next = []; for (const k of row) { const s = story[k]; if (!s) continue; let who = ''; try { who = plain(whoIsHere(k, s).id); } catch { who = ''; } if (WHO.includes(who) && !cast.includes(who)) cast.push(who); for (const j of [s.next, ...(s.choices || []).map(c => c.next)]) if (j && !seen.has(j)) { seen.add(j); next.push(j); } } row = next; }
    if (cast[0]) want(must(cast[0]), true); want(cast.slice(1, thin() ? 2 : 6).flatMap(must)); if (!thin()) want(cast.slice(0, 3).flatMap(also));
  }
  function start() { if (started) return; started = true; want(NEED); want(must('akiba_mai')); if (thin()) return; want(also('akiba_mai')); want(MORE); if (typeof gameState === 'object' && !document.getElementById('gameplay-screen')?.classList.contains('active')) ahead('p1_2', 9); }
  const calm = window.requestIdleCallback || (f => setTimeout(f, 900)); if (document.readyState === 'complete') calm(start, { timeout: 2500 }); else addEventListener('load', () => calm(start, { timeout: 2500 }), { once: true });
  window.W13Ready = { ok, deck, set, used, ahead, want, start, get left() { return [...kept.values()].filter(o => o.state === 'wait' || o.state === 'busy').length; }, get lost() { return [...kept.values()].filter(o => o.state === 'bad').map(o => o.src); } };
})();
