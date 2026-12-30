import { attachDatabasePool } from "@vercel/functions";
import { Pool, type QueryResultRow } from "pg";
import { STATIONS } from "@/data/stations";
import { withTransientRetry } from "@/lib/db-retry";

let pool: Pool | null = null;
let schemaPromise: Promise<void> | null = null;

/** Per warm Fluid instance. Home stats run four reads in parallel, so keep this above 1. */
export const POOL_MAX = 5;
/** Short idle timeout so attachDatabasePool can close clients before Vercel suspends the instance. */
export const POOL_IDLE_TIMEOUT_MS = 5_000;
/**
 * Production still hit the previous 10s cap while Neon woke from autosuspend.
 * 20s covers a slow cold start plus the iad1 → us-west-2 hop.
 */
export const POOL_CONNECTION_TIMEOUT_MS = 20_000;

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function sslForUrl(url: string) {
  if (url.includes("localhost") || url.includes("127.0.0.1")) return undefined;
  if (url.includes("sslmode=disable")) return undefined;
  return { rejectUnauthorized: false };
}

export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      ssl: sslForUrl(url),
      max: POOL_MAX,
      idleTimeoutMillis: POOL_IDLE_TIMEOUT_MS,
      connectionTimeoutMillis: POOL_CONNECTION_TIMEOUT_MS,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10_000,
    });
    pool.on("error", (error) => {
      console.error("[db] idle client error", error);
    });
    // Fluid suspends freeze idleTimeoutMillis timers. Keep the instance alive
    // just long enough for the pool to close idle clients before suspension.
    attachDatabasePool(pool);
  }
  return pool;
}

export async function logError(source: string, error: unknown): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack ?? null : null;
  console.error(`[${source}]`, message);
  const db = getPool();
  if (!db) return;
  try {
    await db.query(
      `INSERT INTO errors (source, message, stack) VALUES ($1, $2, $3)`,
      [source, message.slice(0, 2000), stack?.slice(0, 4000) ?? null],
    );
  } catch (logFailure) {
    console.error("[errors] failed to persist", logFailure);
  }
}

async function runQuery<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const db = getPool();
  if (!db) return [];
  const result = await db.query<T>(text, params);
  return result.rows;
}

/** Writes and other non-idempotent statements. Never retries. */
export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  return runQuery<T>(text, params);
}

/** Idempotent reads. Retries once after a short backoff on transient connection or shutdown/restart errors. */
export async function queryRead<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  return withTransientRetry(() => runQuery<T>(text, params));
}

