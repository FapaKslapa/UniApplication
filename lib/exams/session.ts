import { DateTime } from "luxon";

const SESSIONS = [
  { name: "invernale", months: [1, 2, 3] },
  { name: "estiva", months: [6, 7, 8] },
  { name: "autunnale", months: [9] },
];

export function sessionOf(date: string): string | null {
  const { year, month } = DateTime.fromISO(date);
  const session = SESSIONS.find(({ months }) => months.includes(month));
  return session ? `Sessione ${session.name} ${year}` : null;
}
