import { type CinecaEvent, fetchCinecaEvents } from "@/lib/cineca";
import { getVisibleCourses } from "@/lib/courses";
import { getCurrentItalianDateTime } from "@/lib/date-utils";
import { toTitleCase } from "@/lib/utils";

export const PROFESSORS_CACHE_URL = "https://orario-cache.internal/professors";

export function professorNames(events: CinecaEvent[]) {
  const names = events.flatMap((event) =>
    (event.docenti ?? []).map((d) => toTitleCase(`${d.cognome} ${d.nome}`)),
  );
  return [...new Set(names)]
    .filter((name) => name !== "N/A" && name.trim() !== "")
    .sort();
}

export async function computeAllProfessors(
  windowDays: number,
): Promise<string[]> {
  const visibleCourses = await getVisibleCourses();
  const ids = visibleCourses.map((c) => c.linkId);
  if (ids.length === 0) return [];

  const startRange = getCurrentItalianDateTime().startOf("day");
  const endRange = startRange.plus({ days: windowDays }).endOf("day");
  const lists = await Promise.all(
    ids.map((id) => fetchCinecaEvents(id, startRange, endRange)),
  );
  return professorNames(lists.flat());
}
