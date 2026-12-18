/* Brakes: pedal -> booster -> master cylinder -> lines -> ABS -> caliper -> pads -> rotor. Units: cm. */
{
const D=RIG.D;
const INFO={
 pedal:{n:"Brake pedal",s:"Your input",d:"A lever. Pressing it pushes a rod forward into the booster. The pedal's leverage multiplies your foot force about 4 times before anything else helps.",f:["A firm pedal that stops high is healthy","A pedal that sinks slowly to the floor while held means a leak or a failing master cylinder"]},
 pushrod:{n:"Pushrod",s:"Your input",d:"Links the pedal to the brake booster.",f:["Adjusted at the factory so the brakes fully release when the pedal is up"]},
 booster:{n:"Brake booster",s:"Power assist",d:"The big round can on the firewall. It uses engine vacuum (or a pump on some trucks) to add several times more force to your push, so stopping takes a light foot.",f:["If it fails the brakes still work, but the pedal goes rock hard","A hiss from under the dash when pressing the pedal can be a booster leak"]},
 mc:{n:"Master cylinder",s:"Hydraulics",d:"Turns the push on the rod into fluid pressure. It has two pistons feeding two separate circuits, so one leak can't take out every brake.",f:["Pressure in a hard stop reaches about 80-120 bar (1,200-1,700 psi)","A worn master cylinder lets the pedal sink while you hold it"]},
 reservoir:{n:"Brake fluid reservoir",s:"Hydraulics",d:"Holds spare brake fluid. The level drops slowly as the pads wear, because the caliper pistons sit further out.",f:["Marked MIN and MAX","A sudden drop means a leak somewhere"]},
 line:{n:"Brake lines and hose",s:"Hydraulics",d:"Steel tubes along the frame and a flexible rubber hose at each wheel carry the fluid. Fluid can't be squeezed, so pressure arrives instantly.",f:["Rusty steel lines are a common failure on older trucks in salty places","A bulging or cracked rubber hose needs replacing"]},
 abs:{n:"ABS unit",s:"Anti-lock brakes",d:"A pump and fast valves between the master cylinder and the wheels. If a wheel speed sensor sees that wheel about to lock, the valves drop and restore pressure up to about 15 times a second.",f:["You feel it as a buzzing, pulsing pedal in a panic stop: keep pressing hard","With the ABS light on, normal braking still works"]},
 caliper:{n:"Caliper",s:"At the wheel",d:"The clamp that straddles the rotor. Fluid pushes its piston out; the floating body slides on pins so the outer pad gets pulled in too.",f:["A sticking caliper makes the truck pull to one side and the wheel run hot","Slide pins need clean grease to move freely"]},
 piston:{n:"Caliper piston",s:"At the wheel",d:"Fluid pressure pushes it out against the inner pad. A square-cut seal pulls it back a hair when you let go, so the pads don't drag.",f:["Clamp force here can be over 20,000 newtons, roughly the weight of two cars","Corroded pistons stick and wear pads unevenly"]},
 pads:{n:"Brake pads",s:"Wear parts",d:"Friction material bonded to steel backing plates, one each side of the rotor. They're designed to wear out instead of the rotor.",f:["New: about 10-12 mm of friction material. Replace around 3 mm","A small metal tab squeals when they're thin; grinding means metal on metal"]},
 rotor:{n:"Rotor (disc)",s:"Wear parts",d:"Cast-iron disc bolted to the hub that turns with the wheel. Braking turns your speed into heat in the rotor. This one is vented: two faces with cooling vanes between them.",f:["Hard stops heat it to 300-600 °C","A minimum thickness is stamped on it; below that it gets replaced, not resurfaced","Uneven thickness ('warped') makes the pedal pulse"]},
 hub:{n:"Hub and wheel bearing",s:"At the wheel",d:"The wheel bolts to the hub with lug nuts on the studs. The bearing inside lets it spin smoothly.",f:["A worn bearing hums louder with speed"]},
 tire:{n:"Wheel and tire",s:"At the wheel",d:"Brakes only slow the wheel. The tire's grip on the road is what actually stops the truck.",f:["Locked wheels skid and can't steer, which is what ABS prevents"]}};

let T={pedal:0,target:0,v:60,cruise:60,P:0,gap:1,temp:60,rot:0,abs:true,auto:true,t:0,ext:0,lock:false,pulse:0,faults:{air:false,worn:false,booster:false},absAct:false,msg:""};
const R_TIRE=.38;
const K0=RIG.start({
 home:{p:[6,72,178],t:[24,4,6]}, minDist:10, maxDist:400, gridY:-36, xrayDefault:true, shells:["tire","caliper"], info:INFO,
 intro:"Watch the whole chain: your foot, the booster, the hydraulics and the clamp at the wheel. Switch to Manual to press the pedal yourself.",
 dock:`<div class="row"><div class="seg" id="bmode"><button data-m="auto" class="on">Auto demo</button><button data-m="man">Manual</button></div>
   <label class="ctl" id="pedrow" hidden>Brake pedal <input type="range" id="ped" min="0" max="100" value="0"><span class="val" id="pedv">0%</span></label></div>
   <div class="faults"><span class="lab">Try:</span><button class="btn on" id="fabs">ABS on</button><button class="btn warnbtn" id="fair">Air in lines</button><button class="btn warnbtn" id="fworn">Worn pads</button><button class="btn warnbtn" id="fboost">Dead booster</button></div>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,shp,hole,exX,tube,torus,THREE}=K;
  /* rotor, axis = X */
  const rot=grp(); K.state.rot=rot;
  const ann=(ro,ri)=>{ const s=new THREE.Shape(); s.absarc(0,0,ro,0,Math.PI*2,false); s.holes.push(hole(0,0,ri)); return s; };
  for(const x of[-1,1]){ const m=add(rot,exX(ann(16,8.5),.8,64),'iron','rotor'); m.position.x=x*1.0; K.state.rotorMat=K.state.rotorMat||[]; K.state.rotorMat.push(m); }
  for(let k=0;k<36;k++){ const a=k/36*Math.PI*2, v=add(rot,box(1.2,.35,6.5),'iron','rotor'); v.position.set(0,12.2*Math.cos(a),12.2*Math.sin(a)); v.rotation.x=-a; }
  const hat=add(rot,cylX(8.6,4.2,48),'iron','rotor'); hat.position.x=-2.4;
  for(let k=0;k<12;k++){ const a=k/12*Math.PI*2, d=add(rot,cylX(.45,2.2,10),'dark','rotor'); d.position.set(0,14*Math.cos(a+.13),14*Math.sin(a+.13)); }
  const hub=add(rot,cylX(5.2,3,40),'steel','hub'); hub.position.x=-4.8;
  for(let k=0;k<5;k++){ const a=k/5*Math.PI*2, s=add(rot,cylX(.6,4.5,12),'chrome','hub'); s.position.set(-7.6,5.6*Math.cos(a),5.6*Math.sin(a)); }
  const bearing=add(grp(),cylX(3.2,7,32),'dark','hub'); bearing.position.x=1.5;
  /* wheel and tire (x-ray by default) */
  const wh=grp(rot); wh.position.x=-10;
  add(wh,new THREE.CylinderGeometry(21,21,22,64,1,true).rotateZ(Math.PI/2),'chrome','tire');
  const disc=add(wh,cylX(21,1.2,64),'chrome','tire'); disc.position.x=4;
  const tire=add(wh,torus(27,7.5),'rubber','tire'); tire.rotation.y=Math.PI/2; tire.scale.set(1,1,1.45);
  for(let k=0;k<6;k++){ const a=k/6*Math.PI*2, sp=add(wh,box(1.2,13,2.6),'chrome','tire'); sp.position.set(4,11*Math.cos(a),11*Math.sin(a)); sp.rotation.x=-a; }
  /* caliper group, rotated so the pads sit up and toward the back */
  const cal=grp(); cal.rotation.x=-50*D; K.state.cal=cal;
  const sector=(ri,ro,deg)=>{ const pts=[]; for(let a=-deg;a<=deg;a+=4) pts.push([-ro*Math.sin(a*D),ro*Math.cos(a*D)]); for(let a=deg;a>=-deg;a-=4) pts.push([-ri*Math.sin(a*D),ri*Math.cos(a*D)]); return shp(pts); };
  const padS=sector(9.6,15.6,26), backS=sector(9.2,16.2,29);
  const mkPad=side=>{ const g=grp(cal); const f=add(g,exX(padS,1.1,8),'pad','pads'); const b=add(g,exX(backS,.35,8),'steel','pads'); return {g,f,b,side}; };
  K.state.padIn=mkPad(1); K.state.padOut=mkPad(-1);
  const body=grp(cal); K.state.body=body;
  const hous=add(body,box(4.6,8.6,15),'red','caliper'); hous.position.set(5.6,12.6,0);
  const bridge=add(body,box(13,2.4,11),'red','caliper'); bridge.position.set(.9,17.9,0);
  const fing=add(body,box(1.6,7,12.5),'red','caliper'); fing.position.set(-4.8,14.2,0);
  const bleed=add(body,cylY(.45,2.4,10),'brass','caliper'); bleed.position.set(6.3,17.8,4.5);
  const inlet=add(body,cylX(.7,1.6,12),'steel','caliper'); inlet.position.set(8.5,15.2,-3.5);
  for(const z of[-8.6,8.6]){ const pin=add(cal,cylX(.55,10,12),'chrome','caliper'); pin.position.set(3.5,11.8,z); }
  const pist=add(body,cylX(2.7,3.2,36),'chrome','piston'); K.state.pist=pist; pist.position.set(3.8,12.6,0);
  /* hydraulics and pedal, inboard toward +X */
  const Y=26, Z=24;
  const mc=add(grp(),cylX(2.8,16,32),'alu','mc'); mc.position.set(38,Y,Z);
  const res=add(grp(),box(9,5,6),'glass','reservoir'); res.position.set(38,Y+5.2,Z); add(grp(),box(8.6,3,5.6),'fluid','reservoir').position.set(38,Y+4.4,Z);
  const cap=add(grp(),cylY(1.6,1.2,20),'black','reservoir'); cap.position.set(38,Y+8.3,Z);
  const boost=add(grp(),cylX(11,12,48),'black','booster'); boost.position.set(53,Y,Z);
  const rod=add(grp(),cylX(.5,10,12),'steel','pushrod'); rod.position.set(64,Y,Z); K.state.rod=rod;
  const ped=grp(); ped.position.set(71,Y+18,Z); K.state.ped=ped;
  add(ped,box(1.6,34,2.4),'steel','pedal').position.set(0,-17,0);
  add(ped,box(4.5,1.6,9),'rubber','pedal').position.set(-.6,-34.5,0);
  add(ped,cylZ(1,6,16),'dark','pedal');
  const abs=add(grp(),box(9,7,8),'alu','abs'); abs.position.set(22,14,22);
  add(grp(),box(3,2.4,8.4),'black','abs').position.set(22,18.6,22);
  /* brake line from master cylinder through ABS to the caliper */
  const inW=new THREE.Vector3(8.5,15.2,-3.5).applyAxisAngle(new THREE.Vector3(1,0,0),-50*D);
  const linePts=[[30,Y,Z],[27,Y-4,Z],[24,15,22],[16,14,19],[12,17,9],[9,20,0],[8,inW.y+4,inW.z+2],[inW.x+1.5,inW.y,inW.z]];
  add(grp(),tube(linePts,.42,120),'steel','line');
  K.state.flow=new K.Flow(linePts,26,0xffc24a,.55);
  K.state.fluid=add(grp(),tube(linePts,.62,120),{color:0xffb020,metalness:0,roughness:.4,transparent:true,opacity:.0},'line'); K.state.fluid.userData.nopick=true; K.state.fluid.userData.ownEmissive=true;
  K.state.rotorMat.forEach(m=>m.userData.ownEmissive=true);
 },
 bindDock(K){ const $=K.$;
  document.querySelectorAll('#bmode button').forEach(b=>b.onclick=()=>{ T.auto=b.dataset.m==='auto'; document.querySelectorAll('#bmode button').forEach(x=>x.classList.toggle('on',x===b)); $('pedrow').hidden=T.auto; if(!T.auto){ T.target=+$('ped').value/100; } });
  $('ped').oninput=e=>{ T.target=+e.target.value/100; $('pedv').textContent=e.target.value+'%'; };
  const tog=(id,fn)=>{ $(id).onclick=()=>{ fn(); sync(); }; };
  const sync=()=>{ $('fabs').classList.toggle('on',T.abs); $('fabs').textContent=T.abs?'ABS on':'ABS off'; $('fair').classList.toggle('on',T.faults.air); $('fworn').classList.toggle('on',T.faults.worn); $('fboost').classList.toggle('on',T.faults.booster); };
  tog('fabs',()=>T.abs=!T.abs); tog('fair',()=>T.faults.air=!T.faults.air); tog('fworn',()=>T.faults.worn=!T.faults.worn); tog('fboost',()=>T.faults.booster=!T.faults.booster);
  K.state.sync=sync; },
 update(K,dt){ const S=K.state; if(!dt) return; T.t+=dt;
  if(T.auto){ const c=T.t%10; T.target=c<3?0:c<5.8?(T.panic?1:.55):c<6.8?.3:0; if(c<.05) T.panic=!T.panic; }
  const spongy=T.faults.air;
  T.pedal+=(T.target-T.pedal)*Math.min(1,dt*(spongy?4:9));
  // pressure: booster multiplies, air in the lines wastes pedal travel
  let eff=spongy?Math.max(0,T.pedal-.35)/.65:T.pedal; let P=eff*95*(T.faults.booster?.3:1);
  // ABS: in a hard stop the valves cycle
  T.absAct=false; const want=P>58&&T.v>6;
  if(want&&T.abs){ T.absAct=true; T.pulse+=dt*15; P=58+18*Math.sin(T.pulse*Math.PI*2); }
  T.lock=want&&!T.abs;
  T.P+=(P-T.P)*Math.min(1,dt*14);
  const clamp=Math.min(1,T.P/4);
  T.gap=1-clamp;
  // speed: braking force from pressure; locked tires slide (less grip, no steering)
  let dec=T.lock?6.2:Math.min(9.5,T.P*.11); if(T.faults.worn) dec*=.8;
  if(T.P>1&&T.v>0){ T.v=Math.max(0,T.v-dec*3.6*dt); } else if(T.P<1){ T.v=Math.min(T.cruise,T.v+1.8*3.6*dt*(T.v<T.cruise?1:0)); }
  const vms=T.v/3.6, w=T.lock?0:vms/R_TIRE*(T.absAct?(.82+.18*Math.sin(T.pulse*Math.PI*2)):1);
  T.rot+=w*dt*.16;
  T.temp+=(T.P>1&&!T.lock?dec*vms*.9:0)*dt*2.2 - (T.temp-45)*dt*.16*(1+vms/20);
  T.msg=T.lock?'Wheel locked: skidding, no steering':T.absAct?'ABS pulsing the brakes':T.faults.worn&&T.P>4?'Grinding: metal backing on the rotor':spongy&&T.pedal>.3&&T.P<20?'Spongy pedal: travel wasted squeezing air':T.faults.booster&&T.pedal>.5?'Hard pedal: no booster assist':'';
  // visuals
  S.rot.children.forEach(()=>{}); S.rot.rotation.x=T.rot;
  S.ped.rotation.z=T.pedal*(spongy?.38:.24);
  S.rod.position.x=64-T.pedal*(spongy?4.4:2.8);
  const g=.42*T.gap, wornT=T.faults.worn?.22:1, fw=1.1*wornT, face=1.4+g;
  for(const P of [S.padIn,S.padOut]){ P.g.position.x=P.side*face; P.f.scale.x=wornT; P.f.position.x=P.side*fw/2; P.b.position.x=P.side*(fw+.175); }
  S.pist.position.x=face+fw+.35+1.6;
  S.body.position.x=4.0-(face+fw+.35);
  const hot=Math.max(0,Math.min(1,(T.temp-180)/420)); S.rotorMat.forEach(m=>{ m.material.emissive.setRGB(1,.25+.35*hot,.05); m.material.emissiveIntensity=hot*1.4; });
  S.fluid.material.opacity=Math.min(.75,T.P/90); S.fluid.material.emissive.setRGB(1,.6,.1); S.fluid.material.emissiveIntensity=T.P/120;
  const dp=(T.pedal-(S.lastPed||0)); S.lastPed=T.pedal; S.flow.step(dp*70+(T.absAct?Math.sin(T.pulse*Math.PI*2)*dt*6:0)); S.flow.mat.opacity=.35+.65*Math.min(1,T.P/60);
 },
 hud(K){ return `<div class="dial"><small>Speed</small><b>${Math.round(T.v)} km/h</b></div><div class="dial"><small>Line pressure</small><b>${Math.round(T.P)} bar</b></div><div class="dial ${T.temp>450?'warn':''}"><small>Rotor</small><b>${Math.round(T.temp)} °C</b></div>${T.msg?`<div class="dial warn"><small>Now</small><b style="font-size:14px">${T.msg}</b></div>`:''}`; },
 live(K,s){ if(!s) return []; const p=s.part, r=[];
  if(p==='pedal'||p==='pushrod') r.push(['Pedal travel',Math.round(T.pedal*100)+'%'],['Foot force',Math.round(T.pedal*(T.faults.booster?450:220))+' N']);
  if(p==='booster') r.push(['Assist',T.faults.booster?'None (failed)':'About 4-6×'],['Output force',Math.round(T.P*25)+' N']);
  if(['mc','line','abs','reservoir'].includes(p)) r.push(['Pressure',Math.round(T.P)+' bar ('+Math.round(T.P*14.5)+' psi)']);
  if(p==='abs') r.push(['ABS',T.abs?(T.absAct?'Pulsing ~15×/s':'Standing by'):'Switched off']);
  if(['caliper','piston','pads'].includes(p)) r.push(['Clamp force',(T.P*1e5*.00229/1000).toFixed(1)+' kN'],['Pad gap',(T.gap*.4).toFixed(2)+' mm']);
  if(p==='pads') r.push(['Friction left',T.faults.worn?'2 mm (replace)':'10 mm']);
  if(['rotor','hub','tire'].includes(p)) r.push(['Wheel speed',T.lock?'0 (locked)':Math.round(T.v/3.6/R_TIRE*60/(2*Math.PI))+' rpm'],['Rotor temperature',Math.round(T.temp)+' °C'],['Truck speed',Math.round(T.v)+' km/h']);
  return r; },
 steps:[
  {t:"From your foot to the wheel",cam:[6,72,178],tgt:[24,4,6],body:["Every brake job comes down to this chain: pedal, booster, master cylinder, fluid lines, ABS unit, then the caliper squeezing the pads onto the rotor.","Tap any part to see what it does and its live numbers. Use Manual to press the pedal yourself."],set:()=>{ T.auto=true; }},
  {t:"Pedal and booster",cam:[104,58,104],tgt:[54,20,24],hl:["pedal","pushrod","booster"],body:["The pedal is a lever that multiplies your push. The booster, the big black can, adds several times more force using engine vacuum.","Turn on Dead booster: the brakes still work but you'd need to stand on the pedal."]},
  {t:"Master cylinder and fluid",cam:[46,44,74],tgt:[30,20,20],hl:["mc","reservoir","line"],body:["The master cylinder turns that push into fluid pressure. Brake fluid can't be squeezed, so the pressure reaches the wheel instantly. Watch the line glow brighter as pressure builds.","The reservoir level drops slowly as pads wear. A sudden drop means a leak."]},
  {t:"Caliper and pads",cam:[30,26,-28],tgt:[2,10,-8],hl:["caliper","piston","pads"],body:["Fluid pushes the caliper piston out against the inner pad. The caliper body floats on two pins, so the outer pad gets pulled in from the other side.","When you let go, the piston seal pulls it back a fraction of a millimetre so the pads stop rubbing."]},
  {t:"Friction makes heat",cam:[-36,24,42],tgt:[0,4,0],hl:["rotor"],body:["The pads rub the spinning rotor and turn the truck's speed into heat. Hard stops push the rotor to several hundred degrees: watch it glow.","The vanes between the two faces pump air through to cool it."]},
  {t:"ABS in a panic stop",cam:[22,42,84],tgt:[18,10,10],hl:["abs","rotor"],body:["In a panic stop, sensors see a wheel about to lock and the ABS valves release and reapply pressure about 15 times a second. The wheel keeps turning, so you can still steer.","You feel it as buzzing through the pedal. Keep pressing hard; don't pump."],set:()=>{ T.abs=true; T.auto=true; T.panic=true; }},
  {t:"Without ABS",cam:[-36,24,42],tgt:[0,4,0],hl:["tire"],body:["Turn ABS off and the hard stop locks the wheel: it stops spinning while the truck keeps sliding. A skidding tire has less grip and can't steer.","That's why the ABS warning light matters, even though normal braking still works."],set:()=>{ T.abs=false; T.auto=true; T.panic=true; }},
  {t:"Worn pads",cam:[30,26,-28],tgt:[2,10,-8],hl:["pads"],body:["Pads are meant to wear out. Below about 3 mm they need replacing. Let them go to metal and the steel backing grinds the rotor, turning a pad job into a pads-and-rotors job.","Turn on Worn pads to see how thin that is."],set:()=>{ T.faults.worn=true; T.abs=true; }},
  {t:"Spongy pedal",cam:[78,46,80],tgt:[40,22,24],hl:["pedal","line"],body:["Air in the lines gets squeezed before any pressure builds, so the pedal travels a long way and feels soft. That's dangerous: get the brakes bled.","Old brake fluid that has absorbed water can boil under hard use and cause the same feel."],set:()=>{ T.faults.worn=false; T.faults.air=true; T.auto=true; }}],
 onStep(K){ K.state.sync&&K.state.sync(); const $=K.$; document.querySelectorAll('#bmode button').forEach(x=>x.classList.toggle('on',(x.dataset.m==='auto')===T.auto)); $('pedrow').hidden=T.auto; }
});
}
