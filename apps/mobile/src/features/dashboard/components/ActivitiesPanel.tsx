import {
  Kanban,
  LayoutDashboard,
  LayoutGrid,
  List,
  Plus,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { FadeInView } from '../../../components/FadeInView';
import { useTheme } from '../../../theme/ThemeProvider';
import { showActionError } from '../../errors/components/ErrorUi';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { DeleteTaskModal } from '../../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../../tasks/studyLink';
import { useTasks } from '../../tasks/TasksProvider';
import type { NewStudyTask, StudyTask } from '../../tasks/taskTypes';
import {
  loadTaskView,
  saveTaskView,
  type TaskView,
} from '../../tasks/taskViewStorage';
import { belongsToTrack, type StudyTrack } from '../../tracks/trackTypes';
import { withoutPastWeeksDone } from '../../week/agendaUtils';
import { StudyTaskDetailModal } from '../../week/components/StudyTaskDetailModal';
import { TaskFormModal } from '../../week/components/TaskFormModal';
import { ActivityKanbanBoard } from './ActivityKanbanBoard';
import { ActivityListView } from './ActivityListView';
import { ActivitySummaryView } from './ActivitySummaryView';

type BoardMode = 'day' | 'week';

/**
 * Atividades em resumo, quadro e lista. É a mesma tela no "Quadro de
 * atividades" e na aba Atividades de cada foco; com `track`, mostra e cria só
 * as daquele foco e lembra a última visão escolhida.
 */
export function ActivitiesPanel({ track }: { track?: StudyTrack }) {
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [activeTab, setActiveTab] = useState<TaskView>(
    track ? 'list' : 'summary',
  );
  const [boardMode, setBoardMode] = useState<BoardMode>('day');
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | undefined>();
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { subjects: allSubjects } = useSubjects();
  const {
    tasks: allTasks,
    isLoading,
    loadError,
    reload,
    addTasks,
    updateTask,
    deleteTask,
    toggleTask,
  } = useTasks();

  const tasks = useMemo(
    () =>
      track
        ? allTasks.filter((task) => belongsToTrack(task, track, allSubjects))
        : allTasks,
    [allSubjects, allTasks, track],
  );
  // As do foco e as de outras disciplinas com atividade marcada nele.
  const subjects = useMemo(() => {
    if (!track) return allSubjects;
    const used = new Set(tasks.map((task) => task.subjectId));
    return allSubjects.filter(
      (subject) => subject.tracks.includes(track) || used.has(subject.id),
    );
  }, [allSubjects, tasks, track]);
  const viewingTask = tasks.find((task) => task.id === viewingTaskId);
  // O quadro recebe todas: nele, a pessoa escolhe a semana.
  const currentTasks = withoutPastWeeksDone(tasks, new Date());

  useEffect(() => {
    if (track) void loadTaskView().then(setActiveTab);
  }, [track]);

  function changeTab(tab: TaskView) {
    setActiveTab(tab);
    if (track) saveTaskView(tab).catch(() => undefined);
  }

  async function handleMoveTaskDate(
    taskId: string,
    date: string,
  ): Promise<boolean> {
    try {
      const task = tasks.find((item) => item.id === taskId);
      if (!task) {
        throw new Error(
          'A atividade que você tentou mover não foi encontrada.',
        );
      }
      await updateTask(taskId, { ...task, date });
      return true;
    } catch (error) {
      showActionError(error);
      return false;
    }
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
      showActionError(error);
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleOpenLink(url: string) {
    try {
      await openSafeStudyLink(url);
    } catch (error) {
      showActionError(error);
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

  const tabs: { id: TaskView; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'summary', label: 'Resumo', icon: LayoutGrid },
    { id: 'board', label: `Quadro (${currentTasks.length})`, icon: Kanban },
    { id: 'list', label: 'Lista', icon: List },
  ];

  return (
    <View className="gap-5">
      <View className="gap-3">
        <View className="flex-row flex-wrap items-center justify-between gap-3">
          <View className="min-w-0 flex-1 flex-row items-center gap-3">
            <View className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-dev-primary">
              <LayoutDashboard color={colors.onPrimary} size={20} />
            </View>
            <View className="min-w-0 flex-1">
              <Text
                numberOfLines={1}
                className={`${track ? 'text-lg' : 'text-[22px]'} text-dev-text`}
              >
                {track ? 'Atividades' : 'Quadro de atividades'}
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
            <Text className="text-xs text-dev-on-primary">Criar</Text>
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
                onPress={() => changeTab(id)}
                className={`flex-row items-center gap-1.5 border-b-2 px-3.5 py-2.5 ${
                  isSelected ? 'border-dev-primaryLight' : 'border-transparent'
                }`}
              >
                <Icon
                  color={
                    isSelected ? colors.primaryLight : colors.textSecondary
                  }
                  size={15}
                />
                <Text
                  className={`text-xs ${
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
          <ActivitySummaryView
            tasks={tasks}
            subjects={subjects}
            isLoading={isLoading}
          />
        ) : activeTab === 'board' ? (
          <ActivityKanbanBoard
            selectedDate={selectedDate}
            tasks={tasks}
            isLoading={isLoading}
            mode={boardMode}
            onSelectDate={setSelectedDate}
            onModeChange={setBoardMode}
            onOpenTask={(task) => setViewingTaskId(task.id)}
            onMoveTaskDate={handleMoveTaskDate}
          />
        ) : (
          <ActivityListView
            subjects={subjects}
            tasks={currentTasks}
            isLoading={isLoading}
            onToggleTask={(id) => void handleToggleTask(id)}
            onOpenTask={(task) => setViewingTaskId(task.id)}
          />
        )}
      </FadeInView>

      {isFormVisible && (
        <TaskFormModal
          key={editingTask?.id ?? 'new-task'}
          visible={isFormVisible}
          selectedDate={selectedDate}
          task={editingTask}
          initialTrack={track}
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
    </View>
  );
}
