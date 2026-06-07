import { useCallback, useEffect, useState } from 'react';
import type { ActivityResponse, Duration, TestResult, TestStats } from './types.ts';
import { usePseudo } from './hooks/usePseudo.ts';
import { useSettings } from './hooks/useSettings.ts';
import {
  clearHistory as apiClearHistory,
  fetchActivity,
  fetchHistory,
  fetchLeaderboard,
  saveResult,
} from './lib/api.ts';
import { NavBar } from './components/NavBar.tsx';
import { TypingTest } from './components/TypingTest.tsx';
import { HistoryPanel } from './components/HistoryPanel.tsx';
import { Leaderboard } from './components/Leaderboard.tsx';
import { ActivityPanel } from './components/ActivityPanel.tsx';

export function App() {
  const { pseudo, setPseudo } = usePseudo();
  const { settings, update } = useSettings();

  const [history, setHistory] = useState<TestResult[]>([]);
  const [leaderboard, setLeaderboard] = useState<TestResult[]>([]);
  const [activity, setActivity] = useState<ActivityResponse>({ total: 0, entries: [] });
  // Le classement a sa propre durée d'affichage (découplée de la durée du test).
  const [lbDuration, setLbDuration] = useState<Duration>(settings.duration);
  const [apiError, setApiError] = useState<string | null>(null);

  const reloadHistory = useCallback(async () => {
    const p = pseudo.trim();
    if (!p) {
      setHistory([]);
      return;
    }
    try {
      setHistory(await fetchHistory(p));
    } catch {
      /* non bloquant */
    }
  }, [pseudo]);

  const reloadLeaderboard = useCallback(async () => {
    try {
      setLeaderboard(await fetchLeaderboard(lbDuration));
    } catch {
      setLeaderboard([]);
    }
  }, [lbDuration]);

  const reloadActivity = useCallback(async () => {
    try {
      setActivity(await fetchActivity());
    } catch {
      /* non bloquant */
    }
  }, []);

  useEffect(() => {
    void reloadHistory();
  }, [reloadHistory]);

  useEffect(() => {
    void reloadLeaderboard();
  }, [reloadLeaderboard]);

  useEffect(() => {
    void reloadActivity();
  }, [reloadActivity]);

  const handleFinish = useCallback(
    async (stats: TestStats) => {
      const total = stats.correctWords + stats.wrongWords;
      const p = pseudo.trim();
      if (!p || total === 0) return; // rien à enregistrer
      try {
        await saveResult({ ...stats, pseudo: p });
        setApiError(null);
        setLbDuration(stats.durationSec); // montre le classement de la durée jouée
        await Promise.all([reloadHistory(), reloadActivity()]);
        await fetchLeaderboard(stats.durationSec).then(setLeaderboard).catch(() => {});
      } catch {
        setApiError("Le résultat n'a pas pu être enregistré (serveur injoignable).");
      }
    },
    [pseudo, reloadHistory, reloadActivity],
  );

  const handleClearHistory = useCallback(async () => {
    const p = pseudo.trim();
    if (!p) return;
    try {
      await apiClearHistory(p);
      await Promise.all([reloadHistory(), reloadLeaderboard(), reloadActivity()]);
    } catch {
      setApiError("Impossible d'effacer l'historique.");
    }
  }, [pseudo, reloadHistory, reloadLeaderboard, reloadActivity]);

  return (
    <div id="top">
      <NavBar pseudo={pseudo} onPseudoChange={setPseudo} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {apiError && (
          <div
            role="alert"
            className="mb-6 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive"
          >
            {apiError}
          </div>
        )}

        {/* Le test occupe le haut de l'écran : le reste est repoussé plus bas
            pour garder le focus sur le texte (comme le site de référence). */}
        <section className="min-h-[70vh]">
          <TypingTest settings={settings} update={update} onFinish={handleFinish} />
        </section>

        <div id="classement" className="mt-12 grid gap-6 sm:grid-cols-2">
          <Leaderboard
            entries={leaderboard}
            duration={lbDuration}
            onDurationChange={setLbDuration}
            currentPseudo={pseudo.trim()}
          />
          <ActivityPanel total={activity.total} entries={activity.entries} currentPseudo={pseudo.trim()} />
        </div>

        <div id="historique" className="mt-8">
          <HistoryPanel pseudo={pseudo} history={history} onClear={handleClearHistory} />
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 text-center text-xs text-muted-foreground">
        Inspiré de 10fastfingers · Réalisé avec React, Tailwind CSS &amp; Fastify
      </footer>
    </div>
  );
}
