import {
  BookOpen,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  ExternalLink,
  Kanban,
  LayoutGrid,
  List,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { FadeInView } from '../../../components/FadeInView';
import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';
import {
  TOPIC_PRIORITY_META,
  TOPIC_STATUS_META,
  type Subject,
  type Topic,
  type TopicStatus,
} from '../subjectTypes';
import { SubjectKanbanBoard } from './SubjectKanbanBoard';

type DetailTab = 'summary' | 'board' | 'topics' | 'list';
type TopicFilter = 'all' | TopicStatus;
type ActivityFilter = 'all' | 'pending' | 'done';

const TASK_STATUS_ROWS: {
  id: StudyTaskStatus;
  label: string;
  color: string;
}[] = [
  { id: 'todo', label: 'A fazer', color: '#94A3B8' },
  { id: 'doing', label: 'Fazendo', color: '#3B82F6' },
  { id: 'done', label: 'Feito', color: '#22C55E' },
];

const TOPIC_STATUS_ROWS: {
  id: TopicStatus;
  label: string;
  color: string;
}[] = [
  { id: 'not_started', label: 'Não iniciado', color: '#94A3B8' },
  { id: 'in_progress', label: 'Estudando', color: '#3B82F6' },
  { id: 'completed', label: 'Concluído', color: '#22C55E' },
  { id: 'review', label: 'Revisar', color: '#F59E0B' },
];

interface SubjectDetailPanelProps {
  subject: Subject;
  topics: Topic[];
  tasks: StudyTask[];
  onEditSubject: () => void;
  onDeleteSubject: () => void;
  onAddTopic: (parentTopic?: Topic) => void;
  onEditTopic: (topic: Topic) => void;
  onDeleteTopic: (topic: Topic) => void;
  onCycleTopicStatus: (topic: Topic) => void;
  onScheduleTopic: (topic: Topic) => void;
  onAddActivity: (status?: StudyTaskStatus) => void;
  onMoveTaskStatus: (taskId: string, status: StudyTaskStatus) => void;
  onToggleTask: (taskId: string) => void;
  onOpenTask: (task: StudyTask) => void;
  onOpenLink: (url: string) => void;
}

function formatDuration(minutes: number) {
  if (minutes <= 0) return '0 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

function formatTaskDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day));
}

function getStatusBadgeClasses(status: TopicStatus) {
  switch (status) {
    case 'completed':
      return {
        container: 'border-dev-success/50 bg-dev-success/20',
        text: 'text-dev-success',
      };
    case 'in_progress':
      return {
        container: 'border-dev-lavender/50 bg-dev-lavender/20',
        text: 'text-dev-lavender',
      };
    case 'review':
      return {
        container: 'border-dev-danger/50 bg-dev-danger/20',
        text: 'text-dev-danger',
      };
    default:
      return {
        container: 'border-dev-border bg-dev-background',
        text: 'text-dev-textSecondary',
      };
  }
}

interface TopicRowProps {
  topic: Topic;
  isSubtopic?: boolean;
  subtopicsCount?: number;
  isExpanded?: boolean;
  linkedTasksCount: number;
  completedLinkedTasksCount: number;
  surfaceClass: string;
  blurClass: string;
  onToggleExpand?: () => void;
  onCycleStatus: () => void;
  onAddSubtopic?: () => void;
  onSchedule: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenLink: (url: string) => void;
}

