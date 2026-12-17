/* ================= CHESS: learn by trying the move first =================
   Lessons (tactics, mates, openings, strategy, endgames) where you guess the move and get the idea explained,
   and games against Stockfish with a live coach or a review afterwards. Mistakes from your games become
   puzzles in "Learn from your games". Rules: chess.js. Board: chessground. Engine: Stockfish 19 lite (WASM),
   which runs offline in a Web Worker. */
const APP_VERSION="dev";
const LS="globetrotter.chess.v1";
const $=id=>document.getElementById(id);
const app=$('app'), play=$('play'), panel=$('panel');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/*LESSONS*/

/* ---------- saved state ---------- */
const FRESH=()=>({done:{}, deck:[], games:[], level:2, color:"w", coach:"live", sound:true, game:null, days:[]});
let S=FRESH();
try{ const raw=localStorage.getItem(LS); if(raw) S=Object.assign(S,JSON.parse(raw)); }catch(e){}
function save(){ try{ localStorage.setItem(LS,JSON.stringify(S)); }catch(e){} }
const today=()=>{ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
function practiced(){ const t=today(); if(!S.days.includes(t)){ S.days.push(t); S.days=S.days.slice(-120); } }

/* ---------- sound (the tab bar adds a haptic tap to every sound) ---------- */
let AC=null;
function ac(){ try{ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(e){ AC=null; } return AC; }
function tone(f,t0,d,v,type){ const a=AC, o=a.createOscillator(), g=a.createGain(); o.type=type||"sine"; o.frequency.value=f; g.gain.setValueAtTime(0,a.currentTime+t0); g.gain.linearRampToValueAtTime(v,a.currentTime+t0+.005); g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t0+d); o.connect(g).connect(a.destination); o.start(a.currentTime+t0); o.stop(a.currentTime+t0+d+.02); }
function click(k){ if(!S.sound||!ac()) return; if(k==="cap"){ tone(180,0,.09,.3,"triangle"); tone(120,.02,.1,.2,"triangle"); } else if(k==="check"){ tone(620,0,.08,.14,"square"); } else tone(320,0,.05,.22,"triangle"); }
function snd(k){ if(!S.sound||!ac()) return;
  if(k==="ok"){ tone(660,0,.12,.18); tone(990,.07,.16,.16); } else if(k==="no"){ tone(200,0,.22,.2,"triangle"); }
  else if(k==="done"){ [523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.22,.15)); } }

/* ================= the engine: Stockfish in a worker, one job at a time ================= */
const ENG={w:null, ready:null, job:null, q:[], boot:null};
function engine(){ if(ENG.ready) return ENG.ready;
  ENG.ready=new Promise((res,rej)=>{ let w; try{ w=new Worker("engine/stockfish-19-lite-single.js"); }catch(e){ ENG.ready=null; return rej(e); }
    ENG.w=w; w.onerror=e=>{ if(ENG.boot){ ENG.boot=null; ENG.ready=null; rej(e); } };
    ENG.boot=l=>{ if(l==="uciok"){ w.postMessage("setoption name Hash value 16"); w.postMessage("isready"); } else if(l==="readyok"){ ENG.boot=null; res(); } };
    w.onmessage=e=>onLine(String(e.data)); w.postMessage("uci"); });
  return ENG.ready; }
function onLine(l){ if(ENG.boot) return ENG.boot(l); const j=ENG.job; if(!j) return;
  if(l.startsWith("info")&&l.includes(" pv ")&&!/ (lower|upper)bound/.test(l)){ const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)$/)||l.match(/()score (cp|mate) (-?\d+).*? pv (.+)$/);
    if(m){ const k=+(m[1]||1), raw=+m[3], s=j.white?1:-1; j.lines[k]={cp:m[2]==="cp"?raw*s:null, mate:m[2]==="mate"?raw*s:null, pv:m[4].trim().split(" ")}; } }
  else if(l.startsWith("bestmove")){ ENG.job=null; const lines=Object.keys(j.lines).sort((a,b)=>a-b).map(k=>j.lines[k]).map(x=>({...x,v:valOf(x),m:x.pv[0]}));
    j.resolve({best:l.split(" ")[1], lines}); pump(); } }
// scores are stored from White's point of view; v folds mates into big numbers
const valOf=x=>x.mate!=null?(x.mate>0?10000-x.mate*10:-10000-x.mate*10):x.cp;
function run(fen,o={}){ return new Promise(resolve=>{ ENG.q.push({fen,o,resolve,lines:{},white:fen.split(" ")[1]==="w"}); pump(); }); }
async function pump(){ if(ENG.job||!ENG.q.length) return; try{ await engine(); }catch(e){ const q=ENG.q.splice(0); q.forEach(j=>j.resolve({best:null,lines:[],err:true})); return; }
  if(ENG.job||!ENG.q.length) return; const j=ENG.job=ENG.q.shift(), w=ENG.w, o=j.o;
  w.postMessage(`setoption name MultiPV value ${o.multipv||1}`);
  w.postMessage(`setoption name UCI_LimitStrength value ${o.elo?"true":"false"}`); if(o.elo) w.postMessage(`setoption name UCI_Elo value ${o.elo}`);
  w.postMessage(`setoption name Skill Level value ${o.skill!=null?o.skill:20}`);
  w.postMessage(`position fen ${j.fen}`); w.postMessage(o.depth?`go depth ${o.depth}`:`go movetime ${o.movetime||400}`); }
function engineStop(){ ENG.q.splice(0).forEach(j=>j.resolve({best:null,lines:[],cancelled:true})); if(ENG.job&&ENG.w) ENG.w.postMessage("stop"); }
// chance of winning from -1 to 1 for the side `pov` ('w' or 'b'), the scale lichess uses to grade moves
const wc=(v,pov)=>{ const x=pov==="w"?v:-v; return 2/(1+Math.exp(-0.00368208*Math.max(-4000,Math.min(4000,x))))-1; };

/* ================= the board ================= */
let CG=null, onMove=null, onSelect=null;
const uciOf=(o,d,p)=>o+d+(p||"");
const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||"q"});
function dests(ch){ const m=new Map(); for(const x of ch.moves({verbose:true})){ if(!m.has(x.from)) m.set(x.from,[]); m.get(x.from).push(x.to); } return m; }
function initBoard(){ if(CG) return; CG=Chessground($('board'),{coordinates:true,animation:{duration:220},highlight:{lastMove:true,check:true},premovable:{enabled:false},draggable:{showGhost:true},
  drawable:{enabled:false,visible:true},movable:{free:false,showDests:true,events:{after:(o,d)=>onUserMove(o,d)}},events:{select:k=>onSelect&&onSelect(k)}}); }
// show a chess.js position; `you` is the color allowed to move (or null)
function show(ch,{orient="white",you=null,last,shapes=[]}={}){ initBoard(); const turn=ch.turn()==="w"?"white":"black";
  CG.set({fen:ch.fen(),orientation:orient,turnColor:turn,check:ch.inCheck()?turn:false,lastMove:last,
    movable:{color:you&&you===turn?you:undefined,dests:you&&you===turn?dests(ch):new Map()},drawable:{autoShapes:shapes}}); }
function arrows(list){ CG&&CG.setAutoShapes(list); }
const A=(u,brush="green")=>({orig:u.slice(0,2),dest:u.slice(2,4),brush});
const Circ=(sq,brush="green")=>({orig:sq,brush});
// a promotion picker; resolves to the chosen piece letter
function pickPromo(color){ return new Promise(res=>{ const p=$('promo'); const G={w:{q:"♕",r:"♖",b:"♗",n:"♘"},b:{q:"♛",r:"♜",b:"♝",n:"♞"}}[color];
  p.innerHTML=["q","r","b","n"].map(x=>`<button data-p="${x}" class="pp" aria-label="${({q:"Queen",r:"Rook",b:"Bishop",n:"Knight"})[x]}">${G[x]}</button>`).join(""); p.hidden=false;
  p.onclick=e=>{ const b=e.target.closest("[data-p]"); if(!b) return; p.hidden=true; res(b.dataset.p); }; }); }
async function onUserMove(o,d){ if(!onMove) return; const ch=SES&&SES.ch; let promo="";
  if(ch){ const pc=ch.get(o); if(pc&&pc.type==="p"&&(d[1]==="8"||d[1]==="1")) promo=SES.autoQueen?"q":await pickPromo(pc.color); }
  onMove(uciOf(o,d,promo)); }
// apply a move to the game and animate it on the board
function apply(ch,u,{anim=true}={}){ const m=ch.move(mv(u)); if(anim&&CG) CG.move(m.from,m.to); click(m.captured?"cap":ch.inCheck()?"check":"move"); return m; }

