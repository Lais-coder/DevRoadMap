import { router } from 'expo-router';
import { Check, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedModal } from '../../../components/AnimatedModal';
import { JiraSelectButton } from '../../../components/JiraSelectButton';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { useTasks } from '../../tasks/TasksProvider';
import type { StudyTask, StudyTaskStatus } from '../../tasks/taskTypes';
import {
  REVIEW_DIFFICULTIES,
  REVIEW_STATUSES,
  type NewStudyReview,
  type ReviewDifficulty,
  type ReviewStatus,
  type StudyReview,
} from '../reviewTypes';

interface ReviewFormModalProps {
  visible: boolean;
  review?: StudyReview;
  initialStatus?: ReviewStatus;
  onClose: () => void;
  onSave: (data: NewStudyReview) => Promise<void>;
}

const TASK_STATUS_LABEL: Record<
  StudyTaskStatus,
  { label: string; color: string }
> = {
  todo: { label: 'Pendente', color: '#94A3B8' },
  doing: { label: 'Em andamento', color: '#3B82F6' },
  done: { label: 'Concluída', color: '#22C55E' },
};

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

function formatShortDate(date: string) {
  const parts = date.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return date;
  const [year, month, day] = parts;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  })
    .format(new Date(year, month - 1, day))
    .replace('.', '');
}

