"use client";

import { m } from "framer-motion";
import { Video } from "lucide-react";
import type { DateTime } from "luxon";
import type { CSSProperties } from "react";
import { HeroFinished } from "@/components/agenda/HeroFinished";
import { HeroTimeStatus } from "@/components/agenda/HeroTimeStatus";
import { OverlapMark } from "@/components/agenda/OverlapMark";
import { minutesOfDay } from "@/lib/agenda/dates";
import { heroStatus } from "@/lib/agenda/heroStatus";
import type { HeroPick } from "@/lib/agenda/lessons";
import type { NextUp } from "@/lib/agenda/nextUp";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import { useLessonDetail } from "@/lib/agenda/useLessonDetail";
import { scaleInVariants, springs } from "@/lib/motion";
import type { ParsedEvent } from "@/lib/orario-utils";

type NextLessonHeroProps = {
  pick: HeroPick<ParsedEvent> | null;
  now: DateTime;
  colorFor: (materia: string) => string;
  isOverlapping: boolean;
  variant: "courses" | "professor";
  nextUp: NextUp | null;
};

export function NextLessonHero({
  pick,
  now,
  colorFor,
  isOverlapping,
  variant,
  nextUp,
}: NextLessonHeroProps) {
  const detail = useLessonDetail();

  if (!pick) return null;

  if (pick.status === "finished") {
    return <HeroFinished now={now} nextUp={nextUp} colorFor={colorFor} />;
  }

  const lesson = pick.lesson;
  if (!lesson) return null;

  const color = colorFor(lesson.materia);
  const status = heroStatus(pick.status, lesson.time, minutesOfDay(now));
  const details = [
    lesson.aula,
    variant === "courses" ? lesson.docente : "",
  ].filter(Boolean);

  return (
    <m.div
      variants={scaleInVariants}
      initial="hidden"
      animate="visible"
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      onClick={() => detail?.open({ event: lesson, color })}
      onKeyDown={(keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          detail?.open({ event: lesson, color });
        }
      }}
      className="relative flex shrink-0 cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background flex-col gap-5 rounded-xl bg-[color-mix(in_oklab,var(--subject)_14%,var(--card))] p-5 elevation-1"
      style={{ "--subject": color } as CSSProperties}
    >
      {isOverlapping && <OverlapMark className="absolute right-4 top-4" />}

      <HeroTimeStatus
        timeRange={status.timeRange}
        status={status.label}
        statusKey={status.key}
      />

      <div className="space-y-1">
        <div
          className="flex min-w-0 items-center gap-2"
          style={{
            color: `color-mix(in oklab, ${color} var(--hero-ink-mix), var(--foreground))`,
          }}
        >
          <p className="line-clamp-2 text-2xl font-bold leading-tight tracking-tight text-balance">
            {formatSubjectName(lesson.materia)}
          </p>
        </div>
        <div className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
          {lesson.isVideo && (
            <Video
              className="size-3.5 shrink-0"
              aria-label="Lezione in video"
            />
          )}
          <span className="truncate">{details.join(" · ")}</span>
        </div>
      </div>

      {status.progress !== null && (
        <div className="h-1 overflow-hidden rounded-full bg-foreground/10">
          <m.div
            className="h-full origin-left rounded-full bg-brand"
            animate={{ scaleX: status.progress }}
            transition={springs.smooth}
          />
        </div>
      )}
    </m.div>
  );
}