function TopicRow({
  topic,
  isSubtopic = false,
  subtopicsCount = 0,
  isExpanded = false,
  linkedTasksCount,
  completedLinkedTasksCount,
  surfaceClass,
  blurClass,
  onToggleExpand,
  onCycleStatus,
  onAddSubtopic,
  onSchedule,
  onEdit,
  onDelete,
  onOpenLink,
}: TopicRowProps) {
  const { colors } = useTheme();
  const statusClasses = getStatusBadgeClasses(topic.status);
  const statusMeta = TOPIC_STATUS_META[topic.status];
  const isCompleted = topic.status === 'completed';

  return (
    <View
      className={[
        'gap-2.5 rounded-xl border border-dev-border p-3.5',
        isSubtopic ? `ml-5 bg-dev-background/80` : `${surfaceClass} ${blurClass}`,
      ].join(' ')}
    >
      <View className="flex-row items-start gap-2.5">
        {!isSubtopic && subtopicsCount > 0 && onToggleExpand ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isExpanded ? 'Recolher subtópicos' : 'Expandir subtópicos'
            }
            onPress={onToggleExpand}
            className="mt-0.5 h-7 w-7 items-center justify-center rounded-lg bg-dev-secondary active:opacity-80"
          >
            {isExpanded ? (
              <ChevronDown color={colors.textSecondary} size={16} />
            ) : (
              <ChevronRight color={colors.textSecondary} size={16} />
            )}
          </Pressable>
        ) : null}

        <View className="min-w-0 flex-1 gap-1.5">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text
              className={[
                'text-[14px] font-semibold',
                isCompleted
                  ? 'text-dev-textSecondary line-through'
                  : 'text-dev-text',
              ].join(' ')}
            >
              {topic.title}
            </Text>
            {topic.priority === 'high' ? (
              <View className="rounded-md bg-dev-danger/20 px-2 py-0.5">
                <Text className="text-[10px] font-semibold text-dev-danger">
                  Prioridade {TOPIC_PRIORITY_META[topic.priority].label}
                </Text>
              </View>
            ) : null}
          </View>

          {topic.notes ? (
            <Text
              numberOfLines={2}
              className="text-xs leading-5 text-dev-textSecondary"
            >
              {topic.notes}
            </Text>
          ) : null}

          <View className="flex-row flex-wrap items-center gap-2 pt-0.5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Status ${statusMeta.label}. Toque para alternar.`}
              onPress={onCycleStatus}
              className={`rounded-full border px-2.5 py-1 active:opacity-75 ${statusClasses.container}`}
            >
              <Text className={`text-[11px] font-semibold ${statusClasses.text}`}>
                {statusMeta.label}
              </Text>
            </Pressable>

            {linkedTasksCount > 0 ? (
              <View className="flex-row items-center gap-1 rounded-full bg-dev-secondary px-2.5 py-1">
                <ListChecks color={colors.primaryLight} size={12} />
                <Text className="text-[11px] font-medium text-dev-textSecondary">
                  {completedLinkedTasksCount}/{linkedTasksCount} atividades
                </Text>
              </View>
            ) : null}

            {topic.studyLink ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Abrir material de ${topic.title}`}
                onPress={() => {
                  if (topic.studyLink) onOpenLink(topic.studyLink);
                }}
                className="flex-row items-center gap-1 rounded-full bg-dev-secondary px-2.5 py-1 active:opacity-75"
              >
                <ExternalLink color={colors.primaryLight} size={12} />
                <Text className="text-[11px] font-semibold text-dev-primaryLight">
                  Material
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      <View className="flex-row flex-wrap items-center justify-end gap-1.5 border-t border-dev-border/70 pt-2">
        {!isSubtopic && onAddSubtopic ? (
          <Pressable
            accessibilityRole="button"
            onPress={onAddSubtopic}
            className="min-h-8 flex-row items-center gap-1 rounded-lg bg-dev-secondary px-2.5 py-1 active:opacity-80"
          >
            <Plus color={colors.textSecondary} size={13} />
            <Text className="text-[11px] font-semibold text-dev-textSecondary">
              Subtópico
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={onSchedule}
          className="min-h-8 flex-row items-center gap-1 rounded-lg bg-dev-primary/20 px-2.5 py-1 active:opacity-80"
        >
          <CalendarPlus color={colors.primaryLight} size={13} />
          <Text className="text-[11px] font-semibold text-dev-primaryLight">
            Agendar
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Editar ${topic.title}`}
          onPress={onEdit}
          className="h-8 w-8 items-center justify-center rounded-lg active:bg-dev-secondary"
        >
          <Pencil color={colors.textSecondary} size={15} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Excluir ${topic.title}`}
          onPress={onDelete}
          className="h-8 w-8 items-center justify-center rounded-lg active:bg-dev-secondary"
        >
          <Trash2 color={colors.textSecondary} size={15} />
        </Pressable>
      </View>
    </View>
  );
}

export function SubjectDetailPanel({
  subject,
  topics,
  tasks,
  onEditSubject,
  onDeleteSubject,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  onCycleTopicStatus,
  onScheduleTopic,
  onAddActivity,
  onMoveTaskStatus,
  onToggleTask,
  onOpenTask,
  onOpenLink,
}: SubjectDetailPanelProps) {
  const { colors, settings } = useTheme();
  const [activeTab, setActiveTab] = useState<DetailTab>('summary');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all');
  const [collapsedParents, setCollapsedParents] = useState<
    Record<string, boolean>
  >({});

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const completedTopicsCount = topics.filter(
    (topic) => topic.status === 'completed',
  ).length;
  const topicProgress =
    topics.length === 0
      ? 0
      : Math.round((completedTopicsCount / topics.length) * 100);

  const todoTasksCount = tasks.filter((task) => task.status === 'todo').length;
  const doingTasksCount = tasks.filter(
    (task) => task.status === 'doing',
  ).length;
  const completedTasksCount = tasks.filter(
    (task) => task.status === 'done',
  ).length;
  const taskProgress =
    tasks.length === 0
      ? 0
      : Math.round((completedTasksCount / tasks.length) * 100);
  const totalMinutes = tasks.reduce(
    (total, task) => total + task.durationMinutes,
    0,
  );
  const completedMinutes = tasks
    .filter((task) => task.status === 'done')
    .reduce((total, task) => total + task.durationMinutes, 0);

  const tasksByTopic = useMemo(() => {
    const map = new Map<string, StudyTask[]>();
    for (const task of tasks) {
      if (!task.topicId) continue;
      const list = map.get(task.topicId) ?? [];
      list.push(task);
      map.set(task.topicId, list);
    }
    return map;
  }, [tasks]);

  const topicMap = useMemo(
    () => new Map(topics.map((topic) => [topic.id, topic])),
    [topics],
  );

  const parentTopics = useMemo(
    () => topics.filter((topic) => !topic.parentId),
    [topics],
  );

  const subtopicsByParent = useMemo(() => {
    const map = new Map<string, Topic[]>();
    for (const topic of topics) {
      if (!topic.parentId) continue;
      const list = map.get(topic.parentId) ?? [];
      list.push(topic);
      map.set(topic.parentId, list);
    }
    return map;
  }, [topics]);

  const visibleParentTopics = useMemo(() => {
    if (topicFilter === 'all') return parentTopics;
    return parentTopics.filter((parent) => {
      if (parent.status === topicFilter) return true;
      const children = subtopicsByParent.get(parent.id) ?? [];
      return children.some((child) => child.status === topicFilter);
    });
  }, [parentTopics, subtopicsByParent, topicFilter]);

  const visibleTasks = useMemo(() => {
    const sorted = [...tasks].sort(
      (first, second) =>
        second.date.localeCompare(first.date) ||
        first.startTime.localeCompare(second.startTime),
    );
    if (activityFilter === 'done') {
      return sorted.filter((task) => task.status === 'done');
    }
    if (activityFilter === 'pending') {
      return sorted.filter((task) => task.status !== 'done');
    }
    return sorted;
  }, [activityFilter, tasks]);

  function toggleParent(id: string) {
    setCollapsedParents((current) => ({ ...current, [id]: !current[id] }));
  }

  const tabs: {
    id: DetailTab;
    label: string;
    icon: typeof Kanban;
  }[] = [
    { id: 'summary', label: 'Resumo', icon: LayoutGrid },
    { id: 'board', label: `Quadro (${tasks.length})`, icon: Kanban },
    { id: 'topics', label: `Conteúdos (${topics.length})`, icon: BookOpen },
    { id: 'list', label: 'Lista', icon: List },
  ];

  return (
    <View className="gap-4">
      {/* Cabeçalho estilo projeto do Jira */}
      <View className="gap-3">
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-xs text-dev-textSecondary">
            Disciplinas / {subject.name}
          </Text>
          <View
            className={`rounded-full border border-dev-border px-2.5 py-1 ${surfaceClass} ${blurClass}`}
          >
            <Text className="text-[11px] font-semibold text-dev-textSecondary">
              {completedTasksCount}/{tasks.length} atividades · {topicProgress}%
              conteúdos
            </Text>
          </View>
        </View>

        <View className="flex-row flex-wrap items-center justify-between gap-3">
          <View className="min-w-0 flex-1 flex-row items-center gap-3">
            <View
              className="h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: subject.color }}
            >
              <BookOpen color={colors.onPrimary} size={19} />
            </View>
            <View className="min-w-0 flex-1">
              <Text
                numberOfLines={1}
                className="text-[22px] font-bold text-dev-text"
              >
                {subject.name}
              </Text>
              {subject.description ? (
                <Text
                  numberOfLines={1}
                  className="text-xs text-dev-textSecondary"
                >
                  {subject.description}
                </Text>
              ) : null}
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <Pressable
              accessibilityRole="button"
              onPress={() => onAddActivity('todo')}
              className="min-h-10 flex-row items-center gap-1.5 rounded-xl bg-dev-primary px-3.5 active:opacity-80"
            >
              <Plus color={colors.onPrimary} size={16} />
              <Text className="text-xs font-bold text-dev-on-primary">
                Criar
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Editar disciplina ${subject.name}`}
              onPress={onEditSubject}
              className={`h-10 w-10 items-center justify-center rounded-xl border border-dev-border active:bg-dev-secondary ${surfaceClass}`}
            >
              <Pencil color={colors.textSecondary} size={15} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Excluir disciplina ${subject.name}`}
              onPress={onDeleteSubject}
              className={`h-10 w-10 items-center justify-center rounded-xl border border-dev-border active:bg-dev-secondary ${surfaceClass}`}
            >
              <Trash2 color={colors.textSecondary} size={15} />
            </Pressable>
          </View>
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

      <FadeInView key={activeTab} offsetY={8}>
        {activeTab === 'summary' ? (
          <View className="gap-5">
            {/* 4 KPIs */}
            <View className="flex-row flex-wrap gap-3">
              <View
                className={`min-w-[145px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Atividades concluídas
                </Text>
                <Text className="text-2xl font-extrabold text-dev-primaryLight">
                  {taskProgress}%
                </Text>
                <Text className="text-[11px] text-dev-textSecondary">
                  {completedTasksCount} de {tasks.length} feitas
                </Text>
              </View>

              <View
                className={`min-w-[145px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Em andamento
                </Text>
                <Text className="text-2xl font-extrabold text-dev-text">
                  {doingTasksCount}
                </Text>
                <Text className="text-[11px] text-dev-textSecondary">
                  {todoTasksCount} a fazer
                </Text>
              </View>

              <View
                className={`min-w-[145px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Conteúdos concluídos
                </Text>
                <Text className="text-2xl font-extrabold text-dev-text">
                  {completedTopicsCount}/{topics.length}
                </Text>
                <Text className="text-[11px] text-dev-textSecondary">
                  {topicProgress}% da trilha
                </Text>
              </View>

              <View
                className={`min-w-[145px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Tempo concluído
                </Text>
                <Text className="text-2xl font-extrabold text-dev-primaryLight">
                  {formatDuration(completedMinutes)}
                </Text>
                <Text className="text-[11px] text-dev-textSecondary">
                  de {formatDuration(totalMinutes)} planejados
                </Text>
              </View>
            </View>

            {/* Distribuição por status e por conteúdos */}
            <View className="gap-4 md:flex-row">
              <View
                className={`flex-1 gap-3 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-sm font-bold text-dev-text">
                  Atividades por status
                </Text>
                <View className="gap-2.5">
                  {TASK_STATUS_ROWS.map((row) => {
                    const count =
                      row.id === 'todo'
                        ? todoTasksCount
                        : row.id === 'doing'
                          ? doingTasksCount
                          : completedTasksCount;
                    const pct =
                      tasks.length > 0
                        ? Math.round((count / tasks.length) * 100)
                        : 0;
                    return (
                      <View key={row.id} className="gap-1">
                        <View className="flex-row justify-between">
                          <View className="flex-row items-center gap-2">
                            <View
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: row.color }}
                            />
                            <Text className="text-xs font-medium text-dev-text">
                              {row.label}
                            </Text>
                          </View>
                          <Text className="text-xs text-dev-textSecondary">
                            {count} ({pct}%)
                          </Text>
                        </View>
                        <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: row.color,
                            }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              <View
                className={`flex-1 gap-3 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-sm font-bold text-dev-text">
                  Conteúdos por andamento
                </Text>
                <View className="gap-2.5">
                  {TOPIC_STATUS_ROWS.map((row) => {
                    const count = topics.filter(
                      (topic) => topic.status === row.id,
                    ).length;
                    const pct =
                      topics.length > 0
                        ? Math.round((count / topics.length) * 100)
                        : 0;
                    return (
                      <View key={row.id} className="gap-1">
                        <View className="flex-row justify-between">
                          <View className="flex-row items-center gap-2">
                            <View
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: row.color }}
                            />
                            <Text className="text-xs font-medium text-dev-text">
                              {row.label}
                            </Text>
                          </View>
                          <Text className="text-xs text-dev-textSecondary">
                            {count} ({pct}%)
                          </Text>
                        </View>
                        <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: row.color,
                            }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {activeTab === 'board' ? (
          <SubjectKanbanBoard
            subjectColor={subject.color}
            tasks={tasks}
            topics={topics}
            onOpenTask={onOpenTask}
            onAddTask={(status) => onAddActivity(status)}
            onMoveStatus={onMoveTaskStatus}
          />
        ) : null}

        {activeTab === 'topics' ? (
          <View className="gap-4">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-1.5"
              >
                {(
                  [
                    ['all', 'Todos'],
                    ['not_started', 'A estudar'],
                    ['in_progress', 'Estudando'],
                    ['completed', 'Concluídos'],
                    ['review', 'Revisar'],
                  ] as const
                ).map(([value, label]) => (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: topicFilter === value }}
                    onPress={() => setTopicFilter(value)}
                    className={`rounded-lg border px-3 py-1.5 ${
                      topicFilter === value
                        ? 'border-dev-primary bg-dev-secondary'
                        : 'border-dev-border bg-dev-surface/80'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        topicFilter === value
                          ? 'text-dev-primaryLight'
                          : 'text-dev-textSecondary'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Pressable
                accessibilityRole="button"
                onPress={() => onAddTopic()}
                className="min-h-9 flex-row items-center gap-1.5 rounded-lg bg-dev-secondary px-3 active:opacity-80"
              >
                <Plus color={colors.primaryLight} size={15} />
                <Text className="text-xs font-semibold text-dev-text">
                  Novo conteúdo
                </Text>
              </Pressable>
            </View>

            {visibleParentTopics.length === 0 ? (
              <View
                className={`items-center rounded-2xl border border-dev-border px-5 py-8 ${surfaceClass} ${blurClass}`}
              >
                <View className="mb-3 h-11 w-11 items-center justify-center rounded-xl bg-dev-secondary">
                  <BookOpen color={colors.primaryLight} size={20} />
                </View>
                <Text className="text-[15px] font-bold text-dev-text">
                  {topics.length === 0
                    ? 'Nenhum conteúdo cadastrado'
                    : 'Nenhum conteúdo neste filtro'}
                </Text>
                <Text className="mt-1.5 max-w-[280px] text-center text-xs leading-5 text-dev-textSecondary">
                  {topics.length === 0
                    ? 'Cadastre os tópicos e subtópicos desta disciplina para organizar sua trilha.'
                    : 'Tente selecionar outro filtro de andamento.'}
                </Text>
              </View>
            ) : (
              <View className="gap-2.5">
                {visibleParentTopics.map((parent) => {
                  const allSubtopics = subtopicsByParent.get(parent.id) ?? [];
                  const visibleSubtopics =
                    topicFilter === 'all'
                      ? allSubtopics
                      : allSubtopics.filter(
                          (child) => child.status === topicFilter,
                        );
                  const isExpanded = !collapsedParents[parent.id];
                  const parentTasks = tasksByTopic.get(parent.id) ?? [];

                  return (
                    <View key={parent.id} className="gap-2">
                      <TopicRow
                        topic={parent}
                        subtopicsCount={allSubtopics.length}
                        isExpanded={isExpanded}
                        linkedTasksCount={parentTasks.length}
                        completedLinkedTasksCount={
                          parentTasks.filter((task) => task.status === 'done')
                            .length
                        }
                        surfaceClass={surfaceClass}
                        blurClass={blurClass}
                        onToggleExpand={() => toggleParent(parent.id)}
                        onCycleStatus={() => onCycleTopicStatus(parent)}
                        onAddSubtopic={() => onAddTopic(parent)}
                        onSchedule={() => onScheduleTopic(parent)}
                        onEdit={() => onEditTopic(parent)}
                        onDelete={() => onDeleteTopic(parent)}
                        onOpenLink={onOpenLink}
                      />
                      {isExpanded &&
                        visibleSubtopics.map((subtopic) => {
                          const subTasks = tasksByTopic.get(subtopic.id) ?? [];
                          return (
                            <TopicRow
                              key={subtopic.id}
                              topic={subtopic}
                              isSubtopic
                              linkedTasksCount={subTasks.length}
                              completedLinkedTasksCount={
                                subTasks.filter(
                                  (task) => task.status === 'done',
                                ).length
                              }
                              surfaceClass={surfaceClass}
                              blurClass={blurClass}
                              onCycleStatus={() => onCycleTopicStatus(subtopic)}
                              onSchedule={() => onScheduleTopic(subtopic)}
                              onEdit={() => onEditTopic(subtopic)}
                              onDelete={() => onDeleteTopic(subtopic)}
                              onOpenLink={onOpenLink}
                            />
                          );
                        })}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}

        {activeTab === 'list' ? (
          <View className="gap-4">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <View className="flex-row gap-1.5">
                {(
                  [
                    ['all', 'Todas'],
                    ['pending', 'Pendentes'],
                    ['done', 'Concluídas'],
                  ] as const
                ).map(([value, label]) => (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activityFilter === value }}
                    onPress={() => setActivityFilter(value)}
                    className={`rounded-lg border px-3 py-1.5 ${
                      activityFilter === value
                        ? 'border-dev-primary bg-dev-secondary'
                        : 'border-dev-border bg-dev-surface/80'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        activityFilter === value
                          ? 'text-dev-primaryLight'
                          : 'text-dev-textSecondary'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {visibleTasks.length === 0 ? (
              <View
                className={`items-center rounded-2xl border border-dev-border px-5 py-8 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-[15px] font-bold text-dev-text">
                  Nenhuma atividade encontrada
                </Text>
                <Text className="mt-1 text-center text-xs text-dev-textSecondary">
                  Clique em “Criar” para adicionar uma atividade vinculada a
                  esta disciplina.
                </Text>
              </View>
            ) : (
              <View
                className={`overflow-hidden rounded-2xl border border-dev-border ${surfaceClass} ${blurClass}`}
              >
                {visibleTasks.map((task, index) => {
                  const linkedTopic = task.topicId
                    ? topicMap.get(task.topicId)
                    : undefined;
                  const isDone = task.status === 'done';

                  return (
                    <View
                      key={task.id}
                      className={`flex-row items-center gap-3 px-4 py-3 ${
                        index < visibleTasks.length - 1
                          ? 'border-b border-dev-border'
                          : ''
                      }`}
                    >
                      <Pressable
                        accessibilityRole="checkbox"
                        accessibilityLabel={
                          isDone
                            ? `Marcar ${task.title} como pendente`
                            : `Marcar ${task.title} como concluída`
                        }
                        accessibilityState={{ checked: isDone }}
                        onPress={() => onToggleTask(task.id)}
                        className={
                          isDone
                            ? 'h-8 w-8 items-center justify-center rounded-lg bg-dev-primary'
                            : 'h-8 w-8 items-center justify-center rounded-lg border border-dev-border bg-dev-secondary'
                        }
                      >
                        {isDone ? (
                          <Check color={colors.onPrimary} size={15} />
                        ) : (
                          <Clock3 color={colors.primaryLight} size={15} />
                        )}
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        onPress={() => onOpenTask(task)}
                        className="min-w-0 flex-1 flex-row flex-wrap items-center justify-between gap-2 active:opacity-75"
                      >
                        <View className="min-w-0 flex-1 gap-0.5">
                          <Text
                            numberOfLines={1}
                            className={`text-sm font-semibold ${
                              isDone
                                ? 'text-dev-textSecondary line-through'
                                : 'text-dev-text'
                            }`}
                          >
                            {task.title}
                          </Text>
                          <Text className="text-xs text-dev-textSecondary">
                            {formatTaskDate(task.date)} · {task.startTime} ·{' '}
                            {formatDuration(task.durationMinutes)}
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-1.5">
                          {linkedTopic ? (
                            <View className="rounded-md bg-dev-primary/15 px-2 py-0.5">
                              <Text
                                numberOfLines={1}
                                className="max-w-[140px] text-[10px] font-semibold text-dev-primaryLight"
                              >
                                {linkedTopic.title}
                              </Text>
                            </View>
                          ) : null}
                          <View className="rounded-md bg-dev-secondary px-2 py-0.5">
                            <Text className="text-[10px] font-semibold text-dev-textSecondary">
                              {task.status === 'done'
                                ? 'Concluído'
                                : task.status === 'doing'
                                  ? 'Em andamento'
                                  : 'Pendente'}
                            </Text>
                          </View>
                        </View>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}
      </FadeInView>
    </View>
  );
}
