"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ActiveSponsor } from "@/lib/types";

const DISMISS_KEY = "dss-sponsor-dismissed";

export function SponsorBar({ sponsor }: { sponsor: ActiveSponsor | null }) {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    setHidden(window.sessionStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (hidden) return null;

  return (
    <div className="site-chrome border-b border-sand bg-navy text-sm text-[#f6f3ec]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
        {sponsor ? (
          <p className="min-w-0 truncate">
            Sponsored by{" "}
            <Link href={`/go/${sponsor.slug}`} className="font-semibold underline">
              {sponsor.name}
            </Link>
            {sponsor.tagline ? (
              <span className="text-[#d9e0ea]"> — {sponsor.tagline}</span>
            ) : null}
          </p>
        ) : (
          <p>
            <Link href="/sponsor" className="underline">
              Sponsor Duty Station Scoreboard
            </Link>
          </p>
        )}
        <button
          type="button"
          className="shrink-0 rounded px-2 py-1 text-xs uppercase tracking-wide text-[#d9e0ea] hover:bg-white/10"
          onClick={() => {
            window.sessionStorage.setItem(DISMISS_KEY, "1");
            setHidden(true);
          }}
          aria-label="Close sponsor bar"
        >
          Close
        </button>
      </div>
    </div>
  );
}
