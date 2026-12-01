"use client";

import { CategoryBarChart } from "@/components/admin/stats/CategoryBarChart";
import { BROWSER_COLORS } from "@/components/admin/stats/chartConstants";
import { RankedList } from "@/components/admin/stats/RankedList";
import { ChartCard } from "@/components/admin/stats/StatsPrimitives";
import type { RouterOutputs } from "@/lib/api";

type TopPages = RouterOutputs["stats"]["getTopPages"] | undefined;
type BrowserDist = RouterOutputs["stats"]["getBrowserDistribution"] | undefined;

interface PagesBrowserChartsProps {
  topPages: TopPages;
  browserDist: BrowserDist;
  browserTotal: number;
  axisColor: string;
}

export function PagesBrowserCharts({
  topPages,
  browserDist,
  browserTotal,
  axisColor,
}: PagesBrowserChartsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
      <ChartCard title="Pagine Top">
        <RankedList
          items={(topPages ?? []).map((page) => ({
            label: page.path,
            count: page.count,
            detail: `${page.unique} unici`,
          }))}
        />
      </ChartCard>

      <ChartCard title="Browser">
        <CategoryBarChart
          data={(browserDist ?? []).map(({ browser, count }) => ({
            name: browser,
            count,
          }))}
          colors={BROWSER_COLORS}
          axisColor={axisColor}
          height={240}
          labelWidth={100}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4">
          {(browserDist ?? []).map((b, i) => (
            <div key={b.browser} className="flex items-center gap-2 min-w-0">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  background: BROWSER_COLORS[i % BROWSER_COLORS.length],
                }}
              />
              <span className="text-[11px] text-muted-foreground truncate flex-1 min-w-0">
                {b.browser}
              </span>
              <span className="text-[11px] text-muted-foreground shrink-0">
                {browserTotal > 0
                  ? ((b.count / browserTotal) * 100).toFixed(0)
                  : 0}
                %
              </span>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}
