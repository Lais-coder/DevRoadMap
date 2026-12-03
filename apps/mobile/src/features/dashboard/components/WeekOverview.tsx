import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';

interface WeekOverviewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

function getWeekStart(date: Date) {
  const weekday = date.getDay();
  const daysSinceMonday = (weekday + 6) % 7;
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

export function WeekOverview({
  selectedDate,
  onSelectDate,
}: WeekOverviewProps) {
  const days = getWeekDays(selectedDate);

  return (
    <View className="gap-[14px]">
      <View className="flex-row items-center justify-between">
        <View className="gap-[3px]">
          <Text className="text-[18px] font-bold text-dev-text">Sua semana</Text>
          <Text className="text-[11px] text-dev-textSecondary">
            {getWeekRangeLabel(selectedDate)}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            onPress={() => onSelectDate(addDays(selectedDate, -7))}
            className="h-[34px] w-[34px] items-center justify-center rounded-full border border-dev-border bg-dev-surface active:opacity-75"
          >
            <ChevronLeft color={colors.textSecondary} size={19} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            onPress={() => onSelectDate(addDays(selectedDate, 7))}
            className="h-[34px] w-[34px] items-center justify-center rounded-full border border-dev-border bg-dev-surface active:opacity-75"
          >
            <ChevronRight color={colors.textSecondary} size={19} />
          </Pressable>
        </View>
      </View>

      <View className="flex-row justify-between gap-1">
        {days.map(({ date, isSelected, label }) => (
          <Pressable
            key={date.toISOString()}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${date.getDate()} ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectDate(date)}
            className="min-w-0 flex-1 items-center justify-center gap-[7px] py-1 active:opacity-75"
          >
            <Text className="text-[10px] font-bold text-dev-textSecondary">
              {label}
            </Text>
            <View
              className={
                isSelected
                  ? 'h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-dev-primaryLight bg-dev-primary/15'
                  : 'h-[38px] w-[38px] items-center justify-center rounded-full border-2 border-dev-border bg-dev-surface'
              }
            >
              <Text
                className={
                  isSelected
                    ? 'text-[13px] font-bold text-dev-primaryLight'
                    : 'text-[13px] font-bold text-dev-textSecondary'
                }
              >
                {date.getDate()}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
