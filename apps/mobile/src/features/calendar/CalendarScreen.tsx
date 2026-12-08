import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../theme/ThemeProvider';
import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import type { NewStudyTask, StudyTask } from '../tasks/taskTypes';
import { StudyTaskDetailModal } from '../week/components/StudyTaskDetailModal';
import { TaskFormModal } from '../week/components/TaskFormModal';

import {
  addMonths,
  formatFullDate,
  formatMonthTitle,
  getDateKey,
  groupTasksByDate,
  isSameMonth,
} from './calendarUtils';
import {
  CreateButton,
  MiniCalendar,
  MonthGrid,
  TaskChip,
} from './components/MonthCalendar';

function showTaskError(error: unknown) {
  Alert.alert(
    'Não foi possível atualizar',
    error instanceof Error ? error.message : 'Tente novamente.',
  );
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function CalendarScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  // Largura útil descontando a barra lateral do tablet.
  const isWide = width >= 1100;
  const isCompact = width < 768;

  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | undefined>();
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    tasks,
    isLoading,
    loadError,
    reload,
    addTasks,
    updateTask,
    deleteTask,
    toggleTask,
  } = useTasks();

  const tasksByDate = useMemo(() => groupTasksByDate(tasks), [tasks]);
  const viewingTask = tasks.find((task) => task.id === viewingTaskId);
  const selectedTasks = tasksByDate.get(getDateKey(selectedDate)) ?? [];

  function changeMonth(amount: number) {
    setVisibleMonth((current) => addMonths(current, amount));
  }

  function goToToday() {
    const today = new Date();
    setVisibleMonth(startOfMonth(today));
    setSelectedDate(today);
  }

  function selectDay(day: Date) {
    setSelectedDate(day);
    if (!isSameMonth(day, visibleMonth)) setVisibleMonth(startOfMonth(day));
  }

  function openCreateForm(date: Date) {
    setSelectedDate(date);
    setEditingTask(undefined);
    setIsFormVisible(true);
  }

  function openEditForm(task: StudyTask) {
    setViewingTaskId(null);
    setSelectedDate(new Date(`${task.date}T12:00:00`));
    setEditingTask(task);
    setIsFormVisible(true);
  }

  async function handleSaveTasks(updatedTasks: NewStudyTask[]) {
    if (editingTask) {
      const [updatedTask] = updatedTasks;
      if (!updatedTask) return;
      await updateTask(editingTask.id, updatedTask);
    } else {
      await addTasks(updatedTasks);
    }
  }

  async function handleToggleTask(taskId: string) {
    try {
      await toggleTask(taskId);
    } catch (error) {
      showTaskError(error);
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } catch (error) {
      showTaskError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleOpenLink(url: string) {
    try {
      await openSafeStudyLink(url);
    } catch (error) {
      showTaskError(error);
    }
  }

  const selectedDayAgenda = (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-[13px] font-semibold text-dev-text">
          {formatFullDate(selectedDate)}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => openCreateForm(selectedDate)}
          className="rounded-lg px-2 py-1 active:bg-dev-secondary"
        >
          <Text className="text-xs font-semibold text-dev-primaryLight">+ Adicionar</Text>
        </Pressable>
      </View>
      {selectedTasks.length === 0 ? (
        <Text className="text-xs text-dev-textSecondary">
          Nenhuma atividade neste dia.
        </Text>
      ) : (
        selectedTasks.map((task) => (
          <TaskChip key={task.id} task={task} onPress={() => setViewingTaskId(task.id)} />
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      {/* Cabeçalho estilo Google Agenda */}
      <View className="flex-row flex-wrap items-center gap-3 border-b border-dev-border px-5 py-3 md:px-8">
        <Pressable
          accessibilityRole="button"
          onPress={goToToday}
          className="rounded-full border border-dev-border px-4 py-1.5 active:bg-dev-secondary"
        >
          <Text className="text-sm font-semibold text-dev-text">Hoje</Text>
        </Pressable>
        <View className="flex-row">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
            onPress={() => changeMonth(-1)}
            className="h-9 w-9 items-center justify-center rounded-full active:bg-dev-secondary"
          >
            <ChevronLeft color={colors.text} size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
            onPress={() => changeMonth(1)}
            className="h-9 w-9 items-center justify-center rounded-full active:bg-dev-secondary"
          >
            <ChevronRight color={colors.text} size={20} />
          </Pressable>
        </View>
        <Text className="flex-1 text-xl font-semibold text-dev-text">
          {formatMonthTitle(visibleMonth)}
        </Text>
        {isLoading && <ActivityIndicator color={colors.primaryLight} />}
      </View>

      {loadError && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void reload()}
          className="mx-5 mt-3 rounded-2xl border border-dev-danger/40 bg-dev-surface px-4 py-3"
        >
          <Text className="text-sm text-dev-danger">
            Não foi possível carregar as atividades. Toque para tentar novamente.
          </Text>
        </Pressable>
      )}

      <ScrollView
        contentContainerClassName={[
          'gap-5 px-3 pb-[92px] pt-4 md:px-6',
          isWide ? 'flex-row items-start' : '',
        ].join(' ')}
        showsVerticalScrollIndicator={false}
      >
        {isWide && (
          <View className="w-[230px] gap-6">
            <CreateButton onPress={() => openCreateForm(selectedDate)} />
            <MiniCalendar
              month={visibleMonth}
              selectedDate={selectedDate}
              tasksByDate={tasksByDate}
              onChangeMonth={changeMonth}
              onSelectDay={selectDay}
            />
            {selectedDayAgenda}
          </View>
        )}

        <View className="min-w-0 flex-1 gap-5">
          {!isWide && <CreateButton onPress={() => openCreateForm(selectedDate)} />}
          <MonthGrid
            month={visibleMonth}
            tasksByDate={tasksByDate}
            selectedDate={selectedDate}
            compact={isCompact}
            onSelectDay={selectDay}
            onCreateOnDay={openCreateForm}
            onOpenTask={(task) => setViewingTaskId(task.id)}
          />
          {!isWide && (
            <View className="rounded-2xl border border-dev-border bg-dev-surface p-4">
              {selectedDayAgenda}
            </View>
          )}
        </View>
      </ScrollView>

      {isFormVisible && (
        <TaskFormModal
          key={editingTask?.id ?? 'new-task'}
          visible={isFormVisible}
          selectedDate={selectedDate}
          task={editingTask}
          onClose={() => {
            setIsFormVisible(false);
            setEditingTask(undefined);
          }}
          onSave={handleSaveTasks}
        />
      )}
      {viewingTask && (
        <StudyTaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTaskId(null)}
          onEdit={() => openEditForm(viewingTask)}
          onDelete={() => {
            setViewingTaskId(null);
            setTaskToDelete(viewingTask);
          }}
          onToggle={() => void handleToggleTask(viewingTask.id)}
          onOpenLink={(url) => void handleOpenLink(url)}
        />
      )}
      <DeleteTaskModal
        task={taskToDelete}
        isDeleting={isDeleting}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </SafeAreaView>
  );
}
