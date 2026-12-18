/* PARTS: detailed shared models for the Cars 3D modules (wheel and tire, V8 exterior, pickup body).
   Each builder takes the RIG kit K, a parent group and options, and returns the groups a module needs to animate. */
const PARTS=(()=>{
const D=Math.PI/180;
const ALLOY={color:0xb7bcc1,metalness:.9,roughness:.32,envMapIntensity:.55};
const TINT={color:0x0a0d10,metalness:.1,roughness:.03,envMapIntensity:1.1,clearcoat:1,clearcoatRoughness:.02};

/* Wheel: axle along X, centred at the origin. out = +1 if the face looks toward +X. */
function wheel(K,par,o){ const {THREE,add,grp,lathe}=K; const R=o.R, W=o.W, rr=o.rim||R*.62, out=o.out||1, part=o.part||'tire', idx=o.idx===undefined?-1:o.idx, rimPart=o.rimPart||part;
 const g=grp(par), spin=grp(g);
 const rot=geo=>{ geo.rotateZ(Math.PI/2); return geo; };
 const Rb=R*.982, sw=R-rr;
 // tire carcass: bead, bulging sidewall, shoulder, tread base
 add(spin,rot(lathe([[rr*1.01,-W*.40],[rr+sw*.18,-W*.47],[rr+sw*.55,-W*.515],[Rb-sw*.1,-W*.5],[Rb-sw*.02,-W*.46],[Rb,-W*.42],[Rb,W*.42],[Rb-sw*.02,W*.46],[Rb-sw*.1,W*.5],[rr+sw*.55,W*.515],[rr+sw*.18,W*.47],[rr*1.01,W*.40]],96)),'rubber',part,idx,{double:true});
 // sidewall lettering band (subtle raised ring) on the outer face
 add(spin,rot(new THREE.TorusGeometry(rr+sw*.5,sw*.03,6,96).rotateX(Math.PI/2).translate(0,out*W*.505,0)),'rubber',part,idx);
 // tread blocks: two staggered centre rows and angled shoulder lugs
 const N=Math.max(32,Math.round(R*1.8)), dep=Math.max(.18,R*.022), blocks=[];
 const bl=(2*Math.PI*R/N)*.62;
 for(let k=0;k<N;k++){ const a=k/N*Math.PI*2;
  blocks.push([a,-W*.16,W*.24,bl,0]); blocks.push([a+Math.PI/N,W*.16,W*.24,bl,0]);
  blocks.push([a+Math.PI/N*.5,-W*.385,W*.17,bl*.9,.35]); blocks.push([a+Math.PI/N*1.5,W*.385,W*.17,bl*.9,-.35]); }
 const bg=new THREE.BoxGeometry(1,1,1); const mat=new THREE.MeshStandardMaterial({color:0x17191b,roughness:.88,metalness:0,envMapIntensity:.2}); mat.color.convertSRGBToLinear();
 const im=new THREE.InstancedMesh(bg,mat,blocks.length), dm=new THREE.Object3D();
 blocks.forEach(([a,x,w,l,tw],k)=>{ dm.position.set(x,(Rb+dep/2)*Math.cos(a),(Rb+dep/2)*Math.sin(a)); dm.rotation.set(-a,tw,0); dm.scale.set(w,dep*1.2,l); dm.updateMatrix(); im.setMatrixAt(k,dm.matrix); });
 im.castShadow=true; im.receiveShadow=true; im.userData={part,idx,op:1,tr:false,glow:0}; spin.add(im); K.parts.push(im);
 // rim barrel and lips
 add(spin,rot(lathe([[rr*.97,-W*.41],[rr*1.045,-W*.43],[rr*1.05,-W*.39],[rr*.95,-W*.35],[rr*.93,-W*.1],[rr*.93,W*.1],[rr*.95,W*.35],[rr*1.05,W*.39],[rr*1.045,W*.43],[rr*.97,W*.41]],72)),ALLOY,rimPart,idx,{double:true});
 // six-spoke face with windows
 const face=new THREE.Shape(); face.absarc(0,0,rr*.96,0,Math.PI*2,false);
 for(let k=0;k<6;k++){ const a0=k*60*D+12*D, a1=(k+1)*60*D-12*D, h=new THREE.Path(); const ri=rr*.44, ro=rr*.84;
  h.moveTo(ri*Math.cos(a0+.12),ri*Math.sin(a0+.12)); h.absarc(0,0,ro,a0,a1,false); h.lineTo(ri*Math.cos(a1-.12),ri*Math.sin(a1-.12)); h.absarc(0,0,ri,a1-.12,a0+.12,true); face.holes.push(h); }
 face.holes.push(K.hole(0,0,rr*.12));
 const fg=new THREE.ExtrudeGeometry(face,{depth:W*.07,bevelEnabled:true,bevelThickness:W*.015,bevelSize:W*.015,bevelSegments:2,curveSegments:48}); fg.rotateY(out>0?Math.PI/2:-Math.PI/2);
 const fm=add(spin,fg,ALLOY,rimPart,idx); fm.position.x=out*W*.26;
 add(spin,rot(lathe([[0,0],[rr*.22,0],[rr*.22,W*.04],[rr*.16,W*.1],[0,W*.11]],40).scale(1,out,1)),ALLOY,rimPart,idx).position.x=out*W*.3;
 for(let k=0;k<6;k++){ const a=k*60*D+30*D; const n=add(spin,K.cylX(rr*.045,W*.08,6),'chrome',rimPart,idx); n.position.set(out*W*.33,rr*.3*Math.cos(a),rr*.3*Math.sin(a)); }
 return {g,spin}; }


/* Extra engine-bay realism shared by every V8: oil filter, dipstick, mounts, block ribs, harness, intake elbow, A/C compressor. */
function extras(K,root,pm){ const {THREE,add,grp,box,tube,lathe,cylX,cylY,cylZ}=K; const P_=k=>pm(k);
 const BLUE={color:0x1d4f9c,metalness:.3,roughness:.35,clearcoat:.8,clearcoatRoughness:.15};
 const f=grp(root); f.position.set(-19.5,-3,9); f.rotation.z=Math.PI/2+.5;
 add(f,lathe([[0,0],[3.9,0],[4.1,.4],[4.1,8.2],[3.8,8.8],[1.2,9.2],[0,9.2]],40),BLUE,P_('filter'));
 for(let k=0;k<14;k++){ const r=add(f,box(.5,1.6,.5,.15),BLUE,P_('filter')); const a=k/14*Math.PI*2; r.position.set(Math.cos(a)*3.95,8.3,Math.sin(a)*3.95); r.rotation.y=-a; }
 add(f,cylY(4.3,.8,40),'dark',P_('filter')).position.y=-.3;
 add(root,tube([[-15.5,-6,16],[-18,6,17],[-21,18,18],[-23,28,19],[-23.4,31,19.2]],.35,40),'steel',P_('dipstick'));
 const ring=add(root,new THREE.TorusGeometry(1.4,.45,10,24),{color:0xf2c014,metalness:0,roughness:.45},P_('dipstick')); ring.position.set(-23.5,33,19.3); ring.rotation.y=.6;
 for(const s of[-1,1]){ const m=grp(root); m.position.set(s*18.5,-1,10);
  add(m,box(3.2,7,9,.6),'iron',P_('mount')); add(m,box(4.2,4.2,6.2,1.2),'rubber',P_('mount')).position.x=s*3.6; add(m,box(2,8,10,.5),'dark',P_('mount')).position.x=s*6.6;
  for(const z of[-3,3]) add(m,K.boltG(.55),'steel',P_('mount')).position.set(s*7.7,0,z), m.children[m.children.length-1].rotation.z=-s*Math.PI/2; }
 for(const s of[-1,1]) for(let k=0;k<6;k++) add(root,box(.9,8,1.2,.3),'alu',P_('block')).position.set(s*17.4,-4.5,-18+k*7.2);
 for(const s of[-1,1]){ add(root,tube([[s*12.6,30.4,22],[s*12.9,30.6,8],[s*12.9,30.6,-8],[s*12.6,30.4,-22],[s*9,32,-25]],.65,60),'black',P_('harness'));
  for(let k=0;k<4;k++){ const c=add(root,box(1.4,1.2,1.8,.3),{color:0x5a5f66,metalness:0,roughness:.5},P_('harness')); c.position.set(s*12.4,31.3,-15.5+k*10.5); } }
 const ip=[[0,36.2,23.6],[0,36.6,28.5],[-1.5,37,32.5],[-5.5,36.8,35.5],[-10,36.4,37]];
 add(root,tube(ip,3.3,60),'rubber',P_('airintake'));
 const cv=new THREE.CatmullRomCurve3(ip.map(p=>new THREE.Vector3(...p)));
 for(let k=1;k<9;k++){ const t=k/9, pt=cv.getPointAt(t), tg=cv.getTangentAt(t); const r=add(root,new THREE.TorusGeometry(3.45,.32,8,28),'rubber',P_('airintake')); r.position.copy(pt); r.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tg); }
 add(root,cylZ(3.7,1.2,32),'steel',P_('airintake')).position.set(0,36.2,23.9);
 const ac=grp(root); ac.position.set(17.5,3.5,23.5);
 add(ac,lathe([[0,-6],[4.6,-6],[5,-5.4],[5,5.4],[4.6,6],[0,6]],40).rotateX(Math.PI/2),'alu',P_('ac'));
 for(const z of[-3,0,3]) add(ac,new THREE.TorusGeometry(5.05,.25,6,40),'alu',P_('ac')).position.z=z;
 add(ac,box(2.6,2.2,4,.4),'black',P_('ac')).position.set(0,5.6,-1);
 const acp=grp(root); acp.position.set(17.5,3.5,32.4); add(acp,lathe([[.6,0],[4.4,0],[4.4,1.8],[.6,1.8]],40),'steel',P_('ac')).rotation.x=Math.PI/2; add(acp,box(.5,7,.4,.1),'dark',P_('ac')).position.z=1.9;
 return {ac:acp}; }
const BELT=[[-7.9,-1,33.3],[-17.9,23,33.3],[-15.5,26.4,33.3],[-13.1,24,33.3],[-4.6,13.2,33.3],[0,17.6,33.3],[4.6,13.2,33.3],[11.5,24.6,33.3],[14.6,22,33.3],[21.9,5,33.3],[18.5,-1.2,33.3],[8,-5.8,33.3],[0,-7.9,33.3]];

/* V8 exterior (no moving internals), native units cm, front = +Z. Returns pulleys to spin. */
function v8(K,par,o={}){ const {THREE,add,grp,box,tube,lathe,cylX,cylY,cylZ,boltG}=K; const pm=o.part||(()=>'engine'); const P_=k=>pm(k);
 const root=grp(par); if(o.scale) root.scale.setScalar(o.scale);
 const ext=(pts,depth,bev=.3)=>{ const s=new THREE.Shape(); pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:2}); g.translate(0,0,-depth/2); return g; };
 const toW=(odd,x,y)=>{ const b=(odd?45:-45)*D; return [x*Math.cos(b)+y*Math.sin(b), -x*Math.sin(b)+y*Math.cos(b)]; };
 const bolt=(p,x,y,z,rx,sz,mk,part)=>{ const b=add(p,boltG(sz),mk,part); b.position.set(x,y,z); b.rotation.x=rx; return b; };
 add(root,ext([[0,12.5],[9.9,20.6],[20.6,9.9],[17.4,-.5],[16.6,-9],[-16.6,-9],[-17.4,-.5],[-20.6,9.9],[-9.9,20.6]],46,.6),'alu',P_('block')).position.z=-.5;
 add(root,box(31,1,46.5,.3),'dark',P_('pan')).position.set(0,-9.5,-.5);
 add(root,ext([[-14.5,0],[14.5,0],[13.8,-5],[12,-8.6],[-12,-8.6],[-13.8,-5]],44,.8),'dark',P_('pan')).position.set(0,-10,-.5);
 for(const odd of[true,false]){ const G=grp(root); G.rotation.z=-(odd?45:-45)*D; const inS=odd?-1:1;
  add(G,ext([[-7.6,0],[7.6,0],[7.6,6.2],[6.6,8],[-6.6,8],[-7.6,6.2]],46.5,.35),'alu',P_('head')).position.set(0,21.6,-.5);
  add(G,ext([[-7.4,0],[7.4,0],[7.2,3.8],[5.8,6.8],[-5.8,6.8],[-7.2,3.8]],46,.9),'wrinkle',P_('vcover')).position.set(0,29.7,-.5);
  for(const x of[-5,-3.6,3.6,5]) add(G,box(.5,1,40,.2),'wrinkle',P_('vcover')).position.set(x,37.1,-.5);
  for(let k=0;k<6;k++) for(const x of[-6.8,6.8]) bolt(G,x,30.4,-21.5+k*8.4,0,.38,'chrome',P_('vcover'));
  [-15.2,-4.7,5.8,16.3].forEach(z=>{ add(G,box(4.2,3,4.6,.5),'black',P_('coil')).position.set(0,37.5,z); add(G,box(1.6,1.4,1.8,.2),'cerdark',P_('coil')).position.set(inS*1.6,37.7,z+2.4); });
  const cz=[-15.2,-4.7,5.8,16.3];
  cz.forEach(z=>add(G,tube([[-inS*7.4,25.4,z],[-inS*9.6,24.8,z],[-inS*11.2,22.6,z*.92-1.5]],1.25,16),'rust',P_('exhaust')));
  add(G,tube([[-inS*11.2,22.6,cz[3]*.92-1.5],[-inS*11.4,22,0],[-inS*11.6,21,-18],[-inS*11,16,-25],[-inS*10,10,-27]],1.45,40),'rust',P_('exhaust')); }
 add(root,box(13,7.5,40,2.2),'plastic',P_('intake')).position.set(0,36.2,-2);
 for(let k=0;k<6;k++) add(root,box(.4,1,34,.15),'plastic',P_('intake')).position.set(-4+k*1.6,40.1,-2);
 [[1,-15.2],[1,-4.7],[1,5.8],[1,16.3],[-1,-17.8],[-1,-7.3],[-1,3.2],[-1,13.7]].forEach(([s,z])=>{ const odd=s>0, [px,py]=toW(odd,-s*7.5,26.5), [ix,iy]=toW(odd,-s*9.6,27.6);
   add(root,tube([[s*4.5,35.5,z],[s*8,36,z],[s*11.5,31.5,z],[ix,iy,z],[px,py,z]],1.15,20),'plastic',P_('intake')); });
 const tb=add(root,lathe([[3.2,0],[3.6,0],[3.6,.6],[3.25,.8],[3.25,4.4],[3.7,4.6],[3.7,5.4],[3.2,5.4]],40),'alu',P_('intake')); tb.rotation.x=Math.PI/2; tb.position.set(0,36.2,18);
 add(root,ext([[0,13],[9.9,20.6],[20.6,31.4],[31.4,20.6],[20.6,9.9],[17.4,-.5],[16.6,-9],[-16.6,-9],[-17.4,-.5],[-20.6,9.9],[-31.4,20.6],[-20.6,31.4],[-9.9,20.6]],2.6,.5),'alu',P_('tcover')).position.z=26.2;
 const out={root};
 if(o.front!==false){
  const pul=(x,y,z,r,mk,part)=>{ const g=grp(root); g.position.set(x,y,z); add(g,lathe([[.6,0],[r,0],[r,1.8],[.6,1.8]],40),mk,part).rotation.x=Math.PI/2; add(g,box(.5,r*1.6,.4,.1),'dark',part).position.z=1.9; return g; };
  out.crank=grp(root); out.crank.position.set(0,0,31.2); add(out.crank,lathe([[2,0],[7.6,0],[7.8,.3],[7.8,.6],[7.3,.8],[7.8,1],[7.3,1.2],[7.8,1.4],[7.3,1.6],[7.8,1.8],[7.8,2.6],[7.6,2.9],[2,2.9]],64),'dark',P_('crank')).rotation.x=Math.PI/2;
  for(let k=0;k<4;k++){ add(out.crank,cylZ(.9,.4,16),'black',P_('crank')).position.set(Math.cos(k*Math.PI/2)*4.6,Math.sin(k*Math.PI/2)*4.6,3); }
  add(root,cylZ(3.4,5,32),'alu',P_('wpump')).position.set(0,13,30); out.wp=pul(0,13,32.4,4.6,'steel',P_('wpump'));
  const alt=grp(root); alt.position.set(-15.5,24,27.5); add(alt,lathe([[0,-4.5],[5.6,-4.5],[6,-3.8],[6,3.8],[5.6,4.5],[0,4.5]],48),'alu',P_('alt')).rotation.x=Math.PI/2;
  for(let k=0;k<20;k++){ const f=add(alt,box(.5,1.6,7,.1),'dark',P_('alt')); const a=k/20*Math.PI*2; f.position.set(Math.cos(a)*5.8,Math.sin(a)*5.8,0); f.rotation.z=a; }
  out.alt=pul(-15.5,24,32.6,2.4,'steel',P_('alt')); out.idl=pul(12,22,32.4,2.6,'chrome',P_('belt'));
  add(root,tube(BELT,.62,240,true),'rubber',P_('belt')); const X=extras(K,root,pm); out.ac=X.ac; }
 return out; }

