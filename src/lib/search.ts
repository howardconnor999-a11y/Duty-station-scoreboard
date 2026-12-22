import type { StationRecord } from "@/lib/types";

export function stationMatchesQuery(station: StationRecord, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    station.name,
    station.locationLabel,
    station.state,
    station.country,
    station.region,
    ...station.aliases,
    ...station.majorUnits,
    ...station.schoolDistricts,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}
