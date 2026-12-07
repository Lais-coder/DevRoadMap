import palette from './palette.json';

export const colors = {
  background: palette.background,
  surface: palette.surface,
  surfaceSecondary: palette.secondary,
  primary: palette.primary,
  primaryLight: palette.primaryLight,
  lavender: palette.lavender,
  text: palette.text,
  textSecondary: palette.textSecondary,
  border: palette.border,
  success: palette.success,
  onPrimary: palette['on-primary'],
  danger: palette.danger,
  onDanger: palette['on-danger'],
} as const;
