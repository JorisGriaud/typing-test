import type { Duration, WordRecord } from '../types.ts';

export interface ChartPoint {
  sec: number;
  wpm: number;
  label?: string; // mot associé (pour les points d'erreur)
}

export interface HeatWord {
  text: string;
  typed: string;
  wpm: number;
  mspc: number; // millisecondes par caractère
  correct: boolean;
  durMs: number; // temps passé sur le mot
  ks: number; // frappes (caractères + espace)
  erases: number[]; // positions effacées
}

export interface MetricRow {
  label: string;
  value: string;
}

export interface Analytics {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  durationSec: number;
  chart: ChartPoint[];
  errorPoints: ChartPoint[];
  modPoints: ChartPoint[];
  yMax: number;
  xMax: number;
  heat: HeatWord[];
  metrics: MetricRow[];
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

// Interpole le MPM de la courbe à un instant donné (pour situer les corrections).
function interpolate(chart: ChartPoint[], sec: number): number {
  if (chart.length === 0) return 0;
  if (sec <= chart[0].sec) return chart[0].wpm;
  if (sec >= chart[chart.length - 1].sec) return chart[chart.length - 1].wpm;
  for (let i = 1; i < chart.length; i++) {
    if (sec <= chart[i].sec) {
      const a = chart[i - 1];
      const b = chart[i];
      const t = (sec - a.sec) / (b.sec - a.sec || 1);
      return Math.round(a.wpm + (b.wpm - a.wpm) * t);
    }
  }
  return chart[chart.length - 1].wpm;
}

export function computeAnalytics(
  records: WordRecord[],
  corrections: number,
  correctionTimes: number[],
  durationSec: Duration,
): Analytics {
  const minutes = durationSec / 60;
  const totalWords = records.length;
  const correctWords = records.filter((r) => r.correct).length;
  const wrongWords = totalWords - correctWords;

  let correctChars = 0;
  let typedChars = 0;
  let badChars = 0;
  let wrongKeystrokes = 0;
  let correctKeystrokes = 0;
  for (const r of records) {
    typedChars += r.typed.length;
    if (r.correct) {
      correctChars += r.target.length;
      correctKeystrokes += r.target.length + 1;
    } else {
      wrongKeystrokes += r.typed.length + 1;
      const len = Math.max(r.typed.length, r.target.length);
      for (let i = 0; i < len; i++) if (r.typed[i] !== r.target[i]) badChars++;
    }
  }
  const keystrokes = records.reduce((a, r) => a + r.typed.length + 1, 0);
  const totalKeys = keystrokes + corrections;

  const wpm = round1(correctWords / minutes);
  const rawWpm = round1(typedChars / 5 / minutes);
  const accuracy = totalWords === 0 ? 0 : round1((correctWords / totalWords) * 100);

  // Courbe MPM instantanée + points d'erreur + données de chaleur.
  const chart: ChartPoint[] = [];
  const errorPoints: ChartPoint[] = [];
  const heat: HeatWord[] = [];
  const wpmValues: number[] = [];
  for (const r of records) {
    const sec = r.atMs / 1000;
    const wWpm = Math.min(300, Math.round(60000 / r.durMs)); // 1 mot / durée
    const mspc = Math.round(r.durMs / Math.max(1, r.typed.length));
    chart.push({ sec, wpm: wWpm });
    wpmValues.push(wWpm);
    if (!r.correct) errorPoints.push({ sec, wpm: wWpm, label: r.target });
    heat.push({
      text: r.target,
      typed: r.typed,
      wpm: wWpm,
      mspc,
      correct: r.correct,
      durMs: Math.round(r.durMs),
      ks: r.typed.length + 1,
      erases: r.erases,
    });
  }

  const modPoints: ChartPoint[] = correctionTimes.map((t) => {
    const sec = t / 1000;
    return { sec, wpm: interpolate(chart, sec) };
  });

  const maxWpm = wpmValues.length ? Math.max(...wpmValues) : 0;
  const yMax = Math.max(120, Math.ceil(maxWpm / 20) * 20);

  // Régularité : 100 - coefficient de variation des MPM par mot.
  let regularity = 0;
  if (wpmValues.length > 1) {
    const mean = wpmValues.reduce((a, b) => a + b, 0) / wpmValues.length;
    const variance = wpmValues.reduce((a, v) => a + (v - mean) ** 2, 0) / wpmValues.length;
    const cv = mean > 0 ? Math.sqrt(variance) / mean : 1;
    regularity = Math.max(0, Math.round((1 - cv) * 100));
  }

  const metrics: MetricRow[] = [
    { label: 'Mots corrects', value: String(correctWords) },
    { label: 'Mots en erreur', value: String(wrongWords) },
    { label: 'Caractères corrects', value: String(correctChars) },
    { label: 'Mauvais caractères', value: String(badChars) },
    { label: 'Frappes correctes', value: String(correctKeystrokes) },
    { label: 'Mauvaises frappes', value: String(wrongKeystrokes) },
    { label: 'Espaces', value: String(totalWords) },
    { label: 'Corrections', value: String(corrections) },
    { label: 'Clés totales', value: String(totalKeys) },
    { label: 'MPM (net)', value: String(wpm) },
    { label: 'MPM brut', value: String(rawWpm) },
    { label: 'FPM (net)', value: String(round1(correctChars / minutes)) },
    { label: 'FPM brut', value: String(round1(typedChars / minutes)) },
    { label: 'Frappes / min', value: String(round1(keystrokes / minutes)) },
    { label: 'Durée (s)', value: String(durationSec) },
    { label: 'Régularité', value: `${regularity} %` },
  ];

  return {
    wpm,
    rawWpm,
    accuracy,
    durationSec,
    chart,
    errorPoints,
    modPoints,
    yMax,
    xMax: durationSec,
    heat,
    metrics,
  };
}
