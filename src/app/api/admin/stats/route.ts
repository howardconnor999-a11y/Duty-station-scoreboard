import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, hasDatabase, logError, queryRead } from "@/lib/db";

async function count(sql: string): Promise<number> {
  const rows = await queryRead<{ count: string }>(sql);
  return Number(rows[0]?.count ?? 0);
}

export async function GET(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({
      entries: 0,
      approvedReviews: 0,
      pendingSubmissions: 0,
      signups: 0,
      pageviews7d: 0,
      pageviews30d: 0,
      pageviewsTotal: 0,
      sponsorClicks: 0,
      pending_questions: 0,
      pending_answers: 0,
      recentErrors: [],
    });
  }

  try {
    await ensureSchema();
    const [
      entries,
      approvedReviews,
      pendingSubmissions,
      signups,
      pageviews7d,
      pageviews30d,
      pageviewsTotal,
      sponsorClicks,
      pendingQuestions,
      pendingAnswers,
      recentErrors,
    ] = await Promise.all([
      count(`SELECT COUNT(*)::text AS count FROM entries`),
      count(
        `SELECT COUNT(*)::text AS count FROM submissions WHERE type = 'review' AND status = 'approved'`,
      ),
      count(`SELECT COUNT(*)::text AS count FROM submissions WHERE status = 'pending'`),
      count(`SELECT COUNT(*)::text AS count FROM signups`),
      count(
        `SELECT COUNT(*)::text AS count FROM pageviews WHERE created_at >= NOW() - INTERVAL '7 days'`,
      ),
      count(
        `SELECT COUNT(*)::text AS count FROM pageviews WHERE created_at >= NOW() - INTERVAL '30 days'`,
      ),
      count(`SELECT COUNT(*)::text AS count FROM pageviews`),
      count(`SELECT COUNT(*)::text AS count FROM sponsor_clicks`),
      count(`SELECT COUNT(*)::text AS count FROM station_questions WHERE status = 'pending'`),
      count(`SELECT COUNT(*)::text AS count FROM station_answers WHERE status = 'pending'`),
      queryRead(
        `SELECT id, source, message, created_at FROM errors ORDER BY created_at DESC LIMIT 20`,
      ),
    ]);

    return NextResponse.json({
      entries,
      approvedReviews,
      pendingSubmissions,
      signups,
      pageviews7d,
      pageviews30d,
      pageviewsTotal,
      sponsorClicks,
      pending_questions: pendingQuestions,
      pending_answers: pendingAnswers,
      recentErrors,
    });
  } catch (error) {
    await logError("admin-stats", error);
    return NextResponse.json({ error: "Unable to load stats" }, { status: 500 });
  }
}
