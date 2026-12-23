import { Platform } from 'react-native';

/**
 * Tela cheia do navegador. Precisa ser chamada direto do toque. Onde não há
 * suporte (como no iPhone), o modo estudo ainda ocupa a página inteira.
 */
export function enterBrowserFullscreen() {
  if (Platform.OS !== 'web') return;
  document.documentElement.requestFullscreen?.().catch(() => undefined);
}

export function exitBrowserFullscreen() {
  if (Platform.OS !== 'web' || !document.fullscreenElement) return;
  document.exitFullscreen().catch(() => undefined);
}

/** Avisa quando a pessoa sai pelo navegador, com Esc ou F11. */
export function onBrowserFullscreenExit(listener: () => void) {
  if (Platform.OS !== 'web') return () => undefined;
  const handleChange = () => {
    if (!document.fullscreenElement) listener();
  };
  document.addEventListener('fullscreenchange', handleChange);
  return () => document.removeEventListener('fullscreenchange', handleChange);
}
