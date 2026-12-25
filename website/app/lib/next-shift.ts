// Content for /next-shift (ADR 0028). Every sourced claim was checked against its source on
// 2026-12-25; docs/next-shift-sources.md records what each page says. Re-check before editing one.
export type Readiness = "daily" | "early" | "projection";
export type Source = { label: string; href: string };
export type Task = {
  /** Matches the key of the same task in engine/scenes-*.js. */
  key: string;
  title: string;
  readiness: Readiness;
  /** How people do it by hand. */
  today: string;
  /** How a machine could do it. */
  next: string;
  /** What is really happening now. */
  evidence: string;
  sources: Source[];
  /** What stays with people. */
  people: string;
};
export type Industry = { slug: string; name: string; headline: string; today: string; intro: string; sources: Source[]; tasks: Task[] };

export const readinessLabels: Record<Readiness, string> = { daily: "In daily use", early: "Early sites", projection: "Our projection" };
export const readinessMeaning: Record<Readiness, string> = {
  daily: "Machines already do this work at commercial scale.",
  early: "A few real deployments or pilots exist.",
  projection: "We found no public deployment, or none in wide use, so the scene is our own picture of the future.",
};

const ifrService = { label: "IFR, Sept 2026", href: "https://ifr.org/ifr-press-releases/news/global-sales-of-professional-service-robots-surge-24-percent" };
const ifrIndustrial = { label: "IFR World Robotics 2026", href: "https://ifr.org/img/worldrobotics/Executive_Summary_WR_2026_-_Industrial_Robots.pdf" };
const ocado = { label: "Ocado Group, July 2026", href: "https://www.ocadogroup.com/newsroom/stories/the-technology-re-imagining-online-grocery" };
const deere = { label: "The Western Producer, 2024", href: "https://www.producer.com/crops/deere-reaches-for-fully-autonomous-fleet-by-2030/" };
const bedrock = { label: "Construction Dive, Aug 2026", href: "https://www.constructiondive.com/news/bedrock-robotics-fully-autonomous-excavators-jobsites/828267/" };

