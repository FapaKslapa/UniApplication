"use client";

import { m, type PanInfo, useReducedMotion } from "framer-motion";
import type { DateTime } from "luxon";
import { useEffect, useRef } from "react";
import { WeekDaySection } from "@/components/agenda/WeekDaySection";
import { WeekSkeleton } from "@/components/agenda/WeekSkeleton";
import { startOfWeek } from "@/lib/agenda/dates";
import type { DayEntry } from "@/lib/agenda/types";
import type { Appello } from "@/lib/exams/group";
import { springs } from "@/lib/motion";

const SWIPE_THRESHOLD = 50;

type WeekAgendaProps = {
  days: DayEntry[];
  examsByDate: Map<string, Appello[]>;
  examColorFor: (subject: string) => string;
  selectedDate: DateTime;
  today: DateTime;
  isPending: boolean;
  colorFor: (materia: string) => string;
  onSelectDay: (date: DateTime) => void;
  onShiftWeek: (delta: -1 | 1) => void;
};

export function WeekAgenda({
  days,
  examsByDate,
  examColorFor,
  selectedDate,
  today,
  isPending,
  colorFor,
  onSelectDay,
  onShiftWeek,
}: WeekAgendaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const iso = selectedDate.toISODate();
    const target = containerRef.current?.querySelector<HTMLElement>(
      `[data-day="${iso}"]`,
    );
    target?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [selectedDate, reduceMotion]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) onShiftWeek(1);
    else if (info.offset.x > SWIPE_THRESHOLD) onShiftWeek(-1);
  };

  if (isPending) return <WeekSkeleton />;

  return (
    <m.div
      key={startOfWeek(selectedDate).toISODate()}
      ref={containerRef}
      drag="x"
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.15}
      onDragEnd={handleDragEnd}
      transition={springs.smooth}
      className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-1"
    >
      {days.map((day) => (
        <div key={day.date.toISODate()} data-day={day.date.toISODate()}>
          <WeekDaySection
            date={day.date}
            events={day.events}
            exams={examsByDate.get(day.date.toISODate() ?? "")}
            examColorFor={examColorFor}
            now={today}
            isToday={day.date.hasSame(today, "day")}
            colorFor={colorFor}
            onSelectDay={onSelectDay}
          />
        </div>
      ))}
    </m.div>
  );
}
