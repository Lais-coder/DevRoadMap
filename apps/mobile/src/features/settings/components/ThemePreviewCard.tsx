import { Check } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import type { ThemeDefinition } from '../../../theme/themeCatalog';
import { useTheme } from '../../../theme/ThemeProvider';

interface ThemePreviewCardProps {
  theme: ThemeDefinition;
  selected: boolean;
  onSelect: () => void;
}

export function ThemePreviewCard({
  theme,
  selected,
  onSelect,
}: ThemePreviewCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${theme.name}. ${theme.description}`}
      accessibilityState={{ selected }}
      onPress={onSelect}
      className={[
        'flex-1 gap-3 rounded-2xl border p-3.5 active:opacity-85',
        selected
          ? 'border-dev-primary bg-dev-primary/10'
          : 'border-dev-border bg-dev-surface/75',
      ].join(' ')}
    >
      {/* Miniatura do visual do tema */}
      <View
        className="gap-2 rounded-xl border border-black/15 p-3"
        style={{ backgroundColor: theme.preview.canvas }}
      >
        <View
          className="h-3.5 w-full rounded-md"
          style={{ backgroundColor: theme.preview.bar }}
        />
        <View
          className="h-4 w-full flex-row items-center rounded-md px-2"
          style={{ backgroundColor: theme.preview.bar }}
        >
          <View
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: theme.preview.accent }}
          />
        </View>
      </View>

      {/* Título, badge temática, radio e descrição */}
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="text-[14px] text-dev-text">
            {theme.name}
          </Text>
          {theme.isThematic ? (
            <Text className="text-[10px] tracking-[1px] text-dev-textSecondary">
              TEMÁTICA
            </Text>
          ) : null}
          <Text className="mt-1 text-xs leading-[18px] text-dev-textSecondary">
            {theme.description}
          </Text>
        </View>

        <View
          className={[
            'mt-0.5 h-5 w-5 shrink-0 items-center justify-center rounded-full border',
            selected
              ? 'border-dev-primary bg-dev-primary'
              : 'border-dev-border bg-transparent',
          ].join(' ')}
        >
          {selected ? <Check color={colors.onPrimary} size={12} strokeWidth={3} /> : null}
        </View>
      </View>
    </Pressable>
  );
}
