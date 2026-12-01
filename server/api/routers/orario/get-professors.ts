import { z } from "zod";
import { fetchCinecaEvents } from "@/lib/cineca";
import { getCurrentItalianDateTime } from "@/lib/date-utils";
import { withEdgeCache } from "@/lib/edge-cache";
import {
  computeAllProfessors,
  PROFESSORS_CACHE_URL,
  professorNames,
} from "@/lib/professors";
import { publicProcedure } from "@/server/api/trpc";

export const getProfessors = publicProcedure
  .input(
    z.object({
      linkIds: z.array(z.string().max(64)).max(30).optional(),
    }),
  )
  .query(async ({ input }) => {
    if (input?.linkIds?.length) {
      const currentDate = getCurrentItalianDateTime();
      const startRange = currentDate.startOf("day");
      const endRange = startRange.plus({ days: 30 }).endOf("day");

      const lists = await Promise.all(
        input.linkIds.map((id) => fetchCinecaEvents(id, startRange, endRange)),
      );
      return professorNames(lists.flat());
    }

    return withEdgeCache(PROFESSORS_CACHE_URL, 20 * 60, () =>
      computeAllProfessors(30),
    );
  });
