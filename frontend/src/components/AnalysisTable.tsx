import type { MetricRow } from '../lib/analytics.ts';

interface Props {
  metrics: MetricRow[];
}

function chunk<T>(arr: T[], n: number): T[][] {
  const size = Math.ceil(arr.length / n);
  return Array.from({ length: n }, (_, i) => arr.slice(i * size, i * size + size));
}

export function AnalysisTable({ metrics }: Props) {
  const columns = chunk(metrics, 3);

  return (
    <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {columns.map((col, c) => (
        <dl key={c} className="space-y-1">
          {col.map((m) => (
            <div key={m.label} className="flex items-center justify-between border-b border-border/50 py-1.5">
              <dt className="text-sm text-muted-foreground">{m.label}</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">{m.value}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}
