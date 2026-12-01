import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { courseSnapshots } from "@/lib/db/schema";
import type { TimetableChange } from "@/lib/timetable-changes";
import { publicProcedure } from "@/server/api/trpc";

export const getLatestChanges = publicProcedure
  .input(
    z.object({
      linkIds: z.array(z.string().max(64)).max(50),
    }),
  )
  .query(async ({ input }) => {
    if (input.linkIds.length === 0) return null;

    const snapshots = await db.query.courseSnapshots.findMany({
      where: inArray(courseSnapshots.linkId, input.linkIds),
    });

    if (snapshots.length === 0) return null;

    const today = new Date().toISOString().split("T")[0];
    const perLink = snapshots.flatMap((snapshot) => {
      if (!snapshot.lastChanges) return [];
      try {
        const parsed = JSON.parse(snapshot.lastChanges) as TimetableChange[];
        const changes = parsed.filter((c) => c.date >= today);
        if (changes.length === 0) return [];
        return [
          {
            linkId: snapshot.linkId,
            updatedAt: snapshot.lastUpdated.getTime(),
            changes,
          },
        ];
      } catch {
        return [];
      }
    });

    if (perLink.length === 0) return null;

    return {
      changes: perLink.flatMap((entry) => entry.changes),
      updatedAt: Math.max(...perLink.map((entry) => entry.updatedAt)),
      perLink,
    };
  });
