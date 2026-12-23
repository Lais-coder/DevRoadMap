import type { StudyTrack } from '../tracks/trackTypes';

export type EssayStatus =
  | 'start'
  | 'in_progress'
  | 'finished'
  | 'reviewing'
  | 'result';

export type EssayArea =
  | 'social_issues'
  | 'rights_citizenship'
  | 'health_science'
  | 'education'
  | 'technology'
  | 'environment'
  | 'arts_culture'
  | 'economy_work';

export interface Essay {
  id: string;
  theme: string;
  area: EssayArea;
  track?: StudyTrack;
  status: EssayStatus;
  score?: number;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export type NewEssay = Omit<Essay, 'id' | 'createdAt' | 'updatedAt'>;

export interface EssayStatusConfig {
  id: EssayStatus;
  label: string;
  color: string;
}

export const ESSAY_STATUSES: EssayStatusConfig[] = [
  {
    id: 'start',
    label: 'Iniciar',
    color: '#94A3B8',
  },
  {
    id: 'in_progress',
    label: 'Andamento',
    color: '#3B82F6',
  },
  {
    id: 'finished',
    label: 'Finalizado',
    color: '#8B5CF6',
  },
  {
    id: 'reviewing',
    label: 'Em correção',
    color: '#F59E0B',
  },
  {
    id: 'result',
    label: 'Resultado',
    color: '#22C55E',
  },
];

export const ESSAY_STATUS_MAP: Record<EssayStatus, EssayStatusConfig> = {
  start: ESSAY_STATUSES[0],
  in_progress: ESSAY_STATUSES[1],
  finished: ESSAY_STATUSES[2],
  reviewing: ESSAY_STATUSES[3],
  result: ESSAY_STATUSES[4],
};

export interface EssayAreaConfig {
  id: EssayArea;
  label: string;
  color: string;
}

export const ESSAY_AREAS: EssayAreaConfig[] = [
  { id: 'social_issues', label: 'Questões sociais', color: '#A29BB8' },
  { id: 'rights_citizenship', label: 'Direitos e cidadania', color: '#7FA6C4' },
  { id: 'health_science', label: 'Saúde e ciência', color: '#5EEAD4' },
  { id: 'education', label: 'Educação', color: '#8BAA98' },
  { id: 'technology', label: 'Tecnologia', color: '#53C4F4' },
  { id: 'environment', label: 'Meio ambiente', color: '#4ADE80' },
  { id: 'arts_culture', label: 'Arte e cultura', color: '#FACC15' },
  { id: 'economy_work', label: 'Economia e trabalho', color: '#C9A477' },
];

export const ESSAY_AREA_MAP: Record<EssayArea, EssayAreaConfig> = {
  social_issues: ESSAY_AREAS[0],
  rights_citizenship: ESSAY_AREAS[1],
  health_science: ESSAY_AREAS[2],
  education: ESSAY_AREAS[3],
  technology: ESSAY_AREAS[4],
  environment: ESSAY_AREAS[5],
  arts_culture: ESSAY_AREAS[6],
  economy_work: ESSAY_AREAS[7],
};

export function formatEssayDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}
