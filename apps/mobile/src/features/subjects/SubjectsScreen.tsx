import { BookOpen, Plus, RotateCw, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FadeInView } from '../../components/FadeInView';
import { useTheme } from '../../theme/ThemeProvider';
import { DeleteTaskModal } from '../tasks/components/DeleteTaskModal';
import { openSafeStudyLink } from '../tasks/studyLink';
import { useTasks } from '../tasks/TasksProvider';
import type {
  NewStudyTask,
  StudyTask,
  StudyTaskStatus,
} from '../tasks/taskTypes';
import { StudyTaskDetailModal } from '../week/components/StudyTaskDetailModal';
import { TaskFormModal } from '../week/components/TaskFormModal';

import { ConfirmActionModal } from './components/ConfirmActionModal';
import { SubjectDetailPanel } from './components/SubjectDetailPanel';
import { SubjectFormModal } from './components/SubjectFormModal';
import { TopicFormModal } from './components/TopicFormModal';
import { useSubjects } from './SubjectsProvider';
import {
  TOPIC_STATUS_META,
  type NewSubject,
  type NewTopic,
  type Subject,
  type Topic,
} from './subjectTypes';

function showActionError(error: unknown) {
  Alert.alert(
    'Não foi possível concluir',
    error instanceof Error ? error.message : 'Tente novamente.',
  );
}

interface TaskFormPrefill {
  title?: string;
  subjectId?: string;
  topicId?: string;
  studyLink?: string;
  status?: StudyTaskStatus;
}