/* ================= explaining moves in words ================= */
const VAL={p:1,n:3,b:3,r:5,q:9,k:0}, PN={p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"};
const sanSeq=(fen,pv,n)=>{ const c=new Chess(fen), out=[]; for(const u of (pv||[]).slice(0,n)){ try{ out.push(c.move(mv(u))); }catch(e){ break; } } return {moves:out,c}; };
const fmtSan=(m,fen)=>{ const parts=fen.split(" "), n=+parts[5]; return (m.color==="w"?`${n}.`:`${n}…`)+m.san; };
function lineText(fen,pv,n){ const c=new Chess(fen), out=[]; for(const u of (pv||[]).slice(0,n)){ const f=c.fen(); try{ const m=c.move(mv(u)); out.push(out.length?m.san:fmtSan(m,f)); }catch(e){ break; } } return out.join(" "); }
// what happens to `pov` along a line: checkmate, or net material and the biggest piece lost
function outcome(fen,pv,pov){ const {moves,c}=sanSeq(fen,pv,7); let net=0, worst=null, sq=null, at=0;
  moves.forEach((m,i)=>{ if(m.captured){ const v=VAL[m.captured]; if(m.color===pov) net+=v; else { net-=v; if(!worst||v>VAL[worst]){ worst=m.captured; sq=m.to; at=i; } } } if(m.promotion) net+=m.color===pov?8:-8; });
  return {mate:c.isCheckmate()&&c.turn()===pov, net, worst, sq, at}; }
// why a move was bad: `after` is the engine's view of the position after it (its pv is the refutation)
function whyBad(fenAfter,after,pov){ const L=after&&after.lines&&after.lines[0]; if(!L) return "";
  const o=outcome(fenAfter,L.pv,pov), first=lineText(fenAfter,L.pv,1), opp=pov==="w"?"Black":"White";
  if(L.mate!=null&&((pov==="w"&&L.mate<0)||(pov==="b"&&L.mate>0))) return `It lets ${opp} force checkmate${Math.abs(L.mate)>1?` in ${Math.abs(L.mate)}`:""}, starting with ${first}.`;
  if(o.net<=-2&&o.worst) return `It loses your ${PN[o.worst]}${o.sq?` on ${o.sq}`:""}: ${lineText(fenAfter,L.pv,o.at+1)}.`;
  if(o.net<=-1) return `It drops a pawn: ${lineText(fenAfter,L.pv,Math.max(1,o.at+1))}.`;
  return `It hands ${opp} the better game. The engine's answer is ${first}.`; }
function whyBest(fen,u,badSq){ const c=new Chess(fen); let m; try{ m=c.move(mv(u)); }catch(e){ return ""; }
  let t=`${fmtSan(m,fen)}`; if(m.captured) t+=`, taking the ${PN[m.captured]}`; if(c.isCheckmate()) t+=", checkmate"; else if(c.inCheck()) t+=" with check";
  if(badSq&&m.from===badSq&&!m.captured) t+=`, which saves the ${PN[new Chess(fen).get(badSq).type]}`; return t; }

/* ================= show me: play a line out on the board =================
   After an explanation like "it loses your queen", this replays your move and the punishment move by move,
   or the better line. While it plays, the rest of the panel is hidden; closing it puts the board back. */
let DEMO=null;
// how far to play: to checkmate, or to the point where the material swing peaks
function cutLen(fen,pv,pov,mode){ const c=new Chess(fen); let net=0, best=0, at=-1;
  for(let i=0;i<Math.min(pv.length,10);i++){ let m; try{ m=c.move(mv(pv[i])); }catch(e){ return Math.max(1,i); }
    if(c.isCheckmate()) return i+1;
    if(m.captured) net+=(m.color===pov?1:-1)*VAL[m.captured]; if(m.promotion) net+=(m.color===pov?1:-1)*8;
    if(mode==="lose"?net<best:net>best){ best=net; at=i; } }
  return at>=0&&Math.abs(best)>=1?at+1:Math.min(pv.length,4); }
function stopDemo(){ const d=DEMO; if(!d) return; DEMO=null; clearTimeout(d.timer); d.box.remove(); panel.classList.remove("demoing"); onMove=d.saved.onMove; onSelect=d.saved.onSelect; if(SES===d.ses) d.restore&&d.restore(); }
function demo({fen,moves,orient,pov,title,restore,firstBad,firstNote,startNote}){ stopDemo(); const steps=[{fen}];
  const addStep=u=>{ const f=steps[steps.length-1].fen, b4=new Chess(f), c=new Chess(f); let m; try{ m=c.move(mv(u)); }catch(e){ return false; }
    steps.push({fen:c.fen(),m,u,san:fmtSan(m,f),mate:c.isCheckmate(),check:c.inCheck(),over:c.isGameOver(),ex:explainMove(b4,m,new Chess(c.fen()),pov,{reply:steps.length>1&&steps[steps.length-1].m.color===pov})}); return true; };
  for(const u of moves) if(!addStep(u)) break;
  if(steps.length<2) return;
  const box=document.createElement("div"); box.className="demo";
  box.innerHTML=`<div class="dtop"><span class="eyebrow">${esc(title)}</span><button class="btn ghost small" data-d="x">Done</button></div>
    <div class="dmoves">${steps.slice(1).map((st,i)=>`<button class="dm ${i===0&&(firstBad||firstNote)?"bad":st.m.color===pov?"me":"them"}" data-d="${i+1}">${esc(st.san)}</button>`).join("")}</div>
    <p class="dcap" id="dcap"></p>
    <div class="dctl"><button data-d="prev" aria-label="Back one move"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button data-d="again" class="wide">Replay</button>
      <button data-d="next" aria-label="Forward one move"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    <button class="btn go wide more" data-d="more">Keep playing it out</button>`;
  const d=DEMO={i:0,steps,box,restore,ses:SES,saved:{onMove,onSelect},timer:null,busy:false,note:""}; onMove=null; onSelect=null;
  panel.classList.add("demoing"); panel.prepend(box); $('promo').hidden=true;
  const who=m=>m.color===pov?"You":sideName(m.color);
  const cap=i=>{ if(!i) return startNote||"Starting position. Watch what happens."; const st=steps[i], m=st.m, mine=m.color===pov;
    let t=`${who(m)} ${mine?"play":"plays"} ${st.san}`; t+=st.ex.text&&!(i===1&&firstNote)?`: ${st.ex.text}.`:".";
    if(st.mate&&mine) t=t.replace(/\.$/,"!");
    if(i===1&&firstBad) t+=" This is the mistake.";
    if(i===1&&firstNote) t+=" "+firstNote;
    if(i===steps.length-1&&!st.mate){ const o=material(steps[0].fen,st.fen,pov); if(o) t+=` ${o}`; if(d.note) t+=` ${d.note}`; }
    return t; };
  const moreBtn=()=>{ const b=box.querySelector(".more"), last=steps[steps.length-1]; if(!b) return; b.disabled=!!last.over||d.busy; b.textContent=last.over?(last.mate?"Checkmate: the game is over":"The game is over"):d.busy?"Thinking…":"Keep playing it out"; };
  // ask the engine how the game goes on from the last position: one move for each side per tap
  const extend=async()=>{ const last=steps[steps.length-1]; if(d.busy||last.over) return; d.busy=true; moreBtn();
    const r=await run(last.fen,{movetime:700}); if(DEMO!==d) return; d.busy=false; const L=r.lines[0]; if(!L){ moreBtn(); return; }
    const from=steps.length; for(const u of L.pv.slice(0,2)) if(!addStep(u)) break;
    const tail=steps[steps.length-1]; if(!tail.over){ const ev=await run(tail.fen,{movetime:350}); if(DEMO!==d) return; const v=ev.lines[0]; d.note=v?evalWords(v.v,pov):""; } else d.note="";
    const strip=box.querySelector(".dmoves"); for(let i=from;i<steps.length;i++) strip.insertAdjacentHTML("beforeend",`<button class="dm ${steps[i].m.color===pov?"me":"them"}" data-d="${i}">${esc(steps[i].san)}</button>`);
    strip.scrollLeft=strip.scrollWidth; moreBtn(); play(from-1); };
  const draw=i=>{ if(DEMO!==d) return; d.i=i; const st=steps[i], ch=new Chess(st.fen);
    show(ch,{orient,last:st.m?[st.m.from,st.m.to]:undefined,shapes:st.m?[A(st.u,i===1&&(firstBad||firstNote)?"red":st.m.color===pov?"green":"blue"),...st.ex.shapes]:[]});
    $('dcap').textContent=cap(i); box.querySelectorAll(".dm").forEach(b=>b.classList.toggle("on",+b.dataset.d===i)); click(st.m&&st.m.captured?"cap":"move"); };
  const play=from=>{ clearTimeout(d.timer); draw(from); const tick=i=>{ d.timer=setTimeout(()=>{ if(DEMO!==d||SES!==d.ses) return; draw(i); if(i<steps.length-1) tick(i+1); },i===1?700:1100); }; if(from<steps.length-1) tick(from+1); };
  box.onclick=e=>{ const b=e.target.closest("[data-d]"); if(!b) return; const k=b.dataset.d; clearTimeout(d.timer);
    if(k==="x") return stopDemo(); if(k==="again") return play(0);
    if(k==="more"){ if(d.i<steps.length-1) return play(d.i); return extend(); }
    if(k==="prev") return draw(Math.max(0,d.i-1)); if(k==="next"){ if(d.i>=steps.length-1) return extend(); return draw(d.i+1); } draw(+k); };
  moreBtn();
  play(0); scrollTo({top:0,behavior:"smooth"}); }
// the engine's verdict, in words, for pov
function evalWords(v,pov){ const x=pov==="w"?v:-v; if(Math.abs(x)>=9000) return x>0?"The engine sees a forced checkmate for you.":"The engine sees a forced checkmate against you.";
  const w=wc(x,"w"); return w>.6?"The engine says you're winning.":w>.25?"The engine says you're clearly better.":w>.08?"The engine says you're a bit better.":w>=-.08?"The engine calls it about equal.":w>=-.25?"The engine says you're a bit worse.":w>=-.6?"The engine says you're clearly worse.":"The engine says you're losing."; }
// net material change for pov between two positions, in words
function material(f0,f1,pov){ const val=f=>{ let t=0; for(const row of new Chess(f).board()) for(const p of row) if(p&&p.type!=="k") t+=(p.color===pov?1:-1)*VAL[p.type]; return t; };
  const n=val(f1)-val(f0); if(n<=-1) return `You're down ${-n} point${n===-1?"":"s"} of material.`; if(n>=1) return `You're up ${n} point${n===1?"":"s"} of material.`; return ""; }
// why a move matters, in words, plus circles/arrows for what it hits. pov is the side we're explaining for ("you").
const listAnd=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
function explainMove(before,m,after,pov,o={}){ const me=m.color, them=me==="w"?"b":"w", mine=me===pov, parts=[], shapes=[], pc=m.promotion||m.piece;
  const own=col=>col===pov?"your":"the", P=(t,col)=>`${own(col)} ${PN[t]}`;
  if(after.isCheckmate()){ const ks=SQK(after,them); shapes.push(Circ(ks,"red"));
    const back=(ks[1]==="1"||ks[1]==="8")&&"rq".includes(pc)&&m.to[1]===ks[1], fwd=them==="w"?1:-1, F="abcdefgh", kf=F.indexOf(ks[0]);
    const wall=[-1,0,1].map(a=>F[kf+a]?F[kf+a]+(+ks[1]+fwd):null).filter(q=>{ const x=q&&after.get(q); return x&&x.color===them; }).length;
    if(back&&wall>=2) return {text:"checkmate on the back rank. The king is trapped behind its own pawns",shapes};
    if(pc==="n"&&TH.attacksFrom(after,ks).length&&[...new Set(TH.attacksFrom(after,ks))].every(q=>{ const x=after.get(q); return x&&x.color===them; })) return {text:"smothered mate. The king is boxed in by its own pieces",shapes};
    return {text:mine?"checkmate. The king is attacked and has no way out":"checkmate",shapes}; }
  const kSq=SQK(after,them), checkers=after.inCheck()?TH.attackers(after,kSq,me):[];
  const takers=[...new Set(after.moves({verbose:true}).filter(x=>x.to===m.to).map(x=>x.from))], sac=mine&&pc!=="p"&&takers.length&&(!TH.attackers(after,m.to,me).length||takers.some(q=>VAL[after.get(q).type]<VAL[pc]))&&VAL[m.captured||"p"]<VAL[pc]-1;
  // what's threatened before this move (for the defender's moves)
  const threatened=(c,col)=>TH.attackers?[...new Set(c.board().flat().filter(x=>x&&x.color===col&&x.type!=="k").map(x=>x.square).filter(q=>{ const a=TH.attackers(c,q,col==="w"?"b":"w"); if(!a.length) return false; return !TH.attackers(c,q,col).length||a.some(f=>VAL[c.get(f).type]<VAL[c.get(q).type]); }))]:[];
  if(!mine&&o.reply){ if(before.inCheck()){ const left=threatened(after,me).filter(q=>q!==m.to); parts.push(`gets out of check${left.length?`, but ${P(after.get(left[0]).type,me)} is still under attack`:""}`); }
    else { const was=threatened(before,me); if(was.length>=2&&!m.captured){ const left=threatened(after,me); parts.push(left.length?`can't save everything: ${P(after.get(left[0]).type,me)} is still hanging`:"saves the piece"); }
      else if(was.includes(m.from)&&!m.captured) parts.push(`moves ${P(m.piece,me)} out of danger`); } }
  if(m.captured&&!(m.captured==="p"&&(after.inCheck()||m.promotion))){ const defended=TH.attackers(before,m.to,them).length>0;
    if(!defended) parts.push(`takes ${P(m.captured,them)} for free`);
    else if(VAL[m.captured]>VAL[m.piece]) parts.push(`takes ${P(m.captured,them)} with a ${PN[m.piece]}, a winning trade`);
    else parts.push(`takes ${P(m.captured,them)}`); }
  if(m.promotion) parts.push(`makes a new ${PN[m.promotion]}`);
  if(checkers.length>=2){ parts.push("double check, so only the king can move"); checkers.forEach(q=>shapes.push(A(q+kSq,"red"))); }
  else if(checkers.length){ const disc=!checkers.includes(m.to); parts.push(disc?`discovered check from the ${PN[after.get(checkers[0]).type]}`:"check"); shapes.push(A(checkers[0]+kSq,"red"));
    const outs=after.moves(); if(outs.length===1) parts.push("and there's only one way out"); }
  // the moved piece's new targets: a fork, or a threat
  const hits=TH.attacksFrom(after,m.to).filter(q=>{ const x=after.get(q); return x&&x.color===them&&x.type!=="k"&&x.type!=="p"&&(VAL[x.type]>VAL[pc]||!TH.attackers(after,q,them).length); });
  const kingHit=checkers.includes(m.to), forkK=!sac&&kingHit&&hits.length>=1&&checkers.length===1;
  if(forkK){ for(const x of ["check","and there's only one way out"]){ const i=parts.indexOf(x); if(i>=0) parts.splice(i,1); } }
  if(sac){ parts.push(`a sacrifice: ${PN[pc]==="queen"?"the queen":"the "+PN[pc]} can be taken, but taking it costs them`); shapes.push(...takers.map(q=>Circ(q,"yellow"))); }
  else if(hits.length+(kingHit?1:0)>=2){ parts.push(`${forkK?"check and ":""}it's a fork: the ${PN[pc]} attacks ${listAnd([...(kingHit?["the king"]:[]),...hits.map(q=>P(after.get(q).type,them).replace(/^your /,"your ").replace(/^the /,"the "))])} at once`); hits.forEach(q=>shapes.push(Circ(q,"red"))); }
  else if(!sac&&hits.length===1&&!kingHit&&(mine||o.reply)){ const pin=pinnedBy(after,hits[0],them,me);
    parts.push(`attacks ${P(after.get(hits[0]).type,them)}${pin?`, which is pinned to the king and can't move away`:""}`); shapes.push(Circ(hits[0],"red")); if(pin) shapes.push(A(pin+SQK(after,them),"paleBlue")); }
  // discovered attacks on big pieces
  for(const row of after.board()) for(const x of row){ if(!x||x.color!==me||!"qrb".includes(x.type)||x.square===m.to) continue;
    const was=TH.attacksFrom(before,x.square), now=TH.attacksFrom(after,x.square);
    for(const q of now) if(!was.includes(q)){ const t=after.get(q); if(t&&t.color===them&&t.type!=="k"&&(VAL[t.type]>=5||!TH.attackers(after,q,them).length)){ parts.push(`and opens the ${PN[x.type]}'s line onto ${P(t.type,them)}`); shapes.push(A(x.square+q,"red")); } } }
  // pins made by the moved piece
  if("qrb".includes(m.piece)){ const F="abcdefgh", f0=F.indexOf(m.to[0]), r0=+m.to[1]-1, dirs=[];
    if(m.piece!=="b") dirs.push([1,0],[-1,0],[0,1],[0,-1]); if(m.piece!=="r") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    for(const [df,dr] of dirs){ let a=null; for(let k=1;k<8;k++){ const f=f0+df*k, rr=r0+dr*k; if(f<0||f>7||rr<0||rr>7) break; const q=F[f]+(rr+1), x=after.get(q); if(!x) continue;
        if(!a){ if(x.color!==them||x.type==="k") break; a={q,x}; continue; }
        const slides=(df===0||dr===0)?"rq":"bq";
        if(x.color===them&&(x.type==="k"||VAL[x.type]>VAL[a.x.type])&&!slides.includes(a.x.type)&&a.x.type!=="p"){ parts.push(`pins ${P(a.x.type,them)} to ${x.type==="k"?"the king":P(x.type,them)}`); shapes.push(Circ(a.q,"red")); }
        break; } } }
  // a quiet move: does it threaten mate?
  if(!after.inCheck()&&!m.captured&&!parts.length){ const f=after.fen().split(" "); f[1]=me; f[3]="-"; let t=null; try{ const c=new Chess(f.join(" ")); for(const x of c.moves({verbose:true})){ const c2=new Chess(c.fen()); c2.move(x); if(c2.isCheckmate()){ t=x; break; } } }catch(e){}
    if(t){ parts.push(`threatens checkmate with ${t.san}`); shapes.push(A(t.from+t.to,"paleRed")); } }
  const out=parts.filter(Boolean); return {text:(mine?out:out.slice(0,2)).join(", "),shapes}; }
// if the piece on q (color col) shields its king from an attacker of color by, return that attacker's square
function pinnedBy(c,q,col,by){ const k=SQK(c,col); if(!k) return null; const f=c.fen(); let c2; try{ c2=new Chess(f); c2.remove(q); }catch(e){ return null; }
  const now=TH.attackers(c,k,by), then=TH.attackers(c2,k,by); return then.find(x=>!now.includes(x)&&"qrb".includes(c.get(x).type))||null; }
function SQK(c,col){ for(const row of c.board()) for(const x of row) if(x&&x.type==="k"&&x.color===col) return x.square; return null; }
/* buttons under an explanation. bad: your move and the punishment; better: the line you should have played */
function demoButtons(el,{fen,played,pv,best,bestPv,pov,orient,restore,why,right}){ if(!el) return; const row=document.createElement("div"); row.className="row2 dbtns";
  const mk=(label,fnc)=>{ const b=document.createElement("button"); b.className="btn ghost small show"; b.innerHTML=`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg> ${label}`; b.onclick=fnc; row.appendChild(b); };
  if(played) mk("Show me what happens",async()=>{ let line=pv; const c=new Chess(fen); c.move(mv(played)); const after=c.fen();
      if(!line||line.length<4){ const r=await run(after,{movetime:700}); if(r.lines[0]&&r.lines[0].pv.length>(line||[]).length) line=r.lines[0].pv; }
      line=line||[];
      demo({fen,moves:[played,...line.slice(0,cutLen(after,line,pov,"lose"))],orient,pov,title:"What happens",restore,firstBad:true}); });
  if(why) mk("Why it works",()=>demo(why));
  if(right&&right.length) mk("Show the right move",()=>demo({fen,moves:right,orient,pov,title:"The right move",restore}));
  if(best) mk("Show the better move",async()=>{ let line=bestPv&&bestPv.length?bestPv:null; if(!line){ const r=await run(fen,{movetime:500}); line=r.lines[0]?r.lines[0].pv:[best]; }
      if(line[0].slice(0,4)!==best.slice(0,4)) line=[best];
      if(line.length<4){ const c=new Chess(fen); c.move(mv(best)); const r=await run(c.fen(),{movetime:700}); if(r.lines[0]) line=[best,...r.lines[0].pv]; }
      demo({fen,moves:line.slice(0,Math.min(line.length,Math.max(1,cutLen(fen,line,pov,"gain"))+2)),orient,pov,title:"The better move",restore}); });
  el.appendChild(row); }

/* ================= lessons ================= */
let SES=null;
const lessonDone=id=>S.done[id]||0;
const nextLesson=()=>LESSONS.find(l=>!S.done[l.id])||null;
function openPlay(){ document.body.classList.add("playing"); play.hidden=false; scrollTo(0,0); initBoard(); requestAnimationFrame(()=>CG.redrawAll()); }
function closePlay(){ if(DEMO){ DEMO.restore=null; stopDemo(); } engineStop(); onMove=null; onSelect=null; if(SES&&SES.timer) clearInterval(SES.timer); SES=null; if(CG&&CG.state&&!CG.state.coordinates){ CG.set({coordinates:true}); CG.redrawAll(); } play.hidden=true; document.body.classList.remove("playing"); $('promo').hidden=true; home(); }
$('pclose').onclick=()=>{ if(SES&&SES.kind==="game") saveGame(); closePlay(); };
function setProgress(i,n){ $('pfill').style.width=`${Math.round(i/n*100)}%`; }
function startLesson(L){ const items=[...(L.intro||[]).map(x=>({t:"intro",x})),...L.drills.map(d=>({t:"drill",d}))];
  SES={kind:"lesson",L,items,i:0,miss:0,autoQueen:true}; openPlay(); $('pcount').textContent=""; lessonStep(); }
function lessonStep(){ const s=SES; setProgress(s.i,s.items.length); onMove=null; onSelect=null; $('promo').hidden=true;
  if(s.i>=s.items.length) return lessonDone_();
  const it=s.items[s.i]; s.ch=null;
  if(it.t==="intro"){ const x=it.x, ch=new Chess(x.fen||undefined); s.ch=ch;
    show(ch,{orient:"white",shapes:[...(x.arrows||"").split(" ").filter(Boolean).map(u=>A(u,"paleBlue")),...(x.circles||"").split(" ").filter(Boolean).map(q=>Circ(q,"red"))]});
    $('board').classList.toggle("faded",!x.fen);
    panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.title)}</p><p class="idea">${esc(x.t)}</p><button class="btn go wide" id="nx">${s.items[s.i+1]&&s.items[s.i+1].t==="drill"?"Try it":"Next"}</button></div>`;
    $('nx').onclick=()=>{ s.i++; lessonStep(); }; return; }
  $('board').classList.remove("faded"); runDrill(it.d); }
function drillNext(){ SES.i++; lessonStep(); }
function lessonDone_(){ const s=SES, st=s.miss===0?3:s.miss<=2?2:1; S.done[s.L.id]=Math.max(S.done[s.L.id]||0,st); practiced(); save(); snd("done"); setProgress(1,1);
  const nl=nextLesson();
  panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Lesson complete</p><h2>${esc(s.L.title)}</h2><div class="stars">${[1,2,3].map(i=>`<i class="${i<=st?"on":""}">★</i>`).join("")}</div>
    <p class="muted">${s.miss?`${s.miss} miss${s.miss>1?"es":""} along the way.`:"No misses. Clean."}</p>
    ${nl?`<button class="btn go wide" id="nl">Next: ${esc(nl.title)}</button>`:""}<button class="btn ${nl?"ghost":"go"} wide" id="dn">Done</button></div>`;
  $('dn').onclick=closePlay; if($('nl')) $('nl').onclick=()=>startLesson(nl); }
const sideName=c=>c==="w"?"White":"Black";
function fb(html,kind){ const f=$('fb'); if(f){ f.className="fb "+(kind||""); f.innerHTML=html; } }
function runDrill(d){ const s=SES; s.tries=0;
  if(d.k==="puzzle") return drillPuzzle(d); if(d.k==="line") return drillLine(d); if(d.k==="tap") return drillTap(d);
  if(d.k==="goal") return drillGoal(d); if(d.k==="choice") return drillChoice(d); if(d.k==="play") return drillPlay(d); drillNext(); }
const orientOf=fen=>fen.split(" ")[1]==="w"?"white":"black";
const youOf=fen=>orientOf(fen);
// find the move: try it on the board; the engine explains a wrong one
function drillPuzzle(d){ const s=SES, ch=new Chess(d.fen); s.ch=ch; let k=0; const you=youOf(d.fen);
  const prompt=()=>{ panel.innerHTML=`<div class="card2"><p class="eyebrow">${sideName(ch.turn())} to play${d.steps.length>1?` · move ${k+1} of ${d.steps.length}`:""}</p><p class="idea">${k===0?"Find the best move.":"Keep going: finish the job."}</p>
    <div class="fb" id="fb"></div><div class="row2"><button class="btn ghost small" id="hint">Hint</button><button class="btn ghost small" id="showme">Show me</button></div></div>`;
    $('hint').onclick=()=>{ const st=d.steps[k]; fb(esc(d.hint||"Look for checks, captures and threats."),"tip"); arrows([Circ(st.m.slice(0,2),"yellow")]); s.tries=Math.max(s.tries,1); };
    $('showme').onclick=()=>{ const st=d.steps[k]; arrows([A(st.m,"green")]); fb(`Play <b>${esc(st.san)}</b>.`,"tip"); s.shown=true; }; };
  show(ch,{orient:orientOf(d.fen),you}); prompt();
  onMove=async u=>{ const st=d.steps[k], ok=u.slice(0,4)===st.m.slice(0,4)||st.alts.some(a=>a.slice(0,4)===u.slice(0,4));
    if(ok){ const fen0=ch.fen(); const m=apply(ch,u,{anim:false}); show(ch,{orient:orientOf(d.fen),last:[m.from,m.to]}); snd("ok");
      const alt=u.slice(0,4)!==st.m.slice(0,4);
      fb(`<b>${alt?"That works too!":["Yes!","Exactly.","Right!"][k%3]}</b> ${esc((d.why&&d.why[k])||"")}${alt?` <span class="muted">(The idea we had in mind was ${esc(st.san)}.)</span>`:""}`,"good");
      $('hint').disabled=$('showme').disabled=true;
      if(st.reply&&!alt){ await sleep(900); const r=apply(ch,st.reply); show(ch,{orient:orientOf(d.fen),you,last:[r.from,r.to]}); k++; prompt(); fb(`${sideName(r.color)} replied ${esc(fmtSan(r,fen0))}.`,""); }
      else { if(s.tries||s.shown) s.miss++; if(LESSON_THEME[s.L.id]) recordTheme([LESSON_THEME[s.L.id]],!(s.tries||s.shown)); onMove=null; $('hint').parentNode.innerHTML=`<button class="btn go wide" id="nx">Continue</button>`; $('nx').onclick=drillNext;
        const sol=[]; d.steps.slice(0,k).forEach(x=>{ sol.push(x.m); if(x.reply) sol.push(x.reply); }); sol.push(u); const endFen=ch.fen();
        demoButtons($('fb'),{why:{fen:d.fen,moves:sol,orient:orientOf(d.fen),pov:d.fen.split(" ")[1],title:"Why it works",restore:()=>show(new Chess(endFen),{orient:orientOf(d.fen)})}}); playOutBtn($('fb'),endFen,d.fen.split(" ")[1]); }
      return; }
    s.tries++; snd("no"); const fen=ch.fen(), c2=new Chess(fen); let m; try{ m=c2.move(mv(u)); }catch(e){ show(ch,{orient:orientOf(d.fen),you}); return; }
    fb(`<b>Not quite.</b> <span id="whyx">Let me see why…</span>`,"bad"); show(ch,{orient:orientOf(d.fen),you});
    if(s.tries>=2) arrows([Circ(st.m.slice(0,2),"yellow")]);
    const r=await run(c2.fen(),{movetime:350}); if(SES!==s) return; const w=$('whyx'); if(w){ w.textContent=whyBad(c2.fen(),r,ch.turn())||"There's something stronger.";
      const rest=[]; d.steps.slice(k).forEach(x=>{ rest.push(x.m); if(x.reply) rest.push(x.reply); });
      if(r.lines[0]) demoButtons($('fb'),{fen,played:u,pv:r.lines[0].pv,right:rest,pov:ch.turn(),orient:orientOf(d.fen),restore:()=>{ show(ch,{orient:orientOf(d.fen),you}); if(s.tries>=2) arrows([Circ(d.steps[k].m.slice(0,2),"yellow")]); }}); }
    if(s.tries>=2&&$('fb')) $('fb').insertAdjacentHTML("beforeend",`<p class="muted">Hint: ${esc(d.hint||"the highlighted piece")}</p>`); }; }
// an opening line: your side's moves are the quiz, the other side plays itself with a note
function drillLine(d){ const s=SES, ch=new Chess(), side=d.side, orient=side==="w"?"white":"black", you=orient; s.ch=ch; let i=0;
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.title)} · you play ${sideName(side)}</p><p class="idea" id="lnote">${side==="w"?"You move first. What's the classic start?":"White starts. Watch, then answer."}</p><div class="fb" id="fb"></div>
    <div class="row2"><button class="btn ghost small" id="hint">Hint</button><button class="btn ghost small" id="showme">Show me</button></div></div>`;
  const step=async()=>{ show(ch,{orient}); setProgress(s.i+i/d.moves.length,s.items.length);
    if(i>=d.moves.length){ onMove=null; fb(`<b>You know the line.</b> Every piece is out and your king is safe. That's a good opening.`,"good"); $('hint').parentNode.innerHTML=`<button class="btn go wide" id="nx">Continue</button>`; $('nx').onclick=drillNext; return; }
    const u=d.moves[i];
    if(ch.turn()!==side){ await sleep(i?700:300); if(SES!==s) return; const f=ch.fen(), m=apply(ch,u); show(ch,{orient,you,last:[m.from,m.to]}); $('lnote').innerHTML=`${sideName(m.color)}: <b>${esc(fmtSan(m,f))}</b>. ${esc((d.theirs||{})[u]||"")}`; i++; return step(); }
    s.tries=0; show(ch,{orient,you,last:ch.history({verbose:true}).slice(-1).map(m=>[m.from,m.to])[0]}); };
  $('hint').onclick=()=>{ const u=d.moves[i]; if(!u) return; arrows([Circ(u.slice(0,2),"yellow")]); fb("This piece moves.","tip"); s.tries=Math.max(1,s.tries); };
  $('showme').onclick=()=>{ const u=d.moves[i]; if(!u) return; arrows([A(u)]); s.shown=true; };
  onMove=async u=>{ const want=d.moves[i], f=ch.fen();
    if(u.slice(0,4)===want.slice(0,4)){ const m=apply(ch,want,{anim:false}); show(ch,{orient,last:[m.from,m.to]}); snd("ok"); fb(`<b>${esc(fmtSan(m,f))}</b> ${esc((d.notes||{})[want]||"")}`,"good"); i++; await sleep(500); return step(); }
    // not the book move: is it still a decent move?
    const c2=new Chess(f); let m2; try{ m2=c2.move(mv(u)); }catch(e){ return show(ch,{orient,you}); }
    show(ch,{orient,you}); fb("Checking that move…",""); const cb=new Chess(f); const mb=cb.move(mv(want));
    const [ra,rb]=await Promise.all([run(c2.fen(),{movetime:300}),run(cb.fen(),{movetime:300})]); if(SES!==s) return;
    const va=ra.lines[0]?ra.lines[0].v:0, vb=rb.lines[0]?rb.lines[0].v:0, loss=wc(vb,side)-wc(va,side);
    if(loss<.08){ fb(`<b>${esc(m2.san)} is playable.</b> The main line is <b>${esc(mb.san)}</b>: ${esc((d.notes||{})[want]||"")}`,"tip"); snd("ok");
      await sleep(400); const m=apply(ch,want,{anim:false}); show(ch,{orient,last:[m.from,m.to]}); arrows([A(want,"green")]); i++; await sleep(1400); return step(); }
    s.tries++; s.miss++; snd("no"); fb(`<b>Not the best here.</b> ${esc(whyBad(c2.fen(),ra,side))}`,"bad"); if(s.tries>=2) arrows([Circ(want.slice(0,2),"yellow")]);
    if(ra.lines[0]) demoButtons($('fb'),{fen:f,played:u,pv:ra.lines[0].pv,best:want,bestPv:rb.lines[0]&&rb.lines[0].pv[0]?[want,...rb.lines[0].pv]:[want],pov:side,orient,restore:()=>{ show(ch,{orient,you}); if(s.tries>=2) arrows([Circ(want.slice(0,2),"yellow")]); }}); };
  step(); }
