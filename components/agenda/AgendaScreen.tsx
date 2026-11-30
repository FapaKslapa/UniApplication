"use client";

import type { DateTime } from "luxon";
import { useState } from "react";
import { AgendaBottomBar } from "@/components/agenda/AgendaBottomBar";
import { AgendaHeader } from "@/components/agenda/AgendaHeader";
import { AgendaViews } from "@/components/agenda/AgendaViews";
import { PullToRefresh } from "@/components/agenda/PullToRefresh";
import { StaleBanner } from "@/components/agenda/StaleBanner";
import { SubjectFilterSheet } from "@/components/agenda/SubjectFilterSheet";
import { useAgendaExams } from "@/components/agenda/useAgendaExams";
import { useAgendaNavigation } from "@/components/agenda/useAgendaNavigation";
import { useRefetchOnOnline } from "@/components/agenda/useRefetchOnOnline";
import { WeekStrip } from "@/components/agenda/WeekStrip";
import { useIsRefreshing } from "@/components/home/useIsRefreshing";
import { ErrorScreen } from "@/components/LoadingScreen";
import { nextLessonAfter } from "@/lib/agenda/nextUp";
import type { AgendaMode, AgendaSource } from "@/lib/agenda/types";
import { useAgendaData } from "@/lib/agenda/useAgendaData";
import { useMonthData } from "@/lib/agenda/useMonthData";
import { useNow } from "@/lib/agenda/useNow";
import { useSubjectFilters } from "@/lib/agenda/useSubjectFilters";
import { useIsOnline } from "@/lib/useIsOnline";
import { useMediaQuery } from "@/lib/useMediaQuery";

export type AgendaScreenProps = {
  selectedDate: DateTime;
  mode: AgendaMode;
  source: AgendaSource;
  title: string;
  onSelectedDateChange: (date: DateTime) => void;
  onModeChange: (mode: AgendaMode) => void;
  onRefresh: () => void;
};

export function AgendaScreen({
  selectedDate,
  mode,
  source,
  title,
  onSelectedDateChange,
  onModeChange,
  onRefresh,
}: AgendaScreenProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const now = useNow();
  const isLandscape = useMediaQuery("(min-width: 1280px)");
  const { direction, select, shiftDay, shiftWeek, shiftMonth, goToday } =
    useAgendaNavigation({ selectedDate, onSelectedDateChange });
  const {
    days,
    weekSubjects,
    colorFor,
    isPending,
    error,
    hasData,
    dataUpdatedAt,
    refetch,
  } = useAgendaData(selectedDate, now, source);
  const isRefreshing = useIsRefreshing();
  const isOnline = useIsOnline();
  useRefetchOnOnline(refetch);
  const month = useMonthData(
    selectedDate,
    source,
    mode === "month" || isLandscape,
  );
  const { hiddenSubjects, toggleSubject, resetFilters } = useSubjectFilters();
  const { examsByDate, examColorFor, selectedExams } = useAgendaExams(
    source,
    selectedDate,
  );

  if (error && !hasData) {
    return <ErrorScreen onRetryAction={() => refetch()} />;
  }

  const selectedDay = days.find((day) => day.date.hasSame(selectedDate, "day"));
  const nextUp = nextLessonAfter(days, selectedDate);
  const openDay = (date: DateTime) => {
    select(date);
    onModeChange("day");
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <AgendaHeader
        selectedDate={selectedDate}
        today={now}
        mode={mode}
        title={title}
        activeFilterCount={hiddenSubjects.length}
        secondaryTitle={source.kind === "professor"}
        onDateChange={select}
        onGoToday={() => goToday(now)}
        onOpenFilters={() => setIsFilterOpen(true)}
        onRefresh={onRefresh}
      />

      {!isLandscape && mode !== "month" && (
        <WeekStrip
          examsByDate={examsByDate}
          days={days}
          selectedDate={selectedDate}
          today={now}
          direction={direction}
          colorFor={colorFor}
          onSelect={select}
          onShiftWeek={shiftWeek}
        />
      )}

      {(error || !isOnline) && hasData && (
        <StaleBanner updatedAt={dataUpdatedAt} onRetry={() => refetch()} />
      )}

      <PullToRefresh
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        disabled={isLandscape || mode === "month"}
      >
        <AgendaViews
          mode={mode}
          isLandscape={isLandscape}
          onSelectInColumns={select}
          day={{
            date: selectedDate,
            events: selectedDay?.events ?? [],
            exams: selectedExams,
            examColorFor,
            now,
            isToday: selectedDate.hasSame(now, "day"),
            isPending,
            direction,
            colorFor,
            variant: source.kind,
            nextUp,
            onShiftDay: shiftDay,
          }}
          week={{
            days,
            examsByDate,
            examColorFor,
            selectedDate,
            today: now,
            isPending,
            colorFor,
            onSelectDay: openDay,
            onShiftWeek: shiftWeek,
          }}
          month={{
            currentDate: selectedDate,
            selectedDate,
            today: now,
            eventsByDate: month.eventsByDate,
            examsByDate,
            isPending: month.isPending,
            direction,
            colorFor: month.colorFor,
            onSelectDay: openDay,
            onShiftMonth: shiftMonth,
          }}
        />
      </PullToRefresh>

      {!isLandscape && (
        <AgendaBottomBar
          mode={mode}
          isToday={selectedDate.hasSame(now, "day")}
          onModeChange={onModeChange}
          onGoToday={() => goToday(now)}
        />
      )}

      <SubjectFilterSheet
        open={isFilterOpen}
        onOpenChange={setIsFilterOpen}
        subjects={mode === "month" ? month.monthSubjects : weekSubjects}
        hiddenSubjects={hiddenSubjects}
        colorFor={mode === "month" ? month.colorFor : colorFor}
        onToggle={toggleSubject}
        onReset={resetFilters}
      />
    </div>
  );
}
