// 中文原稿是唯一來源。這裡把字抽出來，翻好以後再放回去。
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk');
const ROOT = path.resolve(__dirname, '../..'), CJK = /[\u3400-\u9fff\u3040-\u30ff\u3105-\u312f\uff01-\uff5e\u3001-\u301f…]/, HAN = /[\u3400-\u9fff\u3040-\u30ff]/;
const INLINE = new Set(['br', 'span', 'b', 'i', 'em', 'strong', 's', 'u', 'small', 'del', 'mark', 'ruby', 'rt', 'q', 'sup', 'sub', 'a']);
const PH = /⟦(\d+)⟧/g, TAG = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^<>]*?>/g;
// 不翻的檔案：本來就有五種語言、或是給字跡圖片用的對照表
const SKIP = new Set(['arg/data/arg-content.js', 'arg/data/scrawl-map.js', 'arg/data/board-map.js', 'arg/data/arg-manifest.js', 'arg/scripts/lang.js']);
const jsFiles = () => ['story.js', 'script.js', ...['arg/data', 'arg/scripts'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).sort().map(f => `${d}/${f}`))].filter(f => !SKIP.has(f));
const htmlFiles = () => ['index.html', '404.html', ...fs.readdirSync(path.join(ROOT, 'arg')).filter(f => f.endsWith('.html')).map(f => `arg/${f}`), 'arg/old/ward-13-observation/index.html'];

