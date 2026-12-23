import { useEffect, useState } from 'react';

import { getElapsedSeconds, type StudyTimer } from './studySessionTypes';

/** Tempo do cronômetro, atualizado a cada segundo enquanto estiver rodando. */
export function useElapsedSeconds(timer: StudyTimer | null) {
  const [now, setNow] = useState(() => Date.now());
  const accumulatedMs = timer?.accumulatedMs ?? 0;
  const runningSince = timer?.runningSince ?? null;

  useEffect(() => {
    if (runningSince === null) return;
    // Acorda logo após cada segundo virar, para os números trocarem no ritmo.
    const tick = () => {
      const current = Date.now();
      const elapsedMs = accumulatedMs + Math.max(0, current - runningSince);
      setNow(current);
      timeout = setTimeout(tick, 1005 - (elapsedMs % 1000));
    };
    let timeout = setTimeout(tick, 0);
    return () => clearTimeout(timeout);
  }, [accumulatedMs, runningSince]);

  return timer ? getElapsedSeconds(timer, now) : 0;
}
