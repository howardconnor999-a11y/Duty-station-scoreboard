import { NextResponse } from "next/server";
import { STATIONS } from "@/data/stations";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import {
  BEST_FOR_OPTIONS,
  FAMILY_STAGES,
  HIGHLIGHT_OPTIONS,
  LIVED_OPTIONS,
  WATCHOUT_OPTIONS,
  WOULD_CHOOSE_OPTIONS,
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

export async function POST(request: Request) {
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

    await ensureSchema();
    await getPool()?.query(
      `INSERT INTO submissions (
         type, status, station_slug, payload, family_stage, highlights,
         watchouts, best_for, would_choose_again, community_rating
       ) VALUES ($1, 'pending', $2, $3::jsonb, $4, $5, $6, $7, $8, $9)`,
      [
        type,
        type === "review" ? body.stationSlug : null,
        JSON.stringify({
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
        }),
        familyStage,
        highlights,
        watchouts,
        bestFor,
        wouldChooseAgain,
        ratings.community,
      ],
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("submissions", error);
    return NextResponse.json({ error: "Unable to save submission." }, { status: 500 });
  }
}
