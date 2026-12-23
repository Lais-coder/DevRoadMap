import { CalendarDays, Check, Clock3, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';

import { Text, TextInput } from '../../../components/AppText';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';

interface ActivityListViewProps {
  tasks: StudyTask[];
  isLoading: boolean;
  onToggleTask: (taskId: string) => void;
  onOpenTask: (task: StudyTask) => void;
}

type StatusFilter = 'all' | StudyTaskStatus;

const STATUS_META: Record<StudyTaskStatus, { label: string; color: string }> = {
  todo: { label: 'A fazer', color: '#94A3B8' },
  doing: { label: 'Fazendo', color: '#3B82F6' },
  done: { label: 'Feito', color: '#22C55E' },
};

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

function formatTaskDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(new Date(year, month - 1, day))
    .replace('.', '');
}

export function ActivityListView({
  tasks,
  isLoading,
  onToggleTask,
  onOpenTask,
}: ActivityListViewProps) {
  const { colors, settings } = useTheme();
  const { subjects } = useSubjects();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(
    null,
  );

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const subjectMap = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const normalizedQuery = useSearchText(query).trim().toLowerCase();
  const filteredTasks = useMemo(() => {
    return [...tasks]
      .filter((task) => {
        if (statusFilter !== 'all' && task.status !== statusFilter) {
          return false;
        }
        if (selectedSubjectId && task.subjectId !== selectedSubjectId) {
          return false;
        }
        if (!normalizedQuery) return true;
        const subjectName = task.subjectId
          ? subjectMap.get(task.subjectId)?.name.toLowerCase() ?? ''
          : '';
        return (
          task.title.toLowerCase().includes(normalizedQuery) ||
          (task.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
          subjectName.includes(normalizedQuery)
        );
      })
      .sort(
        (first, second) =>
          second.date.localeCompare(first.date) ||
          first.startTime.localeCompare(second.startTime),
      );
  }, [normalizedQuery, selectedSubjectId, statusFilter, subjectMap, tasks]);

  if (isLoading) {
    return (
      <View
        className={`items-center gap-3 rounded-2xl border border-dev-border py-10 ${surfaceClass} ${blurClass}`}
      >
        <ActivityIndicator color={colors.primaryLight} />
        <Text className="text-sm text-dev-textSecondary">
          Carregando atividades...
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {/* Busca + filtros */}
      <View className="gap-2.5">
        <View className="flex-row flex-wrap items-center gap-2.5">
          <View className="min-w-[210px] max-w-[300px] flex-1 flex-row items-center gap-2 rounded-lg border border-dev-border bg-dev-surface/80 px-3">
            <Search color={colors.textSecondary} size={15} />
            <TextInput
              accessibilityLabel="Pesquisar atividade"
              value={query}
              onChangeText={setQuery}
              placeholder="Pesquisar atividade..."
              placeholderTextColor={colors.textSecondary}
              className="min-h-9 flex-1 text-xs text-dev-text"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-1.5"
          >
            {(
              [
                ['all', `Todas (${tasks.length})`],
                ['todo', 'A fazer'],
                ['doing', 'Fazendo'],
                ['done', 'Feito'],
              ] as const
            ).map(([value, label]) => {
              const isSelected = statusFilter === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setStatusFilter(value)}
                  className={`min-h-9 items-center justify-center rounded-lg border px-3 ${
                    isSelected
                      ? 'border-dev-primary bg-dev-secondary'
                      : 'border-dev-border bg-dev-surface/80'
                  }`}
                >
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

        {subjects.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-1.5"
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: selectedSubjectId === null }}
              onPress={() => setSelectedSubjectId(null)}
              className={`min-h-8 items-center justify-center rounded-lg border px-3 ${
                selectedSubjectId === null
                  ? 'border-dev-primary bg-dev-secondary'
                  : 'border-dev-border bg-dev-surface/80'
              }`}
            >
              <Text
                className={`text-xs ${
                  selectedSubjectId === null
                    ? 'text-dev-primaryLight'
                    : 'text-dev-textSecondary'
                }`}
              >
                Todas as disciplinas
              </Text>
            </Pressable>
            {subjects.map((subject) => {
              const isSelected = selectedSubjectId === subject.id;
              return (
                <Pressable
                  key={subject.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() =>
                    setSelectedSubjectId(isSelected ? null : subject.id)
                  }
                  className={`min-h-8 flex-row items-center gap-1.5 rounded-lg border px-3 ${
                    isSelected
                      ? 'border-dev-primary bg-dev-secondary'
                      : 'border-dev-border bg-dev-surface/80'
                  }`}
                >
                  <View
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <Text
                    className={`text-xs ${
                      isSelected ? 'text-dev-text' : 'text-dev-textSecondary'
                    }`}
                  >
                    {subject.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      {filteredTasks.length === 0 ? (
        <View
          className={`items-center rounded-2xl border border-dev-border px-5 py-10 ${surfaceClass} ${blurClass}`}
        >
          <CalendarDays color={colors.primaryLight} size={24} />
          <Text className="mt-2.5 text-[15px] text-dev-text">
            Nenhuma atividade encontrada
          </Text>
          <Text className="mt-1 max-w-[280px] text-center text-xs text-dev-textSecondary">
            Tente outro filtro ou clique em “Criar” para adicionar uma nova
            atividade.
          </Text>
        </View>
      ) : (
        <View
          className={`overflow-hidden rounded-2xl border border-dev-border ${surfaceClass} ${blurClass}`}
        >
          {filteredTasks.map((task, index) => {
            const isDone = task.status === 'done';
            const statusMeta = STATUS_META[task.status];
            const linkedSubject = task.subjectId
              ? subjectMap.get(task.subjectId)
              : undefined;

            return (
              <View
                key={task.id}
                className={[
                  'flex-row items-center gap-3 px-4 py-3.5',
                  index < filteredTasks.length - 1
                    ? 'border-b border-dev-border'
                    : '',
                ].join(' ')}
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
                      ? 'h-9 w-9 items-center justify-center rounded-xl bg-dev-primary'
                      : 'h-9 w-9 items-center justify-center rounded-xl border border-dev-border bg-dev-secondary'
                  }
                >
                  {isDone ? (
                    <Check color={colors.onPrimary} size={17} />
                  ) : (
                    <Clock3 color={colors.primaryLight} size={17} />
                  )}
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir detalhes de ${task.title}`}
                  onPress={() => onOpenTask(task)}
                  className="min-w-0 flex-1 flex-row flex-wrap items-center justify-between gap-2 active:opacity-75"
                >
                  <View className="min-w-[180px] flex-1 gap-0.5">
                    <Text
                      numberOfLines={2}
                      className={`text-sm ${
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

                  <View className="flex-row flex-wrap items-center gap-1.5">
                    {linkedSubject ? (
                      <View className="flex-row items-center gap-1.5 rounded-md bg-dev-secondary px-2 py-1">
                        <View
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: linkedSubject.color }}
                        />
                        <Text
                          numberOfLines={1}
                          className="max-w-[130px] text-[10px] text-dev-textSecondary"
                        >
                          {linkedSubject.name}
                        </Text>
                      </View>
                    ) : null}

                    <View
                      className="flex-row items-center gap-1.5 rounded-md px-2.5 py-1"
                      style={{ backgroundColor: `${statusMeta.color}24` }}
                    >
                      <View
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: statusMeta.color }}
                      />
                      <Text className="text-[10px] text-dev-text">
                        {statusMeta.label}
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
  );
}
