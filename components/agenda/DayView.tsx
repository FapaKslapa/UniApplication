"use client";

import { AnimatePresence, m, type PanInfo } from "framer-motion";
import type { DateTime } from "luxon";
import { AgendaSkeleton } from "@/components/agenda/AgendaSkeleton";
import { DayTimeline } from "@/components/agenda/DayTimeline";
import { EmptyDay } from "@/components/agenda/EmptyDay";
import { ExamEntry } from "@/components/agenda/ExamEntry";
import { LessonDetailProvider } from "@/components/agenda/LessonDetailProvider";
import { NextLessonHero } from "@/components/agenda/NextLessonHero";
import { minutesOfDay } from "@/lib/agenda/dates";
import { gapsBefore, overlapFlags, pickHeroLesson } from "@/lib/agenda/lessons";
import type { NextUp } from "@/lib/agenda/nextUp";
import type { Appello } from "@/lib/exams/group";
import { slideVariants, springs } from "@/lib/motion";
import type { ParsedEvent } from "@/lib/orario-utils";

const SWIPE_THRESHOLD = 50;

export type DayViewProps = {
  date: DateTime;
  events: ParsedEvent[];
  exams: Appello[];
  examColorFor: (subject: string) => string;
  now: DateTime;
  isToday: boolean;
  isPending: boolean;
  direction: number;
  colorFor: (materia: string) => string;
  variant: "courses" | "professor";
  nextUp: NextUp | null;
  onShiftDay: (delta: -1 | 1) => void;
};

export function DayView({
  date,
  events,
  exams,
  examColorFor,
  now,
  isToday,
  isPending,
  direction,
  colorFor,
  variant,
  nextUp,
  onShiftDay,
}: DayViewProps) {
  const pick = pickHeroLesson(events, minutesOfDay(now), isToday);
  const flags = overlapFlags(events);
  const heroIndex = pick?.lesson ? events.indexOf(pick.lesson) : -1;
  const restEvents = events.filter((_, index) => index !== heroIndex);
  const restFlags = flags.filter((_, index) => index !== heroIndex);
  const gaps = gapsBefore(events).map((gap, index) =>
    index === heroIndex + 1 && heroIndex >= 0 ? null : gap,
  );
  const restGaps = gaps.filter((_, index) => index !== heroIndex);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) onShiftDay(1);
    else if (info.offset.x > SWIPE_THRESHOLD) onShiftDay(-1);
  };

  return (
    <AnimatePresence initial={false} custom={direction} mode="popLayout">
      <m.div
        key={date.toISODate()}
        custom={direction}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={springs.smooth}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={handleDragEnd}
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        {exams.length > 0 && (
          <ul className="max-h-[40%] shrink-0 space-y-1.5 overflow-y-auto px-1">
            {exams.map((appello) => (
              <ExamEntry
                key={appello.key}
                appello={appello}
                color={examColorFor(appello.subject)}
              />
            ))}
          </ul>
        )}
        {isPending ? (
          <AgendaSkeleton />
        ) : events.length === 0 && exams.length > 0 ? (
          <p className="px-2 text-sm text-muted-foreground">
            Nessuna lezione in questo giorno.
          </p>
        ) : events.length === 0 ? (
          <EmptyDay now={now} nextUp={nextUp} colorFor={colorFor} />
        ) : (
          <LessonDetailProvider date={date}>
            {events.length > 0 && (
              <NextLessonHero
                pick={pick}
                now={now}
                colorFor={colorFor}
                isOverlapping={heroIndex >= 0 ? flags[heroIndex] : false}
                variant={variant}
                nextUp={nextUp}
              />
            )}
            {restEvents.length > 0 && (
              <DayTimeline
                events={restEvents}
                overlapping={restFlags}
                gaps={restGaps}
                now={now}
                isToday={isToday}
                colorFor={colorFor}
                showProfessor={variant === "courses"}
              />
            )}
          </LessonDetailProvider>
        )}
      </m.div>
    </AnimatePresence>
  );
}
