import { Check, ChevronDown } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ViewInstance } from 'react-native';

import { Text } from './AppText';
import { useTheme } from '../theme/ThemeProvider';

export interface JiraSelectOption<T extends string> {
  value: T;
  label: string;
  color: string;
}

interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface JiraSelectButtonProps<T extends string> {
  accessibilityLabel: string;
  options: readonly JiraSelectOption<T>[];
  value: T;
  open: boolean;
  onToggle: () => void;
  onSelect: (value: T) => void;
  fullWidth?: boolean;
}

export function JiraSelectButton<T extends string>({
  accessibilityLabel,
  options,
  value,
  open,
  onToggle,
  onSelect,
  fullWidth = false,
}: JiraSelectButtonProps<T>) {
  const { colors } = useTheme();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const triggerRef = useRef<ViewInstance | null>(null);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [menuAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!open || anchor === null) return;
    menuAnim.setValue(0);
    const animation = Animated.timing(menuAnim, {
      toValue: 1,
      duration: 150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [anchor, menuAnim, open]);

  const selected =
    options.find((option) => option.value === value) ?? options[0];

  function handlePressTrigger() {
    if (open) {
      onToggle();
      return;
    }

    if (triggerRef.current) {
      triggerRef.current.measureInWindow((x, y, width, height) => {
        setAnchor({ x, y, width, height });
        onToggle();
      });
    } else {
      onToggle();
    }
  }

  const menuWidth = anchor
    ? Math.min(Math.max(anchor.width, 220), Math.max(220, windowWidth - 24))
    : 240;
  const left = anchor
    ? Math.min(Math.max(12, anchor.x), Math.max(12, windowWidth - menuWidth - 12))
    : 12;
  const estimatedHeight = Math.min(300, options.length * 42 + 16);
  const fitsBelow = anchor
    ? anchor.y + anchor.height + 6 + estimatedHeight <= windowHeight - 16
    : true;
  const top = anchor
    ? fitsBelow
      ? anchor.y + anchor.height + 6
      : Math.max(16, anchor.y - estimatedHeight - 6)
    : 80;

  return (
    <View
      ref={triggerRef}
      collapsable={false}
      className={fullWidth ? 'w-full' : 'self-start'}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${accessibilityLabel}: ${selected.label}`}
        accessibilityState={{ expanded: open }}
        onPress={handlePressTrigger}
        className={[
          'min-h-9 flex-row items-center gap-2 rounded-lg border px-3 py-1.5 active:opacity-80',
          fullWidth ? 'justify-between' : 'self-start',
        ].join(' ')}
        style={{
          backgroundColor: `${selected.color}20`,
          borderColor: `${selected.color}66`,
        }}
      >
        <View className="flex-row items-center gap-2">
          <View
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: selected.color }}
          />
          <Text className="text-xs text-dev-text">
            {selected.label}
          </Text>
        </View>
        <ChevronDown
          color={colors.textSecondary}
          size={15}
          style={{
            transform: [{ rotate: open ? '180deg' : '0deg' }],
          }}
        />
      </Pressable>

      <Modal
        visible={open && anchor !== null}
        transparent
        animationType="none"
        onRequestClose={onToggle}
      >
        <View className="flex-1">
          <Pressable
            accessible={false}
            onPress={onToggle}
            className="absolute inset-0"
          />
          <Animated.View
            style={{
              position: 'absolute',
              top,
              left,
              width: menuWidth,
              opacity: menuAnim,
              transform: [
                {
                  translateY: menuAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-6, 0],
                  }),
                },
                {
                  scale: menuAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, 1],
                  }),
                },
              ],
            }}
          >
            <View
              className="rounded-xl border border-dev-border bg-dev-surface p-1.5"
              style={{
                shadowColor: '#000000',
                shadowOpacity: 0.28,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 8 },
                elevation: 12,
              }}
            >
              <ScrollView
                style={{ maxHeight: 300 }}
                showsVerticalScrollIndicator={false}
              >
                <View className="gap-1">
                  {options.map((option) => {
                    const isSelected = option.value === value;
                    return (
                      <Pressable
                        key={option.value}
                        accessibilityRole="menuitem"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => onSelect(option.value)}
                        className={[
                          'min-h-9 flex-row items-center justify-between gap-2 rounded-lg px-2 py-1.5 active:bg-dev-secondary',
                          isSelected ? 'bg-dev-secondary/80' : '',
                        ].join(' ')}
                      >
                        <View
                          className="flex-row items-center gap-2 rounded-md px-2.5 py-1"
                          style={{ backgroundColor: `${option.color}24` }}
                        >
                          <View
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: option.color }}
                          />
                          <Text className="text-xs text-dev-text">
                            {option.label}
                          </Text>
                        </View>
                        {isSelected ? (
                          <Check color={colors.primaryLight} size={14} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}
