import { useEffect } from 'react';
import Animated, {
  useAnimatedProps,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTimer } from '../studySessionTypes';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const MINUTE_MS = 60_000;
/** Ao completar a volta, o anel se esvazia neste tempo em vez de sumir. */
const DRAIN_MS = 700;

/** Quanto do anel está preenchido, de 0 a 1. */
function getRingFill(elapsedMs: number) {
  'worklet';
  const inMinute = elapsedMs % MINUTE_MS;
  const fill = inMinute / MINUTE_MS;
  if (elapsedMs < MINUTE_MS || inMinute >= DRAIN_MS) return fill;
  return Math.max(fill, (1 - inMinute / DRAIN_MS) ** 3);
}

/**
 * Anel que dá uma volta por minuto, começando do topo. A animação lê o relógio
 * a cada quadro, sem passar pelo React, para deslizar em vez de saltar.
 */
export function MinuteRing({
  timer,
  size,
}: {
  timer: StudyTimer | null;
  size: number;
}) {
  const { colors } = useTheme();
  const accumulatedMs = timer?.accumulatedMs ?? 0;
  const runningSince = timer?.runningSince ?? null;
  const elapsedMs = useSharedValue(accumulatedMs);
  const stroke = size * 0.035;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const frame = useFrameCallback(() => {
    if (runningSince === null) return;
    elapsedMs.set(accumulatedMs + Math.max(0, Date.now() - runningSince));
  }, false);

  useEffect(() => {
    frame.setActive(runningSince !== null);
    if (runningSince === null) elapsedMs.set(accumulatedMs);
    return () => frame.setActive(false);
  }, [accumulatedMs, elapsedMs, frame, runningSince]);

  const animatedProps = useAnimatedProps(() => {
    const fill = getRingFill(elapsedMs.get());
    return {
      strokeDashoffset: circumference * (1 - fill),
      // Vazio, a ponta arredondada ainda apareceria como um pontinho.
      strokeOpacity: fill > 0 ? 1 : 0,
    };
  });

  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={colors.border}
        strokeWidth={stroke}
        fill="none"
      />
      <AnimatedCircle
        animatedProps={animatedProps}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={colors.primaryLight}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={[circumference, circumference]}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        fill="none"
      />
    </Svg>
  );
}
