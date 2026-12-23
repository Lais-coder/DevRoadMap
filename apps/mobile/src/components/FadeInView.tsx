import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

interface FadeInViewProps {
  children: React.ReactNode;
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
  offsetY?: number;
  duration?: number;
}

export function FadeInView({
  children,
  fill = false,
  style,
  offsetY = 8,
  duration = 220,
}: FadeInViewProps) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [duration, progress]);

  return (
    <Animated.View
      style={[
        fill ? { flex: 1, minWidth: 0 } : undefined,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [offsetY, 0],
              }),
            },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
