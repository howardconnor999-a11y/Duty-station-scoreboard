"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isAutomatedUserAgent } from "@/lib/pageview-filter";

export function PageviewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/api") || pathname.startsWith("/go/")) {
      return;
    }
    if (navigator.webdriver) return;
    if (isAutomatedUserAgent(navigator.userAgent)) return;
    if ("prerendering" in document && Boolean((document as Document & { prerendering?: boolean }).prerendering)) {
      return;
    }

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
