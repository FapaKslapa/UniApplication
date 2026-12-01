import { and, eq, gte } from "drizzle-orm";
import { UAParser } from "ua-parser-js";
import { z } from "zod";
import { db } from "@/lib/db";
import { visits } from "@/lib/db/schema";
import { publicProcedure } from "@/server/api/trpc";
import { isAutomated } from "@/server/bot";
import { getClientIp, isRateLimited } from "@/server/rate-limit";

const REPEAT_WINDOW_MS = 30 * 60_000;

async function hashIp(ip: string): Promise<string> {
  const salt = process.env.BETTER_AUTH_SECRET ?? "";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${salt}:${ip}`),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  )
    .join("")
    .slice(0, 32);
}

export const trackVisit = publicProcedure
  .input(
    z.object({
      path: z.string().max(512),
      referer: z.string().max(512).optional(),
    }),
  )
  .mutation(async ({ input, ctx }) => {
    if (
      ctx.isAdmin ||
      isAutomated(ctx.headers) ||
      isRateLimited("stats.trackVisit", ctx.headers, 8, 60_000)
    ) {
      return { ok: true };
    }
    const [recent] = await db
      .select({ id: visits.id })
      .from(visits)
      .where(
        and(
          eq(visits.clientId, ctx.userId),
          eq(visits.path, input.path),
          gte(visits.createdAt, new Date(Date.now() - REPEAT_WINDOW_MS)),
        ),
      )
      .limit(1);
    if (recent) return { ok: true };

    const ip = await hashIp(getClientIp(ctx.headers));

    const ua = (ctx.headers.get("user-agent") ?? "").slice(0, 512);
    const parser = new UAParser(ua);
    const deviceType = parser.getDevice().type ?? "desktop";
    const browser = parser.getBrowser().name ?? "Unknown";
    const os = parser.getOS().name ?? "Unknown";

    await db.insert(visits).values({
      ip,
      clientId: ctx.userId,
      userAgent: ua,
      path: input.path,
      referer: input.referer ?? null,
      deviceType,
      browser,
      os,
    });

    return { ok: true };
  });
