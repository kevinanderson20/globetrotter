/* ================= puzzles, rush, vision drills, weak spots =================
   Puzzles are mined from engine games (tools/chess/mine.js) and checked so every player move is the only
   winning move. No limits: solve as many as you like. */
let PZ=null, PZP=null;
function loadPZ(){ if(PZP) return PZP;
  PZP=fetch("data/puzzles-1.json").then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(a=>{ PZ=a.map((x,id)=>{ const [prev,line,r,t]=x.split("|"); return {id,prev,line:line.split(" "),r:+r,t:t?t.split(","):[]}; }); return PZ; })
    .catch(e=>{ PZP=null; throw e; }); return PZP; }
const PZDEF=()=>({r:400,n:0,seen:[],daily:{},streak:{n:0,last:null},rush:{timed:0,surv:0},vis:{},ws:{}});
S.pz=Object.assign(PZDEF(),S.pz||{});
const THN=Object.fromEntries(TH.THEMES.map(([k,n,d])=>[k,{n,d}]));
const LESSON_OF={fork:"fork",pin:"pin",skewer:"skewer",discovered:"disco",defender:"defender",backRank:"backrank",smother:"smother",mate1:"queenmates"};
const LESSON_THEME=Object.fromEntries(Object.entries(LESSON_OF).map(([t,l])=>[l,t]));
const dayStr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const yesterday=()=>{ const d=new Date(); d.setDate(d.getDate()-1); return dayStr(d); };

/* ---------- weak spots: every theme you meet in puzzles, lessons and games ---------- */
function recordTheme(themes,ok,src){ for(const t of themes){ if(!THN[t]||t==="endgame") continue; const w=S.pz.ws[t]||(S.pz.ws[t]={a:0,f:0,g:0});
  if(src==="game"){ w.g++; w.f++; w.a++; } else { w.a++; if(!ok) w.f++; } } save(); }
function weakList(){ return Object.entries(S.pz.ws).filter(([t,w])=>w.a>=3||w.g>=1).map(([t,w])=>({t,...w,rate:(w.a-w.f+1)/(w.a+2),score:(w.a-w.f+1)/(w.a+2)-.05*w.g})).sort((a,b)=>a.score-b.score); }
// what a game mistake was about: what you allowed, and what you missed
function classifyMistake(fenBefore,bestPv,fenAfter,refPv){ const out=new Set();
  try{ TH.tagLine(fenAfter,(refPv||[]).slice(0,6)).forEach(t=>out.add(t)); }catch(e){}
  try{ const c=new Chess(fenAfter), first=refPv&&refPv[0]; if(first&&TH.hangingOf(c,c.turn()==="w"?"b":"w").includes(first.slice(2,4))) out.add("hanging"); }catch(e){}
  try{ TH.tagLine(fenBefore,(bestPv||[]).slice(0,5)).filter(t=>t!=="hanging"&&t!=="sacrifice").forEach(t=>out.add(t)); }catch(e){}
  out.delete("endgame"); return [...out]; }

/* ---------- rating ---------- */
function rate(p,score){ const r=S.pz.r, k=S.pz.n<20?60:S.pz.n<60?32:20, e=1/(1+Math.pow(10,(p.r-r)/400)); const d=Math.round(k*(score-e));
  S.pz.r=Math.max(100,r+d); S.pz.n++; const h=S.pz.hist||(S.pz.hist=[]), t=today(); if(h.length&&h[h.length-1][0]===t) h[h.length-1][1]=S.pz.r; else h.push([t,S.pz.r]); if(h.length>365) h.shift(); save(); return d; }
function seen(id){ S.pz.seen.push(id); if(S.pz.seen.length>1500) S.pz.seen=S.pz.seen.slice(-1500); }
function pickPuzzle(target,{themes,avoid}={}){ const recent=new Set(S.pz.seen.slice(-1200)); avoid=avoid||new Set();
  let pool=PZ.filter(p=>!avoid.has(p.id)&&(!themes||p.t.some(t=>themes.includes(t))));
  if(!pool.length) return null; const fresh=pool.filter(p=>!recent.has(p.id)); if(fresh.length) pool=fresh;
  for(const w of [80,160,300,600,5000]){ const near=pool.filter(p=>Math.abs(p.r-target)<=w); if(near.length) return near[Math.floor(Math.random()*near.length)]; }
  return pool[0]; }
