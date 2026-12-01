type Slot = { course: string; name: string; date: string; time: string };

const COMO = / - Como$/i;

const bare = (course: string) => course.replace(/^\[.*?\]\s*/, "");

const slotKey = (course: string, row: Slot) =>
  `${course}|${row.name}|${row.date}|${row.time}`;

export function dropOtherCampus<T extends Slot>(
  rows: T[],
  comoRows: Slot[],
  followed: string[],
) {
  const own = new Set(followed.filter((c) => COMO.test(c)).map(bare));
  const elsewhere = new Set(
    comoRows
      .filter((row) => !own.has(bare(row.course)))
      .map((row) => slotKey(bare(row.course).replace(COMO, ""), row)),
  );
  return rows.filter(
    (row) =>
      !followed.includes(row.course) ||
      !elsewhere.has(slotKey(bare(row.course), row)),
  );
}
