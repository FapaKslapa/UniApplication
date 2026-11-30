import { formatMinutes } from "@/lib/agenda/format";
import {
  type HeroPick,
  lessonEnd,
  lessonProgress,
  lessonStart,
  minutesLeft,
  minutesUntil,
  parseLessonWindow,
} from "@/lib/agenda/lessons";

export function heroStatus(
  status: HeroPick<unknown>["status"],
  time: string,
  nowMinutes: number,
) {
  const window = parseLessonWindow(time);
  const end = lessonEnd(time);
  const timeRange = end ? `${lessonStart(time)} – ${end}` : lessonStart(time);

  if (status === "current" && window) {
    const left = minutesLeft(window, nowMinutes);
    return {
      timeRange,
      label: `In corso · mancano ${formatMinutes(left)}`,
      key: left,
      progress: lessonProgress(window, nowMinutes),
    };
  }
  if (status === "next") {
    const until = window ? minutesUntil(window, nowMinutes) : 0;
    return {
      timeRange,
      label: `tra ${formatMinutes(until)}`,
      key: until,
      progress: null,
    };
  }
  return { timeRange, label: "Prima lezione", key: status, progress: null };
}
