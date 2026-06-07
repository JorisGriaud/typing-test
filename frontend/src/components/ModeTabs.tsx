import type { Mode } from '../types.ts';

interface Props {
  mode: Mode;
  onChange: (m: Mode) => void;
  disabled?: boolean;
}

const TABS: Array<{ value: Mode; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'avance', label: 'Avancé' },
];

export function ModeTabs({ mode, onChange, disabled = false }: Props) {
  return (
    <div className="flex items-center gap-4" role="group" aria-label="Niveau du test">
      {TABS.map((t) => {
        const active = t.value === mode;
        return (
          <button
            key={t.value}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(t.value)}
            className={`relative pb-1 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
            {active && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded bg-primary" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}
