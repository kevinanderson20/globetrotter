/* Whole-truck hub: a full-size pickup on a ladder frame. Tap a system, then open its detailed animation.
   Z = forward, Y = up. 1 unit = 2 cm. */
{
const L={engine:['engine.html','engine'],radiator:['cooling.html','cooling system'],fan:['cooling.html','cooling system'],battery:['electrical.html','starting and charging'],alt:['electrical.html','starting and charging'],starter:['electrical.html','starting and charging'],
 trans:['drivetrain.html','drivetrain'],dshaft:['drivetrain.html','drivetrain'],axle:['drivetrain.html','drivetrain'],brake:['brakes.html','brakes'],booster:['brakes.html','brakes'],fsusp:['suspension.html','steering and suspension'],steer:['suspension.html','steering and suspension']};
const INFO={
 body:{n:"Body",s:"Structure",d:"Cab, hood, fenders and bed. On a body-on-frame truck it sits on rubber mounts on top of the frame.",f:["Switch to Solid to see the outside, X-ray to see the systems"]},
 frame:{n:"Ladder frame",s:"Structure",d:"Two steel rails joined by crossmembers. Everything bolts to it; it carries towing and payload loads.",f:["Toyota recalled and replaced many 2000s Tundra frames for rust. Worth checking yours"]},
 engine:{n:"Engine",s:"Engine",d:"The V8 (or V6) up front makes power by burning fuel in eight cylinders.",f:[]},
 radiator:{n:"Radiator",s:"Cooling",d:"Sheds the engine's heat into the air at the front of the truck.",f:[]},
 fan:{n:"Cooling fan",s:"Cooling",d:"Belt-driven with a clutch. Pulls air through the radiator when moving slowly.",f:[]},
 battery:{n:"Battery",s:"Electrical",d:"12 V battery under the hood, driver's side front on most Tundras.",f:[]},
 alt:{n:"Alternator",s:"Electrical",d:"Belt-driven generator that recharges the battery and runs the electrics.",f:[]},
 starter:{n:"Starter",s:"Electrical",d:"Spins the engine to start it. Mounted low on the back of the engine.",f:[]},
 trans:{n:"Transmission",s:"Drivetrain",d:"Your 2008 is an automatic (5- or 6-speed depending on engine). It picks the gear so the engine stays in its useful rpm range.",f:["Fluid should be red and not smell burnt"]},
 tcase:{n:"Transfer case (4x4)",s:"Drivetrain",d:"On a 4x4, splits power to the front axle too and has a low range for crawling.",f:[]},
 dshaft:{n:"Driveshaft",s:"Drivetrain",d:"Spins from the transmission back to the rear axle, with U-joints at each end.",f:["A clunk when shifting into drive can be a worn U-joint"]},
 axle:{n:"Rear axle and differential",s:"Drivetrain",d:"The differential turns the drive 90° to the wheels and lets them spin at different speeds in turns.",f:["Gear oil should be changed when towing a lot"]},
 brake:{n:"Brakes",s:"Brakes",d:"Discs at all four wheels on the 2007+ Tundra. Calipers squeeze pads onto the rotors.",f:[]},
 booster:{n:"Brake booster and master cylinder",s:"Brakes",d:"On the firewall behind the engine. Turns your foot's push into hydraulic pressure.",f:[]},
 fsusp:{n:"Suspension",s:"Steering and suspension",d:"Independent double-wishbone front with coil-overs; leaf springs and shocks at the rear.",f:[]},
 steer:{n:"Steering",s:"Steering and suspension",d:"Rack-and-pinion with power assist, linked to the steering wheel by a shaft.",f:[]},
 tire:{n:"Wheels and tires",s:"Wheels",d:"The only part touching the road. Check pressures monthly; the correct number is on the driver's door jamb.",f:[]},
 exhaust:{n:"Exhaust",s:"Exhaust",d:"Manifolds, catalytic converters, muffler and tailpipe. Cleans and quiets the exhaust.",f:["Loud rumble or ticking: a leak. Rattle underneath: a loose heat shield"]},
 fuel:{n:"Fuel tank",s:"Fuel",d:"Holds about 100 L (26 gal). The fuel pump sits inside it.",f:["A whining pump or hard starting after it sits can mean the pump is weak"]}};
const SYS=[['engine','Engine'],['radiator','Cooling'],['battery','Starting & charging'],['dshaft','Drivetrain'],['brake','Brakes'],['fsusp','Steering & suspension']];
const T={a:0,eng:0};
RIG.start({
 home:{p:[270,170,270],t:[0,40,0]}, minDist:40, maxDist:1000, gridY:0, gridSize:700, xrayDefault:true, shells:['body'], info:INFO, links:L,
 intro:"Tap any glowing system to learn what it is, then open its detailed animation.",
 dock:`<div class="faults sysgrid">${SYS.map(([p,n])=>`<button class="btn" data-go="${p}">${n}</button>`).join('')}</div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,tube,THREE,V3}=K, S=K.state;
  /* frame */
  for(const s of[-1,1]) add(grp(),box(5,9,290),'frame','frame').position.set(s*22,30,-5);
  for(const z of[118,60,0,-60,-125]) add(grp(),box(44,6,6),'frame','frame').position.set(0,30,z);
  /* wheels, brakes */
  S.wh=[]; for(const zx of[[92,1],[92,-1],[-92,1],[-92,-1]]){ const [z,s]=zx, g=grp(); g.position.set(s*44,20,z);
   const sp=grp(g); add(sp,new THREE.TorusGeometry(15,5.6,14,40).rotateY(Math.PI/2),'rubber','tire'); add(sp,cylX(11,10,28),'chrome','tire');
   for(let k=0;k<6;k++){ const b=add(sp,box(10.4,2,1.6),'steel','tire'); b.position.set(0,Math.cos(k*1.047)*7,Math.sin(k*1.047)*7); }
   add(g,cylX(9,1.6,28),'iron','brake').position.x=-s*5.5; add(g,box(4,6,7),'red','brake').position.set(-s*6,6,-5);
   S.wh.push(sp); }
  /* front suspension + steering */
  for(const s of[-1,1]){ add(grp(),tube([[s*20,18,100],[s*36,18,93],[s*20,18,84]],1.2,20),'iron','fsusp'); add(grp(),tube([[s*22,30,98],[s*34,30,93],[s*22,30,88]],1,20),'iron','fsusp');
   add(grp(),cylY(2.6,22,14),'yellow','fsusp').position.set(s*28,32,92); add(grp(),new THREE.TorusGeometry(3.4,.6,6,20).rotateX(Math.PI/2).scale(1,1,1),'spring','fsusp').position.set(s*28,36,92); }
  add(grp(),cylX(1.8,46,12),'alu','steer').position.set(0,20,100);
  add(grp(),tube([[6,22,100],[10,40,80],[14,64,40],[18,76,22]],.9,30),'steel','steer');
  /* rear suspension: leaf springs */
  for(const s of[-1,1]){ const lf=add(grp(),tube([[s*22,30,-60],[s*22,22,-92],[s*22,30,-124]],1.4,30),'dark','fsusp'); add(grp(),cylY(2,18,12),'yellow','fsusp').position.set(s*30,32,-84); }
  /* engine */
  const E=grp(); E.position.set(0,46,76); S.E=E;
  add(E,box(22,18,36),'iron','engine'); for(const s of[-1,1]){ const h=add(E,box(10,8,34),'alu','engine'); h.position.set(s*12,12,0); h.rotation.z=-s*.55; }
  add(E,box(10,6,30),'plastic','engine').position.set(0,16,0); add(E,box(26,6,30),'dark','engine').position.set(0,-12,0);
  for(const s of[-1,1]) add(E,tube([[s*16,4,14],[s*17,-2,0],[s*16,-8,-16],[s*12,-18,-22]],1.3,20),'iron','exhaust');
  S.crankP=grp(E); S.crankP.position.set(0,-6,19); add(S.crankP,cylZ(5,2,20),'black','engine'); add(S.crankP,box(1,9,2.2),'steel','engine');
  add(grp(),cylZ(5,9,24),'alu','alt').position.set(14,58,94); add(grp(),cylZ(3.6,12,20),'black','starter').position.set(12,36,56);
  /* cooling */
  add(grp(),box(56,36,3),'alu','radiator').position.set(0,48,120);
  S.fan=grp(); S.fan.position.set(0,48,113); for(let k=0;k<6;k++){ const b=add(S.fan,box(4,15,.6),'yellow','fan'); const a=k/6*Math.PI*2; b.position.set(Math.cos(a)*8,Math.sin(a)*8,0); b.rotation.z=a-Math.PI/2; b.rotation.y=.4; }
  add(grp(),tube([[0,64,96],[10,66,108],[18,62,118]],1.4,20),'rubber','radiator'); add(grp(),tube([[-18,34,118],[-10,36,108],[0,40,96]],1.4,20),'rubber','radiator');
  /* battery, booster */
  add(grp(),box(14,16,20),'black','battery').position.set(-34,58,104); add(grp(),box(14.2,1.6,20.2),'red','battery').position.set(-34,66.5,104);
  add(grp(),cylZ(10,8,28),'dark','booster').position.set(-20,72,50); add(grp(),cylZ(3,12,16),'alu','booster').position.set(-20,72,60);
  /* transmission, transfer case, driveshaft, axle */
  add(grp(),cylZ(13,38,24,9),'alu','trans').position.set(0,40,40);
  add(grp(),box(16,14,14),'alu','tcase').position.set(0,36,14);
  S.ds=grp(); S.ds.position.set(0,0,0);
  const a=V3(0,34,6), b=V3(0,22,-84), d=b.clone().sub(a); const ds=add(S.ds,cylY(2.6,d.length(),16),'steel','dshaft'); ds.position.copy(a).add(b).multiplyScalar(.5); ds.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize()); S.dsm=ds;
  add(grp(),new THREE.SphereGeometry(11,24,16),'iron','axle').position.set(0,20,-92); add(grp(),cylX(3.4,84,16),'iron','axle').position.set(0,20,-92);
  /* exhaust run + fuel tank */
  add(grp(),tube([[14,28,56],[18,22,30],[30,22,-20],[30,22,-40],[30,24,-130]],1.8,40),'steel','exhaust'); add(grp(),box(14,12,40),'steel','exhaust').position.set(30,22,-5);
  add(grp(),box(30,18,50),'dark','fuel').position.set(-24,30,-35);
  /* body (shell) */
  const B=grp(); const bod=(w,h,d,x,y,z)=>add(B,box(w,h,d),'paint','body').position.set(x,y,z);
  bod(100,34,84,0,66,94); bod(100,66,112,0,96,10); bod(100,8,148,0,40,-118);
  for(const s of[-1,1]) bod(4,30,148,s*48,60,-118); bod(100,30,4,0,60,-191);
  add(B,box(90,30,2),'glass','body').position.set(0,110,66);
 },
 bindDock(K){ document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{ const p=b.dataset.go; K.select({part:p,idx:-1}); K.hl=[{part:p,idx:-1}]; K.refresh(); const st=M_STEPS.find(s=>s.hl&&s.hl[0]===p); if(st) K.fly(st.cam,st.tgt); document.getElementById('insp').scrollIntoView({behavior:'smooth',block:'start'}); }); },
 update(K,dt){ const S=K.state; T.a+=dt*2.2; T.eng+=dt*40;
  S.wh.forEach(w=>w.rotation.x=-T.a); S.fan.rotation.z=-T.eng*.6; S.crankP.rotation.z=-T.eng; S.dsm.rotateY?S.dsm.rotateY(dt*8):0;
  S.E.position.y=46+Math.sin(T.eng*1.3)*.08; },
 hud(){ return `<div class="dial"><small>Your truck</small><b style="font-size:15px">2008 Tundra</b></div>`; },
 live(){ return []; },
 steps:M_STEPS=[
  {t:"Your truck, inside out",cam:[270,170,270],tgt:[0,40,0],body:["A full-size pickup on a ladder frame, like your Tundra. The body is see-through so you can find each system.","Tap any part, or the system buttons below, and open its detailed animation."]},
  {t:"Engine",cam:[170,140,230],tgt:[0,50,76],hl:["engine"],link:L.engine,body:["The V8 up front makes the power. The detailed animation shows the pistons, valves and spark in each of the eight cylinders."]},
  {t:"Cooling",cam:[150,120,280],tgt:[0,48,110],hl:["radiator","fan"],link:L.radiator,body:["Radiator, fan, hoses and water pump keep the engine near 90 °C."]},
  {t:"Starting and charging",cam:[-170,150,230],tgt:[-20,58,96],hl:["battery","alt","starter"],link:L.battery,body:["Battery, starter and alternator. Learn the difference between click-click-click and one loud click."]},
  {t:"Drivetrain",cam:[230,170,-190],tgt:[0,25,-30],hl:["trans","tcase","dshaft","axle"],link:L.dshaft,body:["Transmission, driveshaft and rear differential carry the power to the wheels."]},
  {t:"Brakes",cam:[-170,90,200],tgt:[-30,30,80],hl:["brake","booster"],link:L.brake,body:["From your foot through the booster and master cylinder to the calipers at each wheel."]},
  {t:"Steering and suspension",cam:[150,60,230],tgt:[0,25,92],hl:["fsusp","steer"],link:L.fsusp,body:["Control arms, coil-overs, leaf springs, steering rack and alignment."]}],
 onStep(K,s){ if(s.hl) K.select({part:s.hl[0],idx:-1}); }
});
}
var M_STEPS;
