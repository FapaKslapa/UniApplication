import { ExamChoiceList } from "@/components/esami/ExamChoiceList";
import { useSessionPicker } from "@/components/esami/useSessionPicker";
import { SegmentedControl } from "@/components/settings/SegmentedControl";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { Appello } from "@/lib/exams/group";

type ExamDetailSheetProps = {
  appelli: Appello[] | null;
  planned: Appello[];
  color: string;
  onClose: () => void;
};

export function ExamDetailSheet({
  appelli,
  planned,
  color,
  onClose,
}: ExamDetailSheetProps) {
  const { session, setSession, options, inSession } = useSessionPicker(
    appelli ?? [],
  );

  return (
    <Drawer open={appelli !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent>
        {appelli && (
          <>
            <DrawerHeader className="gap-1 text-left">
              <span
                className="mb-1 h-1 w-10 rounded-full"
                style={{ backgroundColor: color }}
              />
              <DrawerTitle className="text-xl leading-tight">
                {formatSubjectName(appelli[0].subject)}
              </DrawerTitle>
              <DrawerDescription>
                Accendi l'appello che vuoi dare
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain px-4 pt-1 pb-6">
              {options.length > 1 && (
                <SegmentedControl
                  label="Sessione"
                  options={options}
                  value={session}
                  onChange={setSession}
                />
              )}
              <ExamChoiceList appelli={inSession(appelli)} planned={planned} />
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
