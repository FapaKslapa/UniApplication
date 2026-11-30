import { ArrowLeft } from "lucide-react";
import { ExamChoiceList } from "@/components/esami/ExamChoiceList";
import { useSessionPicker } from "@/components/esami/useSessionPicker";
import { SegmentedControl } from "@/components/settings/SegmentedControl";
import { Button } from "@/components/ui/button";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { Appello } from "@/lib/exams/group";

type ExamPlanScreenProps = {
  subjects: Map<string, Appello[]>;
  planned: Appello[];
  colorFor: (subject: string) => string;
  onBack: () => void;
};

export function ExamPlanScreen({
  subjects,
  planned,
  colorFor,
  onBack,
}: ExamPlanScreenProps) {
  const { session, setSession, options, inSession } = useSessionPicker(
    [...subjects.values()].flat(),
  );
  const visible = [...subjects]
    .map(([subject, appelli]) => [subject, inSession(appelli)] as const)
    .filter(([, appelli]) => appelli.length > 0);

  return (
    <div className="mx-auto flex h-full min-h-0 w-full flex-col gap-3 px-1 md:max-w-md xl:max-w-2xl">
      <div className="flex items-center gap-2 px-3 pt-1">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Torna agli esami"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-lg font-bold leading-none">Configura</h1>
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pt-1 pb-4">
        <p className="px-1 text-sm text-muted-foreground">
          L'interruttore acceso è l'appello che dai.
        </p>
        {options.length > 1 && (
          <SegmentedControl
            label="Sessione"
            options={options}
            value={session}
            onChange={setSession}
          />
        )}
        {visible.map(([subject, appelli]) => (
          <section key={subject} className="space-y-1.5">
            <h2 className="flex items-stretch gap-2 px-1">
              <span
                aria-hidden
                className="w-1 shrink-0 rounded-full"
                style={{ backgroundColor: colorFor(subject) }}
              />
              <span className="text-base font-semibold">
                {formatSubjectName(subject)}
              </span>
            </h2>
            <ExamChoiceList appelli={appelli} planned={planned} />
          </section>
        ))}
      </div>
    </div>
  );
}
