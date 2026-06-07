interface Props {
  secondsLeft: number;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function Timer({ secondsLeft }: Props) {
  const urgent = secondsLeft <= 10;
  return (
    <span
      className="inline-flex items-center gap-1.5 font-mono text-base font-semibold tabular-nums"
      role="timer"
      aria-live="off"
      title="Temps restant"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="text-muted-foreground"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      <span className={urgent ? 'text-destructive' : 'text-foreground'}>{formatTime(secondsLeft)}</span>
    </span>
  );
}
