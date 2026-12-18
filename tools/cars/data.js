/* Cars: units -> lessons. A lesson is a few cards (text, optional diagram with highlighted parts), then questions.
   Card: K(text,{d:"diagram",hl:[parts],th:crankAngle,anim:true}). Questions: M = multiple choice, T = tap the part.
   Intervals are typical figures; the owner's manual always wins. */
const K=(t,o={})=>({t,...o});
const M=(q,a,w,why)=>({k:"mc",q,a,w,why});
const T=(d,p,q,why)=>({k:"tap",d,p,q,why});
const UNITS=[
{key:"big",name:"The big picture",sub:"How a car turns fuel into motion",c:"#3b6ea5",lessons:[
 {id:"flow",title:"How a car moves",sub:"Engine to wheels",cards:[
  K("A car is a chain. The engine burns fuel to spin a shaft. The transmission picks a gear. Shafts carry the spin to the wheels.",{d:"car",hl:["engine","transmission","driveshaft","diff","axle"]}),
  K("The engine sits up front. Right behind it is the transmission, which works like the gears on a bike: low gears to get moving, high gears to cruise.",{d:"car",hl:["engine","transmission"]}),
  K("In this rear-wheel-drive car, a long driveshaft runs back to the differential, which splits the power to the two rear axle shafts.",{d:"car",hl:["driveshaft","diff","axle"]}),
  K("Most everyday cars are front-wheel drive instead: the engine, transmission and differential are packed together up front (a transaxle) and drive the front wheels. All-wheel drive sends power to all four."),
  K("Mechanics call all of this, from transmission to wheels, the drivetrain. Engine plus drivetrain is the powertrain.")],qs:[
  T("car","engine","Tap the engine.","It's up front, where the power starts."),
  T("car","transmission","Tap the transmission.","Bolted right behind the engine."),
  T("car","driveshaft","Tap the driveshaft.","The long spinning tube down the middle of a rear-wheel-drive car."),
  T("car","diff","Tap the differential.","The round gearbox between the rear wheels."),
  M("What does the transmission do?","Picks the gear, like the gears on a bike",["Stores fuel","Cools the engine","Stops the car"],"An engine only works well in a narrow speed range. Gears let the car go from 0 to highway speed while the engine stays happy."),
  M("In a front-wheel-drive car, the transmission and differential are combined into one unit called the…","Transaxle",["Driveshaft","Crankcase","Manifold"],"Transmission + axle = transaxle. Most front-wheel-drive cars have one."),
  M("What does 'drivetrain' mean?","Everything that carries power from the engine to the wheels",["The engine itself","The steering system","The brakes and tires"],"Transmission, driveshaft, differential, axles. Add the engine and it's the powertrain.")]},
 {id:"systems",title:"The main systems",sub:"A map of the whole car",cards:[
  K("Think of a car as about ten systems. Engine. Fuel and air. Exhaust. Cooling. Lubrication (oil). Electrical. Drivetrain. Brakes. Steering and suspension. Tires."),
  K("At the very front is the radiator: air rushing through it cools the engine. The battery usually sits under the hood too.",{d:"car",hl:["radiator","battery"]}),
  K("Fuel lives in a tank near the back. The exhaust runs the other way: from the engine, through the catalytic converter and the muffler, out the tailpipe.",{d:"car",hl:["tank","exhaust","cat","muffler"]}),
  K("Steering starts at the steering rack between the front wheels. Brakes sit inside each wheel.",{d:"car",hl:["rack","wheel"]}),
  K("Tap any part in Explore to see what it does. Knowing where things are is half of sounding like you know cars.")],qs:[
  T("car","radiator","Tap the radiator.","Right at the front, so air hits it first."),
  T("car","battery","Tap the battery.","The little box with two terminals under the hood."),
  T("car","cat","Tap the catalytic converter.","In the exhaust, before the muffler."),
  T("car","muffler","Tap the muffler.","Near the back, at the end of the exhaust."),
  T("car","tank","Tap the fuel tank.","Toward the back, away from the hot engine."),
  M("Which part cools the engine's coolant?","Radiator",["Muffler","Alternator","Differential"],"Coolant carries heat from the engine to the radiator, where passing air takes it away.")]}]},

{key:"engine",name:"The engine",sub:"Suck, squeeze, bang, blow",c:"#a8553a",lessons:[
 {id:"strokes",title:"The four strokes",sub:"How an engine makes power",cards:[
  K("Inside each cylinder a piston slides up and down. Its motion turns the crankshaft. Watch one full cycle.",{d:"cyl",anim:true}),
  K("1. Intake: the piston goes down with the intake valve open, pulling in air and fuel.",{d:"cyl",th:90,hl:["ivalve","chamber"]}),
  K("2. Compression: both valves shut and the piston rises, squeezing the mix tight.",{d:"cyl",th:300,hl:["piston","chamber"]}),
  K("3. Power: the spark plug fires, the mix burns and shoves the piston down. This is the only stroke that makes power.",{d:"cyl",th:365,hl:["plug","chamber"]}),
  K("4. Exhaust: the exhaust valve opens and the piston pushes the burned gas out. Then it starts again. People remember it as suck, squeeze, bang, blow.",{d:"cyl",th:630,hl:["xvalve"]}),
  K("A full cycle takes two turns of the crankshaft. At 3,000 rpm each cylinder fires 25 times a second. Diesels skip the spark plug: they squeeze the air so hard it gets hot enough to light the fuel.")],qs:[
  M("What are the four strokes, in order?","Intake, compression, power, exhaust",["Compression, intake, power, exhaust","Intake, power, compression, exhaust","Power, intake, exhaust, compression"],"Suck, squeeze, bang, blow."),
  M("Which stroke actually pushes the car?","Power",["Intake","Compression","Exhaust"],"The other three just set up the next bang."),
  M("What lights the fuel in a gasoline engine?","Spark plug",["Glow plug","Alternator","Fuel injector"],"A diesel has no spark plugs; compression heat lights it."),
  T("cyl","piston","Tap the piston.","The slug that slides up and down."),
  T("cyl","plug","Tap the spark plug.","At the top center, poking into the chamber."),
  M("How many times does the crankshaft turn for one full four-stroke cycle?","Twice",["Once","Four times","Half a turn"],"Two strokes per turn, four strokes per cycle.")]},
 {id:"parts",title:"Engine parts",sub:"Block, head, crank, cams",cards:[
  K("The engine block is the heavy main casting. The cylinders are bored into it. The crankshaft spins at the bottom.",{d:"cyl",th:200,hl:["block","crank"]}),
  K("Each piston has rings around it that seal against the cylinder wall. Worn rings let oil sneak up and burn: blue smoke and a car that needs oil between changes.",{d:"cyl",th:200,hl:["piston","rings"]}),
  K("A connecting rod links each piston to the crankshaft. Rod knock, a deep rhythmic knocking, means the bearings on these rods are worn: very bad news.",{d:"cyl",th:200,hl:["rod","crank"]}),
  K("Bolted on top is the cylinder head, with the valves, camshafts and spark plugs. The head gasket seals the head to the block.",{d:"cyl",th:200,hl:["head","cam","ivalve","xvalve"]}),
  K("Camshafts have bumps called lobes that push the valves open. 'DOHC' means dual overhead cams: two camshafts in the head."),
  K("At the bottom, the oil pan holds the engine's oil.",{d:"cyl",th:200,hl:["pan"]})],qs:[
  T("cyl","crank","Tap the crankshaft.","At the bottom, turned by the rods."),
  T("cyl","rod","Tap the connecting rod.","Links the piston to the crank."),
  T("cyl","cam","Tap the camshafts.","At the very top; their lobes push the valves."),
  T("cyl","head","Tap the cylinder head.","The lid on top of the cylinders."),
  M("What seals the cylinder head to the engine block?","Head gasket",["Piston rings","Oil filter","Timing belt"],"A blown head gasket can mix coolant and oil or let coolant burn."),
  M("Blue-gray smoke from the exhaust usually means the engine is…","Burning oil",["Burning coolant","Running rich on fuel","Perfectly healthy"],"Worn rings or valve seals let oil into the cylinders."),
  M("A deep, rhythmic knock from low in the engine that speeds up with revs is often…","Rod knock: worn connecting rod bearings",["A loose gas cap","Normal injector noise","A low tire"],"It usually means a major repair or a new engine. Stop driving it hard.")]},
 {id:"specs",title:"Engine specs",sub:"Cylinders, liters, horsepower, turbo",cards:[
  K("Layouts: inline-4 (four cylinders in a row) is the most common. A V6 or V8 sets the cylinders in two banks shaped like a V. A boxer (flat) engine lays them flat, as Subaru does."),
  K("Displacement is the total volume all the cylinders sweep, in liters. A 2.0-liter four is a typical small car; a 5.0-liter V8 is a big one. More displacement usually means more power and more fuel used."),
  K("Horsepower is how much work the engine can do per second: top speed and fast highway passing. Torque is twisting force: the shove you feel pulling away from a stop and towing."),
  K("A turbocharger uses the exhaust gas to spin a fan that crams extra air into the engine, so a small engine makes big power. A supercharger does the same but is driven by a belt."),
  K("So '2.0T' means a 2.0-liter turbocharged engine. 'Naturally aspirated' means no turbo or supercharger.")],qs:[
  M("What does '2.0L' describe?","Displacement: total cylinder volume",["Fuel tank size","Oil capacity","Engine weight"],"The volume all the pistons sweep."),
  M("Which is the twisting force you feel when you pull away from a stop or tow?","Torque",["Horsepower","Displacement","Compression"],"Torque gets you moving; horsepower keeps building speed."),
  M("A turbocharger is spun by…","Exhaust gas",["The serpentine belt","The battery","The driveshaft"],"Free energy from gas that would go out the tailpipe. A supercharger is belt-driven."),
  M("How many cylinders does a V6 have?","Six, in two banks of three",["Six in a row","Three","Eight"],"The V is the shape of the two banks."),
  M("'Naturally aspirated' means the engine…","Has no turbo or supercharger",["Runs on diesel","Has fuel injection","Is electric"],"It breathes on its own.")]},
 {id:"timing",title:"Timing belts and gaskets",sub:"The expensive surprises",cards:[
  K("A timing belt or chain links the crankshaft to the camshafts so the valves open at exactly the right moment."),
  K("Rubber timing belts must be replaced on schedule, often every 60,000–100,000 miles (100,000–160,000 km). In many engines a snapped belt lets the pistons hit the valves: a huge repair."),
  K("Timing chains are metal and usually last the life of the engine, but they can stretch. A rattle for a few seconds at cold start can be a sign."),
  K("Ask the mechanic: 'Does my engine have a timing belt or a chain? If it's a belt, when is it due?' Water pumps are often swapped at the same time because the labor overlaps."),
  K("Gaskets seal joints. A leaking valve cover gasket drips oil on the hot engine (burning smell). A blown head gasket can cause overheating, white sweet-smelling exhaust smoke and coolant loss.")],qs:[
  M("What does the timing belt do?","Keeps the camshafts in sync with the crankshaft",["Drives the wheels","Charges the battery","Turns the steering"],"Valves have to open at exactly the right moment."),
  M("Why replace a timing belt on schedule?","If it snaps, it can wreck the engine",["It makes the car faster","It improves the radio","It's required for oil changes"],"In an interference engine the pistons hit the open valves."),
  M("White, sweet-smelling exhaust smoke and a coolant level that keeps dropping point to…","A blown head gasket",["A dirty air filter","Worn brake pads","Low tire pressure"],"Coolant is leaking into the cylinders and burning."),
  M("What's often replaced along with the timing belt because the labor overlaps?","Water pump",["Spark plugs","Brake pads","Muffler"],"It sits behind the belt on many engines."),
  M("A burning-oil smell after driving with oil on top of the engine often means a leaking…","Valve cover gasket",["Head gasket","Fuel cap","Brake line"],"Oil drips onto the hot exhaust manifold.")]}]},

{key:"fluids",name:"Oil, cooling and fluids",sub:"Keep it slippery and cool",c:"#2f8f6a",lessons:[
 {id:"oil",title:"Engine oil",sub:"What 5W-30 means",cards:[
  K("Oil does three jobs: it keeps metal parts from touching, carries heat away and carries dirt to the filter."),
  K("'5W-30' is viscosity (thickness). The first number with the W (winter) is how it flows cold: lower is thinner cold. The second number is how thick it stays when hot. Use exactly what your manual says."),
  K("Synthetic oil lasts longer and protects better than conventional. Many modern cars require it and go 5,000–10,000 miles (8,000–16,000 km) between changes. The oil filter is replaced at every change."),
  K("Check it with the dipstick: engine off for a few minutes, car on level ground. Wipe, dip, pull: it should sit between the two marks."),
  K("The red oil pressure light means oil isn't reaching the engine properly. Pull over and shut the engine off right away. Driving on it can destroy the engine in minutes.")],qs:[
  M("In '5W-30', what does the W stand for?","Winter",["Weight","Wear","Water"],"The cold-flow rating."),
  M("What is changed with every oil change?","Oil filter",["Air filter","Spark plugs","Timing belt"],"It traps the dirt the oil collects."),
  M("The red oil-pressure light comes on while driving. What do you do?","Pull over and turn the engine off",["Keep driving to the next oil change","Turn up the radio","Add coolant"],"No oil pressure means metal on metal."),
  M("How do you get an accurate dipstick reading?","Engine off a few minutes, car on level ground",["Engine running at high rpm","Right after a highway drive with the engine on","On a steep hill"],"Let the oil drain back into the pan first."),
  M("Which oil interval is typical for a modern car on synthetic?","Around 5,000–10,000 miles (8,000–16,000 km)",["Every 500 miles","Every 50,000 miles","Never"],"Follow your oil-life monitor or manual.")]},
 {id:"cool",title:"The cooling system",sub:"Coolant, radiator, thermostat",cards:[
  K("Burning fuel makes a lot of heat. Coolant (antifreeze mixed with water) flows through passages in the engine and picks it up."),
  K("The water pump pushes coolant around. The thermostat is a valve that stays shut while the engine warms up, then opens to send coolant to the radiator."),
  K("At the radiator, air from driving and the cooling fan pulls the heat out. Rubber hoses connect it all; the overflow tank shows the level.",{d:"car",hl:["radiator","engine"]}),
  K("Your cabin heater is a little radiator too. That's why cranking the heat to max can help an overheating engine limp to safety."),
  K("If the temperature gauge climbs into the red: pull over, shut it off and let it cool. Never open the radiator cap hot: the coolant is under pressure and can burn you badly.")],qs:[
  M("What opens to let coolant flow to the radiator once the engine is warm?","Thermostat",["Water pump","Head gasket","Oil filter"],"A stuck-shut thermostat causes overheating; stuck open, a slow-to-warm engine and weak heat."),
  M("What pushes coolant around the engine?","Water pump",["Fuel pump","Alternator","Starter"],"Often driven by a belt."),
  M("Your engine starts overheating in traffic. Which can help until you can stop?","Turn the heater on full hot",["Turn the A/C to max cold","Open the radiator cap","Rev the engine hard"],"The heater core dumps engine heat into the cabin."),
  M("Why never open the radiator cap when the engine is hot?","The coolant is under pressure and can spray scalding hot",["It voids the warranty","The car won't start again","It drains the battery"],"Wait until it's cool."),
  T("car","radiator","Tap the part that sheds the engine's heat into the air.","The radiator, at the very front.")]},
 {id:"leaks",title:"Other fluids and leaks",sub:"Read the puddle",cards:[
  K("Besides oil and coolant a car has transmission fluid, brake fluid, power steering fluid (on older cars) and washer fluid."),
  K("Puddle colors: amber to black and slick is engine oil. Green, orange or pink and sweet-smelling is coolant (toxic to pets). Red is usually transmission fluid. Clear to yellowish and very slippery near a wheel may be brake fluid."),
  K("Clear water dripping under the front passenger side after using the A/C is normal condensation."),
  K("Brake fluid absorbs water from the air over time, which lowers its boiling point. That's why it's flushed every 2–3 years."),
  K("Tell the mechanic where the drip is (front, middle, back, which side), its color and whether it smells sweet or burnt. A piece of cardboard under the car overnight makes a great exhibit.")],qs:[
  M("A bright green, sweet-smelling puddle under the engine is most likely…","Coolant",["Engine oil","Brake fluid","A/C water"],"Coolant is toxic to pets; clean it up."),
  M("Red fluid under the middle of the car is usually…","Transmission fluid",["Coolant","Washer fluid","Gasoline"],"Automatic transmission fluid is dyed red."),
  M("Clear water dripping under the front passenger side after running the A/C is…","Normal condensation",["A coolant leak","A brake fluid leak","A fuel leak"],"No problem at all."),
  M("Why is brake fluid flushed every couple of years?","It absorbs water, which lowers its boiling point",["It turns into oil","It evaporates completely","It makes the brakes squeal"],"Old fluid can boil under hard braking and the pedal goes soft."),
  M("Dark brown or black slick fluid under the engine is probably…","Engine oil",["Coolant","A/C water","Windshield washer fluid"],"Check the dipstick and look for the source.")]}]},

{key:"fuel",name:"Fuel, air and exhaust",sub:"In one end, out the other",c:"#8a6d1f",lessons:[
 {id:"intake",title:"Air and fuel in",sub:"Filters, injectors, the computer",cards:[
  K("Air enters through the engine air filter, passes a sensor that measures it (the mass airflow or MAF sensor), then the throttle body, which opens when you press the gas, and the intake manifold."),
  K("The fuel pump inside the tank sends gas forward. Fuel injectors spray a precise mist into each cylinder."),
  K("The engine computer (ECU or PCM) reads the sensors and decides how much fuel to inject and when to spark, hundreds of times a second."),
  K("Octane is resistance to knock (fuel lighting too early). Use what the manual says. If it says regular, premium buys you nothing. If it says premium required, use it."),
  K("A clogged engine air filter costs power and economy. It's a cheap part you can often swap yourself.")],qs:[
  M("What does the throttle body control?","How much air goes into the engine",["Fuel pressure","Spark timing","Coolant flow"],"It opens wider as you press the gas pedal."),
  M("Where is the fuel pump in most modern cars?","Inside the fuel tank",["Under the hood","In the muffler","Behind the dashboard"],"The fuel around it keeps it cool."),
  M("Your manual says regular gas. What does premium do for you?","Nothing useful",["Adds lots of power","Cleans the engine","Doubles mileage"],"Higher octane only helps engines designed for it."),
  M("What sprays fuel into the cylinders?","Fuel injectors",["Spark plugs","Valves","The MAF sensor"],"Precise squirts controlled by the computer."),
  M("What's the car's main computer usually called?","ECU (or PCM)",["ABS","CVT","TPMS"],"Engine control unit, or powertrain control module.")]},
 {id:"exh",title:"Exhaust",sub:"Cat, O2 sensors, muffler",cards:[
  K("Burned gas leaves through the exhaust manifold, past oxygen (O2) sensors that tell the computer how well it's burning, through the catalytic converter and the muffler, and out the tailpipe.",{d:"car",hl:["exhaust","cat","muffler"]}),
  K("The catalytic converter uses precious metals (platinum, palladium, rhodium) to turn toxic gases into less harmful ones. That's why thieves saw them off."),
  K("Signs of trouble: a rotten-egg smell (often the cat), a loud roar or rumble (a hole in the exhaust or muffler), a rattle underneath (a loose heat shield, usually a cheap fix)."),
  K("A sudden very loud car after a parking lot stop can mean the cat was stolen.")],qs:[
  T("car","cat","Tap the catalytic converter.","Between the engine and the muffler."),
  M("Why do thieves steal catalytic converters?","They contain precious metals",["They're made of gold","They contain gasoline","They're easy to sell as mufflers"],"Platinum, palladium, rhodium."),
  M("A rotten-egg smell from the exhaust often points to…","The catalytic converter",["The radiator","The brake pads","The battery terminals"],"Sulfur not being converted properly."),
  M("The car suddenly sounds like a race car, loud and rumbly. Likely?","A hole or leak in the exhaust or muffler",["Low oil","A flat tire","Bad spark plugs"],"Get it fixed: exhaust leaks can let fumes into the cabin."),
  M("What do O2 sensors tell the computer?","How much oxygen is in the exhaust, so it can fine-tune the fuel",["The outside temperature","Tire pressure","Oil level"],"Too much oxygen means lean; too little means rich.")]},
 {id:"cel",title:"The check engine light",sub:"Codes and what they mean",cards:[
  K("Every car since the mid-90s has an OBD-II port under the dashboard near the steering column. A scanner plugged in reads trouble codes."),
  K("Codes look like P0420 or P0301. P means powertrain. P0300-P0306 are misfires (P0301 = cylinder 1). P0420 is the catalytic converter working below spec. P0171 means the engine's running lean."),
  K("Steady light: get it checked soon. Flashing light: a serious misfire right now. Slow down and get it looked at quickly; unburned fuel can overheat and ruin the catalytic converter."),
  K("A loose gas cap is a classic cause (evaporative leak). Tighten until it clicks; the light may take a few drives to go off."),
  K("A code names the symptom, not always the broken part. 'P0420' might be a bad cat, or a bad O2 sensor or an exhaust leak. Ask: 'What tests confirmed it's that part?' Many auto parts stores read codes for free.")],qs:[
  M("A flashing check engine light means…","A severe misfire now; reduce speed and get it checked soon",["Time for an oil change","The gas cap is loose","Nothing serious"],"It can destroy the catalytic converter."),
  M("Where's the OBD-II port?","Under the dashboard near the steering column",["In the trunk","Next to the battery","Behind the license plate"],"Any code reader plugs in there."),
  M("A code P0302 means…","A misfire in cylinder 2",["Low oil","Cylinder 2 is perfect","A flat tire"],"P030X: the last digit is the cylinder."),
  M("One of the most common, cheapest causes of a steady check engine light is…","A loose gas cap",["A blown engine","Worn tires","Low washer fluid"],"Evaporative system leak."),
  M("The mechanic says 'it's throwing a P0420.' What's a smart question?","'What tests confirmed which part is at fault?'",["'Can you just reset the light?'","'Is that a good code?'","'Can you turn the light bulb off?'"],"Codes point to symptoms; diagnosis finds the part.")]}]},

{key:"elec",name:"Electrical",sub:"Battery, alternator, starter",c:"#6b4fa8",lessons:[
 {id:"charge",title:"Starting and charging",sub:"Why the car won't start",cards:[
  K("The 12-volt battery powers the starter and the electronics when the engine is off. Typical life: 3–5 years, less in hot climates.",{d:"car",hl:["battery"]}),
  K("The starter is a strong electric motor that spins the engine to get it going. The alternator, driven by a belt, makes electricity and recharges the battery while the engine runs."),
  K("Rapid clicking and dim lights when you turn the key: weak or dead battery. A single loud click and no crank: often the starter or a bad connection. Cranks fine but won't fire: fuel or spark."),
  K("Battery light on while driving, lights dimming, then the car dies: the alternator isn't charging and you're running on the battery."),
  K("Jump-start: red clamp to the dead battery's +, other red to the good battery's +, black to the good battery's −, last black to bare metal on the dead car's engine away from the battery. Start the good car, then the dead one.")],qs:[
  M("What recharges the battery while you drive?","Alternator",["Starter","Spark plugs","Radiator"],"Driven by the serpentine belt."),
  M("You turn the key: rapid clicking, dim dash lights. Most likely?","Weak or dead battery",["Bad alternator","Out of gas","Bad brakes"],"Not enough power to turn the starter."),
  M("Battery light comes on while driving and the headlights dim. Most likely?","Alternator not charging",["Bad starter","Low tire pressure","Dirty air filter"],"Get somewhere safe before the battery runs flat."),
  M("Last connection when jump-starting?","Black clamp to bare metal on the dead car's engine",["Red clamp to the dead battery","Black clamp to the dead battery's −","Red clamp to the good battery"],"Keeps any spark away from the battery."),
  M("How long does a car battery typically last?","About 3–5 years",["About 6 months","15–20 years","Forever"],"Heat shortens it.")]},
 {id:"spark",title:"Ignition, belts and fuses",sub:"Misfires and squeals",cards:[
  K("Each cylinder has a spark plug, usually fed by its own ignition coil sitting on top. A bad plug or coil causes a misfire: shaking, stumbling, loss of power and often a flashing check engine light."),
  K("Plugs last a long time now: often 60,000–100,000 miles (100,000–160,000 km) for iridium plugs."),
  K("The serpentine belt is one long belt that drives the alternator, the A/C compressor, often the water pump and the power steering pump. A squeal at startup or with the A/C on often means it's worn or loose."),
  K("Fuses protect each circuit. If one thing suddenly stops working (power outlet, radio, one window), check its fuse first. The fuse box diagram is in the manual or on the lid.")],qs:[
  M("What does the serpentine belt drive?","Alternator, A/C and other accessories",["The wheels","The pistons","The brakes"],"One belt, many pulleys."),
  M("A high squeal at startup that fades after a minute is often…","A worn or loose serpentine belt",["Brake pads","A flat tire","The radio"],"Cheap to replace; check it before it snaps."),
  M("Your phone charger port suddenly died but everything else works. First thing to check?","Its fuse",["The alternator","The timing belt","The battery"],"Cheap and easy."),
  M("Shaking at idle, a stumble when accelerating and a flashing check engine light suggest…","A misfire: plug, coil or injector",["Low washer fluid","Worn tires","A bad CD player"],"The code tells you which cylinder."),
  M("What sits on top of each spark plug in most modern engines?","An ignition coil",["A fuel filter","A piston","A thermostat"],"Coil-on-plug: it makes the high voltage for the spark.")]}]},

{key:"drive",name:"Transmission and drivetrain",sub:"Gears, axles, differentials",c:"#3c6e47",lessons:[
 {id:"trans",title:"Transmissions",sub:"Automatic, manual, CVT",cards:[
  K("A manual has a clutch pedal: the clutch disconnects the engine so you can change gears with the shifter."),
  K("A conventional automatic uses a fluid coupling called a torque converter instead of a clutch, plus gearsets that shift on their own."),
  K("A CVT (continuously variable transmission) has no fixed gears: a belt runs between two pulleys that change size. It feels smooth, with no shifts, and the engine can drone."),
  K("Dual-clutch automatics (DCT) shift very fast, like two manuals working together."),
  K("Trouble signs: the engine revs up but the car doesn't speed up (slipping), harsh clunky shifts, a long delay going into drive, or a burnt smell from dark fluid. Transmission repairs are expensive, so fluid changes on schedule are cheap insurance.")],qs:[
  M("What does the clutch do in a manual car?","Disconnects the engine from the transmission so you can shift",["Stops the car","Cools the engine","Steers the wheels"],"Pedal in: disconnected."),
  M("Which transmission has no fixed gears?","CVT",["Manual","Dual-clutch","Conventional automatic"],"A belt on variable pulleys."),
  M("The engine revs climb but the car barely speeds up. That's called…","Slipping",["Knocking","Misfiring","Hydroplaning"],"A transmission (or clutch) problem."),
  M("What replaces the clutch in a conventional automatic?","Torque converter",["Differential","Alternator","Flywheel brake"],"A fluid coupling."),
  M("Cheap insurance for an automatic transmission is…","Changing the fluid on schedule",["Revving at red lights","Using premium gas","Never using reverse"],"Some makers say 'lifetime fluid'; many mechanics still change it around 60,000 miles (100,000 km).")]},
 {id:"diff",title:"Differentials, axles, AWD",sub:"Getting power to the ground",cards:[
  K("In a turn the outside wheel travels farther than the inside one. The differential lets them spin at different speeds while both get power.",{d:"car",hl:["diff","axle"]}),
  K("Front-wheel-drive cars use CV axles (constant velocity) with flexible joints so the wheels can steer and bounce while being driven.",{d:"susp",hl:["cv","boot"]}),
  K("Each CV joint is packed in grease inside a rubber boot. A torn boot flings grease around; then the joint wears and makes a clicking sound in sharp turns. Fix it early: a boot is cheaper than an axle."),
  K("AWD (all-wheel drive) powers all four wheels automatically, great on wet and snowy roads. 4WD trucks have a transfer case with 4-high and 4-low for off-road; it's not meant for dry pavement."),
  K("Rear-wheel drive uses a driveshaft with U-joints. A clunk when you shift into drive can be a worn U-joint.")],qs:[
  M("Why does a car need a differential?","Wheels need to spin at different speeds in a turn",["To make the engine quieter","To steer the car","To store power"],"The outside wheel goes farther."),
  T("susp","boot","Tap the CV boot.","The rubber cover on the axle joint."),
  M("A clicking noise from the front when turning sharply usually means…","A worn CV joint",["Low oil","Bad spark plugs","A dirty air filter"],"Often from a torn boot."),
  M("What lets a 4WD truck switch between 2WD, 4-high and 4-low?","Transfer case",["Torque converter","Catalytic converter","Master cylinder"],"4-low is for slow, steep off-road work."),
  T("car","diff","Tap the differential.","Between the drive wheels.")]}]},

{key:"brakes",name:"Brakes",sub:"Pads, rotors, fluid",c:"#b5452e",lessons:[
 {id:"how",title:"How brakes work",sub:"Hydraulics and friction",cards:[
  K("Pressing the pedal pushes a piston in the master cylinder, which pressurizes brake fluid in the lines.",{d:"brake",hl:["hose"]}),
  K("At each wheel, fluid pushes the caliper's piston, which squeezes the brake pads against the spinning rotor. Friction turns motion into heat.",{d:"brake",hl:["caliper","cpiston","pads","rotor"]}),
  K("Some cars have drum brakes at the back: shoes push outward against a drum. Same idea, different shape."),
  K("ABS (anti-lock brakes) pulses the brakes in a panic stop so the wheels don't lock and you can still steer. A buzzing, pulsing pedal in a hard stop is ABS doing its job: keep pressing hard."),
  K("Brake fluid can't be compressed, so the pedal feels firm. Air or a leak in the lines makes it spongy.")],qs:[
  T("brake","rotor","Tap the rotor.","The disc that spins with the wheel."),
  T("brake","caliper","Tap the caliper.","The clamp over the rotor."),
  T("brake","pads","Tap the brake pads.","The friction blocks that squeeze the rotor."),
  M("What carries the force from your foot to the wheels?","Brake fluid",["Engine oil","A cable for each wheel","Air pressure"],"It's a hydraulic system."),
  M("In a panic stop the pedal buzzes and pulses. What do you do?","Keep pressing hard: that's ABS working",["Pump the pedal","Let go","Pull the parking brake"],"ABS lets you steer while stopping.")]},
 {id:"wear",title:"Brake sounds and wear",sub:"Squeal, grind, pulse",cards:[
  K("Pads wear down. Many have a small metal tab that squeals when they're getting thin: that high squeal while braking is a reminder, not an emergency yet."),
  K("Grinding means metal on metal: the pads are gone and the backing plate is cutting into the rotor. Stop putting it off; now you need rotors too."),
  K("A pulsing pedal or a shaking steering wheel when braking normally (not ABS) usually means uneven rotors (often called warped). Rotors get replaced, or sometimes resurfaced if they're thick enough."),
  K("A soft, spongy or sinking pedal is serious: air in the lines, a leak or a failing master cylinder. Get it checked before driving more."),
  K("Car pulls to one side when braking: often a sticking caliper. Pads commonly last 30,000–70,000 miles (50,000–110,000 km); new pads are about 10–12 mm thick, and 3 mm means replace soon.")],qs:[
  M("A high-pitched squeal when braking, but the car stops fine, usually means…","The pad wear indicator: pads are getting thin",["The rotors are perfect","The engine is overheating","Low tire pressure"],"Plan a brake job soon."),
  M("Grinding when you brake means…","Pads worn through: metal on metal",["Normal break-in","Wet brakes","ABS working"],"Rotors are being damaged."),
  M("The steering wheel shakes only when you brake from highway speed. Likely?","Uneven (warped) rotors",["Low oil","Bad battery","A dirty air filter"],"Replace or resurface the rotors."),
  M("The brake pedal feels spongy and sinks toward the floor. You should…","Get it checked before driving more",["Ignore it","Pump it and keep driving","Add engine oil"],"Air or a leak in the hydraulic system."),
  M("The mechanic says your pads are at 3 mm. That means…","Replace soon; new pads are about 10–12 mm",["They're brand new","They're the wrong size","Your rotors are too thick"],"Low but not at metal yet."),
  M("The car pulls to one side only when braking. Common cause?","A sticking caliper",["A low tire on the other side","Bad spark plugs","A loose gas cap"],"One side grabs harder or drags.")]}]},

{key:"susp",name:"Steering and suspension",sub:"Ride, handling, alignment",c:"#2a7f9e",lessons:[
 {id:"suspparts",title:"Suspension parts",sub:"Springs, struts, joints",cards:[
  K("Springs hold up the car's weight. Shocks (or struts) damp the bouncing. A strut is a shock that also holds the spring and is part of the structure.",{d:"susp",hl:["strut","spring"]}),
  K("Control arms let the wheel move up and down. They bolt to the car through rubber bushings and to the knuckle through a ball joint.",{d:"susp",hl:["arm","bushing","ball","knuckle"]}),
  K("The steering rack pushes the tie rods, which turn the knuckles. Worn tie rod ends make the steering feel loose and wear the tires.",{d:"susp",hl:["rack","tierod","knuckle"]}),
  K("The sway bar links the left and right sides to cut body lean in turns. Its little end links wear out and clunk over bumps.",{d:"susp",hl:["sway"]}),
  K("The wheel bearing lets the hub spin smoothly.",{d:"susp",hl:["bearing"]})],qs:[
  T("susp","strut","Tap the strut.","The shock absorber running up to the body."),
  T("susp","ball","Tap the ball joint.","The swivel between the control arm and the knuckle."),
  T("susp","tierod","Tap the tie rod.","Runs from the steering rack to the knuckle."),
  T("susp","arm","Tap the lower control arm.","The hinged arm at the bottom."),
  M("What do shocks and struts do?","Damp bouncing",["Hold up the car's weight alone","Steer the car","Drive the wheels"],"The springs hold the weight; shocks stop it from bobbing."),
  M("What connects the steering rack to the wheel?","Tie rods",["Ball joints","CV boots","Bushings"],"Rack, tie rod, knuckle.")]},
 {id:"symp",title:"Ride problems and alignment",sub:"Clunks, hums, pulls",cards:[
  K("Bouncy ride, nose dives under braking, or oily, leaking struts: worn shocks or struts."),
  K("Clunk over bumps: often sway bar links, ball joints or bushings. Humming or growling that rises with speed and changes when you turn: a wheel bearing."),
  K("Alignment is the angle of the wheels: toe (pointing in or out), camber (tilted in or out at the top) and caster. Bad alignment: the car pulls, the steering wheel is off-center, tires wear on one edge. Hitting a curb or pothole can knock it out."),
  K("Balancing is different: weights on the wheel so it spins smoothly. Out of balance: a vibration in the steering wheel at highway speeds, often around 55–70 mph (90–110 km/h)."),
  K("Rotation is moving tires between positions so they wear evenly. Rotation, balancing and alignment are three different services; don't let anyone blur them.")],qs:[
  M("The car drifts to one side on a straight road and the steering wheel sits crooked. It needs…","An alignment",["A tire balance","An oil change","New spark plugs"],"The wheel angles are off."),
  M("A vibration in the steering wheel that shows up around highway speed is usually…","Wheels out of balance",["Bad alignment","Low oil","A weak battery"],"Balancing fixes it."),
  M("A hum that gets louder with speed and changes when you turn is classic for…","A bad wheel bearing",["Worn wiper blades","A loose gas cap","A dirty cabin filter"],"Turning loads one side more."),
  M("A clunk from the front over bumps is often…","Sway bar links, ball joints or bushings",["Spark plugs","Brake fluid","The alternator"],"Worn joints rattle."),
  M("The car keeps bouncing after a dip and the nose dives hard when braking. Likely?","Worn shocks or struts",["Bad alignment","Low tire pressure only","A failing starter"],"They're not damping."),
  M("What's 'toe' in an alignment?","Whether the wheels point in or out, seen from above",["Tire pressure","Tread depth","How tight the lug nuts are"],"Bad toe wears tire edges fast.")]}]},

{key:"tires",name:"Tires",sub:"Read them, check them",c:"#4a4a55",lessons:[
 {id:"code",title:"Reading the sidewall",sub:"P225/45R17 94V",cards:[
  K("Every tire has a size code like this one. Tap each part to see what it means.",{d:"tire"}),
  K("225 is the width in millimeters. 45 is the aspect ratio: the sidewall is 45% as tall as the tire is wide.",{d:"tire",hl:["width","aspect"]}),
  K("R means radial construction. 17 is the wheel diameter in inches.",{d:"tire",hl:["constr","rim"]}),
  K("94 is the load index (how much weight each tire carries) and V is the speed rating. Replacement tires should match or beat both.",{d:"tire",hl:["load","speed"]}),
  K("The DOT code's last four digits are the build date: '2321' means week 23 of 2021. Tires age out at around 6–10 years even with tread left.")],qs:[
  T("tire","width","Tap the tire's width.","225 mm."),
  T("tire","aspect","Tap the aspect ratio.","45: the sidewall is 45% of the width."),
  T("tire","rim","Tap the wheel size.","17 inches."),
  T("tire","speed","Tap the speed rating.","The letter at the end."),
  M("A DOT code ending in 0919 means the tire was made…","Week 9 of 2019",["September 2019","9/19 tread depth","Load 919"],"Week, then year."),
  M("In 205/55R16, what is 16?","Wheel diameter in inches",["Width in inches","Tire age","Pressure in psi"],"The rim size.")]},
 {id:"care",title:"Pressure, tread and wear",sub:"The cheapest safety check",cards:[
  K("Inflate to the pressure on the sticker in the driver's door jamb, not the 'max pressure' on the tire. Check monthly, cold (before driving). The TPMS light means one is low.",{d:"dash",hl:["tpms"]}),
  K("New tires have about 10/32 inch (8 mm) of tread. The legal minimum in most places is 2/32 inch (1.6 mm). For rain and snow, replace closer to 4/32 inch (3 mm)."),
  K("Wear patterns tell stories: worn in the center means overinflated. Both edges worn: underinflated. One edge: alignment. Scalloped, cupped patches: worn suspension."),
  K("Rotate every 5,000–7,500 miles (8,000–12,000 km) so all four wear evenly. All-season tires are a compromise; true winter tires grip far better below about 7°C (45°F)."),
  K("A slow leak from a nail in the tread can usually be plugged and patched. A puncture in the sidewall can't be repaired: that tire gets replaced.")],qs:[
  M("Where do you find the right tire pressure for your car?","The sticker in the driver's door jamb",["The number on the tire sidewall","Any gas station sign","It's always 50 psi"],"The sidewall number is the maximum, not the target."),
  M("Both outer edges of a tire are worn but the center is fine. Likely?","Underinflated",["Overinflated","Perfectly inflated","Too much tread"],"The edges carry the load when it sags."),
  M("Only the inside edge is worn. Likely?","Alignment",["Too much air","Brand new tire","Wrong wiper blades"],"Toe or camber is off."),
  M("Which puncture usually can't be repaired?","One in the sidewall",["A nail in the center of the tread","A slow leak at the valve","None of them"],"The sidewall flexes too much to hold a patch."),
  M("Legal minimum tread in most places is about…","2/32 inch (1.6 mm)",["10/32 inch","1 inch","Any tread is fine"],"Safer to replace around 4/32 for wet roads."),
  T("dash","tpms","Tap the tire pressure warning light.","The horseshoe with the exclamation mark.")]}]},

{key:"ev",name:"Hybrids and EVs",sub:"What's different with electric",c:"#3a8f8f",lessons:[
 {id:"ev",title:"Electric and hybrid basics",sub:"Batteries, motors, charging",cards:[
  K("A hybrid has a gas engine plus an electric motor and a small battery. A plug-in hybrid has a bigger battery you charge from the wall for some all-electric miles."),
  K("Regenerative braking: when you slow down, the motor works as a generator and puts energy back in the battery. Brake pads on hybrids and EVs last a long time."),
  K("An EV has a big battery pack, one or more electric motors, an inverter (turns the battery's DC into AC for the motor) and usually a single-speed gearbox. No oil changes, spark plugs or exhaust."),
  K("Charging: Level 1 is a regular household outlet (very slow). Level 2 is 240 volts (home charger or public, overnight full). DC fast charging gets you most of a charge in roughly 20–40 minutes on a road trip."),
  K("kWh is energy (like gallons in the tank); kW is power (like the size of the hose). EVs still have a 12-volt battery, brakes, tires (which wear faster: they're heavy), coolant for the battery and cabin air filters.")],qs:[
  M("What is regenerative braking?","The motor slows the car and recharges the battery",["Brakes that repair themselves","Extra brake pads","ABS for EVs"],"It's why EV brake pads last so long."),
  M("Which charging is fastest?","DC fast charging",["Level 1 household outlet","Level 2 at home","They're all the same"],"For road trips."),
  M("Which does an EV still need?","Tire rotations and brake fluid",["Oil changes","Spark plugs","A timing belt"],"No engine, but plenty of car."),
  M("kWh measures…","Energy stored, like gallons in a tank",["Charging speed only","Motor size","Tire pressure"],"kW is the rate."),
  M("Does an EV have a regular 12-volt battery?","Yes, for the lights, locks and computers",["No, never","Only in winter","Only hybrids do"],"If it dies, the car may not 'start' even with a full big battery.")]}]},

{key:"lights",name:"Warning lights",sub:"Which ones mean stop",c:"#c08a1a",lessons:[
 {id:"lights",title:"Dashboard lights",sub:"Red, amber, green",cards:[
  K("Color tells urgency. Red: stop soon or now. Amber/yellow: get it checked. Green or blue: just information (headlights on, cruise control).",{d:"dash"}),
  K("Stop now: oil pressure (oil can), engine temperature (thermometer in waves). Driving on these can destroy the engine.",{d:"dash",hl:["oil","temp"]}),
  K("Red battery: the charging system isn't working; you have limited time before the car dies. Red brake: parking brake on, low brake fluid or a brake fault.",{d:"dash",hl:["batt","brake"]}),
  K("Amber: check engine, ABS (normal brakes still work, anti-lock doesn't), tire pressure. Red airbag: the airbags may not deploy.",{d:"dash",hl:["cel","abs","tpms","airbag"]}),
  K("When a light comes on, note what you were doing (speed, cold or warm, any noise). That detail helps the mechanic a lot.")],qs:[
  T("dash","oil","Tap the light that means pull over and shut the engine off: low oil pressure.","The red oil can."),
  T("dash","temp","Tap the engine temperature light.","The thermometer in waves."),
  T("dash","cel","Tap the check engine light.","The engine outline."),
  T("dash","batt","Tap the charging system light.","The battery shape."),
  T("dash","abs","Tap the ABS light.","Letters ABS in a circle."),
  M("A red warning light generally means…","Stop soon or now",["Information only","Check at your next oil change","The light bulb is old"],"Amber is check soon; green is info."),
  M("The ABS light is on. Can you still brake?","Yes, normal brakes work but anti-lock doesn't",["No, the brakes are off","Only the parking brake works","Only at low speed"],"Get it checked; be gentle in slippery conditions.")]}]},

{key:"shop",name:"At the mechanic",sub:"Talk like you know cars",c:"#5a5a8a",lessons:[
 {id:"describe",title:"Describing a problem",sub:"Symptoms, not guesses",cards:[
  K("Describe symptoms, not diagnoses. 'Grinding from the front left when braking' beats 'I think it's the rotors.'"),
  K("Give the five Ws: What it does (noise, vibration, smell, light). When (cold start, after warming up, only when it rains). Where (front, back, which side). At what speed. Doing what (braking, turning, accelerating, idling)."),
  K("Name the sound: squeal (high, often belts or brakes), grind (metal on metal), clunk (something loose or worn, often suspension), knock (deep, from the engine), tick (fast tapping, often valves or a small exhaust leak), hum or growl (bearings, tires), hiss (vacuum or coolant leak), whine (power steering, transmission)."),
  K("Mention how long it's been happening and whether it's getting worse. A phone video with sound is gold."),
  K("Good phrases: 'Can you show me?' 'What's urgent, and what can wait?' 'Is it safe to drive?'")],qs:[
  M("Which description helps a mechanic most?","Grinding from the front left when braking, worse when cold, started a week ago",["It makes a weird noise sometimes","I think it needs rotors","It's broken"],"Where, when, what doing, how long."),
  M("A clunk usually suggests…","Something loose or worn, often in the suspension",["A healthy engine","Low washer fluid","A full fuel tank"],"Clunks happen over bumps or when shifting."),
  M("A hiss from under the hood often points to…","A vacuum or coolant leak",["Worn tires","A bad radio","A dead battery"],"Air or steam escaping."),
  M("A whine that changes when you turn the steering wheel points to…","Power steering",["Brake pads","Exhaust","Fuel tank"],"Often low fluid or a tired pump."),
  M("Why describe symptoms rather than diagnose?","It lets them find the real cause instead of chasing your guess",["Mechanics don't like customers","It's cheaper to guess","It doesn't matter"],"And you won't pay for a part you guessed wrong.")]},
 {id:"maint",title:"The maintenance schedule",sub:"What's due when",cards:[
  K("Your owner's manual has the real schedule. These are typical figures, so you can tell normal from upsell."),
  K("Oil and filter: by the oil-life monitor or manual, often 5,000–10,000 miles (8,000–16,000 km). Tire rotation: 5,000–7,500 miles. Engine air filter: 15,000–30,000 miles. Cabin air filter: about yearly."),
  K("Brake fluid: every 2–3 years. Coolant: first change often at 100,000 miles (160,000 km) or 5–10 years on modern long-life coolant. Spark plugs: 60,000–100,000 miles."),
  K("Transmission fluid: varies a lot, 30,000–60,000 miles or 'lifetime' (many mechanics still change it around 60,000). Timing belt, if you have one: 60,000–100,000 miles."),
  K("Wipers: every 6–12 months. Battery: have it tested once a year after year 3.")],qs:[
  M("Where's the real maintenance schedule for your car?","The owner's manual",["The quick-lube window sticker","Any internet forum","The tire sidewall"],"The manufacturer knows the car."),
  M("Typical brake fluid interval?","Every 2–3 years",["Every oil change","Never","Every 100,000 miles"],"It absorbs water over time."),
  M("Tire rotation is usually every…","5,000–7,500 miles (8,000–12,000 km)",["50,000 miles","Every week","Only when they're bald"],"Often with an oil change."),
  M("Iridium spark plugs typically last about…","60,000–100,000 miles",["5,000 miles","1 year","The life of the car always"],"Older copper plugs lasted much less."),
  M("Cabin air filter: what does it do?","Cleans the air coming through your vents",["Filters engine oil","Filters fuel","Cleans the exhaust"],"Cheap and easy. A musty smell from the vents can mean it's overdue.")]},
 {id:"smart",title:"Being a smart customer",sub:"Estimates, upsells, questions",cards:[
  K("Get a written estimate before work starts, with parts and labor split. Labor is usually billed by 'book time' for the job times the shop's hourly rate."),
  K("Parts: OEM is made by the car's maker; aftermarket is by another company (often fine, sometimes cheaper); used or remanufactured costs less still. Ask which they're quoting."),
  K("Ask 'Can you show me?' and 'Can I have the old parts back?' Honest shops are happy to. Ask what warranty the repair carries."),
  K("Common upsells: engine flushes, fuel injector cleaning without a symptom, nitrogen in tires, fluid flushes well before the manual's interval. Ask: 'Is that in my manufacturer's schedule?'"),
  K("For anything big, get a second opinion. A diagnostic fee is normal: you're paying for their time to find the problem.")],qs:[
  M("What should you get before a shop starts a big repair?","A written estimate with parts and labor split out",["Nothing, just pay later","A coupon","A full tank of gas"],"No surprises on the bill."),
  M("OEM parts are…","Made by the car's own manufacturer",["Always used","Made by any company","Illegal"],"Aftermarket parts come from other companies."),
  M("The shop recommends an 'engine flush' at a routine oil change with no problems. A good response?","'Is that in my manufacturer's schedule?'",["'Do everything you recommend'","'Flush it twice'","Say nothing"],"Usually not needed on a maintained engine."),
  M("Which question best separates urgent from optional?","'What happens if I wait?'",["'What color is it?'","'Is it on sale?'","'How old is the mechanic?'"],"And 'Is it safe to drive?'"),
  M("Why ask for your old parts back?","It confirms the work was actually done",["They're worth a lot","It's required by law everywhere","To reuse them"],"Honest shops don't mind.")]},
 {id:"talk",title:"Mechanic talk",sub:"What they say, what it means",cards:[
  K("'Your rotors are below spec.' They're too thin to resurface; they need replacing with the pads."),
  K("'The CV boot is torn.' The grease cover on a front axle joint split. Often fixed by replacing the whole axle."),
  K("'You've got a vacuum leak.' Unmeasured air is sneaking into the engine. Rough idle, lean codes like P0171, sometimes a hiss."),
  K("'It's throwing a code.' The computer stored a trouble code (the check engine light). 'Misfire on cylinder 3' means plug, coil or injector on that cylinder."),
  K("'Your struts are leaking.' Oil is seeping from the shock absorbers; they're worn. 'Your serpentine belt is cracked.' It's aging and should be replaced before it snaps."),
  K("'Needs a 4-wheel alignment.' Setting all four wheels' angles. 'Your brake fluid tested high for moisture.' Time for a brake fluid flush.")],qs:[
  M("'Your rotors are below spec' means…","Too thin to resurface; replace them",["They're perfect","They're the wrong color","They need air"],"Usually done with new pads."),
  M("'Misfire on cylinder 3' usually points to…","The spark plug, coil or injector on cylinder 3",["The third tire","The third gear","The rear brakes"],"Swapping coils between cylinders is a common test."),
  M("'You've got a vacuum leak' means…","Air is sneaking into the engine where it shouldn't",["A tire is flat","The vacuum cleaner is broken","Coolant is boiling"],"It makes the engine run lean and idle rough."),
  M("'Your struts are leaking' means…","The shock absorbers are worn and losing oil",["The fuel tank leaks","It's raining inside","The tires are low"],"Leaking struts don't damp well."),
  M("'It's throwing a code' means…","The computer stored a trouble code, usually with the check engine light",["The radio needs a code","The alarm went off","The key needs reprogramming"],"A scan tool reads it.")]}]}];
