(function () {
  'use strict';
  let real = null; try { real = window.localStorage; real.getItem(''); } catch { real = null; }
  const mem = new Map(), base = {
    get: k => { try { return real ? real.getItem(k) : mem.has(k) ? mem.get(k) : null; } catch { return mem.has(k) ? mem.get(k) : null; } },
    set: (k, v) => { if (real) real.setItem(k, v); else mem.set(k, v); },
    del: k => { if (real) real.removeItem(k); else mem.delete(k); },
    keys: () => real ? Object.keys(real) : [...mem.keys()]
  };
  const ROUTE = 'w13c_route', route = base.get(ROUTE) === 'full' ? 'full' : 'short', P = `w13c_${route}_`;
  const keys = () => base.keys().filter(k => k.startsWith(P)).map(k => k.slice(P.length));
  const api = { getItem: k => base.get(P + k), setItem: (k, v) => base.set(P + k, String(v)), removeItem: k => base.del(P + k), clear: () => keys().forEach(k => base.del(P + k)), key: i => keys()[i] ?? null };
  const box = new Proxy({}, {
    get: (t, k) => typeof k !== 'string' ? undefined : Object.hasOwn(api, k) ? api[k] : k === 'length' ? keys().length : api.getItem(k) ?? undefined,
    set: (t, k, v) => { api.setItem(k, v); return true; }, deleteProperty: (t, k) => { api.removeItem(k); return true; },
    has: (t, k) => Object.hasOwn(api, k) || api.getItem(k) !== null, ownKeys: keys,
    getOwnPropertyDescriptor: (t, k) => { const v = typeof k === 'string' ? api.getItem(k) : null; return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; }
  });
  try { Object.defineProperty(window, 'localStorage', { configurable: true, value: box }); } catch { }
  const pick = r => { try { base.set(ROUTE, r); base.set(`w13c_${r}_ok`, '1'); } catch { } };
  window.W13Contest = { route, short: route === 'short', pick, agreed: () => base.get(ROUTE) !== null && api.getItem('ok') === '1' };
  const first = (k, v) => { try { if (api.getItem(k) === null) api.setItem(k, v); } catch { } };
  first('ward13_streamer', '1'); first('ward13_veil_1', '1'); first('ward13_veil_2', '0'); first('ward13_veil_3', '1'); first('ward13_soft', '1'); first('ward13_chat', '1');
  const st = document.createElement('style'); st.textContent = '[data-lang-row],.locale-picker,.setting-item:has(#lang-select),#support-door-panel,.patient-note{display:none!important}'; document.head.append(st);
  if (!window.W13Contest.agreed() && !/welcome\.html$/.test(location.pathname)) { window.W13Moved = true; location.replace(new URL('welcome.html', new URL(document.currentScript.dataset.root, location.href)).href); }
})();
