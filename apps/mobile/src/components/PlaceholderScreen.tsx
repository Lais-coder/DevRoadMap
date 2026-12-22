import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './AppText';
import { useTheme } from '../theme/ThemeProvider';

interface PlaceholderScreenProps {
  title: string;
  description: string;
  Icon: LucideIcon;
}

export function PlaceholderScreen({
  title,
  description,
  Icon,
}: PlaceholderScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <View className="flex-1 items-center justify-center px-8">
        <View className="mb-5 h-16 w-16 items-center justify-center rounded-[22px] border border-dev-border bg-dev-secondary">
          <Icon color={colors.primaryLight} size={28} />
        </View>
        <Text className="mb-2 text-[22px] text-dev-text">{title}</Text>
        <Text className="text-center text-[15px] leading-[22px] text-dev-textSecondary">
          {description}
        </Text>
      </View>
    </SafeAreaView>
  );
}
