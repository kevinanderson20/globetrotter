/* ================= today's plan, openings, threats, calculation, progress, play it out ================= */
const TRDEF=()=>({day:{},op:{rep:{w:null,b:null},cards:{}},calc:{lvl:1,run:0,miss:0},thr:{right:0,n:0}});
S.tr=Object.assign(TRDEF(),S.tr||{}); S.tr.op=Object.assign(TRDEF().op,S.tr.op||{});
function dayLog(){ const t=today(); if(S.tr.day.d!==t) S.tr.day={d:t,puz:0,thr:0,calc:0,vis:0,op:0,game:0,rev:0}; return S.tr.day; }
function logDay(k,n=1){ dayLog()[k]+=n; save(); }
const backBar=t=>`<div class="bar"><button class="x" data-act="home" aria-label="Back"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4 7 11l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ttl">${esc(t)}</div></div>`;
const flipTurn=fen=>{ const f=fen.split(" "); f[1]=f[1]==="w"?"b":"w"; f[3]="-"; return f.join(" "); };
const other=c=>c==="w"?"b":"w";
const onlyIf=(c,col)=>{ const k=SQK(c,col); return k&&!TH.attackers(c,k,other(col)).length; };

/* ---------- play it out: continue any position against the computer (optional) ---------- */
function playOutBtn(el,fen,you){ if(!el) return; try{ if(new Chess(fen).isGameOver()) return; }catch(e){ return; } const b=document.createElement("button"); b.className="btn ghost small show"; b.textContent=S.game?"Play it out (replaces your game)":"Play it out vs the computer";
  b.onclick=()=>{ S.game={pgn:"",fen,you,level:S.level,coach:S.coach,marks:{},started:Date.now()}; save(); startGame(); }; const row=document.createElement("div"); row.className="row2 dbtns"; row.appendChild(b); el.appendChild(row); }

/* ---------- openings: spaced repetition ---------- */
const DAY=864e5, BOX=[0,1,2,4,8,16,32,64];
const repOf=side=>{ const k=S.tr.op.rep[side]; return k&&REPS[k]?{key:k,...REPS[k]}:null; };
const reps=()=>["w","b"].map(repOf).filter(Boolean);
function lineCards(rep,line){ const c=new Chess(), out=[]; for(const san of line.split(" ")){ const f=c.fen(); const m=c.move(san); if(m.color===rep.side) out.push({k:rep.key+"|"+f.split(" ").slice(0,4).join(" "),san:m.san,u:m.from+m.to+(m.promotion||"")}); } return out; }
const card=k=>S.tr.op.cards[k];
function lineInfo(rep,li){ const cs=lineCards(rep,rep.lines[li][1]), now=Date.now(); const known=cs.filter(x=>card(x.k));
  return {n:cs.length,known:known.length,isNew:known.length<cs.length,due:known.some(x=>card(x.k).due<=now),strong:known.length===cs.length&&known.every(x=>card(x.k).box>=4)}; }
function opStats(){ let due=0,learned=0,total=0; for(const r of reps()){ const seen=new Set(); r.lines.forEach(l=>lineCards(r,l[1]).forEach(x=>{ if(seen.has(x.k)) return; seen.add(x.k); total++; const c=card(x.k); if(c){ learned++; if(c.due<=Date.now()) due++; } })); } return {due,learned,total}; }
function opGrade(k,res){ const c=S.tr.op.cards[k]||{box:0,due:0};
  if(res==="again"){ c.box=1; c.due=Date.now()+10*60000; } else if(res==="new"){ c.box=1; c.due=Date.now()+DAY*.9; } else { c.box=Math.min(BOX.length-1,c.box+1); c.due=Date.now()+BOX[c.box]*DAY*.95; }
  S.tr.op.cards[k]=c; save(); }
function opQueue(force){ const q=[]; for(const r of reps()) r.lines.forEach((l,li)=>{ const i=lineInfo(r,li); if(i.due) q.push({rep:r,li,learn:false}); });
  const newToday=dayLog().opNew||0; for(const r of reps()) r.lines.forEach((l,li)=>{ const i=lineInfo(r,li); if(i.isNew&&!i.due&&q.filter(x=>x.learn).length+newToday<2) q.push({rep:r,li,learn:true}); });
  if(!q.length&&force) for(const r of reps()){ const ls=r.lines.map((l,li)=>li).sort(()=>Math.random()-.5).slice(0,2); ls.forEach(li=>q.push({rep:r,li,learn:false})); }
  return q.slice(0,6); }