function dailyPuzzle(){ const pool=PZ.filter(p=>p.r>=450&&p.r<=1300&&p.line.length>=4); if(!pool.length) return PZ[0];
  let h=2166136261; for(const ch of today()) h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0; return pool[h%pool.length]; }
const themeChips=p=>p.t.filter(t=>THN[t]).map(t=>`<span class="tchip">${esc(THN[t].n)}</span>`).join("");

/* ---------- solving one puzzle ----------
   The position before the opponent's mistake is shown, their move plays, then it's your turn. */
function solve(p,o){ const s=SES, ch=new Chess(p.prev); s.ch=ch; s.autoQueen=false; const me=ch.turn()==="w"?"b":"w", orient=me==="w"?"white":"black";
  let k=1, busy=true, done=false; s.cur={p,failed:false,hinted:false};
  const failOnce=()=>{ if(!s.cur.failed){ s.cur.failed=true; o.onFail&&o.onFail(p); } };
  panel.innerHTML=`<div class="card2"><div class="pzhead">${o.head}</div><p class="idea" id="pq">${sideName(me)} to play. ${o.ask||"Find the best move."}</p><div class="fb" id="fb"></div><div class="row2" id="act">${o.tools===false?"":`<button class="btn ghost small" id="phint">Hint</button><button class="btn ghost small" id="psol">Solution</button>`}</div></div>`;
  show(ch,{orient});
  setTimeout(()=>{ if(SES!==s) return; const m=apply(ch,p.line[0]); show(ch,{orient,you:orient,last:[m.from,m.to]}); busy=false; },o.fast?250:650);
  const end=ok=>{ done=true; onMove=null; o.onEnd(ok&&!s.cur.failed,p); if(o.whyBtn!==false&&SES===s&&$('fb')){ whyButton(p,orient,me,ch.fen()); playOutBtn($('fb'),ch.fen(),me); } };
  const playOut=async()=>{ busy=true; onMove=null; while(k<p.line.length){ if(SES!==s) return; const m=apply(ch,p.line[k]); show(ch,{orient,last:[m.from,m.to]}); arrows([A(p.line[k],k%2?"green":"paleBlue")]); k++; await sleep(750); } end(false); };
  if($('phint')) $('phint').onclick=()=>{ if(busy||done) return; s.cur.hinted=true; failOnce(); arrows([Circ(p.line[k].slice(0,2),"yellow")]); fb("Look at the highlighted piece.","tip"); };
  if($('psol')) $('psol').onclick=()=>{ if(busy||done) return; failOnce(); fb("Here's how it goes.","tip"); playOut(); };
  s.playOut=playOut;
  onMove=async u=>{ if(busy||done) return; const exp=p.line[k], c2=new Chess(ch.fen()); let m; try{ m=c2.move(mv(u)); }catch(e){ return show(ch,{orient,you:orient}); }
    const ok=(u.slice(0,4)===exp.slice(0,4)&&(exp.length<5||(u[4]||"q")===exp[4]))||c2.isCheckmate();
    if(ok){ busy=true; apply(ch,u,{anim:false}); show(ch,{orient,last:[m.from,m.to]}); if(o.onRight) o.onRight();
      if(c2.isCheckmate()||k+1>=p.line.length){ snd("ok"); return end(true); }
      fb(["Good. Keep going.","Right. What now?","Yes. Finish it."][(k>>1)%3],"good"); await sleep(500); if(SES!==s) return;
      const r=apply(ch,p.line[k+1]); k+=2; show(ch,{orient,you:orient,last:[r.from,r.to]}); busy=false; return; }
    snd("no"); failOnce();
    if(o.onWrong) return o.onWrong(u,exp,ch,orient);
    show(ch,{orient,you:orient}); fb(`<b>Not quite.</b> <span id="whyx">Let me see why…</span>`,"bad");
    const f0=ch.fen(); const r=await run(c2.fen(),{movetime:300}); if(SES!==s||done) return; const w=$('whyx'); if(w){ w.textContent=whyBad(c2.fen(),r,me)||"There's something stronger. Try again.";
      if(r.lines[0]) demoButtons($('fb'),{fen:f0,played:u,pv:r.lines[0].pv,right:p.line.slice(k),pov:me,orient,restore:()=>{ if(!done) show(ch,{orient,you:orient}); }}); } }; }

