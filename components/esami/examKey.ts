import type { ExamRef } from "@/lib/exams/schema";

export const examKey = (exam: ExamRef) =>
  `${exam.code}|${exam.course}|${exam.name}`;
