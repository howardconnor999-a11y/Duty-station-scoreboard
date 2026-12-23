import { NextResponse } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError, queryRead } from "@/lib/db";

export async function GET(
  request: Request,
  context: { params: Promise<{ sponsor: string }> },
) {
  const { sponsor } = await context.params;
  const fallback = NextResponse.redirect(new URL("/", request.url), 302);

  if (!hasDatabase()) return fallback;

  try {
    await ensureSchema();
    const rows = await queryRead<{ target_url: string }>(
      `SELECT target_url FROM sponsor_weeks WHERE slug = $1 LIMIT 1`,
      [sponsor],
    );
    const target = rows[0]?.target_url;
    const db = getPool();
    if (db) {
      await db.query(
        `INSERT INTO sponsor_clicks (sponsor_slug, referrer, user_agent)
         VALUES ($1, $2, $3)`,
        [
          sponsor,
          request.headers.get("referer"),
          request.headers.get("user-agent"),
        ],
      );
    }
    if (!target) return fallback;
    return NextResponse.redirect(target, 302);
  } catch (error) {
    await logError("go-sponsor", error);
    return fallback;
  }
}
