/* Engine: a V8 four-stroke like the Tundra's 4.7 / 5.7. Cross-plane crank, firing order 1-8-4-3-6-5-7-2,
   odd cylinders on one bank, even on the other, DOHC heads, intake plenum in the valley. Z = forward. Units: cm.
   Cycle angle p per cylinder (0-720): intake 0-180, compression 180-360, power 360-540, exhaust 540-720. */
{
const D=Math.PI/180, R=5.1, L=15, BORE=4.7, HEAD=23.4;
const FO=[1,8,4,3,6,5,7,2], OFF={}; FO.forEach((c,k)=>OFF[c]=k*90);
const ZP=[15,4.5,-6,-16.5];                       // crank-pin pairs front to back
const CYL=[1,2,3,4,5,6,7,8].map(n=>({n,odd:n%2===1,beta:(n%2?45:-45)*D,z:ZP[(n-1)>>1]+(n%2?1.3:-1.3),pair:(n-1)>>1}));
const PAIROFF=[0,90,270,180];
const wrap=x=>((x%720)+720)%720, wrapS=x=>((x+360)%720+720)%720-360;
const yAt=a=>{ const s=R*Math.sin(a*D); return R*Math.cos(a*D)+Math.sqrt(L*L-s*s); };
const camLift=d=>{ d=wrapS(d)/2; return Math.abs(d)<60?.95*Math.cos(d/60*Math.PI/2)**2:0; };
const liftI=p=>camLift(p-110), liftE=p=>camLift(p-610);
const STK=['Intake','Compression','Power','Exhaust'], SCOL=[0x3d9df2,0x8b7cf6,0xff6a1a,0x7d858d];
const stroke=p=>Math.floor(p/180)%4;
const AREA=Math.PI*BORE*BORE, VC=AREA*2*R/10.2, vol=p=>VC+AREA*(R+L-yAt(p)), V230=vol(230);
const pres=p=>{ p=wrap(p); if(p<230) return p<20?1:.95; const pm=x=>.95*(V230/vol(x))**1.32, xb=x=>x>352?1-Math.exp(-5*Math.min((x-352)/55,3)**3):0;
  if(p<490) return pm(p)*(1+4.5*xb(p)); const p490=pm(490)*(1+4.5*xb(490)); if(p<600) return 1.1+(p490-1.1)*Math.exp(-(p-490)/14); return 1.1; };
const INFO={
 block:{n:"Engine block",s:"Structure",d:"The cast iron or aluminium core. Eight cylinders in two banks of four at 90° make the V8.",f:["Toyota numbers the cylinders 1, 3, 5, 7 on one bank and 2, 4, 6, 8 on the other"]},
 head:{n:"Cylinder heads",s:"Valvetrain",d:"Bolted on top of each bank. They hold the valves, camshafts and spark plugs and form the top of each combustion chamber.",f:["The head gasket seals the head to the block. A blown one leaks coolant or compression"]},
 piston:{n:"Piston",s:"Moving parts",d:"Slides up and down in its cylinder. Burning fuel pushes it down on the power stroke.",f:["Piston rings seal it against the cylinder wall and scrape oil off","Worn rings: blue smoke and oil consumption"]},
 rod:{n:"Connecting rod",s:"Moving parts",d:"Links each piston to the crankshaft, turning up-and-down motion into rotation.",f:["Two rods share each crank pin on a V8","A knocking sound that rises with rpm can be a worn rod bearing"]},
 crank:{n:"Crankshaft",s:"Moving parts",d:"Turns the pistons' push into rotation. A cross-plane V8 crank has its four pins at 90° to each other, which gives the V8 its smooth, burbly sound.",f:["One full engine cycle takes two crank turns (720°)"]},
 flywheel:{n:"Flexplate",s:"Moving parts",d:"Bolted to the back of the crank. The torque converter bolts to it, and the starter turns its ring gear.",f:[]},
 cam:{n:"Camshafts",s:"Valvetrain",d:"Two per bank (DOHC). Egg-shaped lobes push the valves open at exactly the right moment. They turn at half crank speed.",f:["Intake cam on the valley side, exhaust cam on the outside"]},
 ivalve:{n:"Intake valves",s:"Valvetrain",d:"Open during the intake stroke to let the air and fuel in. Each cylinder has two (shown as one here).",f:[]},
 evalve:{n:"Exhaust valves",s:"Valvetrain",d:"Open during the exhaust stroke to let the burnt gas out.",f:["A burnt exhaust valve causes a steady misfire and low compression on one cylinder"]},
 timing:{n:"Timing chain / belt",s:"Valvetrain",d:"Keeps the cams in step with the crank so the valves open at the right time. The 5.7 uses a chain; the 4.7 uses a toothed belt.",f:["Toyota lists the 4.7's timing belt at 90,000 miles. At 450,000, ask when it was last done","A chain rattle on cold start can mean worn guides or tensioner"]},
 plug:{n:"Spark plugs and coils",s:"Ignition",d:"Each cylinder has its own coil on top of its plug. The spark fires just before the piston reaches the top of the compression stroke.",f:["Worn plugs or a bad coil cause a misfire: shaking, flashing check-engine light","Code P0301 to P0308 names the misfiring cylinder"]},
 chamber:{n:"Combustion chamber",s:"Cycle",d:"The space above the piston. Its colour shows the stroke: blue intake, purple compression, orange power, grey exhaust.",f:[]},
 intake:{n:"Intake manifold and throttle",s:"Air",d:"Air comes in through the throttle body at the front and spreads to each cylinder through runners in the valley of the V.",f:["Vacuum leaks here cause rough idle and lean codes (P0171 / P0174)"]},
 exhaust:{n:"Exhaust manifolds",s:"Exhaust",d:"Collect hot exhaust from each bank and send it to the catalytic converters.",f:["A cracked manifold or leaking gasket ticks when cold, then quiets as it warms"]},
 vcover:{n:"Valve covers",s:"Valvetrain",d:"Covers over the cams and valves that keep the oil in. The ignition coils sit on top.",f:["Leaking valve cover gaskets drip oil onto the exhaust: burning-oil smell after a drive"]},
 tcover:{n:"Timing cover",s:"Valvetrain",d:"Aluminium cover over the timing chain or belt at the front of the engine.",f:[]},
 front:{n:"Accessory drive",s:"Engine",d:"The crank pulley drives a serpentine belt that turns the water pump, alternator and other accessories. The idler and tensioner keep it tight.",f:["Squeal on start-up: worn belt or weak tensioner","Cracks across the ribs mean the belt is due"]},
 oilpan:{n:"Oil pan and pump",s:"Lubrication",d:"Holds the oil. The pump pushes it to the bearings, cams and chain.",f:["At 450,000 miles, regular oil changes are what got you here"]}};

const T={t:0,rpm:700,slow:.02,mis:false,shake:0,fire:0};
RIG.start({
 home:{p:[82,58,96],t:[0,12,2]}, minDist:10, maxDist:400, gridY:-20, gridSize:170, xrayDefault:true, shells:['block','head','oilpan','intake','vcover','tcover'], info:INFO,
 intro:"Tap a piston, valve, cam or spark plug. Each shows live numbers from the running engine.",
 dock:`<div class="seg" id="ssel"><button data-s=".004">1/250</button><button data-s=".02" class="on">1/50</button><button data-s=".1">1/10</button><button data-s="1">Real</button></div>
  <label class="ctl">Engine speed <input type="range" id="rpm" min="600" max="5600" step="100" value="700"><span class="val" id="rpmv">700 rpm</span></label>
  <div class="faults"><span class="lab">Try:</span><button class="btn warnbtn" id="fmis">Misfire on cylinder 3</button></div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,tube,lathe,cylC,boltG,helixG,THREE,V3}=K, S=K.state;
  const ext=(shape,depth,bev=.25,cs=24)=>{ const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:cs}); g.translate(0,0,-depth/2); return g; };
  const P=pts=>{ const s=new THREE.Shape(); pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); return s; };
  const bolt=(par,x,y,z,rx=0,rz=0,sz=.55,mk='steel',part)=>{ const b=add(par,boltG(sz),mk,part); b.position.set(x,y,z); b.rotation.set(rx,0,rz); return b; };
  const toW=(odd,x,y)=>{ const b=(odd?45:-45)*D; return [x*Math.cos(b)+y*Math.sin(b), -x*Math.sin(b)+y*Math.cos(b)]; };
  S.root=grp();
  /* ---- block: V-shaped casting, cylinder liners, freeze plugs, main caps ---- */
  const bl=add(S.root,ext(P([[0,12.5],[9.9,20.6],[20.6,9.9],[17.4,-.5],[16.6,-9],[-16.6,-9],[-17.4,-.5],[-20.6,9.9],[-9.9,20.6]]),46,.6),'alu','block'); bl.position.z=-.5;
  for(const odd of[true,false]) CYL.filter(c=>c.odd===odd).forEach(c=>{ const g=grp(S.root); g.rotation.z=-c.beta; g.position.z=c.z;
    add(g,new THREE.CylinderGeometry(BORE+.18,BORE+.18,13.5,40,1,true),'iron','block').position.y=14.9;
    const [fx,fy]=toW(odd,(odd?1:-1)*8.6,13); const fp=add(S.root,cylX(1.4,.5,24),'brass','block'); fp.position.set(fx*1.02,fy,c.z); fp.rotation.z=-c.beta; });
  [20.6,9.75,-.75,-11.25,-21.75].forEach(z=>{ add(S.root,box(15,3.2,3),'iron','block').position.set(0,-5.6,z); for(const x of[-5.6,5.6]) bolt(S.root,x,-7.2,z,Math.PI,0,.5,'steel','block'); });
  /* ---- oil pan with flange, bolts and drain plug ---- */
  add(S.root,box(31,1,46.5,.3),'dark','oilpan').position.set(0,-9.5,-.5);
  const pan=add(S.root,ext(P([[-14.5,0],[14.5,0],[13.8,-5],[12,-8.6],[-12,-8.6],[-13.8,-5]]),44,.8),'dark','oilpan'); pan.position.set(0,-10,-.5);
  for(let k=0;k<8;k++) for(const x of[-15.2,15.2]) bolt(S.root,x,-9,-21.5+k*6,0,0,.45,'steel','oilpan');
  bolt(S.root,0,-19.4,-14,Math.PI,0,.9,'steel','oilpan');
  /* ---- crankshaft: mains, shaped webs with counterweights, pins, snout, damper, flexplate ---- */
  S.crank=grp(S.root);
  [20.6,9.75,-.75,-11.25,-21.75].forEach(z=>add(S.crank,cylZ(2.7,2.4,40),'steel','crank').position.z=z);
  const webS=(()=>{ const s=new THREE.Shape(); s.absarc(0,R,2.9,0,Math.PI,false); s.lineTo(-3.2,0); s.absarc(0,0,7.3,Math.PI*1.12,Math.PI*1.88,false); s.lineTo(3.2,0); s.lineTo(2.9,R); return s; })();
  PAIROFF.forEach((o,k)=>{ const zp=ZP[k];
    for(const dz of[-3.35,3.35]){ const w=add(S.crank,ext(webS,1.3,.3),'iron','crank'); w.rotation.z=-o*D; w.position.z=zp+dz; }
    const pin=add(S.crank,cylZ(1.95,5.4,40),'chrome','crank'); pin.position.set(R*Math.sin(o*D),R*Math.cos(o*D),zp); });
  add(S.crank,cylZ(2.2,9,32),'steel','crank').position.z=27;
  add(S.crank,K.exZ(K.gearShape(2.9,3.3,21,1),1.6,4),'steel','timing').position.z=23.4;
  const damper=add(S.crank,lathe([[2,0],[7.6,0],[7.8,.3],[7.8,.6],[7.3,.8],[7.8,1],[7.3,1.2],[7.8,1.4],[7.3,1.6],[7.8,1.8],[7.8,2.6],[7.6,2.9],[2,2.9]],64),'dark','front'); damper.rotation.x=Math.PI/2; damper.position.z=31.2;
  for(let k=0;k<4;k++){ const h=add(S.crank,cylZ(.9,.4,16),'black','front'); h.position.set(Math.cos(k*Math.PI/2)*4.6,Math.sin(k*Math.PI/2)*4.6,34.1); }
  add(S.crank,cylZ(5,1.2,40),'steel','flywheel').position.z=-24.5;
  const fw=add(S.crank,K.exZ(K.gearShape(14.3,15,120,4.8),1.2,4),'steel','flywheel'); fw.position.z=-26;
  for(let k=0;k<8;k++){ const h=add(S.crank,cylZ(1.4,1.4,16),'black','flywheel'); h.position.set(Math.cos(k*Math.PI/4)*10,Math.sin(k*Math.PI/4)*10,-26); }
  /* ---- per cylinder: piston, rings, wrist pin, I-beam rod, valves, springs, buckets, plug ---- */
  const pistonG=lathe([[0,3.62],[3.55,3.62],[3.9,3.48],[4.48,3.48],[4.55,3.35],[4.55,3.15],[4.38,3.15],[4.38,2.95],[4.55,2.95],[4.55,2.55],[4.38,2.55],[4.38,2.35],[4.55,2.35],[4.55,1.95],[4.38,1.95],[4.38,1.65],[4.55,1.65],[4.55,-2.5],[4.4,-2.75],[3.6,-2.75],[3.6,-1],[0,-1]],56);
  const ringG=new THREE.TorusGeometry(4.47,.1,6,56).rotateX(Math.PI/2);
  const rodS=(()=>{ const s=new THREE.Shape(); s.absarc(0,0,2.85,Math.PI*1.08,Math.PI*1.92,false); s.lineTo(1.25,L-1.4); s.absarc(0,L,1.35,-Math.PI*.2,Math.PI*1.2,false); s.lineTo(-1.25,L-1.4); s.lineTo(-2.7,-.9); s.holes.push(K.hole(0,0,1.95)); s.holes.push(K.hole(0,L,.62)); return s; })();
  const rodWeb=P([[-.75,2.6],[.75,2.6],[.45,L-2],[-.45,L-2]]);
  const valveG=lathe([[0,0],[1.72,0],[1.72,.18],[1.5,.32],[.6,.9],[.3,1.6],[.28,8.3],[0,8.3]],32);
  const exValveG=lathe([[0,0],[1.52,0],[1.52,.18],[1.32,.32],[.55,.9],[.3,1.6],[.28,8.3],[0,8.3]],32);
  S.c=CYL.map(c=>{ const G=grp(S.root); G.rotation.z=-c.beta; G.position.z=c.z; const C={...c,G}; const inS=c.odd?-1:1; C.inS=inS;
   C.piston=grp(G); add(C.piston,pistonG,'alu','piston',c.n); for(const y of[3.05,2.45,1.8]) add(C.piston,ringG,'dark','piston',c.n).position.y=y;
   add(C.piston,cylX(1.05,8.2,24),'chrome','piston',c.n).position.y=0;
   C.ch=add(G,cylY(BORE-.15,1,40),{color:0x000000,metalness:0,roughness:1,transparent:true,opacity:.7,emissive:0x3d9df2,toneMapped:false},'chamber',c.n); C.ch.userData.ownEmissive=true; C.ch.castShadow=false;
   const mkV=(geo,mk,part,side)=>{ const v=grp(G); v.position.x=side*1.9; add(v,geo,mk,part,c.n);
     const sp=add(v,helixG(1.05,1,6,.14),'spring',part,c.n); const ret=add(v,cylY(1.25,.3,28),'steel',part,c.n); const bk=add(v,lathe([[0,.9],[1.22,.9],[1.22,0],[1.05,0],[1.05,.75],[0,.75]],32),'chrome',part,c.n);
     return {v,sp,ret,bk}; };
   C.iv=mkV(valveG,'steel','ivalve',inS); C.ev=mkV(exValveG,'dark','evalve',-inS);
   C.plug=grp(G); C.plug.position.set(0,HEAD-.1,0);
   add(C.plug,lathe([[0,0],[.25,0],[.25,.25],[.62,.3],[.62,2.6],[0,2.6]],20),'steel','plug',c.n);
   add(C.plug,cylY(.95,1,6),'steel','plug',c.n).position.y=3.1;
   add(C.plug,lathe([[0,3.6],[.7,3.6],[.6,4.4],[.55,7],[.42,7.4],[0,7.4]],24),'ceramic','plug',c.n);
   add(C.plug,lathe([[0,7.6],[1.15,7.6],[1.15,12.6],[0,12.6]],24),'black','plug',c.n);
   add(C.plug,box(4.2,3,4.6,.5),'black','plug',c.n).position.set(0,14.2,0);
   add(C.plug,box(1.6,1.4,1.8,.2),'cerdark','plug',c.n).position.set(inS*1.6,14.4,2.4);
   C.spark=add(G,new THREE.SphereGeometry(1.2,16,12),{color:0xffe066,metalness:0,roughness:1,emissive:0xffe066,emissiveIntensity:2.5,transparent:true,opacity:.9,toneMapped:false},'plug',c.n); C.spark.position.y=HEAD-.4; C.spark.userData.ownEmissive=true; C.spark.userData.nopick=true; C.spark.visible=false; C.spark.castShadow=false;
   C.rod=grp(S.root); C.rod.position.z=c.z;
   add(C.rod,ext(rodS,.9,.18),'steel','rod',c.n); add(C.rod,ext(rodWeb,1.7,.15),'steel','rod',c.n);
   add(C.rod,box(6,.2,1.3,.05),'dark','rod',c.n).position.y=-.05;
   for(const x of[-2.1,2.1]){ const b=add(C.rod,cylY(.42,3.6,12),'dark','rod',c.n); b.position.set(x,-.6,0); }
   return C; });
  /* ---- heads, cams, cam caps, valve covers, exhaust manifolds (built in each bank's frame) ---- */
  const lobeS=(()=>{ const s=new THREE.Shape(); for(let k=0;k<=96;k++){ const ph=k/96*360, d=ph>180?ph-360:ph, l=Math.abs(d)<60?Math.cos(d/60*Math.PI/2)**2:0, r=1.25+1.52*l, a=ph*D; const x=r*Math.sin(a), y=-r*Math.cos(a); k?s.lineTo(x,y):s.moveTo(x,y); } return s; })();
  S.cams=[];
  for(const odd of[true,false]){ const beta=(odd?45:-45)*D, G=grp(S.root); G.rotation.z=-beta; const inS=odd?-1:1;
   add(G,ext(P([[-7.6,0],[7.6,0],[7.6,6.2],[6.6,8],[-6.6,8],[-7.6,6.2]]),46.5,.35),'alu','head').position.set(0,21.6,-.5);
   add(G,box(15.6,.35,46.8,.1),'dark','head').position.set(0,21.6,-.5);
   for(let k=0;k<5;k++) for(const x of[-6.2,6.2]) bolt(G,x,29.6,-21+k*10.3,0,0,.6,'steel','head');
   const vc=add(G,ext(P([[-7.4,0],[7.4,0],[7.2,3.8],[5.8,6.8],[-5.8,6.8],[-7.2,3.8]]),46,.9),'wrinkle','vcover'); vc.position.set(0,29.7,-.5);
   for(let k=0;k<7;k++){ if(k>3) break; const rb=add(G,box(.5,1,40,.2),'wrinkle','vcover'); rb.position.set([-5,-3.6,3.6,5][k],37.1,-.5); }
   for(let k=0;k<6;k++) for(const x of[-6.8,6.8]) bolt(G,x,30.4,-21.5+k*8.4,0,0,.38,'chrome','vcover');
   for(const side of[inS,-inS]){ const cam=grp(G); cam.position.set(side*1.9,HEAD+10.25,0); add(cam,cylZ(.95,47,20),'steel','cam');
     for(const z of[-21,-10.5,0,10.5,21]){ add(cam,cylZ(1.4,1.6,28),'chrome','cam').position.z=z; }
     CYL.filter(c=>c.odd===odd).forEach(c=>{ const l=add(cam,ext(lobeS,1.4,.1,48),'chrome','cam'); l.position.z=c.z; l.userData.cyl=c.n; l.userData.ex=side!==inS; });
     add(cam,K.exZ(K.gearShape(3.2,3.6,24,1),1.4,4),'steel','timing').position.z=24.2; S.cams.push({cam,odd,ex:side!==inS}); }
   for(const z of[-21,-10.5,0,10.5,21]){ add(G,box(6.4,1.6,1.8,.3),'alu','head').position.set(0,HEAD+10.25+.9,z); for(const x of[-2.6,2.6]) bolt(G,x,HEAD+11.9,z,0,0,.32,'steel','head'); }
   // exhaust: cast runners per cylinder into a collector at the back
   const cz=CYL.filter(c=>c.odd===odd).map(c=>c.z);
   cz.forEach(z=>add(G,tube([[-inS*7.4,25.4,z],[-inS*9.6,24.8,z],[-inS*11.2,22.6,z*.92-1.5]],1.25,16),'rust','exhaust'));
   add(G,tube([[-inS*11.2,22.6,cz[0]*.92-1.5],[-inS*11.4,22,0],[-inS*11.6,21,-18],[-inS*11,16,-25],[-inS*10,10,-27]],1.45,40),'rust','exhaust');
   cz.forEach(z=>{ add(G,box(1.2,4,4.4,.3),'rust','exhaust').position.set(-inS*7.9,25.4,z); });
   S['exf'+odd]=new K.Flow([[-inS*9.6,24.8,cz[0]],[-inS*11.2,22.6,cz[0]-1.5],[-inS*11.4,22,0],[-inS*11.6,21,-18],[-inS*11,16,-25],[-inS*10,10,-27]],16,0x9aa3ab,.55,G); }
  /* ---- intake: plenum, eight runners, throttle body, fuel rails and injectors ---- */
  add(S.root,box(13,7.5,40,2.2),'plastic','intake').position.set(0,36.2,-2);
  for(let k=0;k<6;k++) add(S.root,box(.4,1,34,.15),'plastic','intake').position.set(-4+k*1.6,40.1,-2);
  CYL.forEach(c=>{ const s=c.odd?1:-1, [px,py]=toW(c.odd,(c.odd?-1:1)*7.5,26.5), [ix,iy]=toW(c.odd,(c.odd?-1:1)*9.6,27.6);
    add(S.root,tube([[s*4.5,35.5,c.z],[s*8,36,c.z],[s*11.5,31.5,c.z],[ix,iy,c.z],[px,py,c.z]],1.15,20),'plastic','intake');
    const inj=add(S.root,cylY(.4,2.6,12),'black','intake'); inj.position.set(ix-s*.2,iy+1.9,c.z+1.8); });
  for(const s of[-1,1]) add(S.root,cylZ(.55,34,12),'steel','intake').position.set(s*10.8,31.2,-3);
  const tb=add(S.root,lathe([[3.2,0],[3.6,0],[3.6,.6],[3.25,.8],[3.25,4.4],[3.7,4.6],[3.7,5.4],[3.2,5.4]],40),'alu','intake'); tb.rotation.x=Math.PI/2; tb.position.set(0,36.2,18);
  S.butter=add(S.root,cylY(3.1,.15,32),'brass','intake'); S.butter.position.set(0,36.2,21); S.butter.rotation.x=Math.PI/2;
  S.inf=new K.Flow([[0,36.2,30],[0,36.2,20],[0,36.4,8],[0,36.4,-8],[0,36.2,-18]],18,0x6cc0ff,.55);
  /* ---- front: timing cover, chain, water pump, alternator, idler, serpentine belt ---- */
  const tc=add(S.root,ext(P([[0,13],[9.9,20.6],[20.6,31.4],[31.4,20.6],[20.6,9.9],[17.4,-.5],[16.6,-9],[-16.6,-9],[-17.4,-.5],[-20.6,9.9],[-31.4,20.6],[-20.6,31.4],[-9.9,20.6]]),2.6,.5),'alu','tcover'); tc.position.z=26.2;
  [[0,13],[9.9,20.6],[20.6,31.4],[31.4,20.6],[20.6,9.9],[17.4,-.5],[16.6,-9],[-16.6,-9],[-17.4,-.5],[-20.6,9.9],[-31.4,20.6],[-20.6,31.4],[-9.9,20.6]].forEach(([x,y],k,A)=>{ const [x2,y2]=A[(k+1)%A.length]; for(const f of[.25,.75]){ const px=x+(x2-x)*f, py=y+(y2-y)*f, l=Math.hypot(px,py)||1, ix=px-px/l*1.1, iy=py-py/l*1.1; bolt(S.root,ix,iy,27.9,Math.PI/2,0,.5,'steel','tcover'); } });
  for(const s of[-1,1]){ const rb=add(S.root,box(1,14,1.2,.3),'alu','tcover'); rb.position.set(s*9,4,27.7); rb.rotation.z=s*.35; const rb2=add(S.root,box(1,10,1.2,.3),'alu','tcover'); rb2.position.set(s*20,20,27.7); rb2.rotation.z=-s*.78; }
  add(S.root,cylZ(1.6,2.2,24),'black','tcover').position.set(-6,-5,28.2); add(S.root,cylZ(2.4,1.2,6),'black','tcover').position.set(18,27,28);
  const cw=[toW(false,-1.9,HEAD+10.25),toW(false,1.9,HEAD+10.25),toW(true,-1.9,HEAD+10.25),toW(true,1.9,HEAD+10.25)].sort((a,b)=>a[0]-b[0]);
  const loop=[[-3.3,-.5],[cw[0][0]-3.6,cw[0][1]],[cw[0][0],cw[0][1]+3.6],[cw[1][0],cw[1][1]+3.6],[0,24],[cw[2][0],cw[2][1]+3.6],[cw[3][0],cw[3][1]+3.6],[cw[3][0]+3.6,cw[3][1]],[3.3,-.5],[0,-3.4]].map(([x,y])=>[x,y,24]);
  add(S.root,tube(loop,.42,200,true),'dark','timing');
  S.wpP=grp(S.root); S.wpP.position.set(0,13,32.4); add(S.wpP,lathe([[1,0],[4.6,0],[4.6,1.8],[1,1.8]],48),'steel','front').rotation.x=Math.PI/2; add(S.root,cylZ(3.4,5,32),'alu','front').position.set(0,13,30);
  S.alt=grp(S.root); S.alt.position.set(-15.5,24,27.5); add(S.alt,lathe([[0,-4.5],[5.6,-4.5],[6,-3.8],[6,3.8],[5.6,4.5],[0,4.5]],48),'alu','front').rotation.x=Math.PI/2;
  for(let k=0;k<20;k++){ const f=add(S.alt,box(.5,1.6,7,.1),'dark','front'); const a=k/20*Math.PI*2; f.position.set(Math.cos(a)*5.8,Math.sin(a)*5.8,0); f.rotation.z=a; }
  S.altP=grp(S.root); S.altP.position.set(-15.5,24,32.6); add(S.altP,lathe([[.6,0],[2.4,0],[2.4,1.8],[.6,1.8]],32),'steel','front').rotation.x=Math.PI/2;
  S.idl=grp(S.root); S.idl.position.set(12,22,32.4); add(S.root,cylZ(.8,5,16),'steel','front').position.set(12,22,30); add(S.idl,lathe([[.6,0],[2.6,0],[2.6,1.8],[.6,1.8]],32),'chrome','front').rotation.x=Math.PI/2;
  add(S.root,tube(PARTS.BELT,.62,240,true),'rubber','front'); const X=PARTS.extras(K,S.root,k=>({filter:'oilpan',dipstick:'oilpan',mount:'block',block:'block',harness:'plug',airintake:'intake',ac:'front'})[k]||'front'); S.acP=X.ac;
 },
 bindDock(K){ const $=K.$;
  document.querySelectorAll('#ssel button').forEach(b=>b.onclick=()=>{ T.slow=+b.dataset.s; sync(); });
  $('rpm').oninput=e=>{ T.rpm=+e.target.value; sync(); };
  $('fmis').onclick=()=>{ T.mis=!T.mis; sync(); };
  function sync(){ document.querySelectorAll('#ssel button').forEach(x=>x.classList.toggle('on',+x.dataset.s===T.slow)); $('rpm').value=T.rpm; $('rpmv').textContent=T.rpm+' rpm'; $('fmis').classList.toggle('on',T.mis); }
  K.state.sync=sync; },
 update(K,dt){ const S=K.state;
  T.t=wrap(T.t+T.rpm/60*360*T.slow*dt);
  const th=45+T.t; S.crank.rotation.z=-th*D;
  let firing=0;
  S.c.forEach(C=>{ const p=wrap(T.t-OFF[C.n]); C.p=p; const s=yAt(p); C.s=s;
   C.piston.position.y=s-.6; const top=s+3.0; C.ch.position.y=(top+HEAD)/2; C.ch.scale.y=Math.max(.05,HEAD-top);
   const st=stroke(p), dead=T.mis&&C.n===3&&st>=2;
   const col=dead?(st===2?0x8b7cf6:0x9a8fd0):SCOL[st];
   const burn=st===2&&!dead?Math.max(0,1-(p-360)/180):0; C.ch.material.emissive.setHex(burn>.05?0xff6a1a:col); C.ch.material.emissiveIntensity=.8+burn*1.2; C.ch.material.opacity=.7+burn*.25;
   C.spark.visible=!(T.mis&&C.n===3)&&p>348&&p<372; if(C.spark.visible&&!firing) firing=C.n;
   for(const [V,lf] of [[C.iv,liftI(p)],[C.ev,liftE(p)]]){ const y0=HEAD-.2, l=lf*1.6; V.v.position.y=y0-l;
     // spring sits between the head (fixed, y=28.6) and the retainer on the moving valve
     const top=31.15-l+ (y0-23.2), base=28.6; V.sp.position.y=(top+base)/2-(y0-l); V.sp.scale.y=top-base; V.ret.position.y=top-(y0-l)+.15; V.bk.position.y=top-(y0-l)+.3; }
   const a=(C.beta/D+p)*D, px=R*Math.sin(a), py=R*Math.cos(a), wx=Math.sin(C.beta)*s, wy=Math.cos(C.beta)*s;
   C.rod.position.x=px; C.rod.position.y=py; C.rod.rotation.z=-Math.atan2(wx-px,wy-py); });
  S.cams.forEach(({cam,ex})=>{ cam.children.forEach(l=>{ if(l.userData.cyl){ const p=wrap(T.t-OFF[l.userData.cyl]); l.rotation.z=-(p-(ex?610:110))/2*D; } }); });
  const sp=T.rpm*T.slow*.9; S.inf.step(sp*dt*.6); S.exftrue.step(sp*dt); S.exffalse.step(sp*dt);
  const ca=-th*D; S.wpP.rotation.z=ca*1.15; S.altP.rotation.z=ca*2.6; S.idl.rotation.z=ca*2.4; S.acP.rotation.z=ca*1.5;
  S.butter.rotation.x=Math.PI/2+.25+Math.min(1,(T.rpm-600)/5000)*1.1;
  const c3=S.c[2]; T.shake+=(((T.mis&&stroke(c3.p)===2)?1:0)-T.shake)*Math.min(1,dt*10);
  S.root.rotation.z=T.mis?T.shake*.012*Math.sin(performance.now()*.05):0;
  T.fire=firing||T.fire;
 },
 hud(){ const c1=wrap(T.t-OFF[1]); return `<div class="dial"><small>Engine</small><b>${T.rpm} rpm</b></div><div class="dial"><small>Crank</small><b>${Math.round(T.t%360)}°</b></div><div class="dial"><small>Last spark</small><b>Cyl ${T.fire||'-'}</b></div>${T.mis?`<div class="dial warn"><small>Now</small><b style="font-size:14px">Cylinder 3 not firing: shaking, flashing check-engine light (P0303)</b></div>`:''}`; },
 live(K,s){ if(!s) return []; const p=s.part, i=s.idx>0?s.idx:1, C=K.state.c[i-1], r=[];
  if(['piston','rod','chamber','ivalve','evalve','plug'].includes(p)){ const ph=wrap(T.t-OFF[i]), st=stroke(ph);
   r.push(['Cylinder',''+i],['Stroke',STK[st]+(T.mis&&i===3&&st>=2?' (no fire)':'')],['Cycle angle',Math.round(ph)+'° of 720°']);
   if(p==='piston'||p==='chamber'||p==='rod'){ const v=Math.abs(yAt(ph+1)-yAt(ph-1))/2*(T.rpm/60*360)/100; r.push(['Piston speed',v.toFixed(1)+' m/s'],['Cylinder pressure',((T.mis&&i===3&&st>=2)?Math.min(pres(ph),8):pres(ph)).toFixed(1)+' bar'],['Volume',Math.round(vol(ph))+' cc']); }
   if(p==='ivalve') r.push(['Intake valve lift',(liftI(ph)*10).toFixed(1)+' mm']);
   if(p==='evalve') r.push(['Exhaust valve lift',(liftE(ph)*10).toFixed(1)+' mm']);
   if(p==='plug') r.push(['Spark',T.mis&&i===3?'None (dead coil or plug)':ph>348&&ph<372?'FIRING':'Next at 360°']); }
  if(p==='crank'||p==='flywheel') r.push(['Crank speed',T.rpm+' rpm'],['Crank angle',Math.round(T.t%360)+'°'],['Power strokes per turn','4']);
  if(p==='cam'||p==='timing') r.push(['Cam speed',Math.round(T.rpm/2)+' rpm'],['Crank to cam','2 : 1']);
  if(p==='intake') r.push(['Air going in',(5.7*T.rpm/2*.85*1.2/1000).toFixed(1)+' kg/min']);
  if(p==='exhaust') r.push(['Exhaust pulses',Math.round(T.rpm/60*4)+' per second']);
  return r; },
 steps:[
  {t:"A V8 like your Tundra's",cam:[82,58,96],tgt:[0,12,2],body:["Eight cylinders in two banks of four, in a V. Your 2008 Tundra has a 4.7 L or 5.7 L V8 (or the 4.0 V6), and they all work like this.","Tap a piston, valve, cam or plug to see live numbers."],set:()=>{ T.mis=false; T.slow=.02; T.rpm=700; }},
  {t:"Four strokes",cam:[64,-6,46],tgt:[10,13,8],iso:['piston','rod','chamber','ivalve','evalve','plug','crank','cam'],hl:['chamber:1'],body:["Each cylinder repeats four strokes, taking two crank turns: intake, compression, power, exhaust. Watch cylinder 1 at the front right.","The chamber colour shows which: blue, purple, orange, grey."],set:()=>{ T.slow=.004; }},
  {t:"Intake",iso:['piston','rod','chamber','ivalve','evalve','plug','crank','cam'],cam:[64,-6,46],tgt:[10,13,8],hl:['ivalve:1','piston:1','intake'],body:["The piston moves down with the intake valve open, pulling in air. Fuel injectors spray fuel into the incoming air."]},
  {t:"Compression and spark",iso:['piston','rod','chamber','ivalve','evalve','plug','crank','cam'],cam:[64,-6,46],tgt:[10,13,8],hl:['piston:1','plug:1'],body:["Both valves close and the piston squeezes the mixture to about a tenth of its volume. Just before the top, the plug fires (the yellow flash)."]},
  {t:"Power",iso:['piston','rod','chamber','ivalve','evalve','plug','crank','cam'],cam:[64,-6,46],tgt:[10,13,8],hl:['piston:1','rod:1','crank'],body:["The burning mixture's pressure jumps to around 50 bar and shoves the piston down. This is the only stroke that makes power; the other three are paid for by it.","Tap the piston to watch its pressure reading."]},
  {t:"Exhaust",iso:['piston','rod','chamber','ivalve','evalve','plug','crank','cam'],cam:[64,-6,46],tgt:[10,13,8],hl:['evalve:1','exhaust'],body:["The exhaust valve opens and the rising piston pushes the burnt gas out to the exhaust manifold."]},
  {t:"Eight cylinders take turns",cam:[82,58,96],tgt:[0,12,2],body:["The cylinders fire in the order 1-8-4-3-6-5-7-2, one every 90° of crank rotation, alternating banks. That keeps the push on the crank steady and smooth.","Watch the 'Last spark' readout step through them."],set:()=>{ T.slow=.004; }},
  {t:"Crank and rods",cam:[58,4,78],tgt:[0,2,0],iso:['piston','rod','crank','flywheel'],hl:['crank','rod'],body:["Two rods share each crank pin, one from each bank. The four pins sit 90° apart (a 'cross-plane' crank).","A deep knock that rises with rpm can be a worn rod bearing: stop driving and get it checked."],set:()=>{ T.slow=.02; }},
  {t:"Cams, valves and timing",cam:[30,58,72],tgt:[0,22,18],hl:['cam','timing','ivalve','evalve'],body:["Each head has two camshafts, driven from the crank by the chain or belt at half speed. Their lobes push the valves open at the right moment.","If yours is the 4.7, it has a timing belt that Toyota schedules every 90,000 miles. The 5.7 uses a chain."]},
  {t:"A misfire",cam:[82,58,96],tgt:[0,12,2],hl:['plug:3','chamber:3'],body:["When a plug or coil fails, that cylinder stops firing. The engine shakes on every missing power stroke and the check-engine light flashes.","The code names the cylinder: P0303 is cylinder 3. Swapping its coil with a neighbour's and seeing if the code moves is a classic cheap test."],set:()=>{ T.mis=true; T.slow=.02; }},
  {t:"Say it to the mechanic",cam:[82,58,96],tgt:[0,12,2],body:["Useful phrases: \"Misfire code P0303, I swapped coils and it followed the coil.\" \"Ticking on cold start that fades as it warms\" (exhaust manifold leak). \"Rough idle and a lean code\" (vacuum leak).","Ask about compression and leak-down tests before any big engine job on a high-mileage truck."],set:()=>{ T.mis=false; }}],
 onStep(K){ K.state.sync&&K.state.sync(); }
});
}
