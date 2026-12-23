import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { Minimize2 } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../../theme/ThemeProvider';
import {
  exitBrowserFullscreen,
  onBrowserFullscreenExit,
} from '../browserFullscreen';
import type { ClockView, StudyTimer } from '../studySessionTypes';
import { Stopwatch } from './Stopwatch';

const KEEP_AWAKE_TAG = 'study-fullscreen';
const ENTER_MS = 320;
const EXIT_MS = 240;

interface StudyFullscreenProps {
  timer: StudyTimer | null;
  view: ClockView;
  /** Chamado quando a animação de saída termina. */
  onClosed: () => void;
  /** Botão que troca a aparência, no canto oposto ao de sair. */
  viewToggle: React.ReactNode;
  status: React.ReactNode;
  /** Botões e avisos, abaixo do cronômetro. */
  children: React.ReactNode;
}

/** Só o cronômetro, sem menu nem totais. Monte apenas enquanto estiver aberto. */
export function StudyFullscreen({
  timer,
  view,
  onClosed,
  viewToggle,
  status,
  children,
}: StudyFullscreenProps) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isRunning = timer !== null && timer.runningSince !== null;

  const isMotionReduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const isClosingRef = useRef(false);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: isMotionReduced ? 0 : ENTER_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [isMotionReduced, progress]);

  /** Sair pelo botão, pelo voltar do aparelho ou pelo navegador passa aqui. */
  const close = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    exitBrowserFullscreen();
    Animated.timing(progress, {
      toValue: 0,
      duration: isMotionReduced ? 0 : EXIT_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(onClosed);
  }, [isMotionReduced, onClosed, progress]);

  useEffect(() => onBrowserFullscreenExit(close), [close]);
  useEffect(() => exitBrowserFullscreen, []);

  // Com o tempo rodando, a tela não apaga sozinha.
  useEffect(() => {
    if (!isRunning) return;
    const activation = activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    activation.catch(() => undefined);
    return () => {
      activation
        .then(() => deactivateKeepAwake(KEEP_AWAKE_TAG))
        .catch(() => undefined);
    };
  }, [isRunning]);

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <StatusBar hidden />
      {/* O fundo só aparece e some; o conteúdo também cresce e encolhe. */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <View className="flex-1 bg-dev-background" />
      </Animated.View>
      <Animated.View
        style={{
          flex: 1,
          opacity: progress,
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.85, 1],
              }),
            },
          ],
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingLeft: insets.left + 16,
          paddingRight: insets.right + 16,
        }}
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sair da tela cheia"
            onPress={close}
            className="h-11 w-11 items-center justify-center rounded-xl border border-dev-border bg-dev-surface active:opacity-80"
          >
            <Minimize2 color={colors.textSecondary} size={18} />
          </Pressable>
          {viewToggle}
        </View>
        <View className="flex-1 items-center justify-center gap-3">
          {status}
          <Stopwatch
            timer={timer}
            view={view}
            maxFontSize={Math.min(320, height * 0.42)}
            maxCircleSize={Math.min(640, height * 0.58)}
          />
          {children}
        </View>
      </Animated.View>
    </Modal>
  );
}
