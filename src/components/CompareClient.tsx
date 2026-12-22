"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { useWishList } from "@/components/WishListProvider";
import { RATING_KEYS, RATING_LABELS, type StationRecord } from "@/lib/types";

export function CompareClient({ stations }: { stations: StationRecord[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { slugs, ready, setAll, add, remove } = useWishList();
  const hydratedFromUrl = useRef(false);
  const setAllRef = useRef(setAll);
  setAllRef.current = setAll;

  useEffect(() => {
    if (!ready || hydratedFromUrl.current) return;
    hydratedFromUrl.current = true;
    const fromUrl = searchParams.get("stations");
    if (!fromUrl) return;
    const parsed = fromUrl
      .split(",")
      .map((item) => item.trim())
      .filter((slug) => stations.some((station) => station.slug === slug));
    if (parsed.length > 0) setAllRef.current(parsed);
  }, [ready, searchParams, stations]);

  useEffect(() => {
    if (!ready || !hydratedFromUrl.current) return;
    const next = slugs.join(",");
    const current = searchParams.get("stations") ?? "";
    if (next === current) return;
    const url = next ? `/compare?stations=${next}` : "/compare";
    router.replace(url, { scroll: false });
  }, [ready, router, searchParams, slugs]);

  const selected = useMemo(
    () =>
      slugs
        .map((slug) => stations.find((station) => station.slug === slug))
        .filter((station): station is StationRecord => Boolean(station)),
    [slugs, stations],
  );

  const available = stations.filter((station) => !slugs.includes(station.slug));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-sand bg-card p-4">
        <label className="block text-sm font-medium text-navy">
          Add a station
          <select
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) add(event.target.value);
              event.target.value = "";
            }}
            disabled={slugs.length >= 4}
          >
            <option value="">Choose a duty station</option>
            {available.map((station) => (
              <option key={station.slug} value={station.slug}>
                {station.name}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-sm text-olive">
          Compare 2 to 4 stations. Selections stay on this device and in the
          shareable URL.
        </p>
      </div>

      {selected.length < 2 ? (
        <p className="rounded-xl border border-sand bg-card p-4 text-navy">
          Add at least two stations to see a side-by-side comparison.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand bg-card">
          <table className="min-w-[640px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand">
                <th className="p-3 text-olive">Fact</th>
                {selected.map((station) => (
                  <th key={station.slug} className="p-3 text-navy">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/stations/${station.slug}`} className="underline">
                        {station.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(station.slug)}
                        className="text-xs text-olive underline"
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-sand">
                <th className="p-3 font-medium text-olive">Location</th>
                {selected.map((station) => (
                  <td key={station.slug} className="p-3">
                    {station.locationLabel}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-sand">
                <th className="p-3 font-medium text-olive">CONUS / OCONUS</th>
                {selected.map((station) => (
                  <td key={station.slug} className="p-3">
                    {station.region}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-sand">
                <th className="p-3 font-medium text-olive">Major units</th>
                {selected.map((station) => (
                  <td key={station.slug} className="p-3">
                    {station.majorUnits.join(", ")}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-sand">
                <th className="p-3 font-medium text-olive">Public schools</th>
                {selected.map((station) => (
                  <td key={station.slug} className="p-3">
                    {station.schoolDistricts.join(", ")}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-sand">
                <th className="p-3 font-medium text-olive">Medical / EFMP</th>
                {selected.map((station) => (
                  <td key={station.slug} className="p-3">
                    {station.medicalNotes}
                  </td>
                ))}
              </tr>
              {RATING_KEYS.map((key) => (
                <tr key={key} className="border-b border-sand">
                  <th className="p-3 font-medium text-olive">{RATING_LABELS[key]}</th>
                  {selected.map((station) => (
                    <td key={station.slug} className="p-3">
                      {station.reviewCount === 0 || station.averages[key] === null
                        ? "No family reviews yet"
                        : station.averages[key]?.toFixed(1)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
