import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  humanPageviewCountSql,
  isAutomatedUserAgent,
  isPrefetchOrPrerender,
  shouldSkipPageview,
} from "../src/lib/pageview-filter.ts";

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SAFARI_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

function headers(init?: Record<string, string>): Headers {
  return new Headers(init);
}

describe("isAutomatedUserAgent", () => {
  it("treats curl, wget, and other scripted clients as automated", () => {
    for (const ua of [
      "curl/8.5.0",
      "Wget/1.21.4",
      "python-requests/2.32.3",
      "Go-http-client/1.1",
      "Java/17.0.2",
      "axios/1.7.7",
      "node-fetch/3.3.2",
      "undici",
      "",
    ]) {
      assert.equal(isAutomatedUserAgent(ua), true, ua);
    }
    assert.equal(isAutomatedUserAgent(null), true);
  });

  it("treats crawlers, monitors, and headless browsers as automated", () => {
    for (const ua of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "facebookexternalhit/1.1",
      "Pingdom.com_bot_version_1.4",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
      "Mozilla/5.0 (compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)",
    ]) {
      assert.equal(isAutomatedUserAgent(ua), true, ua);
    }
  });

  it("allows ordinary desktop and mobile browser user agents", () => {
    assert.equal(isAutomatedUserAgent(CHROME_UA), false);
    assert.equal(isAutomatedUserAgent(SAFARI_UA), false);
  });
});

describe("shouldSkipPageview", () => {
  it("skips non-POST methods used by health checks and probes", () => {
    assert.equal(
      shouldSkipPageview({ method: "GET", userAgent: CHROME_UA, headers: headers() }),
      true,
    );
    assert.equal(
      shouldSkipPageview({ method: "HEAD", userAgent: CHROME_UA, headers: headers() }),
      true,
    );
  });

  it("skips prefetch and prerender requests even with a browser user agent", () => {
    assert.equal(isPrefetchOrPrerender(headers({ purpose: "prefetch" })), true);
    assert.equal(
      shouldSkipPageview({
        method: "POST",
        userAgent: CHROME_UA,
        headers: headers({ "sec-purpose": "prefetch" }),
      }),
      true,
    );
    assert.equal(
      shouldSkipPageview({
        method: "POST",
        userAgent: CHROME_UA,
        headers: headers({ "next-router-prefetch": "1" }),
      }),
      true,
    );
  });

  it("skips curl POSTs and records browser POSTs", () => {
    assert.equal(
      shouldSkipPageview({
        method: "POST",
        userAgent: "curl/8.5.0",
        headers: headers({ "content-type": "application/json" }),
      }),
      true,
    );
    assert.equal(
      shouldSkipPageview({
        method: "POST",
        userAgent: CHROME_UA,
        headers: headers({ "content-type": "application/json" }),
      }),
      false,
    );
  });
});

describe("stats SQL and route wiring", () => {
  it("counts only human-looking stored user agents", () => {
    const sql = humanPageviewCountSql(`created_at >= NOW() - INTERVAL '7 days'`);
    assert.match(sql, /mozilla\//);
    assert.match(sql, /curl/);
    assert.match(sql, /created_at >= NOW\(\) - INTERVAL '7 days'/);
  });

  it("keeps pageview recording on the client beacon and admin stats fields", () => {
    const tracker = readFileSync(
      new URL("../src/components/PageviewTracker.tsx", import.meta.url),
      "utf8",
    );
    const route = readFileSync(
      new URL("../src/app/api/pageview/route.ts", import.meta.url),
      "utf8",
    );
    const stats = readFileSync(
      new URL("../src/app/api/admin/stats/route.ts", import.meta.url),
      "utf8",
    );
    const layout = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");

    assert.match(tracker, /sendBeacon\("\/api\/pageview"/);
    assert.match(tracker, /isAutomatedUserAgent/);
    assert.match(route, /shouldSkipPageview/);
    assert.match(route, /export async function GET/);
    assert.match(stats, /pageviews7d/);
    assert.match(stats, /pageviews30d/);
    assert.match(stats, /pageviewsTotal/);
    assert.match(stats, /humanPageviewCountSql/);
    assert.match(layout, /@vercel\/analytics\/next/);
    assert.match(layout, /<Analytics \/>/);
  });
});
