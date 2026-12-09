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
import {
  ERROR_CATEGORIES,
  ERROR_CATEGORY_MAP,
  ERROR_STATUSES,
  type ErrorCategory,
  type ErrorQuestion,
  type ErrorStatus,
} from '../errorTypes';

interface ErrorKanbanBoardProps {
  errors: ErrorQuestion[];
  onOpenError: (item: ErrorQuestion) => void;
  onAddError: (status: ErrorStatus) => void;
  onMoveStatus: (id: string, status: ErrorStatus) => void;
  onIncrementReview: (id: string) => void;
}

const ADJACENT_STATUS: Record<
  ErrorStatus,
  { prev?: ErrorStatus; next?: ErrorStatus }
> = {
  review: { next: 'practicing' },
  practicing: { prev: 'review', next: 'mastered' },
  mastered: { prev: 'practicing' },
};

export function ErrorKanbanBoard({
  errors,
  onOpenError,
  onAddError,
  onMoveStatus,
  onIncrementReview,
}: ErrorKanbanBoardProps) {
  const { colors, settings } = useTheme();
  const { subjects } = useSubjects();
  const { width } = useWindowDimensions();
  const isMultiColumn = width >= 960;

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ErrorCategory | null>(
    null,
  );

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const columnSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/75' : 'bg-dev-surface';
  const cardSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-secondary/80' : 'bg-dev-secondary';

  const subjectMap = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const filteredErrors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return errors.filter((item) => {
      if (selectedCategory && item.category !== selectedCategory) return false;
      if (!normalizedQuery) return true;
      const subjectName = item.subjectId
        ? (subjectMap.get(item.subjectId)?.name ?? '')
        : '';
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        (item.source?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (item.mistakeNotes?.toLowerCase().includes(normalizedQuery) ?? false) ||
        subjectName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [errors, query, selectedCategory, subjectMap]);

  const boardColumns = ERROR_STATUSES.map((column) => {
    const items = filteredErrors.filter((item) => item.status === column.id);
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
            const category = ERROR_CATEGORY_MAP[item.category];
            const subject = item.subjectId
              ? subjectMap.get(item.subjectId)
              : undefined;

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
                  onPress={() => onOpenError(item)}
                  className="gap-2.5 active:opacity-80"
                >
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <View
                      className="rounded-md px-2 py-0.5"
                      style={{ backgroundColor: `${category.color}24` }}
                    >
                      <Text
                        className="text-[11px] font-bold"
                        style={{ color: category.color }}
                      >
                        {category.label}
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
                    {item.title}
                  </Text>

                  {item.source ? (
                    <Text
                      className="text-xs text-dev-textSecondary"
                      numberOfLines={1}
                    >
                      {item.source}
                    </Text>
                  ) : null}
                </Pressable>

                <View className="mt-3 flex-row items-center justify-between gap-2 border-t border-dev-border/70 pt-2.5">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Registrar revisão para ${item.title}`}
                    onPress={() => onIncrementReview(item.id)}
                    className="min-h-7 flex-row items-center gap-1.5 rounded-lg border border-dev-border bg-dev-surface/80 px-2.5 py-1 active:opacity-80"
                  >
                    <RotateCw color={colors.primaryLight} size={12} />
                    <Text className="text-[11px] font-bold text-dev-textSecondary">
                      {item.reviewCount}x rev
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
          onPress={() => onAddError(column.id)}
          className="mt-3 min-h-9 flex-row items-center justify-center gap-1.5 rounded-xl border border-dashed border-dev-border py-2 active:bg-dev-secondary/60"
        >
          <Plus color={colors.textSecondary} size={15} />
          <Text className="text-xs font-semibold text-dev-textSecondary">
            Registrar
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
            placeholder="Pesquisar no caderno de erros..."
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
            onPress={() => setSelectedCategory(null)}
            className={[
              'min-h-9 items-center justify-center rounded-xl border px-3 py-1.5',
              selectedCategory === null
                ? 'border-dev-primary bg-dev-primary/15'
                : 'border-dev-border bg-dev-surface/80',
            ].join(' ')}
          >
            <Text
              className={[
                'text-xs font-semibold',
                selectedCategory === null
                  ? 'text-dev-primaryLight'
                  : 'text-dev-textSecondary',
              ].join(' ')}
            >
              Todos os motivos
            </Text>
          </Pressable>
          {ERROR_CATEGORIES.map((category) => {
            const active = selectedCategory === category.id;
            return (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                onPress={() =>
                  setSelectedCategory((prev) =>
                    prev === category.id ? null : category.id,
                  )
                }
                className="min-h-9 flex-row items-center gap-1.5 rounded-xl border px-3 py-1.5"
                style={{
                  borderColor: active ? category.color : colors.border,
                  backgroundColor: active
                    ? `${category.color}20`
                    : colors.surface,
                }}
              >
                <View
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <Text className="text-xs font-semibold text-dev-text">
                  {category.label}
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