// 一段有標籤的文字 → 一句一句。fn 收到乾淨的句子，回傳翻好的
function segment(text, fn) {
  const out = []; let run = '', last = 0; const attrs = tag => tag.replace(/\b(alt|title|aria-label|placeholder|content|value|data-label|data-text|data-heard|data-a|label)=("|')((?:(?!\2)[\s\S])*)\2/g, (m, k, q, v) => HAN.test(v) ? `${k}=${q}${line(v, fn)}${q}` : m);
  const flush = () => { if (run) out.push(HAN.test(run) ? paras(run, fn) : run); run = ''; };
  for (const m of text.matchAll(TAG)) {
    run += text.slice(last, m.index); last = m.index + m[0].length;
    if (m[0].startsWith('<!--')) { flush(); out.push(HAN.test(m[0]) ? `<!--${paras(m[0].slice(4, -3), fn)}-->` : m[0]); continue; }
    const name = m[0].match(/^<\/?([a-zA-Z0-9]+)/)[1].toLowerCase(); if (INLINE.has(name)) run += attrs(m[0]); else { flush(); out.push(attrs(m[0])); }
  }
  run += text.slice(last); flush(); return out.join('');
}
const paras = (t, fn) => t.split(/(\n[ \t]*\n\s*)/).map(p => HAN.test(p) ? line(p, fn) : p).join('');
// 兩邊的空白和標籤不給翻譯看到；中間的標籤縮寫成 <1>
function line(t, fn) {
  let head = '', tail = '', m; const lead = /^(\s+|<\/?[a-zA-Z][^<>]*?>)/, trail = /(\s+|<\/?[a-zA-Z][^<>]*?>)$/;
  while ((m = t.match(lead)) && t.length > m[0].length) { head += m[0]; t = t.slice(m[0].length); } while ((m = t.match(trail)) && t.length > m[0].length) { tail = m[0] + tail; t = t.slice(0, -m[0].length); }
  const tags = [], ph = []; let s = t.replace(/<\/?[a-zA-Z][^<>]*?>/g, x => { if (/^<br\s*\/?>$/i.test(x)) return '<br>'; tags.push(x); return `<${tags.length}>`; }); s = s.replace(PH, (x, n) => { ph.push(n); return `{${ph.length}}`; }).replace(/\n[ \t]*/g, '\\n');
  const r = fn(s); if (r === undefined) return head + t + tail;
  return head + r.replace(/\\n/g, '\n').replace(/\{(\d+)\}/g, (x, n) => ph[n - 1] === undefined ? x : `⟦${ph[n - 1]}⟧`).replace(/<(\d+)>/g, (x, n) => tags[n - 1] ?? x) + tail;
}

// 句子裡只有標點、沒有字的時候（「${c}。」），標點也要換成那個語言的
const PUNCT = { en: { '「': '“', '」': '”', '『': '‘', '』': '’', '（': ' (', '）': ')', '：': ': ', '，': ', ', '。': '.', '、': ', ', '　': '\u2003', '！': '!', '？': '?', '｜': ' | ', '＿': '_' }, 'zh-Hans': { '「': '“', '」': '”', '『': '‘', '』': '’' } }; PUNCT.ko = PUNCT.en;
function js(src, fn, rx, lang) {
  const mark = t => PUNCT[lang] && t !== '｜' ? t.replace(/[「」『』（）：，。、　！？｜＿]/g, c => PUNCT[lang][c] ?? c).replace(/^ \(/, '(') : t;
  const ast = acorn.parse(src, { ecmaVersion: 'latest' }), skip = new Set();
  walk.full(ast, n => {  if (n.type === 'ImportDeclaration') skip.add(n.source); });
  const kids = n => { const r = []; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x?.type && r.push(x)); else if (v?.type) r.push(v); } return r.sort((a, b) => a.start - b.start); };
  const esc = (s, q) => q === '`' ? s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(new RegExp(q, 'g'), `\\${q}`);
  const emit = n => {
    // 名字以 L10N 開頭的變數，裡面已經自己分好語言
    if (n.type === 'VariableDeclarator' && /^L10N/.test(n.id.name || '')) return src.slice(n.start, n.end);
    if (n.type === 'Property' && !n.computed && !n.shorthand && n.key.type === 'Identifier' && HAN.test(n.key.name)) { const v = fn(n.key.name); return v === undefined || v === n.key.name ? src.slice(n.start, n.value.start) + emit(n.value) : `${JSON.stringify(v)}: ${emit(n.value)}`; }
    if (n.type === 'Literal' && n.regex) return HAN.test(n.raw) && rx ? rx(n.raw) : src.slice(n.start, n.end);
    if (n.type === 'Literal' && typeof n.value === 'string' && HAN.test(n.value) && !skip.has(n)) { const v = segment(n.value, fn), q = src[n.start]; return v === n.value ? src.slice(n.start, n.end) : q + esc(v, q) + q; }
    if (n.type === 'Literal' && typeof n.value === 'string' && mark(n.value) !== n.value && !HAN.test(n.value)) { const q = src[n.start]; return q + esc(mark(n.value), q) + q; }
    if (n.type === 'TemplateLiteral') { const raw = n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `⟦${i}⟧` : '')).join(''), ex = n.expressions.map(emit); if (!HAN.test(raw)) return '`' + n.quasis.map((q, i) => (i ? mark(`\u0000${q.value.raw}`).slice(1) : mark(q.value.raw)) + (i < ex.length ? '${' + ex[i] + '}' : '')).join('') + '`'; const v = segment(raw, fn); return '`' + v.split(/(⟦\d+⟧)/).map(p => { const m = p.match(/^⟦(\d+)⟧$/); return m ? '${' + ex[m[1]] + '}' : esc(p, '`'); }).join('') + '`'; }
    let out = '', at = n.start; for (const k of kids(n)) { if (k.start < at) continue; out += src.slice(at, k.start) + emit(k); at = k.end; } return out + src.slice(at, n.end);
  };
  return src.slice(0, 0) + emit({ ...ast, start: 0, end: src.length });
}
// 網頁：腳本另外處理，其他照句子
const html = (src, fn, rx, lang) => src.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/).map(p => { const m = p.match(/^(<script\b[^>]*>)([\s\S]*)(<\/script>)$/); if (m) return HAN.test(m[2]) ? m[1] + js(m[2], fn, rx, lang) + m[3] : p; return /^<style/.test(p) ? p : segment(p, fn); }).join('');
// 樣式表裡會顯示出來的字
const css = (src, fn) => src.replace(/content:(\s*)"([^"]*)"/g, (m, w, v) => HAN.test(v) ? `content:${w}"${line(v, fn)}"` : m);
const cssFiles = () => ['style.css', ...fs.readdirSync(path.join(ROOT, 'arg/styles')).filter(f => f.endsWith('.css')).map(f => `arg/styles/${f}`)];
module.exports = { css, cssFiles, ROOT, HAN, jsFiles, htmlFiles, js, html, segment, fs, path };
