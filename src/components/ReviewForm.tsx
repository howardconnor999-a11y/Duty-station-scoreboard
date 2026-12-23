"use client";

import Link from "next/link";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BEST_FOR_OPTIONS,
  FAMILY_STAGES,
  HIGHLIGHT_OPTIONS,
  LIVED_OPTIONS,
  LIVING_PREFERENCE_OPTIONS,
  OFF_POST_TAG_GROUPS,
  OFF_POST_TAG_LABELS,
  WATCHOUT_OPTIONS,
  WOULD_CHOOSE_OPTIONS,
  type OffPostTagGroup,
} from "@/lib/review-options";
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

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium ${
        selected
          ? "bg-olive text-white"
          : "border border-sand bg-white text-navy"
      }`}
    >
      {children}
    </button>
  );
}

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

const FORM_SESSION_KEY = "dss-review-form-session";
const STEP5_SUBMIT_GUARD_MS = 1500;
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

export function ReviewForm({
  stations,
  initialSlug,
}: {
  stations: StationOption[];
  initialSlug?: string;
}) {
  const [mode, setMode] = useState<"review" | "suggestion">("review");
  const [step, setStep] = useState(1);
  const [stationSlug, setStationSlug] = useState(initialSlug ?? "");
  const [suggestedName, setSuggestedName] = useState("");
  const [ratings, setRatings] = useState(emptyRatings);
  const [lived, setLived] = useState<string | null>(null);
  const [familyStage, setFamilyStage] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [watchouts, setWatchouts] = useState<string[]>([]);
  const [bestFor, setBestFor] = useState<string[]>([]);
  const [wouldChooseAgain, setWouldChooseAgain] = useState<string | null>(null);
  const [yearsStationed, setYearsStationed] = useState("");
  const [incomingTip, setIncomingTip] = useState("");
  const [wishKnew, setWishKnew] = useState("");
  const [notes, setNotes] = useState("");
  const [livingPreference, setLivingPreference] = useState<string | null>(null);
  const [offPostTags, setOffPostTags] = useState<Record<OffPostTagGroup, string[]>>({
    livingVibe: [],
    groceries: [],
    restaurants: [],
    activities: [],
    essentials: [],
  });
  const [localRecommendations, setLocalRecommendations] = useState({
    neighborhoods: "",
    groceries: "",
    restaurants: "",
    familyActivities: "",
    extraTips: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const [step5SubmitReady, setStep5SubmitReady] = useState(false);
  const submittingRef = useRef(false);
  const formSessionIdRef = useRef<string | null>(null);
  const submitReadyAtRef = useRef(0);
  const guardTimerRef = useRef<number | null>(null);

  const canContinue = mode === "suggestion" ? suggestedName.trim().length > 2 : Boolean(stationSlug);
  const reviewSubmitGuarded = mode === "review" && step === 5 && !step5SubmitReady;
  const submitLocked = status === "saving" || status === "ok" || reviewSubmitGuarded;

  const progressLabel = useMemo(() => `Step ${step} of 5`, [step]);

  useEffect(() => {
    formSessionIdRef.current = readOrCreateFormSessionId();
    return () => {
      if (guardTimerRef.current !== null) {
        window.clearTimeout(guardTimerRef.current);
      }
    };
  }, []);

  function clearSubmitGuardTimer() {
    if (guardTimerRef.current !== null) {
      window.clearTimeout(guardTimerRef.current);
      guardTimerRef.current = null;
    }
  }

  function armStep5SubmitGuard() {
    clearSubmitGuardTimer();
    submitReadyAtRef.current = Date.now() + STEP5_SUBMIT_GUARD_MS;
    setStep5SubmitReady(false);
    guardTimerRef.current = window.setTimeout(() => {
      setStep5SubmitReady(true);
      guardTimerRef.current = null;
    }, STEP5_SUBMIT_GUARD_MS);
  }

  function formSessionId() {
    if (!formSessionIdRef.current) {
      formSessionIdRef.current = readOrCreateFormSessionId();
    }
    return formSessionIdRef.current;
  }

  function advanceStep() {
    if (step >= 4) {
      armStep5SubmitGuard();
    }
    setStep((current) => Math.min(current + 1, 5));
  }

  async function submitReview() {
    if (submittingRef.current || status === "ok") return;
    if (mode === "review" && Date.now() < submitReadyAtRef.current) return;
    submittingRef.current = true;
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: mode === "suggestion" ? "station_suggestion" : "review",
          stationSlug: mode === "review" ? stationSlug : null,
          suggestedName,
          ratings: mode === "review" ? ratings : undefined,
          lived,
          familyStage,
          highlights,
          watchouts,
          bestFor,
          wouldChooseAgain,
          yearsStationed,
          incomingTip,
          wishKnew,
          notes,
          livingPreference,
          offPostTags,
          localRecommendations,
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
      setMessage("Thanks. Your note is in the moderation queue.");
    } catch {
      submittingRef.current = false;
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitLocked || submittingRef.current) return;
    if (mode === "suggestion" || step === 5) {
      void submitReview();
    }
  }

  function onFormKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target as HTMLElement;
    if (target.tagName === "TEXTAREA") return;
    const button = target.closest("button");
    const isNonSubmitButton = button?.type === "button";
    if (mode === "review" && step < 5) {
      if (event.key === "Enter" && !isNonSubmitButton) {
        event.preventDefault();
      }
      return;
    }
    if (
      mode === "review" &&
      Date.now() < submitReadyAtRef.current &&
      !isNonSubmitButton
    ) {
      event.preventDefault();
    }
  }

  if (status === "ok") {
    return (
      <div className="guide-card space-y-4 p-5" role="status">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
          Submission received
        </p>
        <h2 className="font-serif text-2xl text-navy">
          {mode === "suggestion" ? "Thanks for the station tip" : "Thanks for sharing your post"}
        </h2>
        <p className="text-sm leading-6 text-olive">
          {mode === "suggestion"
            ? "Your suggestion is in the moderation queue. An editor will review it before we add anything new."
            : "Your review is in the moderation queue. An editor will check it before anything appears on the station page."}
        </p>
        <Link
          href="/"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-olive font-semibold text-white"
        >
          Back to stations
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onKeyDown={onFormKeyDown} className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("review")}
          className={`min-h-11 rounded-full px-4 py-2 text-sm ${
            mode === "review" ? "bg-navy text-white" : "border border-sand bg-white"
          }`}
        >
          Review a station
        </button>
        <button
          type="button"
          onClick={() => setMode("suggestion")}
          className={`min-h-11 rounded-full px-4 py-2 text-sm ${
            mode === "suggestion" ? "bg-navy text-white" : "border border-sand bg-white"
          }`}
        >
          Suggest a station
        </button>
      </div>

      {mode === "suggestion" ? (
        <div className="guide-card space-y-4 p-5">
          <label className="block text-sm font-medium text-navy">
            Station name
            <input
              required
              value={suggestedName}
              onChange={(event) => setSuggestedName(event.target.value)}
              className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
            />
          </label>
          <label className="block text-sm font-medium text-navy">
            Why should we add it? (optional)
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
            />
          </label>
          <button
            type="submit"
            disabled={!canContinue || submitLocked}
            className="min-h-12 w-full rounded-xl bg-olive font-semibold text-white disabled:opacity-50"
          >
            {status === "saving" ? "Sending…" : "Submit suggestion"}
          </button>
        </div>
      ) : (
        <>
          <div className="guide-card p-4">
            <div className="flex flex-col gap-1 text-sm text-olive sm:flex-row sm:items-center sm:justify-between">
              <span>{progressLabel}</span>
              <span>About 5 minutes · skip anything you want</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className={`h-2 rounded-full ${item <= step ? "bg-olive" : "bg-sand"}`}
                />
              ))}
            </div>
          </div>

          {step === 1 ? (
            <section className="guide-card space-y-5 p-5">
              <div>
                <h2 className="font-serif text-2xl text-navy">Basics</h2>
                <p className="mt-1 text-sm text-olive">
                  Tell us which post this is about. Everything else on this step is optional.
                </p>
              </div>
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
              <label className="block text-sm font-medium text-navy">
                Years stationed (optional)
                <input
                  value={yearsStationed}
                  onChange={(event) => setYearsStationed(event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
                />
              </label>
              <fieldset>
                <legend className="text-sm font-medium text-navy">Where did you live?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {LIVED_OPTIONS.map((option) => (
                    <Chip
                      key={option.value}
                      selected={lived === option.value}
                      onClick={() =>
                        setLived((current) =>
                          current === option.value ? null : option.value,
                        )
                      }
                    >
                      {option.label}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setLived(null)}
                >
                  Skip
                </button>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium text-navy">Family stage</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FAMILY_STAGES.map((stage) => (
                    <Chip
                      key={stage}
                      selected={familyStage.includes(stage)}
                      onClick={() => setFamilyStage((current) => toggleValue(current, stage))}
                    >
                      {stage}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setFamilyStage([])}
                >
                  Skip
                </button>
              </fieldset>
            </section>
          ) : null}

          {step === 2 ? (
            <section className="guide-card space-y-5 p-5">
              <div>
                <h2 className="font-serif text-2xl text-navy">Quick ratings</h2>
                <p className="mt-1 text-sm text-olive">
                  Tap 1 to 5, or skip any category you would rather not rate.
                </p>
              </div>
              {RATING_KEYS.map((key) => (
                <fieldset key={key} className="space-y-2">
                  <legend className="text-sm font-medium text-navy">
                    {RATING_LABELS[key]}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setRatings((current) => ({ ...current, [key]: value }))
                        }
                        className={`min-h-11 min-w-11 rounded-xl text-sm font-semibold ${
                          ratings[key] === value
                            ? "bg-olive text-white"
                            : "border border-sand bg-white text-navy"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setRatings((current) => ({ ...current, [key]: null }))
                      }
                      className="min-h-11 rounded-xl px-3 text-sm text-olive underline"
                    >
                      Skip
                    </button>
                  </div>
                </fieldset>
              ))}
            </section>
          ) : null}

          {step === 3 ? (
            <section className="guide-card space-y-5 p-5">
              <div>
                <h2 className="font-serif text-2xl text-navy">Quick impressions</h2>
                <p className="mt-1 text-sm text-olive">
                  Tap any chips that fit. Each group is optional.
                </p>
              </div>
              <fieldset>
                <legend className="text-sm font-medium text-navy">What stood out most?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {HIGHLIGHT_OPTIONS.map((item) => (
                    <Chip
                      key={item}
                      selected={highlights.includes(item)}
                      onClick={() => setHighlights((current) => toggleValue(current, item))}
                    >
                      {item}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setHighlights([])}
                >
                  Skip
                </button>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium text-navy">Biggest watch-outs?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {WATCHOUT_OPTIONS.map((item) => (
                    <Chip
                      key={item}
                      selected={watchouts.includes(item)}
                      onClick={() => setWatchouts((current) => toggleValue(current, item))}
                    >
                      {item}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setWatchouts([])}
                >
                  Skip
                </button>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium text-navy">Best fit for</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BEST_FOR_OPTIONS.map((item) => (
                    <Chip
                      key={item}
                      selected={bestFor.includes(item)}
                      onClick={() => setBestFor((current) => toggleValue(current, item))}
                    >
                      {item}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setBestFor([])}
                >
                  Skip
                </button>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium text-navy">
                  Would you pick this post again?
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {WOULD_CHOOSE_OPTIONS.map((item) => (
                    <Chip
                      key={item}
                      selected={wouldChooseAgain === item}
                      onClick={() =>
                        setWouldChooseAgain((current) => (current === item ? null : item))
                      }
                    >
                      {item}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setWouldChooseAgain(null)}
                >
                  Skip
                </button>
              </fieldset>
            </section>
          ) : null}

          {step === 4 ? (
            <section className="guide-card space-y-5 p-5">
              <div>
                <h2 className="font-serif text-2xl text-navy">Off-post & local picks</h2>
                <p className="mt-1 text-sm text-olive">
                  Share neighborhood, grocery, restaurant, and weekend notes if you want.
                  Every question is optional.
                </p>
              </div>
              <fieldset>
                <legend className="text-sm font-medium text-navy">
                  Where would you recommend living?
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {LIVING_PREFERENCE_OPTIONS.map((item) => (
                    <Chip
                      key={item}
                      selected={livingPreference === item}
                      onClick={() =>
                        setLivingPreference((current) => (current === item ? null : item))
                      }
                    >
                      {item}
                    </Chip>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm text-olive underline"
                  onClick={() => setLivingPreference(null)}
                >
                  Skip
                </button>
              </fieldset>
              {(Object.keys(OFF_POST_TAG_GROUPS) as OffPostTagGroup[]).map((group) => (
                <fieldset key={group}>
                  <legend className="text-sm font-medium text-navy">
                    {OFF_POST_TAG_LABELS[group]}
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {OFF_POST_TAG_GROUPS[group].map((item) => (
                      <Chip
                        key={item}
                        selected={offPostTags[group].includes(item)}
                        onClick={() =>
                          setOffPostTags((current) => ({
                            ...current,
                            [group]: toggleValue(current[group], item),
                          }))
                        }
                      >
                        {item}
                      </Chip>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="mt-2 min-h-11 text-sm text-olive underline"
                    onClick={() =>
                      setOffPostTags((current) => ({ ...current, [group]: [] }))
                    }
                  >
                    Skip
                  </button>
                </fieldset>
              ))}
              {(
                [
                  ["neighborhoods", "Favorite neighborhoods or towns to live"],
                  ["groceries", "Go-to grocery stores"],
                  ["restaurants", "Must-try restaurants or coffee spots"],
                  ["familyActivities", "Top family activities or weekend outings"],
                  ["extraTips", "Other local tip (pediatrician, gym, commute/gate, hidden gem)"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block text-sm font-medium text-navy">
                  {label} (optional)
                  <input
                    value={localRecommendations[key]}
                    onChange={(event) =>
                      setLocalRecommendations((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                    className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
                  />
                </label>
              ))}
            </section>
          ) : null}

          {step === 5 ? (
            <section className="guide-card space-y-4 p-5">
              <div>
                <h2 className="font-serif text-2xl text-navy">Written notes & submit</h2>
                <p className="mt-1 text-sm text-olive">
                  A sentence or two is plenty. You can submit without writing anything.
                </p>
              </div>
              <label className="block text-sm font-medium text-navy">
                Best tip for an incoming family
                <textarea
                  value={incomingTip}
                  onChange={(event) => setIncomingTip(event.target.value)}
                  className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-navy">
                One thing you wish you knew before PCSing here
                <textarea
                  value={wishKnew}
                  onChange={(event) => setWishKnew(event.target.value)}
                  className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-navy">
                Anything else? (optional)
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
                />
              </label>
            </section>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            {step > 1 ? (
              <button
                key="back"
                type="button"
                onClick={() => {
                  clearSubmitGuardTimer();
                  submitReadyAtRef.current = 0;
                  setStep5SubmitReady(false);
                  setStep((current) => current - 1);
                }}
                className="min-h-12 flex-1 rounded-xl border border-sand bg-white font-semibold text-navy"
              >
                Back
              </button>
            ) : null}
            {step < 5 ? (
              <>
                <button
                  key="continue"
                  type="button"
                  disabled={!canContinue}
                  onClick={advanceStep}
                  className="min-h-12 flex-1 rounded-xl bg-olive font-semibold text-white disabled:opacity-50"
                >
                  Continue
                </button>
                <button
                  key="skip-step"
                  type="button"
                  disabled={!canContinue}
                  onClick={advanceStep}
                  className="min-h-12 flex-1 rounded-xl border border-sand bg-white font-semibold text-navy disabled:opacity-50"
                >
                  Skip this step
                </button>
              </>
            ) : (
              <>
                <button
                  key="submit-review"
                  type="submit"
                  disabled={!canContinue || submitLocked}
                  className="min-h-12 flex-1 rounded-xl bg-olive font-semibold text-white disabled:opacity-50"
                >
                  {status === "saving" ? "Sending…" : "Submit for review"}
                </button>
                <button
                  key="skip-submit"
                  type="button"
                  disabled={!canContinue || submitLocked}
                  onClick={() => void submitReview()}
                  className="min-h-12 flex-1 rounded-xl border border-sand bg-white font-semibold text-navy disabled:opacity-50"
                >
                  {status === "saving" ? "Sending…" : "Skip and submit"}
                </button>
              </>
            )}
          </div>
        </>
      )}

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
