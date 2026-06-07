import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { TestStats } from '../types.ts';
import type { Settings } from '../hooks/useSettings.ts';
import { useTypingEngine } from '../hooks/useTypingEngine.ts';
import { loadCorpus } from '../data/words.fr.ts';
import { useCountdown } from '../hooks/useCountdown.ts';
import { computeStats } from '../lib/stats.ts';
import { computeAnalytics } from '../lib/analytics.ts';
import { playCorrectFeedback, playError, playFinish, playWrongFeedback, resetCombo } from '../lib/sound.ts';
import { WordsPanel } from './WordsPanel.tsx';
import { TypingInput } from './TypingInput.tsx';
import { Timer } from './Timer.tsx';
import { ModeTabs } from './ModeTabs.tsx';
import { SettingsToolbar } from './SettingsToolbar.tsx';
import { ResultsTabs } from './ResultsTabs.tsx';

interface Props {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  onFinish: (stats: TestStats) => void;
}

export function TypingTest({ settings, update, onFinish }: Props) {
  const { duration, stripAccents, mode, fontSize, lines } = settings;
  const { state, change, commit, finish, setStripAccents, reset } = useTypingEngine(stripAccents, mode);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const reportedRef = useRef(false);
  const prevWrong = useRef(0);
  const prevCorrect = useRef(0);
  const skipModeReset = useRef(true);
  const resetRef = useRef(reset);
  resetRef.current = reset;
  const phaseRef = useRef(state.phase);
  phaseRef.current = state.phase;

  // Charge le corpus français de référence (/fr.json) une seule fois, puis
  // reconstruit le test avec ces mots — sauf si la saisie a déjà commencé,
  // pour ne pas interrompre l'utilisateur. Le repli local reste actif en cas
  // d'échec du chargement.
  useEffect(() => {
    let cancelled = false;
    void loadCorpus().then(() => {
      if (!cancelled && phaseRef.current === 'idle') resetRef.current();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const { secondsLeft } = useCountdown(duration, state.phase, finish);

  const finished = state.phase === 'finished';
  const running = state.phase === 'running';

  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  // Focus à l'ouverture et après chaque remise à zéro (phase → idle).
  useEffect(() => {
    if (state.phase === 'idle') focusInput();
  }, [state.phase, focusInput]);

  // Rapporte le résultat exactement une fois en fin de test.
  useEffect(() => {
    if (state.phase === 'finished' && !reportedRef.current) {
      reportedRef.current = true;
      onFinish(
        computeStats(
          {
            correctWords: state.correctWords,
            wrongWords: state.wrongWords,
            keystrokes: state.keystrokes,
          },
          duration,
        ),
      );
    } else if (state.phase === 'idle') {
      reportedRef.current = false;
    }
  }, [state.phase, state.correctWords, state.wrongWords, state.keystrokes, duration, onFinish]);

  // Mot erroné : feedback 10fastfingers si activé, sinon son synthétisé.
  useEffect(() => {
    if (state.wrongWords > prevWrong.current) {
      if (settings.feedback) playWrongFeedback();
      else playError();
    }
    prevWrong.current = state.wrongWords;
  }, [state.wrongWords, settings.feedback]);

  // Mot correct : son de feedback 10fastfingers (combo croissant) si activé.
  useEffect(() => {
    if (state.correctWords > prevCorrect.current) playCorrectFeedback();
    prevCorrect.current = state.correctWords;
  }, [state.correctWords]);

  // Réinitialise le combo de feedback au début d'un nouveau test.
  useEffect(() => {
    if (state.phase === 'idle') resetCombo();
  }, [state.phase]);

  // Son de fin de test.
  useEffect(() => {
    if (state.phase === 'finished') playFinish();
  }, [state.phase]);

  // L'option « accents » s'applique sans remélanger les mots du test en cours.
  useEffect(() => {
    setStripAccents(stripAccents);
  }, [stripAccents, setStripAccents]);

  // Changer de niveau (Normal/Avancé) charge un nouveau corpus → nouveau test.
  useEffect(() => {
    if (skipModeReset.current) {
      skipModeReset.current = false;
      return;
    }
    resetRef.current();
  }, [mode]);

  const handleRestart = useCallback(() => {
    reset();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [reset]);

  // Tab recommence le test (limité à la zone de test, sans piéger la page).
  const handlePanelKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        handleRestart();
      }
    },
    [handleRestart],
  );

  return (
    <section className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-md sm:p-5">
      {/* Barre de contrôles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled
          title="Langue : français uniquement"
          className="inline-flex cursor-default items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          Français
        </button>

        <div className="flex items-center gap-4 sm:gap-5">
          <ModeTabs mode={mode} onChange={(m) => update({ mode: m })} disabled={running} />
          <Timer secondsLeft={secondsLeft} />
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Recommencer le test"
            title="Recommencer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted/40 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 2v6h6" />
              <path d="M3 13a9 9 0 1 0 3-7.7L3 8" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            aria-label="Réglages"
            aria-expanded={settingsOpen}
            title="Réglages"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition focus:outline-none focus:ring-2 focus:ring-ring ${
              settingsOpen ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 8 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H2a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 3.6 8a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H8a1.65 1.65 0 0 0 1-1.51V2a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V8a1.65 1.65 0 0 0 1.51 1H22a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="mt-2 h-px w-full bg-gradient-to-r from-primary/40 via-border to-transparent" />

      {settingsOpen && <SettingsToolbar settings={settings} update={update} lockTestConfig={running} />}

      {/* Zone de test ou résultats */}
      {finished ? (
        <div className="mt-4">
          <ResultsTabs
            analytics={computeAnalytics(
              state.records,
              state.corrections,
              state.correctionTimes,
              duration,
            )}
            modeLabel={mode === 'avance' ? 'Avancé' : 'Normal'}
            onRestart={handleRestart}
          />
        </div>
      ) : (
        <>
          <div className="relative mt-4" onKeyDown={handlePanelKeyDown}>
            <WordsPanel
              words={state.words}
              statuses={state.statuses}
              records={state.records}
              currentIndex={state.currentIndex}
              typed={state.typed}
              stripAccents={stripAccents}
              blurred={!focused}
              lines={lines}
              fontSize={fontSize}
            />
            <TypingInput
              inputRef={inputRef}
              value={state.typed}
              disabled={finished}
              onChange={change}
              onCommit={commit}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
            {!focused && (
              <div
                className="absolute inset-0 z-20 flex items-center justify-center"
                onMouseDown={(e) => {
                  e.preventDefault();
                  focusInput();
                }}
              >
                <span className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground shadow">
                  cliquez ici pour continuer (ou appuyez sur TAB)
                </span>
              </div>
            )}
          </div>

          <p className="mt-3 text-center text-xs text-muted-foreground">
            <kbd className="rounded border border-border bg-background px-1.5 py-0.5">Espace</kbd> pour valider chaque mot ·{' '}
            <kbd className="rounded border border-border bg-background px-1.5 py-0.5">Tab</kbd> pour recommencer
          </p>
        </>
      )}
    </section>
  );
}
