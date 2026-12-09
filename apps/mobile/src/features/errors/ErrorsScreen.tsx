import {
  AlertTriangle,
  CheckCircle2,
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
import { useSubjects } from '../subjects/SubjectsProvider';
import { ErrorDetailModal } from './components/ErrorDetailModal';
import { ErrorFormModal } from './components/ErrorFormModal';
import { ErrorKanbanBoard } from './components/ErrorKanbanBoard';
import { useErrors } from './ErrorsProvider';
import {
  ERROR_CATEGORIES,
  ERROR_CATEGORY_MAP,
  ERROR_STATUSES,
  ERROR_STATUS_MAP,
  type ErrorCategory,
  type ErrorQuestion,
  type ErrorStatus,
  type NewErrorQuestion,
} from './errorTypes';

type ErrorTab = 'summary' | 'board' | 'list';
type ListStatusFilter = 'all' | ErrorStatus;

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

export function ErrorsScreen() {
  const { colors, settings } = useTheme();
  const { subjects } = useSubjects();
  const {
    errors,
    isLoading,
    loadError,
    reload,
    addError,
    updateError,
    updateErrorStatus,
    updateErrorCategory,
    incrementReviewCount,
    deleteError,
  } = useErrors();

  const [activeTab, setActiveTab] = useState<ErrorTab>('summary');
  const [listFilter, setListFilter] = useState<ListStatusFilter>('all');

  const [formVisible, setFormVisible] = useState(false);
  const [editingError, setEditingError] = useState<ErrorQuestion | undefined>();
  const [initialStatus, setInitialStatus] = useState<ErrorStatus>('review');
  const [viewingErrorId, setViewingErrorId] = useState<string | null>(null);
  const [errorToDelete, setErrorToDelete] = useState<ErrorQuestion | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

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

  const viewingError = errors.find((item) => item.id === viewingErrorId);

  const listErrors = useMemo(() => {
    if (listFilter === 'all') return errors;
    return errors.filter((item) => item.status === listFilter);
  }, [errors, listFilter]);

  const summary = useMemo(() => {
    const total = errors.length;
    const toReviewCount = errors.filter(
      (item) => item.status === 'review',
    ).length;
    const practicingCount = errors.filter(
      (item) => item.status === 'practicing',
    ).length;
    const masteredCount = errors.filter(
      (item) => item.status === 'mastered',
    ).length;
    const masteredPercent =
      total > 0 ? Math.round((masteredCount / total) * 100) : 0;
    const totalReviews = errors.reduce(
      (acc, item) => acc + item.reviewCount,
      0,
    );

    const byCategory = ERROR_CATEGORIES.map((category) => ({
      ...category,
      count: errors.filter((item) => item.category === category.id).length,
    })).filter((entry) => entry.count > 0);

    const subjectGroups = new Map<
      string,
      { id: string; name: string; color: string; total: number; mastered: number }
    >();

    for (const item of errors) {
      const subject = item.subjectId ? subjectMap.get(item.subjectId) : undefined;
      const key = subject?.id ?? '__general__';
      const existing = subjectGroups.get(key) ?? {
        id: key,
        name: subject?.name ?? 'Geral (sem disciplina)',
        color: subject?.color ?? colors.textSecondary,
        total: 0,
        mastered: 0,
      };
      existing.total += 1;
      if (item.status === 'mastered') {
        existing.mastered += 1;
      }
      subjectGroups.set(key, existing);
    }

    const bySubject = Array.from(subjectGroups.values()).sort(
      (a, b) => b.total - a.total,
    );

    const pendingPriorities = errors
      .filter((item) => item.status !== 'mastered')
      .slice(0, 5);

    return {
      total,
      toReviewCount,
      practicingCount,
      masteredCount,
      masteredPercent,
      totalReviews,
      byCategory,
      bySubject,
      pendingPriorities,
    };
  }, [colors.textSecondary, errors, subjectMap]);

  function openCreateModal(status: ErrorStatus = 'review') {
    setEditingError(undefined);
    setInitialStatus(status);
    setFormVisible(true);
  }

  function openEditModal(item: ErrorQuestion) {
    setViewingErrorId(null);
    setEditingError(item);
    setFormVisible(true);
  }

  async function handleSaveForm(data: NewErrorQuestion) {
    if (editingError) {
      await updateError(editingError.id, data);
    } else {
      await addError(data);
    }
  }

  async function handleStatusChange(id: string, status: ErrorStatus) {
    try {
      await updateErrorStatus(id, status);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleCategoryChange(id: string, category: ErrorCategory) {
    try {
      await updateErrorCategory(id, category);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleIncrementReview(id: string) {
    try {
      await incrementReviewCount(id);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleConfirmDelete() {
    if (!errorToDelete) return;
    setIsDeleting(true);
    try {
      await deleteError(errorToDelete.id);
      if (viewingErrorId === errorToDelete.id) {
        setViewingErrorId(null);
      }
      setErrorToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  const tabs: { id: ErrorTab; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'summary', label: 'Resumo', icon: LayoutGrid },
    { id: 'board', label: 'Quadro', icon: Kanban },
    { id: 'list', label: 'Lista', icon: List },
  ];

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <FadeInView fill offsetY={8} duration={240}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 py-5 md:px-7 md:py-6"
          showsVerticalScrollIndicator={false}
        >
          <View className="mx-auto w-full max-w-[1280px] gap-5">
            <View className="flex-row flex-wrap items-center justify-between gap-4">
              <View className="gap-1">
                <Text className="text-xs font-semibold text-dev-textSecondary">
                  Estudos /
                </Text>
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-dev-primary/15">
                    <AlertTriangle color={colors.primaryLight} size={19} />
                  </View>
                  <View>
                    <Text className="text-2xl font-extrabold text-dev-text">
                      Caderno de erros
                    </Text>
                    <Text className="text-sm text-dev-textSecondary">
                      Registre questões erradas, identifique padrões e acompanhe
                      suas revisões.
                    </Text>
                  </View>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => openCreateModal('review')}
                className="min-h-10 flex-row items-center gap-2 rounded-xl bg-dev-primary px-4 py-2 active:opacity-90"
              >
                <Plus color="#ffffff" size={16} />
                <Text className="text-sm font-bold text-white">
                  Registrar erro
                </Text>
              </Pressable>
            </View>

            <View className="flex-row items-center gap-1 border-b border-dev-border">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    onPress={() => setActiveTab(tab.id)}
                    className={[
                      'min-h-10 flex-row items-center gap-2 border-b-2 px-3.5 py-2',
                      active ? 'border-dev-primary' : 'border-transparent',
                    ].join(' ')}
                  >
                    <Icon
                      color={
                        active ? colors.primaryLight : colors.textSecondary
                      }
                      size={15}
                    />
                    <Text
                      className={[
                        'text-sm font-semibold',
                        active
                          ? 'text-dev-primaryLight'
                          : 'text-dev-textSecondary',
                      ].join(' ')}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {isLoading ? (
              <View className="items-center justify-center py-16">
                <ActivityIndicator color={colors.primaryLight} size="large" />
              </View>
            ) : loadError ? (
              <View
                className={[
                  'items-center gap-3 rounded-2xl border border-dev-danger/40 p-6',
                  surfaceClass,
                  blurClass,
                ].join(' ')}
              >
                <Text className="text-center text-sm font-medium text-dev-danger">
                  {loadError}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void reload()}
                  className="min-h-10 flex-row items-center gap-2 rounded-xl bg-dev-secondary px-4 py-2"
                >
                  <RotateCw color={colors.text} size={15} />
                  <Text className="text-sm font-semibold text-dev-text">
                    Tentar novamente
                  </Text>
                </Pressable>
              </View>
            ) : (
              <FadeInView key={activeTab} offsetY={6} duration={180}>
                {activeTab === 'summary' ? (
                  <View className="gap-5">
                    <View className="flex-row flex-wrap gap-3">
                      <View
                        className={[
                          'min-w-[160px] flex-1 gap-1 rounded-2xl border border-dev-border p-4',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                          Total registrados
                        </Text>
                        <Text className="text-2xl font-extrabold text-dev-text">
                          {summary.total}
                        </Text>
                      </View>

                      <View
                        className={[
                          'min-w-[160px] flex-1 gap-1 rounded-2xl border border-dev-border p-4',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                          Para revisar
                        </Text>
                        <Text
                          className="text-2xl font-extrabold"
                          style={{ color: ERROR_STATUS_MAP.review.color }}
                        >
                          {summary.toReviewCount}
                        </Text>
                      </View>

                      <View
                        className={[
                          'min-w-[160px] flex-1 gap-1 rounded-2xl border border-dev-border p-4',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                          Dominados
                        </Text>
                        <View className="flex-row items-baseline gap-2">
                          <Text
                            className="text-2xl font-extrabold"
                            style={{ color: ERROR_STATUS_MAP.mastered.color }}
                          >
                            {summary.masteredCount}
                          </Text>
                          <Text className="text-xs font-semibold text-dev-textSecondary">
                            ({summary.masteredPercent}%)
                          </Text>
                        </View>
                      </View>

                      <View
                        className={[
                          'min-w-[160px] flex-1 gap-1 rounded-2xl border border-dev-border p-4',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                          Revisões feitas
                        </Text>
                        <View className="flex-row items-center gap-2">
                          <Text className="text-2xl font-extrabold text-dev-primaryLight">
                            {summary.totalReviews}
                          </Text>
                          <RotateCw color={colors.primaryLight} size={16} />
                        </View>
                      </View>
                    </View>

                    {summary.total === 0 ? (
                      <View
                        className={[
                          'items-center gap-3 rounded-2xl border border-dev-border p-8',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <CheckCircle2 color={colors.primaryLight} size={28} />
                        <Text className="text-center text-base font-bold text-dev-text">
                          Seu caderno de erros ainda está vazio
                        </Text>
                        <Text className="max-w-[440px] text-center text-sm text-dev-textSecondary">
                          Anote questões de simulados ou listas que você errou
                          para revisar os pontos fracos antes da prova.
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => openCreateModal('review')}
                          className="mt-1 min-h-10 flex-row items-center gap-2 rounded-xl bg-dev-primary px-4 py-2 active:opacity-90"
                        >
                          <Plus color="#ffffff" size={16} />
                          <Text className="text-sm font-bold text-white">
                            Registrar primeiro erro
                          </Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View className="gap-4 md:flex-row md:items-start">
                        <View
                          className={[
                            'flex-1 gap-3 rounded-2xl border border-dev-border p-5',
                            surfaceClass,
                            blurClass,
                          ].join(' ')}
                        >
                          <Text className="text-sm font-bold text-dev-text">
                            Por motivo do erro
                          </Text>
                          <View className="gap-3">
                            {summary.byCategory.map((item) => {
                              const percent = Math.round(
                                (item.count / summary.total) * 100,
                              );
                              return (
                                <View key={item.id} className="gap-1.5">
                                  <View className="flex-row items-center justify-between">
                                    <View className="flex-row items-center gap-2">
                                      <View
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                      />
                                      <Text className="text-xs font-semibold text-dev-text">
                                        {item.label}
                                      </Text>
                                    </View>
                                    <Text className="text-xs font-bold text-dev-textSecondary">
                                      {item.count} ({percent}%)
                                    </Text>
                                  </View>
                                  <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                                    <View
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${percent}%`,
                                        backgroundColor: item.color,
                                      }}
                                    />
                                  </View>
                                </View>
                              );
                            })}
                          </View>
                        </View>

                        <View
                          className={[
                            'flex-1 gap-3 rounded-2xl border border-dev-border p-5',
                            surfaceClass,
                            blurClass,
                          ].join(' ')}
                        >
                          <Text className="text-sm font-bold text-dev-text">
                            Por disciplina
                          </Text>
                          <View className="gap-3">
                            {summary.bySubject.map((item) => {
                              const masteryPercent = Math.round(
                                (item.mastered / item.total) * 100,
                              );
                              return (
                                <View key={item.id} className="gap-1.5">
                                  <View className="flex-row items-center justify-between gap-2">
                                    <View className="min-w-0 flex-1 flex-row items-center gap-2">
                                      <View
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                      />
                                      <Text
                                        className="flex-1 text-xs font-semibold text-dev-text"
                                        numberOfLines={1}
                                      >
                                        {item.name}
                                      </Text>
                                    </View>
                                    <Text className="text-xs font-bold text-dev-textSecondary">
                                      {item.mastered}/{item.total} dominados
                                    </Text>
                                  </View>
                                  <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                                    <View
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${masteryPercent}%`,
                                        backgroundColor: item.color,
                                      }}
                                    />
                                  </View>
                                </View>
                              );
                            })}
                          </View>
                        </View>
                      </View>
                    )}

                    {summary.pendingPriorities.length > 0 ? (
                      <View
                        className={[
                          'gap-3 rounded-2xl border border-dev-border p-5',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm font-bold text-dev-text">
                            Prioridades para revisar
                          </Text>
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => setActiveTab('board')}
                          >
                            <Text className="text-xs font-semibold text-dev-primaryLight">
                              Ver no quadro
                            </Text>
                          </Pressable>
                        </View>
                        <View className="gap-2">
                          {summary.pendingPriorities.map((item) => {
                            const status = ERROR_STATUS_MAP[item.status];
                            const category = ERROR_CATEGORY_MAP[item.category];
                            return (
                              <Pressable
                                key={item.id}
                                accessibilityRole="button"
                                onPress={() => setViewingErrorId(item.id)}
                                className="flex-row items-center justify-between gap-3 rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 active:opacity-80"
                              >
                                <View className="min-w-0 flex-1 gap-1">
                                  <Text
                                    className="text-sm font-semibold text-dev-text"
                                    numberOfLines={1}
                                  >
                                    {item.title}
                                  </Text>
                                  <View className="flex-row items-center gap-2">
                                    <Text
                                      className="text-[11px] font-bold"
                                      style={{ color: category.color }}
                                    >
                                      {category.label}
                                    </Text>
                                    <Text className="text-[11px] text-dev-textSecondary">
                                      · {item.reviewCount}x rev
                                    </Text>
                                  </View>
                                </View>
                                <View
                                  className="rounded-lg px-2.5 py-1"
                                  style={{
                                    backgroundColor: `${status.color}20`,
                                  }}
                                >
                                  <Text
                                    className="text-[11px] font-bold"
                                    style={{ color: status.color }}
                                  >
                                    {status.label}
                                  </Text>
                                </View>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    ) : null}
                  </View>
                ) : activeTab === 'board' ? (
                  <ErrorKanbanBoard
                    errors={errors}
                    onOpenError={(item) => setViewingErrorId(item.id)}
                    onAddError={openCreateModal}
                    onMoveStatus={(id, status) =>
                      void handleStatusChange(id, status)
                    }
                    onIncrementReview={(id) => void handleIncrementReview(id)}
                  />
                ) : (
                  <View className="gap-4">
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 8 }}
                    >
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setListFilter('all')}
                        className={[
                          'min-h-9 items-center justify-center rounded-xl border px-3.5 py-1.5',
                          listFilter === 'all'
                            ? 'border-dev-primary bg-dev-primary/15'
                            : 'border-dev-border bg-dev-surface/80',
                        ].join(' ')}
                      >
                        <Text
                          className={[
                            'text-xs font-semibold',
                            listFilter === 'all'
                              ? 'text-dev-primaryLight'
                              : 'text-dev-textSecondary',
                          ].join(' ')}
                        >
                          Todos ({errors.length})
                        </Text>
                      </Pressable>
                      {ERROR_STATUSES.map((status) => {
                        const count = errors.filter(
                          (item) => item.status === status.id,
                        ).length;
                        const active = listFilter === status.id;
                        return (
                          <Pressable
                            key={status.id}
                            accessibilityRole="button"
                            onPress={() => setListFilter(status.id)}
                            className="min-h-9 flex-row items-center gap-2 rounded-xl border px-3.5 py-1.5"
                            style={{
                              borderColor: active
                                ? status.color
                                : colors.border,
                              backgroundColor: active
                                ? `${status.color}22`
                                : colors.surface,
                            }}
                          >
                            <View
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: status.color }}
                            />
                            <Text className="text-xs font-semibold text-dev-text">
                              {status.label} ({count})
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>

                    {listErrors.length === 0 ? (
                      <View
                        className={[
                          'items-center rounded-2xl border border-dev-border p-8',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <Text className="text-sm font-medium text-dev-textSecondary">
                          Nenhum registro encontrado para este filtro.
                        </Text>
                      </View>
                    ) : (
                      <View className="gap-2.5">
                        {listErrors.map((item) => {
                          const status = ERROR_STATUS_MAP[item.status];
                          const category = ERROR_CATEGORY_MAP[item.category];
                          const subject = item.subjectId
                            ? subjectMap.get(item.subjectId)
                            : undefined;

                          return (
                            <View
                              key={item.id}
                              className={[
                                'flex-row items-center justify-between gap-3 rounded-2xl border border-dev-border p-4',
                                surfaceClass,
                                blurClass,
                              ].join(' ')}
                            >
                              <Pressable
                                accessibilityRole="button"
                                onPress={() => setViewingErrorId(item.id)}
                                className="min-w-0 flex-1 gap-1.5 active:opacity-80"
                              >
                                <View className="flex-row flex-wrap items-center gap-2">
                                  <View
                                    className="rounded-md px-2 py-0.5"
                                    style={{
                                      backgroundColor: `${status.color}20`,
                                    }}
                                  >
                                    <Text
                                      className="text-[11px] font-bold"
                                      style={{ color: status.color }}
                                    >
                                      {status.label}
                                    </Text>
                                  </View>
                                  <View
                                    className="rounded-md px-2 py-0.5"
                                    style={{
                                      backgroundColor: `${category.color}20`,
                                    }}
                                  >
                                    <Text
                                      className="text-[11px] font-bold"
                                      style={{ color: category.color }}
                                    >
                                      {category.label}
                                    </Text>
                                  </View>
                                  {subject ? (
                                    <Text
                                      className="text-xs font-semibold"
                                      style={{ color: subject.color }}
                                    >
                                      {subject.name}
                                    </Text>
                                  ) : null}
                                </View>

                                <Text
                                  className="text-sm font-bold text-dev-text"
                                  numberOfLines={2}
                                >
                                  {item.title}
                                </Text>

                                <Text className="text-xs text-dev-textSecondary">
                                  {item.source ? `${item.source} · ` : ''}
                                  Atualizado em {formatDate(item.updatedAt)}
                                </Text>
                              </Pressable>

                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Registrar revisão para ${item.title}`}
                                onPress={() =>
                                  void handleIncrementReview(item.id)
                                }
                                className="min-h-9 flex-row items-center gap-1.5 rounded-xl border border-dev-border bg-dev-secondary px-3 py-1.5 active:opacity-80"
                              >
                                <RotateCw
                                  color={colors.primaryLight}
                                  size={13}
                                />
                                <Text className="text-xs font-bold text-dev-text">
                                  {item.reviewCount}x
                                </Text>
                              </Pressable>
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>
                )}
              </FadeInView>
            )}
          </View>
        </ScrollView>
      </FadeInView>

      {formVisible ? (
        <ErrorFormModal
          key={editingError?.id ?? `new-${initialStatus}`}
          visible
          errorItem={editingError}
          initialStatus={initialStatus}
          onClose={() => {
            setFormVisible(false);
            setEditingError(undefined);
          }}
          onSave={handleSaveForm}
        />
      ) : null}

      {viewingError ? (
        <ErrorDetailModal
          errorItem={viewingError}
          onClose={() => setViewingErrorId(null)}
          onEdit={() => openEditModal(viewingError)}
          onDelete={() => setErrorToDelete(viewingError)}
          onChangeStatus={(nextStatus) =>
            void handleStatusChange(viewingError.id, nextStatus)
          }
          onChangeCategory={(nextCategory) =>
            void handleCategoryChange(viewingError.id, nextCategory)
          }
          onIncrementReview={() => void handleIncrementReview(viewingError.id)}
        />
      ) : null}

      <ConfirmActionModal
        visible={errorToDelete !== null}
        title="Excluir registro de erro?"
        message={
          errorToDelete
            ? `Tem certeza que deseja excluir "${errorToDelete.title}" do caderno de erros?`
            : ''
        }
        isLoading={isDeleting}
        onCancel={() => setErrorToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </SafeAreaView>
  );
}
