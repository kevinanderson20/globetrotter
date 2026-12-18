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
 const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
 renderer.setClearColor(0x000000,0);
 renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=.95; renderer.localClippingEnabled=true;
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(38,1,Math.max(.3,(M.minDist||4)*.25),Math.max(400,(M.maxDist||400)*2.5));
 camera.position.set(...M.home.p);
 const controls=new THREE.OrbitControls(camera,cv); controls.target.set(...M.home.t); controls.enableDamping=true; controls.dampingFactor=.08; controls.screenSpacePanning=true; controls.minDistance=M.minDist||4; controls.maxDistance=M.maxDist||400;
 /* studio lighting: soft-box reflections from a room environment, a shadow-casting key light, cool rim */
 const pm=new THREE.PMREMGenerator(renderer);
 scene.environment=THREE.RoomEnvironment?pm.fromScene(new THREE.RoomEnvironment(),.04).texture:null;
 // real workshop HDRI (CC0, Poly Haven via pmndrs/assets) replaces the synthetic room once loaded
 if(THREE.RGBELoader) new THREE.RGBELoader().setDataType(THREE.UnsignedByteType).load('vendor/'+(M.hdr||'warehouse')+'.hdr',t=>{ const e=pm.fromEquirectangular(t).texture; scene.environment=e; t.dispose(); });
 const SZ=M.gridSize||200, GY=M.gridY||0, HT=M.home.t;
 scene.add(new THREE.HemisphereLight(0xe8eeff,0x202326,.15));
 const sun=new THREE.DirectionalLight(0xfff6ea,1.8); sun.position.set(HT[0]+SZ*.35,GY+SZ*.9,HT[2]+SZ*.5); sun.target.position.set(HT[0],GY,HT[2]); scene.add(sun,sun.target);
 sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); const sc=sun.shadow.camera, hs=SZ*.42; sc.left=-hs; sc.right=hs; sc.top=hs; sc.bottom=-hs; sc.near=1; sc.far=SZ*3; sun.shadow.bias=-.0004; sun.shadow.normalBias=SZ*.0006; sun.shadow.radius=4;
 const rim=new THREE.DirectionalLight(0xa8c4ff,.6); rim.position.set(HT[0]-SZ*.5,GY+SZ*.3,HT[2]-SZ*.4); scene.add(rim);
 /* procedural surface textures (cast grain, brushed metal, fine grain), drawn once */
 const TX={};
 const mkTex=(kind)=>{ if(TX[kind]) return TX[kind]; const n=256, c=document.createElement('canvas'); c.width=c.height=n; const g=c.getContext('2d'); g.fillStyle='#e0e0e0'; g.fillRect(0,0,n,n);
   if(kind==='brushed'){ for(let k=0;k<1400;k++){ const y=Math.random()*n, a=Math.random()*.22; g.fillStyle=Math.random()<.5?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`; g.fillRect(0,y,n,Math.random()*1.4+.3); } }
   else { const big=kind==='cast'; const img=g.getImageData(0,0,n,n), d=img.data; for(let k=0;k<d.length;k+=4){ const v=224+(Math.random()-.5)*(big?70:36); d[k]=d[k+1]=d[k+2]=v; } g.putImageData(img,0,0);
     if(big){ for(let k=0;k<900;k++){ g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},0)`; const v=Math.random()<.5?40:220; g.fillStyle=`rgba(${v},${v},${v},.18)`; g.beginPath(); g.arc(Math.random()*n,Math.random()*n,Math.random()*3+.5,0,7); g.fill(); } } }
   const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(kind==='brushed'?1:3,kind==='brushed'?1:3); t.anisotropy=4; return TX[kind]=t; };
 /* floor: soft-edged studio floor that catches shadows */
 if(M.grid!==false){ const fc=document.createElement('canvas'); fc.width=fc.height=256; const fg=fc.getContext('2d'), gr=fg.createRadialGradient(128,128,10,128,128,128); gr.addColorStop(0,'#fff'); gr.addColorStop(.55,'#aaa'); gr.addColorStop(1,'#000'); fg.fillStyle=gr; fg.fillRect(0,0,256,256);
   const fl=new THREE.Mesh(new THREE.CircleGeometry(SZ*.75,64),new THREE.MeshStandardMaterial({color:0x07080a,roughness:1,metalness:0,envMapIntensity:.1,alphaMap:new THREE.CanvasTexture(fc),transparent:true,depthWrite:false}));
   fl.rotation.x=-Math.PI/2; fl.position.set(HT[0],GY-.02,HT[2]); fl.receiveShadow=true; fl.renderOrder=-2; scene.add(fl);
   const sh=new THREE.Mesh(new THREE.CircleGeometry(SZ*.75,64),new THREE.ShadowMaterial({opacity:.55,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.set(HT[0],GY,HT[2]); sh.receiveShadow=true; sh.renderOrder=-1; scene.add(sh); }

 const MD={
  alu:{color:0x868b90,metalness:.85,roughness:.52,tex:'cast',bump:.35}, iron:{color:0x55585b,metalness:.6,roughness:.7,tex:'cast',bump:.7}, steel:{color:0xc9cdd1,metalness:1,roughness:.26,tex:'brushed',bump:.08},
  dark:{color:0x4c5157,metalness:.7,roughness:.5,tex:'cast',bump:.4}, black:{color:0x1e2124,metalness:.3,roughness:.55,tex:'fine',bump:.15}, rubber:{color:0x141618,metalness:0,roughness:.9,tex:'fine',bump:.3},
  paint:{color:0x5c0b10,metalness:.55,roughness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.8}, red:{color:0xb0201f,metalness:.25,roughness:.4,clearcoat:.6,clearcoatRoughness:.2}, blue:{color:0x2f6fb5,metalness:.4,roughness:.4},
  yellow:{color:0xd6a11c,metalness:.25,roughness:.45}, green:{color:0x2e8b57,metalness:.3,roughness:.5}, copper:{color:0xc47a45,metalness:1,roughness:.3,tex:'brushed',bump:.05},
  brass:{color:0xcfae62,metalness:1,roughness:.28}, plastic:{color:0x26292d,metalness:0,roughness:.6,tex:'fine',bump:.12}, white:{color:0xeeeeee,metalness:0,roughness:.35},
  glass:{color:0x9fb7c9,metalness:.1,roughness:.05,transparent:true,opacity:.22}, fluid:{color:0xd8b04a,metalness:.1,roughness:.2,transparent:true,opacity:.55},
  coolant:{color:0xe0508a,metalness:.1,roughness:.2,transparent:true,opacity:.55}, pad:{color:0x4b3f35,metalness:.15,roughness:.95,tex:'cast',bump:.8}, frame:{color:0x1f2225,metalness:.55,roughness:.55,tex:'cast',bump:.3},
  body:{color:0x8fa4b8,metalness:.3,roughness:.4,transparent:true,opacity:.14}, spring:{color:0x3d6fa6,metalness:.6,roughness:.35,clearcoat:.5}, chrome:{color:0xe8ecef,metalness:1,roughness:.1}, rust:{color:0x3a2a20,metalness:.35,roughness:.85,tex:'cast',bump:.9}, wrinkle:{color:0x0b0c0d,metalness:.2,roughness:.7,tex:'cast',bump:1.2},
  ceramic:{color:0xf1efe8,metalness:0,roughness:.25}, cerdark:{color:0x3a3d40,metalness:.2,roughness:.6}};
 const SHELL=new Set(M.shells||[]);
 const parts=[];
 function add(par,geo,mk,part,idx=-1,opt={}){ const d0=typeof mk==="string"?MD[mk]:mk, {tex,bump,...d}=d0; const mat=d.clearcoat?new THREE.MeshPhysicalMaterial({...d}):new THREE.MeshStandardMaterial({...d}); if(SHELL.has(part)||opt.double) mat.side=THREE.DoubleSide;
   if(tex){ const t=mkTex(tex); mat.bumpMap=t; mat.bumpScale=(bump||.2)*.02; mat.roughnessMap=t; }
   mat.color.convertSRGBToLinear(); if(mat.emissive) mat.emissive.convertSRGBToLinear(); if(mat.sheenColor) mat.sheenColor.convertSRGBToLinear(); mat.envMapIntensity=d.envMapIntensity!==undefined?d.envMapIntensity:((d.metalness||0)>.5?.45:.14); const m=new THREE.Mesh(geo,mat); m.castShadow=!mat.transparent&&!SHELL.has(part); m.receiveShadow=true; m.userData={part,idx,op:mat.opacity,tr:!!mat.transparent,glow:0}; par.add(m); if(part) parts.push(m); return m; }
 const grp=(par=scene)=>{ const g=new THREE.Group(); par.add(g); return g; };
 const cylX=(r,len,seg=48,r2=r)=>{ const g=new THREE.CylinderGeometry(r2,r,len,seg); g.rotateZ(Math.PI/2); return g; };
 const cylY=(r,len,seg=48,r2=r)=>new THREE.CylinderGeometry(r2,r,len,seg);
 const cylZ=(r,len,seg=48,r2=r)=>{ const g=new THREE.CylinderGeometry(r2,r,len,seg); g.rotateX(Math.PI/2); return g; };
 const box=(w,h,d,r)=>{ const mn=Math.min(w,h,d); r=Math.min(r===undefined?mn*.14:r,mn*.45); return r>0&&THREE.RoundedBoxGeometry?new THREE.RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d); };
 // lathe from a [radius, height] profile, around Y
 const lathe=(pr,seg=48)=>new THREE.LatheGeometry(pr.map(([r,y])=>new THREE.Vector2(Math.max(r,0.0001),y)),seg);
 // chamfered cylinder along Y
 const cylC=(r,len,ch,seg=48)=>{ ch=ch===undefined?Math.min(r,len)*.12:ch; return lathe([[0,-len/2],[r-ch,-len/2],[r,-len/2+ch],[r,len/2-ch],[r-ch,len/2],[0,len/2]],seg); };
 // hex bolt head (+ washer) along Y
 const boltG=(s=1)=>{ const g=new THREE.CylinderGeometry(s,s,s*.7,6); g.translate(0,s*.35,0); return g; };
 // coil spring along Y, centred
 const helixG=(r,len,turns,wire)=>{ class H extends THREE.Curve{ getPoint(t,o=new THREE.Vector3()){ const a=t*Math.PI*2*turns; return o.set(r*Math.cos(a),(t-.5)*len,r*Math.sin(a)); } } return new THREE.TubeGeometry(new H(),Math.round(turns*28),wire,8,false); };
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
 const K={THREE,scene,camera,controls,renderer,V3,D,MD,add,grp,cylX,cylY,cylZ,box,lathe,cylC,boltG,helixG,mkTex,sun,shp,hole,exX,exZ,gearShape,tube,torus,Flow,state:{},parts,sel:null,hl:[],iso:null,xray:!!M.xrayDefault,refresh:null,select:null,fly:null,$,warn:null};

 /* ---------- view: solid / x-ray ---------- */
 const match=(u,s)=>s&&u.part===s.part&&(s.idx<0||u.idx===s.idx);
 function refresh(){ for(const m of parts){ const u=m.userData, mt=m.material, out=K.iso&&!K.iso.has(u.part); let op=u.op, tr=u.tr;
     if(out){ op=.05; tr=true; } else if(SHELL.has(u.part)&&K.xray){ op=.12; tr=true; }
     if(mt.transparent!==tr) mt.needsUpdate=true; mt.opacity=op; mt.transparent=tr; mt.depthWrite=!tr; m.castShadow=!tr&&!SHELL.has(u.part);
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
 /* post-processing: screen-space ambient occlusion (soft contact darkening in crevices), then sRGB, then FXAA */
 let composer=null, ssao=null, fxaa=null;
 if(THREE.EffectComposer&&THREE.SSAOPass&&M.ao!==false&&!/noao/.test(location.search)){ try{
   composer=new THREE.EffectComposer(renderer); ssao=new THREE.SSAOPass(scene,camera,16,16); ssao.kernelRadius=M.aoRadius||9; ssao.minDistance=M.aoMin||.0002; ssao.maxDistance=M.aoMax||.03; composer.addPass(ssao); if(/ao=1/.test(location.search)) ssao.output=THREE.SSAOPass.OUTPUT.SSAO;
   composer.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader)); fxaa=new THREE.ShaderPass(THREE.FXAAShader); composer.addPass(fxaa);
   const ro=ssao.renderOverride.bind(ssao); ssao.renderOverride=(r,om,rt,cc,ca)=>{ const hid=[]; scene.traverse(o=>{ if((o.isMesh||o.isPoints)&&o.visible&&o.material&&(o.material.transparent||o.isInstancedMesh&&o.material.isMeshBasicMaterial)){ o.visible=false; hid.push(o); } }); ro(r,om,rt,cc,ca); hid.forEach(o=>o.visible=true); };
 }catch(e){ composer=null; } }
 K.composer=composer;
 const resize=()=>{ const w=stage.clientWidth, h=stage.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
   if(composer){ const pr=renderer.getPixelRatio(); composer.setPixelRatio(pr); composer.setSize(w,h); fxaa.material.uniforms.resolution.value.set(1/(w*pr),1/(h*pr)); } };
 new ResizeObserver(resize).observe(stage);
 let last=performance.now();
 function frame(now){ const dt=Math.min(.05,(now-last)/1000); last=now;
   if(tw){ const k=Math.min(1,(now-tw.s)/tw.d), e=k<.5?4*k*k*k:1-(-2*k+2)**3/2; camera.position.lerpVectors(tw.p0,tw.p1,e); controls.target.lerpVectors(tw.t0,tw.t1,e); if(k>=1) tw=null; }
   const pulse=.22+.16*Math.sin(now/260); for(const m of parts) if(m.userData.glow===2&&!m.userData.ownEmissive) m.material.emissiveIntensity=pulse;
   M.update(K,K.playing?dt*K.speed:0,dt);
   if(M.hud) $('hud').innerHTML=M.hud(K);
   controls.update(); if(composer) composer.render(); else renderer.render(scene,camera); if(K.sel) updateLive(); doHover(); requestAnimationFrame(frame); }
 goStep(0,true); $('load').remove(); resize(); requestAnimationFrame(frame);
 addEventListener('keydown',e=>{ if(e.target.closest('input,select')) return; if(e.key===' '){ e.preventDefault(); K.playing=!K.playing; setPlay(); } else if(e.key===']') goStep(step+1); else if(e.key==='[') goStep(step-1); else if(e.key==='Escape') select(null); });
 window.RIGK=K; return K; }
return {start,D};
})();
