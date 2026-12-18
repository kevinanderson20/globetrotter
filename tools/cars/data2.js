/* Mechanic role-play, DIY guides and truck notes.
   Role-play: each step is something the mechanic says and three replies scored 2 (smart), 1 (okay) or 0 (costly).
   DIY: step-by-step jobs, with a note for an '07-'13 Toyota Tundra where it differs. */
const O=(t,s,fb)=>({t,s,fb});
const ROLE=[
{id:"brakes",title:"The brake job",topic:"Brakes",steps:[
 {say:"Your front pads are at 3 millimeters and the rotors are below spec. I'd do pads and rotors, plus a brake fluid flush and a caliper service. About $780.",opts:[
  O("Sure, do all of it.",0,"You just said yes to everything without knowing what's urgent. Pads and rotors may be due; the rest may not be."),
  O("Which of those are urgent, and can you show me the rotor measurement against the minimum?",2,"Smart. 3 mm pads are due soon, 'below spec' is a measurable claim, and you've asked what can wait."),
  O("Can you just do the pads?",1,"Cheaper today, but if the rotors really are under minimum thickness, new pads on them can grind, pulse and wear fast.")]},
 {say:"Here's the rotor: it measures 26.1 millimeters and the minimum stamped on it is 26.0. The fluid tested at 3% moisture.",opts:[
  O("Okay, do pads and rotors. When was the brake fluid last changed? If it's been 3 years or more, do the flush too.",2,"Right. A rotor at its minimum can't be resurfaced, and fluid with that much moisture (and age) is due for a flush."),
  O("26.1 is over the minimum, so skip the rotors.",1,"Technically over, but there's nothing left to resurface. New pads on a rotor that thin won't last; this is a fair recommendation."),
  O("Let's skip everything and come back later.",0,"Your pads are nearly done. Waiting until they grind turns a pad job into a pads-and-rotors-and-maybe-caliper job.")]}],
 end:"Ask what's urgent, ask to see the measurement, and ask when a fluid was last changed before agreeing to flush it."},
{id:"oilup",title:"The oil change upsell",topic:"Oil change",steps:[
 {say:"Oil change is done. We also recommend an engine flush and a fuel injector cleaning today, $189 for both. Your engine air filter's dirty too.",opts:[
  O("Are the flush and injector cleaning in Toyota's maintenance schedule? And can I see the air filter?",2,"Perfect. Neither service is in Toyota's schedule for a healthy engine, and a dirty filter is easy to show you."),
  O("Yes to all of it, I want the truck to last.",0,"Flushes and injector cleaning are classic quick-lube upsells. Regular oil changes are what keep an engine alive."),
  O("No thanks to everything.",1,"Fine for the flush and injector service, but you skipped checking the air filter, which might really need replacing.")]},
 {say:"Here's the filter. It's pretty gray and has some bugs in it. $45 to replace.",opts:[
  O("Thanks. I'll pick one up and swap it myself; it's a couple of clips.",2,"On a Tundra it's a few minutes with no tools beyond your hands. Check the DIY guide."),
  O("Okay, go ahead.",1,"Not a rip-off, just pricier than doing it yourself. Nothing wrong with paying for convenience."),
  O("A little dirt never hurt; leave it for another 50,000 miles.",0,"A choked filter costs power and fuel. Hold it up to a light: if light barely comes through, it's time.")]}],
 end:"'Is that in my manufacturer's schedule?' and 'Can you show me?' handle most upsells."},
{id:"cat",title:"Check engine: the expensive code",topic:"Check engine light",steps:[
 {say:"It's throwing a P0420. You need a new catalytic converter, about $1,800 installed.",opts:[
  O("What tests confirmed it's the converter and not an O2 sensor or an exhaust leak?",2,"Exactly. P0420 means the converter looks inefficient to the sensors; a bad sensor or a leak can cause the same code."),
  O("Okay, order it.",0,"Expensive part on a code alone. Diagnosis should rule out the cheaper causes first."),
  O("Can you just clear the code?",1,"It'll come back. Clearing it hides the problem and can fail an emissions test.")]},
 {say:"We checked the downstream O2 sensor's readings and smoke-tested the exhaust. No leaks, sensor looks good. It really is the converter.",opts:[
  O("Thanks. Is that an OEM converter or aftermarket, and what's the warranty?",2,"Now you know it's the right part. Asking about the part and the warranty is how you compare quotes."),
  O("Let me get a second opinion; I'll be back.",1,"Reasonable for $1,800. They've done real tests though, so this one's probably legit."),
  O("Just put in the cheapest one you can find.",0,"Very cheap converters can trigger the same code again within months, and may not pass emissions.")]}],
 end:"A code points to a symptom, not a part. Ask what tests confirmed the diagnosis."},
{id:"air",title:"Tundra: limp mode and the air pump",topic:"Your truck",steps:[
 {say:"Your truck went into limp mode with codes P2440 and P0418. On these 5.7 Tundras that's the secondary air injection system: the pump and switching valves. About $2,400 with all the parts.",opts:[
  O("Have you confirmed whether it's the pump, the valves or both? And are used or aftermarket parts an option?",2,"Good. It's a well-known 2007-2012 5.7 Tundra problem, and the price changes a lot depending on which parts actually failed and where they come from."),
  O("That's a Toyota problem; they should pay for it.",1,"Toyota did extend coverage on this years ago, but on a 2008 with your mileage that coverage has long expired. Worth one call to a dealer, no more."),
  O("Fine, do it all.",0,"Maybe needed, but you didn't ask what failed. Valves alone cost far less than the full set.")]}],
 end:"Known model problems have known fixes. Ask which parts failed and what the part options are."},
{id:"wp",title:"The weeping water pump",topic:"Cooling",steps:[
 {say:"Your water pump is weeping. You'll want to replace it, along with the thermostat and fresh coolant. About $650.",opts:[
  O("How bad is it: a dried crust or an active drip? Is the coolant level actually dropping?",2,"Great question. A little dried residue can be watched; an active leak and falling level means fix it soon, before it overheats."),
  O("Ignore it, it's just a weep.",0,"Water pumps get worse, not better. If it fails on the road you risk overheating the engine."),
  O("Why replace the thermostat too?",1,"Fair to ask. The answer is that it's in the same spot and the coolant gets drained anyway, so it saves paying for the labor twice.")]},
 {say:"It's an active drip. Your overflow tank's below the low line.",opts:[
  O("Okay, do it. Please use Toyota's pink long-life coolant, not a universal green.",2,"Smart. Use the coolant type the manual specifies; mixing types can cause gunk."),
  O("I'll just keep topping it up for now.",1,"Short-term only. Keep an eye on the temperature gauge and book the job."),
  O("Can you put stop-leak in it?",0,"Stop-leak can clog the radiator and heater core. Fix the pump.")]}],
 end:"Ask how bad a leak is, and whether the level is dropping. Bundle parts that share the same labor."},
{id:"trans",title:"The transmission flush",topic:"Transmission",steps:[
 {say:"With your mileage I'd recommend a full transmission flush. $299.",opts:[
  O("When was the fluid last serviced? And is that a drain-and-fill or a pressure flush?",2,"Right questions. On a high-mileage transmission that's had regular fluid changes, either is fine; if the fluid has never been changed, many mechanics prefer gentle drain-and-fills."),
  O("The fluid's lifetime, so no.",1,"Toyota did call it lifetime fluid, but many mechanics change it around every 60,000 miles anyway, especially on a truck that tows."),
  O("Yes, flush it.",0,"Maybe right, but you didn't ask what kind of service or why. On very old untouched fluid, an aggressive flush is sometimes blamed for problems.")]}],
 end:"Ask what the service actually is and when it was last done."},
{id:"align",title:"The alignment",topic:"Tires",steps:[
 {say:"We mounted your new tires. Your alignment is out too, $129 to align it.",opts:[
  O("What were the readings? Can I see the before-and-after printout?",2,"Alignment machines print the numbers. A real shop will happily show you, and new tires are the right time to align."),
  O("No, the truck drives straight.",1,"Often true, but alignment can be off and still feel straight while eating tire edges. With new tires, it's worth checking."),
  O("Do it, and balance them three times.",0,"Balancing and alignment are different jobs. Balancing is already part of mounting new tires.")]}],
 end:"Alignment, balancing and rotation are three different services. Ask for the printout."},
{id:"fee",title:"The diagnostic fee",topic:"Estimates",steps:[
 {say:"To figure out that noise, it's $150 for diagnostics.",opts:[
  O("That's fair. Does it go toward the repair if I have you do it?",2,"Diagnosis is real work. Many shops credit it toward the repair; asking costs nothing."),
  O("Other places do it for free.",1,"Free diagnosis is usually a code read, not real testing. You get what you pay for."),
  O("Just replace whatever you think it might be.",0,"That's how you pay for parts you don't need. Diagnose first.")]},
 {say:"Found it: a worn sway bar link. About $240 for both sides. Around $600 total if we also do the outer tie rods while it's up.",opts:[
  O("Please write that up with parts and labor separately. Are the tie rods worn, or just old?",2,"Written estimates prevent surprises, and 'worn or just old?' separates needed from nice-to-have."),
  O("Do the $600 version.",1,"Might be fine, but you agreed without knowing if the tie rods are actually worn."),
  O("Just the cheapest fix, no paperwork needed.",0,"No paperwork means no record if the bill doesn't match.")]}],
 end:"Get it in writing, with parts and labor split. Ask 'worn, or just old?'"},
{id:"extra",title:"While we were in there",topic:"Estimates",steps:[
 {say:"Here's your bill. We also replaced the serpentine belt while we were in there, so it's $140 over the estimate.",opts:[
  O("I didn't approve that. Next time please call me before adding work. Can we talk about that charge?",2,"Calm and firm. Reputable shops call before going over an estimate; many places legally require it."),
  O("Okay, I guess I'll pay it.",0,"Paying for unauthorized work teaches them it's fine. At least ask."),
  O("I'm not paying anything until you put the old belt back.",1,"You're right in principle, but this escalates fast. Start by asking them to discuss the charge.")]}],
 end:"Say up front: 'Please call me before doing anything over the estimate.'"},
{id:"struts",title:"Leaking shocks",topic:"Suspension",steps:[
 {say:"Your rear shocks are leaking and your front struts are worn. Four corners, $1,100.",opts:[
  O("Can you show me the leak? And how does it affect the ride or safety right now?",2,"A wet, oily shock is visible. Ask how bad it is and what happens if you wait."),
  O("Just the rears then, those are the leaking ones.",1,"Reasonable if the fronts are only 'worn'. Replace shocks in pairs on the same axle."),
  O("Do all four plus the springs, why not.",0,"Springs rarely need replacing with shocks. Don't add parts nobody asked about.")]}],
 end:"'Can you show me?' and 'What happens if I wait?'"},
{id:"balljoint",title:"A clunk up front",topic:"Suspension",steps:[
 {say:"Your front end's loose. Upper and lower ball joints and both outer tie rod ends. $1,350, plus an alignment.",opts:[
  O("Which joints actually have play? Is it safe to drive like this?",2,"Ball joints are a safety item: a separated ball joint can drop the wheel. Ask which ones are worn and how urgent it is."),
  O("It only clunks a bit, I'll wait a year.",0,"Worn ball joints can fail suddenly. At least ask how bad they are."),
  O("Okay, and do the alignment after.",1,"Fine plan, and the alignment is needed after tie rods. You just didn't ask which parts are actually worn.")]}],
 end:"For steering and suspension joints, ask 'which ones have play?' and 'is it safe to drive?'"},
{id:"battery",title:"Won't start",topic:"Electrical",steps:[
 {say:"Your battery tested weak, so we'll put in a new one. $260.",opts:[
  O("How old is the current battery? And did you check the alternator's charging output?",2,"Right. Batteries last 3-5 years, but a bad alternator can kill a good battery and the new one will die too."),
  O("Okay.",1,"Might be fine, but checking the charging system takes a minute and saves you from killing the new battery."),
  O("Can you just jump it every morning?",0,"You'll be stranded at the worst moment.")]}],
 end:"With battery problems, always ask about the alternator test."},
{id:"tires",title:"New tires?",topic:"Tires",steps:[
 {say:"Your tires are at 4/32nds. You'll want new ones before winter. $1,100 for four.",opts:[
  O("Is the wear even across the tread? And how old are they by the DOT date?",2,"4/32 is a reasonable time to replace for snow. Uneven wear means you need an alignment too, or the new ones wear the same way."),
  O("Legal minimum is 2/32, I'll run them down.",1,"Legal, but stopping and grip in rain and snow get much worse below 4/32."),
  O("I'll take whatever brand's cheapest.",0,"Make sure the size, load rating and type match your truck. Cheap tires on a heavy truck can be a bad trade.")]}],
 end:"Check wear pattern and age, and match the load rating on a truck."},
{id:"plugs",title:"Spark plugs",topic:"Maintenance",steps:[
 {say:"At your mileage, we recommend new spark plugs. $380.",opts:[
  O("When were they last changed? Toyota's iridium plugs usually go around 120,000 miles.",2,"Good. If they've been done recently, you don't need them. If you don't know, at 450,000 miles it's probably worth doing."),
  O("Plugs never need changing.",0,"They do wear out: misfires, rough idle, worse fuel economy."),
  O("Sure.",1,"Possibly right. You just didn't check your records first.")]}],
 end:"Keep your service records. They answer most 'is it due?' questions."},
{id:"worth",title:"Is it worth fixing?",topic:"Big decisions",steps:[
 {say:"The repair's about $3,500. Honestly, with 450,000 miles, you might think about whether it's worth it.",opts:[
  O("What else is close to needing work? How's the frame and the rust? What would you do if it were yours?",2,"Exactly the right conversation. One big repair on a solid truck can be worth it; a rusty frame changes everything."),
  O("Fix it, I'm never selling.",1,"Could be the right call for a Tundra, but ask what else is coming first."),
  O("Okay, I'll junk it.",0,"A well-maintained Tundra can run a long time. Get the full picture first.")]}],
 end:"For big repairs on an older vehicle, ask what else is coming and check the frame."},
{id:"dealer",title:"Dealer vs independent",topic:"Estimates",steps:[
 {say:"(Second shop) The dealer quoted you $1,200 for that job? We can do it for $700.",opts:[
  O("Are those OEM or aftermarket parts? And what warranty do you give on the parts and labor?",2,"That's usually where the price difference is. Aftermarket can be fine; just know what you're buying."),
  O("Great, book it.",1,"Might be a fine deal, but compare the same parts and warranty."),
  O("The dealer must be better since they're more expensive.",0,"Not necessarily. Independent shops often do excellent work for less.")]}],
 end:"Compare the same parts and warranty, not just the total."},
{id:"exhausttick",title:"The ticking noise",topic:"Engine",steps:[
 {say:"That ticking when it's cold is an exhaust manifold leak. A broken stud or cracked manifold, common on these trucks. $900.",opts:[
  O("Can you show me where it's leaking? Does the tick fade as the engine warms up?",2,"A tick that fades as the metal expands is typical of a manifold leak. Ask them to show you the soot trail or the broken stud."),
  O("It's just noise, I'll ignore it forever.",0,"Exhaust leaks get louder, can trip the check engine light and can let fumes reach the cab."),
  O("Are you sure it's not the engine?",1,"Fair question. The fade-with-warm-up detail is the clue they should explain.")]}],
 end:"Describe when a noise happens. Ask them to show you the source."}];

