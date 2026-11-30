import { cn } from "@/lib/utils";

export function ExamMark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute top-1 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full",
        selected ? "bg-background" : "bg-foreground",
      )}
    />
  );
}
