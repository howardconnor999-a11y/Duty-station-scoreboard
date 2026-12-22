import type { Metadata } from "next";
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
  return (
    <ReviewForm
      stations={STATIONS.map((item) => ({ slug: item.slug, name: item.name }))}
      initialSlug={station}
    />
  );
}

export default function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ station?: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-5">
      <h1 className="text-3xl font-semibold text-navy">Submit a review</h1>
      <p className="mt-2 mb-5 text-sm text-olive">
        Firsthand notes from military families only. Submissions stay pending
        until an editor approves them.
      </p>
      <Suspense fallback={<p className="text-olive">Loading form…</p>}>
        <SubmitForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
