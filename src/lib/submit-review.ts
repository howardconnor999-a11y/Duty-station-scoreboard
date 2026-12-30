import { NextResponse } from "next/server";
import { STATIONS } from "@/data/stations";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import {
  ALL_OFF_POST_TAGS,
  BEST_FOR_OPTIONS,
  FAMILY_STAGES,
  HIGHLIGHT_OPTIONS,
  LIVED_OPTIONS,
  LIVING_PREFERENCE_OPTIONS,
  OFF_POST_TAG_GROUPS,
  WATCHOUT_OPTIONS,
  WOULD_CHOOSE_OPTIONS,
  type OffPostTagGroup,
} from "@/lib/review-options";
import { RATING_KEYS, type RatingKey } from "@/lib/types";

function validRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

function cleanList(value: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value.filter(
        (item): item is string => typeof item === "string" && allowed.includes(item),
      ),
    ),
  );
}

function cleanText(value: unknown, max = 2000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const FORM_SESSION_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function cleanFormSessionId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return FORM_SESSION_ID_RE.test(trimmed) ? trimmed.toLowerCase() : null;
}

function cleanOffPostTags(value: unknown) {
  const source =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    livingVibe: cleanList(source.livingVibe, OFF_POST_TAG_GROUPS.livingVibe),
    groceries: cleanList(source.groceries, OFF_POST_TAG_GROUPS.groceries),
    restaurants: cleanList(source.restaurants, OFF_POST_TAG_GROUPS.restaurants),
    activities: cleanList(source.activities, OFF_POST_TAG_GROUPS.activities),
    essentials: cleanList(source.essentials, OFF_POST_TAG_GROUPS.essentials),
  };
}

function cleanLocalRecommendations(value: unknown) {
  const source =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    neighborhoods: cleanText(source.neighborhoods, 240),
    groceries: cleanText(source.groceries, 240),
    restaurants: cleanText(source.restaurants, 240),
    familyActivities: cleanText(
      source.familyActivities ?? source.family_activities,
      240,
    ),
    extraTips: cleanText(source.extraTips ?? source.extra_tips, 240),
  };
}

