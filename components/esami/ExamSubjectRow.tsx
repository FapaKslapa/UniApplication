import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { ExamRef } from "@/lib/exams/schema";
import { cn } from "@/lib/utils";

type ExamSubjectRowProps = {
  exam: ExamRef;
  selected: boolean;
  linkedFrom?: string;
  onToggle: () => void;
};

export function ExamSubjectRow({
  exam,
  selected,
  linkedFrom,
  onToggle,
}: ExamSubjectRowProps) {
  const name = formatSubjectName(exam.name);
  const course = formatSubjectName(exam.course.replace(/^\[.*?\]\s*/, ""));
  const detail = linkedFrom
    ? `Collegata a ${formatSubjectName(linkedFrom)}`
    : course;

  return (
    <li className="flex min-h-14 items-center gap-2 rounded-md bg-card py-2 pr-2 pl-3 elevation-1">
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-semibold leading-snug">
          {name}
        </p>
        {detail && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {detail}
          </p>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-pressed={selected}
        aria-label={`${selected ? "Rimuovi" : "Aggiungi"} ${name}, ${detail}`}
        onClick={onToggle}
        className={cn(
          "shrink-0 rounded-full",
          selected
            ? "bg-brand text-brand-foreground hover:bg-brand hover:text-brand-foreground"
            : "bg-muted",
        )}
      >
        {selected ? <Check className="size-4" /> : <Plus className="size-4" />}
      </Button>
    </li>
  );
}
