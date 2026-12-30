"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { NewsletterForm } from "@/components/NewsletterForm";
import { RATING_KEYS, RATING_LABELS, type RatingKey } from "@/lib/types";

type StationOption = { slug: string; name: string };

const emptyRatings = (): Record<RatingKey, number | null> => ({
  schools: null,
  bahCol: null,
  housing: null,
  childcare: null,
  spouseJobs: null,
  efmp: null,
  community: null,
});

const FORM_SESSION_KEY = "dss-quick-rating-session";
const SUBMIT_GUARD_MS = 1200;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function readOrCreateFormSessionId(): string {
  try {
    const existing = sessionStorage.getItem(FORM_SESSION_KEY);
    if (existing && UUID_RE.test(existing)) return existing;
    const created = crypto.randomUUID();
    sessionStorage.setItem(FORM_SESSION_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

function clearFormSessionId() {
  try {
    sessionStorage.removeItem(FORM_SESSION_KEY);
  } catch {
    // Ignore storage access errors; the in-memory id is enough for this mount.
  }
}

function StarRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-navy">{label}</legend>
      <div className="flex items-center gap-1.5 sm:gap-2">
        {[1, 2, 3, 4, 5].map((star) => {
          const selected = value !== null && star <= value;
          return (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star === 1 ? "" : "s"} for ${label}`}
              aria-pressed={value === star}
              onClick={() => onChange(value === star ? null : star)}
              className={`min-h-11 min-w-11 rounded-xl text-xl leading-none ${
                selected
                  ? "bg-olive text-white"
                  : "border border-sand bg-white text-olive"
              }`}
            >
              ★
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onChange(null)}
          className="ml-auto min-h-11 shrink-0 rounded-xl px-2 text-sm text-olive underline"
        >
          Skip
        </button>
      </div>
    </fieldset>
  );
}

export function QuickRatingForm({
  stations,
  initialSlug,
  source,
}: {
  stations: StationOption[];
  initialSlug?: string;
  source?: string;
}) {
  const [stationSlug, setStationSlug] = useState(initialSlug ?? "");
  const [ratings, setRatings] = useState(emptyRatings);
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const [submitReady, setSubmitReady] = useState(false);
  const submittingRef = useRef(false);
  const formSessionIdRef = useRef<string | null>(null);
  const submitReadyAtRef = useRef(0);
  const guardTimerRef = useRef<number | null>(null);

  const ratedCount = RATING_KEYS.filter((key) => ratings[key] !== null).length;
  const canSubmit = Boolean(stationSlug) && ratedCount > 0;
  const submitLocked = status === "saving" || status === "ok" || !submitReady;
  const selectedStation = stations.find((station) => station.slug === stationSlug);

  useEffect(() => {
    formSessionIdRef.current = readOrCreateFormSessionId();
    submitReadyAtRef.current = Date.now() + SUBMIT_GUARD_MS;
    guardTimerRef.current = window.setTimeout(() => {
      setSubmitReady(true);
      guardTimerRef.current = null;
    }, SUBMIT_GUARD_MS);
    return () => {
      if (guardTimerRef.current !== null) {
        window.clearTimeout(guardTimerRef.current);
      }
    };
  }, []);

  function formSessionId() {
    if (!formSessionIdRef.current) {
      formSessionIdRef.current = readOrCreateFormSessionId();
    }
    return formSessionIdRef.current;
  }

  async function submitRating() {
    if (submittingRef.current || status === "ok") return;
    if (Date.now() < submitReadyAtRef.current) return;
    if (!canSubmit) return;
    submittingRef.current = true;
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stationSlug,
          ratings,
          notes,
          source,
          formSessionId: formSessionId(),
          company_website: honeypot,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        submittingRef.current = false;
        setStatus("error");
        setMessage(data.error ?? "Could not submit.");
        return;
      }
      clearFormSessionId();
      setStatus("ok");
    } catch {
      submittingRef.current = false;
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitLocked || submittingRef.current) return;
    void submitRating();
  }

  if (status === "ok") {
    const detailHref = stationSlug
      ? `/submit?station=${encodeURIComponent(stationSlug)}`
      : "/submit";
    return (
      <div className="space-y-5">
        <div className="guide-card space-y-4 p-5" role="status">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Rating received
          </p>
          <h2 className="font-serif text-2xl text-navy">Thanks for rating this post</h2>
          <p className="text-sm leading-6 text-olive">
            Your stars are in the moderation queue. An editor will check them
            before they count toward {selectedStation?.name ?? "the station"} scores.
          </p>
          <Link
            href={detailHref}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-olive font-semibold text-white"
          >
            Add more detail (5 min)
          </Link>
          <Link
            href={stationSlug ? `/stations/${stationSlug}` : "/"}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-sand bg-white font-semibold text-navy"
          >
            {stationSlug ? "Back to the station" : "Back to stations"}
          </Link>
        </div>
        <section className="guide-card space-y-3 p-5">
          <h2 className="font-serif text-2xl text-navy">
            Weekly PCS & Duty Station Brief
          </h2>
          <p className="text-sm leading-6 text-olive">
            Five posts worth a closer look, every Thursday. No spam.
          </p>
          <NewsletterForm />
        </section>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="guide-card space-y-5 p-5">
        <label className="block text-sm font-medium text-navy">
          Duty station
          <select
            required
            value={stationSlug}
            onChange={(event) => setStationSlug(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
          >
            <option value="">Select a station</option>
            {stations.map((station) => (
              <option key={station.slug} value={station.slug}>
                {station.name}
              </option>
            ))}
          </select>
        </label>

        {RATING_KEYS.map((key) => (
          <StarRow
            key={key}
            label={RATING_LABELS[key]}
            value={ratings[key]}
            onChange={(next) =>
              setRatings((current) => ({ ...current, [key]: next }))
            }
          />
        ))}

        <label className="block text-sm font-medium text-navy">
          One-line comment (optional)
          <input
            value={notes}
            maxLength={140}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="A short note for the next family"
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
          />
        </label>
      </section>

      <button
        type="submit"
        disabled={!canSubmit || submitLocked}
        className="min-h-12 w-full rounded-xl bg-olive font-semibold text-white disabled:opacity-50"
      >
        {status === "saving" ? "Sending…" : "Submit rating"}
      </button>
      <p className="text-sm leading-6 text-olive">
        Rate at least one category. Skip anything that does not apply. Nothing
        publishes until an editor approves it.
      </p>

      <div className="hidden" aria-hidden="true">
        <label>
          Company website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>

      {message ? (
        <p className={status === "error" ? "text-red-800" : "text-olive"} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
