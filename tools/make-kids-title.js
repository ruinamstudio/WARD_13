// 兒童候診區各語言的標題圖。node tools/make-kids-title.js 語言 字型.ttf。「|」是換行
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), [, , lang, font, more] = process.argv;
const ALL = {
  ja: ['キッズコーナー', 'わかちゃんの|クローゼット', 'おにんぎょうの|おいしゃさん', 'あかちゃんを|ねかせよう', 'かがみの|まちがいさがし', 'おままごと'],
  en: ["Kids' Corner", "Waka's|Closet", 'Doll|Doctor', 'Put Baby|to Sleep', 'Spot the|Difference', 'Playing|House'],
  ko: ['어린이 대기실', '와카의|옷장', '인형|병원 놀이', '아기|재우기', '거울 속|다른 그림 찾기', '소꿉놀이'],
  'zh-Hans': ['儿童候诊区', '小和歌的衣柜', '娃娃看病', '哄宝宝睡觉', '镜子找不同', '扮家家酒']
}, C = ['#ff5f8f', '#ff9a3c', '#3fb56b', '#2f9fd8', '#9a6be0'], out = path.join(__dirname, `i18n/img/${lang}/arg/assets/img`);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1800, height: 600 } });
  for (const [i, k] of ['title', 'dress', 'doctor', 'sleep', 'mirror', 'house'].entries()) {
    const t = ALL[lang][i], s = k === 'title' ? 150 : lang === 'zh-Hans' ? 70 : 58; let n = 0;
    await p.setContent(`<style>${more ? `@font-face{font-family:G;src:url(data:font/ttf;base64,${fs.readFileSync(more).toString("base64")})}` : ""}@font-face{font-family:H;src:url(data:font/ttf;base64,${fs.readFileSync(font).toString('base64')})}body{margin:30px}#t{${k === 'title' ? '' : `width:${{ 'zh-Hans': 450, ja: 420, en: 310, ko: 340 }[lang]}px;height:${lang === 'zh-Hans' ? 78 : 130}px;display:grid;align-content:center;box-sizing:content-box;`}display:${k === 'title' ? 'inline-block' : 'inline-grid'};padding:${s * 0.16}px ${s * 0.12}px;font:600 ${s}px/1.1 H,G;text-align:center;white-space:pre;paint-order:stroke fill;-webkit-text-stroke:${s * 0.17}px #fff}i{font-style:normal;display:inline-block}</style><div id="t"><div>${[...t].map(c => { if (c === '|') return '<br>'; const j = n++; return `<i style="color:${k === 'title' ? C[j % 5] : '#c2436f'};transform:${k === 'title' ? `translateY(${j % 2 ? 6 : -5}px) rotate(${[-5, 4, -3, 5, -4][j % 5]}deg)` : 'none'}">${c}</i>`; }).join('')}</div></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.locator('#t').screenshot({ path: path.join(out, `kids-${k}.png`), omitBackground: true });
  }
  await b.close();
})();
