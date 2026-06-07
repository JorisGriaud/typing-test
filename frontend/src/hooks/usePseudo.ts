import { useCallback, useState } from 'react';

const KEY = 'tt-pseudo';
const MAX = 30;

// Pseudo mémorisé localement, utilisé pour l'historique et le classement.
export function usePseudo() {
  const [pseudo, setPseudoState] = useState<string>(() => {
    try {
      return localStorage.getItem(KEY) ?? '';
    } catch {
      return '';
    }
  });

  const setPseudo = useCallback((value: string) => {
    const clean = value.trim().slice(0, MAX);
    setPseudoState(clean);
    try {
      localStorage.setItem(KEY, clean);
    } catch {
      /* non bloquant */
    }
  }, []);

  return { pseudo, setPseudo };
}
