import { vars } from 'nativewind';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform, View } from 'react-native';

import {
  buildThemeCssVars,
  DEFAULT_APPEARANCE_SETTINGS,
  getThemeById,
  type AppearanceSettings,
  type BackdropBlurLevel,
  type ThemeColors,
  type ThemeDefinition,
  type ThemeMode,
} from './themeCatalog';
import {
  loadAppearanceSettings,
  saveAppearanceSettings,
} from './themeStorage';

interface ThemeContextValue {
  settings: AppearanceSettings;
  activeTheme: ThemeDefinition;
  effectiveMode: 'light' | 'dark';
  /** `placeholder`: mais claro, para o campo não parecer preenchido. */
  colors: ThemeColors & { placeholder: string };
  isLoaded: boolean;
  setMode: (mode: ThemeMode) => Promise<void>;
  setDarkThemeId: (id: string) => Promise<void>;
  setLightThemeId: (id: string) => Promise<void>;
  setBackdropBlur: (level: BackdropBlurLevel) => Promise<void>;
  setAmbientGlow: (enabled: boolean) => Promise<void>;
  toggleLightDark: () => Promise<void>;
  resetAppearance: () => Promise<void>;
  /** Troca tudo de uma vez, com a aparência que veio da conta. */
  applySettings: (settings: AppearanceSettings) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveAutoScheme(now = new Date()): 'light' | 'dark' {
  const hour = now.getHours();
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

export function ThemeProvider({ children }: React.PropsWithChildren) {
  const [settings, setSettings] = useState<AppearanceSettings>(
    DEFAULT_APPEARANCE_SETTINGS,
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [autoScheme, setAutoScheme] = useState<'light' | 'dark'>(() =>
    resolveAutoScheme(),
  );
  const settingsRef = useRef<AppearanceSettings>(DEFAULT_APPEARANCE_SETTINGS);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let isMounted = true;
    loadAppearanceSettings()
      .then((loaded) => {
        if (!isMounted) return;
        settingsRef.current = loaded;
        setSettings(loaded);
      })
      .finally(() => {
        if (isMounted) setIsLoaded(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (settings.mode !== 'auto') return;
    const interval = setInterval(() => {
      setAutoScheme(resolveAutoScheme());
    }, 60_000);
    return () => clearInterval(interval);
  }, [settings.mode]);

  const updateSettings = useCallback(
    (updater: (current: AppearanceSettings) => AppearanceSettings) => {
      const next = updater(settingsRef.current);
      settingsRef.current = next;
      setSettings(next);

      const operation = writeQueueRef.current.then(() =>
        saveAppearanceSettings(next),
      );
      writeQueueRef.current = operation.catch(() => undefined);
      return operation;
    },
    [],
  );

  const effectiveMode: 'light' | 'dark' =
    settings.mode === 'auto' ? autoScheme : settings.mode;

  const activeTheme = useMemo(
    () =>
      getThemeById(
        effectiveMode === 'light'
          ? settings.lightThemeId
          : settings.darkThemeId,
        effectiveMode,
      ),
    [effectiveMode, settings.darkThemeId, settings.lightThemeId],
  );

  const cssVarsMap = useMemo(
    () => buildThemeCssVars(activeTheme.colors),
    [activeTheme.colors],
  );

  const nativeWindVars = useMemo(() => vars(cssVarsMap), [cssVarsMap]);

  // Sincroniza as variáveis CSS no :root na web para que portais (Modais) herdem o tema ativo.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const rootStyle = document.documentElement.style;
    for (const [key, value] of Object.entries(cssVarsMap)) {
      rootStyle.setProperty(key, value);
    }
    document.body.style.backgroundColor = activeTheme.colors.background;
  }, [activeTheme.colors.background, cssVarsMap]);

  const setMode = useCallback(
    (mode: ThemeMode) => {
      if (mode === 'auto') {
        setAutoScheme(resolveAutoScheme());
      }
      return updateSettings((current) => ({ ...current, mode }));
    },
    [updateSettings],
  );

  const setDarkThemeId = useCallback(
    (darkThemeId: string) =>
      updateSettings((current) => ({ ...current, darkThemeId })),
    [updateSettings],
  );

  const setLightThemeId = useCallback(
    (lightThemeId: string) =>
      updateSettings((current) => ({ ...current, lightThemeId })),
    [updateSettings],
  );

  const setBackdropBlur = useCallback(
    (backdropBlur: BackdropBlurLevel) =>
      updateSettings((current) => ({ ...current, backdropBlur })),
    [updateSettings],
  );

  const setAmbientGlow = useCallback(
    (ambientGlow: boolean) =>
      updateSettings((current) => ({ ...current, ambientGlow })),
    [updateSettings],
  );

  const toggleLightDark = useCallback(
    () =>
      updateSettings((current) => {
        const currentEffective =
          current.mode === 'auto' ? resolveAutoScheme() : current.mode;
        return {
          ...current,
          mode: currentEffective === 'dark' ? 'light' : 'dark',
        };
      }),
    [updateSettings],
  );

  const resetAppearance = useCallback(
    () => updateSettings(() => DEFAULT_APPEARANCE_SETTINGS),
    [updateSettings],
  );

  const applySettings = useCallback(
    (next: AppearanceSettings) => {
      if (next.mode === 'auto') setAutoScheme(resolveAutoScheme());
      updateSettings(() => next).catch(() => undefined);
    },
    [updateSettings],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      settings,
      activeTheme,
      effectiveMode,
      colors: {
        ...activeTheme.colors,
        placeholder: `${activeTheme.colors.textSecondary}80`,
      },
      isLoaded,
      setMode,
      setDarkThemeId,
      setLightThemeId,
      setBackdropBlur,
      setAmbientGlow,
      toggleLightDark,
      resetAppearance,
      applySettings,
    }),
    [
      settings,
      activeTheme,
      effectiveMode,
      isLoaded,
      setMode,
      setDarkThemeId,
      setLightThemeId,
      setBackdropBlur,
      setAmbientGlow,
      toggleLightDark,
      resetAppearance,
      applySettings,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={nativeWindVars} className="flex-1 bg-dev-background">
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider.');
  }
  return context;
}
