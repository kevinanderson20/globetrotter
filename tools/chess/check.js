/* Build + check the chess lessons: node tools/chess/check.js
   Turns the piece lists in lessons.js into FEN, checks every position is legal, has Stockfish confirm that each
   puzzle move is the best (or as good as the best), fills in the opponent's replies, collects other moves that win
   just as much, and writes lessons.gen.js for the app. Needs chess.js and stockfish (npm) on NODE_PATH. */
const fs=require('fs'), path=require('path');
const {Chess}=require('chess.js'); const SF=require('stockfish');
const src=fs.readFileSync(path.join(__dirname,'lessons.js'),'utf8');
const {LESSON_UNITS,LESSONS_SRC}=new Function(src+';return {LESSON_UNITS,LESSONS_SRC};')();
function P(w,b,t,c){ const bd=Array.from({length:8},()=>Array(8).fill(null));
  const put=(list,col)=>list.trim().split(/\s+/).forEach(tok=>{ let pc='p', sq=tok; if(/^[KQRBN]/.test(tok)){ pc=tok[0].toLowerCase(); sq=tok.slice(1); } const f=sq.charCodeAt(0)-97, r=+sq[1]-1; if(!(f>=0&&f<8&&r>=0&&r<8)) throw new Error('bad square '+tok); if(bd[7-r][f]) throw new Error('two pieces on '+sq); bd[7-r][f]=col==='w'?pc.toUpperCase():pc; });
  put(w,'w'); put(b,'b');
  const rows=bd.map(row=>{ let s='',e=0; for(const x of row){ if(!x) e++; else { if(e) s+=e; e=0; s+=x; } } if(e) s+=e; return s; });
  return `${rows.join('/')} ${t} ${c||'-'} - 0 1`; }
let buf=[], waiter=null; const e=SF('lite-single',l=>{ buf.push(l); if(waiter&&waiter.re.test(l)){ const w=waiter; waiter=null; w.done(buf.splice(0)); } });
const until=re=>new Promise(r=>{ waiter={re,done:r}; }); const send=c=>e.processCommand(c);
async function init(){ let p=until(/uciok/); send('uci'); await p; p=until(/readyok/); send('isready'); await p; }
const val=l=>l.mate!=null?(l.mate>0?10000-l.mate*10:-10000-l.mate*10):l.cp;
async function analyse(fen,{depth=18,multipv=4,moves}={}){ send('ucinewgame'); send(`setoption name MultiPV value ${multipv}`); send(`position fen ${fen}`); const p=until(/^bestmove/); send(`go depth ${depth}${moves?' searchmoves '+moves:''}`); const out=await p; const L={};
  for(const l of out){ const m=l.match(/ depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)$/); if(m) L[m[2]]={cp:m[3]==='cp'?+m[4]:null,mate:m[3]==='mate'?+m[4]:null,pv:m[5].split(' ')}; }
  return Object.keys(L).sort((a,b)=>a-b).map(k=>({...L[k],v:val(L[k]),m:L[k].pv[0]})); }
