import type { Api } from '../auth/useApi';
import type { Essay, NewEssay } from './essayTypes';

/** `null` limpa o campo na API; `undefined` nem seria enviado. */
function essayBody(essay: NewEssay) {
  return {
    theme: essay.theme,
    area: essay.area,
    track: essay.track ?? null,
    status: essay.status,
    score: essay.score ?? null,
    feedback: essay.feedback ?? null,
  };
}

export function fetchEssays(api: Api) {
  return api<Essay[]>('/essays');
}

export function createEssay(api: Api, essay: NewEssay) {
  return api<Essay>('/essays', { method: 'POST', body: essayBody(essay) });
}

export function patchEssay(api: Api, id: string, essay: NewEssay) {
  return api<Essay>(`/essays/${id}`, {
    method: 'PATCH',
    body: essayBody(essay),
  });
}

export function removeEssay(api: Api, id: string) {
  return api<unknown>(`/essays/${id}`, { method: 'DELETE' });
}