function opHome(){ const st=opStats(), w=S.tr.op.rep.w, b=S.tr.op.rep.b;
  app.innerHTML=backBar("Openings")+`
  <section class="card"><h3>Your repertoire</h3><p class="muted">Pick one opening for each color. You'll drill your moves until they stick; the other side's moves play themselves.</p>
    <p class="eyebrow" style="margin-top:12px">As White</p><div class="seg3 two">${["italian","london"].map(k=>`<button data-act="oprep" data-side="w" data-k="${k}" aria-pressed="${w===k}">${esc(REPS[k].name)}</button>`).join("")}</div>
    <p class="eyebrow" style="margin-top:12px">As Black</p><div class="seg3 two"><button data-act="oprep" data-side="b" data-k="black" aria-pressed="${b==="black"}">${esc(REPS.black.name)}</button><button data-act="oprep" data-side="b" data-k="" aria-pressed="${!b}">Not now</button></div></section>
  ${reps().length?`<button class="btn go wide" data-act="opgo">${st.due?`Practice: ${st.due} move${st.due>1?"s":""} due`:st.learned<st.total?"Learn the next line":"Drill anyway"}</button>
    <p class="muted small center">${st.learned} of ${st.total} moves learned. New lines: up to 2 a day, so they stick.</p>`:""}
  ${reps().map(r=>`<section class="card"><div class="uhead"><div><h3>${esc(r.name)}</h3><p class="muted">${esc(r.sub)}</p></div><span class="ucount">${r.side==="w"?"White":"Black"}</span></div>
    <div class="plan"><b>The plan</b><ul>${r.plan.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></div>
    ${r.lines.map((l,li)=>{ const i=lineInfo(r,li); return `<button class="lrow ${i.known?"done":""}" data-act="opline" data-side="${r.side}" data-li="${li}"><span class="lnum">${i.strong?"✓":i.known?Math.round(i.known/i.n*100)+"%":li+1}</span><span class="lt"><b>${esc(l[0])}</b><span>${esc(sanLine(l[1]))}</span></span>${i.due?`<span class="lst due">due</span>`:""}</button>`; }).join("")}</section>`).join("")}`; scrollTo(0,0); }
function sanLine(line){ const a=line.split(" "); let o=""; a.forEach((m,i)=>{ if(i%2===0) o+=`${i/2+1}.`; o+=m+" "; }); return o.length>60?o.slice(0,58).trim()+"…":o.trim(); }
function opRun(queue){ if(!queue.length) return opHome(); SES={kind:"op",queue,qi:0,right:0,wrong:0,again:new Set()}; openPlay(); $('pcount').textContent=""; opLine(); }
function opLine(){ const s=SES; if(!s||s.kind!=="op") return; if(s.qi>=s.queue.length) return opDone(); setProgress(s.qi,s.queue.length);
  const {rep,li,learn}=s.queue[s.qi], [name,line]=rep.lines[li], moves=line.split(" "), ch=new Chess(), orient=rep.side==="w"?"white":"black"; s.ch=ch; s.autoQueen=true; let i=0, miss=0;
  panel.innerHTML=`<div class="card2"><div class="pzhead"><span class="eyebrow">${esc(rep.name)} · ${esc(name)}</span><span class="pzr">${learn?"New line":"Review"}</span></div><p class="idea" id="oq"></p><div class="fb" id="fb"></div><div class="row2" id="act"><button class="btn ghost small" id="ohint">Show me</button></div></div>`;
  const step=async()=>{ if(SES!==s) return;
    if(i>=moves.length){ onMove=null; logDay("op"); if(learn){ dayLog().opNew=(dayLog().opNew||0)+1; save(); } if(miss&&!s.again.has(s.qi)){ s.again.add(s.qi); s.queue.push({...s.queue[s.qi],learn:false}); }
      snd(miss?"ok":"done"); fb(`<b>${miss?"Line done.":"Perfect line."}</b> ${miss?`${miss} slip${miss>1?"s":""}; it comes back at the end of this session.`:"Every move from memory."}`,miss?"tip":"good");
      $('oq').textContent=rep.plan[li%rep.plan.length]; $('act').innerHTML=`<button class="btn go wide" id="onx">${s.qi+1<s.queue.length?"Next line":"Finish"}</button>`; $('onx').onclick=()=>{ s.qi++; opLine(); }; return; }
    const san=moves[i], probe=new Chess(ch.fen()), pm=probe.move(san);
    if(pm.color!==rep.side){ await sleep(i?550:250); if(SES!==s) return; const mm=ch.move(san); show(ch,{orient,last:[mm.from,mm.to]}); click(mm.captured?"cap":"move"); i++; return step(); }
    const k=rep.key+"|"+ch.fen().split(" ").slice(0,4).join(" "), isNew=!card(k), last=ch.history({verbose:true}).slice(-1)[0];
    show(ch,{orient,you:orient,last:last?[last.from,last.to]:undefined});
    if(isNew){ $('oq').innerHTML=`New move: play <b>${esc(pm.san)}</b>.`; arrows([A(pm.from+pm.to,"green")]); } else $('oq').textContent="Your move. What do you play here?";
    s.want={k,u:pm.from+pm.to+(pm.promotion||""),san:pm.san,isNew,missed:false}; };
  onMove=u=>{ const w=s.want; if(!w||SES!==s) return;
    if(u.slice(0,4)===w.u.slice(0,4)){ opGrade(w.k,w.missed?"again":w.isNew?"new":"good"); if(!w.missed&&!w.isNew) s.right++; const mm=ch.move(mv(w.u)); show(ch,{orient,last:[mm.from,mm.to]}); click(mm.captured?"cap":"move"); fb("",""); i++; s.want=null; setTimeout(step,250); }
    else { if(!w.missed){ miss++; s.wrong++; } w.missed=true; snd("no"); show(ch,{orient,you:orient}); arrows([A(w.u,"green")]); fb(`In your repertoire you play <b>${esc(w.san)}</b>. Play it to go on.`,"bad"); } };
  $('ohint').onclick=()=>{ const w=s.want; if(!w) return; if(!w.missed&&!w.isNew){ miss++; s.wrong++; } w.missed=!w.isNew; arrows([A(w.u,"green")]); fb(`Play <b>${esc(w.san)}</b>.`,"tip"); };
  show(ch,{orient}); step(); }
function opDone(){ const s=SES; practiced(); save(); snd("done"); setProgress(1,1); const st=opStats();
  panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Openings</p><h2>${s.right} right · ${s.wrong} slip${s.wrong===1?"":"s"}</h2><p class="muted">${st.learned} of ${st.total} moves learned${st.due?` · ${st.due} still due`:""}. Moves you know well come back less often.</p><button class="btn go wide" id="dn">Done</button></div>`; $('dn').onclick=()=>{ closePlay(); opHome(); }; }

/* ---------- spot the threat: name what they're threatening, then stop it ---------- */
const THR_THEMES=["hanging","fork","mate1","mate2","discovered","skewer","backRank","defender"];
function threatPos(){ const recent=new Set(S.pz.seen.slice(-600));
  for(let tries=0;tries<400;tries++){ const w=tries<150?150:tries<300?300:900; const pool=PZ.filter(p=>Math.abs(p.r-S.pz.r)<=w&&p.t.some(t=>THR_THEMES.includes(t)));
    const p=pool[Math.floor(Math.random()*pool.length)]; if(!p) continue; if(recent.has(p.id)&&tries<200) continue;
    const a=new Chess(p.prev); a.move(mv(p.line[0])); const them=a.turn(), you=other(them); let f; try{ f=new Chess(flipTurn(a.fen())); }catch(e){ continue; }
    if(!onlyIf(f,them)||f.inCheck()||!f.moves().length) continue; return {p,a,f,them,you,t:p.line[1]}; } return null; }
async function startThreats(){ openPlay(); panel.innerHTML=`<div class="card2"><p class="idea">Loading…</p></div>`; try{ await loadPZ(); }catch(e){ closePlay(); return; }
  SES={kind:"thr",i:0,n:5,right:0}; thrStep(); }
function thrStep(){ const s=SES; if(!s||s.kind!=="thr") return; setProgress(s.i,s.n); $('pcount').textContent=`${s.i+1} / ${s.n}`; onMove=null;
  if(s.i>=s.n){ practiced(); S.tr.thr.right+=s.right; S.tr.thr.n+=s.n; save(); snd("done"); $('pcount').textContent="";
    panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Spot the threat</p><h2>${s.right} of ${s.n}</h2><p class="muted">Make it a habit in your games: before every move, ask what their last move threatens. The Threats button in games does this with you.</p><button class="btn go wide" id="ag">Again</button><button class="btn ghost wide" id="dn">Done</button></div>`;
    $('ag').onclick=startThreats; $('dn').onclick=closePlay; return; }
  const x=threatPos(); if(!x){ closePlay(); return; } seen(x.p.id); s.x=x; const orient=x.you==="w"?"white":"black", themName=sideName(x.them); let found=false;
  panel.innerHTML=`<div class="card2"><div class="pzhead"><span class="eyebrow">Spot the threat</span><span class="pzr">${sideName(x.you)} to move</span></div>
    <p class="idea" id="tq">It's your move. First: what is ${themName} threatening? Move one of ${themName}'s pieces to show it.</p><div class="fb" id="fb"></div><div class="row2" id="act"><button class="btn ghost small" id="tno">Show me</button></div></div>`;
  show(x.a,{orient,you:x.them==="w"?"white":"black"});
  const isThreat=u=>{ if(u.slice(0,4)===x.t.slice(0,4)) return true; const c=new Chess(x.a.fen()); let m; try{ m=c.move(mv(u)); }catch(e){ return false; } if(c.isCheckmate()) return true;
    const tm=new Chess(x.a.fen()).move(mv(x.t)); return !!(m.captured&&tm.captured&&m.to===tm.to); };
  const reveal=ok=>{ const c=new Chess(x.a.fen()), b4=new Chess(x.a.fen()), m=c.move(mv(x.t)), ex=explainMove(b4,m,c,x.you,{});
    show(c,{orient,last:[m.from,m.to],shapes:[A(x.t,"red"),...ex.shapes]}); fb(`<b>${ok?"Yes.":"Here it is."}</b> ${themName} threatens ${esc(fmtSan(m,x.a.fen()))}${ex.text?`: ${esc(ex.text)}`:""}.`,ok?"good":"bad");
    $('act').innerHTML=`<button class="btn go wide" id="tgo">Now stop it</button>`; $('tgo').onclick=defend; };
  onMove=u=>{ if(found) return; found=true; const ok=isThreat(u); if(ok){ snd("ok"); s.step1=true; } else { snd("no"); s.step1=false; } reveal(ok); };
  $('tno').onclick=()=>{ if(found) return; found=true; s.step1=false; reveal(false); };
  const defend=()=>{ const f=new Chess(x.f.fen()); show(f,{orient,you:orient}); $('tq').textContent=`Your move. Stop the threat (or make a bigger one).`; fb("",""); arrows([A(x.t,"paleRed")]);
    $('act').innerHTML=`<button class="btn ghost small" id="thelp">Show a good move</button>`; let busy=false, best=null;
    const getBest=async()=>{ if(!best){ const r=await run(f.fen(),{movetime:500}); best=r.lines[0]; } return best; };
    $('thelp').onclick=async()=>{ const b=await getBest(); if(SES!==s||!b) return; arrows([A(b.m,"green"),A(x.t,"paleRed")]); fb(`Try ${esc(whyBest(f.fen(),b.m))}.`,"tip"); s.helped=true; };
    onMove=async u=>{ if(busy) return; busy=true; const c=new Chess(f.fen()); let m; try{ m=c.move(mv(u)); }catch(e){ busy=false; return show(f,{orient,you:orient}); } show(c,{orient,last:[m.from,m.to]}); fb("Checking…","");
      const [b,r]=await Promise.all([getBest(),run(c.fen(),{movetime:400})]); if(SES!==s) return; const after=r.lines[0]; const loss=b&&after?wc(b.v,x.you)-wc(after.v,x.you):0;
      if(loss<=.12){ onMove=null; snd("ok"); const both=s.step1&&!s.helped; if(both) s.right++; logDay("thr"); fb(`<b>${both?"Both right.":"Good defense."}</b> ${esc(m.san)} deals with it.`,"good");
        $('act').innerHTML=`<button class="btn go wide" id="tnx">Next</button>`; $('tnx').onclick=()=>{ s.i++; s.helped=false; thrStep(); }; }
      else { snd("no"); busy=false; show(f,{orient,you:orient}); arrows([A(x.t,"paleRed")]); fb(`<b>That doesn't stop it.</b> ${esc(whyBad(c.fen(),r,x.you))}`,"bad"); s.helped=true;
        demoButtons($('fb'),{fen:f.fen(),played:u,pv:after?after.pv:[],pov:x.you,orient,restore:()=>{ show(f,{orient,you:orient}); arrows([A(x.t,"paleRed")]); }}); } }; }; }
