/* ================= CARS: learn how a car works, so the mechanic makes sense =================
   Lessons (cards with diagrams, then questions), a daily review that brings back what you missed,
   tap-the-part diagrams with an animated engine, and an A-Z glossary. */
const APP_VERSION="dev";
const LS="globetrotter.cars.v1";
const $=id=>document.getElementById(id);
const app=$('app'), play=$('play'), panel=$('panel'), stage=$('stage');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/*DIAGRAMS*/
/*DATA*/
/*DATA2*/
/*PHOTOS*/

/* ---------- saved state ---------- */
const FRESH=()=>({done:{},q:{},days:[],daily:{},streak:{n:0,last:null},sound:true,seenParts:{},rp:{},diy:{},car:"2008 Toyota Tundra, 450,000 miles"});
let S=FRESH(); try{ const raw=localStorage.getItem(LS); if(raw) S=Object.assign(S,JSON.parse(raw)); }catch(e){}
function save(){ try{ localStorage.setItem(LS,JSON.stringify(S)); }catch(e){} }
const dstr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const today=()=>dstr(new Date()), yesterday=()=>{ const d=new Date(); d.setDate(d.getDate()-1); return dstr(d); };
function practiced(){ const t=today(); if(!S.days.includes(t)){ S.days.push(t); S.days=S.days.slice(-200); } const st=S.streak; if(st.last!==t){ st.n=st.last===yesterday()?st.n+1:1; st.last=t; } save(); }
const streakNow=()=>S.streak.last===today()||S.streak.last===yesterday()?S.streak.n:0;

/* ---------- sound (the tab bar adds a haptic tap to every sound) ---------- */
let AC=null; function ac(){ try{ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(e){ AC=null; } return AC; }
function tone(f,t0,d,v){ const a=AC,o=a.createOscillator(),g=a.createGain(); o.frequency.value=f; g.gain.setValueAtTime(0,a.currentTime+t0); g.gain.linearRampToValueAtTime(v,a.currentTime+t0+.005); g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t0+d); o.connect(g).connect(a.destination); o.start(a.currentTime+t0); o.stop(a.currentTime+t0+d+.02); }
function snd(k){ if(!S.sound||!ac()) return; if(k==="ok"){ tone(660,0,.12,.18); tone(990,.07,.16,.16); } else if(k==="no") tone(200,0,.22,.2); else if(k==="done") [523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.22,.15)); else tone(520,0,.05,.12); }

/* ---------- index ---------- */
const LESSONS=[]; UNITS.forEach(u=>u.lessons.forEach(l=>{ l.u=u; LESSONS.push(l); l.qs.forEach((q,i)=>{ q.id=l.id+":"+i; q.lesson=l; }); }));
const ALLQ=LESSONS.flatMap(l=>l.qs);
const nextLesson=()=>LESSONS.find(l=>!S.done[l.id])||null;
const qstat=q=>S.q[q.id]||(S.q[q.id]={b:0,due:0,n:0,w:0});
const DAY=864e5, GAP=[0,1,2,4,8,16,32];
function grade(q,ok){ const s=qstat(q); s.n++; if(ok){ s.b=Math.min(GAP.length-1,s.b+1); s.due=Date.now()+GAP[s.b]*DAY*.95; } else { s.w++; s.b=0; s.due=Date.now(); } save(); }
const mastered=()=>Object.values(S.q).filter(x=>x.b>=3).length;

/* ---------- play screen ---------- */
let SES=null, ANIM=null;
function openPlay(){ document.body.classList.add("playing"); play.hidden=false; scrollTo(0,0); }
function closePlay(){ stopAnim(); SES=null; play.hidden=true; document.body.classList.remove("playing"); home(); }
$('pclose').onclick=closePlay;
const setProgress=(i,n)=>{ $('pfill').style.width=`${Math.round(i/n*100)}%`; };
function stopAnim(){ if(ANIM){ cancelAnimationFrame(ANIM.raf); ANIM=null; } }
// show a diagram in the stage; o.anim runs the engine cycle; onTap gets part ids
function showDiagram(id,o={},onTap){ stopAnim(); stage.hidden=false; stage.className="stage st-"+id; stage.innerHTML=diagram(id,o); stage.onclick=e=>{ const g=e.target.closest(".pt"); if(g&&onTap) onTap(g.dataset.p,g); };
  if(id==="cyl"&&o.anim) animate(o); }
function animate(o){ const A=ANIM={th:o.th||0,raf:0,last:performance.now(),paused:false,speed:o.speed||70};
  const lab=$('stroke');
  const step=t=>{ if(ANIM!==A) return; const dt=Math.min(100,t-A.last); A.last=t; if(!A.paused) A.th=(A.th+dt*A.speed/1000)%720;
    const hl=[...stage.querySelectorAll(".pt.hl")].map(g=>g.dataset.p); const c=cylParts(A.th); const svg=stage.querySelector("svg");
    if(svg){ svg.innerHTML=c.svg.replace(/<g class="pt" data-p="([a-z]+)">/g,(m,p)=>`<g class="pt${hl.includes(p)?" hl":""}" data-p="${p}">`); }
    const L=$('stroke'); if(L) L.innerHTML=`<b>${c.st+1}. ${STROKES[c.st][0]}</b> ${esc(STROKES[c.st][1])}`;
    A.raf=requestAnimationFrame(step); };
  A.raf=requestAnimationFrame(step); }
