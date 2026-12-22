import { NextResponse } from "next/server";
import { STATIONS } from "@/data/stations";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import {
  cleanQaBody,
  cleanQaEmail,
  cleanQaName,
  honeypotFilled,
} from "@/lib/qa-validate";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      stationSlug?: string;
      body?: string;
      authorName?: string;
      authorEmail?: string;
      website?: string;
    };

    if (honeypotFilled(body.website)) {
      return NextResponse.json({ ok: true });
    }

    const stationSlug = body.stationSlug?.trim() ?? "";
    const text = cleanQaBody(body.body);
    if (!STATIONS.some((station) => station.slug === stationSlug)) {
      return NextResponse.json({ error: "Choose a listed station." }, { status: 400 });
    }
    if (text.length < 10 || text.length > 1000) {
      return NextResponse.json(
        { error: "Questions must be 10 to 1000 characters." },
        { status: 400 },
      );
    }
    if (body.authorEmail?.trim() && !cleanQaEmail(body.authorEmail)) {
      return NextResponse.json({ error: "Enter a valid email or leave it blank." }, { status: 400 });
    }

    if (!hasDatabase()) {
      return NextResponse.json(
        { error: "Question storage is not connected yet." },
        { status: 503 },
      );
    }

    await ensureSchema();
    await getPool()?.query(
      `INSERT INTO station_questions (station_slug, author_name, author_email, body, status)
       VALUES ($1, $2, $3, $4, 'pending')`,
      [
        stationSlug,
        cleanQaName(body.authorName) ?? "Military family",
        cleanQaEmail(body.authorEmail),
        text,
      ],
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("questions", error);
    return NextResponse.json({ error: "Unable to save question." }, { status: 500 });
  }
}
