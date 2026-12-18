/* Diagrams: plain SVG built from parts. Every tappable part is <g class="pt" data-p="id">.
   PARTS holds the names and one-line descriptions used by explore mode, quizzes and the glossary. */
const PARTS={
 car:{title:"The whole car",sub:"Seen from above, front at the top. This one is rear-wheel drive.",p:{
  engine:["Engine","Burns fuel and air to spin the crankshaft. Everything starts here."],
  radiator:["Radiator","At the very front. Air rushing through it cools the engine's coolant."],
  battery:["Battery","12-volt box that powers the starter and the electronics when the engine is off."],
  transmission:["Transmission","Bolted behind the engine. Picks the gear so the engine can stay in its happy rpm range."],
  driveshaft:["Driveshaft","Spinning tube that carries power from the transmission to the rear differential."],
  diff:["Differential","Gearbox between the drive wheels. Turns power 90° and lets the wheels spin at different speeds in a turn."],
  axle:["Axle shafts","Carry power from the differential out to each drive wheel."],
  wheel:["Wheels and tires","The only parts that touch the road."],
  rack:["Steering rack","Turns the steering wheel's rotation into a side-to-side push on the front wheels."],
  tank:["Fuel tank","Holds the gas. The fuel pump sits inside it."],
  exhaust:["Exhaust pipe","Carries burned gases from the engine to the back of the car."],
  cat:["Catalytic converter","Turns the worst exhaust gases into less harmful ones. Full of precious metals."],
  muffler:["Muffler","Quiets the exhaust. A hole in it makes the car loud."]}},
 cyl:{title:"Inside one cylinder",sub:"A cut through one cylinder. Press play to watch the four strokes.",p:{
  piston:["Piston","Slides up and down in the cylinder. The burning fuel shoves it down."],
  rings:["Piston rings","Springy rings around the piston that seal it against the cylinder wall and scrape oil."],
  rod:["Connecting rod","Links the piston to the crankshaft."],
  crank:["Crankshaft","Turns the pistons' up-and-down motion into spinning. It drives the transmission."],
  plug:["Spark plug","Makes the spark that lights the air-fuel mix. Gas engines only."],
  ivalve:["Intake valve","Opens to let air and fuel into the cylinder."],
  xvalve:["Exhaust valve","Opens to let burned gas out."],
  cam:["Camshafts","Spinning shafts with bumps (lobes) that push the valves open at the right moment."],
  head:["Cylinder head","The lid on top of the cylinders. Holds the valves, camshafts and spark plugs."],
  block:["Engine block","The heavy main body of the engine. The cylinders are bored into it."],
  chamber:["Combustion chamber","The space above the piston where the air-fuel mix burns."],
  pan:["Oil pan","Bottom of the engine. Holds the oil when it drains down."]}},
 brake:{title:"Disc brake",sub:"Left: the brake behind the wheel. Right: a cut through it.",p:{
  rotor:["Rotor (disc)","Metal disc that spins with the wheel. The pads squeeze it."],
  caliper:["Caliper","The clamp. Brake fluid pushes its piston, which squeezes the pads."],
  pads:["Brake pads","Friction material that rubs the rotor. They wear out and get replaced."],
  cpiston:["Caliper piston","Pushed out by brake fluid when you press the pedal."],
  hose:["Brake line","Carries brake fluid from the master cylinder to the caliper."],
  hub:["Hub","The center the wheel bolts to. The wheel bearing is inside."],
  studs:["Wheel studs","The bolts the lug nuts screw onto."]}},
 susp:{title:"Front corner",sub:"Steering and suspension at the front left wheel, seen from the front.",p:{
  tire:["Tire and wheel","Where it all ends up."],
  strut:["Strut (shock absorber)","Damps bouncing so the car doesn't keep bobbing. Leaking oil means it's worn."],
  spring:["Coil spring","Holds the car's weight up."],
  arm:["Lower control arm","Hinged arm that lets the wheel move up and down."],
  ball:["Ball joint","Swiveling joint between the control arm and the knuckle. Worn ones clunk."],
  knuckle:["Steering knuckle","Holds the hub. The wheel turns with it when you steer."],
  tierod:["Tie rod","Links the steering rack to the knuckle. Worn ends make steering loose."],
  rack:["Steering rack","Pushes and pulls the tie rods when you turn the wheel."],
  cv:["CV axle","Drive axle with flexible joints so the wheel can steer and bounce while driven."],
  boot:["CV boot","Rubber cover full of grease. If it tears, the joint wears and clicks in turns."],
  sway:["Sway bar and link","Bar that links left and right to cut body lean in turns. Worn links clunk."],
  bushing:["Bushings","Rubber pads where arms bolt to the car. Soak up vibration."],
  bearing:["Wheel bearing","Lets the hub spin smoothly. A bad one hums louder with speed."]}},
 dash:{title:"Warning lights",sub:"The ones that matter most. Red means stop soon; amber means get it checked.",p:{
  cel:["Check engine","Engine or emissions fault. Steady: get it checked soon. Flashing: serious misfire, slow down and get help."],
  oil:["Oil pressure","Red. Low oil pressure. Pull over and turn the engine off now."],
  batt:["Charging system","Red. The battery isn't being charged, often the alternator. You're on borrowed time."],
  temp:["Engine temperature","Red. Overheating. Pull over and shut it off before damage."],
  brake:["Brake system","Red. Parking brake on, low brake fluid or a brake fault."],
  abs:["ABS","Amber. Anti-lock brakes are off. Normal brakes still work."],
  tpms:["Tire pressure","Amber. One or more tires are low. Check them."],
  airbag:["Airbag","Red. An airbag fault: they may not go off in a crash."]}},
 tire:{title:"Reading a tire",sub:"The size code on every tire's sidewall.",p:{
  type:["P: passenger","Tire type. P is passenger car, LT is light truck. No letter: a metric (European) size."],
  width:["225: width","Tire width in millimeters, sidewall to sidewall."],
  aspect:["45: aspect ratio","Sidewall height as a percentage of width. Lower means a shorter, sportier sidewall."],
  constr:["R: radial","How the tire is built. Almost every car tire is radial."],
  rim:["17: wheel size","Fits a 17-inch wheel."],
  load:["94: load index","How much weight each tire can carry. 94 means 1,477 lb."],
  speed:["V: speed rating","Top safe speed. V is 149 mph; H is 130; T is 118."]}}};

