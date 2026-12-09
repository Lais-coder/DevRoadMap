export type ErrorStatus = 'review' | 'practicing' | 'mastered';

export type ErrorCategory =
  | 'content_gap'
  | 'interpretation'
  | 'careless'
  | 'time_pressure'
  | 'formula_rule'
  | 'other';

export interface ErrorStatusConfig {
  id: ErrorStatus;
  label: string;
  columnLabel: string;
  description: string;
  color: string;
}

export interface ErrorCategoryConfig {
  id: ErrorCategory;
  label: string;
  color: string;
}

export const ERROR_STATUSES: readonly ErrorStatusConfig[] = [
  {
    id: 'review',
    label: 'Para revisar',
    columnLabel: 'PARA REVISAR',
    description: 'Questões registradas aguardando revisão',
    color: '#E11D48',
  },
  {
    id: 'practicing',
    label: 'Praticando',
    columnLabel: 'PRATICANDO',
    description: 'Refazendo e consolidando o raciocínio',
    color: '#D97706',
  },
  {
    id: 'mastered',
    label: 'Dominado',
    columnLabel: 'DOMINADO',
    description: 'Conceito assimilado sem repetir o erro',
    color: '#16A34A',
  },
];

export const ERROR_CATEGORIES: readonly ErrorCategoryConfig[] = [
  { id: 'content_gap', label: 'Falta de base', color: '#E11D48' },
  { id: 'interpretation', label: 'Interpretação', color: '#7C3AED' },
  { id: 'careless', label: 'Desatenção', color: '#D97706' },
  { id: 'time_pressure', label: 'Tempo', color: '#0284C7' },
  { id: 'formula_rule', label: 'Fórmula / Regra', color: '#DB2777' },
  { id: 'other', label: 'Outro', color: '#64748B' },
];

export const ERROR_STATUS_MAP: Record<ErrorStatus, ErrorStatusConfig> =
  Object.fromEntries(
    ERROR_STATUSES.map((item) => [item.id, item]),
  ) as Record<ErrorStatus, ErrorStatusConfig>;

export const ERROR_CATEGORY_MAP: Record<ErrorCategory, ErrorCategoryConfig> =
  Object.fromEntries(
    ERROR_CATEGORIES.map((item) => [item.id, item]),
  ) as Record<ErrorCategory, ErrorCategoryConfig>;

export interface ErrorQuestion {
  id: string;
  title: string;
  source?: string;
  subjectId?: string;
  topicId?: string;
  category: ErrorCategory;
  status: ErrorStatus;
  mistakeNotes?: string;
  correctionNotes?: string;
  studyLink?: string;
  reviewCount: number;
  lastReviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewErrorQuestion {
  title: string;
  source?: string;
  subjectId?: string;
  topicId?: string;
  category: ErrorCategory;
  status: ErrorStatus;
  mistakeNotes?: string;
  correctionNotes?: string;
  studyLink?: string;
}
