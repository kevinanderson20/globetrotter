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
 oilpan:{n:"Oil pan and pump",s:"Lubrication",d:"Holds the oil. The pump pushes it to the bearings, cams and chain.",f:["At 450,000 miles, regular oil changes are what got you here"]}};

const T={t:0,rpm:700,slow:.02,mis:false,shake:0,fire:0};
RIG.start({
 home:{p:[78,62,92],t:[0,8,0]}, minDist:10, maxDist:400, gridY:-22, gridSize:200, xrayDefault:true, shells:['block','head','oilpan','intake'], info:INFO,
 intro:"Tap a piston, valve, cam or spark plug. Each shows live numbers from the running engine.",
 dock:`<div class="seg" id="ssel"><button data-s=".004">1/250</button><button data-s=".02" class="on">1/50</button><button data-s=".1">1/10</button><button data-s="1">Real</button></div>
  <label class="ctl">Engine speed <input type="range" id="rpm" min="600" max="5600" step="100" value="700"><span class="val" id="rpmv">700 rpm</span></label>
  <div class="faults"><span class="lab">Try:</span><button class="btn warnbtn" id="fmis">Misfire on cylinder 3</button></div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,tube,THREE,V3}=K, S=K.state;
  S.root=grp();
  /* block, pan */
  const blk=grp(S.root);
  add(blk,box(26,14,46),'iron','block').position.set(0,0,-.5);
  for(const s of[-1,1]){ const g=grp(blk); g.rotation.z=-s*45*D; add(g,box(13,16,46),'iron','block').position.set(0,13,-.5); }
  add(S.root,box(28,8,44),'dark','oilpan').position.set(0,-13,-1);
  /* crank */
  S.crank=grp(S.root);
  add(S.crank,cylZ(2.6,50,24),'steel','crank');
  PAIROFF.forEach((o,k)=>{ const a=o*D, x=R*Math.sin(a), y=R*Math.cos(a);
    add(S.crank,cylZ(1.9,5.6,20),'chrome','crank').position.set(x,y,ZP[k]);
    for(const dz of[-3.4,3.4]){ const w=add(S.crank,box(4.6,R+6,1.4),'steel','crank'); w.position.set(x/2-Math.sin(a)*1.5,y/2-Math.cos(a)*1.5,ZP[k]+dz); w.rotation.z=-a; } });
  const fw=add(S.crank,K.exZ(K.gearShape(13.6,14.3,100,3),1.4,4),'steel','flywheel'); fw.position.z=-26;
  add(S.crank,cylZ(3,2.2,24),'dark','timing').position.z=24;
  /* cylinders */
  S.c=CYL.map(c=>{ const G=grp(S.root); G.rotation.z=-c.beta; G.position.z=c.z; const C={...c,G}; const inS=c.odd?-1:1; C.inS=inS;
   C.piston=add(G,cylY(BORE-.1,5,28),'alu','piston',c.n); for(const y of[1.4,.6]) add(C.piston,new THREE.TorusGeometry(BORE-.05,.12,6,28).rotateX(Math.PI/2),'dark','piston',c.n).position.y=y;
   C.ch=add(G,cylY(BORE-.15,1,28),{color:0x000000,metalness:0,roughness:1,transparent:true,opacity:.7,emissive:0x3d9df2,toneMapped:false},'chamber',c.n); C.ch.userData.ownEmissive=true;
   C.iv=grp(G); add(C.iv,cylY(.3,7,8),'steel','ivalve',c.n).position.y=3.5; add(C.iv,cylY(1.7,.35,20,1.1),'steel','ivalve',c.n); C.iv.position.x=inS*1.9;
   C.ev=grp(G); add(C.ev,cylY(.3,7,8),'steel','evalve',c.n).position.y=3.5; add(C.ev,cylY(1.5,.35,20,1),'dark','evalve',c.n); C.ev.position.x=-inS*1.9;
   C.plug=grp(G); C.plug.position.set(0,HEAD+2,0); add(C.plug,cylY(.55,4,10),'white','plug',c.n); add(C.plug,cylY(1.1,6,12),'black','plug',c.n).position.y=5;
   C.spark=add(G,new THREE.SphereGeometry(1.1,12,10),{color:0xffe066,metalness:0,roughness:1,emissive:0xffe066,emissiveIntensity:2,transparent:true,opacity:.9},'plug',c.n); C.spark.position.y=HEAD-.2; C.spark.userData.ownEmissive=true; C.spark.userData.nopick=true; C.spark.visible=false;
   C.rod=add(S.root,cylY(.75,1,10),'steel','rod',c.n);
   return C; });
  /* heads + cams per bank */
  S.cams=[];
  for(const odd of[true,false]){ const beta=(odd?45:-45)*D, G=grp(S.root); G.rotation.z=-beta; const inS=odd?-1:1;
   add(G,box(13,9,46),'alu','head').position.set(0,HEAD+4,-.5);
   for(const side of[inS,-inS]){ const cam=grp(G); cam.position.set(side*1.9,HEAD+8.6,0); add(cam,cylZ(.8,46,12),'steel','cam');
     CYL.filter(c=>c.odd===odd).forEach(c=>{ const l=add(cam,new THREE.SphereGeometry(1.25,14,10).scale(1,1.45,.55),'chrome','cam'); l.position.set(0,0,c.z); l.userData.cyl=c.n; l.userData.ex=side!==inS; });
     add(cam,cylZ(2.2,1,20),'dark','timing').position.z=24; S.cams.push({cam,odd,ex:side!==inS}); }
   // exhaust manifold on the outside
   const ex=[]; CYL.filter(c=>c.odd===odd).forEach(c=>ex.push([-inS*8,HEAD-1,c.z]));
   add(G,tube([...ex.slice().reverse(),[-inS*9,HEAD-6,-26]],1.4,40),'iron','exhaust');
   S['exf'+odd]=new K.Flow([...ex,[-inS*9,HEAD-6,-26]].sort((a,b)=>b[2]-a[2]),14,0x9aa3ab,.6,G); }
  /* intake plenum in the valley + throttle */
  add(S.root,box(9,6,40),'plastic','intake').position.set(0,29,-1);
  add(S.root,cylZ(3.2,6,24),'alu','intake').position.set(0,29,22);
  S.inf=new K.Flow([[0,29,30],[0,29,14],[0,29,0],[0,29,-18]],18,0x6cc0ff,.6);
  /* timing chain loop at the front */
  const camW=(odd,side)=>{ const b=(odd?45:-45)*D, x=side*1.9, y=HEAD+8.6; return [x*Math.cos(b)+y*Math.sin(b), -x*Math.sin(b)+y*Math.cos(b)]; };
  const cw=[camW(false,-1),camW(false,1),camW(true,-1),camW(true,1)].sort((a,b)=>a[0]-b[0]);
  const loop=[[-3.2,-1],[cw[0][0]-2.2,cw[0][1]],[cw[0][0],cw[0][1]+2.2],[cw[1][0],cw[1][1]+2.2],[0,HEAD+4],[cw[2][0],cw[2][1]+2.2],[cw[3][0],cw[3][1]+2.2],[cw[3][0]+2.2,cw[3][1]],[3.2,-1],[0,-3.2]].map(([x,y])=>[x,y,24]);
  add(S.root,tube(loop,.35,160,true),'dark','timing');
 },
 bindDock(K){ const $=K.$;
  document.querySelectorAll('#ssel button').forEach(b=>b.onclick=()=>{ T.slow=+b.dataset.s; sync(); });
  $('rpm').oninput=e=>{ T.rpm=+e.target.value; sync(); };
  $('fmis').onclick=()=>{ T.mis=!T.mis; sync(); };
  function sync(){ document.querySelectorAll('#ssel button').forEach(x=>x.classList.toggle('on',+x.dataset.s===T.slow)); $('rpm').value=T.rpm; $('rpmv').textContent=T.rpm+' rpm'; $('fmis').classList.toggle('on',T.mis); }
  K.state.sync=sync; },
 update(K,dt){ const S=K.state, V3=K.V3;
  T.t=wrap(T.t+T.rpm/60*360*T.slow*dt);
  const th=45+T.t; S.crank.rotation.z=-th*D;
  let firing=0;
  S.c.forEach(C=>{ const p=wrap(T.t-OFF[C.n]); C.p=p; const s=yAt(p); C.s=s;
   C.piston.position.y=s+.6; const top=s+3.1; C.ch.position.y=(top+HEAD)/2; C.ch.scale.y=Math.max(.05,HEAD-top);
   const st=stroke(p), dead=T.mis&&C.n===3&&st>=2;
   const col=dead?(st===2?0x8b7cf6:0x9a8fd0):SCOL[st]; C.ch.material.color.setHex(0);
   const burn=st===2&&!dead?Math.max(0,1-(p-360)/180):0; C.ch.material.emissive.setHex(burn>.05?0xff6a1a:col); C.ch.material.emissiveIntensity=.8+burn*1.2; C.ch.material.opacity=.7+burn*.25;
   C.spark.visible=!(T.mis&&C.n===3)&&p>348&&p<372; if(C.spark.visible&&!firing) firing=C.n;
   C.iv.position.y=HEAD-.2-liftI(p)*1.6; C.ev.position.y=HEAD-.2-liftE(p)*1.6;
   // rod from crank pin to wrist pin, world space
   const a=(C.beta/D+p)*D, pin=V3(R*Math.sin(a),R*Math.cos(a),C.z+(C.odd?0:0)), wp=V3(Math.sin(C.beta)*s,Math.cos(C.beta)*s,C.z);
   const d=wp.clone().sub(pin), l=d.length(); C.rod.position.copy(pin).add(wp).multiplyScalar(.5); C.rod.scale.set(1,l,1); C.rod.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize()); });
  // cams turn at half speed; lobes point at the valve when it is fully open
  S.cams.forEach(({cam,odd,ex})=>{ cam.children.forEach(l=>{ if(l.userData.cyl){ const p=wrap(T.t-OFF[l.userData.cyl]); l.rotation.z=(p-(ex?610:110))/2*D; } }); });
  const sp=T.rpm*T.slow*.9; S.inf.step(sp*dt*.6); S.exftrue.step(sp*dt); S.exffalse.step(sp*dt);
  // misfire shake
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
  {t:"A V8 like your Tundra's",cam:[78,62,92],tgt:[0,8,0],body:["Eight cylinders in two banks of four, in a V. Your 2008 Tundra has a 4.7 L or 5.7 L V8 (or the 4.0 V6), and they all work like this.","Tap a piston, valve, cam or plug to see live numbers."],set:()=>{ T.mis=false; T.slow=.02; T.rpm=700; }},
  {t:"Four strokes",cam:[60,48,70],tgt:[6,14,14],iso:['piston','rod','chamber','ivalve','evalve','plug','crank','cam'],hl:['chamber:1'],body:["Each cylinder repeats four strokes, taking two crank turns: intake, compression, power, exhaust. Watch cylinder 1 at the front right.","The chamber colour shows which: blue, purple, orange, grey."],set:()=>{ T.slow=.004; }},
  {t:"Intake",cam:[60,48,70],tgt:[6,14,14],hl:['ivalve:1','piston:1','intake'],body:["The piston moves down with the intake valve open, pulling in air. Fuel injectors spray fuel into the incoming air."]},
  {t:"Compression and spark",cam:[60,48,70],tgt:[6,14,14],hl:['piston:1','plug:1'],body:["Both valves close and the piston squeezes the mixture to about a tenth of its volume. Just before the top, the plug fires (the yellow flash)."]},
  {t:"Power",cam:[60,48,70],tgt:[6,14,14],hl:['piston:1','rod:1','crank'],body:["The burning mixture's pressure jumps to around 50 bar and shoves the piston down. This is the only stroke that makes power; the other three are paid for by it.","Tap the piston to watch its pressure reading."]},
  {t:"Exhaust",cam:[60,48,70],tgt:[6,14,14],hl:['evalve:1','exhaust'],body:["The exhaust valve opens and the rising piston pushes the burnt gas out to the exhaust manifold."]},
  {t:"Eight cylinders take turns",cam:[78,62,92],tgt:[0,8,0],body:["The cylinders fire in the order 1-8-4-3-6-5-7-2, one every 90° of crank rotation, alternating banks. That keeps the push on the crank steady and smooth.","Watch the 'Last spark' readout step through them."],set:()=>{ T.slow=.004; }},
  {t:"Crank and rods",cam:[58,4,78],tgt:[0,2,0],iso:['piston','rod','crank','flywheel'],hl:['crank','rod'],body:["Two rods share each crank pin, one from each bank. The four pins sit 90° apart (a 'cross-plane' crank).","A deep knock that rises with rpm can be a worn rod bearing: stop driving and get it checked."],set:()=>{ T.slow=.02; }},
  {t:"Cams, valves and timing",cam:[30,58,72],tgt:[0,22,18],hl:['cam','timing','ivalve','evalve'],body:["Each head has two camshafts, driven from the crank by the chain or belt at half speed. Their lobes push the valves open at the right moment.","If yours is the 4.7, it has a timing belt that Toyota schedules every 90,000 miles. The 5.7 uses a chain."]},
  {t:"A misfire",cam:[78,62,92],tgt:[0,8,0],hl:['plug:3','chamber:3'],body:["When a plug or coil fails, that cylinder stops firing. The engine shakes on every missing power stroke and the check-engine light flashes.","The code names the cylinder: P0303 is cylinder 3. Swapping its coil with a neighbour's and seeing if the code moves is a classic cheap test."],set:()=>{ T.mis=true; T.slow=.02; }},
  {t:"Say it to the mechanic",cam:[78,62,92],tgt:[0,8,0],body:["Useful phrases: \"Misfire code P0303, I swapped coils and it followed the coil.\" \"Ticking on cold start that fades as it warms\" (exhaust manifold leak). \"Rough idle and a lean code\" (vacuum leak).","Ask about compression and leak-down tests before any big engine job on a high-mileage truck."],set:()=>{ T.mis=false; }}],
 onStep(K){ K.state.sync&&K.state.sync(); }
});
}
