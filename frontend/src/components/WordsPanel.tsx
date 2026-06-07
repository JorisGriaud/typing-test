import { useLayoutEffect, useRef, useState } from 'react';
import type { FontSize, WordRecord, WordStatus } from '../types.ts';
import { Word, WrongWord, CurrentWord } from './Word.tsx';

// Taille de police → taille de texte (rem) et hauteur de ligne (rem).
const FONT: Record<FontSize, { size: number; line: number }> = {
  xs: { size: 1.0, line: 1.8 },
  sm: { size: 1.25, line: 2.1 },
  md: { size: 1.6, line: 2.45 },
  lg: { size: 2.0, line: 2.9 },
  xl: { size: 2.5, line: 3.5 },
};

interface Props {
  words: string[];
  statuses: WordStatus[];
  records: WordRecord[];
  currentIndex: number;
  typed: string;
  stripAccents: boolean;
  blurred: boolean;
  lines: number;
  fontSize: FontSize;
}

export function WordsPanel({
  words,
  statuses,
  records,
  currentIndex,
  typed,
  stripAccents,
  blurred,
  lines,
  fontSize,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState(0);

  const f = FONT[fontSize];

  // La ligne du mot courant est toujours ramenée en haut : on translate le
  // contenu vers le haut de la hauteur (offsetTop) de cette ligne. Quand le mot
  // courant passe à la ligne suivante, tout défile d'une ligne vers le haut.
  useLayoutEffect(() => {
    const measure = () => {
      const el = currentRef.current;
      if (el) setOffset(el.offsetTop);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, [currentIndex, fontSize, lines, words]);

  return (
    <div
      ref={viewportRef}
      className={`overflow-hidden transition ${blurred ? 'blur-[3px] opacity-60' : ''}`}
      style={{ height: `${lines * f.line}rem` }}
      aria-hidden="true"
    >
      <div
        className="relative flex flex-wrap content-start items-baseline transition-transform duration-150 ease-out"
        style={{
          fontSize: `${f.size}rem`,
          lineHeight: `${f.line}rem`,
          transform: `translateY(-${offset}px)`,
        }}
      >
        {words.map((w, i) => {
          let inner;
          if (i === currentIndex) {
            inner = <CurrentWord target={w} typed={typed} stripAccents={stripAccents} />;
          } else if (statuses[i] === 'wrong') {
            inner = <WrongWord target={w} typed={records[i]?.typed ?? ''} stripAccents={stripAccents} />;
          } else {
            inner = <Word text={w} done={statuses[i] === 'correct'} />;
          }
          return (
            <span key={i} ref={i === currentIndex ? currentRef : undefined} className="mx-1 font-mono">
              {inner}
            </span>
          );
        })}
      </div>
    </div>
  );
}
