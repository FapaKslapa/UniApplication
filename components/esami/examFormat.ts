import { DateTime } from "luxon";
import type { Appello } from "@/lib/exams/group";

export const formatExamDate = (iso: string, pattern: string) =>
  DateTime.fromISO(iso).setLocale("it").toFormat(pattern);

export const numberLabel = ({ number }: Appello) =>
  number ? `${number}° appello` : "Fuori sessione";

export const datesLabel = ({ days }: Appello) => {
  const [first, ...rest] = days;
  const date = (iso: string) => formatExamDate(iso, "ccc d LLL");
  if (rest.length === 0) return date(first.date);
  return `quiz ${date(first.date)} · esame ${rest.map((day) => date(day.date)).join(", ")}`;
};

export const daysUntil = (iso: string, today: DateTime) =>
  Math.round(DateTime.fromISO(iso).diff(today.startOf("day"), "days").days);
