import type { Subject, Topic } from './subjectTypes';

/**
 * Excluir uma disciplina ou um conteúdo desfaz o vínculo no banco; aqui, o
 * item já carregado (atividade ou questão) acompanha.
 */
export function withoutMissingLinks<
  T extends { subjectId?: string; topicId?: string },
>(item: T, subjects: Subject[], topics: Topic[]): T {
  const hasSubject = subjects.some((subject) => subject.id === item.subjectId);
  const hasTopic =
    hasSubject && topics.some((topic) => topic.id === item.topicId);
  if (
    hasSubject === Boolean(item.subjectId) &&
    hasTopic === Boolean(item.topicId)
  ) {
    return item;
  }
  return {
    ...item,
    subjectId: hasSubject ? item.subjectId : undefined,
    topicId: hasTopic ? item.topicId : undefined,
  };
}
