import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StationActions } from "@/components/StationActions";
import { STATIONS } from "@/data/stations";
import { getApprovedReviews, getStation } from "@/lib/stations";
import { RATING_KEYS, RATING_LABELS } from "@/lib/types";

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

async function StationProfile({ slug }: { slug: string }) {
  const station = await getStation(slug);
  if (!station) notFound();
  const reviews = await getApprovedReviews(slug);

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-olive">
          {station.region}
        </p>
        <h1 className="text-3xl font-semibold text-navy">{station.name}</h1>
        <p className="text-olive">{station.locationLabel}</p>
        {station.aliases.length > 0 ? (
          <p className="text-sm text-olive">
            Also searched as {station.aliases.join(", ")}
          </p>
        ) : null}
      </header>

      <StationActions slug={station.slug} />

      <section className="rounded-2xl border border-sand bg-card p-4">
        <h2 className="text-lg font-semibold text-navy">Installation facts</h2>
        <dl className="mt-3 space-y-3 text-sm">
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

      <section className="rounded-2xl border border-sand bg-card p-4">
        <h2 className="text-lg font-semibold text-navy">Family ratings</h2>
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
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {RATING_KEYS.map((key) => (
            <li
              key={key}
              className="flex items-center justify-between rounded-xl bg-background px-3 py-2 text-sm"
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

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-navy">Approved family reviews</h2>
        {reviews.length === 0 ? (
          <p className="rounded-xl border border-sand bg-card p-4 text-sm text-olive">
            No approved reviews yet.{" "}
            <Link href={`/submit?station=${station.slug}`} className="underline">
              Share a firsthand review
            </Link>
            .
          </p>
        ) : (
          reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-sand bg-card p-4 text-sm"
            >
              <p className="font-medium text-navy">
                Lived {review.lived || "unspecified"}
                {review.yearsStationed ? ` · ${review.yearsStationed}` : ""}
              </p>
              <p className="mt-2">
                <strong>Pros:</strong> {review.pros}
              </p>
              <p className="mt-1">
                <strong>Cons:</strong> {review.cons}
              </p>
              {review.kidsNotes ? (
                <p className="mt-1 text-olive">{review.kidsNotes}</p>
              ) : null}
            </article>
          ))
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
    <main className="mx-auto w-full max-w-3xl px-4 py-5">
      <Suspense fallback={<p className="text-olive">Loading station profile…</p>}>
        <StationProfile slug={slug} />
      </Suspense>
    </main>
  );
}
