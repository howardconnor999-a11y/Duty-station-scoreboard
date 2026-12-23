import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, hasDatabase, logError, query, queryRead } from "@/lib/db";

export async function GET(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ questions: [], answers: [] });
  }

  try {
    await ensureSchema();
    const [questions, answers] = await Promise.all([
      queryRead(
        `SELECT id, station_slug, author_name, author_email, body, status, created_at
         FROM station_questions
         WHERE status IN ('pending', 'approved')
         ORDER BY created_at DESC`,
      ),
      queryRead(
        `SELECT id, question_id, author_name, author_email, body, status, created_at
         FROM station_answers
         WHERE status IN ('pending', 'approved')
         ORDER BY created_at DESC`,
      ),
    ]);
    return NextResponse.json({ questions, answers });
  } catch (error) {
    await logError("admin-questions-get", error);
    return NextResponse.json({ error: "Unable to load questions" }, { status: 500 });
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
      id?: number;
      type?: "question" | "answer";
      action?: "approve" | "reject";
    };
    if (
      !body.id ||
      (body.type !== "question" && body.type !== "answer") ||
      (body.action !== "approve" && body.action !== "reject")
    ) {
      return NextResponse.json(
        { error: "Provide id, type question|answer, and action approve|reject" },
        { status: 400 },
      );
    }

    await ensureSchema();
    const status = body.action === "approve" ? "approved" : "rejected";
    const rows =
      body.type === "question"
        ? await query<{ id: number; status: string }>(
            `UPDATE station_questions SET status = $2 WHERE id = $1 RETURNING id, status`,
            [body.id, status],
          )
        : await query<{ id: number; status: string }>(
            `UPDATE station_answers SET status = $2 WHERE id = $1 RETURNING id, status`,
            [body.id, status],
          );
    if (!rows[0]) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, item: rows[0] });
  } catch (error) {
    await logError("admin-questions-post", error);
    return NextResponse.json({ error: "Unable to update question" }, { status: 500 });
  }
}
