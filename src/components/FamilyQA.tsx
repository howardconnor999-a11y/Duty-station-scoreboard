"use client";

import { FormEvent, useState } from "react";
import type { PublicQuestion } from "@/lib/types";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function QaFields({
  idPrefix,
  bodyLabel,
  bodyPlaceholder,
  body,
  setBody,
  authorName,
  setAuthorName,
  authorEmail,
  setAuthorEmail,
  website,
  setWebsite,
}: {
  idPrefix: string;
  bodyLabel: string;
  bodyPlaceholder: string;
  body: string;
  setBody: (value: string) => void;
  authorName: string;
  setAuthorName: (value: string) => void;
  authorEmail: string;
  setAuthorEmail: (value: string) => void;
  website: string;
  setWebsite: (value: string) => void;
}) {
  return (
    <>
      <label className="block text-sm font-medium text-navy" htmlFor={`${idPrefix}-body`}>
        {bodyLabel}
        <textarea
          id={`${idPrefix}-body`}
          required
          minLength={10}
          maxLength={1000}
          rows={4}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={bodyPlaceholder}
          className="mt-2 w-full rounded-xl border border-sand bg-white px-3 py-3 text-base text-navy outline-none ring-navy focus:ring-2"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium text-navy" htmlFor={`${idPrefix}-name`}>
          First name or handle
          <input
            id={`${idPrefix}-name`}
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            placeholder="Military family"
            maxLength={80}
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3 text-base text-navy outline-none ring-navy focus:ring-2"
          />
        </label>
        <label className="block text-sm font-medium text-navy" htmlFor={`${idPrefix}-email`}>
          Email
          <span className="ml-1 font-normal text-olive">(private, never shown)</span>
          <input
            id={`${idPrefix}-email`}
            type="email"
            value={authorEmail}
            onChange={(event) => setAuthorEmail(event.target.value)}
            placeholder="Optional"
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3 text-base text-navy outline-none ring-navy focus:ring-2"
          />
        </label>
      </div>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </label>
      </div>
    </>
  );
}

function AnswerForm({ questionId }: { questionId: number }) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch(`/api/questions/${questionId}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body,
          authorName,
          authorEmail,
          website,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not save that answer.");
        return;
      }
      setStatus("ok");
      setMessage("Thanks! Your answer is in review and will appear once approved.");
      setBody("");
      setAuthorName("");
      setAuthorEmail("");
      setWebsite("");
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-semibold text-olive underline"
      >
        Answer this question
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-3 rounded-xl bg-background p-4">
      <QaFields
        idPrefix={`answer-${questionId}`}
        bodyLabel="Your answer"
        bodyPlaceholder="Share what you know from living here."
        body={body}
        setBody={setBody}
        authorName={authorName}
        setAuthorName={setAuthorName}
        authorEmail={authorEmail}
        setAuthorEmail={setAuthorEmail}
        website={website}
        setWebsite={setWebsite}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={status === "saving"}
          className="min-h-12 rounded-xl bg-olive px-4 text-sm font-semibold text-white disabled:opacity-60"
        >
          {status === "saving" ? "Sending…" : "Submit answer"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="min-h-12 rounded-xl border border-sand bg-white px-4 text-sm font-semibold text-navy"
        >
          Cancel
        </button>
      </div>
      {message ? (
        <p className={status === "error" ? "text-sm text-red-800" : "text-sm text-olive"} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}

export function FamilyQA({
  stationName,
  stationSlug,
  questions,
}: {
  stationName: string;
  stationSlug: string;
  questions: PublicQuestion[];
}) {
  const [body, setBody] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stationSlug,
          body,
          authorName,
          authorEmail,
          website,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not save that question.");
        return;
      }
      setStatus("ok");
      setMessage("Thanks! Your question is in review and will appear once approved.");
      setBody("");
      setAuthorName("");
      setAuthorEmail("");
      setWebsite("");
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <section className="guide-card space-y-5 p-5">
      <div>
        <h2 className="font-serif text-2xl text-navy">Family Q&A</h2>
        <p className="mt-1 text-sm leading-6 text-olive">
          Ask other military families about day-to-day life near {stationName}. Questions
          and answers are reviewed before they appear.
        </p>
      </div>

      {questions.length === 0 ? (
        <p className="rounded-xl bg-background px-4 py-4 text-sm leading-6 text-olive">
          Have a question about living near {stationName}? Ask about neighborhoods,
          commute gates, schools, or childcare—other military families can chime in once
          it&apos;s posted.
        </p>
      ) : (
        <ul className="space-y-4">
          {questions.map((question) => (
            <li key={question.id} className="rounded-xl bg-background p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-olive">
                {question.authorName} · {formatShortDate(question.createdAt)}
              </p>
              <p className="mt-2 text-sm leading-6 text-navy">{question.body}</p>
              {question.answers.length > 0 ? (
                <ul className="mt-3 space-y-3 border-l-2 border-sand pl-3">
                  {question.answers.map((answer) => (
                    <li key={answer.id}>
                      <p className="text-xs font-medium uppercase tracking-wide text-olive">
                        {answer.authorName} · {formatShortDate(answer.createdAt)}
                      </p>
                      <p className="mt-1 text-sm leading-6">{answer.body}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-olive">No approved answers yet.</p>
              )}
              <div className="mt-3">
                <AnswerForm questionId={question.id} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="space-y-3 border-t border-sand pt-5">
        <h3 className="font-serif text-xl text-navy">Ask a question</h3>
        <QaFields
          idPrefix="ask"
          bodyLabel="Your question"
          bodyPlaceholder="Neighborhoods, commute gates, schools, childcare…"
          body={body}
          setBody={setBody}
          authorName={authorName}
          setAuthorName={setAuthorName}
          authorEmail={authorEmail}
          setAuthorEmail={setAuthorEmail}
          website={website}
          setWebsite={setWebsite}
        />
        <button
          type="submit"
          disabled={status === "saving"}
          className="min-h-12 w-full rounded-xl bg-olive px-4 text-sm font-semibold text-white disabled:opacity-60 sm:w-auto"
        >
          {status === "saving" ? "Sending…" : "Submit question"}
        </button>
        {message ? (
          <p className={status === "error" ? "text-sm text-red-800" : "text-sm text-olive"} role="status">
            {message}
          </p>
        ) : null}
      </form>
    </section>
  );
}
