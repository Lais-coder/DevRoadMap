import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../components/AppText';
import { useTheme } from '../../theme/ThemeProvider';
import { ActivitiesPanel } from './components/ActivitiesPanel';

export function ActivityKanbanScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="px-5 pb-[92px] pt-5 md:mx-auto md:w-full md:max-w-[1400px] md:px-8 md:pt-7"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-3">
          <Text className="text-xs text-dev-textSecondary">Principal /</Text>
          <ActivitiesPanel />
        </View>
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir assistente"
        onPress={() => router.push('/assistant')}
        className="absolute bottom-[18px] right-5 h-[54px] w-[54px] items-center justify-center rounded-[20px] border border-dev-primaryLight bg-dev-primary active:opacity-80"
        style={{
          shadowColor: colors.primary,
          shadowOpacity: 0.3,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 5 },
          elevation: 8,
        }}
      >
        <Sparkles color={colors.onPrimary} size={22} />
      </Pressable>
    </SafeAreaView>
  );
}
