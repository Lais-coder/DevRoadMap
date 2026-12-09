import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCw,
  Search,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { useTasks } from '../../tasks/TasksProvider';
import {
  REVIEW_DIFFICULTIES,
  REVIEW_DIFFICULTY_MAP,
  REVIEW_STATUSES,
  type ReviewDifficulty,
  type ReviewStatus,
  type StudyReview,
} from '../reviewTypes';

interface ReviewKanbanBoardProps {
  reviews: StudyReview[];
  onOpenReview: (item: StudyReview) => void;
  onAddReview: (status: ReviewStatus) => void;
  onMoveStatus: (id: string, status: ReviewStatus) => void;
  onRecordPass: (id: string) => void;
}

const ADJACENT_STATUS: Record<
  ReviewStatus,
  { prev?: ReviewStatus; next?: ReviewStatus }
> = {
  pending: { next: 'in_progress' },
  in_progress: { prev: 'pending', next: 'done' },
  done: { prev: 'in_progress' },
};

export function ReviewKanbanBoard({
  reviews,
  onOpenReview,
  onAddReview,
  onMoveStatus,
  onRecordPass,
}: ReviewKanbanBoardProps) {
  const { colors, settings } = useTheme();
  const { tasks } = useTasks();
  const { subjects } = useSubjects();
  const { width } = useWindowDimensions();
  const isMultiColumn = width >= 960;

  const [query, setQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<ReviewDifficulty | null>(null);

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const columnSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/75' : 'bg-dev-surface';
  const cardSurfaceClass =
    settings.backdropBlur !== 'off'
      ? 'bg-dev-secondary/80'
      : 'bg-dev-secondary';

  const taskMap = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const filteredReviews = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return reviews.filter((item) => {
      if (selectedDifficulty && item.difficulty !== selectedDifficulty) {
        return false;
      }
      if (!normalizedQuery) return true;
      const liveTask = taskMap.get(item.taskId);
      const title = liveTask?.title ?? item.taskTitleSnapshot;
      const subjectId = liveTask?.subjectId ?? item.subjectIdSnapshot;
      const subjectName = subjectId
        ? (subjectMap.get(subjectId)?.name ?? '')
        : '';
      return (
        title.toLowerCase().includes(normalizedQuery) ||
        (item.notes?.toLowerCase().includes(normalizedQuery) ?? false) ||
        subjectName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [query, reviews, selectedDifficulty, subjectMap, taskMap]);

  const boardColumns = REVIEW_STATUSES.map((column) => {
    const items = filteredReviews.filter((item) => item.status === column.id);
    const { prev, next } = ADJACENT_STATUS[column.id];

    return (
      <View
        key={column.id}
        className={[
          'rounded-2xl border border-dev-border p-3',
          isMultiColumn ? 'min-w-[260px] flex-1' : 'w-[296px]',
          columnSurfaceClass,
          blurClass,
        ].join(' ')}
      >
        <View className="mb-3 flex-row items-center justify-between px-1">
          <View className="flex-row items-center gap-2">
            <View
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: column.color }}
            />
            <Text className="text-[11px] font-bold tracking-wider text-dev-textSecondary">
              {column.columnLabel}
            </Text>
            <View className="rounded-full bg-dev-secondary px-2 py-0.5">
              <Text className="text-[11px] font-bold text-dev-textSecondary">
                {items.length}
              </Text>
            </View>
          </View>
        </View>

        <View className="gap-2.5">
          {items.map((item) => {
            const liveTask = taskMap.get(item.taskId);
            const title = liveTask?.title ?? item.taskTitleSnapshot;
            const subjectId = liveTask?.subjectId ?? item.subjectIdSnapshot;
            const subject = subjectId ? subjectMap.get(subjectId) : undefined;
            const difficulty = REVIEW_DIFFICULTY_MAP[item.difficulty];

            return (
              <View
                key={item.id}
                className={[
                  'rounded-xl border border-dev-border p-3.5',
                  cardSurfaceClass,
                ].join(' ')}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onOpenReview(item)}
                  className="gap-2.5 active:opacity-80"
                >
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <View
                      className="rounded-md px-2 py-0.5"
                      style={{ backgroundColor: `${difficulty.color}24` }}
                    >
                      <Text
                        className="text-[11px] font-bold"
                        style={{ color: difficulty.color }}
                      >
                        {difficulty.label}
                      </Text>
                    </View>
                    {subject ? (
                      <View
                        className="flex-row items-center gap-1 rounded-md px-2 py-0.5"
                        style={{ backgroundColor: `${subject.color}20` }}
                      >
                        <View
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: subject.color }}
                        />
                        <Text className="text-[11px] font-semibold text-dev-text">
                          {subject.name}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text
                    className="text-sm font-semibold leading-5 text-dev-text"
                    numberOfLines={3}
                  >
                    {title}
                  </Text>

                  {item.notes ? (
                    <Text
                      className="text-xs text-dev-textSecondary"
                      numberOfLines={2}
                    >
                      {item.notes}
                    </Text>
                  ) : null}
                </Pressable>

                <View className="mt-3 flex-row items-center justify-between gap-2 border-t border-dev-border/70 pt-2.5">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Registrar revisão para ${title}`}
                    onPress={() => onRecordPass(item.id)}
                    className="min-h-7 flex-row items-center gap-1.5 rounded-lg border border-dev-border bg-dev-surface/80 px-2.5 py-1 active:opacity-80"
                  >
                    <RotateCw color={colors.primaryLight} size={12} />
                    <Text className="text-[11px] font-bold text-dev-textSecondary">
                      {item.completedCount}x rev
                    </Text>
                  </Pressable>

                  <View className="flex-row items-center gap-1">
                    {prev ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Mover para etapa anterior"
                        onPress={() => onMoveStatus(item.id, prev)}
                        className="h-7 w-7 items-center justify-center rounded-lg border border-dev-border bg-dev-surface/80 active:opacity-80"
                      >
                        <ChevronLeft color={colors.textSecondary} size={14} />
                      </Pressable>
                    ) : null}
                    {next ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Avançar para próxima etapa"
                        onPress={() => onMoveStatus(item.id, next)}
                        className="h-7 w-7 items-center justify-center rounded-lg border border-dev-border bg-dev-surface/80 active:opacity-80"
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
          onPress={() => onAddReview(column.id)}
          className="mt-3 min-h-9 flex-row items-center justify-center gap-1.5 rounded-xl border border-dashed border-dev-border py-2 active:bg-dev-secondary/60"
        >
          <Plus color={colors.textSecondary} size={15} />
          <Text className="text-xs font-semibold text-dev-textSecondary">
            Adicionar revisão
          </Text>
        </Pressable>
      </View>
    );
  });

  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap items-center gap-2.5">
        <View
          className={[
            'min-w-[240px] flex-1 flex-row items-center gap-2 rounded-xl border border-dev-border px-3 py-2',
            columnSurfaceClass,
            blurClass,
          ].join(' ')}
        >
          <Search color={colors.textSecondary} size={16} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Pesquisar atividades na fila de revisão..."
            placeholderTextColor={colors.textSecondary}
            className="flex-1 text-sm text-dev-text"
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, alignItems: 'center' }}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedDifficulty(null)}
            className={[
              'min-h-9 items-center justify-center rounded-xl border px-3 py-1.5',
              selectedDifficulty === null
                ? 'border-dev-primary bg-dev-primary/15'
                : 'border-dev-border bg-dev-surface/80',
            ].join(' ')}
          >
            <Text
              className={[
                'text-xs font-semibold',
                selectedDifficulty === null
                  ? 'text-dev-primaryLight'
                  : 'text-dev-textSecondary',
              ].join(' ')}
            >
              Todos os níveis
            </Text>
          </Pressable>
          {REVIEW_DIFFICULTIES.map((difficulty) => {
            const active = selectedDifficulty === difficulty.id;
            return (
              <Pressable
                key={difficulty.id}
                accessibilityRole="button"
                onPress={() =>
                  setSelectedDifficulty((prev) =>
                    prev === difficulty.id ? null : difficulty.id,
                  )
                }
                className="min-h-9 flex-row items-center gap-1.5 rounded-xl border px-3 py-1.5"
                style={{
                  borderColor: active ? difficulty.color : colors.border,
                  backgroundColor: active
                    ? `${difficulty.color}20`
                    : colors.surface,
                }}
              >
                <View
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: difficulty.color }}
                />
                <Text className="text-xs font-semibold text-dev-text">
                  {difficulty.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {isMultiColumn ? (
        <View className="flex-row items-start gap-4">{boardColumns}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 14, paddingBottom: 8 }}
        >
          {boardColumns}
        </ScrollView>
      )}
    </View>
  );
}