// strategy: tap a square
function drillTap(d){ const s=SES, ch=new Chess(d.fen); s.ch=ch; show(ch,{orient:orientOf(d.fen)});
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.title)}</p><p class="idea">${esc(d.q)}</p><div class="fb" id="fb"></div><div id="act"></div></div>`;
  onSelect=k=>{ if(!onSelect) return; if(d.ans.includes(k)){ onSelect=null; snd("ok"); arrows(d.ans.map(q=>Circ(q,"green"))); fb(`<b>Right.</b> ${esc(d.why)}`,"good"); $('act').innerHTML=`<button class="btn go wide" id="nx">Continue</button>`; $('nx').onclick=drillNext; }
    else { s.tries++; s.miss++; snd("no"); arrows([Circ(k,"red")]); fb(s.tries>=2?`Not that one. Look at ${esc(d.ans.length>1?"the pawns that share a file":"each piece in turn")}.`:"Not that one. Try again.","bad"); if(s.tries>=3){ arrows(d.ans.map(q=>Circ(q,"yellow"))); } } }; }
// strategy: make a move of the right kind
function drillGoal(d){ const s=SES, ch=new Chess(d.fen); s.ch=ch; const you=youOf(d.fen); show(ch,{orient:orientOf(d.fen),you});
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.title)}</p><p class="idea">${esc(d.q)}</p><div class="fb" id="fb"></div><div id="act"></div></div>`;
  onMove=u=>{ if(d.accept.includes(u.slice(0,4))){ onMove=null; const m=apply(ch,u,{anim:false}); show(ch,{orient:orientOf(d.fen),last:[m.from,m.to]}); snd("ok"); fb(`<b>Good.</b> ${esc(d.why)}`,"good"); $('act').innerHTML=`<button class="btn go wide" id="nx">Continue</button>`; $('nx').onclick=drillNext; }
    else { s.tries++; s.miss++; snd("no"); show(ch,{orient:orientOf(d.fen),you}); fb("Not quite. Think about the idea in the question.","bad"); if(s.tries>=2) arrows(d.accept.map(a=>Circ(a.slice(0,2),"yellow"))); } }; }
