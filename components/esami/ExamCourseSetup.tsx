"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SkeletonList } from "@/components/LoadingScreen";
import { CourseRow } from "@/components/settings/CourseRow";
import { EmptyNote } from "@/components/settings/EmptyNote";
import { SearchInput } from "@/components/settings/SearchInput";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import { useTRPC } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const toCourse = (course: string) => {
  const [, code = "", name = course] = course.match(/^\[(.+?)\]\s*(.*)$/) ?? [];
  return { name: formatSubjectName(name), detail: code };
};

export function ExamCourseSetup() {
  const trpc = useTRPC();
  const [query, setQuery] = useState("");
  const { examCourses, toggleExamCourse } = useAppStore();
  const courses = useQuery(trpc.exams.courses.queryOptions());
  const term = query.trim().toLowerCase();
  const followed = new Set(examCourses);
  const others = courses.data
    ?.filter(
      (course) => !followed.has(course) && course.toLowerCase().includes(term),
    )
    .sort((a, b) => toCourse(a).name.localeCompare(toCourse(b).name, "it"));

  const row = (course: string) => (
    <CourseRow
      key={course}
      course={toCourse(course)}
      selected={followed.has(course)}
      onToggle={() => toggleExamCourse(course)}
    />
  );

  return (
    <div className="space-y-1.5">
      <SearchInput
        value={query}
        placeholder="Cerca il tuo corso di laurea…"
        onChange={setQuery}
      />
      {examCourses.length > 0 && (
        <section aria-label="Corsi selezionati" className="space-y-1.5">
          <h3 className="px-1 pt-1 text-xs font-semibold text-muted-foreground">
            Corsi selezionati ({examCourses.length})
          </h3>
          {examCourses.map(row)}
        </section>
      )}
      {examCourses.length > 0 && !!others?.length && (
        <h3 className="px-1 pt-1 text-xs font-semibold text-muted-foreground">
          Tutti i corsi
        </h3>
      )}
      {courses.isLoading && <SkeletonList rows={5} />}
      {courses.isError && <EmptyNote>Impossibile caricare i corsi.</EmptyNote>}
      {query !== "" && others?.length === 0 && (
        <EmptyNote
          action={{ label: "Cancella ricerca", onClick: () => setQuery("") }}
        >
          Nessun corso trovato per «{query}»
        </EmptyNote>
      )}
      {others?.map(row)}
    </div>
  );
}
