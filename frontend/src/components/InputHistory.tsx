import type { HeatWord } from '../lib/analytics.ts';
import { WordList } from './WordList.tsx';

interface Props {
  heat: HeatWord[];
}

// Historique des entrées : les mots tels que tapés, fautes soulignées en rouge.
// Au survol : mêmes détails que les cartes thermiques + la valeur attendue.
export function InputHistory({ heat }: Props) {
  return (
    <WordList
      heat={heat}
      emptyText="Aucune entrée."
      showExpected
      wordClass={(h) =>
        h.correct
          ? 'text-foreground'
          : 'text-destructive underline decoration-destructive decoration-2 underline-offset-4'
      }
    />
  );
}
