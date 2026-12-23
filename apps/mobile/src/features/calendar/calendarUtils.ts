import type { StudyTask } from '../tasks/taskTypes';
import { getDateKey } from '../tasks/taskTypes';

export const WEEKDAY_LABELS = ['DOM.', 'SEG.', 'TER.', 'QUA.', 'QUI.', 'SEX.', 'SÁB.'];
export const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export function formatMonthTitle(date: Date) {
  return `${MONTH_NAMES[date.getMonth()]} de ${date.getFullYear()}`;
}

export function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Retorna as semanas (domingo a sábado) que cobrem o mês informado. */
export function getMonthWeeks(month: Date): Date[][] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());

  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const weeks: Date[][] = [];
  const cursor = new Date(start);

  while (cursor <= last || weeks.length === 0) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i += 1) {
      week.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export function groupTasksByDate(tasks: StudyTask[]) {
  const map = new Map<string, StudyTask[]>();
  for (const task of tasks) {
    const list = map.get(task.date) ?? [];
    list.push(task);
    map.set(task.date, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }
  return map;
}

export function formatDayLabel(day: Date, month: Date) {
  if (day.getDate() === 1 && !isSameMonth(day, month)) {
    return `1 ${MONTH_NAMES[day.getMonth()].slice(0, 3).toLowerCase()}.`;
  }
  return String(day.getDate());
}

export function formatFullDate(day: Date) {
  return `${day.getDate()} de ${MONTH_NAMES[day.getMonth()].toLowerCase()}`;
}

export { getDateKey };
