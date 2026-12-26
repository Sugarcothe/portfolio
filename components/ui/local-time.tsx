"use client";

import { useSyncExternalStore } from "react";
import { formatClock, formatOffset } from "@/lib/format";
import { site } from "@/lib/site";

function subscribe(callback: () => void) {
  const id = window.setInterval(callback, 5_000);
  return () => window.clearInterval(id);
}

// One stable snapshot function per time zone, returning "14:05|GMT+1".
const snapshots = new Map<string, () => string>();

function snapshotFor(timeZone: string): () => string {
  let snapshot = snapshots.get(timeZone);
  if (!snapshot) {
    snapshot = () => {
      const now = new Date();
      return `${formatClock(now, timeZone)}|${formatOffset(timeZone, now)}`;
    };
    snapshots.set(timeZone, snapshot);
  }
  return snapshot;
}

const getServerSnapshot = () => null;

/** The current time in a time zone; null while rendering on the server. */
export function useClock(timeZone: string = site.timeZone): { time: string; offset: string } | null {
  const value = useSyncExternalStore(subscribe, snapshotFor(timeZone), getServerSnapshot);
  if (!value) return null;
  const [time, offset] = value.split("|");
  return { time, offset };
}

/** "14:05" (or "14:05 GMT+1"), live. Shows "--:--" until the page is interactive. */
export function LocalTime({
  timeZone = site.timeZone,
  withOffset = false,
}: {
  timeZone?: string;
  withOffset?: boolean;
}) {
  const clock = useClock(timeZone);
  return (
    <span className="tabular-nums">
      {clock ? clock.time : "--:--"}
      {withOffset && clock?.offset ? <span className="text-subtle"> {clock.offset}</span> : null}
    </span>
  );
}
