(function () {
  'use strict';
  const $ = id => document.getElementById(id), out = $('btn-export'), into = $('btn-import'), file = $('import-file'), note = $('save-file-note'); if (!out || !into || !file) return;
  const MINE = /^ward13_[\w-]{1,60}$/, HERE = new Set(['ward13_lang', 'ward13_lang_pick']), say = t => { note.textContent = t; };
  const keys = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(k => MINE.test(k) && !HERE.has(k));
  out.onclick = async () => {
    const data = Object.fromEntries(keys().sort().map(k => [k, localStorage.getItem(k)])), d = new Date(), two = n => String(n).padStart(2, '0'), name = `WARD_13_${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}.json`;
    if (!data.ward13_save && !data.ward13_save_slots && !data.ward13_endings) { say('還沒有東西可以備份。先玩一下再回來。'); return; }
    const blob = new Blob([JSON.stringify({ game: 'WARD_13', v: 1, at: d.toISOString(), data })], { type: 'application/json' });
    if (matchMedia('(hover: none)').matches && navigator.canShare) { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); say('備份好了。'); return; } catch (e) { if (e.name === 'AbortError') return; } } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); say(`備份好了：${name}`);
  };
  // 別人給的檔案也可能被改過：標籤只留作品自己會用的那幾種
  const TAG = /^<\/?(?:span|p|b|i|em|strong|small|u|s|br)(?:\s+(?:class|role|tabindex|lang|data-[a-z-]+)=(?:'[^'<>]*'|"[^"<>]*"))*\s*\/?>$/, text = s => s.replace(/<[^<>]*>?/g, m => TAG.test(m) ? m : m.replace(/</g, '＜'));
  const clean = v => typeof v === 'string' ? text(v) : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [text(k), clean(x)])) : v, wash = s => { if (!/^[[{]/.test(s)) return text(s); try { return JSON.stringify(clean(JSON.parse(s))); } catch { return text(s); } };
  into.onclick = () => { file.value = ''; file.click(); };
  file.onchange = async () => {
    const f = file.files[0]; if (!f) return; let got = null; try { if (f.size < 6e6) got = JSON.parse((await f.text()).replace(/^\uFEFF/, '')); } catch { }
    const list = got?.game === 'WARD_13' && got.data && typeof got.data === 'object' ? Object.entries(got.data).filter(([k, v]) => MINE.test(k) && !HERE.has(k) && typeof v === 'string') : []; if (!list.length) { say('這個檔案不是這裡的備份，或是壞掉了。現在的進度沒有動。'); return; }
    if (!confirm('要把備份放回來嗎？\n這個瀏覽器現在的進度會被蓋掉。')) return;
    const old = keys().map(k => [k, localStorage.getItem(k)]), wipe = () => keys().forEach(k => localStorage.removeItem(k));
    try { wipe(); list.forEach(([k, v]) => localStorage.setItem(k, wash(v))); } catch { wipe(); old.forEach(([k, v]) => localStorage.setItem(k, v)); say('放不進去，瀏覽器的空間不夠。現在的進度沒有動。'); return; }
    sessionStorage.removeItem('ward13_return_from_404'); alert('放回來了。'); location.reload();
  };
})();
