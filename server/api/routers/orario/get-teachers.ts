import { z } from "zod";
import { fetchCinecaEvents } from "@/lib/cineca";
import { getCurrentItalianDateTime } from "@/lib/date-utils";
import { toTitleCase } from "@/lib/utils";
import { publicProcedure } from "@/server/api/trpc";
import { subjectTitle } from "./events";
import { linkIdsSchema } from "./schemas";

export const getTeachers = publicProcedure
  .input(z.object({ linkIds: linkIdsSchema }))
  .query(async ({ input }) => {
    const today = getCurrentItalianDateTime().startOf("day");
    const events = await Promise.all(
      (input.linkIds ?? []).map((id) =>
        fetchCinecaEvents(
          id,
          today.minus({ days: 90 }),
          today.plus({ days: 45 }).endOf("day"),
        ),
      ),
    );

    const teachers: Record<string, string[]> = {};
    for (const event of events.flat()) {
      const subject = subjectTitle(event);
      const names = (event.docenti ?? []).map((teacher) =>
        toTitleCase(`${teacher.cognome} ${teacher.nome}`),
      );
      teachers[subject] = [
        ...new Set([...(teachers[subject] ?? []), ...names]),
      ];
    }
    return teachers;
  });