export async function handleReviewSubmission(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: string;
      stationSlug?: string | null;
      suggestedName?: string;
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
      incomingTip?: string;
      wishKnew?: string;
      notes?: string;
      livingPreference?: string | null;
      offPostTags?: Partial<Record<OffPostTagGroup, string[]>>;
      localRecommendations?: Record<string, unknown>;
      formSessionId?: string;
      company_website?: string;
    };

    if (body.company_website) {
      return NextResponse.json({ ok: true });
    }

    const type = body.type === "station_suggestion" ? "station_suggestion" : "review";

    if (type === "review") {
      const slug = body.stationSlug ?? "";
      if (!STATIONS.some((station) => station.slug === slug)) {
        return NextResponse.json({ error: "Choose a listed station." }, { status: 400 });
      }
      for (const key of RATING_KEYS) {
        const value = body.ratings?.[key];
        if (value !== null && value !== undefined && !validRating(value)) {
          return NextResponse.json(
            { error: "Ratings must be 1 to 5, or skipped." },
            { status: 400 },
          );
        }
      }
    } else if (!body.suggestedName?.trim()) {
      return NextResponse.json(
        { error: "Enter the station name you want added." },
        { status: 400 },
      );
    }

    if (!hasDatabase()) {
      return NextResponse.json(
        { error: "Review storage is not connected yet." },
        { status: 503 },
      );
    }

    const ratings = Object.fromEntries(
      RATING_KEYS.map((key) => {
        const value = body.ratings?.[key];
        return [key, validRating(value) ? value : null];
      }),
    ) as Record<RatingKey, number | null>;

    const familyStage = cleanList(body.familyStage, FAMILY_STAGES);
    const highlights = cleanList(body.highlights, HIGHLIGHT_OPTIONS);
    const watchouts = cleanList(body.watchouts, WATCHOUT_OPTIONS);
    const bestFor = cleanList(body.bestFor, BEST_FOR_OPTIONS);
    const wouldChooseAgain =
      typeof body.wouldChooseAgain === "string" &&
      WOULD_CHOOSE_OPTIONS.includes(
        body.wouldChooseAgain as (typeof WOULD_CHOOSE_OPTIONS)[number],
      )
        ? body.wouldChooseAgain
        : null;
    const lived =
      typeof body.lived === "string" &&
      LIVED_OPTIONS.some((option) => option.value === body.lived)
        ? body.lived
        : null;
    const livingPreference =
      typeof body.livingPreference === "string" &&
      LIVING_PREFERENCE_OPTIONS.includes(
        body.livingPreference as (typeof LIVING_PREFERENCE_OPTIONS)[number],
      )
        ? body.livingPreference
        : null;
    const offPostTags = cleanOffPostTags(body.offPostTags);
    const localRecommendations = cleanLocalRecommendations(body.localRecommendations);
    const formSessionId = cleanFormSessionId(body.formSessionId);

    const payload = {
      suggestedName: body.suggestedName ?? null,
      ratings: type === "review" ? ratings : null,
      lived,
      kidsNotes: cleanText(body.kidsNotes),
      pros: cleanText(body.pros),
      cons: cleanText(body.cons),
      yearsStationed: cleanText(body.yearsStationed, 80) || null,
      familyStage,
      highlights,
      watchouts,
      bestFor,
      wouldChooseAgain,
      communityRating: ratings.community,
      incomingTip: cleanText(body.incomingTip),
      wishKnew: cleanText(body.wishKnew),
      notes: cleanText(body.notes),
      livingPreference,
      offPostTags,
      localRecommendations,
    };

    await ensureSchema();
    const pool = getPool();
    if (!pool) {
      return NextResponse.json(
        { error: "Review storage is not connected yet." },
        { status: 503 },
      );
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const stationSlug = type === "review" ? body.stationSlug ?? null : null;
      const payloadJson = JSON.stringify(payload);
      const offPostTagsJson = JSON.stringify(offPostTags);
      const localRecommendationsJson = JSON.stringify(localRecommendations);
      const submissionValues = [
        type,
        stationSlug,
        payloadJson,
        familyStage,
        highlights,
        watchouts,
        bestFor,
        wouldChooseAgain,
        ratings.community,
        livingPreference,
        offPostTagsJson,
        localRecommendationsJson,
      ];

      let submissionId: number | undefined;
      if (formSessionId) {
        const upserted = await client.query<{ id: number }>(
          `INSERT INTO submissions (
             type, status, station_slug, payload, family_stage, highlights,
             watchouts, best_for, would_choose_again, community_rating,
             living_preference, off_post_tags, local_recommendations, client_session_id
           ) VALUES ($1, 'pending', $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13)
           ON CONFLICT (client_session_id) WHERE client_session_id IS NOT NULL
           DO UPDATE SET
             type = EXCLUDED.type,
             station_slug = EXCLUDED.station_slug,
             payload = EXCLUDED.payload,
             family_stage = EXCLUDED.family_stage,
             highlights = EXCLUDED.highlights,
             watchouts = EXCLUDED.watchouts,
             best_for = EXCLUDED.best_for,
             would_choose_again = EXCLUDED.would_choose_again,
             community_rating = EXCLUDED.community_rating,
             living_preference = EXCLUDED.living_preference,
             off_post_tags = EXCLUDED.off_post_tags,
             local_recommendations = EXCLUDED.local_recommendations
           WHERE submissions.status = 'pending'
           RETURNING id`,
          [...submissionValues, formSessionId],
        );
        submissionId = upserted.rows[0]?.id;
        if (!submissionId) {
          const existing = await client.query<{ id: number }>(
            `SELECT id FROM submissions WHERE client_session_id = $1`,
            [formSessionId],
          );
          if (!existing.rows[0]?.id) {
            throw new Error("Session submission conflict could not be resolved.");
          }
          await client.query("COMMIT");
          return NextResponse.json({ ok: true });
        }
      } else {
        const inserted = await client.query<{ id: number }>(
          `INSERT INTO submissions (
             type, status, station_slug, payload, family_stage, highlights,
             watchouts, best_for, would_choose_again, community_rating,
             living_preference, off_post_tags, local_recommendations
           ) VALUES ($1, 'pending', $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb)
           RETURNING id`,
          submissionValues,
        );
        submissionId = inserted.rows[0]?.id;
      }

      if (type === "review" && submissionId) {
        const updatedReview = await client.query(
          `UPDATE reviews
           SET station_slug = $2,
               living_preference = $3,
               off_post_tags = $4::jsonb,
               local_recommendations = $5::jsonb,
               payload = $6::jsonb
           WHERE submission_id = $1 AND status = 'pending'`,
          [
            submissionId,
            stationSlug,
            livingPreference,
            offPostTagsJson,
            localRecommendationsJson,
            payloadJson,
          ],
        );
        if ((updatedReview.rowCount ?? 0) === 0) {
          const existingReview = await client.query(
            `SELECT id FROM reviews WHERE submission_id = $1`,
            [submissionId],
          );
          if ((existingReview.rowCount ?? 0) === 0) {
            await client.query(
              `INSERT INTO reviews (
                 submission_id, station_slug, status, living_preference,
                 off_post_tags, local_recommendations, payload
               ) VALUES ($1, $2, 'pending', $3, $4::jsonb, $5::jsonb, $6::jsonb)`,
              [
                submissionId,
                stationSlug,
                livingPreference,
                offPostTagsJson,
                localRecommendationsJson,
                payloadJson,
              ],
            );
          }
        }
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("submissions", error);
    return NextResponse.json({ error: "Unable to save submission." }, { status: 500 });
  }
}

