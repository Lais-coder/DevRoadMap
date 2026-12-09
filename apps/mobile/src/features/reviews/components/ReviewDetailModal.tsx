import {
  BookOpen,
  CalendarDays,
  Clock3,
  ExternalLink,
  FileText,
  Pencil,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { AnimatedModal } from '../../../components/AnimatedModal';
import { JiraSelectButton } from '../../../components/JiraSelectButton';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { openSafeStudyLink } from '../../tasks/studyLink';
import { useTasks } from '../../tasks/TasksProvider';
import {
  REVIEW_DIFFICULTIES,
  REVIEW_STATUSES,
  REVIEW_STATUS_MAP,
  type ReviewDifficulty,
  type ReviewStatus,
  type StudyReview,
} from '../reviewTypes';

interface ReviewDetailModalProps {
  review: StudyReview;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onChangeStatus: (status: ReviewStatus) => void;
  onChangeDifficulty: (difficulty: ReviewDifficulty) => void;
  onRecordPass: () => void;
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatTaskDate(dateKey: string) {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey;
  const [year, month, day] = parts;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(new Date(year, month - 1, day))
    .replace('.', '');
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

export function ReviewDetailModal({
  review,
  onClose,
  onEdit,
  onDelete,
  onChangeStatus,
  onChangeDifficulty,
  onRecordPass,
}: ReviewDetailModalProps) {
  const { colors } = useTheme();
  const { tasks } = useTasks();
  const { subjects, topics } = useSubjects();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;

  const [openDropdown, setOpenDropdown] = useState<
    'status' | 'difficulty' | null
  >(null);

  const linkedTask = tasks.find((task) => task.id === review.taskId);
  const resolvedSubjectId = linkedTask?.subjectId ?? review.subjectIdSnapshot;
  const resolvedTopicId = linkedTask?.topicId ?? review.topicIdSnapshot;

  const linkedSubject = resolvedSubjectId
    ? subjects.find((subject) => subject.id === resolvedSubjectId)
    : undefined;
  const linkedTopic = resolvedTopicId
    ? topics.find((topic) => topic.id === resolvedTopicId)
    : undefined;

  const currentStatus = REVIEW_STATUS_MAP[review.status];

  const statusOptions = useMemo(
    () =>
      REVIEW_STATUSES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const difficultyOptions = useMemo(
    () =>
      REVIEW_DIFFICULTIES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  return (
    <AnimatedModal visible onRequestClose={onClose} variant="dialog">
      <View className="max-h-[88%] w-full max-w-[1040px] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
        <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-3.5">
          <View className="flex-row items-center gap-2">
            <RotateCw color={currentStatus.color} size={17} />
            <Text className="text-sm font-semibold text-dev-textSecondary">
              Revisão · {currentStatus.label}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar detalhes da revisão"
            onPress={onClose}
            className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
          >
            <X color={colors.textSecondary} size={18} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View
            className={[
              'gap-6 p-5',
              isWide ? 'flex-row items-start' : 'flex-col',
            ].join(' ')}
          >
            <View className="min-w-0 flex-1 gap-5">
              <View className="gap-2.5">
                <Text className="text-2xl font-extrabold leading-tight text-dev-text">
                  {linkedTask?.title ?? review.taskTitleSnapshot}
                </Text>

                <View className="flex-row flex-wrap items-center gap-2">
                  {linkedSubject ? (
                    <View
                      className="flex-row items-center gap-1.5 rounded-lg border px-2.5 py-1"
                      style={{
                        borderColor: `${linkedSubject.color}55`,
                        backgroundColor: `${linkedSubject.color}18`,
                      }}
                    >
                      <View
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: linkedSubject.color }}
                      />
                      <Text className="text-xs font-semibold text-dev-text">
                        {linkedSubject.name}
                      </Text>
                    </View>
                  ) : null}

                  {linkedTopic ? (
                    <View className="flex-row items-center gap-1.5 rounded-lg border border-dev-border bg-dev-secondary/70 px-2.5 py-1">
                      <BookOpen color={colors.textSecondary} size={12} />
                      <Text className="text-xs font-medium text-dev-textSecondary">
                        {linkedTopic.title}
                      </Text>
                    </View>
                  ) : null}

                  {linkedTask ? (
                    <View className="flex-row items-center gap-1.5 rounded-lg border border-dev-border bg-dev-secondary/70 px-2.5 py-1">
                      <Clock3 color={colors.textSecondary} size={12} />
                      <Text className="text-xs font-medium text-dev-textSecondary">
                        {formatTaskDate(linkedTask.date)} ·{' '}
                        {formatDuration(linkedTask.durationMinutes)}
                      </Text>
                    </View>
                  ) : (
                    <View className="rounded-lg border border-dev-border bg-dev-secondary px-2.5 py-1">
                      <Text className="text-xs font-medium text-dev-textSecondary">
                        Atividade removida do cronograma
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {linkedTask?.description ? (
                <View className="gap-2 rounded-2xl border border-dev-border bg-dev-secondary/45 p-4">
                  <View className="flex-row items-center gap-2">
                    <FileText color={colors.primaryLight} size={15} />
                    <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                      Descrição da atividade
                    </Text>
                  </View>
                  <Text className="text-sm leading-6 text-dev-text">
                    {linkedTask.description}
                  </Text>
                </View>
              ) : null}

              {linkedTask?.studyLink ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => void openSafeStudyLink(linkedTask.studyLink!)}
                  className="flex-row items-center justify-between gap-3 rounded-2xl border border-dev-primary/35 bg-dev-primary/10 px-4 py-3 active:opacity-85"
                >
                  <View className="min-w-0 flex-1">
                    <Text className="text-xs font-bold uppercase tracking-wider text-dev-primaryLight">
                      Link de estudo da atividade
                    </Text>
                    <Text
                      className="mt-0.5 text-sm font-medium text-dev-text"
                      numberOfLines={1}
                    >
                      {linkedTask.studyLink}
                    </Text>
                  </View>
                  <ExternalLink color={colors.primaryLight} size={16} />
                </Pressable>
              ) : null}

              <View className="gap-2 rounded-2xl border border-dev-border bg-dev-secondary/45 p-4">
                <View className="flex-row items-center gap-2">
                  <RotateCw color="#D97706" size={15} />
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Pontos para revisar
                  </Text>
                </View>
                <Text className="text-sm leading-6 text-dev-text">
                  {review.notes ||
                    'Nenhuma anotação adicionada para esta revisão ainda.'}
                </Text>
              </View>
            </View>

            <View className={isWide ? 'w-[300px] gap-4' : 'w-full gap-4'}>
              <JiraSelectButton
                accessibilityLabel="Alterar etapa da revisão"
                options={statusOptions}
                value={review.status}
                open={openDropdown === 'status'}
                onToggle={() =>
                  setOpenDropdown((prev) =>
                    prev === 'status' ? null : 'status',
                  )
                }
                onSelect={(nextStatus) => {
                  setOpenDropdown(null);
                  onChangeStatus(nextStatus);
                }}
                fullWidth
              />

              <View className="gap-3 rounded-2xl border border-dev-border bg-dev-secondary/50 p-4">
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Passadas de revisão
                  </Text>
                  <Text className="text-lg font-extrabold text-dev-text">
                    {review.completedCount}x
                  </Text>
                </View>
                <Text className="text-xs text-dev-textSecondary">
                  {review.lastReviewedAt
                    ? `Última passada em ${formatDateTime(review.lastReviewedAt)}`
                    : 'Nenhuma passada concluída ainda.'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onRecordPass}
                  className="min-h-10 flex-row items-center justify-center gap-2 rounded-xl bg-dev-primary px-3.5 py-2 active:opacity-90"
                >
                  <RotateCw color="#ffffff" size={14} />
                  <Text className="text-xs font-bold text-white">
                    Registrar revisão (+1)
                  </Text>
                </Pressable>
              </View>

              <View className="gap-3.5 rounded-2xl border border-dev-border bg-dev-secondary/50 p-4">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Informações
                </Text>

                <View className="gap-1.5">
                  <Text className="text-xs font-medium text-dev-textSecondary">
                    Nível de domínio
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Alterar nível de domínio"
                    options={difficultyOptions}
                    value={review.difficulty}
                    open={openDropdown === 'difficulty'}
                    onToggle={() =>
                      setOpenDropdown((prev) =>
                        prev === 'difficulty' ? null : 'difficulty',
                      )
                    }
                    onSelect={(nextDifficulty) => {
                      setOpenDropdown(null);
                      onChangeDifficulty(nextDifficulty);
                    }}
                    fullWidth
                  />
                </View>

                <View className="flex-row items-center justify-between gap-2 border-t border-dev-border pt-3">
                  <View className="flex-row items-center gap-1.5">
                    <CalendarDays color={colors.textSecondary} size={13} />
                    <Text className="text-xs text-dev-textSecondary">
                      Criado em
                    </Text>
                  </View>
                  <Text className="text-xs font-semibold text-dev-text">
                    {formatDateTime(review.createdAt)}
                  </Text>
                </View>

                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-xs text-dev-textSecondary">
                    Atualizado em
                  </Text>
                  <Text className="text-xs font-semibold text-dev-text">
                    {formatDateTime(review.updatedAt)}
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-2.5">
                <Pressable
                  accessibilityRole="button"
                  onPress={onEdit}
                  className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-dev-border bg-dev-secondary px-3 py-2 active:opacity-80"
                >
                  <Pencil color={colors.textSecondary} size={14} />
                  <Text className="text-xs font-bold text-dev-text">
                    Editar
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onDelete}
                  className="min-h-10 flex-row items-center justify-center gap-1.5 rounded-xl border border-dev-danger/40 bg-dev-danger/10 px-3.5 py-2 active:opacity-80"
                >
                  <Trash2 color={colors.danger} size={14} />
                  <Text className="text-xs font-bold text-dev-danger">
                    Excluir
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </AnimatedModal>
  );
}
