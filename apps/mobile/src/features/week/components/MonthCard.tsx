import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  addMonths,
  formatMonthTitle,
  getMonthWeeks,
  isSameMonth,
} from '../../calendar/calendarUtils';
import { getDateKey, type StudyTask } from '../../tasks/taskTypes';
import { useAccentBlock } from './useAccentBlock';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/**
 * Mês com a quantidade de atividades de cada dia. Monte com a `key` do mês
 * selecionado, para acompanhar a troca de semana.
 */
export function MonthCard({
  selectedDate,
  tasksByDate,
  onSelectDate,
}: {
  selectedDate: Date;
  tasksByDate: Map<string, StudyTask[]>;
  onSelectDate: (date: Date) => void;
}) {
  const { colors } = useTheme();
  const accent = useAccentBlock();
  const [month, setMonth] = useState(() => addMonths(selectedDate, 0));
  const selectedKey = getDateKey(selectedDate);
  const todayKey = getDateKey(new Date());

  return (
    <View className="gap-3 rounded-[28px] bg-dev-surface p-4">
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mês anterior"
          onPress={() => setMonth(addMonths(month, -1))}
          className="h-9 w-9 items-center justify-center rounded-full active:bg-dev-secondary"
        >
          <ChevronLeft color={colors.text} size={17} />
        </Pressable>
        <Text className="text-[15px] text-dev-text">
          {formatMonthTitle(month)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Próximo mês"
          onPress={() => setMonth(addMonths(month, 1))}
          className="h-9 w-9 items-center justify-center rounded-full active:bg-dev-secondary"
        >
          <ChevronRight color={colors.text} size={17} />
        </Pressable>
      </View>

      <View className="flex-row">
        {WEEKDAYS.map((label) => (
          <Text
            key={label}
            className="flex-1 text-center text-xs text-dev-textSecondary"
          >
            {label}
          </Text>
        ))}
      </View>

      <View className="gap-0.5">
        {getMonthWeeks(month).map((week) => (
          <View key={getDateKey(week[0])} className="flex-row">
            {week.map((day) => {
              const key = getDateKey(day);
              if (!isSameMonth(day, month)) {
                return <View key={key} className="flex-1" />;
              }
              const count = tasksByDate.get(key)?.length ?? 0;
              const isSelected = key === selectedKey;
              const isToday = key === todayKey;
              const boxClass = isSelected
                ? accent.box
                : isToday
                  ? 'bg-amber-400/20'
                  : '';
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={`Dia ${day.getDate()}${isToday ? ', hoje' : ''}, ${count} ${count === 1 ? 'atividade' : 'atividades'}`}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelectDate(day)}
                  className="flex-1 items-center active:opacity-75"
                >
                  <View
                    className={`h-10 w-9 items-center justify-center rounded-xl ${boxClass}`}
                  >
                    <Text
                      className={`text-[13px] leading-[17px] ${isSelected ? accent.text : 'text-dev-text'}`}
                    >
                      {day.getDate()}
                    </Text>
                    {count > 0 ? (
                      <Text
                        className={`text-[10px] leading-[13px] ${isSelected ? accent.text : 'text-dev-textSecondary'}`}
                      >
                        {count}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
