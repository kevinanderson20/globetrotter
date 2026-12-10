// independent check: re-search a sample deeper; every player move must be the best or just as good
const {Chess}=require('chess.js'); const SF=require('stockfish'); const fs=require('fs');
const all=JSON.parse(fs.readFileSync('/home/claude/globetrotter/tools/chess/data/puzzles-1.json','utf8'));
const [part,parts,N]=[+process.argv[2],+process.argv[3],+process.argv[4]];
let seed=12345; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
const idx=[...Array(all.length).keys()].sort(()=>rnd()-.5).slice(0,N).filter((x,i)=>i%parts===part);
let buf=[],waiter=null; const e=SF('lite-single',l=>{ buf.push(l); if(waiter&&waiter.re.test(l)){ const w=waiter; waiter=null; w.r(buf.splice(0)); } });
const send=c=>e.processCommand(c); const until=re=>new Promise(r=>{ waiter={re,r}; });
async function search(fen,depth,mpv=1){ send('ucinewgame'); send(`setoption name MultiPV value ${mpv}`); send(`position fen ${fen}`); const p=until(/^bestmove/); send(`go depth ${depth}`); const out=await p; const L={};
  for(const l of out){ const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)$/); if(m&&!/bound/.test(l)) L[m[1]]={cp:m[2]==='cp'?+m[3]:null,mate:m[2]==='mate'?+m[3]:null,m:m[4].split(' ')[0]}; }
  return Object.keys(L).sort().map(k=>L[k]).map(x=>({...x,v:x.mate!=null?(x.mate>0?10000-x.mate*10:-10000-x.mate*10):x.cp})); }
const wc=v=>2/(1+Math.exp(-0.00368208*Math.max(-4000,Math.min(4000,v))))-1;
const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
(async()=>{ let p=until(/uciok/); send('uci'); await p; p=until(/readyok/); send('isready'); await p; let ok=0,bad=[];
  for(const i of idx){ const [prev,line]=all[i].split('|'); const L=line.split(' '); const c=new Chess(prev); c.move(mv(L[0])); let good=true, why='';
    for(let k=1;k<L.length;k+=2){ const R=await search(c.fen(),18,2); const exp=L[k];
      if(R[0].m.slice(0,4)!==exp.slice(0,4)){ const c2=new Chess(c.fen()); c2.move(mv(exp)); if(!c2.isCheckmate()){ const A=await search(c2.fen(),16); const ve=-A[0].v; if(!(R[0].mate>0&&A[0].mate!=null&&A[0].mate<0)&&wc(R[0].v)-wc(ve)>0.1){ good=false; why=`k${k} exp ${exp} best ${R[0].m} ${R[0].v} vs ${ve}`; break; } } }
      // still unique at depth 18?
      if(R[1]&&!(R[0].mate>0)&&wc(R[0].v)-wc(R[1].v)<0.2){ why+=` weak-unique k${k} ${R[0].v}/${R[1].v}`; }
      c.move(mv(exp)); if(k+1<L.length) c.move(mv(L[k+1])); }
    if(good) ok++; else bad.push(i+' '+why); if(why&&good) bad.push('(ok) '+i+why); }
  console.log(`part ${part}: ${ok}/${idx.length} ok`); bad.forEach(b=>console.log(b)); process.exit(0); })();
