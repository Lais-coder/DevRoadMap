import { getDateKey, type StudyTask } from '../tasks/taskTypes';

/** Segunda-feira da semana da data. */
export function getWeekStart(date: Date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(date.getDate() - daysSinceMonday);
  return monday;
}

export function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function getTaskStart(task: StudyTask) {
  return new Date(`${task.date}T${task.startTime}:00`);
}

function getTaskEnd(task: StudyTask) {
  return new Date(getTaskStart(task).getTime() + task.durationMinutes * 60_000);
}

/**
 * Tira das listas e dos quadros as concluídas de semanas anteriores. Vale a
 * data mais recente entre a planejada e a da conclusão: uma atrasada concluída
 * hoje fica até o fim desta semana. Elas continuam no calendário e na agenda.
 */
export function withoutPastWeeksDone(tasks: StudyTask[], now: Date) {
  const weekStart = getDateKey(getWeekStart(now));
  return tasks.filter(
    (task) =>
      !task.completed ||
      task.date >= weekStart ||
      (task.completedAt != null &&
        getDateKey(new Date(task.completedAt)) >= weekStart),
  );
}

/** Atividades não concluídas que estão em andamento ou por vir, em ordem. */
export function getUpcomingTasks(tasks: StudyTask[], now: Date) {
  return tasks
    .filter((task) => !task.completed && getTaskEnd(task) > now)
    .sort((a, b) =>
      `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
    );
}

export function formatDuration(minutes: number) {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

/** "hoje", "amanhã" ou "sex., 25 de dez." */
export function formatRelativeDay(date: Date, now: Date) {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (getDateKey(date) === getDateKey(now)) return 'hoje';
  if (getDateKey(date) === getDateKey(tomorrow)) return 'amanhã';
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/** "Agora, até 10:15", "A seguir, em 3 h 31 min" ou "A seguir, amanhã". */
export function formatNextLabel(task: StudyTask, now: Date) {
  const start = getTaskStart(task);
  if (start <= now) {
    const end = getTaskEnd(task);
    const pad = (value: number) => String(value).padStart(2, '0');
    return `Agora, até ${pad(end.getHours())}:${pad(end.getMinutes())}`;
  }
  if (getDateKey(start) !== getDateKey(now)) {
    return `A seguir, ${formatRelativeDay(start, now)}`;
  }
  const minutes = Math.ceil((start.getTime() - now.getTime()) / 60_000);
  return `A seguir, em ${formatDuration(minutes)}`;
}