function fb(html,kind){ const f=$('fb'); if(f){ f.className="fb "+(kind||""); f.innerHTML=html; } }


/* ---------- real photos with pinned labels ---------- */
// PHOTOS[id] = {title, sub, w, h, credit:{a, l, u}, spots:[{p, n, d, x, y}]}  (x, y in % of the photo)
const phSrc=id=>`img/${id}.jpg`;
function credit(P){ const c=P.credit||{}; return `<p class="credit">Photo: ${esc(c.a||"Wikimedia Commons")}, ${esc(c.l||"")} · <a href="${esc(c.u||"#")}" target="_blank" rel="noopener">source</a></p>`; }
// show a photo in the stage. o.hl: spot ids to highlight; o.quiz: hide labels and report taps; o.labels false hides dots
function showPhoto(id,o={},onTap){ stopAnim(); const P=PHOTOS[id]; stage.hidden=false; stage.className="stage st-photo"; const hl=new Set(o.hl||[]);
  stage.innerHTML=`<div class="phwrap${o.quiz?" quiz":""}" id="phw"><div class="phzoom" id="phz"><img src="${phSrc(id)}" alt="${esc(P.title)}" width="${P.w}" height="${P.h}" draggable="false">
    ${o.quiz?"":P.spots.map((sp,i)=>`<button class="spot${hl.has(sp.p)?" hl":""}${o.labels===false&&!hl.has(sp.p)?" off":""}" data-p="${sp.p}" style="left:${sp.x}%;top:${sp.y}%" aria-label="${esc(sp.n)}"><span>${i+1}</span></button>${hl.has(sp.p)?`<span class="splabel" style="left:${sp.x}%;top:${sp.y}%">${esc(sp.n)}</span>`:""}`).join("")}</div>
    <button class="zoombtn" id="zb" aria-label="Zoom">⤢</button></div>`;
  const w=$('phw'), z=$('phz'); let zoomed=false;
  const setZoom=(on,cx=50,cy=50)=>{ zoomed=on; z.style.transformOrigin=`${cx}% ${cy}%`; z.style.transform=on?"scale(2.2)":"none"; w.classList.toggle("zoomed",on); };
  $('zb').onclick=e=>{ e.stopPropagation(); setZoom(!zoomed); };
  z.onclick=e=>{ const sp=e.target.closest(".spot"); const rect=z.getBoundingClientRect(); const x=(e.clientX-rect.left)/rect.width*100, y=(e.clientY-rect.top)/rect.height*100;
    if(sp){ e.stopPropagation(); onTap&&onTap(sp.dataset.p,{x,y}); return; }
    if(o.quiz){ onTap&&onTap(null,{x,y}); return; }
    setZoom(!zoomed,x,y); }; }
function markSpot(id,p,cls){ const P=PHOTOS[id], sp=P.spots.find(s=>s.p===p); if(!sp) return; $('phz').insertAdjacentHTML("beforeend",`<span class="spot ${cls}" style="left:${sp.x}%;top:${sp.y}%"><span>✓</span></span><span class="splabel" style="left:${sp.x}%;top:${sp.y}%">${esc(sp.n)}</span>`); }
function nearest(id,x,y){ const P=PHOTOS[id]; let best=null, bd=1e9; for(const sp of P.spots){ const dx=(sp.x-x)*P.w/100, dy=(sp.y-y)*P.h/100, d=Math.hypot(dx,dy)/Math.max(P.w,P.h)*100; if(d<bd){ bd=d; best=sp; } } return {sp:best,d:bd}; }
function photoView(id){ SES={kind:"photo",id}; openPlay(); $('pcount').textContent=""; $('pfill').style.width="0%"; const P=PHOTOS[id];
  panel.innerHTML=`<div class="card2"><p class="eyebrow">Real photo</p><h2 class="vh">${esc(P.title)}</h2><p class="muted">${esc(P.sub)} Tap a number, or tap the photo to zoom in.</p>
    <p class="idea tapinfo" id="tapinfo">Tap a numbered dot.</p><div class="partlist">${P.spots.map((sp,i)=>`<button class="pchip" data-k="${sp.p}"><b>${i+1}</b> ${esc(sp.n)}</button>`).join("")}</div>
    ${credit(P)}<button class="btn go wide" id="qz">Quiz me on this photo</button></div>`;
  const pick=p=>{ const sp=P.spots.find(s=>s.p===p); if(!sp) return; S.seenParts["ph:"+id+":"+p]=1; save(); $('tapinfo').innerHTML=`<b>${esc(sp.n)}.</b> ${esc(sp.d)}`;
    stage.querySelectorAll(".spot").forEach(b=>b.classList.toggle("hl",b.dataset.p===p)); panel.querySelectorAll(".pchip").forEach(b=>b.classList.toggle("on",b.dataset.k===p)); snd("tap"); };
  showPhoto(id,{},pick); panel.querySelectorAll(".pchip").forEach(b=>b.onclick=()=>pick(b.dataset.k)); $('qz').onclick=()=>photoQuiz(id); }
