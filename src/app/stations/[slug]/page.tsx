import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FamilyQA } from "@/components/FamilyQA";
import { LivingAround } from "@/components/LivingAround";
import { StationActions } from "@/components/StationActions";
import { STATIONS } from "@/data/stations";
import { getApprovedQuestions } from "@/lib/questions";
import { getApprovedReviews, getStation } from "@/lib/stations";
import { RATING_KEYS, RATING_LABELS, type ApprovedReview } from "@/lib/types";

export function generateStaticParams() {
  return STATIONS.map((station) => ({ slug: station.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const station = STATIONS.find((item) => item.slug === slug);
  if (!station) {
    return { title: "Station not found" };
  }
  return {
    title: `${station.name} family guide`,
    description: `${station.name} in ${station.locationLabel}: units, schools, housing notes, medical/EFMP facilities, and family reviews.`,
  };
}

function TagList({
  label,
  items,
  tone,
}: {
  label: string;
  items: string[];
  tone: "sage" | "amber";
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-olive">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              tone === "sage"
                ? "bg-olive/10 text-olive"
                : "bg-amber-soft text-amber"
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: ApprovedReview }) {
  return (
    <article className="guide-card space-y-3 p-5 text-sm">
      <p className="font-medium text-navy">
        {review.lived ? `Lived ${review.lived}` : "Family review"}
        {review.yearsStationed ? ` · ${review.yearsStationed}` : ""}
      </p>
      {review.familyStage.length > 0 ? (
        <p className="text-olive">{review.familyStage.join(" · ")}</p>
      ) : null}
      {review.wouldChooseAgain ? (
        <p className="rounded-xl bg-amber-soft px-3 py-2 font-medium text-navy">
          Would pick again: {review.wouldChooseAgain}
        </p>
      ) : null}
      <TagList label="Stood out" items={review.highlights} tone="sage" />
      <TagList label="Watch-outs" items={review.watchouts} tone="amber" />
      <TagList label="Best fit for" items={review.bestFor} tone="sage" />
      {review.incomingTip ? (
        <p>
          <strong>Incoming-family tip:</strong> {review.incomingTip}
        </p>
      ) : null}
      {review.wishKnew ? (
        <p>
          <strong>Wish we knew:</strong> {review.wishKnew}
        </p>
      ) : null}
      {review.notes ? <p className="text-olive">{review.notes}</p> : null}
      {review.pros ? (
        <p>
          <strong>Pros:</strong> {review.pros}
        </p>
      ) : null}
      {review.cons ? (
        <p>
          <strong>Cons:</strong> {review.cons}
        </p>
      ) : null}
      {review.kidsNotes ? <p className="text-olive">{review.kidsNotes}</p> : null}
    </article>
  );
}

async function StationProfile({ slug }: { slug: string }) {
  await connection();
  const station = await getStation(slug);
  if (!station) notFound();
  const [reviews, questions] = await Promise.all([
    getApprovedReviews(slug),
    getApprovedQuestions(slug),
  ]);
  const pickAgain = reviews
    .map((review) => review.wouldChooseAgain)
    .filter((value): value is string => Boolean(value));

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber">
          {station.region}
        </p>
        <h1 className="font-serif text-4xl text-navy">{station.name}</h1>
        <p className="text-olive">{station.locationLabel}</p>
        {station.aliases.length > 0 ? (
          <p className="text-sm text-olive">
            Also searched as {station.aliases.join(", ")}
          </p>
        ) : null}
      </header>

      <StationActions slug={station.slug} />
      <Link
        href={`/submit?station=${station.slug}`}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-amber px-4 text-sm font-semibold text-white"
      >
        Add local picks for {station.name}
      </Link>

      <section className="guide-card p-5">
        <h2 className="font-serif text-2xl text-navy">Installation facts</h2>
        <dl className="mt-4 space-y-4 text-sm leading-6">
          <div>
            <dt className="font-medium text-olive">Major commands / units</dt>
            <dd>{station.majorUnits.join(", ")}</dd>
          </div>
          <div>
            <dt className="font-medium text-olive">Nearby public school districts</dt>
            <dd>{station.schoolDistricts.join(", ")}</dd>
            <dd className="mt-1 text-olive">{station.schoolSnapshot}</dd>
          </div>
          <div>
            <dt className="font-medium text-olive">Housing / on-post notes</dt>
            <dd>{station.housingNotes}</dd>
          </div>
          <div>
            <dt className="font-medium text-olive">Medical / EFMP facilities</dt>
            <dd>{station.medicalNotes}</dd>
          </div>
          <div>
            <dt className="font-medium text-olive">Official installation link</dt>
            <dd>
              <a
                href={station.officialUrl}
                className="text-navy underline"
                rel="noreferrer"
                target="_blank"
              >
                {station.officialUrl}
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section className="guide-card p-5">
        <h2 className="font-serif text-2xl text-navy">Family ratings</h2>
        {station.reviewCount === 0 ? (
          <p className="mt-2 text-sm text-olive">
            No family reviews yet — be the first to rate this post.
          </p>
        ) : (
          <p className="mt-2 text-sm text-olive">
            Based on {station.reviewCount} approved family review
            {station.reviewCount === 1 ? "" : "s"}.
          </p>
        )}
        {pickAgain.length > 0 ? (
          <p className="mt-3 rounded-xl bg-amber-soft px-3 py-2 text-sm text-navy">
            Would pick again:{" "}
            {Object.entries(
              pickAgain.reduce<Record<string, number>>((counts, value) => {
                counts[value] = (counts[value] ?? 0) + 1;
                return counts;
              }, {}),
            )
              .map(([label, count]) => `${label} (${count})`)
              .join(" · ")}
          </p>
        ) : null}
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {RATING_KEYS.map((key) => (
            <li
              key={key}
              className="flex items-center justify-between rounded-xl bg-background px-3 py-3 text-sm"
            >
              <span>{RATING_LABELS[key]}</span>
              <span className="font-semibold text-navy">
                {station.averages[key] === null
                  ? "—"
                  : station.averages[key]?.toFixed(1)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <LivingAround station={station} reviews={reviews} />

      <FamilyQA
        stationName={station.name}
        stationSlug={station.slug}
        questions={questions}
      />

      <section className="space-y-3">
        <h2 className="font-serif text-2xl text-navy">Approved family reviews</h2>
        {reviews.length === 0 ? (
          <p className="guide-card p-5 text-sm text-olive">
            No approved reviews yet.{" "}
            <Link href={`/submit?station=${station.slug}`} className="underline">
              Share a firsthand review
            </Link>
            .
          </p>
        ) : (
          reviews.map((review) => <ReviewCard key={review.id} review={review} />)
        )}
      </section>
    </article>
  );
}

export default async function StationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!STATIONS.some((station) => station.slug === slug)) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6">
      <Suspense fallback={<p className="text-olive">Loading station profile…</p>}>
        <StationProfile slug={slug} />
      </Suspense>
    </main>
  );
}
