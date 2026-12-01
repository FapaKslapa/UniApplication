import { coursesRouter } from "@/server/api/routers/courses";
import { examsRouter } from "@/server/api/routers/exams";
import { notificationsRouter } from "@/server/api/routers/notifications";
import { orarioRouter } from "@/server/api/routers/orario";
import { statsRouter } from "@/server/api/routers/stats";
import { createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
  orario: orarioRouter,
  courses: coursesRouter,
  notifications: notificationsRouter,
  stats: statsRouter,
  exams: examsRouter,
});

export type AppRouter = typeof appRouter;