function photoQuiz(id){ const P=PHOTOS[id]; const qs=shuffle(P.spots).map(sp=>({k:"ptap",ph:id,p:sp.p,q:`Tap the ${sp.n.toLowerCase()}.`,why:sp.d,id:"ph:"+id+":"+sp.p,lesson:{u:{name:P.title}}}));
  SES={kind:"tapquiz",qs,i:0,right:0,ph:id}; photoQuizStep(); }
function photoQuizStep(){ const s=SES; setProgress(s.i,s.qs.length); $('pcount').textContent=`${Math.min(s.i+1,s.qs.length)} / ${s.qs.length}`;
  if(s.i>=s.qs.length){ practiced(); snd("done"); $('pcount').textContent=""; panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">${esc(PHOTOS[s.ph].title)}</p><h2>${s.right} of ${s.qs.length}</h2><button class="btn go wide" id="ag">Again</button><button class="btn ghost wide" id="dn">Done</button></div>`; $('ag').onclick=()=>photoQuiz(s.ph); $('dn').onclick=closePlay; return; }
  ask(s.qs[s.i],ok=>{ if(ok) s.right++; s.i++; photoQuizStep(); }); }

/* ---------- lessons ---------- */
function startLesson(L){ const items=[...L.cards.map(c=>({t:"card",c})),...shuffle(L.qs).map(q=>({t:"q",q}))]; SES={kind:"lesson",L,items,i:0,miss:0}; openPlay(); $('pcount').textContent=""; lessonStep(); }
function lessonStep(){ const s=SES; setProgress(s.i,s.items.length); if(s.i>=s.items.length) return lessonDone();
  const it=s.items[s.i]; if(it.t==="card") return showCard(it.c,()=>{ s.i++; lessonStep(); }, s.items[s.i+1]&&s.items[s.i+1].t==="q");
  ask(it.q,ok=>{ if(!ok) s.miss++; s.i++; lessonStep(); }); }
function showCard(c,next,lastCard){ const s=SES;
  if(c.ph&&PHOTOS[c.ph]){ showPhoto(c.ph,{hl:c.hl,labels:false},p=>{ const sp=PHOTOS[c.ph].spots.find(x=>x.p===p); if(sp) $('tapinfo').innerHTML=`<b>${esc(sp.n)}</b> ${esc(sp.d)}`; }); }
  else if(c.d){ showDiagram(c.d,{hl:c.hl,theta:c.th||0,th:c.th||0,anim:c.anim},(p,g)=>{ const P=PARTS[c.d].p[p]; if(P) $('tapinfo').innerHTML=`<b>${esc(P[0])}</b> ${esc(P[1])}`; }); }
  else { stopAnim(); stage.hidden=true; stage.innerHTML=""; }
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(s.L.u.name)} · ${esc(s.L.title)}</p>${c.anim?`<p class="strokebox" id="stroke"></p>`:""}<p class="idea">${esc(c.t)}</p>${c.d||c.ph?`<p class="tapinfo muted small" id="tapinfo">${c.ph?"Real photo. Tap a numbered dot, or tap the photo to zoom.":"Tap any part of the diagram to see what it is."}</p>`:""}${c.ph&&PHOTOS[c.ph]?credit(PHOTOS[c.ph]):""}
    <button class="btn go wide" id="nx">${lastCard?"Quiz me":"Next"}</button></div>`;
  $('nx').onclick=()=>{ snd("tap"); next(); }; }
function ask(q,done){ const s=SES; let answered=false;
  if(q.k==="ptap"){ const P=PHOTOS[q.ph], want=P.spots.find(x=>x.p===q.p);
    showPhoto(q.ph,{quiz:true},(p,pt)=>{ if(answered) return; answered=true; const n=nearest(q.ph,pt.x,pt.y), ok=n.sp&&n.sp.p===q.p&&n.d<12; grade(q,ok); snd(ok?"ok":"no");
      $('phz').insertAdjacentHTML("beforeend",`<span class="tapmark ${ok?"ok":"bad"}" style="left:${pt.x}%;top:${pt.y}%"></span>`); markSpot(q.ph,q.p,"ok");
      fb(`<b>${ok?"Right.":n.sp&&n.d<12?`That's the ${esc(n.sp.n.toLowerCase())}.`:"Not there."}</b> ${esc(q.why||want.d)}`,ok?"good":"bad"); finish(ok); });
    panel.innerHTML=`<div class="card2"><p class="eyebrow">Find it on the real photo</p><p class="idea">${esc(q.q)}</p><div class="fb" id="fb"></div><div id="act"></div>${credit(P)}</div>`; }
  else if(q.k==="tap"){ showDiagram(q.d,{theta:200},(p,g)=>{ if(answered) return; answered=true; const ok=p===q.p; grade(q,ok); snd(ok?"ok":"no");
      g.classList.add(ok?"ok":"bad"); if(!ok) stage.querySelector(`.pt[data-p="${q.p}"]`).classList.add("ok");
      const P=PARTS[q.d].p, mine=P[p]?P[p][0]:p; fb(`<b>${ok?"Right.":`That's the ${esc(mine.toLowerCase())}.`}</b> ${esc(q.why||P[q.p][1])}`,ok?"good":"bad"); finish(ok); });
    panel.innerHTML=`<div class="card2"><p class="eyebrow">Tap the part</p><p class="idea">${esc(q.q)}</p><div class="fb" id="fb"></div><div id="act"></div></div>`; }
  else { stopAnim(); stage.hidden=true; stage.innerHTML=""; const opts=shuffle([q.a,...q.w]);
    panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(q.lesson.u.name)}</p><p class="idea">${esc(q.q)}</p><div class="choices">${opts.map(o=>`<button class="choice" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="fb" id="fb"></div><div id="act"></div></div>`;
    panel.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{ if(answered) return; answered=true; const ok=b.dataset.o===q.a; grade(q,ok); snd(ok?"ok":"no");
      panel.querySelectorAll(".choice").forEach(x=>{ x.disabled=true; if(x.dataset.o===q.a) x.classList.add("right"); }); if(!ok) b.classList.add("wrong");
      fb(`<b>${ok?"Right.":"Not quite."}</b> ${esc(q.why||"")}`,ok?"good":"bad"); finish(ok); }); }
  function finish(ok){ $('act').innerHTML=`<button class="btn go wide" id="nx">Continue</button>`; $('nx').onclick=()=>done(ok); } }
function lessonDone(){ const s=SES, n=s.L.qs.length, st=s.miss===0?3:s.miss<=Math.ceil(n/4)?2:1; S.done[s.L.id]=Math.max(S.done[s.L.id]||0,st); practiced(); snd("done"); stopAnim(); stage.hidden=true; setProgress(1,1);
  const nl=nextLesson();
  panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Lesson complete</p><h2>${esc(s.L.title)}</h2><div class="stars">${[1,2,3].map(i=>`<i class="${i<=st?"on":""}">★</i>`).join("")}</div>
    <p class="muted">${n-s.miss} of ${n} right${s.miss?". Missed questions come back in your daily review.":". Perfect."}</p>
    ${nl?`<button class="btn go wide" id="nl">Next: ${esc(nl.title)}</button>`:""}<button class="btn ${nl?"ghost":"go"} wide" id="dn">Done</button></div>`;
  $('dn').onclick=closePlay; if($('nl')) $('nl').onclick=()=>startLesson(nl); }

