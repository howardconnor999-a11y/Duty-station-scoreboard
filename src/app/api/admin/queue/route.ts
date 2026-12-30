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
    const submissions = await queryRead<{
      id: number;
      type: string;
      status: string;
      station_slug: string | null;
      payload: Record<string, unknown>;
      family_stage: string[];
      highlights: string[];
      watchouts: string[];
      best_for: string[];
      would_choose_again: string | null;
      community_rating: number | null;
      living_preference: string | null;
      off_post_tags: unknown;
      local_recommendations: unknown;
      created_at: Date;
    }>(
      `SELECT id, type, status, station_slug, payload, family_stage, highlights,
              watchouts, best_for, would_choose_again, community_rating,
              living_preference, off_post_tags, local_recommendations, created_at
       FROM submissions
       WHERE status = 'pending'
       ORDER BY created_at ASC`,
    );
    return NextResponse.json({
      submissions: submissions.map((submission) => ({
        ...submission,
        kind:
          submission.type === "quick_rating" ||
          submission.payload?.kind === "quick_rating"
            ? "quick_rating"
            : submission.type,
        label:
          submission.type === "quick_rating" ||
          submission.payload?.kind === "quick_rating"
            ? "Quick rating"
            : submission.type === "station_suggestion"
              ? "Station suggestion"
              : "Full review",
      })),
    });
  } catch (error) {
    await logError("admin-queue", error);
    return NextResponse.json({ error: "Unable to load queue" }, { status: 500 });
  }
}
