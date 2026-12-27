/**
 * Shared rules for the built-in pageview counter.
 * Health checks keep issuing ordinary HTTP GETs; only browser beacons from
 * human visitors should be stored or included in stats.
 */

export const AUTOMATED_UA_PATTERN =
  /bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|bingpreview|curl|wget|python-requests|python-urllib|aiohttp|httpx|go-http-client|java\/|apache-httpclient|okhttp|libwww|scrapy|httpie|postmanruntime|insomnia|powershell|axios|node-fetch|undici|got\/|node\.js|phantomjs|headlesschrome|puppeteer|playwright|selenium|webdriver|pingdom|uptimerobot|statuscake|betteruptime|health[\s_-]?check|kube-probe|googlehc|site24x7|newrelicpinger|check_http|monitoring/i;

/** Postgres fragment matching stored user agents that look like real browsers. */
export const HUMAN_PAGEVIEW_SQL = `
  user_agent IS NOT NULL
  AND btrim(user_agent) <> ''
  AND user_agent ~* 'mozilla/'
  AND user_agent !~* 'bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|bingpreview|curl|wget|python-requests|python-urllib|aiohttp|httpx|go-http-client|java/|apache-httpclient|okhttp|libwww|scrapy|httpie|postmanruntime|insomnia|powershell|axios|node-fetch|undici|got/|node\\.js|phantomjs|headlesschrome|puppeteer|playwright|selenium|webdriver|pingdom|uptimerobot|statuscake|betteruptime|health[\\s_-]?check|kube-probe|googlehc|site24x7|newrelicpinger|check_http|monitoring'
`.trim();

const PREFETCH_HEADER_NAMES = [
  "purpose",
  "sec-purpose",
  "x-purpose",
  "x-moz",
] as const;

export function isAutomatedUserAgent(userAgent: string | null | undefined): boolean {
  const ua = userAgent?.trim() ?? "";
  if (!ua) return true;
  if (AUTOMATED_UA_PATTERN.test(ua)) return true;
  // Scripted clients (curl, wget, language runtimes) omit the Mozilla token
  // that browsers send.
  if (!/mozilla\//i.test(ua)) return true;
  return false;
}

export function isPrefetchOrPrerender(headers: Headers): boolean {
  for (const name of PREFETCH_HEADER_NAMES) {
    const value = headers.get(name)?.toLowerCase() ?? "";
    if (
      value.includes("prefetch") ||
      value.includes("prerender") ||
      value.includes("preview")
    ) {
      return true;
    }
  }
  if (headers.get("next-router-prefetch")) return true;
  if (headers.get("next-router-segment-prefetch")) return true;
  if (headers.get("x-middleware-prefetch")) return true;
  return false;
}

export function shouldSkipPageview(input: {
  method: string;
  userAgent: string | null | undefined;
  headers: Headers;
}): boolean {
  if (input.method.toUpperCase() !== "POST") return true;
  if (isPrefetchOrPrerender(input.headers)) return true;
  if (isAutomatedUserAgent(input.userAgent)) return true;
  return false;
}

export function humanPageviewCountSql(extraWhere?: string): string {
  const where = extraWhere
    ? `${HUMAN_PAGEVIEW_SQL} AND ${extraWhere}`
    : HUMAN_PAGEVIEW_SQL;
  return `SELECT COUNT(*)::text AS count FROM pageviews WHERE ${where}`;
}