/* Full-size crew-cab pickup body, 1 unit = 2 cm, front = +Z, ground y = 0, wheels at z = +-92. */
function pickup(K,par,o={}){ const {THREE,add,grp,box,cylX,cylZ}=K; const part=o.part||'body', paint=o.paint||'paint';
 const g=grp(par);
 const s=new THREE.Shape();
 s.moveTo(143,24); s.lineTo(145,44); s.quadraticCurveTo(145,57,138,59); s.lineTo(74,66); s.quadraticCurveTo(66,67,62,70);
 s.lineTo(34,104); s.quadraticCurveTo(31,108,24,108); s.lineTo(-40,108); s.quadraticCurveTo(-46,108,-47,102); s.lineTo(-50,72); s.lineTo(-54,72);
 s.lineTo(-193,72); s.quadraticCurveTo(-197,72,-197,66); s.lineTo(-197,30); s.quadraticCurveTo(-197,26,-192,26);
 s.lineTo(-116,26); s.absarc(-92,26,24,Math.PI,0,true); s.lineTo(68,26); s.absarc(92,26,24,Math.PI,0,true); s.lineTo(138,24); s.lineTo(143,24);
 const bg=new THREE.ExtrudeGeometry(s,{depth:98,bevelEnabled:true,bevelThickness:3,bevelSize:3,bevelSegments:4,curveSegments:24}); bg.translate(0,0,-49); bg.rotateY(-Math.PI/2);
 add(g,bg,paint,part);
 // glass: windshield, side windows (front and rear door), back glass
 const glassP=(pts,w)=>{ const sh=new THREE.Shape(); pts.forEach(([z,y],i)=>i?sh.lineTo(z,y):sh.moveTo(z,y)); const gg=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false}); gg.translate(0,0,-w/2); gg.rotateY(-Math.PI/2); return gg; };
 add(g,glassP([[58,73],[34,103],[4,105],[4,74]],104.5),TINT,part);
 add(g,glassP([[-2,74],[-2,105],[-38,105],[-44,74]],104.5),TINT,part);
 add(g,glassP([[62.4,73.8],[64.2,74.8],[39.8,104.6],[38,103.6]],94),TINT,part);
 add(g,box(105.2,32,4,1),paint,part).position.set(0,89,1); // B-pillar trim
 // bed: liner floor and inner walls
 add(g,box(90,.4,134,.15),'black',part).position.set(0,75.15,-123);
 // grille, headlights, bumpers, tail lights, mirrors, handles, fuel door
 add(g,box(64,22,3,1.2),'black',part).position.set(0,46,147.5);
 for(let k=0;k<4;k++) add(g,box(62,1.2,1.2,.5),'chrome',part).position.set(0,38+k*5,149.2);
 add(g,box(66,24,1.6,1.5),'chrome',part).position.set(0,46,148.4);
 for(const x of[-1,1]){ add(g,box(16,9,3,2),{color:0xdfe7ef,metalness:.2,roughness:.05,emissive:0x222a33,envMapIntensity:1},part).position.set(x*40,51,147.2);
  add(g,box(6,14,2,1),{color:0x8a0d10,metalness:.2,roughness:.15,emissive:0x220000,clearcoat:1},part).position.set(x*45,58,-199.6);
  const m=grp(g); m.position.set(x*55,84,56); add(m,box(4,9,12,1.5),'black',part); add(m,box(1,8,10,1),{color:0x8f9aa5,metalness:1,roughness:.05},part).position.x=x*2.1;
  for(const z of[22,-30]) add(g,box(1.4,2,8,.7),'chrome',part).position.set(x*52.4,80,z); }
 add(g,box(108,12,10,3),'chrome',part).position.set(0,27,146);
 add(g,box(104,9,8,2.5),'chrome',part).position.set(0,26,-198);
 add(g,box(100,4,4,1.5),'black',part).position.set(0,34,148.6);
 for(const x of[-1,1]) for(const z of[92,-92]){ const f=grp(g); f.position.set(x*51,26,z); add(f,new THREE.TorusGeometry(25.5,1.8,8,40,Math.PI).rotateY(Math.PI/2),'black',part); }
 add(g,box(103,1.6,140,.6),'black',part).position.set(0,26.6,-2);
 const SEAM={color:0x050506,metalness:0,roughness:.8};
 for(const x of[-1,1]){ for(const z of[61,0,-47]) add(g,box(.5,z===61?36:44,.45,.1),SEAM,part).position.set(x*52.1,z===61?48:50,z);
  add(g,box(.5,.45,108,.1),SEAM,part).position.set(x*52.1,29.5,7);
  add(g,box(9,2,96,.8),'black',part).position.set(x*56,23,8);
  for(const z of[40,-24]) for(const k of[0,1]) add(g,box(4,1,2,.4),'black',part).position.set(x*53.5,24.5,z+k*20); }
 for(const x of[-18,14]){ const w=add(g,box(1,1,34,.4),'black',part); w.position.set(x,72,63); w.rotation.set(-.85,0,.15); }
 add(g,box(60,.5,.5,.1),SEAM,part).position.set(0,70.6,-196.6); add(g,box(18,4,1.5,.6),'black',part).position.set(0,62,-200.2);
 add(g,box(8,8,14,.8),'frame',part).position.set(0,24,-205); add(g,box(64,6,6,2),'black',part).position.set(0,20,148);
 return g; }
return {wheel,v8,pickup,extras,BELT};
})();
