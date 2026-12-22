"use client";

import Link from "next/link";
import { useWishList } from "@/components/WishListProvider";

export function CompareBar() {
  const { slugs } = useWishList();
  if (slugs.length === 0) return null;

  return (
    <div className="site-chrome fixed inset-x-0 bottom-0 z-40 border-t border-navy/20 bg-navy px-4 py-3 text-[#faf8f5] shadow-lg">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <p className="text-sm">
          {slugs.length} station{slugs.length === 1 ? "" : "s"} on your wish list
        </p>
        <Link
          href={`/compare?stations=${slugs.join(",")}`}
          className="rounded-full bg-amber px-4 py-2 text-sm font-semibold text-white"
        >
          Compare Wish List ({slugs.length})
        </Link>
      </div>
    </div>
  );
}
