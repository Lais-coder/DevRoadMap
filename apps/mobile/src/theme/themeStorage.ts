import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DARK_THEMES,
  DEFAULT_APPEARANCE_SETTINGS,
  LIGHT_THEMES,
  type AppearanceSettings,
  type BackdropBlurLevel,
  type ThemeMode,
} from './themeCatalog';

const THEME_STORAGE_KEY = '@devroadmap/theme-settings/v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'auto' || value === 'light' || value === 'dark';
}

function isBackdropBlurLevel(value: unknown): value is BackdropBlurLevel {
  return value === 'off' || value === 'soft' || value === 'intense';
}

/** Troca pelo padrão o que faltar ou não existir nesta versão do app. */
export function parseAppearanceSettings(parsed: unknown): AppearanceSettings {
  if (!isRecord(parsed)) return DEFAULT_APPEARANCE_SETTINGS;

  const mode = isThemeMode(parsed.mode)
    ? parsed.mode
    : DEFAULT_APPEARANCE_SETTINGS.mode;
  const darkThemeId =
    typeof parsed.darkThemeId === 'string' &&
    DARK_THEMES.some((theme) => theme.id === parsed.darkThemeId)
      ? parsed.darkThemeId
      : DEFAULT_APPEARANCE_SETTINGS.darkThemeId;
  const lightThemeId =
    typeof parsed.lightThemeId === 'string' &&
    LIGHT_THEMES.some((theme) => theme.id === parsed.lightThemeId)
      ? parsed.lightThemeId
      : DEFAULT_APPEARANCE_SETTINGS.lightThemeId;
  const backdropBlur = isBackdropBlurLevel(parsed.backdropBlur)
    ? parsed.backdropBlur
    : DEFAULT_APPEARANCE_SETTINGS.backdropBlur;
  const ambientGlow =
    typeof parsed.ambientGlow === 'boolean'
      ? parsed.ambientGlow
      : DEFAULT_APPEARANCE_SETTINGS.ambientGlow;

  return {
    mode,
    darkThemeId,
    lightThemeId,
    backdropBlur,
    ambientGlow,
  };
}

export async function loadAppearanceSettings(): Promise<AppearanceSettings> {
  try {
    const raw = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (raw === null) return DEFAULT_APPEARANCE_SETTINGS;
    return parseAppearanceSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_APPEARANCE_SETTINGS;
  }
}

export async function saveAppearanceSettings(
  settings: AppearanceSettings,
): Promise<void> {
  await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(settings));
}