async function initializeSchema(db: Pool): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS entries (
          id SERIAL PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          aliases TEXT[] NOT NULL DEFAULT '{}',
          location_label TEXT NOT NULL,
          state TEXT NOT NULL,
          country TEXT NOT NULL,
          region TEXT NOT NULL,
          conus BOOLEAN NOT NULL,
          major_units TEXT[] NOT NULL DEFAULT '{}',
          school_districts TEXT[] NOT NULL DEFAULT '{}',
          school_snapshot TEXT,
          housing_notes TEXT,
          medical_notes TEXT,
          official_url TEXT,
          featured BOOLEAN NOT NULL DEFAULT FALSE,
          review_count INTEGER NOT NULL DEFAULT 0,
          avg_schools NUMERIC,
          avg_bah_col NUMERIC,
          avg_housing NUMERIC,
          avg_childcare NUMERIC,
          avg_spouse_jobs NUMERIC,
          avg_efmp NUMERIC,
          avg_community NUMERIC,
          avg_overall NUMERIC,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS submissions (
          id SERIAL PRIMARY KEY,
          type TEXT NOT NULL DEFAULT 'review',
          status TEXT NOT NULL DEFAULT 'pending',
          station_slug TEXT,
          payload JSONB NOT NULL DEFAULT '{}'::jsonb,
          family_stage TEXT[] NOT NULL DEFAULT '{}',
          highlights TEXT[] NOT NULL DEFAULT '{}',
          watchouts TEXT[] NOT NULL DEFAULT '{}',
          best_for TEXT[] NOT NULL DEFAULT '{}',
          would_choose_again TEXT,
          community_rating INTEGER,
          living_preference TEXT,
          off_post_tags JSONB,
          local_recommendations JSONB,
          client_session_id TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          reviewed_at TIMESTAMPTZ
        );

        CREATE TABLE IF NOT EXISTS reviews (
          id SERIAL PRIMARY KEY,
          submission_id INTEGER,
          station_slug TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          living_preference TEXT,
          off_post_tags JSONB,
          local_recommendations JSONB,
          payload JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          reviewed_at TIMESTAMPTZ
        );

        CREATE TABLE IF NOT EXISTS signups (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS zero_result_searches (
          id SERIAL PRIMARY KEY,
          query TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS pageviews (
          id SERIAL PRIMARY KEY,
          path TEXT NOT NULL,
          referrer TEXT,
          user_agent TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS sponsor_weeks (
          id SERIAL PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          tagline TEXT,
          target_url TEXT NOT NULL,
          week_start DATE,
          week_end DATE,
          active BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS sponsor_clicks (
          id SERIAL PRIMARY KEY,
          sponsor_slug TEXT NOT NULL,
          referrer TEXT,
          user_agent TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS errors (
          id SERIAL PRIMARY KEY,
          source TEXT,
          message TEXT NOT NULL,
          stack TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS station_questions (
          id SERIAL PRIMARY KEY,
          station_slug TEXT NOT NULL,
          author_name TEXT,
          author_email TEXT,
          body TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS station_answers (
          id SERIAL PRIMARY KEY,
          question_id INTEGER NOT NULL REFERENCES station_questions(id),
          author_name TEXT,
          author_email TEXT,
          body TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await db.query(`
        ALTER TABLE entries ADD COLUMN IF NOT EXISTS avg_community NUMERIC;
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS family_stage TEXT[] DEFAULT '{}';
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS highlights TEXT[] DEFAULT '{}';
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS watchouts TEXT[] DEFAULT '{}';
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS best_for TEXT[] DEFAULT '{}';
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS would_choose_again TEXT;
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS community_rating INTEGER;
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS living_preference TEXT;
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS off_post_tags JSONB;
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS local_recommendations JSONB;
        ALTER TABLE submissions ADD COLUMN IF NOT EXISTS client_session_id TEXT;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS living_preference TEXT;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS off_post_tags JSONB;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS local_recommendations JSONB;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS submission_id INTEGER;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS station_slug TEXT;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS payload JSONB DEFAULT '{}'::jsonb;
        ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
        ALTER TABLE station_questions ADD COLUMN IF NOT EXISTS station_slug TEXT;
        ALTER TABLE station_questions ADD COLUMN IF NOT EXISTS author_name TEXT;
        ALTER TABLE station_questions ADD COLUMN IF NOT EXISTS author_email TEXT;
        ALTER TABLE station_questions ADD COLUMN IF NOT EXISTS body TEXT;
        ALTER TABLE station_questions ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
        ALTER TABLE station_questions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
        ALTER TABLE station_answers ADD COLUMN IF NOT EXISTS question_id INTEGER;
        ALTER TABLE station_answers ADD COLUMN IF NOT EXISTS author_name TEXT;
        ALTER TABLE station_answers ADD COLUMN IF NOT EXISTS author_email TEXT;
        ALTER TABLE station_answers ADD COLUMN IF NOT EXISTS body TEXT;
        ALTER TABLE station_answers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
        ALTER TABLE station_answers ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      `);

      await db.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS submissions_client_session_id_uidx
        ON submissions (client_session_id)
        WHERE client_session_id IS NOT NULL
      `);

      for (const station of STATIONS) {
        await db.query(
          `INSERT INTO entries (
            slug, name, aliases, location_label, state, country, region, conus,
            major_units, school_districts, school_snapshot, housing_notes,
            medical_notes, official_url, featured
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15
          )
          ON CONFLICT (slug) DO NOTHING`,
          [
            station.slug,
            station.name,
            station.aliases,
            station.locationLabel,
            station.state,
            station.country,
            station.region,
            station.conus,
            station.majorUnits,
            station.schoolDistricts,
            station.schoolSnapshot,
            station.housingNotes,
            station.medicalNotes,
            station.officialUrl,
            station.featured,
          ],
        );
      }
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

export async function ensureSchema(): Promise<boolean> {
  const db = getPool();
  if (!db) return false;
  // Schema setup is idempotent (IF NOT EXISTS / ON CONFLICT DO NOTHING).
  // A failed init clears schemaPromise so this retry can run setup again after a restart.
  await withTransientRetry(() => initializeSchema(db));
  return true;
}

export async function withDb<T>(
  source: string,
  fallback: T,
  fn: () => Promise<T>,
): Promise<T> {
  if (!hasDatabase()) return fallback;
  try {
    await ensureSchema();
    return await fn();
  } catch (error) {
    await logError(source, error);
    return fallback;
  }
}
