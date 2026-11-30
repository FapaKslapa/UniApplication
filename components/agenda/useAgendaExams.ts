import type { DateTime } from "luxon";
import type { AgendaSource } from "@/lib/agenda/types";
import type { Appello } from "@/lib/exams/group";
import { useMyExams } from "@/lib/exams/useMyExams";

const NO_EXAMS = new Map<string, Appello[]>();

export function useAgendaExams(source: AgendaSource, selectedDate: DateTime) {
  const { byDate, colorFor } = useMyExams();
  const examsByDate = source.kind === "courses" ? byDate : NO_EXAMS;

  return {
    examsByDate,
    examColorFor: colorFor,
    selectedExams: examsByDate.get(selectedDate.toISODate() ?? "") ?? [],
  };
}
