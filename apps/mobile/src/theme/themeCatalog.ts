export type ThemeMode = 'auto' | 'light' | 'dark';
export type BackdropBlurLevel = 'off' | 'soft' | 'intense';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  primary: string;
  primaryLight: string;
  lavender: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  onPrimary: string;
  danger: string;
  onDanger: string;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  scheme: 'dark' | 'light';
  isThematic?: boolean;
  hasStarfield?: boolean;
  colors: ThemeColors;
  glowPrimary: string;
  glowSecondary: string;
  preview: {
    canvas: string;
    bar: string;
    accent: string;
  };
}

export interface AppearanceSettings {
  mode: ThemeMode;
  darkThemeId: string;
  lightThemeId: string;
  backdropBlur: BackdropBlurLevel;
  ambientGlow: boolean;
}

export const DARK_THEMES: ThemeDefinition[] = [
  {
    id: 'devroadmap-dark',
    name: 'DevRoadmap Sálvia',
    description:
      'Base escura padrão do DevRoadmap com destaque verde sálvia equilibrado.',
    scheme: 'dark',
    colors: {
      background: '#121416',
      surface: '#191C20',
      surfaceSecondary: '#22262B',
      primary: '#8BAA98',
      primaryLight: '#8BAA98',
      lavender: '#A29BB8',
      text: '#E4E7EB',
      textSecondary: '#9BA3AF',
      border: '#30363D',
      success: '#8BAA98',
      onPrimary: '#18211B',
      danger: '#C58F8F',
      onDanger: '#211616',
    },
    glowPrimary: '#8BAA98',
    glowSecondary: '#A29BB8',
    preview: {
      canvas: '#181B1F',
      bar: '#272C33',
      accent: '#8BAA98',
    },
  },
  {
    id: 'graphite-dark',
    name: 'Grafite Escuro',
    description:
      'Fundo #191919 com superfícies neutras e contrastes monocromáticos suaves.',
    scheme: 'dark',
    colors: {
      background: '#191919',
      surface: '#222224',
      surfaceSecondary: '#2C2C30',
      primary: '#94A3B8',
      primaryLight: '#CBD5E1',
      lavender: '#A1A1AA',
      text: '#F4F4F5',
      textSecondary: '#A1A1AA',
      border: '#34343A',
      success: '#86EFAC',
      onPrimary: '#18181B',
      danger: '#FCA5A5',
      onDanger: '#2A1212',
    },
    glowPrimary: '#94A3B8',
    glowSecondary: '#52525B',
    preview: {
      canvas: '#1F1F22',
      bar: '#2D2D32',
      accent: '#94A3B8',
    },
  },
  {
    id: 'dark-matter',
    name: 'Dark Matter',
    description:
      'Paleta quase preta para foco noturno profundo e conforto visual máximo.',
    scheme: 'dark',
    colors: {
      background: '#090B0E',
      surface: '#111419',
      surfaceSecondary: '#1A1F27',
      primary: '#A5B4FC',
      primaryLight: '#C7D2FE',
      lavender: '#C4B5FD',
      text: '#F1F5F9',
      textSecondary: '#94A3B8',
      border: '#232934',
      success: '#6EE7B7',
      onPrimary: '#11162B',
      danger: '#FDA4AF',
      onDanger: '#281116',
    },
    glowPrimary: '#A5B4FC',
    glowSecondary: '#6366F1',
    preview: {
      canvas: '#0D1016',
      bar: '#1B212C',
      accent: '#A5B4FC',
    },
  },
  {
    id: 'contrast-dark',
    name: 'Escuro Contraste',
    description:
      'Fundo escuro com destaque em branco nítido para leitura imediata em quadros.',
    scheme: 'dark',
    colors: {
      background: '#121214',
      surface: '#1C1C20',
      surfaceSecondary: '#29292F',
      primary: '#F4F4F5',
      primaryLight: '#FFFFFF',
      lavender: '#D4D4D8',
      text: '#FFFFFF',
      textSecondary: '#B4B4BC',
      border: '#3A3A42',
      success: '#86EFAC',
      onPrimary: '#121214',
      danger: '#F87171',
      onDanger: '#240B0B',
    },
    glowPrimary: '#E4E4E7',
    glowSecondary: '#71717A',
    preview: {
      canvas: '#17171B',
      bar: '#FFFFFF',
      accent: '#F4F4F5',
    },
  },
  {
    id: 'cyan-design-dark',
    name: 'Design Escuro',
    description:
      'Superfícies profundas (#0E1013) com ciano vibrante e contraste limpo.',
    scheme: 'dark',
    colors: {
      background: '#0E1013',
      surface: '#151920',
      surfaceSecondary: '#1F2530',
      primary: '#53C4F4',
      primaryLight: '#7DD3FC',
      lavender: '#A5B4FC',
      text: '#F0F6FC',
      textSecondary: '#94A3B8',
      border: '#2A3240',
      success: '#5EEAD4',
      onPrimary: '#081A24',
      danger: '#FDA4AF',
      onDanger: '#2B1217',
    },
    glowPrimary: '#53C4F4',
    glowSecondary: '#0284C7',
    preview: {
      canvas: '#13171E',
      bar: '#222A36',
      accent: '#53C4F4',
    },
  },
  {
    id: 'galaxy-dark',
    name: 'Uma galáxia distante',
    description:
      'Fundo espacial escuro com amarelo dourado e azul de hiperespaço.',
    scheme: 'dark',
    isThematic: true,
    hasStarfield: true,
    colors: {
      background: '#07090F',
      surface: '#10131E',
      surfaceSecondary: '#1A1F30',
      primary: '#FACC15',
      primaryLight: '#FDE047',
      lavender: '#60A5FA',
      text: '#F8FAFC',
      textSecondary: '#94A3B8',
      border: '#272E42',
      success: '#4ADE80',
      onPrimary: '#1A1504',
      danger: '#FB7185',
      onDanger: '#2B0D14',
    },
    glowPrimary: '#FACC15',
    glowSecondary: '#3B82F6',
    preview: {
      canvas: '#0C0F19',
      bar: '#1B2134',
      accent: '#FACC15',
    },
  },
  {
    id: 'pink-dark',
    name: 'Rosa Escuro',
    description:
      'Fundo escuro com toque de vinho e destaque rosa suave.',
    scheme: 'dark',
    colors: {
      background: '#171115',
      surface: '#20181D',
      surfaceSecondary: '#2D2229',
      primary: '#F08DB5',
      primaryLight: '#F7AECB',
      lavender: '#C4A5DE',
      text: '#F7ECF1',
      textSecondary: '#B9A3AE',
      border: '#42323B',
      success: '#86D3A5',
      onPrimary: '#30101F',
      danger: '#FF9A85',
      onDanger: '#2E110B',
    },
    glowPrimary: '#F08DB5',
    glowSecondary: '#C4A5DE',
    preview: {
      canvas: '#1C151A',
      bar: '#34272F',
      accent: '#F08DB5',
    },
  },
  {
    id: 'lilac-dark',
    name: 'Lilás Escuro',
    description:
      'Fundo escuro arroxeado e destaque lilás, confortável à noite.',
    scheme: 'dark',
    colors: {
      background: '#131118',
      surface: '#1B1822',
      surfaceSecondary: '#282333',
      primary: '#B79CF0',
      primaryLight: '#CDB9F7',
      lavender: '#E3A6CF',
      text: '#F0ECF8',
      textSecondary: '#AAA0BC',
      border: '#3A3348',
      success: '#86D3A5',
      onPrimary: '#1E1233',
      danger: '#FDA4AF',
      onDanger: '#2B1217',
    },
    glowPrimary: '#B79CF0',
    glowSecondary: '#E3A6CF',
    preview: {
      canvas: '#17141E',
      bar: '#2E283B',
      accent: '#B79CF0',
    },
  },
];

