import {
  Award,
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  Plus,
  Search,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';

import { Text, TextInput } from '../../../components/AppText';
import { useSearchText } from '../../../components/useSearchText';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  ESSAY_AREAS,
  ESSAY_AREA_MAP,
  ESSAY_STATUSES,
  type Essay,
  type EssayArea,
  type EssayStatus,
} from '../essayTypes';

interface EssayKanbanBoardProps {
  essays: Essay[];
  onOpenEssay: (essay: Essay) => void;
  onAddEssay: (status: EssayStatus) => void;
  onMoveStatus: (essayId: string, status: EssayStatus) => void;
}

function formatShortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(date)
    .replace('.', '');
}

export function EssayKanbanBoard({
  essays,
  onOpenEssay,
  onAddEssay,
  onMoveStatus,
}: EssayKanbanBoardProps) {
  const { colors, settings } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<EssayArea | null>(null);

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const columnSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/75' : 'bg-dev-surface';

  const normalizedQuery = useSearchText(query).trim().toLowerCase();
  const filteredEssays = useMemo(() => {
    return essays.filter((essay) => {
      if (selectedArea && essay.area !== selectedArea) return false;
      if (!normalizedQuery) return true;
      const areaLabel = ESSAY_AREA_MAP[essay.area].label.toLowerCase();
      return (
        essay.theme.toLowerCase().includes(normalizedQuery) ||
        areaLabel.includes(normalizedQuery) ||
        (essay.feedback?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [essays, normalizedQuery, selectedArea]);

  const essaysByStatus = useMemo(() => {
    const map = new Map<EssayStatus, Essay[]>(
      ESSAY_STATUSES.map(({ id }) => [id, []]),
    );
    for (const essay of filteredEssays) {
      map.get(essay.status)?.push(essay);
    }
    return map;
  }, [filteredEssays]);

  return (
    <View className="gap-4">
      {/* Barra de busca e filtro por área */}
      <View className="gap-2.5">
        <View className="flex-row flex-wrap items-center gap-2.5">
          <View className="min-w-[210px] max-w-[300px] flex-1 flex-row items-center gap-2 rounded-lg border border-dev-border bg-dev-surface/80 px-3">
            <Search color={colors.textSecondary} size={15} />
            <TextInput
              accessibilityLabel="Pesquisar tema"
              value={query}
              onChangeText={setQuery}
              placeholder="Pesquisar tema..."
              placeholderTextColor={colors.textSecondary}
              className="min-h-9 flex-1 text-xs text-dev-text"
            />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-1.5"
        >
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: selectedArea === null }}
            onPress={() => setSelectedArea(null)}
            className={`min-h-8 items-center justify-center rounded-lg border px-3 ${
              selectedArea === null
                ? 'border-dev-primary bg-dev-secondary'
                : 'border-dev-border bg-dev-surface/80'
            }`}
          >
            <Text
              className={`text-xs ${
                selectedArea === null
                  ? 'text-dev-primaryLight'
                  : 'text-dev-textSecondary'
              }`}
            >
              Todas as áreas
            </Text>
          </Pressable>
          {ESSAY_AREAS.map((area) => {
            const isSelected = selectedArea === area.id;
            return (
              <Pressable
                key={area.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedArea(isSelected ? null : area.id)}
                className={`min-h-8 flex-row items-center gap-1.5 rounded-lg border px-3 ${
                  isSelected
                    ? 'border-dev-primary bg-dev-secondary'
                    : 'border-dev-border bg-dev-surface/80'
                }`}
              >
                <View
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: area.color }}
                />
                <Text
                  className={`text-xs ${
                    isSelected
                      ? 'text-dev-text'
                      : 'text-dev-textSecondary'
                  }`}
                >
                  {area.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Quadro estilo Jira com os 5 status */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        contentContainerClassName="gap-3 pb-2"
      >
        {ESSAY_STATUSES.map((column) => {
          const columnEssays = essaysByStatus.get(column.id) ?? [];

          return (
            <View
              key={column.id}
              className={`min-h-[360px] w-[270px] gap-2.5 rounded-xl border border-dev-border p-3 md:w-[285px] ${columnSurfaceClass} ${blurClass}`}
            >
              <View className="flex-row items-center gap-2 px-1 pb-1">
                <View
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: column.color }}
                />
                <Text className="text-[11px] tracking-[0.6px] text-dev-textSecondary">
                  {column.columnTitle}
                </Text>
                <View className="rounded-md bg-dev-secondary px-2 py-0.5">
                  <Text className="text-[11px] text-dev-textSecondary">
                    {columnEssays.length}
                  </Text>
                </View>
              </View>

              <View className="gap-2">
                {columnEssays.map((essay) => {
                  const area = ESSAY_AREA_MAP[essay.area];
                  const isResult = essay.status === 'result';

                  return (
                    <View
                      key={essay.id}
                      className="gap-2.5 rounded-xl border border-dev-border bg-dev-surface p-3"
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Abrir detalhes da redação ${essay.theme}`}
                        onPress={() => onOpenEssay(essay)}
                        className="gap-2 active:opacity-80"
                      >
                        <View className="flex-row flex-wrap items-center justify-between gap-1.5">
                          <View className="flex-row items-center gap-1.5 rounded-md bg-dev-secondary px-2 py-0.5">
                            <View
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: area.color }}
                            />
                            <Text
                              numberOfLines={1}
                              className="max-w-[155px] text-[10px] text-dev-textSecondary"
                            >
                              {area.label}
                            </Text>
                          </View>

                          {essay.score !== undefined ? (
                            <View className="flex-row items-center gap-1 rounded-md bg-dev-primary/15 px-2 py-0.5">
                              <Award color={colors.primaryLight} size={11} />
                              <Text className="text-[10px] text-dev-primaryLight">
                                {essay.score}/1000
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        <Text
                          numberOfLines={3}
                          className={`text-[13px] leading-5 ${
                            isResult ? 'text-dev-primaryLight' : 'text-dev-text'
                          }`}
                        >
                          {essay.theme}
                        </Text>

                        {essay.feedback ? (
                          <View className="flex-row items-center gap-1">
                            <MessageSquareText
                              color={colors.textSecondary}
                              size={12}
                            />
                            <Text
                              numberOfLines={1}
                              className="flex-1 text-[11px] text-dev-textSecondary"
                            >
                              {essay.feedback}
                            </Text>
                          </View>
                        ) : null}
                      </Pressable>

                      <View className="flex-row items-center justify-between gap-2 border-t border-dev-border/60 pt-2">
                        <Text className="text-[11px] text-dev-textSecondary">
                          {formatShortDate(essay.createdAt)}
                        </Text>

                        <View className="flex-row items-center gap-1">
                          {column.prev ? (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel="Mover para status anterior"
                              onPress={() =>
                                onMoveStatus(essay.id, column.prev!)
                              }
                              className="h-7 w-7 items-center justify-center rounded-md bg-dev-secondary active:opacity-75"
                            >
                              <ChevronLeft
                                color={colors.textSecondary}
                                size={14}
                              />
                            </Pressable>
                          ) : null}
                          {column.next ? (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel="Mover para próximo status"
                              onPress={() =>
                                onMoveStatus(essay.id, column.next!)
                              }
                              className="h-7 w-7 items-center justify-center rounded-md bg-dev-secondary active:opacity-75"
                            >
                              <ChevronRight
                                color={colors.textSecondary}
                                size={14}
                              />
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
                accessibilityLabel={`Criar redação em ${column.label}`}
                onPress={() => onAddEssay(column.id)}
                className="mt-1 min-h-9 flex-row items-center justify-center gap-1.5 rounded-lg border border-dashed border-dev-border/80 bg-dev-background/40 active:bg-dev-secondary"
              >
                <Plus color={colors.textSecondary} size={15} />
                <Text className="text-xs text-dev-textSecondary">
                  Criar
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
