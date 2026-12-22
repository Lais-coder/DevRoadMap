import { getDateKey } from '../tasks/taskTypes';
import {
  REVIEW_STAGES,
  type ErrorCorrection,
  type ErrorQuestion,
  type ErrorReview,
  type MasteryCriteria,
  type ReviewResult,
} from './errorTypes';

/** Regras do caderno de erros: funções puras, sem estado nem armazenamento. */

export function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key: string, amount: number) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return getDateKey(date);
}

export function daysBetween(from: string, to: string) {
  // Math.round absorve a hora a mais ou a menos do horário de verão.
  return Math.round(
    (parseDateKey(to).getTime() - parseDateKey(from).getTime()) / 86_400_000,
  );
}

export function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** A questão está fora do cronograma até ser corrigida (ou corrigida de novo). */
export function needsCorrection(question: Pick<ErrorQuestion, 'status'>) {
  return question.status === 'pending' || question.status === 'recurrent';
}

export function getNextReview(question: ErrorQuestion): ErrorReview | undefined {
  return question.reviews
    .filter((review) => !review.completedAt)
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))[0];
}

/** Só conta como novo erro a falha ao refazer; não recordar no dia 1 não conta. */
export function isRepeatedError(review: ErrorReview) {
  return review.result === 'fail' && review.stage !== 'day_1';
}

export function countRecurrences(question: ErrorQuestion) {
  return question.reviews.filter(isRepeatedError).length;
}

export function isMastered(question: ErrorQuestion) {
  return (
    question.status === 'recovered' &&
    question.canExplain &&
    question.solvesSimilar &&
    !getNextReview(question)
  );
}

export function getMissingCorrectionFields(
  question: Pick<ErrorQuestion, 'topicId'>,
  correction: ErrorCorrection,
): string[] {
  const missing: string[] = [];
  if (!correction.category) missing.push('motivo do erro');
  if (!question.topicId && !correction.contentLabel?.trim()) {
    missing.push('conteúdo cobrado');
  }
  if (!correction.mistakeNotes?.trim()) missing.push('análise da resposta');
  if (!correction.correctionNotes?.trim()) missing.push('resolução correta');
  if (!correction.learningNotes?.trim()) missing.push('aprendizado');
  if (!correction.preventionNotes?.trim()) missing.push('estratégia');
  return missing;
}

/** Conclui a correção e agenda as revisões de 1, 7, 15 e 30 dias. */
export function completeCorrection(
  question: ErrorQuestion,
  now: Date,
): ErrorQuestion {
  const today = getDateKey(now);
  const cycle =
    question.reviews.reduce((max, item) => Math.max(max, item.cycle), 0) + 1;
  return {
    ...question,
    status: 'studying',
    correctedAt: now.toISOString(),
    canExplain: false,
    solvesSimilar: false,
    reviews: [
      ...question.reviews.filter((review) => review.completedAt),
      ...REVIEW_STAGES.map((stage) => ({
        id: createId(),
        cycle,
        stage: stage.id,
        scheduledDate: addDays(today, stage.days),
      })),
    ],
  };
}

export function applyReviewResult(
  question: ErrorQuestion,
  reviewId: string,
  result: ReviewResult,
  mastery: MasteryCriteria,
  now: Date,
): ErrorQuestion {
  const review = getNextReview(question);
  if (!review || review.id !== reviewId) {
    throw new Error('Esta revisão já foi registrada.');
  }
  const today = getDateKey(now);
  if (review.scheduledDate > today) {
    throw new Error('Esta revisão ainda não está na data programada.');
  }

  const completed: ErrorReview = {
    ...review,
    completedAt: now.toISOString(),
    result,
  };
  const done = question.reviews.filter((item) => item.completedAt);
  const upcoming = question.reviews.filter(
    (item) => !item.completedAt && item.id !== reviewId,
  );

  if (isRepeatedError(completed)) {
    // Errou de novo: sai do cronograma e volta para a correção.
    return {
      ...question,
      status: 'recurrent',
      correctedAt: undefined,
      canExplain: false,
      solvesSimilar: false,
      reviews: [...done, completed],
    };
  }

  // Atrasos empurram as próximas revisões, para manter o intervalo entre elas.
  let shift = daysBetween(review.scheduledDate, today);
  const retry: ErrorReview[] = [];
  if (result === 'fail') {
    // Não recordou no dia 1: tenta de novo amanhã.
    shift += 1;
    retry.push({ ...review, id: createId(), scheduledDate: addDays(today, 1) });
  }

  return {
    ...question,
    status:
      review.stage === 'day_1'
        ? result === 'success'
          ? 'in_review'
          : 'studying'
        : 'recovered',
    canExplain: mastery.canExplain,
    solvesSimilar: mastery.solvesSimilar,
    reviews: [
      ...done,
      completed,
      ...retry,
      ...upcoming.map((item) => ({
        ...item,
        scheduledDate: addDays(item.scheduledDate, shift),
      })),
    ],
  };
}

export interface AgendaItem {
  question: ErrorQuestion;
  review: ErrorReview;
}

/** Próxima revisão de cada questão, separada em atrasadas, hoje e futuras. */
export function buildAgenda(questions: ErrorQuestion[], today: string) {
  const items: AgendaItem[] = questions
    .flatMap((question) => {
      const review = getNextReview(question);
      return review ? [{ question, review }] : [];
    })
    .sort((a, b) =>
      a.review.scheduledDate.localeCompare(b.review.scheduledDate),
    );
  return {
    overdue: items.filter((item) => item.review.scheduledDate < today),
    today: items.filter((item) => item.review.scheduledDate === today),
    upcoming: items.filter((item) => item.review.scheduledDate > today),
    awaitingCorrection: questions.filter(needsCorrection),
  };
}

export function formatDateKey(key: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(parseDateKey(key));
}

export function describeReviewDate(key: string, today: string) {
  const diff = daysBetween(today, key);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  if (diff === -1) return 'Atrasada há 1 dia';
  if (diff < 0) return `Atrasada há ${-diff} dias`;
  return `${formatDateKey(key)} (em ${diff} dias)`;
}
