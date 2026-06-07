import { DURATIONS, type Duration, type FontSize } from '../types.ts';
import type { Settings } from '../hooks/useSettings.ts';
import { SOUND_PACKS, type SoundPackGroup, type SoundPackId } from '../lib/soundPacks.ts';

const PACK_GROUPS: SoundPackGroup[] = ['Synthé', 'Switches mécaniques', 'Par touche'];

interface Props {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  lockTestConfig: boolean; // durée/accents verrouillés pendant un test
}

const FONT_SIZES: FontSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const LINE_OPTIONS = [1, 2, 3, 4, 5, 7, 10, 20, 30];

function Sep() {
  return <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />;
}

function pill(active: boolean): string {
  return `rounded px-2 py-1 text-xs font-medium tabular-nums uppercase transition disabled:cursor-not-allowed disabled:opacity-50 ${
    active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
  }`;
}

// Barre de réglages horizontale (façon site) : son, accents, taille, lignes, durée.
export function SettingsToolbar({ settings, update, lockTestConfig }: Props) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-background/50 px-3 py-2">
      {/* Son */}
      <button
        type="button"
        onClick={() => update({ sound: !settings.sound })}
        aria-pressed={settings.sound}
        title={settings.sound ? 'Couper les sons' : 'Activer les sons'}
        className={`inline-flex h-7 w-7 items-center justify-center rounded transition ${
          settings.sound ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
        }`}
      >
        {settings.sound ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            <path d="M22 9l-6 6M16 9l6 6" />
          </svg>
        )}
      </button>

      {/* Pack de sons de frappe */}
      <div className="relative inline-flex">
        <select
          value={settings.soundPack}
          onChange={(e) => update({ soundPack: e.target.value as SoundPackId })}
          disabled={!settings.sound}
          aria-label="Pack de sons de frappe"
          title="Pack de sons de frappe"
          className="h-7 max-w-[10rem] cursor-pointer appearance-none truncate rounded border border-border bg-card py-0 pl-2 pr-7 text-xs font-medium text-foreground transition hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          {PACK_GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {SOUND_PACKS.filter((p) => p.group === g).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>

      {/* Sons de feedback (style 10fastfingers) */}
      <button
        type="button"
        disabled={!settings.sound}
        onClick={() => update({ feedback: !settings.feedback })}
        aria-pressed={settings.feedback}
        title="Sons de feedback (style 10fastfingers) : mot correct / erreur"
        className={pill(settings.feedback)}
      >
        Feedback
      </button>

      <Sep />

      {/* Accents */}
      <button
        type="button"
        disabled={lockTestConfig}
        onClick={() => update({ stripAccents: !settings.stripAccents })}
        aria-pressed={settings.stripAccents}
        title="Ignorer les accents"
        className={pill(settings.stripAccents)}
      >
        Accents
      </button>

      <Sep />

      {/* Taille du texte */}
      {FONT_SIZES.map((f) => (
        <button key={f} type="button" onClick={() => update({ fontSize: f })} aria-pressed={settings.fontSize === f} title={`Taille ${f}`} className={pill(settings.fontSize === f)}>
          {f}
        </button>
      ))}

      <Sep />

      {/* Lignes affichées */}
      {LINE_OPTIONS.map((n) => (
        <button key={n} type="button" onClick={() => update({ lines: n })} aria-pressed={settings.lines === n} title={`${n} ligne(s)`} className={pill(settings.lines === n)}>
          {n}
        </button>
      ))}

      <Sep />

      {/* Durée */}
      {DURATIONS.map((d: Duration) => (
        <button key={d} type="button" disabled={lockTestConfig} onClick={() => update({ duration: d })} aria-pressed={settings.duration === d} title={`${d} secondes`} className={pill(settings.duration === d)}>
          {d}s
        </button>
      ))}
    </div>
  );
}
