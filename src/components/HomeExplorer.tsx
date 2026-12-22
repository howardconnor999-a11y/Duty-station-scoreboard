"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { REGIONS } from "@/data/stations";
import { useWishList } from "@/components/WishListProvider";
import { stationMatchesQuery } from "@/lib/search";
import type { SortKey, StationRecord } from "@/lib/types";

const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: "alpha", label: "Alphabetical" },
  { key: "reviewed", label: "Most Reviewed" },
  { key: "family", label: "Family Score" },
  { key: "schools", label: "Schools" },
  { key: "bah", label: "BAH vs. COL" },
  { key: "efmp", label: "EFMP Fit" },
];

function scoreFor(station: StationRecord, sort: SortKey): number {
  if (sort === "reviewed") return station.reviewCount;
  if (sort === "family") return station.overall ?? -1;
  if (sort === "schools") return station.averages.schools ?? -1;
  if (sort === "bah") return station.averages.bahCol ?? -1;
  if (sort === "efmp") return station.averages.efmp ?? -1;
  return 0;
}

export function HomeExplorer({ stations }: { stations: StationRecord[] }) {
  const { has, toggle, slugs } = useWishList();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("All");
  const [sort, setSort] = useState<SortKey>("family");

  const filtered = useMemo(() => {
    const next = stations.filter((station) => {
      if (region !== "All" && station.region !== region) return false;
      return stationMatchesQuery(station, query);
    });
    next.sort((a, b) => {
      if (sort === "alpha") return a.name.localeCompare(b.name);
      const diff = scoreFor(b, sort) - scoreFor(a, sort);
      if (diff !== 0) return diff;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    return next;
  }, [query, region, sort, stations]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || filtered.length > 0) return;
    const handle = window.setTimeout(() => {
      void fetch("/api/search-miss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
    }, 600);
    return () => window.clearTimeout(handle);
  }, [filtered.length, query]);

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="sr-only">Search duty stations</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search posts, units, or school districts"
          className="min-h-12 w-full rounded-xl border border-sand bg-white px-4 text-base text-navy outline-none ring-navy focus:ring-2"
        />
      </label>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {REGIONS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setRegion(item)}
            className={`shrink-0 rounded-full px-3 py-2 text-sm font-medium ${
              region === item
                ? "bg-navy text-white"
                : "border border-sand bg-card text-navy"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-olive">
          {filtered.length} station{filtered.length === 1 ? "" : "s"}
        </p>
        <label className="flex items-center gap-2 text-sm text-navy">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="rounded-lg border border-sand bg-white px-2 py-2"
          >
            {SORTS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-sand bg-card p-4 text-navy">
          No matching duty stations. Try a unit, state, or former post name.
        </p>
      ) : (
        <ul className="grid gap-3">
          {filtered.map((station) => {
            const selected = has(station.slug);
            const atCap = slugs.length >= 4 && !selected;
            return (
              <li
                key={station.slug}
                className="rounded-2xl border border-sand bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/stations/${station.slug}`}
                      className="text-lg font-semibold text-navy hover:underline"
                    >
                      {station.name}
                    </Link>
                    <p className="text-sm text-olive">{station.locationLabel}</p>
                  </div>
                  <span className="rounded-full bg-sand px-2 py-1 text-xs font-semibold uppercase tracking-wide text-navy">
                    {station.conus ? "CONUS" : "OCONUS"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-navy">
                  {station.majorUnits.slice(0, 2).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-olive">
                  Schools: {station.schoolDistricts.slice(0, 2).join(" · ")}
                </p>
                <p className="mt-2 text-sm font-medium text-navy">
                  {station.reviewCount === 0
                    ? "Awaiting first family reviews"
                    : `${station.reviewCount} family review${
                        station.reviewCount === 1 ? "" : "s"
                      } · Family score ${station.overall?.toFixed(1)}`}
                </p>
                <button
                  type="button"
                  disabled={atCap}
                  onClick={() => toggle(station.slug)}
                  className={`mt-3 min-h-11 w-full rounded-xl px-4 text-sm font-semibold ${
                    selected
                      ? "bg-olive text-white"
                      : "border border-navy text-navy disabled:opacity-50"
                  }`}
                >
                  {selected ? "On Wish List" : "+ Add to Wish List"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
