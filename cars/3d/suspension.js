/* Steering and suspension: a truck front end with double wishbones and coil-overs (like a Tundra), rack-and-pinion steering, sway bar.
   X = across the truck (left -), Y = up, Z = forward. Units: cm. Each side is a quarter-car: road moves the wheel, spring and shock move the body. */
{
const D=RIG.D;
const INFO={
 frame:{n:"Frame and crossmember",s:"Structure",d:"The truck's ladder frame. The suspension arms bolt to brackets on the front crossmember.",f:["Check older trucks for frame rust, especially where roads are salted"]},
 uca:{n:"Upper control arm",s:"Suspension",d:"The short top arm. Together with the lower arm it forms a 'double wishbone' that lets the wheel move up and down while keeping it upright.",f:["Lift kits often swap these for arms with more ball-joint angle"]},
 lca:{n:"Lower control arm",s:"Suspension",d:"The big bottom arm. It carries the coil-over and most of the load.",f:["Bent arms after hitting a curb throw the alignment off"]},
 ball:{n:"Ball joints",s:"Suspension",d:"Ball-and-socket joints connecting each control arm to the knuckle. They pivot up and down and swivel when you steer.",f:["Worn ones clunk over bumps and let the wheel wobble","A failed ball joint can let the wheel fold under: replace worn ones promptly"]},
 bushing:{n:"Control arm bushings",s:"Suspension",d:"Rubber sleeves where the arms bolt to the frame. They let the arm pivot and soak up vibration.",f:["Cracked or squashed bushings cause clunks, wander and uneven tire wear"]},
 knuckle:{n:"Steering knuckle",s:"Steering",d:"The upright that carries the hub, brake and wheel. It pivots on the two ball joints when you steer.",f:[]},
 coil:{n:"Coil spring",s:"Suspension",d:"Holds up the truck's weight. It compresses over a bump and pushes back.",f:["Sagging springs lower the truck and change the alignment"]},
 shock:{n:"Shock absorber",s:"Suspension",d:"An oil-filled damper inside the spring (together a 'coil-over'). It slows the spring down so the truck doesn't keep bouncing after a bump.",f:["Worn shocks: bouncy, floaty ride, nose-dive when braking","Oil on the outside of the shock body means it's leaking"]},
 sway:{n:"Sway bar",s:"Suspension",d:"A springy steel bar linking left and right. In a turn it twists and resists the body leaning.",f:["Also called an anti-roll or stabilizer bar"]},
 link:{n:"Sway bar end links",s:"Suspension",d:"Short links from the sway bar to the lower arms.",f:["The most common cause of a clunk over small bumps: cheap to replace"]},
 rack:{n:"Steering rack",s:"Steering",d:"Turning the steering wheel spins a pinion gear that slides this toothed rack left or right. Power steering helps push it.",f:["A whine when turning can be low power-steering fluid or a tired pump"]},
 tierod:{n:"Tie rods",s:"Steering",d:"Rods from each end of the rack to the knuckle's steering arm. The outer ends are ball joints too.",f:["Worn tie-rod ends make steering loose and eat tire edges","Turning the tie rods is how the shop sets toe"]},
 column:{n:"Steering shaft",s:"Steering",d:"Connects the steering wheel to the pinion on the rack, with universal joints along the way.",f:[]},
 hub:{n:"Hub, bearing and brake",s:"Wheel end",d:"The wheel bearing lets the hub spin. The brake rotor and caliper ride here too.",f:["A bad bearing hums louder with speed and changes when you swerve"]},
 tire:{n:"Wheel and tire",s:"Wheel end",d:"Follows the road. The suspension's job is to keep it pressed on the road while the body stays calm.",f:["Alignment angles decide how evenly the tread wears"]}};

const T={road:0,steer:0,auto:false,kmh:30,worn:false,swayOff:false,camber:0,toe:0,t:0,off:0,zb:[0,0],vb:[0,0],u:[0,0],du:[0,0],rel:[0,0],ang:[0,0],spin:0,msg:""};
const WX=82, AX=68, TR=38;
const prof=(side,z)=>{ const p=T.road; if(p===0) return .3*Math.sin(z*.05+side);
  const hump=(z,w,h)=>{ const m=((z%600)+600)%600; return m<w?h*.5*(1-Math.cos(m/w*Math.PI*2)):0; };
  if(p===1) return side===0?hump(z,90,9):0; if(p===2) return hump(z,90,8); return 2.2*Math.sin(z*.22+side); };
RIG.start({
 home:{p:[230,150,270],t:[0,0,-10]}, minDist:10, maxDist:700, gridY:-60, xrayDefault:false, shells:['tire'], info:INFO,
 intro:"Pick a road and steer. Tap any part to see its job and live numbers.",
 dock:`<div class="seg" id="rsel"><button data-r="0" class="on">Smooth</button><button data-r="1">One bump</button><button data-r="2">Bumps</button><button data-r="3">Washboard</button></div>
  <label class="ctl">Steering <input type="range" id="st" min="-100" max="100" value="0"><span class="val" id="stv">straight</span></label>
  <label class="ctl">Truck speed <input type="range" id="kmh" min="0" max="80" value="30"><span class="val" id="kmhv">30 km/h</span></label>
  <div class="faults"><span class="lab">Try:</span><button class="btn warnbtn" id="fworn">Worn shocks</button><button class="btn warnbtn" id="fsway">Sway bar off</button><button class="btn" id="fauto">Auto steer</button></div>
  <label class="ctl">Camber <input type="range" id="cam" min="-30" max="30" value="0"><span class="val" id="camv">0.0°</span></label>
  <label class="ctl">Toe <input type="range" id="toe" min="-30" max="30" value="0"><span class="val" id="toev">0.0°</span></label>`,
 build(K){ const {add,grp,cylX,cylY,cylZ,box,tube,THREE,V3}=K, S=K.state; const UP=V3(0,1,0);
  S.bar=(par,r,mk,part)=>add(par,cylY(r,1,24),mk,part);
  S.setBar=(m,a,b)=>{ const d=b.clone().sub(a), l=d.length(); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1,l,1); m.quaternion.setFromUnitVectors(UP,d.normalize()); };
  /* road strips */
  S.road=[]; for(const s of[-1,1]){ const im=new THREE.InstancedMesh(box(30,1.5,10),(()=>{ const m=new THREE.MeshStandardMaterial({color:0x26292c,roughness:.95,envMapIntensity:.2}); m.color.convertSRGBToLinear(); return m; })(),40); K.scene.add(im); S.road.push(im); }
  /* frame (moves with the body) */
  S.fr=grp(); for(const s of[-1,1]){ add(S.fr,box(8,12,110),'frame','frame').position.set(s*42,31,-30); add(S.fr,box(12,16,14),'frame','frame').position.set(s*50,40,0); }
  add(S.fr,box(76,14,16),'frame','frame').position.set(0,-10,0);
  for(const s of[-1,1]) for(const z of[-15,15]) add(S.fr,box(6,10,4),'frame','frame').position.set(s*36,-12,z);
  add(S.fr,cylX(3.2,48,20),'alu','rack').position.set(0,-4,-15);
  add(S.fr,cylX(2,62,14),'black','sway').position.set(0,-7,22);
  S.swayArm={}; for(const s of[-1,1]){ const a=S.bar(S.fr,1.6,'black','sway'); S.setBar(a,V3(s*31,-7,22),V3(s*42,-7,9)); }
  S.colm=S.bar(S.fr,1.3,'steel','column'); S.setBar(S.colm,V3(10,-4,-15),V3(18,30,-72));
  S.wheel=grp(S.fr); S.wheel.position.set(18,30,-72); S.wheel.rotation.x=-.75;
  add(S.wheel,new THREE.TorusGeometry(14,1.6,12,40),'black','column'); add(S.wheel,box(28,2,2),'black','column'); add(S.wheel,cylZ(3,3,16),'black','column');
  /* corners */
  S.c=[-1,1].map((s,i)=>{ const C={s};
   C.kn=grp(); // knuckle at the steering axis, follows the wheel
   const ks=K.shp([[-3.5,-17],[3.5,-17],[5,-6],[6,6],[3.5,20],[3,24.5],[-3,24.5],[-3.5,20],[-4.5,8],[-4.5,-3],[-14,-4.5],[-17.5,-6.5],[-17,-8.5],[-13,-9],[-4,-10.5]]);
   const kg=new THREE.ExtrudeGeometry(ks,{depth:5,bevelEnabled:true,bevelThickness:.8,bevelSize:.8,bevelSegments:2}); kg.translate(0,0,-2.5); kg.rotateY(-Math.PI/2); add(C.kn,kg,'iron','knuckle');
   add(C.kn,K.cylC(4.5,7),'iron','knuckle').rotation.z=Math.PI/2;
   C.hub=grp(C.kn); C.hub.position.x=s*12;
   for(const dx of[-1.6,1.6]) add(C.hub,K.cylC(17,1.1,.3,64),'iron','hub').rotation.z=Math.PI/2, C.hub.children[C.hub.children.length-1].position.x=-s*4+dx; for(let k=0;k<30;k++){ const v=add(C.hub,box(2.2,6,.8,.2),'iron','hub'); const a=k/30*Math.PI*2; v.position.set(-s*4,12.5*Math.cos(a),12.5*Math.sin(a)); v.rotation.x=-a; } add(C.hub,K.cylC(9,5),'iron','hub').rotation.z=Math.PI/2; C.hub.children[C.hub.children.length-1].position.x=-s*1.5; add(C.hub,cylX(6,8,32),'steel','hub');
   add(C.kn,box(6,14,12,2),'red','hub').position.set(s*7,10,-12); add(C.kn,box(3,9,4,1),'red','hub').position.set(s*11,12,-12);
   const WH=PARTS.wheel(K,C.hub,{R:TR,W:27,rim:23,out:s,part:'tire'}); C.spin=WH.spin;
   C.lcaF=S.bar(K.scene,2.2,'iron','lca'); C.lcaB=S.bar(K.scene,2.2,'iron','lca'); C.ucaF=S.bar(K.scene,1.7,'iron','uca'); C.ucaB=S.bar(K.scene,1.7,'iron','uca');
   C.bjU=add(K.scene,new THREE.SphereGeometry(2.6,16,12),'dark','ball'); C.bjL=add(K.scene,new THREE.SphereGeometry(3,16,12),'dark','ball');
   C.bush=[0,1,2,3].map(()=>add(K.scene,cylZ(2.8,5,16),'rubber','bushing'));
   C.shock=S.bar(K.scene,2.6,'yellow','shock'); C.rod=S.bar(K.scene,.9,'chrome','shock');
   const helix=new (class extends THREE.Curve{ getPoint(t,o=new THREE.Vector3()){ const a=t*Math.PI*2*7; return o.set(5.2*Math.cos(a),t-.5,5.2*Math.sin(a)); } })();
   C.coil=add(K.scene,new THREE.TubeGeometry(helix,200,.7,8,false),'spring','coil');
   C.tie=S.bar(K.scene,1.2,'steel','tierod'); C.tieEnd=add(K.scene,new THREE.SphereGeometry(1.9,12,10),'dark','tierod');
   C.link=S.bar(K.scene,1,'dark','link');
   return C; });
 },
 bindDock(K){ const $=K.$;
  document.querySelectorAll('#rsel button').forEach(b=>b.onclick=()=>{ T.road=+b.dataset.r; document.querySelectorAll('#rsel button').forEach(x=>x.classList.toggle('on',x===b)); });
  $('st').oninput=e=>{ T.auto=false; $('fauto').classList.remove('on'); T.steer=+e.target.value/100; };
  $('kmh').oninput=e=>{ T.kmh=+e.target.value; $('kmhv').textContent=T.kmh+' km/h'; };
  $('fworn').onclick=()=>{ T.worn=!T.worn; $('fworn').classList.toggle('on',T.worn); };
  $('fsway').onclick=()=>{ T.swayOff=!T.swayOff; $('fsway').classList.toggle('on',T.swayOff); };
  $('fauto').onclick=()=>{ T.auto=!T.auto; $('fauto').classList.toggle('on',T.auto); };
  $('cam').oninput=e=>{ T.camber=+e.target.value/10; $('camv').textContent=T.camber.toFixed(1)+'°'; };
  $('toe').oninput=e=>{ T.toe=+e.target.value/10; $('toev').textContent=T.toe.toFixed(1)+'°'; };
  K.state.sync=()=>{ document.querySelectorAll('#rsel button').forEach(x=>x.classList.toggle('on',+x.dataset.r===T.road)); $('fworn').classList.toggle('on',T.worn); $('fsway').classList.toggle('on',T.swayOff); $('fauto').classList.toggle('on',T.auto);
   $('cam').value=T.camber*10; $('camv').textContent=T.camber.toFixed(1)+'°'; $('toe').value=T.toe*10; $('toev').textContent=T.toe.toFixed(1)+'°'; $('kmh').value=T.kmh; $('kmhv').textContent=T.kmh+' km/h'; }; },
 update(K,dt,rdt){ const S=K.state, V3=K.V3; T.t+=dt;
  if(T.auto) T.steer=Math.sin(T.t*.7)*.85;
  K.$('stv').textContent=Math.abs(T.steer)<.03?'straight':(T.steer>0?'left ':'right ')+Math.round(Math.abs(T.steer)*100)+'%';
  if(T.auto) K.$('st').value=T.steer*100;
  const v=T.kmh/3.6*100; T.off+=v*dt;
  // body dynamics per side: 1.3 Hz spring; damping ratio 0.35 healthy, 0.06 worn
  const w=8.2, z=T.worn?.06:.35, swayK=T.swayOff?0:.9;
  const lat=T.steer*(T.kmh/40)**2*5; // body roll offset in a turn (cm at each side)
  const n=Math.max(1,Math.ceil(dt/.004)), h=dt/n;
  for(let it=0;it<n;it++){ for(let i=0;i<2;i++){ const side=i===0?-1:1, zz=T.off+it*h*v; const u=prof(i,zz), du=(prof(i,zz+v*h)-u)/h||0;
     const rel=T.zb[i]-u, other=T.zb[1-i]-prof(1-i,zz);
     const off=-side*lat*(T.swayOff?1.8:1);
     const acc=-w*w*(rel-off)-2*z*w*(T.vb[i]-du)-swayK*w*w*.5*(rel-other);
     T.vb[i]+=acc*h; T.zb[i]+=T.vb[i]*h; T.u[i]=u; T.du[i]=du; T.rel[i]=u-T.zb[i]; } }
  // frame follows the body: height = average, roll from the difference
  const avg=(T.zb[0]+T.zb[1])/2, roll=(T.zb[1]-T.zb[0])/(2*WX);
  S.fr.position.y=avg; S.fr.rotation.z=roll;
  const F=p=>S.fr.localToWorld(p);
  // steering: rack shift, inside wheel turns more (Ackermann)
  const maxA=32*D, base=T.steer*maxA; const rackShift=T.steer*6;
  S.wheel.rotation.z=-T.steer*Math.PI*1.6;
  S.c.forEach((C,i)=>{ const s=C.s, inner=(T.steer>0&&s<0)||(T.steer<0&&s>0); const a=base*(inner?1.12:.88)+(-s*T.toe*D*2);
   T.ang[i]=a;
   C.kn.position.set(s*AX,T.u[i],0); C.kn.rotation.set(0,a,-s*T.camber*D*3,'YXZ');
   T.spin+=0; C.spin.rotation.x=-T.off/TR;
   C.kn.updateMatrixWorld(); const KW=p=>C.kn.localToWorld(p);
   const bjU=KW(V3(0,22,0)), bjL=KW(V3(0,-15,0)), arm=KW(V3(0,-6,-16));
   const lF=F(V3(s*36,-14,15)), lB=F(V3(s*36,-14,-15)), uF=F(V3(s*40,21,11)), uB=F(V3(s*40,21,-11));
   S.setBar(C.lcaF,lF,bjL); S.setBar(C.lcaB,lB,bjL); S.setBar(C.ucaF,uF,bjU); S.setBar(C.ucaB,uB,bjU);
   C.bjU.position.copy(bjU); C.bjL.position.copy(bjL); [lF,lB,uF,uB].forEach((p,k)=>C.bush[k].position.copy(p));
   const lMid=lF.clone().add(lB).multiplyScalar(.5), cBot=lMid.clone().lerp(bjL,.62), cTop=F(V3(s*50,36,0));
   const d=cTop.clone().sub(cBot), L=d.length(), dir=d.clone().normalize();
   S.setBar(C.shock,cBot,cBot.clone().add(dir.clone().multiplyScalar(L*.55))); S.setBar(C.rod,cBot.clone().add(dir.clone().multiplyScalar(L*.5)),cTop);
   C.coil.position.copy(cBot).add(cTop).multiplyScalar(.5); C.coil.position.add(dir.clone().multiplyScalar(L*.08)); C.coil.scale.set(1,L*.72,1); C.coil.quaternion.setFromUnitVectors(V3(0,1,0),dir);
   const rackEnd=F(V3(s*27+rackShift,-4,-15)); S.setBar(C.tie,rackEnd,arm); C.tieEnd.position.copy(arm);
   const linkTop=F(V3(s*42,-7,9)), linkBot=lF.clone().lerp(bjL,.5); S.setBar(C.link,linkTop,linkBot);
  });
  // road strips
  S.road.forEach((im,i)=>{ const s=i===0?-1:1; for(let k=0;k<40;k++){ const zz=-200+k*10-((T.off%10)+10)%10; const y=prof(i,T.off+zz)-TR-.75; K.state.dm=K.state.dm||new K.THREE.Object3D(); const dm=K.state.dm; dm.position.set(s*(AX+12),y,zz); dm.updateMatrix(); im.setMatrixAt(k,dm.matrix); } im.instanceMatrix.needsUpdate=true; });
  const bounce=Math.abs(T.vb[0])+Math.abs(T.vb[1]);
  T.msg=T.worn&&bounce>18?'Still bouncing: worn shocks aren\'t damping':Math.abs(T.camber)>1.2?(T.camber>0?'Positive camber: outer edge wear':'Negative camber: inner edge wear'):Math.abs(T.toe)>.8?'Toe off: tires scrub and wear fast':T.swayOff&&Math.abs(roll)>.012?'More body lean without the sway bar':'';
 },
 hud(K){ const roll=Math.atan((T.zb[1]-T.zb[0])/(2*WX))/D; return `<div class="dial"><small>Speed</small><b>${T.kmh} km/h</b></div><div class="dial"><small>Body roll</small><b>${Math.abs(roll).toFixed(1)}°</b></div><div class="dial"><small>Steering</small><b>${Math.round(Math.abs(T.ang[0])/D)}° / ${Math.round(Math.abs(T.ang[1])/D)}°</b></div>${T.msg?`<div class="dial warn"><small>Now</small><b style="font-size:14px">${T.msg}</b></div>`:''}`; },
 live(K,s){ if(!s) return []; const p=s.part, r=[], L=0,R=1, mm=x=>Math.round(x*10)+' mm';
  if(['coil','shock','lca','uca','ball','bushing','link','frame'].includes(p)) r.push(['Left wheel travel',mm(T.rel[L])],['Right wheel travel',mm(T.rel[R])]);
  if(p==='coil') r.push(['Spring force (left)',(Math.max(0,(T.rel[L]+12))*0.6).toFixed(1)+' kN']);
  if(p==='shock') r.push(['Shock speed (left)',Math.round(Math.abs(T.vb[L]-T.du[L])*10)+' mm/s'],['Damping',T.worn?'Worn: almost none':'Healthy']);
  if(['sway','link'].includes(p)) r.push(['Sway bar twist',mm(Math.abs(T.rel[L]-T.rel[R]))],['Sway bar',T.swayOff?'Disconnected':'Connected']);
  if(['rack','tierod','column','knuckle','ball'].includes(p)) r.push(['Rack travel',(T.steer*60).toFixed(0)+' mm'],['Left wheel angle',(T.ang[0]/D).toFixed(1)+'°'],['Right wheel angle',(T.ang[1]/D).toFixed(1)+'°']);
  if(['tire','hub','knuckle'].includes(p)) r.push(['Camber',T.camber.toFixed(1)+'°'],['Toe',T.toe.toFixed(1)+'°'],['Wheel speed',Math.round(T.kmh/3.6/(TR/100)*60/(2*Math.PI))+' rpm']);
  return r; },
 steps:[
  {t:"The front end",cam:[230,150,270],tgt:[0,0,-10],body:["This is a truck front end like your Tundra's: upper and lower control arms (a double wishbone), coil-over shocks, a sway bar and rack-and-pinion steering.","Pick a road at the bottom, steer, and tap any part."],set:()=>{ T.road=0; T.auto=false; T.steer=0; T.worn=false; T.swayOff=false; T.camber=0; T.toe=0; T.kmh=30; }},
  {t:"Springs hold the weight",xray:true,cam:[-130,60,150],tgt:[-55,8,0],hl:["coil"],body:["The coil springs hold the truck up. Over a bump the wheel moves up and the spring compresses, so the body barely moves.","Watch the travel numbers by tapping the spring."],set:()=>{ T.road=2; }},
  {t:"Shocks stop the bounce",xray:true,cam:[-130,60,150],tgt:[-55,8,0],hl:["shock"],body:["Without a shock the spring would keep bouncing like a pogo stick. The shock pushes oil through small holes, turning the bounce into heat.","Turn on Worn shocks and watch the body keep bobbing after each bump. That's the floaty ride and nose-dive of worn shocks."],set:()=>{ T.worn=true; T.road=1; }},
  {t:"Control arms and ball joints",xray:true,cam:[-110,40,140],tgt:[-55,2,0],hl:["lca","uca","ball","bushing"],body:["The two arms hinge on rubber bushings at the frame and hold the knuckle with ball joints, so the wheel can move up and down and steer.","Worn ball joints and bushings are the classic clunk over bumps."],set:()=>{ T.worn=false; T.road=2; }},
  {t:"Rack and tie rods",xray:false,cam:[50,90,-130],tgt:[0,-4,-15],hl:["rack","tierod","column"],body:["Turning the steering wheel slides the rack sideways. Tie rods push and pull the knuckles' steering arms.","Worn tie-rod ends make steering feel loose and wear the tire edges."],set:()=>{ T.auto=true; T.road=0; }},
  {xray:false,t:"The inside wheel turns more",cam:[0,170,20],tgt:[0,0,0],hl:["knuckle"],body:["In a turn the inside wheel follows a tighter circle, so it has to steer more than the outside wheel. The steering arms are angled to make that happen (Ackermann steering).","Compare the two angles in the readout."],set:()=>{ T.auto=false; T.steer=.8; }},
  {t:"Sway bar in a turn",cam:[0,40,240],tgt:[0,10,0],hl:["sway","link"],body:["In a turn the body leans toward the outside. The sway bar twists and pushes back, keeping it flatter.","Turn on Sway bar off and watch the lean grow. Worn end links are the usual small-bump clunk."],set:()=>{ T.auto=true; T.kmh=60; T.swayOff=false; }},
  {t:"Camber: tilt",cam:[0,20,260],tgt:[0,0,0],hl:["tire"],body:["Camber is the wheel's tilt seen from the front. Too much tilt in and the inner edge of the tire wears; tilt out and the outer edge wears.","Slide Camber (exaggerated here so you can see it). A bent arm or sagging spring knocks camber out."],set:()=>{ T.auto=false; T.steer=0; T.kmh=30; T.camber=1.8; }},
  {t:"Toe: pointing in or out",cam:[0,210,30],tgt:[0,0,0],hl:["tierod","tire"],body:["Toe is whether the wheels point in or out seen from above. A little is normal; too much and the tires scrub sideways and wear fast, with a feathered edge.","Shops set toe by turning the tie rods. Hitting a pothole hard can knock it out."],set:()=>{ T.camber=0; T.toe=1.4; }},
  {t:"Wheel bearing",xray:true,cam:[-150,50,110],tgt:[-75,0,0],hl:["hub"],body:["The bearing in the hub lets the wheel spin freely. A worn one hums or growls louder as speed rises and changes when you swerve, because the load shifts side to side.","Tell the mechanic: humming that gets louder with speed and changes in turns."],set:()=>{ T.toe=0; T.kmh=60; }}],
 onStep(K){ K.state.sync&&K.state.sync(); }
});
}
