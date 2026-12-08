import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import type { StudyTask } from '../features/tasks/taskTypes';
import { getDateKey } from '../features/tasks/taskTypes';

interface WeekSelectorProps {
  selectedDate: Date;
  tasks: StudyTask[];
  onSelectDate: (date: Date) => void;
  title?: string;
}

function getWeekStart(date: Date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(date.getDate() - daysSinceMonday);
  return monday;
}

function getWeekDays(selectedDate: Date) {
  const monday = getWeekStart(selectedDate);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return {
      date,
      isSelected: date.toDateString() === selectedDate.toDateString(),
      label: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
        .format(date)
        .replace('.', '')
        .toUpperCase(),
    };
  });
}

function getWeekRangeLabel(selectedDate: Date) {
  const start = getWeekStart(selectedDate);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const formatDate = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  });
  return `${formatDate.format(start)} – ${formatDate.format(end)}`;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function WeekSelector({
  selectedDate,
  tasks,
  onSelectDate,
  title = 'Sua semana',
}: WeekSelectorProps) {
  const { colors } = useTheme();
  const days = getWeekDays(selectedDate);

  return (
    <View className="gap-4">
      <View className="flex-row items-center justify-between">
        <View className="gap-1">
          <Text className="text-[20px] font-bold text-dev-text">{title}</Text>
          <Text className="text-xs text-dev-textSecondary">
            {getWeekRangeLabel(selectedDate)}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            onPress={() => onSelectDate(addDays(selectedDate, -7))}
            className="h-10 w-10 items-center justify-center rounded-full border border-dev-border bg-dev-surface active:opacity-75"
          >
            <ChevronLeft color={colors.textSecondary} size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            onPress={() => onSelectDate(addDays(selectedDate, 7))}
            className="h-10 w-10 items-center justify-center rounded-full border border-dev-border bg-dev-surface active:opacity-75"
          >
            <ChevronRight color={colors.textSecondary} size={20} />
          </Pressable>
        </View>
      </View>

      <View className="flex-row justify-between gap-1">
        {days.map(({ date, isSelected, label }) => {
          const dateKey = getDateKey(date);
          const dayTasks = tasks.filter((task) => task.date === dateKey);
          const completedCount = dayTasks.filter(
            (task) => task.completed,
          ).length;
          const progress =
            dayTasks.length > 0 ? completedCount / dayTasks.length : 0;
          const circumference = 2 * Math.PI * 17;

          return (
            <Pressable
              key={dateKey}
              accessibilityRole="button"
              accessibilityLabel={`${label}, ${date.getDate()} ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)}, ${completedCount} de ${dayTasks.length} atividades concluídas`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectDate(date)}
              className="min-w-0 flex-1 items-center gap-2 py-1 active:opacity-75"
            >
              <Text
                className={
                  isSelected
                    ? 'text-[10px] font-bold text-dev-primaryLight'
                    : 'text-[10px] font-semibold text-dev-textSecondary'
                }
              >
                {label}
              </Text>
              <View
                className={
                  isSelected
                    ? 'h-[42px] w-[42px] items-center justify-center rounded-full border border-dev-primaryLight bg-dev-primary/15'
                    : 'h-[42px] w-[42px] items-center justify-center rounded-full border border-dev-border bg-dev-surface'
                }
              >
                {dayTasks.length > 0 && (
                  <Svg
                    width={38}
                    height={38}
                    viewBox="0 0 38 38"
                    className="absolute"
                  >
                    <Circle
                      cx={19}
                      cy={19}
                      r={17}
                      fill="none"
                      stroke={colors.border}
                      strokeWidth={2}
                    />
                    <Circle
                      cx={19}
                      cy={19}
                      r={17}
                      fill="none"
                      stroke={colors.primaryLight}
                      strokeWidth={2}
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference * (1 - progress)}
                      strokeLinecap="round"
                      transform="rotate(-90 19 19)"
                    />
                  </Svg>
                )}
                <Text
                  className={
                    isSelected
                      ? 'text-[13px] font-bold text-dev-primaryLight'
                      : 'text-[13px] font-bold text-dev-text'
                  }
                >
                  {date.getDate()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
