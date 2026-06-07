import type { Duration, TestStats } from '../types.ts';

// Compteurs accumulés par le moteur de frappe pendant le test.
export interface Counters {
  correctWords: number;
  wrongWords: number;
  keystrokes: number; // frappes totales (caractères tapés + espaces de validation)
}

// Calcule les statistiques finales à partir des compteurs.
// Formules alignées sur 10fastfingers, généralisées à une durée quelconque :
//   MPM  = mots corrects ramenés à la minute
//   FPM  = frappes ramenées à la minute
//   précision = mots corrects / mots tapés  (en %)
export function computeStats(counters: Counters, durationSec: Duration): TestStats {
  const minutes = durationSec / 60;
  const { correctWords, wrongWords, keystrokes } = counters;
  const totalWords = correctWords + wrongWords;

  const wpm = round1(correctWords / minutes);
  const cpm = round1(keystrokes / minutes);
  const accuracy = totalWords === 0 ? 0 : round1((correctWords / totalWords) * 100);

  return {
    wpm,
    cpm,
    keystrokes,
    correctWords,
    wrongWords,
    accuracy,
    durationSec,
  };
}

// MPM « en direct » pendant le test (sur le temps réellement écoulé).
export function liveWpm(correctWords: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.round(correctWords / (elapsedMs / 60000));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
