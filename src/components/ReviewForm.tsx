"use client";

import { FormEvent, useMemo, useState } from "react";
import { RATING_KEYS, RATING_LABELS, type RatingKey } from "@/lib/types";

type StationOption = { slug: string; name: string };

const emptyRatings = (): Record<RatingKey, string> => ({
  schools: "",
  bahCol: "",
  housing: "",
  childcare: "",
  spouseJobs: "",
  efmp: "",
});

export function ReviewForm({
  stations,
  initialSlug,
}: {
  stations: StationOption[];
  initialSlug?: string;
}) {
  const [mode, setMode] = useState<"review" | "suggestion">("review");
  const [stationSlug, setStationSlug] = useState(initialSlug ?? "");
  const [suggestedName, setSuggestedName] = useState("");
  const [ratings, setRatings] = useState(emptyRatings);
  const [lived, setLived] = useState("off-post");
  const [kidsNotes, setKidsNotes] = useState("");
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");
  const [yearsStationed, setYearsStationed] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  const canSubmit = useMemo(() => {
    if (mode === "suggestion") return suggestedName.trim().length > 2;
    return Boolean(stationSlug) && RATING_KEYS.every((key) => ratings[key]);
  }, [mode, ratings, stationSlug, suggestedName]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: mode === "suggestion" ? "station_suggestion" : "review",
          stationSlug: mode === "review" ? stationSlug : null,
          suggestedName,
          ratings:
            mode === "review"
              ? Object.fromEntries(
                  RATING_KEYS.map((key) => [key, Number(ratings[key])]),
                )
              : undefined,
          lived,
          kidsNotes,
          pros,
          cons,
          yearsStationed,
          company_website: honeypot,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not submit.");
        return;
      }
      setStatus("ok");
      setMessage("Thanks. Your note is in the moderation queue.");
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("review")}
          className={`rounded-full px-3 py-2 text-sm ${
            mode === "review" ? "bg-navy text-white" : "border border-sand"
          }`}
        >
          Review a station
        </button>
        <button
          type="button"
          onClick={() => setMode("suggestion")}
          className={`rounded-full px-3 py-2 text-sm ${
            mode === "suggestion" ? "bg-navy text-white" : "border border-sand"
          }`}
        >
          Suggest a station
        </button>
      </div>

      {mode === "review" ? (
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
      ) : (
        <label className="block text-sm font-medium text-navy">
          Station name
          <input
            required
            value={suggestedName}
            onChange={(event) => setSuggestedName(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
          />
        </label>
      )}

      {mode === "review" ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-navy">
            Rate each category from 1 to 5
          </legend>
          {RATING_KEYS.map((key) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm">
              <span>{RATING_LABELS[key]}</span>
              <select
                required
                value={ratings[key]}
                onChange={(event) =>
                  setRatings((current) => ({ ...current, [key]: event.target.value }))
                }
                className="min-h-11 rounded-lg border border-sand bg-white px-2"
              >
                <option value="">Select</option>
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      ) : null}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-navy">Where did you live?</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="lived"
            checked={lived === "on-post"}
            onChange={() => setLived("on-post")}
          />
          On post
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="lived"
            checked={lived === "off-post"}
            onChange={() => setLived("off-post")}
          />
          Off post
        </label>
      </fieldset>

      <label className="block text-sm font-medium text-navy">
        Kids / school-age notes
        <textarea
          value={kidsNotes}
          onChange={(event) => setKidsNotes(event.target.value)}
          className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium text-navy">
        Pros
        <textarea
          required={mode === "review"}
          value={pros}
          onChange={(event) => setPros(event.target.value)}
          className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium text-navy">
        Cons
        <textarea
          required={mode === "review"}
          value={cons}
          onChange={(event) => setCons(event.target.value)}
          className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium text-navy">
        Years stationed (optional)
        <input
          value={yearsStationed}
          onChange={(event) => setYearsStationed(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
        />
      </label>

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

      <button
        type="submit"
        disabled={!canSubmit || status === "saving"}
        className="min-h-12 w-full rounded-xl bg-olive font-semibold text-white disabled:opacity-50"
      >
        {status === "saving" ? "Sending…" : "Submit for review"}
      </button>
      {message ? (
        <p className={status === "error" ? "text-red-800" : "text-olive"} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
