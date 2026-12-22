"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const BOT_RE =
  /bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|bingpreview/i;

export function PageviewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/api") || pathname.startsWith("/go/")) {
      return;
    }
    if (BOT_RE.test(navigator.userAgent)) return;

    const payload = JSON.stringify({
      path: pathname,
      referrer: document.referrer || null,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/pageview", blob);
      return;
    }

    void fetch("/api/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  }, [pathname]);

  return null;
}