export const industries: Industry[] = [
  {
    slug: "manufacturing", name: "Manufacturing",
    headline: "The car body line already runs on arms",
    today: "People stand around the car with hand tools, lift the panels and check the seams by eye.",
    intro: "About 5.08 million industrial robots were at work in 2025, up 9% in a year. Factories installed a record 603,000 new ones that year.",
    sources: [ifrIndustrial],
    tasks: [
      { key: "weld", title: "Weld the car body", readiness: "daily", today: "Three welders work close to the heat and sparks, wearing masks.", next: "Three arms place spot welds around the shell, then the line moves on by one car.", evidence: "Welding car bodies is long-established work for robot arms. The IFR counts 5.08 million industrial robots in factories worldwide, across all tasks.", sources: [ifrIndustrial], people: "Program, maintain and improve the cell." },
      { key: "load", title: "Load metal parts", readiness: "early", today: "A worker lifts sheet metal from the rack to the fixture, all shift long.", next: "A humanoid takes a panel from the rack and sets it in the fixture, a job built around human reach.", evidence: "In an 11-month project at BMW Spartanburg, humanoids loaded more than 90,000 parts and contributed to over 30,000 cars, according to their maker.", sources: [{ label: "Figure, Nov 2025", href: "https://www.figure.ai/news/production-at-bmw" }], people: "Supply the racks and step in when a part jams." },
      { key: "inspect", title: "Check every seam", readiness: "projection", today: "An inspector looks along each seam with a torch.", next: "A camera arm looks at ten points on each door and marks the ones that need a second look.", evidence: "Checking every part, not a sample, is our projection. We did not find a public adoption figure.", sources: [], people: "Judge the flagged seams and fix the cause." },
    ],
  },
  {
    slug: "warehouse", name: "Warehouse",
    headline: "Shelves drive to people, not the reverse",
    today: "People walk the aisles pushing trolleys, and lift every carton and tote by hand.",
    intro: "Amazon passed one million warehouse robots in 2025, and may soon have as many robots as people in its warehouses.",
    sources: [{ label: "TechCrunch, July 2025", href: "https://techcrunch.com/2025/07/01/amazon-deploys-its-one-millionth-robot-releases-generative-ai-model" }],
    tasks: [
      { key: "pods", title: "Move shelves", readiness: "daily", today: "Workers push loaded trolleys around the aisles.", next: "Low robots slide under a shelf, lift it and drive it to the picking point.", evidence: "Transport and logistics led professional service robot sales in 2025, with about 117,500 units.", sources: [ifrService], people: "Pick unusual items and manage the flow." },
      { key: "pallet", title: "Stack pallets", readiness: "daily", today: "A worker lifts, turns and stacks each carton.", next: "An arm lifts cartons off the belt and builds a stable stack. A mobile base takes the full pallet away.", evidence: "Walmart chose high-speed robots that build store-ready pallets for 25 of its regional distribution centres.", sources: [{ label: "Modern Materials Handling", href: "https://www.mmh.com/article/walmart_to_deploy_automation_from_symbotic_across_25_dcs/Symbotic" }], people: "Set stacking rules and handle damaged goods." },
      { key: "totes", title: "Carry totes", readiness: "early", today: "A worker carries totes from the rack to the conveyor.", next: "A humanoid lifts totes from a rack and puts them on the conveyor.", evidence: "The Digit humanoid has moved more than 100,000 totes at a GXO site in Georgia, with two more US sites due from early 2027.", sources: [{ label: "DC Velocity, Oct 2026", href: "https://www.dcvelocity.com/material-handling/robotics/gxo-to-expand-use-of-humanoid-robots-from-agility" }], people: "Supervise the robots and plan each shift." },
    ],
  },
  {
    slug: "healthcare", name: "Healthcare",
    headline: "Robots take the errands, not the care",
    today: "Trained staff spend part of the day filling vials, carrying boxes and mopping floors.",
    intro: "Hospitals are starting with the trips that keep staff away from patients. One medical assistant in Indiana used to walk to the lab 10 to 15 times a day.",
    sources: [{ label: "PYMNTS, Oct 2026", href: "https://www.pymnts.com/healthcare/2026/robots-give-hospitals-more-capacity-without-adding-beds/" }],
    tasks: [
      { key: "iv", title: "Prepare IV medicines", readiness: "early", today: "A pharmacist fills each vial by hand in the clean cabinet.", next: "Inside a clean cabinet, an arm fills each vial and sets it in the output rack.", evidence: "Ballad Health in the US added three IV compounding robots at its central pharmacy in 2025.", sources: [{ label: "Ballad Health, Oct 2025", href: "https://www.balladhealth.org/news/robotic-pharmacy-technology" }], people: "Pharmacists review the order and sign it off." },
      { key: "delivery", title: "Deliver medicines and samples", readiness: "daily", today: "A nurse walks the box from the pharmacy to the ward desk.", next: "A locked cabinet on wheels collects from the pharmacy and stops at the ward desk.", evidence: "HCA Florida JFK Hospital put two delivery robots to work in 2026, carrying samples, medicines and equipment.", sources: [{ label: "Relay Robotics press release, Sept 2026", href: "https://www.webull.com/news/15667210765157376" }], people: "Give the medicine and care for the patient." },
      { key: "uv", title: "Disinfect empty rooms", readiness: "daily", today: "A cleaner mops and wipes the room between patients.", next: "A robot circles the bed with ultraviolet lamps after the room has been cleaned and emptied.", evidence: "One maker, Xenex, said in 2022 that more than 1,000 healthcare facilities used its robots.", sources: [{ label: "CleanLink, Oct 2022", href: "https://www.cleanlink.com/news/article/Hospitals-Set-Disinfection-Records-with-UV-Technology---29049" }], people: "Clean first, then check the room is empty." },
    ],
  },
  {
    slug: "service-counters", name: "Service counters",
    headline: "The same counter, with a robot behind it",
    today: "At the airport, the shop and the bill office, people queue for a person who repeats the same steps for everyone.",
    intro: "In a four-month pilot that began in March 2026, a humanoid called José greeted passengers and answered questions at San José airport. Other counters repeat the same few steps all day.",
    sources: [{ label: "San José airport, Mar 2026", href: "https://www.flysanjose.com/news-release/intbot" }],
    tasks: [
      { key: "checkin", title: "Airport check-in", readiness: "early", today: "The agent checks the passport, types the details, weighs the bag and prints the pass.", next: "A seated humanoid checks the passport, weighs the bag and returns the boarding pass.", evidence: "In 2023 Emirates introduced a check-in robot, Sara, at its city check-in store in Dubai. New robots that also carry bags are due in early 2027.", sources: [{ label: "APEX, May 2023", href: "https://apex.aero/articles/emirates-robot/" }, { label: "Gulf News, Sept 2026", href: "https://gulfnews.com/business/aviation/emirates-to-launch-robots-that-check-in-passengers-and-carry-bags-in-2027-1.500683922" }], people: "Help families, late passengers and anyone with a problem." },
      { key: "checkout", title: "Supermarket checkout", readiness: "projection", today: "The cashier picks up every item, scans it, packs it and takes the payment.", next: "An arm picks each item, scans it and packs the bag. The customer only taps a card.", evidence: "In 2016 Panasonic and Lawson tested a checkout in Osaka that totals the basket and bags the shopping. Shoppers still scanned each item at first. We found no wide use since.", sources: [{ label: "Fortune, 2016", href: "https://fortune.com/2016/12/13/panasonic-robotic-checkout-groceries/" }], people: "Check ages, fix price errors and help shoppers." },
      { key: "bills", title: "Bills and receipts", readiness: "early", today: "The clerk reads the bill, looks up the account, stamps the paper and gives a receipt.", next: "A humanoid places the bill under a scanner, matches the payment and hands back the receipt.", evidence: "In 2025 J.P. Morgan put a mail robot to work at one of its sites that process paper payments. The front counter is our projection.", sources: [{ label: "J.P. Morgan", href: "https://www.jpmorgan.com/payments/newsroom/ai-robotics-lockbox-processing" }], people: "Deal with disputes and payment plans." },
    ],
  },
  {
    slug: "banking", name: "Banking",
    headline: "Cash and paperwork go to machines first",
    today: "Customers queue for a teller. Behind the counter, staff count notes, type forms, carry cash and tick off checks by hand.",
    intro: "Citi said in 2024 that about 54% of banking jobs have a high potential to be automated. Potential is not the same as jobs lost.",
    sources: [{ label: "InvestmentNews, June 2024", href: "https://www.investmentnews.com/industry-news/the-ai-jobs-threat-is-biggest-for-banking-says-citi/254657" }],
    tasks: [
      { key: "serve", title: "Serve customers", readiness: "early", today: "Customers wait in line. The teller listens, types the request and hands over the papers.", next: "A seated humanoid greets the customer, finds the account and hands over the papers.", evidence: "Allied Bank in Pakistan put a humanoid in two digital lounges in Lahore in 2026 to answer questions and direct customers. Handing over papers is our projection.", sources: [{ label: "Dawn, Mar 2026", href: "https://www.dawn.com/news/1977860" }], people: "Give advice, and handle complaints and unusual cases." },
      { key: "cash", title: "Count and pack cash", readiness: "projection", today: "A clerk counts bundles, feeds the machine and packs the cassette, one bundle at a time.", next: "An arm lifts note bundles, feeds the counter and packs the checked bundles into a cassette.", evidence: "We found no public count of banks using an arm for this. It is our picture of a cash centre in the future.", sources: [], people: "Investigate suspect notes and differences." },
      { key: "files", title: "Read loan files", readiness: "daily", today: "A clerk reads each page and types the details into the system.", next: "Each page is lifted, scanned and read. Missing documents are flagged at once.", evidence: "Software already handles data entry, document review and customer onboarding in banks. The arm feeding the scanner is our illustration.", sources: [{ label: "IBM", href: "https://www.ibm.com/think/topics/banking-automation" }], people: "Decide on the loan and talk to the customer." },
      { key: "vault", title: "Carry cassettes to the vault", readiness: "projection", today: "A guard walks every cassette to the vault.", next: "A humanoid walks full cassettes from the cash desk to the vault and comes back for the next.", evidence: "We found no bank doing this. Humanoids do similar carrying in warehouses today.", sources: [], people: "Hold the access rights and audit the vault." },
      { key: "agents", title: "Run compliance checks", readiness: "early", today: "An officer goes through a paper list and filing cabinets, check by check.", next: "The wall shows the invisible robots: agents that clear identity, payment and sanctions checks and pass odd cases to a person.", evidence: "KPMG reports that AI agents in sanctions screening remove 80 to 90% of false alerts, based on its 2026 research with US banking leaders.", sources: [{ label: "KPMG, 2026", href: "https://kpmg.com/us/en/articles/2026/scaling-agentic-ai-in-financial-compliance.html" }], people: "Handle exceptions, disputes and accountability." },
    ],
  },
  {
    slug: "retail", name: "Retail",
    headline: "The shop restocks itself around the shopper",
    today: "Staff check shelves with a clipboard, refill them by hand and pick online orders one item at a time.",
    intro: "At its most advanced site, in Luton, Ocado says robots pick about half of the total order volume.",
    sources: [ocado],
    tasks: [
      { key: "scan", title: "Scan the shelves", readiness: "daily", today: "An employee walks the aisle and writes down the gaps.", next: "A slim robot rolls past and checks for gaps, wrong prices and misplaced goods.", evidence: "Simbe says it has more than 3,000 autonomous store-scanning units under contract.", sources: [{ label: "The Shelby Report, Sept 2026", href: "https://theshelbyreport.com/2026/09/21/simbe-surpasses-3000-units-in-shelf-intelligence-fleet/" }], people: "Fix the problems it finds." },
      { key: "restock", title: "Refill the shelves", readiness: "early", today: "An employee carries packs from the trolley to the shelf.", next: "A humanoid takes packs from a trolley and fills the empty space.", evidence: "Danish grocer Føtex is testing humanoid restocking, with human operators still guiding every movement. The goal is independent night work by early 2027.", sources: [{ label: "Euronews, Oct 2026", href: "https://www.euronews.com/2026/10/11/denmark-tests-humanoid-robots-in-supermarkets-to-help-to-ease-staff-workload-at-night" }], people: "Serve customers and handle fresh food." },
      { key: "orders", title: "Pick online orders", readiness: "daily", today: "An employee picks each item from the totes into bags.", next: "A suction arm takes items from two totes and packs them into paper bags.", evidence: "Ocado reports more than 350 million robotic picks so far, across 14 centres.", sources: [ocado], people: "Pack fragile items and choose substitutes." },
    ],
  },
  {
    slug: "farming", name: "Farming",
    headline: "A field that is worked with an empty seat",
    today: "A farmer drives every pass, walks the rows with a sprayer and picks the fruit by hand.",
    intro: "John Deere is working toward a fully autonomous system for corn and soybeans by 2030, from tillage and planting through to harvest.",
    sources: [deere],
    tasks: [
      { key: "tractor", title: "Till the soil", readiness: "early", today: "The farmer sits in the seat for the whole day.", next: "A cabless tractor pulls discs along the field, turns at the end and starts the next pass.", evidence: "Deere began limited commercial sales of its autonomous tillage tractor in 2023.", sources: [deere], people: "Plan the season and watch several machines." },
      { key: "spray", title: "Spray from the air", readiness: "daily", today: "A worker walks the rows with a tank on their back.", next: "A drone follows the rows and sprays only where it flies.", evidence: "DJI says more than 600,000 of its farm drones were in use by the end of 2025.", sources: [{ label: "DJI Agriculture, Apr 2026", href: "https://www.dji.com/media-center/announcements/dji-global-adoption-51mt-saves-410mts-farmers" }], people: "Choose the product, dose and weather window." },
      { key: "harvest", title: "Pick ripe fruit", readiness: "early", today: "A picker reaches for each tomato and fills a crate.", next: "An arm on tracks finds the ripe tomatoes, takes them gently and fills a crate.", evidence: "One maker’s tomato robot has worked at a Dutch grower since September 2025. Another finished summer 2026 pilots at two growers in the Netherlands and Belgium.", sources: [{ label: "Robotics & Automation News, June 2026", href: "https://roboticsandautomationnews.com/2026/06/05/eternal-ag-scales-fully-autonomous-harvesting-robots-with-first-customer-van-noord-growers/102303/" }, { label: "HortiDaily, 2026", href: "https://www.hortidaily.com/article/9903345/year-overview-greenhouse-robots/" }], people: "Reach hidden fruit and care for the plants." },
    ],
  },
  {
    slug: "construction", name: "Construction",
    headline: "The digger works and the cab is empty",
    today: "An operator sits in the digger, a mason lifts every block and an engineer walks the site with a clipboard.",
    intro: "In August 2026, Bedrock Robotics put excavators with nobody in the cab to work on active infrastructure projects in Texas and Nevada.",
    sources: [{ label: "Bedrock Robotics release, Aug 2026", href: "https://www.financialcontent.com/article/gnwcq-2026-8-17-bedrock-robotics-launches-first-fully-autonomous-excavator-deployments-on-critical-us-infrastructure-projects" }],
    tasks: [
      { key: "dig", title: "Dig and load earth", readiness: "early", today: "The operator works two levers from the cab.", next: "The excavator digs, swings and dumps in a steady cycle with nobody inside.", evidence: "Bedrock Robotics began its first excavator deployments with an empty cab in August 2026, after a year of supervised testing.", sources: [bedrock], people: "Set the plan and control who enters the zone." },
      { key: "blocks", title: "Lay blocks", readiness: "early", today: "A mason carries and sets each block by hand.", next: "An arm on tracks picks blocks from a pallet and builds the wall course by course.", evidence: "FBR’s Hadrian X is rated at up to 360 blocks an hour, and has built a handful of homes in Perth and Florida.", sources: [{ label: "Domain, Feb 2026", href: "https://domain.com.au/news/meet-hadrian-the-bricklaying-robot-that-can-build-a-house-in-a-day-1478063" }], people: "Set out the wall and finish corners and openings." },
      { key: "survey", title: "Scan site progress", readiness: "daily", today: "An engineer walks the site and writes down what is finished.", next: "A four-legged robot walks the same route and scans what has been built.", evidence: "Turner Construction uses robot dogs to record progress every day on large data centre projects, according to their maker.", sources: [{ label: "Boston Dynamics", href: "https://bostondynamics.com/case-studies/turner-construction-uses-ground-robots-to-cut-inspection-time-by-over-95-percent/" }], people: "Act on delays and errors the scan shows." },
    ],
  },
  {
    slug: "energy", name: "Energy",
    headline: "Robots build solar farms and watch the grid",
    today: "Crews carry panels by hand, walk the substation and hang from ropes to check the blades.",
    intro: "In March 2026 the solar robot Maximo finished installing 100 megawatts of panels at one project in California.",
    sources: [{ label: "Solar Power World, Mar 2026", href: "https://www.solarpowerworldonline.com/2026/03/robots-install-100-mw-of-solar-panels-on-1-gw-aes-project/" }],
    tasks: [
      { key: "panels", title: "Install solar panels", readiness: "early", today: "Two people carry each panel from the trailer and set it on the rack.", next: "A tracked arm lifts each panel from the trailer and sets it on the rack at the right tilt.", evidence: "Crews working with Maximo fitted up to 24 panels an hour per person, nearly double the usual rate in the region, according to AES.", sources: [{ label: "Robotics 24/7, Mar 2026", href: "https://www.robotics247.com/article/maximo-completes-100-megawatt-robotic-solar-installation" }], people: "Fix the clamps, wire the rows and test them." },
      { key: "substation", title: "Inspect the substation", readiness: "daily", today: "A technician walks the round and points a heat meter at each part.", next: "A robot dog reads gauges and looks for hot spots while the equipment stays live.", evidence: "National Grid and Consumers Energy use robot dogs for this, according to their maker.", sources: [{ label: "Boston Dynamics", href: "https://bostondynamics.com/blog/how-spot-helps-the-energy-and-natural-resources-sector/" }], people: "Decide on repairs and carry them out." },
      { key: "blades", title: "Check turbine blades", readiness: "daily", today: "A technician hangs on ropes beside the blade.", next: "With the rotor stopped, a drone photographs each blade from tip to root.", evidence: "SkySpecs says an autonomous blade inspection takes about 15 minutes per turbine.", sources: [{ label: "SkySpecs", href: "https://skyspecs.com/inspections/" }], people: "Review the damage and climb to repair it." },
    ],
  },
];

/** The engine keeps the original scene names. */
export const sceneId = (slug: string) => (slug === "service-counters" ? "counters" : slug);
export const industryPath = (slug: string) => `/next-shift/${slug}`;
/** Stills of the same view: one per shift for the divider, one combined for link previews. */
export const posterPath = (slug: string, side: "day" | "next" | "both") => `/next-shift/posters/${slug}-${side}.jpg`;
export const findIndustry = (slug: string | undefined) => industries.find((industry) => industry.slug === slug);
export const allTasks = industries.flatMap((industry) => industry.tasks.map((task) => ({ ...task, industry })));
export const tasksByReadiness = (readiness: Readiness) => allTasks.filter((task) => task.readiness === readiness);
