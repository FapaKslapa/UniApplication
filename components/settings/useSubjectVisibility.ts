"use client";

import { useQuery } from "@tanstack/react-query";
import { useSubjectFilters } from "@/lib/agenda/useSubjectFilters";
import { useTRPC } from "@/lib/api";
import { useActiveLinkIds } from "@/lib/store";

export function useSubjectVisibility() {
  const { hiddenSubjects, toggleSubject } = useSubjectFilters();
  const activeLinkIds = useActiveLinkIds();
  const linkIds = activeLinkIds.length > 0 ? activeLinkIds : undefined;

  const trpc = useTRPC();
  const { data: subjects, isLoading } = useQuery(
    trpc.orario.getSubjects.queryOptions({ linkIds }, { enabled: !!linkIds }),
  );

  const hiddenSet = new Set(hiddenSubjects);
  const visibleCount = subjects
    ? subjects.filter((subject) => !hiddenSet.has(subject)).length
    : 0;

  return { subjects, isLoading, hiddenSubjects, toggleSubject, visibleCount };
}

export type SubjectVisibility = ReturnType<typeof useSubjectVisibility>;
