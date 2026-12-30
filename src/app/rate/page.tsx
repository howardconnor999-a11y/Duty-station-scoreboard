import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { QuickRatingForm } from "@/components/QuickRatingForm";
import { STATIONS } from "@/data/stations";

export const metadata: Metadata = {
  title: "Rate a duty station in 30 seconds",
  description:
    "Leave a quick 1–5 star rating for an Army duty station. No account needed. Ratings stay pending until an editor approves them.",
};

const ALLOWED_SOURCES = new Set(["pdf", "home", "station", "pcs-guide", "submit"]);

async function RateForm({
  searchParams,
}: {
  searchParams: Promise<{ station?: string; src?: string }>;
}) {
  const { station, src } = await searchParams;
  const initialSlug = STATIONS.some((item) => item.slug === station) ? station : undefined;
  const source = src && ALLOWED_SOURCES.has(src) ? src : undefined;
  return (
    <QuickRatingForm
      stations={STATIONS.map((item) => ({ slug: item.slug, name: item.name }))}
      initialSlug={initialSlug}
      source={source}
    />
  );
}

export default function RatePage({
  searchParams,
}: {
  searchParams: Promise<{ station?: string; src?: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber">
        About 30 seconds
      </p>
      <h1 className="mt-2 font-serif text-4xl text-navy">Quick station rating</h1>
      <p className="mt-2 mb-5 text-sm leading-6 text-olive">
        Star the categories you know. A one-line comment is optional. No account
        needed. Ratings stay pending until an editor approves them. Want the
        longer prompts?{" "}
        <Link href="/submit" className="inline-flex min-h-11 items-center underline">
          Share a 5-minute review
        </Link>
        .
      </p>
      <Suspense fallback={<p className="text-olive">Loading form…</p>}>
        <RateForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
