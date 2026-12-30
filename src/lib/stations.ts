import { cacheLife, cacheTag } from "next/cache";
import { STATIONS, type StationSeed } from "@/data/stations";
import {
  RATING_KEYS,
  isScoreSubmissionType,
  type ActiveSponsor,
  type ApprovedReview,
  type RatingAverages,
  type RatingKey,
  type ScoreSubmissionType,
  type StationRecord,
} from "@/lib/types";
import { ensureSchema, hasDatabase, logError, query, queryRead, withDb } from "@/lib/db";
import { humanPageviewCountSql } from "@/lib/pageview-filter";

export const ACTIVE_SPONSOR_CACHE_TAG = "active-sponsor";

const EMPTY_AVERAGES: RatingAverages = {
  schools: null,
  bahCol: null,
  housing: null,
  childcare: null,
  spouseJobs: null,
  efmp: null,
  community: null,
};

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function seedRecord(station: StationSeed): StationRecord {
  return {
    ...station,
    reviewCount: 0,
    averages: { ...EMPTY_AVERAGES },
    overall: null,
  };
}

export function seedStations(): StationRecord[] {
  return STATIONS.map(seedRecord);
}

type EntryRow = {
  slug: string;
  name: string;
  aliases: string[];
  location_label: string;
  state: string;
  country: string;
  region: StationSeed["region"];
  conus: boolean;
  major_units: string[];
  school_districts: string[];
  school_snapshot: string;
  housing_notes: string;
  medical_notes: string;
  official_url: string;
  featured: boolean;
  review_count: number;
  avg_schools: string | null;
  avg_bah_col: string | null;
  avg_housing: string | null;
  avg_childcare: string | null;
  avg_spouse_jobs: string | null;
  avg_efmp: string | null;
  avg_community: string | null;
  avg_overall: string | null;
};

function rowToRecord(row: EntryRow): StationRecord {
  return {
    slug: row.slug,
    name: row.name,
    aliases: row.aliases ?? [],
    locationLabel: row.location_label,
    state: row.state,
    country: row.country,
    region: row.region,
    conus: row.conus,
    majorUnits: row.major_units ?? [],
    schoolDistricts: row.school_districts ?? [],
    schoolSnapshot: row.school_snapshot,
    housingNotes: row.housing_notes,
    medicalNotes: row.medical_notes,
    officialUrl: row.official_url,
    featured: row.featured,
    reviewCount: Number(row.review_count) || 0,
    averages: {
      schools: toNumber(row.avg_schools),
      bahCol: toNumber(row.avg_bah_col),
      housing: toNumber(row.avg_housing),
      childcare: toNumber(row.avg_childcare),
      spouseJobs: toNumber(row.avg_spouse_jobs),
      efmp: toNumber(row.avg_efmp),
      community: toNumber(row.avg_community),
    },
    overall: toNumber(row.avg_overall),
  };
}

export async function getStations(): Promise<StationRecord[]> {
  return withDb("getStations", seedStations(), async () => {
    const rows = await queryRead<EntryRow>(
      `SELECT slug, name, aliases, location_label, state, country, region, conus,
              major_units, school_districts, school_snapshot, housing_notes,
              medical_notes, official_url, featured, review_count, avg_schools,
              avg_bah_col, avg_housing,               avg_childcare, avg_spouse_jobs, avg_efmp, avg_community,
              avg_overall
       FROM entries
       ORDER BY name ASC`,
    );
    if (rows.length === 0) return seedStations();
    return rows.map(rowToRecord);
  });
}

export async function getStation(slug: string): Promise<StationRecord | null> {
  const fallback = seedStations().find((station) => station.slug === slug) ?? null;
  return withDb("getStation", fallback, async () => {
    const rows = await queryRead<EntryRow>(
      `SELECT slug, name, aliases, location_label, state, country, region, conus,
              major_units, school_districts, school_snapshot, housing_notes,
              medical_notes, official_url, featured, review_count, avg_schools,
              avg_bah_col, avg_housing,               avg_childcare, avg_spouse_jobs, avg_efmp, avg_community,
              avg_overall
       FROM entries WHERE slug = $1`,
      [slug],
    );
    return rows[0] ? rowToRecord(rows[0]) : fallback;
  });
}

