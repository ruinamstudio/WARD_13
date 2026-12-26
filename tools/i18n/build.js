// node tools/i18n/build.js <輸出夾>
// 中文原稿 → 五份網站。日文放在最外層，其他語言各一個資料夾。
const { ROOT, HAN, htmlFiles, jsFiles, cssFiles, js, html, css, fs, path } = require('./core'), crypto = require('crypto');
const out = path.resolve(process.argv[2] || '_site'), LANGS = { ja: '', zh: 'zh', 'zh-Hans': 'zh-hans', en: 'en', ko: 'ko' }, HTML = { ja: 'ja', zh: 'zh-Hant', 'zh-Hans': 'zh-Hans', en: 'en', ko: 'ko' };
const TOP = ['index.html', '404.html', 'style.css', 'story.js', 'script.js', 'narrative.js', 'robots.txt'], DIRS = ['arg', 'assets'], read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const FONT = {
  ja: [['"Noto Serif TC"', '"Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho"'], ['"Noto Serif CJK TC", |"Songti TC", |"Source Han Serif TC", |"PMingLiU", ?|"PingFang TC", ?|"Microsoft JhengHei", ?', ''], ['"Noto Sans TC"', '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo']],
  'zh-Hans': [['"Noto Sans JP", "Yu Gothic Medium", "Yu Gothic", "Hiragino Kaku Gothic ProN", ', ''], ['"Yu Mincho", "Hiragino Mincho ProN"', '"Noto Serif SC", "Songti SC"'], ['"Noto Serif TC"', '"Noto Serif SC", "Songti SC", "Microsoft YaHei"'], ['"Noto Serif CJK TC"', '"Noto Serif CJK SC"'], ['"Songti TC", |"Source Han Serif TC", |"PMingLiU", ?', ''], ['"PingFang TC"', '"PingFang SC"'], ['"Microsoft JhengHei"', '"Microsoft YaHei"'], ['"Noto Sans TC"', '"Noto Sans SC"'], ['"Yu Mincho", ', '']],
  ko: [['"Noto Serif TC"', '"Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, "Malgun Gothic"'], ['"Noto Serif CJK TC", |"Songti TC", |"Source Han Serif TC", |"PMingLiU", ?|"PingFang TC", ?|"Microsoft JhengHei", ?', ''], ['"Noto Sans TC"', '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic"'], ['"Yu Mincho"', '"Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, "Malgun Gothic"'], ['"MS Gothic"', '"Malgun Gothic"']],
  en: [['"Noto Serif TC"', 'Georgia, "Noto Serif", "Times New Roman", "Noto Serif TC"'], ['"Yu Mincho"', 'Georgia, "Yu Mincho"'], ['"Noto Sans TC"', '"Helvetica Neue", Arial, "Noto Sans TC"']]
};
const font = (s, l) => (FONT[l] || []).reduce((t, [a, b]) => t.replace(new RegExp(a, 'g'), b), s);
const all = [...htmlFiles(), ...jsFiles(), ...cssFiles()], build = crypto.createHash('sha1').update([...all, 'arg/scripts/lang.js', 'arg/data/arg-content.js'].map(read).join('')).update(Object.keys(LANGS).map(l => l === 'zh' ? '' : read(`tools/i18n/src/${l}.json`)).join('')).digest('hex').slice(0, 8);
// 檔名後面的版本一律用內容算，不用再手動改
const stamp = s => s.replace(/(["'(][^"'()\s]*?\.(?:js|css))(?:\?v=[\w-]+)?(?=["')])/g, (m, f) => /^.https?:/.test(f) ? m : `${f}?v=${build}`);
fs.rmSync(out, { recursive: true, force: true }); let bad = 0;
for (const [lang, dir] of Object.entries(LANGS)) {
  const to = path.join(out, dir), dict = lang === 'zh' ? null : JSON.parse(read(`tools/i18n/src/${lang}.json`)), miss = new Set(), put = (f, s) => { fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true }); fs.writeFileSync(path.join(to, f), s); };
  TOP.forEach(f => fs.cpSync(path.join(ROOT, f), path.join(to, f))); DIRS.forEach(d => fs.cpSync(path.join(ROOT, d), path.join(to, d), { recursive: true }));
  // 圖只放一份在最外層，其他語言回去拿
  const share = s => dir ? s.replace(/assets\/(portraits|cg)\//g, '../assets/$1/') : s; if (dir) ['portraits', 'cg'].forEach(d => fs.rmSync(path.join(to, 'assets', d), { recursive: true, force: true }));
  let where = ''; const fn = s => { if (!dict) return undefined; if (dict[s] === undefined) miss.add(`${where}｜${s}`); return dict[s]; }, rx = r => { const v = fn(`REGEX ${r}`); return v ? v.replace(/^REGEX /, '') : r; };
  for (const f of all) {
    where = f; let s = read(f); const own = f.endsWith('investigation-content.js');
    if (f.endsWith('.js')) { if (!own) s = js(s, fn, rx, lang); if (f.endsWith('proof.js')) s = font(s, lang); try { require('acorn').parse(s, { ecmaVersion: 'latest' }); } catch (e) { bad += 1; console.log('壞掉', lang, f, e.message); } }
    else if (f.endsWith('.css')) s = font(css(s, fn), lang);
    else {
      s = font(html(s, fn, rx, lang), lang).replace(/<html\b[^>]*>/, m => `${m.replace(/\slang="[^"]*"/, '').slice(0, -1)} lang="${HTML[lang]}">`); const set = `<script>window.W13_LANG=${JSON.stringify(lang)};window.W13_LANG_DIR=${JSON.stringify(dir && `${dir}/`)}</script>`;
      const at = f === '404.html' ? set : `${set}<script src="${f === 'index.html' ? 'arg/' : ''}scripts/lang.js"></script>`; s = /<base\b[^>]*>/.test(s) ? s.replace(/<base\b[^>]*>/, m => m + at) : s.replace(/<meta charset="[^"]*"\s*\/?>/i, m => m + at);
    }
    put(f, stamp(share(s)));
  }
  // 「真華美啊」不管哪一種語言，都是同一張圖
  if (lang !== 'zh') {
    const load = f => { const w = {}; if (fs.existsSync(f)) new Function('window', fs.readFileSync(f, 'utf8'))(w); return w.W13_SCRAWL || {}; }, own = load(path.join(ROOT, 'arg/data/scrawl-map.js')), pic = own['真華美啊'];
    fs.readdirSync(path.join(to, 'assets/scrawl')).forEach(f => { if (f !== pic[0]) fs.rmSync(path.join(to, 'assets/scrawl', f)); });
    const img = path.join(ROOT, `tools/i18n/img/${lang}`); if (fs.existsSync(img)) fs.cpSync(img, to, { recursive: true });
    fs.cpSync(path.join(ROOT, 'assets/scrawl', pic[0]), path.join(to, 'assets/scrawl', pic[0])); put('arg/data/scrawl-map.js', `window.W13_SCRAWL=${JSON.stringify({ ...load(path.join(ROOT, `tools/i18n/scrawl/${lang}.js`)), '真華美啊': pic })};`);
  }
  // 黑板的字，每種語言各畫一份
  if (lang !== 'zh') { const f = path.join(ROOT, `tools/i18n/board/${lang}.js`), pics = path.join(ROOT, `tools/i18n/img/${lang}/assets/board`), dst = path.join(to, 'assets/board'); fs.rmSync(dst, { recursive: true, force: true }); if (fs.existsSync(f)) { fs.cpSync(pics, dst, { recursive: true }); put('arg/data/board-map.js', fs.readFileSync(f, 'utf8')); } }
  const priv = path.join(ROOT, lang === 'zh' ? 'PRIVACY.md' : `tools/i18n/privacy/${lang}.md`); if (fs.existsSync(priv)) fs.cpSync(priv, path.join(to, 'PRIVACY.md'));
  console.log(lang.padEnd(8), '缺', miss.size); [...miss].slice(0, 40).forEach(m => console.log("   ", m)); // 還沒翻的句子先顯示中文，不擋上線
}
console.log('版本', build); process.exit(bad ? 1 : 0);
