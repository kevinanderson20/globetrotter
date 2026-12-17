// every move legal; every one of "your" moves within 70cp of Stockfish's best at depth 16 (lite)
// usage: NODE_PATH=/home/claude/chessdev/node_modules node openings-check.js
const {Chess}=require('chess.js'); const SF=require('stockfish'); const fs=require('fs'); const path=require('path');
eval(fs.readFileSync(path.join(__dirname,'..','openings.js'),'utf8').replace('const REPS=','global.REPS='));
let buf=[],waiter=null; const e=SF('lite-single',l=>{ buf.push(l); if(waiter&&waiter.re.test(l)){ const w=waiter; waiter=null; w.r(buf.splice(0)); } });
const send=c=>e.processCommand(c); const until=re=>new Promise(r=>{ waiter={re,r}; });
async function search(fen,depth){ send(`position fen ${fen}`); const p=until(/^bestmove/); send(`go depth ${depth}`); const out=await p; let v=null,m=null;
  for(const l of out){ const x=l.match(/score (cp|mate) (-?\d+).*? pv (\S+)/); if(x&&!/bound/.test(l)){ v=x[1]==='cp'?+x[2]:(+x[2]>0?10000:-10000); m=x[3]; } } return {v,m}; }
(async()=>{ let p=until(/uciok/); send('uci'); await p; p=until(/readyok/); send('isready'); await p; let bad=0, n=0; const seen={};
  for(const [key,R] of Object.entries(REPS)) for(const [name,line] of R.lines){ const c=new Chess();
    for(const san of line.split(' ')){ const fen=c.fen(); let m; try{ m=c.move(san); }catch(err){ console.log(`ILLEGAL ${key}/${name}: ${san}`); bad++; break; }
      if(m.color!==R.side) continue; const k=fen.split(' ').slice(0,4).join(' ');
      if(seen[k]&&seen[k]!==san){ console.log(`CONFLICT ${key}/${name}: ${san} vs ${seen[k]} at ${fen}`); bad++; } seen[k]=san; n++;
      const best=await search(fen,16); const after=await search(c.fen(),15); const loss=best.v-(-after.v);
      if(loss>70){ console.log(`WEAK ${key}/${name}: ${san} loses ${loss}cp (best ${best.m}) at ${fen}`); bad++; } } }
  console.log(`${n} moves checked, ${bad} problems`); process.exit(0); })();
