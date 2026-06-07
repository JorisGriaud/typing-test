// Types partagés de l'application.

export type WordStatus = 'pending' | 'current' | 'correct' | 'wrong';

export type Phase = 'idle' | 'running' | 'finished';

// Niveau du test : Normal (mots courants) ou Avancé (mots plus longs/rares).
export type Mode = 'normal' | 'avance';

// Taille de police de la zone de mots.
export type FontSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Trace d'un mot validé (pour les statistiques détaillées et les graphiques).
export interface WordRecord {
  target: string;
  typed: string;
  correct: boolean;
  atMs: number; // temps écoulé depuis le début, à la validation
  durMs: number; // temps passé sur ce mot
  erases: number[]; // positions (index de caractère) où une suppression a eu lieu
}

// Durées de test proposées (en secondes).
export const DURATIONS = [15, 30, 60, 120] as const;
export type Duration = (typeof DURATIONS)[number];

// Statistiques calculées à la fin d'un test.
export interface TestStats {
  wpm: number; // mots corrects par minute (MPM)
  cpm: number; // frappes par minute (FPM)
  keystrokes: number; // frappes totales (avec espaces)
  correctWords: number;
  wrongWords: number;
  accuracy: number; // 0–100
  durationSec: Duration;
}

// Résultat tel que renvoyé/stocké par l'API.
export interface TestResult extends TestStats {
  id: string;
  pseudo: string;
  date: number; // epoch ms
}

// Payload envoyé lors de l'enregistrement d'un résultat.
export interface ResultPayload extends TestStats {
  pseudo: string;
}

// « Tests effectués » : activité par pseudo.
export interface ActivityEntry {
  pseudo: string;
  count: number;
  last: number;
}

export interface ActivityResponse {
  total: number;
  entries: ActivityEntry[];
}
