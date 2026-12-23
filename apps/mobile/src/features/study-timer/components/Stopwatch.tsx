import { useState } from 'react';
import { View } from 'react-native';

import { Text } from '../../../components/AppText';
import {
  formatClock,
  type ClockView,
  type StudyTimer,
} from '../studySessionTypes';
import { useElapsedSeconds } from '../useElapsedSeconds';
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
  maxFontSize = MAX_FONT_SIZE,
  maxCircleSize = MAX_CIRCLE_SIZE,
}: {
  timer: StudyTimer | null;
  view: ClockView;
  maxFontSize?: number;
  maxCircleSize?: number;
}) {
  const [width, setWidth] = useState(0);
  const isRunning = timer !== null && timer.runningSince !== null;
  const clock = formatClock(useElapsedSeconds(timer));
  const isCircle = view === 'circle';
  const size = Math.min(maxCircleSize, width);
  const fontSize = Math.min(
    maxFontSize,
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