// in games: what are they threatening right now?
async function gameThreats(){ const s=SES; if(!s||s.kind!=="game"||s.busy||s.ch.turn()!==s.you) return; const ch=s.ch, opp=other(s.you);
  const mine=TH.hangingOf(ch,s.you); status("Looking…");
  if(ch.inCheck()){ status("You're in check"); return; }
  let f; try{ f=new Chess(flipTurn(ch.fen())); }catch(e){ return; }
  const [now,th]=await Promise.all([s.pre&&s.pre.fen===ch.fen()?s.pre.p:run(ch.fen(),{movetime:400}),run(f.fen(),{movetime:400})]); if(SES!==s) return;
  const n=now.lines[0], t=th.lines[0]; const shapes=mine.map(q=>Circ(q,"yellow")); let msg;
  if(t&&n&&wc(t.v,opp)-wc(n.v,opp)>=.15){ const c=new Chess(f.fen()), b4=new Chess(f.fen()), m=c.move(mv(t.m)), ex=explainMove(b4,m,c,s.you,{}); shapes.push(A(t.m,"red"),...ex.shapes);
    msg=`They threaten ${m.san}${ex.text?`: ${ex.text}`:""}.`; }
  else msg="No big threat right now.";
  if(mine.length) msg+=` Undefended and attacked: your ${mine.map(q=>PN[ch.get(q).type]+" on "+q).join(", ")}.`;
  status("Threat check"); arrows(shapes); const box=$('coach'); box.hidden=false; box.className="coachbox mi"; box.innerHTML=`<b>Threat check.</b> ${esc(msg)}`; s.threatChecks=(s.threatChecks||0)+1; }
