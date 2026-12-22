import { NextResponse } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError } from "@/lib/db";
import { isValidEmailFormat, normalizeEmail, sendOwnerEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      company?: string;
      email?: string;
      website?: string;
      notes?: string;
    };
    const name = body.name?.trim() ?? "";
    const company = body.company?.trim() ?? "";
    const email = normalizeEmail(body.email ?? "");
    const website = body.website?.trim() ?? "";
    const notes = body.notes?.trim() ?? "";

    if (!name || !company || !isValidEmailFormat(email)) {
      return NextResponse.json(
        { error: "Name, company, and a valid email are required." },
        { status: 400 },
      );
    }

    if (!hasDatabase()) {
      return NextResponse.json(
        { error: "Inquiry storage is not connected yet." },
        { status: 503 },
      );
    }

    await ensureSchema();
    const inserted = await getPool()?.query<{ id: number }>(
      `INSERT INTO submissions (type, status, payload)
       VALUES ('sponsor_inquiry', 'pending', $1::jsonb)
       RETURNING id`,
      [JSON.stringify({ name, company, email, website, notes })],
    );
    const id = inserted?.rows[0]?.id ?? Date.now();

    try {
      await sendOwnerEmail({
        subject: `Sponsor inquiry from ${company}`,
        idempotencyKey: `sponsor-inquiry/${id}`,
        text: `${name} (${company})\n${email}\n${website}\n\n${notes}`,
        html: `<p><strong>${name}</strong> (${company})</p><p>${email}<br/>${website}</p><p>${notes}</p>`,
      });
    } catch (error) {
      await logError("sponsor-inquiry-email", error);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("sponsor-inquiry", error);
    return NextResponse.json({ error: "Unable to save inquiry." }, { status: 500 });
  }
}
