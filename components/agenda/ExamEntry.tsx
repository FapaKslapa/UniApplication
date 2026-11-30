import { Badge } from "@/components/ui/badge";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { Appello } from "@/lib/exams/group";
import { cn } from "@/lib/utils";

type ExamEntryProps = {
  appello: Appello;
  color: string;
  compact?: boolean;
};

export function ExamEntry({ appello, color, compact = false }: ExamEntryProps) {
  const heading = [
    appello.number ? `${appello.number}° appello` : "",
    appello.kind === "Quiz" ? "Quiz" : "",
    ...appello.times,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li
      className={cn(
        "flex min-h-14 items-stretch gap-3 rounded-md bg-card elevation-1",
        compact ? "p-2" : "p-3",
      )}
    >
      <span
        className="w-1 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-1.5">
          <Badge className="h-5 px-1.5 text-[11px] leading-none">Esame</Badge>
          <span className="num-display text-xs font-semibold text-muted-foreground">
            {heading}
          </span>
        </div>
        <p
          className={cn(
            "truncate font-semibold",
            compact ? "text-sm" : "text-base",
          )}
        >
          {formatSubjectName(appello.subject)}
        </p>
      </div>
    </li>
  );
}
