import { ExamSubjectRow } from "@/components/esami/ExamSubjectRow";
import { examKey } from "@/components/esami/examKey";
import { SkeletonList } from "@/components/LoadingScreen";
import type { ExamRef } from "@/lib/exams/schema";

export function ExamHint({ title, text }: { title: string; text: string }) {
  return (
    <div className="space-y-1 px-2 py-8">
      <p className="text-xl font-bold leading-tight tracking-tight">{title}</p>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

type ExamResultsProps = {
  exams: ExamRef[];
  isLoading: boolean;
  isError: boolean;
  isSelected: (exam: ExamRef) => boolean;
  onSelect: (exam: ExamRef) => void;
};

export function ExamResults({
  exams,
  isLoading,
  isError,
  isSelected,
  onSelect,
}: ExamResultsProps) {
  if (isLoading) return <SkeletonList rows={5} />;
  if (isError)
    return <ExamHint title="Ricerca non riuscita." text="Riprova tra poco." />;
  if (exams.length === 0)
    return (
      <ExamHint
        title="Nessuna materia trovata."
        text="Prova con meno parole o con il codice dell'esame."
      />
    );
  return (
    <ul className="space-y-1.5">
      {exams.map((exam) => (
        <ExamSubjectRow
          key={examKey(exam)}
          exam={exam}
          selected={isSelected(exam)}
          onToggle={() => onSelect(exam)}
        />
      ))}
    </ul>
  );
}
