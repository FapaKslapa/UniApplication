"use client";

import { ClipboardList } from "lucide-react";
import { ExamCourseSetup } from "@/components/esami/ExamCourseSetup";
import { ExamSubjectSearch } from "@/components/esami/ExamSubjectSearch";
import { SegmentedControl } from "@/components/settings/SegmentedControl";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { DrawerHeading } from "@/components/ui/drawer-heading";
import { formatSubjectName } from "@/lib/agenda/subjectName";

export type ExamDrawerState = {
  tab: "subjects" | "courses";
  linkSubject?: string;
} | null;

const DRAWER_TABS = [
  { value: "subjects", label: "Materie" },
  { value: "courses", label: "Corsi di studio" },
] as const;

type AddExamsDrawerProps = {
  state: ExamDrawerState;
  onChange: (state: ExamDrawerState) => void;
};

export function AddExamsDrawer({ state, onChange }: AddExamsDrawerProps) {
  const linkSubject = state?.linkSubject ?? null;
  const tab = state?.tab ?? "subjects";

  return (
    <Drawer
      open={state !== null}
      onOpenChange={(open) => !open && onChange(null)}
    >
      <DrawerContent className="bg-popover">
        <DrawerHeading
          icon={ClipboardList}
          title={linkSubject ? "Collega materia" : "I tuoi esami"}
          description={
            linkSubject
              ? `Scegli l'esame di ${formatSubjectName(linkSubject)}`
              : "Materie extra e corsi di studio da seguire"
          }
        />
        <div className="min-h-0 space-y-3 px-4 pb-6">
          {!linkSubject && (
            <SegmentedControl
              label="Cosa modificare"
              options={DRAWER_TABS}
              value={tab}
              onChange={(next) => onChange({ tab: next })}
            />
          )}
          <div className="h-[55dvh] overflow-y-auto overscroll-contain p-1">
            {tab === "courses" ? (
              <ExamCourseSetup />
            ) : (
              <ExamSubjectSearch
                linkSubject={linkSubject}
                onLinked={() => onChange(null)}
              />
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