// coach tip: was the punished piece already in danger, or did your move put it there?
function coachTip(fenBefore,u,refPv,you){ const first=refPv&&refPv[0]; if(!first) return ""; const after=new Chess(fenBefore); after.move(mv(u)); const sq=first.slice(2,4);
  if(after.isCheckmate()) return ""; const c2=new Chess(after.fen()); let m; try{ m=c2.move(mv(first)); }catch(e){ return ""; }
  if(c2.isCheckmate()) return "Before every move, look at their checks: one of them was mate.";
  if(m.captured&&sq===u.slice(2,4)) return "You moved the piece onto a square they attack. Before you let go, check what can take it there.";
  const b4=new Chess(fenBefore); if(m.captured&&b4.get(sq)&&b4.get(sq).color===you&&TH.attackers(b4,sq,other(you)).length) return "That piece was already under attack before your move. Every move, first ask: what did their last move threaten?";
  if(m.captured) return "Your move left that piece without a defender. Check what each move stops protecting.";
  return "Before every move, ask what their last move threatens. The Threats button helps."; }

/* ---------- calculation: blindfold puzzles ---------- */
const CALC_LV=[null,{hide:1,need:2,n:"Level 1: one move ahead"},{hide:3,need:4,n:"Level 2: three moves ahead"},{hide:5,need:6,n:"Level 3: five moves ahead"}];
async function startCalc(){ openPlay(); panel.innerHTML=`<div class="card2"><p class="idea">Loading…</p></div>`; try{ await loadPZ(); }catch(e){ closePlay(); return; } SES={kind:"calc",i:0,n:5,right:0}; calcStep(); }
function calcStep(){ const s=SES; if(!s||s.kind!=="calc") return; setProgress(s.i,s.n); $('pcount').textContent=`${s.i+1} / ${s.n}`; onMove=null; onSelect=null;
  if(s.i>=s.n){ practiced(); save(); snd("done"); $('pcount').textContent="";
    panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Calculation</p><h2>${s.right} of ${s.n}</h2><p class="muted">${CALC_LV[S.tr.calc.lvl].n}. Three in a row moves you up a level.</p><button class="btn go wide" id="ag">Again</button><button class="btn ghost wide" id="dn">Done</button></div>`;
    $('ag').onclick=startCalc; $('dn').onclick=closePlay; return; }
  const L=CALC_LV[S.tr.calc.lvl]; let p=null; const recent=new Set(S.pz.seen.slice(-600));
  for(const w of [150,300,700,3000]){ const pool=PZ.filter(q=>q.line.length>=L.need&&Math.abs(q.r-S.pz.r)<=w&&!recent.has(q.id)); if(pool.length){ p=pool[Math.floor(Math.random()*pool.length)]; break; } }
  if(!p){ S.tr.calc.lvl=1; return calcStep(); } seen(p.id);
  const start=new Chess(p.prev), me=other(start.turn()), orient=me==="w"?"white":"black", hid=p.line.slice(0,L.hide), want=p.line[L.hide];
  const imag=new Chess(p.prev); const sans=hid.map(u=>{ const f=imag.fen(); return fmtSan(imag.move(mv(u)),f); });
  let from=null, tries=0, over=false;
  panel.innerHTML=`<div class="card2"><div class="pzhead"><span class="eyebrow">Calculation · level ${S.tr.calc.lvl}</span><span class="pzr">${sideName(me)} to find</span></div>
    <p class="idea">Picture these moves without moving the pieces:</p><div class="dmoves">${sans.map(x=>`<span class="dm them">${esc(x)}</span>`).join("")}</div>
    <p class="muted small">Then find ${sideName(me)}'s best move: tap the piece's square, then where it goes.</p><div class="fb" id="fb"></div>
    <div class="row2" id="act"><button class="btn ghost small" id="cpeek">Show the moves</button><button class="btn ghost small" id="cgive">Give up</button></div></div>`;
  show(start,{orient}); CG.set({movable:{color:undefined,dests:new Map()}});
  const finish=ok=>{ over=true; onSelect=null; const c=S.tr.calc; if(ok){ s.right++; c.run++; c.miss=0; if(c.run>=3&&c.lvl<3){ c.lvl++; c.run=0; } } else { c.run=0; c.miss++; if(c.miss>=2&&c.lvl>1){ c.lvl--; c.miss=0; } } logDay("calc"); save();
    const endFen=imag.fen(); $('act').innerHTML=`<button class="btn go wide" id="cnx">Next</button>`; $('cnx').onclick=()=>{ s.i++; calcStep(); };
    demoButtons($('fb'),{why:{fen:p.prev,moves:[...hid,want],orient,pov:me,title:"The moves, played out",restore:()=>{ show(start,{orient}); CG.set({movable:{color:undefined,dests:new Map()}}); }}}); };
  const wm=new Chess(imag.fen()).move(mv(want)); s.want=want;
  onSelect=k=>{ if(over||SES!==s) return;
    if(!from){ from=k; CG.setAutoShapes([Circ(k,"blue")]); return; }
    if(k===from){ from=null; CG.setAutoShapes([]); return; }
    const u=from+k; from=null; let ok=u===want.slice(0,4); if(!ok){ const c=new Chess(imag.fen()); try{ c.move(mv(u)); ok=c.isCheckmate(); }catch(e){} }
    if(ok){ snd("ok"); CG.setAutoShapes([A(want,"green")]); fb(`<b>Yes!</b> ${esc(fmtSan(wm,imag.fen()))}. You saw it without the board.`,"good"); finish(true); }
    else { tries++; snd("no"); CG.setAutoShapes([A(u,"red")]); const c=new Chess(imag.fen()), pc=c.get(u.slice(0,2));
      fb(!pc?`After those moves there's no piece on ${u.slice(0,2)}. Picture it again.`:pc.color!==me?`That's ${sideName(pc.color)}'s ${PN[pc.type]} on ${u.slice(0,2)}. Find a move for ${sideName(me)}.`:tries>=2?`Not it. The move was ${esc(fmtSan(wm,imag.fen()))}.`:`Not it. Try again.`,"bad");
      if(tries>=2){ CG.setAutoShapes([A(want,"green")]); finish(false); } } };
  $('cpeek').onclick=()=>{ if(over) return; tries=2; fb(`The move was ${esc(fmtSan(wm,imag.fen()))}.`,"tip"); finish(false); $('fb').querySelector(".show")&&$('fb').querySelector(".show").click(); };
  $('cgive').onclick=()=>{ if(over) return; fb(`The move was ${esc(fmtSan(wm,imag.fen()))}.`,"tip"); CG.setAutoShapes([A(want,"green")]); finish(false); }; }

