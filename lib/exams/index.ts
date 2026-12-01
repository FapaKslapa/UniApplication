import { getCloudflareContext } from "@opennextjs/cloudflare";
import { asc, like, max, ne, or, sql } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/lib/db";
import { exams } from "@/lib/db/schema";
import { dropOtherCampus } from "@/lib/exams/campus";
import { deriveCourses } from "@/lib/exams/deriveCourses";
import type {
  deriveCoursesSchema,
  examSearchSchema,
  ImportedExam,
  myExamsSchema,
} from "@/lib/exams/schema";

const CHUNK_SIZE = 400;
const SEARCH_LIMIT = 30;

const insertChunk = (d1: CloudflareEnv["DB"], rows: ImportedExam[]) => {
  const payload = JSON.stringify(
    rows.map((exam) => ({
      ...exam,
      id: [
        exam.department,
        exam.code,
        exam.adId,
        exam.appId,
        exam.cdsId,
        exam.date,
        exam.time,
        exam.note,
      ].join("|"),
    })),
  );
  return d1
    .prepare(`
    INSERT OR REPLACE INTO exams
      (id, department, course, cds_id, code, name, date, time, note, enrol_from, enrol_to, type, commission, enrolled)
    SELECT value->>'id', value->>'department', value->>'course', value->>'cdsId', value->>'code', value->>'name',
      value->>'date', value->>'time', value->>'note', value->>'enrolFrom', value->>'enrolTo', value->>'type',
      value->'commission', value->>'enrolled'
    FROM json_each(?)
  `)
    .bind(payload);
};

export async function importExams(rows: ImportedExam[]) {
  const [from] = rows.map((exam) => exam.date).sort();
  const departments = [...new Set(rows.map((exam) => exam.department))];
  const chunks = Array.from(
    { length: Math.ceil(rows.length / CHUNK_SIZE) },
    (_, index) => rows.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
  );

  const d1 = getCloudflareContext().env.DB;
  await d1.batch([
    d1
      .prepare(
        "DELETE FROM exams WHERE date >= ? AND department IN (SELECT value FROM json_each(?))",
      )
      .bind(from, JSON.stringify(departments)),
    ...chunks.map((chunk) => insertChunk(d1, chunk)),
  ]);

  return { imported: rows.length, departments: departments.length };
}

export async function getLastImport() {
  const [latest] = await db
    .select({ importedAt: max(exams.importedAt) })
    .from(exams);
  return latest?.importedAt ?? null;
}

export async function getExamCourses() {
  const rows = await db
    .selectDistinct({ course: exams.course })
    .from(exams)
    .where(ne(exams.course, ""))
    .orderBy(asc(exams.course));
  return rows.map((row) => row.course);
}

export async function getDerivedCourses(
  input: z.infer<typeof deriveCoursesSchema>,
) {
  const catalog = await db
    .selectDistinct({ course: exams.course, name: exams.name })
    .from(exams)
    .where(ne(exams.course, ""));
  return deriveCourses(catalog, input);
}

export async function searchExamSubjects({
  search,
}: z.infer<typeof examSearchSchema>) {
  const term = `%${search.trim()}%`;
  return db
    .selectDistinct({
      code: exams.code,
      name: exams.name,
      course: exams.course,
    })
    .from(exams)
    .where(or(like(exams.name, term), like(exams.code, term)))
    .orderBy(asc(exams.name), asc(exams.course))
    .limit(SEARCH_LIMIT);
}

export async function getMyExams({
  courses,
  codes,
}: z.infer<typeof myExamsSchema>) {
  if (courses.length === 0 && codes.length === 0) return [];
  const [rows, comoRows] = await Promise.all([
    db
      .select({
        commission: exams.commission,
        code: exams.code,
        course: exams.course,
        name: exams.name,
        date: exams.date,
        time: exams.time,
        note: exams.note,
        enrolFrom: exams.enrolFrom,
        enrolTo: exams.enrolTo,
      })
      .from(exams)
      .where(
        or(
          sql`${exams.course} IN (SELECT value FROM json_each(${JSON.stringify(courses)}))`,
          sql`${exams.code} IN (SELECT value FROM json_each(${JSON.stringify(codes)}))`,
        ),
      )
      .orderBy(asc(exams.date), asc(exams.time)),
    db
      .select({
        course: exams.course,
        name: exams.name,
        date: exams.date,
        time: exams.time,
      })
      .from(exams)
      .where(like(exams.course, "% - Como")),
  ]);
  return dropOtherCampus(rows, comoRows, courses);
}
