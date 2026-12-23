import { useEffect } from 'react';
import { Platform } from 'react-native';

/** Na web instalada, pinta a barra do sistema com a cor de fundo do tema. */
export function useBrowserThemeColor(color: string) {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', color);
  }, [color]);
}
