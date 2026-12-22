import type { StationSeed } from "@/data/stations";

function slugPart(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function zillowHomesUrl(station: StationSeed): string {
  const place = station.conus || station.country === "United States"
    ? `${station.locationLabel.split(",")[0]}-${station.state}`
    : `${station.locationLabel.split(",")[0]}-${station.country}`;
  return `https://www.zillow.com/homes/${slugPart(place)}_rb/`;
}

export function googleMapsUrl(station: StationSeed): string {
  const query = `${station.name} ${station.locationLabel}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
