import { memo } from 'react';
import { wordsEqual } from '../lib/normalize.ts';

// Mot a venir (couleur normale) ou deja valide (estompe pour montrer qu'il est fait).
export const Word = memo(function Word({ text, done }: { text: string; done: boolean }) {
  return <span className={done ? 'text-foreground/40' : 'text-foreground'}>{text}</span>;
});

interface DetailProps {
  target: string;
  typed: string;
  stripAccents: boolean;
}

// Mot valide mais faux : caracteres errones surlignes + soulignement rouge.
export function WrongWord({ target, typed, stripAccents }: DetailProps) {
  const len = Math.max(target.length, typed.length);
  const nodes = [];
  for (let i = 0; i < len; i++) {
    const tch = target[i];
    const uch = typed[i];
    let cls = 'text-foreground/40'; // estompe : mot deja fait
    let ch = tch ?? uch ?? '';
    if (uch === undefined) {
      cls = 'text-destructive/60'; // caractere manquant
    } else if (tch === undefined) {
      cls = 'rounded-sm bg-destructive/30 text-destructive'; // caractere en trop
      ch = uch;
    } else if (!wordsEqual(uch, tch, stripAccents)) {
      cls = 'rounded-sm bg-destructive/30 text-destructive';
    }
    nodes.push(
      <span key={i} className={cls}>
        {ch}
      </span>,
    );
  }
  return (
    <span className="underline decoration-destructive decoration-2 underline-offset-4">{nodes}</span>
  );
}

// Mot en cours : seuls les caracteres deja passes changent de couleur (la
// partie restante garde la couleur normale du mot) ; le caractere suivant a
// taper est surligne en jaune pour etre bien visible.
export function CurrentWord({ target, typed, stripAccents }: DetailProps) {
  const len = Math.max(target.length, typed.length);
  const nodes = [];
  for (let i = 0; i < len; i++) {
    const tch = target[i];
    const uch = typed[i];
    const isTyped = i < typed.length;
    const isNext = i === typed.length;

    // Le reste du mot garde la couleur normale ; seuls les caracteres deja
    // passes changent de couleur. Le caractere suivant est surligne en jaune.
    let cls = 'text-foreground'; // pas encore atteint : couleur normale du mot
    if (isTyped) {
      const ok = tch !== undefined && wordsEqual(uch as string, tch, stripAccents);
      // Surlignage translucide (facon 10fastfingers) ; vert quand c'est bon.
      cls = ok ? 'bg-accent/15 text-accent' : 'bg-destructive/20 text-destructive';
    }
    if (isNext) cls = 'bg-[#fde047]/50 text-foreground'; // caractere suivant (jaune translucide)

    if (i === 0) cls += ' rounded-l-sm';
    if (isNext) cls += ' rounded-r-sm';

    nodes.push(
      <span key={i} className={cls}>
        {tch ?? uch}
      </span>,
    );
  }
  if (typed.length >= len) {
    nodes.push(
      <span key="end" className="rounded-r-sm bg-[#fde047]/50 text-foreground">
        {' '}
      </span>,
    );
  }
  return <span>{nodes}</span>;
}
