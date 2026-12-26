(function () {
  'use strict';
  const KEY = 'ward13_sound';
  const HERE = (typeof document !== 'undefined' && document.currentScript?.src) || '';
  const real = {};
  function load(name) {
    if (real[name] !== undefined || !HERE) return;
    real[name] = null;
    fetch(new URL(`../../assets/sound/${name}.mp3`, HERE)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ctx.decodeAudioData(b)).then(b => { real[name] = b; if (name === 'cicada_far' && bed) crowd(bed); if (name === 'hall' && bed) floor(bed); }).catch(() => {});
  }
  const edge = b => { if (b.lead === undefined) { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.004) i++; b.lead = i / b.sampleRate; } return b.lead; };
  function floor(b) { // 走廊本來的聲音
    if (!/^(cold|hospital)$/.test(b.name) || b.floored) return; if (!real.hall) { load('hall'); return; } b.floored = true; const s = ctx.createBufferSource(), g = ctx.createGain(), a = edge(real.hall) + 0.05; s.buffer = real.hall; s.loop = true; s.loopStart = a; s.loopEnd = Math.min(real.hall.duration, a + 29.4); g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(b.name === 'cold' ? 0.62 : 0.5, ctx.currentTime + 4); s.connect(g).connect(b.g); s.start(0, a + Math.random() * 20); b.nodes.push(s);
  }
  function crowd(b) {
    const amount = BEDS[b.name]?.bugs;
    if (!amount || !real.cicada_far || b.crowded) return;
    b.crowded = true;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = real.cicada_far; s.loop = true; s.loopStart = 1; s.loopEnd = 13;
    s.playbackRate.value = b.name === 'red' ? 0.6 : b.name === 'mania' ? 1.15 : 1;
    g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(amount * 2.6, ctx.currentTime + 4);
    s.connect(g).connect(b.g); s.start(0, 1); b.nodes.push(s);
  }
  let dips = 0, ctx = null, master = null, low = null, bed = null, beat = null;
  const enabled = () => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } };
  const level = name => { try { const v = localStorage.getItem('ward13_vol_' + name); return v === null ? 0.7 : Math.min(100, Math.max(0, Number(v))) / 100; } catch { return 0.7; } };
  function setLevels() { if (!master) return; master.gain.value = level('fx') ** 1.6 * 1.25; low.gain.value = level('bed') ** 1.6 * 1.25; }
  function ready() {
    if (!enabled()) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain(); low = ctx.createGain(); setLevels();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 14; lim.attack.value = 0.002;
      const top = ctx.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)); } top.curve = cv; master.connect(lim); low.connect(lim); lim.connect(top).connect(ctx.destination);
    }
    more();
    ['cicada_far', 'cicada_near', 'eggs', 'gulp', 'nail', 'wall', 'syrup', 'swarm', 'fly', 'apple', 'towel', 'cry_a', 'cry_b', 'cry_c', 'cry_d', ...(typeof document !== 'undefined' && document.getElementById('gameplay-screen') ? ['pant', 'held', 'murmur', 'bare', 'tube', 'queue', 'stamp'] : [])].forEach(load);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  // 每種好幾個，不連續放同一個
  const SETS = { sandbag: 3, shoe: 4, door: 3, sponge: 6, scissors: 3, strip: 3, beat: 3, bead: 4, snap: 4, pry: 6, split: 2, joint: 3, eye: 3, clack: 3, squeak: 3, rub: 3, pen: 4, chalk: 3 }, GAME = { sack: 2, gasp: 3, shard: 2, drop: 3, barb: 3, sew: 4, bunk: 3 }; let asked = false;
  function more() { if (asked || typeof document === 'undefined') return; asked = true; const game = !!document.getElementById('gameplay-screen'); for (const [k, n] of Object.entries(game ? { ...SETS, ...GAME } : SETS)) for (let i = 1; i <= n; i++) load(`${k}_${i}`); (game ? ['buzz', 'tv', 'grubs', 'shutter'] : document.querySelector('[data-visit]') ? ['lift', 'gasp_1', 'gasp_2', 'gasp_3'] : []).forEach(load); }
  const hiss_ = new Map();
  function noise(sec) { const key = Math.max(1, Math.ceil(sec * 10)); let b = hiss_.get(key); if (!b || b.sampleRate !== ctx.sampleRate) { b = makeNoise(key / 10); hiss_.set(key, b); } return b; }
  function makeNoise(sec) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function env(peak, a, r) {
    const g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + r);
    g.connect(master); return g;
  }
  // 蟬不是在唱歌。牠是把肚子上的一片膜一直往內折，再彈回來，一秒一百多次。
  // 這裡就照那樣做：每折一次，一聲脆的、一聲濕的。
  function tymbal(L, R, sr, at, amp, pan, f, wet, wrap) {
    const len = Math.floor(sr * (wet ? 0.02 : 0.006)), low = 210 + Math.random() * 190, l = amp * Math.sqrt(1 - pan), r = amp * Math.sqrt(pan);
    for (let j = 0; j < len; j++) {
      let i = at + j; if (i >= L.length) { if (!wrap) return; i -= L.length; }
      const s = j / sr, hard = Math.sin(6.2832 * f * s) + 0.55 * Math.sin(6.2832 * f * 1.47 * s) + 0.3 * (Math.random() * 2 - 1);
      const v = hard * Math.exp(-s / 0.0011) + (wet ? wet * Math.sin(6.2832 * low * s * (1 + s * 14)) * Math.exp(-s / 0.0045) : 0);
      L[i] += v * l; R[i] += v * r;
    }
  }
  function swarm(sr, sec, count) {
    const n = Math.floor(sr * sec), L = new Float32Array(n), R = new Float32Array(n);
    for (let k = 0; k < count; k++) {
      const f = 3700 + Math.random() * 2100, rate = 115 + Math.random() * 100, pan = 0.08 + Math.random() * 0.84, waves = 2 + Math.floor(Math.random() * 5), ph = Math.random() * 6.28;
      let skip = 0;
      for (let t = Math.random() * 0.01; t < sec; t += (1 + (Math.random() - 0.5) * 0.22) / rate) {
        if (t < skip) continue;
        if (Math.random() < 0.004) { skip = t + 0.03 + Math.random() * 0.16; continue; }
        tymbal(L, R, sr, Math.floor(t * sr), 0.16 * (0.12 + Math.pow(0.5 + 0.5 * Math.sin(6.2832 * waves * t / sec + ph), 1.6)), pan, f, k % 3 ? 0 : 0.5, true);
      }
    }
    return [L, R];
  }
  function inEar(sr) {
    const sec = 5.4, n = Math.floor(sr * sec), L = new Float32Array(n), R = new Float32Array(n), side = Math.random() < 0.5;
    const f = 4100 + Math.random() * 500;
    for (let t = 0.02; t < sec - 0.1;) {
      const dying = Math.max(0, (t - 3.1) / 2.2), rate = 176 * Math.pow(1 - Math.min(0.97, dying), 1.5) + 5;
      const x = Math.min(1, t / 3.4), pan = side ? 0.03 + 0.94 * x : 0.97 - 0.94 * x;
      const breath = 0.62 + 0.38 * Math.sin(6.2832 * 2.7 * t);
      if (Math.random() > 0.012) tymbal(L, R, sr, Math.floor(t * sr), (0.12 + 0.36 * Math.min(1, t / 2.4)) * (dying ? 1 : breath), pan, f * (1 - 0.22 * Math.min(1, dying)), 0.9 + dying * 1.6, false);
      t += (1 + (Math.random() - 0.5) * (0.18 + dying * 0.7)) / rate;
    }
    return [L, R];
  }
  let swarmBuffer = null;
  let earBuffer = null;
  function toBuffer([L, R]) { const b = ctx.createBuffer(2, L.length, ctx.sampleRate); b.getChannelData(0).set(L); b.getChannelData(1).set(R); return b; }
  const BEDS = {
    dusk: { f: [110, 164.8], g: 0.035, n: 0.004, nf: 5200, q: 9, pulse: 7, bugs: 0.2 },
    red: { f: [55, 58.3], g: 0.07, n: 0.02, nf: 900, q: 2, pulse: 0.6, bugs: 0.07 },
    mania: { f: [73.4, 77.8, 220], g: 0.05, n: 0.02, nf: 2400, q: 4, pulse: 3, bugs: 0.13 },
    cold: { f: [41.2, 43.6], g: 0.09, n: 0.03, nf: 240, q: 1, pulse: 0.15 },
    hospital: { f: [60, 120.6], g: 0.05, n: 0.012, nf: 3000, q: 12, pulse: 0.3 },
    dawn: { f: [98, 146.8], g: 0.025, n: 0.01, nf: 500, q: 1, pulse: 0.1 }
  };
  if (typeof module !== 'undefined') module.exports = { swarm, inEar };
  const api = {
    get on() { return enabled(); },
    kit() { return ready() ? { ctx, master, env, noise, near: real.cicada_near } : null; },
    volume(name, value) { if (value !== undefined) { try { localStorage.setItem('ward13_vol_' + name, String(value)); } catch {} setLevels(); } return Math.round(level(name) * 100); },
    toggle() { const next = !enabled(); try { localStorage.setItem(KEY, next ? '1' : '0'); } catch {} if (!next) api.hush(); return next; },
    bed(name) {
      if (!ready() || bed?.name === name) return;
      api.hush(true);
      const c = BEDS[name]; if (!c) return;
      const g = ctx.createGain(), t = ctx.currentTime, nodes = [];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 3); g.connect(low);
      c.f.forEach((f, i) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; v.gain.value = c.g; o.connect(v).connect(g); o.start(); nodes.push(o); });
      const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), v = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      s.buffer = noise(3); s.loop = true; bp.type = 'bandpass'; bp.frequency.value = c.nf; bp.Q.value = c.q;
      v.gain.value = c.n; l.frequency.value = c.pulse; lg.gain.value = c.n * 0.8; l.connect(lg).connect(v.gain);
      s.connect(bp).connect(v).connect(g); s.start(); l.start(); nodes.push(s, l);
      if (c.bugs) { swarmBuffer = swarmBuffer || toBuffer(swarm(ctx.sampleRate, 5, 5)); const w = ctx.createBufferSource(), wg = ctx.createGain(); w.buffer = swarmBuffer; w.loop = true; w.playbackRate.value = name === 'dusk' ? 1 : name === 'red' ? 0.62 : 1.18; wg.gain.value = c.bugs * 2.2; w.connect(wg).connect(g); w.start(); nodes.push(w); }
      bed = { name, g, nodes };
      crowd(bed); floor(bed);
    },
    hush() {
      clearInterval(beat); beat = null;
      if (!bed || !ctx) return;
      const old = bed; bed = null;
      old.g.gain.cancelScheduledValues(ctx.currentTime); old.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch {} }), 2200);
    },
    cut() { if (bed) { bed.nodes.forEach(n => { try { n.stop(); } catch {} }); bed = null; } clearInterval(beat); beat = null; },
    thud() { if (!ready()) return; const o = ctx.createOscillator(); o.frequency.setValueAtTime(90, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.35); o.connect(env(0.8, 0.005, 0.6)); o.start(); o.stop(ctx.currentTime + 0.8); },
    step() { if (!ready()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise(0.2); f.type = 'lowpass'; f.frequency.value = 420; s.connect(f).connect(env(0.35, 0.004, 0.12)); s.start(); },
    chime() { if (!ready()) return; [659.3, 523.3].forEach((f, i) => setTimeout(() => { if (!ctx) return; const o = ctx.createOscillator(); o.frequency.value = f * 0.985; o.connect(env(0.12, 0.01, 1.1)); o.start(); o.stop(ctx.currentTime + 1.3); }, i * 420)); },
    scratch() { if (!ready()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime; s.buffer = noise(0.7); f.type = 'bandpass'; f.Q.value = 14; f.frequency.setValueAtTime(2600, t); f.frequency.linearRampToValueAtTime(4300, t + 0.5); s.connect(f).connect(env(0.35, 0.02, 0.6)); s.start(); },
    squelch(w = 1) { if (!ready()) return; const n = 3 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) setTimeout(() => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime, d = 0.09 + Math.random() * 0.16; s.buffer = noise(0.4); f.type = 'bandpass'; f.Q.value = 5 + w * 3; f.frequency.setValueAtTime(260 + Math.random() * 300, t); f.frequency.exponentialRampToValueAtTime(900 + Math.random() * 1300, t + d); s.connect(f).connect(env(0.9, 0.012, d)); s.start(); const o = ctx.createOscillator(); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70 + Math.random() * 60, t + d); o.connect(env(0.35, 0.01, d)); o.start(); o.stop(t + 0.5); }, i * (90 + Math.random() * 130)); },
    crunch() { if (!ready()) return; for (let i = 0; i < 7; i++) setTimeout(() => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise(0.08); f.type = 'highpass'; f.frequency.value = 900 + Math.random() * 1800; s.connect(f).connect(env(0.5, 0.001, 0.03 + Math.random() * 0.05)); s.start(); }, i * 34 + Math.random() * 40); },
    chew() { [0, 430, 900, 1320].forEach((d, i) => setTimeout(() => { dry.squelch(0.6); if (i % 2) dry.crunch(); }, d)); },
    snip() { if (!ready()) return; [0, 95].forEach(d => setTimeout(() => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(3600, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(1700, ctx.currentTime + 0.05); o.connect(env(0.14, 0.001, 0.06)); o.start(); o.stop(ctx.currentTime + 0.1); }, d)); setTimeout(api.squelch, 150); },
    staple() { if (!ready()) return; api.thud(); dry.crunch(); setTimeout(() => dry.squelch(0.3), 90); },
    tear() { if (!ready()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime, g = ctx.createGain(); s.buffer = noise(1.1); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(3400, t + 0.9); g.gain.setValueAtTime(0, t); for (let i = 0; i < 26; i++) g.gain.linearRampToValueAtTime(i % 2 ? 0.15 : 0.75, t + i * 0.036); g.gain.linearRampToValueAtTime(0, t + 1); s.connect(f).connect(g).connect(master); s.start(); },
    flies(sec = 5) { if (!ready()) return; [168, 181, 203].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), t = ctx.currentTime; o.type = 'sawtooth'; o.frequency.value = f; g.gain.setValueAtTime(0, t); for (let k = 1; k <= sec * 3; k++) { g.gain.linearRampToValueAtTime(Math.random() * 0.26, t + k / 3); o.frequency.linearRampToValueAtTime(f + Math.random() * 50 - 20, t + k / 3); if (p.pan) p.pan.linearRampToValueAtTime(Math.random() * 2 - 1, t + k / 3); } g.gain.linearRampToValueAtTime(0, t + sec + 0.3); o.connect(g).connect(p).connect(master); o.start(t + i * 0.2); o.stop(t + sec + 0.5); }); },
    breath() { if (!ready()) return; [0, 1050].forEach((d, i) => setTimeout(() => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); s.buffer = noise(1.2); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(i ? 1500 : 800, ctx.currentTime); f.frequency.linearRampToValueAtTime(i ? 600 : 1700, ctx.currentTime + 0.8); if (p.pan) p.pan.value = Math.random() < 0.5 ? -1 : 1; const e = env(2.6, 0.35, 0.6); s.connect(f).connect(p).connect(e); s.start(); }, d)); },
    retch() { if (!ready()) return; const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), t = ctx.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(120, t); o.frequency.linearRampToValueAtTime(74, t + 0.25); o.frequency.linearRampToValueAtTime(150, t + 0.5); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 3; o.connect(f).connect(env(0.7, 0.05, 0.55)); o.start(); o.stop(t + 0.8); setTimeout(() => api.squelch(2), 420); setTimeout(() => api.squelch(2), 700); },
    scream() { if (!ready()) return; const t = ctx.currentTime, e = env(1, 0.006, 1.25), sh = ctx.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 7); } sh.curve = c; const mix = ctx.createGain(); mix.gain.value = 0.5; [900, 1420, 2900].forEach(f => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5; mix.connect(b).connect(sh); }); sh.connect(e); [410, 433, 618].forEach(f => { const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.12); o.frequency.linearRampToValueAtTime(f * 0.6, t + 1.2); l.frequency.value = 31 + Math.random() * 12; lg.gain.value = 60; l.connect(lg).connect(o.frequency); o.connect(mix); o.start(); l.start(); o.stop(t + 1.4); l.stop(t + 1.4); }); const s = ctx.createBufferSource(); s.buffer = noise(1); s.connect(mix); s.start(); api.thud(); setTimeout(api.thud, 70); },
    cicada() { if (!ready()) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = earBuffer = earBuffer || toBuffer(inEar(ctx.sampleRate)); g.gain.value = 1.5; s.connect(g).connect(master); s.start(); if (real.cicada_near) { const r = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), t = ctx.currentTime, from = Math.random() < 0.5 ? -1 : 1; r.buffer = real.cicada_near; r.playbackRate.setValueAtTime(1, t + 3.1); r.playbackRate.exponentialRampToValueAtTime(0.16, t + 5.4); v.gain.setValueAtTime(0.02, t); v.gain.linearRampToValueAtTime(0.75, t + 2.4); v.gain.setValueAtTime(0.75, t + 4.6); v.gain.linearRampToValueAtTime(0, t + 5.45); if (p.pan) { p.pan.setValueAtTime(from, t); p.pan.linearRampToValueAtTime(-from, t + 3.4); } r.connect(v).connect(p).connect(master); r.start(); r.stop(t + 5.5); } setTimeout(() => { api.crunch(); api.squelch(3); }, 5450); setTimeout(() => api.squelch(2), 5900); },
    ring() { if (!ready()) return; for (let i = 0; i < 24; i++) setTimeout(() => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = i % 2 ? 960 : 770; o.connect(env(0.12, 0.002, 0.05)); o.start(); o.stop(ctx.currentTime + 0.09); }, i * 50); },
    knock() { if (!ready()) return; const side = Math.random() < 0.5 ? -0.9 : 0.9; [0, 260, 540].forEach(d => setTimeout(() => { const o = ctx.createOscillator(), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), t = ctx.currentTime; if (p.pan) p.pan.value = side; o.frequency.setValueAtTime(172, t); o.frequency.exponentialRampToValueAtTime(88, t + 0.07); s.buffer = noise(0.05); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 2; const e = env(1, 0.002, 0.13); o.connect(p); s.connect(f).connect(p); p.connect(e); o.start(); s.start(); o.stop(t + 0.2); }, d)); },
    hiss(sec = 5) { if (!ready()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = noise(sec); f.type = 'highpass'; f.frequency.value = 1400; g.gain.setValueAtTime(0.02, t); g.gain.linearRampToValueAtTime(0.3, t + sec * 0.8); g.gain.linearRampToValueAtTime(0, t + sec); s.connect(f).connect(g).connect(master); s.start(); },
    note(f, d = 0.7, v = 0.16, bend = 0) { if (!ready()) return; [1, 2.01, 5.4].forEach((k, i) => { const o = ctx.createOscillator(), t = ctx.currentTime; o.frequency.setValueAtTime(f * k, t); if (bend) o.frequency.linearRampToValueAtTime(f * k * (1 + bend), t + d); o.connect(env(v / (1 + i * 2.6), 0.003, d / (1 + i))); o.start(); o.stop(t + d + 0.1); }); },
    tooth(v = 0.5) { if (!ready()) return; const t = ctx.currentTime; [2300 + Math.random() * 900, 4100 + Math.random() * 1200].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.03); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((i ? 0.05 : 0.11) * v + 0.01, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045); o.connect(g).connect(master); o.start(t); o.stop(t + 0.06); }); },
    key() { if (!ready()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise(0.03); f.type = 'bandpass'; f.frequency.value = 1700 + Math.random() * 900; f.Q.value = 1.5; s.connect(f).connect(env(0.95, 0.001, 0.03)); s.start(); },
    drag() { if (!ready()) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = noise(1.7); f.type = 'lowpass'; f.frequency.setValueAtTime(240, t); f.frequency.linearRampToValueAtTime(620, t + 1.4); g.gain.setValueAtTime(0, t); for (let i = 1; i < 18; i++) g.gain.linearRampToValueAtTime(0.25 + Math.random() * 0.6, t + i * 0.09); g.gain.linearRampToValueAtTime(0, t + 1.65); s.connect(f).connect(g).connect(master); s.start(); },
    dip(ms, fade = 0.25) { if (!ctx || !low) return; const my = ++dips, t = ctx.currentTime; low.gain.cancelScheduledValues(t); low.gain.setTargetAtTime(0.0001, t, fade); setTimeout(() => { if (my !== dips) return; low.gain.cancelScheduledValues(ctx.currentTime); low.gain.setTargetAtTime(level('bed') ** 1.6 * 1.25, ctx.currentTime, 0.9); }, ms); },
    ping() { if (!ready()) return; [1318, 1760].forEach((f, i) => setTimeout(() => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(env(0.22, 0.004, 0.35)); o.start(); o.stop(ctx.currentTime + 0.5); }, i * 110)); },
    sting() { if (!ready()) return; [311, 329.6, 466.2, 987, 1046].forEach(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.linearRampToValueAtTime(-240, ctx.currentTime + 1.4); o.connect(env(0.13, 0.008, 1.5)); o.start(); o.stop(ctx.currentTime + 1.7); }); api.thud(); },
    heartbeat(ms) { clearInterval(beat); beat = null; if (!ms || !ready()) return; const go = () => { api.thud(); setTimeout(api.thud, 190); }; go(); beat = setInterval(go, ms); }
  };
  if (HERE && typeof document !== 'undefined') { const s = document.createElement('script'); s.src = new URL('wet.js?v=2', HERE).href; s.async = true; document.head.appendChild(s); }
  const jars = new Map(), live = [];
  const FEEL = { squelch: 'b', gut: 'a', crunch: 'b', chew: 'ab', tear: 'b', snip: 'b', staple: 'a', stitch: 'b', retch: 'b', breath: 'b', drag: 'b' };
  function jar(name, w) { const k = `${name}${w || ''}`, l = jars.get(k) || []; jars.set(k, l); return l; }
  function brew(name, w) { const l = jar(name, w); if (l.length >= 4) return l[Math.floor(Math.random() * 4)]; const d = window.W13Wet.render(name, ctx.sampleRate, (FEEL[name] || 'a')[l.length % (FEEL[name] || 'a').length], w), b = ctx.createBuffer(1, d.length, ctx.sampleRate); b.getChannelData(0).set(d); l.push(b); return b; }
  function warm() { if (warm.on || !window.W13Wet || !ctx) return; warm.on = true; const q = [['squelch', 1], ['squelch', 2], ['breath'], ['squelch', 3], ['crunch'], ['tear'], ['gut']], go = () => { const x = q.shift(); if (!x) return; try { if (!jar(...x).length) brew(...x); } catch { } setTimeout(go, 160); }; setTimeout(go, 900); }
  function wet(name, w, vol = 1, side = 0) {
    if (!ready() || !window.W13Wet) return false; warm();
    try {
      while (live.length > 5) { const x = live.shift(); x.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); x.s.stop(ctx.currentTime + 0.2); }
      const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); s.buffer = brew(name, w); s.playbackRate.value = 0.93 + Math.random() * 0.14; g.gain.value = vol; if (p.pan) p.pan.value = side || (Math.random() - 0.5) * 0.3; s.connect(g).connect(p).connect(master); s.start(); const x = { s, g }; live.push(x); s.onended = () => { const i = live.indexOf(x); if (i >= 0) live.splice(i, 1); }; return true;
    } catch { return false; }
  }
  // 錄好的聲音。還沒載入就用原本合成的
  function tape(name, vol = 1, from = 0) { if (!ready() || !real[name]) return false; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = real[name]; s.playbackRate.value = 0.96 + Math.random() * 0.08; g.gain.value = vol; s.connect(g).connect(master); s.start(0, from); return true; }
  const dry = {}; ['squelch', 'crunch', 'chew', 'tear', 'snip', 'staple', 'retch', 'breath', 'thud', 'drag'].forEach(n => { dry[n] = api[n]; });
  // 會一直在的那種：回傳 { to, stop }
  function hold(name, vol = 1, a = 0, b = 0, rate = 1) { if (!ready() || !real[name]) return null; const s = ctx.createBufferSource(), g = ctx.createGain(), z = edge(real[name]); s.buffer = real[name]; s.loop = true; s.loopStart = z + a; s.loopEnd = Math.min(real[name].duration, b ? z + b : real[name].duration - 0.05); s.playbackRate.value = rate; g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.6); s.connect(g).connect(master); s.start(0, z + a); let off = false; return { to(v, r) { if (off) return; const t = ctx.currentTime; g.gain.setTargetAtTime(v, t, 0.5); if (r) s.playbackRate.setTargetAtTime(r, t, 0.8); }, stop(ms = 300) { if (off) return; off = true; g.gain.setTargetAtTime(0, ctx.currentTime, ms / 3000); setTimeout(() => { try { s.stop(); } catch { } }, ms * 2 + 80); } }; }
  const lastOf = {}, lastAt = {};
  function pick(name, vol = 1, o = {}) {
    if (!ready()) return false; const all = { ...SETS, ...GAME }[name] || 0, l = []; for (let i = 1; i <= all; i++) if (real[`${name}_${i}`]) l.push(i); if (!l.length) return false;
    const t = ctx.currentTime; if (o.gap && t - (lastAt[name] || -9) < o.gap) return true; lastAt[name] = t;
    const c = l.filter(i => i !== lastOf[name]), i = c.length ? c[Math.floor(Math.random() * c.length)] : l[0]; lastOf[name] = i;
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); s.buffer = real[`${name}_${i}`]; s.playbackRate.value = (o.rate || 1) * (0.95 + Math.random() * 0.1); g.gain.value = vol; if (o.sec) { g.gain.setValueAtTime(vol, t + o.sec * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + o.sec); } if (p.pan) p.pan.value = o.pan ?? (Math.random() - 0.5) * 0.24;
    s.connect(g).connect(p).connect(master); s.start(); if (o.sec) s.stop(t + o.sec + 0.02); return true;
  }
  const oldScratch = api.scratch, oldStep = api.step, oldKnock = api.knock, oldRing = api.ring, oldTooth = api.tooth, oldChime = api.chime;
  const oldCry = api.scream, oldPing = api.ping; let cried = '';
  Object.assign(api, {
    hold, scream() { const l = ['a', 'b', 'c', 'd'].filter(k => k !== cried && real['cry_' + k]); if (!l.length) return oldCry(); cried = l[Math.floor(Math.random() * l.length)]; tape('cry_' + cried, 0.95); api.thud(); },
    held(from = 0) { if (!tape('held', 0.62, from)) api.breath(); }, bare(from = 0) { if (!tape('bare', 1.0, from)) { api.step(); setTimeout(api.step, 700); } }, tube() { if (!tape('tube', 1.2)) api.hiss(2); }, queue() { if (!tape('queue', 0.42)) oldPing(); }, stamp() { if (!tape('stamp', 1.1)) { api.staple(); api.thud(); } }, murmur(sec = 4, vol = 0.9) { const h = hold('murmur', vol); if (h) setTimeout(() => h.stop(900), sec * 1000); return h; },
    squelch(w = 1) { const k = !(w >= 0) ? 1 : w < 0.65 ? 0.5 : w < 1.5 ? 1 : w < 2.5 ? 2 : 3; const own = pick('sponge', 0.85 + 0.45 * k, { rate: 1.12 - 0.13 * k, gap: 0.05 }); if (!wet('squelch', k, (0.8 + 0.42 * k) * (own ? 1 : 1.3)) && !own) dry.squelch(w); },
    eggs() { if (!tape('eggs', 1.0)) api.squelch(2); }, gulp() { if (!tape('gulp', 1.5)) api.squelch(1.2); }, nail(snap) { if (!tape('nail', 1.2, snap ? 0.95 : 0)) { api.scratch(); if (snap) api.crunch(); } },
    wall() { if (!tape('wall', 1.1)) api.scratch(); }, syrup() { if (!tape('syrup', 1.1)) api.squelch(3); }, swarm() { if (!tape('swarm', 1.3)) api.squelch(2); }, fly() { if (!tape('fly', 1.2)) api.flies(2); }, apple() { if (!tape('apple', 1.3)) api.chew(); }, towel() { if (!tape('towel', 1)) api.hiss(3); },
    gut() { if (!wet('gut')) dry.squelch(2); }, stitch() { if (!pick('sew', 1.1, { gap: 0.05 }) && !wet('stitch')) dry.snip(); },
    chew() { const l = jar('chew'); if (window.W13Wet && ready() && l.length < 2) { try { brew('chew'); } catch { } } if (!wet('chew', undefined, 1.8)) dry.chew(); }, staple() { if (!wet('staple')) dry.staple(); }, drag() { const own = pick('sack', 2.4, { sec: 1.6, gap: 0.3 }); if (!wet('drag', undefined, own ? 0.7 : 1) && !own) dry.drag(); },
    crunch() { const own = pick('snap', 1.4, { rate: 0.9, gap: 0.06 }); if (!wet('crunch', undefined, own ? 0.7 : 1) && !own) dry.crunch(); },
    pry(v = 0.9) { if (!pick('pry', v * 1.3, { gap: 0.09 })) api.squelch(1.4); }, barb() { if (!pick('barb', 1, { gap: 0.08, pan: 0 })) api.tear(); }, split() { if (pick('split', 1, { gap: 0.2, pan: 0 })) api.thud(); else { api.tear(); api.squelch(3); } }, joint() { if (!pick('joint', 1.6, { gap: 0.15 })) api.crunch(); }, eye(v = 0.9) { if (!pick('eye', v * 1.5, { gap: 0.18 })) api.squelch(1); }, grubs(vol = 0.6) { return hold('grubs', vol, 0, 10); }, tear() { const own = pick('strip', 1.1, { rate: 0.92, gap: 0.08 }); if (!wet('tear', undefined, own ? 0.95 : 1) && !own) dry.tear(); }, snip() { const own = pick('scissors', 1.8, { gap: 0.05 }); if (!wet('snip', undefined, own ? 0.6 : 1) && !own) dry.snip(); }, retch() { if (!wet('retch')) dry.retch(); },
    clack(v = 1) { if (!pick('clack', v, { gap: 0.05, pan: 0 })) api.tap(); }, shutter() { if (!tape('shutter', 1.1)) api.clack(); }, squeak(v = 0.7) { if (!pick('squeak', v, { gap: 0.22 })) oldScratch(); }, rub(v = 1.3, slow) { if (!pick('rub', v, { gap: 0.25, rate: slow ? 0.6 : 1 })) api.hiss(0.6); }, scratch() { if (!pick('pen', 1.2, { gap: 0.07 })) oldScratch(); }, chalk() { if (!pick('chalk', 1.5, { gap: 0.05 })) oldScratch(); }, glitch() { api.hiss(0.22); api.clack(0.5); },
    ride(sec = 5) { const h = hold('hall', 1.6, 0, 0, 0.5); if (!h) { api.hiss(sec); return; } setTimeout(() => h.stop(400), sec * 1000); },
    thud() { pick('sandbag', 0.8, { rate: 0.88, gap: 0.05, pan: 0 }); dry.thud(); }, step() { if (!pick('shoe', 1.6)) oldStep(); }, tap() { if (!pick('sandbag', 0.27, { rate: 1.5, pan: 0 })) oldStep(); }, bunk(v = 0.7) { if (!pick('bunk', v * 1.5, { gap: 0.12, pan: 0 })) oldStep(); }, knock() { if (!pick('door', 1.5, { pan: Math.random() < 0.5 ? -0.7 : 0.7 })) oldKnock(); },
    ring() { tape('buzz', 0.85); oldRing(); }, tooth(v = 0.5) { if (!pick('bead', 0.8 + 2.4 * Math.min(1, v), { gap: 0.03 })) oldTooth(v); }, gasp() { if (!pick('gasp', 0.95, { pan: 0 })) api.breath(); }, shard() { if (!pick('shard', 1.5)) api.crunch(); }, drop(v = 0.6) { pick('drop', v * 1.2, { gap: 0.2 }); }, tv() { if (!tape('tv', 1.6)) api.snip(); }, lift(from = 0) { if (!tape('lift', 1, from)) setTimeout(oldChime, 420); },
    heartbeat(ms) { clearInterval(beat); beat = null; if (!ms || !ready()) return; const go = () => { if (pick('beat', 1.15, { rate: ms < 500 ? 1.25 : 1, pan: 0 })) return; dry.thud(); setTimeout(dry.thud, 190); }; go(); beat = setInterval(go, ms); },
    breath() { if (!wet('breath', undefined, 1.15, Math.random() < 0.5 ? -0.92 : 0.92)) dry.breath(); }
  });
  document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
  window.W13Sound = api;
})();
