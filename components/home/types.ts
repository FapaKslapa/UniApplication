import type { TimetableChange } from "@/lib/timetable-changes";

const HOME_VIEWS = [
  "week",
  "docenti",
  "esami",
  "stats",
  "admin-courses",
  "admin-exams",
] as const;

export type HomeView = (typeof HOME_VIEWS)[number];

export function isHomeView(value: string | null): value is HomeView {
  return HOME_VIEWS.some((view) => view === value);
}

export type { TimetableChange };
export type ChangeType = TimetableChange["type"];
