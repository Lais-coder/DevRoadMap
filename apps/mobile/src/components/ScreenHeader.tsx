import { MoreHorizontal, Route } from 'lucide-react-native';
import { Alert, Pressable, Text, View } from 'react-native';

import { colors } from '../theme/colors';

function getGreeting(date: Date) {
  const hour = date.getHours();

  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getDateLabel(date: Date) {
  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
}

export function ScreenHeader() {
  const today = new Date();

  return (
    <View className="gap-6">
      <View className="flex-row items-center">
        <View className="mr-2.5 h-[42px] w-[42px] items-center justify-center rounded-[15px] border border-dev-border bg-dev-secondary">
          <Route color={colors.primaryLight} size={21} strokeWidth={2.2} />
        </View>
        <View className="flex-1">
          <Text className="text-[19px] font-extrabold -tracking-[0.6px]" accessibilityLabel="DevRoadmap">
            <Text className="text-dev-text">Dev</Text>
            <Text className="text-dev-primaryLight">Roadmap</Text>
          </Text>
          <Text className="mt-0.5 text-[8px] font-semibold tracking-[1.4px] text-dev-textSecondary">
            PLANEJE · ESTUDE · EVOLUA
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir menu"
          onPress={() =>
            Alert.alert(
              'Menu',
              'As opções de perfil e configurações serão adicionadas em uma próxima etapa.',
            )
          }
          className="h-[42px] w-[42px] items-center justify-center rounded-[15px] border border-dev-border bg-dev-surface active:opacity-75"
        >
          <MoreHorizontal color={colors.textSecondary} size={22} />
        </Pressable>
      </View>

      <View className="gap-1">
        <Text className="text-[27px] font-bold -tracking-[0.7px] text-dev-text">
          {getGreeting(today)}!
        </Text>
        <Text className="text-[14px] text-dev-textSecondary">
          {getDateLabel(today)}
        </Text>
      </View>
    </View>
  );
}