/* ---------- progress ---------- */
const LV_ELO=[400,700,1000,1350,1600,1900,2200,2800];
function playHistory(){ const g=S.games.filter(x=>!x.custom).reverse(); let R=300; const pts=[];
  g.forEach((x,i)=>{ const e=1/(1+Math.pow(10,(LV_ELO[x.lv]-R)/400)), sc=x.r==="win"?1:x.r==="draw"?.5:0, k=i<10?60:32; R=Math.max(100,Math.round(R+k*(sc-e))); pts.push(R); }); return pts; }
function chart(vals,{h=120,fmt=v=>v,bars=false,color="var(--good)"}={}){ if(vals.length<2&&!bars) return `<p class="muted small">Not enough data yet.</p>`; if(!vals.length) return `<p class="muted small">Not enough data yet.</p>`;
  const W=320, pad=26, lo=bars?0:Math.min(...vals), hi=Math.max(...vals,lo+1), x=i=>pad+(W-pad-6)*(vals.length===1?.5:i/(vals.length-1)), y=v=>h-14-(h-26)*(v-lo)/(hi-lo);
  const grid=`<text x="0" y="${y(hi)+4}" class="ax">${fmt(hi)}</text><text x="0" y="${y(lo)+4}" class="ax">${fmt(lo)}</text><line x1="${pad}" x2="${W}" y1="${y(lo)}" y2="${y(lo)}" class="gl"/>`;
  if(bars){ const bw=Math.min(26,Math.max(4,(W-pad-6)/vals.length-3)); return `<svg class="chart" viewBox="0 0 ${W} ${h}">${grid}${vals.map((v,i)=>`<rect x="${pad+i*((W-pad-6)/vals.length)}" y="${y(v)}" width="${bw}" height="${Math.max(0,y(lo)-y(v))}" rx="2" fill="${v>=2?"var(--bad)":v>=1?"#e8912c":"var(--good)"}"/>`).join("")}</svg>`; }
  const d=vals.map((v,i)=>`${i?"L":"M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return `<svg class="chart" viewBox="0 0 ${W} ${h}">${grid}<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(vals.length-1)}" cy="${y(vals[vals.length-1])}" r="4" fill="${color}"/></svg>`; }
function progressHome(){ const ph=playHistory(), R=ph.length?ph[ph.length-1]:null, g=S.games, last=g.slice(0,10), w=g.filter(x=>x.r==="win").length, l=g.filter(x=>x.r==="loss").length, dr=g.length-w-l;
  const bl=last.filter(x=>x.bl!=null), avgBl=bl.length?(bl.reduce((a,x)=>a+x.bl,0)/bl.length):null, ac=last.filter(x=>x.acc!=null), avgAc=ac.length?Math.round(ac.reduce((a,x)=>a+x.acc,0)/ac.length):null;
  const ph2=(S.pz.hist||[]).map(x=>x[1]);
  app.innerHTML=backBar("Progress")+`
  <div class="stats">
    <div><b>${R??"–"}</b><span>playing rating${ph.length<5&&ph.length?" (early)":""}</span></div><div><b>${S.pz.r}</b><span>puzzle rating</span></div>
    <div><b>${avgBl!=null?avgBl.toFixed(1):"–"}</b><span>blunders a game</span></div><div><b>${avgAc!=null?avgAc+"%":"–"}</b><span>accuracy</span></div></div>
  <section class="card"><h3>Playing rating</h3><p class="muted small">Estimated from your results against each computer level. ${g.length} game${g.length===1?"":"s"}: ${w} won, ${l} lost, ${dr} drawn.</p>${chart(ph)}</section>
  <section class="card"><h3>Blunders per game</h3><p class="muted small">The number to push down. Comes from the live coach or a game review; last ${Math.min(20,g.length)} games.</p>${chart(g.slice(0,20).reverse().map(x=>x.bl).filter(v=>v!=null),{bars:true})}</section>
  <section class="card"><h3>Accuracy</h3><p class="muted small">How close your moves were to the engine's, from reviewed games.</p>${chart(g.slice(0,20).reverse().map(x=>x.acc).filter(v=>v!=null),{fmt:v=>v+"%",color:"#3b82c4"})}</section>
  <section class="card"><h3>Puzzle rating</h3>${chart(ph2,{color:"#a8553a"})}</section>
  <section class="card"><h3>Training</h3><div class="kv3"><div><b>${S.days.length}</b><span>days practiced</span></div><div><b>${S.tr.thr.n?Math.round(S.tr.thr.right/S.tr.thr.n*100)+"%":"–"}</b><span>threats spotted</span></div><div><b>${S.tr.calc.lvl}</b><span>calculation level</span></div></div></section>`; scrollTo(0,0); }
function accuracy(ev,h,you){ const a=[]; h.forEach((m,i)=>{ if(m.color!==you||!ev[i]||!ev[i+1]) return; const b=50+50*wc(ev[i].v,you), c=50+50*wc(ev[i+1].v,you); a.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*Math.max(0,b-c))-3.1669))); });
  return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null; }