export function SubjectsScreen() {
  const { colors, settings } = useTheme();
  const { width } = useWindowDimensions();
  const isUltraWide = width >= 1360;

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const sidebarSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/65' : 'bg-dev-surface';
  const cardSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const {
    subjects,
    topics,
    isLoading: isLoadingSubjects,
    loadError: subjectsError,
    reload: reloadSubjects,
    addSubject,
    updateSubject,
    deleteSubject,
    addTopic,
    updateTopic,
    updateTopicStatus,
    deleteTopic,
  } = useSubjects();

  const { tasks, addTasks, updateTask, deleteTask, toggleTask } = useTasks();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Modais de disciplina
  const [subjectFormVisible, setSubjectFormVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | undefined>();
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const [isDeletingSubject, setIsDeletingSubject] = useState(false);

  // Modais de tópico
  const [topicFormVisible, setTopicFormVisible] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | undefined>();
  const [parentForNewTopic, setParentForNewTopic] = useState<
    Topic | undefined
  >();
  const [topicToDelete, setTopicToDelete] = useState<Topic | null>(null);
  const [isDeletingTopic, setIsDeletingTopic] = useState(false);

  // Modais de atividades vinculadas
  const [taskFormVisible, setTaskFormVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | undefined>();
  const [taskPrefill, setTaskPrefill] = useState<TaskFormPrefill | undefined>();
  const [viewingTaskId, setViewingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);
  const [isDeletingTask, setIsDeletingTask] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSubjects = useMemo(() => {
    if (!normalizedQuery) return subjects;
    return subjects.filter(
      (subject) =>
        subject.name.toLowerCase().includes(normalizedQuery) ||
        subject.description?.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery, subjects]);

  const activeSubject = useMemo(() => {
    if (selectedSubjectId) {
      const found = subjects.find((subject) => subject.id === selectedSubjectId);
      if (found) return found;
    }
    return subjects[0] ?? null;
  }, [selectedSubjectId, subjects]);

  const topicsBySubject = useMemo(() => {
    const map = new Map<string, Topic[]>();
    for (const topic of topics) {
      const list = map.get(topic.subjectId) ?? [];
      list.push(topic);
      map.set(topic.subjectId, list);
    }
    return map;
  }, [topics]);

  const tasksBySubject = useMemo(() => {
    const map = new Map<string, StudyTask[]>();
    for (const task of tasks) {
      if (!task.subjectId) continue;
      const list = map.get(task.subjectId) ?? [];
      list.push(task);
      map.set(task.subjectId, list);
    }
    return map;
  }, [tasks]);

  const viewingTask = tasks.find((task) => task.id === viewingTaskId);

  async function handleSaveSubject(data: NewSubject) {
    if (editingSubject) {
      await updateSubject(editingSubject.id, data);
    } else {
      const created = await addSubject(data);
      setSelectedSubjectId(created.id);
    }
  }

  async function handleConfirmDeleteSubject() {
    if (!subjectToDelete) return;
    setIsDeletingSubject(true);
    try {
      await deleteSubject(subjectToDelete.id);
      if (selectedSubjectId === subjectToDelete.id) {
        setSelectedSubjectId(null);
      }
      setSubjectToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeletingSubject(false);
    }
  }

  async function handleSaveTopic(data: NewTopic) {
    if (editingTopic) {
      await updateTopic(editingTopic.id, data);
    } else {
      await addTopic(data);
    }
  }

  async function handleCycleTopicStatus(topic: Topic) {
    try {
      await updateTopicStatus(topic.id, TOPIC_STATUS_META[topic.status].next);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleConfirmDeleteTopic() {
    if (!topicToDelete) return;
    setIsDeletingTopic(true);
    try {
      await deleteTopic(topicToDelete.id);
      setTopicToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeletingTopic(false);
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

  async function handleMoveTaskStatus(
    taskId: string,
    status: StudyTaskStatus,
  ) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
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
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleToggleTask(taskId: string) {
    try {
      await toggleTask(taskId);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleConfirmDeleteTask() {
    if (!taskToDelete) return;
    setIsDeletingTask(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeletingTask(false);
    }
  }

  async function handleOpenLink(url: string) {
    try {
      await openSafeStudyLink(url);
    } catch (error) {
      showActionError(error);
    }
  }

  function openCreateSubject() {
    setEditingSubject(undefined);
    setSubjectFormVisible(true);
  }

  function openEditSubject(subject: Subject) {
    setEditingSubject(subject);
    setSubjectFormVisible(true);
  }

  function openCreateTopic(parent?: Topic) {
    setEditingTopic(undefined);
    setParentForNewTopic(parent);
    setTopicFormVisible(true);
  }

  function openEditTopic(topic: Topic) {
    setEditingTopic(topic);
    setParentForNewTopic(undefined);
    setTopicFormVisible(true);
  }

  function openScheduleForSubject(
    subject: Subject,
    options?: { topic?: Topic; status?: StudyTaskStatus },
  ) {
    setEditingTask(undefined);
    setTaskPrefill({
      title: options?.topic
        ? `${subject.name} · ${options.topic.title}`
        : '',
      subjectId: subject.id,
      topicId: options?.topic?.id,
      studyLink: options?.topic?.studyLink,
      status: options?.status,
    });
    setTaskFormVisible(true);
  }

  function openEditTask(task: StudyTask) {
    setViewingTaskId(null);
    setTaskPrefill(undefined);
    setEditingTask(task);
    setTaskFormVisible(true);
  }

  const emptyStateCard = (
    <View
      className={`items-center rounded-2xl border border-dev-border px-6 py-12 ${cardSurfaceClass} ${blurClass}`}
    >
      <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl bg-dev-secondary">
        <BookOpen color={colors.primaryLight} size={24} />
      </View>
      <Text className="text-base font-bold text-dev-text">
        Nenhuma disciplina cadastrada
      </Text>
      <Text className="mt-1.5 max-w-[300px] text-center text-xs leading-5 text-dev-textSecondary">
        Crie sua primeira disciplina para organizar o quadro de atividades,
        acompanhar conteúdos e ver o resumo de andamento.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={openCreateSubject}
        className="mt-4 min-h-10 flex-row items-center gap-1.5 rounded-xl bg-dev-primary px-4 active:opacity-80"
      >
        <Plus color={colors.onPrimary} size={16} />
        <Text className="text-xs font-bold text-dev-on-primary">
          Criar primeira disciplina
        </Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      {subjectsError ? (
        <View className="m-5 gap-3 rounded-2xl border border-dev-danger/40 bg-dev-surface p-4">
          <Text accessibilityRole="alert" className="text-sm text-dev-danger">
            Não foi possível carregar suas disciplinas: {subjectsError}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void reloadSubjects()}
            className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-dev-secondary"
          >
            <RotateCw color={colors.primaryLight} size={17} />
            <Text className="font-semibold text-dev-text">
              Tentar novamente
            </Text>
          </Pressable>
        </View>
      ) : isLoadingSubjects ? (
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator color={colors.primaryLight} />
          <Text className="text-sm text-dev-textSecondary">
            Carregando disciplinas...
          </Text>
        </View>
      ) : (
        <View className={isUltraWide ? 'flex-1 flex-row' : 'flex-1'}>
          {/* Painel lateral de Disciplinas apenas em telas ultrawide (>= 1360px) */}
          {isUltraWide ? (
            <View
              className={`w-[230px] shrink-0 border-r border-dev-border ${sidebarSurfaceClass} ${blurClass}`}
            >
              <ScrollView
                contentContainerClassName="gap-3 px-3 py-5 pb-8"
                showsVerticalScrollIndicator={false}
              >
                <View className="flex-row items-center justify-between px-1">
                  <Text className="text-[11px] font-bold tracking-[1px] text-dev-textSecondary">
                    DISCIPLINAS ({subjects.length})
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Nova disciplina"
                    onPress={openCreateSubject}
                    className="h-8 w-8 items-center justify-center rounded-lg bg-dev-secondary active:opacity-80"
                  >
                    <Plus color={colors.primaryLight} size={16} />
                  </Pressable>
                </View>

                {subjects.length > 0 ? (
                  <View className="flex-row items-center gap-2 rounded-lg border border-dev-border bg-dev-background/80 px-2.5">
                    <Search color={colors.textSecondary} size={14} />
                    <TextInput
                      accessibilityLabel="Buscar disciplina"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="Filtrar..."
                      placeholderTextColor={colors.textSecondary}
                      className="min-h-9 flex-1 text-xs text-dev-text"
                    />
                  </View>
                ) : null}

                {filteredSubjects.length === 0 ? (
                  <Text className="px-1 py-4 text-center text-xs text-dev-textSecondary">
                    {subjects.length === 0
                      ? 'Sem disciplinas'
                      : 'Nenhuma encontrada'}
                  </Text>
                ) : (
                  <View className="gap-1.5">
                    {filteredSubjects.map((subject) => {
                      const subjectTasks = tasksBySubject.get(subject.id) ?? [];
                      const subjectTopics =
                        topicsBySubject.get(subject.id) ?? [];
                      const doneTasks = subjectTasks.filter(
                        (task) => task.status === 'done',
                      ).length;
                      const doneTopics = subjectTopics.filter(
                        (topic) => topic.status === 'completed',
                      ).length;
                      const progress =
                        subjectTopics.length > 0
                          ? Math.round(
                              (doneTopics / subjectTopics.length) * 100,
                            )
                          : subjectTasks.length > 0
                            ? Math.round((doneTasks / subjectTasks.length) * 100)
                            : 0;
                      const isSelected = activeSubject?.id === subject.id;

                      return (
                        <Pressable
                          key={subject.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => setSelectedSubjectId(subject.id)}
                          className={[
                            'gap-2 rounded-xl border p-2.5 active:opacity-80',
                            isSelected
                              ? 'border-dev-primary/60 bg-dev-primary/15'
                              : 'border-transparent bg-transparent',
                          ].join(' ')}
                        >
                          <View className="flex-row items-center gap-2.5">
                            <View
                              className="h-6 w-6 shrink-0 items-center justify-center rounded-md"
                              style={{ backgroundColor: subject.color }}
                            >
                              <BookOpen color={colors.onPrimary} size={13} />
                            </View>
                            <View className="min-w-0 flex-1">
                              <Text
                                numberOfLines={1}
                                className={`text-[13px] ${
                                  isSelected
                                    ? 'font-bold text-dev-primaryLight'
                                    : 'font-medium text-dev-text'
                                }`}
                              >
                                {subject.name}
                              </Text>
                              <Text className="text-[10px] text-dev-textSecondary">
                                {doneTasks}/{subjectTasks.length} ativ. ·{' '}
                                {doneTopics}/{subjectTopics.length} tópicos
                              </Text>
                            </View>
                          </View>
                          <View className="h-1 overflow-hidden rounded-full bg-dev-secondary">
                            <View
                              className="h-full rounded-full"
                              style={{
                                width: `${progress}%`,
                                backgroundColor: subject.color,
                              }}
                            />
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </ScrollView>
            </View>
          ) : null}

          {/* Área principal */}
          <ScrollView
            className="min-w-0 flex-1"
            contentContainerClassName="gap-5 px-5 py-5 pb-[92px] md:mx-auto md:w-full md:max-w-[1360px] md:px-8 md:py-7"
            showsVerticalScrollIndicator={false}
          >
            {/* Faixa superior de seleção de disciplinas em notebooks/tablets/celulares */}
            {!isUltraWide ? (
              <View className="gap-3">
                <View className="flex-row flex-wrap items-center justify-between gap-2">
                  <Text className="text-[11px] font-bold tracking-[1px] text-dev-textSecondary">
                    DISCIPLINAS ({subjects.length})
                  </Text>

                  <View className="flex-row items-center gap-2">
                    {subjects.length > 4 ? (
                      <View className="w-[160px] flex-row items-center gap-1.5 rounded-xl border border-dev-border bg-dev-surface/80 px-2.5">
                        <Search color={colors.textSecondary} size={13} />
                        <TextInput
                          accessibilityLabel="Buscar disciplina"
                          value={searchQuery}
                          onChangeText={setSearchQuery}
                          placeholder="Filtrar..."
                          placeholderTextColor={colors.textSecondary}
                          className="min-h-9 flex-1 text-xs text-dev-text"
                        />
                      </View>
                    ) : null}

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Nova disciplina"
                      onPress={openCreateSubject}
                      className="min-h-9 flex-row items-center gap-1.5 rounded-xl bg-dev-primary px-3 active:opacity-80"
                    >
                      <Plus color={colors.onPrimary} size={15} />
                      <Text className="text-xs font-bold text-dev-on-primary">
                        Nova disciplina
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {filteredSubjects.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-2"
                  >
                    {filteredSubjects.map((subject) => {
                      const subjectTasks = tasksBySubject.get(subject.id) ?? [];
                      const doneTasks = subjectTasks.filter(
                        (task) => task.status === 'done',
                      ).length;
                      const isSelected = activeSubject?.id === subject.id;

                      return (
                        <Pressable
                          key={subject.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => setSelectedSubjectId(subject.id)}
                          className={[
                            'min-h-11 flex-row items-center gap-2.5 rounded-xl border px-3 py-2 active:opacity-80',
                            isSelected
                              ? 'border-dev-primary bg-dev-primary/15'
                              : `border-dev-border ${cardSurfaceClass}`,
                            blurClass,
                          ].join(' ')}
                        >
                          <View
                            className="h-6 w-6 items-center justify-center rounded-md"
                            style={{ backgroundColor: subject.color }}
                          >
                            <BookOpen color={colors.onPrimary} size={13} />
                          </View>
                          <Text
                            numberOfLines={1}
                            className={`text-xs ${
                              isSelected
                                ? 'font-bold text-dev-primaryLight'
                                : 'font-semibold text-dev-text'
                            }`}
                          >
                            {subject.name}
                          </Text>
                          <View className="rounded-md bg-dev-secondary px-1.5 py-0.5">
                            <Text className="text-[10px] font-semibold text-dev-textSecondary">
                              {doneTasks}/{subjectTasks.length}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                ) : subjects.length > 0 ? (
                  <Text className="text-xs text-dev-textSecondary">
                    Nenhuma disciplina encontrada para “{searchQuery}”.
                  </Text>
                ) : null}
              </View>
            ) : null}

            {activeSubject ? (
              <FadeInView key={activeSubject.id} offsetY={6}>
                <SubjectDetailPanel
                  subject={activeSubject}
                  topics={topicsBySubject.get(activeSubject.id) ?? []}
                  tasks={tasksBySubject.get(activeSubject.id) ?? []}
                  onEditSubject={() => openEditSubject(activeSubject)}
                  onDeleteSubject={() => setSubjectToDelete(activeSubject)}
                  onAddTopic={openCreateTopic}
                  onEditTopic={openEditTopic}
                  onDeleteTopic={setTopicToDelete}
                  onCycleTopicStatus={(topic) =>
                    void handleCycleTopicStatus(topic)
                  }
                  onScheduleTopic={(topic) =>
                    openScheduleForSubject(activeSubject, { topic })
                  }
                  onAddActivity={(status) =>
                    openScheduleForSubject(activeSubject, { status })
                  }
                  onMoveTaskStatus={(taskId, status) =>
                    void handleMoveTaskStatus(taskId, status)
                  }
                  onToggleTask={(taskId) => void handleToggleTask(taskId)}
                  onOpenTask={(task) => setViewingTaskId(task.id)}
                  onOpenLink={(url) => void handleOpenLink(url)}
                />
              </FadeInView>
            ) : (
              emptyStateCard
            )}
          </ScrollView>
        </View>
      )}

      {subjectFormVisible ? (
        <SubjectFormModal
          key={editingSubject?.id ?? 'new-subject'}
          visible
          subject={editingSubject}
          onClose={() => {
            setSubjectFormVisible(false);
            setEditingSubject(undefined);
          }}
          onSave={handleSaveSubject}
        />
      ) : null}

      {topicFormVisible && activeSubject ? (
        <TopicFormModal
          key={editingTopic?.id ?? parentForNewTopic?.id ?? 'new-topic'}
          visible
          subjectId={activeSubject.id}
          subjectName={activeSubject.name}
          parentTopic={parentForNewTopic}
          topic={editingTopic}
          onClose={() => {
            setTopicFormVisible(false);
            setEditingTopic(undefined);
            setParentForNewTopic(undefined);
          }}
          onSave={handleSaveTopic}
        />
      ) : null}

      {taskFormVisible ? (
        <TaskFormModal
          key={
            editingTask?.id ??
            `${taskPrefill?.subjectId ?? 'none'}-${taskPrefill?.topicId ?? 'none'}-${taskPrefill?.status ?? 'todo'}`
          }
          visible
          selectedDate={
            editingTask
              ? new Date(`${editingTask.date}T12:00:00`)
              : new Date()
          }
          task={editingTask}
          initialTitle={taskPrefill?.title}
          initialSubjectId={taskPrefill?.subjectId}
          initialTopicId={taskPrefill?.topicId}
          initialStudyLink={taskPrefill?.studyLink}
          initialStatus={taskPrefill?.status}
          onClose={() => {
            setTaskFormVisible(false);
            setEditingTask(undefined);
            setTaskPrefill(undefined);
          }}
          onSave={handleSaveTasks}
        />
      ) : null}

      {viewingTask ? (
        <StudyTaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTaskId(null)}
          onEdit={() => openEditTask(viewingTask)}
          onDelete={() => {
            setViewingTaskId(null);
            setTaskToDelete(viewingTask);
          }}
          onToggle={() => void handleToggleTask(viewingTask.id)}
          onOpenLink={(url) => void handleOpenLink(url)}
        />
      ) : null}

      <DeleteTaskModal
        task={taskToDelete}
        isDeleting={isDeletingTask}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => void handleConfirmDeleteTask()}
      />

      <ConfirmActionModal
        visible={subjectToDelete !== null}
        title="Excluir disciplina?"
        message={`“${subjectToDelete?.name ?? ''}” e todos os seus conteúdos serão removidos. As atividades já agendadas continuam no seu cronograma.`}
        isLoading={isDeletingSubject}
        onCancel={() => setSubjectToDelete(null)}
        onConfirm={() => void handleConfirmDeleteSubject()}
      />

      <ConfirmActionModal
        visible={topicToDelete !== null}
        title="Excluir conteúdo?"
        message={`“${topicToDelete?.title ?? ''}” e eventuais subtópicos serão removidos.`}
        isLoading={isDeletingTopic}
        onCancel={() => setTopicToDelete(null)}
        onConfirm={() => void handleConfirmDeleteTopic()}
      />
    </SafeAreaView>
  );
}
