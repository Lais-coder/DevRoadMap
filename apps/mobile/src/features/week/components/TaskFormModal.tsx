import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import { Text, TextInput } from '../../../components/AppText';
import { AnimatedModal } from '../../../components/AnimatedModal';
import { DetailsToggle } from '../../../components/DetailsToggle';
import { OptionSelect } from '../../../components/SelectField';
import { useTheme } from '../../../theme/ThemeProvider';
import { ModalPanel } from '../../errors/components/ErrorUi';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { isValidStudyLink } from '../../tasks/studyLink';
import type {
  NewStudyTask,
  StudyTask,
  StudyTaskStatus,
} from '../../tasks/taskTypes';
import { getDateKey } from '../../tasks/taskTypes';
import { TrackSelect } from '../../tracks/components/TrackChips';
import {
  getSubjectOptions,
  STUDY_TRACK_MAP,
  type StudyTrack,
} from '../../tracks/trackTypes';
import { DurationSelect, StartTimeSelect } from './TimeSelects';

const WEEKDAYS = [
  { index: 0, label: 'Seg', accessibilityLabel: 'Segunda-feira' },
  { index: 1, label: 'Ter', accessibilityLabel: 'Terça-feira' },
  { index: 2, label: 'Qua', accessibilityLabel: 'Quarta-feira' },
  { index: 3, label: 'Qui', accessibilityLabel: 'Quinta-feira' },
  { index: 4, label: 'Sex', accessibilityLabel: 'Sexta-feira' },
  { index: 5, label: 'Sáb', accessibilityLabel: 'Sábado' },
  { index: 6, label: 'Dom', accessibilityLabel: 'Domingo' },
] as const;
interface TaskFormModalProps {
  visible: boolean;
  selectedDate: Date;
  task?: StudyTask;
  initialTitle?: string;
  initialSubjectId?: string;
  initialTopicId?: string;
  initialStudyLink?: string;
  initialStatus?: StudyTaskStatus;
  /** Foco já definido pela tela: o formulário não pergunta. */
  initialTrack?: StudyTrack;
  onClose: () => void;
  onSave: (tasks: NewStudyTask[]) => Promise<void>;
}

function formatSelectedDate(date: Date) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

function getInitialStartTime(value?: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value ?? '09:00');
  return match
    ? { hour: Number(match[1]), minute: Number(match[2]) }
    : { hour: 9, minute: 0 };
}

function getInitialDuration(value?: number) {
  return Number.isInteger(value) && value !== undefined && value >= 1 && value <= 1440
    ? value
    : 30;
}

function getWeekStart(date: Date) {
  const weekStart = new Date(date);
  weekStart.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return weekStart;
}

