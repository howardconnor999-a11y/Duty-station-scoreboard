"use client";

import Link from "next/link";
import { useWishList } from "@/components/WishListProvider";

export function StationActions({ slug }: { slug: string }) {
  const { has, toggle, slugs } = useWishList();
  const selected = has(slug);
  const atCap = slugs.length >= 4 && !selected;

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <button
        type="button"
        disabled={atCap}
        onClick={() => toggle(slug)}
        className={`min-h-12 flex-1 rounded-xl px-4 font-semibold ${
          selected ? "bg-amber text-white" : "bg-olive text-white disabled:opacity-50"
        }`}
      >
        {selected ? "On Wish List" : "+ Add to Wish List"}
      </button>
      <Link
        href={`/submit?station=${slug}`}
        className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-olive px-4 font-semibold text-olive"
      >
        Submit a Review for This Post
      </Link>
    </div>
  );
}
