/* Starting and charging: battery, key, starter solenoid and motor, flywheel ring gear, alternator, belt, loads.
   Z = forward, Y = up. Units: cm. Electrical numbers are typical 12 V truck values. */
{
const INFO={
 battery:{n:"Battery",s:"Starting",d:"A 12-volt lead-acid battery. It supplies the huge burst of current the starter needs, then the alternator recharges it.",f:["Healthy at rest: 12.6 V. 12.2 V is half charged. Under 12 V is flat","Most last 4 to 6 years; cold weather finds the weak ones","Corrosion (white or green crust) on the terminals blocks current"]},
 terminal:{n:"Battery terminals",s:"Starting",d:"The clamps on the posts. All the starting current passes through a few square centimetres of contact.",f:["Loose or corroded terminals cause the classic 'click, no crank'","Clean with baking soda and water, a wire brush, then tighten"]},
 poscable:{n:"Positive cable",s:"Starting",d:"Thick red cable from the battery to the starter solenoid. It carries 150 to 250 amps while cranking.",f:[]},
 ground:{n:"Ground cable",s:"Starting",d:"Connects the battery negative to the engine and frame. The current has to return through here.",f:["A corroded ground strap causes slow cranking and weird electrical gremlins"]},
 key:{n:"Ignition switch",s:"Starting",d:"Turning the key to START sends a small current to the starter solenoid. On your 2008 Tundra a park/neutral switch must also allow it.",f:["Nothing at all when you turn the key, not even a click: check the battery, then the neutral switch or ignition switch"]},
 solenoid:{n:"Starter solenoid",s:"Starting",d:"An electromagnet switch on top of the starter. A small current from the key pulls it in; it pushes the pinion gear forward and closes heavy contacts so battery current reaches the motor.",f:["One loud click and no crank often means worn solenoid contacts or a dead spot in the motor"]},
 starter:{n:"Starter motor",s:"Starting",d:"A powerful electric motor that spins the engine to about 200 rpm until it fires.",f:["Grinding: pinion or ring gear teeth damaged","Whirring without cranking: the pinion isn't engaging"]},
 pinion:{n:"Starter pinion (Bendix)",s:"Starting",d:"A small gear that slides out to mesh with the flywheel ring gear, then retracts once the engine runs.",f:[]},
 ring:{n:"Flywheel / flexplate ring gear",s:"Engine",d:"A big ring of teeth around the flywheel (flexplate on an automatic) at the back of the engine. The starter pinion turns it.",f:["About 10 times as many teeth as the pinion, which multiplies the starter's torque"]},
 block:{n:"Engine",s:"Engine",d:"Once it fires, the engine keeps itself running and turns the belt that drives the alternator.",f:[]},
 crank:{n:"Crankshaft pulley",s:"Engine",d:"The engine's output at the front. It drives the serpentine belt.",f:[]},
 belt:{n:"Serpentine belt",s:"Charging",d:"Drives the alternator (plus water pump, power steering, A/C).",f:["A broken belt: battery light on, overheating and heavy steering at the same time"]},
 alt:{n:"Alternator",s:"Charging",d:"A generator turned by the belt. It makes about 14 volts to run everything and recharge the battery while the engine runs.",f:["Battery light on while driving, dimming lights or a whine: suspect the alternator","Test: 13.8 to 14.6 V at the battery with the engine running is healthy"]},
 lights:{n:"Headlights and loads",s:"Electrical",d:"Lights, blower fan, A/C clutch, the engine computer and fuel pump all draw power.",f:["With the engine off, these drain the battery"]},
 fuse:{n:"Fuse and relay box",s:"Electrical",d:"Protects each circuit. A blown fuse kills one circuit; a melted fusible link can kill many.",f:[]}};

const T={mode:'off',t:0,soc:.92,cap:1,V:12.6,I:0,ichg:0,rpm:0,eng:0,startT:0,head:false,blow:false,fault:'',pin:0,stA:0,engA:0,msg:'',hold:0,clicks:0};
const Vrest=()=>11.85+.85*T.soc;
const Rint=()=>(T.fault==='weak'?.028:.012)+(T.fault==='corr'?.045:0);
RIG.start({
 home:{p:[170,110,170],t:[0,0,0]}, minDist:20, maxDist:600, gridY:-40, gridSize:300, xrayDefault:true, shells:['block','starter'], info:INFO,
 intro:"Turn the key and watch the current flow. Tap any part to see its job and live numbers.",
 dock:`<div class="faults"><button class="btn big" id="kstart">Turn key: START</button><button class="btn" id="koff">Shut off</button></div>
  <div class="faults"><span class="lab">Loads:</span><button class="btn" id="lhead">Headlights</button><button class="btn" id="lblow">Blower + A/C</button><button class="btn" id="lchg">Charge battery</button></div>
  <div class="faults"><span class="lab">Faults:</span><button class="btn warnbtn" data-f="weak">Weak battery</button><button class="btn warnbtn" data-f="corr">Corroded terminal</button><button class="btn warnbtn" data-f="starter">Bad starter</button><button class="btn warnbtn" data-f="alt">Dead alternator</button></div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,tube,gearShape,THREE,V3}=K, S=K.state;
  /* engine */
  add(grp(),box(34,30,64),'iron','block').position.set(0,2,0);
  for(const s of[-1,1]){ const h=add(grp(),box(14,10,60),'alu','block'); h.position.set(s*17,21,0); h.rotation.z=-s*.5; }
  /* ring gear at the back */
  S.ring=grp(); S.ring.position.set(0,-2,-35);
  add(S.ring,K.exZ(gearShape(17.2,18.2,110,13),2,4),'steel','ring'); add(S.ring,cylZ(15,1.2,40),'dark','ring');
  for(let k=0;k<6;k++){ const b=add(S.ring,cylZ(1,1.6,10),'steel','ring'); b.position.set(Math.cos(k*1.047)*8,Math.sin(k*1.047)*8,0); }
  /* starter: body, solenoid, pinion */
  const SX=14, SY=-15.6;
  add(grp(),cylZ(5.5,18,30),'black','starter').position.set(SX,SY,-21);
  S.arm=grp(); S.arm.position.set(SX,SY,-21); for(let k=0;k<8;k++){ const w=add(S.arm,box(1,3.5,14),'copper','starter'); const a=k/8*Math.PI*2; w.position.set(Math.cos(a)*3,Math.sin(a)*3,0); w.rotation.z=a; }
  add(grp(),cylZ(3,14,24),'alu','solenoid').position.set(SX+1,SY+8,-20);
  S.pin=grp(); S.pin.position.set(SX,SY,-30);
  add(S.pin,K.exZ(gearShape(1.7,2.5,11,.5),2.4,4),'brass','pinion'); add(S.pin,cylZ(.8,4,10),'steel','pinion').position.z=2;
  /* front: crank pulley, alternator, belt */
  S.crank=grp(); S.crank.position.set(0,-16,36); add(S.crank,cylZ(8,3,32),'black','crank'); add(S.crank,box(1.2,14,3.3),'steel','crank');
  add(grp(),cylZ(8,16,28),'alu','alt').position.set(16,14,30);
  S.altR=grp(); S.altR.position.set(16,14,30); for(let k=0;k<6;k++){ const f=add(S.altR,box(1,7,15),'copper','alt'); f.rotation.z=k/6*Math.PI*2; f.position.set(Math.cos(k/6*Math.PI*2)*-0,0,0); }
  S.altP=grp(); S.altP.position.set(16,14,39.5); add(S.altP,cylZ(3.6,3,24),'black','alt'); add(S.altP,box(.9,6.6,3.3),'steel','alt');
  const bp=[[-7.8,-15,39.5],[-4,10,39.5],[13,17.3,39.5],[19.4,13,39.5],[8,-21,39.5],[0,-24,39.5]];
  add(grp(),tube(bp,.8,90,true),'rubber','belt');
  /* battery */
  const B=grp(); B.position.set(-34,18,44);
  add(B,box(18,18,26),'black','battery'); add(B,box(18.2,2,26.2),{color:0xd23a2c,metalness:.1,roughness:.5},'battery').position.y=7;
  S.tp=add(B,cylY(1.6,3,16),'red','terminal'); S.tp.position.set(4,10.5,8); S.tn=add(B,cylY(1.6,3,16),'dark','terminal'); S.tn.position.set(4,10.5,-8);
  S.corr=add(B,new THREE.SphereGeometry(2.4,12,10),{color:0xb8e6c8,metalness:0,roughness:1},'terminal'); S.corr.position.set(4,11,8); S.corr.visible=false;
  /* cables */
  const PC=[[-30,30,52],[-24,30,30],[-24,-10,20],[-6,-22,0],[10,-20,-12],[SX+1,SY+11,-18]];
  const GC=[[-30,30,36],[-44,22,26],[-44,0,16],[-17,-6,10]];
  const AC=[[-30,30,52],[-10,34,46],[10,30,36],[16,21,28]];
  const KW=[[-6,30,-76],[-10,20,-60],[-6,-6,-40],[SX-2,SY+8,-27]];
  const LC=[[-30,30,52],[-34,24,64],[-30,8,74],[0,6,78],[34,8,74]];
  add(grp(),tube(PC,1.1,80),'red','poscable'); add(grp(),tube(GC,1.1,60),'black','ground'); add(grp(),tube(AC,.8,60),'red','poscable');
  add(grp(),tube(KW,.35,50),'yellow','key'); add(grp(),tube(LC,.5,60),'dark','lights');
  add(grp(),box(14,6,10),'black','fuse').position.set(-14,30,54);
  /* dash + key, loads */
  S.dash=add(grp(),box(60,14,6),{color:0x2a2e33,metalness:.2,roughness:.6,transparent:true,opacity:.6},'key'); S.dash.position.set(0,30,-80);
  S.keyG=grp(); S.keyG.position.set(-6,30,-76); add(S.keyG,cylZ(2.4,2,20),'chrome','key'); add(S.keyG,box(4,1,2),'steel','key').position.z=2;
  S.hl=[-1,1].map(s=>{ const m=add(grp(),box(14,8,3),{color:0xfff4d8,metalness:0,roughness:.3,emissive:0x000000},'lights'); m.position.set(s*34,8,76); m.userData.ownEmissive=true; return m; });
  /* current flows */
  S.f={ crank:new K.Flow(PC,26,0xffd23a,.9), gnd:new K.Flow(GC.slice().reverse(),16,0xffd23a,.9), chg:new K.Flow(AC.slice().reverse(),16,0x4ae08a,.8), key:new K.Flow(KW,10,0xffd23a,.5), load:new K.Flow(LC,14,0xffd23a,.6) };
 },
 bindDock(K){ const $=K.$, S=K.state;
  S.start=()=>{ if(T.mode==='run') return; T.mode='crank'; T.startT=0; T.clicks=0; };
  $('kstart').onclick=S.start; $('koff').onclick=()=>{ T.mode='off'; };
  $('lhead').onclick=()=>{ T.head=!T.head; sync(); }; $('lblow').onclick=()=>{ T.blow=!T.blow; sync(); };
  $('lchg').onclick=()=>{ T.soc=.92; };
  document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ T.fault=T.fault===b.dataset.f?'':b.dataset.f; if(T.fault==='weak') T.soc=Math.min(T.soc,.45); sync(); });
  function sync(){ $('lhead').classList.toggle('on',T.head); $('lblow').classList.toggle('on',T.blow); document.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x.dataset.f===T.fault)); }
  S.sync=sync; },
 update(K,dt){ const S=K.state; T.t+=dt;
  const loadA=(T.head?18:0)+(T.blow?24:0)+(T.mode==='off'?0:12);
  let Vb=Vrest(), I=0; T.ichg=0;
  if(T.mode==='crank'){ T.startT+=dt;
   const Vsag=Vrest()-170*Rint()*(T.fault==='weak'?1.25:1);
   if(T.fault==='starter'){ I=6; T.rpm=0; T.pin=Math.min(1,T.pin+dt*8); T.msg='One click, no crank: starter or solenoid'; if(T.startT>2) T.mode='off'; }
   else if(Vsag<8.6||T.soc<.12){ // solenoid chatters: pulls in, voltage collapses, drops out, repeats
     const ph=(T.startT*9)%1; I=ph<.5?150:5; T.pin=ph<.5?1:0; T.rpm=0; Vb=ph<.5?Math.max(5,Vsag):Vrest(); T.msg='Click-click-click: not enough current reaching the starter'; if(T.startT>2.5) T.mode='off'; }
   else { I=170; Vb=Vsag; T.pin=Math.min(1,T.pin+dt*6); T.rpm=T.pin>.9?Math.max(0,Math.min(230,(Vsag-8.6)*120)):0; T.soc-=dt*.004;
     T.msg=T.rpm<150?'Cranking slowly: weak battery or bad connection':'Cranking';
     if(T.startT>1.3&&T.rpm>110){ T.mode='run'; T.rpm=700; } if(T.startT>4) T.mode='off'; } }
  else T.pin=Math.max(0,T.pin-dt*5);
  if(T.mode==='run'){ T.rpm+=(T.rpm<680?400:(700-T.rpm))*dt;
   if(T.fault!=='alt'){ const Vset=T.blow&&T.head?13.9:14.2; T.ichg=Math.max(0,Math.min(45,(Vset-Vrest())*40)); Vb=Vset; T.soc=Math.min(1,T.soc+T.ichg*dt*.0012); I=-T.ichg; T.msg=T.ichg>8?'Alternator recharging the battery':''; }
   else { I=loadA; Vb=Vrest()-loadA*Rint(); T.soc=Math.max(0,T.soc-loadA*dt*.00045); T.msg=T.soc<.15?'Battery nearly flat: engine about to stall':'Battery light ON: running on battery only'; if(T.soc<.06){ T.mode='off'; T.msg='Stalled: battery drained'; } } }
  if(T.mode==='off'){ T.rpm=Math.max(0,T.rpm-dt*900); if(T.rpm<=0&&!/Stalled|click/i.test(T.msg)) T.msg=loadA>0?'Engine off: lights draining the battery':''; I=loadA; Vb=Vrest()-loadA*Rint(); T.soc=Math.max(0,T.soc-loadA*dt*.0006); }
  T.V=Vb; T.I=I;
  // motion
  const crankRad=T.rpm/60*2*Math.PI*.06; T.engA+=crankRad*dt; S.ring.rotation.z=-T.engA; S.crank.rotation.z=-T.engA;
  S.altR.rotation.z=-T.engA*2.6; S.altP.rotation.z=-T.engA*2.6;
  S.pin.position.z=-30-T.pin*5.2; if(T.mode==='crank'&&T.pin>.9&&T.rpm>0){ T.stA+=crankRad*8.2*dt; } S.pin.rotation.z=T.stA; S.arm.rotation.z=T.stA;
  S.keyG.rotation.z=T.mode==='crank'?-1.2:T.mode==='run'?-.8:0;
  const crankI=T.mode==='crank'?I:0;
  S.f.crank.im.visible=crankI>20; S.f.crank.step(crankI*.6*dt); S.f.gnd.im.visible=crankI>20||loadA>0; S.f.gnd.step((crankI+loadA)*.5*dt);
  S.f.key.im.visible=T.mode==='crank'; S.f.key.step(40*dt);
  S.f.chg.im.visible=T.ichg>0||T.mode==='run'&&T.fault!=='alt'; S.f.chg.step((T.ichg+loadA)*1.2*dt);
  S.f.load.im.visible=loadA>0; S.f.load.step(loadA*1.5*dt);
  const bright=T.head?Math.max(0,(T.V-9)/5.2):0; S.hl.forEach(m=>{ m.material.emissive.setRGB(bright,bright*.95,bright*.8); m.material.emissiveIntensity=1; });
  S.corr.visible=T.fault==='corr'; S.tp.material.emissive&&S.tp.material.emissive.setRGB(T.fault==='corr'&&crankI>20?.9:0,T.fault==='corr'&&crankI>20?.25:0,0);
 },
 hud(){ const m=T.mode==='crank'?(T.rpm>0?'Cranking '+Math.round(T.rpm)+' rpm':'Not turning'):T.mode==='run'?'Running '+Math.round(T.rpm)+' rpm':'Off';
  return `<div class="dial"><small>Volts</small><b>${T.V.toFixed(1)} V</b></div><div class="dial"><small>Engine</small><b style="font-size:15px">${m}</b></div><div class="dial"><small>Battery</small><b>${Math.round(T.soc*100)}%</b></div>${T.msg?`<div class="dial ${/ON|click|flat|Stalled|slow|draining/i.test(T.msg)?'warn':''}"><small>Now</small><b style="font-size:14px">${T.msg}</b></div>`:''}`; },
 live(K,s){ if(!s) return []; const p=s.part, r=[];
  if(['battery','terminal','poscable','ground','fuse'].includes(p)) r.push(['Battery voltage',T.V.toFixed(2)+' V'],['Current',T.I>=0?Math.round(T.I)+' A out':Math.round(-T.I)+' A charging in'],['Charge',Math.round(T.soc*100)+'%']);
  if(p==='terminal') r.push(['Connection',T.fault==='corr'?'Corroded: big voltage drop':'Clean']);
  if(['starter','solenoid','pinion','key'].includes(p)) r.push(['Starter current',T.mode==='crank'?Math.round(T.I)+' A':'0 A'],['Pinion',T.pin>.9?'Engaged':'Retracted'],['Voltage at starter',(T.V-(T.mode==='crank'?T.I*.002:0)).toFixed(1)+' V']);
  if(['ring','block','crank'].includes(p)) r.push(['Engine speed',Math.round(T.rpm)+' rpm']);
  if(['alt','belt'].includes(p)) r.push(['Alternator speed',Math.round(T.rpm*2.6)+' rpm'],['Output',T.mode==='run'&&T.fault!=='alt'?'14.2 V, '+Math.round(T.ichg+(T.head?18:0)+(T.blow?24:0)+12)+' A':'None']);
  if(p==='lights') r.push(['Headlights',T.head?'On':'Off'],['Blower + A/C',T.blow?'On':'Off'],['Total load',Math.round((T.head?18:0)+(T.blow?24:0)+(T.mode==='off'?0:12))+' A']);
  return r; },
 steps:[
  {t:"Two jobs: start and recharge",cam:[170,110,170],tgt:[0,0,0],body:["The battery stores energy to start the engine. Once it runs, the belt-driven alternator powers everything and refills the battery.","Tap Turn key: START below and watch the current (yellow dots) flow."],set:K=>{ T.fault=''; T.mode='off'; T.soc=.92; T.head=false; T.blow=false; }},
  {t:"Battery and cables",cam:[-110,90,140],tgt:[-28,16,40],hl:["battery","terminal","poscable","ground"],body:["A resting battery reads about 12.6 volts. The thick red cable runs to the starter; the black ground cable bolts to the engine so the current can return.","Starting draws around 170 amps, so every connection matters."]},
  {t:"Key and solenoid",cam:[90,40,-70],tgt:[10,-8,-26],hl:["key","solenoid","pinion"],body:["START sends a small current from the key to the solenoid. It's an electromagnet: it slides the pinion into the ring gear and closes heavy contacts for the motor.","Watch the brass pinion slide back into the ring gear."],set:K=>{ T.mode='off'; setTimeout(()=>K.state.start(),700); }},
  {t:"Starter spins the engine",cam:[60,-10,-110],tgt:[4,-6,-32],hl:["starter","ring","pinion"],body:["The small pinion turns the big ring gear on the flywheel, spinning the engine at about 200 rpm until it fires.","The gear ratio (about 10 to 1) multiplies the motor's torque."],set:K=>{ T.mode='off'; setTimeout(()=>K.state.start(),700); }},
  {t:"Alternator takes over",cam:[110,50,130],tgt:[8,2,34],hl:["alt","belt","crank"],body:["Once running, the crank pulley drives the belt and the alternator spins about 2.6 times faster than the engine. It holds the system near 14.2 volts.","Battery voltage jumps from 12.6 to about 14 V: that's how you know it's charging."],set:K=>{ if(T.mode!=='run'){ T.mode='run'; T.rpm=700; } T.soc=Math.min(T.soc,.8); }},
  {t:"Weak battery",cam:[170,110,170],tgt:[0,0,0],hl:["battery"],body:["A worn battery's voltage collapses under the starter's load. You hear slow, labored cranking, or a rapid click-click-click when it can't hold the solenoid in.","A jump start or charge gets you going, but a battery that keeps going flat needs a load test."],set:K=>{ T.mode='off'; T.fault='weak'; T.soc=.4; setTimeout(()=>K.state.start(),700); }},
  {t:"Corroded terminal",cam:[-90,70,110],tgt:[-30,24,48],hl:["terminal"],body:["Corrosion adds resistance right where all the current has to pass. Even a good battery can't push enough through: click, no crank. The terminal can even get hot.","Cleaning and tightening the terminals fixes a surprising number of no-starts."],set:K=>{ T.mode='off'; T.fault='corr'; T.soc=.92; setTimeout(()=>K.state.start(),700); }},
  {t:"Dead alternator",cam:[170,110,170],tgt:[0,0,0],hl:["alt"],body:["If the alternator quits, the battery light comes on and everything runs off the battery. Voltage sinks, lights dim, and eventually the engine stalls.","Turn on the headlights and blower to drain it faster."],set:K=>{ T.fault='alt'; T.mode='run'; T.rpm=700; T.soc=.5; T.head=true; T.blow=true; }},
  {t:"Say it to the mechanic",cam:[170,110,170],tgt:[0,0,0],body:["\"Click-click-click\": weak battery or bad connection. \"One loud click, no crank\": starter or solenoid. \"Cranks fine but won't start\": not electrical, think fuel or spark. \"Battery light on while driving\": alternator or belt.","Ask them to test the battery, starter draw and charging voltage. Most parts stores do it free."],set:K=>{ T.fault=''; T.head=false; T.blow=false; T.soc=.92; T.mode='run'; T.rpm=700; }}],
 onStep(K){ K.state.sync&&K.state.sync(); }
});
}
