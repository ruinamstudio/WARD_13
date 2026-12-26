// 把字條弄醜，輸出成透明 PNG。改了字條或選項文字後重跑一次：
//   node tools/make-scrawl.js 手寫字型.ttf
// 其他語言：先跑 tools/i18n/build.js，再拿建好的那一份來畫
//   node tools/make-scrawl.js 字型.ttf _site/en tools/i18n/img/en/assets/scrawl tools/i18n/scrawl/en.js
// 已經有圖的句子會保留原圖，只畫新的；用不到的圖會刪掉。想全部重畫，先清空圖檔資料夾。
// 字型只在這台電腦上用來畫圖，不會放進遊戲。
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const root = path.resolve(process.argv[3] || path.join(__dirname, '..')), font = process.argv[2], out = path.resolve(process.argv[4] || path.join(root, 'assets/scrawl')), mapTo = path.resolve(process.argv[5] || path.join(root, 'arg/data/scrawl-map.js'));
const story = new Function(fs.readFileSync(path.join(root, 'story.js'), 'utf8') + ';return story')(), js = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const pull = (name, a, b) => { const i = js.indexOf(`const ${name} = ${a}`); return new Function('return ' + js.slice(js.indexOf(a, i), js.indexOf('\n' + b + ';', i) + 1 + b.length))(); };
const lang = (fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/W13_LANG="([^"]+)/) || [])[1], dict = lang && lang !== 'zh' ? JSON.parse(fs.readFileSync(path.join(__dirname, `i18n/src/${lang}.json`), 'utf8')) : null, tr = t => dict ? dict[t] || '' : t;
const jobs = new Map(), add = (t, level, wide) => { t = t.replace(/<[^>]*>/g, ''); if (t.trim() && !jobs.has(t)) jobs.set(t, { level, wide }); };
pull('NOTES', '[', ']').filter(n => n[1][0] === '@').forEach((n, i) => { add(n[2], 0.28 + 0.14 * i); n[3].split('\n').forEach(l => add(l, 0.28 + 0.14 * i)); });
const slip = fs.readFileSync(path.join(root, '404.html'), 'utf8').match(/of (\[\['[^\n]*?\]\])\) \{/)[1]; new Function('return ' + slip)().filter(l => l[1]).forEach(([l, u]) => add(l.match(/^(?:.*?(?:：|: ?))(.*)$/)[1], u > 0.5 ? 0.5 : 0.4, true));
const flood = pull('THOUGHTS', '{', '}'); [...Object.values(flood)].forEach(s => [...s.lines, s.turn].forEach(t => add(t, 0.42, true))); add(tr('好想逃'), 0.42, true); add('真華美啊', 0.42, true); ['空木和歌', '選我', '不要看她', '沒有這個人', '秋葉蒔'].forEach(t => add(tr(t), 0.42, true));
Object.values(story).forEach(n => (n.choices || []).forEach(c => add(c.text, 0.42)));
const extra = fs.readFileSync(path.join(root, 'arg/scripts/aside.js'), 'utf8'); [...extra.matchAll(/\btext"?: (['"`])((?:\\.|(?!\1).)*)\1/g)].forEach(m => add(m[2], 0.55)); [...extra.matchAll(/"note": "([^"]+)"/g)].forEach(m => add(m[1], 0.2)); [...extra.matchAll(/"more": (\[.*\])/g)].forEach(m => new Function('return ' + m[1])().forEach(x => add(x, 0.55)));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 }), map = {}, w = {}; if (fs.existsSync(mapTo)) new Function('window', fs.readFileSync(mapTo, 'utf8'))(w); const old = w.W13_SCRAWL || {}; let drawn = 0;
  await p.setContent(`<style>@font-face{font-family:"Hand";src:url(data:font/ttf;base64,${fs.readFileSync(font).toString('base64')})}${fs.readFileSync(path.join(root, 'arg/styles/scrawl.css'), 'utf8')}body{margin:40px;background:transparent;font-size:17px}#t{display:inline-block;padding:9px 7px;color:#000}#t .scrawl{font-family:"Hand";font-size:${{ en: 2.1, ko: 1.85 }[lang] || 1.62}em${lang === 'en' ? ';line-height:1' : ''}}</style><div id="t"></div>`);
  await p.addScriptTag({ path: path.join(root, 'arg/scripts/scrawl.js') }); await p.evaluate(() => document.fonts.load('20px "Hand"', '好')); fs.mkdirSync(out, { recursive: true });
  for (const [text, { level, wide }] of jobs) {
    if (old[text] && fs.existsSync(path.join(out, old[text][0]))) { map[text] = old[text]; continue; }
    await p.evaluate(([t, l, w]) => { const old = document.getElementById('t'), el = document.createElement('div'); el.id = 't'; el.style.maxWidth = w ? 'none' : '300px'; if (w) el.style.whiteSpace = 'nowrap'; const s = document.createElement('span'); s.textContent = t; el.appendChild(s); old.replaceWith(el); W13Scrawl(s, l); }, [text, level, wide]);
    const file = crypto.createHash('sha1').update(text).digest('hex').slice(0, 10) + '.png', box = await p.locator('#t').boundingBox(); await p.locator('#t').screenshot({ path: path.join(out, file), omitBackground: true }); drawn += 1; map[text] = [file, +(box.width / 17).toFixed(2), +(box.height / 17).toFixed(2)];
  }
  const used = new Set(Object.values(map).map(m => m[0])); Object.values(old).forEach(([f]) => { if (!used.has(f)) fs.rmSync(path.join(out, f), { force: true }); });
  await b.close(); fs.mkdirSync(path.dirname(mapTo), { recursive: true }); fs.writeFileSync(mapTo, '// 由 tools/make-scrawl.js 產生：文字 → [圖檔, 寬(em), 高(em)]\nwindow.W13_SCRAWL = ' + JSON.stringify(map).replace(/\],"/g, '],\n"') + ';\n'); console.log(jobs.size, '張，新畫', drawn);
})();