type ReviewRow = {
  id: number;
  type: string;
  station_slug: string;
  payload: {
    kind?: string;
    source?: string;
    ratings?: Partial<Record<RatingKey, number | null>>;
    lived?: string;
    kidsNotes?: string;
    pros?: string;
    cons?: string;
    yearsStationed?: string;
    familyStage?: string[];
    highlights?: string[];
    watchouts?: string[];
    bestFor?: string[];
    wouldChooseAgain?: string | null;
    communityRating?: number | null;
    incomingTip?: string;
    wishKnew?: string;
    notes?: string;
    livingPreference?: string | null;
    offPostTags?: {
      livingVibe?: string[];
      groceries?: string[];
      restaurants?: string[];
      activities?: string[];
      essentials?: string[];
    };
    localRecommendations?: {
      neighborhoods?: string;
      groceries?: string;
      restaurants?: string;
      familyActivities?: string;
      extraTips?: string;
    };
  };
  family_stage?: string[] | null;
  highlights?: string[] | null;
  watchouts?: string[] | null;
  best_for?: string[] | null;
  would_choose_again?: string | null;
  community_rating?: number | null;
  living_preference?: string | null;
  off_post_tags?: {
    livingVibe?: string[];
    groceries?: string[];
    restaurants?: string[];
    activities?: string[];
    essentials?: string[];
  } | null;
  local_recommendations?: {
    neighborhoods?: string;
    groceries?: string;
    restaurants?: string;
    familyActivities?: string;
    extraTips?: string;
  } | null;
  created_at: Date;
};

function readOffPostTags(
  column: ReviewRow["off_post_tags"],
  payload: ReviewRow["payload"]["offPostTags"],
) {
  const source = column ?? payload ?? {};
  return {
    livingVibe: asStringArray(source.livingVibe),
    groceries: asStringArray(source.groceries),
    restaurants: asStringArray(source.restaurants),
    activities: asStringArray(source.activities),
    essentials: asStringArray(source.essentials),
  };
}

