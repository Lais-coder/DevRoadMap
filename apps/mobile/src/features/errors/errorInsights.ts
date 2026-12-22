import type { Subject, Topic } from '../subjects/subjectTypes';
import { getDateKey } from '../tasks/taskTypes';
import { addDays, countRecurrences, isMastered, isRepeatedError } from './errorSchedule';
import {
  ERROR_CATEGORIES,
  type ErrorQuestion,
  type ErrorReview,
} from './errorTypes';

/** Indicadores de desempenho e análise estratégica: funções puras. */

/** Intervalo de datas locais (YYYY-MM-DD), com as duas pontas incluídas. */
export interface DateRange {
  start: string;
  end: string;
}

export type ContentPriority = 'high' | 'medium' | 'low';

export const PRIORITY_META: Record<
  ContentPriority,
  { label: string; description: string; color: string }
> = {
  high: {
    label: 'Alta prioridade',
    description: 'Conteúdos desconhecidos ou com erros recorrentes',
    color: '#E11D48',
  },
  medium: {
    label: 'Média prioridade',
    description: 'Conteúdos parcialmente compreendidos',
    color: '#D97706',
  },
  low: {
    label: 'Baixa prioridade',
    description: 'Conteúdos dominados, só manutenção',
    color: '#16A34A',
  },
};

export interface ContentGroup {
  key: string;
  label: string;
  subjectName: string;
  subjectColor?: string;
  total: number;
  recurrences: number;
  open: number;
  priority: ContentPriority;
}

export interface CountEntry {
  key: string;
  label: string;
  color?: string;
  count: number;
}

const NO_SUBJECT = 'Geral (sem disciplina)';
const NO_CONTENT = 'Conteúdo não identificado';

export function getWeekRange(date: Date, offset = 0): DateRange {
  const today = getDateKey(date);
  const start = addDays(today, -((date.getDay() + 6) % 7) + offset * 7);
  return { start, end: addDays(start, 6) };
}

export function getMonthRange(month: Date): DateRange {
  return {
    start: getDateKey(new Date(month.getFullYear(), month.getMonth(), 1)),
    end: getDateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0)),
  };
}

function inRange(iso: string | undefined, range?: DateRange) {
  if (!iso) return false;
  if (!range) return true;
  const key = getDateKey(new Date(iso));
  return key >= range.start && key <= range.end;
}

function reviewsIn(question: ErrorQuestion, range?: DateRange): ErrorReview[] {
  return question.reviews.filter((item) => inRange(item.completedAt, range));
}

/** Erros do período: questões registradas + erros repetidos nas revisões. */
function countErrors(question: ErrorQuestion, range?: DateRange) {
  return (
    (inRange(question.createdAt, range) ? 1 : 0) +
    reviewsIn(question, range).filter(isRepeatedError).length
  );
}

function wasRecoveredIn(question: ErrorQuestion, range?: DateRange) {
  if (!range) return question.status === 'recovered';
  const attempts = reviewsIn(question, range).filter(
    (item) => item.stage !== 'day_1',
  );
  return attempts[attempts.length - 1]?.result === 'success';
}

export function groupByContent(
  questions: ErrorQuestion[],
  subjects: Subject[],
  topics: Topic[],
): ContentGroup[] {
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));
  const topicMap = new Map(topics.map((item) => [item.id, item]));
  const groups = new Map<
    string,
    Omit<ContentGroup, 'priority'> & { items: ErrorQuestion[] }
  >();

  for (const question of questions) {
    const subject = question.subjectId
      ? subjectMap.get(question.subjectId)
      : undefined;
    const label =
      (question.topicId && topicMap.get(question.topicId)?.title) ||
      question.contentLabel ||
      NO_CONTENT;
    const key = `${subject?.id ?? ''}|${label.trim().toLocaleLowerCase('pt-BR')}`;
    const group = groups.get(key) ?? {
      key,
      label,
      subjectName: subject?.name ?? NO_SUBJECT,
      subjectColor: subject?.color,
      total: 0,
      recurrences: 0,
      open: 0,
      items: [],
    };
    group.total += 1;
    group.recurrences += countRecurrences(question);
    if (!isMastered(question)) group.open += 1;
    group.items.push(question);
    groups.set(key, group);
  }

  return Array.from(groups.values())
    .map(({ items, ...group }) => ({ ...group, priority: getPriority(items) }))
    .sort(
      (a, b) =>
        b.total + b.recurrences - (a.total + a.recurrences) ||
        a.label.localeCompare(b.label, 'pt-BR'),
    );
}

