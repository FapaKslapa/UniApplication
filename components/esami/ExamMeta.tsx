import { TriangleAlert } from "lucide-react";
import type { DateTime } from "luxon";
import { formatExamDate } from "@/components/esami/examFormat";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { Appello } from "@/lib/exams/group";

export function WhenMeta({ appello }: { appello: Appello }) {
  return (
    <span className="truncate">
      {[formatExamDate(appello.date, "ccc d LLL"), ...appello.times].join(
        " · ",
      )}
    </span>
  );
}

export function EnrolMeta({
  appello: { enrolFrom, enrolTo },
  today,
}: {
  appello: Appello;
  today: DateTime;
}) {
  const now = today.toISODate() ?? "";
  const short = (iso: string) => formatExamDate(iso, "d LLL");
  const text =
    now < enrolFrom
      ? `Iscrizioni dal ${short(enrolFrom)}`
      : now <= enrolTo
        ? `Iscrizioni aperte fino al ${short(enrolTo)}`
        : "Iscrizioni chiuse";
  return <span className="block w-full">{text}</span>;
}

export function ClashMeta({ subjects }: { subjects: string[] }) {
  if (subjects.length === 0) return null;
  return (
    <span className="flex w-full min-w-0 items-center gap-1 font-semibold text-foreground">
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">Stesso giorno di</span>
      <span className="truncate">
        {subjects.map(formatSubjectName).join(", ")}
      </span>
    </span>
  );
}
