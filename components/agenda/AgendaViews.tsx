import { AnimatePresence, m } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";
import { DayView, type DayViewProps } from "@/components/agenda/DayView";
import { MonthGrid } from "@/components/agenda/MonthGrid";
import { WeekAgenda } from "@/components/agenda/WeekAgenda";
import type { AgendaMode } from "@/lib/agenda/types";

type WeekProps = ComponentProps<typeof WeekAgenda>;

type AgendaViewsProps = {
  mode: AgendaMode;
  isLandscape: boolean;
  day: DayViewProps;
  week: WeekProps;
  month: ComponentProps<typeof MonthGrid>;
  onSelectInColumns: WeekProps["onSelectDay"];
};

const enter = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-col gap-2">
      <p className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

export function AgendaViews({
  mode,
  isLandscape,
  day,
  week,
  month,
  onSelectInColumns,
}: AgendaViewsProps) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {isLandscape ? (
        <m.div
          key="landscape"
          {...enter}
          className="grid min-h-0 flex-1 grid-cols-3 gap-4"
        >
          <Column title="Oggi">
            <DayView {...day} />
          </Column>
          <Column title="Settimana">
            <WeekAgenda {...week} onSelectDay={onSelectInColumns} />
          </Column>
          <Column title="Mese">
            <MonthGrid {...month} />
          </Column>
        </m.div>
      ) : (
        <m.div key={mode} {...enter} className="flex min-h-0 flex-1 flex-col">
          {mode === "day" && <DayView {...day} />}
          {mode === "week" && <WeekAgenda {...week} />}
          {mode === "month" && <MonthGrid {...month} />}
        </m.div>
      )}
    </AnimatePresence>
  );
}