export function TaskFormModal({
  visible,
  selectedDate,
  task,
  initialTitle,
  initialSubjectId,
  initialTopicId,
  initialStudyLink,
  initialStatus,
  initialTrack,
  onClose,
  onSave,
}: TaskFormModalProps) {
  const { colors } = useTheme();
  // Mais claro que o texto secundário, para não parecer um campo preenchido.
  const placeholderColor = `${colors.textSecondary}80`;
  const { subjects } = useSubjects();
  const [title, setTitle] = useState(task?.title ?? initialTitle ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [studyLink, setStudyLink] = useState(
    task?.studyLink ?? initialStudyLink ?? '',
  );
  const [subjectId, setSubjectId] = useState<string | undefined>(
    task?.subjectId ?? initialSubjectId,
  );
  // Sem seletor na tela: só mantém o conteúdo que a atividade já tinha ou de
  // onde ela foi criada (página de disciplinas).
  const [topicId, setTopicId] = useState<string | undefined>(
    task?.topicId ?? initialTopicId,
  );
  const [track, setTrack] = useState(task ? task.track : initialTrack);
  const [showDetails, setShowDetails] = useState(
    Boolean(description || studyLink),
  );
  const subjectOptions = getSubjectOptions(subjects, track, subjectId);
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>(() => [
    (selectedDate.getDay() + 6) % 7,
  ]);
  const [initialStartTime] = useState(() => getInitialStartTime(task?.startTime));
  const [startHour, setStartHour] = useState(initialStartTime.hour);
  const [startMinute, setStartMinute] = useState(initialStartTime.minute);
  const [durationMinutes, setDurationMinutes] = useState(() =>
    getInitialDuration(task?.durationMinutes),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const weekStart = getWeekStart(selectedDate);
  const selectedDaySummary = selectedWeekdays
    .map((weekday) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + weekday);
      const dayLabel = WEEKDAYS.find((day) => day.index === weekday)?.label;
      const dateLabel = new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'short',
      }).format(date);
      return dayLabel ? `${dayLabel}, ${dateLabel}` : dateLabel;
    })
    .join(' · ');
  // Ao criar, o cabeçalho acompanha os dias marcados.
  function getHeaderDate() {
    if (task) return formatSelectedDate(selectedDate);
    if (selectedWeekdays.length === 0) return 'Nenhum dia selecionado';
    if (selectedWeekdays.length > 1) {
      return `${selectedWeekdays.length} dias da semana`;
    }
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + selectedWeekdays[0]);
    return formatSelectedDate(date);
  }

  async function handleSave() {
    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();
    const normalizedStudyLink = studyLink.trim();
    const normalizedTime = `${String(startHour).padStart(2, '0')}:${String(
      startMinute,
    ).padStart(2, '0')}`;

    if (!normalizedTitle) {
      setError('Informe o nome da atividade.');
      return;
    }

    if (normalizedStudyLink && !isValidStudyLink(normalizedStudyLink)) {
      setShowDetails(true);
      setError('Informe um link válido começando com http:// ou https://.');
      return;
    }

    if (!task && selectedWeekdays.length === 0) {
      setError('Selecione pelo menos um dia da semana.');
      return;
    }

    if (normalizedTitle.length > 80) {
      setError('O nome deve ter no máximo 80 caracteres.');
      return;
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(normalizedTime)) {
      setError('Informe um horário válido no formato HH:MM.');
      return;
    }

    if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 1440
    ) {
      setError('A duração deve ser de 1 minuto a 24 horas.');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const selectedDays = task
        ? [(selectedDate.getDay() + 6) % 7]
        : selectedWeekdays;
      await onSave(
        selectedDays.map((weekday) => {
          const activityDate = new Date(weekStart);
          activityDate.setDate(weekStart.getDate() + weekday);
          return {
            title: normalizedTitle,
            date: getDateKey(activityDate),
            startTime: normalizedTime,
            durationMinutes,
            description: normalizedDescription || undefined,
            studyLink: normalizedStudyLink || undefined,
            subjectId,
            topicId: subjectId ? topicId : undefined,
            track,
            status: task?.status ?? initialStatus,
          };
        }),
      );
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar a atividade.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  function toggleWeekday(weekday: number) {
    setSelectedWeekdays((current) =>
      current.includes(weekday)
        ? current.filter((day) => day !== weekday)
        : [...current, weekday].sort((first, second) => first - second),
    );
  }

  return (
    <AnimatedModal
      visible={visible}
      onRequestClose={onClose}
      backdropDisabled={isSaving}
      variant="dialog"
      keyboardAvoiding
    >
      <SafeAreaView
        edges={['top', 'bottom']}
        className="w-full max-w-[560px]"
      >
        <ModalPanel className="overflow-hidden rounded-[28px] border border-dev-border bg-dev-surface">
            <ScrollView
              className="shrink"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-5 px-5 pb-5 pt-6"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 gap-1">
                  <Text className="text-[22px] text-dev-text">
                    {task ? 'Editar atividade' : 'Nova atividade'}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    {getHeaderDate()}
                    {initialTrack
                      ? ` · ${STUDY_TRACK_MAP[initialTrack].label}`
                      : ''}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Fechar formulário"
                  onPress={onClose}
                  disabled={isSaving}
                  className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
                >
                  <X color={colors.textSecondary} size={19} />
                </Pressable>
              </View>

              <View className="gap-2">
                <Text className="text-sm text-dev-text">
                  O que você vai estudar?
                </Text>
                <TextInput
                  accessibilityLabel="Nome da atividade"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Ex.: Fundamentos de TypeScript"
                  placeholderTextColor={placeholderColor}
                  maxLength={80}
                  returnKeyType="next"
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              {initialTrack ? null : (
                <TrackSelect value={track} onChange={setTrack} />
              )}

              {subjects.length > 0 && (
                <OptionSelect
                  label="Disciplina"
                  options={[
                    { value: undefined, label: 'Nenhuma' },
                    ...subjectOptions.map((subject) => ({
                      value: subject.id,
                      label: subject.name,
                      color: subject.color,
                    })),
                  ]}
                  value={subjectId}
                  onChange={(nextId) => {
                    setSubjectId(nextId);
                    if (nextId !== subjectId) setTopicId(undefined);
                  }}
                />
              )}

              {!task && (
                <View className="gap-2">
                  <Text className="text-sm text-dev-text">
                    Dias desta semana
                  </Text>
                  <View className="flex-row justify-between gap-1">
                    {WEEKDAYS.map(({ index, label, accessibilityLabel }) => {
                      const isSelected = selectedWeekdays.includes(index);
                      return (
                        <Pressable
                          key={index}
                          accessibilityRole="checkbox"
                          accessibilityLabel={accessibilityLabel}
                          accessibilityState={{ checked: isSelected }}
                          onPress={() => toggleWeekday(index)}
                          className={`h-10 min-w-9 flex-1 items-center justify-center rounded-xl border ${
                            isSelected
                              ? 'border-dev-primary bg-dev-secondary'
                              : 'border-dev-border bg-dev-background'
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
                  </View>
                  {selectedWeekdays.length > 1 ? (
                    <Text className="text-xs leading-5 text-dev-textSecondary">
                      {`${selectedWeekdays.length} atividades: ${selectedDaySummary}`}
                    </Text>
                  ) : null}
                </View>
              )}

              <View className="flex-row gap-3">
                <View className="min-w-0 flex-1">
                  <StartTimeSelect
                    hour={startHour}
                    minute={startMinute}
                    onChange={(hour, minute) => {
                      setStartHour(hour);
                      setStartMinute(minute);
                    }}
                  />
                </View>
                <View className="min-w-0 flex-1">
                  <DurationSelect
                    value={durationMinutes}
                    onChange={setDurationMinutes}
                  />
                </View>
              </View>

              <DetailsToggle
                expanded={showDetails}
                onToggle={() => setShowDetails((value) => !value)}
              />
              {showDetails ? (
                <>
                  <View className="gap-2">
                    <Text className="text-sm text-dev-text">
                      Descrição
                    </Text>
                    <TextInput
                      accessibilityLabel="Descrição da atividade"
                      value={description}
                      onChangeText={setDescription}
                      placeholder="Anote detalhes importantes"
                      placeholderTextColor={placeholderColor}
                      maxLength={500}
                      multiline
                      textAlignVertical="top"
                      className="min-h-20 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 text-base text-dev-text"
                    />
                  </View>

                  <View className="gap-2">
                    <Text className="text-sm text-dev-text">
                      Link para estudar
                    </Text>
                    <TextInput
                      accessibilityLabel="Link para estudar"
                      value={studyLink}
                      onChangeText={setStudyLink}
                      placeholder="https://..."
                      placeholderTextColor={placeholderColor}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      maxLength={2048}
                      className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                    />
                  </View>
                </>
              ) : null}
            </ScrollView>
            <View className="gap-3 border-t border-dev-border px-5 py-4">
              {error && (
                <Text accessibilityRole="alert" className="text-sm text-dev-danger">
                  {error}
                </Text>
              )}

              <View className="flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary active:opacity-80"
                >
                  <Text className="text-dev-text">Cancelar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSaving }}
                  onPress={() => void handleSave()}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl bg-dev-primary active:opacity-80"
                >
                  <Text className="text-dev-on-primary">
                    {isSaving ? 'Salvando...' : task ? 'Salvar' : 'Adicionar'}
                  </Text>
                </Pressable>
              </View>
            </View>
        </ModalPanel>
      </SafeAreaView>
    </AnimatedModal>
  );
}