function readLocalRecommendations(
  column: ReviewRow["local_recommendations"],
  payload: ReviewRow["payload"]["localRecommendations"],
) {
  const source = column ?? payload ?? {};
  return {
    neighborhoods: source.neighborhoods?.trim() ?? "",
    groceries: source.groceries?.trim() ?? "",
    restaurants: source.restaurants?.trim() ?? "",
    familyActivities: source.familyActivities?.trim() ?? "",
    extraTips: source.extraTips?.trim() ?? "",
  };
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function ratingOrNull(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

export async function getApprovedReviews(
  slug: string,
): Promise<ApprovedReview[]> {
  return withDb("getApprovedReviews", [], async () => {
    const rows = await queryRead<ReviewRow>(
      `SELECT id, type, station_slug, payload, family_stage, highlights, watchouts,
              best_for, would_choose_again, community_rating, living_preference,
              off_post_tags, local_recommendations, created_at
       FROM submissions
       WHERE type IN ('review', 'quick_rating') AND status = 'approved' AND station_slug = $1
       ORDER BY created_at DESC`,
      [slug],
    );
    return rows.map((row) => {
      const community =
        ratingOrNull(row.community_rating) ??
        ratingOrNull(row.payload.communityRating) ??
        ratingOrNull(row.payload.ratings?.community);
      const kind: ScoreSubmissionType =
        row.type === "quick_rating" || row.payload.kind === "quick_rating"
          ? "quick_rating"
          : isScoreSubmissionType(row.type)
            ? row.type
            : "review";
      return {
        id: row.id,
        stationSlug: row.station_slug,
        kind,
        ratings: {
          schools: ratingOrNull(row.payload.ratings?.schools),
          bahCol: ratingOrNull(row.payload.ratings?.bahCol),
          housing: ratingOrNull(row.payload.ratings?.housing),
          childcare: ratingOrNull(row.payload.ratings?.childcare),
          spouseJobs: ratingOrNull(row.payload.ratings?.spouseJobs),
          efmp: ratingOrNull(row.payload.ratings?.efmp),
          community,
        },
        lived: row.payload.lived ?? "",
        kidsNotes: row.payload.kidsNotes ?? "",
        pros: row.payload.pros ?? "",
        cons: row.payload.cons ?? "",
        yearsStationed: row.payload.yearsStationed ?? null,
        familyStage: asStringArray(row.family_stage?.length ? row.family_stage : row.payload.familyStage),
        highlights: asStringArray(row.highlights?.length ? row.highlights : row.payload.highlights),
        watchouts: asStringArray(row.watchouts?.length ? row.watchouts : row.payload.watchouts),
        bestFor: asStringArray(row.best_for?.length ? row.best_for : row.payload.bestFor),
        wouldChooseAgain: row.would_choose_again ?? row.payload.wouldChooseAgain ?? null,
        communityRating: community,
        incomingTip: row.payload.incomingTip ?? "",
        wishKnew: row.payload.wishKnew ?? "",
        notes: row.payload.notes ?? "",
        livingPreference: row.living_preference ?? row.payload.livingPreference ?? null,
        offPostTags: readOffPostTags(row.off_post_tags, row.payload.offPostTags),
        localRecommendations: readLocalRecommendations(
          row.local_recommendations,
          row.payload.localRecommendations,
        ),
        createdAt: new Date(row.created_at).toISOString(),
      };
    });
  });
}

export async function recomputeStationAggregates(slug: string): Promise<void> {
  if (!hasDatabase()) return;
  const reviews = await getApprovedReviews(slug);
  if (reviews.length === 0) {
    await query(
      `UPDATE entries SET
         review_count = 0,
         avg_schools = NULL, avg_bah_col = NULL, avg_housing = NULL,
         avg_childcare = NULL, avg_spouse_jobs = NULL, avg_efmp = NULL,
         avg_community = NULL, avg_overall = NULL
       WHERE slug = $1`,
      [slug],
    );
    return;
  }

  const sums: Record<RatingKey, number> = {
    schools: 0,
    bahCol: 0,
    housing: 0,
    childcare: 0,
    spouseJobs: 0,
    efmp: 0,
    community: 0,
  };
  const counts: Record<RatingKey, number> = {
    schools: 0,
    bahCol: 0,
    housing: 0,
    childcare: 0,
    spouseJobs: 0,
    efmp: 0,
    community: 0,
  };
  for (const review of reviews) {
    for (const key of RATING_KEYS) {
      const value = review.ratings[key];
      if (value !== null) {
        sums[key] += value;
        counts[key] += 1;
      }
    }
  }
  const averages = RATING_KEYS.map((key) =>
    counts[key] > 0 ? sums[key] / counts[key] : null,
  );
  const scored = averages.filter((value): value is number => value !== null);
  const overall =
    scored.length > 0
      ? scored.reduce((total, value) => total + value, 0) / scored.length
      : null;

  await query(
    `UPDATE entries SET
       review_count = $2,
       avg_schools = $3, avg_bah_col = $4, avg_housing = $5,
       avg_childcare = $6, avg_spouse_jobs = $7, avg_efmp = $8,
       avg_community = $9, avg_overall = $10
     WHERE slug = $1`,
    [
      slug,
      reviews.length,
      averages[0],
      averages[1],
      averages[2],
      averages[3],
      averages[4],
      averages[5],
      averages[6],
      overall,
    ],
  );
}

async function readActiveSponsor(): Promise<ActiveSponsor | null> {
  // Shared across Vercel instances so the layout banner does not open Postgres
  // on every page view. Failures throw and are not stored in this cache.
  "use cache: remote";
  cacheLife({ stale: 60, revalidate: 120, expire: 300 });
  cacheTag(ACTIVE_SPONSOR_CACHE_TAG);

  if (!hasDatabase()) return null;
  try {
    await ensureSchema();
    const rows = await queryRead<{
      slug: string;
      name: string;
      tagline: string | null;
      target_url: string;
    }>(
      `SELECT slug, name, tagline, target_url
       FROM sponsor_weeks
       WHERE active = TRUE
       ORDER BY week_start DESC NULLS LAST, id DESC
       LIMIT 1`,
    );
    const row = rows[0];
    if (!row) return null;
    return {
      slug: row.slug,
      name: row.name,
      tagline: row.tagline,
      targetUrl: row.target_url,
    };
  } catch (error) {
    // Log the original driver error here. Cached throws are rewritten in production.
    await logError("getActiveSponsor", error);
    throw error;
  }
}

export async function getActiveSponsor(): Promise<ActiveSponsor | null> {
  try {
    return await readActiveSponsor();
  } catch {
    return null;
  }
}

export async function getPublicStats(): Promise<{
  stations: number;
  pageviews: number;
  subscribers: number;
  pageviews30d: number;
}> {
  const fallback = {
    stations: STATIONS.length,
    pageviews: 0,
    subscribers: 0,
    pageviews30d: 0,
  };
  return withDb("getPublicStats", fallback, async () => {
    const [stations, pageviews, subscribers, recent] = await Promise.all([
      queryRead<{ count: string }>(`SELECT COUNT(*)::text AS count FROM entries`),
      queryRead<{ count: string }>(humanPageviewCountSql()),
      queryRead<{ count: string }>(`SELECT COUNT(*)::text AS count FROM signups`),
      queryRead<{ count: string }>(
        humanPageviewCountSql(`created_at >= NOW() - INTERVAL '30 days'`),
      ),
    ]);
    return {
      stations: Number(stations[0]?.count ?? STATIONS.length),
      pageviews: Number(pageviews[0]?.count ?? 0),
      subscribers: Number(subscribers[0]?.count ?? 0),
      pageviews30d: Number(recent[0]?.count ?? 0),
    };
  });
}

export { logError };
