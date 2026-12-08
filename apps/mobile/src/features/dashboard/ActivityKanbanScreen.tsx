import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '../../components/ScreenHeader';
import { useTheme } from '../../theme/ThemeProvider';
import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import type { NewStudyTask, StudyTask, StudyTaskStatus } from '../tasks/taskTypes';
import { StudyTaskDetailModal } from '../week/components/StudyTaskDetailModal';
import { TaskFormModal } from '../week/components/TaskFormModal';

import { ActivityKanbanBoard } from './components/ActivityKanbanBoard';

type BoardMode = 'day' | 'week';

function showTaskError(error: unknown) {
  Alert.alert(
    'Não foi possível atualizar',
    error instanceof Error ? error.message : 'Tente novamente.',
  );
}

export function ActivityKanbanScreen() {
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [boardMode, setBoardMode] = useState<BoardMode>('day');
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
  const viewingTask = tasks.find((task) => task.id === viewingTaskId);

  async function handleMoveTaskDate(
    taskId: string,
    date: string,
  ): Promise<boolean> {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) {
      showTaskError(new Error('A atividade que você tentou mover não foi encontrada.'));
      return false;
    }

    try {
      await updateTask(taskId, {
        title: task.title,
        date,
        startTime: task.startTime,
        durationMinutes: task.durationMinutes,
        description: task.description,
        studyLink: task.studyLink,
        subjectId: task.subjectId,
        topicId: task.topicId,
        status: task.status,
      });
      return true;
    } catch (error) {
      showTaskError(error);
      return false;
    }
  }

  async function handleUpdateTaskStatus(
    taskId: string,
    status: StudyTaskStatus,
  ): Promise<boolean> {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) {
      showTaskError(new Error('A atividade que você tentou mover não foi encontrada.'));
      return false;
    }

    try {
      await updateTask(taskId, {
        title: task.title,
        date: task.date,
        startTime: task.startTime,
        durationMinutes: task.durationMinutes,
        description: task.description,
        studyLink: task.studyLink,
        subjectId: task.subjectId,
        topicId: task.topicId,
        status,
      });
      return true;
    } catch (error) {
      showTaskError(error);
      return false;
    }
  }

  async function handleSaveTasks(
    updatedTasks: NewStudyTask[],
  ) {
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

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-[92px] pt-3 md:mx-auto md:w-full md:max-w-[1400px] md:px-8 md:pt-8"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader />
        {loadError && (
          <Pressable
            accessibilityRole="button"
            onPress={() => void reload()}
            className="rounded-2xl border border-dev-danger/40 bg-dev-surface px-4 py-3"
          >
            <Text className="text-sm text-dev-danger">
              Não foi possível carregar as atividades. Toque para tentar
              novamente.
            </Text>
          </Pressable>
        )}
        <ActivityKanbanBoard
          selectedDate={selectedDate}
          tasks={tasks}
          isLoading={isLoading}
          mode={boardMode}
          onSelectDate={setSelectedDate}
          onModeChange={setBoardMode}
          onAddTask={openCreateForm}
          onOpenTask={(task) => setViewingTaskId(task.id)}
          onMoveTaskDate={handleMoveTaskDate}
          onUpdateTaskStatus={handleUpdateTaskStatus}
        />
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir assistente"
        onPress={() => router.push('/assistant')}
        className="absolute bottom-[18px] right-5 h-[54px] w-[54px] items-center justify-center rounded-[20px] border border-dev-primaryLight bg-dev-primary active:opacity-80"
        style={{
          shadowColor: colors.primary,
          shadowOpacity: 0.3,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 5 },
          elevation: 8,
        }}
      >
        <Sparkles color={colors.onPrimary} size={22} />
      </Pressable>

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
