import { NextResponse } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string };
    const queryText = body.query?.trim() ?? "";
    if (queryText.length < 2) {
      return NextResponse.json({ error: "Query too short" }, { status: 400 });
    }
    if (!hasDatabase()) {
      return NextResponse.json({ ok: true, stored: false });
    }
    await ensureSchema();
    await getPool()?.query(
      `INSERT INTO zero_result_searches (query) VALUES ($1)`,
      [queryText.slice(0, 200)],
    );
    return NextResponse.json({ ok: true, stored: true });
  } catch (error) {
    await logError("search-miss", error);
    return NextResponse.json({ error: "Unable to log search" }, { status: 500 });
  }
}
