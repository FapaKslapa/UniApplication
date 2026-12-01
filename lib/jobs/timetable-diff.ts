import type { TimetableChange, TimetableEvent } from "@/lib/timetable-changes";

export type Snapshot = { until: string; events: TimetableEvent[] };

const dayKey = (event: TimetableEvent) => `${event.date}-${event.title}`;

function groupByDay(events: TimetableEvent[]) {
  const map = new Map<string, TimetableEvent[]>();
  for (const event of events) {
    const group = map.get(dayKey(event)) ?? [];
    group.push(event);
    map.set(dayKey(event), group);
  }
  return map;
}

function compare(oldEvents: TimetableEvent[], newEvents: TimetableEvent[]) {
  const changes: TimetableChange[] = [];
  const oldByDay = groupByDay(oldEvents);
  const newByDay = groupByDay(newEvents);

  for (const event of newEvents) {
    const before = oldByDay.get(dayKey(event));
    if (!before) {
      changes.push({ type: "ADDED", ...event });
      continue;
    }
    const sameTime = before.filter((old) => old.time === event.time);
    if (sameTime.length === 0) {
      changes.push({
        type: "MODIFIED",
        ...event,
        diffs: { time: { old: before[0].time, new: event.time } },
      });
      continue;
    }
    const unchanged = sameTime.some(
      (old) =>
        old.location === event.location && old.professor === event.professor,
    );
    if (unchanged) continue;
    const [old] = sameTime;
    changes.push({
      type: "MODIFIED",
      ...event,
      diffs: {
        ...(old.location !== event.location && {
          location: { old: old.location, new: event.location },
        }),
        ...(old.professor !== event.professor && {
          professor: { old: old.professor, new: event.professor },
        }),
      },
    });
  }

  for (const event of oldEvents) {
    const after = newByDay.get(dayKey(event));
    if (!after?.some((next) => next.time === event.time)) {
      changes.push({ type: "CANCELED", ...event });
    }
  }

  return changes;
}

export function diffSnapshots(old: Snapshot, next: Snapshot, today: string) {
  const [until] = [old.until, next.until].sort();
  const inBoth = (event: TimetableEvent) =>
    event.date >= today && event.date <= until;
  return compare(old.events.filter(inBoth), next.events.filter(inBoth));
}

export function parseSnapshot(raw: string | null): Snapshot | null {
  try {
    const data = JSON.parse(raw ?? "") as Partial<Snapshot> | null;
    return typeof data?.until === "string" && Array.isArray(data.events)
      ? (data as Snapshot)
      : null;
  } catch {
    return null;
  }
}
