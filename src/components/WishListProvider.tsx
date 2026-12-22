"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "dss-wishlist";
const MAX_STATIONS = 4;

type WishListContextValue = {
  slugs: string[];
  ready: boolean;
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  add: (slug: string) => void;
  remove: (slug: string) => void;
  setAll: (slugs: string[]) => void;
};

const WishListContext = createContext<WishListContextValue | null>(null);

function readStored(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_STATIONS);
  } catch {
    return [];
  }
}

export function WishListProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSlugs(readStored());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  }, [ready, slugs]);

  const value = useMemo<WishListContextValue>(
    () => ({
      slugs,
      ready,
      has: (slug) => slugs.includes(slug),
      toggle: (slug) => {
        setSlugs((current) => {
          const next = current.includes(slug)
            ? current.filter((item) => item !== slug)
            : current.length >= MAX_STATIONS
              ? current
              : [...current, slug];
          return next.slice(0, MAX_STATIONS);
        });
      },
      add: (slug) => {
        setSlugs((current) => {
          if (current.includes(slug) || current.length >= MAX_STATIONS) {
            return current;
          }
          return [...current, slug];
        });
      },
      remove: (slug) =>
        setSlugs((current) => current.filter((item) => item !== slug)),
      setAll: (next) =>
        setSlugs(Array.from(new Set(next)).slice(0, MAX_STATIONS)),
    }),
    [slugs],
  );

  return (
    <WishListContext.Provider value={value}>{children}</WishListContext.Provider>
  );
}

export function useWishList() {
  const context = useContext(WishListContext);
  if (!context) {
    throw new Error("useWishList must be used within WishListProvider");
  }
  return context;
}
