"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExamHint, ExamResults } from "@/components/esami/ExamResults";
import { FollowedExams } from "@/components/esami/FollowedExams";
import { SearchInput } from "@/components/settings/SearchInput";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import { useTRPC } from "@/lib/api";
import type { ExamRef } from "@/lib/exams/schema";
import { useAppStore } from "@/lib/store";

type ExamSubjectSearchProps = {
  linkSubject: string | null;
  onLinked: () => void;
};

const sameExam = (a: ExamRef | undefined, b: ExamRef) =>
  a?.code === b.code && a.course === b.course;

export function ExamSubjectSearch({
  linkSubject,
  onLinked,
}: ExamSubjectSearchProps) {
  const trpc = useTRPC();
  const [search, setSearch] = useState(
    linkSubject ? formatSubjectName(linkSubject) : "",
  );
  const { examCourses, extraExams, examLinks, toggleExtraExam, setExamLink } =
    useAppStore();
  const isSearching = search.trim().length > 0;
  const results = useQuery(
    trpc.exams.subjects.queryOptions(
      { search },
      { enabled: isSearching, placeholderData: keepPreviousData },
    ),
  );
  const found = [...(results.data ?? [])].sort(
    (a, b) =>
      Number(examCourses.includes(b.course)) -
      Number(examCourses.includes(a.course)),
  );
  const hasFollowed =
    extraExams.length > 0 || Object.keys(examLinks).length > 0;

  const isSelected = (exam: ExamRef) =>
    linkSubject
      ? sameExam(examLinks[linkSubject], exam)
      : extraExams.some((item) => sameExam(item, exam));

  const select = (exam: ExamRef) => {
    if (!linkSubject) return toggleExtraExam(exam);
    setExamLink(linkSubject, exam);
    onLinked();
  };

  return (
    <div className="space-y-3">
      <SearchInput
        value={search}
        placeholder="Cerca materia o codice…"
        onChange={setSearch}
      />

      {isSearching ? (
        <ExamResults
          exams={found}
          isLoading={results.isLoading}
          isError={results.isError}
          isSelected={isSelected}
          onSelect={select}
        />
      ) : !linkSubject && hasFollowed ? (
        <FollowedExams />
      ) : (
        <ExamHint
          title="Aggiungi un esame."
          text="Cerca una materia arretrata o di un altro corso: compare solo tra gli esami."
        />
      )}
    </div>
  );
}
