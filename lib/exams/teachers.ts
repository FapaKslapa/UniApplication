import { sessionOf } from "@/lib/exams/session";

type Matched = {
  subject: string | undefined;
  row: { date: string; commission: string[] };
};

const periodKey = ({ subject, row }: Matched) =>
  `${subject}|${sessionOf(row.date) ?? row.date.slice(0, 7)}`;

export function keepOwnTeachers<T extends Matched>(
  matched: T[],
  teachers: Record<string, string[]>,
  normalize: (name: string) => string,
) {
  const isOwn = ({ subject, row }: Matched) => {
    const own = new Set((teachers[subject ?? ""] ?? []).map(normalize));
    return own.has(normalize(row.commission[0] ?? ""));
  };
  const covered = new Set(matched.filter(isOwn).map(periodKey));
  return matched.filter(
    (item) => !item.subject || !covered.has(periodKey(item)) || isOwn(item),
  );
}
