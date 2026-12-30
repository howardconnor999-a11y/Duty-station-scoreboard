import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReviewForm } from "@/components/ReviewForm";
import { STATIONS } from "@/data/stations";

export const metadata: Metadata = {
  title: "Submit a family review",
  description:
    "Military families can submit a firsthand Army duty station review or suggest a missing installation. Reviews are moderated before they appear.",
};

async function SubmitForm({
  searchParams,
}: {
  searchParams: Promise<{ station?: string }>;
}) {
  const { station } = await searchParams;
  const initialSlug = STATIONS.some((item) => item.slug === station) ? station : undefined;
  const rateHref = initialSlug
    ? `/rate?station=${initialSlug}&src=submit`
    : "/rate?src=submit";
  return (
    <>
      <p className="mb-5 text-sm leading-6 text-olive">
        Short on time?{" "}
        <Link href={rateHref} className="underline">
          Rate this post in 30 seconds
        </Link>
        .
      </p>
      <ReviewForm
        stations={STATIONS.map((item) => ({ slug: item.slug, name: item.name }))}
        initialSlug={initialSlug}
      />
    </>
  );
}

export default function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ station?: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6">
      <h1 className="font-serif text-4xl text-navy">Share a 5-minute review</h1>
      <p className="mt-2 mb-5 text-sm leading-6 text-olive">
        Structured, skippable prompts for military families. Nothing is required
        except the duty station. Submissions stay pending until an editor
        approves them.
      </p>
      <Suspense fallback={<p className="text-olive">Loading form…</p>}>
        <SubmitForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
