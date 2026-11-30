import { Check, Copy, MapPin, User, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Venue } from "@/lib/agenda/venue";
import type { ParsedEvent } from "@/lib/orario-utils";

function RoomRow({
  room,
  isVideo,
  venue,
}: {
  room: string;
  isVideo: boolean;
  venue: Venue | null;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(room);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {isVideo ? (
        <Video className="size-4 shrink-0 text-brand" aria-hidden />
      ) : (
        <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      )}
      <dt className="sr-only">Aula</dt>
      <dd className="min-w-0 flex-1">
        <span className="block truncate">{room}</span>
        {venue && (
          <span className="block truncate text-xs text-muted-foreground">
            {venue.label}
          </span>
        )}
      </dd>
      <Button variant="ghost" size="sm" onClick={copy} aria-label="Copia aula">
        {copied ? <Check /> : <Copy />}
        {copied ? "Copiata" : "Copia"}
      </Button>
      <span className="sr-only" role="status">
        {copied ? "Aula copiata" : ""}
      </span>
    </div>
  );
}

export function LessonDetailInfo({
  event,
  venue,
}: {
  event: ParsedEvent;
  venue: Venue | null;
}) {
  return (
    <dl className="space-y-3 px-4 pb-2 text-sm">
      {event.aula && (
        <RoomRow
          key={event.aula}
          room={event.aula}
          isVideo={Boolean(event.isVideo)}
          venue={venue}
        />
      )}
      {event.docente && (
        <div className="flex items-center gap-2">
          <User className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <dt className="sr-only">Docente</dt>
          <dd className="min-w-0 flex-1">{event.docente}</dd>
        </div>
      )}
    </dl>
  );
}
