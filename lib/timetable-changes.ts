import { z } from "zod";

const diffSchema = z.object({ old: z.string(), new: z.string() });

export const timetableChangeSchema = z.object({
  type: z.enum(["ADDED", "CANCELED", "MODIFIED"]),
  title: z.string(),
  date: z.string(),
  time: z.string(),
  location: z.string(),
  professor: z.string(),
  diffs: z
    .object({
      time: diffSchema.optional(),
      location: diffSchema.optional(),
      professor: diffSchema.optional(),
    })
    .optional(),
});

export type TimetableChange = z.infer<typeof timetableChangeSchema>;

export type TimetableEvent = Pick<
  TimetableChange,
  "title" | "date" | "time" | "location" | "professor"
>;
