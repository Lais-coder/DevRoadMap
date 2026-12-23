import type { Api } from '../auth/useApi';
import type { NewSubject, NewTopic, Subject, Topic } from './subjectTypes';

export interface SubjectsSnapshot {
  subjects: Subject[];
  topics: Topic[];
}

/** `null` limpa o campo na API; `undefined` nem seria enviado. */
function subjectBody(subject: NewSubject) {
  return {
    name: subject.name,
    description: subject.description ?? null,
    color: subject.color,
    tracks: subject.tracks,
  };
}

function topicBody(topic: NewTopic) {
  return {
    parentId: topic.parentId ?? null,
    title: topic.title,
    status: topic.status,
    priority: topic.priority,
    notes: topic.notes ?? null,
    studyLink: topic.studyLink ?? null,
  };
}

export async function fetchSubjectsSnapshot(
  api: Api,
): Promise<SubjectsSnapshot> {
  const [subjects, topics] = await Promise.all([
    api<Subject[]>('/subjects'),
    api<Topic[]>('/subjects/topics'),
  ]);
  return { subjects, topics };
}

export function createSubject(api: Api, subject: NewSubject) {
  return api<Subject>('/subjects', {
    method: 'POST',
    body: subjectBody(subject),
  });
}

export function patchSubject(api: Api, id: string, subject: NewSubject) {
  return api<Subject>(`/subjects/${id}`, {
    method: 'PATCH',
    body: subjectBody(subject),
  });
}

export function removeSubject(api: Api, id: string) {
  return api<unknown>(`/subjects/${id}`, { method: 'DELETE' });
}

export function createTopic(api: Api, topic: NewTopic) {
  return api<Topic>(`/subjects/${topic.subjectId}/topics`, {
    method: 'POST',
    body: topicBody(topic),
  });
}

export function patchTopic(api: Api, id: string, topic: NewTopic) {
  return api<Topic>(`/subjects/topics/${id}`, {
    method: 'PATCH',
    body: topicBody(topic),
  });
}

export function removeTopic(api: Api, id: string) {
  return api<unknown>(`/subjects/topics/${id}`, { method: 'DELETE' });
}
