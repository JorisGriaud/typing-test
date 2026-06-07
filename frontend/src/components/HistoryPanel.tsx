import { useMemo } from 'react';
import type { TestResult } from '../types.ts';
import { formatDate, formatNumber, formatPercent } from '../lib/format.ts';
import { Sparkline } from './Sparkline.tsx';

interface Props {
  pseudo: string;
  history: TestResult[]; // plus récent d'abord
  onClear: () => void;
}

export function HistoryPanel({ pseudo, history, onClear }: Props) {
  const { best, avg, chartValues } = useMemo(() => {
    if (history.length === 0) return { best: 0, avg: 0, chartValues: [] as number[] };
    const wpms = history.map((r) => r.wpm);
    const best = Math.max(...wpms);
    const avg = wpms.reduce((a, b) => a + b, 0) / wpms.length;
    // Chronologique pour le graphique (history est anti-chronologique).
    const chartValues = history.slice().reverse().map((r) => r.wpm);
    return { best, avg, chartValues };
  }, [history]);

  const handleClear = () => {
    if (history.length === 0) return;
    if (confirm('Effacer tout votre historique ? Cette action est irréversible.')) {
      onClear();
    }
  };

  return (
    <section className="rounded-lg border border-border bg-card text-card-foreground shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">Mon historique</h2>
          {pseudo ? (
            <p className="text-sm text-muted-foreground">
              Pseudo : <span className="font-medium text-foreground">{pseudo}</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Saisissez un pseudo pour suivre votre progression.</p>
          )}
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-md bg-destructive px-3 py-1.5 text-sm font-medium text-destructive-foreground transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-ring"
          >
            Effacer mon historique
          </button>
        )}
      </header>

      {history.length === 0 ? (
        <p className="p-8 text-center text-muted-foreground">
          {pseudo
            ? 'Aucun résultat pour le moment. Faites votre premier test !'
            : 'Choisissez un pseudo puis lancez un test pour commencer.'}
        </p>
      ) : (
        <div className="p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-6 text-sm tabular-nums">
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Meilleur</div>
                <div className="text-xl font-bold text-primary">{formatNumber(best)} MPM</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Moyenne</div>
                <div className="text-xl font-bold text-secondary">{formatNumber(avg)} MPM</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Tests</div>
                <div className="text-xl font-bold text-foreground">{history.length}</div>
              </div>
            </div>
            <Sparkline values={chartValues} />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">Date</th>
                  <th scope="col" className="px-3 py-2 font-medium">Durée</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">MPM</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">FPM</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Corrects</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Erreurs</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Précision</th>
                </tr>
              </thead>
              <tbody>
                {history.map((r) => (
                  <tr key={r.id} className="border-t border-border even:bg-muted/20">
                    <td className="whitespace-nowrap px-3 py-2">{formatDate(r.date)}</td>
                    <td className="px-3 py-2 tabular-nums">{r.durationSec}s</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums text-primary">{formatNumber(r.wpm)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatNumber(r.cpm)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-accent">{r.correctWords}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-destructive">{r.wrongWords}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatPercent(r.accuracy)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
