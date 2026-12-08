import { TrendingUp } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';

interface ProgressCardProps {
  completedCount: number;
  totalCount: number;
  isLoading: boolean;
  hasLoadError: boolean;
}

export function ProgressCard({
  completedCount,
  totalCount,
  isLoading,
  hasLoadError,
}: ProgressCardProps) {
  const { colors } = useTheme();
  const percentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const [barProgress] = useState(() => new Animated.Value(percentage));

  useEffect(() => {
    const animation = Animated.timing(barProgress, {
      toValue: percentage,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [barProgress, percentage]);

  return (
    <View className="overflow-hidden rounded-[20px] border border-dev-border bg-dev-surface p-[18px]">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="mb-[5px] text-[9px] font-bold tracking-[1.2px] text-dev-primaryLight">
            SEU RITMO DE APRENDIZAGEM
          </Text>
          <Text className="text-[16px] font-semibold text-dev-text">
            Progresso geral
          </Text>
        </View>
        <View className="h-[38px] w-[38px] items-center justify-center rounded-[13px] bg-dev-secondary">
          <TrendingUp color={colors.primaryLight} size={19} />
        </View>
      </View>

      <View className="mb-[14px] mt-[18px]">
        <Text className="text-[38px] font-extrabold -tracking-[1.5px] text-dev-text">
          {percentage}
          <Text className="text-[22px] font-bold text-dev-primaryLight">%</Text>
        </Text>
        <Text className="mt-0.5 text-[13px] text-dev-textSecondary">
          {hasLoadError
            ? 'Não foi possível carregar suas atividades.'
            : isLoading
            ? 'Carregando suas atividades...'
            : totalCount === 0
            ? 'Seu próximo passo começa com um plano.'
            : `${completedCount} de ${totalCount} atividades concluídas`}
        </Text>
      </View>

      <View
        accessibilityLabel={`Progresso geral: ${percentage}%`}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percentage }}
        className="h-[7px] overflow-hidden rounded-[4px] bg-dev-secondary"
      >
        <Animated.View
          style={{
            height: '100%',
            width: barProgress.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
          }}
        >
          <View className="h-full w-full rounded-[4px] bg-dev-primary" />
        </Animated.View>
      </View>

      <View className="mt-[15px] flex-row gap-[18px]">
        <View className="flex-row items-center gap-[7px]">
          <View className="h-[7px] w-[7px] rounded-full bg-dev-success" />
          <Text className="text-[11px] text-dev-textSecondary">
            {isLoading || hasLoadError
              ? '— concluídas'
              : `${completedCount} concluídas`}
          </Text>
        </View>
        <View className="flex-row items-center gap-[7px]">
          <View className="h-[7px] w-[7px] rounded-full bg-dev-lavender" />
          <Text className="text-[11px] text-dev-textSecondary">
            {isLoading || hasLoadError
              ? '— planejadas'
              : `${totalCount} planejadas`}
          </Text>
        </View>
      </View>
    </View>
  );
}
