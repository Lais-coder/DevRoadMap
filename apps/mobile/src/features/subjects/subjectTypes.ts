import type { StudyTrack } from '../tracks/trackTypes';

export type TopicStatus = 'not_started' | 'in_progress' | 'completed' | 'review';
export type TopicPriority = 'low' | 'medium' | 'high';

export interface Subject {
  id: string;
  name: string;
  description?: string;
  color: string;
  /** Páginas de estudo em que a disciplina aparece. */
  tracks: StudyTrack[];
  createdAt: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  parentId?: string;
  title: string;
  status: TopicStatus;
  priority: TopicPriority;
  notes?: string;
  studyLink?: string;
  createdAt: string;
}

export type NewSubject = Omit<Subject, 'id' | 'createdAt'>;
export type NewTopic = Omit<Topic, 'id' | 'createdAt'>;

export const SUBJECT_COLORS = [
  '#8BAA98',
  '#A29BB8',
  '#7FA6C4',
  '#C9A477',
  '#C58F8F',
  '#88B3B8',
] as const;

export const TOPIC_STATUS_META: Record<
  TopicStatus,
  { label: string; shortLabel: string; next: TopicStatus }
> = {
  not_started: {
    label: 'Não iniciado',
    shortLabel: 'A estudar',
    next: 'in_progress',
  },
  in_progress: {
    label: 'Estudando',
    shortLabel: 'Estudando',
    next: 'completed',
  },
  completed: {
    label: 'Concluído',
    shortLabel: 'Concluído',
    next: 'review',
  },
  review: {
    label: 'Revisar',
    shortLabel: 'Revisar',
    next: 'not_started',
  },
};

export const TOPIC_PRIORITY_META: Record<TopicPriority, { label: string }> = {
  high: { label: 'Alta' },
  medium: { label: 'Média' },
  low: { label: 'Baixa' },
};
