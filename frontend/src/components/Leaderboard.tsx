import type { Duration, TestResult } from '../types.ts';
import { DURATIONS } from '../types.ts';
import { formatNumber } from '../lib/format.ts';
import { Avatar } from './Avatar.tsx';

interface Props {
  entries: TestResult[];
  duration: Duration;
  onDurationChange: (d: Duration) => void;
  currentPseudo: string;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function Leaderboard({ entries, duration, onDurationChange, currentPseudo }: Props) {
  return (
    <section className="rounded-xl border border-border bg-card text-card-foreground shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-semibold">Classement MPM</h2>
          <p className="text-xs text-muted-foreground">Français · {duration}s</p>
        </div>
        <div className="inline-flex rounded-md border border-border p-1" role="group" aria-label="Durée du classement">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={d === duration}
              onClick={() => onDurationChange(d)}
              className={`rounded px-2 py-1 text-xs font-medium tabular-nums transition ${
                d === duration ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
      </header>

      {entries.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">
          Aucun score pour cette durée. Soyez le premier !
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((r, i) => {
            const isMe = currentPseudo && r.pseudo === currentPseudo;
            return (
              <li
                key={r.id}
                className={`flex items-center gap-3 px-5 py-2.5 ${isMe ? 'bg-primary/10' : ''}`}
              >
                <span className="w-6 text-center text-sm tabular-nums text-muted-foreground">
                  {MEDALS[i] ?? i + 1}
                </span>
                <Avatar name={r.pseudo} highlight={!!isMe} />
                <span className="flex-1 truncate font-medium">
                  {r.pseudo}
                  {isMe && <span className="ml-2 text-xs text-primary">(vous)</span>}
                </span>
                <span className="font-mono font-semibold tabular-nums text-primary">
                  {formatNumber(r.wpm)}
                </span>
                <span className="text-xs text-muted-foreground">MPM</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
