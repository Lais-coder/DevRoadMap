import type {
  ErrorStatus,
  ReviewResult,
  ReviewStage,
} from '@prisma/client';

/**
 * Regras do caderno de erros, em funções puras. Mantenha iguais às de
 * `errors/errorSchedule.ts` no mobile, que as usa nos dados de exemplo.
 */

export const REVIEW_STAGES: readonly { stage: ReviewStage; days: number }[] = [
  { stage: 'day_1', days: 1 },
  { stage: 'day_7', days: 7 },
  { stage: 'day_15', days: 15 },
  { stage: 'day_30', days: 30 },
];

export interface PendingReview {
  id: string;
  cycle: number;
  stage: ReviewStage;
  scheduledDate: string;
}

const DAY_MS = 86_400_000;

function toUtc(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function addDays(key: string, amount: number) {
  return new Date(toUtc(key) + amount * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string) {
  return (toUtc(to) - toUtc(from)) / DAY_MS;
}

/** O dia do aparelho pode diferir do UTC em no máximo um dia. */
export function isPlausibleToday(today: string, now: Date) {
  const difference = daysBetween(now.toISOString().slice(0, 10), today);
  return Math.abs(difference) <= 1;
}

/** Fora do cronograma até ser corrigida (ou corrigida de novo). */
export function needsCorrection(status: ErrorStatus) {
  return status === 'pending' || status === 'recurrent';
}

export function buildReviewCycle(cycle: number, today: string) {
  return REVIEW_STAGES.map(({ stage, days }) => ({
    cycle,
    stage,
    scheduledDate: addDays(today, days),
  }));
}

export interface ReviewOutcome {
  status: ErrorStatus;
  /** Errou de novo ao refazer: sai do cronograma e volta para a correção. */
  leavesSchedule: boolean;
  /** Não recordou no dia 1: tenta de novo amanhã. */
  retryDate?: string;
  /** Dias para empurrar as próximas revisões, mantendo o intervalo. */
  shift: number;
}

export function resolveReview(
  review: Pick<PendingReview, 'stage' | 'scheduledDate'>,
  result: ReviewResult,
  today: string,
): ReviewOutcome {
  if (result === 'fail' && review.stage !== 'day_1') {
    return { status: 'recurrent', leavesSchedule: true, shift: 0 };
  }
  const delay = daysBetween(review.scheduledDate, today);
  if (result === 'fail') {
    return {
      status: 'studying',
      leavesSchedule: false,
      retryDate: addDays(today, 1),
      shift: delay + 1,
    };
  }
  return {
    status: review.stage === 'day_1' ? 'in_review' : 'recovered',
    leavesSchedule: false,
    shift: delay,
  };
}