function whyButton(p,orient,me,endFen){ demoButtons($('fb'),{why:{fen:p.prev,moves:p.line,orient,pov:me,title:"Why it works",firstNote:"That's their mistake. Now watch why your answer wins.",
  startNote:`${sideName(me==="w"?"b":"w")} is about to move.`,restore:()=>show(new Chess(endFen),{orient})}}); }
/* ---------- endless rated puzzles, themes, weak spots, daily ---------- */
async function startPuzzles(mode,themes){ openPlay(); panel.innerHTML=`<div class="card2"><p class="idea">Loading puzzles…</p></div>`; $('pcount').textContent="";
  try{ await loadPZ(); }catch(e){ panel.innerHTML=`<div class="card2"><p class="idea">Couldn't load the puzzles. Connect once to download them, then they work offline.</p><button class="btn go wide" id="dn">Back</button></div>`; $('dn').onclick=closePlay; return; }
  SES={kind:"puz",mode,themes,count:0,right:0}; nextPuzzle(); }
function nextPuzzle(){ const s=SES; if(!s||s.kind!=="puz") return; $('pfill').style.width="0%"; onMove=null; onSelect=null;
  const daily=s.mode==="daily"; const target=s.mode==="weak"?S.pz.r-100:S.pz.r;
  const wl=weakList().slice(0,3).map(w=>w.t), p=daily?dailyPuzzle():pickPuzzle(target,{themes:s.mode==="plan"?(wl.length&&Math.random()<.6?wl:null):s.themes}); if(!p){ closePlay(); return; }
  const before=S.pz.r; let delta=null; const rated=!(daily&&S.pz.daily[today()]);
  const label=daily?"Daily puzzle":s.mode==="plan"?"Today's puzzles":s.mode==="theme"?esc(s.themes.map(t=>THN[t].n).join(" · ")):s.mode==="weak"?"Weak spots":"Puzzles";
  solve(p,{head:`<span class="eyebrow">${label}</span><span class="pzr">${rated?`Your rating <b>${S.pz.r}</b>`:"Already done today"}</span>`,
    onFail:()=>{ if(rated) delta=rate(p,0); recordTheme(p.t,false); },
    onEnd:(ok)=>{ if(rated&&ok) delta=rate(p,1); if(ok) recordTheme(p.t,true); seen(p.id); s.count++; if(!daily) logDay("puz"); if(ok) s.right++; practiced();
      if(daily){ const t=today(); if(!S.pz.daily[t]){ S.pz.daily[t]=ok?"solved":"done"; const st=S.pz.streak; st.n=st.last===yesterday()?st.n+1:st.last===t?st.n:1; st.last=t; } }
      save(); snd(ok?"done":"no"); setProgress(1,1);
      fb(`<b>${ok?"Solved!":"Puzzle complete."}</b>${delta!=null?` Rating ${before} → <b>${S.pz.r}</b> <span class="${delta>=0?"up":"down"}">${delta>=0?"+":""}${delta}</span>`:""}<div class="tchips">${themeChips(p)}</div>${daily?`<p class="muted">Streak: ${S.pz.streak.n} day${S.pz.streak.n===1?"":"s"}. Come back tomorrow for a new one.</p>`:""}`,ok?"good":"tip");
      $('act').innerHTML=daily?`<button class="btn go wide" id="pnx">More puzzles</button><button class="btn ghost wide" id="pdn">Done</button>`
        :`<button class="btn go wide" id="pnx">Next puzzle</button>${ok?"":`<button class="btn ghost small" id="pre">Try it again</button>`}<button class="btn ghost small" id="pdn">Done</button>`;
      $('pnx').onclick=()=>{ if(daily) s.mode="rated"; nextPuzzle(); }; $('pdn').onclick=closePlay; if($('pre')) $('pre').onclick=()=>retry(p); } }); }
function retry(p,next=nextPuzzle,nextLabel="Next puzzle",head="Try again"){ solve(p,{head:`<span class="eyebrow">${head}</span><span class="pzr">Unrated</span>`,onEnd:(ok)=>{ snd(ok?"ok":"no"); fb(`<b>${ok?"Got it.":"That's the line."}</b><div class="tchips">${themeChips(p)}</div>`,ok?"good":"tip");
  $('act').innerHTML=`<button class="btn go wide" id="pnx">${nextLabel}</button><button class="btn ghost small" id="pdn">Done</button>`; $('pnx').onclick=next; $('pdn').onclick=closePlay; }}); }

