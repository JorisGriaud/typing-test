interface Props {
  pseudo: string;
  onChange: (value: string) => void;
}

export function PseudoInput({ pseudo, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="pseudo" className="text-sm text-muted-foreground">
        Pseudo
      </label>
      <input
        id="pseudo"
        type="text"
        value={pseudo}
        maxLength={30}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Anonyme"
        autoComplete="off"
        className="w-36 rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
