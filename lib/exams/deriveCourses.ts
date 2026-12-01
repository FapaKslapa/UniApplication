import { normalizeName } from "@/lib/exams/group";

type CatalogRow = { course: string; name: string };

const isComo = (name: string) => /\bcomo\b/i.test(name);

const baseName = (name: string) =>
  normalizeName(
    name
      .replace(/^\[.*?\]/, "")
      .replace(/\(.*?\)/g, "")
      .replace(/-\s*(anno\s*\d+|como|varese)/gi, ""),
  );

export function deriveCourses(
  catalog: CatalogRow[],
  { courseNames, subjects }: { courseNames: string[]; subjects: string[] },
) {
  const followed = new Set(subjects.map(normalizeName));
  const shared = new Map<string, number>();
  for (const { course, name } of catalog) {
    const hit = followed.has(normalizeName(name)) ? 1 : 0;
    shared.set(course, (shared.get(course) ?? 0) + hit);
  }

  const best = (courses: string[], minimum: number) => {
    const top = Math.max(0, ...courses.map((c) => shared.get(c) ?? 0));
    return top < minimum ? [] : courses.filter((c) => shared.get(c) === top);
  };

  const all = [...shared.keys()];
  const derived = courseNames.flatMap((courseName) => {
    const sameName = all.filter((c) => baseName(c) === baseName(courseName));
    const sameSite = sameName.filter((c) => isComo(c) === isComo(courseName));
    const onSite = best(sameSite, 1);
    return onSite.length ? onSite : best(sameName, 1);
  });

  return derived.length ? [...new Set(derived)] : best(all, 2);
}
