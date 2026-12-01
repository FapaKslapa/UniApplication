import { eq } from "drizzle-orm";
import { fetchCinecaEventsOrThrow } from "@/lib/cineca";
import { getCurrentItalianDateTime } from "@/lib/date-utils";
import { db } from "@/lib/db";
import { changeLog, courseSnapshots, pushSubscriptions } from "@/lib/db/schema";
import {
  diffSnapshots,
  parseSnapshot,
  type Snapshot,
} from "@/lib/jobs/timetable-diff";
import { generateCourseHash, sendPushNotification } from "@/lib/notifications";
import type { TimetableChange, TimetableEvent } from "@/lib/timetable-changes";
import { mapEvent } from "@/server/api/routers/orario/events";

const WINDOW_DAYS = 30;
const MAX_LOGGED_CHANGES = 60;
const MAX_PUSHED_CHANGES = 10;

async function fetchSnapshot(linkId: string): Promise<Snapshot> {
  const from = getCurrentItalianDateTime().startOf("day");
  const to = from.plus({ days: WINDOW_DAYS }).endOf("day");
  const raw = await fetchCinecaEventsOrThrow(linkId, from, to);
  const events = new Map<string, TimetableEvent>();
  for (const item of raw) {
    const event = mapEvent(item);
    if (!event?.date) continue;
    const { date, time, title, location, professor } = event;
    events.set(`${date}|${time}|${title}`, {
      date,
      time,
      title,
      location,
      professor,
    });
  }
  return { until: to.toISODate() ?? "", events: [...events.values()] };
}

function hiddenSubjects(filters: string | null) {
  try {
    const parsed: unknown = JSON.parse(filters ?? "[]");
    return new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
  } catch {
    return new Set<string>();
  }
}

async function notify(linkId: string, changes: TimetableChange[]) {
  const subscriptions = await db.query.pushSubscriptions.findMany({
    where: eq(pushSubscriptions.linkId, linkId),
  });

  for (const sub of subscriptions) {
    const hidden = hiddenSubjects(sub.filters);
    const relevant = changes.filter((change) => !hidden.has(change.title));
    if (relevant.length === 0) continue;

    const titles = [...new Set(relevant.map((change) => change.title))];
    const list = `${titles.slice(0, 2).join(", ")}${titles.length > 2 ? "..." : ""}`;

    await sendPushNotification(
      sub.userId,
      linkId,
      "Aggiornamento Orario",
      `Variazione rilevata per: ${list}. Controlla i dettagli nell'app.`,
      { changes: relevant.slice(0, MAX_PUSHED_CHANGES) },
    );
  }
}

async function checkCourse(linkId: string) {
  const next = await fetchSnapshot(linkId);
  const lastHash = generateCourseHash(next.events);
  const lastData = JSON.stringify(next);
  const snapshot = await db.query.courseSnapshots.findFirst({
    where: eq(courseSnapshots.linkId, linkId),
  });

  if (!snapshot) {
    await db.insert(courseSnapshots).values({ linkId, lastHash, lastData });
    return;
  }

  const save = (extra: { lastChanges?: string; lastUpdated?: Date } = {}) =>
    db
      .update(courseSnapshots)
      .set({ lastHash, lastData, ...extra })
      .where(eq(courseSnapshots.linkId, linkId));

  const old = parseSnapshot(snapshot.lastData);
  if (!old) {
    await save();
    return;
  }

  const today = getCurrentItalianDateTime().toISODate() ?? "";
  if (next.events.length === 0 && old.events.some((e) => e.date >= today)) {
    return;
  }

  const changes = diffSnapshots(old, next, today);
  if (changes.length === 0) {
    if (old.until !== next.until || snapshot.lastHash !== lastHash) {
      await save();
    }
    return;
  }

  await notify(linkId, changes);
  await save({
    lastChanges: JSON.stringify(changes),
    lastUpdated: new Date(),
  });
  await db.insert(changeLog).values({
    linkId,
    changes: JSON.stringify(changes.slice(0, MAX_LOGGED_CHANGES)),
  });
}

export async function checkUpdates() {
  const subscriptions = await db.query.pushSubscriptions.findMany({
    columns: { linkId: true },
  });

  for (const linkId of new Set(subscriptions.map((sub) => sub.linkId))) {
    try {
      await checkCourse(linkId);
    } catch (error) {
      console.error(`Error for ${linkId}:`, error);
    }
  }
}
