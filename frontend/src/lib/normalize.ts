// Comparaison de mots tolérante aux représentations Unicode.
//
// En français, « é » peut arriver encodé U+00E9 (forme composée) OU
// « e » + U+0301 (accent combinant) selon le clavier / l'OS / l'IME.
// Sans normalisation NFC, deux mots visuellement identiques seraient
// jugés différents. NFC est donc indispensable.

// Normalise pour comparaison stricte (forme composée NFC).
export function normalizeStrict(s: string): string {
  return s.normalize('NFC');
}

// Supprime les diacritiques (mode « ignorer les accents »).
export function stripDiacritics(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

// Compare le mot tapé au mot cible.
// stripAccents=false (défaut) → comportement strict, fidèle à 10fastfingers.
export function wordsEqual(typed: string, target: string, stripAccents = false): boolean {
  if (stripAccents) {
    return stripDiacritics(typed).toLocaleLowerCase('fr') ===
      stripDiacritics(target).toLocaleLowerCase('fr');
  }
  return normalizeStrict(typed) === normalizeStrict(target);
}
