import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GripVertical,
  Plus,
} from 'lucide-react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollViewInstance,
  ViewInstance,
} from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';
import { getDateKey } from '../../tasks/taskTypes';

type BoardMode = 'day' | 'week';

interface ActivityKanbanBoardProps {
  selectedDate: Date;
  tasks: StudyTask[];
  isLoading: boolean;
  mode: BoardMode;
  onSelectDate: (date: Date) => void;
  onModeChange: (mode: BoardMode) => void;
  onAddTask: (date: Date) => void;
  onOpenTask: (task: StudyTask) => void;
  onMoveTaskDate: (taskId: string, date: string) => Promise<boolean>;
  onUpdateTaskStatus: (
    taskId: string,
    status: StudyTaskStatus,
  ) => Promise<boolean>;
}

interface BoardDay {
  date: Date;
  key: string;
  label: string;
  accessibilityLabel: string;
}

interface LayoutRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type DropTarget =
  | { type: 'date'; date: string }
  | { type: 'status'; status: StudyTaskStatus };

const BOARD_COLUMN_WIDTH = 280;
const BOARD_STATUSES: {
  id: StudyTaskStatus;
  label: string;
}[] = [
  { id: 'todo', label: 'A fazer' },
  { id: 'doing', label: 'Fazendo' },
  { id: 'done', label: 'Feito' },
];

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

function formatTaskDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day));
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (remainder === 0) return `${hours} h`;
  return `${hours} h ${remainder} min`;
}

function TaskCardFace({
  task,
  showDate,
  showDragHandle = false,
}: {
  task: StudyTask;
  showDate: boolean;
  showDragHandle?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View className="gap-3 rounded-2xl border border-dev-border bg-dev-surface p-3.5">
      <View className="flex-row items-start justify-between gap-2">
        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={3}
            className={`text-sm font-semibold ${
              task.status === 'done'
                ? 'text-dev-textSecondary line-through'
                : 'text-dev-text'
            }`}
          >
            {task.title}
          </Text>
        </View>
        {showDragHandle ? (
          <GripVertical color={colors.textSecondary} size={17} />
        ) : null}
      </View>
      {showDate ? (
        <View className="flex-row items-center gap-1.5">
          <CalendarDays color={colors.textSecondary} size={14} />
          <Text className="text-xs text-dev-textSecondary">
            {formatTaskDate(task.date)}
          </Text>
        </View>
      ) : null}
      {task.description ? (
        <Text
          numberOfLines={3}
          className="text-xs leading-5 text-dev-textSecondary"
        >
          {task.description}
        </Text>
      ) : null}
      <View className="flex-row items-center gap-1.5">
        <Clock3 color={colors.textSecondary} size={14} />
        <Text className="text-xs text-dev-textSecondary">
          {task.startTime} · {formatDuration(task.durationMinutes)}
        </Text>
      </View>
      {task.studyLink ? (
        <Text numberOfLines={1} className="text-xs text-dev-primaryLight">
          Material de estudo
        </Text>
      ) : null}
    </View>
  );
}

