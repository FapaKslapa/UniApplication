import { DateTime } from "luxon";

export const get = (r: unknown[]) =>
  Number((r[0] as { value?: unknown } | undefined)?.value ?? 0);

export const toEpochSeconds = (date: Date) => Math.floor(date.getTime() / 1000);

export const trend = (current: number, previous: number) =>
  previous > 0 ? ((current - previous) / previous) * 100 : null;

export function italyOffsetSeconds() {
  return DateTime.now().setZone("Europe/Rome").offset * 60;
}

export function italyBoundaries() {
  const today = DateTime.now().setZone("Europe/Rome").startOf("day");
  const daysAgo = (days: number) =>
    toEpochSeconds(today.minus({ days }).toJSDate());
  return {
    todayStart: daysAgo(0),
    weekStart: daysAgo(7),
    monthStart: daysAgo(30),
  };
}
