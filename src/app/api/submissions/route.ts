import { NextResponse } from "next/server";
import { STATIONS } from "@/data/stations";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import { RATING_KEYS, type RatingKey } from "@/lib/types";

function validRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: string;
      stationSlug?: string | null;
      suggestedName?: string;
      ratings?: Partial<Record<RatingKey, number>>;
      lived?: string;
      kidsNotes?: string;
      pros?: string;
      cons?: string;
      yearsStationed?: string;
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
        if (!validRating(body.ratings?.[key])) {
          return NextResponse.json(
            { error: "Rate every category from 1 to 5." },
            { status: 400 },
          );
        }
      }
      if (!body.pros?.trim() || !body.cons?.trim()) {
        return NextResponse.json(
          { error: "Pros and cons are required." },
          { status: 400 },
        );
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

    await ensureSchema();
    await getPool()?.query(
      `INSERT INTO submissions (type, status, station_slug, payload)
       VALUES ($1, 'pending', $2, $3::jsonb)`,
      [
        type,
        type === "review" ? body.stationSlug : null,
        JSON.stringify({
          suggestedName: body.suggestedName ?? null,
          ratings: body.ratings ?? null,
          lived: body.lived ?? null,
          kidsNotes: body.kidsNotes ?? "",
          pros: body.pros ?? "",
          cons: body.cons ?? "",
          yearsStationed: body.yearsStationed ?? null,
        }),
      ],
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("submissions", error);
    return NextResponse.json({ error: "Unable to save submission." }, { status: 500 });
  }
}
