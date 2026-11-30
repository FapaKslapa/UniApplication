import { ExamSubjectRow } from "@/components/esami/ExamSubjectRow";
import { examKey } from "@/components/esami/examKey";
import { useAppStore } from "@/lib/store";

export function FollowedExams() {
  const { extraExams, examLinks, toggleExtraExam, removeExamLink } =
    useAppStore();

  return (
    <section className="space-y-1.5">
      <h3 className="px-1 text-xs font-semibold text-muted-foreground">
        Aggiunte da te
      </h3>
      <ul className="space-y-1.5">
        {extraExams.map((exam) => (
          <ExamSubjectRow
            key={examKey(exam)}
            exam={exam}
            selected
            onToggle={() => toggleExtraExam(exam)}
          />
        ))}
        {Object.entries(examLinks).map(([subject, exam]) => (
          <ExamSubjectRow
            key={subject}
            exam={exam}
            linkedFrom={subject}
            selected
            onToggle={() => removeExamLink(subject)}
          />
        ))}
      </ul>
    </section>
  );
}
