export const FAMILY_STAGES = [
  "Single",
  "Married no kids",
  "Babies & toddlers 0–5",
  "Elementary school kids",
  "Middle/high school kids",
  "EFMP family",
] as const;

export const HIGHLIGHT_OPTIONS = [
  "Strong spouse community",
  "Great neighborhoods",
  "Good local schools",
  "Affordable off-post rent",
  "Great outdoors & parks",
  "Good youth sports/activities",
  "Easy commute",
  "Strong MWR/post amenities",
  "Close to a major airport",
] as const;

export const WATCHOUT_OPTIONS = [
  "Long CDC waitlist",
  "High rent vs. BAH",
  "Tough spouse job market",
  "Limited EFMP/specialist care",
  "Rural or isolated feel",
  "Base housing issues",
  "Rough weather",
  "High optempo",
] as const;

export const BEST_FOR_OPTIONS = [
  "Families with young kids",
  "School-age kids",
  "Career/dual-income spouses",
  "Outdoor lovers",
  "First-time PCSers",
  "Saving money on BAH",
] as const;

export const WOULD_CHOOSE_OPTIONS = [
  "Definitely yes",
  "Yes with caveats",
  "Probably not",
  "Hard pass",
] as const;

export const LIVED_OPTIONS = [
  { value: "on-post", label: "On post" },
  { value: "off-post", label: "Off post" },
  { value: "both", label: "Both" },
] as const;

export const LIVING_PREFERENCE_OPTIONS = [
  "On-post housing",
  "Off-post nearby (<15 min)",
  "Suburb / further out (15–30 min)",
  "Depends on schools",
] as const;

export const OFF_POST_TAG_GROUPS = {
  livingVibe: [
    "Walkable / small-town feel",
    "Family-friendly suburbs",
    "Quiet / acreage",
    "Close to base gate",
    "Worth a longer commute for schools",
    "Good rentals / townhomes",
  ],
  groceries: [
    "Great commissary",
    "Costco / Sam's nearby",
    "Trader Joe's / Whole Foods",
    "Great regional grocery",
    "Limited — plan ahead",
  ],
  restaurants: [
    "Great local restaurants",
    "Solid date-night spots",
    "Good local coffee",
    "Kid-friendly dining",
    "Mostly chain spots",
  ],
  activities: [
    "Great parks & playgrounds",
    "Outdoors / hiking / water",
    "Museums / zoo / splash pads",
    "Strong youth sports",
    "Great weekend day trips",
    "Limited — make your own fun",
  ],
  essentials: [
    "Good off-post pediatricians",
    "Great gyms & fitness",
    "Easy airport access",
    "Pet-friendly area",
    "Reliable off-post childcare",
    "Heavy gate traffic",
  ],
} as const;

export type OffPostTagGroup = keyof typeof OFF_POST_TAG_GROUPS;

export const OFF_POST_TAG_LABELS: Record<OffPostTagGroup, string> = {
  livingVibe: "Neighborhood & living vibe",
  groceries: "Groceries & shopping",
  restaurants: "Restaurants & coffee",
  activities: "Family activities & weekends",
  essentials: "Everyday essentials",
};

export const ALL_OFF_POST_TAGS = Object.values(OFF_POST_TAG_GROUPS).flat();