// a position is illegal if the side NOT to move is in check (Stockfish crashes on those)
function legal(fen){ new Chess(fen); const f=fen.split(' '); f[1]=f[1]==='w'?'b':'w'; f[3]='-'; const c=new Chess(f.join(' '),{skipValidation:true}); if(c.inCheck()) throw new Error('side not to move is in check'); return true; }
const san=(fen,u)=>{ const c=new Chess(fen); return c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}).san; };
process.on('unhandledRejection',e=>{ console.log('REJECT',e&&e.message||e); process.exit(1); });
(async()=>{ await init(); const issues=[], out=[];
  for(const L of LESSONS_SRC){ const ls={...L, drills:[]}; if(L.intro) ls.intro=L.intro.map((x,ii)=>{ const y={...x}; if(x.p){ y.fen=P(...x.p); delete y.p; try{ legal(y.fen); }catch(err){ issues.push(`${L.id} intro ${ii+1}: illegal: ${err.message} ${y.fen}`); } } return y; });
    for(const [di,D] of L.drills.entries()){ const d={...D}; const tag=`${L.id}#${di+1}`; process.stderr.write(tag+' ');
      try{ if(D.p){ d.fen=P(...D.p); delete d.p; } if(d.fen) legal(d.fen); }catch(err){ issues.push(`${tag}: illegal position: ${err.message} ${d.fen}`); continue; }
      if(D.k==='puzzle'){ let fen=d.fen; const steps=[];
        for(const [i,m] of D.sol.entries()){ const c=new Chess(fen); let mv; try{ mv=c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]||'q'}); }catch(err){ issues.push(`${tag} step ${i+1}: illegal move ${m} in ${fen}`); break; }
          const a=await analyse(fen); let mine=a.find(x=>x.m===m); if(!mine){ const b=await analyse(fen,{multipv:1,moves:m}); mine=b[0]; }
          const best=a[0], winning=mine.v>=150;
          if(best.v-mine.v>40&&!(best.mate>0&&mine.mate>0)) issues.push(`${tag} step ${i+1}: ${m} (${mine.v}) is not best: ${best.m} ${best.v}`);
          // other moves count too when they're just as good: the same-length mate, or (on the first move only) as much of a win
          const alts=a.filter(x=>x.m!==m&&(mine.mate>0?x.mate>0&&x.mate<=mine.mate:(i===0&&(winning?x.v>=mine.v-40:x.v>=mine.v-25)))).map(x=>x.m);
          const second=a.find(x=>x.m!==m&&!alts.includes(x.m)); const gap=second?mine.v-second.v:999;
          const st={m,san:mv.san,alts,altsSan:alts.map(x=>san(fen,x)),v:mine.v,gap};
          fen=c.fen();
          if(c.isGameOver()){ steps.push(st); if(i<D.sol.length-1) issues.push(`${tag}: game over before the end of the solution`); break; }
          if(i<D.sol.length-1){ const r=await analyse(fen,{multipv:1}); st.reply=r[0].m; st.replySan=san(fen,r[0].m); const c2=new Chess(fen); c2.move({from:st.reply.slice(0,2),to:st.reply.slice(2,4),promotion:st.reply[4]||'q'}); fen=c2.fen(); }
          else { const r=await analyse(fen,{multipv:1}); st.follow=r[0]?r[0].pv.slice(0,4):[]; }
          steps.push(st);
          if(gap<120&&!alts.length) issues.push(`WARN ${tag} step ${i+1}: ${m} only ${gap}cp better than ${second&&second.m}`); }
        d.steps=steps; delete d.sol; }
      else if(D.k==='line'){ const c=new Chess(); for(const m of D.moves.split(' ')){ try{ c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]||'q'}); }catch(err){ issues.push(`${tag}: illegal line move ${m} after ${c.history().join(' ')}`); break; } } d.moves=D.moves.split(' '); d.fen=new Chess().fen(); }
      else if(D.k==='play'){ const a=await analyse(d.fen,{multipv:1,depth:22}); d.v=a[0].v;
        if(D.goal==='mate'&&!(a[0].mate>0)&&a[0].v<500) issues.push(`${tag}: engine sees no forced mate (${a[0].v})`);
        if(D.goal==='promote'&&a[0].v<250) issues.push(`${tag}: not clearly winning (${a[0].v})`);
        if((D.goal==='catch'||D.goal==='hold')&&Math.abs(a[0].v)>150) issues.push(`${tag}: not a draw (${a[0].v})`); }
      else if(D.k==='goal'){ const c=new Chess(d.fen); const legal=new Set(c.moves({verbose:true}).map(x=>x.from+x.to)); for(const m of D.accept) if(!legal.has(m)) issues.push(`${tag}: goal move ${m} is illegal`); }
      ls.drills.push(d); }
    out.push(ls); }
  fs.writeFileSync(path.join(__dirname,'lessons.gen.js'),`/* generated by tools/chess/check.js from lessons.js: do not edit */\nconst LESSON_UNITS=${JSON.stringify(LESSON_UNITS)};\nconst LESSONS=${JSON.stringify(out)};\n`);
  console.log(issues.length?issues.join('\n'):'all good'); console.log('lessons',out.length,'drills',out.reduce((s,l)=>s+l.drills.length,0)); process.exit(0); })();
