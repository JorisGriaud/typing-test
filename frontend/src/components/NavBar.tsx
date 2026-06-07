import { ThemeToggle } from './ThemeToggle.tsx';
import { PseudoInput } from './PseudoInput.tsx';

interface Props {
  pseudo: string;
  onPseudoChange: (value: string) => void;
}

export function NavBar({ pseudo, onPseudoChange }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <a href="#top" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="2" y="6" width="20" height="13" rx="2" opacity="0.25" />
              <rect x="4" y="8.5" width="2.2" height="2.2" rx="0.5" />
              <rect x="7.4" y="8.5" width="2.2" height="2.2" rx="0.5" />
              <rect x="10.8" y="8.5" width="2.2" height="2.2" rx="0.5" />
              <rect x="14.2" y="8.5" width="2.2" height="2.2" rx="0.5" />
              <rect x="17.6" y="8.5" width="2.2" height="2.2" rx="0.5" />
              <rect x="7.4" y="13.5" width="9.2" height="2.2" rx="1.1" />
            </svg>
          </span>
          <span className="text-base">
            Frappe<span className="text-primary">FR</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm sm:flex">
          <a href="#top" className="font-medium text-foreground">Test</a>
          <a href="#classement" className="text-muted-foreground transition hover:text-foreground">Classement</a>
          <a href="#historique" className="text-muted-foreground transition hover:text-foreground">Historique</a>
        </nav>

        <div className="flex items-center gap-3">
          <PseudoInput pseudo={pseudo} onChange={onPseudoChange} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
