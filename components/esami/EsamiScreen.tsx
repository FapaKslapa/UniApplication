"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, SlidersHorizontal } from "lucide-react";
import { DateTime } from "luxon";
import { useState } from "react";
import {
  AddExamsDrawer,
  type ExamDrawerState,
} from "@/components/esami/AddExamsDrawer";
import { ExamDetailSheet } from "@/components/esami/ExamDetailSheet";
import { ExamHero } from "@/components/esami/ExamHero";
import { ExamPlanScreen } from "@/components/esami/ExamPlanScreen";
import { ExamRow } from "@/components/esami/ExamRow";
import { UnmatchedSubjects } from "@/components/esami/UnmatchedSubjects";
import { SkeletonList } from "@/components/LoadingScreen";
import { EmptyNote } from "@/components/settings/EmptyNote";
import { Button } from "@/components/ui/button";
import { useNow } from "@/lib/agenda/useNow";
import { useTRPC } from "@/lib/api";
import { clashes, nextDay, upcomingBySubject } from "@/lib/exams/plan";
import { useMyExams } from "@/lib/exams/useMyExams";
import { useAppStore } from "@/lib/store";

export function EsamiScreen() {
  const trpc = useTRPC();
  const now = useNow();
  const [drawer, setDrawer] = useState<ExamDrawerState>(null);
  const { examCourses, extraExams } = useAppStore();
  const [openSubject, setOpenSubject] = useState<string | null>(null);
  const lastImport = useQuery(trpc.exams.lastImport.queryOptions());
  const [configuring, setConfiguring] = useState(false);
  const { appelli, planned, unmatched, colorFor, isPending, error } =
    useMyExams();

  const today = now.toISODate() ?? "";
  const upcoming = upcomingBySubject(appelli, today);
  const [next, ...others] = planned
    .map((appello) => nextDay(appello, today))
    .sort((a, b) => a.date.localeCompare(b.date));
  const needsSetup = examCourses.length === 0 && extraExams.length === 0;

  if (configuring) {
    return (
      <ExamPlanScreen
        subjects={upcoming}
        planned={planned}
        colorFor={colorFor}
        onBack={() => setConfiguring(false)}
      />
    );
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full flex-col gap-3 px-1 md:max-w-md xl:max-w-2xl">
      <div className="flex items-center justify-between gap-3 px-3 pt-1">
        <div>
          <h1 className="text-lg font-bold leading-none">Esami</h1>
          {lastImport.data && (
            <p className="mt-1 text-xs text-muted-foreground">
              Aggiornati il{" "}
              {DateTime.fromJSDate(lastImport.data)
                .setLocale("it")
                .toFormat("d LLL")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full"
            aria-label="Configura il piano esami"
            title="Configura"
            disabled={planned.length === 0}
            onClick={() => setConfiguring(true)}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full"
            aria-label="Aggiungi esami"
            title="Aggiungi"
            onClick={() => setDrawer({ tab: "subjects" })}
          >
            <Plus className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {error ? (
          <EmptyNote>Impossibile caricare gli esami.</EmptyNote>
        ) : needsSetup && !isPending ? (
          <EmptyNote
            hint="Gli appelli delle materie del tuo orario compaiono qui e in agenda."
            action={{
              label: "Scegli il corso",
              onClick: () => setDrawer({ tab: "courses" }),
            }}
          >
            Qual è il tuo corso di studio?
          </EmptyNote>
        ) : isPending ? (
          <SkeletonList rows={3} />
        ) : (
          <>
            {next ? (
              <div className="space-y-3">
                <ExamHero
                  appello={next}
                  today={now}
                  color={colorFor(next.subject)}
                  sameDay={clashes(next, planned)}
                  onOpen={() => setOpenSubject(next.subject)}
                />
                <ul className="space-y-1.5 xl:grid xl:grid-cols-2 xl:gap-1.5 xl:space-y-0">
                  {others.map((first, index) => (
                    <ExamRow
                      key={first.subject}
                      appello={first}
                      index={index}
                      today={now}
                      color={colorFor(first.subject)}
                      sameDay={clashes(first, planned)}
                      onOpen={() => setOpenSubject(first.subject)}
                    />
                  ))}
                </ul>
              </div>
            ) : (
              <EmptyNote>Nessun appello in programma.</EmptyNote>
            )}
            <UnmatchedSubjects
              subjects={unmatched}
              onLink={(subject) =>
                setDrawer({ tab: "subjects", linkSubject: subject })
              }
            />
          </>
        )}
      </div>

      <ExamDetailSheet
        appelli={openSubject ? (upcoming.get(openSubject) ?? null) : null}
        planned={planned}
        color={colorFor(openSubject ?? "")}
        onClose={() => setOpenSubject(null)}
      />
      <AddExamsDrawer state={drawer} onChange={setDrawer} />
    </div>
  );
}
