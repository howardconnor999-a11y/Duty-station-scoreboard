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
