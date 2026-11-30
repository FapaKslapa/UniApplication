"use client";

import { CalendarPlus, Navigation } from "lucide-react";
import type { DateTime } from "luxon";
import { LessonDetailInfo } from "@/components/agenda/LessonDetailInfo";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { buildIcs, downloadIcs, lessonFilename } from "@/lib/agenda/ics";
import { lessonEnd, lessonStart } from "@/lib/agenda/lessons";
import { formatSubjectName } from "@/lib/agenda/subjectName";
import type { LessonDetail } from "@/lib/agenda/useLessonDetail";
import { mapsUrl, venueFor } from "@/lib/agenda/venue";

type LessonDetailSheetProps = {
  detail: LessonDetail | null;
  date: DateTime;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function LessonDetailSheet({
  detail,
  date,
  open,
  onOpenChange,
}: LessonDetailSheetProps) {
  const event = detail?.event;
  const venue = event && !event.isVideo ? venueFor(event.aula) : null;
  const end = event ? lessonEnd(event.time) : null;
  const range = event
    ? end
      ? `${lessonStart(event.time)} – ${end}`
      : lessonStart(event.time)
    : "";

  const addToCalendar = () => {
    if (!event) return;
    const ics = buildIcs([{ ...event, date }]);
    if (ics) downloadIcs(ics, lessonFilename(event.materia, date));
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        {event && detail && (
          <>
            <DrawerHeader className="gap-1 text-left">
              <span
                className="mb-1 h-1 w-10 rounded-full"
                style={{ backgroundColor: detail.color }}
              />
              <DrawerTitle className="text-xl leading-tight">
                {formatSubjectName(event.materia)}
              </DrawerTitle>
              <DrawerDescription className="num-display capitalize">
                {date.setLocale("it").toFormat("cccc d LLLL")} · {range}
              </DrawerDescription>
            </DrawerHeader>

            <LessonDetailInfo event={event} venue={venue} />

            <DrawerFooter>
              {venue && (
                <Button asChild variant="outline">
                  <a
                    href={mapsUrl(venue)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation />
                    {venue.exact ? "Indicazioni" : "Indicazioni per il campus"}
                  </a>
                </Button>
              )}
              <Button onClick={addToCalendar}>
                <CalendarPlus />
                Aggiungi al calendario
              </Button>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