/* ---------- Puzzle Rush: three strikes, getting harder ---------- */
async function startRush(kind){ openPlay(); panel.innerHTML=`<div class="card2"><p class="idea">Loading puzzles…</p></div>`; try{ await loadPZ(); }catch(e){ closePlay(); return; }
  const s=SES={kind:"rush",rk:kind,score:0,strikes:0,used:new Set(),missed:[],end:kind==="timed"?Date.now()+180000:0};
  if(kind==="timed"){ s.timer=setInterval(()=>{ if(SES!==s){ clearInterval(s.timer); return; } const left=Math.max(0,s.end-Date.now()); $('pcount').textContent=`${Math.floor(left/60000)}:${String(Math.floor(left/1000)%60).padStart(2,"0")}`; $('pfill').style.width=`${left/1800}%`; if(!left) rushOver(); },250); }
  else { $('pcount').textContent=""; $('pfill').style.width="0%"; }
  rushNext(); }
const rushHead=s=>`<span class="eyebrow">Puzzle Rush · ${s.rk==="timed"?"3 minutes":"Survival"}</span><span class="rush"><b>${s.score}</b><span class="strikes">${[0,1,2].map(i=>`<i class="${i<s.strikes?"hit":""}">✕</i>`).join("")}</span></span>`;
function rushNext(){ const s=SES; if(!s||s.kind!=="rush"||s.over) return; const target=250+s.score*45+Math.round((Math.random()-.5)*80);
  const p=pickPuzzle(target,{avoid:s.used}); if(!p) return rushOver(); s.used.add(p.id);
  solve(p,{fast:true,tools:false,whyBtn:false,head:rushHead(s),
    onEnd:(ok)=>{ if(!ok) return; s.score++; snd("ok"); fb(`<b>+1</b>`,"good"); setTimeout(()=>SES===s&&!s.over&&rushNext(),350); },
    onWrong:(u,exp,ch,orient)=>{ onMove=null; s.strikes++; s.missed.push(p); show(ch,{orient,shapes:[A(exp,"green"),A(u,"red")]}); fb(`<b>Strike ${s.strikes}.</b> The move was the green arrow.`,"bad");
      panel.querySelector(".pzhead").innerHTML=rushHead(s); setTimeout(()=>{ if(SES!==s) return; s.strikes>=3?rushOver():rushNext(); },1400); } }); }