/* A-Z glossary for quick lookups (extra terms beyond the diagrams) */
const GLOSSARY=[
 ["ABS","Anti-lock braking system: pulses the brakes in a hard stop so the wheels don't lock."],
 ["Alignment","Setting the wheel angles (toe, camber, caster) so the car tracks straight and tires wear evenly."],
 ["Alternator","Belt-driven generator that charges the battery and runs the electrics while the engine runs."],
 ["AWD","All-wheel drive: power to all four wheels automatically."],
 ["Balancing","Small weights on the wheel so it spins without vibration."],
 ["Ball joint","Swivel joint linking the control arm to the steering knuckle."],
 ["Bushing","Rubber cushion where suspension arms bolt to the car."],
 ["Caliper","The clamp that squeezes the brake pads against the rotor."],
 ["Camshaft","Shaft with lobes that open the valves."],
 ["Catalytic converter","Exhaust part that turns toxic gases into less harmful ones."],
 ["Check engine light","Amber engine-shaped light; the computer stored a trouble code."],
 ["Coolant","Antifreeze and water mix that carries heat from the engine to the radiator."],
 ["Crankshaft","Turns the pistons' up-and-down into rotation."],
 ["CV axle","Front-drive axle with flexible constant-velocity joints."],
 ["CVT","Continuously variable transmission: belt and pulleys instead of gears."],
 ["Differential","Gearbox that lets the drive wheels turn at different speeds."],
 ["Displacement","Total volume of the cylinders, in liters."],
 ["Driveshaft","Tube carrying power from the transmission to the rear differential."],
 ["ECU / PCM","The engine's computer."],
 ["Fuel injector","Sprays fuel into the engine."],
 ["Head gasket","Seal between the cylinder head and the block."],
 ["Horsepower","How fast the engine can do work."],
 ["Ignition coil","Makes the high voltage for a spark plug."],
 ["Master cylinder","Turns pedal pressure into brake fluid pressure."],
 ["MAF sensor","Mass airflow sensor: measures the air coming into the engine."],
 ["Misfire","A cylinder didn't burn properly. Shaking, stumbling, often a flashing check engine light."],
 ["O2 sensor","Measures oxygen in the exhaust so the computer can adjust fuel."],
 ["OBD-II","The diagnostic port under the dash for reading trouble codes."],
 ["OEM","Parts made by the car's own manufacturer."],
 ["Rotor","The brake disc the pads squeeze."],
 ["Serpentine belt","One belt that drives the alternator, A/C and other accessories."],
 ["Spark plug","Makes the spark that ignites the fuel in a gas engine."],
 ["Starter","Electric motor that cranks the engine to start it."],
 ["Strut","Shock absorber that also supports the spring and the car."],
 ["Thermostat","Valve that opens when the engine is warm to send coolant to the radiator."],
 ["Throttle body","Valve that lets in more air as you press the gas."],
 ["Tie rod","Links the steering rack to the wheel's knuckle."],
 ["Timing belt / chain","Keeps the camshafts in sync with the crankshaft."],
 ["Torque","Twisting force; what you feel pulling away and towing."],
 ["Torque converter","Fluid coupling in an automatic that replaces the clutch."],
 ["TPMS","Tire pressure monitoring system."],
 ["Transaxle","Transmission and differential in one unit (front-wheel drive)."],
 ["Transfer case","Splits power front and rear in a 4WD; gives 4-high and 4-low."],
 ["Turbocharger","Exhaust-driven fan that forces extra air in for more power."],
 ["Water pump","Pumps coolant around the engine."],
 ["Wheel bearing","Lets the hub spin; a bad one hums louder with speed."]];
