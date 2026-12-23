import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../../../components/AppText';
import {
  formatClock,
  getElapsedSeconds,
  type ClockView,
  type StudyTimer,
} from '../studySessionTypes';
import { MinuteRing } from './MinuteRing';

/** Largura de cada caractere em relação ao tamanho da letra. */
const DIGIT_WIDTH = 0.66;
const COLON_WIDTH = 0.3;
const CLOCK_WIDTH = DIGIT_WIDTH * 6 + COLON_WIDTH * 2;
const MAX_FONT_SIZE = 168;
const MAX_CIRCLE_SIZE = 380;
/** Parte do diâmetro que os números ocupam dentro do círculo. */
const CIRCLE_TEXT_WIDTH = 0.76;

/** Cronômetro que ocupa a largura disponível. Só ele redesenha a cada tique. */
export function Stopwatch({
  timer,
  view,
}: {
  timer: StudyTimer | null;
  view: ClockView;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [width, setWidth] = useState(0);
  const accumulatedMs = timer?.accumulatedMs ?? 0;
  const runningSince = timer?.runningSince ?? null;
  const isRunning = runningSince !== null;

  useEffect(() => {
    if (runningSince === null) return;
    // Acorda logo após cada segundo virar, para os números trocarem no ritmo.
    const tick = () => {
      const current = Date.now();
      const elapsedMs = accumulatedMs + Math.max(0, current - runningSince);
      setNow(current);
      timeout = setTimeout(tick, 1005 - (elapsedMs % 1000));
    };
    let timeout = setTimeout(tick, 0);
    return () => clearTimeout(timeout);
  }, [accumulatedMs, runningSince]);

  const elapsed = timer ? getElapsedSeconds(timer, now) : 0;
  const clock = formatClock(elapsed);
  const isCircle = view === 'circle';
  const size = Math.min(MAX_CIRCLE_SIZE, width);
  const fontSize = Math.min(
    MAX_FONT_SIZE,
    Math.floor((isCircle ? size * CIRCLE_TEXT_WIDTH : width) / CLOCK_WIDTH),
  );

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`Tempo de estudo: ${clock}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className="w-full flex-row items-center justify-center"
      style={{
        minHeight: isCircle ? size : fontSize * 1.2,
        marginVertical: 12,
      }}
    >
      {isCircle && width > 0 ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', width: size, height: size }}
        >
          <MinuteRing timer={timer} size={size} />
        </View>
      ) : null}
      {/* Largura fixa por dígito, para os números não pularem. */}
      {width > 0
        ? clock.split('').map((character, index) => (
            <Text
              key={index}
              allowFontScaling={false}
              className={`text-center ${isRunning ? 'text-dev-primaryLight' : 'text-dev-text'}`}
              style={{
                width:
                  fontSize * (character === ':' ? COLON_WIDTH : DIGIT_WIDTH),
                fontSize,
                lineHeight: fontSize * 1.2,
              }}
            >
              {character}
            </Text>
          ))
        : null}
    </View>
  );
}
