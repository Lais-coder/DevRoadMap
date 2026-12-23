import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Search,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';

import { Text, TextInput } from '../../../components/AppText';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';
import type { Topic } from '../subjectTypes';

interface SubjectKanbanBoardProps {
  subjectColor: string;
  tasks: StudyTask[];
  topics: Topic[];
  onOpenTask: (task: StudyTask) => void;
  onAddTask: (status: StudyTaskStatus) => void;
  onMoveStatus: (taskId: string, status: StudyTaskStatus) => void;
}

const COLUMNS: {
  id: StudyTaskStatus;
  title: string;
  color: string;
  prev?: StudyTaskStatus;
  next?: StudyTaskStatus;
}[] = [
  { id: 'todo', title: 'ITENS PENDENTES', color: '#94A3B8', next: 'doing' },
  {
    id: 'doing',
    title: 'EM ANDAMENTO',
    color: '#3B82F6',
    prev: 'todo',
    next: 'done',
  },
  { id: 'done', title: 'CONCLUÍDO', color: '#22C55E', prev: 'doing' },
];

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

function formatShortDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(new Date(year, month - 1, day))
    .replace('.', '');
}

export function SubjectKanbanBoard({
  subjectColor,
  tasks,
  topics,
  onOpenTask,
  onAddTask,
  onMoveStatus,
}: SubjectKanbanBoardProps) {
  const { colors, settings } = useTheme();
  const { width } = useWindowDimensions();
  const isMultiColumn = width >= 960;

  const [query, setQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const columnSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/75' : 'bg-dev-surface';

  const topicMap = useMemo(
    () => new Map(topics.map((topic) => [topic.id, topic])),
    [topics],
  );

  const normalizedQuery = useSearchText(query).trim().toLowerCase();
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (selectedTopicId && task.topicId !== selectedTopicId) return false;
      if (!normalizedQuery) return true;
      const topicTitle = task.topicId
        ? topicMap.get(task.topicId)?.title.toLowerCase() ?? ''
        : '';
      return (
        task.title.toLowerCase().includes(normalizedQuery) ||
        (task.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
        topicTitle.includes(normalizedQuery)
      );
    });
  }, [normalizedQuery, selectedTopicId, tasks, topicMap]);

  const tasksByStatus = useMemo(() => {
    const map = new Map<StudyTaskStatus, StudyTask[]>([
      ['todo', []],
      ['doing', []],
      ['done', []],
    ]);
    for (const task of filteredTasks) {
      map.get(task.status)?.push(task);
    }
    for (const list of map.values()) {
      list.sort(
        (first, second) =>
          first.date.localeCompare(second.date) ||
          first.startTime.localeCompare(second.startTime),
      );
    }
    return map;
  }, [filteredTasks]);

  const topicsWithTasks = useMemo(() => {
    const ids = new Set(
      tasks.map((task) => task.topicId).filter((id): id is string => Boolean(id)),
    );
    return topics.filter((topic) => ids.has(topic.id));
  }, [tasks, topics]);

  const renderedColumns = COLUMNS.map((column) => {
    const columnTasks = tasksByStatus.get(column.id) ?? [];

    return (
      <View
        key={column.id}
        className={[
          'min-h-[340px] gap-2.5 rounded-xl border border-dev-border p-3',
          columnSurfaceClass,
          blurClass,
          isMultiColumn ? 'min-w-0 flex-1' : 'w-[270px]',
        ].join(' ')}
      >
        <View className="flex-row items-center gap-2 px-1 pb-1">
          <View
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <Text className="text-[11px] tracking-[0.6px] text-dev-textSecondary">
            {column.title}
          </Text>
          <View className="rounded-md bg-dev-secondary px-2 py-0.5">
            <Text className="text-[11px] text-dev-textSecondary">
              {columnTasks.length}
            </Text>
          </View>
        </View>

        <View className="gap-2">
          {columnTasks.map((task) => {
            const linkedTopic = task.topicId
              ? topicMap.get(task.topicId)
              : undefined;
            const isDone = task.status === 'done';

            return (
              <View
                key={task.id}
                className="gap-2.5 rounded-xl border border-dev-border bg-dev-surface p-3"
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir detalhes de ${task.title}`}
                  onPress={() => onOpenTask(task)}
                  className="gap-2 active:opacity-80"
                >
                  <Text
                    numberOfLines={3}
                    className={`text-[13px] leading-5 ${
                      isDone
                        ? 'text-dev-textSecondary line-through'
                        : 'text-dev-text'
                    }`}
                  >
                    {task.title}
                  </Text>

                  {linkedTopic ? (
                    <View className="self-start rounded-md bg-dev-secondary px-2 py-0.5">
                      <Text
                        numberOfLines={1}
                        className="max-w-[200px] text-[10px] text-dev-primaryLight"
                      >
                        {linkedTopic.title}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>

                <View className="flex-row items-center justify-between gap-2 border-t border-dev-border/60 pt-2">
                  <View className="flex-row items-center gap-1.5">
                    {isDone ? (
                      <CheckSquare color={colors.success} size={14} />
                    ) : (
                      <View
                        className="h-3.5 w-3.5 items-center justify-center rounded"
                        style={{ backgroundColor: subjectColor }}
                      >
                        <Clock3 color={colors.onPrimary} size={9} />
                      </View>
                    )}
                    <Text className="text-[11px] text-dev-textSecondary">
                      {formatShortDate(task.date)} ·{' '}
                      {formatDuration(task.durationMinutes)}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-1">
                    {column.prev ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Mover para coluna anterior"
                        onPress={() => onMoveStatus(task.id, column.prev!)}
                        className="h-7 w-7 items-center justify-center rounded-md bg-dev-secondary active:opacity-75"
                      >
                        <ChevronLeft color={colors.textSecondary} size={14} />
                      </Pressable>
                    ) : null}
                    {column.next ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Mover para próxima coluna"
                        onPress={() => onMoveStatus(task.id, column.next!)}
                        className="h-7 w-7 items-center justify-center rounded-md bg-dev-secondary active:opacity-75"
                      >
                        <ChevronRight color={colors.textSecondary} size={14} />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Criar atividade em ${column.title}`}
          onPress={() => onAddTask(column.id)}
          className="mt-1 min-h-9 flex-row items-center justify-center gap-1.5 rounded-lg border border-dashed border-dev-border/80 bg-dev-background/40 active:bg-dev-secondary"
        >
          <Plus color={colors.textSecondary} size={15} />
          <Text className="text-xs text-dev-textSecondary">
            Criar
          </Text>
        </Pressable>
      </View>
    );
  });

  return (
    <View className="gap-4">
      {/* Barra de busca e filtros estilo Jira */}
      <View className="flex-row flex-wrap items-center gap-2.5">
        <View className="min-w-[200px] max-w-[280px] flex-1 flex-row items-center gap-2 rounded-lg border border-dev-border bg-dev-surface/80 px-3">
          <Search color={colors.textSecondary} size={15} />
          <TextInput
            accessibilityLabel="Pesquisar quadro"
            value={query}
            onChangeText={setQuery}
            placeholder="Pesquisar quadro"
            placeholderTextColor={colors.textSecondary}
            className="min-h-9 flex-1 text-xs text-dev-text"
          />
        </View>

        {topicsWithTasks.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-1.5"
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: selectedTopicId === null }}
              onPress={() => setSelectedTopicId(null)}
              className={`min-h-9 items-center justify-center rounded-lg border px-3 ${
                selectedTopicId === null
                  ? 'border-dev-primary bg-dev-secondary'
                  : 'border-dev-border bg-dev-surface/80'
              }`}
            >
              <Text
                className={`text-xs ${
                  selectedTopicId === null
                    ? 'text-dev-primaryLight'
                    : 'text-dev-textSecondary'
                }`}
              >
                Todos os conteúdos
              </Text>
            </Pressable>
            {topicsWithTasks.map((topic) => {
              const isSelected = selectedTopicId === topic.id;
              return (
                <Pressable
                  key={topic.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() =>
                    setSelectedTopicId(isSelected ? null : topic.id)
                  }
                  className={`min-h-9 items-center justify-center rounded-lg border px-3 ${
                    isSelected
                      ? 'border-dev-primary bg-dev-secondary'
                      : 'border-dev-border bg-dev-surface/80'
                  }`}
                >
                  <Text
                    numberOfLines={1}
                    className={`max-w-[160px] text-xs ${
                      isSelected
                        ? 'text-dev-primaryLight'
                        : 'text-dev-textSecondary'
                    }`}
                  >
                    {topic.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      {/* Colunas do quadro: 3 lado a lado em telas largas, scroll horizontal no mobile */}
      {isMultiColumn ? (
        <View className="flex-row items-start gap-3">{renderedColumns}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          contentContainerClassName="gap-3 pb-2"
        >
          {renderedColumns}
        </ScrollView>
      )}
    </View>
  );
}
