"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { m } from "framer-motion";
import { RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import { StatsKpiGrids } from "@/components/admin/stats/StatsKpiGrids";
import { StatsLoadingSkeleton } from "@/components/admin/stats/StatsLoadingSkeleton";
import { SkeletonCard } from "@/components/admin/stats/StatsPrimitives";
import { useTRPC } from "@/lib/api";
import { cn } from "@/lib/utils";

const VisitsTrendChart = dynamic(
  () =>
    import("@/components/admin/stats/VisitsTrendChart").then(
      (m) => m.VisitsTrendChart,
    ),
  { ssr: false, loading: () => <SkeletonCard className="h-80" /> },
);

const HourlyDeviceCharts = dynamic(
  () =>
    import("@/components/admin/stats/HourlyDeviceCharts").then(
      (m) => m.HourlyDeviceCharts,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <SkeletonCard className="lg:col-span-4 h-64" />
        <SkeletonCard className="lg:col-span-3 h-64" />
      </div>
    ),
  },
);

const PagesBrowserCharts = dynamic(
  () =>
    import("@/components/admin/stats/PagesBrowserCharts").then(
      (m) => m.PagesBrowserCharts,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <SkeletonCard className="h-64" />
        <SkeletonCard className="h-64" />
      </div>
    ),
  },
);

const OsPushCharts = dynamic(
  () =>
    import("@/components/admin/stats/OsPushCharts").then((m) => m.OsPushCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <SkeletonCard className="h-64" />
        <SkeletonCard className="h-64" />
      </div>
    ),
  },
);

export function AdminStatsView() {
  const queryClient = useQueryClient();
  const axisColor = "var(--muted-foreground)";
  const gridColor = "color-mix(in oklab, var(--border) 70%, transparent)";
  const primaryStroke = "var(--chart-1)";

  const [activeDays, setActiveDays] = useState(30);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const trpc = useTRPC();
  const { data: overview, isLoading: loadingOverview } = useQuery(
    trpc.stats.getOverview.queryOptions(),
  );
  const { data: activeUsers } = useQuery(
    trpc.stats.getActiveUsers.queryOptions(),
  );
  const { data: hourlyVisits } = useQuery(
    trpc.stats.getHourlyVisits.queryOptions({
      days: activeDays,
    }),
  );
  const { data: deviceDist } = useQuery(
    trpc.stats.getDeviceDistribution.queryOptions(),
  );
  const { data: osDist } = useQuery(
    trpc.stats.getOsDistribution.queryOptions(),
  );
  const { data: topPages } = useQuery(trpc.stats.getTopPages.queryOptions());
  const { data: browserDist } = useQuery(
    trpc.stats.getBrowserDistribution.queryOptions(),
  );
  const { data: pushStats } = useQuery(trpc.stats.getPushStats.queryOptions());

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries();
    } finally {
      setIsRefreshing(false);
    }
  }, [queryClient]);

  const hourlyData = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      count: hourlyVisits?.find((h) => h.hour === i)?.count ?? 0,
    }));
  }, [hourlyVisits]);

  const deviceTotal = useMemo(
    () => deviceDist?.reduce((a, d) => a + d.count, 0) ?? 0,
    [deviceDist],
  );
  const browserTotal = useMemo(
    () => browserDist?.reduce((a, b) => a + b.count, 0) ?? 0,
    [browserDist],
  );
  const osTotal = useMemo(
    () => osDist?.reduce((a, o) => a + o.count, 0) ?? 0,
    [osDist],
  );
  const maxPageCount = useMemo(() => topPages?.[0]?.count ?? 1, [topPages]);

  if (loadingOverview) {
    return <StatsLoadingSkeleton />;
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-10"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">Analytics</p>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-secondary px-4 text-xs font-semibold text-secondary-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />
          Aggiorna
        </button>
      </div>

      <StatsKpiGrids overview={overview} activeUsers={activeUsers} />

      <VisitsTrendChart
        activeDays={activeDays}
        setActiveDays={setActiveDays}
        axisColor={axisColor}
        gridColor={gridColor}
        primaryStroke={primaryStroke}
      />

      <HourlyDeviceCharts
        activeDays={activeDays}
        hourlyData={hourlyData}
        axisColor={axisColor}
        gridColor={gridColor}
        primaryStroke={primaryStroke}
        deviceDist={deviceDist}
        deviceTotal={deviceTotal}
      />

      <PagesBrowserCharts
        topPages={topPages}
        maxPageCount={maxPageCount}
        browserDist={browserDist}
        browserTotal={browserTotal}
        axisColor={axisColor}
      />

      <OsPushCharts
        osDist={osDist}
        osTotal={osTotal}
        axisColor={axisColor}
        pushStats={pushStats}
      />
    </m.div>
  );
}
