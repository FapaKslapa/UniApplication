import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { adminProcedure } from "@/server/api/trpc";
import { get, italyOffsetSeconds, toEpochSeconds } from "./helpers";

type PushCourseRow = { linkId: string; name: string; count: number };
type PushTrendRow = { date: string; count: number };

export const getPushStats = adminProcedure.query(async () => {
  const fromDate = toEpochSeconds(new Date(Date.now() - 30 * 86_400_000));

  const [total, topCourses, trend] = await Promise.all([
    db.all(sql`SELECT COUNT(*) as value FROM push_subscriptions`),
    db.all(sql`
      SELECT p.link_id as linkId, COALESCE(c.name, p.link_id) as name, COUNT(*) as count
      FROM push_subscriptions p
      LEFT JOIN (SELECT linkId, MIN(name) as name FROM courses GROUP BY linkId) c
        ON c.linkId = p.link_id
      GROUP BY p.link_id
      ORDER BY count DESC
      LIMIT 8
    `),
    db.all(sql`
      SELECT date(created_at + ${italyOffsetSeconds()}, 'unixepoch') as date, COUNT(*) as count
      FROM push_subscriptions
      WHERE created_at >= ${fromDate}
      GROUP BY date
      ORDER BY date ASC
    `),
  ]);

  return {
    total: get(total),
    topCourses: (topCourses as unknown as PushCourseRow[]).map((r) => ({
      linkId: r.linkId,
      name: r.name,
      count: Number(r.count),
    })),
    trend: (trend as unknown as PushTrendRow[]).map((r) => ({
      date: r.date,
      count: Number(r.count),
    })),
  };
});
