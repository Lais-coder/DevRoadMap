import type { Api } from '../auth/useApi';
import type { NewSavedLink, SavedLink } from './linkTypes';

/** `null` limpa o campo na API; `undefined` nem seria enviado. */
function linkBody(link: NewSavedLink) {
  return {
    track: link.track,
    title: link.title,
    url: link.url,
    note: link.note ?? null,
  };
}

export function fetchSavedLinks(api: Api) {
  return api<SavedLink[]>('/saved-links');
}

export function createSavedLink(api: Api, link: NewSavedLink) {
  return api<SavedLink>('/saved-links', {
    method: 'POST',
    body: linkBody(link),
  });
}

export function patchSavedLink(api: Api, id: string, link: NewSavedLink) {
  return api<SavedLink>(`/saved-links/${id}`, {
    method: 'PATCH',
    body: linkBody(link),
  });
}

export function removeSavedLink(api: Api, id: string) {
  return api<unknown>(`/saved-links/${id}`, { method: 'DELETE' });
}
