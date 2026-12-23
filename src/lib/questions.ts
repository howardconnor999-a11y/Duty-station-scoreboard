import { withDb, queryRead } from "@/lib/db";
import type { PublicQuestion } from "@/lib/types";

type QuestionRow = {
  id: number;
  author_name: string | null;
  body: string;
  created_at: Date;
};

type AnswerRow = {
  id: number;
  question_id: number;
  author_name: string | null;
  body: string;
  created_at: Date;
};

export function displayAuthor(name: string | null | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed.slice(0, 80) : "Military family";
}

export async function getApprovedQuestions(
  stationSlug: string,
): Promise<PublicQuestion[]> {
  return withDb("getApprovedQuestions", [], async () => {
    const questions = await queryRead<QuestionRow>(
      `SELECT id, author_name, body, created_at
       FROM station_questions
       WHERE station_slug = $1 AND status = 'approved'
       ORDER BY created_at DESC`,
      [stationSlug],
    );
    if (questions.length === 0) return [];

    const answers = await queryRead<AnswerRow>(
      `SELECT id, question_id, author_name, body, created_at
       FROM station_answers
       WHERE status = 'approved' AND question_id = ANY($1::int[])
       ORDER BY created_at ASC`,
      [questions.map((question) => question.id)],
    );

    return questions.map((question) => ({
      id: question.id,
      authorName: displayAuthor(question.author_name),
      body: question.body,
      createdAt: new Date(question.created_at).toISOString(),
      answers: answers
        .filter((answer) => answer.question_id === question.id)
        .map((answer) => ({
          id: answer.id,
          authorName: displayAuthor(answer.author_name),
          body: answer.body,
          createdAt: new Date(answer.created_at).toISOString(),
        })),
    }));
  });
}
