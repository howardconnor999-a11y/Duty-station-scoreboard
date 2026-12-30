import { SponsorBar } from "@/components/SponsorBar";
import { getActiveSponsor } from "@/lib/stations";
import type { ActiveSponsor } from "@/lib/types";

export async function SponsorBarLoader() {
  let sponsor: ActiveSponsor | null = null;
  try {
    sponsor = await getActiveSponsor();
  } catch (error) {
    console.error("[SponsorBarLoader]", error);
  }
  return <SponsorBar sponsor={sponsor} />;
}