export const LIGHT_THEMES: ThemeDefinition[] = [
  {
    id: 'devroadmap-light',
    name: 'DevRoadmap Claro',
    description:
      'Superfícies claras com toque sálvia para estudar durante o dia.',
    scheme: 'light',
    colors: {
      background: '#F4F6F5',
      surface: '#FFFFFF',
      surfaceSecondary: '#E8EEEB',
      primary: '#3D7A5A',
      primaryLight: '#2F684B',
      lavender: '#6E638C',
      text: '#161C19',
      textSecondary: '#56635C',
      border: '#D3DDD7',
      success: '#2E7D54',
      onPrimary: '#FFFFFF',
      danger: '#C25959',
      onDanger: '#FFFFFF',
    },
    glowPrimary: '#8BAA98',
    glowSecondary: '#A29BB8',
    preview: {
      canvas: '#EDF2EF',
      bar: '#FFFFFF',
      accent: '#3D7A5A',
    },
  },
  {
    id: 'clean-light',
    name: 'Papel Claro',
    description:
      'Superfícies neutras e limpas para ambientes bem iluminados.',
    scheme: 'light',
    colors: {
      background: '#F5F5F7',
      surface: '#FFFFFF',
      surfaceSecondary: '#EAECEF',
      primary: '#334155',
      primaryLight: '#1E293B',
      lavender: '#64748B',
      text: '#111827',
      textSecondary: '#525B6B',
      border: '#D8DCE3',
      success: '#16A34A',
      onPrimary: '#FFFFFF',
      danger: '#DC2626',
      onDanger: '#FFFFFF',
    },
    glowPrimary: '#94A3B8',
    glowSecondary: '#CBD5E1',
    preview: {
      canvas: '#ECEEF2',
      bar: '#FFFFFF',
      accent: '#334155',
    },
  },
  {
    id: 'design-light',
    name: 'Design Claro',
    description:
      'Superfícies suaves (#F6F8FB) com azul petróleo (#006B8F) e alto contraste.',
    scheme: 'light',
    colors: {
      background: '#F6F8FB',
      surface: '#FFFFFF',
      surfaceSecondary: '#E9EEF5',
      primary: '#006B8F',
      primaryLight: '#005A78',
      lavender: '#5B6EA6',
      text: '#0F172A',
      textSecondary: '#475569',
      border: '#D4DEE9',
      success: '#0D9488',
      onPrimary: '#FFFFFF',
      danger: '#E11D48',
      onDanger: '#FFFFFF',
    },
    glowPrimary: '#38BDF8',
    glowSecondary: '#006B8F',
    preview: {
      canvas: '#EDF2F7',
      bar: '#FFFFFF',
      accent: '#006B8F',
    },
  },
  {
    id: 'bikini-bottom',
    name: 'Fenda do Bikini',
    description:
      'Paleta clara ensolarada, cantos suaves e verde-água de recife.',
    scheme: 'light',
    isThematic: true,
    colors: {
      background: '#FDF8E1',
      surface: '#FFFDF2',
      surfaceSecondary: '#F4ECC5',
      primary: '#0D9488',
      primaryLight: '#0F766E',
      lavender: '#7C6FA6',
      text: '#1E293B',
      textSecondary: '#57636B',
      border: '#E5DAA8',
      success: '#0D9488',
      onPrimary: '#FFFFFF',
      danger: '#D9534F',
      onDanger: '#FFFFFF',
    },
    glowPrimary: '#FDE047',
    glowSecondary: '#2DD4BF',
    preview: {
      canvas: '#FAF0C4',
      bar: '#FFFDF4',
      accent: '#0D9488',
    },
  },
  {
    id: 'pink-light',
    name: 'Rosa Claro',
    description:
      'Superfícies claras com fundo rosado e destaque rosa intenso.',
    scheme: 'light',
    colors: {
      background: '#FCF4F7',
      surface: '#FFFFFF',
      surfaceSecondary: '#F8E4EC',
      primary: '#C02D6B',
      primaryLight: '#A3245A',
      lavender: '#7E5A9B',
      text: '#2A1620',
      textSecondary: '#6B4F5B',
      border: '#EBCFDA',
      success: '#246B46',
      onPrimary: '#FFFFFF',
      danger: '#B42318',
      onDanger: '#FFFFFF',
    },
    glowPrimary: '#F08DB5',
    glowSecondary: '#D9B8EA',
    preview: {
      canvas: '#F9E8EF',
      bar: '#FFFFFF',
      accent: '#C02D6B',
    },
  },
  {
    id: 'lilac-light',
    name: 'Lilás Claro',
    description:
      'Superfícies claras com fundo lilás e destaque roxo suave.',
    scheme: 'light',
    colors: {
      background: '#F8F5FC',
      surface: '#FFFFFF',
      surfaceSecondary: '#ECE4F7',
      primary: '#7C4DBD',
      primaryLight: '#653BA1',
      lavender: '#A14D86',
      text: '#1E1729',
      textSecondary: '#5C5170',
      border: '#DCD0EC',
      success: '#246B46',
      onPrimary: '#FFFFFF',
      danger: '#B02C40',
      onDanger: '#FFFFFF',
    },
    glowPrimary: '#B79CF0',
    glowSecondary: '#F0B6D8',
    preview: {
      canvas: '#F0E9F9',
      bar: '#FFFFFF',
      accent: '#7C4DBD',
    },
  },
];

