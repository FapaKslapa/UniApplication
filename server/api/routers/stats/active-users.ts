import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { adminProcedure } from "@/server/api/trpc";
import {
  get,
  italyBoundaries,
  italyOffsetSeconds,
  toEpochSeconds,
  trend,
} from "./helpers";

const DAY = 86_400;

export const getActiveUsers = adminProcedure.query(async () => {
  const { todayStart, weekStart, monthStart } = italyBoundaries();
  const now = toEpochSeconds(new Date());
  const offset = italyOffsetSeconds();

  const active = (from: number, to: number) =>
    db.all(sql`
      SELECT COUNT(DISTINCT user_id) as value FROM api_logs
      WHERE timestamp >= ${from} AND timestamp <= ${to}
    `);

  const [dau, prevDau, wau, prevWau, mau, prevMau, returning, newToday] =
    await Promise.all([
      active(todayStart, now),
      active(todayStart - DAY, now - DAY),
      active(weekStart, now),
      active(weekStart - 7 * DAY, now - 7 * DAY),
      active(monthStart, now),
      active(monthStart - 30 * DAY, now - 30 * DAY),
      db.all(sql`
        SELECT COUNT(*) as value FROM (
          SELECT user_id FROM api_logs
          WHERE timestamp >= ${monthStart}
          GROUP BY user_id
          HAVING COUNT(DISTINCT date(timestamp + ${offset}, 'unixepoch')) >= 2
        )
      `),
      db.all(
        sql`SELECT COUNT(*) as value FROM analytics_users WHERE created_at >= ${todayStart}`,
      ),
    ]);

  return {
    dau: get(dau),
    wau: get(wau),
    mau: get(mau),
    returning: get(returning),
    newToday: get(newToday),
    trendDau: trend(get(dau), get(prevDau)),
    trendWau: trend(get(wau), get(prevWau)),
    trendMau: trend(get(mau), get(prevMau)),
  };
});
