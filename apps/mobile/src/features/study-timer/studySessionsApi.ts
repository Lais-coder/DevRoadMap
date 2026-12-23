import type { Api } from '../auth/useApi';
import type { NewStudySession, StudySession } from './studySessionTypes';

export function fetchStudySessions(api: Api) {
  return api<StudySession[]>('/study-sessions');
}

export function createStudySession(api: Api, session: NewStudySession) {
  return api<StudySession>('/study-sessions', {
    method: 'POST',
    body: session,
  });
}

export function removeStudySession(api: Api, id: string) {
  return api<unknown>(`/study-sessions/${id}`, { method: 'DELETE' });
}
