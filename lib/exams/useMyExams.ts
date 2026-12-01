"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useNow } from "@/lib/agenda/useNow";
import { useTRPC } from "@/lib/api";
import { type Appello, buildAppelli } from "@/lib/exams/group";
import { onDay, planExams } from "@/lib/exams/plan";
import { getMateriaColorMap } from "@/lib/orario-utils";
import { useActiveLinkIds, useAppStore } from "@/lib/store";

const FALLBACK_COLOR = "#71717a";

const colorKey = (subject: string) =>
  subject.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().trim();

export function useMyExams() {
  const trpc = useTRPC();
  const linkIds = useActiveLinkIds();
  const {
    courseNames,
    examCourses,
    setExamCourses,
    extraExams,
    examLinks,
    knownSubjects,
    knownTeachers,
    rememberTeachers,
    examChoices,
    hiddenSubjects,
    rememberSubjects,
  } = useAppStore();

  const subjects = useQuery(
    trpc.orario.getSubjects.queryOptions(
      { linkIds },
      { enabled: linkIds.length > 0 },
    ),
  );

  const teachers = useQuery(
    trpc.orario.getTeachers.queryOptions(
      { linkIds },
      { enabled: linkIds.length > 0 },
    ),
  );

  useEffect(() => {
    if (teachers.data) rememberTeachers(teachers.data);
  }, [teachers.data, rememberTeachers]);

  useEffect(() => {
    if (subjects.data) rememberSubjects(subjects.data);
  }, [subjects.data, rememberSubjects]);

  const derived = useQuery(
    trpc.exams.derivedCourses.queryOptions(
      { courseNames, subjects: knownSubjects },
      { enabled: examCourses.length === 0 && knownSubjects.length > 0 },
    ),
  );

  useEffect(() => {
    if (examCourses.length === 0 && derived.data?.length) {
      setExamCourses(derived.data);
    }
  }, [examCourses, derived.data, setExamCourses]);

  const codes = useMemo(
    () => [...extraExams, ...Object.values(examLinks)].map((exam) => exam.code),
    [extraExams, examLinks],
  );
  const enabled = examCourses.length > 0 || codes.length > 0;
  const mine = useQuery(
    trpc.exams.mine.queryOptions(
      { courses: examCourses, codes },
      { enabled, placeholderData: keepPreviousData },
    ),
  );

  const result = useMemo(() => {
    const hidden = new Set(hiddenSubjects);
    return buildAppelli(enabled ? (mine.data ?? []) : [], {
      subjects: knownSubjects.filter((name) => !hidden.has(name)),
      courses: examCourses,
      links: examLinks,
      extras: extraExams,
      teachers: knownTeachers,
    });
  }, [
    enabled,
    mine.data,
    knownSubjects,
    knownTeachers,
    hiddenSubjects,
    examCourses,
    examLinks,
    extraExams,
  ]);

  const today = useNow().toISODate() ?? "";
  const planned = useMemo(
    () => planExams(result.appelli, examChoices, today),
    [result.appelli, examChoices, today],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, Appello[]>();
    for (const appello of planned) {
      appello.days.forEach(({ date }, index) => {
        map.set(date, [...(map.get(date) ?? []), onDay(appello, index)]);
      });
    }
    return map;
  }, [planned]);

  const colorMap = useMemo(
    () => getMateriaColorMap(subjects.data ?? []),
    [subjects.data],
  );

  return {
    ...result,
    planned,
    byDate,
    colorFor: (subject: string) =>
      colorMap[colorKey(subject)] ?? FALLBACK_COLOR,
    isPending: mine.isLoading || subjects.isLoading || derived.isLoading,
    error: mine.error,
  };
}
