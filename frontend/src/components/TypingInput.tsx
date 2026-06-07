import type { RefObject, KeyboardEvent } from 'react';
import { playKey } from '../lib/sound.ts';

interface Props {
  value: string;
  disabled: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onCommit: () => void;
  onFocus: () => void;
  onBlur: () => void;
}

// Input transparent superposé au panneau de mots : il capte la frappe et les
// clics, mais reste invisible (le rendu visuel est assuré par WordsPanel).
export function TypingInput({
  value,
  disabled,
  inputRef,
  onChange,
  onCommit,
  onFocus,
  onBlur,
}: Props) {
  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return; // composition IME (touches mortes)
    if (e.key === ' ') {
      e.preventDefault(); // pas d'espace dans le champ + pas de défilement
      playKey(' ');
      onCommit();
      return;
    }
    if (e.key === 'Backspace') {
      playKey('Backspace');
      return;
    }
    if (e.key.length === 1) playKey(e.key); // touche imprimable
  }

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      onPaste={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      inputMode="text"
      enterKeyHint="done"
      aria-label="Zone de saisie du test de frappe"
      className="absolute inset-0 z-10 h-full w-full cursor-text resize-none rounded-md bg-transparent text-transparent caret-transparent outline-none"
    />
  );
}
