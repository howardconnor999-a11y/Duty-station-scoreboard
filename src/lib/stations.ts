import { STATIONS, type StationSeed } from "@/data/stations";
import {
  RATING_KEYS,
  type ActiveSponsor,
  type ApprovedReview,
  type RatingAverages,
  type RatingKey,
  type StationRecord,
} from "@/lib/types";
import { hasDatabase, logError, query, withDb } from "@/lib/db";

const EMPTY_AVERAGES: RatingAverages = {
  schools: null,
  bahCol: null,
  housing: null,
  childcare: null,
  spouseJobs: null,
  efmp: null,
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
    },
    overall: toNumber(row.avg_overall),
  };
}

export async function getStations(): Promise<StationRecord[]> {
  return withDb("getStations", seedStations(), async () => {
    const rows = await query<EntryRow>(
      `SELECT slug, name, aliases, location_label, state, country, region, conus,
              major_units, school_districts, school_snapshot, housing_notes,
              medical_notes, official_url, featured, review_count, avg_schools,
              avg_bah_col, avg_housing, avg_childcare, avg_spouse_jobs, avg_efmp,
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
    const rows = await query<EntryRow>(
      `SELECT slug, name, aliases, location_label, state, country, region, conus,
              major_units, school_districts, school_snapshot, housing_notes,
              medical_notes, official_url, featured, review_count, avg_schools,
              avg_bah_col, avg_housing, avg_childcare, avg_spouse_jobs, avg_efmp,
              avg_overall
       FROM entries WHERE slug = $1`,
      [slug],
    );
    return rows[0] ? rowToRecord(rows[0]) : fallback;
  });
}

type ReviewRow = {
  id: number;
  station_slug: string;
  payload: {
    ratings?: Partial<Record<RatingKey, number>>;
    lived?: string;
    kidsNotes?: string;
    pros?: string;
    cons?: string;
    yearsStationed?: string;
  };
  created_at: Date;
};

export async function getApprovedReviews(
  slug: string,
): Promise<ApprovedReview[]> {
  return withDb("getApprovedReviews", [], async () => {
    const rows = await query<ReviewRow>(
      `SELECT id, station_slug, payload, created_at
       FROM submissions
       WHERE type = 'review' AND status = 'approved' AND station_slug = $1
       ORDER BY created_at DESC`,
      [slug],
    );
    return rows.map((row) => ({
      id: row.id,
      stationSlug: row.station_slug,
      ratings: {
        schools: Number(row.payload.ratings?.schools ?? 0),
        bahCol: Number(row.payload.ratings?.bahCol ?? 0),
        housing: Number(row.payload.ratings?.housing ?? 0),
        childcare: Number(row.payload.ratings?.childcare ?? 0),
        spouseJobs: Number(row.payload.ratings?.spouseJobs ?? 0),
        efmp: Number(row.payload.ratings?.efmp ?? 0),
      },
      lived: row.payload.lived ?? "",
      kidsNotes: row.payload.kidsNotes ?? "",
      pros: row.payload.pros ?? "",
      cons: row.payload.cons ?? "",
      yearsStationed: row.payload.yearsStationed ?? null,
      createdAt: new Date(row.created_at).toISOString(),
    }));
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
         avg_overall = NULL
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
  };
  for (const review of reviews) {
    for (const key of RATING_KEYS) {
      sums[key] += review.ratings[key];
    }
  }
  const count = reviews.length;
  const averages = RATING_KEYS.map((key) => sums[key] / count);
  const overall =
    averages.reduce((total, value) => total + value, 0) / averages.length;

  await query(
    `UPDATE entries SET
       review_count = $2,
       avg_schools = $3, avg_bah_col = $4, avg_housing = $5,
       avg_childcare = $6, avg_spouse_jobs = $7, avg_efmp = $8,
       avg_overall = $9
     WHERE slug = $1`,
    [
      slug,
      count,
      averages[0],
      averages[1],
      averages[2],
      averages[3],
      averages[4],
      averages[5],
      overall,
    ],
  );
}

export async function getActiveSponsor(): Promise<ActiveSponsor | null> {
  return withDb("getActiveSponsor", null, async () => {
    const rows = await query<{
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
  });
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
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM entries`),
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM pageviews`),
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM signups`),
      query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM pageviews
         WHERE created_at >= NOW() - INTERVAL '30 days'`,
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
