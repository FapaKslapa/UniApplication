type RankedListProps = {
  items: { label: string; count: number; detail?: string }[];
};

export function RankedList({ items }: RankedListProps) {
  const max = Math.max(1, ...items.map((item) => item.count));

  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={item.label}>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold text-muted-foreground/60 w-4 shrink-0">
              {i + 1}
            </span>
            <span className="text-xs text-muted-foreground flex-1 truncate min-w-0">
              {item.label}
            </span>
            {item.detail && (
              <span className="text-[11px] text-muted-foreground shrink-0">
                {item.detail}
              </span>
            )}
            <span className="text-xs font-bold shrink-0">{item.count}</span>
          </div>
          <div className="h-1 rounded-full bg-muted ml-6">
            <div
              className="h-full rounded-full bg-chart-1/60"
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
