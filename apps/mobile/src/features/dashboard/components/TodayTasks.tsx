import { ArrowRight, CalendarPlus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';

interface TodayTasksProps {
  selectedDate: Date;
  onPlanPress: () => void;
}

function getDateLabel(date: Date) {
  const label = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function TodayTasks({
  selectedDate,
  onPlanPress,
}: TodayTasksProps) {
  const isToday = selectedDate.toDateString() === new Date().toDateString();

  return (
    <View className="gap-[14px]">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-[18px] font-bold text-dev-text">
            {isToday ? 'Atividades de hoje' : 'Atividades do dia'}
          </Text>
          <Text className="mt-[3px] text-[12px] text-dev-textSecondary">
            {isToday ? 'Seu foco para o dia' : getDateLabel(selectedDate)}
          </Text>
        </View>
        <Text className="text-[11px] text-dev-textSecondary">0 atividades</Text>
      </View>

      <View className="items-center rounded-[20px] border border-dev-border bg-dev-surface px-[18px] py-[22px]">
        <View className="mb-3 h-[48px] w-[48px] items-center justify-center rounded-[16px] bg-dev-secondary">
          <CalendarPlus color={colors.primaryLight} size={23} />
        </View>
        <Text className="text-[15px] font-bold text-dev-text">
          Seu dia está livre
        </Text>
        <Text className="mt-1.5 max-w-[250px] text-center text-[12px] leading-[18px] text-dev-textSecondary">
          {`Ainda não há atividades planejadas para ${
            isToday ? 'hoje' : 'este dia'
          }. Planeje uma sessão de estudo e comece a construir sua rotina.`}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Planejar estudo com o assistente"
          onPress={onPlanPress}
          className="mt-[17px] min-h-[44px] flex-row items-center justify-center gap-[9px] rounded-[14px] bg-dev-primary px-4 active:opacity-80"
        >
          <Text className="text-[12px] font-bold text-dev-text">
            Planejar com o assistente
          </Text>
          <ArrowRight color={colors.text} size={16} />
        </Pressable>
      </View>
    </View>
  );
}
