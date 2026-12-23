import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './AppText';

export const APP_NAME = 'Meu Foco';
export const APP_TAGLINE = 'PLANEJE · ESTUDE · EVOLUA';

/**
 * Símbolo do app: livro aberto com o ponto de foco. O mesmo desenho está nos
 * PNGs de `assets/` (ícone do celular e da aba do navegador).
 */
export function BrandMark({ size }: { size: number }) {
  const { colors, effectiveMode } = useTheme();
  const isDark = effectiveMode === 'dark';
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M32 34v21M32 34c-6-5-14-6.5-24-6.5V48c10 0 18 1.5 24 7 6-5.5 14-7 24-7V27.5c-10 0-18 1.5-24 6.5z"
        fill="none"
        stroke={colors.primaryLight}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx={32}
        cy={14}
        r={7}
        fill={isDark ? colors.text : colors.primaryLight}
        fillOpacity={isDark ? 1 : 0.6}
      />
    </Svg>
  );
}

/** Nome do app em duas cores. O tamanho vem de `className`. */
export function BrandName({ className }: { className: string }) {
  return (
    <Text
      numberOfLines={1}
      accessibilityLabel={APP_NAME}
      className={`font-extrabold text-dev-text ${className}`}
    >
      Meu <Text className="text-dev-primaryLight">Foco</Text>
    </Text>
  );
}
