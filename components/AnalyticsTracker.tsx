"use client";

import { useMutation } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTRPC } from "@/lib/api";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const trpc = useTRPC();
  const trackVisit = useMutation(trpc.stats.trackVisit.mutationOptions());
  const mutateRef = useRef(trackVisit.mutate);
  useEffect(() => {
    mutateRef.current = trackVisit.mutate;
  });

  useEffect(() => {
    mutateRef.current({
      path: pathname,
      referer: typeof document !== "undefined" ? document.referrer : undefined,
    });
  }, [pathname]);

  return null;
}
