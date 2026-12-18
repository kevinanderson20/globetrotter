/* RIG: shared 3D framework for the Cars tab's system animations.
   A module calls RIG.start({home, info, shells, steps, build(K), update(K,dt), live(K,sel), hud(K), dock, bindDock(K), links}).
   Parts are meshes tagged with a part key (and optional index). Tap a part to inspect it; steps fly the camera and highlight. */
const RIG=(()=>{
const $=id=>document.getElementById(id);
const D=Math.PI/180;
function start(M){
 if(!window.THREE||!THREE.OrbitControls){ $('load').textContent='The 3D view could not load. Reopen the app while online once.'; return; }
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const stage=$('stage'), cv=$('cv');
 const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; renderer.localClippingEnabled=true;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(38,1,0.3,1500);
 camera.position.set(...M.home.p);
 const controls=new THREE.OrbitControls(camera,cv); controls.target.set(...M.home.t); controls.enableDamping=true; controls.dampingFactor=.08; controls.screenSpacePanning=true; controls.minDistance=M.minDist||4; controls.maxDistance=M.maxDist||400;
 { const env=new THREE.Scene(), bm=new THREE.MeshBasicMaterial({color:0x2a2e33,side:THREE.BackSide}); env.add(new THREE.Mesh(new THREE.BoxGeometry(60,30,60),bm));
   const lite=(c,x,y,z,w,h,d)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c})); m.position.set(x,y,z); env.add(m); };
   lite(0xffffff,0,14.5,0,30,.5,16); lite(0xd8e4ff,-29.5,5,0,.5,10,30); lite(0xfff0dc,29.5,3,-10,.5,8,16); lite(0x7f8a96,0,-14.5,0,60,.5,60);
   const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(env,.03).texture; }
 scene.add(new THREE.HemisphereLight(0xdfe8ff,0x1a1d20,.4));
 const sun=new THREE.DirectionalLight(0xffffff,1.25); sun.position.set(30,70,45); scene.add(sun);
 const rim=new THREE.DirectionalLight(0x9ab8ff,.55); rim.position.set(-50,20,-40); scene.add(rim);
 if(M.grid!==false){ const g=new THREE.GridHelper(M.gridSize||200,40,0x2c3238,0x1d2125); g.position.y=M.gridY||0; scene.add(g); }

 const MD={
  alu:{color:0xb9c0c6,metalness:.55,roughness:.45}, iron:{color:0x8d9399,metalness:.6,roughness:.55}, steel:{color:0xaab2b9,metalness:.95,roughness:.28},
  dark:{color:0x5a6168,metalness:.85,roughness:.4}, black:{color:0x24272b,metalness:.4,roughness:.6}, rubber:{color:0x15171a,metalness:0,roughness:.85},
  paint:{color:0x7d1d22,metalness:.4,roughness:.4}, red:{color:0xb3262c,metalness:.3,roughness:.45}, blue:{color:0x2f6fb5,metalness:.4,roughness:.4},
  yellow:{color:0xd9a520,metalness:.3,roughness:.5}, green:{color:0x2e8b57,metalness:.3,roughness:.5}, copper:{color:0xb8733a,metalness:.9,roughness:.35},
  brass:{color:0xc9a55a,metalness:.9,roughness:.3}, plastic:{color:0x2d3135,metalness:.1,roughness:.55}, white:{color:0xf2f2f2,metalness:0,roughness:.5},
  glass:{color:0x9fb7c9,metalness:.1,roughness:.1,transparent:true,opacity:.25}, fluid:{color:0xd8b04a,metalness:.1,roughness:.2,transparent:true,opacity:.55},
  coolant:{color:0x2fd06a,metalness:.1,roughness:.2,transparent:true,opacity:.5}, pad:{color:0x5b4a3a,metalness:.2,roughness:.9}, frame:{color:0x2c2f33,metalness:.6,roughness:.5},
  body:{color:0x8fa4b8,metalness:.3,roughness:.4,transparent:true,opacity:.14}, spring:{color:0x4a7fb0,metalness:.6,roughness:.35}, chrome:{color:0xdde3e8,metalness:1,roughness:.15}};
 const SHELL=new Set(M.shells||[]);
 const parts=[];
 function add(par,geo,mk,part,idx=-1,opt={}){ const d=typeof mk==="string"?MD[mk]:mk; const mat=new THREE.MeshStandardMaterial({...d}); if(SHELL.has(part)||opt.double) mat.side=THREE.DoubleSide;
   const m=new THREE.Mesh(geo,mat); m.userData={part,idx,op:mat.opacity,tr:!!mat.transparent,glow:0}; par.add(m); if(part) parts.push(m); return m; }
 const grp=(par=scene)=>{ const g=new THREE.Group(); par.add(g); return g; };
 const cylX=(r,len,seg=36,r2=r)=>{ const g=new THREE.CylinderGeometry(r2,r,len,seg); g.rotateZ(Math.PI/2); return g; };
 const cylY=(r,len,seg=36,r2=r)=>new THREE.CylinderGeometry(r2,r,len,seg);
 const cylZ=(r,len,seg=36,r2=r)=>{ const g=new THREE.CylinderGeometry(r2,r,len,seg); g.rotateX(Math.PI/2); return g; };
 const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 const shp=pts=>{ const s=new THREE.Shape(); pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b)); return s; };
 const hole=(x,y,r)=>{ const p=new THREE.Path(); p.absarc(x,y,r,0,Math.PI*2,true); return p; };
 // extrude a shape along X (shape in the YZ plane, as y=up, x=z)
 const exX=(s,depth,cs=24)=>{ const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:cs}); g.translate(0,0,-depth/2); g.rotateY(-Math.PI/2); return g; };
 const exZ=(s,depth,cs=24)=>{ const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:cs}); g.translate(0,0,-depth/2); return g; };
 const gearShape=(rr,rt,n,hr)=>{ const s=new THREE.Shape(), st=2*Math.PI/n; for(let k=0;k<n;k++){ [[0,rr],[.18,rt],[.5,rt],[.68,rr]].forEach(([f,r],j)=>{ const a=(k+f)*st, x=r*Math.cos(a), y=r*Math.sin(a); k||j?s.lineTo(x,y):s.moveTo(x,y); }); } if(hr) s.holes.push(hole(0,0,hr)); return s; };
 const tube=(pts,r,seg=80,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),closed),seg,r,12,closed);
 const torus=(R,r,arc=Math.PI*2)=>new THREE.TorusGeometry(R,r,12,48,arc);
 const dummy=new THREE.Object3D();
 class Flow{ constructor(pts,n,color,size,par=scene,closed=false){ const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),closed); this.len=c.getLength(); this.lut=c.getSpacedPoints(240); this.u=Array.from({length:n},(_,k)=>k/n+Math.random()*.3/n);
     this.mat=new THREE.MeshBasicMaterial({color,toneMapped:false,transparent:true,opacity:1}); this.im=new THREE.InstancedMesh(new THREE.SphereGeometry(size,8,6),this.mat,n); par.add(this.im); this.place(); }
   step(dist){ const du=dist/this.len; for(let k=0;k<this.u.length;k++) this.u[k]=((this.u[k]+du)%1+1)%1; this.place(); }
   place(){ const l=this.lut, N=l.length-1; this.u.forEach((u,k)=>{ const f=u*N, a=Math.floor(f), b=Math.min(a+1,N); dummy.position.lerpVectors(l[a],l[b],f-a); dummy.scale.setScalar(1); dummy.updateMatrix(); this.im.setMatrixAt(k,dummy.matrix); }); this.im.instanceMatrix.needsUpdate=true; }
   color(c){ this.mat.color.set(c); } }
 const K={THREE,scene,camera,controls,renderer,V3,D,MD,add,grp,cylX,cylY,cylZ,box,shp,hole,exX,exZ,gearShape,tube,torus,Flow,state:{},parts,sel:null,hl:[],iso:null,xray:!!M.xrayDefault,refresh:null,select:null,fly:null,$,warn:null};

 /* ---------- view: solid / x-ray ---------- */
 const match=(u,s)=>s&&u.part===s.part&&(s.idx<0||u.idx===s.idx);
 function refresh(){ for(const m of parts){ const u=m.userData, mt=m.material, out=K.iso&&!K.iso.has(u.part); let op=u.op, tr=u.tr;
     if(out){ op=.05; tr=true; } else if(SHELL.has(u.part)&&K.xray){ op=.12; tr=true; }
     if(mt.transparent!==tr) mt.needsUpdate=true; mt.opacity=op; mt.transparent=tr; mt.depthWrite=!tr;
     const s=match(u,K.sel), h=K.hl.some(x=>match(u,x)); u.glow=s?1:h?2:0; if(!u.ownEmissive){ mt.emissive.setHex(u.glow?0xffa31a:0); mt.emissiveIntensity=s?.6:.4; } }
   document.querySelectorAll('#vmode button').forEach(b=>b.classList.toggle('on',(b.dataset.m==='xray')===K.xray)); }
 K.refresh=refresh;
 if(M.shells&&M.shells.length){ $('stage').insertAdjacentHTML('beforeend',`<div class="vtog" id="vmode"><button data-m="solid">Solid</button><button data-m="xray">X-ray</button></div>`);
   document.querySelectorAll('#vmode button').forEach(b=>b.onclick=()=>{ K.xray=b.dataset.m==='xray'; refresh(); }); }

 /* ---------- inspector ---------- */
 function showPart(){ const s=K.sel;
   if(!s){ $('pname').textContent='Tap a part'; $('psys').textContent=M.pickHint||'Tap anything in the 3D view'; $('pdesc').innerHTML=`<p class="empty">${M.intro||'Each part shows what it does, how it works and live numbers while it runs.'}</p>`; $('pfacts').innerHTML=''; $('plive').innerHTML=''; $('popen').hidden=true; return; }
   const I=M.info[s.part]||{n:s.part,s:'',d:'',f:[]};
   $('pname').textContent=I.n; $('psys').textContent=I.s||''; $('pdesc').innerHTML=''; const p=document.createElement('p'); p.textContent=I.d; $('pdesc').appendChild(p);
   $('pfacts').innerHTML=(I.f||[]).map(()=>'<li></li>').join(''); [...$('pfacts').children].forEach((li,k)=>li.textContent=I.f[k]);
   const link=M.links&&M.links[s.part]; $('popen').hidden=!link; if(link){ $('popen').textContent=`Open the ${link[1]} animation ›`; $('popen').onclick=()=>{ location.href=link[0]; }; }
   updateLive(true); }
 let lastLive=0;
 function updateLive(force){ const now=performance.now(); if(!force&&now-lastLive<150) return; lastLive=now; const r=M.live?M.live(K,K.sel)||[]:[];
   $('plive').innerHTML=r.map(()=>'<tr><td></td><td></td></tr>').join(''); [...$('plive').rows].forEach((tr,k)=>{ tr.cells[0].textContent=r[k][0]; tr.cells[1].textContent=r[k][1]; }); }
 function select(s){ K.sel=s; refresh(); showPart(); }
 K.select=select;

 /* ---------- picking ---------- */
 const ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), tip=$('tip');
 function pick(cx,cy){ const r=cv.getBoundingClientRect(); ndc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1); ray.setFromCamera(ndc,camera);
   const vis=parts.filter(m=>m.visible&&isVisible(m)&&!(K.iso&&!K.iso.has(m.userData.part))&&!m.userData.nopick);
   const hits=ray.intersectObjects(vis,false); let best=null, br=9;
   for(const h of hits){ const u=h.object.userData, rank=SHELL.has(u.part)&&K.xray?2:u.tr&&u.op<.5?1:0; if(rank<br){ br=rank; best=h; } if(rank===0) break; }
   return best&&best.object.userData; }
 const isVisible=o=>{ for(let p=o;p;p=p.parent) if(!p.visible) return false; return true; };
 let down=null, hoverQ=null;
 cv.addEventListener('pointerdown',e=>{ down={x:e.clientX,y:e.clientY}; });
 cv.addEventListener('pointerup',e=>{ if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7){ const u=pick(e.clientX,e.clientY); select(u?{part:u.part,idx:u.idx}:null); if(u&&innerWidth<1000) setTimeout(()=>$('insp').scrollIntoView({behavior:'smooth',block:'start'}),60); } down=null; });
 cv.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse'||e.buttons) return; hoverQ=[e.clientX,e.clientY]; });
 cv.addEventListener('pointerleave',()=>{ tip.style.display='none'; hoverQ=null; });
 function doHover(){ if(!hoverQ) return; const [x,y]=hoverQ; hoverQ=null; const u=pick(x,y), r=stage.getBoundingClientRect(); if(!u){ tip.style.display='none'; cv.style.cursor=''; return; }
   const I=M.info[u.part]; tip.textContent=I?I.n:u.part; tip.style.display='block'; tip.style.left=Math.min(x-r.left+14,r.width-tip.offsetWidth-6)+'px'; tip.style.top=(y-r.top+16)+'px'; cv.style.cursor='pointer'; }

 /* ---------- camera ---------- */
 let tw=null;
 const fly=(p,t,dur=1000)=>{ tw={p0:camera.position.clone(),t0:controls.target.clone(),p1:V3(...p),t1:V3(...t),s:performance.now(),d:dur}; };
 K.fly=fly; controls.addEventListener('start',()=>{ tw=null; });

 /* ---------- walkthrough ---------- */
 let step=0;
 const stepsEl=$('steps');
 stepsEl.innerHTML=M.steps.map((s,k)=>`<li><button data-k="${k}"></button><div class="body"></div></li>`).join('');
 [...stepsEl.children].forEach((li,k)=>{ li.firstChild.textContent=(k+1)+'. '+M.steps[k].t; M.steps[k].body.forEach(t=>{ const p=document.createElement('p'); p.textContent=t; li.lastChild.appendChild(p); }); const lk=M.steps[k].link; if(lk){ const b=document.createElement('button'); b.className='btn big'; b.textContent=`Open the ${lk[1]} animation ›`; b.onclick=()=>{ location.href=lk[0]; }; li.lastChild.appendChild(b); } });
 stepsEl.addEventListener('click',e=>{ const b=e.target.closest('button[data-k]'); if(b){ goStep(+b.dataset.k); if(innerWidth<1000) stage.scrollIntoView({behavior:'smooth',block:'start'}); } });
 function goStep(k,quiet){ step=Math.max(0,Math.min(M.steps.length-1,k)); const s=M.steps[step];
   [...stepsEl.children].forEach((li,j)=>li.classList.toggle('cur',j===step));
   K.hl=(s.hl||[]).map(h=>{ const [p,i]=h.split(':'); return {part:p,idx:i===undefined?-1:+i}; }); K.iso=s.iso?new Set(s.iso):null;
   if(s.xray!==undefined) K.xray=s.xray; if(s.set) s.set(K);
   K.sel=s.select||null; if(s.cam){ if(quiet){ camera.position.set(...s.cam); controls.target.set(...s.tgt); } else fly(s.cam,s.tgt); }
   refresh(); showPart(); if(M.onStep) M.onStep(K,s); }
 const toStage=()=>{ if(innerWidth<1000) stage.scrollIntoView({behavior:'smooth',block:'start'}); };
 $('prev').onclick=()=>{ goStep(step-1); toStage(); }; $('next').onclick=()=>{ goStep(step+1); toStage(); };
 $('free').onclick=()=>{ K.hl=[]; K.iso=null; [...stepsEl.children].forEach(li=>li.classList.remove('cur')); refresh(); fly(M.home.p,M.home.t); };

 /* ---------- playback ---------- */
 K.playing=!matchMedia('(prefers-reduced-motion: reduce)').matches; K.speed=1;
 const setPlay=()=>{ $('play').textContent=K.playing?'❚❚':'▶'; }; setPlay();
 $('play').onclick=()=>{ K.playing=!K.playing; setPlay(); };
 $('slow').onchange=e=>{ K.speed=+e.target.value; };
 if(M.dock) $('mdock').innerHTML=M.dock;

 M.build(K);
 if(M.bindDock) M.bindDock(K);
 const resize=()=>{ const w=stage.clientWidth, h=stage.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); };
 new ResizeObserver(resize).observe(stage);
 let last=performance.now();
 function frame(now){ const dt=Math.min(.05,(now-last)/1000); last=now;
   if(tw){ const k=Math.min(1,(now-tw.s)/tw.d), e=k<.5?4*k*k*k:1-(-2*k+2)**3/2; camera.position.lerpVectors(tw.p0,tw.p1,e); controls.target.lerpVectors(tw.t0,tw.t1,e); if(k>=1) tw=null; }
   const pulse=.22+.16*Math.sin(now/260); for(const m of parts) if(m.userData.glow===2&&!m.userData.ownEmissive) m.material.emissiveIntensity=pulse;
   M.update(K,K.playing?dt*K.speed:0,dt);
   if(M.hud) $('hud').innerHTML=M.hud(K);
   controls.update(); renderer.render(scene,camera); if(K.sel) updateLive(); doHover(); requestAnimationFrame(frame); }
 goStep(0,true); $('load').remove(); resize(); requestAnimationFrame(frame);
 addEventListener('keydown',e=>{ if(e.target.closest('input,select')) return; if(e.key===' '){ e.preventDefault(); K.playing=!K.playing; setPlay(); } else if(e.key===']') goStep(step+1); else if(e.key==='[') goStep(step-1); else if(e.key==='Escape') select(null); });
 return K; }
return {start,D};
})();
