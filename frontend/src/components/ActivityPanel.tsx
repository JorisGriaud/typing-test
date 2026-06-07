import type { ActivityEntry } from '../types.ts';
import { formatNumber } from '../lib/format.ts';
import { Avatar } from './Avatar.tsx';

interface Props {
  total: number;
  entries: ActivityEntry[];
  currentPseudo: string;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function ActivityPanel({ total, entries, currentPseudo }: Props) {
  return (
    <section className="rounded-xl border border-border bg-card text-card-foreground shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="font-semibold">Tests effectués</h2>
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground" title="Nombre total de tests">
          <span className="font-mono font-semibold text-foreground tabular-nums">{formatNumber(total)}</span>
          tests
        </span>
      </header>

      {entries.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">
          Aucune activité pour le moment.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((e, i) => {
            const isMe = currentPseudo && e.pseudo === currentPseudo;
            return (
              <li
                key={e.pseudo}
                className={`flex items-center gap-3 px-5 py-2.5 ${isMe ? 'bg-primary/10' : ''}`}
              >
                <span className="w-6 text-center text-sm tabular-nums text-muted-foreground">
                  {MEDALS[i] ?? i + 1}
                </span>
                <Avatar name={e.pseudo} highlight={!!isMe} />
                <span className="flex-1 truncate font-medium">
                  {e.pseudo}
                  {isMe && <span className="ml-2 text-xs text-primary">(vous)</span>}
                </span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {formatNumber(e.count)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
