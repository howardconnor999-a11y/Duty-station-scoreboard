import type { Metadata } from "next";
import { PcsChecklist } from "@/components/PcsChecklist";
import { QuickRateCta } from "@/components/QuickRateCta";
import {
  PCS_CHECKLIST_PDF_FILENAME,
  PCS_CHECKLIST_PDF_HREF,
} from "@/data/pcs-checklist";

const PAGE_TITLE = "PCS Hand-Carry vs. HHG Movers Checklist";
const PAGE_DESCRIPTION =
  "Interactive PCS pack-out and hand-carry checklist for military families: what movers take in HHG, what is prohibited, and what to keep with you for the first two weeks.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/pcs-guide",
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "/pcs-guide",
    type: "article",
    siteName: "Duty Station Scoreboard",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function PcsGuidePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6">
      <header className="pcs-intro mb-6 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber">
          PCS pack-out guide
        </p>
        <h1 className="font-serif text-3xl leading-tight text-navy sm:text-4xl">
          PCS Pack-Out & Hand-Carry Checklist
        </h1>
        <p className="max-w-3xl text-base leading-7 text-olive">
          Practical, lived-experience tips paired with DoD and Military
          OneSource household goods (HHG) guidance. Use the checks to keep
          pack-out day, prohibited items, and your first-two-weeks kit in one
          place. Progress stays in this browser only.
        </p>
        <p className="max-w-3xl rounded-2xl border border-sand bg-card px-4 py-3 text-sm leading-6 text-olive">
          Verify installation-specific rules with your Transportation Office,
          TMO, or PPSO, and check state laws for firearms and alcohol before you
          move. This page is a planning aid, not official orders guidance.
        </p>
        <div className="no-print flex max-w-3xl flex-col gap-3 rounded-2xl border border-sand bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-navy">
              Free printable PDF · US Letter
            </p>
            <p className="mt-1 text-sm leading-6 text-olive">
              Download the one-page PCS Pack-Out &amp; Hand-Carry Checklist. No
              account needed.
            </p>
          </div>
          <a
            href={PCS_CHECKLIST_PDF_HREF}
            download={PCS_CHECKLIST_PDF_FILENAME}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-navy px-5 py-2 text-sm font-semibold text-white"
          >
            Download printable PDF
          </a>
        </div>
      </header>
      <div className="no-print mb-6">
        <QuickRateCta src="pcs-guide" />
      </div>
      <PcsChecklist />
    </main>
  );
}
