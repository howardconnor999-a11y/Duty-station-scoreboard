import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeExplorer } from "@/components/HomeExplorer";
import { NewsletterForm } from "@/components/NewsletterForm";
import { getStations, seedStations } from "@/lib/stations";

export const metadata: Metadata = {
  title: "Army duty stations for military families",
  description:
    "Search 35 U.S. Army duty stations, compare a wish list, and read family reviews of schools, housing, BAH, childcare, spouse jobs, and EFMP fit.",
};

async function StationBoard() {
  const stations = await getStations();
  return <HomeExplorer stations={stations} />;
}

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-4">
      <section className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
          Find the next duty station your family can actually live with.
        </h1>
        <p className="mt-2 text-sm text-olive sm:text-base">
          Real installation facts first. Family scores appear only after approved
          reviews — never invented ratings.
        </p>
      </section>

      <Suspense fallback={<HomeExplorer stations={seedStations()} />}>
        <StationBoard />
      </Suspense>

      <section className="mt-10 rounded-2xl border border-sand bg-card p-5">
        <h2 className="text-xl font-semibold text-navy">
          Weekly PCS & Duty Station Brief — 5 quick picks every Thursday
        </h2>
        <p className="mt-2 mb-4 text-sm text-olive">
          A short Thursday email with five posts worth a closer look. No spam,
          no fake rankings.
        </p>
        <NewsletterForm />
      </section>
    </main>
  );
}
