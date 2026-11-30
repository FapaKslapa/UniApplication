import type { DateTime } from "luxon";
import { formatSubjectName } from "@/lib/agenda/subjectName";

export function dayAriaLabel(
  date: DateTime,
  events: { materia: string }[],
  exams: { subject: string }[] = [],
): string {
  const day = date.setLocale("it").toFormat("cccc d MMMM");
  const dateLabel =
    exams.length === 0
      ? day
      : `${day}, esame di ${exams.map((e) => formatSubjectName(e.subject)).join(", ")}`;
  if (events.length === 0) return `${dateLabel}, nessuna lezione`;
  const noun = events.length === 1 ? "lezione" : "lezioni";
  const subjects = Array.from(new Set(events.map((e) => e.materia)))
    .map(formatSubjectName)
    .join(", ");
  return `${dateLabel}, ${events.length} ${noun}: ${subjects}`;
}