/* ---------- daily review: what's due, weakest first ---------- */
function reviewPool(){ const learned=ALLQ.filter(q=>S.done[q.lesson.id]); const now=Date.now();
  const due=learned.filter(q=>qstat(q).due<=now).sort((a,b)=>qstat(a).b-qstat(b).b||qstat(b).w-qstat(a).w);
  return shuffle(due.slice(0,10)).concat(shuffle(learned.filter(q=>!due.includes(q))).slice(0,Math.max(0,10-due.length))); }
function startReview(){ const qs=reviewPool(); if(!qs.length) return; SES={kind:"review",qs,i:0,right:0}; openPlay(); $('pcount').textContent=""; reviewStep(); }
function reviewStep(){ const s=SES; setProgress(s.i,s.qs.length); $('pcount').textContent=`${Math.min(s.i+1,s.qs.length)} / ${s.qs.length}`;
  if(s.i>=s.qs.length){ S.daily[today()]=true; practiced(); snd("done"); stage.hidden=true; $('pcount').textContent="";
    panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">Daily review</p><h2>${s.right} of ${s.qs.length}</h2><p class="muted">Streak: ${streakNow()} day${streakNow()===1?"":"s"}. Questions you know well come back less often.</p><button class="btn go wide" id="ag">Another round</button><button class="btn ghost wide" id="dn">Done</button></div>`;
    $('ag').onclick=startReview; $('dn').onclick=closePlay; return; }
  ask(s.qs[s.i],ok=>{ if(ok) s.right++; s.i++; reviewStep(); }); }

