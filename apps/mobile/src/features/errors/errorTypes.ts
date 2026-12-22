import type { StudyTrack } from '../tracks/trackTypes';

export type ErrorStatus =
  | 'pending'
  | 'studying'
  | 'in_review'
  | 'recovered'
  | 'recurrent';

export type ErrorCategory =
  | 'content_gap'
  | 'interpretation'
  | 'careless'
  | 'application'
  | 'memorization'
  | 'insecurity';

/** Por que a questão entrou no caderno (etapa 1). */
export type ErrorKind = 'wrong' | 'guessed' | 'insecure' | 'difficulty';

export type ReviewStage = 'day_1' | 'day_7' | 'day_15' | 'day_30';

export type ReviewResult = 'success' | 'fail';

export interface ErrorStatusConfig {
  id: ErrorStatus;
  label: string;
  columnLabel: string;
  description: string;
  color: string;
}

export interface ErrorOptionConfig<T extends string> {
  id: T;
  label: string;
  description: string;
  color: string;
}

export interface ReviewStageConfig {
  id: ReviewStage;
  days: number;
  label: string;
  title: string;
  instruction: string;
  successLabel: string;
  failLabel: string;
}

export const ERROR_STATUSES: readonly ErrorStatusConfig[] = [
  {
    id: 'pending',
    label: 'Pendente',
    columnLabel: 'PENDENTE',
    description: 'Registrada, mas ainda não corrigida ou compreendida',
    color: '#E11D48',
  },
  {
    id: 'studying',
    label: 'Em estudo',
    columnLabel: 'EM ESTUDO',
    description: 'Conteúdo em processo de revisão',
    color: '#D97706',
  },
  {
    id: 'in_review',
    label: 'Em revisão',
    columnLabel: 'EM REVISÃO',
    description: 'Aguardando uma nova tentativa',
    color: '#0284C7',
  },
  {
    id: 'recovered',
    label: 'Recuperado',
    columnLabel: 'RECUPERADO',
    description: 'Respondida corretamente após revisão',
    color: '#16A34A',
  },
  {
    id: 'recurrent',
    label: 'Recorrente',
    columnLabel: 'RECORRENTE',
    description: 'Erro cometido novamente: precisa de reforço e nova correção',
    color: '#7C3AED',
  },
];

export const ERROR_CATEGORIES: readonly ErrorOptionConfig<ErrorCategory>[] = [
  {
    id: 'content_gap',
    label: 'Falta de conteúdo',
    description: 'Desconhecimento ou falta de domínio do assunto.',
    color: '#E11D48',
  },
  {
    id: 'interpretation',
    label: 'Interpretação',
    description:
      'Dificuldade para compreender o enunciado ou o que a questão solicita.',
    color: '#7C3AED',
  },
  {
    id: 'careless',
    label: 'Desatenção',
    description: 'Erro cometido mesmo conhecendo o conteúdo.',
    color: '#D97706',
  },
  {
    id: 'application',
    label: 'Aplicação',
    description: 'Dificuldade para utilizar a teoria na resolução.',
    color: '#0284C7',
  },
  {
    id: 'memorization',
    label: 'Memorização',
    description: 'Esquecimento de fórmulas, conceitos, regras ou informações.',
    color: '#DB2777',
  },
  {
    id: 'insecurity',
    label: 'Insegurança',
    description: 'Resposta por chute ou sem domínio suficiente do assunto.',
    color: '#64748B',
  },
];

export const ERROR_KINDS: readonly ErrorOptionConfig<ErrorKind>[] = [
  {
    id: 'wrong',
    label: 'Respondi errado',
    description: 'Questão respondida incorretamente.',
    color: '#E11D48',
  },
  {
    id: 'guessed',
    label: 'Acertei no chute',
    description: 'Resposta certa, mas sem saber o motivo.',
    color: '#D97706',
  },
  {
    id: 'insecure',
    label: 'Muita insegurança',
    description: 'Respondida com muita dúvida.',
    color: '#0284C7',
  },
  {
    id: 'difficulty',
    label: 'Dificuldade na resolução',
    description: 'Dificuldade para compreender o conteúdo ou resolver.',
    color: '#7C3AED',
  },
];

