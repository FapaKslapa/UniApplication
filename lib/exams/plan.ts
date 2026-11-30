import type { Appello } from "@/lib/exams/group";

export function onDay(appello: Appello, index: number): Appello {
  const day = appello.days[index];
  return {
    ...appello,
    ...day,
    kind: appello.days.length === 1 ? null : index === 0 ? "Quiz" : "Esame",
  };
}

export function upcomingBySubject(appelli: Appello[], today: string) {
  const map = new Map<string, Appello[]>();
  for (const appello of appelli) {
    if (appello.days.every((day) => day.date < today)) continue;
    map.set(appello.subject, [...(map.get(appello.subject) ?? []), appello]);
  }
  return map;
}

export function planExams(
  appelli: Appello[],
  choices: Record<string, string>,
  today: string,
) {
  return [...upcomingBySubject(appelli, today)]
    .map(
      ([subject, list]) =>
        list.find((appello) => appello.key === choices[subject]) ?? list[0],
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function nextDay(appello: Appello, today: string) {
  return onDay(
    appello,
    Math.max(
      0,
      appello.days.findIndex((day) => day.date >= today),
    ),
  );
}

export function clashes(appello: Appello, planned: Appello[]) {
  const dates = new Set(appello.days.map((day) => day.date));
  return planned
    .filter(
      (other) =>
        other.subject !== appello.subject &&
        other.days.some((day) => dates.has(day.date)),
    )
    .map((other) => other.subject);
}
