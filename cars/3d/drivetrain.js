/* Drivetrain: engine -> clutch -> 5-speed gearbox (constant mesh, collars) -> driveshaft + U-joints -> ring & pinion -> differential -> axles -> wheels.
   Driveline runs along Z (front of the truck is +Z). Units: cm. Speeds are real (rad/s); visual rotation is scaled down by VS. */
{
const D=RIG.D, VS=.05, FINAL=3.73, RT=.39;
const CI=1.5, PAIRS={1:[6.3,2.7],2:[5.25,3.75],3:[4.345,4.655],5:[3.13,5.87]}, RRM=5.6, RRC=2.8, RID=2.2;
const RATIO={R:-(CI*RRM/RRC),N:0,1:3.5,2:2.1,3:1.4,4:1.0,5:0.8};
const GZ={in:44,3:36,2:31,1:23,5:18,R:10}, COL={A:40,B:27,C:14};
const INFO={
 engine:{n:"Engine",s:"Power source",d:"Makes power at the crankshaft. It only works well in a band of roughly 1,000-5,000 rpm, so it needs gears to drive the truck from a standstill to highway speed.",f:["The engine always spins the same way; gears and the differential do the rest"]},
 flywheel:{n:"Flywheel",s:"Clutch",d:"Heavy disc bolted to the crankshaft. It smooths the engine's pulses and is the surface the clutch disc grips.",f:["The starter motor's gear meshes with the teeth around its edge"]},
 clutch:{n:"Clutch",s:"Clutch",d:"A friction disc squeezed between the flywheel and a spring-loaded pressure plate. Press the pedal and the pressure plate backs off, disconnecting the engine so you can change gear or stop.",f:["A slipping clutch: revs rise but the truck doesn't speed up","Your Tundra is automatic: a fluid torque converter does this job instead"]},
 input:{n:"Input shaft",s:"Gearbox",d:"Turned by the clutch disc. Its gear is always meshed with the countershaft.",f:["Spins at engine speed whenever the clutch is engaged"]},
 counter:{n:"Countershaft",s:"Gearbox",d:"A shaft of gears driven by the input shaft. Every countershaft gear is always meshed with a gear on the output shaft.",f:["In neutral it still spins, which is why gear oil gets churned even when stopped with the engine running"]},
 gears:{n:"Output-shaft gears",s:"Gearbox",d:"Each forward gear spins freely on the output shaft, driven by the countershaft, until a collar locks it to the shaft. Big gear on the output side means low gear: lots of torque, low speed.",f:["All gears are always meshed: that's called constant mesh","Helical (angled) teeth in real gearboxes run quieter than the straight teeth drawn here"]},
 collar:{n:"Shift collars (synchros)",s:"Gearbox",d:"Splined collars that slide along the output shaft. Sliding one against a gear locks that gear to the shaft, choosing the gear. Synchronizer rings first match the speeds so it engages without grinding.",f:["Grinding on a shift means the synchro couldn't match speeds: clutch not fully in, or worn synchros","4th here is direct: the collar locks input to output, 1:1"]},
 idler:{n:"Reverse idler",s:"Gearbox",d:"An extra gear between the countershaft and the reverse gear. One more gear in the chain flips the direction, so the output turns backwards.",f:["Reverse usually has straight-cut teeth, which is why it whines"]},
 output:{n:"Output shaft",s:"Gearbox",d:"Carries the gears and collars and sends the chosen speed out the back of the gearbox to the driveshaft.",f:[]},
 case:{n:"Gearbox case",s:"Gearbox",d:"Holds the shafts in bearings and the gear oil the gears run in.",f:["Gear oil or transmission fluid both cools and lubricates"]},
 ujoint:{n:"U-joints",s:"Driveshaft",d:"Cross-shaped joints at each end of the driveshaft. They let it turn while bending at an angle, because the axle moves up and down on the springs.",f:["A worn U-joint can clunk when shifting into drive or squeak at low speed","Some have grease fittings"]},
 driveshaft:{n:"Driveshaft",s:"Driveshaft",d:"A spinning steel tube carrying power from the gearbox to the rear axle. It turns at output-shaft speed, several times faster than the wheels.",f:["A vibration that rises with speed can be an unbalanced driveshaft or worn U-joint"]},
 pinion:{n:"Pinion gear",s:"Differential",d:"Small gear on the end of the driveshaft. It turns the drive 90° by meshing with the big ring gear.",f:["A whine that changes on and off the gas often comes from worn ring and pinion gears"]},
 ring:{n:"Ring gear",s:"Differential",d:"The big gear bolted to the differential carrier. Pinion and ring together make the final drive ratio, 3.73:1 here: the driveshaft turns 3.73 times for each wheel turn.",f:["Trucks often use 3.73-4.30 gears; lower (higher number) tows better but revs higher on the highway"]},
 carrier:{n:"Differential carrier",s:"Differential",d:"The case bolted to the ring gear. It carries the spider gears around with it.",f:[]},
 spider:{n:"Spider gears",s:"Differential",d:"Small gears on a cross pin inside the carrier. Going straight they don't spin on their pin at all. In a turn they spin, letting one side gear (and wheel) go faster than the other.",f:["This is what lets the outside wheel cover more ground in a turn without scrubbing the tires"]},
 side:{n:"Side gears",s:"Differential",d:"One on the inner end of each axle shaft, meshed with the spider gears.",f:[]},
 axle:{n:"Axle shafts",s:"Axle",d:"Steel shafts from the side gears out to each wheel.",f:["A leaking axle seal leaves gear oil on the inside of the wheel"]},
 housing:{n:"Axle housing",s:"Axle",d:"The solid rear axle tube with the round 'pumpkin' in the middle holding the differential and its gear oil.",f:["Gear oil service is commonly every 30,000-60,000 miles on a truck that tows"]},
 wheel:{n:"Wheels",s:"Axle",d:"Where the turning finally meets the road.",f:["In a turn the outside wheel travels farther, so it has to spin faster"]}};

const T={gear:2,collar:{A:0,B:-1,C:0},rpm:1500,clutch:0,turn:0,ice:false,wIn:0,wOut:0,wL:0,wR:0,v:0,a:{eng:0,in:0,cs:0,id:0,ds:0,car:0,sp:0,L:0,R:0},gearAng:{},msg:""};
const COLT={R:['C',1],N:null,1:['B',1],2:['B',-1],3:['A',1],4:['A',-1],5:['C',-1]};
RIG.start({
 home:{p:[250,150,70],t:[0,-6,-4]}, minDist:10, maxDist:600, gridY:-42, gridSize:400, xrayDefault:true, shells:["case","housing","wheel"], info:INFO,
 intro:"Pick a gear and watch which gears turn and how fast. Tap any part for live speeds.",
 dock:`<div class="seg" id="gsel">${['R','N','1','2','3','4','5'].map(g=>`<button data-g="${g}" class="${g==='2'?'on':''}">${g}</button>`).join('')}</div>
   <label class="ctl">Engine <input type="range" id="rpm" min="700" max="4500" step="50" value="1500"><span class="val" id="rpmv">1500 rpm</span></label>
   <label class="ctl">Clutch pedal <input type="range" id="clu" min="0" max="100" value="0"><span class="val" id="cluv">up</span></label>
   <div class="row"><div class="seg" id="tsel"><button data-t="-1">Left turn</button><button data-t="0" class="on">Straight</button><button data-t="1">Right turn</button></div><button class="btn warnbtn" id="ice">One wheel on ice</button></div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,exZ,exX,gearShape,THREE}=K; const S=K.state;
  const gearZ=(par,r,w,mk,part)=>add(par,exZ(gearShape(r-.28,r+.18,Math.max(10,Math.round(r*5.2)),.85),w,8),mk,part);
  /* engine and clutch */
  const eng=add(grp(),box(34,30,36),'alu','engine'); eng.position.set(0,6,80);
  add(grp(),box(30,6,30),'iron','engine').position.set(0,24,80);
  S.crank=grp(); S.crank.position.set(0,0,0);
  const pul=add(S.crank,cylZ(5.5,3,32),'dark','engine'); pul.position.z=99.5;
  for(let k=0;k<6;k++){ const m=add(S.crank,box(1,3,3.2),'dark','engine'); m.position.set(4.2*Math.cos(k),4.2*Math.sin(k),99.5); }
  const fw=add(S.crank,exZ(gearShape(14,14.6,90,.9),2.2,6),'iron','flywheel'); fw.position.z=60;
  S.pp=grp(S.crank); add(S.pp,cylZ(13,2,48),'steel','clutch').position.z=0; S.pp.position.z=54.6;
  for(let k=0;k<12;k++){ const f=add(S.pp,box(.8,7,.4),'steel','clutch'); f.position.set(6*Math.cos(k/12*Math.PI*2),6*Math.sin(k/12*Math.PI*2),-1.4); f.rotation.z=k/12*Math.PI*2+Math.PI/2; }
  /* gearbox case */
  add(grp(),new THREE.CylinderGeometry(16,16,50,48,1,true).rotateX(Math.PI/2),'alu','case').position.set(0,-4.5,31);
  add(grp(),new THREE.CylinderGeometry(15,9,8,48,1,true).rotateX(Math.PI/2),'alu','case').position.set(0,-2,59);
  /* input shaft + disc + drive gear */
  S.inS=grp(); add(S.inS,cylZ(.9,18,16),'steel','input').position.z=50; add(S.inS,cylZ(11.5,.8,48),'pad','clutch').position.z=57.3; add(S.inS,cylZ(5,.9,32),'steel','clutch').position.z=57.3;
  gearZ(S.inS,3.6,2.6,'steel','input').position.z=GZ.in;
  /* countershaft */
  S.cs=grp(); S.cs.position.y=-9; add(S.cs,cylZ(.9,38,16),'steel','counter').position.z=27;
  gearZ(S.cs,5.4,2.6,'iron','counter').position.z=GZ.in;
  for(const g of[1,2,3,5]){ gearZ(S.cs,PAIRS[g][1],2.4,'iron','counter').position.z=GZ[g]; }
  gearZ(S.cs,RRC,2.2,'iron','counter').position.z=GZ.R;
  /* output shaft, free gears, collars */
  S.outS=grp(); add(S.outS,cylZ(.9,40,16),'steel','output').position.z=22;
  S.free={};
  for(const g of[1,2,3,5]){ const fg=grp(); fg.position.z=GZ[g]; gearZ(fg,PAIRS[g][0],2.4,'steel','gears'); add(fg,cylZ(1.6,3.2,20),'dark','gears'); S.free[g]=fg; }
  { const fg=grp(); fg.position.z=GZ.R; gearZ(fg,RRM,2.2,'steel','gears'); S.free.R=fg; }
  S.col={}; for(const [k,z] of Object.entries(COL)){ const c=grp(S.outS); c.position.z=z; add(c,cylZ(2.6,2.2,24),'brass','collar'); add(c,new THREE.TorusGeometry(2.7,.35,8,24),'dark','collar').position.z=0; S.col[k]=c; }
  /* reverse idler: meshes main R gear (0,0) and countershaft R gear (0,-9) */
  { const a=RRM+RID, b=RRC+RID, d=9, y=-(a*a-b*b+d*d)/(2*d), x=Math.sqrt(Math.max(0,a*a-y*y)); S.idP=[x,y]; S.id=grp(); S.id.position.set(x,y,GZ.R); gearZ(S.id,RID,2.2,'iron','idler'); add(S.id,cylZ(.6,4,12),'steel','idler'); }
  /* driveshaft with U-joints; slight downward angle to the pinion */
  const ujoint=(par)=>{ const u=grp(par); add(u,box(5.4,.9,.9),'chrome','ujoint'); add(u,box(.9,5.4,.9),'chrome','ujoint'); for(const s of[-1,1]){ add(u,cylX(.75,1.2,12),'dark','ujoint').position.x=s*2.6; add(u,cylY(.75,1.2,12),'dark','ujoint').position.y=s*2.6; } return u; };
  S.ds=grp(); S.ds.position.set(0,0,4); const dz=-80, dy=-5, len=Math.hypot(dz,dy); S.ds.rotation.x=Math.atan2(dy,-dz)*-1;
  S.dsSpin=grp(S.ds); add(S.dsSpin,cylZ(3.2,len-8,32),'paint','driveshaft').position.z=-len/2; S.uj1=ujoint(S.dsSpin); S.uj1.position.z=-1; S.uj2=ujoint(S.dsSpin); S.uj2.position.z=-len+1;
  const yoke=add(S.outS,cylZ(2.2,6,20),'steel','output'); yoke.position.z=4;
  /* rear axle: housing, pinion, ring, carrier, spiders, sides, axles, wheels */
  const AZ=-90, AY=-6;
  add(grp(),new THREE.SphereGeometry(15,32,20),'iron','housing').position.set(0,AY,AZ);
  for(const s of[-1,1]){ add(grp(),new THREE.CylinderGeometry(4.2,4.2,44,24,1,true).rotateZ(Math.PI/2),'iron','housing').position.set(s*36,AY,AZ); }
  add(grp(),new THREE.CylinderGeometry(5,7,12,24,1,true).rotateX(Math.PI/2),'iron','housing').position.set(0,AY,AZ+15);
  S.pin=grp(); S.pin.position.set(0,AY,AZ+9.5); add(S.pin,cylZ(3.4,5,24,2.2),'steel','pinion'); add(S.pin,exZ(gearShape(3,3.6,10,.6),4,6),'steel','pinion').position.z=-.6; add(S.pin,cylZ(1.2,12,12),'steel','pinion').position.z=7;
  S.car=grp(); S.car.position.set(0,AY,AZ);
  const ringG=add(S.car,exX(gearShape(11.2,12,41,7),2.2,6),'steel','ring'); ringG.position.x=-5.2;
  add(S.car,new THREE.CylinderGeometry(7,7,9,32,1,true).rotateZ(Math.PI/2),'iron','carrier');
  add(S.car,cylY(.6,12,12),'steel','spider');
  S.sp=[]; for(const s of[-1,1]){ const g=grp(S.car); g.position.y=s*4.2; add(g,cylY(2.6,1.6,18,1.4).rotateX(s<0?Math.PI:0),'steel','spider'); S.sp.push(g); }
  S.side={}; for(const s of[-1,1]){ const g=grp(); g.position.set(s*3.2,AY,AZ); add(g,cylX(3.4,1.6,20,2).rotateZ(s<0?Math.PI:0),'chrome','side'); add(g,cylX(1.1,52,14),'steel','axle').position.x=s*27; S.side[s]=g; }
  S.wh={}; for(const s of[-1,1]){ const w=grp(); w.position.set(s*60,AY,AZ); add(w,new THREE.TorusGeometry(30,9,16,48).rotateY(Math.PI/2),'rubber','wheel'); add(w,cylX(21,16,40),'chrome','wheel'); for(let k=0;k<6;k++){ const sp=add(w,box(17,3,3),'black','wheel'); sp.rotation.x=k/6*Math.PI*2; sp.position.set(0,0,0); } S.wh[s]=w; }
  S.idler=S.id;
 },
 bindDock(K){ const $=K.$;
  document.querySelectorAll('#gsel button').forEach(b=>b.onclick=()=>{ T.gear=b.dataset.g==='R'||b.dataset.g==='N'?b.dataset.g:+b.dataset.g; document.querySelectorAll('#gsel button').forEach(x=>x.classList.toggle('on',x===b)); });
  $('rpm').oninput=e=>{ T.rpm=+e.target.value; $('rpmv').textContent=T.rpm+' rpm'; };
  $('clu').oninput=e=>{ T.clutch=+e.target.value/100; $('cluv').textContent=T.clutch<.1?'up':T.clutch>.9?'down':Math.round(T.clutch*100)+'%'; };
  document.querySelectorAll('#tsel button').forEach(b=>b.onclick=()=>{ T.turn=+b.dataset.t; document.querySelectorAll('#tsel button').forEach(x=>x.classList.toggle('on',x===b)); });
  $('ice').onclick=()=>{ T.ice=!T.ice; $('ice').classList.toggle('on',T.ice); };
  K.state.syncDock=()=>{ document.querySelectorAll('#gsel button').forEach(x=>x.classList.toggle('on',x.dataset.g===String(T.gear))); document.querySelectorAll('#tsel button').forEach(x=>x.classList.toggle('on',+x.dataset.t===T.turn)); $('ice').classList.toggle('on',T.ice); $('rpm').value=T.rpm; $('rpmv').textContent=T.rpm+' rpm'; $('clu').value=T.clutch*100; $('cluv').textContent=T.clutch<.1?'up':'down'; }; },
 update(K,dt){ const S=K.state; if(!dt) return;
  const wE=T.rpm/60*2*Math.PI, ratio=RATIO[T.gear], engaged=T.clutch<.5&&T.gear!=='N';
  // vehicle: wheels driven when engaged, otherwise coast down
  const wCarTarget=engaged?wE/(ratio*FINAL):null;
  let wCar=T.wCar||0;
  if(T.ice){ wCar=engaged?wE/(ratio*FINAL):wCar*(1-dt*.4); }
  else if(engaged) wCar+=(wCarTarget-wCar)*Math.min(1,dt*1.6); else wCar*=(1-dt*.25);
  if(T.ice){ T.wL=0; T.wR=2*wCar; } else { T.wL=wCar*(1-.18*T.turn); T.wR=wCar*(1+.18*T.turn); }
  T.wCar=wCar; const wOut=wCar*FINAL; T.wOut=wOut;
  T.wIn=engaged?wE:(T.gear==='N'?T.wIn*(1-dt*.8)*(T.clutch<.5?0:1)+(T.clutch<.5?wE:0):wOut*ratio);
  const wCs=-T.wIn*3.6/5.4;
  T.v=T.ice?0:Math.abs((T.wL+T.wR)/2)*RT*3.6;
  T.msg=T.ice&&engaged?'Stuck: the open differential sends power to the wheel with no grip':T.clutch>.5?'Clutch in: engine disconnected':T.gear==='N'?'Neutral: no gear locked':'';
  // collars slide toward the chosen gear
  const want=COLT[T.gear]; for(const c of['A','B','C']){ const tgt=want&&want[0]===c?want[1]:0; T.collar[c]+=(tgt-T.collar[c])*Math.min(1,dt*8); S.col[c].position.z=COL[c]+T.collar[c]*1.7; }
  // visual angles
  const A=T.a; A.eng+=wE*dt*VS; A.in+=T.wIn*dt*VS; A.cs+=wCs*dt*VS; A.out=(A.out||0)+wOut*dt*VS;
  S.crank.rotation.z=A.eng; S.inS.rotation.z=A.in; S.cs.rotation.z=A.cs; S.outS.rotation.z=A.out;
  for(const g of[1,2,3,5]){ const w=-wCs*PAIRS[g][1]/PAIRS[g][0]; T.gearAng[g]=(T.gearAng[g]||0)+w*dt*VS; S.free[g].rotation.z=T.gear===g?A.out:T.gearAng[g]; }
  const wId=-wCs*RRC/RID; A.id+=wId*dt*VS; S.id.rotation.z=A.id; const wR=-wId*RID/RRM; T.gearAng.R=(T.gearAng.R||0)+wR*dt*VS; S.free.R.rotation.z=T.gear==='R'?A.out:T.gearAng.R;
  S.pp.position.z=54.6+T.clutch*.9;
  A.ds+=wOut*dt*VS; S.dsSpin.rotation.z=A.ds; S.pin.rotation.z=A.ds;
  A.car+=wCar*dt*VS; S.car.rotation.x=A.car;
  A.L+=T.wL*dt*VS; A.R+=T.wR*dt*VS; S.side[-1].rotation.x=A.L; S.side[1].rotation.x=A.R; S.wh[-1].rotation.x=A.L; S.wh[1].rotation.x=A.R;
  const wSp=(T.wR-T.wL)/2*3.4/2.6; A.sp+=wSp*dt*VS; S.sp[0].rotation.y=A.sp; S.sp[1].rotation.y=-A.sp;
 },
 hud(K){ const r=RATIO[T.gear]; return `<div class="dial"><small>Gear</small><b>${T.gear}</b></div><div class="dial"><small>Engine</small><b>${T.rpm} rpm</b></div><div class="dial"><small>Driveshaft</small><b>${Math.round(Math.abs(T.wOut)*60/(2*Math.PI))} rpm</b></div><div class="dial"><small>Speed</small><b>${Math.round(T.v)} km/h</b></div>${T.msg?`<div class="dial warn"><small>Now</small><b style="font-size:14px">${T.msg}</b></div>`:''}`; },
 live(K,s){ if(!s) return []; const p=s.part, rpm=w=>Math.round(Math.abs(w)*60/(2*Math.PI))+' rpm', r=[];
  if(['engine','flywheel','clutch','input'].includes(p)) r.push(['Engine',T.rpm+' rpm'],['Input shaft',rpm(T.wIn)],['Clutch',T.clutch>.5?'Disengaged':'Engaged']);
  if(['counter','gears','collar','idler','output','case'].includes(p)) r.push(['Gear',String(T.gear)],['Gearbox ratio',T.gear==='N'?'none':Math.abs(RATIO[T.gear]).toFixed(2)+':1'+(T.gear==='R'?' (reversed)':'')],['Output shaft',rpm(T.wOut)],['Torque at output',T.gear==='N'?'0':'× '+Math.abs(RATIO[T.gear]).toFixed(1)]);
  if(['ujoint','driveshaft','pinion'].includes(p)) r.push(['Driveshaft',rpm(T.wOut)]);
  if(['ring','carrier','spider','side','pinion'].includes(p)) r.push(['Final drive','3.73:1'],['Carrier',rpm((T.wL+T.wR)/2)],['Spider gears',Math.abs(T.wR-T.wL)>.01?'Spinning (turning)':'Not spinning (straight)']);
  if(['side','axle','wheel','housing'].includes(p)) r.push(['Left wheel',rpm(T.wL)],['Right wheel',rpm(T.wR)],['Truck speed',Math.round(T.v)+' km/h']);
  if(['engine','gears','collar'].includes(p)&&T.gear!=='N') r.push(['Overall ratio',(Math.abs(RATIO[T.gear])*FINAL).toFixed(1)+':1']);
  return r; },
 steps:[
  {t:"Engine to wheels",cam:[250,150,70],tgt:[0,-6,-4],body:["Power goes engine, clutch, gearbox, driveshaft, differential, axles, wheels. Pick a gear and watch the speeds change at each stage.","X-ray shows the gears inside the gearbox case and the differential housing."],set:()=>{ T.gear=2; T.rpm=1500; T.clutch=0; T.turn=0; T.ice=false; }},
  {t:"Why gears",cam:[52,26,58],tgt:[0,-4,28],hl:["gears","counter"],body:["An engine makes useful power only between about 1,000 and 5,000 rpm. Low gears trade speed for torque to get the truck moving; high gears let it cruise with the engine relaxed.","Try 1st, then 5th, at the same engine rpm and compare the driveshaft speed."],set:()=>{ T.gear=1; T.rpm=2000; }},
  {t:"The clutch",cam:[48,22,88],tgt:[0,0,56],hl:["clutch","flywheel"],body:["The clutch disc is squeezed between the flywheel and the pressure plate. Press the pedal and the pressure plate backs off, so the engine spins but the gearbox doesn't.","Slide the clutch pedal down and watch the input shaft stop. Your Tundra is an automatic: a fluid torque converter does this job."]},
  {t:"Always meshed",cam:[46,10,40],tgt:[0,-6,28],hl:["input","counter"],body:["The input gear drives the countershaft, and every countershaft gear drives a gear on the output shaft. All the gears turn all the time.","The output-shaft gears spin freely at their own speeds until one is locked."],set:()=>{ T.gear='N'; T.clutch=0; }},
  {t:"Collars pick the gear",cam:[40,16,36],tgt:[0,-2,28],hl:["collar"],body:["Brass collars slide along the output shaft. Pushing one against a gear locks that gear to the shaft, and only then does it drive the truck.","Click through the gears: see which collar moves and which gear starts turning with the shaft. 4th locks the input straight to the output: 1:1."],set:()=>{ T.gear=3; }},
  {t:"Reverse",cam:[40,0,22],tgt:[4,-6,10],hl:["idler"],body:["Reverse adds one more gear, the idler, between the countershaft and the reverse gear. An extra gear flips the direction.","Select R and watch the driveshaft spin the other way."],set:()=>{ T.gear='R'; }},
  {t:"Driveshaft and U-joints",cam:[60,20,-30],tgt:[0,-3,-40],hl:["driveshaft","ujoint"],body:["The driveshaft spins much faster than the wheels. U-joints at each end let it keep turning while the axle moves up and down on the springs.","Worn U-joints clunk when you shift into drive."],set:()=>{ T.gear=4; T.rpm=2200; }},
  {t:"Ring and pinion",cam:[30,24,-62],tgt:[0,-6,-88],hl:["pinion","ring"],body:["The pinion turns the ring gear and turns the drive 90°. With 3.73 gears the driveshaft turns 3.73 times for each wheel turn, one last torque multiplier.","Tap the ring gear to see the speeds."]},
  {t:"The differential in a turn",cam:[24,40,-50],tgt:[0,-6,-90],hl:["spider","side"],body:["In a turn the outside wheel travels farther than the inside one. The spider gears spin on their pin to let the two sides turn at different speeds.","Choose Left turn or Right turn and compare the wheel speeds. Going straight, the spider gears don't spin at all."],set:()=>{ T.turn=-1; T.gear=2; T.rpm=1500; }},
  {t:"One wheel on ice",cam:[40,60,-10],tgt:[0,-6,-90],hl:["wheel","spider"],body:["An open differential always sends equal torque to both sides. If one wheel is on ice, that's almost no torque, so the icy wheel spins twice as fast and the gripping wheel does nothing.","That's why trucks get stuck with one wheel spinning. Limited-slip and locking differentials fix it; many trucks use the brakes on the spinning wheel to send power across (traction control)."],set:()=>{ T.turn=0; T.ice=true; }},
  {t:"Your Tundra's automatic",cam:[250,150,70],tgt:[0,-6,-4],hl:["clutch","gears"],body:["Your truck has a 6-speed automatic. A torque converter (a fluid coupling) replaces the clutch, and planetary gearsets with clutch packs replace the sliding collars, all switched by the transmission computer.","Same job: pick a ratio that keeps the engine in its happy range. The driveshaft and differential are just like this."],set:()=>{ T.ice=false; T.gear=3; }}],
 onStep(K){ K.state.syncDock&&K.state.syncDock(); }
});
}
