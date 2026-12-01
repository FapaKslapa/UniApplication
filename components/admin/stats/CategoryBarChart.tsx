import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type CategoryBarChartProps = {
  data: { name: string; count: number }[];
  colors: readonly string[];
  axisColor: string;
  height: number;
  labelWidth: number;
  total?: number;
};

export function CategoryBarChart({
  data,
  colors,
  axisColor,
  height,
  labelWidth,
  total,
}: CategoryBarChartProps) {
  const tick = { fontSize: 11, fill: axisColor };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart layout="vertical" data={data} margin={{ left: 0 }}>
        <YAxis
          type="category"
          dataKey="name"
          interval={0}
          width={labelWidth}
          axisLine={false}
          tickLine={false}
          tick={tick}
        />
        <XAxis
          type="number"
          axisLine={false}
          tickLine={false}
          tick={tick}
          width={24}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const value = Number(payload[0]?.value);
            return (
              <div className="rounded-lg bg-popover p-3 text-popover-foreground elevation-1">
                <p className="text-xs font-bold">{payload[0]?.payload?.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {value.toLocaleString()}
                  {total ? ` · ${((value / total) * 100).toFixed(1)}%` : ""}
                </p>
              </div>
            );
          }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={colors[i % colors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
