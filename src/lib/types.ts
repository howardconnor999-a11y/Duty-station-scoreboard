import type { Region, StationSeed } from "@/data/stations";

export const RATING_KEYS = [
  "schools",
  "bahCol",
  "housing",
  "childcare",
  "spouseJobs",
  "efmp",
  "community",
] as const;

export type RatingKey = (typeof RATING_KEYS)[number];

export const RATING_LABELS: Record<RatingKey, string> = {
  schools: "Schools",
  bahCol: "BAH vs. Cost of Living",
  housing: "Housing Quality",
  childcare: "Childcare & CDC",
  spouseJobs: "Spouse Job Market",
  efmp: "EFMP & Medical Care",
  community: "Community & Family Vibe",
};

export type RatingAverages = Record<RatingKey, number | null>;
export type NullableRatings = Record<RatingKey, number | null>;

export type StationRecord = StationSeed & {
  reviewCount: number;
  averages: RatingAverages;
  overall: number | null;
};

export const SCORE_SUBMISSION_TYPES = ["review", "quick_rating"] as const;

export type ScoreSubmissionType = (typeof SCORE_SUBMISSION_TYPES)[number];

export function isScoreSubmissionType(
  value: string | null | undefined,
): value is ScoreSubmissionType {
  return value === "review" || value === "quick_rating";
}

export type ApprovedReview = {
  id: number;
  stationSlug: string;
  kind: ScoreSubmissionType;
  ratings: NullableRatings;
  lived: string;
  kidsNotes: string;
  pros: string;
  cons: string;
  yearsStationed: string | null;
  familyStage: string[];
  highlights: string[];
  watchouts: string[];
  bestFor: string[];
  wouldChooseAgain: string | null;
  communityRating: number | null;
  incomingTip: string;
  wishKnew: string;
  notes: string;
  livingPreference: string | null;
  offPostTags: {
    livingVibe: string[];
    groceries: string[];
    restaurants: string[];
    activities: string[];
    essentials: string[];
  };
  localRecommendations: {
    neighborhoods: string;
    groceries: string;
    restaurants: string;
    familyActivities: string;
    extraTips: string;
  };
  createdAt: string;
};

export type ActiveSponsor = {
  slug: string;
  name: string;
  tagline: string | null;
  targetUrl: string;
};

export type PublicAnswer = {
  id: number;
  authorName: string;
  body: string;
  createdAt: string;
};

export type PublicQuestion = {
  id: number;
  authorName: string;
  body: string;
  createdAt: string;
  answers: PublicAnswer[];
};

export type SortKey =
  | "alpha"
  | "reviewed"
  | "family"
  | "schools"
  | "bah"
  | "efmp";

export type { Region };