const QUICK_RATING_SOURCES = new Set([
  "pdf",
  "home",
  "station",
  "pcs-guide",
  "submit",
]);

function cleanQuickRatingSource(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toLowerCase().slice(0, 40);
  return QUICK_RATING_SOURCES.has(trimmed) ? trimmed : null;
}

function emptyOffPostTags() {
  return {
    livingVibe: [] as string[],
    groceries: [] as string[],
    restaurants: [] as string[],
    activities: [] as string[],
    essentials: [] as string[],
  };
}

function emptyLocalRecommendations() {
  return {
    neighborhoods: "",
    groceries: "",
    restaurants: "",
    familyActivities: "",
    extraTips: "",
  };
}

export async function handleQuickRatingSubmission(request: Request) {
  try {
    const body = (await request.json()) as {
      stationSlug?: string | null;
      ratings?: Partial<Record<RatingKey, number | null>>;
      notes?: string;
      source?: string;
      formSessionId?: string;
      company_website?: string;
    };

    if (body.company_website) {
      return NextResponse.json({ ok: true });
    }

    const slug = body.stationSlug ?? "";
    if (!STATIONS.some((station) => station.slug === slug)) {
      return NextResponse.json({ error: "Choose a listed station." }, { status: 400 });
    }

    for (const key of RATING_KEYS) {
      const value = body.ratings?.[key];
      if (value !== null && value !== undefined && !validRating(value)) {
        return NextResponse.json(
          { error: "Ratings must be 1 to 5, or skipped." },
          { status: 400 },
        );
      }
    }

    const ratings = Object.fromEntries(
      RATING_KEYS.map((key) => {
        const value = body.ratings?.[key];
        return [key, validRating(value) ? value : null];
      }),
    ) as Record<RatingKey, number | null>;

    if (!RATING_KEYS.some((key) => ratings[key] !== null)) {
      return NextResponse.json(
        { error: "Rate at least one category." },
        { status: 400 },
      );
    }

    if (!hasDatabase()) {
      return NextResponse.json(
        { error: "Review storage is not connected yet." },
        { status: 503 },
      );
    }

    const notes = cleanText(body.notes, 140);
    const source = cleanQuickRatingSource(body.source);
    const formSessionId = cleanFormSessionId(body.formSessionId);
    const offPostTags = emptyOffPostTags();
    const localRecommendations = emptyLocalRecommendations();
    const payload = {
      kind: "quick_rating",
      source,
      suggestedName: null,
      ratings,
      lived: null,
      kidsNotes: "",
      pros: "",
      cons: "",
      yearsStationed: null,
      familyStage: [] as string[],
      highlights: [] as string[],
      watchouts: [] as string[],
      bestFor: [] as string[],
      wouldChooseAgain: null,
      communityRating: ratings.community,
      incomingTip: "",
      wishKnew: "",
      notes,
      livingPreference: null,
      offPostTags,
      localRecommendations,
    };

    await ensureSchema();
    const pool = getPool();
    if (!pool) {
      return NextResponse.json(
        { error: "Review storage is not connected yet." },
        { status: 503 },
      );
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const payloadJson = JSON.stringify(payload);
      const offPostTagsJson = JSON.stringify(offPostTags);
      const localRecommendationsJson = JSON.stringify(localRecommendations);
      const submissionValues = [
        "quick_rating",
        slug,
        payloadJson,
        [] as string[],
        [] as string[],
        [] as string[],
        [] as string[],
        null,
        ratings.community,
        null,
        offPostTagsJson,
        localRecommendationsJson,
      ];

      let submissionId: number | undefined;
      if (formSessionId) {
        const upserted = await client.query<{ id: number }>(
          `INSERT INTO submissions (
             type, status, station_slug, payload, family_stage, highlights,
             watchouts, best_for, would_choose_again, community_rating,
             living_preference, off_post_tags, local_recommendations, client_session_id
           ) VALUES ($1, 'pending', $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13)
           ON CONFLICT (client_session_id) WHERE client_session_id IS NOT NULL
           DO UPDATE SET
             type = EXCLUDED.type,
             station_slug = EXCLUDED.station_slug,
             payload = EXCLUDED.payload,
             family_stage = EXCLUDED.family_stage,
             highlights = EXCLUDED.highlights,
             watchouts = EXCLUDED.watchouts,
             best_for = EXCLUDED.best_for,
             would_choose_again = EXCLUDED.would_choose_again,
             community_rating = EXCLUDED.community_rating,
             living_preference = EXCLUDED.living_preference,
             off_post_tags = EXCLUDED.off_post_tags,
             local_recommendations = EXCLUDED.local_recommendations
           WHERE submissions.status = 'pending'
           RETURNING id`,
          [...submissionValues, formSessionId],
        );
        submissionId = upserted.rows[0]?.id;
        if (!submissionId) {
          const existing = await client.query<{ id: number }>(
            `SELECT id FROM submissions WHERE client_session_id = $1`,
            [formSessionId],
          );
          if (!existing.rows[0]?.id) {
            throw new Error("Session submission conflict could not be resolved.");
          }
          await client.query("COMMIT");
          return NextResponse.json({ ok: true });
        }
      } else {
        const inserted = await client.query<{ id: number }>(
          `INSERT INTO submissions (
             type, status, station_slug, payload, family_stage, highlights,
             watchouts, best_for, would_choose_again, community_rating,
             living_preference, off_post_tags, local_recommendations
           ) VALUES ($1, 'pending', $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb)
           RETURNING id`,
          submissionValues,
        );
        submissionId = inserted.rows[0]?.id;
      }

      if (submissionId) {
        const updatedReview = await client.query(
          `UPDATE reviews
           SET station_slug = $2,
               living_preference = $3,
               off_post_tags = $4::jsonb,
               local_recommendations = $5::jsonb,
               payload = $6::jsonb
           WHERE submission_id = $1 AND status = 'pending'`,
          [
            submissionId,
            slug,
            null,
            offPostTagsJson,
            localRecommendationsJson,
            payloadJson,
          ],
        );
        if ((updatedReview.rowCount ?? 0) === 0) {
          const existingReview = await client.query(
            `SELECT id FROM reviews WHERE submission_id = $1`,
            [submissionId],
          );
          if ((existingReview.rowCount ?? 0) === 0) {
            await client.query(
              `INSERT INTO reviews (
                 submission_id, station_slug, status, living_preference,
                 off_post_tags, local_recommendations, payload
               ) VALUES ($1, $2, 'pending', $3, $4::jsonb, $5::jsonb, $6::jsonb)`,
              [
                submissionId,
                slug,
                null,
                offPostTagsJson,
                localRecommendationsJson,
                payloadJson,
              ],
            );
          }
        }
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("quick-rating", error);
    return NextResponse.json({ error: "Unable to save rating." }, { status: 500 });
  }
}

export { ALL_OFF_POST_TAGS };
