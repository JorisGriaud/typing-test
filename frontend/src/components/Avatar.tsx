interface Props {
  name: string;
  highlight?: boolean;
}

// Pastille monogramme (initiale du pseudo).
export function Avatar({ name, highlight = false }: Props) {
  const ch = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        highlight ? 'bg-primary text-primary-foreground' : 'bg-primary/15 text-primary'
      }`}
    >
      {ch}
    </span>
  );
}