/* ---------- today's plan ---------- */
function planItems(){ const d=dayLog(), t=today(), alt=new Date().getDate()%2; const op=opStats();
  return [
   {n:"Daily puzzle",s:"Keep the streak",done:!!S.pz.daily[t],act:"daily"},
   {n:"Spot the threat",s:`${Math.min(d.thr,5)} of 5`,done:d.thr>=5,act:"thr"},
   alt?{n:"Calculation",s:`${Math.min(d.calc,5)} of 5 blindfold puzzles`,done:d.calc>=5,act:"calc"}:{n:"Hanging pieces drill",s:"2 minutes",done:d.vis>=1,act:"vis",k:"hanging"},
   {n:"Puzzles",s:`${Math.min(d.puz,10)} of 10, weak spots first`,done:d.puz>=10,act:"planpuz"},
   reps().length?{n:"Openings",s:op.due?`${op.due} move${op.due>1?"s":""} due`:"A line or two",done:d.op>=1,act:"opgo"}:{n:"Openings",s:"Pick your openings first",done:false,act:"ophome"},
   {n:"Play a game, then review it",s:d.game?(d.rev?"Both done":"Now review it"):"Coach on",done:d.game>=1&&d.rev>=1,act:d.game&&!d.rev&&S.games[0]?"revlast":"setup"}]; }