function rushOver(){ const s=SES; if(!s||s.over) return; s.over=true; clearInterval(s.timer); onMove=null; const best=S.pz.rush[s.rk]||0, rec=s.score>best; if(rec) S.pz.rush[s.rk]=s.score; practiced(); save(); snd(rec?"done":"ok");
  s.missed.forEach(p=>recordTheme(p.t,false)); $('pcount').textContent="";
  panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Puzzle Rush · ${s.rk==="timed"?"3 minutes":"Survival"}</p><h2>${s.score} solved</h2><p class="muted">${rec?"New best!":`Best: ${best}`}${s.strikes>=3?" · three strikes":""}</p>
    ${s.missed.length?`<button class="btn ghost wide" id="rmiss">Go over the ${s.missed.length} you missed</button>`:""}<button class="btn go wide" id="ragain">Go again</button><button class="btn ghost wide" id="rdn">Done</button></div>`;
  $('ragain').onclick=()=>startRush(s.rk); $('rdn').onclick=closePlay;
  if($('rmiss')) $('rmiss').onclick=()=>{ const list=s.missed.slice(); SES={kind:"puz",mode:"list"};
    const go=i=>retry(list[i],i+1<list.length?()=>go(i+1):closePlay,i+1<list.length?"Next miss":"Done",`Missed ${i+1} of ${list.length}`); go(0); }; }

/* ---------- vision drills ---------- */
const VIS={
  square:{n:"Find the square",d:"A square name appears. Tap it, fast. No coordinates on the board.",secs:60},
  knight:{n:"Knight routes",d:"Get the knight to the star in the fewest moves.",secs:90},
  hanging:{n:"Spot the hanging pieces",d:"Tap every piece, either color, that's attacked and not defended. Then Check.",secs:120}};
const FILES="abcdefgh";
const rsq=()=>FILES[Math.floor(Math.random()*8)]+(1+Math.floor(Math.random()*8));
function rawBoard(pieces){ const g=[...Array(8)].map(()=>Array(8).fill("")); for(const [s,p] of Object.entries(pieces)) g[8-+s[1]][FILES.indexOf(s[0])]=p;
  return g.map(r=>{ let o="",n=0; for(const c of r){ if(!c) n++; else { if(n) o+=n; n=0; o+=c; } } return o+(n||""); }).join("/"); }
function knightMoves(s){ const f=FILES.indexOf(s[0]), r=+s[1]-1, out=[]; for(const [a,b] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){ const x=f+a,y=r+b; if(x>=0&&x<8&&y>=0&&y<8) out.push(FILES[x]+(y+1)); } return out; }
function knightDist(a,b){ const q=[[a,0]], seenS=new Set([a]); while(q.length){ const [s,d]=q.shift(); if(s===b) return d; for(const t of knightMoves(s)) if(!seenS.has(t)){ seenS.add(t); q.push([t,d+1]); } } return 9; }
function visIntro(key){ const v=VIS[key], best=S.pz.vis[key]||0; openPlay(); $('pcount').textContent=""; $('pfill').style.width="0%"; SES={kind:"visintro"}; onMove=null; onSelect=null;
  CG.set({fen:"8/8/8/8/8/8/8/8",lastMove:undefined,check:false,movable:{color:undefined,dests:new Map()},drawable:{autoShapes:[]}});
  panel.innerHTML=`<div class="card2"><p class="eyebrow">Vision drill · ${v.secs} seconds</p><h2 class="vh">${esc(v.n)}</h2><p class="idea">${esc(v.d)}</p><p class="muted">Best: ${best}</p>
    ${key==="square"?`<div class="seg3 two"><button data-o="white" aria-pressed="${(S.pz.visSide||"white")==="white"}">White's side</button><button data-o="black" aria-pressed="${S.pz.visSide==="black"}">Black's side</button></div>`:""}
    <button class="btn go wide" id="vgo">Start</button></div>`;
  panel.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ S.pz.visSide=b.dataset.o; save(); visIntro(key); });
  $('vgo').onclick=async()=>{ if(key==="hanging"){ try{ await loadPZ(); }catch(e){} } visRun(key); }; }
function visRun(key){ const v=VIS[key], s=SES={kind:"vis",key,score:0,miss:0,end:Date.now()+v.secs*1000};
  s.timer=setInterval(()=>{ if(SES!==s){ clearInterval(s.timer); return; } const left=Math.max(0,s.end-Date.now()); $('pcount').textContent=`${Math.ceil(left/1000)}s`; $('pfill').style.width=`${left/(v.secs*10)}%`; if(!left) visOver(); },200);
  panel.innerHTML=`<div class="card2"><div class="pzhead"><span class="eyebrow">${esc(v.n)}</span><span class="rush"><b id="vs">0</b></span></div><p class="idea ${key==="square"?"big":"mid"}" id="vq"></p><div class="fb" id="fb"></div><div class="row2" id="act"></div></div>`;
  ({square:visSquare,knight:visKnight,hanging:visHanging})[key](s); }
const bump=s=>{ s.score++; $('vs').textContent=s.score; snd("ok"); };
function visSquare(s){ const orient=S.pz.visSide||"white"; CG.set({coordinates:false}); CG.redrawAll();
  const ask=()=>{ s.q=rsq(); CG.set({fen:"8/8/8/8/8/8/8/8",orientation:orient,movable:{color:undefined,dests:new Map()},drawable:{autoShapes:[]}}); $('vq').textContent=s.q; };
  onSelect=k=>{ if(SES!==s||s.over) return; if(k===s.q){ bump(s); fb("",""); ask(); } else { s.miss++; snd("no"); CG.setAutoShapes([Circ(k,"red"),Circ(s.q,"green")]); fb(`That's ${k}.`,"bad"); setTimeout(()=>{ if(SES===s&&!s.over){ fb("",""); ask(); } },700); } };
  ask(); }