function getPriority(items: ErrorQuestion[]): ContentPriority {
  if (items.every(isMastered)) return 'low';
  const isCritical = items.some(
    (item) =>
      item.status !== 'recovered' &&
      (item.category === 'content_gap' || countRecurrences(item) > 0),
  );
  return isCritical ? 'high' : 'medium';
}

function countBySubject(
  questions: ErrorQuestion[],
  subjects: Subject[],
  range?: DateRange,
): CountEntry[] {
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));
  const counts = new Map<string, CountEntry>();
  for (const question of questions) {
    const amount = countErrors(question, range);
    if (amount === 0) continue;
    const subject = question.subjectId
      ? subjectMap.get(question.subjectId)
      : undefined;
    const key = subject?.id ?? '';
    const entry = counts.get(key) ?? {
      key,
      label: subject?.name ?? NO_SUBJECT,
      color: subject?.color,
      count: 0,
    };
    entry.count += amount;
    counts.set(key, entry);
  }
  return Array.from(counts.values()).sort((a, b) => b.count - a.count);
}

/** Etapa 5: indicadores do período (ou de tudo, sem `range`). */
export function getPerformance(
  questions: ErrorQuestion[],
  subjects: Subject[],
  topics: Topic[],
  range?: DateRange,
) {
  const registered = questions.filter((item) => inRange(item.createdAt, range));
  const withErrors = questions.filter((item) => countErrors(item, range) > 0);
  const byCategory: CountEntry[] = ERROR_CATEGORIES.map((category) => ({
    key: category.id,
    label: category.label,
    color: category.color,
    count: withErrors
      .filter((item) => item.category === category.id)
      .reduce((sum, item) => sum + countErrors(item, range), 0),
  }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);

  return {
    registered: registered.length,
    recovered: questions.filter((item) => wasRecoveredIn(item, range)).length,
    repeated: questions.reduce(
      (sum, item) => sum + reviewsIn(item, range).filter(isRepeatedError).length,
      0,
    ),
    undiagnosed: withErrors.filter((item) => !item.category).length,
    bySubject: countBySubject(questions, subjects, range),
    byCategory,
    hardestContents: groupByContent(withErrors, subjects, topics).slice(0, 5),
  };
}

export function getWeeklyEvolution(
  questions: ErrorQuestion[],
  now: Date,
  weeks = 8,
) {
  return Array.from({ length: weeks }, (_, index) => {
    const range = getWeekRange(now, index - weeks + 1);
    return {
      ...range,
      count: questions.reduce((sum, item) => sum + countErrors(item, range), 0),
    };
  });
}

/** Avaliação mensal: resultados do mês, comparáveis com os do mês anterior. */
export function getMonthlyResults(
  questions: ErrorQuestion[],
  subjects: Subject[],
  month: Date,
) {
  const range = getMonthRange(month);
  const attempts = questions
    .flatMap((item) => reviewsIn(item, range))
    .filter((item) => item.stage !== 'day_1');
  const successes = attempts.filter((item) => item.result === 'success').length;
  return {
    attempts: attempts.length,
    successes,
    successRate:
      attempts.length > 0
        ? Math.round((successes / attempts.length) * 100)
        : undefined,
    repeated: attempts.length - successes,
    bySubject: countBySubject(questions, subjects, range),
  };
}