const DIY=[
{id:"oil",title:"Check your oil",time:"5 min",lvl:"Easy",tools:"Paper towel",steps:[
 "Park on level ground. Turn the engine off and wait a few minutes so the oil drains back down.",
 "Open the hood. Find the dipstick: usually a yellow or orange loop handle.",
 "Pull it out, wipe it clean, push it all the way back in, then pull it out again.",
 "The oil should sit between the two marks or the crosshatched area. Below the low mark? Add the oil your manual specifies, a little at a time, through the cap on top of the engine.",
 "Look at the color: amber to brown is normal. Milky or foamy means coolant in the oil: get it checked."],tundra:"The oil cap on top of the engine often shows the viscosity to use. At your mileage, check the level every couple of fill-ups: older engines use some oil."},
{id:"coolant",title:"Check the coolant",time:"2 min",lvl:"Easy",tools:"None",steps:[
 "Only check with the engine cold. Never open the radiator cap on a hot engine.",
 "Find the plastic overflow (reservoir) tank near the radiator, marked FULL and LOW.",
 "The level should be between the marks. If it's low, top up the reservoir with the coolant type your manual specifies.",
 "If you keep having to add coolant, there's a leak somewhere. Look for drips or crusty residue around hoses and the water pump."],tundra:"Toyota uses pink long-life coolant. Don't mix in a generic green."},
{id:"pressure",title:"Check tire pressure",time:"10 min",lvl:"Easy",tools:"Tire gauge, air",steps:[
 "Check cold: before driving or after sitting a few hours.",
 "Find the right pressure on the sticker in the driver's door jamb. Not the number on the tire.",
 "Unscrew the valve cap, press the gauge on firmly, read it.",
 "Add air in short bursts and recheck. Don't forget the spare once in a while.",
 "Check monthly. Cold weather drops pressure about 1 psi for every 10°F (6°C)."],tundra:"Trucks often list different front and rear pressures, and sometimes a loaded pressure. Use the placard."},
{id:"tread",title:"Check tread and tire age",time:"5 min",lvl:"Easy",tools:"A coin or tread gauge",steps:[
 "Look at the wear bars: small raised bridges across the grooves. When the tread is flush with them, the tire is done.",
 "Measure: 2/32 inch (1.6 mm) is the legal minimum in most places; 4/32 (3 mm) is a smarter time to replace for rain and snow.",
 "Compare the inside and outside edges. Uneven wear means alignment or pressure problems.",
 "Find the DOT code on the sidewall. The last four digits are week and year made. Older than 6-10 years? Replace even with tread left."],tundra:""},
{id:"jump",title:"Jump-start",time:"10 min",lvl:"Easy",tools:"Jumper cables, a second vehicle",steps:[
 "Park the good vehicle close, both off, parking brakes on.",
 "Red clamp on the dead battery's + terminal. Other red clamp on the good battery's +.",
 "Black clamp on the good battery's −. Last black clamp on bare metal on the dead engine, away from the battery.",
 "Start the good vehicle and let it run a few minutes. Then try the dead one.",
 "Once it starts, remove clamps in reverse order. Drive at least 20-30 minutes. If it dies again, test the battery and alternator."],tundra:""},
{id:"spare",title:"Change a flat (truck)",time:"30 min",lvl:"Medium",tools:"Jack, jack handle, lug wrench (in the truck)",steps:[
 "Get fully off the road on firm, level ground. Hazards on, parking brake on, transmission in Park. Block the wheel diagonally opposite the flat.",
 "Truck spares hang under the bed. Use the jack handle pieces through the access hole at the rear to crank the spare down. Your manual shows the exact spot.",
 "Loosen the lug nuts half a turn while the tire is still on the ground.",
 "Jack at the lift point shown in the manual until the flat clears the ground. Never get under the truck on a jack.",
 "Remove the nuts and the flat, fit the spare, snug the nuts by hand in a star pattern.",
 "Lower it, then tighten the nuts firmly in a star pattern. Have the torque checked soon after."],tundra:"Stow the flat back under the bed with the hoist so it doesn't rattle around loose."},
{id:"wipers",title:"Replace wiper blades",time:"10 min",lvl:"Easy",tools:"New blades (check the sizes)",steps:[
 "Look up both sizes: driver and passenger are usually different.",
 "Lift the arm off the glass. Put a towel on the windshield in case the arm snaps back.",
 "Press the release tab and slide the old blade off the hook.",
 "Slide the new one on until it clicks. Lower the arm gently.",
 "Replace every 6-12 months, or when they streak or chatter."],tundra:""},
{id:"airf",title:"Replace the engine air filter",time:"10 min",lvl:"Easy",tools:"New filter",steps:[
 "Find the air box: the big plastic box with a duct running to the engine.",
 "Undo the clips (or screws) and lift the lid.",
 "Pull the old filter out and note which way it sat.",
 "Wipe out any leaves or dirt, drop in the new filter, close the lid evenly and snap the clips shut.",
 "Check it at oil changes; replace every 15,000-30,000 miles or sooner on dusty roads."],tundra:"On the Tundra the air box lid is held by clips. No tools needed."},
{id:"cabin",title:"Replace the cabin air filter",time:"10 min",lvl:"Easy",tools:"New filter",steps:[
 "Empty the glovebox.",
 "Release the glovebox stops so it swings down further (squeeze the sides or unhook the damper).",
 "Unclip the filter cover behind it and slide the old filter out. Note the airflow arrow.",
 "Slide in the new filter with the arrow pointing the same way. Refit the cover and glovebox.",
 "About yearly. A musty smell or weak airflow from the vents means it's overdue."],tundra:""},
{id:"brakefl",title:"Check brake fluid",time:"2 min",lvl:"Easy",tools:"None",steps:[
 "Find the brake fluid reservoir: usually on the driver's side, at the back of the engine bay, with MIN and MAX marks.",
 "The level should be between the marks. It drops slowly as pads wear; that's normal.",
 "A sudden drop or a puddle near a wheel means a leak. Get it checked before driving much.",
 "Look at the color: fresh is clear to light amber; dark brown fluid is old.",
 "Don't open it unless you need to: brake fluid absorbs moisture from the air."],tundra:""},
{id:"battery",title:"Clean battery terminals",time:"15 min",lvl:"Easy",tools:"Wrench, wire brush, baking soda and water, gloves",steps:[
 "Engine off. Wear gloves and eye protection.",
 "Remove the − (black) cable first, then the + (red).",
 "Scrub white or blue crust off with baking soda and water and a wire brush. Rinse lightly and dry.",
 "Reconnect + first, then −. Tighten so the clamps can't twist by hand.",
 "Corrosion that keeps coming back can mean an overcharging alternator or an old battery."],tundra:""},
{id:"belt",title:"Inspect the serpentine belt",time:"5 min",lvl:"Easy",tools:"Flashlight",steps:[
 "Engine off and cool.",
 "Find the long ribbed belt at the front of the engine winding around the pulleys.",
 "Look for cracks across the ribs, missing chunks, fraying edges or a shiny glazed surface.",
 "Squealing on startup or with the A/C on is another sign it's worn or slipping.",
 "A cracked belt is cheap to replace and leaves you stranded if it snaps: power steering and charging stop."],tundra:""},
{id:"transfl",title:"Know when not to DIY: transmission fluid",time:"",lvl:"Shop job",tools:"",steps:[
 "Many modern automatics, including your truck's, have no dipstick. The level is checked at a fill plug at a precise fluid temperature.",
 "Overfilling or underfilling an automatic can cause shifting problems or damage.",
 "Ask the shop: what fluid are you using, drain-and-fill or flush, and when was it last done?",
 "Signs it needs attention: slipping, harsh or delayed shifts, or fluid that smells burnt."],tundra:"The '07+ Tundra six-speed has no transmission dipstick. Leave it to the shop."}];

const TRUCK={match:/tundra/i,title:"Your Tundra",notes:[
 "2008 Tundras came with a 4.0 V6, a 4.7 V8 or a 5.7 V8. The badge on the doors or tailgate (like '5.7 i-FORCE') tells you which. Many answers below depend on it.",
 "The 4.7 V8 uses a timing belt; ask when it was last replaced. The 4.0 V6 and 5.7 V8 use timing chains.",
 "Known 5.7 issues: the secondary air injection system (limp mode with codes like P2440), water pump leaks, and exhaust manifold leaks (a tick when cold).",
 "Frame rust is the big inspection item on any older truck, especially where roads are salted.",
 "At 450,000 miles, check oil every couple of fill-ups, keep service records and use them to answer 'is it due?'"]};
