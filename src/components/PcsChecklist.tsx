"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  allPcsCheckIds,
  PCS_CHECKLIST_PDF_FILENAME,
  PCS_CHECKLIST_PDF_HREF,
  PCS_HANDCARRY_GROUPS,
  PCS_JUMP_SECTIONS,
  PCS_PACKOUT_ITEMS,
  PCS_PROHIBITED_ITEMS,
  PCS_RISK_ITEMS,
  PCS_STORAGE_KEY,
  type PcsCheckItem,
  type PcsJumpId,
} from "@/data/pcs-checklist";

const CHECK_IDS = allPcsCheckIds();
const STORE_EVENT = "dss-pcs-checklist";
const EMPTY_SNAPSHOT = "{}";

type CheckedMap = Record<string, boolean>;

function parseChecks(raw: string): CheckedMap {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const next: CheckedMap = {};
    for (const id of CHECK_IDS) {
      if ((parsed as Record<string, unknown>)[id] === true) {
        next[id] = true;
      }
    }
    return next;
  } catch {
    return {};
  }
}

function subscribeChecks(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORE_EVENT, onStoreChange);
  };
}

function getChecksSnapshot() {
  try {
    return window.localStorage.getItem(PCS_STORAGE_KEY) ?? EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getServerChecksSnapshot() {
  return EMPTY_SNAPSHOT;
}

function writeChecks(next: CheckedMap) {
  try {
    window.localStorage.setItem(PCS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private browsing or blocked storage should not break the checklist.
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

function CheckRow({
  item,
  checked,
  onToggle,
}: {
  item: PcsCheckItem;
  checked: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <label
      className={`pcs-check-row flex cursor-pointer gap-3 rounded-xl border px-3 py-3 ${
        checked
          ? "border-olive/30 bg-olive/10"
          : "border-sand bg-background"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(item.id)}
        className="pcs-checkbox mt-1 size-5 shrink-0 accent-olive"
      />
      <span className="min-w-0">
        <span
          className={`block font-medium text-navy ${checked ? "line-through decoration-olive/50" : ""}`}
        >
          {item.title}
        </span>
        {item.detail ? (
          <span className="mt-1 block text-sm leading-6 text-olive">
            {item.detail}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export function PcsChecklist() {
  const snapshot = useSyncExternalStore(
    subscribeChecks,
    getChecksSnapshot,
    getServerChecksSnapshot,
  );
  const checked = useMemo(() => parseChecks(snapshot), [snapshot]);
  const [filter, setFilter] = useState<"all" | PcsJumpId>("all");
  const [confirmReset, setConfirmReset] = useState(false);

  const checkedCount = useMemo(
    () => CHECK_IDS.filter((id) => checked[id]).length,
    [checked],
  );

  function toggle(id: string) {
    const next = { ...checked };
    if (next[id]) {
      delete next[id];
    } else {
      next[id] = true;
    }
    writeChecks(next);
    setConfirmReset(false);
  }

  function resetChecks() {
    writeChecks({});
    setConfirmReset(false);
  }

  function jumpTo(id: "all" | PcsJumpId) {
    setFilter(id);
    const targetId = id === "all" ? "pack-out" : id;
    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function sectionVisible(id: PcsJumpId) {
    return filter === "all" || filter === id;
  }

  return (
    <div className="pcs-checklist space-y-6">
      <p className="pcs-print-progress hidden text-sm text-olive">
        {checkedCount} of {CHECK_IDS.length} checked
      </p>

      <div className="pcs-toolbar no-print sticky top-0 z-20 -mx-4 border-b border-sand bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-navy" aria-live="polite">
            {checkedCount} of {CHECK_IDS.length} checked
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={PCS_CHECKLIST_PDF_HREF}
              download={PCS_CHECKLIST_PDF_FILENAME}
              className="inline-flex min-h-11 items-center rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white"
            >
              Download printable PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-11 rounded-full border border-sand bg-card px-4 py-2 text-sm font-medium text-navy"
            >
              Print / Save PDF
            </button>
            {confirmReset ? (
              <>
                <button
                  type="button"
                  onClick={resetChecks}
                  className="min-h-11 rounded-full bg-amber px-4 py-2 text-sm font-semibold text-white"
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-11 rounded-full border border-sand bg-card px-4 py-2 text-sm font-medium text-navy"
                >
                  Keep checks
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={checkedCount === 0}
                className="min-h-11 rounded-full border border-sand bg-card px-4 py-2 text-sm font-medium text-navy disabled:opacity-50"
              >
                Reset checklist
              </button>
            )}
          </div>
        </div>
        {confirmReset ? (
          <p className="mt-2 text-sm text-olive">
            Clear every check saved in this browser?
          </p>
        ) : null}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
          <div
            className="h-full rounded-full bg-olive transition-[width] duration-200"
            style={{
              width: `${CHECK_IDS.length === 0 ? 0 : (checkedCount / CHECK_IDS.length) * 100}%`,
            }}
          />
        </div>
        <nav
          className="mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
          aria-label="Checklist sections"
        >
          <button
            type="button"
            aria-current={filter === "all" ? "true" : undefined}
            onClick={() => jumpTo("all")}
            className={`min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              filter === "all"
                ? "bg-olive text-white"
                : "border border-sand bg-card text-navy"
            }`}
          >
            All
          </button>
          {PCS_JUMP_SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              aria-current={filter === section.id ? "true" : undefined}
              onClick={() => jumpTo(section.id)}
              className={`min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
                filter === section.id
                  ? "bg-olive text-white"
                  : "border border-sand bg-card text-navy"
              }`}
            >
              {section.label}
            </button>
          ))}
        </nav>
      </div>

      <section
        id="pack-out"
        className={`pcs-section scroll-mt-56 space-y-4 ${sectionVisible("pack-out") ? "" : "pcs-section-hidden"}`}
      >
        <div className="pcs-section-heading">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
            Section 1
          </p>
          <h2 className="mt-1 font-serif text-3xl text-navy">
            Before & During Pack-Out
          </h2>
        </div>
        <div className="guide-card space-y-3 p-4 sm:p-5">
          {PCS_PACKOUT_ITEMS.map((item) => (
            <CheckRow
              key={item.id}
              item={item}
              checked={Boolean(checked[item.id])}
              onToggle={toggle}
            />
          ))}
        </div>
        <aside className="rounded-2xl border border-amber/30 bg-amber-soft p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
            Pro tip
          </p>
          <p className="mt-2 text-sm leading-6 text-navy">
            If your HHG delivery is delayed, tap your new installation&apos;s{" "}
            <strong>Loan Closet / Lending Locker</strong> to borrow cookware,
            dishes, air mattresses, or small appliances for free.
          </p>
        </aside>
      </section>

      <section
        id="dont-pack"
        className={`pcs-section scroll-mt-56 space-y-4 ${sectionVisible("dont-pack") ? "" : "pcs-section-hidden"}`}
      >
        <div className="pcs-section-heading">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
            Section 2
          </p>
          <h2 className="mt-1 font-serif text-3xl text-navy">
            Prohibited & Don&apos;t-Pack Items
          </h2>
          <p className="mt-2 text-sm leading-6 text-olive">
            Tick these off as you confirm they stay off the truck.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="guide-card space-y-3 p-4 sm:p-5">
            <h3 className="font-serif text-xl text-navy">
              Strictly Prohibited
            </h3>
            <p className="text-sm text-olive">Movers won&apos;t touch these.</p>
            {PCS_PROHIBITED_ITEMS.map((item) => (
              <CheckRow
                key={item.id}
                item={item}
                checked={Boolean(checked[item.id])}
                onToggle={toggle}
              />
            ))}
          </div>
          <div className="guide-card space-y-3 p-4 sm:p-5">
            <h3 className="font-serif text-xl text-navy">
              Leak, Melt & State-Rule Risks
            </h3>
            <p className="text-sm text-olive">Best not to pack.</p>
            {PCS_RISK_ITEMS.map((item) => (
              <CheckRow
                key={item.id}
                item={item}
                checked={Boolean(checked[item.id])}
                onToggle={toggle}
              />
            ))}
          </div>
        </div>
        <aside className="guide-card space-y-2 p-4 sm:p-5">
          <h3 className="font-serif text-xl text-navy">
            Firearms & gun safes
          </h3>
          <p className="text-sm leading-6 text-olive">
            Firearms are technically allowed in HHG only if serialized
            (post-1968), rendered inoperable (bolt, firing pin, or trigger
            assembly removed), and listed on the inventory. Most families choose
            to hand-carry them in their POV instead — verify laws in every state
            along your route. Bonus DoD perk: an <strong>empty</strong> gun safe
            up to 500 lbs ships free above your HHG weight allowance and cannot
            have firearms locked inside.
          </p>
        </aside>
      </section>

      <section
        id="hand-carry"
        className={`pcs-section scroll-mt-56 space-y-4 ${sectionVisible("hand-carry") ? "" : "pcs-section-hidden"}`}
      >
        <div className="pcs-section-heading">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
            Section 3
          </p>
          <h2 className="mt-1 font-serif text-3xl text-navy">
            Hand-Carry & First 2 Weeks Kit
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {PCS_HANDCARRY_GROUPS.map((group) => (
            <div key={group.id} className="guide-card space-y-3 p-4 sm:p-5">
              <h3 className="font-serif text-xl text-navy">{group.title}</h3>
              {group.items.map((item) => (
                <CheckRow
                  key={item.id}
                  item={item}
                  checked={Boolean(checked[item.id])}
                  onToggle={toggle}
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section
        id="next-steps"
        className={`pcs-section scroll-mt-56 ${sectionVisible("next-steps") ? "" : "pcs-section-hidden"}`}
      >
        <div className="guide-card space-y-4 p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
            After the boxes
          </p>
          <h2 className="font-serif text-2xl text-navy sm:text-3xl">
            The next post is easier with a little local intel.
          </h2>
          <p className="text-sm leading-6 text-olive">
            Once the truck is loaded, take a few minutes to look ahead — or leave
            a note for the family coming in behind you.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/"
              className="rounded-2xl border border-sand bg-background p-4 hover:border-olive"
            >
              <p className="font-serif text-xl text-navy">
                Browse the Duty Station Scoreboard
              </p>
              <p className="mt-2 text-sm leading-6 text-olive">
                Check housing, schools, EFMP, and off-post living at your next
                post.
              </p>
            </Link>
            <Link
              href="/submit"
              className="rounded-2xl border border-sand bg-background p-4 hover:border-olive"
            >
              <p className="font-serif text-xl text-navy">
                Review your last duty station
              </p>
              <p className="mt-2 text-sm leading-6 text-olive">
                A short family review helps the next incoming household.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
