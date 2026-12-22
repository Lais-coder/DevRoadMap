import { useRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollViewInstance,
} from 'react-native';

import { Text } from '../../../components/AppText';

const ITEM_HEIGHT = 36;

interface WheelPickerProps {
  accessibilityLabel: string;
  options: readonly number[];
  value: number;
  onValueChange: (value: number) => void;
}

function formatOption(value: number) {
  return String(value).padStart(2, '0');
}

export function WheelPicker({
  accessibilityLabel,
  options,
  value,
  onValueChange,
}: WheelPickerProps) {
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const selectedIndex = Math.max(0, options.indexOf(value));

  function selectOffset(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(
      event.nativeEvent.contentOffset.y / ITEM_HEIGHT,
    );
    const option = options[index];

    if (option !== undefined) {
      onValueChange(option);
    }
  }

  return (
    <View className="relative h-[180px] w-[56px] overflow-hidden rounded-xl border border-dev-border bg-dev-background">
      <View
        pointerEvents="none"
        className="absolute left-1 right-1 top-[72px] z-10 h-9 rounded-lg border border-dev-border bg-dev-secondary/70"
      />
      <ScrollView
        ref={scrollRef}
        accessibilityLabel={accessibilityLabel}
        bounces={false}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}
        contentOffset={{ x: 0, y: selectedIndex * ITEM_HEIGHT }}
        decelerationRate="fast"
        nestedScrollEnabled
        overScrollMode="never"
        scrollEnabled={options.length > 1}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        onMomentumScrollEnd={selectOffset}
        onScrollEndDrag={selectOffset}
      >
        {options.map((option, index) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={`${accessibilityLabel} ${formatOption(option)}`}
            accessibilityState={{ selected: option === value }}
            className="h-9 w-full items-center justify-center"
            onPress={() => {
              scrollRef.current?.scrollTo({
                y: index * ITEM_HEIGHT,
                animated: true,
              });
              onValueChange(option);
            }}
          >
            <Text
              className={`text-xl ${
                option === value
                  ? 'text-dev-text'
                  : 'text-dev-textSecondary'
              }`}
            >
              {formatOption(option)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
