import { DateTime } from "luxon";
import type { ExamRef } from "@/lib/exams/schema";
import { sessionOf } from "@/lib/exams/session";
import { keepOwnTeachers } from "@/lib/exams/teachers";

export type ExamRowData = {
  code: string;
  course: string;
  name: string;
  date: string;
  time: string;
  note: string;
  enrolFrom: string;
  enrolTo: string;
  commission: string[];
};

export type Appello = {
  key: string;
  name: string;
  subject: string;
  date: string;
  times: string[];
  days: { date: string; times: string[] }[];
  kind: "Quiz" | "Esame" | null;
  number: number | null;
  enrolFrom: string;
  enrolTo: string;
  isExtra: boolean;
};

type Selection = {
  subjects: string[];
  courses: string[];
  links: Record<string, ExamRef>;
  extras: ExamRef[];
  teachers?: Record<string, string[]>;
};

export const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const refKey = (exam: { code: string; course: string }) =>
  `${exam.code}|${exam.course}`;

const dayAfter = (iso: string) =>
  DateTime.fromISO(iso).plus({ days: 1 }).toISODate();

function mergeConsecutive(entries: Appello[]) {
  const merged: Appello[] = [];
  const latest = new Map<string, Appello>();
  for (const entry of entries.sort((a, b) => a.date.localeCompare(b.date))) {
    const day = { date: entry.date, times: entry.times.sort() };
    const subject = normalizeName(entry.subject);
    const previous = latest.get(subject);
    const last = previous?.days.at(-1);
    if (previous && last && dayAfter(last.date) === entry.date) {
      previous.days.push(day);
      continue;
    }
    entry.days = [day];
    latest.set(subject, entry);
    merged.push(entry);
  }
  return merged;
}

export function buildAppelli(rows: ExamRowData[], selection: Selection) {
  const followed = new Map(
    selection.subjects.map((subject) => [normalizeName(subject), subject]),
  );
  const selected = new Set(selection.subjects);
  const courses = new Set(selection.courses);
  const linked = new Map(
    Object.entries(selection.links)
      .filter(([subject]) => selected.has(subject))
      .map(([subject, exam]) => [refKey(exam), subject]),
  );
  const extras = new Set(selection.extras.map(refKey));
  const matched = new Set<string>();
  const byKey = new Map<string, Appello>();

  const relevant = rows
    .map((row) => ({
      row,
      subject:
        linked.get(refKey(row)) ??
        (courses.has(row.course)
          ? followed.get(normalizeName(row.name))
          : undefined),
    }))
    .filter(({ row, subject }) => subject || extras.has(refKey(row)));

  for (const { row, subject } of keepOwnTeachers(
    relevant,
    selection.teachers ?? {},
    normalizeName,
  )) {
    if (subject) matched.add(subject);

    const key = `${normalizeName(subject ?? row.name)}|${row.date}`;
    const time = [row.time, row.note].filter(Boolean).join(" ");
    const current = byKey.get(key);
    if (!current) {
      byKey.set(key, {
        key,
        name: row.name,
        subject: subject ?? row.name,
        date: row.date,
        times: time ? [time] : [],
        days: [],
        kind: null,
        number: null,
        enrolFrom: row.enrolFrom,
        enrolTo: row.enrolTo,
        isExtra: !subject,
      });
      continue;
    }
    if (time && !current.times.includes(time)) current.times.push(time);
    if (row.enrolFrom < current.enrolFrom) current.enrolFrom = row.enrolFrom;
    if (row.enrolTo > current.enrolTo) current.enrolTo = row.enrolTo;
    if (subject) {
      current.subject = subject;
      current.isExtra = false;
    }
  }

  const appelli = mergeConsecutive([...byKey.values()]);
  const counts = new Map<string, number>();
  for (const appello of appelli) {
    const session = sessionOf(appello.date);
    if (!session) continue;
    const key = `${normalizeName(appello.subject)}|${session}`;
    appello.number = (counts.get(key) ?? 0) + 1;
    counts.set(key, appello.number);
  }

  return {
    appelli,
    unmatched: selection.subjects.filter((subject) => !matched.has(subject)),
  };
}
