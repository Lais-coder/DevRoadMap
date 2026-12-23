import { Pause, Timer } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { STUDY_TRACK_MAP } from '../../tracks/trackTypes';
import { openStudyMode } from '../openStudyMode';
import { formatClock, type StudyTimer } from '../studySessionTypes';
import { useStudyTimer } from '../StudyTimerProvider';
import { useElapsedSeconds } from '../useElapsedSeconds';

interface OpenTimerIndicatorProps {
  /** `row` no menu, `icon` no menu recolhido e `pill` no topo do celular. */
  variant: 'row' | 'icon' | 'pill';
  onNavigate?: () => void;
}

/** Aviso de que há um cronômetro aberto. O toque leva ao modo estudo dele. */
export function OpenTimerIndicator(props: OpenTimerIndicatorProps) {
  const { timer } = useStudyTimer();
  return timer ? <Indicator timer={timer} {...props} /> : null;
}

function Indicator({
  timer,
  variant,
  onNavigate,
}: OpenTimerIndicatorProps & { timer: StudyTimer }) {
  const { colors } = useTheme();
  const clock = formatClock(useElapsedSeconds(timer));
  const track = STUDY_TRACK_MAP[timer.track];
  const isRunning = timer.runningSince !== null;
  const Icon = isRunning ? Timer : Pause;
  const color = isRunning ? colors.primaryLight : colors.textSecondary;
  const textColor = isRunning
    ? 'text-dev-primaryLight'
    : 'text-dev-textSecondary';

  const clockText = (
    <Text
      numberOfLines={1}
      className={`text-right text-[13px] ${textColor}`}
      style={{ minWidth: 58, fontVariant: ['tabular-nums'] }}
    >
      {clock}
    </Text>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Cronômetro ${isRunning ? 'rodando' : 'pausado'} em ${track.label}, ${clock}. Abrir modo estudo`}
      onPress={() => {
        openStudyMode(timer.track);
        onNavigate?.();
      }}
      className={[
        'min-h-10 flex-row items-center rounded-xl border border-dev-border bg-dev-secondary active:opacity-75',
        variant === 'row'
          ? 'gap-3 px-3 py-2'
          : variant === 'pill'
            ? 'gap-1 px-2.5'
            : 'justify-center px-2',
      ].join(' ')}
    >
      <Icon color={color} size={variant === 'pill' ? 15 : 17} />
      {variant === 'row' ? (
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-[13px] text-dev-text">
            {track.label}
          </Text>
          <Text
            numberOfLines={1}
            className="text-[11px] text-dev-textSecondary"
          >
            {isRunning ? 'Estudando agora' : 'Pausado'}
          </Text>
        </View>
      ) : null}
      {variant === 'icon' ? null : clockText}
    </Pressable>
  );
}
