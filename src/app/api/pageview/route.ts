import { NextResponse, userAgent } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import { shouldSkipPageview } from "@/lib/pageview-filter";

function skipped() {
  return NextResponse.json({ ok: true, skipped: true });
}

export async function GET() {
  return skipped();
}

export async function HEAD() {
  return new NextResponse(null, { status: 204 });
}

export async function POST(request: Request) {
  try {
    const ua = userAgent(request);
    if (
      ua.isBot ||
      shouldSkipPageview({
        method: request.method,
        userAgent: request.headers.get("user-agent"),
        headers: request.headers,
      })
    ) {
      return skipped();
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
      [
        path.slice(0, 300),
        body.referrer ?? request.headers.get("referer"),
        (request.headers.get("user-agent") ?? "").slice(0, 400),
      ],
    );
    return NextResponse.json({ ok: true, stored: true });
  } catch (error) {
    await logError("pageview", error);
    return NextResponse.json({ error: "Unable to log pageview" }, { status: 500 });
  }
}
