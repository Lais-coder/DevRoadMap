import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Guarda o token de acesso.
 * - Android/iOS: expo-secure-store (Keychain/Keystore). Nunca usar AsyncStorage.
 * - Web: o expo-secure-store não tem suporte, então usamos localStorage,
 *   como no guia de autenticação do Expo Router.
 */
const TOKEN_KEY = 'devroadmap.accessToken';

function webStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export async function getStoredToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webStorage()?.getItem(TOKEN_KEY) ?? null;
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setStoredToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webStorage()?.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearStoredToken(): Promise<void> {
  if (Platform.OS === 'web') {
    webStorage()?.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
