import {
  Award,
  FileText,
  Kanban,
  LayoutGrid,
  List,
  Plus,
  RotateCw,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FadeInView } from '../../components/FadeInView';
import { useTheme } from '../../theme/ThemeProvider';
import { ConfirmActionModal } from '../subjects/components/ConfirmActionModal';
import { EssayDetailModal } from './components/EssayDetailModal';
import { EssayFormModal } from './components/EssayFormModal';
import { EssayKanbanBoard } from './components/EssayKanbanBoard';
import { useEssays } from './EssaysProvider';
import {
  ESSAY_AREAS,
  ESSAY_AREA_MAP,
  ESSAY_STATUSES,
  ESSAY_STATUS_MAP,
  type Essay,
  type EssayArea,
  type EssayStatus,
  type NewEssay,
} from './essayTypes';

type EssayTab = 'board' | 'list' | 'summary';
type ListStatusFilter = 'all' | EssayStatus;

function showActionError(error: unknown) {
  Alert.alert(
    'Não foi possível concluir',
    error instanceof Error ? error.message : 'Tente novamente.',
  );
}

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function EssaysScreen() {
  const { colors, settings } = useTheme();
  const {
    essays,
    isLoading,
    loadError,
    reload,
    addEssay,
    updateEssay,
    updateEssayStatus,
    updateEssayArea,
    deleteEssay,
  } = useEssays();

  const [activeTab, setActiveTab] = useState<EssayTab>('summary');
  const [listFilter, setListFilter] = useState<ListStatusFilter>('all');

  const [formVisible, setFormVisible] = useState(false);
  const [editingEssay, setEditingEssay] = useState<Essay | undefined>();
  const [initialStatus, setInitialStatus] = useState<EssayStatus>('start');
  const [viewingEssayId, setViewingEssayId] = useState<string | null>(null);
  const [essayToDelete, setEssayToDelete] = useState<Essay | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  const viewingEssay = essays.find((item) => item.id === viewingEssayId);

  const listEssays = useMemo(() => {
    if (listFilter === 'all') return essays;
    return essays.filter((essay) => essay.status === listFilter);
  }, [essays, listFilter]);

  const summary = useMemo(() => {
    const resultCount = essays.filter(
      (essay) => essay.status === 'result',
    ).length;
    const scoredEssays = essays.filter(
      (essay): essay is Essay & { score: number } => essay.score !== undefined,
    );
    const avgScore =
      scoredEssays.length > 0
        ? Math.round(
            scoredEssays.reduce((sum, item) => sum + item.score, 0) /
              scoredEssays.length,
          )
        : null;
    const bestScore =
      scoredEssays.length > 0
        ? Math.max(...scoredEssays.map((item) => item.score))
        : null;

    return {
      total: essays.length,
      resultCount,
      scoredCount: scoredEssays.length,
      avgScore,
      bestScore,
    };
  }, [essays]);

  function openCreateForm(status: EssayStatus = 'start') {
    setEditingEssay(undefined);
    setInitialStatus(status);
    setFormVisible(true);
  }

  function openEditForm(essay: Essay) {
    setViewingEssayId(null);
    setEditingEssay(essay);
    setInitialStatus(essay.status);
    setFormVisible(true);
  }

  async function handleSaveEssay(data: NewEssay) {
    if (editingEssay) {
      await updateEssay(editingEssay.id, data);
    } else {
      await addEssay(data);
    }
  }

  async function handleMoveStatus(essayId: string, status: EssayStatus) {
    try {
      await updateEssayStatus(essayId, status);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleChangeArea(essayId: string, area: EssayArea) {
    try {
      await updateEssayArea(essayId, area);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleConfirmDelete() {
    if (!essayToDelete) return;
    setIsDeleting(true);
    try {
      await deleteEssay(essayToDelete.id);
      setEssayToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  const tabs: { id: EssayTab; label: string; icon: typeof Kanban }[] = [
    { id: 'summary', label: 'Resumo', icon: LayoutGrid },
    { id: 'board', label: `Quadro (${essays.length})`, icon: Kanban },
    { id: 'list', label: 'Lista', icon: List },
  ];

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-5 px-5 pb-[92px] pt-5 md:mx-auto md:w-full md:max-w-[1520px] md:px-8 md:pt-7"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho estilo Jira */}
        <View className="gap-3">
          <Text className="text-xs text-dev-textSecondary">Estudos /</Text>

          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View className="min-w-0 flex-1 flex-row items-center gap-3">
              <View className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-dev-primary">
                <FileText color={colors.onPrimary} size={20} />
              </View>
              <View className="min-w-0 flex-1">
                <Text
                  numberOfLines={1}
                  className="text-[22px] font-bold text-dev-text"
                >
                  Redações
                </Text>
                <Text className="text-xs text-dev-textSecondary">
                  Acompanhe seus temas, escrita, correção e resultados
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Nova redação"
              onPress={() => openCreateForm('start')}
              disabled={isLoading || Boolean(loadError)}
              className="min-h-10 flex-row items-center gap-1.5 rounded-xl bg-dev-primary px-4 active:opacity-80 disabled:opacity-50"
            >
              <Plus color={colors.onPrimary} size={17} />
              <Text className="text-xs font-bold text-dev-on-primary">
                Nova redação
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

        {loadError ? (
          <View className="gap-3 rounded-2xl border border-dev-danger/40 bg-dev-surface p-4">
            <Text accessibilityRole="alert" className="text-sm text-dev-danger">
              Não foi possível carregar suas redações: {loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void reload()}
              className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-dev-secondary"
            >
              <RotateCw color={colors.primaryLight} size={17} />
              <Text className="font-semibold text-dev-text">
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        ) : isLoading ? (
          <View className="items-center gap-3 rounded-2xl border border-dev-border bg-dev-surface/80 py-10">
            <ActivityIndicator color={colors.primaryLight} />
            <Text className="text-sm text-dev-textSecondary">
              Carregando redações...
            </Text>
          </View>
        ) : (
          <FadeInView key={activeTab} offsetY={8}>
            {activeTab === 'board' ? (
              <EssayKanbanBoard
            essays={essays}
            onOpenEssay={(essay) => setViewingEssayId(essay.id)}
            onAddEssay={openCreateForm}
            onMoveStatus={(essayId, status) =>
              void handleMoveStatus(essayId, status)
            }
          />
        ) : activeTab === 'list' ? (
          <View className="gap-4">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-1.5"
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: listFilter === 'all' }}
                onPress={() => setListFilter('all')}
                className={`rounded-lg border px-3 py-1.5 ${
                  listFilter === 'all'
                    ? 'border-dev-primary bg-dev-secondary'
                    : 'border-dev-border bg-dev-surface/80'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    listFilter === 'all'
                      ? 'text-dev-primaryLight'
                      : 'text-dev-textSecondary'
                  }`}
                >
                  Todas ({essays.length})
                </Text>
              </Pressable>
              {ESSAY_STATUSES.map((status) => {
                const isSelected = listFilter === status.id;
                const count = essays.filter(
                  (item) => item.status === status.id,
                ).length;
                return (
                  <Pressable
                    key={status.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setListFilter(status.id)}
                    className={`rounded-lg border px-3 py-1.5 ${
                      isSelected
                        ? 'border-dev-primary bg-dev-secondary'
                        : 'border-dev-border bg-dev-surface/80'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        isSelected
                          ? 'text-dev-primaryLight'
                          : 'text-dev-textSecondary'
                      }`}
                    >
                      {status.label} ({count})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {listEssays.length === 0 ? (
              <View
                className={`items-center rounded-2xl border border-dev-border px-5 py-10 ${surfaceClass} ${blurClass}`}
              >
                <FileText color={colors.primaryLight} size={24} />
                <Text className="mt-2.5 text-[15px] font-bold text-dev-text">
                  Nenhuma redação encontrada
                </Text>
                <Text className="mt-1 max-w-[280px] text-center text-xs text-dev-textSecondary">
                  Clique em “Nova redação” para cadastrar um tema e escolher a
                  área temática.
                </Text>
              </View>
            ) : (
              <View
                className={`overflow-hidden rounded-2xl border border-dev-border ${surfaceClass} ${blurClass}`}
              >
                {listEssays.map((essay, index) => {
                  const area = ESSAY_AREA_MAP[essay.area];
                  const statusConfig = ESSAY_STATUS_MAP[essay.status];

                  return (
                    <Pressable
                      key={essay.id}
                      accessibilityRole="button"
                      onPress={() => setViewingEssayId(essay.id)}
                      className={[
                        'flex-row flex-wrap items-center justify-between gap-3 px-4 py-3.5 active:bg-dev-secondary/60',
                        index < listEssays.length - 1
                          ? 'border-b border-dev-border'
                          : '',
                      ].join(' ')}
                    >
                      <View className="min-w-[200px] flex-1 flex-row items-center gap-3">
                        <View
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: area.color }}
                        />
                        <View className="min-w-0 flex-1 gap-0.5">
                          <Text
                            numberOfLines={2}
                            className="text-sm font-semibold text-dev-text"
                          >
                            {essay.theme}
                          </Text>
                          <Text className="text-xs text-dev-textSecondary">
                            {area.label} · {formatDate(essay.createdAt)}
                          </Text>
                        </View>
                      </View>

                      <View className="flex-row items-center gap-2">
                        {essay.score !== undefined ? (
                          <View className="flex-row items-center gap-1 rounded-md bg-dev-primary/15 px-2.5 py-1">
                            <Award color={colors.primaryLight} size={12} />
                            <Text className="text-xs font-bold text-dev-primaryLight">
                              {essay.score}/1000
                            </Text>
                          </View>
                        ) : null}
                        <View className="rounded-md bg-dev-secondary px-2.5 py-1">
                          <Text className="text-xs font-semibold text-dev-textSecondary">
                            {statusConfig.label}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          <View className="gap-5">
            {/* KPIs */}
            <View className="flex-row flex-wrap gap-3">
              <View
                className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Total de redações
                </Text>
                <Text className="text-2xl font-extrabold text-dev-text">
                  {summary.total}
                </Text>
              </View>
              <View
                className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Com resultado
                </Text>
                <Text className="text-2xl font-extrabold text-dev-primaryLight">
                  {summary.resultCount}
                </Text>
              </View>
              <View
                className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Média das notas
                </Text>
                <Text className="text-2xl font-extrabold text-dev-text">
                  {summary.avgScore !== null ? `${summary.avgScore}` : '—'}
                </Text>
              </View>
              <View
                className={`min-w-[150px] flex-1 gap-1 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Maior nota
                </Text>
                <Text className="text-2xl font-extrabold text-dev-primaryLight">
                  {summary.bestScore !== null ? `${summary.bestScore}` : '—'}
                </Text>
              </View>
            </View>

            {/* Distribuição por status e por área */}
            <View className="gap-4 md:flex-row">
              <View
                className={`flex-1 gap-3 rounded-2xl border border-dev-border p-4 ${surfaceClass} ${blurClass}`}
              >
                <Text className="text-sm font-bold text-dev-text">
                  Por andamento
                </Text>
                <View className="gap-2.5">
                  {ESSAY_STATUSES.map((status) => {
                    const count = essays.filter(
                      (item) => item.status === status.id,
                    ).length;
                    const pct =
                      summary.total > 0
                        ? Math.round((count / summary.total) * 100)
                        : 0;
                    return (
                      <View key={status.id} className="gap-1">
                        <View className="flex-row justify-between">
                          <Text className="text-xs font-medium text-dev-text">
                            {status.label}
                          </Text>
                          <Text className="text-xs text-dev-textSecondary">
                            {count} ({pct}%)
                          </Text>
                        </View>
                        <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                          <View
                            className="h-full rounded-full bg-dev-primary"
                            style={{ width: `${pct}%` }}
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
                  Por área temática
                </Text>
                <View className="gap-2.5">
                  {ESSAY_AREAS.map((area) => {
                    const count = essays.filter(
                      (item) => item.area === area.id,
                    ).length;
                    const pct =
                      summary.total > 0
                        ? Math.round((count / summary.total) * 100)
                        : 0;
                    return (
                      <View key={area.id} className="gap-1">
                        <View className="flex-row justify-between">
                          <View className="flex-row items-center gap-2">
                            <View
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: area.color }}
                            />
                            <Text className="text-xs font-medium text-dev-text">
                              {area.label}
                            </Text>
                          </View>
                          <Text className="text-xs text-dev-textSecondary">
                            {count}
                          </Text>
                        </View>
                        <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: area.color,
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
            )}
          </FadeInView>
        )}
      </ScrollView>

      {formVisible ? (
        <EssayFormModal
          key={editingEssay?.id ?? `new-${initialStatus}`}
          visible
          essay={editingEssay}
          initialStatus={initialStatus}
          onClose={() => {
            setFormVisible(false);
            setEditingEssay(undefined);
          }}
          onSave={handleSaveEssay}
        />
      ) : null}

      {viewingEssay ? (
        <EssayDetailModal
          essay={viewingEssay}
          onClose={() => setViewingEssayId(null)}
          onEdit={() => openEditForm(viewingEssay)}
          onDelete={() => {
            setViewingEssayId(null);
            setEssayToDelete(viewingEssay);
          }}
          onChangeStatus={(status) =>
            void handleMoveStatus(viewingEssay.id, status)
          }
          onChangeArea={(area) =>
            void handleChangeArea(viewingEssay.id, area)
          }
        />
      ) : null}

      <ConfirmActionModal
        visible={essayToDelete !== null}
        title="Excluir redação?"
        message={`“${essayToDelete?.theme ?? ''}” será removida permanentemente.`}
        isLoading={isDeleting}
        onCancel={() => setEssayToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </SafeAreaView>
  );
}
