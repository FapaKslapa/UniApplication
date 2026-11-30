"use client";

import { AnimatePresence, m, type PanInfo } from "framer-motion";
import type { DateTime } from "luxon";
import { dayAriaLabel } from "@/components/agenda/dayLabel";
import { ExamMark } from "@/components/agenda/ExamMark";
import { Button } from "@/components/ui/button";
import { startOfWeek } from "@/lib/agenda/dates";
import { dayDotSubjects } from "@/lib/agenda/lessons";
import type { DayEntry } from "@/lib/agenda/types";
import type { Appello } from "@/lib/exams/group";
import { slideVariants, springs, staggerDelay } from "@/lib/motion";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
const SWIPE_THRESHOLD = 50;

type WeekStripProps = {
  days: DayEntry[];
  examsByDate: Map<string, Appello[]>;
  selectedDate: DateTime;
  today: DateTime;
  direction: number;
  colorFor: (materia: string) => string;
  onSelect: (date: DateTime) => void;
  onShiftWeek: (delta: -1 | 1) => void;
};

export function WeekStrip({
  days,
  examsByDate,
  selectedDate,
  today,
  direction,
  colorFor,
  onSelect,
  onShiftWeek,
}: WeekStripProps) {
  const weekKey = startOfWeek(selectedDate).toISODate();

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) onShiftWeek(1);
    else if (info.offset.x > SWIPE_THRESHOLD) onShiftWeek(-1);
  };

  return (
    <div className="relative overflow-x-hidden py-1">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <m.div
          key={weekKey}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={springs.smooth}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={handleDragEnd}
          className="grid grid-cols-7 gap-0.5"
        >
          {days.map((day, index) => {
            const isToday = day.date.hasSame(today, "day");
            const isSelected = day.date.hasSame(selectedDate, "day");
            const dotSubjects = dayDotSubjects(day.events);
            const exams = examsByDate.get(day.date.toISODate() ?? "") ?? [];

            return (
              <Button
                key={day.date.toISODate()}
                variant="ghost"
                onClick={() => onSelect(day.date)}
                aria-current={isToday ? "date" : undefined}
                aria-label={dayAriaLabel(day.date, day.events, exams)}
                className={cn(
                  "relative h-16 min-w-11 flex-col items-center justify-center gap-1.5 rounded-md px-0 focus-visible:ring-inset focus-visible:ring-offset-0",
                  isToday &&
                    !isSelected &&
                    "ring-1 ring-inset ring-foreground/30",
                )}
              >
                {isSelected && (
                  <m.span
                    layoutId="strip-selected"
                    transition={springs.snappy}
                    className="absolute inset-0 -z-10 rounded-md bg-foreground"
                  />
                )}
                {exams.length > 0 && <ExamMark selected={isSelected} />}
                <span
                  className={cn(
                    "text-[11px] font-semibold",
                    isSelected ? "text-background/70" : "text-muted-foreground",
                  )}
                >
                  {WEEKDAY_LABELS[index]}
                </span>
                <span
                  className={cn(
                    "num-display text-sm font-bold",
                    isSelected && "text-background",
                  )}
                >
                  {day.date.day}
                </span>
                <span className="flex h-1.5 items-center gap-0.5">
                  {dotSubjects.map((materia, dotIndex) => (
                    <m.span
                      key={materia}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        ...springs.gentle,
                        delay: staggerDelay(dotIndex),
                      }}
                      className="size-1 rounded-full"
                      style={{ backgroundColor: colorFor(materia) }}
                    />
                  ))}
                </span>
              </Button>
            );
          })}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
