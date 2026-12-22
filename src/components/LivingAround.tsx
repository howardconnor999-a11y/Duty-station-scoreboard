import Link from "next/link";
import { googleMapsUrl, zillowHomesUrl } from "@/lib/maps";
import { LIVING_PREFERENCE_OPTIONS } from "@/lib/review-options";
import type { ApprovedReview, StationRecord } from "@/lib/types";

function countTags(reviews: ApprovedReview[], key: keyof ApprovedReview["offPostTags"]) {
  const counts = new Map<string, number>();
  for (const review of reviews) {
    for (const tag of review.offPostTags[key]) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function namedPicks(reviews: ApprovedReview[], key: keyof ApprovedReview["localRecommendations"]) {
  return reviews
    .map((review) => review.localRecommendations[key].trim())
    .filter(Boolean);
}

function hasLocalPicks(review: ApprovedReview): boolean {
  return Boolean(
    review.livingPreference ||
      Object.values(review.offPostTags).some((tags) => tags.length > 0) ||
      Object.values(review.localRecommendations).some((value) => value.trim()),
  );
}

function CategoryCard({
  title,
  tags,
  picks,
  extra,
}: {
  title: string;
  tags: Array<[string, number]>;
  picks: string[];
  extra?: string | null;
}) {
  return (
    <section className="guide-card p-5">
      <h3 className="font-serif text-xl text-navy">{title}</h3>
      {extra ? <p className="mt-2 text-sm leading-6 text-navy">{extra}</p> : null}
      {tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map(([tag, count]) => (
            <span
              key={tag}
              className="rounded-full bg-olive/10 px-3 py-1 text-xs font-medium text-olive"
            >
              {tag}
              {count > 1 ? ` · ${count}` : ""}
            </span>
          ))}
        </div>
      ) : null}
      {picks.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm leading-6 text-navy">
          {picks.map((pick) => (
            <li key={pick}>{pick}</li>
          ))}
        </ul>
      ) : null}
      {tags.length === 0 && picks.length === 0 && !extra ? (
        <p className="mt-2 text-sm text-olive">No family picks in this category yet.</p>
      ) : null}
    </section>
  );
}

export function LivingAround({
  station,
  reviews,
}: {
  station: StationRecord;
  reviews: ApprovedReview[];
}) {
  const localReviews = reviews.filter(hasLocalPicks);
  const livingCounts = LIVING_PREFERENCE_OPTIONS.map((option) => ({
    option,
    count: localReviews.filter((review) => review.livingPreference === option).length,
  })).filter((item) => item.count > 0);

  return (
    <section className="space-y-4">
      <div className="guide-card p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber">
          Explore the area
        </p>
        <h2 className="mt-2 font-serif text-3xl text-navy">
          Living Around {station.name}
        </h2>
        <p className="mt-2 text-sm leading-6 text-olive">
          {station.locationLabel} · {station.region}
        </p>
        <p className="mt-2 text-sm leading-6 text-navy">
          {station.majorUnits.slice(0, 2).join(" · ")}
        </p>
        <p className="mt-1 text-sm leading-6 text-olive">
          Schools: {station.schoolDistricts.join(" · ")}
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a
            href={zillowHomesUrl(station)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-olive px-4 text-sm font-semibold text-white"
          >
            Browse homes on Zillow
          </a>
          <a
            href={googleMapsUrl(station)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-olive px-4 text-sm font-semibold text-olive"
          >
            Open on Google Maps
          </a>
        </div>
      </div>

      {localReviews.length === 0 ? (
        <div className="guide-card p-5">
          <p className="text-sm leading-6 text-olive">
            No family local picks yet. Be the first to share where to live,
            grocery stops, coffee, and weekend ideas around {station.name}.
          </p>
          <Link
            href={`/submit?station=${station.slug}`}
            className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl bg-amber px-4 text-sm font-semibold text-white"
          >
            Add local picks for {station.name}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          <CategoryCard
            title="Where to Live"
            extra={
              livingCounts.length > 0
                ? livingCounts
                    .map((item) => `${item.option} (${item.count})`)
                    .join(" · ")
                : null
            }
            tags={countTags(localReviews, "livingVibe")}
            picks={namedPicks(localReviews, "neighborhoods")}
          />
          <CategoryCard
            title="Groceries & Shopping"
            tags={countTags(localReviews, "groceries")}
            picks={namedPicks(localReviews, "groceries")}
          />
          <CategoryCard
            title="Restaurants & Coffee"
            tags={countTags(localReviews, "restaurants")}
            picks={namedPicks(localReviews, "restaurants")}
          />
          <CategoryCard
            title="Family Activities & Weekends"
            tags={countTags(localReviews, "activities")}
            picks={namedPicks(localReviews, "familyActivities")}
          />
          <CategoryCard
            title="Everyday Essentials"
            tags={countTags(localReviews, "essentials")}
            picks={namedPicks(localReviews, "extraTips")}
          />
        </div>
      )}
    </section>
  );
}
