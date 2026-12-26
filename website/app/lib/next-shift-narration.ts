// Spoken words for /next-shift (ADR 0029). The first line belongs to the day shift, the last to both,
// and the ones between to the next shift. Say nothing here that lib/next-shift.ts cannot support.
// After changing a line, record it again: scripts/voiceover/README.md. A unit test compares the two.
type Clips = Record<string, string[]>;

export const narration: Record<string, Clips> = {
  hub: {
    intro: [
      "Look around almost any workplace, and you will see people repeating the same movement. We lift, scan, carry and check.",
      "This is the next shift. It is the same place, with robots doing the repeated part.",
      "Drag the line to compare the two, or open a task to see it up close.",
    ],
  },
  manufacturing: {
    intro: ["In a car factory, people stand around the car with hand tools. They lift the panels, and check the seams by eye.", "Robots already do a lot of this. About five million were at work in factories in 2025.", "Here are three jobs on the line, today and on the next shift."],
    weld: ["Three welders work close to the heat and sparks, behind their masks.", "Three robot arms place the welds, then the line moves on by one car.", "This is already normal in car factories.", "People program the robots, look after them, and improve the work."],
    load: ["All shift long, a worker lifts sheet metal from the rack and sets it in place. Imagine your back by the end of the day.", "A humanoid robot takes each panel and sets it down, in a space built for human reach.", "It is still early. One car plant tried this for eleven months.", "People keep the racks full, and step in when a part jams."],
    inspect: ["An inspector follows each seam with a torch, looking for a small fault.", "A camera on a robot arm looks at ten points on every door, and marks any that need a second look.", "This one is our own picture of the future.", "People judge the marked seams, and fix the cause."],
  },
  warehouse: {
    intro: ["In a warehouse, people walk the aisles with trolleys, and lift every box by hand.", "On the next shift, the shelves drive to the people. Amazon passed one million warehouse robots in 2025.", "Here are three jobs to compare."],
    pods: ["Workers push loaded trolleys around the aisles, again and again.", "Low robots slide under a shelf, lift it, and drive it to the person who is picking.", "Machines already do this every day.", "People pick the unusual items, and keep everything flowing."],
    pallet: ["A worker lifts, turns and stacks each box, one after another.", "A robot arm builds the stack, and a moving base takes the full pallet away.", "This is already in daily use.", "People set the stacking rules, and deal with damaged goods."],
    totes: ["A worker carries boxes from the rack to the conveyor, then walks back for the next one.", "A humanoid robot makes the same trip, with the same boxes.", "This is still early. At one site, robots have moved more than one hundred thousand boxes.", "People supervise the robots, and plan each shift."],
  },
  healthcare: {
    intro: ["In a hospital, trained staff spend part of the day filling vials, carrying boxes and mopping floors.", "Robots can take these errands. They do not take over the care.", "Here are three tasks that keep staff away from patients."],
    iv: ["A pharmacist fills every vial by hand, inside a clean cabinet.", "A robot arm fills each vial, and places it in the rack.", "This is still early, with only a few real examples.", "Pharmacists still review the order, and sign it off."],
    delivery: ["A nurse walks the medicine from the pharmacy to the ward, then walks back.", "A locked cabinet on wheels makes the trip, and stops at the ward desk.", "Some hospitals already use these every day.", "People give the medicine, and care for the patient."],
    uv: ["Between patients, a cleaner mops and wipes the whole room.", "Once the room is clean and empty, a robot circles the bed with ultraviolet light.", "Many hospitals already use robots like this.", "People clean first, and check that the room is empty."],
  },
  "service-counters": {
    intro: ["We have all stood in this queue. At the airport, the shop or the bill office, one person repeats the same steps for everyone.", "On the next shift, a robot sits behind the same counter.", "Here are three counters you probably know."],
    checkin: ["The agent checks your passport, types your details, weighs your bag and prints your pass.", "A seated robot does the same steps, and hands back your boarding pass.", "This is still early. A check-in robot was introduced in Dubai in 2023.", "People help families, late passengers, and anyone with a problem."],
    checkout: ["The cashier picks up every item, scans it, packs it and takes your payment.", "A robot arm scans and packs each item. You only tap your card.", "Parts of this have been tested, but we found no wide use. This is our picture of the future.", "People check ages, fix price errors, and help shoppers."],
    bills: ["The clerk reads your bill, finds your account, stamps the paper and gives you a receipt.", "A robot scans the bill, matches the payment, and hands back the receipt.", "It is early. A robot already handles payment mail at one site, but this front counter is our projection.", "People sort out disputes and payment plans."],
  },
  banking: {
    intro: ["At the bank, customers wait for a teller. Behind the counter, staff count notes, type forms and carry cash.", "On the next shift, machines take the cash and the paperwork first.", "Here are five jobs, from the front desk to the vault."],
    serve: ["You wait in line. The teller listens, types your request, and hands over the papers.", "A seated robot greets you, finds your account, and hands over the papers.", "It is early. One bank in Pakistan uses a robot to answer questions. Handing over papers is our projection.", "People give advice, and handle complaints and unusual cases."],
    cash: ["A clerk counts the notes, feeds the machine and packs the case, one bundle at a time.", "A robot arm lifts each bundle, feeds the counter, and packs the checked notes.", "This is our own picture of the future.", "People look into suspect notes, and anything that does not add up."],
    files: ["A clerk reads each page, and types the details into the system.", "Each page is scanned and read, and missing documents are flagged at once.", "Software already does this in banks. The robot arm is our illustration.", "People decide on the loan, and talk to the customer."],
    vault: ["A guard walks every case of cash to the vault.", "A humanoid robot carries each case to the vault, then comes back for the next one.", "We found no bank doing this yet. It is our picture of the future.", "People hold the access rights, and check the vault."],
    agents: ["An officer works through a paper list, check by check.", "Here, the robots are invisible. Software agents clear the checks, and send odd cases to a person.", "This is still at an early stage in banks.", "People handle the exceptions, and stay accountable."],
  },
  retail: {
    intro: ["In a shop, staff check the shelves, refill them by hand, and pick online orders one item at a time.", "On the next shift, the shop restocks itself around you.", "Here are three jobs to compare."],
    scan: ["An employee walks the aisle, and writes down every gap.", "A slim robot rolls past, looking for gaps, wrong prices and misplaced goods.", "Shops already use robots like this every day.", "People fix the problems it finds."],
    restock: ["An employee carries packs from the trolley to the shelf, until the shelf is full.", "A humanoid robot takes the packs, and fills the empty space.", "This is still a test. At one grocer, people guide every movement the robot makes.", "People serve customers, and handle fresh food."],
    orders: ["When you order online, an employee picks each item and packs your bag.", "A robot arm lifts the items with suction, and packs them into paper bags.", "This is already in daily use.", "People pack the fragile items, and choose substitutes."],
  },
  farming: {
    intro: ["On a farm, a farmer drives every pass, walks the rows with a sprayer, and picks the fruit by hand.", "On the next shift, the field is worked with an empty seat.", "Here are three jobs, from the soil to the harvest."],
    tractor: ["The farmer sits in this seat for the whole day, up and down the same field.", "A tractor with no cab pulls the discs, turns at the end, and starts again.", "This is early. Limited sales of a self-driving tractor began in 2023.", "People plan the season, and watch several machines."],
    spray: ["A worker walks the rows with a tank on their back.", "A drone follows the rows, and sprays from the air.", "Hundreds of thousands of farm drones are already in use.", "People choose the product, the dose, and the right weather."],
    harvest: ["A picker reaches for each tomato, and fills crate after crate.", "A robot arm on tracks finds the ripe ones, takes them gently, and fills the crate.", "A few growers are trying this now.", "People reach the hidden fruit, and care for the plants."],
  },
  construction: {
    intro: ["On a building site, an operator sits in the digger, a mason lifts every block, and an engineer walks around with a clipboard.", "On the next shift, the digger works, and the cab is empty.", "Here are three jobs to compare."],
    dig: ["The operator works two levers in the cab, again and again.", "The excavator digs, swings and dumps, with nobody inside.", "This is new. One company sent out its first empty cabs in August 2026.", "People set the plan, and control who enters the area."],
    blocks: ["A mason carries each block, and sets it by hand.", "A robot arm on tracks builds the wall, row by row.", "It is early. One machine like this has built a handful of homes.", "People set out the wall, and finish the corners and openings."],
    survey: ["An engineer walks the site, and writes down what is finished.", "A four-legged robot walks the same route, and scans what has been built.", "Some large sites already do this every day.", "People act on the delays and errors it shows."],
  },
  energy: {
    intro: ["On an energy site, crews carry solar panels by hand, walk the substation, and hang from ropes to check the blades.", "On the next shift, robots build the solar farm and watch the grid.", "Here are three jobs to compare."],
    panels: ["Two people carry each panel from the trailer, and set it on the rack.", "A robot arm lifts each panel, and sets it at the right tilt.", "It is early, but one robot has already finished a large project in California.", "People fix the clamps, wire the rows, and test them."],
    substation: ["A technician walks the round, and points a heat meter at each part.", "A robot dog reads the gauges and looks for hot spots, while the power stays on.", "Energy companies already use robots like this.", "People decide on the repairs, and carry them out."],
    blades: ["A technician hangs on ropes, beside the blade.", "The rotor stops, and a drone photographs each blade from end to end.", "This is already in daily use.", "People study the damage, and climb up to repair it."],
  },
};

export type Speaker = "day" | "next" | "both";
export const speaker = (index: number, count: number): Speaker => (index === 0 ? "day" : index === count - 1 ? "both" : "next");
