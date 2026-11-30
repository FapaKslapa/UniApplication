"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExamSubjectRow } from "@/components/esami/ExamSubjectRow";
import { SkeletonList } from "@/components/LoadingScreen";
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

const examKey = (exam: ExamRef) => `${exam.code}|${exam.course}|${exam.name}`;

function Hint({ title, text }: { title: string; text: string }) {
  return (
    <div className="space-y-1 px-2 py-8">
      <p className="text-xl font-bold leading-tight tracking-tight">{title}</p>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function ExamSubjectSearch({
  linkSubject,
  onLinked,
}: ExamSubjectSearchProps) {
  const trpc = useTRPC();
  const [search, setSearch] = useState(
    linkSubject ? formatSubjectName(linkSubject) : "",
  );
  const {
    examCourses,
    extraExams,
    examLinks,
    toggleExtraExam,
    setExamLink,
    removeExamLink,
  } = useAppStore();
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
  const links = Object.entries(examLinks);
  const hasFollowed = extraExams.length > 0 || links.length > 0;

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
        results.isLoading ? (
          <SkeletonList rows={5} />
        ) : results.isError ? (
          <Hint title="Ricerca non riuscita." text="Riprova tra poco." />
        ) : found.length === 0 ? (
          <Hint
            title="Nessuna materia trovata."
            text="Prova con meno parole o con il codice dell'esame."
          />
        ) : (
          <ul className="space-y-1.5">
            {found.map((exam) => (
              <ExamSubjectRow
                key={examKey(exam)}
                exam={exam}
                selected={isSelected(exam)}
                onToggle={() => select(exam)}
              />
            ))}
          </ul>
        )
      ) : !linkSubject && hasFollowed ? (
        <section className="space-y-1.5">
          <h3 className="px-1 text-xs font-semibold text-muted-foreground">
            Aggiunte da te
          </h3>
          <ul className="space-y-1.5">
            {extraExams.map((exam) => (
              <ExamSubjectRow
                key={examKey(exam)}
                exam={exam}
                selected
                onToggle={() => toggleExtraExam(exam)}
              />
            ))}
            {links.map(([subject, exam]) => (
              <ExamSubjectRow
                key={subject}
                exam={exam}
                linkedFrom={subject}
                selected
                onToggle={() => removeExamLink(subject)}
              />
            ))}
          </ul>
        </section>
      ) : (
        <Hint
          title="Aggiungi un esame."
          text="Cerca una materia arretrata o di un altro corso: compare solo tra gli esami."
        />
      )}
    </div>
  );
}