function visKnight(s){ let from,to,need,used;
  const draw=()=>(s.kn={from,to,need,used})&&CG.set({fen:rawBoard({[from]:"N"}),orientation:"white",turnColor:"white",lastMove:undefined,movable:{color:"white",dests:new Map([[from,knightMoves(from)]])},drawable:{autoShapes:[Circ(to,"green")]}});
  const ask=()=>{ do{ from=rsq(); to=rsq(); need=knightDist(from,to); }while(need<2||need>(s.score<3?3:4)); used=0; $('vq').textContent=`Reach the circle in ${need} moves`; fb("",""); draw(); };
  onMove=u=>{ if(SES!==s||s.over) return; from=u.slice(2,4); used++; click("move");
    if(from===to){ if(used===need){ bump(s); fb(`<b>Yes!</b> ${need} moves.`,"good"); setTimeout(()=>SES===s&&!s.over&&ask(),450); } else { fb(`Made it in ${used}, but ${need} was possible. Next one.`,"tip"); s.miss++; setTimeout(()=>SES===s&&!s.over&&ask(),1100); } return; }
    if(used>=need){ s.miss++; snd("no"); fb(`That's ${need} moves used. Next one.`,"bad"); setTimeout(()=>SES===s&&!s.over&&ask(),900); return; }
    $('vq').textContent=`Reach the circle: ${need-used} move${need-used>1?"s":""} left`; draw(); };
  ask(); }
function visHanging(s){ let ch,ans,marked;
  const pos=()=>{ for(let i=0;i<200;i++){ const p=PZ?PZ[Math.floor(Math.random()*PZ.length)]:null; if(!p) break; const c=new Chess(p.prev); const h=[...TH.hangingOf(c,"w"),...TH.hangingOf(c,"b")]; if(h.length>=1&&h.length<=3) return c; } return new Chess(); };
  const draw=()=>{ show(ch,{orient:"white"}); CG.set({movable:{color:undefined,dests:new Map()},lastMove:undefined}); CG.setAutoShapes([...marked].map(q=>Circ(q,"blue"))); };
  const ask=()=>{ ch=pos(); ans=new Set([...TH.hangingOf(ch,"w"),...TH.hangingOf(ch,"b")]); marked=new Set(); s.ans=[...ans]; $('vq').textContent="Tap the hanging pieces"; fb("",""); draw(); };
  onSelect=k=>{ if(SES!==s||s.over||!ch.get(k)||ch.get(k).type==="k") return; marked.has(k)?marked.delete(k):marked.add(k); click("move"); draw(); };
  $('act').innerHTML=`<button class="btn go wide" id="vchk">Check</button>`;
  $('vchk').onclick=()=>{ if(SES!==s||s.over) return; const miss=[...ans].filter(q=>!marked.has(q)), extra=[...marked].filter(q=>!ans.has(q));
    if(!miss.length&&!extra.length){ bump(s); fb(`<b>Right.</b>`,"good"); setTimeout(()=>SES===s&&!s.over&&ask(),500); return; }
    s.miss++; snd("no"); CG.setAutoShapes([...ans].map(q=>Circ(q,"green")).concat(extra.map(q=>Circ(q,"red"))));
    fb(`${miss.length?`Missed ${miss.length} (green). `:""}${extra.length?`${extra.length} weren't hanging (red): they're defended or not attacked.`:""}`,"bad"); setTimeout(()=>SES===s&&!s.over&&ask(),2200); };
  ask(); }
