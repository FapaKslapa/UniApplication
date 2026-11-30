import { m } from "framer-motion";
import type { DateTime } from "luxon";
import { ClashMeta, WhenMeta } from "@/components/esami/ExamMeta";
import { daysUntil } from "@/components/esami/examFormat";
import { Badge } from "@/components/ui/badge";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { Appello } from "@/lib/exams/group";
import { fadeUpVariants } from "@/lib/motion";

type ExamRowProps = {
  appello: Appello;
  index: number;
  today: DateTime;
  color: string;
  sameDay: string[];
  onOpen: () => void;
};

export function ExamRow({
  appello,
  index,
  today,
  color,
  sameDay,
  onOpen,
}: ExamRowProps) {
  const days = daysUntil(appello.date, today);

  return (
    <m.li
      custom={index}
      variants={fadeUpVariants}
      initial="hidden"
      animate="visible"
    >
      <m.button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        whileTap={{ scale: 0.98 }}
        className="flex min-h-14 w-full items-stretch gap-3 rounded-md bg-card p-3 text-left outline-none elevation-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span
          className="w-1 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="num-display flex flex-wrap gap-x-3 text-xs font-semibold text-muted-foreground">
            <WhenMeta appello={appello} />
          </span>
          <span className="flex items-center gap-2">
            <span className="truncate text-base font-semibold">
              {formatSubjectName(appello.subject)}
            </span>
            {appello.kind === "Quiz" && (
              <Badge variant="outline" className="shrink-0">
                Quiz
              </Badge>
            )}
          </span>
          {sameDay.length > 0 && (
            <span className="flex text-xs">
              <ClashMeta subjects={sameDay} />
            </span>
          )}
        </span>
        <span className="num-display shrink-0 self-center text-right leading-none">
          <span className="block text-lg font-bold">
            {days === 0 ? "Oggi" : days === 1 ? "Domani" : days}
          </span>
          {days > 1 && (
            <span className="text-[11px] text-muted-foreground">giorni</span>
          )}
        </span>
      </m.button>
    </m.li>
  );
}
