import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-chrome border-b border-sand bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Military family PCS guide
          </div>
          <div className="font-serif text-xl text-navy">
            Duty Station Scoreboard
          </div>
        </Link>
        <nav className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-navy">
          <Link href="/pcs-guide" className="hover:underline">
            PCS Guide
          </Link>
          <Link href="/compare" className="hover:underline">
            Compare
          </Link>
          <Link href="/rate" className="hover:underline">
            Rate
          </Link>
          <Link href="/submit" className="hover:underline">
            Review
          </Link>
          <Link href="/sponsor" className="hover:underline">
            Sponsor
          </Link>
        </nav>
      </div>
    </header>
  );
}
