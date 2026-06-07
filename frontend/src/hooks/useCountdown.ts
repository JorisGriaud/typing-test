import { useEffect, useRef, useState } from 'react';
import type { Phase } from '../types.ts';

// Minuteur sans dérive basé sur performance.now() (horloge monotone).
// Pilote par la phase :
//   idle     → réinitialise à la durée pleine
//   running  → décompte depuis un instant de fin absolu
//   finished → fige la valeur (~0)
export function useCountdown(durationSec: number, phase: Phase, onComplete: () => void) {
  const [remainingMs, setRemainingMs] = useState(durationSec * 1000);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Remise à plein quand on revient au repos (nouveau test) ou si la durée change.
  useEffect(() => {
    if (phase === 'idle') setRemainingMs(durationSec * 1000);
  }, [phase, durationSec]);

  useEffect(() => {
    if (phase !== 'running') return;

    const endAt = performance.now() + durationSec * 1000;
    const tick = () => {
      const rem = Math.max(0, endAt - performance.now());
      setRemainingMs(rem);
      if (rem <= 0) {
        clearInterval(id);
        onCompleteRef.current();
      }
    };
    const id = setInterval(tick, 100);
    // Recalcule au retour d'onglet (les timers sont throttlés en arrière-plan).
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    tick();

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [phase, durationSec]);

  return {
    remainingMs,
    secondsLeft: Math.ceil(remainingMs / 1000),
    elapsedMs: durationSec * 1000 - remainingMs,
  };
}
