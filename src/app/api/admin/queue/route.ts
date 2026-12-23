import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, hasDatabase, logError, queryRead } from "@/lib/db";

export async function GET(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ submissions: [] });
  }
  try {
    await ensureSchema();
    const submissions = await queryRead(
      `SELECT id, type, status, station_slug, payload, family_stage, highlights,
              watchouts, best_for, would_choose_again, community_rating,
              living_preference, off_post_tags, local_recommendations, created_at
       FROM submissions
       WHERE status = 'pending'
       ORDER BY created_at ASC`,
    );
    return NextResponse.json({ submissions });
  } catch (error) {
    await logError("admin-queue", error);
    return NextResponse.json({ error: "Unable to load queue" }, { status: 500 });
  }
}