function planCard(){ const it=planItems(), n=it.filter(x=>x.done).length;
  return `<section class="card plancard"><div class="uhead"><div><h3>Today's training</h3><p class="muted">About 20 minutes${n===it.length?" · all done. Nice work.":""}</p></div><span class="ucount">${n}/${it.length}</span></div>
    <div class="wbar"><i style="width:${Math.round(n/it.length*100)}%"></i></div>
    <div class="plist">${it.map(x=>`<button class="prow ${x.done?"done":""}" data-act="${x.act}"${x.k?` data-k="${x.k}"`:""}><span class="pchk">${x.done?"✓":""}</span><span class="lt"><b>${esc(x.n)}</b><span>${esc(x.s)}</span></span></button>`).join("")}</div></section>`; }
function drillsCard(){ return `<section class="card"><h3>Drills</h3><p class="muted">Short exercises for the skills that decide games at your level.</p><div class="vis">
  <button class="vrow" data-act="thr"><b>Spot the threat</b><span>${S.tr.thr.n?`${Math.round(S.tr.thr.right/S.tr.thr.n*100)}% spotted`:"5 positions"}</span></button>
  <button class="vrow" data-act="calc"><b>Calculation</b><span>level ${S.tr.calc.lvl} · blindfold</span></button>
  ${Object.entries(VIS).map(([k,v])=>`<button class="vrow" data-act="vis" data-k="${k}"><b>${esc(v.n)}</b><span>${v.secs}s${S.pz.vis[k]?` · best ${S.pz.vis[k]}`:""}</span></button>`).join("")}</div></section>`; }
function planClick(a,b){
  if(a==="thr") return startThreats();
  if(a==="calc") return startCalc();
  if(a==="planpuz") return startPuzzles("plan");
  if(a==="ophome") return opHome();
  if(a==="oprep"){ S.tr.op.rep[b.dataset.side]=b.dataset.k||null; save(); return opHome(); }
  if(a==="opgo"){ if(!reps().length) return opHome(); return opRun(opQueue(true)); }
  if(a==="opline"){ const r=repOf(b.dataset.side); const li=+b.dataset.li; return opRun([{rep:r,li,learn:lineInfo(r,li).isNew}]); }
  if(a==="progress") return progressHome();
  if(a==="revlast"){ const x=S.games[0]; if(!x) return; openPlay(); return review(x.pgn,x.you); }
  return false; }
