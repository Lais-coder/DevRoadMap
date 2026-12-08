import { ArrowRight, CalendarPlus, Check, Clock3 } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask } from '../../tasks/taskTypes';

interface TodayTasksProps {
  selectedDate: Date;
  tasks: StudyTask[];
  isLoading: boolean;
  onToggleTask: (id: string) => void;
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
  onToggleTask,
  onPlanPress,
  onSchedulePress,
}: TodayTasksProps) {
  const { colors } = useTheme();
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
            {' · '}
            {isLoading
              ? 'Carregando atividades'
              : `${tasks.length} ${tasks.length === 1 ? 'atividade' : 'atividades'}`}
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

      {tasks.length > 0 ? (
        <View className="gap-2">
          {tasks.map((task) => (
            <View
              key={task.id}
              className="flex-row items-center gap-3 rounded-2xl border border-dev-border bg-dev-surface p-3"
            >
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={
                  task.completed
                    ? `Marcar ${task.title} como não concluída`
                    : `Marcar ${task.title} como concluída`
                }
                accessibilityState={{ checked: task.completed }}
                onPress={() => onToggleTask(task.id)}
                className={
                  task.completed
                    ? 'h-9 w-9 items-center justify-center rounded-xl bg-dev-primary'
                    : 'h-9 w-9 items-center justify-center rounded-xl border border-dev-border bg-dev-secondary'
                }
              >
                {task.completed ? (
                  <Check color={colors.onPrimary} size={18} />
                ) : (
                  <Clock3 color={colors.primaryLight} size={18} />
                )}
              </Pressable>
              <View className="min-w-0 flex-1">
                <Text
                  numberOfLines={1}
                  className={
                    task.completed
                      ? 'font-semibold text-dev-textSecondary line-through'
                      : 'font-semibold text-dev-text'
                  }
                >
                  {task.title}
                </Text>
                <Text className="mt-1 text-xs text-dev-textSecondary">
                  {task.startTime} · {task.durationMinutes} min
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View className="items-center rounded-[20px] border border-dev-border bg-dev-surface px-[18px] py-[22px]">
          <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl bg-dev-secondary">
            <CalendarPlus color={colors.primaryLight} size={23} />
          </View>
          <Text className="text-[15px] font-bold text-dev-text">
            {isLoading ? 'Carregando sua semana' : 'Seu dia está livre'}
          </Text>
          <Text className="mt-1.5 max-w-[250px] text-center text-xs leading-[18px] text-dev-textSecondary">
            {isLoading
              ? 'Buscando suas atividades salvas.'
              : 'Planeje uma sessão de estudo e comece a construir sua rotina.'}
          </Text>
          {!isLoading && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Planejar estudo com o assistente"
              onPress={onPlanPress}
              className="mt-[17px] min-h-11 flex-row items-center justify-center gap-[9px] rounded-[14px] bg-dev-primary px-4 active:opacity-80"
            >
              <Text className="text-xs font-bold text-dev-on-primary">
                Planejar com o assistente
              </Text>
              <ArrowRight color={colors.onPrimary} size={16} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
