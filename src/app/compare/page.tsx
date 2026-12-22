import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareClient } from "@/components/CompareClient";
import { getStations } from "@/lib/stations";

export const metadata: Metadata = {
  title: "Compare wish-list duty stations",
  description:
    "Compare 2 to 4 Army duty stations side by side: location, units, schools, medical/EFMP facilities, and family ratings.",
};

async function CompareBoard() {
  const stations = await getStations();
  return <CompareClient stations={stations} />;
}

export default function ComparePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6">
      <h1 className="font-serif text-4xl text-navy">Wish-list comparison</h1>
      <p className="mt-2 mb-5 text-sm leading-6 text-olive">
        Line up schools, units, medical support, and family ratings before the
        next PCS conversation.
      </p>
      <Suspense fallback={<p className="text-olive">Loading comparison…</p>}>
        <CompareBoard />
      </Suspense>
    </main>
  );
}