/* ---------- explore the diagrams ---------- */
function explore(id){ SES={kind:"explore",id}; openPlay(); $('pcount').textContent=""; $('pfill').style.width="0%"; const D=PARTS[id];
  panel.innerHTML=`<div class="card2"><p class="eyebrow">Explore</p><h2 class="vh">${esc(D.title)}</h2><p class="muted">${esc(D.sub)}</p>${id==="cyl"?`<p class="strokebox" id="stroke"></p><div class="row2"><button class="btn ghost small" id="pp">Pause</button><button class="btn ghost small" id="slow">Slower</button></div>`:""}
    <p class="idea tapinfo" id="tapinfo">Tap any part.</p><div class="partlist">${Object.entries(D.p).map(([k,v])=>`<button class="pchip" data-k="${k}">${esc(v[0])}</button>`).join("")}</div>
    <button class="btn go wide" id="qz">Quiz me on this diagram</button></div>`;
  const pick=p=>{ const P=D.p[p]; if(!P) return; S.seenParts[id+":"+p]=1; save(); $('tapinfo').innerHTML=`<b>${esc(P[0])}.</b> ${esc(P[1])}`; stage.querySelectorAll(".pt").forEach(g=>g.classList.toggle("hl",g.dataset.p===p)); panel.querySelectorAll(".pchip").forEach(b=>b.classList.toggle("on",b.dataset.k===p)); snd("tap"); };
  showDiagram(id,{anim:id==="cyl",theta:200},pick);
  panel.querySelectorAll(".pchip").forEach(b=>b.onclick=()=>pick(b.dataset.k));
  if(id==="cyl"){ $('pp').onclick=()=>{ if(!ANIM) return; ANIM.paused=!ANIM.paused; $('pp').textContent=ANIM.paused?"Play":"Pause"; }; $('slow').onclick=()=>{ if(!ANIM) return; ANIM.speed=ANIM.speed>40?25:70; $('slow').textContent=ANIM.speed<40?"Normal speed":"Slower"; }; }
  $('qz').onclick=()=>tapQuiz(id); }
function tapQuiz(id){ const D=PARTS[id], qs=shuffle(Object.keys(D.p)).map(p=>({k:"tap",d:id,p,q:`Tap the ${D.p[p][0].replace(/^[A-Z0-9]+: /,"").toLowerCase()}.`,why:D.p[p][1],id:"x:"+id+":"+p,lesson:{u:{name:D.title}}}));
  SES={kind:"tapquiz",qs,i:0,right:0,id}; tapStep(); }
function tapStep(){ const s=SES; setProgress(s.i,s.qs.length); $('pcount').textContent=`${Math.min(s.i+1,s.qs.length)} / ${s.qs.length}`;
  if(s.i>=s.qs.length){ practiced(); snd("done"); $('pcount').textContent=""; panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">${esc(PARTS[s.id].title)}</p><h2>${s.right} of ${s.qs.length}</h2><button class="btn go wide" id="ag">Again</button><button class="btn ghost wide" id="dn">Done</button></div>`; $('ag').onclick=()=>tapQuiz(s.id); $('dn').onclick=closePlay; return; }
  ask(s.qs[s.i],ok=>{ if(ok) s.right++; s.i++; tapStep(); }); }

/* ---------- glossary ---------- */
function glossary(){ const all=[...GLOSSARY.map(([n,d])=>({n,d})),...Object.values(PARTS).flatMap(D=>Object.values(D.p).map(([n,d])=>({n:n.replace(/^[A-Z0-9]+: /,""),d})))];
  const seen=new Set(), list=all.filter(x=>{ const k=x.n.toLowerCase(); if(seen.has(k)) return false; seen.add(k); return true; }).sort((a,b)=>a.n.localeCompare(b.n));
  app.innerHTML=`${backBar("Glossary")}<input class="search" id="gq" type="search" placeholder="Search parts and terms" autocomplete="off"><div class="gloss" id="gl"></div>`;
  const draw=f=>{ const q=f.trim().toLowerCase(); $('gl').innerHTML=list.filter(x=>!q||x.n.toLowerCase().includes(q)||x.d.toLowerCase().includes(q)).map(x=>`<div class="gi"><b>${esc(x.n)}</b><span>${esc(x.d)}</span></div>`).join("")||`<p class="muted">Nothing matches.</p>`; };
  $('gq').oninput=e=>draw(e.target.value); draw(""); scrollTo(0,0); }
const backBar=t=>`<div class="bar"><button class="x" data-act="home" aria-label="Back"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4 7 11l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ttl">${esc(t)}</div></div>`;


/* ---------- mechanic role-play ---------- */
const nextRole=()=>ROLE.find(r=>!S.rp[r.id])||null;
function startRole(R){ SES={kind:"role",R,i:0,score:0,max:R.steps.length*2}; openPlay(); stopAnim(); stage.hidden=true; $('pcount').textContent="";
  panel.innerHTML=`<div class="chat" id="chat"><p class="eyebrow">${esc(R.topic)} · ${esc(R.title)}</p></div><div id="act"></div>`; roleStep(); }
function bubble(who,html){ const c=$('chat'); c.insertAdjacentHTML("beforeend",`<div class="bub ${who}">${who==="mech"?`<span class="av" aria-hidden="true">🔧</span>`:""}<div class="bt">${html}</div></div>`); const b=c.lastElementChild; b.scrollIntoView({behavior:"smooth",block:"end"}); return b; }
function roleStep(){ const s=SES, R=s.R; setProgress(s.i,R.steps.length);
  if(s.i>=R.steps.length) return roleDone();
  const st=R.steps[s.i]; bubble("mech",esc(st.say)); const opts=shuffle(st.opts);
  $('act').innerHTML=`<p class="muted small">What do you say?</p><div class="choices">${opts.map((o,i)=>`<button class="choice" data-i="${i}">${esc(o.t)}</button>`).join("")}</div>`;
  $('act').querySelectorAll(".choice").forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.i]; s.score+=o.s; snd(o.s===2?"ok":o.s===1?"tap":"no");
    bubble("me",esc(o.t)); bubble("coach "+(o.s===2?"good":o.s===1?"ok":"bad"),`<b>${o.s===2?"Smart.":o.s===1?"Okay, but…":"That could cost you."}</b> ${esc(o.fb)}${o.s<2?`<span class="best">Best reply: “${esc(st.opts.find(x=>x.s===2).t)}”</span>`:""}`);
    $('act').innerHTML=`<button class="btn go wide" id="nx">${s.i+1<R.steps.length?"Continue":"Finish"}</button>`; $('nx').onclick=()=>{ s.i++; roleStep(); }; }); }
