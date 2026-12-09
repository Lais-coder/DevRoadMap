import {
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
import { useTasks } from '../tasks/TasksProvider';
import { ReviewDetailModal } from './components/ReviewDetailModal';
import { ReviewFormModal } from './components/ReviewFormModal';
import { ReviewKanbanBoard } from './components/ReviewKanbanBoard';
import { useReviews } from './ReviewsProvider';
import {
  REVIEW_DIFFICULTIES,
  REVIEW_DIFFICULTY_MAP,
  REVIEW_STATUSES,
  REVIEW_STATUS_MAP,
  type NewStudyReview,
  type ReviewDifficulty,
  type ReviewStatus,
  type StudyReview,
} from './reviewTypes';

type ReviewTab = 'summary' | 'board' | 'list';
type ListStatusFilter = 'all' | ReviewStatus;

const DIFFICULTY_PRIORITY: Record<ReviewDifficulty, number> = {
  hard: 0,
  medium: 1,
  easy: 2,
};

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

export function ReviewsScreen() {
  const { colors, settings } = useTheme();
  const { tasks } = useTasks();
  const { subjects } = useSubjects();
  const {
    reviews,
    isLoading,
    loadError,
    reload,
    addReview,
    updateReview,
    updateReviewStatus,
    updateReviewDifficulty,
    recordReviewPass,
    deleteReview,
  } = useReviews();

  const [activeTab, setActiveTab] = useState<ReviewTab>('summary');
  const [listFilter, setListFilter] = useState<ListStatusFilter>('all');

  const [formVisible, setFormVisible] = useState(false);
  const [editingReview, setEditingReview] = useState<StudyReview | undefined>();
  const [initialStatus, setInitialStatus] = useState<ReviewStatus>('pending');
  const [viewingReviewId, setViewingReviewId] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<StudyReview | null>(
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

  const taskMap = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const viewingReview = reviews.find((item) => item.id === viewingReviewId);

  const listReviews = useMemo(() => {
    if (listFilter === 'all') return reviews;
    return reviews.filter((item) => item.status === listFilter);
  }, [listFilter, reviews]);

  const summary = useMemo(() => {
    const total = reviews.length;
    const pendingCount = reviews.filter(
      (item) => item.status === 'pending',
    ).length;
    const doneCount = reviews.filter((item) => item.status === 'done').length;
    const donePercent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    const totalPasses = reviews.reduce(
      (acc, item) => acc + item.completedCount,
      0,
    );

    const byDifficulty = REVIEW_DIFFICULTIES.map((difficulty) => ({
      ...difficulty,
      count: reviews.filter((item) => item.difficulty === difficulty.id).length,
    })).filter((entry) => entry.count > 0);

    const subjectGroups = new Map<
      string,
      { id: string; name: string; color: string; total: number; done: number }
    >();

    for (const item of reviews) {
      const liveTask = taskMap.get(item.taskId);
      const subjectId = liveTask?.subjectId ?? item.subjectIdSnapshot;
      const subject = subjectId ? subjectMap.get(subjectId) : undefined;
      const key = subject?.id ?? '__general__';
      const existing = subjectGroups.get(key) ?? {
        id: key,
        name: subject?.name ?? 'Geral (sem disciplina)',
        color: subject?.color ?? colors.textSecondary,
        total: 0,
        done: 0,
      };
      existing.total += 1;
      if (item.status === 'done') {
        existing.done += 1;
      }
      subjectGroups.set(key, existing);
    }

    const bySubject = Array.from(subjectGroups.values()).sort(
      (a, b) => b.total - a.total,
    );

    const pendingPriorities = reviews
      .filter((item) => item.status !== 'done')
      .slice()
      .sort(
        (a, b) =>
          DIFFICULTY_PRIORITY[a.difficulty] - DIFFICULTY_PRIORITY[b.difficulty],
      )
      .slice(0, 5);

    return {
      total,
      pendingCount,
      doneCount,
      donePercent,
      totalPasses,
      byDifficulty,
      bySubject,
      pendingPriorities,
    };
  }, [colors.textSecondary, reviews, subjectMap, taskMap]);

  function openCreateModal(status: ReviewStatus = 'pending') {
    setEditingReview(undefined);
    setInitialStatus(status);
    setFormVisible(true);
  }

  function openEditModal(item: StudyReview) {
    setViewingReviewId(null);
    setEditingReview(item);
    setFormVisible(true);
  }

  async function handleSaveForm(data: NewStudyReview) {
    if (editingReview) {
      await updateReview(editingReview.id, data);
    } else {
      await addReview(data);
    }
  }

  async function handleStatusChange(id: string, status: ReviewStatus) {
    try {
      await updateReviewStatus(id, status);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleDifficultyChange(
    id: string,
    difficulty: ReviewDifficulty,
  ) {
    try {
      await updateReviewDifficulty(id, difficulty);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleRecordPass(id: string) {
    try {
      await recordReviewPass(id);
    } catch (error) {
      showActionError(error);
    }
  }

  async function handleConfirmDelete() {
    if (!reviewToDelete) return;
    setIsDeleting(true);
    try {
      await deleteReview(reviewToDelete.id);
      if (viewingReviewId === reviewToDelete.id) {
        setViewingReviewId(null);
      }
      setReviewToDelete(null);
    } catch (error) {
      showActionError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  const tabs: { id: ReviewTab; label: string; icon: typeof LayoutGrid }[] = [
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
                    <RotateCw color={colors.primaryLight} size={19} />
                  </View>
                  <View>
                    <Text className="text-2xl font-extrabold text-dev-text">
                      Revisões
                    </Text>
                    <Text className="text-sm text-dev-textSecondary">
                      Selecione atividades já cadastradas e organize sua fila de
                      revisões por etapa.
                    </Text>
                  </View>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => openCreateModal('pending')}
                className="min-h-10 flex-row items-center gap-2 rounded-xl bg-dev-primary px-4 py-2 active:opacity-90"
              >
                <Plus color="#ffffff" size={16} />
                <Text className="text-sm font-bold text-white">
                  Nova revisão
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
                          Total na fila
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
                          style={{ color: REVIEW_STATUS_MAP.pending.color }}
                        >
                          {summary.pendingCount}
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
                          Revisados
                        </Text>
                        <View className="flex-row items-baseline gap-2">
                          <Text
                            className="text-2xl font-extrabold"
                            style={{ color: REVIEW_STATUS_MAP.done.color }}
                          >
                            {summary.doneCount}
                          </Text>
                          <Text className="text-xs font-semibold text-dev-textSecondary">
                            ({summary.donePercent}%)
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
                          Passadas feitas
                        </Text>
                        <View className="flex-row items-center gap-2">
                          <Text className="text-2xl font-extrabold text-dev-primaryLight">
                            {summary.totalPasses}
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
                          Nenhuma atividade na fila de revisões
                        </Text>
                        <Text className="max-w-[440px] text-center text-sm text-dev-textSecondary">
                          Escolha uma atividade já cadastrada no sistema para
                          acompanhar sua revisão e registrar quantas passadas já
                          fez.
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => openCreateModal('pending')}
                          className="mt-1 min-h-10 flex-row items-center gap-2 rounded-xl bg-dev-primary px-4 py-2 active:opacity-90"
                        >
                          <Plus color="#ffffff" size={16} />
                          <Text className="text-sm font-bold text-white">
                            Adicionar primeira revisão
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
                            Por nível de domínio
                          </Text>
                          <View className="gap-3">
                            {summary.byDifficulty.map((item) => {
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
                              const donePercent = Math.round(
                                (item.done / item.total) * 100,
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
                                      {item.done}/{item.total} revisados
                                    </Text>
                                  </View>
                                  <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                                    <View
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${donePercent}%`,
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
                            Fila prioritária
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
                            const liveTask = taskMap.get(item.taskId);
                            const title =
                              liveTask?.title ?? item.taskTitleSnapshot;
                            const status = REVIEW_STATUS_MAP[item.status];
                            const difficulty =
                              REVIEW_DIFFICULTY_MAP[item.difficulty];

                            return (
                              <Pressable
                                key={item.id}
                                accessibilityRole="button"
                                onPress={() => setViewingReviewId(item.id)}
                                className="flex-row items-center justify-between gap-3 rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 active:opacity-80"
                              >
                                <View className="min-w-0 flex-1 gap-1">
                                  <Text
                                    className="text-sm font-semibold text-dev-text"
                                    numberOfLines={1}
                                  >
                                    {title}
                                  </Text>
                                  <View className="flex-row items-center gap-2">
                                    <Text
                                      className="text-[11px] font-bold"
                                      style={{ color: difficulty.color }}
                                    >
                                      {difficulty.label}
                                    </Text>
                                    <Text className="text-[11px] text-dev-textSecondary">
                                      · {item.completedCount}x rev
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
                  <ReviewKanbanBoard
                    reviews={reviews}
                    onOpenReview={(item) => setViewingReviewId(item.id)}
                    onAddReview={openCreateModal}
                    onMoveStatus={(id, status) =>
                      void handleStatusChange(id, status)
                    }
                    onRecordPass={(id) => void handleRecordPass(id)}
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
                          Todos ({reviews.length})
                        </Text>
                      </Pressable>
                      {REVIEW_STATUSES.map((status) => {
                        const count = reviews.filter(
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

                    {listReviews.length === 0 ? (
                      <View
                        className={[
                          'items-center rounded-2xl border border-dev-border p-8',
                          surfaceClass,
                          blurClass,
                        ].join(' ')}
                      >
                        <Text className="text-sm font-medium text-dev-textSecondary">
                          Nenhuma revisão encontrada para este filtro.
                        </Text>
                      </View>
                    ) : (
                      <View className="gap-2.5">
                        {listReviews.map((item) => {
                          const liveTask = taskMap.get(item.taskId);
                          const title =
                            liveTask?.title ?? item.taskTitleSnapshot;
                          const subjectId =
                            liveTask?.subjectId ?? item.subjectIdSnapshot;
                          const subject = subjectId
                            ? subjectMap.get(subjectId)
                            : undefined;
                          const status = REVIEW_STATUS_MAP[item.status];
                          const difficulty =
                            REVIEW_DIFFICULTY_MAP[item.difficulty];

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
                                onPress={() => setViewingReviewId(item.id)}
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
                                      backgroundColor: `${difficulty.color}20`,
                                    }}
                                  >
                                    <Text
                                      className="text-[11px] font-bold"
                                      style={{ color: difficulty.color }}
                                    >
                                      {difficulty.label}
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
                                  {title}
                                </Text>

                                <Text className="text-xs text-dev-textSecondary">
                                  Atualizado em {formatDate(item.updatedAt)}
                                </Text>
                              </Pressable>

                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Registrar revisão para ${title}`}
                                onPress={() => void handleRecordPass(item.id)}
                                className="min-h-9 flex-row items-center gap-1.5 rounded-xl border border-dev-border bg-dev-secondary px-3 py-1.5 active:opacity-80"
                              >
                                <RotateCw
                                  color={colors.primaryLight}
                                  size={13}
                                />
                                <Text className="text-xs font-bold text-dev-text">
                                  {item.completedCount}x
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
        <ReviewFormModal
          key={editingReview?.id ?? `new-${initialStatus}`}
          visible
          review={editingReview}
          initialStatus={initialStatus}
          onClose={() => {
            setFormVisible(false);
            setEditingReview(undefined);
          }}
          onSave={handleSaveForm}
        />
      ) : null}

      {viewingReview ? (
        <ReviewDetailModal
          review={viewingReview}
          onClose={() => setViewingReviewId(null)}
          onEdit={() => openEditModal(viewingReview)}
          onDelete={() => setReviewToDelete(viewingReview)}
          onChangeStatus={(nextStatus) =>
            void handleStatusChange(viewingReview.id, nextStatus)
          }
          onChangeDifficulty={(nextDifficulty) =>
            void handleDifficultyChange(viewingReview.id, nextDifficulty)
          }
          onRecordPass={() => void handleRecordPass(viewingReview.id)}
        />
      ) : null}

      <ConfirmActionModal
        visible={reviewToDelete !== null}
        title="Excluir revisão?"
        message={
          reviewToDelete
            ? `Tem certeza que deseja remover "${reviewToDelete.taskTitleSnapshot}" da fila de revisões? A atividade original continuará salva.`
            : ''
        }
        isLoading={isDeleting}
        onCancel={() => setReviewToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </SafeAreaView>
  );
}
