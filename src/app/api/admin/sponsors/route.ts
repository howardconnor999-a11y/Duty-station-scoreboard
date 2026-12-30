import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, getPool, hasDatabase, logError, query, queryRead } from "@/lib/db";
import { ACTIVE_SPONSOR_CACHE_TAG } from "@/lib/stations";

export async function GET(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ sponsors: [] });
  }
  try {
    await ensureSchema();
    const sponsors = await queryRead(
      `SELECT s.*, COALESCE(c.clicks, 0)::int AS clicks
       FROM sponsor_weeks s
       LEFT JOIN (
         SELECT sponsor_slug, COUNT(*) AS clicks
         FROM sponsor_clicks
         GROUP BY sponsor_slug
       ) c ON c.sponsor_slug = s.slug
       ORDER BY s.active DESC, s.week_start DESC NULLS LAST, s.id DESC`,
    );
    return NextResponse.json({ sponsors });
  } catch (error) {
    await logError("admin-sponsors-get", error);
    return NextResponse.json({ error: "Unable to load sponsors" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      slug?: string;
      name?: string;
      tagline?: string;
      targetUrl?: string;
      weekStart?: string;
      weekEnd?: string;
      active?: boolean;
    };
    if (!body.slug || !body.name || !body.targetUrl) {
      return NextResponse.json(
        { error: "slug, name, and targetUrl are required" },
        { status: 400 },
      );
    }

    await ensureSchema();
    if (body.active) {
      await getPool()?.query(`UPDATE sponsor_weeks SET active = FALSE`);
    }
    const rows = await query(
      `INSERT INTO sponsor_weeks (slug, name, tagline, target_url, week_start, week_end, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         tagline = EXCLUDED.tagline,
         target_url = EXCLUDED.target_url,
         week_start = EXCLUDED.week_start,
         week_end = EXCLUDED.week_end,
         active = EXCLUDED.active
       RETURNING *`,
      [
        body.slug,
        body.name,
        body.tagline ?? null,
        body.targetUrl,
        body.weekStart ?? null,
        body.weekEnd ?? null,
        Boolean(body.active),
      ],
    );
    revalidateTag(ACTIVE_SPONSOR_CACHE_TAG, { expire: 0 });
    return NextResponse.json({ sponsor: rows[0] });
  } catch (error) {
    await logError("admin-sponsors-post", error);
    return NextResponse.json({ error: "Unable to save sponsor" }, { status: 500 });
  }
}
