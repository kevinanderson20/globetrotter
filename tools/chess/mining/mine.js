// Puzzle miner: engine-vs-engine games with human-like errors; after a blunder, keep positions where the
// other side has exactly one winning move, extended while each player move stays the only winner.
// usage: node mine.js <worker> <minutes> <out.jsonl>
const {Chess}=require('chess.js'); const SF=require('stockfish'); const fs=require('fs');
const [W,MIN,OUT]=[+process.argv[2]||0,+process.argv[3]||5,process.argv[4]||'raw.jsonl'];
let seed=(Date.now()^(W*2654435761))>>>0; const rnd=()=>{ seed^=seed<<13; seed>>>=0; seed^=seed>>17; seed^=seed<<5; seed>>>=0; return seed/4294967296; };
const pick=a=>a[Math.floor(rnd()*a.length)];
let buf=[],waiter=null; const e=SF('lite-single',l=>{ buf.push(l); if(waiter&&waiter.re.test(l)){ const w=waiter; waiter=null; w.r(buf.splice(0)); } });
const send=c=>e.processCommand(c); const until=re=>new Promise(r=>{ waiter={re,r}; });
async function init(){ let p=until(/uciok/); send('uci'); await p; send('setoption name Hash value 32'); p=until(/readyok/); send('isready'); await p; }
// lines from the side to move's point of view: {m,cp,mate,v,pv}
async function search(fen,{depth=10,multipv=1}={}){ send(`setoption name MultiPV value ${multipv}`); send(`position fen ${fen}`); const p=until(/^bestmove/); send(`go depth ${depth}`); const out=await p; const L={};
  for(const l of out){ const m=l.match(/ depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+)(?: (?:lower|upper)bound)?.*? pv (.+)$/); if(m&&!/bound/.test(l)) L[m[2]]={cp:m[3]==='cp'?+m[4]:null,mate:m[3]==='mate'?+m[4]:null,pv:m[5].split(' ')}; }
  return Object.keys(L).sort((a,b)=>a-b).map(k=>L[k]).map(x=>({...x,m:x.pv[0],v:x.mate!=null?(x.mate>0?10000-x.mate*10:-10000-x.mate*10):x.cp})); }
const wc=v=>2/(1+Math.exp(-0.00368208*Math.max(-4000,Math.min(4000,v))))-1;
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
const mat=(c,col)=>c.board().flat().reduce((s,p)=>s+(p?(p.color===col?VAL[p.type]:-VAL[p.type]):0),0);
const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
// is the side to move's best move the only one that wins?
function unique(L){ const b1=L[0], b2=L[1]; if(!b1) return false;
  if(b1.mate!=null&&b1.mate>0){ if(b1.mate===1) return true; return !(b2&&b2.mate!=null&&b2.mate>0); }
  if(!(b1.cp>=200)) return false; if(!b2) return true; return wc(b1.v)-wc(b2.v)>=0.33&&b2.v<=b1.v-150; }
async function verify(prevFen,blunder,ply){
  const c=new Chess(prevFen); c.move(mv(blunder)); const S=c.turn(); const start=mat(c,S); const line=[blunder]; const evals=[];
  if(c.moves().length<2) return null;
  for(let k=0;k<6;k++){ const L=await search(c.fen(),{depth:k===0?14:13,multipv:2});
    if(!unique(L)){ if(k===0) return null; break; }
    evals.push(L[0].mate!=null?`#${L[0].mate}`:L[0].cp); const m=L[0].m; c.move(mv(m)); line.push(m);
    if(c.isCheckmate()) return {line,evals,mate:true,S,start};
    if(c.isGameOver()) return null;
    const R=await search(c.fen(),{depth:12}); if(!R[0]) return null; const r=R[0].m; c.move(mv(r)); line.push(r);
    if(c.isGameOver()) return null; }
  // ends on a player move; the gain must be real (material up by a piece after the reply, or a promotion)
  if(line.length%2===1) line.pop();   // (loop broke after a reply: drop it so the last move is the player's)
  const end=new Chess(prevFen); line.forEach(u=>end.move(mv(u))); const after=new Chess(end.fen()); const R=await search(after.fen(),{depth:10}); if(R[0]) after.move(mv(R[0].m));
  const gain=mat(after,S)-start, promo=line.some((u,i)=>i%2===1&&u.length===5);
  if(gain<2&&!promo) return null; if(line.length<2) return null;
  return {line,evals,mate:false,S,start,gain}; }
async function shallow(fen,ans){ const r={}; for(const d of [1,3,6]){ const L=await search(fen,{depth:d}); r['d'+d]=L[0]&&L[0].m===ans?1:0; } return r; }
async function game(){ const c=new Chess(); const T=process.env.PROFILE==='tactic';
  const strength={w:pick(T?[2,3,4]:[2,3,4,6]),b:pick(T?[2,3,4]:[2,3,4,6])}, temp={w:pick(T?[25,50,90]:[60,120,200]),b:pick(T?[25,50,90]:[60,120,200])}, err={w:pick(T?[0,0,.01]:[.02,.05,.1]),b:pick(T?[0,0,.01]:[.02,.05,.1])};
  const openN=2+Math.floor(rnd()*9); let prevBest=null, prevFen=null, found=0;
  for(let ply=0;ply<140&&!c.isGameOver();ply++){ const fen=c.fen(), S=c.turn();
    const L=await search(fen,{depth:ply<openN?3:strength[S],multipv:ply<openN?6:4}); if(!L.length) break;
    // candidate: the previous move threw away a lot
    if(prevBest!=null&&ply>=6){ const before=-prevBest.v; if((L[0].mate!=null&&L[0].mate>0)||(wc(L[0].v)-wc(before)>=0.3&&before<=400&&L[0].v>=150)){
        const last=c.history({verbose:true}).slice(-1)[0]; const res=await verify(prevFen,last.lan||(last.from+last.to+(last.promotion||'')),ply).catch(()=>null);
        if(res){ const pc=new Chess(prevFen); pc.move(mv(res.line[0])); const sh=await shallow(pc.fen(),res.line[1]);
          fs.appendFileSync(OUT,JSON.stringify({prev:prevFen,line:res.line,evals:res.evals,mate:res.mate,gain:res.gain||0,ply,...sh})+'\n'); found++; } } }
    if(Math.abs(L[0].v)>2500&&ply>30&&rnd()<.5) break;
    let m; if(ply<openN){ const ok=L.filter(x=>x.v>=L[0].v-80); m=pick(ok).m; }
    else if(rnd()<err[S]){ m=pick(c.moves({verbose:true})).lan; }
    else { const ws=L.map(x=>Math.exp((x.v-L[0].v)/temp[S])); let t=rnd()*ws.reduce((a,b)=>a+b,0), i=0; while((t-=ws[i])>0&&i<ws.length-1) i++; m=L[i].m; }
    prevBest=L[0]; prevFen=fen; c.move(mv(m)); }
  return found; }
(async()=>{ await init(); const end=Date.now()+MIN*60000; let g=0,f=0; while(Date.now()<end){ f+=await game(); g++; if(g%10===0) console.log(`w${W} games ${g} puzzles ${f}`); } console.log(`w${W} done games ${g} puzzles ${f}`); process.exit(0); })();
