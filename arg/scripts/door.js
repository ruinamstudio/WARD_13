// 門縫底下的那張紙。她把蟬拆成兩半，用來寫字。
// （不要在這裡寫答案。想知道的人會自己解開。）
(function () {
  'use strict';
  const CODE = '-.-.. ..-/. -.- ... - . .-. ./. ... - .- .../-. ..- .-./.--. .-.. ../--. .-. .- -. -.. .-/-.- .- --.-. --- ..--..', A = String.fromCharCode(0x866b), B = String.fromCharCode(0x55ae);
  const lines = () => CODE.split('/').map(w => w.replace(/\./g, A).replace(/-/g, B));
  const play = () => { let t = 0; for (const c of CODE.split('/')[0]) { if (c === ' ') { t += 420; continue; } const d = c === '-' ? 420 : 140; setTimeout(() => window.W13Sound?.note(3100, d / 1000, 0.09), t); t += d + 160; } };
  window.W13Door = { lines, play };
})();
