import type { StudyTrack } from '../tracks/trackTypes';
import { formatDuration } from '../week/agendaUtils';

/** Limite da API para uma sessão. */
export const MAX_SESSION_SECONDS = 24 * 60 * 60;

export interface NewStudySession {
  track: StudyTrack;
  /** Dia do início no fuso do aparelho, no formato YYYY-MM-DD. */
  date: string;
  /** ISO. Também identifica a sessão: reenviar a mesma não duplica. */
  startedAt: string;
  /** Tempo estudado, sem as pausas. */
  durationSeconds: number;
}

export interface StudySession extends NewStudySession {
  id: string;
}

/** Cronômetro aberto, em milissegundos desde 1970. */
export interface StudyTimer {
  track: StudyTrack;
  startedAt: number;
  /** Tempo já somado antes da última retomada. */
  accumulatedMs: number;
  /** Quando voltou a contar; `null` se estiver pausado. */
  runningSince: number | null;
}

/** Como o cronômetro aparece: só números ou dentro de um círculo. */
export type ClockView = 'digits' | 'circle';

/**
 * O tempo sai da hora de início, não de um contador: continua certo com o app
 * em segundo plano ou depois de recarregar.
 */
export function getElapsedSeconds(timer: StudyTimer, now: number) {
  const running =
    timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince);
  return Math.min(
    MAX_SESSION_SECONDS,
    Math.floor((timer.accumulatedMs + running) / 1000),
  );
}

export function formatClock(totalSeconds: number) {
  return [
    Math.floor(totalSeconds / 3600),
    Math.floor(totalSeconds / 60) % 60,
    totalSeconds % 60,
  ]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

export function formatStudyTime(totalSeconds: number) {
  if (totalSeconds > 0 && totalSeconds < 60) return `${totalSeconds} s`;
  return formatDuration(Math.floor(totalSeconds / 60));
}

export function sumSeconds(sessions: StudySession[]) {
  return sessions.reduce((total, item) => total + item.durationSeconds, 0);
}