function roleDone(){ const s=SES, R=s.R, st=s.score===s.max?3:s.score>=s.max-1?2:1; S.rp[R.id]=Math.max(S.rp[R.id]||0,st); practiced(); snd("done"); setProgress(1,1); const nr=nextRole();
  $('act').innerHTML=`<div class="card2 fin"><div class="stars">${[1,2,3].map(i=>`<i class="${i<=st?"on":""}">★</i>`).join("")}</div><p class="eyebrow">Remember</p><p class="idea">${esc(R.end)}</p>
    ${nr?`<button class="btn go wide" id="nr">Next: ${esc(nr.title)}</button>`:""}<button class="btn ${nr?"ghost":"go"} wide" id="again">Try it again</button><button class="btn ghost wide" id="dn">Done</button></div>`;
  $('act').scrollIntoView({behavior:"smooth",block:"end"}); if($('nr')) $('nr').onclick=()=>startRole(nr); $('again').onclick=()=>startRole(R); $('dn').onclick=()=>{ closePlay(); roleList(); }; }
function roleList(){ app.innerHTML=`${backBar("Mechanic role-play")}<section class="card"><p class="idea">The mechanic says something; you pick the smartest reply. Each one is a real situation, from brake jobs to 'while we were in there'.</p></section>
  <div class="vis">${ROLE.map(R=>`<button class="lrow ${S.rp[R.id]?"done":""}" data-act="role" data-id="${R.id}"><span class="lnum">${S.rp[R.id]?"✓":"🔧"}</span><span class="lt"><b>${esc(R.title)}</b><span>${esc(R.topic)}</span></span>${S.rp[R.id]?`<span class="lst">${"★".repeat(S.rp[R.id])}<i>${"★".repeat(3-S.rp[R.id])}</i></span>`:""}</button>`).join("")}</div>`; scrollTo(0,0); }

/* ---------- DIY guides ---------- */
const isTundra=()=>TRUCK.match.test(S.car||"");
function diyList(){ app.innerHTML=`${backBar("DIY basics")}<section class="card"><p class="idea">Simple jobs you can do yourself, step by step. Safety first: never get under a vehicle held up only by a jack.</p></section>
  <div class="vis">${DIY.map(d=>`<button class="lrow ${S.diy[d.id]?"done":""}" data-act="diy" data-id="${d.id}"><span class="lnum">${S.diy[d.id]?"✓":"🛠"}</span><span class="lt"><b>${esc(d.title)}</b><span>${esc([d.lvl,d.time].filter(Boolean).join(" · "))}</span></span></button>`).join("")}</div>`; scrollTo(0,0); }
