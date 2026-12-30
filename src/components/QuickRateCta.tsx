import Link from "next/link";

export function quickRateHref(options?: {
  station?: string;
  src?: string;
}): string {
  const params = new URLSearchParams();
  if (options?.station) params.set("station", options.station);
  if (options?.src) params.set("src", options.src);
  const query = params.toString();
  return query ? `/rate?${query}` : "/rate";
}

export function QuickRateCta({
  stationSlug,
  stationName,
  src,
  compact = false,
}: {
  stationSlug?: string;
  stationName?: string;
  src?: string;
  compact?: boolean;
}) {
  const href = quickRateHref({ station: stationSlug, src });
  const heading = stationName
    ? `Lived here? Rate it in 30 seconds`
    : "Lived on post? Rate it in 30 seconds";
  const detail = stationName
    ? `Star the categories that matter for ${stationName}. No account needed. Scores appear after an editor reviews them.`
    : "Pick a duty station, tap a few stars, and you are done. No account needed. Scores appear after an editor reviews them.";

  if (compact) {
    return (
      <Link
        href={href}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-amber px-4 text-sm font-semibold text-white"
      >
        Lived here? Rate it in 30 seconds
      </Link>
    );
  }

  return (
    <section className="guide-card space-y-3 p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber">
        30-second rating
      </p>
      <h2 className="font-serif text-2xl text-navy">{heading}</h2>
      <p className="text-sm leading-6 text-olive">{detail}</p>
      <Link
        href={href}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-amber px-4 font-semibold text-white sm:w-auto"
      >
        Rate in 30 seconds
      </Link>
    </section>
  );
}
