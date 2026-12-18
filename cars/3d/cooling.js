/* Cooling system: water pump, engine water jackets, thermostat, radiator, fan, heater core, reservoir.
   Z = forward (radiator at the front), Y = up. Units: cm. Temperature model is simplified but follows real behaviour. */
{
const INFO={
 block:{n:"Engine block water jackets",s:"Engine",d:"Passages cast around the cylinders. Coolant flows through them and soaks up the heat from burning fuel.",f:["About a third of the fuel's energy leaves as heat through the cooling system"]},
 head:{n:"Cylinder heads",s:"Engine",d:"The hottest part of the engine. Coolant flows up from the block through the heads before heading to the thermostat.",f:["Overheating can warp a head and blow the head gasket: white exhaust smoke, coolant loss, milky oil"]},
 pump:{n:"Water pump",s:"Cooling",d:"A spinning impeller, driven by the belt, that pushes coolant around the whole loop.",f:["Leaks from the weep hole or a wobbly pulley mean it's on the way out","On a high-mileage engine, replace it along with the timing belt if it has one"]},
 belt:{n:"Serpentine belt",s:"Engine",d:"Drives the water pump (and alternator, power steering, A/C) off the crankshaft pulley.",f:["Squeal on cold starts usually means a glazed belt or weak tensioner"]},
 thermostat:{n:"Thermostat",s:"Cooling",d:"A wax-pellet valve. Closed when cold so the engine warms up fast; it starts opening around 82 °C and is fully open by about 95 °C.",f:["Stuck closed: overheats quickly","Stuck open: gauge stays low, weak heat, worse fuel economy","Cheap part, often replaced with the coolant"]},
 bypass:{n:"Bypass passage",s:"Cooling",d:"While the thermostat is closed, coolant circulates through this short loop inside the engine so it warms evenly.",f:[]},
 uhose:{n:"Upper radiator hose",s:"Cooling",d:"Carries hot coolant from the thermostat to the top of the radiator.",f:["Hot and firm once warmed up; cold upper hose on a hot engine points at a stuck thermostat","Squeeze test: soft or crunchy hoses are due"]},
 lhose:{n:"Lower radiator hose",s:"Cooling",d:"Brings cooled coolant from the bottom of the radiator back to the water pump.",f:["Can collapse when sucked flat if the hose is old"]},
 radiator:{n:"Radiator",s:"Cooling",d:"Hot coolant flows through thin tubes surrounded by fins. Air passing through the fins carries the heat away.",f:["Bugs and dirt clogging the fins reduce cooling","Internal clogging shows as cold spots across the core"]},
 cap:{n:"Radiator / pressure cap",s:"Cooling",d:"Holds the system at about 1.1 bar (16 psi). Pressure raises coolant's boiling point to around 125 °C.",f:["Never open it hot: boiling coolant sprays out","A weak cap lets coolant boil and escape to the reservoir"]},
 fan:{n:"Cooling fan and clutch",s:"Cooling",d:"Pulls air through the radiator when the truck is slow or stopped. On your Tundra it's belt-driven with a viscous clutch that locks up when the air is hot.",f:["Fan clutch failing: overheats in traffic, fine on the highway","Roaring fan for a minute after a cold start is normal"]},
 shroud:{n:"Fan shroud",s:"Cooling",d:"Makes the fan pull air through the whole radiator instead of around it.",f:["A broken shroud alone can cause idle overheating"]},
 reservoir:{n:"Coolant reservoir",s:"Cooling",d:"Overflow tank. Expanding coolant goes in here when hot and is drawn back as it cools.",f:["Check the level with the engine cold, between MIN and MAX","Toyota pink 'Super Long Life' coolant: don't mix with green"]},
 heater:{n:"Heater core",s:"Cabin heat",d:"A mini radiator behind the dashboard. The cabin fan blows through it to heat the cab.",f:["No heat with a normal gauge: low coolant, air pocket or clogged heater core","Sweet smell or foggy windshield: heater core leak"]},
 hhose:{n:"Heater hoses",s:"Cabin heat",d:"Carry hot coolant from the engine to the heater core and back.",f:[]},
 sensor:{n:"Temperature sensor",s:"Cooling",d:"Reads coolant temperature for the engine computer and the dash gauge.",f:["A bad sensor can give a wrong gauge reading or a check-engine light"]}};

const T={load:1,temp:20,open:0,lvl:1,fault:'',heat:false,fan:0,fspin:0,belt:0,flow:0,qrad:0,auto:true,msg:''};
const LOAD=[{n:'Idle',q:1.2,air:0,rpm:.45},{n:'City',q:2.2,air:.25,rpm:.7},{n:'Highway',q:3.0,air:.8,rpm:1},{n:'Towing',q:4.4,air:.65,rpm:1}];
const lerpC=(a,b,t)=>{ const A=new THREE.Color(a),B=new THREE.Color(b); return A.lerp(B,Math.max(0,Math.min(1,t))); };
const tcol=t=>t<60?lerpC(0x3aa0ff,0x45e0c0,(t-20)/40):t<100?lerpC(0x45e0c0,0xffb020,(t-60)/40):lerpC(0xffb020,0xff3b2f,(t-100)/25);
const ENG=[[0,-4,30],[14,-8,22],[18,-4,-4],[18,2,-26],[10,16,-26],[6,20,0],[2,22,22],[0,24,30]];
const UH=[[0,26,32],[6,30,44],[18,34,58],[26,32,70]];
const LH=[[-26,-24,70],[-22,-22,56],[-10,-14,44],[-2,-6,36],[0,-4,32]];
const BYP=[[0,24,30],[2,14,35],[1,4,35],[0,-4,32]];
const HH=[[-6,20,-26],[-14,22,-44],[-22,16,-58],[-22,4,-60],[-16,-2,-44],[-10,-6,0],[-4,-6,32]];
RIG.start({
 home:{p:[190,120,200],t:[0,4,18]}, minDist:20, maxDist:600, gridY:-40, gridSize:300, xrayDefault:true, shells:['block','head','shroud','pump','radiator'], info:INFO,
 intro:"Start it cold and watch the coolant warm up. Tap any part to see what it does.",
 dock:`<div class="seg" id="lsel">${LOAD.map((l,i)=>`<button data-l="${i}"${i===1?' class="on"':''}>${l.n}</button>`).join('')}</div>
  <div class="faults"><span class="lab">Try:</span><button class="btn" id="fheat">Heater on</button><button class="btn" id="fcold">Cold start</button></div>
  <div class="faults"><span class="lab">Faults:</span><button class="btn warnbtn" data-f="closed">Thermostat stuck shut</button><button class="btn warnbtn" data-f="open">Stuck open</button><button class="btn warnbtn" data-f="fan">Fan clutch dead</button><button class="btn warnbtn" data-f="leak">Leak</button></div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,tube,THREE,V3}=K, S=K.state;
  /* engine (V8-ish): block + two heads */
  add(grp(),box(34,26,60),'iron','block').position.set(0,-2,-2);
  for(const s of[-1,1]){ const h=add(grp(),box(16,12,58),'alu','head'); h.position.set(s*18,16,-2); h.rotation.z=-s*.5; }
  add(grp(),box(14,6,54),'dark','block').position.set(0,24,-2);
  /* water pump on the front, impeller inside */
  add(grp(),cylZ(7,6,28),'alu','pump').position.set(0,-4,32);
  S.imp=grp(); S.imp.position.set(0,-4,32); for(let k=0;k<6;k++){ const v=add(S.imp,box(1,5.5,4),'steel','pump'); v.rotation.z=k/6*Math.PI*2; v.position.set(Math.cos(k/6*Math.PI*2+Math.PI/2)*-2.6,Math.sin(k/6*Math.PI*2+Math.PI/2)*2.6,0); }
  S.pul=grp(); S.pul.position.set(0,-4,37); add(S.pul,cylZ(6,2.6,28),'black','belt'); add(S.pul,box(1,10,2.8),'steel','belt');
  S.crank=grp(); S.crank.position.set(0,-24,36); add(S.crank,cylZ(8,3,28),'black','belt'); add(S.crank,box(1.2,14,3.2),'steel','belt');
  add(grp(),tube([[6,-4,37],[8.2,-24,37]],.9,10),'rubber','belt'); add(grp(),tube([[-6,-4,37],[-8.2,-24,37]],.9,10),'rubber','belt');
  /* thermostat housing + valve */
  add(grp(),cylY(4.5,6,24),'alu','thermostat').position.set(0,24,30);
  S.valve=add(grp(),cylY(3.6,1,24),'brass','thermostat'); S.valve.position.set(0,24,30);
  add(grp(),cylY(1.5,6,12),'brass','thermostat').position.set(0,21,30);
  add(grp(),cylY(1.2,4,12),'brass','sensor').position.set(6,25,27);
  /* hoses */
  add(grp(),tube(UH,2.1,40),'rubber','uhose'); add(grp(),tube(LH,2.1,40),'rubber','lhose');
  add(grp(),tube(BYP,1.2,30),'rubber','bypass');
  add(grp(),tube(HH.slice(0,4),1.2,40),'rubber','hhose'); add(grp(),tube(HH.slice(3),1.2,50),'rubber','hhose');
  /* radiator */
  const R=grp(); R.position.set(0,4,74);
  add(R,box(62,6,7),'black','radiator').position.set(0,30,0); add(R,box(62,6,7),'black','radiator').position.set(0,-30,0);
  add(R,box(56,54,4),{color:0x8c96a0,metalness:.5,roughness:.6,transparent:true,opacity:.55},'radiator');
  for(let i=0;i<14;i++) add(R,box(1.1,54,3),'alu','radiator').position.set(-26+i*4,0,0);
  S.cap=add(R,cylY(3,3,20),'chrome','cap'); S.cap.position.set(18,34.5,0);
  /* shroud + fan */
  const sh=add(grp(),new THREE.CylinderGeometry(26,26,10,40,1,true).rotateX(Math.PI/2),'plastic','shroud'); sh.position.set(0,2,66);
  S.fan=grp(); S.fan.position.set(0,2,62); add(S.fan,cylZ(5,8,20),'alu','fan');
  for(let k=0;k<7;k++){ const b=add(S.fan,box(5,21,.8),'yellow','fan'); const a=k/7*Math.PI*2; b.position.set(Math.cos(a)*12,Math.sin(a)*12,0); b.rotation.z=a-Math.PI/2; b.rotation.y=.4; }
  add(grp(),cylZ(1.4,26,12),'steel','fan').position.set(0,2,48);
  /* reservoir */
  add(grp(),box(10,16,12),{color:0xeef2f5,metalness:0,roughness:.3,transparent:true,opacity:.45},'reservoir').position.set(-38,18,56);
  S.res=add(grp(),box(9,1,11),'coolant','reservoir'); S.res.userData.ownEmissive=true;
  add(grp(),tube([[18,40,74],[0,44,66],[-30,30,58],[-36,26,56]],.6,30),'rubber','reservoir');
  /* heater core behind the firewall */
  add(grp(),box(40,46,2),{color:0x5a6570,metalness:.3,roughness:.6,transparent:true,opacity:.3},'heater').position.set(0,10,-50);
  add(grp(),box(18,14,5),'copper','heater').position.set(-22,10,-60);
  /* coolant flows */
  S.fl={ eng:new K.Flow(ENG,30,0x45e0c0,1.1), up:new K.Flow(UH,14,0x45e0c0,1.2), lo:new K.Flow(LH,16,0x45e0c0,1.2), by:new K.Flow(BYP,8,0x45e0c0,.9), ht:new K.Flow(HH,22,0x45e0c0,.8),
   rad:[-22,-11,0,11,22].map(x=>new K.Flow([[26,36,74],[x,36,75],[x,6,75],[x,-24,75],[-26,-24,74]],7,0x45e0c0,1)) };
  /* air through the radiator */
  S.air=[-16,0,16].map(y=>new K.Flow([[-20,y+4,110],[0,y+4,90],[0,y+3,68],[0,y,40],[22,y,0],[30,y,-30]],10,0x9ad8ff,.6));
 },
 bindDock(K){ const $=K.$;
  document.querySelectorAll('#lsel button').forEach(b=>b.onclick=()=>{ T.load=+b.dataset.l; sync(); });
  document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ T.fault=T.fault===b.dataset.f?'':b.dataset.f; if(T.fault!=='leak') T.lvl=1; sync(); });
  $('fheat').onclick=()=>{ T.heat=!T.heat; sync(); };
  $('fcold').onclick=()=>{ T.temp=20; T.open=0; T.lvl=1; sync(); };
  function sync(){ document.querySelectorAll('#lsel button').forEach(x=>x.classList.toggle('on',+x.dataset.l===T.load)); document.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x.dataset.f===T.fault)); $('fheat').classList.toggle('on',T.heat); }
  K.state.sync=sync; },
 update(K,dt){ const S=K.state, L=LOAD[T.load];
  if(T.fault==='leak') T.lvl=Math.max(.08,T.lvl-dt*.012);
  const lvlF=T.lvl>.45?1:T.lvl/.45;
  // thermostat (wax pellet lags behind)
  let tgt=Math.max(0,Math.min(1,(T.temp-82)/13)); if(T.fault==='closed') tgt=.03; if(T.fault==='open') tgt=1;
  T.open+=(tgt-T.open)*Math.min(1,dt*1.5);
  T.flow=L.rpm*lvlF;
  // fan: viscous clutch locks up when hot; dead clutch barely turns
  const fanTgt=T.fault==='fan'?.12:T.temp>96?1:.35; T.fan+=(fanTgt-T.fan)*Math.min(1,dt*.8);
  const air=Math.min(1.1,L.air+T.fan*(T.fault==='fan'?.6:.7)*(1-L.air*.5)+(T.fault==='fan'?.08:0));
  T.qrad=.062*T.open*Math.min(1,T.flow*1.3)*air*Math.max(0,T.temp-25);
  const qh=T.heat?.012*T.flow*Math.max(0,T.temp-20):0, qloss=.006*(T.temp-20);
  const qin=L.q*(T.lvl<.3?1.5:1);
  T.temp=Math.min(132,T.temp+(qin-T.qrad-qh-qloss)*dt*1.4);
  // animate
  const sp=40*T.flow; S.fl.eng.step(sp*dt); S.fl.up.step(sp*T.open*dt); S.fl.lo.step(sp*T.open*dt); S.fl.by.step(sp*(1-T.open)*.8*dt); S.fl.ht.step(T.heat?sp*.7*dt:0); S.fl.rad.forEach(f=>f.step(sp*T.open*.5*dt));
  S.air.forEach(f=>f.step(140*air*dt));
  const tc=tcol(T.temp), drop=Math.min(T.temp-25,T.qrad/Math.max(.05,T.flow*T.open)*6), cool=tcol(T.temp-drop);
  [S.fl.eng,S.fl.up,S.fl.by,S.fl.ht].forEach(f=>f.color(tc)); S.fl.lo.color(cool); S.fl.rad.forEach(f=>f.color(lerpC(tc.getHex(),cool.getHex(),.5)));
  const visible=T.lvl>.2; Object.values(S.fl).flat().forEach(f=>f.im.visible=visible); S.fl.eng.im.visible=true;
  S.fl.eng.im.count=Math.max(4,Math.round(30*T.lvl));
  S.imp.rotation.z-=L.rpm*30*dt; S.pul.rotation.z-=L.rpm*30*dt; S.crank.rotation.z-=L.rpm*24*dt;
  T.fspin+=T.fan*L.rpm*22*dt; S.fan.rotation.z=-T.fspin;
  S.valve.position.y=24-T.open*3.5;
  S.res.scale.y=1; S.res.position.set(-38,10.5+T.lvl*6+Math.max(0,T.temp-60)/80*3,56); S.res.scale.y=Math.max(.2,T.lvl*12+(T.temp-20)/20);
  S.res.material.color.copy(tc);
  T.drop=drop;
  T.msg=T.temp>118?'OVERHEATING: pull over and shut it off':T.temp>106?'Gauge climbing past normal':T.fault==='open'&&T.temp<70&&T.load<3?'Never warms up: weak heat, poor mileage':T.lvl<.45?'Low coolant: flow and heat dropping':T.open<.05&&T.temp<80?'Warming up: thermostat closed':'';
  K.warn&&K.warn(T.temp>118);
 },
 hud(){ const g=T.temp<60?'Cold':T.temp<105?'Normal':'HOT'; return `<div class="dial"><small>Coolant</small><b>${Math.round(T.temp)} °C</b></div><div class="dial"><small>Gauge</small><b>${g}</b></div><div class="dial"><small>Thermostat</small><b>${Math.round(T.open*100)}%</b></div>${T.msg?`<div class="dial warn"><small>Now</small><b style="font-size:14px">${T.msg}</b></div>`:''}`; },
 live(K,s){ if(!s) return []; const p=s.part, r=[]; const lpm=Math.round(T.flow*110);
  if(['pump','belt','block','head','sensor'].includes(p)) r.push(['Coolant temp',Math.round(T.temp)+' °C'],['Pump flow',lpm+' L/min']);
  if(['thermostat','bypass'].includes(p)) r.push(['Coolant temp',Math.round(T.temp)+' °C'],['Valve open',Math.round(T.open*100)+'%'],['Going to radiator',Math.round(lpm*T.open)+' L/min'],['Through bypass',Math.round(lpm*(1-T.open)*.5)+' L/min']);
  if(['radiator','uhose','lhose','cap'].includes(p)) r.push(['Into radiator',Math.round(T.temp)+' °C'],['Out of radiator',Math.round(T.temp-T.drop)+' °C'],['Heat removed',Math.round(T.qrad*12)+' kW'],['System pressure',(T.lvl<.6?0:Math.min(1.1,Math.max(0,(T.temp-30)/70*1.1))).toFixed(2)+' bar']);
  if(['fan','shroud'].includes(p)) r.push(['Fan clutch',T.fault==='fan'?'Slipping (dead)':T.fan>.8?'Locked up':'Freewheeling'],['Fan speed',Math.round(T.fan*LOAD[T.load].rpm*2600)+' rpm']);
  if(p==='reservoir') r.push(['Coolant level',Math.round(T.lvl*100)+'%']);
  if(['heater','hhose'].includes(p)) r.push(['Heater',T.heat?'On':'Off'],['Air out of vents',T.heat?Math.round(20+(T.temp-20)*.6*Math.min(1,T.lvl*1.6))+' °C':'—']);
  return r; },
 steps:[
  {t:"Why engines need cooling",cam:[190,120,200],tgt:[0,4,18],body:["Burning fuel makes far more heat than motion. The cooling system carries that heat from the engine to the radiator, where air takes it away.","Coolant (antifreeze mixed with water) is the yellow-to-red dots. Color shows its temperature."],set:()=>{ T.fault=''; T.load=1; T.heat=false; }},
  {t:"Cold start: thermostat shut",cam:[90,70,110],tgt:[0,14,24],hl:["thermostat","bypass"],body:["When cold, the thermostat stays shut so coolant only loops through the engine and the bypass. The engine warms up fast, which cuts wear and fuel use.","Watch the radiator hoses: no flow yet."],set:()=>{ T.temp=20; T.open=0; T.lvl=1; T.fault=''; }},
  {t:"The water pump",cam:[60,10,90],tgt:[0,-6,32],hl:["pump","belt"],body:["The belt spins the water pump's impeller, which flings coolant through the block and heads.","A leaking pump drips from a small 'weep hole' under the pulley. A growl or wobbly pulley means the bearing is going."]},
  {t:"Thermostat opens",cam:[90,70,110],tgt:[0,14,24],hl:["thermostat","uhose"],body:["Around 82 °C the wax in the thermostat melts and expands, pushing the valve open. Hot coolant now heads up the upper hose to the radiator.","It keeps adjusting to hold the engine near 90 °C."],set:()=>{ if(T.temp<84) T.temp=84; }},
  {t:"Radiator and pressure cap",cam:[110,50,170],tgt:[0,4,70],hl:["radiator","cap","lhose"],body:["Coolant spreads through the radiator's thin tubes and gives its heat to the air. It leaves the bottom cooler and returns to the pump.","The cap holds about 1.1 bar of pressure, raising the boiling point to about 125 °C. Never open it hot."]},
  {t:"The fan",cam:[120,40,130],tgt:[0,2,60],hl:["fan","shroud"],body:["At speed, air rams through the radiator by itself. At idle or crawling in traffic, the fan does the work.","Pick Idle, then turn on Fan clutch dead. The temperature climbs at idle, but switch to Highway and it recovers. That pattern points straight at the fan clutch."],set:()=>{ T.load=0; T.fault='fan'; if(T.temp<88) T.temp=90; }},
  {t:"Stuck-shut thermostat",cam:[90,70,110],tgt:[0,14,24],hl:["thermostat"],body:["If the thermostat sticks closed, hot coolant can't reach the radiator. The gauge climbs within minutes, even on the highway, and the upper hose stays cooler than the engine.","Stop driving when the gauge goes past normal: overheating can warp the heads."],set:()=>{ T.load=2; T.fault='closed'; if(T.temp<85) T.temp=85; }},
  {t:"Cabin heat",cam:[-110,70,-120],tgt:[-10,10,-40],hl:["heater","hhose"],body:["The heater core is a small radiator behind the dash. Hot coolant always has a path through it; the cabin fan blows air through for heat.","No heat but a normal gauge usually means low coolant or air trapped in the system."],set:()=>{ T.fault=''; T.load=1; T.heat=true; if(T.temp<85) T.temp=88; }},
  {t:"Leaks and the reservoir",cam:[-120,60,130],tgt:[-30,14,50],hl:["reservoir","lhose","uhose"],body:["The reservoir catches coolant as it expands. A leak drains it, then flow drops and hot spots appear. Watch the level, then the temperature.","Signs: sweet smell, pink or green puddles, crusty residue on hoses, a low reservoir. Check the level cold."],set:()=>{ T.heat=false; T.fault='leak'; T.lvl=.8; }},
  {t:"Say it to the mechanic",cam:[190,120,200],tgt:[0,4,18],body:["\"It climbs at idle and drops on the highway\" points to the fan or clutch. \"It overheats fast and the upper hose is cool\" points to the thermostat. \"I keep adding coolant\" means find the leak, and ask about a pressure test.","On a 450,000-mile Tundra, a coolant flush, thermostat and pump at the same time is common and saves labour."],set:()=>{ T.fault=''; T.lvl=1; T.load=1; }}],
 onStep(K){ K.state.sync&&K.state.sync(); }
});
}
