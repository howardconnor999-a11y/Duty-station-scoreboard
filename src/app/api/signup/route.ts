import { NextResponse } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import {
  addResendAudienceContact,
  isBlockedSignupEmail,
  isValidEmailFormat,
  normalizeEmail,
} from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = normalizeEmail(body.email ?? "");
    if (!isValidEmailFormat(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 },
      );
    }
    if (isBlockedSignupEmail(email)) {
      return NextResponse.json(
        { error: "Please use a permanent email address." },
        { status: 400 },
      );
    }

    if (!hasDatabase()) {
      return NextResponse.json(
        { error: "Signup storage is not connected yet." },
        { status: 503 },
      );
    }

    await ensureSchema();
    await getPool()?.query(
      `INSERT INTO signups (email) VALUES ($1)
       ON CONFLICT (email) DO NOTHING`,
      [email],
    );

    try {
      await addResendAudienceContact(email);
    } catch (error) {
      await logError("signup-resend", error);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("signup", error);
    return NextResponse.json({ error: "Unable to save signup." }, { status: 500 });
  }
}
