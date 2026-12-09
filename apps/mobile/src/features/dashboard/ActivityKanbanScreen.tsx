import { router } from 'expo-router';
import {
  Kanban,
  LayoutDashboard,
  LayoutGrid,
  List,
  Plus,
  Sparkles,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FadeInView } from '../../components/FadeInView';
import { useTheme } from '../../theme/ThemeProvider';
import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import type { NewStudyTask, StudyTask, StudyTaskStatus } from '../tasks/taskTypes';
import { StudyTaskDetailModal } from '../week/components/StudyTaskDetailModal';
import { TaskFormModal } from '../week/components/TaskFormModal';

import { ActivityKanbanBoard } from './components/ActivityKanbanBoard';
import { ActivityListView } from './components/ActivityListView';
import { ActivitySummaryView } from './components/ActivitySummaryView';

type ActivityTab = 'summary' | 'board' | 'list';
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
  const [activeTab, setActiveTab] = useState<ActivityTab>('summary');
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

  const tabs: { id: ActivityTab; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'summary', label: 'Resumo', icon: LayoutGrid },
    { id: 'board', label: `Quadro (${tasks.length})`, icon: Kanban },
    { id: 'list', label: 'Lista', icon: List },
  ];

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-5 px-5 pb-[92px] pt-5 md:mx-auto md:w-full md:max-w-[1400px] md:px-8 md:pt-7"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho estilo Jira */}
        <View className="gap-3">
          <Text className="text-xs text-dev-textSecondary">Principal /</Text>

          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View className="min-w-0 flex-1 flex-row items-center gap-3">
              <View className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-dev-primary">
                <LayoutDashboard color={colors.onPrimary} size={20} />
              </View>
              <View className="min-w-0 flex-1">
                <Text
                  numberOfLines={1}
                  className="text-[22px] font-bold text-dev-text"
                >
                  Quadro de atividades
                </Text>
                <Text className="text-xs text-dev-textSecondary">
                  Acompanhe o resumo, organize o quadro ou filtre em lista
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Criar atividade"
              onPress={() => openCreateForm(selectedDate)}
              disabled={isLoading || Boolean(loadError)}
              className="min-h-10 flex-row items-center gap-1.5 rounded-xl bg-dev-primary px-4 active:opacity-80 disabled:opacity-50"
            >
              <Plus color={colors.onPrimary} size={17} />
              <Text className="text-xs font-bold text-dev-on-primary">
                Criar
              </Text>
            </Pressable>
          </View>

          {/* Abas horizontais estilo Jira */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="border-b border-dev-border"
            contentContainerClassName="gap-1"
          >
            {tabs.map(({ id, label, icon: Icon }) => {
              const isSelected = activeTab === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setActiveTab(id)}
                  className={`flex-row items-center gap-1.5 border-b-2 px-3.5 py-2.5 ${
                    isSelected
                      ? 'border-dev-primaryLight'
                      : 'border-transparent'
                  }`}
                >
                  <Icon
                    color={
                      isSelected ? colors.primaryLight : colors.textSecondary
                    }
                    size={15}
                  />
                  <Text
                    className={`text-xs font-semibold ${
                      isSelected
                        ? 'text-dev-primaryLight'
                        : 'text-dev-textSecondary'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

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

        <FadeInView key={activeTab} offsetY={8}>
          {activeTab === 'summary' ? (
            <ActivitySummaryView tasks={tasks} isLoading={isLoading} />
          ) : activeTab === 'board' ? (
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
          ) : (
            <ActivityListView
              tasks={tasks}
              isLoading={isLoading}
              onToggleTask={(id) => void handleToggleTask(id)}
              onOpenTask={(task) => setViewingTaskId(task.id)}
            />
          )}
        </FadeInView>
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