export const ALL_THEMES: ThemeDefinition[] = [...DARK_THEMES, ...LIGHT_THEMES];

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  mode: 'dark',
  darkThemeId: 'devroadmap-dark',
  lightThemeId: 'devroadmap-light',
  backdropBlur: 'soft',
  ambientGlow: true,
};

export function isSameAppearance(a: AppearanceSettings, b: AppearanceSettings) {
  return (
    a.mode === b.mode &&
    a.darkThemeId === b.darkThemeId &&
    a.lightThemeId === b.lightThemeId &&
    a.backdropBlur === b.backdropBlur &&
    a.ambientGlow === b.ambientGlow
  );
}

export function getThemeById(
  id: string,
  fallbackScheme: 'dark' | 'light',
): ThemeDefinition {
  const list = fallbackScheme === 'light' ? LIGHT_THEMES : DARK_THEMES;
  return list.find((theme) => theme.id === id) ?? list[0];
}

export function hexToRgbChannels(hex: string): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) {
    return '0 0 0';
  }
  return `${r} ${g} ${b}`;
}

export function buildThemeCssVars(themeColors: ThemeColors): Record<string, string> {
  return {
    '--dev-background': hexToRgbChannels(themeColors.background),
    '--dev-surface': hexToRgbChannels(themeColors.surface),
    '--dev-secondary': hexToRgbChannels(themeColors.surfaceSecondary),
    '--dev-primary': hexToRgbChannels(themeColors.primary),
    '--dev-primary-light': hexToRgbChannels(themeColors.primaryLight),
    '--dev-lavender': hexToRgbChannels(themeColors.lavender),
    '--dev-text': hexToRgbChannels(themeColors.text),
    '--dev-text-secondary': hexToRgbChannels(themeColors.textSecondary),
    '--dev-border': hexToRgbChannels(themeColors.border),
    '--dev-success': hexToRgbChannels(themeColors.success),
    '--dev-on-primary': hexToRgbChannels(themeColors.onPrimary),
    '--dev-danger': hexToRgbChannels(themeColors.danger),
    '--dev-on-danger': hexToRgbChannels(themeColors.onDanger),
  };
}
