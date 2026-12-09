import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

interface AnimatedModalProps {
  visible: boolean;
  onRequestClose: () => void;
  backdropDisabled?: boolean;
  variant?: 'dialog' | 'sheet' | 'drawer';
  keyboardAvoiding?: boolean;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

export function AnimatedModal({
  visible,
  onRequestClose,
  backdropDisabled = false,
  variant = 'dialog',
  keyboardAvoiding = false,
  overlay,
  children,
}: AnimatedModalProps) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: variant === 'sheet' ? 240 : variant === 'drawer' ? 230 : 210,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [progress, variant, visible]);

  const blurClass = Platform.OS === 'web' ? 'dev-backdrop-soft' : '';

  const animatedStyle =
    variant === 'drawer'
      ? {
          height: '100%' as const,
          opacity: progress,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [-280, 0],
              }),
            },
          ],
        }
      : variant === 'sheet'
      ? {
          width: '100%' as const,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [56, 0],
              }),
            },
          ],
        }
      : {
          width: '100%' as const,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.95, 1],
              }),
            },
          ],
        };

  const content = (
    <Animated.View pointerEvents="box-none" style={animatedStyle}>
      {children}
    </Animated.View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onRequestClose}
    >
      <View
        className={
          variant === 'drawer'
            ? 'flex-1 flex-row justify-start'
            : variant === 'sheet'
              ? 'flex-1 justify-end'
              : 'flex-1 items-center justify-center px-4 py-6'
        }
      >
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
          <View className={`flex-1 bg-black/55 ${blurClass}`}>
            <Pressable
              accessible={false}
              disabled={backdropDisabled}
              onPress={onRequestClose}
              className="flex-1"
            />
          </View>
        </Animated.View>

        {keyboardAvoiding && variant === 'dialog' ? (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            pointerEvents="box-none"
            style={{
              flex: 1,
              width: '100%',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {content}
          </KeyboardAvoidingView>
        ) : (
          content
        )}

        {overlay}
      </View>
    </Modal>
  );
}
