import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import {
  DEFAULT_APPEARANCE_SETTINGS,
  isSameAppearance,
  type AppearanceSettings,
} from '../../theme/themeCatalog';
import { useTheme } from '../../theme/ThemeProvider';
import { parseAppearanceSettings } from '../../theme/themeStorage';
import { useAuth } from '../auth/AuthProvider';
import { useApi } from '../auth/useApi';
import { fetchAccountSettings, saveAccountSettings } from './settingsApi';
import { loadSyncState, saveSyncState } from './settingsSyncStorage';

/**
 * Mantém a aparência igual à da conta. A cópia no aparelho continua valendo
 * antes do login e sem conexão; o que não foi enviado vai na próxima vez.
 */
export function AccountSettingsSync() {
  const api = useApi();
  const { user } = useAuth();
  const userId = user?.id;
  const { settings, isLoaded, applySettings } = useTheme();
  /** Última aparência vista aqui: se `settings` for outra, a pessoa mudou. */
  const knownRef = useRef<AppearanceSettings | null>(null);
  const isPushingRef = useRef(false);

  const push = useCallback(async () => {
    if (!userId || isPushingRef.current) return;
    isPushingRef.current = true;
    try {
      let sent: AppearanceSettings | null = null;
      // Se a pessoa mudar de novo durante o envio, manda a mais recente.
      while (knownRef.current && knownRef.current !== sent) {
        sent = knownRef.current;
        await saveSyncState({ ownerId: userId, isPending: true });
        await saveAccountSettings(api, sent);
      }
      await saveSyncState({ ownerId: userId, isPending: false });
    } catch {
      // Continua pendente: tenta de novo ao voltar para o app ou na próxima troca.
    } finally {
      isPushingRef.current = false;
    }
  }, [api, userId]);

  const pull = useCallback(async () => {
    if (!userId || isPushingRef.current) return;
    const before = knownRef.current;
    const state = await loadSyncState();
    if (state?.ownerId === userId && state.isPending) {
      await push();
      return;
    }
    let account;
    try {
      account = await fetchAccountSettings(api);
    } catch {
      return;
    }
    // Uma troca feita durante a busca vale mais do que a resposta.
    if (!before || isPushingRef.current || knownRef.current !== before) return;

    const isFromBefore = state === null;
    if (
      !account.savedAt &&
      isFromBefore &&
      !isSameAppearance(before, DEFAULT_APPEARANCE_SETTINGS)
    ) {
      // Primeira vez: leva para a conta a aparência que já estava em uso.
      await push();
      return;
    }

    const isFromAnotherUser = state !== null && state.ownerId !== userId;
    const next = account.savedAt
      ? parseAppearanceSettings(account)
      : isFromAnotherUser
        ? DEFAULT_APPEARANCE_SETTINGS
        : before;
    if (!isSameAppearance(next, before)) {
      knownRef.current = next;
      applySettings(next);
    }
    await saveSyncState({ ownerId: userId, isPending: false });
  }, [api, applySettings, push, userId]);

  useEffect(() => {
    if (!isLoaded || settings === knownRef.current) return;
    const isFirst = knownRef.current === null;
    knownRef.current = settings;
    void (isFirst ? pull() : push());
  }, [isLoaded, pull, push, settings]);

  // Traz o que mudou em outro aparelho enquanto este estava de lado.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void pull();
    });
    return () => subscription.remove();
  }, [pull]);

  return null;
}
