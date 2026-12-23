import type { StudyTrack } from '../tracks/trackTypes';

export interface NewSavedLink {
  track: StudyTrack;
  title: string;
  url: string;
  note?: string;
}

export interface SavedLink extends NewSavedLink {
  id: string;
  createdAt: string;
}

/** Completa com https:// o endereço colado sem protocolo. */
export function normalizeLinkUrl(value: string) {
  const text = value.trim();
  // Outros protocolos (`mailto:`, `javascript:`) seguem iguais e são recusados.
  const hasProtocol = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(text);
  return !text || hasProtocol ? text : `https://${text}`;
}

/** Site do link, sem `www.`. */
export function getLinkHost(url: string) {
  const authority = url.replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
  return authority.replace(/^.*@/, '').replace(/^www\./i, '');
}

/** Endereço curto para a lista, sem protocolo nem `www.`. */
export function getLinkLabel(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}
