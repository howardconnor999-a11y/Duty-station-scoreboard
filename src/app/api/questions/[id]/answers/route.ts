import { NextResponse } from "next/server";
import { ensureSchema, getPool, hasDatabase, logError, queryRead } from "@/lib/db";
import {
  cleanQaBody,
  cleanQaEmail,
  cleanQaName,
  honeypotFilled,
} from "@/lib/qa-validate";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const questionId = Number(id);
    if (!Number.isInteger(questionId) || questionId < 1) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const body = (await request.json()) as {
      body?: string;
      authorName?: string;
      authorEmail?: string;
      website?: string;
    };

    if (honeypotFilled(body.website)) {
      return NextResponse.json({ ok: true });
    }

    const text = cleanQaBody(body.body);
    if (text.length < 10 || text.length > 1000) {
      return NextResponse.json(
        { error: "Answers must be 10 to 1000 characters." },
        { status: 400 },
      );
    }
    if (body.authorEmail?.trim() && !cleanQaEmail(body.authorEmail)) {
      return NextResponse.json({ error: "Enter a valid email or leave it blank." }, { status: 400 });
    }

    if (!hasDatabase()) {
      return NextResponse.json(
        { error: "Answer storage is not connected yet." },
        { status: 503 },
      );
    }

    await ensureSchema();
    const questions = await queryRead<{ id: number; status: string }>(
      `SELECT id, status FROM station_questions WHERE id = $1`,
      [questionId],
    );
    const question = questions[0];
    if (!question || question.status !== "approved") {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    await getPool()?.query(
      `INSERT INTO station_answers (question_id, author_name, author_email, body, status)
       VALUES ($1, $2, $3, $4, 'pending')`,
      [
        questionId,
        cleanQaName(body.authorName) ?? "Military family",
        cleanQaEmail(body.authorEmail),
        text,
      ],
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    await logError("question-answers", error);
    return NextResponse.json({ error: "Unable to save answer." }, { status: 500 });
  }
}
