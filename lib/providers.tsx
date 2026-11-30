"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { domMax, LazyMotion, MotionConfig } from "framer-motion";
import { registerHyperellipse } from "hyperellipse";
import { type ReactNode, useEffect, useState } from "react";
import superjson from "superjson";
import type { AppRouter } from "@/server/api/root";
import { TRPCProvider } from "./api";
import { authClient } from "./auth-client";
import { FRESH_HEADER, isFreshRequest } from "./freshRequest";
import { persistQueryClient } from "./queryPersist";
import { useAppStore } from "./store";

export function Providers({ children }: { children: ReactNode }) {
  const setIsAdmin = useAppStore((state) => state.setIsAdmin);

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      setIsAdmin(!!data?.user);
    });
  }, [setIsAdmin]);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 2,
            gcTime: 1000 * 60 * 60 * 24 * 7,
            networkMode: "offlineFirst",
            refetchOnWindowFocus: true,
            refetchOnMount: true,
            retry: 2,
            retryDelay: 1000,
          },
        },
      }),
  );

  useEffect(() => {
    let corners: ReturnType<typeof registerHyperellipse> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(() => {
        corners = registerHyperellipse();
      }, 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      clearTimeout(timer);
      corners?.destroy();
    };
  }, []);

  useEffect(() => persistQueryClient(queryClient), [queryClient]);

  const [trpcClient] = useState(() =>
    createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          url: "/api/trpc",
          transformer: superjson,
          headers: () => (isFreshRequest() ? { [FRESH_HEADER]: "1" } : {}),
        }),
      ],
    }),
  );

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
            {children}
          </TRPCProvider>
        </QueryClientProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
