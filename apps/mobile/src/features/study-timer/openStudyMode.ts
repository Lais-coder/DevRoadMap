import { router } from 'expo-router';

import { STUDY_TRACK_MAP, type StudyTrack } from '../tracks/trackTypes';

/**
 * Abre a aba do modo estudo na página do foco. `request` muda a cada pedido,
 * para funcionar também quando a página já está aberta em outra aba.
 */
export function openStudyMode(track: StudyTrack) {
  router.navigate({
    pathname: STUDY_TRACK_MAP[track].path,
    params: { tab: 'study', request: String(Date.now()) },
  });
}
