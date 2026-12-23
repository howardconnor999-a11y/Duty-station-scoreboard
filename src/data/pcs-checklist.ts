export type PcsCheckItem = {
  id: string;
  title: string;
  detail?: string;
};

export type PcsCheckGroup = {
  id: string;
  title: string;
  items: PcsCheckItem[];
};

export const PCS_STORAGE_KEY = "dss-pcs-checklist-v1";

export const PCS_CHECKLIST_PDF_HREF =
  "/pcs-pack-out-hand-carry-checklist.pdf";
export const PCS_CHECKLIST_PDF_FILENAME =
  "Duty-Station-Scoreboard-PCS-Pack-Out-Hand-Carry-Checklist.pdf";

export const PCS_PACKOUT_ITEMS: PcsCheckItem[] = [
  {
    id: "do-not-pack-zone",
    title: 'Set up a labeled "DO NOT PACK" zone',
    detail:
      "Presort what is going on the truck versus traveling with you. Put hand-carry items in labeled boxes inside a locked or taped-off closet, bathroom, or your car so packers know immediately.",
  },
  {
    id: "pro-gear",
    title: "Separate Pro-Gear (PBP&E)",
    detail:
      "Service members get up to 2,000 lbs (and spouses up to 500 lbs if approved) exempt from HHG weight limits. Declare it in DPS and keep it physically separated so movers weigh and list it separately.",
  },
  {
    id: "hv-inventory",
    title: "Build your High-Value (HV) Inventory",
    detail:
      "List every high-value item with make, model, serial number, and defining marks. Take dated photos and short videos of electronics powered on, keep receipts and appraisals with you, and verify every HV item is named on the mover's inventory (not lumped as \"misc\") before signing.",
  },
  {
    id: "prep-house",
    title: "Prep the house before crew arrival",
    detail:
      "Drain fuel from lawn mowers, grills, and gas tools; take down wall-mounted items; empty every trash can. Movers famously pack trash cans with trash still inside.",
  },
  {
    id: "post-pack-walkthrough",
    title: "Post-pack walkthrough",
    detail:
      'Once packers finish, walk every closet, cabinet, garage, attic, and yard to make sure nothing was missed, and double-check your "DO NOT PACK" zone before signing the inventory.',
  },
];

export const PCS_PROHIBITED_ITEMS: PcsCheckItem[] = [
  {
    id: "ammo",
    title: "Live ammunition",
    detail: "Strictly prohibited in HHG by federal law.",
  },
  {
    id: "fuel",
    title: "Propane tanks, gasoline, and fuel cans",
  },
  {
    id: "hazmat",
    title: "Paint, lawn treatments, and hazardous household chemicals",
  },
  {
    id: "aerosols",
    title: "Aerosols and flammable sprays",
  },
  {
    id: "food",
    title: "Perishable, frozen, or open food",
  },
  {
    id: "plants-pets",
    title: "Live plants and pets",
  },
];

export const PCS_RISK_ITEMS: PcsCheckItem[] = [
  {
    id: "liquids",
    title: "Open liquids, liquid cleaners, and loose toiletries",
    detail: "A leak on top of the truck can ruin boxes below.",
  },
  {
    id: "candles",
    title: "Candles",
    detail: "They melt in hot moving trucks.",
  },
  {
    id: "alcohol",
    title: "Alcohol",
    detail:
      "Technically allowed in HHG if legal in the destination state or country, but open bottles leak and state/OCONUS customs rules and import fees apply.",
  },
];

export const PCS_HANDCARRY_GROUPS: PcsCheckGroup[] = [
  {
    id: "paperwork",
    title: "PCS Binder & Paperwork",
    items: [
      {
        id: "orders",
        title: "Original PCS orders (plus extra copies)",
      },
      {
        id: "ids",
        title: "Military IDs, driver's licenses, passports",
      },
      {
        id: "vital-records",
        title: "Birth certificates, marriage certificate, Social Security cards",
      },
      {
        id: "medical-school",
        title:
          "Medical, dental, shot/immunization records, EFMP & school IEP/transcripts",
      },
      {
        id: "vehicle-pet-records",
        title: "Vehicle titles/registration & pet vet/vaccination records",
      },
      {
        id: "checkbook",
        title: "Checkbook",
      },
    ],
  },
  {
    id: "keys-tech",
    title: "Keys, Tech & Tools",
    items: [
      {
        id: "keys",
        title: "House keys & garage door openers",
      },
      {
        id: "devices",
        title: "Phones, laptops, e-readers, and all chargers",
      },
      {
        id: "books-batteries",
        title: "Books & spare batteries",
      },
      {
        id: "tools",
        title: "Screwdrivers & Allen wrench set",
        detail:
          "Tip: tape labeled Ziploc bags of bed/furniture bolts to each piece or keep them in your tool kit.",
      },
    ],
  },
  {
    id: "first-two-weeks",
    title: "First 2 Weeks Living & Duty Kit",
    items: [
      {
        id: "clothes",
        title: "2 weeks of clothes for each family member",
      },
      {
        id: "uniform",
        title: "One complete duty uniform head-to-toe",
        detail: "Boots, belt, socks, patches — keep it out of HHG.",
      },
      {
        id: "meds",
        title: "Prescription medications & basic OTC meds",
      },
      {
        id: "hygiene",
        title: "Hygiene items & toiletries",
      },
      {
        id: "linens",
        title: "Towels, extra sheets (and air mattress if needed)",
      },
      {
        id: "water-mugs",
        title: "Water bottles & mugs",
      },
      {
        id: "paper-soap",
        title: "Toilet paper, paper towels, hand soap",
      },
      {
        id: "cleaning",
        title: "Cleaning products & vacuum with attachments",
      },
    ],
  },
  {
    id: "family-valuables",
    title: "Family, Personal & Valuables",
    items: [
      {
        id: "heirlooms",
        title: "Sentimental items, jewelry & irreplaceable heirlooms",
      },
      {
        id: "kids-comfort",
        title: "Favorite kids' toys & comfort items",
      },
      {
        id: "pet-supplies",
        title: "Pet food & travel supplies",
      },
      {
        id: "private-items",
        title: "Personal / private items",
      },
      {
        id: "firearms-handcarry",
        title: "Firearms (if self-transporting)",
        detail: "Check state laws along your route.",
      },
    ],
  },
];

export const PCS_JUMP_SECTIONS = [
  { id: "pack-out", label: "Pack-Out" },
  { id: "dont-pack", label: "Don't Pack" },
  { id: "hand-carry", label: "Hand-Carry Kit" },
  { id: "next-steps", label: "Next Steps" },
] as const;

export type PcsJumpId = (typeof PCS_JUMP_SECTIONS)[number]["id"];

export function allPcsCheckIds(): string[] {
  return [
    ...PCS_PACKOUT_ITEMS.map((item) => item.id),
    ...PCS_PROHIBITED_ITEMS.map((item) => item.id),
    ...PCS_RISK_ITEMS.map((item) => item.id),
    ...PCS_HANDCARRY_GROUPS.flatMap((group) => group.items.map((item) => item.id)),
  ];
}
