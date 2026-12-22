import type { Metadata } from "next";
import { Suspense } from "react";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";
import { getPublicStats } from "@/lib/stations";

export const metadata: Metadata = {
  title: "Sponsor Duty Station Scoreboard",
  description:
    "Reach military families during PCS season with one weekly sponsor slot: a closable site banner and a Sponsored by line in Thursday's newsletter.",
};

async function LiveStats() {
  const stats = await getPublicStats();
  return (
    <dl className="grid grid-cols-2 gap-3">
      {[
        ["Duty stations", stats.stations],
        ["Total pageviews", stats.pageviews],
        ["Newsletter subscribers", stats.subscribers],
        ["Pageviews, last 30 days", stats.pageviews30d],
      ].map(([label, value]) => (
        <div key={label} className="guide-card p-5">
          <dt className="text-sm text-olive">{label}</dt>
          <dd className="mt-1 font-serif text-3xl text-navy">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function SponsorPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      <header>
        <h1 className="font-serif text-4xl text-navy">
          Sponsor Duty Station Scoreboard
        </h1>
        <p className="mt-2 leading-7 text-olive">
          One weekly slot for companies that serve military families: a closable
          site banner plus a “Sponsored by” line in Thursday’s newsletter.
          Starting at $150/week. No checkout on this page yet — send an inquiry
          and we will confirm the week.
        </p>
      </header>

      <Suspense
        fallback={
          <p className="text-sm text-olive">Loading live audience stats…</p>
        }
      >
        <LiveStats />
      </Suspense>

      <section className="guide-card p-6">
        <h2 className="font-serif text-2xl text-navy">Get in touch</h2>
        <p className="mt-2 mb-4 text-sm text-olive">
          Tell us the company, site, and week you want. We reply by email.
        </p>
        <SponsorInquiryForm />
      </section>
    </main>
  );
}
