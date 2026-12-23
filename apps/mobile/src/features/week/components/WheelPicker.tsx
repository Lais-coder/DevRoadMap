import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import type { ScrollViewInstance, ViewStyle } from 'react-native';

import { Text } from '../../../components/AppText';

const ITEM_HEIGHT = 36;
const VISIBLE_ITEMS = 5;
/** Tempo em que a rolagem animada até um número não muda a seleção. */
const ANIMATION_MS = 450;

// Na web, o encaixe em cada número é feito pelo CSS.
const WEB_SNAP = { scrollSnapType: 'y mandatory' } as unknown as ViewStyle;
const WEB_SNAP_ITEM = { scrollSnapAlign: 'center' } as unknown as ViewStyle;
const isWeb = Platform.OS === 'web';

function formatOption(value: number) {
  return String(value).padStart(2, '0');
}

/** Coluna de números para rolar. O número do centro é o escolhido. */
export function WheelPicker({
  accessibilityLabel,
  options,
  value,
  onValueChange,
}: {
  accessibilityLabel: string;
  options: readonly number[];
  value: number;
  onValueChange: (value: number) => void;
}) {
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const [initialIndex] = useState(() => Math.max(0, options.indexOf(value)));
  const indexRef = useRef(initialIndex);
  const ignoreScrollUntil = useRef(0);

  function select(index: number) {
    if (index === indexRef.current || options[index] === undefined) return;
    indexRef.current = index;
    onValueChange(options[index]);
  }

  function goTo(index: number) {
    if (options[index] === undefined) return;
    ignoreScrollUntil.current = Date.now() + ANIMATION_MS;
    scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: true });
    select(index);
  }

  const goToRef = useRef(goTo);
  useEffect(() => {
    goToRef.current = goTo;
  });

  // Com o mouse, cada giro da roda anda um número; o padrão pularia três.
  useEffect(() => {
    if (!isWeb) return;
    const node = scrollRef.current?.getScrollableNode() as unknown as
      | HTMLElement
      | undefined;
    if (!node) return;
    let distance = 0;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      distance += event.deltaY;
      if (Math.abs(distance) < ITEM_HEIGHT) return;
      goToRef.current(indexRef.current + Math.sign(distance));
      distance = 0;
    };
    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => node.removeEventListener('wheel', handleWheel);
  }, []);

  return (
    <View
      className="overflow-hidden"
      style={{ width: 76, height: ITEM_HEIGHT * VISIBLE_ITEMS }}
    >
      <View
        pointerEvents="none"
        className="absolute rounded-xl bg-dev-secondary"
        style={{
          top: ITEM_HEIGHT * 2,
          left: 0,
          right: 0,
          height: ITEM_HEIGHT,
        }}
      />
      <ScrollView
        ref={scrollRef}
        accessibilityLabel={accessibilityLabel}
        bounces={false}
        style={isWeb ? WEB_SNAP : undefined}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}
        contentOffset={{ x: 0, y: initialIndex * ITEM_HEIGHT }}
        decelerationRate="fast"
        nestedScrollEnabled
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        scrollEventThrottle={16}
        onLayout={() =>
          scrollRef.current?.scrollTo({
            y: indexRef.current * ITEM_HEIGHT,
            animated: false,
          })
        }
        onScrollBeginDrag={() => {
          ignoreScrollUntil.current = 0;
        }}
        onScroll={(event) => {
          if (Date.now() < ignoreScrollUntil.current) return;
          select(Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT));
        }}
      >
        {options.map((option, index) => {
          const isSelected = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityLabel={`${accessibilityLabel} ${formatOption(option)}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => goTo(index)}
              className="w-full items-center justify-center"
              style={[{ height: ITEM_HEIGHT }, isWeb ? WEB_SNAP_ITEM : null]}
            >
              <Text
                className={
                  isSelected
                    ? 'text-xl text-dev-text'
                    : 'text-base text-dev-textSecondary'
                }
                style={isSelected ? undefined : { opacity: 0.6 }}
              >
                {formatOption(option)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