function drillChoice(d){ const s=SES, ch=new Chess(d.fen); s.ch=ch; show(ch,{orient:orientOf(d.fen)});
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.title)}</p><p class="idea">${esc(d.q)}</p><div class="opts">${d.opts.map(o=>`<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="fb" id="fb"></div><div id="act"></div></div>`;
  panel.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ const ok=b.dataset.o===d.ans; panel.querySelectorAll(".opt").forEach(x=>{ x.disabled=true; if(x.dataset.o===d.ans) x.classList.add("right"); }); if(!ok){ b.classList.add("wrong"); s.miss++; }
    snd(ok?"ok":"no"); fb(`<b>${ok?"Right.":"Not this time."}</b> ${esc(d.why)}`,ok?"good":"bad"); $('act').innerHTML=`<button class="btn go wide" id="nx">Continue</button>`; $('nx').onclick=drillNext; }); }
// endgames: play it out against the engine until you reach the goal
function drillPlay(d){ const s=SES, ch=new Chess(d.fen), you=youOf(d.fen), me=d.fen.split(" ")[1], orient=orientOf(d.fen); s.ch=ch; s.autoQueen=true; let n=0, busy=false;
  const goalTxt={mate:"Checkmate",promote:"Promote the pawn",catch:"Catch the pawn",hold:"Hold the draw"}[d.goal];
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.title)} · ${goalTxt}</p><p class="idea">${esc(d.q)}</p><div class="pstat"><b id="pn">0</b><span>of ${d.limit} moves</span></div><div class="fb" id="fb"></div>
    <div class="row2" id="act"><button class="btn ghost small" id="hint">Hint</button><button class="btn ghost small" id="restart">Start over</button></div></div>`;
  const done=(ok,msg)=>{ onMove=null; snd(ok?"done":"no"); if(!ok) s.miss++; fb(`<b>${ok?"Done!":"Not this time."}</b> ${esc(msg)}`,ok?"good":"bad");
    $('act').innerHTML=ok?`<button class="btn go wide" id="nx">Continue</button>`:`<button class="btn go wide" id="again">Try again</button><button class="btn ghost wide" id="skip">Skip</button>`;
    if(ok) $('nx').onclick=drillNext; else { $('again').onclick=()=>drillPlay(d); $('skip').onclick=drillNext; } };
  const check=()=>{ if(d.goal==="mate"&&ch.isCheckmate()&&ch.turn()!==me) return done(true,`Mate in ${n} moves.`), true;
    if(ch.isGameOver()){ if(ch.isStalemate()) return done(false,"Stalemate: the king had no moves but wasn't in check. Always leave it a square."), true; if(d.goal==="catch"&&ch.isDraw()) return done(true,"The pawn is gone and it's a draw."), true; return done(false,"The game ended without reaching the goal."), true; }
    if(d.goal==="catch"&&!ch.board().flat().some(p=>p&&p.type==="p"&&p.color!==me)) return done(true,"You caught the pawn."), true;
    if(d.goal==="catch"&&ch.board().flat().some(p=>p&&p.type==="q"&&p.color!==me)) return done(false,"The pawn got through and became a queen."), true;
    if(n>=d.limit&&ch.turn()===me) return done(false,`You used all ${d.limit} moves. Try a more direct plan.`), true; return false; };
  $('hint').onclick=async()=>{ if(busy) return; fb("Thinking…",""); const r=await run(ch.fen(),{movetime:600}); if(SES!==s) return; if(r.best){ arrows([A(r.best)]); fb(`Try ${esc(whyBest(ch.fen(),r.best))}.`,"tip"); } };
  $('restart').onclick=()=>drillPlay(d);
  show(ch,{orient,you});
  onMove=async u=>{ if(busy) return; busy=true; const m=apply(ch,u,{anim:false}); n++; $('pn').textContent=n; show(ch,{orient,last:[m.from,m.to]});
    if(d.goal==="promote"&&m.promotion){ busy=false; return done(true,`Promoted in ${n} moves.`); }
    if(check()){ busy=false; return; }
    const r=await run(ch.fen(),{movetime:350}); if(SES!==s) return; if(!r.best){ busy=false; return; }
    const e=apply(ch,r.best); show(ch,{orient,you,last:[e.from,e.to]}); busy=false; check(); }; }

/* ================= play the computer ================= */
const LEVELS=[
 {n:"Beginner",e:"about 400",o:{skill:0,depth:1,multipv:5},pick:.6},
 {n:"Novice",e:"about 700",o:{skill:0,depth:2,multipv:3},pick:.3},
 {n:"Casual",e:"about 1000",o:{skill:3,depth:5}},
 {n:"Club",e:"about 1350",o:{elo:1350,movetime:400}},
 {n:"Strong club",e:"about 1600",o:{elo:1600,movetime:500}},
 {n:"Expert",e:"about 1900",o:{elo:1900,movetime:600}},
 {n:"Master",e:"about 2200",o:{elo:2200,movetime:800}},
 {n:"Stockfish",e:"2800+",o:{movetime:1200}}];
const COACH={live:"Live coach",review:"Review after",off:"No help"};
const GRADE=[[.3,"Blunder","??"],[.2,"Mistake","?"],[.1,"Inaccuracy","?!"]];
const grade=loss=>GRADE.find(g=>loss>=g[0])||null;
function newGame(){ const color=S.color==="r"?(Math.random()<.5?"w":"b"):S.color;
  S.game={pgn:"",you:color,level:S.level,coach:S.coach,marks:{},started:Date.now()}; save(); startGame(); }
function saveGame(){ if(SES&&SES.kind==="game"&&S.game){ S.game.pgn=SES.ch.pgn(); S.game.marks=SES.marks; save(); } }
function startGame(){ const g=S.game, ch=g.fen?new Chess(g.fen):new Chess(); try{ if(g.pgn) ch.loadPgn(g.pgn); }catch(e){}
  SES={kind:"game",ch,you:g.you,orient:g.you==="w"?"white":"black",lv:LEVELS[g.level],coach:g.coach,marks:g.marks||{},pre:null,busy:false,autoQueen:false};
  openPlay(); $('pfill').style.width="0%"; $('pcount').textContent="";
  panel.innerHTML=`<div class="gpanel"><div class="ghead"><div><b>${esc(SES.lv.n)}</b> <span class="muted">${esc(SES.lv.e)}</span></div><span class="gstat" id="gstat"></span></div>
    <div class="coachbox" id="coach" hidden></div><div class="moves" id="moves"></div>
    <div class="gbtns"><button class="btn ghost small" id="ghint" ${g.coach==="off"?"disabled":""}>Hint</button><button class="btn ghost small" id="gthr">Threats</button><button class="btn ghost small" id="gback">Take back</button><button class="btn ghost small" id="gflip">Flip</button><button class="btn ghost small" id="gres">Resign</button></div>
    <p class="muted small">${esc(COACH[g.coach])}${g.coach==="live"?": I'll stop you after a mistake.":g.coach==="review"?": we'll go over the game at the end.":"."}</p></div>`;
  $('ghint').onclick=gameHint; $('gthr').onclick=gameThreats; $('gback').onclick=takeBack; $('gflip').onclick=()=>{ SES.orient=SES.orient==="white"?"black":"white"; refresh(); };
  $('gres').onclick=e=>{ const b=e.currentTarget; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent="Sure?"; return; } endGame("resign"); };
  onMove=userMove; refresh(); turn(); }
function refresh(){ const s=SES, h=s.ch.history({verbose:true}), last=h[h.length-1]; show(s.ch,{orient:s.orient,you:s.busy||s.over?null:(s.you==="w"?"white":"black"),last:last?[last.from,last.to]:undefined}); renderMoves(); }
function startOf(ch){ const hd=ch.getHeaders?ch.getHeaders():(ch.header?ch.header():{}); return hd&&hd.FEN?hd.FEN:null; }
function renderMoves(){ const s=SES, h=s.ch.history(), el=$('moves'); if(!el) return; let out=""; const sf=(startOf(s.ch)||"x w - - 0 1").split(" "), bf=sf[1]==="b"?1:0, n0=+sf[5]||1;
  h.forEach((san,j)=>{ const ply=j+bf; if(ply%2===0) out+=`<span class="mn">${n0+ply/2}.</span>`; else if(j===0) out+=`<span class="mn">${n0}…</span>`; const mk=s.marks[j];
    out+=`<span class="mv ${mk?"g"+mk.replace(/\W/g,c=>({"?":"q","!":"x"})[c]):""}">${esc(san)}${mk?`<i>${mk}</i>`:""}</span>`; });
  el.innerHTML=out||`<span class="muted">${s.you==="w"?"You have White. Your move.":"You have Black. The engine moves first."}</span>`; el.scrollLeft=el.scrollWidth; }
function status(t){ const e=$('gstat'); if(e) e.textContent=t; }
async function turn(){ const s=SES; if(!s||s.kind!=="game") return; if(s.ch.isGameOver()) return endGame();
  if(s.ch.turn()===s.you){ status("Your move"); s.busy=false; refresh(); if(s.coach==="live"){ const f=s.ch.fen(); s.pre={fen:f,p:run(f,{movetime:700,multipv:1})}; } return; }
  s.busy=true; refresh(); status("Thinking…"); await engineMove(); }
async function engineMove(){ const s=SES, lv=s.lv, f=s.ch.fen(); const r=await run(f,lv.o); if(SES!==s||!r.best) return;
  let u=r.best; if(lv.pick&&r.lines.length>1&&Math.random()<lv.pick){ const L=r.lines.filter(x=>x.m); u=L[Math.floor(Math.random()*L.length)].m; }
  await sleep(250); if(SES!==s) return; apply(s.ch,u); saveGame(); turn(); }
async function userMove(u){ const s=SES; if(s.busy) return; s.busy=true; const f=s.ch.fen(), ply=s.ch.history().length; let m; try{ m=apply(s.ch,u,{anim:false}); }catch(e){ s.busy=false; return refresh(); }
  refresh(); $('coach').hidden=true; saveGame();
  if(s.coach==="live"&&!s.ch.isGameOver()){ status("Coach is looking…"); const pre=s.pre&&s.pre.fen===f?await s.pre.p:await run(f,{movetime:700}); const after=await run(s.ch.fen(),{movetime:500}); if(SES!==s) return;
    const b=pre.lines[0], a=after.lines[0]; if(b&&a){ const loss=wc(b.v,s.you)-wc(a.v,s.you), g=grade(loss);
      if(g){ s.marks[ply]=g[2]; renderMoves(); saveGame(); }
      if(g&&g[0]>=.2&&b.m!==u.slice(0,4)&&b.m!==u){ const o=outcome(s.ch.fen(),a.pv,s.you); const why=whyBad(s.ch.fen(),after,s.you), best=whyBest(f,b.m,o.sq);
        status("Coach"); arrows([A(u,"red"),A(b.m,"green")]); snd("no");
        $('coach').hidden=false; $('coach').className="coachbox "+(g[0]>=.3?"bl":"mi");
        $('coach').innerHTML=`<b>${g[1]}.</b> ${esc(why)} <span class="better">Better was ${esc(best)}.</span><div class="row2"><button class="btn go small" id="cback">Take it back</button><button class="btn ghost small" id="ckeep">Keep playing</button></div>`;
        const tip=coachTip(f,u,a.pv,s.you); if(tip) $('coach').querySelector('.better').insertAdjacentHTML("afterend",`<p class="coachtip">${esc(tip)}</p>`);
        demoButtons($('coach').querySelector('.row2').parentNode,{fen:f,played:u,pv:a.pv,best:b.m,bestPv:b.pv,pov:s.you,orient:s.orient,restore:()=>{ refresh(); arrows([A(u,"red"),A(b.m,"green")]); }});
        $('coach').appendChild($('coach').querySelector('.row2:not(.dbtns)'));
        $('cback').onclick=()=>{ s.ch.undo(); delete s.marks[ply]; $('coach').hidden=true; saveGame(); s.busy=false; turn(); };
        const kinds=classifyMistake(f,b.pv,s.ch.fen(),a.pv); if(kinds.length) $('coach').querySelector('.row2').insertAdjacentHTML("beforebegin",`<div class="tchips">${kinds.filter(t=>THN[t]).map(t=>`<span class="tchip">${esc(THN[t].n)}</span>`).join("")}</div>`);
        const logged=()=>{ if(!s.logged) s.logged={}; if(!s.logged[ply]){ s.logged[ply]=1; recordTheme(kinds,false,"game"); } }; logged();
        $('ckeep').onclick=()=>{ $('coach').hidden=true; addDeck(f,b.m,u,why,a.pv,b.pv); turn(); }; return; }
      if(!g&&b.m===u.slice(0,4)&&Math.abs(b.v)<3000){ const o=outcome(f,b.pv,s.you); if(o.net>=2||(b.mate!=null)) { $('coach').hidden=false; $('coach').className="coachbox gd"; $('coach').innerHTML=`<b>Best move!</b> ${esc(whyBest(f,b.m))}.`; } } } }
  turn(); }
async function gameHint(){ const s=SES; if(s.busy||s.ch.turn()!==s.you) return; status("Looking…"); const r=s.pre&&s.pre.fen===s.ch.fen()?await s.pre.p:await run(s.ch.fen(),{movetime:700}); if(SES!==s||!r.lines[0]) return;
  arrows([Circ(r.lines[0].m.slice(0,2),"yellow")]); status("Hint: this piece"); s.hinted=(s.hinted||0)+1; }
function takeBack(){ const s=SES; if(s.over) return; engineStop(); let n=s.ch.turn()===s.you?2:1; while(n--&&s.ch.history().length){ s.ch.undo(); delete s.marks[s.ch.history().length]; }
  $('coach').hidden=true; saveGame(); s.busy=false; s.pre=null; turn(); }
function endGame(why){ const s=SES; if(s.over) return; s.over=true; s.busy=true; onMove=null; const ch=s.ch; let res="draw", t="Draw";
  if(why==="resign"){ res="loss"; t="You resigned"; } else if(ch.isCheckmate()){ res=ch.turn()===s.you?"loss":"win"; t=res==="win"?"Checkmate. You win!":"Checkmate. The engine wins."; }
  else if(ch.isStalemate()) t="Stalemate: a draw"; else if(ch.isThreefoldRepetition()) t="Draw by repetition"; else if(ch.isInsufficientMaterial()) t="Draw: not enough pieces to mate"; else if(ch.isDraw()) t="Draw by the 50-move rule";
  if(s.coach==="live"){ if(!S.reviewed) S.reviewed={}; S.reviewed[gidOf(ch.pgn())]=1; }
  const mk=Object.values(s.marks||{}); S.games.unshift({r:res,lv:S.game.level,you:s.you,n:Math.ceil(ch.history().length/2),at:Date.now(),pgn:ch.pgn(),bl:s.coach==="live"?mk.filter(x=>x==="??").length:null,mi:s.coach==="live"?mk.filter(x=>x==="?").length:null,acc:null,custom:!!startOf(ch)}); logDay("game"); S.games=S.games.slice(0,30); S.game=null; practiced(); save();
  snd(res==="win"?"done":res==="loss"?"no":"ok"); refresh(); status(t);
  $('coach').hidden=false; $('coach').className="coachbox "+(res==="win"?"gd":res==="loss"?"bl":"mi");
  $('coach').innerHTML=`<b>${esc(t)}</b><div class="row2"><button class="btn go small" id="grev">Review the game</button><button class="btn ghost small" id="gnew">New game</button></div>`;
  $('grev').onclick=()=>review(ch.pgn(),s.you); $('gnew').onclick=()=>{ closePlay(); setupSheet(); }; }
// review: grade every move you made, explain the mistakes, and save them as puzzles
async function review(pgn,you){ const ch=new Chess(); ch.loadPgn(pgn); const h=ch.history({verbose:true}); const st0=startOf(ch); const c=st0?new Chess(st0):new Chess(), fens=[c.fen()]; for(const m of h){ c.move(m.san); fens.push(c.fen()); }
  SES={kind:"review",ch:new Chess(),you,orient:you==="w"?"white":"black"}; const s=SES; onMove=null;
  panel.innerHTML=`<div class="gpanel"><p class="eyebrow">Game review</p><p class="idea" id="rv">Analyzing ${h.length} moves…</p><div class="pbar2"><i id="rvbar"></i></div></div>`;
  const ev=[]; for(let i=0;i<fens.length;i++){ const r=await run(fens[i],{movetime:220}); if(SES!==s) return; ev.push(r.lines[0]||{v:0,m:null,pv:[]}); $('rvbar').style.width=`${Math.round((i+1)/fens.length*100)}%`; }
  const marks={}, bad=[];
  h.forEach((m,i)=>{ if(m.color!==you) return; const b=ev[i], a=ev[i+1]; if(!b||!a) return; const loss=wc(b.v,you)-wc(a.v,you), g=grade(loss); if(g&&b.m&&b.m!==m.from+m.to+(m.promotion||"")){ marks[i]=g[2]; bad.push({i,g,m,b,a,fen:fens[i],after:fens[i+1]}); } });
  const cnt=k=>bad.filter(x=>x.g[1]===k).length;
  { const gi=S.games.find(x=>x.pgn===pgn); if(gi){ gi.acc=accuracy(ev,h,you); gi.bl=cnt("Blunder"); gi.mi=cnt("Mistake"); } logDay("rev"); }
  for(const x of bad) if(x.g[0]>=.2){ const why=whyBad(x.after,{lines:[x.a]},you); addDeck(x.fen,x.b.m,x.m.from+x.m.to+(x.m.promotion||""),why,x.a.pv,x.b.pv); x.kinds=classifyMistake(x.fen,x.b.pv,x.after,x.a.pv); }
  if(!S.reviewed) S.reviewed={}; const gid=gidOf(pgn); if(!S.reviewed[gid]){ S.reviewed[gid]=1; const ks=Object.keys(S.reviewed); if(ks.length>40) delete S.reviewed[ks[0]]; bad.forEach(x=>x.kinds&&recordTheme(x.kinds,false,"game")); }
  save();
  const go=k=>{ const x=bad[k]; const cc=new Chess(x.fen); show(cc,{orient:s.orient,shapes:[A(x.m.from+x.m.to,"red"),A(x.b.m,"green")]});
    const o=outcome(x.after,x.a.pv,you); $('rvd').innerHTML=`<p><b>${esc(fmtSan(x.m,x.fen))} was ${x.g[1]==="Inaccuracy"?"an":"a"} ${x.g[1].toLowerCase()}.</b> ${esc(whyBad(x.after,{lines:[x.a]},you))}</p><p class="better">Better was ${esc(whyBest(x.fen,x.b.m,o.sq))}.</p>${x.kinds&&x.kinds.length?`<div class="tchips">${x.kinds.filter(t=>THN[t]).map(t=>`<span class="tchip">${esc(THN[t].n)}</span>`).join("")}</div>`:""}
      <button class="btn ghost small" id="rtry">Try to find it</button>`;
    demoButtons($('rvd'),{fen:x.fen,played:x.m.from+x.m.to+(x.m.promotion||""),pv:x.a.pv,best:x.b.m,bestPv:x.b.pv,pov:you,orient:s.orient,restore:()=>show(cc,{orient:s.orient,shapes:[A(x.m.from+x.m.to,"red"),A(x.b.m,"green")]})});
    $('rvd').insertBefore($('rvd').querySelector('.dbtns'),$('rtry'));
    $('rtry').onclick=()=>{ show(cc,{orient:s.orient,you:s.orient}); $('rvd').innerHTML=`<p>Find the better move for ${sideName(you)}.</p><div class="fb" id="fb"></div>`; s.ch=cc;
      onMove=async u=>{ const c3=new Chess(x.fen); let mm; try{ mm=c3.move(mv(u)); }catch(e){ return show(cc,{orient:s.orient,you:s.orient}); }
        const ok=u.slice(0,4)===x.b.m.slice(0,4)||await(async()=>{ const r=await run(c3.fen(),{movetime:300}); return r.lines[0]&&wc(x.b.v,you)-wc(r.lines[0].v,you)<.05; })();
        if(ok){ onMove=null; snd("ok"); show(c3,{orient:s.orient,last:[mm.from,mm.to]}); fb(`<b>Yes!</b> ${esc(mm.san)} is the move.`,"good"); } else { snd("no"); show(cc,{orient:s.orient,you:s.orient}); fb("Not that one. Look again.","bad"); } }; }; };
  $('rv').parentNode.innerHTML=`<p class="eyebrow">Game review</p>
    ${(()=>{ const a=accuracy(ev,h,you); return a!=null?`<p class="acc">Accuracy <b>${a}%</b></p>`:""; })()}<div class="kv"><div><b>${cnt("Blunder")}</b><span>blunders</span></div><div><b>${cnt("Mistake")}</b><span>mistakes</span></div><div><b>${cnt("Inaccuracy")}</b><span>inaccuracies</span></div></div>
    ${bad.length?`<div class="revlist">${bad.map((x,k)=>`<button class="rvi g${x.g[2].replace(/\W/g,c=>({"?":"q","!":"x"})[c])}" data-k="${k}"><b>${esc(fmtSan(x.m,x.fen))}</b><span>${x.g[1]}</span></button>`).join("")}</div><div id="rvd" class="rvd"></div>`
      :`<p class="idea">No mistakes found. Clean game!</p>`}
    ${bad.some(x=>x.g[0]>=.2)?`<p class="muted small">Your mistakes and blunders were added to Learn from your games.</p>`:""}
    <button class="btn go wide" id="rdone">Done</button>`;
  panel.querySelectorAll(".rvi").forEach(b=>b.onclick=()=>{ panel.querySelectorAll(".rvi").forEach(x=>x.classList.toggle("on",x===b)); go(+b.dataset.k); });
  if(bad.length) panel.querySelector(".rvi").click(); else show(new Chess(fens[fens.length-1]),{orient:s.orient});
  $('rdone').onclick=closePlay; }
const gidOf=pgn=>pgn.length+":"+pgn.slice(-40);
function addDeck(fen,best,played,why,pv,bestPv){ if(S.deck.some(x=>x.fen===fen)) return; S.deck.unshift({fen,best,played,why,pv:(pv||[]).slice(0,10),bestPv:(bestPv||[]).slice(0,10),at:Date.now()}); S.deck=S.deck.slice(0,60); save(); }
// learn from your games: your own mistakes, as puzzles
function startDeck(){ if(!S.deck.length) return; const items=S.deck.slice(0,10); SES={kind:"deck",items,i:0,right:0}; openPlay(); deckStep(); }
function deckStep(){ const s=SES; setProgress(s.i,s.items.length); if(s.i>=s.items.length){ practiced(); save(); snd("done");
    panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Learn from your games</p><h2>${s.right} of ${s.items.length} found</h2><p class="muted">Positions you solve leave the deck. The rest come back next time.</p><button class="btn go wide" id="dn">Done</button></div>`; $('dn').onclick=closePlay; return; }
  const x=s.items[s.i], ch=new Chess(x.fen), you=ch.turn(), orient=you==="w"?"white":"black"; s.ch=ch; let tries=0; show(ch,{orient,you:orient});
  panel.innerHTML=`<div class="card2"><p class="eyebrow">From your game · ${sideName(you)} to play</p><p class="idea">In the game you played ${esc(new Chess(x.fen).move(mv(x.played)).san)}. Find the better move.</p><div class="fb" id="fb"></div><div class="row2" id="act"><button class="btn ghost small" id="showme">Show me</button><button class="btn ghost small" id="skip">Skip</button></div></div>`;
  const fin=ok=>{ onMove=null; if(ok){ s.right++; S.deck=S.deck.filter(y=>y!==x); } save(); $('act').innerHTML=`<button class="btn go wide" id="nx">Next</button>`; $('nx').onclick=()=>{ s.i++; deckStep(); }; };
  const deckDemo=()=>demoButtons($('fb'),{fen:x.fen,played:x.played,pv:x.pv,best:x.best,bestPv:x.bestPv,pov:you,orient,restore:()=>{ show(onMove?ch:new Chess(x.fen),{orient,you:onMove?orient:null}); }});
  $('showme').onclick=()=>{ arrows([A(x.best)]); fb(`${esc(whyBest(x.fen,x.best))}. ${esc(x.why||"")}`,"tip"); fin(false); deckDemo(); };
  $('skip').onclick=()=>{ s.i++; deckStep(); };
  onMove=async u=>{ const c3=new Chess(x.fen); let mm; try{ mm=c3.move(mv(u)); }catch(e){ return show(ch,{orient,you:orient}); }
    let ok=u.slice(0,4)===x.best.slice(0,4); if(!ok){ fb("Checking…",""); const [rb,ra]=await Promise.all([run(x.fen,{movetime:400}),run(c3.fen(),{movetime:300})]); if(SES!==s) return; ok=rb.lines[0]&&ra.lines[0]&&wc(rb.lines[0].v,you)-wc(ra.lines[0].v,you)<.05; }
    if(ok){ snd("ok"); show(c3,{orient,last:[mm.from,mm.to]}); fb(`<b>Yes!</b> ${esc(mm.san)} is the move.${x.why?` <span class="muted">Your move in the game: ${esc(x.why)}</span>`:""}`,"good"); fin(true); deckDemo(); }
    else { tries++; snd("no"); show(ch,{orient,you:orient}); fb(tries>=2?"Not that one. Look for checks, captures and threats first.":"Not that one. Try again.","bad"); if(tries>=2) arrows([Circ(x.best.slice(0,2),"yellow")]); } }; }

