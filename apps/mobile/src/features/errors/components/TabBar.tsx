import type { LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  /** Versão curta para telas estreitas. */
  shortLabel?: string;
  icon: LucideIcon;
}

export function TabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: readonly TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
}) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isNarrow = width < 768;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="border-b border-dev-border"
    >
      {tabs.map(({ id, label, shortLabel, icon: Icon }) => {
        const selected = active === id;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            onPress={() => onChange(id)}
            className={`min-h-10 flex-row items-center gap-2 border-b-2 px-2.5 py-2 md:px-3.5 ${selected ? 'border-dev-primary' : 'border-transparent'}`}
          >
            <View className="hidden md:flex">
              <Icon
                color={selected ? colors.primaryLight : colors.textSecondary}
                size={15}
              />
            </View>
            <Text
              className={`text-sm ${selected ? 'text-dev-primaryLight' : 'text-dev-textSecondary'}`}
            >
              {shortLabel && isNarrow ? shortLabel : label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
