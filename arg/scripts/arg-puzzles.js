(function () {
  'use strict';

  const manifest = window.WARD13_ARG_MANIFEST;
  if (!manifest) throw new Error('WARD_13 ARG manifest is unavailable');

  const previewSession = (window.location.pathname.match(/\/preview\/([^/]+)\//i)?.[1] || '')
    .replace(/[^a-z0-9_-]/gi, '');
  const previewInstanceKey = previewSession ? `ward13.arg.preview-instance.${previewSession}` : '';
  let previewInstance = previewSession
    ? (new URLSearchParams(window.location.search).get('studioPreview') || '').replace(/[^a-z0-9_-]/gi, '')
    : '';
  if (previewSession) {
    try {
      if (previewInstance) sessionStorage.setItem(previewInstanceKey, previewInstance);
      else previewInstance = sessionStorage.getItem(previewInstanceKey) || 'legacy';
    } catch {
      previewInstance ||= 'legacy';
    }
  }
  const storageSuffix = previewSession ? `::preview:${previewSession}:${previewInstance || 'legacy'}` : '';
  const storageKey = `${manifest.storageKey}${storageSuffix}`;
  const completeKey = `${manifest.completeKey}${storageSuffix}`;
  const detectDefaultLocale = () => window.W13_LANG || 'zh';

  function freshState() {
    return {
      version: 2,
      locale: detectDefaultLocale(),
      textSize: 'standard',
      clues: [],
      beautySeen: false,
      completedAt: null,
      updatedAt: new Date().toISOString()
    };
  }

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!parsed || parsed.version !== 2) return freshState();
      return {
        ...freshState(),
        ...parsed,
        locale: detectDefaultLocale(),
        textSize: ['small', 'standard', 'large'].includes(parsed.textSize) ? parsed.textSize : 'standard',
        clues: Array.isArray(parsed.clues) ? parsed.clues.filter(id => manifest.clues.some(clue => clue.id === id)) : [],
        beautySeen: parsed.beautySeen === true
      };
    } catch {
      return freshState();
    }
  }

  function saveState(state) {
    state.updatedAt = new Date().toISOString();
    localStorage.setItem(storageKey, JSON.stringify(state));
    if (state.completedAt) localStorage.setItem(completeKey, '1');
    return state;
  }

  function addClue(state, clueId) {
    if (!manifest.clues.some(clue => clue.id === clueId)) return false;
    if (state.clues.includes(clueId)) return false;
    state.clues.push(clueId);
    saveState(state);
    return true;
  }

  const GIVES = {
    call: ['maintenance_crt_w13', 'cicada_channel', 'date_0715'],
    form: ['trauma_firstborn', 'trauma_compensation_collateral', 'trauma_many_tabs'],
    staff: ['photo_subjects_identical', 'staff_override', 'trauma_panic'],
    letters: ['trauma_conditional_love', 'akiba_mai_recognized', 'record_case_00'],
    shoe: ['trauma_body_evidence', 'trauma_dissociation'],
    wish: ['trauma_testimony_overwritten', 'seagull_marker', 'alias_utsugi'],
    table: ['floor_13_omitted', 'archive_13_exists', 'terminal_patient_zero']
  };
  function give() {
    let odd = {}; try { odd = JSON.parse(localStorage.getItem('ward13_odd')) || {}; } catch { } const state = loadState(); let any = false;
    Object.entries(GIVES).forEach(([id, list]) => { if (odd[id]) list.forEach(c => { any = addClue(state, c) || any; }); });
    if (Object.keys(GIVES).every(id => odd[id])) { ['terminal_not_discharged', 'final_open_door'].forEach(c => { any = addClue(state, c) || any; }); if (!state.completedAt) { state.completedAt = new Date().toISOString(); saveState(state); } }
    return any;
  }

  window.WARD13_ARG = { manifest, storageKey, loadState, saveState, addClue, give };
  give();
})();
