import { NextResponse } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";

const BOT_RE =
  /bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|bingpreview/i;

export async function POST(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    if (BOT_RE.test(userAgent)) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const body = (await request.json()) as { path?: string; referrer?: string | null };
    const path = body.path?.trim() ?? "";
    if (!path.startsWith("/") || path.startsWith("/api")) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    if (!hasDatabase()) {
      return NextResponse.json({ ok: true, stored: false });
    }

    await ensureSchema();
    await getPool()?.query(
      `INSERT INTO pageviews (path, referrer, user_agent) VALUES ($1, $2, $3)`,
      [path.slice(0, 300), body.referrer ?? request.headers.get("referer"), userAgent.slice(0, 400)],
    );
    return NextResponse.json({ ok: true, stored: true });
  } catch (error) {
    await logError("pageview", error);
    return NextResponse.json({ error: "Unable to log pageview" }, { status: 500 });
  }
}
