import {
  getDerivedCourses,
  getExamCourses,
  getLastImport,
  getMyExams,
  importExams,
  searchExamSubjects,
} from "@/lib/exams";
import {
  deriveCoursesSchema,
  examImportSchema,
  examSearchSchema,
  myExamsSchema,
} from "@/lib/exams/schema";
import {
  adminProcedure,
  createTRPCRouter,
  publicProcedure,
} from "@/server/api/trpc";

export const examsRouter = createTRPCRouter({
  lastImport: publicProcedure.query(() => getLastImport()),
  courses: publicProcedure.query(() => getExamCourses()),
  derivedCourses: publicProcedure
    .input(deriveCoursesSchema)
    .query(({ input }) => getDerivedCourses(input)),
  subjects: publicProcedure
    .input(examSearchSchema)
    .query(({ input }) => searchExamSubjects(input)),
  mine: publicProcedure
    .input(myExamsSchema)
    .query(({ input }) => getMyExams(input)),
  import: adminProcedure
    .input(examImportSchema)
    .mutation(({ input }) => importExams(input)),
});
