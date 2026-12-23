import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ensureSchema, hasDatabase, logError, queryRead } from "@/lib/db";

export async function GET(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;
  if (!hasDatabase()) {
    return NextResponse.json({ searches: [] });
  }
  try {
    await ensureSchema();
    const searches = await queryRead(
      `SELECT query, COUNT(*)::int AS count, MAX(created_at) AS last_seen
       FROM zero_result_searches
       GROUP BY query
       ORDER BY count DESC, last_seen DESC
       LIMIT 100`,
    );
    return NextResponse.json({ searches });
  } catch (error) {
    await logError("admin-searches", error);
    return NextResponse.json({ error: "Unable to load searches" }, { status: 500 });
  }
}
