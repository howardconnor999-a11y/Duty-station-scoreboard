import type { Region, StationSeed } from "@/data/stations";

export const RATING_KEYS = [
  "schools",
  "bahCol",
  "housing",
  "childcare",
  "spouseJobs",
  "efmp",
] as const;

export type RatingKey = (typeof RATING_KEYS)[number];

export const RATING_LABELS: Record<RatingKey, string> = {
  schools: "Schools",
  bahCol: "BAH vs. COL",
  housing: "Housing",
  childcare: "Childcare",
  spouseJobs: "Spouse Jobs",
  efmp: "EFMP Fit",
};

export type RatingAverages = Record<RatingKey, number | null>;

export type StationRecord = StationSeed & {
  reviewCount: number;
  averages: RatingAverages;
  overall: number | null;
};

export type ApprovedReview = {
  id: number;
  stationSlug: string;
  ratings: Record<RatingKey, number>;
  lived: string;
  kidsNotes: string;
  pros: string;
  cons: string;
  yearsStationed: string | null;
  createdAt: string;
};

export type ActiveSponsor = {
  slug: string;
  name: string;
  tagline: string | null;
  targetUrl: string;
};

export type SortKey =
  | "alpha"
  | "reviewed"
  | "family"
  | "schools"
  | "bah"
  | "efmp";

export type { Region };
