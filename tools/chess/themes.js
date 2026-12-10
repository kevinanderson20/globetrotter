/* Theme tagger, shared by the puzzle builder (Node) and the app (browser).
   tagLine(fen, line) labels a forcing line for the side to move: line[0] is that side's move, then replies
   alternate. Used to label puzzles and to name what went wrong in your games ("you allowed a fork"). */
(function(root){
const THEMES=[
 ["mate1","Mate in 1","Find the checkmate in one move."],
 ["mate2","Mate in 2","Two moves to checkmate. The first is usually a check."],
 ["mate3","Mate in 3+","Longer mating attacks. Keep checking."],
 ["backRank","Back-rank mate","The king is stuck behind its own pawns."],
 ["smother","Smothered mate","A knight mates a king boxed in by its own pieces."],
 ["hanging","Free pieces","Something is left undefended. Take it."],
 ["fork","Forks","One piece attacks two things at once."],
 ["pin","Pins","A piece can't move without exposing something bigger."],
 ["skewer","Skewers","Attack the big piece; win the one behind it."],
 ["discovered","Discovered attacks","Move one piece to unleash another."],
 ["doubleCheck","Double check","Check from two pieces. Only the king can move."],
 ["defender","Remove the defender","Take the piece that guards the target."],
 ["promotion","Promotion","Push the pawn and make a queen."],
 ["sacrifice","Sacrifices","Give something up to win more."],
 ["endgame","Endgames","Few pieces left. Precision wins."]];
const VAL={p:1,n:3,b:3,r:5,q:9,k:100};
const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});
const other=c=>c==="w"?"b":"w";
const SQ=[]; for(const r of "87654321") for(const f of "abcdefgh") SQ.push(f+r);
const fr=s=>[s.charCodeAt(0)-97,+s[1]-1], sq=(f,r)=>f>=0&&f<8&&r>=0&&r<8?String.fromCharCode(97+f)+(r+1):null;
const pieces=(c,col)=>SQ.map(s=>({s,p:c.get(s)})).filter(x=>x.p&&(!col||x.p.color===col));
const kingSq=(c,col)=>pieces(c,col).find(x=>x.p.type==="k").s;
// squares a piece on s attacks (pseudo-legal, ignores pins)
function attacksFrom(c,s){ const p=c.get(s); if(!p) return []; const [f,r]=fr(s), out=[];
  const ray=(df,dr)=>{ for(let i=1;i<8;i++){ const t=sq(f+df*i,r+dr*i); if(!t) break; out.push(t); if(c.get(t)) break; } };
  if(p.type==="p"){ const d=p.color==="w"?1:-1; [sq(f-1,r+d),sq(f+1,r+d)].forEach(t=>t&&out.push(t)); }
  else if(p.type==="n") [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].forEach(([a,b])=>{ const t=sq(f+a,r+b); t&&out.push(t); });
  else if(p.type==="k") [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].forEach(([a,b])=>{ const t=sq(f+a,r+b); t&&out.push(t); });
  else { if(p.type!=="b") [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>ray(...d)); if(p.type!=="r") [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(d=>ray(...d)); }
  return out; }
const attackers=(c,s,col)=>pieces(c,col).filter(x=>attacksFrom(c,x.s).includes(s)).map(x=>x.s);
// pieces of color col that are attacked and not defended (kings excluded)
const hangingOf=(c,col)=>pieces(c,col).filter(x=>x.p.type!=="k"&&attackers(c,x.s,other(col)).length&&!attackers(c,x.s,col).length).map(x=>x.s);
const material=(c,col)=>pieces(c).reduce((t,x)=>t+(x.p.type==="k"?0:(x.p.color===col?1:-1)*VAL[x.p.type]),0);
function tagLine(fen,line){ const T=new Set(); let c; try{ c=new Chess(fen); }catch(e){ return []; } const me=c.turn(), opp=other(me);
  const start=material(c,me); let minMat=start; const caps=[]; const pos=[c.fen()];
  const heavy=pieces(c).filter(x=>"qrbn".includes(x.p.type)).length; if(heavy<=4) T.add("endgame");
  for(let i=0;i<line.length;i++){ const before=new Chess(c.fen()); let m; try{ m=c.move(mv(line[i])); }catch(e){ break; } pos.push(c.fen());
    if(m.color!==me){ minMat=Math.min(minMat,material(c,me)); continue; }
    if(m.promotion) T.add("promotion");
    if(m.captured) caps.push({i,to:m.to,type:m.captured});
    // a capture of an undefended piece on the first move
    if(i===0&&m.captured&&m.captured!=="p"&&!attackers(before,m.to,opp).length) T.add("hanging");
    if(i===0&&m.captured&&VAL[m.captured]>VAL[m.piece]+1) T.add("hanging");
    if(c.inCheck()&&attackers(c,kingSq(c,opp),me).length>=2) T.add("doubleCheck");
    // fork: the moved piece now hits two valuable targets
    const hits=attacksFrom(c,m.to).map(s=>({s,p:c.get(s)})).filter(x=>x.p&&x.p.color===opp&&(x.p.type==="k"||VAL[x.p.type]>VAL[m.piece]||!attackers(c,x.s,opp).length)&&x.p.type!=="p");
    if(hits.length>=2&&!c.isCheckmate()&&!(m.captured&&i===line.length-1)){ const later=line.slice(i+1).some((u,j)=>j%2===1&&hits.some(h=>h.s===u.slice(2,4))); if(later) T.add("fork"); }
    // discovered attack: a piece behind the mover now hits the king or a bigger piece
    pieces(c,me).filter(x=>"qrb".includes(x.p.type)&&x.s!==m.to).forEach(x=>{ const was=attacksFrom(before,x.s), now=attacksFrom(c,x.s);
      now.filter(s=>!was.includes(s)).forEach(s=>{ const p=c.get(s); if(p&&p.color===opp&&(p.type==="k"||VAL[p.type]>=5)) T.add("discovered"); }); });
    // pins and skewers along the new piece's lines
    if("qrb".includes(m.piece)){ const [f,r]=fr(m.to); const dirs=[]; if(m.piece!=="b") dirs.push([1,0],[-1,0],[0,1],[0,-1]); if(m.piece!=="r") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
      for(const [df,dr] of dirs){ let a=null; for(let k=1;k<8;k++){ const t=sq(f+df*k,r+dr*k); if(!t) break; const p=c.get(t); if(!p) continue; if(!a){ if(p.color!==opp) break; a={s:t,p}; continue; }
          if(p.color===opp){ const later=line.slice(i+1).filter((u,j)=>j%2===1).map(u=>u.slice(2,4));
            const slides=(df===0||dr===0)?"rq":"bq";
            if(VAL[a.p.type]<VAL[p.type]&&a.p.type!=="p"&&!slides.includes(a.p.type)&&later.includes(a.s)) T.add("pin");
            if(VAL[a.p.type]>VAL[p.type]&&later.includes(t)) T.add("skewer"); }
          break; } } }
    if(c.isCheckmate()){ const n=Math.ceil((i+1)/2); T.add(n===1?"mate1":n===2?"mate2":"mate3");
      const k=kingSq(c,opp), [kf,kr]=fr(k);
      if(m.piece==="n"){ const box=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].map(([a,b])=>sq(kf+a,kr+b)).filter(Boolean); if(box.every(s=>{ const p=c.get(s); return p&&p.color===opp; })) T.add("smother"); }
      if("rq".includes(m.piece)&&m.to[1]===k[1]&&(k[1]==="1"||k[1]==="8")&&Math.abs(fr(m.to)[0]-kf)>=2){ const fwd=opp==="w"?1:-1;
        const wall=[-1,0,1].map(a=>sq(kf+a,kr+fwd)).filter(Boolean).filter(s=>{ const p=c.get(s); return p&&p.color===opp; }).length; if(wall>=2) T.add("backRank"); } } }
  // removing the defender: a capture, then the next capture takes something the first victim guarded
  for(let j=0;j+1<caps.length;j++){ const a=caps[j], b=caps[j+1]; const c0=new Chess(pos[a.i]); if(attacksFrom(c0,a.to).includes(b.to)&&a.type!=="p") T.add("defender"); }
  const endC=new Chess(pos[pos.length-1]); const endMat=material(endC,me);
  if(minMat<=start-2&&(endC.isCheckmate()||endMat>=start)) T.add("sacrifice");
  const first=new Chess(fen); try{ const m=first.move(mv(line[0])); if(!m.captured&&attackers(first,m.to,opp).length&&!attackers(first,m.to,me).length&&m.piece!=="p"&&!first.isCheckmate()&&!first.inCheck()) T.add("sacrifice"); }catch(e){}
  return [...T]; }
const API={THEMES,tagLine,hangingOf,attackers,attacksFrom,material};
if(typeof module!=="undefined"&&module.exports) module.exports=API; else root.TH=API;
})(this);
