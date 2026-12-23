import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, View, type ViewInstance } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { Chip } from '../../errors/components/ErrorUi';
import { TaskStatusBoard } from '../../tasks/components/TaskStatusBoard';
import { getDateKey, type StudyTask } from '../../tasks/taskTypes';

type BoardMode = 'day' | 'week';

interface ActivityKanbanBoardProps {
  selectedDate: Date;
  tasks: StudyTask[];
  isLoading: boolean;
  mode: BoardMode;
  onSelectDate: (date: Date) => void;
  onModeChange: (mode: BoardMode) => void;
  onOpenTask: (task: StudyTask) => void;
  onMoveTaskDate: (taskId: string, date: string) => Promise<boolean>;
}

interface BoardDay {
  date: Date;
  key: string;
  label: string;
  accessibilityLabel: string;
}

function getWeekDates(date: Date): BoardDay[] {
  const monday = new Date(date);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return {
      date: day,
      key: getDateKey(day),
      label: new Intl.DateTimeFormat('pt-BR', {
        weekday: 'short',
      })
        .format(day)
        .replace('.', ''),
      accessibilityLabel: new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
      }).format(day),
    };
  });
}

function formatWeekRange(days: BoardDay[]) {
  if (days.length === 0) return '';
  const formatter = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  });
  return `${formatter.format(days[0].date)} – ${formatter.format(days[6].date)}`;
}

/** Quadro do dia ou da semana. Soltar o card em um dia muda a data dele. */
export function ActivityKanbanBoard({
  selectedDate,
  tasks,
  isLoading,
  mode,
  onSelectDate,
  onModeChange,
  onOpenTask,
  onMoveTaskDate,
}: ActivityKanbanBoardProps) {
  const { colors } = useTheme();
  const dayRefs = useRef(new Map<string, ViewInstance>());
  const getDayViews = useCallback(() => dayRefs.current, []);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const weekDays = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  const selectedKey = getDateKey(selectedDate);
  const visibleTasks = tasks.filter((task) =>
    mode === 'day'
      ? task.date === selectedKey
      : task.date >= weekDays[0].key && task.date <= weekDays[6].key,
  );

  async function handleDropDay(task: StudyTask, day: string) {
    if (task.date === day) return;
    const moved = await onMoveTaskDate(task.id, day);
    const target = weekDays.find((item) => item.key === day);
    if (moved && mode === 'day' && target) onSelectDate(target.date);
  }

  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap items-center justify-between gap-3">
        <View className="flex-row gap-2">
          <Chip
            label="Dia"
            active={mode === 'day'}
            onPress={() => onModeChange('day')}
          />
          <Chip
            label="Semana"
            active={mode === 'week'}
            onPress={() => onModeChange('week')}
          />
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="text-xs text-dev-textSecondary">
            {formatWeekRange(weekDays)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Semana anterior"
            onPress={() => {
              const date = new Date(selectedDate);
              date.setDate(date.getDate() - 7);
              onSelectDate(date);
            }}
            className="h-10 w-10 items-center justify-center rounded-full border border-dev-border bg-dev-surface active:opacity-75"
          >
            <ChevronLeft color={colors.textSecondary} size={19} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próxima semana"
            onPress={() => {
              const date = new Date(selectedDate);
              date.setDate(date.getDate() + 7);
              onSelectDate(date);
            }}
            className="h-10 w-10 items-center justify-center rounded-full border border-dev-border bg-dev-surface active:opacity-75"
          >
            <ChevronRight color={colors.textSecondary} size={19} />
          </Pressable>
        </View>
      </View>

      <View className="flex-row rounded-2xl border border-dev-border bg-dev-surface p-2">
        {weekDays.map((day) => {
          const isSelected = day.key === selectedKey;
          return (
            <Pressable
              key={day.key}
              ref={(node) => {
                if (node) dayRefs.current.set(day.key, node);
                else dayRefs.current.delete(day.key);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${day.accessibilityLabel}, ${day.date.getDate()}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectDate(day.date)}
              className={`min-h-14 flex-1 items-center justify-center gap-1 rounded-xl ${
                hoveredDay === day.key ? 'bg-dev-primary/20' : ''
              }`}
            >
              <Text
                className={`text-xs ${isSelected ? 'text-dev-primaryLight' : 'text-dev-textSecondary'}`}
              >
                {day.label}
              </Text>
              <Text
                className={`text-sm ${isSelected ? 'text-dev-primaryLight' : 'text-dev-text'}`}
              >
                {day.date.getDate()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text className="text-xs text-dev-textSecondary">
        Arraste o card para outra coluna ou para um dia da semana. No celular,
        segure o card antes de arrastar.
      </Text>

      {isLoading ? (
        <Text className="py-4 text-xs text-dev-textSecondary">
          Carregando...
        </Text>
      ) : (
        <TaskStatusBoard
          tasks={visibleTasks}
          onOpenTask={onOpenTask}
          getDayViews={getDayViews}
          onHoverDay={setHoveredDay}
          onDropDay={(task, day) => void handleDropDay(task, day)}
        />
      )}
    </View>
  );
}
