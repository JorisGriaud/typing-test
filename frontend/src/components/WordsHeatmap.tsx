import type { HeatWord } from '../lib/analytics.ts';
import { WordList } from './WordList.tsx';

type Metric = 'speed' | 'wpm';

interface Props {
  heat: HeatWord[];
  metric: Metric;
}

// Échelle de couleurs lent → rapide (rose → jaune/vert).
const COLORS = ['#ec4899', '#f43f5e', '#fb923c', '#f59e0b', '#eab308', '#84cc16'];

const LEGEND: Record<Metric, { unit: string; labels: string[] }> = {
  speed: { unit: 'ms/c', labels: ['251+', '200-250', '150-200', '100-150', '50-100', '0-50'] },
  wpm: { unit: 'MPM', labels: ['0-40', '40-60', '60-80', '80-100', '100-120', '121+'] },
};

function bucket(metric: Metric, h: HeatWord): number {
  if (metric === 'speed') {
    const v = h.mspc;
    if (v >= 251) return 0;
    if (v >= 200) return 1;
    if (v >= 150) return 2;
    if (v >= 100) return 3;
    if (v >= 50) return 4;
    return 5;
  }
  const v = h.wpm;
  if (v < 40) return 0;
  if (v < 60) return 1;
  if (v < 80) return 2;
  if (v < 100) return 3;
  if (v <= 120) return 4;
  return 5;
}

export function WordsHeatmap({ heat, metric }: Props) {
  const legend = LEGEND[metric];

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-center gap-3 text-xs">
        {legend.labels.map((label, i) => (
          <span key={label} className="inline-flex items-center gap-1.5 font-medium" style={{ color: COLORS[i] }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
            {label}
          </span>
        ))}
        <span className="text-muted-foreground">{legend.unit}</span>
      </div>

      <WordList
        heat={heat}
        emptyText="Aucun mot saisi."
        showExpected
        wordStyle={(h) => ({ color: COLORS[bucket(metric, h)] })}
        wordClass={(h) => (h.correct ? '' : 'underline decoration-destructive decoration-2 underline-offset-4')}
      />
    </div>
  );
}
