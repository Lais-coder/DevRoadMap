import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { getDateKey, type StudyTask } from '../../tasks/taskTypes';
import { addDays, getWeekStart } from '../agendaUtils';
import { useAccentBlock } from './useAccentBlock';

const WEEKDAYS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

function formatLongDate(date: Date) {
  const label = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function RoundButton({
  label,
  onPress,
  children,
}: React.PropsWithChildren<{ label: string; onPress: () => void }>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-9 w-9 items-center justify-center rounded-full bg-dev-surface active:opacity-75"
    >
      {children}
    </Pressable>
  );
}

interface WeekStripProps {
  selectedDate: Date;
  /** Resumo do dia selecionado, abaixo da data. */
  summary: string;
  tasksByDate: Map<string, StudyTask[]>;
  onSelectDate: (date: Date) => void;
}

/** Topo da Agenda: data selecionada e os sete dias da semana dela. */
export function WeekStrip({
  selectedDate,
  summary,
  tasksByDate,
  onSelectDate,
}: WeekStripProps) {
  const { colors } = useTheme();
  const accent = useAccentBlock();
  const monday = getWeekStart(selectedDate);
  const selectedKey = getDateKey(selectedDate);
  const todayKey = getDateKey(new Date());

  return (
    <View className="gap-2.5 px-3 pb-3 pt-3 md:px-4">
      <View className="flex-row items-center gap-2.5">
        <View className="flex-row gap-1.5">
          <RoundButton
            label="Semana anterior"
            onPress={() => onSelectDate(addDays(selectedDate, -7))}
          >
            <ChevronLeft color={colors.text} size={18} />
          </RoundButton>
          <RoundButton
            label="Próxima semana"
            onPress={() => onSelectDate(addDays(selectedDate, 7))}
          >
            <ChevronRight color={colors.text} size={18} />
          </RoundButton>
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[16px] -tracking-[0.3px] text-dev-text md:text-[18px]">
            {formatLongDate(selectedDate)}
          </Text>
          <Text className="text-xs text-dev-textSecondary">{summary}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ir para hoje"
          onPress={() => onSelectDate(new Date())}
          className="min-h-9 justify-center rounded-full bg-dev-surface px-3.5 active:opacity-75"
        >
          <Text className="text-[13px] text-dev-text">Hoje</Text>
        </Pressable>
      </View>

      <View className="flex-row gap-1 md:gap-1.5">
        {WEEKDAYS.map((weekday, index) => {
          const date = addDays(monday, index);
          const key = getDateKey(date);
          const count = tasksByDate.get(key)?.length ?? 0;
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const textClass = isSelected ? accent.text : 'text-dev-text';
          const mutedClass = isSelected
            ? `${accent.text} opacity-75`
            : 'text-dev-textSecondary';
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${formatLongDate(date)}${isToday ? ', hoje' : ''}, ${count} ${count === 1 ? 'atividade' : 'atividades'}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectDate(date)}
              className={`min-w-0 flex-1 items-center rounded-2xl py-1.5 active:opacity-80 ${isSelected ? accent.box : 'bg-dev-surface/70'}`}
            >
              <Text className={`text-[11px] leading-[14px] ${mutedClass}`}>{weekday}</Text>
              <Text className={`text-base leading-[21px] ${textClass}`}>
                {date.getDate()}
              </Text>
              <View
                className={`h-0.5 w-5 rounded-full ${isToday ? 'bg-amber-400' : 'bg-transparent'}`}
              />
              <Text className={`mt-0.5 text-[11px] leading-[14px] ${mutedClass}`}>
                {count > 0 ? count : '–'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