function startDiy(d){ SES={kind:"diy",d,i:-1}; openPlay(); stopAnim(); stage.hidden=true; $('pcount').textContent=""; diyStep(); }
function diyStep(){ const s=SES, d=s.d, n=d.steps.length; setProgress(s.i+1,n+1); $('pcount').textContent=s.i>=0&&s.i<n?`${s.i+1} / ${n}`:"";
  if(s.i<0){ panel.innerHTML=`<div class="card2"><p class="eyebrow">DIY · ${esc(d.lvl)}</p><h2 class="vh">${esc(d.title)}</h2><div class="kv3 diykv">${d.time?`<div><b>${esc(d.time)}</b><span>time</span></div>`:""}<div><b>${esc(d.lvl)}</b><span>difficulty</span></div></div>${d.tools?`<p><b>You need:</b> ${esc(d.tools)}</p>`:""}<button class="btn go wide" id="nx">Start</button></div>`; $('nx').onclick=()=>{ s.i++; diyStep(); }; return; }
  if(s.i>=n){ S.diy[d.id]=true; practiced(); snd("done"); $('pcount').textContent="";
    panel.innerHTML=`<div class="card2 fin"><p class="eyebrow">${esc(d.title)}</p><h2>Done</h2>${d.tundra&&isTundra()?`<p class="tnote"><b>On your Tundra:</b> ${esc(d.tundra)}</p>`:""}<button class="btn go wide" id="dn">Back to the guides</button></div>`; $('dn').onclick=()=>{ closePlay(); diyList(); }; return; }
  panel.innerHTML=`<div class="card2"><p class="eyebrow">${esc(d.title)} · step ${s.i+1} of ${n}</p><p class="idea big2">${esc(d.steps[s.i])}</p>${s.i===n-1&&d.tundra&&isTundra()?`<p class="tnote"><b>On your Tundra:</b> ${esc(d.tundra)}</p>`:""}
    <div class="diynav"><button class="btn ghost" id="bk">Back</button><button class="btn go" id="nx">${s.i===n-1?"Finish":"Next"}</button></div></div>`;
  $('bk').onclick=()=>{ s.i--; diyStep(); }; $('nx').onclick=()=>{ s.i++; snd("tap"); diyStep(); }; }

/* ---------- your vehicle ---------- */
function truckCard(){ const t=isTundra();
  return `<section class="card truck"><div class="uhead"><div><h3>${t?esc(TRUCK.title):"Your vehicle"}</h3><p class="muted">${esc(S.car||"Add your vehicle")}</p></div><button class="btn ghost small" data-act="car">Edit</button></div>
    ${t?`<ul class="tlist">${TRUCK.notes.map(n=>`<li>${esc(n)}</li>`).join("")}</ul>`:`<p class="muted small">Tips here are tuned for the '07-'13 Toyota Tundra; other vehicles get the general guides.</p>`}</section>`; }
function editCar(){ app.innerHTML=`${backBar("Your vehicle")}<section class="card"><p class="idea">Year, make, model and mileage.</p><input class="search" id="car" value="${esc(S.car||"")}" placeholder="e.g. 2008 Toyota Tundra, 450,000 miles"><button class="btn go wide" id="sv">Save</button></section>`;
  $('sv').onclick=()=>{ S.car=$('car').value.trim(); save(); home(); scrollTo(0,0); }; $('car').focus(); }

