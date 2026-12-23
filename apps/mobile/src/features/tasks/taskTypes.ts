import type { StudyTrack } from '../tracks/trackTypes';

export interface StudyTask {
  id: string;
  title: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  description?: string;
  studyLink?: string;
  subjectId?: string;
  topicId?: string;
  track?: StudyTrack;
  status: StudyTaskStatus;
  completed: boolean;
  /** Nulo nas concluídas antes de a API guardar a data. */
  completedAt?: string | null;
}

export type StudyTaskStatus = 'todo' | 'doing' | 'done';

export type NewStudyTask = Omit<
  StudyTask,
  'id' | 'completed' | 'completedAt' | 'status'
> & {
  status?: StudyTaskStatus;
};

export function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
