import type { DateTime } from "luxon";
import { ExamHero } from "@/components/esami/ExamHero";
import { ExamRow } from "@/components/esami/ExamRow";
import { EmptyNote } from "@/components/settings/EmptyNote";
import type { Appello } from "@/lib/exams/group";
import { clashes, nextDay } from "@/lib/exams/plan";

type ExamAgendaListProps = {
  planned: Appello[];
  today: DateTime;
  colorFor: (subject: string) => string;
  onOpen: (subject: string) => void;
};

export function ExamAgendaList({
  planned,
  today,
  colorFor,
  onOpen,
}: ExamAgendaListProps) {
  const [next, ...others] = planned
    .map((appello) => nextDay(appello, today.toISODate() ?? ""))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!next) return <EmptyNote>Nessun appello in programma.</EmptyNote>;

  return (
    <div className="space-y-3">
      <ExamHero
        appello={next}
        today={today}
        color={colorFor(next.subject)}
        sameDay={clashes(next, planned)}
        onOpen={() => onOpen(next.subject)}
      />
      <ul className="space-y-1.5 xl:grid xl:grid-cols-2 xl:gap-1.5 xl:space-y-0">
        {others.map((appello, index) => (
          <ExamRow
            key={appello.subject}
            appello={appello}
            index={index}
            today={today}
            color={colorFor(appello.subject)}
            sameDay={clashes(appello, planned)}
            onOpen={() => onOpen(appello.subject)}
          />
        ))}
      </ul>
    </div>
  );
}
