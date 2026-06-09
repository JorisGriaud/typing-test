import { useState, type CSSProperties } from 'react';
import type { HeatWord } from '../lib/analytics.ts';

interface Props {
  heat: HeatWord[];
  wordClass?: (h: HeatWord) => string;
  wordStyle?: (h: HeatWord) => CSSProperties | undefined;
  showExpected?: boolean; // affiche la valeur attendue pour les mots faux
  emptyText: string;
}

interface Hover {
  i: number;
  left: number;
  top: number;
  w: number;
}

function EraserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 21h10" />
      <path d="M5 13l6-6 7 7-5 5H8z" />
      <path d="M11 7l6 6" />
    </svg>
  );
}

// Nuage de mots cliquable avec infobulle de détail (temps, MPM, ms/c, frappes,
// marqueurs de suppression, et valeur attendue pour les fautes).
export function WordList({ heat, wordClass, wordStyle, showExpected = false, emptyText }: Props) {
  const [hover, setHover] = useState<Hover | null>(null);

  const h = hover ? heat[hover.i] : null;
  const erasesSet = h ? new Set(h.erases) : new Set<number>();

  if (heat.length === 0) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-[1.4rem] leading-relaxed">
        {heat.map((hw, i) => (
          <span
            key={i}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              setHover({ i, left: el.offsetLeft, top: el.offsetTop, w: el.offsetWidth });
            }}
            onMouseLeave={() => setHover(null)}
            className={`max-w-full cursor-help break-words ${wordClass?.(hw) ?? ''}`}
            style={wordStyle?.(hw)}
          >
            {hw.typed || hw.text}
          </span>
        ))}
      </div>

      {h && hover && (
        <div
          className="pointer-events-none absolute z-50 w-44 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-lg"
          style={{ left: hover.left + hover.w / 2, top: hover.top, transform: 'translate(-50%, calc(-100% - 10px))' }}
        >
          {/* Mot (gros, couleur principale) avec marqueurs de suppression. */}
          <div className="mb-2 flex items-end font-mono text-xl font-bold text-primary">
            {Array.from(h.text).map((ch, idx) => (
              <span key={idx} className="relative">
                {erasesSet.has(idx) && (
                  <EraserIcon className="absolute -top-3 left-1/2 -translate-x-1/2 text-destructive" />
                )}
                {ch}
              </span>
            ))}
          </div>

          {showExpected && !h.correct && (
            <div className="mb-2 text-xs text-muted-foreground">
              attendu : <span className="font-semibold text-foreground">{h.text}</span>
            </div>
          )}

          <dl className="space-y-1 text-sm tabular-nums">
            <div className="flex items-center justify-between">
              <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                temps
              </dt>
              <dd className="font-semibold">{h.durMs} ms</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">MPM</dt>
              <dd className="font-semibold">{h.wpm}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">ms/c</dt>
              <dd className="font-semibold">{h.mspc}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">frappes</dt>
              <dd className="font-semibold">{h.ks}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
