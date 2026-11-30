import { ClashMeta, EnrolMeta } from "@/components/esami/ExamMeta";
import { datesLabel, numberLabel } from "@/components/esami/examFormat";
import { Switch } from "@/components/ui/switch";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import { useNow } from "@/lib/agenda/useNow";
import type { Appello } from "@/lib/exams/group";
import { clashes } from "@/lib/exams/plan";
import { useAppStore } from "@/lib/store";

type ExamChoiceListProps = {
  appelli: Appello[];
  planned: Appello[];
};

export function ExamChoiceList({ appelli, planned }: ExamChoiceListProps) {
  const today = useNow();
  const toggleExamChoice = useAppStore((state) => state.toggleExamChoice);

  const isChosen = (appello: Appello) =>
    planned.some((item) => item.key === appello.key);
  const row = (appello: Appello) => {
    const chosen = isChosen(appello);
    const sameDay = clashes(appello, planned);
    return (
      <li
        key={appello.key}
        className="flex min-h-14 items-center gap-3 rounded-md bg-card px-3 py-2.5 elevation-1"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold">{numberLabel(appello)}</p>
          <p className="num-display text-xs text-muted-foreground">
            {datesLabel(appello)}
          </p>
          <p className="num-display flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <EnrolMeta appello={appello} today={today} />
            <ClashMeta subjects={sameDay} />
          </p>
        </div>
        <Switch
          checked={chosen}
          onCheckedChange={() => toggleExamChoice(appello.subject, appello.key)}
          aria-label={`Do il ${numberLabel(appello)} di ${formatSubjectName(appello.subject)}, ${datesLabel(appello)}`}
        />
      </li>
    );
  };

  return <ul className="space-y-1.5">{appelli.map(row)}</ul>;
}
