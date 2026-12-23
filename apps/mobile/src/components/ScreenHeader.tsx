import { View } from 'react-native';

import { Text } from './AppText';
import { APP_TAGLINE, BrandMark, BrandName } from './Brand';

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
          <BrandMark size={21} />
        </View>
        <View className="flex-1">
          <BrandName className="text-[19px] -tracking-[0.6px]" />
          <Text className="mt-0.5 text-[8px] tracking-[1.4px] text-dev-textSecondary">
            {APP_TAGLINE}
          </Text>
        </View>
      </View>

      <View className="gap-1">
        <Text className="text-[27px] -tracking-[0.7px] text-dev-text">
          {getGreeting(today)}!
        </Text>
        <Text className="text-[14px] text-dev-textSecondary">
          {getDateLabel(today)}
        </Text>
      </View>
    </View>
  );
}
