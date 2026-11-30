import { z } from "zod";

const text = z.string().max(500);
const isoDate = z
  .string()
  .regex(/^\d{2}\/\d{2}\/\d{4}$/)
  .transform((value) => value.split("/").reverse().join("-"));

const importedExam = z.object({
  department: text.min(1),
  course: text.default(""),
  cdsId: text,
  adId: text,
  appId: text,
  code: text,
  name: text.min(1),
  date: isoDate,
  time: text,
  note: text.default(""),
  enrolFrom: isoDate,
  enrolTo: isoDate,
  type: text,
  commission: z.array(text).max(60),
  enrolled: text,
});

export const examImportSchema = z.array(importedExam).min(1).max(20000);

const examRefSchema = z.object({
  code: text,
  course: text,
  name: text,
});

export const myExamsSchema = z.object({
  courses: z.array(text).max(20),
  codes: z.array(text).max(100),
});

export const deriveCoursesSchema = z.object({
  courseNames: z.array(text).max(20),
  subjects: z.array(text).max(200),
});

export const examSearchSchema = z.object({ search: z.string().max(100) });

export type ExamRef = z.infer<typeof examRefSchema>;
export type ImportedExam = z.infer<typeof importedExam>;
