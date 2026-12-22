import { getSiteUrl, SITE_NAME } from "@/lib/site";
import type { ActiveSponsor, StationRecord } from "@/lib/types";

export type NewsletterPick = {
  title: string;
  line: string;
  href: string;
};

export type NewsletterContent = {
  subject: string;
  preview: string;
  html: string;
  text: string;
  picks: NewsletterPick[];
  sponsorLine: string;
};

function pickStations(stations: StationRecord[]): StationRecord[] {
  const featured = stations.filter((station) => station.featured);
  const rest = stations.filter((station) => !station.featured);
  return [...featured, ...rest].slice(0, 5);
}

export function buildWeeklyNewsletter(options: {
  stations: StationRecord[];
  sponsor: ActiveSponsor | null;
}): NewsletterContent {
  const site = getSiteUrl();
  const picks = pickStations(options.stations).map((station) => {
    const reviewLine =
      station.reviewCount === 0
        ? "Awaiting first family reviews"
        : `${station.reviewCount} family review${station.reviewCount === 1 ? "" : "s"}`;
    return {
      title: station.name,
      line: `${station.locationLabel} · ${station.conus ? "CONUS" : "OCONUS"} · ${reviewLine}`,
      href: `${site}/stations/${station.slug}`,
    };
  });

  const sponsorLine = options.sponsor
    ? `Sponsored by ${options.sponsor.name}`
    : "This week's brief is unsponsored. Sponsor a Thursday issue at the site.";

  const subject = "Weekly PCS & Duty Station Brief — 5 quick picks";
  const preview =
    "Five Army posts worth a closer look this week, plus school and EFMP notes.";

  const text = [
    SITE_NAME,
    subject,
    "",
    ...picks.map(
      (pick, index) => `${index + 1}. ${pick.title} — ${pick.line}\n   ${pick.href}`,
    ),
    "",
    sponsorLine,
    options.sponsor ? `${site}/go/${options.sponsor.slug}` : `${site}/sponsor`,
    "",
    `Compare posts: ${site}/compare`,
    `Submit a family review: ${site}/submit`,
    `Unsubscribe or manage mail from your inbox provider.`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4f1ea;color:#1b2430;font-family:Georgia,serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ea;padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #d7d1c4;">
            <tr>
              <td style="background:#1b2a4a;color:#f4f1ea;padding:24px 28px;">
                <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#c5b48a;">${SITE_NAME}</div>
                <h1 style="margin:8px 0 0;font-size:26px;line-height:1.2;">Weekly PCS &amp; Duty Station Brief</h1>
                <p style="margin:8px 0 0;font-size:15px;color:#d9e0ea;">5 quick picks every Thursday</p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                ${picks
                  .map(
                    (pick, index) => `
                  <p style="margin:0 0 16px;font-size:16px;line-height:1.45;">
                    <strong>${index + 1}. <a href="${pick.href}" style="color:#1b2a4a;">${pick.title}</a></strong><br />
                    <span style="color:#3d4a3a;">${pick.line}</span>
                  </p>`,
                  )
                  .join("")}
                <p style="margin:20px 0 0;padding-top:16px;border-top:1px solid #e4ddd0;font-size:14px;color:#3d4a3a;">
                  ${sponsorLine}
                  ${
                    options.sponsor
                      ? ` · <a href="${site}/go/${options.sponsor.slug}" style="color:#1b2a4a;">Visit sponsor</a>`
                      : ` · <a href="${site}/sponsor" style="color:#1b2a4a;">Sponsor this brief</a>`
                  }
                </p>
                <p style="margin:16px 0 0;font-size:14px;">
                  <a href="${site}/compare" style="color:#1b2a4a;">Compare a wish list</a>
                  &nbsp;·&nbsp;
                  <a href="${site}/submit" style="color:#1b2a4a;">Submit a family review</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, preview, html, text, picks, sponsorLine };
}
