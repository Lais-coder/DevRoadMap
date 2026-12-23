import { useTheme } from '../../../theme/ThemeProvider';

/**
 * Cores do bloco de maior destaque da Agenda (dia selecionado e botão
 * principal): escuro no tema claro e a cor principal no tema escuro.
 */
export function useAccentBlock() {
  const { colors, effectiveMode } = useTheme();
  return effectiveMode === 'light'
    ? {
        box: 'bg-dev-text',
        text: 'text-dev-background',
        icon: colors.background,
      }
    : {
        box: 'bg-dev-primary',
        text: 'text-dev-on-primary',
        icon: colors.onPrimary,
      };
}
