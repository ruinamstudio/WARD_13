// node tools/balance.js：改過選項後重跑，把印出來的數字貼回 narrative.js 的 LEAN
const fs=require('fs');const s=fs.readFileSync(require('path').join(__dirname,'../story.js'),'utf8');const o=new Function(s+';return '+s.match(/const (\w+) = \{/)[1])();
const K=['end_mizore','end_yura','end_roro','end_zetsu','end_ekuro','end_mahiru','end_sai','end_yoi','end_hina','end_rinbaku'];
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const run=(lean,pick)=>{let id='start',sc={},tr=[],g=0;while(g++<200){const n=o[id];if(n.adjudicate)break;if(n.choices){const c=pick(n.choices);let b=null,bv=0;for(const [k,v] of Object.entries(c.effects||{})){sc[k]=(sc[k]||0)+v;if(v>bv){bv=v;b=k}}if(b)tr.push(b);id=c.next}else id=n.next}
 const val=k=>(sc[k]||0)+lean[k],m=Math.max(...K.map(val)),t=K.filter(k=>val(k)===m);for(let i=tr.length-1;i>=0;i--)if(t.includes(tr[i]))return tr[i];return t[0]};
const sim=(l,N)=>{const c={};K.forEach(k=>c[k]=0);for(let i=0;i<N;i++)c[run(l,a=>a[rnd()*a.length|0])]++;return K.map(k=>c[k]/N*100)};
let lean={};K.forEach(k=>lean[k]=0);console.log('原',sim(lean,60000).map(x=>x.toFixed(1)).join(' '));
for(let it=0;it<60;it++){const r=sim(lean,30000);K.forEach((k,i)=>lean[k]+=(10-r[i])*Math.max(.03,.16-it*.003));}
const m=Math.min(...Object.values(lean));K.forEach(k=>lean[k]=+(lean[k]-m).toFixed(2));console.log(JSON.stringify(lean));console.log('後',sim(lean,200000).map(x=>x.toFixed(2)).join(' '));
console.log('專心選她',K.map(t=>{let h=0;for(let i=0;i<3000;i++)h+=run(lean,a=>{const b=Math.max(...a.map(c=>(c.effects||{})[t]||0)),q=a.filter(c=>((c.effects||{})[t]||0)===b);return q[rnd()*q.length|0]})===t;return (h/30).toFixed(0)}).join(' '));