/*TRAIN*/
/*PLAN*/
/* ================= home ================= */
function setupSheet(){ app.innerHTML=`<div class="bar"><button class="x" data-act="home" aria-label="Back"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4 7 11l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ttl">Play the computer</div></div>
  <section class="card"><h3>Strength</h3><div class="levels">${LEVELS.map((l,i)=>`<button class="lvl" data-act="lv" data-i="${i}" aria-pressed="${S.level===i}"><b>${i+1}</b><span>${esc(l.n)}</span><small>${esc(l.e)}</small></button>`).join("")}</div>
    <p class="muted small">Ratings are rough. If you win easily, move up a level.</p></section>
  <section class="card"><h3>Your color</h3><div class="seg3">${[["w","White"],["r","Random"],["b","Black"]].map(([k,n])=>`<button data-act="col" data-c="${k}" aria-pressed="${S.color===k}">${n}</button>`).join("")}</div></section>
  <section class="card"><h3>Coaching</h3><div class="seg3">${Object.entries(COACH).map(([k,n])=>`<button data-act="coach" data-c="${k}" aria-pressed="${S.coach===k}">${n}</button>`).join("")}</div>
    <p class="muted small">${S.coach==="live"?"After a mistake or blunder I stop you, explain it, show the better move and let you take it back.":S.coach==="review"?"Play the whole game, then go through every mistake with the better move and why.":"Just play. You can still review the game at the end."}</p></section>
  <button class="btn go wide" data-act="start">Start the game</button>`; scrollTo(0,0); }