export const REVIEW_STAGES: readonly ReviewStageConfig[] = [
  {
    id: 'day_1',
    days: 1,
    label: '1 dia',
    title: 'Recordar o conteúdo',
    instruction:
      'Tente recordar o conteúdo sem consultar as anotações. Depois, confira a explicação.',
    successLabel: 'Consegui recordar',
    failLabel: 'Ainda não recordei',
  },
  {
    id: 'day_7',
    days: 7,
    label: '7 dias',
    title: 'Refazer a questão',
    instruction: 'Refaça a questão sem olhar a resolução.',
    successLabel: 'Acertei a questão',
    failLabel: 'Errei novamente',
  },
  {
    id: 'day_15',
    days: 15,
    label: '15 dias',
    title: 'Resolver questões semelhantes',
    instruction:
      'Resolva questões semelhantes, sem consultar materiais, para reforçar o aprendizado.',
    successLabel: 'Acertei as semelhantes',
    failLabel: 'Errei novamente',
  },
  {
    id: 'day_30',
    days: 30,
    label: '30 dias',
    title: 'Verificação final',
    instruction:
      'Faça uma última verificação: explique o conceito e resolva a questão sem consulta.',
    successLabel: 'Conteúdo consolidado',
    failLabel: 'Errei novamente',
  },
];

function toMap<K extends string, T extends { id: K }>(items: readonly T[]) {
  return Object.fromEntries(items.map((item) => [item.id, item])) as Record<
    K,
    T
  >;
}

export const ERROR_STATUS_MAP = toMap<ErrorStatus, ErrorStatusConfig>(
  ERROR_STATUSES,
);
export const ERROR_CATEGORY_MAP = toMap<
  ErrorCategory,
  ErrorOptionConfig<ErrorCategory>
>(ERROR_CATEGORIES);
export const ERROR_KIND_MAP = toMap<ErrorKind, ErrorOptionConfig<ErrorKind>>(
  ERROR_KINDS,
);
export const REVIEW_STAGE_MAP = toMap<ReviewStage, ReviewStageConfig>(
  REVIEW_STAGES,
);

export interface ErrorReview {
  id: string;
  /** Cada correção concluída inicia um novo ciclo de revisões. */
  cycle: number;
  stage: ReviewStage;
  /** Data local, no formato YYYY-MM-DD. */
  scheduledDate: string;
  completedAt?: string;
  result?: ReviewResult;
}

/** Etapas 2 e 3: diagnóstico, correção e aprendizado. */
export interface ErrorCorrection {
  category?: ErrorCategory;
  contentLabel?: string;
  mistakeNotes?: string;
  correctionNotes?: string;
  theoryReviewed: boolean;
  learningNotes?: string;
  preventionNotes?: string;
}

/** Etapa 1: registro. */
export interface NewErrorQuestion {
  title: string;
  kind: ErrorKind;
  source?: string;
  track?: StudyTrack;
  subjectId?: string;
  topicId?: string;
  contentLabel?: string;
  category?: ErrorCategory;
  studyLink?: string;
}

export interface ErrorQuestion extends NewErrorQuestion, ErrorCorrection {
  id: string;
  /** Número de identificação da questão no caderno. */
  number: number;
  status: ErrorStatus;
  correctedAt?: string;
  reviews: ErrorReview[];
  /** Critério de domínio: os dois precisam ser verdadeiros. */
  canExplain: boolean;
  solvesSimilar: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MasteryCriteria {
  canExplain: boolean;
  solvesSimilar: boolean;
}

export interface MonthlyGoal {
  id: string;
  /** Sem foco (metas antigas), aparece em todas as páginas de estudo. */
  track?: StudyTrack;
  /** Mês da meta, no formato YYYY-MM. */
  month: string;
  text: string;
  done: boolean;
}
