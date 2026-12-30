import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeExplorer } from "@/components/HomeExplorer";
import { NewsletterForm } from "@/components/NewsletterForm";
import { QuickRateCta } from "@/components/QuickRateCta";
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
    <main className="mx-auto w-full max-w-5xl px-4 py-6">
      <section className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber">
          A family PCS guide
        </p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-navy sm:text-4xl">
          Find the next duty station your family can actually live with.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-olive">
          Real installation facts first. Family scores appear only after approved
          reviews — never invented ratings.
        </p>
      </section>

      <div className="mb-6">
        <QuickRateCta src="home" />
      </div>

      <Suspense fallback={<HomeExplorer stations={seedStations()} />}>
        <StationBoard />
      </Suspense>

      <section className="guide-card mt-10 p-6">
        <h2 className="font-serif text-2xl text-navy">
          Weekly PCS & Duty Station Brief — 5 quick picks every Thursday
        </h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-olive">
          A short Thursday email with five posts worth a closer look. No spam,
          no fake rankings.
        </p>
        <NewsletterForm />
      </section>
    </main>
  );
}