function home(){ const nl=nextLesson(), g=S.game, nd=Object.keys(S.done).length, wins=S.games.filter(x=>x.r==="win").length;
  app.innerHTML=`
  <div class="brand"><h1>Chess</h1></div>
  <div class="chips"><span class="chip"><b>${S.pz.r}</b><small>puzzle rating</small></span>${streakNow()?`<span class="chip"><b>${streakNow()}</b><small>day streak</small></span>`:""}<span class="chip"><b>${nd}</b><small>of ${LESSONS.length} lessons</small></span><span class="chip"><b>${S.games.length}</b><small>games · ${wins} won</small></span></div>
  <button class="next" style="--cc:#3c6e47" data-act="${g?"resume":"setup"}"><span class="eyebrow">${g?"Game in progress":"Play now"}</span><h2>${g?"Back to your game":"Play the computer"}</h2>
    <p>${g?`${esc(LEVELS[g.level].n)} · you have ${g.you==="w"?"White":"Black"} · ${esc(COACH[g.coach])}`:`${esc(LEVELS[S.level].n)} (${esc(LEVELS[S.level].e)}) · ${esc(COACH[S.coach])}`}</p><span class="go">${g?"Continue":"New game"}</span></button>
  ${planCard()}
  ${dailyHero()}
  <div class="duo">
    ${puzTiles()}
    <button class="tile" data-act="ophome"><b>Openings</b><span>${reps().length?(()=>{ const o=opStats(); return o.due?`${o.due} move${o.due>1?"s":""} due`:`${o.learned} of ${o.total} moves learned`; })():"Build your repertoire"}</span></button>
    <button class="tile" data-act="progress"><b>Progress</b><span>${(()=>{ const ph=playHistory(); return ph.length?`Playing rating ${ph[ph.length-1]}`:"Ratings, accuracy, blunders"; })()}</span></button>
    ${g?`<button class="tile" data-act="setup"><b>New game</b><span>Pick a level and color</span></button>`:""}
    ${nl?`<button class="tile" data-act="lesson" data-id="${nl.id}"><b>Next lesson</b><span>${esc(nl.title)}: ${esc(nl.sub)}</span></button>`:`<button class="tile" disabled><b>All lessons done</b><span>Replay any of them below</span></button>`}
    ${S.deck.length?`<button class="tile" data-act="deck"><b>Learn from your games</b><span>${S.deck.length} position${S.deck.length>1?"s":""} where you went wrong</span></button>`:""}
  </div>
  ${trainCards()}
  ${LESSON_UNITS.map(u=>{ const ls=LESSONS.filter(l=>l.u===u.key), dn=ls.filter(l=>S.done[l.id]).length; return `<section class="card unit" style="--cc:${u.c}">
    <div class="uhead"><div><h3>${esc(u.name)}</h3><p class="muted">${esc(u.sub)}</p></div><span class="ucount">${dn}/${ls.length}</span></div>
    ${ls.map((l,i)=>{ const st=S.done[l.id]||0, isN=nl&&nl.id===l.id; return `<button class="lrow ${st?"done":""} ${isN?"nx":""}" data-act="lesson" data-id="${l.id}"><span class="lnum">${st?"✓":i+1}</span><span class="lt"><b>${esc(l.title)}</b><span>${esc(l.sub)}</span></span>${st?`<span class="lst">${"★".repeat(st)}<i>${"★".repeat(3-st)}</i></span>`:""}</button>`; }).join("")}</section>`; }).join("")}
  ${S.games.length?`<section class="card"><h3>Recent games</h3><div class="glist">${S.games.slice(0,8).map((x,i)=>`<button class="grow" data-act="rev" data-i="${i}"><span class="gr ${x.r}">${x.r==="win"?"Won":x.r==="loss"?"Lost":"Draw"}</span><span>vs ${esc(LEVELS[x.lv].n)} · ${x.you==="w"?"White":"Black"} · ${x.n} moves</span><em>Review</em></button>`).join("")}</div></section>`:""}
  <section class="card"><h3>How it works</h3><div class="how">
    <p><b>Lessons</b> show an idea, then hand you the board. Try the move first; if it's wrong, the engine shows you why.</p>
    <p><b>Play the computer</b> at eight strengths. The live coach stops you after a mistake and lets you take it back, or play freely and review the game after.</p>
    <p><b>Learn from your games</b> turns your own mistakes into puzzles, so you don't repeat them.</p>
    <p><b>Puzzles</b> come from real engine games and every move is checked: only one move wins. There's no daily limit on anything here.</p></div></section>
  <div class="foot"><div id="bk" style="width:100%"></div>
    <div class="row" style="justify-content:center"><button class="btn ghost small" data-act="sound">Sounds ${S.sound?"on":"off"}</button></div>
    <p class="credits">Engine: Stockfish 19 (GPL-3.0) via stockfish.js. Board: chessground (GPL-3.0). Rules: chess.js (BSD-2). Pieces: Colin M.L. Burnett (CC BY-SA 3.0). Source for all of these is on GitHub; the engine's license is in chess/engine/Copying.txt.</p>
    <div>Version ${esc(APP_VERSION)}</div></div>`;
  if(window.GT_BK) GT_BK.ui($('bk'),{beforeBackup:save});
  loadPZ().then(()=>{ const t=$('themes'); if(t) t.innerHTML=themeList(); }).catch(()=>{}); }
