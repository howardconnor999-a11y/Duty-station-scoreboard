import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { buildWeeklyNewsletter } from "@/lib/newsletter";
import { getActiveSponsor, getStations } from "@/lib/stations";

export async function GET(request: Request) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const [stations, sponsor] = await Promise.all([
    getStations(),
    getActiveSponsor(),
  ]);
  const newsletter = buildWeeklyNewsletter({ stations, sponsor });
  return NextResponse.json(newsletter);
}