/* ---------- home ---------- */
function home(){ const nl=nextLesson(), nd=Object.keys(S.done).length, pool=reviewPool().length, did=S.daily[today()], due=ALLQ.filter(q=>S.done[q.lesson.id]&&qstat(q).due<=Date.now()).length;
  app.innerHTML=`
  <div class="brand"><h1>Cars</h1></div>
  <div class="chips"><span class="chip"><b>${nd}</b><small>of ${LESSONS.length} lessons</small></span>${streakNow()?`<span class="chip"><b>${streakNow()}</b><small>day streak</small></span>`:""}<span class="chip"><b>${mastered()}</b><small>facts mastered</small></span></div>
  ${nl?`<button class="next" style="--cc:${nl.u.c}" data-act="lesson" data-id="${nl.id}"><span class="eyebrow">${nd?"Next lesson":"Start here"} · ${esc(nl.u.name)}</span><h2>${esc(nl.title)}</h2><p>${esc(nl.sub)}</p><span class="go">${nd?"Continue":"Start"}</span></button>`
     :`<button class="next" style="--cc:#3c6e47" data-act="review"><span class="eyebrow">All lessons done</span><h2>Keep it fresh</h2><p>Daily review keeps it all in your head.</p><span class="go">Review</span></button>`}
  <div class="duo">
    <button class="tile hi" data-act="rolego"><b>Mechanic role-play</b><span>${(()=>{ const d=Object.keys(S.rp).length; return d?`${d} of ${ROLE.length} done`:"Practice what to say at the shop"; })()}</span></button>
    <button class="tile hi" data-act="diylist"><b>DIY basics</b><span>${(()=>{ const d=Object.keys(S.diy).length; return d?`${d} of ${DIY.length} guides read`:"Oil, tires, jump-starts, filters"; })()}</span></button>
    <button class="tile" data-act="review" ${pool?"":"disabled"}><b>Daily review${did?" ✓":""}</b><span>${pool?(due?`${Math.min(due,10)} due · weakest first`:"10 questions from your lessons"):"Finish a lesson first"}</span></button>
    <button class="tile" data-act="gloss"><b>Glossary</b><span>Every part and term, A to Z</span></button>
  </div>
  <section class="card m3d"><a class="next n3d" style="--cc:#1f2a36" href="3d/truck.html"><span class="eyebrow">New · 3D and animated</span><h2>See your truck work</h2><p>Spin a 3D truck, tap any system and watch it run inside. Works offline.</p><span class="go">Open</span></a>
    <div class="g3d">${[["engine","Engine","Pistons, valves, spark"],["cooling","Cooling","Pump, thermostat, radiator"],["electrical","Starting & charging","Battery, starter, alternator"],["drivetrain","Drivetrain","Gears, driveshaft, diff"],["brakes","Brakes","Pedal to rotor, ABS"],["suspension","Steering & suspension","Arms, shocks, alignment"]].map(([k,n,d])=>`<a class="vrow" href="3d/${k}.html"><b>${n}</b><span>${d}</span></a>`).join("")}</div></section>
  ${truckCard()}
  ${Object.keys(PHOTOS).length?`<section class="card"><h3>Real photos</h3><p class="muted">Real parts with labels on them. Tap the numbers; tap the photo to zoom in.</p><div class="phgrid">
    ${Object.entries(PHOTOS).map(([k,P])=>`<button class="phtile" data-act="photo" data-k="${k}"><img src="${phSrc(k)}" alt="" loading="lazy"><b>${esc(P.title)}</b></button>`).join("")}</div></section>`:""}
  <section class="card"><h3>Explore the diagrams</h3><p class="muted">Tap the parts to learn where everything is. Watch the engine run.</p><div class="vis">
    ${Object.entries(PARTS).map(([k,D])=>`<button class="vrow" data-act="explore" data-k="${k}"><b>${esc(D.title)}</b><span>${Object.keys(D.p).length} parts</span></button>`).join("")}</div></section>
  ${UNITS.map(u=>{ const dn=u.lessons.filter(l=>S.done[l.id]).length; return `<section class="card unit" style="--cc:${u.c}">
    <div class="uhead"><div><h3>${esc(u.name)}</h3><p class="muted">${esc(u.sub)}</p></div><span class="ucount">${dn}/${u.lessons.length}</span></div>
    ${u.lessons.map((l,i)=>{ const st=S.done[l.id]||0, isN=nl&&nl.id===l.id; return `<button class="lrow ${st?"done":""} ${isN?"nx":""}" data-act="lesson" data-id="${l.id}"><span class="lnum">${st?"✓":i+1}</span><span class="lt"><b>${esc(l.title)}</b><span>${esc(l.sub)}</span></span>${st?`<span class="lst">${"★".repeat(st)}<i>${"★".repeat(3-st)}</i></span>`:""}</button>`; }).join("")}</section>`; }).join("")}
  <section class="card"><h3>How it works</h3><div class="how">
    <p><b>Lessons</b> walk through one system at a time with diagrams, then quiz you. Tap any part on a diagram to see what it is.</p>
    <p><b>Daily review</b> brings back what you missed until it sticks. No limits: do as many rounds as you like.</p>
    <p>Service intervals here are typical figures. Your owner's manual always wins.</p></div></section>
  <div class="foot"><div id="bk" style="width:100%"></div><div class="row" style="justify-content:center"><button class="btn ghost small" data-act="sound">Sounds ${S.sound?"on":"off"}</button></div><div>Version ${esc(APP_VERSION)}</div></div>`;
  if(window.GT_BK) GT_BK.ui($('bk'),{beforeBackup:save}); }
app.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(!b||b.disabled) return; const a=b.dataset.act; ac();
  if(a==="lesson") return startLesson(LESSONS.find(l=>l.id===b.dataset.id));
  if(a==="review") return startReview();
  if(a==="rolego") return roleList();
  if(a==="role") return startRole(ROLE.find(r=>r.id===b.dataset.id));
  if(a==="diylist") return diyList();
  if(a==="diy") return startDiy(DIY.find(d=>d.id===b.dataset.id));
  if(a==="car") return editCar();
  if(a==="explore") return explore(b.dataset.k);
  if(a==="photo") return photoView(b.dataset.k);
  if(a==="gloss") return glossary();
  if(a==="home"){ home(); return scrollTo(0,0); }
  if(a==="sound"){ S.sound=!S.sound; save(); return home(); } });

/* ---------- offline + updates (shared with the other tabs) ---------- */
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")) navigator.serviceWorker.register("../sw.js").catch(()=>{});
async function checkUpdate(){ if(!navigator.onLine||APP_VERSION==="dev"||!play.hidden) return;
  try{ const r=await fetch("../version.json",{cache:"no-store"}); if(!r.ok) return; const v=(await r.json()).v; if(v&&v!==APP_VERSION) $('updBtn').hidden=false; }catch(e){} }
$('updBtn').onclick=async()=>{ $('updBtn').textContent="Updating…"; try{ const reg=await navigator.serviceWorker?.getRegistration(); await reg?.update(); }catch(e){} location.reload(); };
setTimeout(checkUpdate,1500); document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") checkUpdate(); });
window.CARS={get SES(){ return SES; }, LESSONS, ALLQ, ROLE, DIY, PHOTOS};
home();
