import { CalendarDays, CalendarPlus, Plus, RotateCw } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WeekSelector } from '../../components/WeekSelector';
import { useTheme } from '../../theme/ThemeProvider';
import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import type { NewStudyTask, StudyTask } from '../tasks/taskTypes';
import { getDateKey } from '../tasks/taskTypes';
import { StudyTaskCard } from './components/StudyTaskCard';
import { StudyTaskDetailModal } from './components/StudyTaskDetailModal';
import { TaskFormModal } from './components/TaskFormModal';

function getSelectedDateLabel(date: Date) {
  const label = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatDuration(minutes: number) {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

export function WeekScreen() {
  const { colors, settings } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 480;
  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';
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
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [formVisible, setFormVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | undefined>();
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const selectedDateKey = getDateKey(selectedDate);
  const dayTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.date === selectedDateKey)
        .sort((first, second) =>
          first.startTime.localeCompare(second.startTime),
        ),
    [tasks, selectedDateKey],
  );
  const viewingTask =
    tasks.find((task) => task.id === viewingTaskId) ?? null;
  const completedCount = dayTasks.filter((task) => task.completed).length;
  const totalMinutes = dayTasks.reduce(
    (total, task) => total + task.durationMinutes,
    0,
  );
  const completedMinutes = dayTasks
    .filter((task) => task.completed)
    .reduce((total, task) => total + task.durationMinutes, 0);
  const dayProgressPercent =
    dayTasks.length > 0 ? Math.round((completedCount / dayTasks.length) * 100) : 0;

  function openCreateForm() {
    setEditingTask(undefined);
    setFormVisible(true);
  }

  function openEditForm(task: StudyTask) {
    setEditingTask(task);
    setFormVisible(true);
  }

  async function handleSave(
    changes: NewStudyTask[],
  ) {
    if (changes.length === 0) {
      throw new Error('Selecione pelo menos um dia da semana.');
    }

    if (editingTask) {
      await updateTask(editingTask.id, changes[0]);
    } else {
      await addTasks(changes);
    }
    setActionError(null);
  }

  async function handleOpenStudyLink(url: string) {
    try {
      await openSafeStudyLink(url);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível abrir o link de estudo.',
      );
    }
  }

  async function handleToggle(task: StudyTask) {
    setActionError(null);
    try {
      await toggleTask(task.id);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar a atividade.',
      );
    }
  }

  async function handleDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível excluir a atividade.',
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-8 pt-5 md:mx-auto md:w-full md:max-w-[1150px] md:px-8 md:pt-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary">
              <CalendarDays color={colors.primaryLight} size={22} />
            </View>
            <View>
              <Text
                numberOfLines={1}
                className="text-[18px] font-bold text-dev-text md:text-[22px]"
              >
                Cronograma de estudos
              </Text>
              <Text className="text-xs text-dev-textSecondary">
                Organize seu ritmo de estudos
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Adicionar atividade"
            onPress={openCreateForm}
            disabled={isLoading || Boolean(loadError)}
            className="min-h-11 flex-row items-center justify-center gap-2 rounded-2xl bg-dev-primary px-4 active:opacity-80 disabled:opacity-50"
          >
            <Plus color={colors.onPrimary} size={18} />
            {!isCompact ? (
              <Text className="text-xs font-bold text-dev-on-primary">
                Nova atividade
              </Text>
            ) : null}
          </Pressable>
        </View>

        {loadError ? (
          <View className="gap-3 rounded-2xl border border-dev-danger/40 bg-dev-surface p-4">
            <Text accessibilityRole="alert" className="text-sm text-dev-danger">
              Não foi possível carregar suas atividades: {loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void reload()}
              className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-dev-secondary"
            >
              <RotateCw color={colors.primaryLight} size={17} />
              <Text className="font-semibold text-dev-text">Tentar novamente</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View className="gap-6 xl:flex-row">
            <View className="gap-6 xl:min-w-0 xl:flex-[0.9]">
              <WeekSelector
                selectedDate={selectedDate}
                tasks={tasks}
                title="Ritmo da semana"
                onSelectDate={setSelectedDate}
              />

              {actionError && (
                <Text
                  accessibilityRole="alert"
                  className="rounded-xl border border-dev-danger/40 bg-dev-surface px-4 py-3 text-sm text-dev-danger"
                >
                  {actionError}
                </Text>
              )}

              <View
                className={`gap-3 rounded-[20px] border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1 gap-1">
                    <Text className="text-[16px] font-bold text-dev-text">
                      {getSelectedDateLabel(selectedDate)}
                    </Text>
                    <Text className="text-xs text-dev-textSecondary">
                      {dayTasks.length === 1
                        ? '1 atividade planejada'
                        : `${dayTasks.length} atividades planejadas`}
                    </Text>
                  </View>
                  <View className="rounded-full bg-dev-secondary px-3 py-1.5">
                    <Text className="text-xs font-semibold text-dev-primaryLight">
                      {completedCount}/{dayTasks.length} concluídas
                    </Text>
                  </View>
                </View>

                <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                  <View
                    className="h-full rounded-full bg-dev-primary"
                    style={{ width: `${dayProgressPercent}%` }}
                  />
                </View>

                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-xs text-dev-textSecondary">
                    {totalMinutes === 0
                      ? 'Nenhum tempo de estudo planejado'
                      : `${formatDuration(totalMinutes)} planejados`}
                  </Text>
                  {completedMinutes > 0 ? (
                    <Text className="text-xs font-semibold text-dev-primaryLight">
                      {formatDuration(completedMinutes)} concluídos
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>

            <View className="gap-3 xl:min-w-0 xl:flex-1">
              <View className="flex-row items-center justify-between">
                <Text className="text-[18px] font-bold text-dev-text">
                  Agenda do dia
                </Text>
                {dayTasks.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={openCreateForm}
                    className="flex-row items-center gap-1.5 py-2"
                  >
                    <Plus color={colors.primaryLight} size={16} />
                    <Text className="text-xs font-semibold text-dev-primaryLight">
                      Adicionar
                    </Text>
                  </Pressable>
                )}
              </View>

              {isLoading ? (
                <View className="items-center rounded-[20px] border border-dev-border bg-dev-surface px-5 py-8">
                  <Text className="text-sm text-dev-textSecondary">
                    Carregando suas atividades...
                  </Text>
                  </View>
              ) : dayTasks.length > 0 ? (
                <View className="gap-3">
                  {dayTasks.map((task) => (
                    <StudyTaskCard
                      key={task.id}
                      task={task}
                      onView={() => setViewingTaskId(task.id)}
                      onToggle={() => void handleToggle(task)}
                      onEdit={() => openEditForm(task)}
                      onDelete={() => setTaskToDelete(task)}
                      onOpenLink={(url) => void handleOpenStudyLink(url)}
                    />
                  ))}
                </View>
              ) : (
                <View className="items-center rounded-[20px] border border-dev-border bg-dev-surface px-5 py-7">
                  <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl bg-dev-secondary">
                    <CalendarPlus color={colors.primaryLight} size={23} />
                  </View>
                  <Text className="text-[15px] font-bold text-dev-text">
                    Dia livre
                  </Text>
                  <Text className="mt-1.5 max-w-[250px] text-center text-xs leading-[18px] text-dev-textSecondary">
                    Ainda não há estudos planejados para este dia. Adicione
                    uma atividade para organizar sua rotina.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={openCreateForm}
                    disabled={isLoading}
                    className="mt-4 min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-dev-primary px-4 active:opacity-80"
                  >
                    <Plus color={colors.onPrimary} size={17} />
                    <Text className="text-xs font-bold text-dev-on-primary">
                      Adicionar atividade
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
            </View>
          </>
        )}
      </ScrollView>

      {viewingTask && (
        <StudyTaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTaskId(null)}
          onEdit={() => {
            setViewingTaskId(null);
            openEditForm(viewingTask);
          }}
          onDelete={() => {
            setViewingTaskId(null);
            setTaskToDelete(viewingTask);
          }}
          onToggle={() => void handleToggle(viewingTask)}
          onOpenLink={(url) => void handleOpenStudyLink(url)}
        />
      )}

      {formVisible && (
        <TaskFormModal
          key={editingTask?.id ?? 'new-task'}
          visible
          selectedDate={selectedDate}
          task={editingTask}
          onClose={() => setFormVisible(false)}
          onSave={handleSave}
        />
      )}

      <DeleteTaskModal
        task={taskToDelete}
        isDeleting={isDeleting}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </SafeAreaView>
  );
}
