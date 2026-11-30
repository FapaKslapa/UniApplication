"use client";

import { useMutation } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTRPC } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const ensureUserId = useAppStore((s) => s.ensureUserId);
  const trpc = useTRPC();
  const trackVisit = useMutation(trpc.stats.trackVisit.mutationOptions());
  const mutateRef = useRef(trackVisit.mutate);
  useEffect(() => {
    mutateRef.current = trackVisit.mutate;
  });

  useEffect(() => {
    const clientId = ensureUserId();
    mutateRef.current({
      path: pathname,
      referer: typeof document !== "undefined" ? document.referrer : undefined,
      clientId,
    });
  }, [pathname, ensureUserId]);

  return null;
}