function visOver(){ const s=SES; if(!s||s.over) return; s.over=true; clearInterval(s.timer); onMove=null; onSelect=null; CG.set({coordinates:true}); CG.redrawAll(); $('pcount').textContent="";
  const best=S.pz.vis[s.key]||0, rec=s.score>best; if(rec) S.pz.vis[s.key]=s.score; logDay("vis"); practiced(); save(); snd("done");
  panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">${esc(VIS[s.key].n)}</p><h2>${s.score}</h2><p class="muted">${rec?"New best!":`Best: ${best}`}${s.miss?` · ${s.miss} miss${s.miss>1?"es":""}`:""}</p>
    <button class="btn go wide" id="vag">Go again</button><button class="btn ghost wide" id="vdn">Done</button></div>`;
  $('vag').onclick=()=>visRun(s.key); $('vdn').onclick=closePlay; }

/* ---------- home sections ---------- */
// themes with enough puzzles to practice without repeats (all of them until the puzzles have loaded)
function themeList(){ const n={}; if(PZ) for(const p of PZ) for(const t of p.t) n[t]=(n[t]||0)+1;
  return TH.THEMES.filter(([k])=>!PZ||(n[k]||0)>=12).map(([k,nm])=>`<button class="tchip big" data-act="theme" data-t="${k}">${esc(nm)}${PZ?` <small>${n[k]}</small>`:""}</button>`).join(""); }
const streakNow=()=>{ const st=S.pz.streak; return st.last===today()||st.last===yesterday()?st.n:0; };
function dailyHero(){ const dd=S.pz.daily[today()], streak=streakNow();
  return `<button class="next daily" style="--cc:#a8553a" data-act="daily"><span class="eyebrow">Daily puzzle${streak?` · ${streak}-day streak`:""}</span><h2>${dd?"Today's puzzle is done":"Today's puzzle"}</h2>
    <p>${dd?"Keep going with unlimited puzzles, or come back tomorrow.":"A new one every day. Keep your streak going."}</p><span class="go">${dd?"More puzzles":"Solve it"}</span></button>`; }
const puzTiles=()=>`<button class="tile" data-act="puz"><b>Puzzles</b><span>Rating ${S.pz.r} · no daily limit</span></button>
    <button class="tile" data-act="rush"><b>Puzzle Rush</b><span>${S.pz.rush.timed||S.pz.rush.surv?`Best ${S.pz.rush.timed} timed · ${S.pz.rush.surv} survival`:"Three strikes. How far can you go?"}</span></button>`;
function trainCards(){ const wl=weakList().slice(0,3);
  return `<section class="card"><div class="uhead"><div><h3>Weak spots</h3><p class="muted">From your puzzles, lessons and games</p></div></div>
    ${wl.length?`<div class="weak">${wl.map(w=>`<div class="wrow"><div class="wtop"><b>${esc(THN[w.t].n)}</b><span>${Math.round(w.rate*100)}%</span></div><div class="wbar"><i style="width:${Math.round(w.rate*100)}%"></i></div>
        <p class="muted small">${w.a-w.f} of ${w.a} right${w.g?` · came up ${w.g}× in your games`:""}</p>
        <div class="row2"><button class="btn ghost small" data-act="theme" data-t="${w.t}">Practice</button>${LESSON_OF[w.t]&&LESSONS.find(l=>l.id===LESSON_OF[w.t])?`<button class="btn ghost small" data-act="lesson" data-id="${LESSON_OF[w.t]}">Lesson</button>`:""}</div></div>`).join("")}</div>
      <button class="btn go wide" data-act="weak">Train my weak spots</button>`
      :`<p class="muted">Solve a few puzzles or play a game and I'll show which tactics trip you up most.</p>`}</section>
  <section class="card"><h3>Practice a theme</h3><div class="themes" id="themes">${themeList()}</div></section>
  ${drillsCard()}`; }
function rushSheet(){ app.innerHTML=`<div class="bar"><button class="x" data-act="home" aria-label="Back"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4 7 11l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ttl">Puzzle Rush</div></div>
  <section class="card"><p class="idea">Puzzles start easy and get harder. One wrong move is a strike; three strikes and you're out.</p></section>
  <button class="tile wide" data-act="rushgo" data-k="timed"><b>3 minutes</b><span>Solve as many as you can before time runs out${S.pz.rush.timed?` · best ${S.pz.rush.timed}`:""}</span></button>
  <button class="tile wide" data-act="rushgo" data-k="surv"><b>Survival</b><span>No clock. Go until three strikes${S.pz.rush.surv?` · best ${S.pz.rush.surv}`:""}</span></button>`; scrollTo(0,0); }
function trainClick(a,b){
  if(a==="daily"){ if(S.pz.daily[today()]) return startPuzzles("rated"); return startPuzzles("daily"); }
  if(a==="puz") return startPuzzles("rated");
  if(a==="rush") return rushSheet();
  if(a==="rushgo") return startRush(b.dataset.k);
  if(a==="theme") return startPuzzles("theme",[b.dataset.t]);
  if(a==="weak") return startPuzzles("weak",weakList().slice(0,3).map(w=>w.t));
  if(a==="vis") return visIntro(b.dataset.k);
  return false; }