export function ReviewFormModal({
  visible,
  review,
  initialStatus,
  onClose,
  onSave,
}: ReviewFormModalProps) {
  const { colors } = useTheme();
  const { tasks } = useTasks();
  const { subjects } = useSubjects();

  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    review?.taskId ?? '',
  );
  const [taskTitleSnapshot, setTaskTitleSnapshot] = useState<string>(
    review?.taskTitleSnapshot ?? '',
  );
  const [subjectIdSnapshot, setSubjectIdSnapshot] = useState<
    string | undefined
  >(review?.subjectIdSnapshot);
  const [topicIdSnapshot, setTopicIdSnapshot] = useState<string | undefined>(
    review?.topicIdSnapshot,
  );
  const [difficulty, setDifficulty] = useState<ReviewDifficulty>(
    review?.difficulty ?? 'medium',
  );
  const [status, setStatus] = useState<ReviewStatus>(
    review?.status ?? initialStatus ?? 'pending',
  );
  const [notes, setNotes] = useState<string>(review?.notes ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilterId, setSubjectFilterId] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<
    'difficulty' | 'status' | null
  >(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const subjectMap = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const isSelectedTaskMissing = useMemo(
    () =>
      Boolean(
        selectedTaskId && !tasks.some((task) => task.id === selectedTaskId),
      ),
    [selectedTaskId, tasks],
  );

  const filteredTasks = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (subjectFilterId && task.subjectId !== subjectFilterId) return false;
      if (!normalized) return true;
      const subjectName = task.subjectId
        ? (subjectMap.get(task.subjectId)?.name ?? '')
        : '';
      return (
        task.title.toLowerCase().includes(normalized) ||
        subjectName.toLowerCase().includes(normalized)
      );
    });
  }, [searchQuery, subjectFilterId, subjectMap, tasks]);

  const difficultyOptions = useMemo(
    () =>
      REVIEW_DIFFICULTIES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const statusOptions = useMemo(
    () =>
      REVIEW_STATUSES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  function handleSelectTask(task: StudyTask) {
    setSelectedTaskId(task.id);
    setTaskTitleSnapshot(task.title);
    setSubjectIdSnapshot(task.subjectId);
    setTopicIdSnapshot(task.topicId);
    if (formError) setFormError(null);
  }

  async function handleSave() {
    if (!selectedTaskId || !taskTitleSnapshot.trim()) {
      setFormError('Selecione uma atividade cadastrada para adicionar à fila.');
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      await onSave({
        taskId: selectedTaskId,
        taskTitleSnapshot: taskTitleSnapshot.trim(),
        subjectIdSnapshot,
        topicIdSnapshot,
        status,
        difficulty,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a revisão.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AnimatedModal
      visible={visible}
      onRequestClose={onClose}
      variant="dialog"
      keyboardAvoiding
    >
      <SafeAreaView className="w-full max-w-[680px]">
        <View className="max-h-[90%] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-4">
            <View className="min-w-0 flex-1 pr-3">
              <Text className="text-lg font-extrabold text-dev-text">
                {review ? 'Editar revisão' : 'Nova revisão'}
              </Text>
              <Text className="text-xs text-dev-textSecondary">
                Vincule uma atividade já cadastrada no sistema e acompanhe a
                revisão.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar formulário"
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={18} />
            </Pressable>
          </View>

          <ScrollView
            className="px-5 py-4"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View className="gap-4 pb-2">
              {formError ? (
                <View className="rounded-xl border border-dev-danger/40 bg-dev-danger/10 px-3.5 py-2.5">
                  <Text className="text-xs font-medium text-dev-danger">
                    {formError}
                  </Text>
                </View>
              ) : null}

              <View className="gap-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Atividade cadastrada *
                </Text>

                {isSelectedTaskMissing ? (
                  <View className="flex-row items-center justify-between gap-2 rounded-xl border border-dev-primary/50 bg-dev-primary/10 px-3.5 py-2.5">
                    <View className="min-w-0 flex-1">
                      <Text
                        className="text-sm font-semibold text-dev-text"
                        numberOfLines={1}
                      >
                        {taskTitleSnapshot}
                      </Text>
                      <Text className="text-[11px] text-dev-textSecondary">
                        Atividade removida do cronograma (você pode manter ou
                        escolher outra abaixo).
                      </Text>
                    </View>
                    <View className="rounded-md bg-dev-secondary px-2 py-0.5">
                      <Text className="text-[10px] font-bold text-dev-textSecondary">
                        Removida
                      </Text>
                    </View>
                  </View>
                ) : null}

                {tasks.length === 0 ? (
                  <View className="items-center gap-2.5 rounded-2xl border border-dashed border-dev-border bg-dev-secondary/40 p-5">
                    <Text className="text-center text-sm font-semibold text-dev-text">
                      Nenhuma atividade cadastrada no sistema
                    </Text>
                    <Text className="text-center text-xs text-dev-textSecondary">
                      Cadastre primeiro uma atividade no Quadro de atividades ou
                      no Cronograma para poder revisá-la aqui.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        onClose();
                        router.push('/kanban');
                      }}
                      className="mt-1 min-h-9 items-center justify-center rounded-xl bg-dev-primary px-4 py-2 active:opacity-90"
                    >
                      <Text className="text-xs font-bold text-white">
                        Ir para Quadro de atividades
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <View className="gap-2.5 rounded-2xl border border-dev-border bg-dev-secondary/35 p-3">
                    <View className="flex-row items-center gap-2 rounded-xl border border-dev-border bg-dev-surface/80 px-3 py-2">
                      <Search color={colors.textSecondary} size={15} />
                      <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Buscar atividade cadastrada..."
                        placeholderTextColor={colors.textSecondary}
                        className="flex-1 text-sm text-dev-text"
                      />
                    </View>

                    {subjects.length > 0 ? (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 6 }}
                      >
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setSubjectFilterId(null)}
                          className={[
                            'min-h-8 items-center justify-center rounded-full border px-3 py-1',
                            subjectFilterId === null
                              ? 'border-dev-primary bg-dev-primary/15'
                              : 'border-dev-border bg-dev-surface/70',
                          ].join(' ')}
                        >
                          <Text
                            className={[
                              'text-xs font-semibold',
                              subjectFilterId === null
                                ? 'text-dev-primaryLight'
                                : 'text-dev-textSecondary',
                            ].join(' ')}
                          >
                            Todas
                          </Text>
                        </Pressable>
                        {subjects.map((subject) => {
                          const active = subjectFilterId === subject.id;
                          return (
                            <Pressable
                              key={subject.id}
                              accessibilityRole="button"
                              onPress={() =>
                                setSubjectFilterId((prev) =>
                                  prev === subject.id ? null : subject.id,
                                )
                              }
                              className="min-h-8 flex-row items-center gap-1.5 rounded-full border px-3 py-1"
                              style={{
                                borderColor: active
                                  ? subject.color
                                  : colors.border,
                                backgroundColor: active
                                  ? `${subject.color}22`
                                  : colors.surface,
                              }}
                            >
                              <View
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: subject.color }}
                              />
                              <Text className="text-xs font-semibold text-dev-text">
                                {subject.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    ) : null}

                    <ScrollView
                      nestedScrollEnabled
                      style={{ maxHeight: 220 }}
                      showsVerticalScrollIndicator
                    >
                      <View className="gap-2">
                        {filteredTasks.length === 0 ? (
                          <Text className="py-4 text-center text-xs text-dev-textSecondary">
                            Nenhuma atividade encontrada para este filtro.
                          </Text>
                        ) : (
                          filteredTasks.map((task) => {
                            const selected = selectedTaskId === task.id;
                            const subject = task.subjectId
                              ? subjectMap.get(task.subjectId)
                              : undefined;
                            const statusMeta = TASK_STATUS_LABEL[task.status];

                            return (
                              <Pressable
                                key={task.id}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: selected }}
                                onPress={() => handleSelectTask(task)}
                                className={[
                                  'flex-row items-center justify-between gap-3 rounded-xl border px-3 py-2.5 active:opacity-80',
                                  selected
                                    ? 'border-dev-primary bg-dev-primary/15'
                                    : 'border-dev-border bg-dev-surface/85',
                                ].join(' ')}
                              >
                                <View className="min-w-0 flex-1 gap-1">
                                  <Text
                                    className="text-sm font-semibold text-dev-text"
                                    numberOfLines={1}
                                  >
                                    {task.title}
                                  </Text>
                                  <View className="flex-row flex-wrap items-center gap-1.5">
                                    {subject ? (
                                      <View
                                        className="flex-row items-center gap-1 rounded-md px-2 py-0.5"
                                        style={{
                                          backgroundColor: `${subject.color}20`,
                                        }}
                                      >
                                        <View
                                          className="h-1.5 w-1.5 rounded-full"
                                          style={{
                                            backgroundColor: subject.color,
                                          }}
                                        />
                                        <Text className="text-[11px] font-semibold text-dev-text">
                                          {subject.name}
                                        </Text>
                                      </View>
                                    ) : null}

                                    <View
                                      className="rounded-md px-2 py-0.5"
                                      style={{
                                        backgroundColor: `${statusMeta.color}20`,
                                      }}
                                    >
                                      <Text
                                        className="text-[11px] font-bold"
                                        style={{ color: statusMeta.color }}
                                      >
                                        {statusMeta.label}
                                      </Text>
                                    </View>

                                    <Text className="text-[11px] text-dev-textSecondary">
                                      {formatShortDate(task.date)} ·{' '}
                                      {formatDuration(task.durationMinutes)}
                                    </Text>
                                  </View>
                                </View>

                                <View
                                  className={[
                                    'h-5 w-5 items-center justify-center rounded-full border',
                                    selected
                                      ? 'border-dev-primary bg-dev-primary'
                                      : 'border-dev-border',
                                  ].join(' ')}
                                >
                                  {selected ? (
                                    <Check color="#ffffff" size={12} />
                                  ) : null}
                                </View>
                              </Pressable>
                            );
                          })
                        )}
                      </View>
                    </ScrollView>
                  </View>
                )}
              </View>

              <View className="flex-row flex-wrap gap-3">
                <View className="min-w-[200px] flex-1 gap-1.5">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Nível de domínio
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Selecionar nível de domínio"
                    options={difficultyOptions}
                    value={difficulty}
                    open={openDropdown === 'difficulty'}
                    onToggle={() =>
                      setOpenDropdown((prev) =>
                        prev === 'difficulty' ? null : 'difficulty',
                      )
                    }
                    onSelect={(val) => {
                      setDifficulty(val);
                      setOpenDropdown(null);
                    }}
                    fullWidth
                  />
                </View>

                <View className="min-w-[180px] flex-1 gap-1.5">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Etapa
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Selecionar etapa da revisão"
                    options={statusOptions}
                    value={status}
                    open={openDropdown === 'status'}
                    onToggle={() =>
                      setOpenDropdown((prev) =>
                        prev === 'status' ? null : 'status',
                      )
                    }
                    onSelect={(val) => {
                      setStatus(val);
                      setOpenDropdown(null);
                    }}
                    fullWidth
                  />
                </View>
              </View>

              <View className="gap-1.5">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Pontos para revisar (opcional)
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Anote fórmulas, dúvidas ou exercícios que quer reforçar nesta atividade..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  maxLength={800}
                  className="min-h-[84px] rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm text-dev-text"
                />
              </View>
            </View>
          </ScrollView>

          <View className="flex-row items-center justify-end gap-3 border-t border-dev-border px-5 py-3.5">
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              disabled={isSaving}
              className="min-h-10 items-center justify-center rounded-xl border border-dev-border bg-dev-secondary px-4 py-2 active:opacity-80"
            >
              <Text className="text-sm font-semibold text-dev-textSecondary">
                Cancelar
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleSave()}
              disabled={isSaving || (tasks.length === 0 && !selectedTaskId)}
              className="min-h-10 items-center justify-center rounded-xl bg-dev-primary px-5 py-2 active:opacity-90"
            >
              <Text className="text-sm font-bold text-white">
                {isSaving
                  ? 'Salvando...'
                  : review
                    ? 'Salvar alterações'
                    : 'Adicionar revisão'}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </AnimatedModal>
  );
}
