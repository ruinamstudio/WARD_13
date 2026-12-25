(function () {
  'use strict';
  const url = n => `arg/assets/img/real/${n}.webp`, $ = id => document.getElementById(id), S = () => window.W13Sound;
  const TRUTH = { mizore: 'doll', yura: 'mirror', roro: 'crt', ekuro: 'mask', mahiru: 'lamp', sai: 'dummy', yoi: 'drip', rinbaku: 'uniform' };
  const STAY = [[/^end_mizore/, 'doll'], [/^end_yura/, 'mirror'], [/^end_roro/, 'crt'], [/^end_ekuro/, 'mask'], [/^end_zetsu_(5|6|method)$/, 'cell'], [/^end_mahiru/, 'lamp'], [/^end_sai/, 'dummy'], [/^end_yoi/, 'drip'], [/^end_rinbaku_cage/, 'ward'], [/^end_rinbaku_9$/, 'corridor'], [/^end_rinbaku/, 'uniform'], [/^(p4_2|p4_form|p4_statement|p4_witness)$/, 'consent'], [/^p4_3$/, 'ward'], [/^p4_waiting$/, 'procedure'], [/^p4_linen$/, 'cell'], [/^p4_1$/, 'mask'], [/^(diagnosis|white_door)$/, 'shelves']];
  const LEAK = { p1_5: 'corridor', p2_4: 'cabinet', p3_1: 'cell', p3_3: 'crt' };
  let wall = null;
  const put = (name, cls) => { const d = document.createElement('div'); d.className = `real-bg ${cls}`; d.setAttribute('aria-hidden', 'true'); d.style.backgroundImage = `url(${url(name)})`; $('scene-bg').after(d); return d; };
  function leak(name, ms = 1500, hide = false) { const d = put(name, 'leak'), st = $('character-stage'); if (hide && st) st.style.visibility = 'hidden'; S()?.dip?.(ms); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); setTimeout(() => { d.classList.remove('in'); if (hide && st) st.style.visibility = ''; }, ms); setTimeout(() => d.remove(), ms + 500); }
  let voiced = '';
  function scene(nodeId) {
    const V = window.W13Voices, who = story[nodeId]?.speaker || (nodeId.match(/^end_([a-z]+)/) || [])[1], end = nodeId.startsWith('end_'); if (V && !skipMode) { if (who && who !== voiced) setTimeout(() => { if (gameState.currentNode === nodeId) V.say(who, end ? 0.9 : 0.7); }, 420); V.linger(end && who ? who : ''); V.monitor({ end_yoi_5: 1500, end_yoi_method: 1700, end_yoi_6: 1900, end_sai_4: 1150, p4_1: 900 }[nodeId] || 0); } voiced = who || '';
    const name = STAY.find(([re]) => re.test(nodeId))?.[1]; if (wall && wall.dataset.name !== name) { const old = wall; wall = null; old.classList.remove('in'); setTimeout(() => old.remove(), 1800); }
    if (name && !wall) { wall = put(name, 'keep'); wall.dataset.name = name; const w = wall; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('in'))); } if (wall) wall.classList.toggle('clear', /_[5-9]$/.test(nodeId) && nodeId.startsWith('end_'));
    if (!name && LEAK[nodeId] && !skipMode && Math.random() < 0.35) setTimeout(() => { if (gameState.currentNode === nodeId && !document.querySelector('.sc, .interlude')) leak(LEAK[nodeId], 1300); }, 5200 + Math.random() * 3000);
  }
  function truth(id, ms = 1100) { const n = TRUTH[id]; if (!n) return false; leak(n, ms, true); return true; }
  new MutationObserver(() => { if (!gameplayScreen.classList.contains('active')) { voiced = ''; window.W13Voices?.linger(''); window.W13Voices?.monitor(0); } }).observe(gameplayScreen, { attributes: true, attributeFilter: ['class'] });
  window.W13Real = { scene, leak, truth, url, TRUTH };
})();
