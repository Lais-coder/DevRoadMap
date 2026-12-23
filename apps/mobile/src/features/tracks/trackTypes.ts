import type { Subject } from '../subjects/subjectTypes';

// Mantenha igual ao enum `StudyTrack` de apps/api/prisma/schema.prisma.
export type StudyTrack = 'uece' | 'concurso' | 'enem' | 'ingles';

export interface StudyTrackConfig {
  id: StudyTrack;
  label: string;
  description: string;
  path: '/uece' | '/concurso' | '/enem' | '/ingles';
  color: string;
}

export const STUDY_TRACKS: readonly StudyTrackConfig[] = [
  {
    id: 'uece',
    label: 'UECE',
    description: 'Seu acompanhamento para o vestibular da UECE.',
    path: '/uece',
    color: '#16A34A',
  },
  {
    id: 'concurso',
    label: 'Concurso',
    description: 'Seu acompanhamento para concursos públicos.',
    path: '/concurso',
    color: '#D97706',
  },
  {
    id: 'enem',
    label: 'ENEM',
    description: 'Seu acompanhamento para o ENEM.',
    path: '/enem',
    color: '#0284C7',
  },
  {
    id: 'ingles',
    label: 'Inglês',
    description: 'Seu acompanhamento dos estudos de inglês.',
    path: '/ingles',
    color: '#DB2777',
  },
];

export const STUDY_TRACK_MAP = Object.fromEntries(
  STUDY_TRACKS.map((item) => [item.id, item]),
) as Record<StudyTrack, StudyTrackConfig>;

export function isStudyTrack(value: unknown): value is StudyTrack {
  return typeof value === 'string' && Object.hasOwn(STUDY_TRACK_MAP, value);
}

/** O item aparece em pelo menos uma página de estudo? */
export function hasAnyTrack(
  item: { track?: StudyTrack; subjectId?: string },
  subjects: Subject[],
) {
  return STUDY_TRACKS.some((track) => belongsToTrack(item, track.id, subjects));
}

/**
 * O foco definido no próprio item vale mais. Sem ele, o item aparece em todas
 * as páginas da disciplina vinculada.
 */
export function belongsToTrack(
  item: { track?: StudyTrack; subjectId?: string },
  track: StudyTrack,
  subjects: Subject[],
) {
  if (item.track) return item.track === track;
  return subjects.some(
    (subject) =>
      subject.id === item.subjectId && subject.tracks.includes(track),
  );
}

/**
 * Disciplinas para escolher em um formulário: só as do foco, mais a que já
 * estava selecionada. Sem foco, ou sem nenhuma ligada a ele, mostra todas.
 */
export function getSubjectOptions(
  subjects: Subject[],
  track: StudyTrack | undefined,
  selectedId?: string,
) {
  if (!track || !subjects.some((item) => item.tracks.includes(track))) {
    return subjects;
  }
  return subjects.filter(
    (item) => item.tracks.includes(track) || item.id === selectedId,
  );
}
