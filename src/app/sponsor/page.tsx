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
        <div key={label} className="rounded-2xl border border-sand bg-card p-4">
          <dt className="text-sm text-olive">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold text-navy">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function SponsorPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-5">
      <header>
        <h1 className="text-3xl font-semibold text-navy">
          Sponsor Duty Station Scoreboard
        </h1>
        <p className="mt-2 text-olive">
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

      <section className="rounded-2xl border border-sand bg-card p-5">
        <h2 className="text-xl font-semibold text-navy">Get in touch</h2>
        <p className="mt-2 mb-4 text-sm text-olive">
          Tell us the company, site, and week you want. We reply by email.
        </p>
        <SponsorInquiryForm />
      </section>
    </main>
  );
}
