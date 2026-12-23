import type { Api } from '../auth/useApi';
import { getDateKey } from '../tasks/taskTypes';
import type { StudyTrack } from '../tracks/trackTypes';
import type {
  ErrorCorrection,
  ErrorQuestion,
  MasteryCriteria,
  MonthlyGoal,
  NewErrorQuestion,
  ReviewResult,
} from './errorTypes';

/**
 * O servidor aplica as regras do caderno (status e cronograma) e devolve a
 * questão atualizada. `null` limpa o campo; `undefined` nem seria enviado.
 */
function questionBody(question: NewErrorQuestion) {
  return {
    title: question.title,
    kind: question.kind,
    source: question.source ?? null,
    track: question.track ?? null,
    subjectId: question.subjectId ?? null,
    topicId: question.topicId ?? null,
    contentLabel: question.contentLabel ?? null,
    category: question.category ?? null,
    studyLink: question.studyLink ?? null,
  };
}

/** O cronograma segue o dia do aparelho, não o do servidor. */
function getToday() {
  return getDateKey(new Date());
}

export function fetchQuestions(api: Api) {
  return api<ErrorQuestion[]>('/errors');
}

export function createQuestion(api: Api, question: NewErrorQuestion) {
  return api<ErrorQuestion>('/errors', {
    method: 'POST',
    body: questionBody(question),
  });
}

export function patchQuestion(
  api: Api,
  id: string,
  question: NewErrorQuestion,
) {
  return api<ErrorQuestion>(`/errors/${id}`, {
    method: 'PATCH',
    body: questionBody(question),
  });
}

export function putCorrection(
  api: Api,
  id: string,
  correction: ErrorCorrection,
  complete: boolean,
) {
  return api<ErrorQuestion>(`/errors/${id}/correction`, {
    method: 'PUT',
    body: {
      category: correction.category ?? null,
      contentLabel: correction.contentLabel ?? null,
      mistakeNotes: correction.mistakeNotes ?? null,
      correctionNotes: correction.correctionNotes ?? null,
      theoryReviewed: correction.theoryReviewed,
      learningNotes: correction.learningNotes ?? null,
      preventionNotes: correction.preventionNotes ?? null,
      complete,
      today: getToday(),
    },
  });
}

export function postReview(
  api: Api,
  id: string,
  reviewId: string,
  result: ReviewResult,
  mastery: MasteryCriteria,
) {
  return api<ErrorQuestion>(`/errors/${id}/reviews/${reviewId}`, {
    method: 'POST',
    body: {
      result,
      canExplain: mastery.canExplain,
      solvesSimilar: mastery.solvesSimilar,
      today: getToday(),
    },
  });
}

export function putMastery(api: Api, id: string, mastery: MasteryCriteria) {
  return api<ErrorQuestion>(`/errors/${id}/mastery`, {
    method: 'PUT',
    body: {
      canExplain: mastery.canExplain,
      solvesSimilar: mastery.solvesSimilar,
    },
  });
}

export function removeQuestion(api: Api, id: string) {
  return api<unknown>(`/errors/${id}`, { method: 'DELETE' });
}

export function fetchGoals(api: Api) {
  return api<MonthlyGoal[]>('/errors/goals');
}

export function createGoal(
  api: Api,
  track: StudyTrack,
  month: string,
  text: string,
) {
  return api<MonthlyGoal>('/errors/goals', {
    method: 'POST',
    body: { track, month, text },
  });
}

export function patchGoal(api: Api, id: string, done: boolean) {
  return api<MonthlyGoal>(`/errors/goals/${id}`, {
    method: 'PATCH',
    body: { done },
  });
}

export function removeGoal(api: Api, id: string) {
  return api<unknown>(`/errors/goals/${id}`, { method: 'DELETE' });
}
