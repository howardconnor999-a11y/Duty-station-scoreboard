import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, hasDatabase, logError, query } from "@/lib/db";
import { recomputeStationAggregates } from "@/lib/stations";
import { isScoreSubmissionType } from "@/lib/types";

export async function POST(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      id?: number;
      action?: "approve" | "reject";
    };
    if (!body.id || (body.action !== "approve" && body.action !== "reject")) {
      return NextResponse.json(
        { error: "Provide id and action approve|reject" },
        { status: 400 },
      );
    }

    await ensureSchema();
    const status = body.action === "approve" ? "approved" : "rejected";
    const rows = await query<{
      id: number;
      type: string;
      station_slug: string | null;
    }>(
      `UPDATE submissions
       SET status = $2, reviewed_at = NOW()
       WHERE id = $1
       RETURNING id, type, station_slug`,
      [body.id, status],
    );
    const submission = rows[0];
    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    await query(
      `UPDATE reviews
       SET status = $2, reviewed_at = NOW()
       WHERE submission_id = $1`,
      [body.id, status],
    );

    if (
      body.action === "approve" &&
      isScoreSubmissionType(submission.type) &&
      submission.station_slug
    ) {
      await recomputeStationAggregates(submission.station_slug);
    }

    return NextResponse.json({ ok: true, submission });
  } catch (error) {
    await logError("admin-approve", error);
    return NextResponse.json({ error: "Unable to update submission" }, { status: 500 });
  }
}
