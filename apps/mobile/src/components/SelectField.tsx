import { Check, ChevronDown } from 'lucide-react-native';
import { useRef, useState, type ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  type ViewInstance,
} from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './AppText';

const MARGIN = 12;

function ColorDot({ color }: { color: string }) {
  return (
    <View
      className="h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}

/** Campo que abre um menu ancorado nele. O conteúdo do menu é livre. */
export function SelectField({
  label,
  valueLabel,
  color,
  menuHeight,
  minMenuWidth = 0,
  scrollable = true,
  disabled = false,
  children,
}: {
  label: string;
  valueLabel: string;
  color?: string;
  /** Altura prevista do menu, para decidir se ele abre para baixo ou cima. */
  menuHeight: number;
  minMenuWidth?: number;
  /** Desligue se o próprio conteúdo rola. */
  scrollable?: boolean;
  disabled?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const { colors } = useTheme();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const triggerRef = useRef<ViewInstance | null>(null);
  const [anchor, setAnchor] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const isOpen = anchor !== null;
  const close = () => setAnchor(null);

  function open() {
    triggerRef.current?.measureInWindow((x, y, width, height) =>
      setAnchor({ x, y, width, height }),
    );
  }

  const height = Math.min(menuHeight, windowHeight - MARGIN * 2);
  const width = Math.min(
    Math.max(anchor?.width ?? 0, minMenuWidth),
    windowWidth - MARGIN * 2,
  );
  // Um menu mais largo que o campo cresce para o lado do centro da tela.
  const x = anchor?.x ?? 0;
  const anchorWidth = anchor?.width ?? 0;
  const alignsRight = x + anchorWidth / 2 > windowWidth / 2;
  const left = Math.max(
    MARGIN,
    Math.min(
      alignsRight ? x + anchorWidth - width : x,
      windowWidth - width - MARGIN,
    ),
  );
  const below = (anchor?.y ?? 0) + (anchor?.height ?? 0) + 6;
  const above = (anchor?.y ?? 0) - height - 6;
  const position =
    below + height <= windowHeight - MARGIN
      ? { top: below }
      : above >= MARGIN
        ? { bottom: windowHeight - (anchor?.y ?? 0) + 6 }
        : { bottom: MARGIN };

  return (
    <View className="gap-2">
      <Text className="text-sm text-dev-text">{label}</Text>
      <View ref={triggerRef} collapsable={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${valueLabel}`}
          accessibilityState={{ expanded: isOpen, disabled }}
          disabled={disabled}
          onPress={open}
          className={`min-h-12 flex-row items-center gap-2.5 rounded-2xl border bg-dev-background px-4 active:opacity-80 ${isOpen ? 'border-dev-primary' : 'border-dev-border'}`}
        >
          {color ? <ColorDot color={color} /> : null}
          <Text
            className="min-w-0 flex-1 text-base text-dev-text"
            numberOfLines={1}
          >
            {valueLabel}
          </Text>
          <ChevronDown
            color={colors.textSecondary}
            size={18}
            style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}
          />
        </Pressable>
      </View>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <View className="flex-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar opções"
            onPress={close}
            className="absolute inset-0"
          />
          <View
            className="absolute overflow-hidden rounded-2xl border border-dev-border bg-dev-surface"
            style={{
              ...position,
              left,
              width,
              maxHeight: height,
              shadowColor: '#000000',
              shadowOpacity: 0.24,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 8 },
              elevation: 12,
            }}
          >
            {scrollable ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerClassName="p-1.5"
              >
                {isOpen ? children(close) : null}
              </ScrollView>
            ) : (
              <View className="p-1.5">{isOpen ? children(close) : null}</View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

export interface SelectOption {
  value: string | undefined;
  label: string;
  color?: string;
}

/** Select de uma lista de opções. */
export function OptionSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SelectOption[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  const { colors } = useTheme();
  const selected =
    options.find((option) => option.value === value) ?? options[0];
  return (
    <SelectField
      label={label}
      valueLabel={selected.label}
      color={selected.color}
      menuHeight={Math.min(300, options.length * 44 + 14)}
    >
      {(close) =>
        options.map((option) => {
          const isSelected = option === selected;
          return (
            <Pressable
              key={option.value ?? 'none'}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: isSelected }}
              onPress={() => {
                onChange(option.value);
                close();
              }}
              className={`h-11 flex-row items-center gap-2.5 rounded-xl px-3 active:bg-dev-secondary ${isSelected ? 'bg-dev-secondary' : ''}`}
            >
              {option.color ? <ColorDot color={option.color} /> : null}
              <Text
                className="min-w-0 flex-1 text-sm text-dev-text"
                numberOfLines={1}
              >
                {option.label}
              </Text>
              {isSelected ? (
                <Check color={colors.primaryLight} size={16} />
              ) : null}
            </Pressable>
          );
        })
      }
    </SelectField>
  );
}
