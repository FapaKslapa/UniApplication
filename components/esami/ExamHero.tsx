import { m } from "framer-motion";
import type { DateTime } from "luxon";
import type { CSSProperties } from "react";
import { ClashMeta, EnrolMeta, WhenMeta } from "@/components/esami/ExamMeta";
import { daysUntil, numberLabel } from "@/components/esami/examFormat";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { Appello } from "@/lib/exams/group";
import { scaleInVariants } from "@/lib/motion";

type ExamHeroProps = {
  appello: Appello;
  today: DateTime;
  color: string;
  sameDay: string[];
  onOpen: () => void;
};

export function ExamHero({
  appello,
  today,
  color,
  sameDay,
  onOpen,
}: ExamHeroProps) {
  const days = daysUntil(appello.date, today);

  return (
    <m.button
      type="button"
      aria-haspopup="dialog"
      variants={scaleInVariants}
      initial="hidden"
      animate="visible"
      onClick={onOpen}
      className="flex w-full flex-col gap-3 rounded-xl bg-[color-mix(in_oklab,var(--subject)_14%,var(--card))] p-5 text-left outline-none elevation-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      style={{ "--subject": color } as CSSProperties}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 space-y-0.5">
          <span
            className="line-clamp-2 text-xl font-bold leading-tight tracking-tight text-balance"
            style={{
              color: `color-mix(in oklab, ${color} var(--hero-ink-mix), var(--foreground))`,
            }}
          >
            {formatSubjectName(appello.subject)}
          </span>
          <span className="block text-xs font-semibold text-muted-foreground">
            {[numberLabel(appello), appello.kind].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className="num-display shrink-0 text-right leading-none">
          <span className="block text-3xl font-bold">
            {days === 0 ? "Oggi" : days === 1 ? "Domani" : days}
          </span>
          {days > 1 && (
            <span className="text-xs text-muted-foreground">giorni</span>
          )}
        </span>
      </span>
      <span className="num-display flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <WhenMeta appello={appello} />
        <EnrolMeta appello={appello} today={today} />
        <ClashMeta subjects={sameDay} />
      </span>
    </m.button>
  );
}
