"use client";

import { useEffect, useEffectEvent } from "react";

export function useRefetchOnOnline(refetch: () => unknown) {
  const handleOnline = useEffectEvent(() => {
    refetch();
  });
  useEffect(() => {
    const handle = () => handleOnline();
    window.addEventListener("online", handle);
    return () => window.removeEventListener("online", handle);
  }, []);
}
