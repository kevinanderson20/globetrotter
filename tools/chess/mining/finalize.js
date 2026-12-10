// raw*.jsonl from mine.js -> tools/chess/data/puzzles-1.json: deduped, tagged, rated. ["prev|line|rating|themes", ...]
global.Chess=require('chess.js').Chess; const TH=require('/home/claude/globetrotter/tools/chess/themes.js'); const fs=require('fs');
const files=process.argv.slice(2); const rows=files.flatMap(f=>fs.existsSync(f)?fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse):[]);
const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined}); const seenK=new Set(); const out=[]; const cnt={}; const hist={};
let h=7; const rnd=()=>{ h=(h*1103515245+12345)&0x7fffffff; return h/0x7fffffff; };
for(const r of rows){ if(r.line.length<2||r.line.length%2) continue; const c=new Chess(r.prev); try{ c.move(mv(r.line[0])); }catch(e){ continue; }
  const key=c.fen().split(' ').slice(0,4).join(' '); if(seenK.has(key)) continue; seenK.add(key);
  // the whole line must be legal
  const t=new Chess(c.fen()); let ok=true; const ms=[]; for(const u of r.line.slice(1)){ try{ ms.push(t.move(mv(u))); }catch(e){ ok=false; break; } } if(!ok) continue;
  const th=TH.tagLine(c.fen(),r.line.slice(1)); const n=r.line.length/2, m1=ms[0];
  const nm=c.moves().length, cap=m1.captured;
  let R; if(th.includes('mate1')) R=230+Math.min(160,Math.max(0,(nm-15)*4))+("nb".includes(m1.piece)?110:0)+(cap?-40:60)+(th.includes('backRank')?40:0)+(r.d1?0:160)+(r.d3?0:120);
  else if(n===1&&th.includes('hanging')) R=210+Math.min(160,Math.max(0,(nm-15)*4))+(cap==='q'?-30:0)+(cap==='p'?60:0)+(m1.piece==='k'?60:0)+(r.d1?0:150)+(r.d3?0:120);
  else { R=560+(n-1)*230; if(!m1.captured&&!m1.san.includes('+')) R+=140; if(m1.san.includes('+')) R-=70; if(!r.d3) R+=150; if(!r.d6) R+=200; if(th.includes('sacrifice')) R+=110; if(th.includes('mate2')) R-=60; }
  R=Math.max(200,Math.min(2400,Math.round(R+(rnd()-.5)*90)));
  out.push(`${r.prev}|${r.line.join(' ')}|${R}|${th.join(',')}`); th.forEach(x=>cnt[x]=(cnt[x]||0)+1); const b=Math.floor(R/200)*200; hist[b]=(hist[b]||0)+1; }
fs.writeFileSync('/home/claude/globetrotter/tools/chess/data/puzzles-1.json',JSON.stringify(out));
console.log('raw',rows.length,'kept',out.length); console.log(cnt); console.log(hist);
