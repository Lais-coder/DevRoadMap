import { Platform, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';

const STARFIELD_POINTS = [
  { x: 82, y: 110, r: 1.5, o: 0.55 },
  { x: 185, y: 65, r: 1.1, o: 0.4 },
  { x: 290, y: 210, r: 1.6, o: 0.6 },
  { x: 410, y: 95, r: 1.2, o: 0.45 },
  { x: 520, y: 165, r: 1.8, o: 0.65 },
  { x: 645, y: 72, r: 1.2, o: 0.5 },
  { x: 760, y: 145, r: 1.5, o: 0.55 },
  { x: 890, y: 110, r: 1.9, o: 0.7 },
  { x: 140, y: 340, r: 1.3, o: 0.45 },
  { x: 350, y: 420, r: 1.4, o: 0.5 },
  { x: 480, y: 310, r: 1.1, o: 0.38 },
  { x: 690, y: 380, r: 1.7, o: 0.62 },
  { x: 840, y: 325, r: 1.2, o: 0.42 },
  { x: 940, y: 450, r: 1.5, o: 0.55 },
  { x: 75, y: 580, r: 1.6, o: 0.58 },
  { x: 240, y: 650, r: 1.2, o: 0.45 },
  { x: 430, y: 560, r: 1.5, o: 0.5 },
  { x: 615, y: 690, r: 1.4, o: 0.48 },
  { x: 790, y: 610, r: 1.8, o: 0.66 },
  { x: 915, y: 740, r: 1.3, o: 0.42 },
  { x: 165, y: 845, r: 1.5, o: 0.52 },
  { x: 385, y: 890, r: 1.2, o: 0.44 },
  { x: 560, y: 830, r: 1.7, o: 0.6 },
  { x: 730, y: 920, r: 1.4, o: 0.48 },
  { x: 875, y: 870, r: 1.6, o: 0.56 },
] as const;

export function AmbientBackdrop() {
  const { activeTheme, effectiveMode, settings } = useTheme();
  const isBlurEnabled = settings.backdropBlur !== 'off';
  const isIntense = settings.backdropBlur === 'intense';

  const blurClass =
    Platform.OS === 'web' && isBlurEnabled
      ? isIntense
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';

  const veilClass = !isBlurEnabled
    ? ''
    : effectiveMode === 'dark'
      ? isIntense
        ? 'bg-black/45'
        : 'bg-black/25'
      : isIntense
        ? 'bg-black/10'
        : 'bg-black/5';

  return (
    <View
      pointerEvents="none"
      className="absolute inset-0 overflow-hidden bg-dev-background"
    >
      {settings.ambientGlow ? (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        >
          <Defs>
            <RadialGradient id="glow-primary" cx="84%" cy="16%" r="55%">
              <Stop
                offset="0%"
                stopColor={activeTheme.glowPrimary}
                stopOpacity={effectiveMode === 'dark' ? 0.24 : 0.28}
              />
              <Stop
                offset="60%"
                stopColor={activeTheme.glowPrimary}
                stopOpacity={effectiveMode === 'dark' ? 0.06 : 0.08}
              />
              <Stop
                offset="100%"
                stopColor={activeTheme.glowPrimary}
                stopOpacity={0}
              />
            </RadialGradient>
            <RadialGradient id="glow-secondary" cx="15%" cy="82%" r="55%">
              <Stop
                offset="0%"
                stopColor={activeTheme.glowSecondary}
                stopOpacity={effectiveMode === 'dark' ? 0.2 : 0.22}
              />
              <Stop
                offset="60%"
                stopColor={activeTheme.glowSecondary}
                stopOpacity={effectiveMode === 'dark' ? 0.05 : 0.06}
              />
              <Stop
                offset="100%"
                stopColor={activeTheme.glowSecondary}
                stopOpacity={0}
              />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="1000" height="1000" fill="url(#glow-primary)" />
          <Rect
            x="0"
            y="0"
            width="1000"
            height="1000"
            fill="url(#glow-secondary)"
          />
          {activeTheme.hasStarfield
            ? STARFIELD_POINTS.map((star, index) => (
                <Circle
                  key={index}
                  cx={star.x}
                  cy={star.y}
                  r={star.r}
                  fill="#FFFFFF"
                  opacity={star.o}
                />
              ))
            : null}
        </Svg>
      ) : null}

      {isBlurEnabled ? (
        <View className={`absolute inset-0 ${veilClass} ${blurClass}`} />
      ) : null}
    </View>
  );
}
