import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-chrome mt-auto border-t border-sand bg-card">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-olive">
        <p>
          Facts come from official installation, school, and military medical
          sources. Family scores appear only after approved reviews.
        </p>
        <div className="flex flex-wrap gap-3 text-navy">
          <Link href="/pcs-guide" className="underline">
            PCS Guide
          </Link>
          <Link href="/rate" className="underline">
            Rate in 30 seconds
          </Link>
          <Link href="/submit" className="underline">
            Submit a review
          </Link>
          <Link href="/sponsor" className="underline">
            Sponsor
          </Link>
          <Link href="/compare" className="underline">
            Wish-list compare
          </Link>
        </div>
      </div>
    </footer>
  );
}