const C=(x,y,r,a="")=>`<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`;
const R=(x,y,w,h,rx=0,a="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${a}/>`;
const G=(id,inner)=>`<g class="pt" data-p="${id}">${inner}</g>`;
// the engine cylinder at crank angle th (degrees, 0-720): returns the stroke too
function cylParts(th){ const t=((th%720)+720)%720, st=Math.floor(t/180), ph=(t%180)/180, a=t*Math.PI/180;
  const px=110+26*Math.sin(a), py=250-26*Math.cos(a), wrist=py-Math.sqrt(104*104-(px-110)**2), top=wrist-20;
  const ilift=st===0?11*Math.sin(Math.PI*ph):0, xlift=st===3?11*Math.sin(Math.PI*ph):0;
  const gas=["cg-mix","cg-squeeze","cg-burn","cg-out"][st];
  const camA=t/2;
  const lobe=(cx,phase)=>{ const r=(camA+phase)*Math.PI/180; return `<ellipse cx="${cx+Math.sin(r)*3}" cy="${24-Math.cos(r)*3}" rx="9" ry="12" transform="rotate(${camA+phase} ${cx} 24)"/>`; };
  const spark=st===2&&ph<.18?`<path class="spark" d="M110 74l-7 -4 5 8-9 1 9 3-4 8 7-6 4 8 1-9 8 3-6-7 8-4-9 0z"/>`:"";
  return {st,ph,svg:`
   ${G("pan",`<path d="M34 226h152v62q0 22-22 22h-108q-22 0-22-22z"/>`)}
   ${G("block",`${R(46,70,14,156,2)}${R(160,70,14,156,2)}`)}
   ${G("chamber",`<rect class="${gas}" x="60" y="72" width="100" height="${Math.max(2,top-72)}"/>`)}${spark}
   ${G("head",`<path d="M42 40h136v32h-30v-6h-76v6h-30z"/>`)}
   ${G("cam",`${lobe(85,0)}${lobe(135,180)}${C(85,24,4,'class="hole"')}${C(135,24,4,'class="hole"')}`)}
   ${G("ivalve",`<line x1="85" y1="36" x2="85" y2="${70+ilift}" class="stem"/><path d="M72 ${70+ilift}h26l-5 5h-16z"/>`)}
   ${G("xvalve",`<line x1="135" y1="36" x2="135" y2="${70+xlift}" class="stem"/><path d="M122 ${70+xlift}h26l-5 5h-16z"/>`)}
   ${G("plug",`${R(104,22,12,20,2)}<line x1="110" y1="42" x2="110" y2="71" class="stem"/>`)}
   ${G("rod",`<line x1="110" y1="${wrist}" x2="${px}" y2="${py}" class="rodl"/>`)}
   ${G("piston",`${R(62,top,96,34,3)}${C(110,wrist,5,'class="hole"')}`)}
   ${G("rings",`<line x1="62" y1="${top+6}" x2="158" y2="${top+6}" class="ring"/><line x1="62" y1="${top+12}" x2="158" y2="${top+12}" class="ring"/>`)}
   ${G("crank",`${C(110,250,34)}${C(110,250,6,'class="hole"')}${C(px,py,8)}`)}
   <text x="20" y="62" class="lbl">in</text><text x="182" y="62" class="lbl">out</text>`}; }
const STROKES=[["Intake","The piston goes down with the intake valve open, sucking in air and fuel."],["Compression","Both valves shut. The piston goes up and squeezes the mix tight."],["Power","The spark plug fires. The burning mix shoves the piston down hard. This is the only stroke that makes power."],["Exhaust","The exhaust valve opens and the piston pushes the burned gas out."]];
function diagram(id,o={}){ let body="", vb="";
  if(id==="car"){ vb="0 0 300 520"; body=`<rect class="shell" x="40" y="8" width="220" height="504" rx="70"/><text x="150" y="20" class="lbl c">FRONT</text>
   ${G("wheel",`${R(16,62,30,82,9)}${R(254,62,30,82,9)}${R(16,370,30,82,9)}${R(254,370,30,82,9)}`)}
   ${G("radiator",`${R(84,26,132,14,3)}<path class="fin" d="M96 28v10M108 28v10M120 28v10M132 28v10M144 28v10M156 28v10M168 28v10M180 28v10M192 28v10M204 28v10"/>`)}
   ${G("engine",`${R(98,48,104,80,12)}${C(118,88,9,'class="hole"')}${C(140,88,9,'class="hole"')}${C(162,88,9,'class="hole"')}${C(184,88,9,'class="hole"')}`)}
   ${G("battery",`${R(210,52,34,26,3)}${R(215,47,6,5)}${R(234,47,6,5)}`)}
   ${G("rack",`${R(46,136,208,8,4)}`)}
   ${G("transmission",`<path d="M126 150h48l-6 64h-36z"/>`)}
   ${G("driveshaft",`${R(145,214,10,166,3)}`)}
   ${G("diff",`${C(150,402,21)}`)}
   ${G("axle",`${R(44,397,86,10,3)}${R(170,397,86,10,3)}`)}
   ${G("tank",`${R(178,284,66,66,9)}`)}
   ${G("exhaust",`<path class="pipe" d="M100 104H80V238M80 280V432M82 480V506"/>`)}
   ${G("cat",`${R(69,238,22,42,8)}`)}
   ${G("muffler",`${R(58,432,48,48,11)}`)}`; }
  else if(id==="cyl"){ vb="0 0 220 316"; body=cylParts(o.theta||0).svg; }
  else if(id==="brake"){ vb="0 0 330 210"; body=`
   ${G("rotor",`${C(92,105,72)}${C(92,105,36,'class="hat"')}<rect x="258" y="28" width="12" height="154" rx="2"/>`)}
   ${G("hub",`${C(92,105,24)}`)}
   ${G("studs",[0,72,144,216,288].map(a=>C(92+15*Math.sin(a*Math.PI/180),105-15*Math.cos(a*Math.PI/180),3.6)).join(""))}
   ${G("caliper",`<path d="M140 40a82 82 0 0 1 28 70l-22 0a60 60 0 0 0-20-52z"/><path d="M226 56h80v98h-80v-16h18v-66h-18z"/>`)}
   ${G("pads",`${R(246,72,11,66,2)}${R(271,72,11,66,2)}`)}
   ${G("cpiston",`${R(230,82,14,46,3)}`)}
   ${G("hose",`<path class="pipe" d="M160 50C172 22 186 12 204 12"/>`)}
   <text x="92" y="200" class="lbl c">side view</text><text x="266" y="200" class="lbl c">cut-away</text>`; }
  else if(id==="susp"){ vb="0 0 300 270"; const zig=[...Array(11)].map((_,i)=>{ const t=.2+i*.055, x=160+35*t, y=22+82*t, o=(i%2?1:-1)*11; return `${(x+o*.92).toFixed(1)},${(y-o*.39).toFixed(1)}`; }).join(" ");
   body=`<rect class="shell" x="14" y="16" width="38" height="230" rx="6"/><text x="33" y="262" class="lbl c">body</text>
   ${G("tire",`${R(212,50,56,196,18)}${R(226,104,28,90,6,'class="hat"')}`)}
   ${G("knuckle",`<path d="M196 96h16v110h-16l-6-20v-70z"/>`)}
   ${G("bearing",`${C(212,150,11)}`)}
   ${G("strut",`<path class="pipe2" d="M160 22L195 104"/>${R(150,14,22,10,3)}`)}
   ${G("spring",`<polyline class="coil" points="${zig}"/>`)}
   ${G("arm",`<path d="M64 206L190 196l2 12L64 220z"/>`)}
   ${G("bushing",`${C(64,213,9)}`)}
   ${G("ball",`${C(193,202,7)}`)}
   ${G("rack",`${R(52,160,44,16,4)}`)}
   ${G("tierod",`<path class="pipe2" d="M96 168H196"/>`)}
   ${G("cv",`<path class="pipe" d="M52 146H198"/>`)}
   ${G("boot",`<ellipse cx="74" cy="146" rx="12" ry="9"/><ellipse cx="176" cy="146" rx="12" ry="9"/>`)}
   ${G("sway",`<path class="pipe2" d="M20 116H118V200"/>`)}`; }
  else if(id==="dash"){ vb="0 0 320 180"; const cell=(i,id,cls,inner)=>{ const x=10+(i%4)*77, y=10+Math.floor(i/4)*84; return G(id,`<rect class="cellbg" x="${x}" y="${y}" width="70" height="76" rx="14"/><g class="ico ${cls}" transform="translate(${x+35} ${y+38})">${inner}</g>`); };
   body=[
    cell(0,"cel","amb",`<path d="M-20 -6h6v-5h10v-4h10v4h6l4 4h6v-3h4v18h-4v-3h-6l-6 7h-20l-6-6h-4z" class="s"/>`),
    cell(1,"oil","red",`<path d="M-16 -4h18l16-8 4 3-16 15h-22z" class="s"/><path d="M-16 -2h-6v8l6 4M-8 -4v-5h8v5" class="s"/><path d="M22 4q3 5 0 8q-3-3 0-8z" class="f"/>`),
    cell(2,"batt","red",`<rect x="-20" y="-10" width="40" height="24" rx="3" class="s"/><path d="M-14 -14v4M14 -14v4M-15 2h8M-11 -2v8M8 2h8" class="s"/>`),
    cell(3,"temp","red",`<path d="M-2 -18v20" class="s"/><circle cx="-2" cy="6" r="5" class="f"/><path d="M4 -14h6M4 -8h6M-22 14q5-4 10 0t10 0 10 0 10 0" class="s"/>`),
    cell(4,"brake","red",`<circle r="13" class="s"/><path d="M0 -7v8" class="s"/><circle cy="6" r="1.8" class="f"/><path d="M-19 -9a20 20 0 0 0 0 18M19 -9a20 20 0 0 1 0 18" class="s"/>`),
    cell(5,"abs","amb",`<circle r="14" class="s"/><text y="4.5" class="t">ABS</text><path d="M-20 -9a21 21 0 0 0 0 18M20 -9a21 21 0 0 1 0 18" class="s"/>`),
    cell(6,"tpms","amb",`<path d="M-16 -12q-6 12 0 24h32q6-12 0-24" class="s"/><path d="M-14 16v4M-7 16v4M0 16v4M7 16v4M14 16v4M0 -8v10" class="s"/><circle cy="7" r="1.8" class="f"/>`),
    cell(7,"airbag","red",`<circle cx="-8" cy="-14" r="4" class="f"/><path d="M-10 -6l-2 14h12l4 10M-12 8l-6-2" class="s"/><circle cx="10" cy="-2" r="9" class="s"/>`)].join(""); }
  else if(id==="tire"){ vb="0 0 330 120"; const tok=[["type","P",12],["width","225",54],["","/",17],["aspect","45",36],["constr","R",22],["rim","17",36],["","",14],["load","94",36],["speed","V",24]]; let x=12, out="";
   for(const [p,t,w] of tok){ const inner=`${p?`<rect class="tokbg" x="${x-2}" y="38" width="${w+4}" height="44" rx="8"/>`:""}<text x="${x+w/2}" y="71" class="tok">${t}</text>`; out+=p?G(p,inner):inner; x+=w+8; }
   body=`<path class="wall" d="M0 18q165-22 330 0M0 102q165 22 330 0"/>${out}`; }
  const hl=new Set(o.hl||[]);
  return `<svg class="dg dg-${id}" viewBox="${vb}" role="img" aria-label="${esc(PARTS[id].title)}">${body.replace(/<g class="pt" data-p="([a-z]+)">/g,(m,p)=>`<g class="pt${hl.has(p)?" hl":""}" data-p="${p}">`)}</svg>`; }
