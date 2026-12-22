export type Region =
  | "CONUS East"
  | "CONUS Central"
  | "CONUS West"
  | "OCONUS Europe"
  | "OCONUS Pacific & Alaska";

export type StationSeed = {
  slug: string;
  name: string;
  aliases: string[];
  locationLabel: string;
  state: string;
  country: string;
  region: Region;
  conus: boolean;
  majorUnits: string[];
  schoolDistricts: string[];
  schoolSnapshot: string;
  housingNotes: string;
  medicalNotes: string;
  officialUrl: string;
  featured: boolean;
};

export const REGIONS: Array<"All" | Region> = [
  "All",
  "CONUS East",
  "CONUS Central",
  "CONUS West",
  "OCONUS Europe",
  "OCONUS Pacific & Alaska",
];

export const STATIONS: StationSeed[] = [
  {
    slug: "fort-bragg",
    name: "Fort Bragg",
    aliases: ["Fort Liberty", "Liberty", "Bragg"],
    locationLabel: "Fayetteville, North Carolina",
    state: "North Carolina",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "XVIII Airborne Corps",
      "82nd Airborne Division",
      "U.S. Army Special Operations Command",
    ],
    schoolDistricts: [
      "Cumberland County Schools",
      "Harnett County Schools",
      "Moore County Schools",
    ],
    schoolSnapshot:
      "On-post high schoolers in Cumberland County are zoned to E.E. Smith High School unless they use the district’s Fort Bragg high school election process. Nearby families also use Harnett and Moore County schools.",
    housingNotes:
      "On-post family housing is privatized. Off-post options concentrate in Fayetteville, Spring Lake, and surrounding Cumberland, Harnett, and Moore County communities.",
    medicalNotes:
      "Womack Army Medical Center provides inpatient and specialty care on post. EFMP enrollment and medical screening are coordinated through Womack.",
    officialUrl: "https://home.army.mil/bragg/",
    featured: true,
  },
  {
    slug: "fort-campbell",
    name: "Fort Campbell",
    aliases: ["Campbell"],
    locationLabel: "Kentucky–Tennessee border",
    state: "Kentucky / Tennessee",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "101st Airborne Division (Air Assault)",
      "160th Special Operations Aviation Regiment",
    ],
    schoolDistricts: [
      "Fort Campbell Schools (DoDEA)",
      "Clarksville-Montgomery County School System",
      "Christian County Public Schools",
    ],
    schoolSnapshot:
      "DoDEA schools on post serve eligible families in government quarters. Off-post Tennessee families typically use Clarksville-Montgomery County schools; Kentucky families use Christian County schools.",
    housingNotes:
      "The installation straddles Kentucky and Tennessee. On-post family housing is privatized through Campbell Crossing. Most families live off post in Clarksville, Oak Grove, or Hopkinsville.",
    medicalNotes:
      "Blanchfield Army Community Hospital serves Fort Campbell. EFMP medical enrollment is handled at Blanchfield; family support is through Army Community Service.",
    officialUrl: "https://home.army.mil/campbell/",
    featured: true,
  },
  {
    slug: "fort-hood",
    name: "Fort Hood",
    aliases: ["Fort Cavazos", "Cavazos", "Hood"],
    locationLabel: "Killeen, Texas",
    state: "Texas",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: ["III Armored Corps", "1st Cavalry Division", "1st Armored Division"],
    schoolDistricts: ["Killeen Independent School District", "Copperas Cove ISD"],
    schoolSnapshot:
      "Killeen ISD operates campuses on Fort Hood and serves Killeen, Harker Heights, and Nolanville. Copperas Cove ISD serves families living in Copperas Cove.",
    housingNotes:
      "On-post family housing is privatized. Off-post communities include Killeen, Harker Heights, Copperas Cove, Belton, and Temple.",
    medicalNotes:
      "Carl R. Darnall Army Medical Center provides primary, specialty, emergency, and inpatient care for the Fort Hood community, including EFMP medical services.",
    officialUrl: "https://home.army.mil/hood/",
    featured: true,
  },
  {
    slug: "joint-base-lewis-mcchord",
    name: "Joint Base Lewis-McChord",
    aliases: ["JBLM", "Fort Lewis", "McChord"],
    locationLabel: "Lakewood / Tacoma, Washington",
    state: "Washington",
    country: "United States",
    region: "CONUS West",
    conus: true,
    majorUnits: ["I Corps", "7th Infantry Division", "62nd Airlift Wing"],
    schoolDistricts: [
      "Clover Park School District",
      "Steilacoom Historical School District",
      "Yelm Community Schools",
    ],
    schoolSnapshot:
      "Clover Park School District operates elementary schools on JBLM and serves Lakewood. Steilacoom Historical and Yelm districts serve nearby off-post communities.",
    housingNotes:
      "On-post family housing is privatized. Off-post living is common in Lakewood, DuPont, Steilacoom, Yelm, Tacoma, and Olympia.",
    medicalNotes:
      "Madigan Army Medical Center is the joint-base medical center. EFMP screening and specialty referrals are coordinated through Madigan.",
    officialUrl: "https://home.army.mil/lewis-mcchord/",
    featured: true,
  },
  {
    slug: "fort-carson",
    name: "Fort Carson",
    aliases: ["Carson"],
    locationLabel: "Colorado Springs, Colorado",
    state: "Colorado",
    country: "United States",
    region: "CONUS West",
    conus: true,
    majorUnits: ["4th Infantry Division", "10th Special Forces Group (Airborne)"],
    schoolDistricts: [
      "Fountain-Fort Carson School District 8",
      "Widefield School District 3",
      "Colorado Springs School District 11",
    ],
    schoolSnapshot:
      "Fountain-Fort Carson School District 8 operates elementary and middle schools on post. Widefield District 3 and other Colorado Springs-area districts serve nearby neighborhoods.",
    housingNotes:
      "On-post family housing is privatized. Off-post families commonly live in Fountain, Security-Widefield, and Colorado Springs.",
    medicalNotes:
      "Evans Army Community Hospital provides inpatient and outpatient care on Fort Carson, including EFMP medical support.",
    officialUrl: "https://home.army.mil/carson/",
    featured: true,
  },
  {
    slug: "fort-stewart",
    name: "Fort Stewart",
    aliases: ["Stewart", "Hunter Army Airfield"],
    locationLabel: "Hinesville, Georgia",
    state: "Georgia",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: ["3rd Infantry Division"],
    schoolDistricts: [
      "Liberty County School System",
      "Bryan County Schools",
      "Long County Schools",
    ],
    schoolSnapshot:
      "Most Fort Stewart families use Liberty County schools in Hinesville. Hunter Army Airfield families often use Savannah-Chatham or Bryan County schools.",
    housingNotes:
      "On-post family housing is privatized. Off-post communities include Hinesville, Richmond Hill, and Savannah for Hunter Army Airfield.",
    medicalNotes:
      "Winn Army Community Hospital on Fort Stewart provides emergency and routine care, with additional clinics supporting Hunter Army Airfield.",
    officialUrl: "https://home.army.mil/stewart/",
    featured: true,
  },
  {
    slug: "fort-drum",
    name: "Fort Drum",
    aliases: ["Drum"],
    locationLabel: "Watertown, New York",
    state: "New York",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: ["10th Mountain Division (Light Infantry)"],
    schoolDistricts: [
      "Carthage Central School District",
      "Indian River Central School District",
    ],
    schoolSnapshot:
      "There are no school districts on Fort Drum. On-post students attend Carthage Central or Indian River Central depending on housing area.",
    housingNotes:
      "On-post family housing is privatized. Off-post families live in Watertown, Carthage, Evans Mills, and nearby North Country towns. Winters are long and snowy.",
    medicalNotes:
      "Guthrie Army Health Clinic provides outpatient care on post. Inpatient and specialty care is referred to civilian hospitals in the Watertown area.",
    officialUrl: "https://home.army.mil/drum/",
    featured: false,
  },
  {
    slug: "fort-benning",
    name: "Fort Benning",
    aliases: ["Fort Moore", "Moore", "Benning"],
    locationLabel: "Columbus, Georgia",
    state: "Georgia",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "Maneuver Center of Excellence",
      "U.S. Army Infantry School",
      "U.S. Army Armor School",
    ],
    schoolDistricts: [
      "Muscogee County School District",
      "Chattahoochee County Schools",
      "Russell County Schools (Alabama)",
    ],
    schoolSnapshot:
      "Columbus families typically use Muscogee County schools. Portions of the installation extend into Chattahoochee County, Georgia, and Russell County, Alabama.",
    housingNotes:
      "On-post family housing is privatized. Most off-post families live in Columbus, Georgia, with some in Phenix City and Smiths Station, Alabama.",
    medicalNotes:
      "Martin Army Community Hospital provides care for the Fort Benning community and supports EFMP medical screening.",
    officialUrl: "https://home.army.mil/benning/",
    featured: false,
  },
  {
    slug: "fort-riley",
    name: "Fort Riley",
    aliases: ["Riley"],
    locationLabel: "Junction City, Kansas",
    state: "Kansas",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: ["1st Infantry Division"],
    schoolDistricts: [
      "Geary County Schools USD 475",
      "Junction City / Fort Riley schools",
    ],
    schoolSnapshot:
      "Geary County USD 475 serves Junction City, Fort Riley, Milford, and Grandview Plaza, including elementary and middle schools on post.",
    housingNotes:
      "On-post family housing is privatized. Off-post families commonly live in Junction City, Manhattan, and nearby Flint Hills communities.",
    medicalNotes:
      "Irwin Army Community Hospital provides inpatient and outpatient care for Fort Riley, including EFMP medical services.",
    officialUrl: "https://home.army.mil/riley/",
    featured: false,
  },
  {
    slug: "fort-bliss",
    name: "Fort Bliss",
    aliases: ["Bliss"],
    locationLabel: "El Paso, Texas",
    state: "Texas",
    country: "United States",
    region: "CONUS West",
    conus: true,
    majorUnits: ["1st Armored Division"],
    schoolDistricts: [
      "El Paso Independent School District",
      "Socorro Independent School District",
      "Ysleta Independent School District",
    ],
    schoolSnapshot:
      "El Paso ISD operates schools on Fort Bliss. Families living off post may also be zoned to Socorro ISD or Ysleta ISD depending on address.",
    housingNotes:
      "On-post family housing is privatized. Off-post living is widespread across El Paso, including the east and northeast sides near post.",
    medicalNotes:
      "William Beaumont Army Medical Center provides inpatient and specialty care for Fort Bliss and supports EFMP medical enrollment.",
    officialUrl: "https://home.army.mil/bliss/",
    featured: false,
  },
  {
    slug: "fort-sill",
    name: "Fort Sill",
    aliases: ["Sill"],
    locationLabel: "Lawton, Oklahoma",
    state: "Oklahoma",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: [
      "Fires Center of Excellence",
      "U.S. Army Field Artillery School",
      "U.S. Army Air Defense Artillery School",
    ],
    schoolDistricts: ["Lawton Public Schools"],
    schoolSnapshot:
      "Fort Sill sits in Lawton Public Schools. On-post elementary students attend Freedom Elementary; middle and high school students attend Central Middle and Lawton High.",
    housingNotes:
      "On-post family housing is privatized. Most off-post families live in Lawton and nearby Cache or Elgin.",
    medicalNotes:
      "Reynolds Army Health Clinic provides outpatient care. Inpatient care is referred to local hospitals in Lawton.",
    officialUrl: "https://home.army.mil/sill/",
    featured: false,
  },
  {
    slug: "fort-knox",
    name: "Fort Knox",
    aliases: ["Knox"],
    locationLabel: "Fort Knox, Kentucky",
    state: "Kentucky",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "U.S. Army Human Resources Command",
      "U.S. Army Cadet Command",
      "V Corps",
    ],
    schoolDistricts: [
      "Fort Knox Community Schools (DoDEA)",
      "Hardin County Schools",
      "Meade County Schools",
    ],
    schoolSnapshot:
      "DoDEA Fort Knox Community Schools serve eligible on-post students PK–12. Off-post families commonly use Hardin County, Meade County, or Elizabethtown Independent schools.",
    housingNotes:
      "On-post family housing is privatized. Off-post communities include Radcliff, Elizabethtown, Vine Grove, and Muldraugh.",
    medicalNotes:
      "Ireland Army Health Clinic provides outpatient care. Inpatient and specialty care is referred to hospitals in Elizabethtown and Louisville.",
    officialUrl: "https://home.army.mil/knox/",
    featured: false,
  },
  {
    slug: "fort-gordon",
    name: "Fort Gordon",
    aliases: ["Fort Eisenhower", "Eisenhower", "Gordon"],
    locationLabel: "Augusta, Georgia",
    state: "Georgia",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "U.S. Army Cyber Center of Excellence",
      "U.S. Army Cyber Command",
    ],
    schoolDistricts: [
      "Richmond County School System",
      "Columbia County School District",
    ],
    schoolSnapshot:
      "On-post families are typically served by Richmond County schools. Many off-post families live in Columbia County, which has a large military-connected enrollment.",
    housingNotes:
      "On-post family housing is privatized. Off-post families commonly live in Augusta, Evans, Martinez, and Grovetown.",
    medicalNotes:
      "Dwight D. Eisenhower Army Medical Center provides inpatient and specialty care and supports school health screenings and EFMP services.",
    officialUrl: "https://home.army.mil/gordon/",
    featured: false,
  },
  {
    slug: "fort-rucker",
    name: "Fort Rucker",
    aliases: ["Fort Novosel", "Novosel", "Rucker"],
    locationLabel: "Dale County, Alabama",
    state: "Alabama",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: ["U.S. Army Aviation Center of Excellence"],
    schoolDistricts: [
      "Fort Rucker Primary School (DoDEA)",
      "Enterprise City Schools",
      "Daleville City Schools",
      "Ozark City Schools",
    ],
    schoolSnapshot:
      "DoDEA operates elementary grades on post. Grades 7–12 typically attend Enterprise, Daleville, or Ozark city schools depending on residence.",
    housingNotes:
      "On-post family housing is privatized. Off-post communities include Daleville, Enterprise, Ozark, and surrounding Dale and Coffee counties.",
    medicalNotes:
      "Lyster Army Health Clinic provides primary care, EFMP, and EDIS services. Specialty and inpatient care is referred to the civilian network.",
    officialUrl: "https://home.army.mil/rucker/",
    featured: false,
  },
  {
    slug: "fort-polk",
    name: "Fort Polk",
    aliases: ["Fort Johnson", "Johnson", "Polk"],
    locationLabel: "Leesville, Louisiana",
    state: "Louisiana",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: [
      "Joint Readiness Training Center",
      "3rd Brigade Combat Team, 10th Mountain Division",
    ],
    schoolDistricts: ["Vernon Parish School Board"],
    schoolSnapshot:
      "Vernon Parish schools serve Leesville, Fort Polk, and surrounding communities, including campuses that support a large military-connected enrollment.",
    housingNotes:
      "On-post family housing is privatized. Off-post families commonly live in Leesville, DeRidder, and nearby Vernon Parish communities.",
    medicalNotes:
      "Bayne-Jones Army Community Hospital provides inpatient and outpatient care for Fort Polk, including EFMP medical support.",
    officialUrl: "https://home.army.mil/polk/",
    featured: false,
  },
  {
    slug: "fort-lee",
    name: "Fort Lee",
    aliases: ["Fort Gregg-Adams", "Gregg-Adams", "Lee"],
    locationLabel: "Prince George County, Virginia",
    state: "Virginia",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "Combined Arms Support Command",
      "U.S. Army Quartermaster School",
      "U.S. Army Ordnance School",
    ],
    schoolDistricts: [
      "Prince George County Public Schools",
      "Hopewell City Public Schools",
      "Petersburg City Public Schools",
    ],
    schoolSnapshot:
      "Prince George County Public Schools serve most Fort Lee families and report a large share of military-connected students. Nearby Hopewell and Petersburg districts serve some off-post addresses.",
    housingNotes:
      "On-post family housing is privatized. Off-post families live in Prince George, Hopewell, Colonial Heights, Petersburg, and the Richmond area.",
    medicalNotes:
      "Kenner Army Health Clinic provides primary care. Specialty and inpatient care is referred to nearby military and civilian facilities.",
    officialUrl: "https://home.army.mil/lee/",
    featured: false,
  },
  {
    slug: "fort-belvoir",
    name: "Fort Belvoir",
    aliases: ["Belvoir"],
    locationLabel: "Fairfax County, Virginia",
    state: "Virginia",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "Defense Logistics Agency",
      "U.S. Army Intelligence and Security Command",
      "National Geospatial-Intelligence Agency (nearby campus)",
    ],
    schoolDistricts: ["Fairfax County Public Schools"],
    schoolSnapshot:
      "Fairfax County Public Schools serve Fort Belvoir families, with a dedicated military-family support office and Purple Star campuses.",
    housingNotes:
      "On-post family housing is privatized. Off-post living is common across Fairfax County and nearby Prince William County. Northern Virginia housing costs are high relative to many other CONUS posts.",
    medicalNotes:
      "Alexander T. Augusta Military Medical Center (formerly Fort Belvoir Community Hospital) provides inpatient, specialty, and behavioral health care, including youth services used by EFMP families.",
    officialUrl: "https://home.army.mil/belvoir/",
    featured: false,
  },
  {
    slug: "fort-meade",
    name: "Fort Meade",
    aliases: ["Meade"],
    locationLabel: "Anne Arundel County, Maryland",
    state: "Maryland",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "National Security Agency",
      "U.S. Cyber Command",
      "Defense Information Systems Agency",
    ],
    schoolDistricts: ["Anne Arundel County Public Schools"],
    schoolSnapshot:
      "Anne Arundel County Public Schools operate multiple campuses on Fort Meade, including Meade Middle and Meade High.",
    housingNotes:
      "On-post family housing is privatized. Off-post families live in Odenton, Hanover, Laurel, Columbia, and the broader Baltimore–Washington corridor.",
    medicalNotes:
      "Kimbrough Ambulatory Care Center provides primary and specialty outpatient care. Emergency and inpatient care is referred to nearby military and civilian hospitals.",
    officialUrl: "https://home.army.mil/meade/",
    featured: false,
  },
  {
    slug: "jbsa-fort-sam-houston",
    name: "JBSA-Fort Sam Houston",
    aliases: ["Fort Sam Houston", "JBSA", "Joint Base San Antonio"],
    locationLabel: "San Antonio, Texas",
    state: "Texas",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: [
      "U.S. Army Medical Center of Excellence",
      "U.S. Army North",
      "Brooke Army Medical Center",
    ],
    schoolDistricts: [
      "Fort Sam Houston Independent School District",
      "San Antonio Independent School District",
      "Judson Independent School District",
    ],
    schoolSnapshot:
      "Fort Sam Houston ISD is the on-post district serving military dependents. Off-post families may be zoned to San Antonio ISD, Judson ISD, or other Bexar County districts.",
    housingNotes:
      "On-post family housing is privatized. Off-post living is widespread across San Antonio. JBSA also includes Lackland and Randolph; this profile focuses on Fort Sam Houston.",
    medicalNotes:
      "Brooke Army Medical Center is the Military Health System’s Level I trauma center and a major specialty hub, with extensive EFMP and pediatric services.",
    officialUrl: "https://www.jbsa.mil/",
    featured: false,
  },
  {
    slug: "fort-huachuca",
    name: "Fort Huachuca",
    aliases: ["Huachuca"],
    locationLabel: "Sierra Vista, Arizona",
    state: "Arizona",
    country: "United States",
    region: "CONUS West",
    conus: true,
    majorUnits: [
      "U.S. Army Intelligence Center of Excellence",
      "U.S. Army Network Enterprise Technology Command",
    ],
    schoolDistricts: [
      "Fort Huachuca Accommodation Schools",
      "Sierra Vista Unified School District",
    ],
    schoolSnapshot:
      "Fort Huachuca Accommodation Schools serve on-post elementary and middle grades. High school and many off-post students attend Sierra Vista Unified schools.",
    housingNotes:
      "On-post family housing is privatized. Most off-post families live in Sierra Vista. The post sits in high desert about 15 miles north of the Mexico border.",
    medicalNotes:
      "Raymond W. Bliss Army Health Center provides outpatient care and EFMP support. The health center has no emergency room; emergencies go to Canyon Vista Medical Center in Sierra Vista.",
    officialUrl: "https://home.army.mil/huachuca/",
    featured: false,
  },
  {
    slug: "fort-leonard-wood",
    name: "Fort Leonard Wood",
    aliases: ["Leonard Wood", "FLW"],
    locationLabel: "Pulaski County, Missouri",
    state: "Missouri",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: [
      "Maneuver Support Center of Excellence",
      "U.S. Army Engineer School",
      "U.S. Army Military Police School",
      "U.S. Army CBRN School",
    ],
    schoolDistricts: ["Waynesville R-VI School District"],
    schoolSnapshot:
      "Waynesville R-VI serves Fort Leonard Wood and operates multiple campuses on post. The district is a Missouri Purple Star district.",
    housingNotes:
      "On-post family housing is privatized. Off-post families live in Waynesville, St. Robert, and surrounding Pulaski County communities.",
    medicalNotes:
      "General Leonard Wood Army Community Hospital provides inpatient and outpatient care for the installation.",
    officialUrl: "https://home.army.mil/wood/",
    featured: false,
  },
  {
    slug: "fort-irwin",
    name: "Fort Irwin",
    aliases: ["Irwin", "National Training Center"],
    locationLabel: "Mojave Desert, California",
    state: "California",
    country: "United States",
    region: "CONUS West",
    conus: true,
    majorUnits: ["National Training Center", "11th Armored Cavalry Regiment"],
    schoolDistricts: ["Silver Valley Unified School District"],
    schoolSnapshot:
      "Silver Valley Unified serves Fort Irwin with on-post elementary and middle schools. High school students attend Silver Valley High School in Yermo.",
    housingNotes:
      "Fort Irwin is a remote desert installation. On-post family housing is the primary option; off-post commutes to Barstow or surrounding High Desert towns are long.",
    medicalNotes:
      "Weed Army Community Hospital provides care on this remote installation. Specialty care often requires travel to larger regional facilities.",
    officialUrl: "https://home.army.mil/irwin/",
    featured: false,
  },
  {
    slug: "fort-jackson",
    name: "Fort Jackson",
    aliases: ["Jackson"],
    locationLabel: "Columbia, South Carolina",
    state: "South Carolina",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: ["U.S. Army Basic Combat Training Center of Excellence"],
    schoolDistricts: [
      "Fort Jackson Schools (DoDEA)",
      "Richland School District Two",
    ],
    schoolSnapshot:
      "DoDEA operates Pierce Terrace Elementary and C.C. Pinckney Elementary on post. Middle and high school students typically attend Richland School District Two.",
    housingNotes:
      "On-post family housing is privatized. Off-post families live throughout Columbia and Richland County.",
    medicalNotes:
      "Moncrief Army Health Clinic provides outpatient care. Inpatient care is referred to civilian hospitals in Columbia.",
    officialUrl: "https://home.army.mil/jackson/",
    featured: false,
  },
  {
    slug: "fort-leavenworth",
    name: "Fort Leavenworth",
    aliases: ["Leavenworth"],
    locationLabel: "Leavenworth, Kansas",
    state: "Kansas",
    country: "United States",
    region: "CONUS Central",
    conus: true,
    majorUnits: [
      "U.S. Army Combined Arms Center",
      "Command and General Staff College",
    ],
    schoolDistricts: ["Fort Leavenworth Unified School District 207"],
    schoolSnapshot:
      "USD 207 is the on-post district serving Fort Leavenworth students. Off-post families may use Leavenworth or nearby Kansas City-area districts.",
    housingNotes:
      "On-post family housing is available through the installation housing office. Off-post options include Leavenworth, Lansing, and the Kansas City metro.",
    medicalNotes:
      "Munson Army Health Center provides primary care, behavioral health, and rehabilitation services for the Fort Leavenworth community.",
    officialUrl: "https://home.army.mil/leavenworth/",
    featured: false,
  },
  {
    slug: "fort-detrick",
    name: "Fort Detrick",
    aliases: ["Detrick"],
    locationLabel: "Frederick, Maryland",
    state: "Maryland",
    country: "United States",
    region: "CONUS East",
    conus: true,
    majorUnits: [
      "U.S. Army Medical Research and Development Command",
      "National Interagency Confederation for Biological Research partners",
    ],
    schoolDistricts: ["Frederick County Public Schools"],
    schoolSnapshot:
      "Frederick County Public Schools serve Fort Detrick families and publish a dedicated military-family enrollment page.",
    housingNotes:
      "On-post housing is limited compared with larger maneuver posts. Many families live in Frederick and surrounding Frederick County communities.",
    medicalNotes:
      "Barquist Army Health Clinic provides outpatient care on Fort Detrick. Inpatient and specialty care is referred to the National Capital Region network.",
    officialUrl: "https://home.army.mil/detrick/",
    featured: false,
  },
  {
    slug: "fort-wainwright",
    name: "Fort Wainwright",
    aliases: ["Wainwright"],
    locationLabel: "Fairbanks, Alaska",
    state: "Alaska",
    country: "United States",
    region: "OCONUS Pacific & Alaska",
    conus: false,
    majorUnits: ["11th Airborne Division", "1st Infantry Brigade Combat Team, 11th Airborne Division"],
    schoolDistricts: ["Fairbanks North Star Borough School District"],
    schoolSnapshot:
      "On-post elementary students attend Arctic Light or Ladd Elementary. Middle and high school students attend Tanana Middle and Lathrop High in the Fairbanks district.",
    housingNotes:
      "On-post family housing is available. Off-post families live in Fairbanks and North Pole. Winters are extremely cold with limited daylight.",
    medicalNotes:
      "Bassett Army Community Hospital is MEDDAC-Alaska headquarters and the primary hospital for Fort Wainwright families, including EFMP medical support.",
    officialUrl: "https://home.army.mil/wainwright/",
    featured: false,
  },
  {
    slug: "jber",
    name: "Joint Base Elmendorf-Richardson",
    aliases: ["JBER", "Fort Richardson", "Elmendorf"],
    locationLabel: "Anchorage, Alaska",
    state: "Alaska",
    country: "United States",
    region: "OCONUS Pacific & Alaska",
    conus: false,
    majorUnits: [
      "11th Airborne Division headquarters",
      "2nd Infantry Brigade Combat Team, 11th Airborne Division",
      "673d Air Base Wing",
    ],
    schoolDistricts: [
      "Anchorage School District",
      "Matanuska-Susitna Borough School District",
    ],
    schoolSnapshot:
      "Anchorage School District operates elementary schools on JBER. There are no middle or high schools on the installation. Families living in Palmer or Wasilla use Mat-Su schools.",
    housingNotes:
      "On-base family housing is available. Off-base families live in Anchorage, Eagle River, and the Mat-Su Valley.",
    medicalNotes:
      "The JBER DoD/VA hospital is staffed largely by the 673d Medical Group. Soldiers also use the JBER Army medical home on the Richardson side.",
    officialUrl: "https://www.jber.jb.mil/",
    featured: false,
  },
  {
    slug: "schofield-barracks",
    name: "Schofield Barracks",
    aliases: ["Schofield", "USAG Hawaii"],
    locationLabel: "Wahiawā, Oʻahu, Hawaii",
    state: "Hawaii",
    country: "United States",
    region: "OCONUS Pacific & Alaska",
    conus: false,
    majorUnits: ["25th Infantry Division", "8th Theater Sustainment Command"],
    schoolDistricts: ["Hawaiʻi State Department of Education"],
    schoolSnapshot:
      "Hawaiʻi public schools serve Schofield families. Common assignments include Solomon, Hale Kula, or Wheeler-area elementaries, Wheeler Middle, and Leilehua High, depending on housing.",
    housingNotes:
      "On-post family housing is privatized. Off-post living is common in Wahiawā, Mililani, and other Central Oʻahu communities. Island cost of living is high.",
    medicalNotes:
      "Desmond T. Doss Health Clinic provides outpatient and urgent care at Schofield. Tripler Army Medical Center in Honolulu provides emergency and inpatient care.",
    officialUrl: "https://home.army.mil/hawaii/",
    featured: false,
  },
  {
    slug: "fort-shafter",
    name: "Fort Shafter",
    aliases: ["Shafter"],
    locationLabel: "Honolulu, Hawaii",
    state: "Hawaii",
    country: "United States",
    region: "OCONUS Pacific & Alaska",
    conus: false,
    majorUnits: ["U.S. Army Pacific"],
    schoolDistricts: ["Hawaiʻi State Department of Education"],
    schoolSnapshot:
      "Fort Shafter families use Hawaiʻi Department of Education schools in the Honolulu / Salt Lake / Moanalua area, depending on housing address.",
    housingNotes:
      "On-post family housing is limited. Many families live in Honolulu neighborhoods near the installation. Confirm school zoning with the Army School Liaison.",
    medicalNotes:
      "Tripler Army Medical Center, adjacent to Fort Shafter, is the primary military hospital for Oʻahu and provides emergency, inpatient, and specialty care.",
    officialUrl: "https://home.army.mil/hawaii/",
    featured: false,
  },
  {
    slug: "usag-bavaria",
    name: "USAG Bavaria / Grafenwöhr",
    aliases: ["Grafenwoehr", "Grafenwöhr", "Vilseck", "Bavaria"],
    locationLabel: "Grafenwöhr, Bavaria, Germany",
    state: "Bavaria",
    country: "Germany",
    region: "OCONUS Europe",
    conus: false,
    majorUnits: ["7th Army Training Command", "2nd Cavalry Regiment"],
    schoolDistricts: ["DoDEA Europe East (Grafenwoehr, Vilseck, Netzaberg schools)"],
    schoolSnapshot:
      "DoDEA operates Grafenwoehr Elementary, Netzaberg Elementary and Middle, Vilseck Elementary, and Vilseck High School for the Grafenwoehr-Vilseck community.",
    housingNotes:
      "Family housing is available on Tower Barracks, Rose Barracks, and Netzaberg, with additional off-post rentals in surrounding Bavarian towns. An overseas screening is required.",
    medicalNotes:
      "Army clinics in the Bavaria community provide primary care. Landstuhl Regional Medical Center is the regional military hospital for inpatient and specialty care.",
    officialUrl: "https://home.army.mil/bavaria/",
    featured: false,
  },
  {
    slug: "usag-wiesbaden",
    name: "USAG Wiesbaden",
    aliases: ["Wiesbaden"],
    locationLabel: "Wiesbaden, Hesse, Germany",
    state: "Hesse",
    country: "Germany",
    region: "OCONUS Europe",
    conus: false,
    majorUnits: ["U.S. Army Europe and Africa"],
    schoolDistricts: ["DoDEA Europe Central (Wiesbaden Community Schools)"],
    schoolSnapshot:
      "DoDEA Wiesbaden Community Schools include Aukamm Elementary and secondary schools serving the garrison. Confirm current campuses with the School Liaison Office.",
    housingNotes:
      "Family housing includes on-post neighborhoods such as Hainerberg and Aukamm, plus off-post rentals in Wiesbaden. Overseas screening applies.",
    medicalNotes:
      "U.S. Army clinics in Wiesbaden provide primary care. Landstuhl Regional Medical Center provides regional inpatient and specialty care.",
    officialUrl: "https://home.army.mil/wiesbaden/",
    featured: false,
  },
  {
    slug: "usag-stuttgart",
    name: "USAG Stuttgart",
    aliases: ["Stuttgart", "Patch Barracks", "Panzer Kaserne"],
    locationLabel: "Stuttgart, Baden-Württemberg, Germany",
    state: "Baden-Württemberg",
    country: "Germany",
    region: "OCONUS Europe",
    conus: false,
    majorUnits: [
      "U.S. European Command",
      "U.S. Africa Command",
      "Special Operations Command Europe",
    ],
    schoolDistricts: ["DoDEA Europe (Stuttgart Community Schools)"],
    schoolSnapshot:
      "DoDEA Stuttgart schools include Stuttgart, Patch, and Robinson Barracks elementaries, Patch Middle School, and Stuttgart High School.",
    housingNotes:
      "Family housing is spread across Patch Barracks, Panzer Kaserne, Robinson Barracks, and Kelley Barracks, with off-post rentals in surrounding towns.",
    medicalNotes:
      "Stuttgart Army Health Clinic provides primary care. Landstuhl Regional Medical Center is the regional hospital for inpatient and specialty care.",
    officialUrl: "https://home.army.mil/stuttgart/",
    featured: false,
  },
  {
    slug: "usag-vicenza",
    name: "USAG Vicenza",
    aliases: ["Vicenza", "Caserma Ederle", "USAG Italy"],
    locationLabel: "Vicenza, Veneto, Italy",
    state: "Veneto",
    country: "Italy",
    region: "OCONUS Europe",
    conus: false,
    majorUnits: [
      "173rd Airborne Brigade",
      "U.S. Army Southern European Task Force, Africa",
    ],
    schoolDistricts: ["DoDEA Europe (Vicenza Community Schools)"],
    schoolSnapshot:
      "DoDEA operates Vicenza elementary, middle, and high schools for command-sponsored families. Confirm enrollment with the USAG Italy School Liaison.",
    housingNotes:
      "Family housing is available on Caserma Ederle and nearby Army sites, with many families renting in Vicenza and surrounding towns. Overseas screening applies.",
    medicalNotes:
      "Vicenza Army Health Clinic provides primary care. Host-nation hospitals and Landstuhl Regional Medical Center support specialty and inpatient needs.",
    officialUrl: "https://home.army.mil/italy/",
    featured: false,
  },
  {
    slug: "camp-humphreys",
    name: "Camp Humphreys",
    aliases: ["Humphreys", "USAG Humphreys", "Pyeongtaek"],
    locationLabel: "Pyeongtaek, South Korea",
    state: "Gyeonggi",
    country: "South Korea",
    region: "OCONUS Pacific & Alaska",
    conus: false,
    majorUnits: [
      "Eighth Army",
      "2nd Infantry Division headquarters",
      "U.S. Forces Korea",
    ],
    schoolDistricts: ["DoDEA Pacific (Humphreys schools)"],
    schoolSnapshot:
      "DoDEA operates Humphreys West Elementary, Humphreys Central Elementary, Humphreys Middle School, and Humphreys High School.",
    housingNotes:
      "Command-sponsored families may live in on-post housing or off-post apartments in Pyeongtaek. Many Korea tours remain unaccompanied; confirm command sponsorship before planning a family move.",
    medicalNotes:
      "Brian D. Allgood Army Community Hospital provides primary, pediatric, and behavioral health care. Emergency and higher-level inpatient care uses host-nation or regional referral pathways.",
    officialUrl: "https://home.army.mil/humphreys/",
    featured: false,
  },
  {
    slug: "camp-casey",
    name: "Camp Casey",
    aliases: ["Casey", "Dongducheon", "USAG Yongsan-Casey"],
    locationLabel: "Dongducheon, South Korea",
    state: "Gyeonggi",
    country: "South Korea",
    region: "OCONUS Pacific & Alaska",
    conus: false,
    majorUnits: ["2nd Infantry Division rotational and assigned units"],
    schoolDistricts: [
      "No on-post DoDEA schools",
      "DoDEA Non-DoD Schools Program (command-sponsored dependents)",
    ],
    schoolSnapshot:
      "Camp Casey is primarily an unaccompanied tour. There is no family housing and no DoDEA school on post. Command-sponsored dependents, when authorized, use the Non-DoD Schools Program or schools supporting other Korea garrisons.",
    housingNotes:
      "MilitaryINSTALLATIONS lists Camp Casey as an unaccompanied tour with no family housing. Families should not assume a accompanied assignment without confirmed orders.",
    medicalNotes:
      "Troop medical clinics support assigned Soldiers. Family hospital care in Korea is centered at Brian D. Allgood Army Community Hospital on Camp Humphreys.",
    officialUrl: "https://home.army.mil/yongsan/",
    featured: false,
  },
];

export function getStationBySlug(slug: string): StationSeed | undefined {
  return STATIONS.find((station) => station.slug === slug);
}
