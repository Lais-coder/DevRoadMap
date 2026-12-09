import { ArrowRight, CalendarDays, CalendarPlus } from 'lucide-react-native';
import { Platform, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask } from '../../tasks/taskTypes';

interface TodayTasksProps {
  selectedDate: Date;
  tasks: StudyTask[];
  isLoading: boolean;
  onPlanPress: () => void;
  onSchedulePress: () => void;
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
  tasks,
  isLoading,
  onPlanPress,
  onSchedulePress,
}: TodayTasksProps) {
  const { colors, settings } = useTheme();
  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const completedCount = tasks.filter((task) => task.completed).length;

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const summaryText =
    tasks.length === 0
      ? isToday
        ? 'Nenhuma atividade programada para hoje'
        : 'Nenhuma atividade programada para este dia'
      : tasks.length === 1
        ? isToday
          ? '1 atividade programada para hoje'
          : '1 atividade programada para este dia'
        : `${tasks.length} atividades programadas para ${isToday ? 'hoje' : 'este dia'}`;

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ver cronograma completo"
          onPress={onSchedulePress}
          className="min-h-10 flex-row items-center gap-1 px-1 active:opacity-75"
        >
          <Text className="text-xs font-semibold text-dev-primaryLight">
            Ver agenda
          </Text>
          <ArrowRight color={colors.primaryLight} size={14} />
        </Pressable>
      </View>

      <View
        className={`gap-4 rounded-[20px] border border-dev-border p-[18px] ${surfaceClass} ${blurClass}`}
      >
        {isLoading ? (
          <Text className="text-sm text-dev-textSecondary">
            Carregando atividades...
          </Text>
        ) : (
          <>
            <View className="flex-row items-start justify-between gap-3">
              <View className="min-w-0 flex-1 gap-1">
                <View className="flex-row items-baseline gap-2.5">
                  <Text className="text-3xl font-extrabold text-dev-text">
                    {tasks.length}
                  </Text>
                  {tasks.length > 0 ? (
                    <View className="rounded-full bg-dev-secondary px-2.5 py-1">
                      <Text className="text-[11px] font-semibold text-dev-primaryLight">
                        {completedCount}/{tasks.length} concluídas
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text className="text-sm font-semibold text-dev-text">
                  {summaryText}
                </Text>
              </View>

              <View className="h-11 w-11 items-center justify-center rounded-2xl bg-dev-secondary">
                {tasks.length > 0 ? (
                  <CalendarDays color={colors.primaryLight} size={21} />
                ) : (
                  <CalendarPlus color={colors.primaryLight} size={21} />
                )}
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                tasks.length > 0
                  ? 'Ver agenda'
                  : 'Planejar estudo com o assistente'
              }
              onPress={tasks.length > 0 ? onSchedulePress : onPlanPress}
              className="min-h-11 flex-row items-center justify-center gap-2 self-start rounded-[14px] bg-dev-primary px-4 active:opacity-80"
            >
              <Text className="text-xs font-bold text-dev-on-primary">
                {tasks.length > 0
                  ? 'Ver agenda'
                  : 'Planejar com o assistente'}
              </Text>
              <ArrowRight color={colors.onPrimary} size={15} />
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
