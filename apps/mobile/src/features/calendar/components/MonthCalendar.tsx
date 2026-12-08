import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask } from '../../tasks/taskTypes';
import {
  WEEKDAY_LABELS,
  WEEKDAY_SHORT,
  formatDayLabel,
  formatMonthTitle,
  getDateKey,
  getMonthWeeks,
  isSameMonth,
} from '../calendarUtils';

const MAX_VISIBLE_TASKS = 3;

function TaskChip({ task, onPress }: { task: StudyTask; onPress: () => void }) {
  const isDone = task.status === 'done';
  const isDoing = task.status === 'doing';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.startTime} ${task.title}`}
      onPress={onPress}
      className="flex-row items-center gap-1.5 rounded-md px-1 py-0.5 active:bg-dev-secondary"
    >
      <View
        className={[
          'h-2 w-2 rounded-full border',
          isDone
            ? 'border-dev-success bg-dev-success'
            : isDoing
              ? 'border-dev-lavender bg-dev-lavender'
              : 'border-dev-primaryLight',
        ].join(' ')}
      />
      <Text
        numberOfLines={1}
        className={[
          'min-w-0 flex-1 text-[11px]',
          isDone ? 'text-dev-textSecondary line-through' : 'text-dev-text',
        ].join(' ')}
      >
        <Text className="text-dev-textSecondary">{task.startTime} </Text>
        <Text className="font-semibold">{task.title}</Text>
      </Text>
    </Pressable>
  );
}

interface MonthGridProps {
  month: Date;
  tasksByDate: Map<string, StudyTask[]>;
  selectedDate: Date;
  compact: boolean;
  onSelectDay: (day: Date) => void;
  onCreateOnDay: (day: Date) => void;
  onOpenTask: (task: StudyTask) => void;
}

export function MonthGrid({
  month,
  tasksByDate,
  selectedDate,
  compact,
  onSelectDay,
  onCreateOnDay,
  onOpenTask,
}: MonthGridProps) {
  const weeks = useMemo(() => getMonthWeeks(month), [month]);
  const todayKey = getDateKey(new Date());
  const selectedKey = getDateKey(selectedDate);

  return (
    <View className="overflow-hidden rounded-2xl border border-dev-border bg-dev-surface">
      <View className="flex-row border-b border-dev-border">
        {(compact ? WEEKDAY_SHORT : WEEKDAY_LABELS).map((label, index) => (
          <Text
            key={`${label}-${index}`}
            className="flex-1 py-2 text-center text-[10px] font-semibold text-dev-textSecondary"
          >
            {label}
          </Text>
        ))}
      </View>

      {weeks.map((week, weekIndex) => (
        <View
          key={getDateKey(week[0])}
          className={[
            'flex-row',
            weekIndex < weeks.length - 1 ? 'border-b border-dev-border' : '',
          ].join(' ')}
        >
          {week.map((day, dayIndex) => {
            const key = getDateKey(day);
            const dayTasks = tasksByDate.get(key) ?? [];
            const inMonth = isSameMonth(day, month);
            const isToday = key === todayKey;
            const isSelected = key === selectedKey;
            const hidden = dayTasks.length - MAX_VISIBLE_TASKS;

            const cellClassName = [
              'min-w-0 flex-1 items-stretch',
              compact ? 'h-14 items-center pt-1.5' : 'min-h-[118px] px-1 pb-1.5 pt-1.5',
              dayIndex < 6 ? 'border-r border-dev-border' : '',
              compact && isSelected ? 'bg-dev-primary/15' : '',
            ].join(' ');
            const accessibilityLabel = `Dia ${day.getDate()}, ${dayTasks.length} atividades`;

            const dayNumber = (
                <View className="items-center">
                  <View
                    className={[
                      'min-w-[26px] items-center justify-center rounded-full px-1.5 py-0.5',
                      isToday ? 'bg-dev-primary' : '',
                    ].join(' ')}
                  >
                    <Text
                      className={[
                        'text-[12px] font-semibold',
                        isToday
                          ? 'text-dev-on-primary'
                          : inMonth
                            ? 'text-dev-text'
                            : 'text-dev-textSecondary/60',
                      ].join(' ')}
                    >
                      {formatDayLabel(day, month)}
                    </Text>
                  </View>
                </View>
            );

            // Na grade compacta a célula inteira é um botão (sem botões internos).
            if (compact) {
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={accessibilityLabel}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelectDay(day)}
                  className={cellClassName}
                >
                  {dayNumber}
                  <View className="mt-1 flex-row gap-0.5">
                    {dayTasks.slice(0, 3).map((task) => (
                      <View
                        key={task.id}
                        className={[
                          'h-1.5 w-1.5 rounded-full',
                          task.status === 'done'
                            ? 'bg-dev-success'
                            : task.status === 'doing'
                              ? 'bg-dev-lavender'
                              : 'bg-dev-primaryLight',
                        ].join(' ')}
                      />
                    ))}
                  </View>
                </Pressable>
              );
            }

            // Na grade completa, número do dia, atividades e espaço vazio são
            // botões irmãos, evitando <button> aninhado na web.
            return (
              <View key={key} className={cellClassName}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Criar atividade. ${accessibilityLabel}`}
                  onPress={() => onCreateOnDay(day)}
                >
                  {dayNumber}
                </Pressable>
                  <View className="mt-1 gap-0.5">
                    {dayTasks.slice(0, MAX_VISIBLE_TASKS).map((task) => (
                      <TaskChip key={task.id} task={task} onPress={() => onOpenTask(task)} />
                    ))}
                    {hidden > 0 && (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => onSelectDay(day)}
                        className="rounded-md px-1 py-0.5 active:bg-dev-secondary"
                      >
                        <Text className="text-[11px] font-semibold text-dev-textSecondary">
                          Mais {hidden}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                <Pressable
                  accessibilityLabel={`Criar atividade em ${day.getDate()}`}
                  onPress={() => onCreateOnDay(day)}
                  className="min-h-4 flex-1"
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

interface MiniCalendarProps {
  month: Date;
  selectedDate: Date;
  tasksByDate: Map<string, StudyTask[]>;
  onChangeMonth: (amount: number) => void;
  onSelectDay: (day: Date) => void;
}

export function MiniCalendar({
  month,
  selectedDate,
  tasksByDate,
  onChangeMonth,
  onSelectDay,
}: MiniCalendarProps) {
  const { colors } = useTheme();
  const weeks = useMemo(() => getMonthWeeks(month), [month]);
  const todayKey = getDateKey(new Date());
  const selectedKey = getDateKey(selectedDate);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-[13px] font-semibold text-dev-text">
          {formatMonthTitle(month)}
        </Text>
        <View className="flex-row">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
            onPress={() => onChangeMonth(-1)}
            className="h-7 w-7 items-center justify-center rounded-full active:bg-dev-secondary"
          >
            <ChevronLeft color={colors.textSecondary} size={16} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
            onPress={() => onChangeMonth(1)}
            className="h-7 w-7 items-center justify-center rounded-full active:bg-dev-secondary"
          >
            <ChevronRight color={colors.textSecondary} size={16} />
          </Pressable>
        </View>
      </View>
      <View className="flex-row">
        {WEEKDAY_SHORT.map((label, index) => (
          <Text
            key={`${label}-${index}`}
            className="flex-1 text-center text-[10px] font-semibold text-dev-textSecondary"
          >
            {label}
          </Text>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={getDateKey(week[0])} className="flex-row">
          {week.map((day) => {
            const key = getDateKey(day);
            const isToday = key === todayKey;
            const isSelected = key === selectedKey;
            const hasTasks = (tasksByDate.get(key)?.length ?? 0) > 0;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`Selecionar dia ${day.getDate()}`}
                onPress={() => onSelectDay(day)}
                className="flex-1 items-center py-0.5"
              >
                <View
                  className={[
                    'h-6 w-6 items-center justify-center rounded-full',
                    isToday ? 'bg-dev-primary' : isSelected ? 'bg-dev-primary/25' : '',
                  ].join(' ')}
                >
                  <Text
                    className={[
                      'text-[10px]',
                      isToday
                        ? 'font-bold text-dev-on-primary'
                        : isSameMonth(day, month)
                          ? hasTasks
                            ? 'font-bold text-dev-text'
                            : 'text-dev-text'
                          : 'text-dev-textSecondary/60',
                    ].join(' ')}
                  >
                    {day.getDate()}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function CreateButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Criar atividade"
      onPress={onPress}
      className="h-12 flex-row items-center gap-2 self-start rounded-2xl bg-dev-secondary px-5 active:opacity-80"
    >
      <Plus color={colors.primaryLight} size={20} />
      <Text className="text-sm font-semibold text-dev-text">Criar</Text>
    </Pressable>
  );
}

export { TaskChip };
