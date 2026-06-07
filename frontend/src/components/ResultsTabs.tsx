import { useState, type ReactNode } from 'react';
import type { Analytics } from '../lib/analytics.ts';
import { formatNumber, formatPercent } from '../lib/format.ts';
import { WpmChart } from './WpmChart.tsx';
import { WordsHeatmap } from './WordsHeatmap.tsx';
import { AnalysisTable } from './AnalysisTable.tsx';
import { InputHistory } from './InputHistory.tsx';

type View = 'none' | 'history' | 'speed' | 'wpm' | 'analysis';

interface Props {
  analytics: Analytics;
  modeLabel: string;
  onRestart: () => void;
}

const TABS: Array<{ id: Exclude<View, 'none'>; title: string; icon: ReactNode }> = [
  {
    id: 'history',
    title: "Afficher l'historique des entrées",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v5h5" />
        <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" />
        <path d="M12 7v5l4 2" />
      </svg>
    ),
  },
  {
    id: 'speed',
    title: 'Afficher la carte thermique du rythme',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 14l4-4" />
        <path d="M5.5 19a9 9 0 1 1 13 0" />
      </svg>
    ),
  },
  {
    id: 'wpm',
    title: 'Afficher la carte thermique MPM',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C8 6 6 9 6 13a6 6 0 0 0 12 0c0-1.5-.5-3-1.5-4.5C16 11 14.5 11 14 9c-.5-2 .5-4-2-7z" />
      </svg>
    ),
  },
  {
    id: 'analysis',
    title: 'Afficher le résultat avancé',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <path d="M9 7h7M9 11h5" />
      </svg>
    ),
  },
];

export function ResultsTabs({ analytics, modeLabel, onRestart }: Props) {
  const [view, setView] = useState<View>('none');
  const [shared, setShared] = useState(false);

  const toggle = (id: Exclude<View, 'none'>) => setView((v) => (v === id ? 'none' : id));

  const handleShare = async () => {
    const text = `J'ai tapé ${formatNumber(analytics.wpm)} MPM avec ${formatPercent(
      analytics.accuracy,
    )} de précision sur FrappeFR (test ${analytics.durationSec}s). À toi de jouer !`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'FrappeFR', text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {
      /* partage annulé */
    }
  };

  return (
    <div>
      {/* Barre d'onglets */}
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => toggle(t.id)}
              aria-pressed={view === t.id}
              title={t.title}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                view === t.id ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.icon}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onRestart}
          aria-label="Recommencer"
          title="Recommencer"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted/40 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 2v6h6" />
            <path d="M3 13a9 9 0 1 0 3-7.7L3 8" />
          </svg>
        </button>
      </div>

      {/* Vue additionnelle (au-dessus du graphique) */}
      {view !== 'none' && (
        <div className="mt-6 min-h-[120px]">
          {view === 'history' && <InputHistory heat={analytics.heat} />}
          {view === 'speed' && <WordsHeatmap heat={analytics.heat} metric="speed" />}
          {view === 'wpm' && <WordsHeatmap heat={analytics.heat} metric="wpm" />}
          {view === 'analysis' && <AnalysisTable metrics={analytics.metrics} />}
        </div>
      )}

      {/* En-tête de résultats */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex gap-10">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Mots par minute</div>
            <div className="text-5xl font-bold tabular-nums text-primary">
              {formatNumber(analytics.wpm)} <span className="text-2xl font-semibold text-muted-foreground">MPM</span>
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Précision</div>
            <div className="text-5xl font-bold tabular-nums text-primary">{formatPercent(analytics.accuracy)}</div>
          </div>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          Test de dactylographie · Temps {analytics.durationSec} · {modeLabel}
        </div>
      </div>

      {/* Graphique (toujours visible) */}
      <div className="mt-6">
        <WpmChart
          chart={analytics.chart}
          errorPoints={analytics.errorPoints}
          modPoints={analytics.modPoints}
          yMax={analytics.yMax}
          xMax={analytics.xMax}
        />
      </div>

      {/* Pied : marque centrée + partage */}
      <div className="mt-6 flex flex-col items-center gap-3 border-t border-border pt-5">
        <span className="text-sm font-semibold text-muted-foreground">
          Frappe<span className="text-primary">FR</span>
        </span>
        <button
          type="button"
          onClick={handleShare}
          className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {shared ? 'Copié !' : 'Partager'}
        </button>
      </div>
    </div>
  );
}
