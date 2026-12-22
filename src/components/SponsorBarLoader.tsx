import { SponsorBar } from "@/components/SponsorBar";
import { getActiveSponsor } from "@/lib/stations";

export async function SponsorBarLoader() {
  const sponsor = await getActiveSponsor();
  return <SponsorBar sponsor={sponsor} />;
}
