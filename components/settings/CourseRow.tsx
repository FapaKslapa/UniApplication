import { Check, Link2 } from "lucide-react";
import { PushNotificationManager } from "@/components/PushNotificationManager";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Course } from "@/lib/courses";
import { cn } from "@/lib/utils";

type CourseRowProps = {
  course: Pick<Course, "name"> &
    Partial<Pick<Course, "year" | "linkId">> & { detail?: string };
  selected: boolean;
  copied?: boolean;
  onToggle: () => void;
  onCopyLink?: () => void;
};

export function CourseRow({
  course,
  selected,
  copied = false,
  onToggle,
  onCopyLink,
}: CourseRowProps) {
  return (
    <div
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-md bg-card px-3 py-2.5 transition-colors",
        selected && "bg-brand-soft",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{course.name}</p>
        {(course.detail || course.year) && (
          <p className="truncate text-xs text-muted-foreground">
            {course.detail || `${course.year}° anno`}
          </p>
        )}
      </div>
      {selected && course.linkId && (
        <PushNotificationManager linkId={course.linkId} compact />
      )}
      {onCopyLink && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Copia il link dell'orario di ${course.name}`}
          title="Copia il link dell'orario"
          onClick={onCopyLink}
          className={cn(
            "relative size-9 shrink-0 rounded-full text-muted-foreground before:absolute before:-inset-1 before:content-['']",
            copied && "text-success",
          )}
        >
          {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
        </Button>
      )}
      <Switch
        checked={selected}
        onCheckedChange={onToggle}
        aria-label={`Seleziona ${course.name}`}
      />
    </div>
  );
}
