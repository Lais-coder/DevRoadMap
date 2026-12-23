import AsyncStorage from '@react-native-async-storage/async-storage';

const SYNC_KEY = '@devroadmap/theme-sync/v1';

export interface SettingsSyncState {
  /** De quem é a aparência guardada no aparelho. */
  ownerId: string;
  /** Há uma escolha que ainda não chegou à conta. */
  isPending: boolean;
}

/** `null`: aparência de antes de ela ser salva na conta. */
export async function loadSyncState(): Promise<SettingsSyncState | null> {
  try {
    const raw = await AsyncStorage.getItem(SYNC_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as Partial<SettingsSyncState> | null;
    if (typeof parsed?.ownerId !== 'string') return null;
    return { ownerId: parsed.ownerId, isPending: parsed.isPending === true };
  } catch {
    return null;
  }
}

export async function saveSyncState(state: SettingsSyncState) {
  try {
    await AsyncStorage.setItem(SYNC_KEY, JSON.stringify(state));
  } catch {
    // Sem armazenamento, a aparência ainda vale enquanto o app estiver aberto.
  }
}
