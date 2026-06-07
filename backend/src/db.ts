import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// Chemin de la base : configurable via DB_PATH (volume Docker en production).
const DB_PATH = process.env.DB_PATH ?? './data/typing.db';

// S'assure que le dossier parent existe (ex. /data dans le conteneur).
mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// Schéma : une ligne par test terminé.
db.exec(`
  CREATE TABLE IF NOT EXISTS results (
    id            TEXT    PRIMARY KEY,
    pseudo        TEXT    NOT NULL,
    date          INTEGER NOT NULL,
    duration_sec  INTEGER NOT NULL,
    wpm           REAL    NOT NULL,
    cpm           REAL    NOT NULL,
    keystrokes    INTEGER NOT NULL,
    correct_words INTEGER NOT NULL,
    wrong_words   INTEGER NOT NULL,
    accuracy      REAL    NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_results_pseudo_date ON results (pseudo, date DESC);
  CREATE INDEX IF NOT EXISTS idx_results_duration_wpm ON results (duration_sec, wpm DESC);
`);

// Représentation d'une ligne telle que stockée (colonnes snake_case).
export interface ResultRow {
  id: string;
  pseudo: string;
  date: number;
  duration_sec: number;
  wpm: number;
  cpm: number;
  keystrokes: number;
  correct_words: number;
  wrong_words: number;
  accuracy: number;
}

// Représentation renvoyée par l'API (camelCase), consommée par le frontend.
export interface ResultDto {
  id: string;
  pseudo: string;
  date: number;
  durationSec: number;
  wpm: number;
  cpm: number;
  keystrokes: number;
  correctWords: number;
  wrongWords: number;
  accuracy: number;
}

export function rowToDto(r: ResultRow): ResultDto {
  return {
    id: r.id,
    pseudo: r.pseudo,
    date: r.date,
    durationSec: r.duration_sec,
    wpm: r.wpm,
    cpm: r.cpm,
    keystrokes: r.keystrokes,
    correctWords: r.correct_words,
    wrongWords: r.wrong_words,
    accuracy: r.accuracy,
  };
}
