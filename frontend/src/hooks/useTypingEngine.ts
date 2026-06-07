import { useCallback, useReducer } from 'react';
import type { Mode, Phase, WordRecord, WordStatus } from '../types.ts';
import { wordsFor } from '../data/words.fr.ts';
import { shuffle } from '../lib/shuffle.ts';
import { wordsEqual } from '../lib/normalize.ts';

export interface EngineState {
  words: string[];
  statuses: WordStatus[];
  currentIndex: number;
  typed: string;
  phase: Phase;
  correctWords: number;
  wrongWords: number;
  keystrokes: number;
  corrections: number; // suppressions (retours arrière)
  currentErases: number[]; // positions effacées dans le mot en cours
  startedAt: number | null;
  lastAt: number; // instant de la dernière validation
  records: WordRecord[];
  correctionTimes: number[]; // temps écoulé de chaque suppression
  stripAccents: boolean;
  mode: Mode;
}

export type Action =
  | { type: 'CHANGE'; value: string; at: number }
  | { type: 'COMMIT'; at: number }
  | { type: 'FINISH' }
  | { type: 'SET_STRIP_ACCENTS'; value: boolean }
  | { type: 'RESET'; stripAccents: boolean; mode: Mode };

// Liste de mots fraîchement mélangée pour un nouveau test.
function makeWords(mode: Mode): string[] {
  return shuffle(wordsFor(mode));
}

export function buildInitial(stripAccents: boolean, mode: Mode): EngineState {
  const words = makeWords(mode);
  return {
    words,
    statuses: words.map((_, i) => (i === 0 ? 'current' : 'pending')),
    currentIndex: 0,
    typed: '',
    phase: 'idle',
    correctWords: 0,
    wrongWords: 0,
    keystrokes: 0,
    corrections: 0,
    currentErases: [],
    startedAt: null,
    lastAt: 0,
    records: [],
    correctionTimes: [],
    stripAccents,
    mode,
  };
}

// Démarre le test à la première saisie (l'instant est fourni par l'appelant
// pour garder le réducteur pur).
function startIfIdle(state: EngineState, at: number): EngineState {
  if (state.phase !== 'idle') return state;
  return { ...state, phase: 'running', startedAt: at, lastAt: at };
}

// Valide le mot courant et avance d'un cran.
function commitWord(state: EngineState, at: number): EngineState {
  if (state.typed.trim() === '') return state; // ignore espaces isolés

  const target = state.words[state.currentIndex];
  const ok = wordsEqual(state.typed, target, state.stripAccents);
  const start = state.startedAt ?? at;

  const statuses = state.statuses.slice();
  statuses[state.currentIndex] = ok ? 'correct' : 'wrong';

  let words = state.words;
  const nextIndex = state.currentIndex + 1;
  if (nextIndex >= words.length - 1) {
    words = words.concat(makeWords(state.mode));
  }
  while (statuses.length < words.length) statuses.push('pending');
  if (nextIndex < statuses.length) statuses[nextIndex] = 'current';

  const record: WordRecord = {
    target,
    typed: state.typed,
    correct: ok,
    atMs: at - start,
    durMs: Math.max(1, at - state.lastAt),
    erases: state.currentErases,
  };

  return {
    ...state,
    words,
    statuses,
    currentIndex: nextIndex,
    typed: '',
    lastAt: at,
    currentErases: [],
    records: [...state.records, record],
    correctWords: state.correctWords + (ok ? 1 : 0),
    wrongWords: state.wrongWords + (ok ? 0 : 1),
    keystrokes: state.keystrokes + state.typed.length + 1, // +1 pour l'espace
  };
}

export function reducer(state: EngineState, action: Action): EngineState {
  switch (action.type) {
    case 'CHANGE': {
      if (state.phase === 'finished') return state;
      let started = startIfIdle(state, action.at);
      const value = action.value;

      // Détecte une suppression (correction).
      if (value.length < state.typed.length) {
        started = {
          ...started,
          corrections: started.corrections + (state.typed.length - value.length),
          correctionTimes: [...started.correctionTimes, action.at - (started.startedAt ?? action.at)],
          currentErases: [...started.currentErases, value.length],
        };
      }

      // Cas normal : pas d'espace, on met à jour le tampon.
      if (!value.includes(' ')) {
        return { ...started, typed: value };
      }

      // Filet mobile/IME : des espaces ont été insérés → valider chaque segment.
      const parts = value.split(' ');
      const trailing = parts.pop() ?? '';
      let next = started;
      for (const seg of parts) {
        next = commitWord({ ...next, typed: seg }, action.at);
      }
      return { ...next, typed: trailing };
    }

    case 'COMMIT': {
      if (state.phase === 'finished') return state;
      return commitWord(startIfIdle(state, action.at), action.at);
    }

    case 'FINISH':
      return state.phase === 'running' ? { ...state, phase: 'finished' } : state;

    case 'SET_STRIP_ACCENTS':
      // Met à jour l'option sans remélanger les mots du test en cours.
      return state.stripAccents === action.value ? state : { ...state, stripAccents: action.value };

    case 'RESET':
      return buildInitial(action.stripAccents, action.mode);

    default:
      return state;
  }
}

export function useTypingEngine(stripAccents: boolean, mode: Mode) {
  const [state, dispatch] = useReducer(
    reducer,
    { stripAccents, mode },
    ({ stripAccents: sa, mode: m }) => buildInitial(sa, m),
  );

  const change = useCallback(
    (value: string) => dispatch({ type: 'CHANGE', value, at: performance.now() }),
    [],
  );
  const commit = useCallback(() => dispatch({ type: 'COMMIT', at: performance.now() }), []);
  const finish = useCallback(() => dispatch({ type: 'FINISH' }), []);
  const setStripAccents = useCallback(
    (value: boolean) => dispatch({ type: 'SET_STRIP_ACCENTS', value }),
    [],
  );
  const reset = useCallback(
    () => dispatch({ type: 'RESET', stripAccents, mode }),
    [stripAccents, mode],
  );

  return { state, change, commit, finish, setStripAccents, reset };
}