app.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(!b||b.disabled) return; const a=b.dataset.act; ac();
  if(planClick(a,b)!==false) return;
  if(trainClick(a,b)!==false) return;
  if(a==="lesson") return startLesson(LESSONS.find(l=>l.id===b.dataset.id));
  if(a==="setup") return setupSheet();
  if(a==="resume") return startGame();
  if(a==="start"){ engine().catch(()=>{}); return newGame(); }
  if(a==="lv"){ S.level=+b.dataset.i; save(); return setupSheet(); }
  if(a==="col"){ S.color=b.dataset.c; save(); return setupSheet(); }
  if(a==="coach"){ S.coach=b.dataset.c; save(); return setupSheet(); }
  if(a==="deck") return startDeck();
  if(a==="rev"){ const x=S.games[+b.dataset.i]; openPlay(); return review(x.pgn,x.you); }
  if(a==="home"){ home(); return scrollTo(0,0); }
  if(a==="sound"){ S.sound=!S.sound; save(); return home(); } });
addEventListener("resize",()=>CG&&CG.redrawAll());

/* ---------- offline + updates (shared with the other tabs) ---------- */
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")) navigator.serviceWorker.register("../sw.js").catch(()=>{});
async function checkUpdate(){ if(!navigator.onLine||APP_VERSION==="dev"||!play.hidden) return;
  try{ const r=await fetch("../version.json",{cache:"no-store"}); if(!r.ok) return; const v=(await r.json()).v; if(v&&v!==APP_VERSION) $('updBtn').hidden=false; }catch(e){} }
$('updBtn').onclick=async()=>{ $('updBtn').textContent="Updating…"; try{ const reg=await navigator.serviceWorker?.getRegistration(); await reg?.update(); }catch(e){} location.reload(); };
setTimeout(checkUpdate,1500);
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") checkUpdate(); else saveGame(); });
// warm the engine up in the background so the first lesson or game doesn't wait for it
setTimeout(()=>engine().catch(()=>{}),2500);
window.CHESS={get SES(){ return SES; }, explainMove, get PZ(){ return PZ; }, loadPZ, TH, run, engine, LESSONS, move:u=>onMove&&onMove(u), tap:k=>onSelect&&onSelect(k)};
home();
