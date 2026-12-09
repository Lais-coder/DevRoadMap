export type ReviewStatus = 'pending' | 'in_progress' | 'done';

export type ReviewDifficulty = 'easy' | 'medium' | 'hard';

export interface ReviewStatusConfig {
  id: ReviewStatus;
  label: string;
  columnLabel: string;
  description: string;
  color: string;
}

export interface ReviewDifficultyConfig {
  id: ReviewDifficulty;
  label: string;
  color: string;
}

export const REVIEW_STATUSES: readonly ReviewStatusConfig[] = [
  {
    id: 'pending',
    label: 'Para revisar',
    columnLabel: 'PARA REVISAR',
    description: 'Atividades na fila aguardando revisão',
    color: '#E11D48',
  },
  {
    id: 'in_progress',
    label: 'Em revisão',
    columnLabel: 'EM REVISÃO',
    description: 'Revisão em andamento no momento',
    color: '#D97706',
  },
  {
    id: 'done',
    label: 'Revisado',
    columnLabel: 'REVISADO',
    description: 'Revisão concluída e consolidada',
    color: '#16A34A',
  },
];

export const REVIEW_DIFFICULTIES: readonly ReviewDifficultyConfig[] = [
  { id: 'hard', label: 'Dificuldade alta', color: '#E11D48' },
  { id: 'medium', label: 'Precisa reforço', color: '#D97706' },
  { id: 'easy', label: 'Domino bem', color: '#16A34A' },
];

export const REVIEW_STATUS_MAP: Record<ReviewStatus, ReviewStatusConfig> =
  Object.fromEntries(
    REVIEW_STATUSES.map((item) => [item.id, item]),
  ) as Record<ReviewStatus, ReviewStatusConfig>;

export const REVIEW_DIFFICULTY_MAP: Record<
  ReviewDifficulty,
  ReviewDifficultyConfig
> = Object.fromEntries(
  REVIEW_DIFFICULTIES.map((item) => [item.id, item]),
) as Record<ReviewDifficulty, ReviewDifficultyConfig>;

export interface StudyReview {
  id: string;
  taskId: string;
  taskTitleSnapshot: string;
  subjectIdSnapshot?: string;
  topicIdSnapshot?: string;
  status: ReviewStatus;
  difficulty: ReviewDifficulty;
  notes?: string;
  completedCount: number;
  lastReviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewStudyReview {
  taskId: string;
  taskTitleSnapshot: string;
  subjectIdSnapshot?: string;
  topicIdSnapshot?: string;
  status: ReviewStatus;
  difficulty: ReviewDifficulty;
  notes?: string;
}
