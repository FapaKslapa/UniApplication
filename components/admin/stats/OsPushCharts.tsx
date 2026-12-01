"use client";

import { Bell } from "lucide-react";
import { CategoryBarChart } from "@/components/admin/stats/CategoryBarChart";
import { OS_COLORS } from "@/components/admin/stats/chartConstants";
import { RankedList } from "@/components/admin/stats/RankedList";
import { ChartCard } from "@/components/admin/stats/StatsPrimitives";
import type { RouterOutputs } from "@/lib/api";

type OsDist = RouterOutputs["stats"]["getOsDistribution"] | undefined;
type PushStats = RouterOutputs["stats"]["getPushStats"] | undefined;

interface OsPushChartsProps {
  osDist: OsDist;
  osTotal: number;
  axisColor: string;
  pushStats: PushStats;
}

export function OsPushCharts({
  osDist,
  osTotal,
  axisColor,
  pushStats,
}: OsPushChartsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
      <ChartCard title="Sistema Operativo">
        <CategoryBarChart
          data={(osDist ?? []).map(({ os, count }) => ({ name: os, count }))}
          colors={OS_COLORS}
          axisColor={axisColor}
          height={220}
          labelWidth={62}
          total={osTotal}
        />
      </ChartCard>

      <ChartCard title="Push Notifications">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex items-center gap-3 rounded-xl bg-muted px-4 py-4 flex-1">
            <Bell className="w-5 h-5 text-brand shrink-0" />
            <div>
              <p className="text-2xl font-extrabold tracking-tighter text-foreground">
                {(pushStats?.total ?? 0).toLocaleString("it-IT")}
              </p>
              <p className="text-xs text-muted-foreground">Iscrizioni attive</p>
            </div>
          </div>
        </div>

        {(pushStats?.topCourses ?? []).length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground">
              Top corsi iscritti
            </p>
            <RankedList
              items={(pushStats?.topCourses ?? [])
                .slice(0, 5)
                .map((c) => ({ label: c.linkId, count: c.count }))}
            />
          </div>
        )}
      </ChartCard>
    </div>
  );
}
