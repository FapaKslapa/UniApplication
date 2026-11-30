import { Button } from "@/components/ui/button";
import { formatSubjectName } from "@/lib/agenda/subjectName";

type UnmatchedSubjectsProps = {
  subjects: string[];
  onLink: (subject: string) => void;
};

export function UnmatchedSubjects({
  subjects,
  onLink,
}: UnmatchedSubjectsProps) {
  if (subjects.length === 0) return null;
  return (
    <section className="space-y-1.5 pt-5">
      <h2 className="px-1 text-xs font-semibold text-muted-foreground">
        Materie non abbinate
      </h2>
      <ul className="space-y-1.5">
        {subjects.map((subject) => (
          <li
            key={subject}
            className="flex min-h-14 items-center gap-3 rounded-md bg-card px-3 py-2"
          >
            <span className="min-w-0 flex-1 text-sm">
              {formatSubjectName(subject)}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onLink(subject)}
            >
              Collega
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
