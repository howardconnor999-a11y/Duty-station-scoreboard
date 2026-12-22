import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, hasDatabase, logError, query } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const itemId = Number(id);
    const body = (await request.json()) as {
      type?: "question" | "answer";
      action?: "approve" | "reject";
    };
    if (
      !Number.isInteger(itemId) ||
      (body.type !== "question" && body.type !== "answer") ||
      (body.action !== "approve" && body.action !== "reject")
    ) {
      return NextResponse.json(
        { error: "Provide type question|answer and action approve|reject" },
        { status: 400 },
      );
    }

    await ensureSchema();
    const status = body.action === "approve" ? "approved" : "rejected";
    const rows =
      body.type === "question"
        ? await query<{ id: number; status: string }>(
            `UPDATE station_questions SET status = $2 WHERE id = $1 RETURNING id, status`,
            [itemId, status],
          )
        : await query<{ id: number; status: string }>(
            `UPDATE station_answers SET status = $2 WHERE id = $1 RETURNING id, status`,
            [itemId, status],
          );
    if (!rows[0]) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, item: rows[0] });
  } catch (error) {
    await logError("admin-questions-patch", error);
    return NextResponse.json({ error: "Unable to update question" }, { status: 500 });
  }
}