function DraggableTaskCard({
  task,
  isDragging,
  showDate,
  onPress,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: {
  task: StudyTask;
  isDragging: boolean;
  showDate: boolean;
  onPress: () => void;
  onDragStart: (task: StudyTask, x: number, y: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (taskId: string, x: number, y: number) => void;
  onDragCancel: () => void;
}) {
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .activateAfterLongPress(250)
        .runOnJS(true)
        .onStart((event) =>
          onDragStart(task, event.absoluteX, event.absoluteY),
        )
        .onUpdate((event) => onDragMove(event.absoluteX, event.absoluteY))
        .onEnd((event) =>
          onDragEnd(task.id, event.absoluteX, event.absoluteY),
        )
        .onFinalize(onDragCancel),
    [onDragCancel, onDragEnd, onDragMove, onDragStart, task],
  );

  return (
    <GestureDetector gesture={gesture} touchAction="auto">
      <View className={isDragging ? 'opacity-35' : ''}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Abrir atividade ${task.title}. Pressione e segure para mover entre status.`}
          onPress={onPress}
        >
          <TaskCardFace
            task={task}
            showDate={showDate}
            showDragHandle
          />
        </Pressable>
      </View>
    </GestureDetector>
  );
}

export function ActivityKanbanBoard({
  selectedDate,
  tasks,
  isLoading,
  mode,
  onSelectDate,
  onModeChange,
  onAddTask,
  onOpenTask,
  onMoveTaskDate,
  onUpdateTaskStatus,
}: ActivityKanbanBoardProps) {
  const { colors } = useTheme();
  const weekDays = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  const groupedTasks = useMemo(() => {
    const byStatus = new Map<StudyTaskStatus, StudyTask[]>(
      BOARD_STATUSES.map(({ id }) => [id, []]),
    );
    const startDate = weekDays[0].key;
    const endDate = weekDays[6].key;

    for (const task of tasks) {
      const isVisible =
        mode === 'day'
          ? task.date === getDateKey(selectedDate)
          : task.date >= startDate && task.date <= endDate;
      if (isVisible) byStatus.get(task.status)?.push(task);
    }

    for (const statusTasks of byStatus.values()) {
      statusTasks.sort(
        (first, second) =>
          first.date.localeCompare(second.date) ||
          first.startTime.localeCompare(second.startTime),
      );
    }
    return byStatus;
  }, [mode, selectedDate, tasks, weekDays]);

  const rootRef = useRef<ViewInstance | null>(null);
  const selectorRef = useRef<ViewInstance | null>(null);
  const boardRef = useRef<ViewInstance | null>(null);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const rootOriginRef = useRef({ x: 0, y: 0 });
  const selectorRectRef = useRef<LayoutRect | null>(null);
  const boardRectRef = useRef<LayoutRect | null>(null);
  const columnLayoutsRef = useRef(new Map<StudyTaskStatus, LayoutRect>());
  const daysRef = useRef(weekDays);
  const scrollOffsetRef = useRef(0);
  const maxScrollRef = useRef(0);
  const contentWidthRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pendingGhostPositionRef = useRef({ x: 0, y: 0 });
  const frameRef = useRef<number | null>(null);
  const [draggingTask, setDraggingTask] = useState<StudyTask | null>(null);
  const [ghostPosition, setGhostPosition] = useState({ x: 0, y: 0 });
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const modeRef = useRef(mode);
  const tasksRef = useRef(tasks);
  const moveDateRef = useRef(onMoveTaskDate);
  const updateStatusRef = useRef(onUpdateTaskStatus);
  const selectDateRef = useRef(onSelectDate);

  useEffect(() => {
    daysRef.current = weekDays;
    modeRef.current = mode;
    tasksRef.current = tasks;
    moveDateRef.current = onMoveTaskDate;
    updateStatusRef.current = onUpdateTaskStatus;
    selectDateRef.current = onSelectDate;
  }, [
    mode,
    onMoveTaskDate,
    onSelectDate,
    onUpdateTaskStatus,
    tasks,
    weekDays,
  ]);

  const measureWindowRect = useCallback(
    (
      ref: React.RefObject<ViewInstance | null>,
      onMeasured: (rect: LayoutRect) => void,
    ) => {
      ref.current?.measureInWindow((x, y, width, height) => {
        onMeasured({ x, y, width, height });
      });
    },
    [],
  );

  const refreshWindowMeasurements = useCallback(() => {
    measureWindowRect(rootRef, (rect) => {
      rootOriginRef.current = { x: rect.x, y: rect.y };
    });
    measureWindowRect(selectorRef, (rect) => {
      selectorRectRef.current = rect;
    });
    measureWindowRect(boardRef, (rect) => {
      boardRectRef.current = rect;
      maxScrollRef.current = Math.max(0, contentWidthRef.current - rect.width);
    });
  }, [measureWindowRect]);

  const findDropTarget = useCallback((x: number, y: number) => {
    const selectorRect = selectorRectRef.current;
    if (
      selectorRect &&
      x >= selectorRect.x &&
      x <= selectorRect.x + selectorRect.width &&
      y >= selectorRect.y &&
      y <= selectorRect.y + selectorRect.height
    ) {
      const days = daysRef.current;
      const dayWidth = selectorRect.width / days.length;
      const dayIndex = Math.min(
        days.length - 1,
        Math.floor((x - selectorRect.x) / dayWidth),
      );
      const day = days[dayIndex];
      if (day) return { type: 'date', date: day.key } satisfies DropTarget;
    }

    const boardRect = boardRectRef.current;
    if (!boardRect) return null;

    for (const { id } of BOARD_STATUSES) {
      const layout = columnLayoutsRef.current.get(id);
      if (!layout) continue;

      const left = boardRect.x + layout.x - scrollOffsetRef.current;
      const top = boardRect.y + layout.y;
      if (
        x >= left &&
        x <= left + layout.width &&
        y >= top &&
        y <= top + layout.height
      ) {
        return { type: 'status', status: id } satisfies DropTarget;
      }
    }
    return null;
  }, []);

  const updateDragPosition = useCallback(
    (x: number, y: number) => {
      pointerRef.current = { x, y };
      setDropTarget(findDropTarget(x, y));

      const origin = boardRectRef.current ?? rootOriginRef.current;
      pendingGhostPositionRef.current = {
        x: x - origin.x - 112,
        y: y - origin.y - 28,
      };
      if (frameRef.current !== null) return;
      frameRef.current = requestAnimationFrame(() => {
        setGhostPosition(pendingGhostPositionRef.current);
        frameRef.current = null;
      });
    },
    [findDropTarget],
  );

  const handleDragStart = useCallback(
    (task: StudyTask, x: number, y: number) => {
      refreshWindowMeasurements();
      setDraggingTask(task);
      updateDragPosition(x, y);
    },
    [refreshWindowMeasurements, updateDragPosition],
  );

  const handleDragMove = useCallback(
    (x: number, y: number) => updateDragPosition(x, y),
    [updateDragPosition],
  );

  const clearDragState = useCallback(() => {
    setDraggingTask(null);
    setGhostPosition({ x: 0, y: 0 });
    setDropTarget(null);
  }, []);

  const handleDragEnd = useCallback(
    (taskId: string, x: number, y: number) => {
      const target = findDropTarget(x, y);
      const draggedTask = tasksRef.current.find((task) => task.id === taskId);
      clearDragState();
      if (!draggedTask || !target) {
        return;
      }
      if (target.type === 'date') {
        if (draggedTask.date === target.date) return;
        void moveDateRef.current(taskId, target.date).then((moved) => {
          if (moved && modeRef.current === 'day') {
            const selectedDay = daysRef.current.find(
              (day) => day.key === target.date,
            );
            if (selectedDay) selectDateRef.current(selectedDay.date);
          }
        });
      } else if (draggedTask.status !== target.status) {
        void updateStatusRef.current(taskId, target.status);
      }
    },
    [clearDragState, findDropTarget],
  );

  const handleRootLayout = useCallback(() => {
    measureWindowRect(rootRef, (rect) => {
      rootOriginRef.current = { x: rect.x, y: rect.y };
    });
  }, [measureWindowRect]);

  const handleBoardLayout = useCallback(() => {
    measureWindowRect(boardRef, (rect) => {
      boardRectRef.current = rect;
      maxScrollRef.current = Math.max(0, contentWidthRef.current - rect.width);
    });
  }, [measureWindowRect]);

  const handleSelectorLayout = useCallback(() => {
    measureWindowRect(selectorRef, (rect) => {
      selectorRectRef.current = rect;
    });
  }, [measureWindowRect]);

  const handleContentSizeChange = useCallback(
    (width: number) => {
      contentWidthRef.current = width;
      maxScrollRef.current = Math.max(
        0,
        width - (boardRectRef.current?.width ?? 0),
      );
    },
    [],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollOffsetRef.current = event.nativeEvent.contentOffset.x;
      const { x, y } = pointerRef.current;
      setDropTarget(findDropTarget(x, y));
    },
    [findDropTarget],
  );

  useEffect(() => {
    if (!draggingTask) return;

    const interval = setInterval(() => {
      const board = boardRectRef.current;
      if (!board) return;

      const pointerX = pointerRef.current.x;
      const edgeSize = 36;
      let nextOffset = scrollOffsetRef.current;
      if (pointerX < board.x + edgeSize) {
        nextOffset = Math.max(0, nextOffset - 10);
      } else if (pointerX > board.x + board.width - edgeSize) {
        nextOffset = Math.min(maxScrollRef.current, nextOffset + 10);
      }

      if (nextOffset !== scrollOffsetRef.current) {
        scrollOffsetRef.current = nextOffset;
        scrollRef.current?.scrollTo({ x: nextOffset, animated: false });
        setDropTarget(findDropTarget(pointerX, pointerRef.current.y));
      }
    }, 40);

    return () => clearInterval(interval);
  }, [draggingTask, findDropTarget]);

  const handleColumnLayout = useCallback(
    (status: StudyTaskStatus, event: LayoutChangeEvent) => {
      columnLayoutsRef.current.set(status, event.nativeEvent.layout);
    },
    [],
  );

  useEffect(
    () => () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    },
    [],
  );

  const dateLabels = useMemo(
    () =>
      weekDays.map((day) => ({
        ...day,
        weekday: day.label.toLocaleUpperCase('pt-BR'),
        dayOfMonth: day.date.getDate(),
        isSelected: day.key === getDateKey(selectedDate),
      })),
    [selectedDate, weekDays],
  );

  return (
    <View
      ref={rootRef}
      onLayout={handleRootLayout}
      className="relative gap-5"
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-[20px] font-bold text-dev-text">
            Quadro de atividades
          </Text>
          <Text className="text-xs text-dev-textSecondary">
            {formatWeekRange(weekDays)}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Adicionar atividade"
            onPress={() => onAddTask(selectedDate)}
            className="h-10 w-10 items-center justify-center rounded-full bg-dev-primary active:opacity-75"
          >
            <Plus color={colors.onPrimary} size={18} />
          </Pressable>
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

      <View
        accessibilityRole="tablist"
        className="flex-row gap-1 rounded-xl border border-dev-border bg-dev-surface p-1"
      >
        {([
          ['day', 'Dia'],
          ['week', 'Semana'],
        ] as const).map(([value, label]) => (
          <Pressable
            key={value}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === value }}
            onPress={() => onModeChange(value)}
            className={`min-h-10 flex-1 items-center justify-center rounded-lg ${
              mode === value ? 'bg-dev-primary/20' : ''
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                mode === value
                  ? 'text-dev-primaryLight'
                  : 'text-dev-textSecondary'
              }`}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View
        ref={selectorRef}
        onLayout={handleSelectorLayout}
        className="flex-row rounded-2xl border border-dev-border bg-dev-surface px-2 py-2"
      >
        {dateLabels.map((day) => {
          const isDropTarget =
            dropTarget?.type === 'date' && dropTarget.date === day.key;
          return (
            <Pressable
              key={day.key}
              accessibilityRole="button"
              accessibilityLabel={`${day.accessibilityLabel}, ${day.dayOfMonth}`}
              accessibilityState={{ selected: day.isSelected }}
              onPress={() => onSelectDate(day.date)}
              className={`min-h-14 flex-1 items-center justify-center gap-1 rounded-xl ${
                isDropTarget ? 'bg-dev-primary/20' : ''
              }`}
            >
              <Text
                className={`text-[9px] font-semibold ${
                  day.isSelected
                    ? 'text-dev-primaryLight'
                    : 'text-dev-textSecondary'
                }`}
              >
                {day.weekday}
              </Text>
              <Text
                className={`text-sm font-bold ${
                  day.isSelected ? 'text-dev-primaryLight' : 'text-dev-text'
                }`}
              >
                {day.dayOfMonth}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text className="text-xs text-dev-textSecondary">
        Pressione e segure um card para movê-lo entre status ou para outra
        data.
      </Text>

      <View
        ref={boardRef}
        onLayout={handleBoardLayout}
        className="relative min-h-[420px]"
      >
        <ScrollView
          ref={scrollRef}
          horizontal
          bounces={false}
          onScroll={handleScroll}
          onContentSizeChange={handleContentSizeChange}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator
          contentContainerClassName="gap-3 px-1 pb-2"
        >
          {BOARD_STATUSES.map(({ id, label }) => {
            const columnTasks = groupedTasks.get(id) ?? [];
            const isDropTarget =
              dropTarget?.type === 'status' && dropTarget.status === id;

            return (
              <View
                key={id}
                onLayout={(event) => handleColumnLayout(id, event)}
                style={{ width: BOARD_COLUMN_WIDTH }}
                className={`min-h-[400px] gap-3 rounded-[20px] border p-3 ${
                  isDropTarget
                    ? 'border-dev-primary bg-dev-primary/10'
                    : 'border-dev-border bg-dev-background'
                }`}
              >
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-sm font-bold text-dev-text">
                    {label}
                  </Text>
                  <Text className="rounded-full bg-dev-secondary px-2.5 py-1 text-xs font-semibold text-dev-textSecondary">
                    {columnTasks.length}
                  </Text>
                </View>

                {isLoading ? (
                  <Text className="py-4 text-xs text-dev-textSecondary">
                    Carregando...
                  </Text>
                ) : columnTasks.length > 0 ? (
                  <View className="gap-2">
                    {columnTasks.map((task) => (
                      <DraggableTaskCard
                        key={task.id}
                        task={task}
                        showDate={mode === 'week'}
                        isDragging={draggingTask?.id === task.id}
                        onPress={() => onOpenTask(task)}
                        onDragStart={handleDragStart}
                        onDragMove={handleDragMove}
                        onDragEnd={handleDragEnd}
                        onDragCancel={clearDragState}
                      />
                    ))}
                  </View>
                ) : (
                  <View className="min-h-28 items-center justify-center gap-2 rounded-xl border border-dashed border-dev-border px-3">
                    <CalendarDays color={colors.textSecondary} size={18} />
                    <Text className="text-center text-xs text-dev-textSecondary">
                      Nenhuma atividade
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>

        {draggingTask && (
          <View
            pointerEvents="none"
            className="absolute z-50 w-[248px] opacity-90"
            style={{
              left: 0,
              top: 0,
              transform: [
                { translateX: ghostPosition.x },
                { translateY: ghostPosition.y },
              ],
            }}
          >
            <TaskCardFace
              task={draggingTask}
              showDate={mode === 'week'}
            />
          </View>
        )}
      </View>
    </View>
  );
}
